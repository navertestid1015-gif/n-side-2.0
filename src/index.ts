// ============================================================
// N-Side Pro - 메인 Hono 애플리케이션
// Cloudflare Workers with Static Assets (2025 방식)
// ============================================================

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { timing } from 'hono/timing';
import { secureHeaders } from 'hono/secure-headers';
import type { Bindings, Variables } from './types';

// 라우트 임포트
import generateRoute from './routes/generate';
import keywordsRoute from './routes/keywords';
import articlesRoute from './routes/articles';
import schedulesRoute from './routes/schedules';

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// ============================================================
// 글로벌 미들웨어
// ============================================================
app.use('*', logger());
app.use('*', timing());
app.use('*', secureHeaders());
app.use('/api/*', cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'https://n-side-pro.workers.dev'],
  allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ============================================================
// API 라우트 등록
// ============================================================
app.route('/api/generate', generateRoute);
app.route('/api/keywords', keywordsRoute);
app.route('/api/articles', articlesRoute);
app.route('/api/schedules', schedulesRoute);

// ============================================================
// 헬스 체크
// ============================================================
app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    version: '1.0.0',
    platform: 'N-Side Pro',
    timestamp: new Date().toISOString(),
    environment: c.env?.ENVIRONMENT || 'development',
  });
});

// ============================================================
// IndexNow 키 파일 제공
// ============================================================
app.get('/:key{[a-f0-9]{32,64}\\.txt}', async (c) => {
  const key = c.env?.INDEXNOW_KEY || '';
  return c.text(key, 200, {
    'Content-Type': 'text/plain',
  });
});

// ============================================================
// Cloudflare Queue 컨슈머 (배치 글 생성 처리)
// ============================================================
export default {
  fetch: app.fetch,

  async queue(batch: MessageBatch<any>, env: Bindings): Promise<void> {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    
    for (const message of batch.messages) {
      const { batchId, keyword, platform, settings } = message.body;
      
      try {
        if (!settings?.apiKey) {
          message.ack();
          continue;
        }

        const genAI = new GoogleGenerativeAI(settings.apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-preview-04-17' });

        const prompt = `다음 키워드에 대한 SEO 최적화 블로그 글을 작성해주세요: ${keyword}
        
플랫폼: ${platform}
분량: ${settings.wordCount || 2000}자 이상
AEO 최적화 (질문형 H2, 핵심 답변 상단, FAQ 섹션, 목차 포함)`;

        const result = await model.generateContent(prompt);
        const content = result.response.text();

        if (env.DB) {
          await env.DB.prepare(`
            INSERT INTO articles (id, keyword, platform, content, word_count, aeo_score, status, batch_id, created_at)
            VALUES (?, ?, ?, ?, ?, 70, 'draft', ?, datetime('now'))
          `).bind(
            crypto.randomUUID(),
            keyword,
            platform,
            content,
            content.length,
            batchId
          ).run();
        }

        message.ack();
      } catch {
        message.retry();
      }
    }
  },
};
