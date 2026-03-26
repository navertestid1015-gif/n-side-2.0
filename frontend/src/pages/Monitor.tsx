import React, { useState } from 'react';
import { Activity, AlertTriangle, RefreshCw, Zap } from 'lucide-react';

export default function Monitor() {
  const [url, setUrl] = useState('');
  const [trafficNow, setTrafficNow] = useState('');
  const [traffic8w, setTraffic8w] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!url || !trafficNow || !traffic8w) return;
    setLoading(true);

    try {
      const res = await fetch('/api/articles/decay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          trafficNow: parseInt(trafficNow),
          traffic8WeeksAgo: parseInt(traffic8w),
        }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ error: '분석 오류' });
    } finally {
      setLoading(false);
    }
  };

  const actionColors = {
    ok: 'border-green-500/30 bg-green-900/20',
    warning: 'border-yellow-500/30 bg-yellow-900/20',
    refresh: 'border-orange-500/30 bg-orange-900/20',
    rewrite: 'border-red-500/30 bg-red-900/20',
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Activity className="text-indigo-400" size={24} />
          콘텐츠 모니터
        </h1>
        <p className="text-slate-400 mt-1">콘텐츠 부패(Decay) 감지 및 갱신 추천</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">부패 분석</h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-slate-400 text-sm mb-1.5">분석할 URL</label>
              <input
                type="url"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://blog.naver.com/..."
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-slate-600"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-1.5">현재 주간 방문자 수</label>
              <input
                type="number"
                value={trafficNow}
                onChange={e => setTrafficNow(e.target.value)}
                placeholder="예: 500"
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-slate-600"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-1.5">8주 전 주간 방문자 수</label>
              <input
                type="number"
                value={traffic8w}
                onChange={e => setTraffic8w(e.target.value)}
                placeholder="예: 1000"
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-slate-600"
              />
            </div>
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full py-2.5 gradient-purple text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
            >
              {loading ? <RefreshCw size={14} className="animate-spin" /> : <Activity size={14} />}
              분석 시작
            </button>
          </div>
        </div>

        <div>
          {result ? (
            <div className={`border rounded-xl p-5 ${actionColors[result.action as keyof typeof actionColors] || 'border-slate-700 bg-slate-800/50'}`}>
              <h3 className="text-white font-semibold mb-4">분석 결과</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">부패 점수</span>
                  <span className="text-white font-bold text-xl">{result.decayScore?.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">조치 수준</span>
                  <span className="font-medium text-white capitalize">{result.action}</span>
                </div>
                <div className="border-t border-slate-700 pt-3">
                  <p className="text-slate-300 text-sm leading-relaxed">{result.recommendation}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
              <h3 className="text-white font-semibold mb-3">부패 기준</h3>
              <div className="space-y-3">
                {[
                  { range: '0-10%', level: '정상', color: 'text-green-400', desc: '유지 관리 권장' },
                  { range: '10-20%', level: '주의', color: 'text-yellow-400', desc: '제목/메타 업데이트' },
                  { range: '20-40%', level: '리프레시', color: 'text-orange-400', desc: '내용 보강 필요' },
                  { range: '40%+', level: '재생성', color: 'text-red-400', desc: '전면 재작성 권장' },
                ].map(({ range, level, color, desc }) => (
                  <div key={range} className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">{range}</span>
                    <span className={`font-medium ${color}`}>{level}</span>
                    <span className="text-slate-400">{desc}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 bg-slate-900/50 rounded-lg p-3">
                <p className="text-slate-500 text-xs">
                  💡 공식: decay = (8주전 트래픽 - 현재 트래픽) / 8주전 트래픽 × 100
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
