import React, { useEffect, useRef, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  EyeOff,
  GripVertical,
  Lock,
  Move,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  canAcceptChildren,
  isNodeHiddenOnViewport,
  resolveNodeStyles,
  type BlockNode,
  type FreeformBox,
  type StyleProperties,
  type ThemeConfig,
  type ViewportMode,
} from '@landing-studio/core';
import { BlockContent } from './BlockContent';
import { AnimationWrapper } from './AnimationWrapper';
import { FreeformItem, type SmartGuidesState } from './FreeformItem';

export interface RendererCallbacks {
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onInlineTextChange: (id: string, propKey: string, value: string) => void;
  onMoveStep: (id: string, direction: 'up' | 'down') => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateFreeform?: (id: string, patch: Partial<FreeformBox>, recordHistory?: boolean) => void;
  onUpdateStyle?: (id: string, patch: Partial<StyleProperties>) => void;
  onAutoArrangeMobile?: (sectionId: string) => void;
  onContextMenu?: (e: React.MouseEvent, id: string) => void;
}

interface BlockNodeRendererProps {
  node: BlockNode;
  viewport: ViewportMode;
  theme: ThemeConfig;
  isEditor: boolean;
  callbacks?: RendererCallbacks;
  onFormSubmit?: (data: Record<string, string>) => void;
}

