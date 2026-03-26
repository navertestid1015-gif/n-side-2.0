// ============================================================
// N-Side Pro - 글 관리 API 라우트
// ============================================================

import { Hono } from 'hono';
import { submitToIndexNow } from '../utils/indexnow';
import { calculateDecayScore, analyzeDecay } from '../utils/decay-detector';
import type { Bindings, Variables } from '../types';

const articles = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// ============================================================
// GET /api/articles - 글 목록 조회 (페이지네이션)
// ============================================================
articles.get('/', async (c) => {
  if (!c.env?.DB) return c.json({ articles: [], total: 0 });

  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '20');
  const status = c.req.query('status');
  const offset = (page - 1) * limit;

  const whereClause = status ? `WHERE status = '${status}'` : '';

  const [{ results }, total] = await Promise.all([
    c.env.DB.prepare(`
      SELECT id, keyword, platform, word_count, aeo_score, status, created_at, published_at
      FROM articles ${whereClause}
      ORDER BY created_at DESC LIMIT ? OFFSET ?
    `).bind(limit, offset).all(),
    c.env.DB.prepare(`SELECT COUNT(*) as count FROM articles ${whereClause}`).first<{ count: number }>(),
  ]);

  return c.json({ articles: results, total: total?.count || 0, page, limit });
});

// ============================================================
// GET /api/articles/:id - 글 상세 조회
// ============================================================
articles.get('/:id', async (c) => {
  if (!c.env?.DB) return c.json({ error: '연결 오류' }, 500);
  
  const id = c.req.param('id');
  const article = await c.env.DB.prepare(
    'SELECT * FROM articles WHERE id = ?'
  ).bind(id).first();

  if (!article) return c.json({ error: '글을 찾을 수 없습니다.' }, 404);
  return c.json(article);
});

// ============================================================
// PATCH /api/articles/:id/status - 글 상태 변경
// ============================================================
articles.patch('/:id/status', async (c) => {
  const id = c.req.param('id');
  const { status } = await c.req.json<{ status: string }>();

  if (!c.env?.DB) return c.json({ error: 'DB 오류' }, 500);

  const validStatuses = ['draft', 'scheduled', 'published'];
  if (!validStatuses.includes(status)) {
    return c.json({ error: '유효하지 않은 상태값입니다.' }, 400);
  }

  const publishedAt = status === 'published' ? "datetime('now')" : 'NULL';
  
  await c.env.DB.prepare(`
    UPDATE articles 
    SET status = ?, published_at = ${publishedAt}
    WHERE id = ?
  `).bind(status, id).run();

  // 발행 시 IndexNow 제출
  if (status === 'published' && c.env?.INDEXNOW_KEY && c.env?.APP_URL) {
    const article = await c.env.DB.prepare(
      'SELECT keyword FROM articles WHERE id = ?'
    ).bind(id).first<{ keyword: string }>();
    
    if (article) {
      const url = `${c.env.APP_URL}/blog/${encodeURIComponent(article.keyword)}`;
      c.executionCtx?.waitUntil(
        submitToIndexNow([url], c.env.INDEXNOW_KEY, new URL(c.env.APP_URL).hostname)
      );
    }
  }

  return c.json({ success: true, status });
});

// ============================================================
// DELETE /api/articles/:id - 글 삭제
// ============================================================
articles.delete('/:id', async (c) => {
  const id = c.req.param('id');
  if (!c.env?.DB) return c.json({ error: 'DB 오류' }, 500);

  await c.env.DB.prepare('DELETE FROM articles WHERE id = ?').bind(id).run();
  return c.json({ success: true });
});

// ============================================================
// POST /api/articles/indexnow - IndexNow 색인 제출
// ============================================================
articles.post('/indexnow', async (c) => {
  const { urls } = await c.req.json<{ urls: string[] }>();
  
  if (!c.env?.INDEXNOW_KEY) {
    return c.json({ error: 'IndexNow 키가 설정되지 않았습니다.' }, 400);
  }

  const host = c.env?.APP_URL ? new URL(c.env.APP_URL).hostname : 'example.com';
  const result = await submitToIndexNow(urls, c.env.INDEXNOW_KEY, host);

  // 로그 저장
  if (c.env?.DB) {
    for (const url of urls) {
      const status = Object.values(result.results)[0] || 0;
      await c.env.DB.prepare(`
        INSERT INTO indexing_log (id, url, search_engine, submitted_at, response_status)
        VALUES (?, ?, 'indexnow', datetime('now'), ?)
      `).bind(crypto.randomUUID(), url, status).run().catch(() => {});
    }
  }

  return c.json(result);
});

// ============================================================
// POST /api/articles/decay - 콘텐츠 부패 분석
// ============================================================
articles.post('/decay', async (c) => {
  const { url, trafficNow, traffic8WeeksAgo } = await c.req.json();

  const decayScore = calculateDecayScore(trafficNow, traffic8WeeksAgo);
  const analysis = analyzeDecay(url, decayScore);

  return c.json(analysis);
});

// ============================================================
// GET /api/articles/stats - 대시보드 통계
// ============================================================
articles.get('/stats/overview', async (c) => {
  if (!c.env?.DB) {
    return c.json({
      total: 0,
      published: 0,
      scheduled: 0,
      draft: 0,
      avgAeoScore: 0,
      totalWords: 0,
    });
  }

  const [total, published, scheduled, draft, aeoAvg, words] = await Promise.all([
    c.env.DB.prepare('SELECT COUNT(*) as count FROM articles').first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) as count FROM articles WHERE status='published'").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) as count FROM articles WHERE status='scheduled'").first<{ count: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) as count FROM articles WHERE status='draft'").first<{ count: number }>(),
    c.env.DB.prepare('SELECT AVG(aeo_score) as avg FROM articles').first<{ avg: number }>(),
    c.env.DB.prepare('SELECT SUM(word_count) as total FROM articles').first<{ total: number }>(),
  ]);

  return c.json({
    total: total?.count || 0,
    published: published?.count || 0,
    scheduled: scheduled?.count || 0,
    draft: draft?.count || 0,
    avgAeoScore: Math.round(aeoAvg?.avg || 0),
    totalWords: words?.total || 0,
  });
});

export default articles;
