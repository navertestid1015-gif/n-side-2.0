-- N-Side Pro 샘플 데이터
-- 테스트 키워드 데이터
INSERT OR IGNORE INTO keywords (id, term, monthly_volume, competition, difficulty, last_analyzed) VALUES 
  ('kw-001', '다이어트 방법', 85000, 75, 'hard', datetime('now')),
  ('kw-002', '재테크 초보', 42000, 50, 'medium', datetime('now')),
  ('kw-003', '주식 투자 방법', 120000, 85, 'hard', datetime('now')),
  ('kw-004', '영어 공부법', 38000, 40, 'medium', datetime('now')),
  ('kw-005', '갤럭시 추천', 25000, 30, 'easy', datetime('now'));

-- 테스트 글 데이터
INSERT OR IGNORE INTO articles (id, keyword, platform, word_count, aeo_score, status, created_at) VALUES 
  ('art-001', '다이어트 방법', 'naver', 2500, 82, 'published', datetime('now', '-2 days')),
  ('art-002', '재테크 초보', 'tistory', 2100, 75, 'scheduled', datetime('now', '-1 day')),
  ('art-003', '영어 공부법', 'naver', 1800, 68, 'draft', datetime('now'));
