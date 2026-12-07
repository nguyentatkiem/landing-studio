import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  BookmarkPlus,
  ClipboardPaste,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Lock,
  Move,
  Paintbrush,
  Plus,
  Sliders,
  Smartphone,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  findNodeById,
  findParentAndIndex,
  resolveFreeformBox,
  resolveNodeStyles,
  resolvePageSettings,
  useEditorStore,
  type AttentionAnimation,
  type BlockNode,
  type EntranceAnimation,
  type ShapeDividerType,
  type StyleProperties,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';
import { Phase10InspectorFields } from './Phase10InspectorFields';

const GRADIENT_PRESETS = [
  { label: 'Không', value: '' },
  { label: 'Indigo Night', value: 'linear-gradient(135deg, #0f172a 0%, #312e81 100%)' },
  { label: 'Sunset Rose', value: 'linear-gradient(135deg, #7c2d12 0%, #be123c 100%)' },
  { label: 'Ocean Emerald', value: 'linear-gradient(135deg, #064e3b 0%, #0284c7 100%)' },
  { label: 'Luxury Gold', value: 'linear-gradient(135deg, #1c1917 0%, #78350f 100%)' },
  { label: 'Soft Lavender', value: 'linear-gradient(180deg, #eef2ff 0%, #ffffff 100%)' },
];

interface RightInspectorProps {
  onOpenAssetPicker: (onPicked: (url: string) => void) => void;
  onSavePersonalBlock: (node: BlockNode) => void;
}

