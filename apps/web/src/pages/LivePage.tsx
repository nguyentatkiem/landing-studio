import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil } from 'lucide-react';
import { useWorkspaceStore, type ViewportMode } from '@landing-studio/core';
import { BlockNodeRenderer } from '@landing-studio/blocks';

function useResponsiveViewport(): ViewportMode {
  const [vp, setVp] = useState<ViewportMode>('desktop');
  useEffect(() => {
    const update = () => {
      if (window.innerWidth <= 640) setVp('mobile');
      else if (window.innerWidth <= 1024) setVp('tablet');
      else setVp('desktop');
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return vp;
}

export const LivePage: React.FC = () => {
  const { slug, id } = useParams<{ slug?: string; id?: string }>();
  const viewport = useResponsiveViewport();

  const getProjectBySlug = useWorkspaceStore((s) => s.getProjectBySlug);
  const getProjectById = useWorkspaceStore((s) => s.getProjectById);
  const addLead = useWorkspaceStore((s) => s.addLead);

  const page = slug ? getProjectBySlug(slug) : id ? getProjectById(id) : undefined;

  useEffect(() => {
    if (page?.meta.title) {
      document.title = page.meta.title;
    }
  }, [page]);

  if (!page) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-slate-100">
        <h1 className="text-2xl font-extrabold">Không tìm thấy Landing Page</h1>
        <p className="mt-2 text-sm text-slate-400">
          Trang này có thể chưa được tạo trên trình duyệt hiện tại hoặc đã bị xóa.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" /> Về Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div
      style={{
        fontFamily: `'${page.theme.fontFamily}', system-ui, sans-serif`,
        backgroundColor: page.theme.backgroundColor,
        color: page.theme.textColor,
      }}
      className="min-h-screen"
    >
      {page.root.map((node) => (
        <BlockNodeRenderer
          key={node.id}
          node={node}
          viewport={viewport}
          theme={page.theme}
          isEditor={false}
          onFormSubmit={(data) => addLead(page.id, page.name, data)}
        />
      ))}

      {/* Subtle floating badge to jump back to editor */}
      <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-950/90 px-3 py-1.5 text-xs text-slate-200 shadow-lg backdrop-blur">
        <span className="font-semibold text-indigo-300">LandingStudio</span>
        <Link
          to={`/editor/${page.id}`}
          className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 font-semibold text-white hover:bg-indigo-500"
        >
          <Pencil className="h-3 w-3" /> Chỉnh sửa
        </Link>
      </div>
    </div>
  );
};
