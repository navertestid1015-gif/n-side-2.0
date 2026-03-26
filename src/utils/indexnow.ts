// ============================================================
// N-Side Pro - IndexNow 프로토콜 구현
// 글 발행 즉시 네이버/Bing 봇에 색인 요청
// ============================================================

interface IndexNowRequest {
  host: string;
  key: string;
  urlList: string[];
}

/**
 * IndexNow 프로토콜로 검색엔진에 색인 요청 제출
 */
export async function submitToIndexNow(
  urlList: string[],
  key: string,
  host: string
): Promise<{ success: boolean; results: Record<string, number> }> {
  const results: Record<string, number> = {};
  
  const endpoints = [
    'https://searchadvisor.naver.com/indexnow',
    'https://api.indexnow.org/indexnow',
    'https://www.bing.com/indexnow',
  ];

  const payload: IndexNowRequest = {
    host,
    key,
    urlList: urlList.slice(0, 10000), // IndexNow 최대 URL 수
  };

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      results[endpoint] = response.status;
    } catch {
      results[endpoint] = 0;
    }
  }

  const success = Object.values(results).some(status => status === 200 || status === 202);
  return { success, results };
}

/**
 * JSON-LD 스키마 자동 생성 (Article, FAQPage, HowTo)
 */
export function generateSchemaMarkup(options: {
  type: 'Article' | 'FAQPage' | 'HowTo';
  title: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  faqs?: Array<{ question: string; answer: string }>;
  steps?: Array<{ name: string; text: string }>;
}): string {
  const baseSchema = {
    '@context': 'https://schema.org',
    '@type': options.type,
  };

  if (options.type === 'Article') {
    return JSON.stringify({
      ...baseSchema,
      headline: options.title,
      description: options.description,
      url: options.url,
      datePublished: options.datePublished,
      dateModified: options.dateModified,
      author: {
        '@type': 'Organization',
        name: 'N-Side Pro',
      },
      publisher: {
        '@type': 'Organization',
        name: 'N-Side Pro',
      },
      inLanguage: 'ko-KR',
    }, null, 2);
  }

  if (options.type === 'FAQPage' && options.faqs) {
    return JSON.stringify({
      ...baseSchema,
      mainEntity: options.faqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    }, null, 2);
  }

  if (options.type === 'HowTo' && options.steps) {
    return JSON.stringify({
      ...baseSchema,
      name: options.title,
      description: options.description,
      step: options.steps.map((step, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: step.name,
        text: step.text,
      })),
    }, null, 2);
  }

  return JSON.stringify(baseSchema, null, 2);
}

/**
 * IndexNow 키 파일 생성 (도메인 인증용)
 */
export function generateIndexNowKeyFile(key: string): string {
  return key;
}
