// ============================================================
// N-Side Pro - TypeScript 타입 정의
// ============================================================

export type Bindings = {
  DB: D1Database;
  CACHE: KVNamespace;
  ASSETS: Fetcher;
  ARTICLE_QUEUE: Queue;
  // Secrets (wrangler secret put 으로 설정)
  JWT_SECRET: string;
  INDEXNOW_KEY: string;
  NAVER_CLIENT_ID: string;
  NAVER_CLIENT_SECRET: string;
  NAVER_AD_API_KEY: string;
  NAVER_AD_SECRET: string;
  NAVER_AD_CUSTOMER_ID: string;
  // Vars
  ENVIRONMENT: string;
  APP_URL: string;
};

export type Variables = {
  userId?: string;
};

export interface Article {
  id: string;
  keyword: string;
  platform: string;
  title: string;
  content: string;
  htmlContent: string;
  schemaJson: string;
  wordCount: number;
  aeoScore: number;
  status: 'draft' | 'scheduled' | 'published';
  createdAt: string;
  publishedAt: string | null;
}

export interface Keyword {
  id: string;
  term: string;
  monthlyVolume: number;
  competition: number;
  difficulty: 'easy' | 'medium' | 'hard';
  lastAnalyzed: string;
}

export interface Schedule {
  id: string;
  articleId: string;
  scheduledTime: string;
  status: 'pending' | 'success' | 'failed';
}

export interface IndexingLog {
  id: string;
  url: string;
  searchEngine: string;
  submittedAt: string;
  responseStatus: number;
}

export interface GenerateRequest {
  keyword: string;
  platform: 'naver' | 'tistory' | 'wordpress';
  wordCount: number;
  tone: 'formal' | 'casual' | 'expert';
  humanize: boolean;
  apiKey: string;
  naverClientId?: string;
  naverClientSecret?: string;
}

export interface AEOScore {
  total: number;
  breakdown: {
    questionHeadings: number;
    directAnswer: number;
    tableOfContents: number;
    faqSection: number;
    statsData: number;
    trustSignals: number;
    conversationalTone: number;
    entityMentions: number;
  };
  suggestions: string[];
}

export interface BatchJob {
  id: string;
  keywords: string[];
  platform: string;
  settings: Omit<GenerateRequest, 'keyword'>;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  total: number;
  createdAt: string;
}

export interface DecayAnalysis {
  url: string;
  decayScore: number;
  action: 'ok' | 'warning' | 'refresh' | 'rewrite';
  recommendation: string;
}
