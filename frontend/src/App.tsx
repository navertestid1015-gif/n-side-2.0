import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import LoadingSpinner from './components/LoadingSpinner';

// 레이지 로딩으로 초기 번들 크기 최소화
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Generate = lazy(() => import('./pages/Generate'));
const Batch = lazy(() => import('./pages/Batch'));
const Keywords = lazy(() => import('./pages/Keywords'));
const Schedules = lazy(() => import('./pages/Schedules'));
const History = lazy(() => import('./pages/History'));
const Monitor = lazy(() => import('./pages/Monitor'));
const Settings = lazy(() => import('./pages/Settings'));

export default function App() {
  return (
    <div className="flex h-screen bg-[#0f172a] overflow-hidden">
      {/* 사이드바 */}
      <Sidebar />
      
      {/* 메인 콘텐츠 */}
      <main className="flex-1 overflow-y-auto">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/generate" element={<Generate />} />
            <Route path="/batch" element={<Batch />} />
            <Route path="/keywords" element={<Keywords />} />
            <Route path="/schedules" element={<Schedules />} />
            <Route path="/monitor" element={<Monitor />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
