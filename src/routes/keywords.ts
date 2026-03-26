// ============================================================
// N-Side Pro - 키워드 분석 API (네이버 검색광고 API 프록시)
// HMAC-SHA256 인증 포함
// ============================================================

import { Hono } from 'hono';
import type { Bindings, Variables } from '../types';

const keywords = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// ============================================================
// HMAC-SHA256 서명 생성 (Web Crypto API - Cloudflare Workers 호환)
// ============================================================
async function generateNaverAdSignature(
  timestamp: string,
  method: string,
  path: string,
  secretKey: string
): Promise<string> {
  const message = `${timestamp}.${method}.${path}`;
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secretKey);
  const msgData = encoder.encode(message);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', cryptoKey, msgData);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ============================================================
// POST /api/keywords/analyze - 키워드 검색량 분석
// ============================================================
keywords.post('/analyze', async (c) => {
  const { keywords: kwList, apiKey, secretKey, customerId } = await c.req.json();
  
  // 환경 변수 우선, 없으면 요청 값 사용 (사용자 API 키 패턴)
  const adApiKey = c.env?.NAVER_AD_API_KEY || apiKey;
  const adSecretKey = c.env?.NAVER_AD_SECRET || secretKey;
  const adCustomerId = c.env?.NAVER_AD_CUSTOMER_ID || customerId;

  if (!adApiKey || !adSecretKey || !adCustomerId) {
    return c.json({ error: '네이버 검색광고 API 키가 필요합니다.' }, 400);
  }

  try {
    const timestamp = Date.now().toString();
    const method = 'GET';
    const path = '/keywordstool';
    
    const signature = await generateNaverAdSignature(timestamp, method, path, adSecretKey);

    const params = new URLSearchParams({
      hintKeywords: Array.isArray(kwList) ? kwList.join(',') : kwList,
      showDetail: '1',
    });

    const response = await fetch(
      `https://api.naver.com${path}?${params}`,
      {
        method,
        headers: {
          'X-API-KEY': adApiKey,
          'X-Customer': adCustomerId,
          'X-Signature': signature,
          'X-Timestamp': timestamp,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return c.json({ 
        error: `네이버 API 오류: ${response.status}`,
        detail: errorText 
      }, response.status as any);
    }

    const data = await response.json() as any;
    
    // 응답 데이터 정규화
    const results = (data.keywordList || []).map((kw: any) => ({
      keyword: kw.relKeyword,
      monthlyPc: kw.monthlyPcQcCnt,
      monthlyMobile: kw.monthlyMobileQcCnt,
      totalMonthly: (kw.monthlyPcQcCnt || 0) + (kw.monthlyMobileQcCnt || 0),
      competition: kw.compIdx || 'low',
      avgBidPc: kw.plAvgDepth,
    }));

    // DB 저장
    if (c.env?.DB && results.length > 0) {
      for (const kw of results) {
        await c.env.DB.prepare(`
          INSERT OR REPLACE INTO keywords (id, term, monthly_volume, competition, last_analyzed)
          VALUES (?, ?, ?, ?, datetime('now'))
        `).bind(
          crypto.randomUUID(),
          kw.keyword,
          kw.totalMonthly,
          kw.competition === 'high' ? 70 : kw.competition === 'medium' ? 40 : 10
        ).run().catch(() => {});
      }
    }

    return c.json({ success: true, results });

  } catch (error) {
    return c.json({ 
      error: '키워드 분석 중 오류가 발생했습니다.',
      message: error instanceof Error ? error.message : String(error)
    }, 500);
  }
});

// ============================================================
// GET /api/keywords/search - 네이버 검색 API (블로그/뉴스)
// ============================================================
keywords.get('/search', async (c) => {
  const query = c.req.query('q');
  const type = c.req.query('type') || 'blog';
  const display = c.req.query('display') || '10';

  const clientId = c.env?.NAVER_CLIENT_ID;
  const clientSecret = c.env?.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return c.json({ error: '네이버 API 키가 설정되지 않았습니다.' }, 400);
  }

  if (!query) {
    return c.json({ error: '검색어를 입력해주세요.' }, 400);
  }

  const apiTypes: Record<string, string> = {
    blog: 'blog',
    news: 'news',
    encyc: 'encyc',
    shop: 'shop',
  };

  const endpoint = apiTypes[type] || 'blog';

  try {
    const response = await fetch(
      `https://openapi.naver.com/v1/search/${endpoint}?query=${encodeURIComponent(query)}&display=${display}`,
      {
        headers: {
          'X-Naver-Client-Id': clientId,
          'X-Naver-Client-Secret': clientSecret,
        },
      }
    );

    const data = await response.json();
    return c.json(data);
  } catch (error) {
    return c.json({ error: '네이버 검색 API 오류' }, 500);
  }
});

// ============================================================
// GET /api/keywords/list - 저장된 키워드 목록
// ============================================================
keywords.get('/list', async (c) => {
  if (!c.env?.DB) {
    return c.json({ keywords: [] });
  }

  const { results } = await c.env.DB.prepare(`
    SELECT * FROM keywords ORDER BY monthly_volume DESC LIMIT 100
  `).all();

  return c.json({ keywords: results });
});

// ============================================================
// DELETE /api/keywords/:id - 키워드 삭제
// ============================================================
keywords.delete('/:id', async (c) => {
  const id = c.req.param('id');
  
  if (!c.env?.DB) {
    return c.json({ error: 'DB 오류' }, 500);
  }

  await c.env.DB.prepare('DELETE FROM keywords WHERE id = ?').bind(id).run();
  return c.json({ success: true });
});

export default keywords;
