import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { EditorPage } from './pages/EditorPage';
import { HomePage } from './pages/HomePage';
import { LivePage } from './pages/LivePage';
import { TemplatesPage } from './pages/TemplatesPage';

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
          element={customHost ? <LivePage customDomainHost={customHost} /> : <HomePage />}
        />
        <Route path="/login" element={<AuthPage initialMode="login" />} />
        <Route path="/register" element={<AuthPage initialMode="register" />} />
        <Route path="/templates" element={<TemplatesPage />} />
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
