import React, { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import {
  AlignLeft,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Columns3,
  Eye,
  EyeOff,
  Heading,
  Image,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Lock,
  Minus,
  MousePointerClick,
  MoveVertical,
  Palette,
  PlayCircle,
  Plus,
  Search,
  Sparkles,
  Square,
  Tag,
  Timer,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  STARTER_SECTIONS,
  useEditorStore,
  type BlockNode,
  type BlockType,
  type StarterSectionPreset,
} from '@landing-studio/core';
import { BLOCK_CATEGORY_LABELS, BLOCK_DEFINITIONS, type BlockDefinition } from '@landing-studio/blocks';

const BLOCK_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutTemplate,
  Square,
  Columns3,
  MoveVertical,
  Minus,
  Heading,
  AlignLeft,
  MousePointerClick,
  Tag,
  Sparkles,
  Image,
  PlayCircle,
  Timer,
  ClipboardList,
};

function DraggableBlockTile({
  def,
  onClickAdd,
}: {
  def: BlockDefinition;
  onClickAdd: (type: BlockType) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:block:${def.type}`,
    data: {
      kind: 'palette-block',
      blockType: def.type,
      label: def.label,
    },
  });

  const Icon = BLOCK_ICON_MAP[def.icon] || Square;

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => onClickAdd(def.type)}
      title={`${def.description} — Kéo thả hoặc click để thêm`}
      className={`group flex cursor-grab flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 p-2.5 text-center transition hover:border-indigo-500/70 hover:bg-slate-800/90 active:cursor-grabbing ${
        isDragging ? 'opacity-40' : ''
      }`}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-indigo-400 transition group-hover:bg-indigo-500/20 group-hover:text-indigo-300">
        <Icon className="h-4 w-4" />
      </div>
      <span className="text-[11px] font-medium text-slate-200">{def.label}</span>
    </div>
  );
}

function DraggableSectionCard({
  preset,
  onClickAdd,
}: {
  preset: StarterSectionPreset;
  onClickAdd: (preset: StarterSectionPreset) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:section:${preset.id}`,
    data: {
      kind: 'palette-section',
      presetId: preset.id,
      label: preset.label,
    },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => onClickAdd(preset)}
      className={`group flex cursor-grab items-center justify-between rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 transition hover:border-indigo-500/70 hover:bg-slate-800 active:cursor-grabbing ${
        isDragging ? 'opacity-40' : ''
      }`}
    >
      <div className="min-w-0 pr-2">
        <div className="truncate text-xs font-semibold text-slate-100">{preset.label}</div>
        <div className="truncate text-[11px] text-slate-400">{preset.description}</div>
      </div>
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-500/15 text-indigo-300 group-hover:bg-indigo-500 group-hover:text-white">
        <Plus className="h-3.5 w-3.5" />
      </span>
    </div>
  );
}

