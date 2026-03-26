import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, PenSquare, Layers, Search, Calendar,
  Activity, History, Settings, Zap, ChevronRight
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: '대시보드', icon: LayoutDashboard },
  { path: '/generate', label: 'AI 글 생성', icon: PenSquare },
  { path: '/batch', label: '배치 생성', icon: Layers },
  { path: '/keywords', label: '키워드 분석', icon: Search },
  { path: '/schedules', label: '발행 스케줄', icon: Calendar },
  { path: '/monitor', label: '콘텐츠 모니터', icon: Activity },
  { path: '/history', label: '생성 히스토리', icon: History },
  { path: '/settings', label: '설정', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen flex flex-col" style={{ backgroundColor: '#0a0f1e', borderRight: '1px solid #1e2d45' }}>
      {/* 로고 */}
      <div className="px-6 py-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg gradient-purple flex items-center justify-center">
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none">N-Side Pro</h1>
            <p className="text-slate-500 text-xs mt-0.5">SEO 자동화 플랫폼</p>
          </div>
        </div>
      </div>

      {/* 내비게이션 */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${
                isActive
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={16} className={isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight size={14} className="text-indigo-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* 하단 정보 */}
      <div className="px-4 py-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-green-400 text-xs font-medium">시스템 정상</span>
          </div>
          <p className="text-slate-500 text-xs">Cloudflare Workers</p>
          <p className="text-slate-500 text-xs">Gemini 2.5 Flash</p>
        </div>
      </div>
    </aside>
  );
}
