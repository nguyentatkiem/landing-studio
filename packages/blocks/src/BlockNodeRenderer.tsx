import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, ArrowUp, Copy, EyeOff, GripVertical, Lock, Trash2 } from 'lucide-react';
import {
  canAcceptChildren,
  isNodeHiddenOnViewport,
  resolveNodeStyles,
  type BlockNode,
  type ThemeConfig,
  type ViewportMode,
} from '@landing-studio/core';
import { BlockContent } from './BlockContent';

export interface RendererCallbacks {
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onInlineTextChange: (id: string, propKey: string, value: string) => void;
  onMoveStep: (id: string, direction: 'up' | 'down') => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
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
  const acceptsChildren = canAcceptChildren(node.type);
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
  const resolvedStyles = resolveNodeStyles(node.styles, viewport);

  const wrapperStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : isHidden ? 0.35 : 1,
    position: 'relative',
    width: node.type === 'section' || node.type === 'container' || node.type === 'columns' ? '100%' : undefined,
  };

  const childIds = (node.children ?? []).map((c) => c.id);

  const childrenSlot = acceptsChildren ? (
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
  ) : undefined;

  return (
    <div
      ref={setNodeRef}
      style={wrapperStyle}
      onClick={(e) => {
        e.stopPropagation();
        callbacks?.onSelect(node.id);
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
      } ${isOver && acceptsChildren ? 'ring-2 ring-emerald-500' : ''}`}
    >
      {/* Floating Header & Quick Actions when Selected or Hovered */}
      {(isSelected || isHovered) && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute -top-7 left-0 z-30 flex items-center gap-1 rounded-t-md px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm ${
            isSelected ? 'bg-indigo-600' : 'bg-indigo-500/85'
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
          <span className="max-w-[140px] truncate">{node.name}</span>
          {node.locked && <Lock className="h-3 w-3 opacity-80" />}
          {isHidden && <EyeOff className="h-3 w-3 text-amber-200" />}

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
        isEditor={true}
        onInlineTextChange={(propKey, value) =>
          callbacks?.onInlineTextChange(node.id, propKey, value)
        }
        childrenSlot={childrenSlot}
      />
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
  const childrenSlot = canAcceptChildren(node.type)
    ? (node.children ?? []).map((child) => (
        <BlockNodeRenderer
          key={child.id}
          node={child}
          viewport={viewport}
          theme={theme}
          isEditor={false}
          onFormSubmit={onFormSubmit}
        />
      ))
    : undefined;

  return (
    <BlockContent
      node={node}
      resolvedStyles={resolvedStyles}
      theme={theme}
      isEditor={false}
      onFormSubmit={onFormSubmit}
      childrenSlot={childrenSlot}
    />
  );
};
