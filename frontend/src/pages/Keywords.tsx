import React, { useState, useEffect } from 'react';
import { Search, TrendingUp, BarChart2, RefreshCw, AlertCircle } from 'lucide-react';
import { useSettingsStore } from '../stores/settingsStore';

interface KeywordResult {
  keyword: string;
  monthlyPc: number;
  monthlyMobile: number;
  totalMonthly: number;
  competition: string;
  avgBidPc: number;
}

export default function Keywords() {
  const settings = useSettingsStore();
  const [inputKeywords, setInputKeywords] = useState('');
  const [results, setResults] = useState<KeywordResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedKeywords, setSavedKeywords] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/keywords/list')
      .then(r => r.json())
      .then(data => setSavedKeywords(data.keywords || []))
      .catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    const kwList = inputKeywords.split('\n').filter(k => k.trim());
    if (kwList.length === 0) {
      setError('키워드를 입력해주세요.');
      return;
    }

    if (!settings.naverAdApiKey || !settings.naverAdSecret || !settings.naverAdCustomerId) {
      setError('설정 탭에서 네이버 검색광고 API 키를 입력해주세요.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/keywords/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: kwList,
          apiKey: settings.naverAdApiKey,
          secretKey: settings.naverAdSecret,
          customerId: settings.naverAdCustomerId,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setResults(data.results || []);
      } else {
        setError(data.error || '분석 오류');
      }
    } catch {
      setError('네트워크 오류');
    } finally {
      setLoading(false);
    }
  };

  const competitionColor = (comp: string) => {
    if (comp === 'high') return 'text-red-400';
    if (comp === 'medium') return 'text-yellow-400';
    return 'text-green-400';
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Search className="text-indigo-400" size={24} />
          키워드 분석
        </h1>
        <p className="text-slate-400 mt-1">네이버 검색광고 API로 월간 검색량 분석</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4">키워드 입력</h3>
            <textarea
              value={inputKeywords}
              onChange={e => setInputKeywords(e.target.value)}
              placeholder={"다이어트\n재테크\n주식 투자"}
              rows={8}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-slate-600 resize-none"
            />
            {error && (
              <div className="mt-3 bg-red-900/20 border border-red-500/30 rounded-lg p-3">
                <p className="text-red-300 text-xs flex items-center gap-1">
                  <AlertCircle size={12} />
                  {error}
                </p>
              </div>
            )}
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full mt-3 py-2.5 gradient-purple text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
            >
              {loading ? <RefreshCw size={14} className="animate-spin" /> : <TrendingUp size={14} />}
              {loading ? '분석 중...' : '검색량 분석'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-2">
          {results.length > 0 ? (
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-700">
                <h3 className="text-white font-semibold">분석 결과 ({results.length}개)</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left text-slate-400 px-4 py-3 font-medium">키워드</th>
                      <th className="text-right text-slate-400 px-4 py-3 font-medium">PC 검색</th>
                      <th className="text-right text-slate-400 px-4 py-3 font-medium">모바일</th>
                      <th className="text-right text-slate-400 px-4 py-3 font-medium">합계</th>
                      <th className="text-center text-slate-400 px-4 py-3 font-medium">경쟁도</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((kw, i) => (
                      <tr key={i} className="border-b border-slate-800 hover:bg-slate-800/50">
                        <td className="px-4 py-3 text-white font-medium">{kw.keyword}</td>
                        <td className="px-4 py-3 text-right text-slate-300">{kw.monthlyPc?.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right text-slate-300">{kw.monthlyMobile?.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right text-indigo-400 font-medium">{kw.totalMonthly?.toLocaleString()}</td>
                        <td className={`px-4 py-3 text-center font-medium ${competitionColor(kw.competition)}`}>
                          {kw.competition === 'high' ? '높음' : kw.competition === 'medium' ? '보통' : '낮음'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-8 flex flex-col items-center text-slate-600">
              <BarChart2 size={48} className="mb-3 opacity-30" />
              <p className="text-sm">키워드를 입력하고 분석을 시작하세요</p>
              <p className="text-xs mt-2 text-slate-700">네이버 검색광고 API 키가 필요합니다</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
