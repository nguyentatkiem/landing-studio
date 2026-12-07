import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  Layout,
  LayoutDashboard,
  Monitor,
  Plus,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  createPageFromTemplate,
  TEMPLATE_ARCHITECTURE_LABELS,
  TEMPLATE_ARCHITECTURE_SHORT,
  TEMPLATE_CATALOG,
  TEMPLATE_CATEGORY_LABELS,
  useWorkspaceStore,
  type TemplateArchitectureId,
  type TemplateCatalogItem,
  type TemplateId,
  type ViewportMode,
} from '@landing-studio/core';
import { BlockNodeRenderer } from '@landing-studio/blocks';
import { saasApi } from '../lib/api';
import { ThemeToggleButton } from '../lib/uiTheme';

const HERO_LAYOUT_SHORT: Record<TemplateCatalogItem['heroLayout'], string> = {
  'freeform-sticker': 'Free-Form',
  'split-2col': 'Split 2 Cột',
  'editorial-light': 'Editorial',
  'dark-gradient': 'Dark Pro',
};

export const TemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useWorkspaceStore((s) => s.user);
  const token = useWorkspaceStore((s) => s.token);
  const createProject = useWorkspaceStore((s) => s.createProject);
  const saveProject = useWorkspaceStore((s) => s.saveProject);

  const [category, setCategory] = useState<'all' | TemplateCatalogItem['category']>('all');
  const [archFilter, setArchFilter] = useState<'all' | TemplateArchitectureId>('all');
  const [query, setQuery] = useState('');
  const [previewId, setPreviewId] = useState<TemplateId | null>(null);
  const [previewVp, setPreviewVp] = useState<ViewportMode>('desktop');

  const previewDoc = useMemo(
    () => (previewId ? createPageFromTemplate(previewId) : null),
    [previewId]
  );

  const q = query.trim().toLowerCase();
  const filtered = TEMPLATE_CATALOG.filter((item) => {
    const matchCategory = category === 'all' || item.category === category;
    const matchArch = archFilter === 'all' || item.architecture === archFilter;
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.badge.toLowerCase().includes(q) ||
      item.highlights.some((h) => h.toLowerCase().includes(q));
    return matchCategory && matchArch && matchQuery;
  });

  const handleUseTemplate = async (templateId: TemplateId, title: string) => {
    const created = createProject(title, templateId);
    if (token) {
      try {
        const res = await saasApi.upsertPage(created);
        saveProject(res.page);
      } catch {
        // ignore
      }
    }
    setPreviewId(null);
    navigate(`/editor/${created.id}`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="text-base font-extrabold text-white">LandingStudio</span>
            </Link>
            <span className="hidden rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold text-indigo-300 sm:inline">
              Kho {TEMPLATE_CATALOG.length} Template Đa Ngành
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggleButton compact />
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Trang chủ
            </Link>
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                <LayoutDashboard className="h-4 w-4" /> Workspace
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  Dùng miễn phí
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <section className="border-b border-slate-800/80 bg-gradient-to-b from-indigo-950/40 to-slate-950 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-black text-white sm:text-4xl">
            Thư Viện {TEMPLATE_CATALOG.length} Mẫu Landing Page — 14 Ngành • 10 Kiến Trúc Thiết Kế
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-400">
            50+ mẫu thế hệ mới sở hữu <strong className="text-emerald-300">đủ 12–13 section chi tiết</strong>, bảng màu bề mặt & bố cục cấu trúc khác biệt hoàn toàn theo từng ngành kinh doanh (Dark Cyber, Luxury Serif, TMĐT VietQR, Clinic Y khoa, F&B, Swiss B2B...).
          </p>

          {/* Search & Filters */}
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm kiếm ngành nghề: Mỹ phẩm, Nha khoa, BĐS, Du thuyền, Quán cà phê, Cưới, IELTS, SaaS..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 md:col-span-4">
              <Layout className="h-4 w-4 shrink-0 text-slate-400" />
              <select
                value={archFilter}
                onChange={(e) => setArchFilter(e.target.value as 'all' | TemplateArchitectureId)}
                className="w-full bg-transparent py-2.5 text-xs font-bold text-slate-200 outline-none"
              >
                {(Object.keys(TEMPLATE_ARCHITECTURE_LABELS) as Array<keyof typeof TEMPLATE_ARCHITECTURE_LABELS>).map((key) => (
                  <option key={key} value={key} className="bg-slate-900 text-white">
                    {TEMPLATE_ARCHITECTURE_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {(Object.keys(TEMPLATE_CATEGORY_LABELS) as Array<keyof typeof TEMPLATE_CATEGORY_LABELS>).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  category === cat
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900 text-slate-400 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {TEMPLATE_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Cards Grid */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-5 flex items-center justify-between text-xs text-slate-400">
          <span>
            Đang hiển thị <strong className="text-white">{filtered.length}</strong> / {TEMPLATE_CATALOG.length} mẫu
          </span>
          {(category !== 'all' || archFilter !== 'all' || query) && (
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setArchFilter('all');
                setQuery('');
              }}
              className="inline-flex items-center gap-1 font-bold text-indigo-400 hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Xóa bộ lọc
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 transition hover:-translate-y-1 hover:border-indigo-500/60 hover:shadow-xl hover:shadow-indigo-950/50"
            >
              <div style={{ background: tpl.heroGradient }} data-ls-keep-dark="true" className="relative h-44 overflow-hidden">
                <img
                  src={tpl.heroImage}
                  alt={tpl.title}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                <div className="absolute inset-x-3 top-2.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                    <span style={{ backgroundColor: tpl.primaryColor }} className="h-2 w-2 rounded-full" />
                    {tpl.badge}
                  </span>
                  {tpl.id !== 'blank' && (
                    <button
                      type="button"
                      onClick={() => setPreviewId(tpl.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-indigo-600"
                    >
                      <Eye className="h-3 w-3" /> Xem trước
                    </button>
                  )}
                </div>
                <div className="absolute inset-x-3 bottom-2.5">
                  <div className="mb-1 flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1">
                      <span className="inline-block rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-bold text-slate-100 uppercase backdrop-blur">
                        {tpl.architecture
                          ? TEMPLATE_ARCHITECTURE_SHORT[tpl.architecture]
                          : HERO_LAYOUT_SHORT[tpl.heroLayout]}
                      </span>
                      {tpl.sectionCount >= 12 && (
                        <span className="inline-block rounded bg-emerald-500/85 px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                          {tpl.sectionCount} phần
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 rounded-full bg-slate-950/75 px-1.5 py-0.5 backdrop-blur">
                      <span style={{ backgroundColor: tpl.surfaceBg }} className="h-2.5 w-2.5 rounded-full ring-1 ring-white/50" />
                      <span style={{ backgroundColor: tpl.primaryColor }} className="h-2.5 w-2.5 rounded-full ring-1 ring-white/50" />
                      <span style={{ backgroundColor: tpl.secondaryColor }} className="h-2.5 w-2.5 rounded-full ring-1 ring-white/50" />
                    </div>
                  </div>
                  <h3 className="line-clamp-1 text-sm font-extrabold text-white">{tpl.title}</h3>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">{tpl.desc}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {tpl.highlights.slice(0, 3).map((h) => (
                      <span
                        key={h}
                        className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex gap-2 border-t border-slate-800 pt-3">
                  {tpl.id !== 'blank' && (
                    <button
                      type="button"
                      onClick={() => setPreviewId(tpl.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-950 py-2 text-xs font-bold text-slate-200 hover:border-slate-500 hover:text-white"
                    >
                      <Eye className="h-3.5 w-3.5" /> Xem
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleUseTemplate(tpl.id, tpl.title)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                  >
                    <Plus className="h-3.5 w-3.5" /> Dùng mẫu
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Live Preview Modal */}
      {previewId && previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-sm sm:p-5">
          <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold text-white">Xem trước: {previewDoc.name}</span>
                <span className="hidden rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300 sm:inline">
                  {previewDoc.root.length} Section • Font {previewDoc.theme.fontFamily}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-lg border border-slate-800 bg-slate-900 p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewVp('desktop')}
                    className={`rounded-md p-1.5 ${previewVp === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    <Monitor className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewVp('mobile')}
                    className={`rounded-md p-1.5 ${previewVp === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    <Smartphone className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleUseTemplate(previewId, previewDoc.name)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  <Plus className="h-4 w-4" /> Dùng mẫu này ngay
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewId(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto bg-slate-900 p-4 sm:p-5">
              <div
                data-ls-canvas="true"
                style={{
                  fontFamily: `'${previewDoc.theme.fontFamily}', system-ui, sans-serif`,
                  backgroundColor: previewDoc.theme.backgroundColor,
                  color: previewDoc.theme.textColor,
                }}
                className={`mx-auto overflow-x-hidden rounded-2xl shadow-2xl ring-1 ring-slate-700 transition-all ${
                  previewVp === 'mobile' ? 'w-[390px] max-w-full' : 'w-full max-w-[1160px]'
                }`}
              >
                {previewDoc.root.map((node) => (
                  <BlockNodeRenderer
                    key={node.id}
                    node={node}
                    viewport={previewVp}
                    theme={previewDoc.theme}
                    isEditor={false}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
