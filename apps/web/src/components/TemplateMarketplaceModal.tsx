import React, { useMemo, useState } from 'react';
import { ArrowLeft, Eye, Monitor, Plus, Search, Smartphone, Sparkles, X } from 'lucide-react';
import {
  createPageFromTemplate,
  TEMPLATE_CATALOG,
  TEMPLATE_CATEGORY_LABELS,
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

export const TemplateMarketplaceModal: React.FC<TemplateMarketplaceModalProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [category, setCategory] = useState<'all' | TemplateCatalogItem['category']>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<TemplateId>('skincare-beauty');
  const [customName, setCustomName] = useState('');
  const [previewId, setPreviewId] = useState<TemplateId | null>(null);
  const [previewVp, setPreviewVp] = useState<ViewportMode>('desktop');

  const previewDoc = useMemo(
    () => (previewId ? createPageFromTemplate(previewId) : null),
    [previewId]
  );

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = TEMPLATE_CATALOG.filter(
    (item) =>
      (category === 'all' || item.category === category) &&
      (!q ||
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.highlights.some((h) => h.toLowerCase().includes(q)))
  );

  const selectedItem = TEMPLATE_CATALOG.find((t) => t.id === selectedId);

  const handleConfirm = (tid: TemplateId) => {
    const item = TEMPLATE_CATALOG.find((t) => t.id === tid);
    onCreate(customName.trim() || item?.title || 'Landing Page Mới', tid);
    setCustomName('');
    setPreviewId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm sm:p-5">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          {previewId ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPreviewId(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Quay lại kho mẫu
              </button>
              <span className="text-sm font-extrabold text-white">
                Xem trước: {previewDoc?.name}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-600 text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white">
                  Thư viện 16 Template Ngành Việt Nam (LadiPage Marketplace)
                </h2>
                <p className="text-xs text-slate-400">
                  Xem trước tương tác thực tế Desktop/Mobile và chọn mẫu dựng sẵn chỉ với 1 click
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
                    onClick={() => setPreviewVp('desktop')}
                    className={`rounded-md p-1.5 ${
                      previewVp === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    <Monitor className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewVp('mobile')}
                    className={`rounded-md p-1.5 ${
                      previewVp === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    <Smartphone className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleConfirm(previewId)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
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
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Live Preview Mode */}
        {previewId && previewDoc ? (
          <div className="flex-1 overflow-y-auto bg-slate-900 p-5">
            <div
              style={{
                fontFamily: `'${previewDoc.theme.fontFamily}', system-ui, sans-serif`,
                backgroundColor: previewDoc.theme.backgroundColor,
                color: previewDoc.theme.textColor,
              }}
              className={`mx-auto overflow-hidden rounded-2xl shadow-2xl ring-1 ring-slate-700 transition-all ${
                previewVp === 'mobile' ? 'w-[390px]' : 'w-full max-w-[1160px]'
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
            {/* Top Controls: Custom Name + Search + Categories */}
            <div className="space-y-3 border-b border-slate-800 bg-slate-900/50 px-5 py-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Đặt tên Landing Page của bạn (để trống sẽ lấy theo tên mẫu)..."
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                />
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tìm ngành: Mỹ phẩm, Nha khoa, Spa, BĐS, IELTS, Ô tô..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pr-3 pl-9 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(TEMPLATE_CATEGORY_LABELS) as Array<keyof typeof TEMPLATE_CATEGORY_LABELS>).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        category === cat
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {TEMPLATE_CATEGORY_LABELS[cat]}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Template Cards Grid */}
            <div className="flex-1 overflow-y-auto p-5">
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
                          : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                      }`}
                    >
                      <div className={`relative bg-gradient-to-br ${tpl.gradient} p-3.5`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                            {tpl.badge}
                          </span>
                          {tpl.id !== 'blank' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewId(tpl.id);
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-slate-950/60 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur transition hover:bg-slate-950"
                            >
                              <Eye className="h-3 w-3" /> Xem trước
                            </button>
                          )}
                        </div>
                        <h3 className="mt-4 text-sm font-extrabold text-white">{tpl.title}</h3>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <p className="text-[11px] leading-relaxed text-slate-400">{tpl.desc}</p>
                        <div className="mt-3 flex flex-wrap gap-1">
                          {tpl.highlights.map((h) => (
                            <span
                              key={h}
                              className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300"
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
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-800 bg-slate-900/50 px-5 py-3.5">
              <div className="text-xs text-slate-400">
                Đang chọn: <strong className="text-white">{selectedItem?.title}</strong>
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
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
