import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, Eye, Trash2, CheckCircle, Clock, FileText, Search } from 'lucide-react';

export default function History() {
  const [articles, setArticles] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchArticles = () => {
    setLoading(true);
    const params = new URLSearchParams({ page: page.toString(), limit: '20' });
    if (statusFilter) params.append('status', statusFilter);
    
    fetch(`/api/articles?${params}`)
      .then(r => r.json())
      .then(data => {
        setArticles(data.articles || []);
        setTotal(data.total || 0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchArticles(); }, [page, statusFilter]);

  const handleDelete = async (id: string) => {
    if (!confirm('글을 삭제하시겠습니까?')) return;
    await fetch(`/api/articles/${id}`, { method: 'DELETE' });
    setArticles(prev => prev.filter(a => a.id !== id));
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      published: 'bg-green-500/20 text-green-400 border-green-500/30',
      scheduled: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      draft: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
    };
    const labels = { published: '발행', scheduled: '예약', draft: '초안' };
    return (
      <span className={`px-2 py-0.5 rounded text-xs border ${styles[status] || styles.draft}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <HistoryIcon className="text-indigo-400" size={24} />
            생성 히스토리
          </h1>
          <p className="text-slate-400 mt-1">총 {total}개 글</p>
        </div>
        
        <div className="flex gap-2">
          {['', 'draft', 'scheduled', 'published'].map(s => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {s === '' ? '전체' : s === 'draft' ? '초안' : s === 'scheduled' ? '예약' : '발행'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center text-slate-500 py-12">로딩 중...</div>
      ) : articles.length === 0 ? (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-12 text-center">
          <FileText size={48} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500">생성된 글이 없습니다</p>
        </div>
      ) : (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left text-slate-400 px-4 py-3 font-medium">키워드</th>
                <th className="text-left text-slate-400 px-4 py-3 font-medium">플랫폼</th>
                <th className="text-right text-slate-400 px-4 py-3 font-medium">글자 수</th>
                <th className="text-center text-slate-400 px-4 py-3 font-medium">AEO</th>
                <th className="text-center text-slate-400 px-4 py-3 font-medium">상태</th>
                <th className="text-left text-slate-400 px-4 py-3 font-medium">생성일</th>
                <th className="text-center text-slate-400 px-4 py-3 font-medium">작업</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article.id} className="border-b border-slate-800 hover:bg-slate-800/50">
                  <td className="px-4 py-3 text-white font-medium">{article.keyword}</td>
                  <td className="px-4 py-3 text-slate-400 capitalize">{article.platform}</td>
                  <td className="px-4 py-3 text-right text-slate-300">{article.word_count?.toLocaleString()}자</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-bold text-sm ${article.aeo_score >= 80 ? 'text-green-400' : article.aeo_score >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {article.aeo_score}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">{statusBadge(article.status)}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {new Date(article.created_at).toLocaleDateString('ko-KR')}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => handleDelete(article.id)} className="text-slate-500 hover:text-red-400 transition-colors">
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
