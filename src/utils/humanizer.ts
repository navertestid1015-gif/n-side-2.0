// ============================================================
// N-Side Pro - 인간화(Humanization) 알고리즘
// AI 탐지 회피를 위한 Perplexity & Burstiness 조절
// ============================================================

// 한국어 구어체 어미 변환 맵
const FORMAL_TO_CASUAL_MAP: Record<string, string> = {
  '입니다.': '이에요.',
  '합니다.': '해요.',
  '됩니다.': '돼요.',
  '있습니다.': '있어요.',
  '없습니다.': '없어요.',
  '합니다': '해요',
  '입니다': '이에요',
  '됩니다': '돼요',
  '것입니다': '거예요',
  '이라고 합니다': '이라고 해요',
  '라고 합니다': '라고 해요',
  '하겠습니다': '할게요',
  '드리겠습니다': '드릴게요',
};

// 구어체 접속사 목록
const COLLOQUIAL_CONJUNCTIONS = [
  '사실', '그런데', '아무튼', '어쨌든', '솔직히', 
  '실제로', '특히', '무엇보다', '중요한 건', '생각해보면',
];

// 개인 경험 삽입 문구
const PERSONAL_EXPERIENCE_PHRASES = [
  '제가 직접 써봤는데요,',
  '실제로 경험해보니까',
  '주변에서 많이 물어보는데,',
  '저도 처음엔 몰랐는데,',
  '솔직히 말씀드리면,',
];

/**
 * 텍스트 인간화 처리
 * @param text 원본 AI 생성 텍스트
 * @param level 인간화 강도 (1: 약함, 2: 보통, 3: 강함)
 */
export function humanizeText(text: string, level: 1 | 2 | 3 = 2): string {
  let result = text;

  // 1단계: 어미 변환 (항상 적용)
  result = applyFormalToCasual(result);

  if (level >= 2) {
    // 2단계: 문장 길이 불규칙화 (Burstiness)
    result = applyBurstiness(result);
    // 2단계: 구어체 접속사 삽입
    result = insertColloquialConjunctions(result);
  }

  if (level >= 3) {
    // 3단계: 개인 경험 문구 삽입
    result = insertPersonalExperience(result);
    // 3단계: 반복 단어 변환
    result = diversifyRepetitions(result);
  }

  return result;
}

/**
 * 공식체 → 구어체 어미 변환
 */
function applyFormalToCasual(text: string): string {
  let result = text;
  
  // 헤딩(##)은 건드리지 않음
  const lines = result.split('\n');
  return lines.map(line => {
    if (line.startsWith('#')) return line;
    
    let processed = line;
    for (const [formal, casual] of Object.entries(FORMAL_TO_CASUAL_MAP)) {
      // 50% 확률로 변환 (완전히 구어체만 쓰면 어색하므로)
      if (Math.random() > 0.5) {
        processed = processed.replaceAll(formal, casual);
      }
    }
    return processed;
  }).join('\n');
}

/**
 * 문장 길이 불규칙화 (Burstiness 증가)
 * AI 텍스트는 균일한 문장 길이가 특징 → 의도적으로 불규칙하게 만듦
 */
function applyBurstiness(text: string): string {
  const paragraphs = text.split('\n\n');
  return paragraphs.map((para, idx) => {
    if (para.startsWith('#') || para.trim() === '') return para;
    
    // 3문단에 1번 꼴로 짧은 단문 단락 추가
    if (idx % 3 === 0 && para.length > 100) {
      const sentences = para.split(/(?<=[.!?])\s+/);
      if (sentences.length > 2) {
        // 첫 문장을 독립 단락으로
        return sentences[0] + '\n\n' + sentences.slice(1).join(' ');
      }
    }
    return para;
  }).join('\n\n');
}

/**
 * 구어체 접속사 자연스럽게 삽입
 */
function insertColloquialConjunctions(text: string): string {
  const paragraphs = text.split('\n\n');
  return paragraphs.map((para, idx) => {
    if (para.startsWith('#') || para.trim() === '' || idx === 0) return para;
    
    // 4문단에 1번 꼴로 접속사 삽입
    if (idx % 4 === 2) {
      const conjunction = COLLOQUIAL_CONJUNCTIONS[idx % COLLOQUIAL_CONJUNCTIONS.length];
      // 문장 시작에 자연스럽게 삽입
      return para.replace(/^/, `${conjunction}, `);
    }
    return para;
  }).join('\n\n');
}

/**
 * 개인 경험 문구 삽입
 */
function insertPersonalExperience(text: string): string {
  const paragraphs = text.split('\n\n');
  let insertCount = 0;
  
  return paragraphs.map((para, idx) => {
    if (para.startsWith('#') || para.trim() === '' || insertCount >= 2) return para;
    
    // 글 중반부에 1-2회 삽입
    if (idx >= Math.floor(paragraphs.length * 0.3) && idx % 5 === 0) {
      const phrase = PERSONAL_EXPERIENCE_PHRASES[insertCount % PERSONAL_EXPERIENCE_PHRASES.length];
      insertCount++;
      return `${phrase} ${para}`;
    }
    return para;
  }).join('\n\n');
}

/**
 * 반복 단어 다양화
 */
function diversifyRepetitions(text: string): string {
  const synonyms: Record<string, string[]> = {
    '중요한': ['핵심적인', '필수적인', '꼭 필요한', '반드시'],
    '방법': ['방식', '방법론', '노하우', '팁'],
    '확인': ['체크', '점검', '살펴보기', '검토'],
    '사용': ['활용', '이용', '적용', '사용'],
    '효과': ['효능', '결과', '성과', '이점'],
  };

  let result = text;
  for (const [word, alternatives] of Object.entries(synonyms)) {
    const regex = new RegExp(word, 'g');
    let count = 0;
    result = result.replace(regex, (match) => {
      count++;
      // 3번 이상 반복 시 대체어 사용
      if (count > 2) {
        return alternatives[count % alternatives.length];
      }
      return match;
    });
  }
  return result;
}

/**
 * Perplexity(예측 불가능성) 점수 계산 (0-1)
 */
export function calculatePerplexity(text: string): number {
  const sentences = text.split(/[.!?]/);
  const lengths = sentences.filter(s => s.trim().length > 0).map(s => s.trim().length);
  if (lengths.length < 2) return 0;
  
  const avg = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const variance = lengths.reduce((sum, len) => sum + Math.pow(len - avg, 2), 0) / lengths.length;
  const stdDev = Math.sqrt(variance);
  
  // 표준편차가 클수록 perplexity 높음 (AI 탐지 회피에 유리)
  return Math.min(1, stdDev / avg);
}
