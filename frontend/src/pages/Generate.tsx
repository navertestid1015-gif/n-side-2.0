import React, { useState, useRef } from 'react';
import { Wand2, Copy, Download, RefreshCw, AlertCircle, CheckCircle2, BarChart2 } from 'lucide-react';
import { useSettingsStore } from '../stores/settingsStore';

interface AEOBreakdown {
  total: number;
  suggestions: string[];
}

export default function Generate() {
  const settings = useSettingsStore();
  
  const [keyword, setKeyword] = useState('');
  const [platform, setPlatform] = useState<'naver' | 'tistory' | 'wordpress'>(settings.defaultPlatform);
  const [wordCount, setWordCount] = useState(settings.defaultWordCount);
  const [tone, setTone] = useState<'formal' | 'casual' | 'expert'>(settings.defaultTone);
  const [humanize, setHumanize] = useState(settings.defaultHumanize);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [content, setContent] = useState('');
  const [aeoScore, setAeoScore] = useState<AEOBreakdown | null>(null);
  const [error, setError] = useState('');
  const [wordCountResult, setWordCountResult] = useState(0);
  
  const contentRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!settings.geminiApiKey) {
      setError('⚠️ 설정 탭에서 Gemini API 키를 먼저 입력해주세요.');
      return;
    }
    if (!keyword.trim()) {
      setError('키워드를 입력해주세요.');
      return;
    }

    setError('');
    setContent('');
    setAeoScore(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword,
          platform,
          wordCount,
          tone,
          humanize,
          apiKey: settings.geminiApiKey,
        }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('스트림 연결 실패');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'chunk') {
                setContent(prev => prev + data.content);
                if (contentRef.current) {
                  contentRef.current.scrollTop = contentRef.current.scrollHeight;
                }
              } else if (data.type === 'complete') {
                setAeoScore(data.aeoScore);
                setWordCountResult(data.wordCount);
              } else if (data.type === 'error') {
                setError(data.message);
              }
            } catch {}
          }
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '생성 중 오류가 발생했습니다.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyContent = () => {
    navigator.clipboard.writeText(content);
  };

  const downloadContent = () => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${keyword}_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-400';
    if (score >= 75) return 'text-blue-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 45) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Wand2 className="text-indigo-400" size={24} />
          AI 글 생성
        </h1>
        <p className="text-slate-400 mt-1">Gemini 2.5 Flash로 AEO 최적화 블로그 글 자동 생성</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 설정 패널 */}
        <div className="space-y-4">
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4">생성 설정</h3>
            
            {/* 키워드 */}
            <div className="mb-4">
              <label className="block text-slate-400 text-sm mb-2">🔑 타겟 키워드 *</label>
              <input
                type="text"
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                placeholder="예: 다이어트 방법, 재테크 초보"
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-slate-600"
                onKeyDown={e => e.key === 'Enter' && handleGenerate()}
              />
            </div>

            {/* 플랫폼 */}
            <div className="mb-4">
              <label className="block text-slate-400 text-sm mb-2">📱 발행 플랫폼</label>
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

            {/* 글자 수 */}
            <div className="mb-4">
              <label className="block text-slate-400 text-sm mb-2">
                📝 목표 글자 수: <span className="text-indigo-400 font-medium">{wordCount.toLocaleString()}자</span>
              </label>
              <input
                type="range"
                min={1000}
                max={5000}
                step={500}
                value={wordCount}
                onChange={e => setWordCount(parseInt(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-xs text-slate-600 mt-1">
                <span>1,000</span>
                <span>5,000</span>
              </div>
            </div>

            {/* 어조 */}
            <div className="mb-4">
              <label className="block text-slate-400 text-sm mb-2">💬 문체</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'casual', label: '친근체' },
                  { value: 'formal', label: '공식체' },
                  { value: 'expert', label: '전문체' },
                ].map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setTone(value as any)}
                    className={`py-2 rounded-lg text-xs font-medium transition-all ${
                      tone === value
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* 인간화 */}
            <div className="flex items-center justify-between py-3 border-t border-slate-700">
              <div>
                <p className="text-slate-300 text-sm font-medium">인간화 알고리즘</p>
                <p className="text-slate-500 text-xs">AI 탐지 회피 처리</p>
              </div>
              <button
                onClick={() => setHumanize(!humanize)}
                className={`relative w-11 h-6 rounded-full transition-colors ${humanize ? 'bg-indigo-600' : 'bg-slate-700'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${humanize ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            {/* 생성 버튼 */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full mt-2 py-3 gradient-purple text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  생성 중...
                </>
              ) : (
                <>
                  <Wand2 size={16} />
                  AI 생성 시작
                </>
              )}
            </button>
          </div>

          {/* AEO 점수 */}
          {aeoScore && (
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <BarChart2 size={16} className="text-green-400" />
                AEO 분석 결과
              </h3>
              <div className="text-center mb-4">
                <span className={`text-5xl font-bold ${getScoreColor(aeoScore.total)}`}>
                  {aeoScore.total}
                </span>
                <span className="text-slate-500 text-lg">/100</span>
              </div>
              <div className="space-y-2">
                {aeoScore.suggestions.map((suggestion, i) => (
                  <p key={i} className="text-slate-400 text-xs leading-relaxed">{suggestion}</p>
                ))}
                {aeoScore.suggestions.length === 0 && (
                  <p className="text-emerald-400 text-sm flex items-center gap-1">
                    <CheckCircle2 size={14} />
                    모든 AEO 항목 통과!
                  </p>
                )}
              </div>
              {wordCountResult > 0 && (
                <p className="text-slate-500 text-xs mt-3 border-t border-slate-700 pt-3">
                  생성된 글자 수: {wordCountResult.toLocaleString()}자
                </p>
              )}
            </div>
          )}
        </div>

        {/* 생성 결과 */}
        <div className="lg:col-span-2">
          {error && (
            <div className="mb-4 bg-red-900/20 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
            {/* 툴바 */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
              <span className="text-slate-400 text-sm">생성된 콘텐츠</span>
              {content && (
                <div className="flex gap-2">
                  <button
                    onClick={copyContent}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs transition-colors"
                  >
                    <Copy size={13} />
                    복사
                  </button>
                  <button
                    onClick={downloadContent}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs transition-colors"
                  >
                    <Download size={13} />
                    다운로드
                  </button>
                </div>
              )}
            </div>

            {/* 콘텐츠 영역 */}
            <div
              ref={contentRef}
              className="h-[600px] overflow-y-auto p-5"
            >
              {content ? (
                <pre className={`text-slate-300 text-sm whitespace-pre-wrap font-mono leading-relaxed ${isGenerating ? 'streaming-cursor' : ''}`}>
                  {content}
                </pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-600">
                  <Wand2 size={48} className="mb-4 opacity-30" />
                  <p className="text-sm">키워드를 입력하고 생성 버튼을 눌러주세요</p>
                  <p className="text-xs mt-2 text-slate-700">Gemini 2.5 Flash가 AEO 최적화 글을 작성합니다</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
