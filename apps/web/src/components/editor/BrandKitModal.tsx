import React from 'react';
import { Check, Layers, Palette, Sparkles, Wand2, X } from 'lucide-react';
import {
  cloneNodeWithNewIds,
  useEditorStore,
  useWorkspaceStore,
  type BlockNode,
  type ThemeConfig,
} from '@landing-studio/core';

interface BrandKitModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

const BRAND_PALETTES: Array<{ name: string; tag: string; theme: ThemeConfig }> = [
  {
    name: 'Indigo Tech SaaS',
    tag: 'Công nghệ / SaaS',
    theme: { primaryColor: '#6366f1', secondaryColor: '#0ea5e9', backgroundColor: '#ffffff', textColor: '#0f172a', fontFamily: 'Be Vietnam Pro', borderRadius: '12px' },
  },
  {
    name: 'Rose Beauty Glow',
    tag: 'Mỹ phẩm / Spa',
    theme: { primaryColor: '#e11d48', secondaryColor: '#f59e0b', backgroundColor: '#fffbfc', textColor: '#1e293b', fontFamily: 'Plus Jakarta Sans', borderRadius: '14px' },
  },
  {
    name: 'Emerald Medical',
    tag: 'Nha khoa / Y tế',
    theme: { primaryColor: '#059669', secondaryColor: '#0284c7', backgroundColor: '#ffffff', textColor: '#064e3b', fontFamily: 'Be Vietnam Pro', borderRadius: '12px' },
  },
  {
    name: 'Luxury Gold BĐS',
    tag: 'Bất động sản / VIP',
    theme: { primaryColor: '#b45309', secondaryColor: '#d97706', backgroundColor: '#fffbeb', textColor: '#1c1917', fontFamily: 'Playfair Display', borderRadius: '8px' },
  },
  {
    name: 'Flash Sale Crimson',
    tag: 'TMĐT / Chốt đơn',
    theme: { primaryColor: '#dc2626', secondaryColor: '#f97316', backgroundColor: '#ffffff', textColor: '#0f172a', fontFamily: 'Montserrat', borderRadius: '10px' },
  },
  {
    name: 'Ocean Resort Blue',
    tag: 'Du lịch / Khách sạn',
    theme: { primaryColor: '#0284c7', secondaryColor: '#14b8a6', backgroundColor: '#f8fafc', textColor: '#0f172a', fontFamily: 'Plus Jakarta Sans', borderRadius: '14px' },
  },
  {
    name: 'Midnight Cyber Pro',
    tag: 'Agency / Gaming',
    theme: { primaryColor: '#8b5cf6', secondaryColor: '#06b6d4', backgroundColor: '#020617', textColor: '#f8fafc', fontFamily: 'Inter', borderRadius: '12px' },
  },
  {
    name: 'Minimal Espresso',
    tag: 'Thời trang / F&B',
    theme: { primaryColor: '#18181b', secondaryColor: '#a16207', backgroundColor: '#fafaf9', textColor: '#18181b', fontFamily: 'Lora', borderRadius: '6px' },
  },
];

const FONTS = [
  'Be Vietnam Pro',
  'Plus Jakarta Sans',
  'Inter',
  'Montserrat',
  'Playfair Display',
  'Lora',
  'Lexend',
  'Merriweather',
];

function collectButtonIds(nodes: BlockNode[], out: string[] = []): string[] {
  for (const n of nodes) {
    if (n.type === 'button') out.push(n.id);
    if (n.children) collectButtonIds(n.children, out);
  }
  return out;
}

