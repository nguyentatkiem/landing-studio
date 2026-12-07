import React, { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Award,
  BadgePercent,
  BarChart3,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  ClipboardList,
  Columns3,
  Eye,
  EyeOff,
  FolderKanban,
  Gauge,
  Gift,
  GitCommitHorizontal,
  GripVertical,
  Heading,
  Image,
  Images,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  ListCollapse,
  Lock,
  Minus,
  MousePointerClick,
  MoveVertical,
  Palette,
  PanelTop,
  PlayCircle,
  Plus,
  Quote,
  Search,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Square,
  Star,
  Table2,
  Tag,
  Timer,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  SECTION_CATEGORY_LABELS,
  STARTER_SECTIONS,
  THEME_PRESETS,
  useEditorStore,
  useWorkspaceStore,
  type BlockNode,
  type BlockType,
  type SavedBlock,
  type StarterSectionPreset,
} from '@landing-studio/core';
import { BLOCK_CATEGORY_LABELS, BLOCK_DEFINITIONS, type BlockDefinition } from '@landing-studio/blocks';
import { saasApi } from '../../lib/api';

const BLOCK_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutTemplate,
  Square,
  Columns3,
  PanelTop,
  MoveVertical,
  Minus,
  Heading,
  AlignLeft,
  MousePointerClick,
  Tag,
  Sparkles,
  Quote,
  BarChart3,
  ListCollapse,
  Award,
  Image,
  Images,
  PlayCircle,
  BadgePercent,
  Shapes,
  Timer,
  ClipboardList,
  SlidersHorizontal,
  Gift,
  Star,
  Clapperboard,
  Table2,
  GitCommitHorizontal,
  Gauge,
  FolderKanban,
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
    data: { kind: 'palette-block', blockType: def.type, label: def.label },
  });

  const Icon = BLOCK_ICON_MAP[def.icon] || Square;

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => onClickAdd(def.type)}
      title={`${def.description} — Kéo thả hoặc click để thêm`}
      className={`group flex cursor-grab touch-none select-none flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 p-2.5 text-center transition hover:border-indigo-500/70 hover:bg-slate-800/90 active:cursor-grabbing ${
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
    data: { kind: 'palette-section', presetId: preset.id, label: preset.label },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => onClickAdd(preset)}
      className={`group flex cursor-grab touch-none select-none items-center justify-between rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 transition hover:border-indigo-500/70 hover:bg-slate-800 active:cursor-grabbing ${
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

function DraggableSavedBlockCard({
  saved,
  onClickAdd,
  onDelete,
}: {
  saved: SavedBlock;
  onClickAdd: (saved: SavedBlock) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:saved:${saved.id}`,
    data: { kind: 'palette-saved', savedId: saved.id, label: saved.name },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => onClickAdd(saved)}
      className={`group flex cursor-grab touch-none select-none items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2 transition hover:border-amber-400 hover:bg-amber-500/10 active:cursor-grabbing ${
        isDragging ? 'opacity-40' : ''
      }`}
    >
      <div className="flex min-w-0 items-center gap-2 pr-2">
        <Bookmark className="h-3.5 w-3.5 shrink-0 text-amber-400" />
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-amber-100">{saved.name}</div>
          <div className="text-[10px] text-slate-400">Khối cá nhân • {saved.node.type}</div>
        </div>
      </div>
      <button
        type="button"
        title="Xóa khối đã lưu"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(saved.id);
        }}
        className="rounded p-1 text-slate-500 opacity-0 transition hover:bg-rose-600 hover:text-white group-hover:opacity-100"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

function LayerTreeItem({ node, depth = 0 }: { node: BlockNode; depth?: number }) {
  const [expanded, setExpanded] = useState(true);
  const selectedId = useEditorStore((s) => s.selectedId);
  const viewport = useEditorStore((s) => s.viewport);
  const setSelectedId = useEditorStore((s) => s.setSelectedId);
  const moveBlockStep = useEditorStore((s) => s.moveBlockStep);
  const toggleBlockHidden = useEditorStore((s) => s.toggleBlockHidden);
  const toggleBlockLocked = useEditorStore((s) => s.toggleBlockLocked);
  const deleteBlock = useEditorStore((s) => s.deleteBlock);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging, isOver } = useSortable({
    id: `layer:${node.id}`,
    disabled: Boolean(node.locked),
    data: { kind: 'layer-node', nodeId: node.id, blockType: node.type, label: node.name },
  });

  const hasChildren = Boolean(node.children && node.children.length > 0);
  const childLayerIds = (node.children ?? []).map((c) => `layer:${c.id}`);
  const isSelected = selectedId === node.id;
  const isHidden = Boolean(node.hidden?.[viewport]);

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.45 : 1,
      }}
      data-layer-node-id={node.id}
    >
      <div
        onClick={() => setSelectedId(node.id)}
        style={{ paddingLeft: `${depth * 14 + 6}px` }}
        className={`group flex cursor-pointer items-center justify-between rounded-lg py-1.5 pr-1.5 text-xs transition ${
          isOver ? 'ring-1 ring-emerald-400 bg-emerald-500/15' : ''
        } ${
          isSelected ? 'bg-indigo-600/25 text-indigo-200' : 'text-slate-300 hover:bg-slate-800/80'
        }`}
      >
        <div className="flex min-w-0 items-center gap-1">
          {!node.locked && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
              title="Kéo thả để đổi thứ tự Layer"
              className="cursor-grab touch-none select-none rounded p-0.5 text-slate-500 hover:bg-slate-700 hover:text-white active:cursor-grabbing"
            >
              <GripVertical className="h-3 w-3" />
            </button>
          )}
          {hasChildren ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded((v) => !v);
              }}
              className="rounded p-0.5 text-slate-400 hover:text-white"
            >
              {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            </button>
          ) : (
            <span className="inline-block w-3.5" />
          )}
          <span className={`truncate font-medium ${isHidden ? 'line-through opacity-50' : ''}`}>
            {node.name}
          </span>
        </div>

        <div className="flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
          {!node.locked && (
            <>
              <button
                type="button"
                title="Đưa lên"
                onClick={(e) => {
                  e.stopPropagation();
                  moveBlockStep(node.id, 'up');
                }}
                className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Đưa xuống"
                onClick={(e) => {
                  e.stopPropagation();
                  moveBlockStep(node.id, 'down');
                }}
                className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
            </>
          )}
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
            {node.locked ? <Lock className="h-3 w-3 text-amber-400" /> : <Unlock className="h-3 w-3" />}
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
        <SortableContext items={childLayerIds} strategy={verticalListSortingStrategy}>
          <div>
            {node.children!.map((child) => (
              <LayerTreeItem key={child.id} node={child} depth={depth + 1} />
            ))}
          </div>
        </SortableContext>
      )}
    </div>
  );
}

export const LeftSidebar: React.FC = () => {
  const [tab, setTab] = useState<'sections' | 'blocks' | 'layers' | 'theme'>('sections');
  const [query, setQuery] = useState('');
  const [sectionCat, setSectionCat] = useState<'all' | StarterSectionPreset['category']>('all');

  const doc = useEditorStore((s) => s.doc);
  const selectedId = useEditorStore((s) => s.selectedId);
  const addBlock = useEditorStore((s) => s.addBlock);
  const addBlockNode = useEditorStore((s) => s.addBlockNode);
  const updateTheme = useEditorStore((s) => s.updateTheme);
  const updateMeta = useEditorStore((s) => s.updateMeta);

  const scrollToNode = (nodeId: string) => {
    window.setTimeout(() => {
      const el = document.querySelector(`[data-ls-node-id="${nodeId}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const insertSectionSmart = (node: BlockNode) => {
    let insertIdx: number | undefined;
    if (selectedId) {
      const topIdx = doc.root.findIndex((r) => {
        if (r.id === selectedId) return true;
        const contains = (n: BlockNode): boolean =>
          n.id === selectedId || Boolean(n.children?.some(contains));
        return contains(r);
      });
      if (topIdx >= 0) insertIdx = topIdx + 1;
    }
    const newId = addBlockNode(node, null, insertIdx);
    scrollToNode(newId);
  };

  const savedBlocks = useWorkspaceStore((s) => s.savedBlocks);
  const token = useWorkspaceStore((s) => s.token);
  const deleteCustomBlock = useWorkspaceStore((s) => s.deleteCustomBlock);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredBlocks = BLOCK_DEFINITIONS.filter(
    (b) =>
      !normalizedQuery ||
      b.label.toLowerCase().includes(normalizedQuery) ||
      b.description.toLowerCase().includes(normalizedQuery)
  );
  const filteredSections = STARTER_SECTIONS.filter(
    (s) =>
      (sectionCat === 'all' || s.category === sectionCat) &&
      (!normalizedQuery ||
        s.label.toLowerCase().includes(normalizedQuery) ||
        s.description.toLowerCase().includes(normalizedQuery))
  );

  const blockCategories: Array<BlockDefinition['category']> = [
    'layout',
    'content',
    'media',
    'conversion',
  ];

  const handleDeleteSaved = async (id: string) => {
    deleteCustomBlock(id);
    if (token) {
      try {
        await saasApi.deleteSavedBlock(id);
      } catch {
        // ignore
      }
    }
  };

  return (
    <aside className="flex h-full w-[290px] shrink-0 flex-col border-r border-slate-800 bg-slate-950">
      {/* 4 Tabs */}
      <div className="grid grid-cols-4 border-b border-slate-800 p-1.5">
        {[
          { id: 'sections', label: 'Khối', icon: LayoutTemplate },
          { id: 'blocks', label: 'Block', icon: LayoutGrid },
          { id: 'layers', label: 'Layer', icon: Layers },
          { id: 'theme', label: 'Theme', icon: Palette },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10px] font-bold transition ${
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

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3">
        {(tab === 'sections' || tab === 'blocks') && (
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tab === 'sections'
                  ? `Tìm trong ${STARTER_SECTIONS.length} khối dựng sẵn...`
                  : `Tìm trong ${BLOCK_DEFINITIONS.length} block...`
              }
              className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2 pr-3 pl-8 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500"
            />
          </div>
        )}

        {tab === 'sections' && (
          <div className="space-y-4">
            {/* Saved Personal Blocks */}
            {savedBlocks.length > 0 && (
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  <Bookmark className="h-3 w-3" /> Khối cá nhân đã lưu ({savedBlocks.length})
                </div>
                <div className="space-y-1.5">
                  {savedBlocks.map((sb) => (
                    <DraggableSavedBlockCard
                      key={sb.id}
                      saved={sb}
                      onClickAdd={(s) => insertSectionSmart(s.node)}
                      onDelete={handleDeleteSaved}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setSectionCat('all')}
                className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                  sectionCat === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                Tất cả ({STARTER_SECTIONS.length})
              </button>
              {(Object.keys(SECTION_CATEGORY_LABELS) as Array<StarterSectionPreset['category']>).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSectionCat(cat)}
                    className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                      sectionCat === cat
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    {SECTION_CATEGORY_LABELS[cat].split(' ')[0]}
                  </button>
                )
              )}
            </div>

            <div className="space-y-2">
              {filteredSections.map((preset) => (
                <DraggableSectionCard
                  key={preset.id}
                  preset={preset}
                  onClickAdd={(p) => insertSectionSmart(p.build())}
                />
              ))}
            </div>
          </div>
        )}

        {tab === 'blocks' && (
          <div className="space-y-5">
            {blockCategories.map((cat) => {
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
                        onClickAdd={(type) => {
                          const newId = addBlock(type);
                          scrollToNode(newId);
                        }}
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
            <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <span>Cây phần tử ({doc.root.length} khối gốc)</span>
              <span className="text-[10px] font-normal normal-case text-slate-500">Kéo thả để xếp lại</span>
            </div>
            {doc.root.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
                Trang đang trống. Kéo thả khối từ tab Khối để bắt đầu.
              </div>
            ) : (
              <SortableContext
                items={doc.root.map((n) => `layer:${n.id}`)}
                strategy={verticalListSortingStrategy}
              >
                {doc.root.map((node) => (
                  <LayerTreeItem key={node.id} node={node} />
                ))}
              </SortableContext>
            )}
          </div>
        )}

        {tab === 'theme' && (
          <div className="space-y-5">
            {/* 6 Curated Theme Presets */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Bộ màu & Design System (1-Click)
              </div>
              <div className="grid grid-cols-2 gap-2">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => updateTheme(preset.theme)}
                    className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 p-2 text-left transition hover:border-indigo-500"
                  >
                    <span
                      style={{ backgroundColor: preset.theme.primaryColor }}
                      className="h-5 w-5 shrink-0 rounded-full ring-2 ring-white/15"
                    />
                    <span className="truncate text-[11px] font-semibold text-slate-200">
                      {preset.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-800 pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Tùy chỉnh Theme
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
                  <option value="Montserrat">Montserrat (Mạnh mẽ / Sales)</option>
                  <option value="Lexend">Lexend (Dễ đọc / Giáo dục)</option>
                  <option value="Playfair Display">Playfair Display (Sang trọng / BĐS)</option>
                  <option value="Oswald">Oswald (Tiêu đề lớn / Flash Sale)</option>
                  <option value="Nunito">Nunito (Thân thiện / Mẹ & Bé)</option>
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
