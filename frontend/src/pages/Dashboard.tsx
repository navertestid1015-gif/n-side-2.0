import React, { useState, useEffect } from 'react';
import { FileText, TrendingUp, Clock, CheckCircle, Zap, BarChart2, RefreshCw } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Stats {
  total: number;
  published: number;
  scheduled: number;
  draft: number;
  avgAeoScore: number;
  totalWords: number;
}

// 샘플 차트 데이터 (실제는 API에서)
const chartData = [
  { date: '3/20', articles: 2, aeoScore: 72 },
  { date: '3/21', articles: 5, aeoScore: 78 },
  { date: '3/22', articles: 3, aeoScore: 75 },
  { date: '3/23', articles: 8, aeoScore: 82 },
  { date: '3/24', articles: 6, aeoScore: 80 },
  { date: '3/25', articles: 10, aeoScore: 85 },
  { date: '3/26', articles: 4, aeoScore: 88 },
];

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/articles/stats/overview')
      .then(r => r.json())
      .then(data => { setStats(data); setLoading(false); })
      .catch(() => {
        // 오프라인 시 샘플 데이터
        setStats({ total: 0, published: 0, scheduled: 0, draft: 0, avgAeoScore: 0, totalWords: 0 });
        setLoading(false);
      });
  }, []);

  const statCards = [
    { label: '전체 글', value: stats?.total || 0, icon: FileText, color: 'gradient-purple', unit: '개' },
    { label: '발행 완료', value: stats?.published || 0, icon: CheckCircle, color: 'gradient-green', unit: '개' },
    { label: '예약 발행', value: stats?.scheduled || 0, icon: Clock, color: 'gradient-blue', unit: '개' },
    { label: '평균 AEO', value: stats?.avgAeoScore || 0, icon: TrendingUp, color: 'gradient-orange', unit: '점' },
    { label: '총 글자 수', value: stats?.totalWords ? Math.round(stats.totalWords / 1000) : 0, icon: BarChart2, color: 'gradient-purple', unit: 'K자' },
    { label: '임시 저장', value: stats?.draft || 0, icon: Zap, color: 'gradient-blue', unit: '개' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">대시보드</h1>
          <p className="text-slate-400 mt-1">N-Side Pro 현황 overview</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm transition-colors"
        >
          <RefreshCw size={14} />
          새로고침
        </button>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color, unit }) => (
          <div key={label} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 hover:border-indigo-500/30 transition-all">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">{label}</p>
                <p className="text-white text-3xl font-bold">
                  {loading ? '—' : value.toLocaleString()}
                  <span className="text-slate-500 text-sm ml-1 font-normal">{unit}</span>
                </p>
              </div>
              <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center flex-shrink-0`}>
                <Icon size={18} className="text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 차트 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 생성 추이 */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <BarChart2 size={16} className="text-indigo-400" />
            생성 추이 (최근 7일)
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }}
              />
              <Area type="monotone" dataKey="articles" stroke="#6366f1" fill="#6366f1" fillOpacity={0.1} name="생성 수" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* AEO 점수 추이 */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-green-400" />
            평균 AEO 점수 추이
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }}
              />
              <Area type="monotone" dataKey="aeoScore" stroke="#10b981" fill="#10b981" fillOpacity={0.1} name="AEO 점수" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 빠른 시작 */}
      <div className="mt-6 bg-indigo-600/10 border border-indigo-500/20 rounded-xl p-5">
        <h3 className="text-indigo-300 font-semibold mb-3">🚀 빠른 시작</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <a href="/generate" className="bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 hover:border-indigo-500/50 rounded-lg p-4 text-sm text-slate-300 hover:text-white transition-all">
            <PenSquare />
            <span className="font-medium block mb-1">1. 설정에서 API 키 입력</span>
            <span className="text-slate-500 text-xs">Gemini API 키 등록</span>
          </a>
          <a href="/generate" className="bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 hover:border-indigo-500/50 rounded-lg p-4 text-sm text-slate-300 hover:text-white transition-all">
            <span className="font-medium block mb-1">2. 키워드 입력 후 생성</span>
            <span className="text-slate-500 text-xs">AI가 SEO 글을 자동 작성</span>
          </a>
          <a href="/schedules" className="bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 hover:border-indigo-500/50 rounded-lg p-4 text-sm text-slate-300 hover:text-white transition-all">
            <span className="font-medium block mb-1">3. 스케줄 등록 & 발행</span>
            <span className="text-slate-500 text-xs">IndexNow로 즉시 색인 요청</span>
          </a>
        </div>
      </div>
    </div>
  );
}

function PenSquare() {
  return null;
}