export const BrandKitModal: React.FC<BrandKitModalProps> = ({ open, onClose, onNotify }) => {
  const doc = useEditorStore((s) => s.doc);
  const updateTheme = useEditorStore((s) => s.updateTheme);
  const updateBlockStyle = useEditorStore((s) => s.updateBlockStyle);
  const projects = useWorkspaceStore((s) => s.projects);
  const saveProject = useWorkspaceStore((s) => s.saveProject);

  if (!open) return null;

  const handleSyncGlobalHeaderFooter = () => {
    const navNode = doc.root.find((n) => n.type === 'navbar');
    const footerNode = doc.root.find((n) => n.type === 'section' && n.props?.tag === 'footer');
    if (!navNode && !footerNode) {
      onNotify('Trang hiện tại chưa có Navbar hoặc Footer để đồng bộ.');
      return;
    }
    let updatedCount = 0;
    for (const proj of projects) {
      if (proj.id === doc.id) continue;
      const nextRoot = [...proj.root];
      if (navNode) {
        const navIdx = nextRoot.findIndex((n) => n.type === 'navbar');
        const clonedNav = cloneNodeWithNewIds(navNode);
        if (navIdx >= 0) nextRoot[navIdx] = clonedNav;
        else nextRoot.unshift(clonedNav);
      }
      if (footerNode) {
        const ftIdx = nextRoot.findIndex((n) => n.type === 'section' && n.props?.tag === 'footer');
        const clonedFt = cloneNodeWithNewIds(footerNode);
        if (ftIdx >= 0) nextRoot[ftIdx] = clonedFt;
        else nextRoot.push(clonedFt);
      }
      saveProject({ ...proj, root: nextRoot });
      updatedCount += 1;
    }
    onNotify(`Đã đồng bộ Global Navbar & Footer sang ${updatedCount} trang khác trong Workspace!`);
  };

  const handleSyncAllButtons = () => {
    const ids = collectButtonIds(doc.root);
    for (const bid of ids) {
      updateBlockStyle(bid, {
        backgroundColor: doc.theme.primaryColor,
        borderRadius: doc.theme.borderRadius,
      });
    }
    onNotify(`Đã đồng bộ màu thương hiệu cho ${ids.length} nút CTA trên toàn trang!`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/20 text-fuchsia-300">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">Brand Kit & Đồng Bộ Màu Thương Hiệu</h2>
              <p className="text-xs text-slate-400">
                Đổi nhận diện toàn trang chỉ với 1 click — áp dụng tức thì cho Font chữ, Bo góc & Nút CTA
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Curated Brand Presets */}
          <div>
            <div className="mb-2.5 text-xs font-extrabold tracking-wider text-slate-400 uppercase">
              8 Bộ Phối Màu Chuẩn Designer
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {BRAND_PALETTES.map((p) => {
                const active =
                  doc.theme.primaryColor.toLowerCase() === p.theme.primaryColor.toLowerCase() &&
                  doc.theme.fontFamily === p.theme.fontFamily;
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      updateTheme(p.theme);
                      onNotify(`Đã áp dụng Brand Kit "${p.name}"`);
                    }}
                    className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/40'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-extrabold text-white">{p.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {p.tag} • {p.theme.fontFamily}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span style={{ backgroundColor: p.theme.primaryColor }} className="h-5 w-5 rounded-full ring-1 ring-white/30" />
                      <span style={{ backgroundColor: p.theme.secondaryColor }} className="h-5 w-5 rounded-full ring-1 ring-white/30" />
                      <span style={{ backgroundColor: p.theme.backgroundColor }} className="h-5 w-5 rounded-full ring-1 ring-slate-600" />
                      {active && <Check className="ml-1 h-4 w-4 text-emerald-400" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Color & Font Controls */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-300">Màu chính (Primary)</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={doc.theme.primaryColor}
                  onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                  className="h-9 w-12 cursor-pointer rounded-lg border border-slate-700 bg-slate-900"
                />
                <input
                  type="text"
                  value={doc.theme.primaryColor}
                  onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-300">Màu nhấn (Secondary)</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={doc.theme.secondaryColor}
                  onChange={(e) => updateTheme({ secondaryColor: e.target.value })}
                  className="h-9 w-12 cursor-pointer rounded-lg border border-slate-700 bg-slate-900"
                />
                <input
                  type="text"
                  value={doc.theme.secondaryColor}
                  onChange={(e) => updateTheme({ secondaryColor: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-300">Font chữ Tiếng Việt</label>
              <select
                value={doc.theme.fontFamily}
                onChange={(e) => updateTheme({ fontFamily: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-indigo-500"
              >
                {FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-300">Độ bo góc chuẩn</label>
              <div className="flex gap-1.5">
                {['4px', '8px', '12px', '18px', '9999px'].map((rad) => (
                  <button
                    key={rad}
                    type="button"
                    onClick={() => updateTheme({ borderRadius: rad })}
                    className={`flex-1 rounded-lg py-2 text-[11px] font-bold ${
                      doc.theme.borderRadius === rad
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    {rad === '9999px' ? 'Pill' : rad}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 1-Click Magic Sync */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-indigo-300" />
              <div>
                <div className="text-xs font-extrabold text-white">Đồng bộ 1-Click toàn bộ nút CTA</div>
                <div className="text-[11px] text-indigo-200/80">
                  Tự động đổi màu nền & bo góc của tất cả nút bấm trên trang theo màu Primary mới.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSyncAllButtons}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
            >
              <Wand2 className="h-3.5 w-3.5" /> Áp dụng ngay
            </button>
          </div>

          {/* Phase 14: Global Navbar & Footer Sync */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4">
            <div className="flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-cyan-300" />
              <div>
                <div className="text-xs font-extrabold text-white">Đồng bộ Global Header & Footer</div>
                <div className="text-[11px] text-cyan-200/80">
                  Sao chép Navbar & Footer của trang này sang toàn bộ dự án khác (dùng cho Multi-Page Site).
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSyncGlobalHeaderFooter}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500"
            >
              Đồng bộ toàn Workspace
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