function LayerTreeItem({ node, depth = 0 }: { node: BlockNode; depth?: number }) {
  const [expanded, setExpanded] = useState(true);
  const selectedId = useEditorStore((s) => s.selectedId);
  const viewport = useEditorStore((s) => s.viewport);
  const setSelectedId = useEditorStore((s) => s.setSelectedId);
  const toggleBlockHidden = useEditorStore((s) => s.toggleBlockHidden);
  const toggleBlockLocked = useEditorStore((s) => s.toggleBlockLocked);
  const deleteBlock = useEditorStore((s) => s.deleteBlock);

  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isSelected = selectedId === node.id;
  const isHidden = Boolean(node.hidden?.[viewport]);

  return (
    <div>
      <div
        onClick={() => setSelectedId(node.id)}
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
        className={`group flex cursor-pointer items-center justify-between rounded-lg py-1.5 pr-2 text-xs transition ${
          isSelected
            ? 'bg-indigo-600/25 text-indigo-200'
            : 'text-slate-300 hover:bg-slate-800/80'
        }`}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {hasChildren ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded((v) => !v);
              }}
              className="rounded p-0.5 text-slate-400 hover:text-white"
            >
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <span className="inline-block w-4" />
          )}
          <span className={`truncate font-medium ${isHidden ? 'line-through opacity-50' : ''}`}>
            {node.name}
          </span>
        </div>

        <div className="flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
          <button
            type="button"
            title={isHidden ? 'Hiện trên thiết bị này' : 'Ẩn trên thiết bị này'}
            onClick={(e) => {
              e.stopPropagation();
              toggleBlockHidden(node.id);
            }}
            className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
          >
            {isHidden ? <EyeOff className="h-3 w-3 text-amber-400" /> : <Eye className="h-3 w-3" />}
          </button>
          <button
            type="button"
            title={node.locked ? 'Mở khóa' : 'Khóa phần tử'}
            onClick={(e) => {
              e.stopPropagation();
              toggleBlockLocked(node.id);
            }}
            className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
          >
            {node.locked ? (
              <Lock className="h-3 w-3 text-amber-400" />
            ) : (
              <Unlock className="h-3 w-3" />
            )}
          </button>
          {!node.locked && (
            <button
              type="button"
              title="Xóa"
              onClick={(e) => {
                e.stopPropagation();
                deleteBlock(node.id);
              }}
              className="rounded p-1 text-slate-400 hover:bg-rose-600 hover:text-white"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {hasChildren && expanded && (
        <div>
          {node.children!.map((child) => (
            <LayerTreeItem key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export const LeftSidebar: React.FC = () => {
  const [tab, setTab] = useState<'blocks' | 'layers' | 'theme'>('blocks');
  const [query, setQuery] = useState('');

  const doc = useEditorStore((s) => s.doc);
  const addBlock = useEditorStore((s) => s.addBlock);
  const addBlockNode = useEditorStore((s) => s.addBlockNode);
  const updateTheme = useEditorStore((s) => s.updateTheme);
  const updateMeta = useEditorStore((s) => s.updateMeta);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredBlocks = BLOCK_DEFINITIONS.filter(
    (b) =>
      !normalizedQuery ||
      b.label.toLowerCase().includes(normalizedQuery) ||
      b.description.toLowerCase().includes(normalizedQuery)
  );
  const filteredSections = STARTER_SECTIONS.filter(
    (s) =>
      !normalizedQuery ||
      s.label.toLowerCase().includes(normalizedQuery) ||
      s.description.toLowerCase().includes(normalizedQuery)
  );

  const categories: Array<BlockDefinition['category']> = [
    'layout',
    'content',
    'media',
    'conversion',
  ];

  return (
    <aside className="flex h-full w-[280px] shrink-0 flex-col border-r border-slate-800 bg-slate-950">
      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-slate-800 p-1.5">
        {[
          { id: 'blocks', label: 'Blocks', icon: LayoutGrid },
          { id: 'layers', label: 'Layers', icon: Layers },
          { id: 'theme', label: 'Theme', icon: Palette },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {tab === 'blocks' && (
          <div className="space-y-5">
            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm block, section..."
                className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2 pr-3 pl-8 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Starter Sections */}
            {filteredSections.length > 0 && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                    Khối dựng sẵn (Kéo hoặc Click)
                  </span>
                </div>
                <div className="space-y-2">
                  {filteredSections.map((preset) => (
                    <DraggableSectionCard
                      key={preset.id}
                      preset={preset}
                      onClickAdd={(p) => addBlockNode(p.build(), null)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Atomic Blocks grouped by category */}
            {categories.map((cat) => {
              const items = filteredBlocks.filter((b) => b.category === cat);
              if (items.length === 0) return null;
              return (
                <div key={cat}>
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {BLOCK_CATEGORY_LABELS[cat]}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {items.map((def) => (
                      <DraggableBlockTile
                        key={def.type}
                        def={def}
                        onClickAdd={(type) => addBlock(type)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'layers' && (
          <div className="space-y-1">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Cây phần tử ({doc.root.length} khối gốc)
            </div>
            {doc.root.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
                Trang đang trống. Kéo thả block từ tab Blocks để bắt đầu.
              </div>
            ) : (
              doc.root.map((node) => <LayerTreeItem key={node.id} node={node} />)
            )}
          </div>
        )}

        {tab === 'theme' && (
          <div className="space-y-5">
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Global Theme
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Màu chủ đạo (Primary)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={doc.theme.primaryColor}
                    onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                    className="h-8 w-10 cursor-pointer rounded border border-slate-700 bg-transparent"
                  />
                  <input
                    type="text"
                    value={doc.theme.primaryColor}
                    onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                    className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Màu nền trang</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={doc.theme.backgroundColor}
                    onChange={(e) => updateTheme({ backgroundColor: e.target.value })}
                    className="h-8 w-10 cursor-pointer rounded border border-slate-700 bg-transparent"
                  />
                  <input
                    type="text"
                    value={doc.theme.backgroundColor}
                    onChange={(e) => updateTheme({ backgroundColor: e.target.value })}
                    className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Font chữ toàn trang</label>
                <select
                  value={doc.theme.fontFamily}
                  onChange={(e) => updateTheme({ fontFamily: e.target.value })}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
                >
                  <option value="Be Vietnam Pro">Be Vietnam Pro (Chuẩn Tiếng Việt)</option>
                  <option value="Inter">Inter (Modern SaaS)</option>
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans (Agency)</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-800 pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                SEO & Metadata
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Meta Title</label>
                <input
                  type="text"
                  value={doc.meta.title}
                  onChange={(e) => updateMeta({ title: e.target.value })}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Meta Description</label>
                <textarea
                  rows={3}
                  value={doc.meta.description}
                  onChange={(e) => updateMeta({ description: e.target.value })}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">OG Image URL</label>
                <input
                  type="text"
                  value={doc.meta.ogImage || ''}
                  onChange={(e) => updateMeta({ ogImage: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
