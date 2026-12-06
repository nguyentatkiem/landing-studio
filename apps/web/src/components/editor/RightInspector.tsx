import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Paintbrush,
  Plus,
  Sliders,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  findNodeById,
  resolveNodeStyles,
  useEditorStore,
  type StyleProperties,
} from '@landing-studio/core';

const GRADIENT_PRESETS = [
  { label: 'Không', value: '' },
  { label: 'Indigo Night', value: 'linear-gradient(135deg, #0f172a 0%, #312e81 100%)' },
  { label: 'Sunset Rose', value: 'linear-gradient(135deg, #7c2d12 0%, #be123c 100%)' },
  { label: 'Ocean Emerald', value: 'linear-gradient(135deg, #064e3b 0%, #0284c7 100%)' },
  { label: 'Soft Lavender', value: 'linear-gradient(180deg, #eef2ff 0%, #ffffff 100%)' },
];

const IMAGE_PRESETS = [
  {
    label: 'Dashboard SaaS',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Sản phẩm Công nghệ',
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Workspace hiện đại',
    url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
  },
];

export const RightInspector: React.FC = () => {
  const [tab, setTab] = useState<'content' | 'style'>('content');

  const doc = useEditorStore((s) => s.doc);
  const selectedId = useEditorStore((s) => s.selectedId);
  const viewport = useEditorStore((s) => s.viewport);
  const updateBlockProps = useEditorStore((s) => s.updateBlockProps);
  const updateBlockStyle = useEditorStore((s) => s.updateBlockStyle);
  const updateBlockName = useEditorStore((s) => s.updateBlockName);
  const toggleBlockHidden = useEditorStore((s) => s.toggleBlockHidden);
  const toggleBlockLocked = useEditorStore((s) => s.toggleBlockLocked);
  const duplicateBlock = useEditorStore((s) => s.duplicateBlock);
  const deleteBlock = useEditorStore((s) => s.deleteBlock);

  const node = selectedId ? findNodeById(doc.root, selectedId) : null;

  if (!node) {
    return (
      <aside className="flex h-full w-[300px] shrink-0 flex-col items-center justify-center border-l border-slate-800 bg-slate-950 p-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-slate-500">
          <Sliders className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-slate-200">Chưa chọn phần tử nào</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Click vào bất kỳ khối nào trên Canvas hoặc trong tab Layers để chỉnh sửa nội dung, màu sắc và bố cục.
        </p>
      </aside>
    );
  }

  const resolved = resolveNodeStyles(node.styles, viewport);
  const isHidden = Boolean(node.hidden?.[viewport]);
  const setStyle = (patch: Partial<StyleProperties>) => updateBlockStyle(node.id, patch);

  return (
    <aside className="flex h-full w-[300px] shrink-0 flex-col border-l border-slate-800 bg-slate-950">
      {/* Node Header */}
      <div className="border-b border-slate-800 p-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={node.name}
            onChange={(e) => updateBlockName(node.id, e.target.value)}
            className="min-w-0 flex-1 rounded-md border border-transparent bg-slate-900 px-2 py-1 text-xs font-bold text-slate-100 outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            title={isHidden ? 'Hiện trên thiết bị này' : 'Ẩn trên thiết bị này'}
            onClick={() => toggleBlockHidden(node.id)}
            className={`rounded-md p-1.5 transition ${
              isHidden ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            title={node.locked ? 'Mở khóa' : 'Khóa'}
            onClick={() => toggleBlockLocked(node.id)}
            className={`rounded-md p-1.5 transition ${
              node.locked ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {node.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            title="Nhân bản"
            onClick={() => duplicateBlock(node.id)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          {!node.locked && (
            <button
              type="button"
              title="Xóa"
              onClick={() => deleteBlock(node.id)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-600 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px]">
          <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-slate-400">
            {node.type}
          </span>
          <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-semibold text-indigo-300">
            Đang chỉnh: {viewport.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 border-b border-slate-800 p-1.5">
        <button
          type="button"
          onClick={() => setTab('content')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            tab === 'content'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          Nội dung
        </button>
        <button
          type="button"
          onClick={() => setTab('style')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            tab === 'style'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
          }`}
        >
          <Paintbrush className="h-3.5 w-3.5" />
          Giao diện
        </button>
      </div>

      {/* Panel Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3.5 text-xs">
        {tab === 'content' && (
          <>
            {node.type === 'section' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Anchor ID (để nút bấm cuộn tới)</label>
                  <input
                    type="text"
                    value={node.props.anchorId || ''}
                    onChange={(e) => updateBlockProps(node.id, { anchorId: e.target.value })}
                    placeholder="vd: register, pricing"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {node.type === 'columns' && (
              <div>
                <label className="mb-1 block text-slate-400">Số cột trên {viewport}</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => {
                        updateBlockProps(node.id, { columns: count });
                        setStyle({ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` });
                      }}
                      className="rounded-lg border border-slate-800 bg-slate-900 py-2 font-bold text-slate-200 hover:border-indigo-500 hover:bg-indigo-600/20"
                    >
                      {count} cột
                    </button>
                  ))}
                </div>
              </div>
            )}

            {node.type === 'heading' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Thẻ Heading</label>
                  <div className="grid grid-cols-4 gap-1">
                    {['h1', 'h2', 'h3', 'h4'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => updateBlockProps(node.id, { level: lvl })}
                        className={`rounded-lg py-1.5 font-bold uppercase ${
                          (node.props.level || 'h2') === lvl
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Nội dung tiêu đề</label>
                  <textarea
                    rows={3}
                    value={node.props.text || ''}
                    onChange={(e) => updateBlockProps(node.id, { text: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {node.type === 'text' && (
              <div>
                <label className="mb-1 block text-slate-400">Nội dung đoạn văn</label>
                <textarea
                  rows={5}
                  value={node.props.text || ''}
                  onChange={(e) => updateBlockProps(node.id, { text: e.target.value })}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>
            )}

            {node.type === 'badge' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Chữ trên nhãn</label>
                  <input
                    type="text"
                    value={node.props.text || ''}
                    onChange={(e) => updateBlockProps(node.id, { text: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Căn lề</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(['left', 'center', 'right'] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => updateBlockProps(node.id, { align: a })}
                        className={`rounded-lg py-1.5 capitalize ${
                          (node.props.align || 'center') === a
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {node.type === 'button' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Chữ trên nút</label>
                  <input
                    type="text"
                    value={node.props.label || ''}
                    onChange={(e) => updateBlockProps(node.id, { label: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Đường dẫn (Link / #anchor)</label>
                  <input
                    type="text"
                    value={node.props.href || ''}
                    onChange={(e) => updateBlockProps(node.id, { href: e.target.value })}
                    placeholder="#register hoặc https://..."
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(node.props.openInNewTab)}
                    onChange={(e) => updateBlockProps(node.id, { openInNewTab: e.target.checked })}
                    className="rounded border-slate-700"
                  />
                  Mở trong tab mới
                </label>
                <div>
                  <label className="mb-1 block text-slate-400">Vị trí nút</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(['left', 'center', 'right'] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => updateBlockProps(node.id, { align: a })}
                        className={`rounded-lg py-1.5 capitalize ${
                          (node.props.align || 'center') === a
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {node.type === 'image' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Link ảnh (URL)</label>
                  <input
                    type="text"
                    value={node.props.src || ''}
                    onChange={(e) => updateBlockProps(node.id, { src: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Chọn nhanh ảnh mẫu</label>
                  <div className="space-y-1.5">
                    {IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => updateBlockProps(node.id, { src: preset.url })}
                        className="flex w-full items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-left hover:border-indigo-500"
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="h-8 w-12 rounded object-cover"
                        />
                        <span className="text-slate-200">{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Mô tả Alt (SEO)</label>
                  <input
                    type="text"
                    value={node.props.alt || ''}
                    onChange={(e) => updateBlockProps(node.id, { alt: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {node.type === 'video' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">YouTube Embed / MP4 URL</label>
                  <input
                    type="text"
                    value={node.props.url || ''}
                    onChange={(e) => updateBlockProps(node.id, { url: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {node.type === 'icon-box' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Icon</label>
                  <select
                    value={node.props.icon || 'zap'}
                    onChange={(e) => updateBlockProps(node.id, { icon: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  >
                    <option value="zap">Zap (Tốc độ)</option>
                    <option value="smartphone">Smartphone (Mobile)</option>
                    <option value="rocket">Rocket (Tăng trưởng)</option>
                    <option value="shield">Shield (Bảo mật)</option>
                    <option value="sparkles">Sparkles (AI/Sáng tạo)</option>
                    <option value="star">Star (Đánh giá)</option>
                    <option value="flame">Flame (Hot)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Tiêu đề thẻ</label>
                  <input
                    type="text"
                    value={node.props.title || ''}
                    onChange={(e) => updateBlockProps(node.id, { title: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Mô tả</label>
                  <textarea
                    rows={3}
                    value={node.props.description || ''}
                    onChange={(e) => updateBlockProps(node.id, { description: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {node.type === 'countdown' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Nhãn tiêu đề</label>
                  <input
                    type="text"
                    value={node.props.label || ''}
                    onChange={(e) => updateBlockProps(node.id, { label: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Số giờ đếm ngược</label>
                  <input
                    type="number"
                    min={1}
                    max={720}
                    value={node.props.hoursFromNow || 24}
                    onChange={(e) =>
                      updateBlockProps(node.id, { hoursFromNow: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {node.type === 'form' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Tiêu đề Form</label>
                  <input
                    type="text"
                    value={node.props.title || ''}
                    onChange={(e) => updateBlockProps(node.id, { title: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Mô tả ngắn</label>
                  <input
                    type="text"
                    value={node.props.subtitle || ''}
                    onChange={(e) => updateBlockProps(node.id, { subtitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Chữ nút gửi</label>
                  <input
                    type="text"
                    value={node.props.submitText || ''}
                    onChange={(e) => updateBlockProps(node.id, { submitText: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Thông báo thành công</label>
                  <input
                    type="text"
                    value={node.props.successMessage || ''}
                    onChange={(e) => updateBlockProps(node.id, { successMessage: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Manage Form Fields */}
                <div className="border-t border-slate-800 pt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold text-slate-300">Các trường dữ liệu</span>
                    <button
                      type="button"
                      onClick={() => {
                        const existing = Array.isArray(node.props.fields) ? node.props.fields : [];
                        updateBlockProps(node.id, {
                          fields: [
                            ...existing,
                            {
                              name: `field_${existing.length + 1}`,
                              label: 'Ghi chú',
                              type: 'text',
                              placeholder: 'Nhập thông tin...',
                              required: false,
                            },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded bg-indigo-600/20 px-2 py-1 text-[11px] font-semibold text-indigo-300 hover:bg-indigo-600 hover:text-white"
                    >
                      <Plus className="h-3 w-3" /> Thêm trường
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(Array.isArray(node.props.fields) ? node.props.fields : []).map(
                      (field: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 p-2"
                        >
                          <input
                            type="text"
                            value={field.label}
                            onChange={(e) => {
                              const next = [...node.props.fields];
                              next[idx] = { ...next[idx], label: e.target.value };
                              updateBlockProps(node.id, { fields: next });
                            }}
                            className="min-w-0 flex-1 bg-transparent text-slate-100 outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = node.props.fields.filter((_: any, i: number) => i !== idx);
                              updateBlockProps(node.id, { fields: next });
                            }}
                            className="text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}

            {(node.type === 'container' || node.type === 'divider' || node.type === 'spacer') && (
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-slate-400">
                Khối này chủ yếu tùy biến kích thước, màu nền và khoảng cách ở tab{' '}
                <strong className="text-slate-200">Giao diện</strong>.
              </div>
            )}
          </>
        )}

        {tab === 'style' && (
          <div className="space-y-4">
            {/* Typography */}
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Chữ & Căn chỉnh
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Cỡ chữ</label>
                  <input
                    type="text"
                    value={resolved.fontSize || ''}
                    onChange={(e) => setStyle({ fontSize: e.target.value })}
                    placeholder="16px"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Độ đậm</label>
                  <select
                    value={resolved.fontWeight || ''}
                    onChange={(e) => setStyle({ fontWeight: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none focus:border-indigo-500"
                  >
                    <option value="">Mặc định</option>
                    <option value="400">400 Regular</option>
                    <option value="500">500 Medium</option>
                    <option value="600">600 SemiBold</option>
                    <option value="700">700 Bold</option>
                    <option value="800">800 ExtraBold</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Màu chữ</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={resolved.color || '#0f172a'}
                      onChange={(e) => setStyle({ color: e.target.value })}
                      className="h-7 w-8 cursor-pointer rounded border border-slate-700 bg-transparent"
                    />
                    <input
                      type="text"
                      value={resolved.color || ''}
                      onChange={(e) => setStyle({ color: e.target.value })}
                      className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-slate-100 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Căn chữ</label>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { val: 'left', icon: AlignLeft },
                      { val: 'center', icon: AlignCenter },
                      { val: 'right', icon: AlignRight },
                    ].map(({ val, icon: Icon }) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setStyle({ textAlign: val as 'left' | 'center' | 'right' })}
                        className={`flex items-center justify-center rounded-lg py-1.5 ${
                          resolved.textAlign === val
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Background */}
            <div className="space-y-2.5 border-t border-slate-800 pt-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Màu nền & Gradient
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={resolved.backgroundColor || '#ffffff'}
                  onChange={(e) =>
                    setStyle({ backgroundColor: e.target.value, backgroundGradient: '' })
                  }
                  className="h-7 w-9 cursor-pointer rounded border border-slate-700 bg-transparent"
                />
                <input
                  type="text"
                  value={resolved.backgroundColor || ''}
                  onChange={(e) => setStyle({ backgroundColor: e.target.value })}
                  placeholder="#ffffff hoặc transparent"
                  className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-slate-100 outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {GRADIENT_PRESETS.map((g) => (
                  <button
                    key={g.label}
                    type="button"
                    onClick={() => setStyle({ backgroundGradient: g.value })}
                    className="rounded-md border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-indigo-500"
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Spacing */}
            <div className="space-y-2.5 border-t border-slate-800 pt-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Khoảng cách (Padding / Margin)
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Padding Trên/Dưới</label>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={resolved.paddingTop || ''}
                      onChange={(e) => setStyle({ paddingTop: e.target.value })}
                      placeholder="Top"
                      className="w-1/2 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                    />
                    <input
                      type="text"
                      value={resolved.paddingBottom || ''}
                      onChange={(e) => setStyle({ paddingBottom: e.target.value })}
                      placeholder="Bot"
                      className="w-1/2 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Padding Trái/Phải</label>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={resolved.paddingLeft || ''}
                      onChange={(e) => setStyle({ paddingLeft: e.target.value })}
                      placeholder="Left"
                      className="w-1/2 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                    />
                    <input
                      type="text"
                      value={resolved.paddingRight || ''}
                      onChange={(e) => setStyle({ paddingRight: e.target.value })}
                      placeholder="Right"
                      className="w-1/2 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Gap (Khoảng con)</label>
                  <input
                    type="text"
                    value={resolved.gap || ''}
                    onChange={(e) => setStyle({ gap: e.target.value })}
                    placeholder="16px"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Chiều cao / Max-W</label>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={resolved.height || ''}
                      onChange={(e) => setStyle({ height: e.target.value })}
                      placeholder="H"
                      className="w-1/2 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                    />
                    <input
                      type="text"
                      value={resolved.maxWidth || ''}
                      onChange={(e) => setStyle({ maxWidth: e.target.value })}
                      placeholder="MaxW"
                      className="w-1/2 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Border & Radius */}
            <div className="space-y-2.5 border-t border-slate-800 pt-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Bo góc & Viền
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Bo góc (Radius)</label>
                  <input
                    type="text"
                    value={resolved.borderRadius || ''}
                    onChange={(e) => setStyle({ borderRadius: e.target.value })}
                    placeholder="12px"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Độ dày viền</label>
                  <input
                    type="text"
                    value={resolved.borderWidth || ''}
                    onChange={(e) =>
                      setStyle({ borderWidth: e.target.value, borderStyle: e.target.value ? 'solid' : '' })
                    }
                    placeholder="1px"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
