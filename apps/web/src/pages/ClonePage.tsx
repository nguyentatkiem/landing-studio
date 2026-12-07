import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Copy,
  Loader2,
  Monitor,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  cloneNodeWithNewIds,
  createNodeId,
  deepClone,
  slugify,
  useWorkspaceStore,
  type PageDocument,
  type ViewportMode,
} from '@landing-studio/core';
import { BlockNodeRenderer } from '@landing-studio/blocks';
import { saasApi } from '../lib/api';

export const ClonePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const token = useWorkspaceStore((s) => s.token);
  const getProjectBySlug = useWorkspaceStore((s) => s.getProjectBySlug);
  const saveProject = useWorkspaceStore((s) => s.saveProject);

  const [sourcePage, setSourcePage] = useState<PageDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [cloning, setCloning] = useState(false);
  const [vp, setVp] = useState<ViewportMode>('desktop');

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    const local = getProjectBySlug(slug);
    saasApi
      .getPublicPage(slug)
      .then((res) => setSourcePage(res.page))
      .catch(() => {
        if (local) setSourcePage(local);
      })
      .finally(() => setLoading(false));
  }, [slug, getProjectBySlug]);

  const handleClone = async () => {
    if (!sourcePage) return;
    setCloning(true);
    const now = new Date().toISOString();
    const clonedName = `${sourcePage.name} (Clone)`;
    const clonedDoc: PageDocument = {
      ...deepClone(sourcePage),
      id: createNodeId('page'),
      name: clonedName,
      slug: `${slugify(clonedName)}-${createNodeId('').slice(-4).toLowerCase()}`,
      status: 'draft',
      views: 0,
      root: sourcePage.root.map(cloneNodeWithNewIds),
      createdAt: now,
      updatedAt: now,
    };
    saveProject(clonedDoc);
    if (token) {
      try {
        const res = await saasApi.upsertPage(clonedDoc);
        saveProject(res.page);
      } catch {
        // local already saved
      }
    }
    navigate(`/editor/${clonedDoc.id}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!sourcePage) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-slate-100">
        <h1 className="text-2xl font-black">Không tìm thấy Template chia sẻ</h1>
        <p className="mt-2 text-xs text-slate-400">
          Trang nguồn cần ở trạng thái Đã xuất bản (Live) để có thể chia sẻ link Clone.
        </p>
        <Link
          to="/templates"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Xem Kho 104 Template
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      {/* Sticky Top Action Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white"
            >
              <Sparkles className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-white">{sourcePage.name}</span>
                <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                  TEMPLATE CHIA SẺ • {sourcePage.root.length} KHỐI
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Nhân bản toàn bộ giao diện này vào Workspace LandingStudio của bạn để tự do chỉnh sửa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-slate-800 bg-slate-900 p-0.5">
              <button
                type="button"
                onClick={() => setVp('desktop')}
                className={`rounded-md p-1.5 ${vp === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              >
                <Monitor className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setVp('mobile')}
                className={`rounded-md p-1.5 ${vp === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              >
                <Smartphone className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={cloning}
              onClick={handleClone}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-indigo-600/30 transition hover:opacity-95 disabled:opacity-50"
            >
              {cloning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
              Nhân bản mẫu này vào Workspace của tôi
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Preview */}
      <main className="flex-1 bg-slate-900 p-5">
        <div
          data-ls-canvas="true"
          style={{
            fontFamily: `'${sourcePage.theme.fontFamily}', system-ui, sans-serif`,
            backgroundColor: sourcePage.theme.backgroundColor,
            color: sourcePage.theme.textColor,
          }}
          className={`mx-auto overflow-hidden rounded-2xl shadow-2xl ring-1 ring-slate-700 transition-all ${
            vp === 'mobile' ? 'w-[390px]' : 'w-full max-w-[1160px]'
          }`}
        >
          {sourcePage.root.map((node) => (
            <BlockNodeRenderer
              key={node.id}
              node={node}
              viewport={vp}
              theme={sourcePage.theme}
              isEditor={false}
            />
          ))}
        </div>
      </main>
    </div>
  );
};
