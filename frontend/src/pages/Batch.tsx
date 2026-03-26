import React, { useState } from 'react';
import { Layers, Plus, Trash2, Play, AlertCircle } from 'lucide-react';
import { useSettingsStore } from '../stores/settingsStore';

export default function Batch() {
  const settings = useSettingsStore();
  const [keywords, setKeywords] = useState('');
  const [platform, setPlatform] = useState<'naver' | 'tistory' | 'wordpress'>('naver');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const keywordList = keywords.split('\n').filter(k => k.trim());

  const handleBatch = async () => {
    if (!settings.geminiApiKey) {
      setError('설정에서 Gemini API 키를 먼저 입력해주세요.');
      return;
    }
    if (keywordList.length === 0) {
      setError('키워드를 입력해주세요.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/generate/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: keywordList,
          platform,
          settings: {
            apiKey: settings.geminiApiKey,
            wordCount: settings.defaultWordCount,
            tone: settings.defaultTone,
            humanize: settings.defaultHumanize,
          },
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || '배치 생성 오류');
      }
    } catch (e) {
      setError('네트워크 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Layers className="text-indigo-400" size={24} />
          배치 생성
        </h1>
        <p className="text-slate-400 mt-1">여러 키워드를 한 번에 생성 (Cloudflare Queues 비동기 처리)</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4">키워드 목록 입력</h3>
            
            <div className="mb-4">
              <label className="block text-slate-400 text-sm mb-2">
                키워드 목록 (한 줄에 하나씩, 최대 100개)
              </label>
              <textarea
                value={keywords}
                onChange={e => setKeywords(e.target.value)}
                placeholder={"다이어트 방법\n재테크 초보\n주식 투자 방법\n..."}
                rows={10}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-slate-600 resize-none font-mono"
              />
              <p className="text-slate-500 text-xs mt-1">
                입력된 키워드: <span className="text-indigo-400 font-medium">{keywordList.length}개</span>
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-slate-400 text-sm mb-2">플랫폼</label>
              <select
                value={platform}
                onChange={e => setPlatform(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="naver">네이버 블로그</option>
                <option value="tistory">티스토리</option>
                <option value="wordpress">워드프레스</option>
              </select>
            </div>

            {error && (
              <div className="mb-4 bg-red-900/20 border border-red-500/30 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            <button
              onClick={handleBatch}
              disabled={isSubmitting || keywordList.length === 0}
              className="w-full py-3 gradient-purple text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Play size={16} />
              {isSubmitting ? '큐 등록 중...' : `${keywordList.length}개 배치 생성 시작`}
            </button>
          </div>
        </div>

        <div>
          {result ? (
            <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-xl p-5">
              <h3 className="text-emerald-400 font-semibold mb-3">✅ 배치 등록 완료</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">배치 ID</span>
                  <span className="text-white font-mono text-xs">{result.batchId?.slice(0, 8)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">등록된 키워드</span>
                  <span className="text-white">{result.queued}개</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">예상 소요 시간</span>
                  <span className="text-indigo-400">{result.estimatedTime}</span>
                </div>
              </div>
              <p className="text-slate-500 text-xs mt-4">{result.message}</p>
            </div>
          ) : (
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
              <h3 className="text-white font-semibold mb-3">📋 배치 생성 안내</h3>
              <ul className="space-y-3 text-sm text-slate-400">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">1.</span>
                  키워드를 한 줄에 하나씩 입력합니다.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">2.</span>
                  Cloudflare Queues가 순서대로 처리합니다.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">3.</span>
                  Gemini 분당 15 RPM 제한을 자동으로 준수합니다.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">4.</span>
                  완료된 글은 히스토리 탭에서 확인할 수 있습니다.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">5.</span>
                  스케줄 탭에서 30일 자동 발행을 설정할 수 있습니다.
                </li>
              </ul>
              
              <div className="mt-4 bg-slate-900/50 rounded-lg p-3">
                <p className="text-slate-500 text-xs">💡 무료 플랜 권장 처리량</p>
                <p className="text-slate-400 text-sm mt-1">하루 최대 50-100개 (Gemini 무료 API 기준)</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
