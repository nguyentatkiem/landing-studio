import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { UiThemeProvider } from './lib/uiTheme';
import { HomePage } from './pages/HomePage';
import { LivePage } from './pages/LivePage';

const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const EditorPage = lazy(() =>
  import('./pages/EditorPage').then((m) => ({ default: m.EditorPage }))
);
const TemplatesPage = lazy(() =>
  import('./pages/TemplatesPage').then((m) => ({ default: m.TemplatesPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const ClonePage = lazy(() =>
  import('./pages/ClonePage').then((m) => ({ default: m.ClonePage }))
);
const PortalPage = lazy(() =>
  import('./pages/PortalPage').then((m) => ({ default: m.PortalPage }))
);
const ReviewFunnelPage = lazy(() =>
  import('./pages/ReviewFunnelPage').then((m) => ({ default: m.ReviewFunnelPage }))
);
const ProposalPublicPage = lazy(() =>
  import('./pages/ProposalPublicPage').then((m) => ({ default: m.ProposalPublicPage }))
);
const CommunityPublicPage = lazy(() =>
  import('./pages/CommunityPublicPage').then((m) => ({ default: m.CommunityPublicPage }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
      <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
    </div>
  );
}

function isCustomDomainHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (!host || host === 'localhost' || host === '127.0.0.1') return false;
  if (host === 'landing.takiuni.com' || host === 'www.landing.takiuni.com') return false;
  if (host.endsWith('.pages.dev') || host.endsWith('.workers.dev')) return false;
  return true;
}

export const App: React.FC = () => {
  const customHost = isCustomDomainHost(window.location.hostname)
    ? window.location.hostname
    : undefined;

  return (
    <UiThemeProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route
              path="/"
              element={customHost ? <LivePage customDomainHost={customHost} /> : <HomePage />}
            />
            <Route path="/login" element={<AuthPage initialMode="login" />} />
            <Route path="/register" element={<AuthPage initialMode="register" />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/editor/:id" element={<EditorPage />} />
            <Route path="/p/:slug" element={<LivePage />} />
            <Route path="/portal/:slug" element={<PortalPage />} />
            <Route path="/review/:userId" element={<ReviewFunnelPage />} />
            <Route path="/proposal/:slug" element={<ProposalPublicPage />} />
            <Route path="/community/:slug" element={<CommunityPublicPage />} />
            <Route path="/clone/:slug" element={<ClonePage />} />
            <Route path="/preview/:id" element={<LivePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </UiThemeProvider>
  );
};

export default App;
