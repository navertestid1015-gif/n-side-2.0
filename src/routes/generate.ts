// ============================================================
// N-Side Pro - AI 글 생성 API 라우트 (SSE 스트리밍)
// Google Gemini 2.5 Flash 사용
// ============================================================

import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { calculateAEOScore } from '../utils/aeo-scorer';
import { humanizeText } from '../utils/humanizer';
import { submitToIndexNow, generateSchemaMarkup } from '../utils/indexnow';
import type { Bindings, Variables, GenerateRequest } from '../types';

const generate = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// ============================================================
// 마스터 SEO 프롬프트 생성기
// ============================================================
function buildPrompt(req: GenerateRequest): string {
  const toneGuide = {
    formal: '존댓말을 사용하되 전문적이고 신뢰감 있는 어조로 작성',
    casual: '친근하고 대화하듯이 ~해요, ~인데요 어미를 자연스럽게 혼합',
    expert: '전문 용어를 사용하되 일반인도 이해할 수 있도록 친절하게 설명',
  };

  const platformGuide = {
    naver: '네이버 블로그 SEO 최적화. 네이버 AI 브리핑(Cue:) 인용 가능성 최대화.',
    tistory: '티스토리 블로그 최적화. 구글 검색 SEO와 가독성 균형.',
    wordpress: '워드프레스 최적화. 국제 SEO와 한국 검색 동시 최적화.',
  };

  return `당신은 대한민국 최고의 SEO 블로그 작가입니다. 네이버 AI 브리핑(Cue:)과 구글 AI Overview에 인용될 수 있는 최고 품질의 콘텐츠를 생성합니다.

## 작성 지침

**키워드**: ${req.keyword}
**플랫폼**: ${platformGuide[req.platform]}
**어조**: ${toneGuide[req.tone]}
**목표 분량**: ${req.wordCount}자 이상

## AEO 최적화 필수 규칙 (이 규칙을 반드시 준수하세요)

1. **핵심 답변 상단 배치**: 서론 두 번째 문단에 "${req.keyword}"에 대한 직접적이고 명확한 핵심 답변을 제시
2. **질문형 H2 사용**: 소제목은 반드시 "~란?", "~방법", "~이유", "~차이", "~추천" 형식 포함
3. **목차 필수 포함**: 글 상단에 ## 목차 섹션으로 전체 구성 나열
4. **FAQ 섹션 필수**: 글 하단에 자주 묻는 질문 3-5개 Q&A 형식 포함
5. **통계/데이터 인용**: 최소 3개 이상의 구체적 수치, 연도, 출처 포함
6. **신뢰 신호 포함**: 전문성을 나타내는 내용, 참고 자료 언급

## 구조 형식 (반드시 마크다운으로 작성)

\`\`\`
# [제목: 키워드 포함, 30자 이내, 클릭 유도형]

## 목차
1. [소제목1]
2. [소제목2]
...

[도입부: 2-3문장, 키워드 자연스럽게 포함]

**핵심 요약**: ${req.keyword}에 대한 핵심 답변을 여기에 1-2문장으로 직접 제시합니다.

## [소제목1: ~란? 형식]
[본문 내용]

## [소제목2: ~방법 형식]
[본문 내용]

...

## 자주 묻는 질문 (FAQ)
**Q. [질문1]?**
A. [답변1]

**Q. [질문2]?**
A. [답변2]
\`\`\`

## 인간화 지침 (AI 탐지 회피)
- 문장 길이를 의도적으로 불규칙하게 (짧은 1문장 단락과 긴 단락 혼합)
- 구어체 표현 자연스럽게 혼합 (사실, 그런데, 어쨌든 등)
- 1인칭 경험 표현 1-2회 삽입 (제가 직접 해보니, 실제로 써보면 등)

지금 바로 "${req.keyword}" 주제의 SEO 최적화 블로그 글을 작성해주세요.`;
}

