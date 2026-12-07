import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import {
  canAcceptChildren,
  cloneNodeWithNewIds,
  findNodeById,
  findParentAndIndex,
  insertNodeAt,
  isDescendant,
  removeNodeById,
  resolveFreeformBox,
} from './tree';
import { createDefaultBlock, createPageFromTemplate } from './templates';
import { resolvePageSettings } from './settings';
import type {
  BlockAnimation,
  BlockNode,
  BlockType,
  FreeformBox,
  PageDocument,
  PageMeta,
  PageSettings,
  ResponsiveStyles,
  StyleProperties,
  ThemeConfig,
  ViewportMode,
} from './types';

const MAX_HISTORY = 50;

export interface EditorState {
  doc: PageDocument;
  selectedId: string | null;
  hoveredId: string | null;
  viewport: ViewportMode;
  isPreview: boolean;
  past: BlockNode[][];
  future: BlockNode[][];
  isDirty: boolean;
  copiedStyle: { styles: ResponsiveStyles; animation?: BlockAnimation } | null;

  loadDocument: (doc: PageDocument) => void;
  setPageName: (name: string) => void;
  setPageSlug: (slug: string) => void;
  updateMeta: (meta: Partial<PageMeta>) => void;
  updateTheme: (theme: Partial<ThemeConfig>) => void;
  updateSettings: (updater: (settings: PageSettings) => void) => void;

  setSelectedId: (id: string | null) => void;
  setHoveredId: (id: string | null) => void;
  setViewport: (viewport: ViewportMode) => void;
  setPreview: (preview: boolean) => void;

  addBlock: (type: BlockType, parentId?: string | null, index?: number) => string;
  addBlockNode: (node: BlockNode, parentId?: string | null, index?: number) => string;
  moveBlock: (activeId: string, targetParentId: string | null, targetIndex?: number) => void;
  moveBlockStep: (id: string, direction: 'up' | 'down') => void;

  updateBlockProps: (id: string, patch: Record<string, any>) => void;
  updateBlockStyle: (id: string, patch: Partial<StyleProperties>, viewportOverride?: ViewportMode) => void;
  updateBlockFreeform: (id: string, patch: Partial<FreeformBox>, recordHistory?: boolean) => void;
  updateBlockAnimation: (id: string, patch: Partial<BlockAnimation>) => void;
  bringBlockLayer: (id: string, action: 'front' | 'back' | 'forward' | 'backward') => void;
  setSectionLayoutMode: (sectionId: string, mode: 'auto' | 'freeform') => void;
  autoArrangeMobileFreeform: (sectionId: string) => void;
  copyBlockStyle: (id: string) => void;
  pasteBlockStyle: (id: string) => void;
  updateBlockName: (id: string, name: string) => void;
  toggleBlockHidden: (id: string, viewport?: ViewportMode) => void;
  toggleBlockLocked: (id: string) => void;

  duplicateBlock: (id: string) => void;
  deleteBlock: (id: string) => void;

  undo: () => void;
  redo: () => void;
  applyDocumentTransform: (updater: (doc: PageDocument) => void) => void;
  importJson: (jsonString: string) => { ok: boolean; error?: string };
  markSaved: () => void;
}

function pushHistory(state: EditorState) {
  const snapshot = structuredClone(state.doc.root);
  state.past.push(snapshot);
  if (state.past.length > MAX_HISTORY) {
    state.past.shift();
  }
  state.future = [];
  state.isDirty = true;
  state.doc.updatedAt = new Date().toISOString();
}

