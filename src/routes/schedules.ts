// ============================================================
// N-Side Pro - 스케줄 관리 API
// ============================================================

import { Hono } from 'hono';
import { generateAutoSchedule, getOptimalPublishTime } from '../utils/decay-detector';
import type { Bindings, Variables } from '../types';

const schedules = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// GET /api/schedules - 스케줄 목록
schedules.get('/', async (c) => {
  if (!c.env?.DB) return c.json({ schedules: [] });

  const { results } = await c.env.DB.prepare(`
    SELECT s.*, a.keyword, a.aeo_score
    FROM schedules s
    JOIN articles a ON s.article_id = a.id
    ORDER BY s.scheduled_time ASC
    LIMIT 50
  `).all();

  return c.json({ schedules: results });
});

// POST /api/schedules/auto - 자동 배분 스케줄 생성
schedules.post('/auto', async (c) => {
  const { articleIds, startDate, competitionLevel } = await c.req.json();

  if (!articleIds?.length) {
    return c.json({ error: '글 ID 목록이 필요합니다.' }, 400);
  }

  const schedule = generateAutoSchedule(articleIds.length, startDate ? new Date(startDate) : undefined);
  const optimalTime = getOptimalPublishTime(competitionLevel || 50);

  if (c.env?.DB) {
    for (let i = 0; i < articleIds.length; i++) {
      await c.env.DB.prepare(`
        INSERT INTO schedules (id, article_id, scheduled_time, status)
        VALUES (?, ?, ?, 'pending')
      `).bind(
        crypto.randomUUID(),
        articleIds[i],
        `${schedule[i].date}T09:00:00+09:00`
      ).run().catch(() => {});
    }
  }

  return c.json({
    success: true,
    scheduled: articleIds.length,
    schedule: schedule.slice(0, 5),
    optimalTime,
    message: `${articleIds.length}개의 글이 30일에 걸쳐 자동 배분되었습니다.`,
  });
});

// DELETE /api/schedules/:id - 스케줄 취소
schedules.delete('/:id', async (c) => {
  const id = c.req.param('id');
  if (!c.env?.DB) return c.json({ error: 'DB 오류' }, 500);

  await c.env.DB.prepare('DELETE FROM schedules WHERE id = ?').bind(id).run();
  return c.json({ success: true });
});

// GET /api/schedules/optimal - 최적 발행 시간 추천
schedules.get('/optimal', async (c) => {
  const competition = parseInt(c.req.query('competition') || '50');
  const optimalTime = getOptimalPublishTime(competition);

  return c.json({
    optimalTime,
    tips: [
      '경쟁도 낮은 키워드: 평일 오전 7-9시 발행 권장',
      '경쟁도 높은 키워드: 월/화 새벽 1-3시 발행 (봇 크롤링 활발)',
      '네이버 업데이트 시간: 주로 오전 6-9시',
    ],
  });
});

export default schedules;
