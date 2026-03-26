# ⚡ N-Side Pro

**한국형 블로그 SEO 자동화 플랫폼** | Cloudflare Workers + Hono + React 19

> 2025-2026 최신 기술 스택으로 구축된 AI 기반 네이버·티스토리 SEO 블로그 자동화 시스템

[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F48120?logo=cloudflare)](https://workers.cloudflare.com)
[![Hono](https://img.shields.io/badge/Hono-4.x-E36002)](https://hono.dev)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![Gemini](https://img.shields.io/badge/Gemini-2.5_Flash-4285F4?logo=google)](https://aistudio.google.com)

---

## 🚀 주요 기능

| 기능 | 설명 |
|------|------|
| 🤖 AI 글 자동 생성 | Gemini 2.5 Flash SSE 스트리밍으로 2,000자+ 고품질 글 생성 |
| 📊 AEO 점수 계산 | 네이버 AI 브리핑(Cue:) 인용 최적화 100점 채점 |
| 🧬 인간화 알고리즘 | Perplexity & Burstiness 조절로 AI 탐지 회피 |
| 🔍 키워드 검색량 분석 | 네이버 검색광고 API HMAC 인증 프록시 |
| 📦 배치(대량) 생성 | Cloudflare Queues로 100개 키워드 비동기 처리 |
| 📅 30일 자동 스케줄링 | 최적 발행 시간 추천 및 자동 배분 |
| ⚡ IndexNow 색인 | 발행 즉시 네이버·Bing 색인 요청 |
| 📉 콘텐츠 부패 감지 | 트래픽 감소 감지 및 갱신 권장 |

---

## 🏗️ 기술 스택

### Backend
- **Runtime**: Cloudflare Workers (2025 Static Assets 방식)
- **Framework**: Hono 4.x
- **Database**: Cloudflare D1 (SQLite)
- **Cache**: Cloudflare KV
- **Queue**: Cloudflare Queues
- **AI**: Google Gemini 2.5 Flash

### Frontend
- **Framework**: React 19 + TypeScript
- **Build**: Vite 6
- **Styling**: TailwindCSS 4
- **State**: Zustand (with persist)
- **Charts**: Recharts
- **Router**: React Router v7

---

## 📁 프로젝트 구조

```
n-side-pro/
├── src/                  # Cloudflare Workers 백엔드
│   ├── index.ts          # 메인 Hono 앱
│   ├── routes/
│   │   ├── generate.ts   # AI 생성 API (SSE 스트리밍)
│   │   ├── articles.ts   # 글 관리 API
│   │   ├── keywords.ts   # 키워드 분석 API
│   │   └── schedules.ts  # 스케줄 관리 API
│   ├── utils/
│   │   ├── aeo-scorer.ts    # AEO 점수 계산
│   │   ├── humanizer.ts     # 인간화 알고리즘
│   │   ├── indexnow.ts      # IndexNow 프로토콜
│   │   └── decay-detector.ts # 콘텐츠 부패 감지
│   └── types/index.ts    # TypeScript 타입 정의
├── frontend/             # React SPA
│   └── src/
│       ├── pages/        # 대시보드, 생성, 배치, 키워드 등
│       ├── components/   # 사이드바, 로딩 스피너
│       └── stores/       # Zustand 설정 스토어
├── migrations/           # D1 SQL 마이그레이션
├── guide/                # 초보자 가이드 PDF + HTML
│   └── N-Side-Pro-초보자-완전-가이드.pdf
├── wrangler.jsonc        # Cloudflare 설정
└── ecosystem.config.cjs  # PM2 로컬 개발 설정
```

---

## 🚀 빠른 시작

### 1. 클론 & 설치
```bash
git clone https://github.com/YOUR_USERNAME/n-side-pro.git
cd n-side-pro
npm run setup
```

### 2. D1 데이터베이스 생성
```bash
wrangler d1 create n-side-db
# 출력된 database_id를 wrangler.jsonc에 입력
```

### 3. DB 마이그레이션
```bash
npm run db:migrate:local
```

### 4. 환경 변수 설정
```bash
cp .dev.vars.example .dev.vars
# .dev.vars 파일을 열어서 API 키 입력
```

### 5. 로컬 실행
```bash
npm run build
pm2 start ecosystem.config.cjs
# http://localhost:3000 접속
```

### 6. 배포
```bash
wrangler deploy
```

---

## 🔑 필요한 API 키

| API | 용도 | 발급 주소 | 비용 |
|-----|------|-----------|------|
| Google Gemini | AI 글 생성 | [aistudio.google.com](https://aistudio.google.com) | 무료(제한)/유료 |
| 네이버 검색 API | 블로그 검색 | [developers.naver.com](https://developers.naver.com) | 무료 |
| 네이버 검색광고 API | 키워드 검색량 | [searchad.naver.com](https://searchad.naver.com) | 무료 |
| IndexNow Key | 즉시 색인 | 직접 생성 (UUID) | 무료 |

> 📖 자세한 발급 방법은 `guide/N-Side-Pro-초보자-완전-가이드.pdf` 참고

---

## 💰 예상 비용 (월 1,000개 글 기준)

| 서비스 | 비용 |
|--------|------|
| Cloudflare Workers/D1/KV | 무료 |
| Google Gemini 2.5 Flash | ~$8~13 |
| 네이버 API | 무료 |
| **합계** | **~$8~13/월** |

---

## 📊 AEO 점수 기준

| 등급 | 점수 | 의미 |
|------|------|------|
| S | 90-100 | AI 브리핑 인용 최적화 ⭐ |
| A | 75-89 | 상위 SEO 최적화 |
| B | 60-74 | 기본 최적화 완료 |
| C | 45-59 | 개선 필요 |
| D | 0-44 | 재생성 권장 |

---

## 📚 문서

- [초보자 가이드 PDF](./guide/N-Side-Pro-초보자-완전-가이드.pdf) - 설치부터 운영까지
- [기술 명세서](./N-Side-Pro-기술명세.md) - 상세 아키텍처 문서

---

## 🔧 개발 명령어

```bash
npm run build          # 전체 빌드 (프론트+백엔드)
npm run build:frontend # 프론트엔드만 빌드
npm run db:migrate:local # 로컬 DB 마이그레이션
npm run db:seed        # 샘플 데이터 삽입
npm run deploy         # Cloudflare 배포
```

---

## 📝 라이선스

MIT License - 자유롭게 사용, 수정, 배포 가능

---

> 🇰🇷 Made for Korean Blog SEO | Powered by Cloudflare Workers + Google Gemini