export const useEditorStore = create<EditorState>()(
  immer((set) => ({
    doc: createPageFromTemplate('saas-launch'),
    selectedId: null,
    hoveredId: null,
    viewport: 'desktop',
    isPreview: false,
    past: [],
    future: [],
    isDirty: false,
    copiedStyle: null,

    loadDocument: (doc) =>
      set((state) => {
        state.doc = structuredClone(doc);
        state.selectedId = doc.root[0]?.id ?? null;
        state.hoveredId = null;
        state.past = [];
        state.future = [];
        state.isDirty = false;
        state.isPreview = false;
      }),

    setPageName: (name) =>
      set((state) => {
        state.doc.name = name;
        state.doc.meta.title = name;
        state.isDirty = true;
        state.doc.updatedAt = new Date().toISOString();
      }),

    setPageSlug: (slug) =>
      set((state) => {
        state.doc.slug = slug
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+|-+$/g, '');
        state.isDirty = true;
        state.doc.updatedAt = new Date().toISOString();
      }),

    updateMeta: (meta) =>
      set((state) => {
        Object.assign(state.doc.meta, meta);
        state.isDirty = true;
        state.doc.updatedAt = new Date().toISOString();
      }),

    updateTheme: (theme) =>
      set((state) => {
        Object.assign(state.doc.theme, theme);
        state.isDirty = true;
        state.doc.updatedAt = new Date().toISOString();
      }),

    updateSettings: (updater) =>
      set((state) => {
        const resolved = resolvePageSettings(state.doc);
        updater(resolved);
        state.doc.settings = resolved;
        state.isDirty = true;
        state.doc.updatedAt = new Date().toISOString();
      }),

    setSelectedId: (id) =>
      set((state) => {
        state.selectedId = id;
      }),

    setHoveredId: (id) =>
      set((state) => {
        state.hoveredId = id;
      }),

    setViewport: (viewport) =>
      set((state) => {
        state.viewport = viewport;
      }),

    setPreview: (preview) =>
      set((state) => {
        state.isPreview = preview;
        if (preview) {
          state.selectedId = null;
          state.hoveredId = null;
        }
      }),

    addBlock: (type, parentId = null, index) => {
      const node = createDefaultBlock(type);
      set((state) => {
        pushHistory(state);
        // Smart insertion: if parentId is not provided and selected node can accept children, insert inside it
        let resolvedParentId = parentId;
        if (resolvedParentId === null && type !== 'section' && state.selectedId) {
          const selected = findNodeById(state.doc.root, state.selectedId);
          if (selected && canAcceptChildren(selected.type)) {
            resolvedParentId = selected.id;
          } else if (selected) {
            const lookup = findParentAndIndex(state.doc.root, selected.id);
            if (lookup?.parent) {
              resolvedParentId = lookup.parent.id;
              index = index ?? lookup.index + 1;
            }
          }
        }
        // Non-section dropped on root: wrap inside last section's container if available, or root
        if (resolvedParentId === null && type !== 'section' && state.doc.root.length > 0) {
          const lastRoot = state.doc.root[state.doc.root.length - 1];
          if (lastRoot.type === 'section' && lastRoot.children?.[0] && canAcceptChildren(lastRoot.children[0].type)) {
            resolvedParentId = lastRoot.children[0].id;
          } else if (canAcceptChildren(lastRoot.type)) {
            resolvedParentId = lastRoot.id;
          }
        }
        insertNodeAt(state.doc.root, node, resolvedParentId, index);
        // If inserted directly into a Free-Form section, auto-assign clean initial (x, y, w, h)
        if (resolvedParentId) {
          const parentNode = findNodeById(state.doc.root, resolvedParentId);
          if (parentNode?.type === 'section' && parentNode.props.layoutMode === 'freeform') {
            const count = (parentNode.children?.length ?? 1) - 1;
            const defaultW = node.type === 'sticker' ? 110 : node.type === 'button' ? 240 : node.type === 'shape' ? 180 : 360;
            const defaultH = node.type === 'sticker' ? 110 : node.type === 'button' ? 54 : node.type === 'image' ? 260 : node.type === 'form' ? 380 : 84;
            node.freeform = {
              desktop: {
                x: 60 + (count % 4) * 36,
                y: 50 + (count % 5) * 44,
                w: defaultW,
                h: defaultH,
                rotate: 0,
                zIndex: count + 2,
              },
              mobile: {
                x: 16,
                y: 36 + count * 100,
                w: Math.min(defaultW, 358),
                h: defaultH,
                rotate: 0,
                zIndex: count + 2,
              },
            };
          }
        }
        state.selectedId = node.id;
      });
      return node.id;
    },

    addBlockNode: (node, parentId = null, index) => {
      const cloned = cloneNodeWithNewIds(node);
      set((state) => {
        pushHistory(state);
        insertNodeAt(state.doc.root, cloned, parentId, index);
        state.selectedId = cloned.id;
      });
      return cloned.id;
    },

    moveBlock: (activeId, targetParentId, targetIndex) =>
      set((state) => {
        if (targetParentId && isDescendant(state.doc.root, activeId, targetParentId)) {
          return;
        }
        const existingLookup = findParentAndIndex(state.doc.root, activeId);
        if (!existingLookup) return;
        const movingNode = existingLookup.list[existingLookup.index];
        if (movingNode.locked) return;

        pushHistory(state);
        const removed = removeNodeById(state.doc.root, activeId);
        if (!removed) return;

        let adjustedIndex = targetIndex;
        const sameParent = (existingLookup.parent?.id ?? null) === targetParentId;
        if (sameParent && adjustedIndex !== undefined && existingLookup.index < adjustedIndex) {
          adjustedIndex = Math.max(0, adjustedIndex - 1);
        }

        const inserted = insertNodeAt(state.doc.root, removed, targetParentId, adjustedIndex);
        if (!inserted) {
          insertNodeAt(state.doc.root, removed, existingLookup.parent?.id ?? null, existingLookup.index);
        }
      }),

    moveBlockStep: (id, direction) =>
      set((state) => {
        const lookup = findParentAndIndex(state.doc.root, id);
        if (!lookup) return;
        const { list, index } = lookup;
        if (list[index].locked) return;
        const nextIndex = direction === 'up' ? index - 1 : index + 1;
        if (nextIndex < 0 || nextIndex >= list.length) return;
        pushHistory(state);
        const [item] = list.splice(index, 1);
        list.splice(nextIndex, 0, item);
      }),

    updateBlockProps: (id, patch) =>
      set((state) => {
        const node = findNodeById(state.doc.root, id);
        if (!node || node.locked) return;
        pushHistory(state);
        Object.assign(node.props, patch);
      }),

    updateBlockStyle: (id, patch, viewportOverride) =>
      set((state) => {
        const node = findNodeById(state.doc.root, id);
        if (!node || node.locked) return;
        pushHistory(state);
        const vp = viewportOverride ?? state.viewport;
        if (vp === 'desktop') {
          Object.assign(node.styles.base, patch);
        } else if (vp === 'tablet') {
          node.styles.tablet = { ...(node.styles.tablet ?? {}), ...patch };
        } else {
          node.styles.mobile = { ...(node.styles.mobile ?? {}), ...patch };
        }
      }),

    updateBlockFreeform: (id, patch, recordHistory = true) =>
      set((state) => {
        const node = findNodeById(state.doc.root, id);
        if (!node || node.locked) return;
        if (recordHistory) pushHistory(state);
        const vp = state.viewport;
        const current = resolveFreeformBox(node.freeform, vp);
        const nextBox: FreeformBox = {
          ...current,
          ...patch,
          w: Math.max(36, Math.round(patch.w ?? current.w)),
          h: Math.max(28, Math.round(patch.h ?? current.h)),
          x: Math.round(patch.x ?? current.x),
          y: Math.round(patch.y ?? current.y),
        };
        if (!node.freeform) {
          node.freeform = { desktop: nextBox };
        } else if (vp === 'desktop') {
          node.freeform.desktop = nextBox;
        } else if (vp === 'tablet') {
          node.freeform.tablet = { ...(node.freeform.tablet ?? {}), ...patch };
        } else {
          node.freeform.mobile = { ...(node.freeform.mobile ?? {}), ...patch };
        }
        state.isDirty = true;
      }),

    updateBlockAnimation: (id, patch) =>
      set((state) => {
        const node = findNodeById(state.doc.root, id);
        if (!node || node.locked) return;
        pushHistory(state);
        node.animation = {
          entrance: node.animation?.entrance ?? 'none',
          attention: node.animation?.attention ?? 'none',
          durationMs: node.animation?.durationMs ?? 600,
          delayMs: node.animation?.delayMs ?? 0,
          ...patch,
        };
      }),

    bringBlockLayer: (id, action) =>
      set((state) => {
        const lookup = findParentAndIndex(state.doc.root, id);
        if (!lookup) return;
        const node = lookup.list[lookup.index];
        if (node.locked) return;
        pushHistory(state);

        // If inside freeform section, manipulate zIndex
        if (lookup.parent?.type === 'section' && lookup.parent.props.layoutMode === 'freeform') {
          const allZ = lookup.list.map((n, idx) => resolveFreeformBox(n.freeform, state.viewport, idx).zIndex ?? idx + 1);
          const curZ = resolveFreeformBox(node.freeform, state.viewport, lookup.index).zIndex ?? 1;
          const maxZ = Math.max(...allZ, 1);
          const minZ = Math.min(...allZ, 1);
          let nextZ = curZ;
          if (action === 'front') nextZ = maxZ + 1;
          else if (action === 'back') nextZ = Math.max(0, minZ - 1);
          else if (action === 'forward') nextZ = curZ + 1;
          else if (action === 'backward') nextZ = Math.max(0, curZ - 1);

          const box = resolveFreeformBox(node.freeform, state.viewport, lookup.index);
          if (!node.freeform) node.freeform = { desktop: { ...box, zIndex: nextZ } };
          else if (state.viewport === 'desktop') node.freeform.desktop.zIndex = nextZ;
          else if (state.viewport === 'tablet') node.freeform.tablet = { ...(node.freeform.tablet ?? {}), zIndex: nextZ };
          else node.freeform.mobile = { ...(node.freeform.mobile ?? {}), zIndex: nextZ };
          return;
        }

        // Otherwise reorder sibling array
        const idx = lookup.index;
        const target =
          action === 'front'
            ? 0
            : action === 'back'
            ? lookup.list.length - 1
            : action === 'forward'
            ? Math.max(0, idx - 1)
            : Math.min(lookup.list.length - 1, idx + 1);
        const [item] = lookup.list.splice(idx, 1);
        lookup.list.splice(target, 0, item);
      }),

    setSectionLayoutMode: (sectionId, mode) =>
      set((state) => {
        const sec = findNodeById(state.doc.root, sectionId);
        if (!sec || sec.type !== 'section') return;
        pushHistory(state);
        sec.props.layoutMode = mode;
        if (mode === 'freeform') {
          if (!sec.styles.base.minHeight) sec.styles.base.minHeight = '520px';
          // Flatten single container wrapper if present so children can move freely
          if (sec.children?.length === 1 && sec.children[0].type === 'container' && sec.children[0].children?.length) {
            sec.children = sec.children[0].children;
          }
          (sec.children ?? []).forEach((child, idx) => {
            if (!child.freeform) {
              const h = child.type === 'image' ? 280 : child.type === 'form' ? 380 : child.type === 'heading' ? 88 : 68;
              const w = child.type === 'button' ? 260 : child.type === 'sticker' ? 110 : 520;
              child.freeform = {
                desktop: { x: 80, y: 40 + idx * 100, w, h, rotate: 0, zIndex: idx + 1 },
                mobile: { x: 16, y: 28 + idx * 100, w: Math.min(w, 358), h, rotate: 0, zIndex: idx + 1 },
              };
            }
          });
        }
      }),

    autoArrangeMobileFreeform: (sectionId) =>
      set((state) => {
        const sec = findNodeById(state.doc.root, sectionId);
        if (!sec || sec.type !== 'section' || sec.props.layoutMode !== 'freeform') return;
        pushHistory(state);

        // Sort children by desktop vertical y (then x) for natural mobile reading flow
        const children = sec.children ?? [];
        const ordered = [...children].sort((a, b) => {
          const ba = resolveFreeformBox(a.freeform, 'desktop');
          const bb = resolveFreeformBox(b.freeform, 'desktop');
          return ba.y - bb.y || ba.x - bb.x;
        });

        let cursorY = 28;
        ordered.forEach((child, idx) => {
          const desk = resolveFreeformBox(child.freeform, 'desktop', idx);
          const mobileW = Math.min(358, Math.max(120, desk.w));
          const mobileX = Math.round((390 - mobileW) / 2);
          const mobileH = child.type === 'image' ? Math.min(260, desk.h) : desk.h;
          if (!child.freeform) child.freeform = { desktop: desk };
          child.freeform.mobile = {
            x: mobileX,
            y: cursorY,
            w: mobileW,
            h: mobileH,
            rotate: 0,
            zIndex: idx + 2,
          };
          cursorY += mobileH + 18;
        });

        sec.styles.mobile = {
          ...(sec.styles.mobile ?? {}),
          minHeight: `${Math.max(420, cursorY + 36)}px`,
        };
      }),

    copyBlockStyle: (id) =>
      set((state) => {
        const node = findNodeById(state.doc.root, id);
        if (!node) return;
        state.copiedStyle = {
          styles: structuredClone(node.styles),
          animation: node.animation ? { ...node.animation } : undefined,
        };
      }),

    pasteBlockStyle: (id) =>
      set((state) => {
        if (!state.copiedStyle) return;
        const node = findNodeById(state.doc.root, id);
        if (!node || node.locked) return;
        pushHistory(state);
        node.styles = structuredClone(state.copiedStyle.styles);
        if (state.copiedStyle.animation) {
          node.animation = { ...state.copiedStyle.animation };
        }
      }),

    updateBlockName: (id, name) =>
      set((state) => {
        const node = findNodeById(state.doc.root, id);
        if (!node) return;
        node.name = name;
        state.isDirty = true;
      }),

    toggleBlockHidden: (id, viewport) =>
      set((state) => {
        const node = findNodeById(state.doc.root, id);
        if (!node) return;
        pushHistory(state);
        const vp = viewport ?? state.viewport;
        node.hidden = { ...(node.hidden ?? {}), [vp]: !node.hidden?.[vp] };
      }),

    toggleBlockLocked: (id) =>
      set((state) => {
        const node = findNodeById(state.doc.root, id);
        if (!node) return;
        node.locked = !node.locked;
        state.isDirty = true;
      }),

    duplicateBlock: (id) =>
      set((state) => {
        const lookup = findParentAndIndex(state.doc.root, id);
        if (!lookup) return;
        pushHistory(state);
        const cloned = cloneNodeWithNewIds(lookup.list[lookup.index]);
        cloned.name = `${cloned.name} (Copy)`;
        lookup.list.splice(lookup.index + 1, 0, cloned);
        state.selectedId = cloned.id;
      }),

    deleteBlock: (id) =>
      set((state) => {
        const node = findNodeById(state.doc.root, id);
        if (!node || node.locked) return;
        pushHistory(state);
        removeNodeById(state.doc.root, id);
        if (state.selectedId === id) {
          state.selectedId = null;
        }
      }),

    undo: () =>
      set((state) => {
        if (state.past.length === 0) return;
        const previous = state.past.pop()!;
        state.future.unshift(structuredClone(state.doc.root));
        state.doc.root = previous;
        state.isDirty = true;
      }),

    redo: () =>
      set((state) => {
        if (state.future.length === 0) return;
        const next = state.future.shift()!;
        state.past.push(structuredClone(state.doc.root));
        state.doc.root = next;
        state.isDirty = true;
      }),

    applyDocumentTransform: (updater) =>
      set((state) => {
        pushHistory(state);
        updater(state.doc);
      }),

    importJson: (jsonString) => {
      try {
        const parsed = JSON.parse(jsonString) as Partial<PageDocument>;
        if (!parsed || !Array.isArray(parsed.root)) {
          return { ok: false, error: 'File JSON không đúng định dạng PageDocument (thiếu mảng root).' };
        }
        set((state) => {
          pushHistory(state);
          state.doc.root = parsed.root as BlockNode[];
          if (parsed.theme) state.doc.theme = { ...state.doc.theme, ...parsed.theme };
          if (parsed.meta) state.doc.meta = { ...state.doc.meta, ...parsed.meta };
          state.selectedId = null;
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'JSON không hợp lệ' };
      }
    },

    markSaved: () =>
      set((state) => {
        state.isDirty = false;
      }),
  }))
);
