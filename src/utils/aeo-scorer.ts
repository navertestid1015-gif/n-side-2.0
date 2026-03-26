// ============================================================
// N-Side Pro - AEO (Answer Engine Optimization) 점수 계산기
// 네이버 AI 브리핑(Cue:) 인용 가능성을 0~100점으로 채점
// ============================================================

import type { AEOScore } from '../types';

export function calculateAEOScore(content: string, htmlContent: string): AEOScore {
  let score = 100;
  const suggestions: string[] = [];
  const breakdown = {
    questionHeadings: 0,
    directAnswer: 0,
    tableOfContents: 0,
    faqSection: 0,
    statsData: 0,
    trustSignals: 0,
    conversationalTone: 0,
    entityMentions: 0,
  };

  // 1. 질문형 H2 헤딩 (15점)
  const hasQuestionH2 = /##\s+.*?(란\?|방법|이유|뜻|의미|차이|추천|비교|정리|알아보기|살펴보기)/m.test(content);
  if (hasQuestionH2) {
    breakdown.questionHeadings = 15;
  } else {
    score -= 15;
    suggestions.push('❌ 질문형 H2 헤딩이 없습니다. "~란?", "~방법", "~이유" 형식의 소제목을 추가하세요.');
  }

  // 2. 핵심 답변 상단 배치 (15점) - 첫 30% 이내에 핵심 답변
  const contentChunks = content.split('\n').filter(l => l.trim());
  const firstThirtyPercent = contentChunks.slice(0, Math.ceil(contentChunks.length * 0.3)).join('\n');
  const hasDirectAnswer = /핵심|요약|결론|정리하면|간단히 말하면|한마디로|즉,|따라서/.test(firstThirtyPercent);
  if (hasDirectAnswer) {
    breakdown.directAnswer = 15;
  } else {
    score -= 15;
    suggestions.push('❌ 핵심 답변이 상단(30% 이내)에 없습니다. 서론 두 번째 문단에 직접 답변을 제시하세요.');
  }

  // 3. 목차(TOC) 존재 (10점)
  const hasTOC = /목차|차례|\*\s+\[|##\s+목차/i.test(content) || 
                  content.includes('## 목차') || 
                  /\d+\.\s+.+\n\d+\.\s+/.test(content);
  if (hasTOC) {
    breakdown.tableOfContents = 10;
  } else {
    score -= 10;
    suggestions.push('❌ 목차(TOC)가 없습니다. 글 상단에 H2/H3 목록으로 구성된 목차를 추가하세요.');
  }

  // 4. FAQ 섹션 (10점)
  const hasFAQ = /FAQ|자주 묻는|궁금한 점|Q:|Q\.|질문|답변/.test(content);
  if (hasFAQ) {
    breakdown.faqSection = 10;
  } else {
    score -= 10;
    suggestions.push('❌ FAQ 섹션이 없습니다. 글 하단에 자주 묻는 질문 섹션을 추가하세요.');
  }

  // 5. 통계/데이터 인용 (8점)
  const hasStats = /\d+%|\d+만|\d+억|\d{4}년|출처|연구|조사|통계|데이터/.test(content);
  if (hasStats) {
    breakdown.statsData = 8;
  } else {
    score -= 8;
    suggestions.push('❌ 통계/데이터가 없습니다. 숫자(%), 연도, 출처가 있는 데이터를 인용하세요.');
  }

  // 6. 신뢰 신호 (7점)
  const hasTrustSignals = /작성자|전문가|경력|자격증|참고문헌|출처|자료/.test(content);
  if (hasTrustSignals) {
    breakdown.trustSignals = 7;
  } else {
    score -= 7;
    suggestions.push('❌ 신뢰 신호가 없습니다. 작성자 정보, 참고자료, 전문성을 나타내는 내용을 추가하세요.');
  }

  // 7. 대화체 문체 (5점)
  const isConversational = /해요|인데요|거든요|이에요|했는데|보면|경우에는|때문에/.test(content);
  if (isConversational) {
    breakdown.conversationalTone = 5;
  } else {
    score -= 5;
    suggestions.push('❌ 대화체가 부족합니다. ~해요, ~인데요 같은 친근한 어미를 사용하세요.');
  }

  // 8. 엔티티(브랜드/인물/장소) 언급 (5점)
  const hasEntities = /네이버|구글|카카오|삼성|LG|현대|서울|부산|대한민국/.test(content);
  if (hasEntities) {
    breakdown.entityMentions = 5;
  } else {
    score -= 5;
    suggestions.push('⚠️ 구체적인 브랜드/장소명 언급이 없습니다. 관련 엔티티를 자연스럽게 포함하세요.');
  }

  // 최종 점수 보정 (0~100 범위)
  score = Math.max(0, Math.min(100, score));

  return {
    total: score,
    breakdown,
    suggestions,
  };
}

// AEO 등급 반환
export function getAEOGrade(score: number): { grade: string; color: string; description: string } {
  if (score >= 90) return { grade: 'S', color: '#10b981', description: 'AI 브리핑 인용 최적화' };
  if (score >= 75) return { grade: 'A', color: '#3b82f6', description: '상위 SEO 최적화' };
  if (score >= 60) return { grade: 'B', color: '#f59e0b', description: '기본 최적화 완료' };
  if (score >= 45) return { grade: 'C', color: '#f97316', description: '개선 필요' };
  return { grade: 'D', color: '#ef4444', description: '대폭 개선 필요' };
}