// ============================================================
// POST /api/generate - 단일 글 스트리밍 생성
// ============================================================
generate.post('/', async (c) => {
  const body = await c.req.json<GenerateRequest>();
  
  if (!body.apiKey) {
    return c.json({ error: 'Gemini API 키가 필요합니다.' }, 400);
  }
  if (!body.keyword) {
    return c.json({ error: '키워드를 입력해주세요.' }, 400);
  }

  return streamSSE(c, async (stream) => {
    try {
      const genAI = new GoogleGenerativeAI(body.apiKey);
      const model = genAI.getGenerativeModel({ 
        model: 'gemini-2.5-flash-preview-04-17',
        generationConfig: {
          temperature: 0.9,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192,
        },
      });

      const prompt = buildPrompt(body);
      const result = await model.generateContentStream(prompt);
      
      let fullContent = '';
      
      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          fullContent += text;
          await stream.writeSSE({
            data: JSON.stringify({ type: 'chunk', content: text }),
            event: 'message',
          });
        }
      }

      // 인간화 처리
      if (body.humanize) {
        fullContent = humanizeText(fullContent, 2);
      }

      // AEO 점수 계산
      const aeoScore = calculateAEOScore(fullContent, '');

      // 스키마 마크업 생성
      const schemaJson = generateSchemaMarkup({
        type: 'Article',
        title: body.keyword,
        description: fullContent.slice(0, 200),
        url: `${c.env?.APP_URL || 'https://example.com'}/blog/${encodeURIComponent(body.keyword)}`,
        datePublished: new Date().toISOString(),
        dateModified: new Date().toISOString(),
      });

      // DB 저장 (waitUntil 패턴으로 응답 후 처리)
      const articleId = crypto.randomUUID();
      
      if (c.env?.DB) {
        c.executionCtx?.waitUntil(
          c.env.DB.prepare(`
            INSERT INTO articles (id, keyword, platform, content, schema_json, word_count, aeo_score, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', datetime('now'))
          `).bind(
            articleId,
            body.keyword,
            body.platform,
            fullContent,
            schemaJson,
            fullContent.length,
            aeoScore.total
          ).run()
        );
      }

      // 완료 이벤트 전송
      await stream.writeSSE({
        data: JSON.stringify({
          type: 'complete',
          articleId,
          aeoScore,
          schemaJson,
          wordCount: fullContent.length,
        }),
        event: 'complete',
      });

    } catch (error) {
      await stream.writeSSE({
        data: JSON.stringify({ 
          type: 'error', 
          message: error instanceof Error ? error.message : 'AI 생성 중 오류가 발생했습니다.' 
        }),
        event: 'error',
      });
    }
  });
});

// ============================================================
// POST /api/generate/batch - 배치(대량) 글 생성 큐 등록
// ============================================================
generate.post('/batch', async (c) => {
  const { keywords, platform, settings } = await c.req.json();
  
  if (!keywords?.length) {
    return c.json({ error: '키워드 목록이 필요합니다.' }, 400);
  }
  
  if (keywords.length > 100) {
    return c.json({ error: '한 번에 최대 100개까지 처리 가능합니다.' }, 400);
  }

  const batchId = crypto.randomUUID();
  
  // 큐에 작업 등록
  if (c.env?.ARTICLE_QUEUE) {
    for (const keyword of keywords) {
      await c.env.ARTICLE_QUEUE.send({
        batchId,
        keyword,
        platform,
        settings,
      });
    }
  }

  // DB에 배치 작업 기록
  if (c.env?.DB) {
    await c.env.DB.prepare(`
      INSERT INTO batch_jobs (id, keywords_json, platform, total, status, created_at)
      VALUES (?, ?, ?, ?, 'queued', datetime('now'))
    `).bind(
      batchId,
      JSON.stringify(keywords),
      platform,
      keywords.length
    ).run().catch(() => {});
  }

  return c.json({
    success: true,
    batchId,
    queued: keywords.length,
    message: `${keywords.length}개의 키워드가 생성 큐에 추가되었습니다.`,
    estimatedTime: `약 ${Math.ceil(keywords.length * 1.5)}분`,
  });
});

// ============================================================
// GET /api/generate/batch/:id - 배치 진행 상황 조회
// ============================================================
generate.get('/batch/:id', async (c) => {
  const batchId = c.req.param('id');
  
  if (!c.env?.DB) {
    return c.json({ error: 'DB 연결 오류' }, 500);
  }

  const job = await c.env.DB.prepare(`
    SELECT * FROM batch_jobs WHERE id = ?
  `).bind(batchId).first();

  if (!job) {
    return c.json({ error: '배치 작업을 찾을 수 없습니다.' }, 404);
  }

  const completed = await c.env.DB.prepare(`
    SELECT COUNT(*) as count FROM articles WHERE batch_id = ?
  `).bind(batchId).first<{ count: number }>();

  return c.json({
    ...job,
    completed: completed?.count || 0,
  });
});

export default generate;
