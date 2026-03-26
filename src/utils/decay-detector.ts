// ============================================================
// N-Side Pro - 콘텐츠 부패(Content Decay) 감지 시스템
// ============================================================

import type { DecayAnalysis } from '../types';

/**
 * 콘텐츠 부패 점수 계산
 * @param trafficNow 현재 트래픽
 * @param traffic8WeeksAgo 8주 전 트래픽
 */
export function calculateDecayScore(trafficNow: number, traffic8WeeksAgo: number): number {
  if (traffic8WeeksAgo === 0) return 0;
  return Math.max(0, ((traffic8WeeksAgo - trafficNow) / traffic8WeeksAgo) * 100);
}

/**
 * 부패 점수에 따른 조치 결정
 */
export function analyzeDecay(url: string, decayScore: number): DecayAnalysis {
  let action: DecayAnalysis['action'];
  let recommendation: string;

  if (decayScore < 10) {
    action = 'ok';
    recommendation = '✅ 콘텐츠 상태 양호. 유지 관리 권장.';
  } else if (decayScore < 20) {
    action = 'warning';
    recommendation = '⚠️ 주의 단계. 제목 및 메타 설명 업데이트를 고려하세요.';
  } else if (decayScore < 40) {
    action = 'refresh';
    recommendation = '🔄 리프레시 필요. 내용 보강 및 최신 정보를 추가하세요. (최근 통계, 새로운 사례 등)';
  } else {
    action = 'rewrite';
    recommendation = '❗ 즉시 재생성 권장. 트래픽이 40% 이상 감소했습니다. 글 전면 재작성이 필요합니다.';
  }

  return { url, decayScore, action, recommendation };
}

/**
 * PageSpeed Insights API를 통한 Core Web Vitals 분석
 */
export async function analyzePageSpeed(url: string, apiKey: string): Promise<{
  lcp: number;
  fid: number;
  cls: number;
  score: number;
}> {
  try {
    const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=mobile&key=${apiKey}`;
    const response = await fetch(apiUrl);
    const data = await response.json() as any;

    const metrics = data.loadingExperience?.metrics || {};
    const categories = data.lighthouseResult?.categories || {};

    return {
      lcp: metrics.LARGEST_CONTENTFUL_PAINT_MS?.percentile || 0,
      fid: metrics.FIRST_INPUT_DELAY_MS?.percentile || 0,
      cls: metrics.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile || 0,
      score: Math.round((categories.performance?.score || 0) * 100),
    };
  } catch {
    return { lcp: 0, fid: 0, cls: 0, score: 0 };
  }
}

/**
 * 최적 발행 시간 추천
 */
export function getOptimalPublishTime(competitionLevel: number): string {
  if (competitionLevel < 30) {
    // 경쟁도 낮음 → 평일 오전 7-9시
    const days = ['월', '화', '수', '목', '금'];
    const day = days[Math.floor(Math.random() * days.length)];
    const hour = 7 + Math.floor(Math.random() * 2);
    return `${day}요일 오전 ${hour}시`;
  } else {
    // 경쟁도 높음 → 월/화 새벽 1-3시 (검색 봇 활성 시간)
    const day = Math.random() > 0.5 ? '월' : '화';
    const hour = 1 + Math.floor(Math.random() * 2);
    return `${day}요일 새벽 ${hour}시`;
  }
}

/**
 * 30일 자동 배분 스케줄링
 */
export function generateAutoSchedule(
  articleCount: number,
  startDate: Date = new Date()
): Array<{ date: string; time: string }> {
  const schedule: Array<{ date: string; time: string }> = [];
  const totalDays = 30;
  
  // 30일에 걸쳐 균등 배분
  const intervalDays = Math.max(1, Math.floor(totalDays / articleCount));
  
  for (let i = 0; i < articleCount; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + (i * intervalDays));
    
    // 오전 9시 KST (UTC+9)
    schedule.push({
      date: date.toISOString().split('T')[0],
      time: '09:00 KST',
    });
  }
  
  return schedule;
}
