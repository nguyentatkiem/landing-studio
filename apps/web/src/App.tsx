import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { EditorPage } from './pages/EditorPage';
import { LivePage } from './pages/LivePage';

function isCustomDomainHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (!host || host === 'localhost' || host === '127.0.0.1') return false;
  if (host.endsWith('.pages.dev') || host.endsWith('.workers.dev')) return false;
  return true;
}

export const App: React.FC = () => {
  const customHost = isCustomDomainHost(window.location.hostname)
    ? window.location.hostname
    : undefined;

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={customHost ? <LivePage customDomainHost={customHost} /> : <DashboardPage />}
        />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/editor/:id" element={<EditorPage />} />
        <Route path="/p/:slug" element={<LivePage />} />
        <Route path="/preview/:id" element={<LivePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