function EmptyDropZone({ parentId }: { parentId: string }) {
  const { isOver, setNodeRef } = useDroppable({
    id: `dropzone:${parentId}`,
    data: { kind: 'container-dropzone', parentId },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[76px] w-full items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-xs font-medium transition ${
        isOver
          ? 'border-indigo-500 bg-indigo-50/90 text-indigo-700'
          : 'border-slate-300/80 bg-slate-50/50 text-slate-400'
      }`}
    >
      Kéo thả block vào khung này hoặc click chọn block ở thanh bên trái
    </div>
  );
}

const EditorNodeWrapper: React.FC<BlockNodeRendererProps> = ({
  node,
  viewport,
  theme,
  callbacks,
}) => {
  const sectionHostRef = useRef<HTMLDivElement>(null);
  const [guides, setGuides] = useState<SmartGuidesState>({ vLines: [], hLines: [] });
  const [liveSectionMinH, setLiveSectionMinH] = useState<number | null>(null);

  const acceptsChildren = canAcceptChildren(node.type);
  const isFreeformSection = node.type === 'section' && node.props.layoutMode === 'freeform';

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({
    id: node.id,
    disabled: Boolean(node.locked),
    data: {
      kind: 'canvas-node',
      nodeId: node.id,
      blockType: node.type,
      acceptsChildren,
    },
  });

  const isSelected = callbacks?.selectedId === node.id;
  const isHovered = callbacks?.hoveredId === node.id && !isSelected;
  const isHidden = isNodeHiddenOnViewport(node, viewport);
  const baseResolved = resolveNodeStyles(node.styles, viewport);
  const resolvedStyles: StyleProperties =
    liveSectionMinH !== null
      ? { ...baseResolved, minHeight: `${liveSectionMinH}px` }
      : baseResolved;

  const wrapperStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : isHidden ? 0.35 : 1,
    position: 'relative',
    width:
      node.type === 'section' || node.type === 'container' || node.type === 'columns' || node.type === 'navbar'
        ? '100%'
        : undefined,
  };

  // Drag bottom handle to resize Section height directly
  const startSectionHeightDrag = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const startY = e.clientY;
    const currentHeight = sectionHostRef.current?.getBoundingClientRect().height || 420;
    let latest = Math.round(currentHeight);

    const onMove = (ev: PointerEvent) => {
      latest = Math.max(120, Math.round(currentHeight + (ev.clientY - startY)));
      setLiveSectionMinH(latest);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setLiveSectionMinH(null);
      callbacks?.onUpdateStyle?.(node.id, { minHeight: `${latest}px` });
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const childIds = (node.children ?? []).map((c) => c.id);
  const designW = viewport === 'mobile' ? 390 : 1140;
  const designH = parseInt(resolvedStyles.minHeight || '540', 10) || 540;
  const [editorScale, setEditorScale] = useState(1);

  useEffect(() => {
    if (!isFreeformSection) return;
    const el = sectionHostRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0 && w < designW) {
        setEditorScale(Math.max(0.45, w / designW));
      } else {
        setEditorScale(1);
      }
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [isFreeformSection, designW]);

  let childrenSlot: React.ReactNode = undefined;
  if (isFreeformSection) {
    childrenSlot = (
      <div
        className="relative mx-auto w-full overflow-hidden"
        style={{
          maxWidth: `${designW}px`,
          height: `${Math.round(designH * editorScale)}px`,
        }}
      >
        <div
          className="relative"
          style={{
            width: `${designW}px`,
            height: `${designH}px`,
            transform: editorScale < 1 ? `scale(${editorScale})` : undefined,
            transformOrigin: 'top left',
          }}
        >
          {/* Subtle Freeform Grid Overlay in Editor */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          {/* Smart Guides (Pink/Cyan snap lines) */}
          {guides.vLines.map((x, i) => (
            <div
              key={`v-${i}`}
              style={{ left: `${x}px` }}
              className="pointer-events-none absolute top-0 bottom-0 z-50 w-px bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.9)]"
            />
          ))}
          {guides.hLines.map((y, i) => (
            <div
              key={`h-${i}`}
              style={{ top: `${y}px` }}
              className="pointer-events-none absolute right-0 left-0 z-50 h-px bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.9)]"
            />
          ))}

          {(node.children ?? []).length === 0 ? (
            <div className="p-8">
              <EmptyDropZone parentId={node.id} />
            </div>
          ) : (
            (node.children ?? []).map((child, idx) => (
              <FreeformItem
                key={child.id}
                node={child}
                index={idx}
                siblings={node.children ?? []}
                sectionWidth={designW}
                sectionHeight={designH}
                scale={editorScale}
                viewport={viewport}
                theme={theme}
                isEditor={true}
                isSelected={callbacks?.selectedId === child.id}
                isHovered={callbacks?.hoveredId === child.id}
                onSelect={(cid) => callbacks?.onSelect(cid)}
                onHover={(cid) => callbacks?.onHover(cid)}
                onUpdateFreeform={(cid, patch, rec) =>
                  callbacks?.onUpdateFreeform?.(cid, patch, rec)
                }
                onInlineTextChange={(cid, k, v) => callbacks?.onInlineTextChange(cid, k, v)}
                onDuplicate={(cid) => callbacks?.onDuplicate(cid)}
                onDelete={(cid) => callbacks?.onDelete(cid)}
                onContextMenu={callbacks?.onContextMenu}
                onGuidesChange={setGuides}
              />
            ))
          )}
        </div>
      </div>
    );
  } else if (acceptsChildren) {
    childrenSlot = (
      <SortableContext items={childIds} strategy={verticalListSortingStrategy}>
        {node.children && node.children.length > 0 ? (
          node.children.map((child) => (
            <BlockNodeRenderer
              key={child.id}
              node={child}
              viewport={viewport}
              theme={theme}
              isEditor={true}
              callbacks={callbacks}
            />
          ))
        ) : (
          <EmptyDropZone parentId={node.id} />
        )}
      </SortableContext>
    );
  }

  return (
    <div
      data-ls-node-id={node.id}
      ref={(el) => {
        setNodeRef(el);
        (sectionHostRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
      }}
      style={wrapperStyle}
      onClick={(e) => {
        e.stopPropagation();
        callbacks?.onSelect(node.id);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        callbacks?.onSelect(node.id);
        callbacks?.onContextMenu?.(e, node.id);
      }}
      onMouseOver={(e) => {
        e.stopPropagation();
        callbacks?.onHover(node.id);
      }}
      onMouseOut={(e) => {
        e.stopPropagation();
        if (callbacks?.hoveredId === node.id) {
          callbacks.onHover(null);
        }
      }}
      className={`group/node transition-shadow ${
        isSelected
          ? 'ring-2 ring-indigo-500 ring-offset-1'
          : isHovered
          ? 'ring-1 ring-indigo-400/70'
          : ''
      } ${isOver ? 'ring-2 ring-emerald-500' : ''}`}
    >
      {isOver && (
        <div className="pointer-events-none absolute inset-x-0 -bottom-1 z-40 flex items-center justify-center">
          <div className="h-1 w-full rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
          <span className="absolute rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-black text-white shadow">
            Thả vào đây
          </span>
        </div>
      )}
      {/* Floating Header & Quick Actions */}
      {(isSelected || isHovered) && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute -top-7 left-0 z-30 flex items-center gap-1 rounded-t-md px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm ${
            isFreeformSection
              ? 'bg-fuchsia-600'
              : isSelected
              ? 'bg-indigo-600'
              : 'bg-indigo-500/85'
          }`}
        >
          {!node.locked && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              title="Kéo để di chuyển"
              className="cursor-grab rounded p-0.5 hover:bg-white/20 active:cursor-grabbing"
            >
              <GripVertical className="h-3.5 w-3.5" />
            </button>
          )}
          {isFreeformSection && <Move className="h-3 w-3 text-amber-200" />}
          <span className="max-w-[160px] truncate">{node.name}</span>
          {node.locked && <Lock className="h-3 w-3 opacity-80" />}
          {isHidden && <EyeOff className="h-3 w-3 text-amber-200" />}

          {isSelected && isFreeformSection && viewport === 'mobile' && (
            <button
              type="button"
              title="1-Click tự động sắp xếp gọn cho Mobile"
              onClick={() => callbacks?.onAutoArrangeMobile?.(node.id)}
              className="ml-1 inline-flex items-center gap-1 rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold hover:bg-white/30"
            >
              <Smartphone className="h-3 w-3" /> Tự dàn Mobile
            </button>
          )}

          {isSelected && !node.locked && (
            <div className="ml-1.5 flex items-center gap-0.5 border-l border-white/25 pl-1.5">
              <button
                type="button"
                title="Đẩy lên"
                onClick={() => callbacks?.onMoveStep(node.id, 'up')}
                className="rounded p-0.5 hover:bg-white/20"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Đẩy xuống"
                onClick={() => callbacks?.onMoveStep(node.id, 'down')}
                className="rounded p-0.5 hover:bg-white/20"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Nhân bản (Cmd+D)"
                onClick={() => callbacks?.onDuplicate(node.id)}
                className="rounded p-0.5 hover:bg-white/20"
              >
                <Copy className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Xóa (Delete)"
                onClick={() => callbacks?.onDelete(node.id)}
                className="rounded p-0.5 hover:bg-rose-500"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      )}

      <BlockContent
        node={node}
        resolvedStyles={resolvedStyles}
        theme={theme}
        viewport={viewport}
        isEditor={true}
        onInlineTextChange={(propKey, value) =>
          callbacks?.onInlineTextChange(node.id, propKey, value)
        }
        childrenSlot={childrenSlot}
      />

      {/* Direct Bottom Height Drag Handle for Sections */}
      {node.type === 'section' && isSelected && !node.locked && (
        <div
          onPointerDown={startSectionHeightDrag}
          onClick={(e) => e.stopPropagation()}
          title="Kéo lên/xuống để chỉnh chiều cao Section"
          className="absolute right-1/2 -bottom-3 z-30 flex translate-x-1/2 cursor-ns-resize items-center gap-1 rounded-full border border-indigo-400 bg-indigo-600 px-3 py-0.5 text-[10px] font-bold text-white shadow-md hover:bg-indigo-500"
        >
          ↕ {liveSectionMinH ? `${liveSectionMinH}px` : 'Kéo chiều cao'}
        </div>
      )}
    </div>
  );
};

