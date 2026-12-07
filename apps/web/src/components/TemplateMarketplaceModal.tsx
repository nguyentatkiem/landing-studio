import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Layout,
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
  type TemplateArchitectureId,
  type TemplateCatalogItem,
  type TemplateId,
  type ViewportMode,
} from '@landing-studio/core';
import { BlockNodeRenderer } from '@landing-studio/blocks';

interface TemplateMarketplaceModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, templateId: TemplateId) => void;
}

const HERO_LAYOUT_SHORT: Record<TemplateCatalogItem['heroLayout'], string> = {
  'freeform-sticker': 'Free-Form',
  'split-2col': 'Split 2 Cột',
  'editorial-light': 'Editorial',
  'dark-gradient': 'Dark Pro',
};

export const TemplateMarketplaceModal: React.FC<TemplateMarketplaceModalProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [category, setCategory] = useState<'all' | TemplateCatalogItem['category']>('all');
  const [archFilter, setArchFilter] = useState<'all' | TemplateArchitectureId>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<TemplateId>('organic-farm-food');
  const [customName, setCustomName] = useState('');
  const [previewId, setPreviewId] = useState<TemplateId | null>(null);
  const [previewVp, setPreviewVp] = useState<ViewportMode>('desktop');

  const previewDoc = useMemo(
    () => (previewId ? createPageFromTemplate(previewId) : null),
    [previewId]
  );

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = TEMPLATE_CATALOG.filter((item) => {
    const matchCategory = category === 'all' || item.category === category;
    const matchArch = archFilter === 'all' || item.architecture === archFilter;
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.badge.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.highlights.some((h) => h.toLowerCase().includes(q));
    return matchCategory && matchArch && matchQuery;
  });

  const selectedItem = TEMPLATE_CATALOG.find((t) => t.id === selectedId);

  const handleConfirm = (tid: TemplateId) => {
    const item = TEMPLATE_CATALOG.find((t) => t.id === tid);
    onCreate(customName.trim() || item?.title || 'Landing Page Mới', tid);
    setCustomName('');
    setPreviewId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm sm:p-5">
      <div className="flex max-h-[94vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          {previewId ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPreviewId(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Quay lại kho {TEMPLATE_CATALOG.length} mẫu
              </button>
              <span className="text-sm font-extrabold text-white">
                Xem trước trực tiếp: {previewDoc?.name}
              </span>
              {previewDoc && (
                <span className="hidden rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300 sm:inline-flex">
                  {previewDoc.root.length} Section • Font {previewDoc.theme.fontFamily}
                </span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-rose-500 text-white shadow-lg shadow-indigo-500/25">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-white">
                    Kho {TEMPLATE_CATALOG.length} Template Đa Ngành Chuyên Sâu
                  </h2>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                    14 NGÀNH • 10 KIẾN TRÚC • ĐỦ 12–13 PHẦN
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Mỗi mẫu sở hữu kiến trúc cấu trúc riêng, bảng màu bề mặt độc bản & 12–13 section chi tiết — Xem trước Desktop/Mobile & dùng ngay 1 click
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            {previewId && (
              <>
                <div className="flex rounded-lg border border-slate-800 bg-slate-900 p-0.5">
                  <button
                    type="button"
                    title="Xem bản Desktop"
                    onClick={() => setPreviewVp('desktop')}
                    className={`rounded-md p-1.5 ${
                      previewVp === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Monitor className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Xem bản Mobile"
                    onClick={() => setPreviewVp('mobile')}
                    className={`rounded-md p-1.5 ${
                      previewVp === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleConfirm(previewId)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500"
                >
                  <Plus className="h-4 w-4" /> Dùng mẫu này ngay
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setPreviewId(null);
                onClose();
              }}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Live Preview Mode */}
        {previewId && previewDoc ? (
          <div className="flex-1 overflow-y-auto bg-slate-900 p-5">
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
        ) : (
          <>
            {/* Top Controls: Custom Name + Search + 10 Industries + Layout Filter */}
            <div className="space-y-3 border-b border-slate-800 bg-slate-900/60 px-5 py-3.5">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="md:col-span-5">
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Đặt tên Landing Page của bạn (để trống sẽ lấy theo tên mẫu)..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="relative md:col-span-4">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tìm: Nha khoa, Quán cà phê, Du thuyền, Cưới, IELTS, BĐS..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pr-3 pl-9 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-1 md:col-span-3">
                  <Layout className="ml-1.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <select
                    value={archFilter}
                    onChange={(e) => setArchFilter(e.target.value as 'all' | TemplateArchitectureId)}
                    className="w-full bg-transparent pr-2 text-xs font-semibold text-slate-200 outline-none"
                  >
                    {(Object.keys(TEMPLATE_ARCHITECTURE_LABELS) as Array<keyof typeof TEMPLATE_ARCHITECTURE_LABELS>).map((key) => (
                      <option key={key} value={key} className="bg-slate-900 text-white">
                        {TEMPLATE_ARCHITECTURE_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 10 Industry Category Pills */}
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(TEMPLATE_CATEGORY_LABELS) as Array<keyof typeof TEMPLATE_CATEGORY_LABELS>).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                        category === cat
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                          : 'bg-slate-900 text-slate-400 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {TEMPLATE_CATEGORY_LABELS[cat]}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Template Visual Cards Grid */}
            <div className="flex-1 overflow-y-auto p-5">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 py-16 text-center">
                  <Search className="h-8 w-8 text-slate-600" />
                  <p className="mt-3 text-sm font-bold text-slate-300">
                    Không tìm thấy mẫu phù hợp với bộ lọc hiện tại
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('all');
                      setArchFilter('all');
                      setQuery('');
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Hiển thị lại toàn bộ {TEMPLATE_CATALOG.length} mẫu
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filtered.map((tpl) => {
                    const active = selectedId === tpl.id;
                    return (
                      <div
                        key={tpl.id}
                        onClick={() => setSelectedId(tpl.id)}
                        className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border transition ${
                          active
                            ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/40'
                            : 'border-slate-800 bg-slate-900/75 hover:border-slate-600 hover:bg-slate-900'
                        }`}
                      >
                        {/* Visual Hero Thumbnail Header */}
                        <div
                          data-ls-keep-dark="true"
                          style={{ background: tpl.heroGradient }}
                          className="relative h-36 w-full overflow-hidden"
                        >
                          <img
                            src={tpl.heroImage}
                            alt={tpl.title}
                            loading="lazy"
                            className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105 group-hover:opacity-95"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-slate-950/25" />

                          {/* Top Row: Badge + Preview Button */}
                          <div className="absolute inset-x-3 top-2.5 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 px-2.5 py-0.5 text-[10px] font-bold text-white ring-1 ring-white/15 backdrop-blur">
                              <span
                                style={{ backgroundColor: tpl.primaryColor }}
                                className="h-2 w-2 rounded-full ring-1 ring-white/50"
                              />
                              {tpl.badge}
                            </span>

                            {tpl.id !== 'blank' && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPreviewId(tpl.id);
                                }}
                                className="inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-indigo-600"
                              >
                                <Eye className="h-3 w-3" /> Xem trước
                              </button>
                            )}
                          </div>

                          {/* Bottom Row: Architecture + Section Count + Palette Swatches + Title */}
                          <div className="absolute inset-x-3 bottom-2.5">
                            <div className="mb-1 flex items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1">
                                <span className="inline-block rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-slate-100 uppercase backdrop-blur">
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
                              <div className="flex items-center gap-1 rounded-full bg-slate-950/75 px-1.5 py-0.5 backdrop-blur" title={`Bảng màu: ${tpl.surfaceBg} / ${tpl.primaryColor} / ${tpl.secondaryColor}`}>
                                <span style={{ backgroundColor: tpl.surfaceBg }} className="h-2.5 w-2.5 rounded-full ring-1 ring-white/50" />
                                <span style={{ backgroundColor: tpl.primaryColor }} className="h-2.5 w-2.5 rounded-full ring-1 ring-white/50" />
                                <span style={{ backgroundColor: tpl.secondaryColor }} className="h-2.5 w-2.5 rounded-full ring-1 ring-white/50" />
                              </div>
                            </div>
                            <h3 className="line-clamp-1 text-sm font-extrabold text-white drop-shadow">
                              {tpl.title}
                            </h3>
                          </div>
                        </div>

                        {/* Card Details */}
                        <div className="flex flex-1 flex-col justify-between p-3.5">
                          <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                            {tpl.desc}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1">
                            {tpl.highlights.slice(0, 3).map((h) => (
                              <span
                                key={h}
                                className="rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300"
                              >
                                {h}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-900/70 px-5 py-3.5">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-300">
                  Hiển thị {filtered.length} / {TEMPLATE_CATALOG.length} mẫu
                </span>
                {selectedItem && (
                  <span className="inline-flex items-center gap-1.5">
                    Đang chọn:
                    <span
                      style={{ backgroundColor: selectedItem.primaryColor }}
                      className="inline-block h-2.5 w-2.5 rounded-full"
                    />
                    <strong className="text-white">{selectedItem.title}</strong>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {selectedId !== 'blank' && (
                  <button
                    type="button"
                    onClick={() => setPreviewId(selectedId)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
                  >
                    <Eye className="h-3.5 w-3.5" /> Xem trước mẫu này
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleConfirm(selectedId)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500"
                >
                  <Plus className="h-4 w-4" /> Tạo & Mở Editor
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
