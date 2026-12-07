import React, { useState } from 'react';
import { Copy, Lock, RotateCw, Trash2 } from 'lucide-react';
import {
  resolveFreeformBox,
  resolveNodeStyles,
  type BlockNode,
  type FreeformBox,
  type ThemeConfig,
  type ViewportMode,
} from '@landing-studio/core';
import { BlockContent } from './BlockContent';
import { AnimationWrapper } from './AnimationWrapper';

export interface SmartGuidesState {
  vLines: number[]; // x coordinates inside section
  hLines: number[]; // y coordinates inside section
}

interface FreeformItemProps {
  node: BlockNode;
  index: number;
  siblings: BlockNode[];
  sectionWidth: number;
  sectionHeight: number;
  scale?: number;
  viewport: ViewportMode;
  theme: ThemeConfig;
  isEditor: boolean;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onUpdateFreeform: (id: string, patch: Partial<FreeformBox>, recordHistory?: boolean) => void;
  onInlineTextChange: (id: string, propKey: string, value: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onContextMenu?: (e: React.MouseEvent, id: string) => void;
  onGuidesChange: (guides: SmartGuidesState) => void;
  onFormSubmit?: (data: Record<string, string>) => void;
}

const SNAP_THRESHOLD = 6;

const RESIZE_HANDLES: Array<{
  dir: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
  cls: string;
  cursor: string;
}> = [
  { dir: 'nw', cls: '-top-1.5 -left-1.5', cursor: 'nwse-resize' },
  { dir: 'n', cls: '-top-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
  { dir: 'ne', cls: '-top-1.5 -right-1.5', cursor: 'nesw-resize' },
  { dir: 'e', cls: 'top-1/2 -right-1.5 -translate-y-1/2', cursor: 'ew-resize' },
  { dir: 'se', cls: '-bottom-1.5 -right-1.5', cursor: 'nwse-resize' },
  { dir: 's', cls: '-bottom-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
  { dir: 'sw', cls: '-bottom-1.5 -left-1.5', cursor: 'nesw-resize' },
  { dir: 'w', cls: 'top-1/2 -left-1.5 -translate-y-1/2', cursor: 'ew-resize' },
];

export const FreeformItem: React.FC<FreeformItemProps> = ({
  node,
  index,
  siblings,
  sectionWidth,
  sectionHeight,
  scale = 1,
  viewport,
  theme,
  isEditor,
  isSelected,
  isHovered,
  onSelect,
  onHover,
  onUpdateFreeform,
  onInlineTextChange,
  onDuplicate,
  onDelete,
  onContextMenu,
  onGuidesChange,
  onFormSubmit,
}) => {
  const [liveBox, setLiveBox] = useState<FreeformBox | null>(null);
  const [interactionBadge, setInteractionBadge] = useState<string | null>(null);

  const storedBox = resolveFreeformBox(node.freeform, viewport, index);
  const box = liveBox ?? storedBox;
  const resolvedStyles = resolveNodeStyles(node.styles, viewport);

  const computeSnappedPosition = (rawX: number, rawY: number, w: number, h: number) => {
    const vTargets: number[] = [sectionWidth / 2];
    const hTargets: number[] = [sectionHeight / 2];

    siblings.forEach((sib, sIdx) => {
      if (sib.id === node.id) return;
      const sb = resolveFreeformBox(sib.freeform, viewport, sIdx);
      vTargets.push(sb.x, sb.x + sb.w / 2, sb.x + sb.w);
      hTargets.push(sb.y, sb.y + sb.h / 2, sb.y + sb.h);
    });

    let x = rawX;
    let y = rawY;
    const vLines: number[] = [];
    const hLines: number[] = [];

    // Snap X (left, center, right)
    const xChecks = [
      { edge: rawX, offset: 0 },
      { edge: rawX + w / 2, offset: -w / 2 },
      { edge: rawX + w, offset: -w },
    ];
    for (const check of xChecks) {
      const hit = vTargets.find((t) => Math.abs(t - check.edge) <= SNAP_THRESHOLD);
      if (hit !== undefined) {
        x = Math.round(hit + check.offset);
        vLines.push(hit);
        break;
      }
    }

    // Snap Y (top, center, bottom)
    const yChecks = [
      { edge: rawY, offset: 0 },
      { edge: rawY + h / 2, offset: -h / 2 },
      { edge: rawY + h, offset: -h },
    ];
    for (const check of yChecks) {
      const hit = hTargets.find((t) => Math.abs(t - check.edge) <= SNAP_THRESHOLD);
      if (hit !== undefined) {
        y = Math.round(hit + check.offset);
        hLines.push(hit);
        break;
      }
    }

    return { x, y, vLines, hLines };
  };

  const startMove = (e: React.PointerEvent) => {
    if (!isEditor || node.locked) return;
    // Allow inline text editing when clicking inside contentEditable
    const target = e.target as HTMLElement;
    if (target.isContentEditable && document.activeElement === target) return;

    e.stopPropagation();
    onSelect(node.id);

    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...storedBox };
    let moved = false;
    let latest = orig;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / (scale || 1);
      const dy = (ev.clientY - startY) / (scale || 1);
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      const snapped = computeSnappedPosition(orig.x + dx, orig.y + dy, orig.w, orig.h);
      latest = { ...orig, x: snapped.x, y: snapped.y };
      setLiveBox(latest);
      setInteractionBadge(`X: ${latest.x}  Y: ${latest.y}`);
      onGuidesChange({ vLines: snapped.vLines, hLines: snapped.hLines });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setLiveBox(null);
      setInteractionBadge(null);
      onGuidesChange({ vLines: [], hLines: [] });
      if (moved) {
        onUpdateFreeform(node.id, { x: latest.x, y: latest.y }, true);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startResize = (
    e: React.PointerEvent,
    dir: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...storedBox };
    let latest = orig;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / (scale || 1);
      const dy = (ev.clientY - startY) / (scale || 1);
      let { x, y, w, h } = orig;

      if (dir.includes('e')) w = Math.max(40, orig.w + dx);
      if (dir.includes('s')) h = Math.max(30, orig.h + dy);
      if (dir.includes('w')) {
        const nw = Math.max(40, orig.w - dx);
        x = orig.x + (orig.w - nw);
        w = nw;
      }
      if (dir.includes('n')) {
        const nh = Math.max(30, orig.h - dy);
        y = orig.y + (orig.h - nh);
        h = nh;
      }

      latest = { ...orig, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
      setLiveBox(latest);
      setInteractionBadge(`${latest.w} × ${latest.h}px`);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setLiveBox(null);
      setInteractionBadge(null);
      onUpdateFreeform(node.id, { x: latest.x, y: latest.y, w: latest.w, h: latest.h }, true);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startRotate = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const el = (e.currentTarget as HTMLElement).closest('[data-freeform-id]') as HTMLElement | null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let latestAngle = storedBox.rotate || 0;

    const onMove = (ev: PointerEvent) => {
      const rad = Math.atan2(ev.clientY - cy, ev.clientX - cx);
      let deg = Math.round((rad * 180) / Math.PI + 90);
      if (ev.shiftKey) deg = Math.round(deg / 15) * 15;
      latestAngle = deg;
      setLiveBox({ ...storedBox, rotate: deg });
      setInteractionBadge(`${deg}°`);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setLiveBox(null);
      setInteractionBadge(null);
      onUpdateFreeform(node.id, { rotate: latestAngle }, true);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const fillHeight =
    node.type === 'image' || node.type === 'shape' || node.type === 'sticker' || node.type === 'video';
  const itemStyles = fillHeight
    ? { ...resolvedStyles, width: '100%', height: '100%' }
    : { ...resolvedStyles, width: '100%' };

  const containerStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${box.x}px`,
    top: `${box.y}px`,
    width: `${box.w}px`,
    height: fillHeight ? `${box.h}px` : undefined,
    minHeight: fillHeight ? undefined : `${box.h}px`,
    zIndex: box.zIndex ?? index + 1,
    transform: box.rotate ? `rotate(${box.rotate}deg)` : undefined,
    transformOrigin: 'center center',
  };

  if (!isEditor) {
    return (
      <div style={containerStyle}>
        <AnimationWrapper animation={node.animation} enabled={true} className={fillHeight ? 'h-full w-full' : 'w-full'}>
          <BlockContent
            node={node}
            resolvedStyles={itemStyles}
            theme={theme}
            viewport={viewport}
            isEditor={false}
            onFormSubmit={onFormSubmit}
          />
        </AnimationWrapper>
      </div>
    );
  }

  return (
    <div
      data-ls-node-id={node.id}
      data-freeform-id={node.id}
      style={containerStyle}
      onPointerDown={startMove}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node.id);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onSelect(node.id);
        onContextMenu?.(e, node.id);
      }}
      onMouseOver={(e) => {
        e.stopPropagation();
        onHover(node.id);
      }}
      onMouseOut={(e) => {
        e.stopPropagation();
        if (isHovered) onHover(null);
      }}
      className={`select-none ${
        node.locked ? 'cursor-not-allowed' : 'cursor-move'
      } ${
        isSelected
          ? 'ring-2 ring-indigo-500'
          : isHovered
          ? 'ring-1 ring-indigo-400/80'
          : ''
      }`}
    >
      {/* Top Quick Pill */}
      {(isSelected || isHovered) && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute -top-7 left-0 z-40 flex items-center gap-1 rounded-t-md bg-indigo-600 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-white shadow-sm"
        >
          <span>{node.name}</span>
          {node.locked && <Lock className="h-2.5 w-2.5" />}
          {isSelected && !node.locked && (
            <div className="ml-1 flex items-center gap-0.5 border-l border-white/25 pl-1">
              <button
                type="button"
                title="Nhân bản"
                onClick={() => onDuplicate(node.id)}
                className="rounded p-0.5 hover:bg-white/20"
              >
                <Copy className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Xóa"
                onClick={() => onDelete(node.id)}
                className="rounded p-0.5 hover:bg-rose-500"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Live Coordinates / Size / Angle Badge */}
      {interactionBadge && (
        <div className="pointer-events-none absolute -bottom-7 left-1/2 z-50 -translate-x-1/2 rounded-md bg-rose-600 px-2 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap text-white shadow-lg">
          {interactionBadge}
        </div>
      )}

      {/* 8 Resize Handles + Rotation Handle */}
      {isSelected && !node.locked && (
        <>
          <button
            type="button"
            title="Kéo để xoay (giữ Shift xoay mỗi 15°)"
            onPointerDown={startRotate}
            className="absolute -top-8 left-1/2 z-40 flex h-5 w-5 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border border-indigo-500 bg-white text-indigo-600 shadow hover:bg-indigo-50 active:cursor-grabbing"
          >
            <RotateCw className="h-3 w-3" />
          </button>

          {RESIZE_HANDLES.map((h) => (
            <div
              key={h.dir}
              onPointerDown={(e) => startResize(e, h.dir)}
              style={{ cursor: h.cursor }}
              className={`absolute z-40 h-3 w-3 rounded-full border-2 border-indigo-600 bg-white shadow-sm ${h.cls}`}
            />
          ))}
        </>
      )}

      <div className={fillHeight ? 'h-full w-full' : 'w-full'}>
        <BlockContent
          node={node}
          resolvedStyles={itemStyles}
          theme={theme}
          viewport={viewport}
          isEditor={true}
          onInlineTextChange={(propKey, value) => onInlineTextChange(node.id, propKey, value)}
        />
      </div>
    </div>
  );
};
