import React, { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle, XCircle, Trash2 } from 'lucide-react';

export default function Schedules() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/schedules')
      .then(r => r.json())
      .then(data => { setSchedules(data.schedules || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    await fetch(`/api/schedules/${id}`, { method: 'DELETE' });
    setSchedules(prev => prev.filter(s => s.id !== id));
  };

  const statusBadge = (status: string) => {
    if (status === 'success') return <span className="text-green-400 text-xs flex items-center gap-1"><CheckCircle size={12} />완료</span>;
    if (status === 'failed') return <span className="text-red-400 text-xs flex items-center gap-1"><XCircle size={12} />실패</span>;
    return <span className="text-yellow-400 text-xs flex items-center gap-1"><Clock size={12} />대기중</span>;
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Calendar className="text-indigo-400" size={24} />
          발행 스케줄
        </h1>
        <p className="text-slate-400 mt-1">예약 발행 관리 및 30일 자동 배분</p>
      </div>

      {loading ? (
        <div className="text-center text-slate-500 py-12">로딩 중...</div>
      ) : schedules.length === 0 ? (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-12 text-center">
          <Calendar size={48} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500">등록된 스케줄이 없습니다</p>
          <p className="text-slate-600 text-sm mt-2">글을 생성하고 스케줄을 등록해보세요</p>
        </div>
      ) : (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left text-slate-400 px-4 py-3 font-medium">키워드</th>
                <th className="text-left text-slate-400 px-4 py-3 font-medium">예약 시간</th>
                <th className="text-center text-slate-400 px-4 py-3 font-medium">AEO 점수</th>
                <th className="text-center text-slate-400 px-4 py-3 font-medium">상태</th>
                <th className="text-center text-slate-400 px-4 py-3 font-medium">삭제</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((s) => (
                <tr key={s.id} className="border-b border-slate-800 hover:bg-slate-800/50">
                  <td className="px-4 py-3 text-white font-medium">{s.keyword}</td>
                  <td className="px-4 py-3 text-slate-300">{new Date(s.scheduled_time).toLocaleString('ko-KR')}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-bold ${s.aeo_score >= 80 ? 'text-green-400' : s.aeo_score >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {s.aeo_score}점
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">{statusBadge(s.status)}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => handleDelete(s.id)} className="text-slate-500 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