export const RightInspector: React.FC<RightInspectorProps> = ({
  onOpenAssetPicker,
  onSavePersonalBlock,
}) => {
  const [tab, setTab] = useState<'content' | 'style' | 'motion'>('content');
  const [aiBusy, setAiBusy] = useState(false);

  const runAiRewrite = async (
    nodeId: string,
    propKey: string,
    currentText: string,
    mode: 'persuasive' | 'concise' | 'urgent' | 'translate_en' | 'translate_vi'
  ) => {
    if (!currentText?.trim()) return;
    setAiBusy(true);
    try {
      const res = await saasApi.aiRewrite({ text: currentText, mode });
      if (res.result) {
        updateBlockProps(nodeId, { [propKey]: res.result });
      }
    } finally {
      setAiBusy(false);
    }
  };

  const doc = useEditorStore((s) => s.doc);
  const selectedId = useEditorStore((s) => s.selectedId);
  const viewport = useEditorStore((s) => s.viewport);
  const copiedStyle = useEditorStore((s) => s.copiedStyle);
  const updateBlockProps = useEditorStore((s) => s.updateBlockProps);
  const updateBlockStyle = useEditorStore((s) => s.updateBlockStyle);
  const updateBlockFreeform = useEditorStore((s) => s.updateBlockFreeform);
  const updateBlockAnimation = useEditorStore((s) => s.updateBlockAnimation);
  const bringBlockLayer = useEditorStore((s) => s.bringBlockLayer);
  const setSectionLayoutMode = useEditorStore((s) => s.setSectionLayoutMode);
  const autoArrangeMobileFreeform = useEditorStore((s) => s.autoArrangeMobileFreeform);
  const copyBlockStyle = useEditorStore((s) => s.copyBlockStyle);
  const pasteBlockStyle = useEditorStore((s) => s.pasteBlockStyle);
  const updateBlockName = useEditorStore((s) => s.updateBlockName);
  const toggleBlockHidden = useEditorStore((s) => s.toggleBlockHidden);
  const toggleBlockLocked = useEditorStore((s) => s.toggleBlockLocked);
  const duplicateBlock = useEditorStore((s) => s.duplicateBlock);
  const deleteBlock = useEditorStore((s) => s.deleteBlock);

  const node = selectedId ? findNodeById(doc.root, selectedId) : null;
  const parentLookup = selectedId ? findParentAndIndex(doc.root, selectedId) : null;
  const isInsideFreeform = Boolean(
    parentLookup?.parent?.type === 'section' && parentLookup.parent.props.layoutMode === 'freeform'
  );

  if (!node) {
    return (
      <aside className="flex h-full w-[305px] shrink-0 flex-col items-center justify-center border-l border-slate-800 bg-slate-950 p-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-slate-500">
          <Sliders className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-slate-200">Chưa chọn phần tử nào</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Click vào bất kỳ khối nào trên Canvas hoặc tab Layer để chỉnh nội dung, màu sắc, ảnh hoặc lưu thành khối cá nhân.
        </p>
      </aside>
    );
  }

  const resolved = resolveNodeStyles(node.styles, viewport);
  const isHidden = Boolean(node.hidden?.[viewport]);
  const setStyle = (patch: Partial<StyleProperties>) => updateBlockStyle(node.id, patch);

  return (
    <aside className="flex h-full w-[305px] shrink-0 flex-col border-l border-slate-800 bg-slate-950">
      {/* Node Header */}
      <div className="border-b border-slate-800 p-3">
        <div className="flex items-center gap-1">
          <input
            type="text"
            value={node.name}
            onChange={(e) => updateBlockName(node.id, e.target.value)}
            className="min-w-0 flex-1 rounded-md border border-transparent bg-slate-900 px-2 py-1 text-xs font-bold text-slate-100 outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            title="Lưu thành Khối cá nhân (tái sử dụng ở mọi trang)"
            onClick={() => onSavePersonalBlock(node)}
            className="rounded-md p-1.5 text-amber-400 transition hover:bg-amber-500/20"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
          </button>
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

      {/* 3 Tabs */}
      <div className="grid grid-cols-3 border-b border-slate-800 p-1.5">
        <button
          type="button"
          onClick={() => setTab('content')}
          className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition ${
            tab === 'content' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" /> Nội dung
        </button>
        <button
          type="button"
          onClick={() => setTab('style')}
          className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition ${
            tab === 'style' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
          }`}
        >
          <Paintbrush className="h-3.5 w-3.5" /> Giao diện
        </button>
        <button
          type="button"
          onClick={() => setTab('motion')}
          className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition ${
            tab === 'motion' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" /> Hiệu ứng
        </button>
      </div>

      {/* Panel Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3.5 text-xs">
        {tab === 'content' && (
          <>
            {node.type === 'section' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block font-semibold text-indigo-300">
                    Chế độ kéo thả Section (LadiPage Hybrid)
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSectionLayoutMode(node.id, 'auto')}
                      className={`rounded-lg border py-2 text-[11px] font-bold transition ${
                        node.props.layoutMode !== 'freeform'
                          ? 'border-indigo-500 bg-indigo-600 text-white'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      Auto-Layout
                    </button>
                    <button
                      type="button"
                      onClick={() => setSectionLayoutMode(node.id, 'freeform')}
                      className={`inline-flex items-center justify-center gap-1 rounded-lg border py-2 text-[11px] font-bold transition ${
                        node.props.layoutMode === 'freeform'
                          ? 'border-fuchsia-500 bg-fuchsia-600 text-white'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Move className="h-3.5 w-3.5" /> Tự do (x, y)
                    </button>
                  </div>
                  {node.props.layoutMode === 'freeform' && (
                    <button
                      type="button"
                      onClick={() => autoArrangeMobileFreeform(node.id)}
                      className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 py-2 text-[11px] font-bold text-emerald-300 hover:bg-emerald-600 hover:text-white"
                    >
                      <Smartphone className="h-3.5 w-3.5" /> 1-Click Tự động dàn trang Mobile
                    </button>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-slate-400">Anchor ID (để nút bấm cuộn tới)</label>
                  <input
                    type="text"
                    value={node.props.anchorId || ''}
                    onChange={(e) => updateBlockProps(node.id, { anchorId: e.target.value })}
                    placeholder="vd: features, pricing, register"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Background Overlay */}
                <div className="space-y-2 border-t border-slate-800 pt-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                    Lớp phủ nền (Overlay)
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={node.props.overlayColor || '#0f172a'}
                      onChange={(e) =>
                        updateBlockProps(node.id, {
                          overlayColor: e.target.value,
                          overlayOpacity: node.props.overlayOpacity ?? 0.45,
                        })
                      }
                      className="h-7 w-9 cursor-pointer rounded border border-slate-700 bg-transparent"
                    />
                    <input
                      type="range"
                      min={0}
                      max={0.9}
                      step={0.05}
                      value={Number(node.props.overlayOpacity ?? 0)}
                      onChange={(e) =>
                        updateBlockProps(node.id, {
                          overlayColor: node.props.overlayColor || '#0f172a',
                          overlayOpacity: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-indigo-500"
                    />
                    <span className="w-9 text-right text-[11px] text-slate-400">
                      {Math.round(Number(node.props.overlayOpacity ?? 0) * 100)}%
                    </span>
                  </div>
                </div>

                {/* Shape Dividers */}
                <div className="space-y-2.5 border-t border-slate-800 pt-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                    Đường cắt Shape Divider
                  </div>
                  {(['topDivider', 'bottomDivider'] as const).map((key) => {
                    const cfg = node.props[key] || { type: 'none', color: '#ffffff', height: 64 };
                    return (
                      <div key={key} className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-300">
                            {key === 'topDivider' ? 'Cạnh trên (Top)' : 'Cạnh dưới (Bottom)'}
                          </span>
                          <select
                            value={cfg.type || 'none'}
                            onChange={(e) =>
                              updateBlockProps(node.id, {
                                [key]: { ...cfg, type: e.target.value as ShapeDividerType },
                              })
                            }
                            className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-white"
                          >
                            <option value="none">Không</option>
                            <option value="wave">Lượn sóng (Wave)</option>
                            <option value="slant">Cắt chéo (Slant)</option>
                            <option value="curve">Vòng cung (Curve)</option>
                            <option value="triangle">Tam giác (Triangle)</option>
                          </select>
                        </div>
                        {cfg.type && cfg.type !== 'none' && (
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="color"
                              value={cfg.color || '#ffffff'}
                              onChange={(e) =>
                                updateBlockProps(node.id, {
                                  [key]: { ...cfg, color: e.target.value },
                                })
                              }
                              className="h-6 w-8 cursor-pointer rounded border border-slate-700 bg-transparent"
                            />
                            <input
                              type="number"
                              min={24}
                              max={160}
                              value={cfg.height || 64}
                              onChange={(e) =>
                                updateBlockProps(node.id, {
                                  [key]: { ...cfg, height: Number(e.target.value) },
                                })
                              }
                              className="w-16 rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] text-white"
                            />
                            <span className="text-[10px] text-slate-500">px</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {node.type === 'sticker' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Chữ chính trên nhãn</label>
                  <input
                    type="text"
                    value={node.props.text || ''}
                    onChange={(e) => updateBlockProps(node.id, { text: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Chữ phụ nhỏ</label>
                  <input
                    type="text"
                    value={node.props.subtext || ''}
                    onChange={(e) => updateBlockProps(node.id, { subtext: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Kiểu dáng Sticker</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(['starburst', 'pill', 'ribbon'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => updateBlockProps(node.id, { variant: v })}
                        className={`rounded-lg py-1.5 text-[11px] font-bold capitalize ${
                          (node.props.variant || 'starburst') === v
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {node.type === 'shape' && (
              <div>
                <label className="mb-1 block text-slate-400">Kiểu hình khối</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['rounded', 'circle', 'pill', 'blob'] as const).map((sh) => (
                    <button
                      key={sh}
                      type="button"
                      onClick={() => updateBlockProps(node.id, { shape: sh })}
                      className={`rounded-lg py-2 text-[11px] font-bold capitalize ${
                        (node.props.shape || 'rounded') === sh
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      {sh}
                    </button>
                  ))}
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

            {node.type === 'navbar' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Tên thương hiệu (Brand)</label>
                  <input
                    type="text"
                    value={node.props.brand || ''}
                    onChange={(e) => updateBlockProps(node.id, { brand: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-slate-400">Chữ nút CTA</label>
                    <input
                      type="text"
                      value={node.props.ctaLabel || ''}
                      onChange={(e) => updateBlockProps(node.id, { ctaLabel: e.target.value })}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-slate-400">Link nút CTA</label>
                    <input
                      type="text"
                      value={node.props.ctaHref || ''}
                      onChange={(e) => updateBlockProps(node.id, { ctaHref: e.target.value })}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                    />
                  </div>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-semibold text-slate-300">Menu Links</span>
                    <button
                      type="button"
                      onClick={() => {
                        const links = Array.isArray(node.props.links) ? node.props.links : [];
                        updateBlockProps(node.id, {
                          links: [...links, { label: 'Mục mới', href: '#section' }],
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded bg-indigo-600/20 px-2 py-0.5 text-[11px] font-bold text-indigo-300"
                    >
                      <Plus className="h-3 w-3" /> Thêm
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {(Array.isArray(node.props.links) ? node.props.links : []).map((l: any, idx: number) => (
                      <div key={idx} className="flex gap-1">
                        <input
                          type="text"
                          value={l.label}
                          onChange={(e) => {
                            const next = [...node.props.links];
                            next[idx] = { ...next[idx], label: e.target.value };
                            updateBlockProps(node.id, { links: next });
                          }}
                          className="w-1/2 rounded border border-slate-800 bg-slate-900 px-2 py-1 text-slate-100"
                        />
                        <input
                          type="text"
                          value={l.href}
                          onChange={(e) => {
                            const next = [...node.props.links];
                            next[idx] = { ...next[idx], href: e.target.value };
                            updateBlockProps(node.id, { links: next });
                          }}
                          className="w-1/2 rounded border border-slate-800 bg-slate-900 px-2 py-1 text-slate-400"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateBlockProps(node.id, {
                              links: node.props.links.filter((_: any, i: number) => i !== idx),
                            })
                          }
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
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
                  <div className="mt-2 flex flex-wrap items-center gap-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-400">
                      {aiBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />} AI:
                    </span>
                    {[
                      { m: 'persuasive', l: 'Chốt đơn' },
                      { m: 'concise', l: 'Ngắn gọn' },
                      { m: 'urgent', l: 'FOMO' },
                      { m: 'translate_en', l: '→ EN' },
                      { m: 'translate_vi', l: '→ VI' },
                    ].map((btn) => (
                      <button
                        key={btn.m}
                        type="button"
                        disabled={aiBusy}
                        onClick={() => runAiRewrite(node.id, 'text', node.props.text || '', btn.m as any)}
                        className="rounded border border-indigo-500/30 bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200 hover:bg-indigo-600 hover:text-white disabled:opacity-40"
                      >
                        {btn.l}
                      </button>
                    ))}
                  </div>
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
                <div className="mt-2 flex flex-wrap items-center gap-1">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-400">
                    {aiBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />} AI:
                  </span>
                  {[
                    { m: 'persuasive', l: 'Thuyết phục' },
                    { m: 'concise', l: 'Rút gọn' },
                    { m: 'translate_en', l: '→ EN' },
                    { m: 'translate_vi', l: '→ VI' },
                  ].map((btn) => (
                    <button
                      key={btn.m}
                      type="button"
                      disabled={aiBusy}
                      onClick={() => runAiRewrite(node.id, 'text', node.props.text || '', btn.m as any)}
                      className="rounded border border-indigo-500/30 bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200 hover:bg-indigo-600 hover:text-white disabled:opacity-40"
                    >
                      {btn.l}
                    </button>
                  ))}
                </div>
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

            {node.type === 'button' && (() => {
              const customPopups = resolvePageSettings(doc).popups ?? [];
              const actionType = node.props.actionType || 'link';
              return (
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
                    <label className="mb-1 block font-semibold text-indigo-300">
                      Hành động khi Click (Click Action)
                    </label>
                    <select
                      value={actionType}
                      onChange={(e) => updateBlockProps(node.id, { actionType: e.target.value })}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100"
                    >
                      <option value="link">Mở đường dẫn URL / #anchor</option>
                      <option value="popup">Mở Popup (Multi-Popup Builder)</option>
                      <option value="scroll">Cuộn mượt tới Section (#id)</option>
                      <option value="phone">Gọi điện thoại (Hotline)</option>
                      <option value="zalo">Mở Chat Zalo</option>
                    </select>
                  </div>

                  {actionType === 'popup' ? (
                    <div>
                      <label className="mb-1 block text-slate-400">Chọn Popup cần mở</label>
                      <select
                        value={node.props.popupId || customPopups[0]?.id || ''}
                        onChange={(e) => updateBlockProps(node.id, { popupId: e.target.value })}
                        className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100"
                      >
                        <option value="">-- Chọn Popup --</option>
                        {customPopups.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Tạo thêm Popup trong nút <strong>Marketing → Multi-Popup</strong>.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label className="mb-1 block text-slate-400">
                        {actionType === 'phone'
                          ? 'Số điện thoại'
                          : actionType === 'zalo'
                          ? 'SĐT hoặc link Zalo'
                          : actionType === 'scroll'
                          ? 'Selector đích (vd: #register)'
                          : 'Đường dẫn (Link / #anchor)'}
                      </label>
                      <input
                        type="text"
                        value={node.props.href || ''}
                        onChange={(e) => updateBlockProps(node.id, { href: e.target.value })}
                        placeholder={actionType === 'phone' ? '0901234567' : '#register'}
                        className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                      />
                    </div>
                  )}

                  {actionType === 'link' && (
                    <label className="flex items-center gap-2 text-slate-300">
                      <input
                        type="checkbox"
                        checked={Boolean(node.props.openInNewTab)}
                        onChange={(e) => updateBlockProps(node.id, { openInNewTab: e.target.checked })}
                        className="rounded border-slate-700"
                      />
                      Mở trong tab mới
                    </label>
                  )}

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
              );
            })()}

            {node.type === 'image' && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() =>
                    onOpenAssetPicker((url) => updateBlockProps(node.id, { src: url }))
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-500"
                >
                  <ImageIcon className="h-4 w-4" /> Mở Kho Ảnh / Upload WebP
                </button>
                <div>
                  <label className="mb-1 block text-slate-400">Hoặc dán Link ảnh (URL)</label>
                  <input
                    type="text"
                    value={node.props.src || ''}
                    onChange={(e) => updateBlockProps(node.id, { src: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  />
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

            {node.type === 'gallery' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Số cột ảnh</label>
                  <div className="grid grid-cols-3 gap-1">
                    {[2, 3, 4].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateBlockProps(node.id, { columns: c })}
                        className={`rounded-lg py-1.5 font-bold ${
                          Number(node.props.columns || 3) === c
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        {c} cột
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-300">Danh sách ảnh</span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenAssetPicker((url) => {
                          const imgs = Array.isArray(node.props.images) ? node.props.images : [];
                          updateBlockProps(node.id, {
                            images: [...imgs, { src: url, caption: 'Ảnh mới' }],
                          });
                        })
                      }
                      className="inline-flex items-center gap-1 rounded bg-indigo-600/20 px-2 py-1 text-[11px] font-bold text-indigo-300"
                    >
                      <Plus className="h-3 w-3" /> Thêm ảnh
                    </button>
                  </div>
                  {(Array.isArray(node.props.images) ? node.props.images : []).map(
                    (img: any, idx: number) => (
                      <div key={idx} className="space-y-1 rounded-lg border border-slate-800 bg-slate-900 p-2">
                        <div className="flex items-center gap-2">
                          <img src={img.src} alt="" className="h-9 w-12 rounded object-cover" />
                          <input
                            type="text"
                            value={img.caption || ''}
                            onChange={(e) => {
                              const next = [...node.props.images];
                              next[idx] = { ...next[idx], caption: e.target.value };
                              updateBlockProps(node.id, { images: next });
                            }}
                            placeholder="Chú thích ảnh"
                            className="min-w-0 flex-1 bg-transparent text-slate-100 outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateBlockProps(node.id, {
                                images: node.props.images.filter((_: any, i: number) => i !== idx),
                              })
                            }
                            className="text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {node.type === 'testimonial' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Lời nhận xét</label>
                  <textarea
                    rows={3}
                    value={node.props.quote || ''}
                    onChange={(e) => updateBlockProps(node.id, { quote: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-slate-400">Tên khách hàng</label>
                    <input
                      type="text"
                      value={node.props.author || ''}
                      onChange={(e) => updateBlockProps(node.id, { author: e.target.value })}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-slate-400">Chức vụ / Công ty</label>
                    <input
                      type="text"
                      value={node.props.role || ''}
                      onChange={(e) => updateBlockProps(node.id, { role: e.target.value })}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenAssetPicker((url) => updateBlockProps(node.id, { avatar: url }))
                  }
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 py-2 text-xs font-semibold text-indigo-300 hover:border-indigo-500"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Đổi ảnh đại diện từ Kho Media
                </button>
              </div>
            )}

            {node.type === 'stats' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300">Các chỉ số KPI</span>
                  <button
                    type="button"
                    onClick={() => {
                      const items = Array.isArray(node.props.items) ? node.props.items : [];
                      updateBlockProps(node.id, {
                        items: [...items, { value: '100%', label: 'Hài lòng' }],
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded bg-indigo-600/20 px-2 py-0.5 text-[11px] font-bold text-indigo-300"
                  >
                    <Plus className="h-3 w-3" /> Thêm
                  </button>
                </div>
                {(Array.isArray(node.props.items) ? node.props.items : []).map(
                  (item: any, idx: number) => (
                    <div key={idx} className="flex gap-1.5">
                      <input
                        type="text"
                        value={item.value}
                        onChange={(e) => {
                          const next = [...node.props.items];
                          next[idx] = { ...next[idx], value: e.target.value };
                          updateBlockProps(node.id, { items: next });
                        }}
                        className="w-1/3 rounded border border-slate-800 bg-slate-900 px-2 py-1 font-bold text-indigo-300"
                      />
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) => {
                          const next = [...node.props.items];
                          next[idx] = { ...next[idx], label: e.target.value };
                          updateBlockProps(node.id, { items: next });
                        }}
                        className="min-w-0 flex-1 rounded border border-slate-800 bg-slate-900 px-2 py-1 text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateBlockProps(node.id, {
                            items: node.props.items.filter((_: any, i: number) => i !== idx),
                          })
                        }
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )
                )}
              </div>
            )}

            {node.type === 'accordion' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300">Danh sách câu hỏi FAQ</span>
                  <button
                    type="button"
                    onClick={() => {
                      const items = Array.isArray(node.props.items) ? node.props.items : [];
                      updateBlockProps(node.id, {
                        items: [
                          ...items,
                          { question: 'Câu hỏi mới?', answer: 'Nội dung giải đáp chi tiết.' },
                        ],
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded bg-indigo-600/20 px-2 py-0.5 text-[11px] font-bold text-indigo-300"
                  >
                    <Plus className="h-3 w-3" /> Thêm câu
                  </button>
                </div>
                {(Array.isArray(node.props.items) ? node.props.items : []).map(
                  (item: any, idx: number) => (
                    <div key={idx} className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={item.question}
                          onChange={(e) => {
                            const next = [...node.props.items];
                            next[idx] = { ...next[idx], question: e.target.value };
                            updateBlockProps(node.id, { items: next });
                          }}
                          className="min-w-0 flex-1 bg-transparent font-bold text-slate-100 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateBlockProps(node.id, {
                              items: node.props.items.filter((_: any, i: number) => i !== idx),
                            })
                          }
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={item.answer}
                        onChange={(e) => {
                          const next = [...node.props.items];
                          next[idx] = { ...next[idx], answer: e.target.value };
                          updateBlockProps(node.id, { items: next });
                        }}
                        className="w-full rounded border border-slate-800 bg-slate-950 p-1.5 text-slate-300 outline-none"
                      />
                    </div>
                  )
                )}
              </div>
            )}

            {node.type === 'logo-cloud' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Tiêu đề nhỏ</label>
                  <input
                    type="text"
                    value={node.props.title || ''}
                    onChange={(e) => updateBlockProps(node.id, { title: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Tên thương hiệu (phân cách bằng dấu phẩy)</label>
                  <textarea
                    rows={3}
                    value={(Array.isArray(node.props.logos) ? node.props.logos : []).join(', ')}
                    onChange={(e) =>
                      updateBlockProps(node.id, {
                        logos: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                  />
                </div>
              </div>
            )}

            {node.type === 'video' && (
              <div>
                <label className="mb-1 block text-slate-400">YouTube Embed / MP4 URL</label>
                <input
                  type="text"
                  value={node.props.url || ''}
                  onChange={(e) => updateBlockProps(node.id, { url: e.target.value })}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                />
              </div>
            )}

            {node.type === 'icon-box' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Icon</label>
                  <select
                    value={node.props.icon || 'zap'}
                    onChange={(e) => updateBlockProps(node.id, { icon: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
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
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Mô tả</label>
                  <textarea
                    rows={3}
                    value={node.props.description || ''}
                    onChange={(e) => updateBlockProps(node.id, { description: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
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
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Số giờ đếm ngược</label>
                  <input
                    type="number"
                    min={1}
                    max={720}
                    value={node.props.hoursFromNow || 24}
                    onChange={(e) => updateBlockProps(node.id, { hoursFromNow: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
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
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Mô tả ngắn</label>
                  <input
                    type="text"
                    value={node.props.subtitle || ''}
                    onChange={(e) => updateBlockProps(node.id, { subtitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Chữ nút gửi</label>
                  <input
                    type="text"
                    value={node.props.submitText || ''}
                    onChange={(e) => updateBlockProps(node.id, { submitText: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Thông báo thành công</label>
                  <input
                    type="text"
                    value={node.props.successMessage || ''}
                    onChange={(e) => updateBlockProps(node.id, { successMessage: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-slate-100 outline-none"
                  />
                </div>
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
                            { name: `field_${existing.length + 1}`, label: 'Ghi chú', type: 'text', placeholder: 'Nhập thông tin...', required: false },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded bg-indigo-600/20 px-2 py-1 text-[11px] font-semibold text-indigo-300"
                    >
                      <Plus className="h-3 w-3" /> Thêm trường
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {(Array.isArray(node.props.fields) ? node.props.fields : []).map((field: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 p-2">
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
                          onClick={() =>
                            updateBlockProps(node.id, {
                              fields: node.props.fields.filter((_: any, i: number) => i !== idx),
                            })
                          }
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {node.type === 'before-after' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-slate-400">Nhãn Trước</label>
                    <input
                      type="text"
                      value={node.props.beforeLabel || ''}
                      onChange={(e) => updateBlockProps(node.id, { beforeLabel: e.target.value })}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-slate-400">Nhãn Sau</label>
                    <input
                      type="text"
                      value={node.props.afterLabel || ''}
                      onChange={(e) => updateBlockProps(node.id, { afterLabel: e.target.value })}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-white"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAssetPicker((url) => updateBlockProps(node.id, { beforeImage: url }))}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-800 py-2 font-semibold text-indigo-300 hover:bg-slate-700"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Chọn ảnh TRƯỚC từ Kho Media
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAssetPicker((url) => updateBlockProps(node.id, { afterImage: url }))}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-500"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Chọn ảnh SAU từ Kho Media
                </button>
              </div>
            )}

            {node.type === 'lucky-spin' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Mô tả trên vòng quay</label>
                  <input
                    type="text"
                    value={node.props.subtitle || ''}
                    onChange={(e) => updateBlockProps(node.id, { subtitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Chữ nút Quay</label>
                  <input
                    type="text"
                    value={node.props.buttonText || ''}
                    onChange={(e) => updateBlockProps(node.id, { buttonText: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-white"
                  />
                </div>
                <div className="space-y-1.5 border-t border-slate-800 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-300">Các ô giải thưởng</span>
                    <button
                      type="button"
                      onClick={() => {
                        const list = Array.isArray(node.props.prizes) ? node.props.prizes : [];
                        updateBlockProps(node.id, {
                          prizes: [...list, { label: 'Voucher 100K', color: '#ec4899' }],
                        });
                      }}
                      className="rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
                    >
                      + Thêm ô
                    </button>
                  </div>
                  {(Array.isArray(node.props.prizes) ? node.props.prizes : []).map((p: any, i: number) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={p.color || '#6366f1'}
                        onChange={(e) => {
                          const next = [...node.props.prizes];
                          next[i] = { ...next[i], color: e.target.value };
                          updateBlockProps(node.id, { prizes: next });
                        }}
                        className="h-7 w-7 cursor-pointer rounded border border-slate-700 bg-transparent"
                      />
                      <input
                        type="text"
                        value={p.label}
                        onChange={(e) => {
                          const next = [...node.props.prizes];
                          next[i] = { ...next[i], label: e.target.value };
                          updateBlockProps(node.id, { prizes: next });
                        }}
                        className="min-w-0 flex-1 rounded border border-slate-800 bg-slate-900 px-2 py-1 text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateBlockProps(node.id, {
                            prizes: node.props.prizes.filter((_: any, idx: number) => idx !== i),
                          })
                        }
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {node.type === 'progress-bar' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-slate-400">Thông điệp khan hiếm</label>
                  <input
                    type="text"
                    value={node.props.label || ''}
                    onChange={(e) => updateBlockProps(node.id, { label: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-white"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">Đã bán</label>
                    <input
                      type="number"
                      value={node.props.current ?? 43}
                      onChange={(e) => updateBlockProps(node.id, { current: Number(e.target.value) })}
                      className="w-full rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">Tổng suất</label>
                    <input
                      type="number"
                      value={node.props.total ?? 50}
                      onChange={(e) => updateBlockProps(node.id, { total: Number(e.target.value) })}
                      className="w-full rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">Màu thanh</label>
                    <input
                      type="color"
                      value={node.props.barColor || '#e11d48'}
                      onChange={(e) => updateBlockProps(node.id, { barColor: e.target.value })}
                      className="h-8 w-full cursor-pointer rounded border border-slate-700 bg-transparent"
                    />
                  </div>
                </div>
              </div>
            )}

            {node.type === 'comparison-table' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={node.props.usTitle || ''}
                    onChange={(e) => updateBlockProps(node.id, { usTitle: e.target.value })}
                    placeholder="Cột Chúng tôi"
                    className="rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-white"
                  />
                  <input
                    type="text"
                    value={node.props.themTitle || ''}
                    onChange={(e) => updateBlockProps(node.id, { themTitle: e.target.value })}
                    placeholder="Cột Đối thủ"
                    className="rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-300">Các dòng tiêu chí</span>
                    <button
                      type="button"
                      onClick={() => {
                        const rows = Array.isArray(node.props.rows) ? node.props.rows : [];
                        updateBlockProps(node.id, {
                          rows: [...rows, { feature: 'Tiêu chí mới', us: true, them: false }],
                        });
                      }}
                      className="rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
                    >
                      + Thêm dòng
                    </button>
                  </div>
                  {(Array.isArray(node.props.rows) ? node.props.rows : []).map((r: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-1 rounded border border-slate-800 bg-slate-900 p-1.5">
                      <input
                        type="text"
                        value={r.feature}
                        onChange={(e) => {
                          const next = [...node.props.rows];
                          next[idx] = { ...next[idx], feature: e.target.value };
                          updateBlockProps(node.id, { rows: next });
                        }}
                        className="min-w-0 flex-1 bg-transparent text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...node.props.rows];
                          next[idx] = { ...next[idx], us: !next[idx].us };
                          updateBlockProps(node.id, { rows: next });
                        }}
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${r.us ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}
                      >
                        {r.us ? '✓' : '✕'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...node.props.rows];
                          next[idx] = { ...next[idx], them: !next[idx].them };
                          updateBlockProps(node.id, { rows: next });
                        }}
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${r.them ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'}`}
                      >
                        {r.them ? '✓' : '✕'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateBlockProps(node.id, {
                            rows: node.props.rows.filter((_: any, i: number) => i !== idx),
                          })
                        }
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {node.type === 'timeline' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300">Các bước lộ trình</span>
                  <button
                    type="button"
                    onClick={() => {
                      const steps = Array.isArray(node.props.steps) ? node.props.steps : [];
                      updateBlockProps(node.id, {
                        steps: [...steps, { step: `0${steps.length + 1}`, title: 'Bước mới', desc: 'Mô tả chi tiết.' }],
                      });
                    }}
                    className="rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
                  >
                    + Thêm bước
                  </button>
                </div>
                {(Array.isArray(node.props.steps) ? node.props.steps : []).map((s: any, idx: number) => (
                  <div key={idx} className="space-y-1 rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="flex gap-1">
                      <input
                        type="text"
                        value={s.title}
                        onChange={(e) => {
                          const next = [...node.props.steps];
                          next[idx] = { ...next[idx], title: e.target.value };
                          updateBlockProps(node.id, { steps: next });
                        }}
                        className="min-w-0 flex-1 bg-transparent font-bold text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateBlockProps(node.id, {
                            steps: node.props.steps.filter((_: any, i: number) => i !== idx),
                          })
                        }
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={s.desc}
                      onChange={(e) => {
                        const next = [...node.props.steps];
                        next[idx] = { ...next[idx], desc: e.target.value };
                        updateBlockProps(node.id, { steps: next });
                      }}
                      className="w-full rounded border border-slate-800 bg-slate-950 p-1.5 text-slate-300"
                    />
                  </div>
                ))}
              </div>
            )}

            {node.type === 'tabs' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300">Danh sách Tab</span>
                  <button
                    type="button"
                    onClick={() => {
                      const tabs = Array.isArray(node.props.tabs) ? node.props.tabs : [];
                      updateBlockProps(node.id, {
                        tabs: [...tabs, { label: `Tab ${tabs.length + 1}`, title: 'Tiêu đề tab', content: 'Nội dung chi tiết.' }],
                      });
                    }}
                    className="rounded bg-indigo-600/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
                  >
                    + Thêm Tab
                  </button>
                </div>
                {(Array.isArray(node.props.tabs) ? node.props.tabs : []).map((t: any, idx: number) => (
                  <div key={idx} className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="flex gap-1">
                      <input
                        type="text"
                        value={t.label}
                        onChange={(e) => {
                          const next = [...node.props.tabs];
                          next[idx] = { ...next[idx], label: e.target.value };
                          updateBlockProps(node.id, { tabs: next });
                        }}
                        className="min-w-0 flex-1 bg-transparent font-bold text-indigo-300 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateBlockProps(node.id, {
                            tabs: node.props.tabs.filter((_: any, i: number) => i !== idx),
                          })
                        }
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={t.title}
                      onChange={(e) => {
                        const next = [...node.props.tabs];
                        next[idx] = { ...next[idx], title: e.target.value };
                        updateBlockProps(node.id, { tabs: next });
                      }}
                      className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-white"
                    />
                    <textarea
                      rows={2}
                      value={t.content}
                      onChange={(e) => {
                        const next = [...node.props.tabs];
                        next[idx] = { ...next[idx], content: e.target.value };
                        updateBlockProps(node.id, { tabs: next });
                      }}
                      className="w-full rounded border border-slate-800 bg-slate-950 p-1.5 text-slate-300"
                    />
                  </div>
                ))}
              </div>
            )}

            <Phase10InspectorFields
              node={node}
              updateBlockProps={updateBlockProps}
              onOpenAssetPicker={onOpenAssetPicker}
            />

            {(node.type === 'shopee-reviews' || node.type === 'video-reels') && (
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-slate-300">
                {node.type === 'shopee-reviews' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[10px] text-slate-400">Điểm TB</label>
                      <input
                        type="number"
                        step="0.1"
                        max="5"
                        min="1"
                        value={node.props.averageRating ?? 4.9}
                        onChange={(e) => updateBlockProps(node.id, { averageRating: Number(e.target.value) })}
                        className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] text-slate-400">Tổng đánh giá</label>
                      <input
                        type="number"
                        value={node.props.totalReviews ?? 2486}
                        onChange={(e) => updateBlockProps(node.id, { totalReviews: Number(e.target.value) })}
                        className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-white"
                      />
                    </div>
                  </div>
                )}
                {node.type === 'video-reels' && (
                  <div className="space-y-2">
                    {(Array.isArray(node.props.items) ? node.props.items : []).map((it: any, idx: number) => (
                      <div key={idx} className="space-y-1 rounded border border-slate-800 bg-slate-950 p-2">
                        <input
                          type="text"
                          value={it.title}
                          onChange={(e) => {
                            const next = [...node.props.items];
                            next[idx] = { ...next[idx], title: e.target.value };
                            updateBlockProps(node.id, { items: next });
                          }}
                          className="w-full bg-transparent font-bold text-white outline-none"
                        />
                        <input
                          type="text"
                          value={it.videoUrl || ''}
                          onChange={(e) => {
                            const next = [...node.props.items];
                            next[idx] = { ...next[idx], videoUrl: e.target.value };
                            updateBlockProps(node.id, { items: next });
                          }}
                          placeholder="Link MP4 hoặc YouTube/TikTok Embed"
                          className="w-full rounded border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-300"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(node.type === 'container' || node.type === 'divider' || node.type === 'spacer') && (
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-slate-400">
                Khối này tùy biến kích thước, màu nền và khoảng cách ở tab <strong className="text-slate-200">Giao diện</strong>.
              </div>
            )}
          </>
        )}

        {tab === 'style' && (
          <div className="space-y-4">
            {/* Quick Copy/Paste Style */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => copyBlockStyle(node.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-indigo-500"
              >
                <Paintbrush className="h-3 w-3 text-indigo-400" /> Copy Style
              </button>
              <button
                type="button"
                disabled={!copiedStyle}
                onClick={() => pasteBlockStyle(node.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-emerald-500 disabled:opacity-35"
              >
                <ClipboardPaste className="h-3 w-3 text-emerald-400" /> Paste Style
              </button>
            </div>

            {/* Freeform Geometry Panel when inside Free-Form Section */}
            {isInsideFreeform && (() => {
              const ff = resolveFreeformBox(node.freeform, viewport, parentLookup?.index ?? 0);
              return (
                <div className="space-y-2 rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/5 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-300">
                    Tọa độ Tự do ({viewport.toUpperCase()})
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400">X (px)</label>
                      <input
                        type="number"
                        value={ff.x}
                        onChange={(e) => updateBlockFreeform(node.id, { x: Number(e.target.value) })}
                        className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400">Y (px)</label>
                      <input
                        type="number"
                        value={ff.y}
                        onChange={(e) => updateBlockFreeform(node.id, { y: Number(e.target.value) })}
                        className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400">Rộng W (px)</label>
                      <input
                        type="number"
                        value={ff.w}
                        onChange={(e) => updateBlockFreeform(node.id, { w: Number(e.target.value) })}
                        className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400">Cao H (px)</label>
                      <input
                        type="number"
                        value={ff.h}
                        onChange={(e) => updateBlockFreeform(node.id, { h: Number(e.target.value) })}
                        className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400">Xoay (°)</label>
                      <input
                        type="number"
                        value={ff.rotate || 0}
                        onChange={(e) => updateBlockFreeform(node.id, { rotate: Number(e.target.value) })}
                        className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400">Lớp Z-Index</label>
                      <input
                        type="number"
                        value={ff.zIndex ?? 1}
                        onChange={(e) => updateBlockFreeform(node.id, { zIndex: Number(e.target.value) })}
                        className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => bringBlockLayer(node.id, 'front')}
                      className="rounded bg-slate-800 py-1 text-[10px] font-bold text-slate-200 hover:bg-indigo-600"
                    >
                      Lên trên cùng
                    </button>
                    <button
                      type="button"
                      onClick={() => bringBlockLayer(node.id, 'back')}
                      className="rounded bg-slate-800 py-1 text-[10px] font-bold text-slate-200 hover:bg-indigo-600"
                    >
                      Xuống dưới cùng
                    </button>
                  </div>
                </div>
              );
            })()}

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
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Độ đậm</label>
                  <select
                    value={resolved.fontWeight || ''}
                    onChange={(e) => setStyle({ fontWeight: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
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
                          resolved.textAlign === val ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'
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
                Màu nền, Gradient & Ảnh nền
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={resolved.backgroundColor || '#ffffff'}
                  onChange={(e) => setStyle({ backgroundColor: e.target.value, backgroundGradient: '' })}
                  className="h-7 w-9 cursor-pointer rounded border border-slate-700 bg-transparent"
                />
                <input
                  type="text"
                  value={resolved.backgroundColor || ''}
                  onChange={(e) => setStyle({ backgroundColor: e.target.value })}
                  placeholder="#ffffff"
                  className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-slate-100 outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GRADIENT_PRESETS.map((g) => (
                  <button
                    key={g.label}
                    type="button"
                    onClick={() => setStyle({ backgroundGradient: g.value, backgroundImage: '' })}
                    className="rounded-md border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-indigo-500"
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenAssetPicker((url) =>
                    setStyle({ backgroundImage: url, backgroundGradient: '' })
                  )
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 py-1.5 text-[11px] font-semibold text-indigo-300 hover:border-indigo-500"
              >
                <ImageIcon className="h-3.5 w-3.5" /> Chọn ảnh nền từ Kho Media
              </button>
            </div>

            {/* Spacing */}
            <div className="space-y-2.5 border-t border-slate-800 pt-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Khoảng cách & Kích thước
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
                  <label className="mb-1 block text-[11px] text-slate-400">Gap</label>
                  <input
                    type="text"
                    value={resolved.gap || ''}
                    onChange={(e) => setStyle({ gap: e.target.value })}
                    placeholder="16px"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100 outline-none"
                  />
                </div>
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
              </div>
            </div>
          </div>
        )}

        {tab === 'motion' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-[11px] leading-relaxed text-indigo-200">
              Hiệu ứng hoạt động mượt trên <strong>Xem trước (Preview)</strong>, <strong>Trang Live</strong> và cả <strong>File HTML xuất ra</strong>.
            </div>

            <div>
              <label className="mb-1.5 block font-semibold text-slate-300">
                Hiệu ứng xuất hiện khi cuộn trang (Scroll Reveal)
              </label>
              <select
                value={node.animation?.entrance || 'none'}
                onChange={(e) =>
                  updateBlockAnimation(node.id, { entrance: e.target.value as EntranceAnimation })
                }
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-100"
              >
                <option value="none">Không dùng hiệu ứng</option>
                <option value="fade-up">Fade Up (Trượt từ dưới lên)</option>
                <option value="fade-down">Fade Down (Trượt từ trên xuống)</option>
                <option value="fade-left">Fade Left (Trượt từ phải qua)</option>
                <option value="fade-right">Fade Right (Trượt từ trái qua)</option>
                <option value="zoom-in">Zoom In (Phóng to mượt)</option>
                <option value="flip-up">Flip Up (Lật 3D nhẹ)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-semibold text-slate-300">
                Hiệu ứng thu hút nút CTA / Sticker (Liên tục)
              </label>
              <select
                value={node.animation?.attention || 'none'}
                onChange={(e) =>
                  updateBlockAnimation(node.id, { attention: e.target.value as AttentionAnimation })
                }
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-100"
              >
                <option value="none">Không dùng</option>
                <option value="shine">Shine Sweep (Ánh sáng lướt qua nút CTA)</option>
                <option value="pulse">Pulse (Nhịp thở nổi bật)</option>
                <option value="shake">Shake (Rung nhẹ thu hút bấm mua)</option>
                <option value="bounce">Bounce (Nhún lên xuống)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-slate-400">
                  Thời lượng: <strong className="text-white">{node.animation?.durationMs ?? 600}ms</strong>
                </label>
                <input
                  type="range"
                  min={200}
                  max={1600}
                  step={50}
                  value={node.animation?.durationMs ?? 600}
                  onChange={(e) =>
                    updateBlockAnimation(node.id, { durationMs: Number(e.target.value) })
                  }
                  className="w-full accent-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">
                  Độ trễ: <strong className="text-white">{node.animation?.delayMs ?? 0}ms</strong>
                </label>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  step={50}
                  value={node.animation?.delayMs ?? 0}
                  onChange={(e) =>
                    updateBlockAnimation(node.id, { delayMs: Number(e.target.value) })
                  }
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