/**
 * Proportionally scales Free-Form sections designed for 1140px (desktop) or 390px (mobile)
 * when rendered inside narrower viewports (laptops, tablets, split modals), preventing any
 * clipping, horizontal scroll, or squeezed stickers/images.
 */
const ResponsiveFreeformStage: React.FC<{
  designWidth: number;
  designHeight: number;
  children: React.ReactNode;
}> = ({ designWidth, designHeight, children }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0 && w < designWidth) {
        setScale(Math.max(0.45, w / designWidth));
      } else {
        setScale(1);
      }
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [designWidth]);

  return (
    <div
      ref={hostRef}
      className="relative mx-auto w-full overflow-hidden"
      style={{
        maxWidth: `${designWidth}px`,
        height: `${Math.round(designHeight * scale)}px`,
      }}
    >
      <div
        className="relative"
        style={{
          width: `${designWidth}px`,
          height: `${designHeight}px`,
          transform: scale < 1 ? `scale(${scale})` : undefined,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const BlockNodeRenderer: React.FC<BlockNodeRendererProps> = (props) => {
  const { node, viewport, theme, isEditor, onFormSubmit } = props;

  if (isEditor) {
    return <EditorNodeWrapper {...props} />;
  }

  if (isNodeHiddenOnViewport(node, viewport)) {
    return null;
  }

  const resolvedStyles = resolveNodeStyles(node.styles, viewport);
  const isFreeformSection = node.type === 'section' && node.props.layoutMode === 'freeform';

  let childrenSlot: React.ReactNode = undefined;
  if (isFreeformSection) {
    const designW = viewport === 'mobile' ? 390 : 1140;
    const designH = parseInt(resolvedStyles.minHeight || '540', 10) || 540;
    childrenSlot = (
      <ResponsiveFreeformStage designWidth={designW} designHeight={designH}>
        {(node.children ?? []).map((child, idx) => (
          <FreeformItem
            key={child.id}
            node={child}
            index={idx}
            siblings={node.children ?? []}
            sectionWidth={designW}
            sectionHeight={designH}
            viewport={viewport}
            theme={theme}
            isEditor={false}
            isSelected={false}
            isHovered={false}
            onSelect={() => {}}
            onHover={() => {}}
            onUpdateFreeform={() => {}}
            onInlineTextChange={() => {}}
            onDuplicate={() => {}}
            onDelete={() => {}}
            onGuidesChange={() => {}}
            onFormSubmit={onFormSubmit}
          />
        ))}
      </ResponsiveFreeformStage>
    );
  } else if (canAcceptChildren(node.type)) {
    childrenSlot = (node.children ?? []).map((child) => (
      <BlockNodeRenderer
        key={child.id}
        node={child}
        viewport={viewport}
        theme={theme}
        isEditor={false}
        onFormSubmit={onFormSubmit}
      />
    ));
  }

  const content = (
    <BlockContent
      node={node}
      resolvedStyles={resolvedStyles}
      theme={theme}
      viewport={viewport}
      isEditor={false}
      onFormSubmit={onFormSubmit}
      childrenSlot={childrenSlot}
    />
  );

  if (node.animation && (node.animation.entrance !== 'none' || (node.animation.attention && node.animation.attention !== 'none'))) {
    return (
      <AnimationWrapper animation={node.animation} enabled={true} className="w-full">
        {content}
      </AnimationWrapper>
    );
  }

  return content;
};
