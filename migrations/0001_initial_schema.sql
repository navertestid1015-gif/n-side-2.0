-- ============================================================
-- N-Side Pro - 초기 데이터베이스 스키마
-- Cloudflare D1 (SQLite) 마이그레이션
-- ============================================================

-- 글(Articles) 테이블
CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  keyword TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'naver',
  title TEXT,
  content TEXT,
  html_content TEXT,
  schema_json TEXT,
  word_count INTEGER DEFAULT 0,
  aeo_score INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'scheduled', 'published')),
  batch_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  published_at DATETIME
);

-- 키워드(Keywords) 테이블
CREATE TABLE IF NOT EXISTS keywords (
  id TEXT PRIMARY KEY,
  term TEXT UNIQUE NOT NULL,
  monthly_volume INTEGER DEFAULT 0,
  competition INTEGER DEFAULT 0,
  difficulty TEXT DEFAULT 'medium' CHECK(difficulty IN ('easy', 'medium', 'hard')),
  last_analyzed DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 스케줄(Schedules) 테이블
CREATE TABLE IF NOT EXISTS schedules (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL,
  scheduled_time DATETIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'success', 'failed')),
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- 색인 로그(Indexing Log) 테이블
CREATE TABLE IF NOT EXISTS indexing_log (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  search_engine TEXT NOT NULL,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  response_status INTEGER
);

-- 배치 작업(Batch Jobs) 테이블
CREATE TABLE IF NOT EXISTS batch_jobs (
  id TEXT PRIMARY KEY,
  keywords_json TEXT NOT NULL,
  platform TEXT NOT NULL,
  total INTEGER DEFAULT 0,
  completed INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued', 'processing', 'completed', 'failed')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 인덱스 생성 (검색 성능 최적화)
CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_keyword ON articles(keyword);
CREATE INDEX IF NOT EXISTS idx_articles_created_at ON articles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_batch_id ON articles(batch_id);
CREATE INDEX IF NOT EXISTS idx_keywords_term ON keywords(term);
CREATE INDEX IF NOT EXISTS idx_schedules_article_id ON schedules(article_id);
CREATE INDEX IF NOT EXISTS idx_schedules_time ON schedules(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_indexing_url ON indexing_log(url);
