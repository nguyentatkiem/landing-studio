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
} from './tree';
import { createDefaultBlock, createPageFromTemplate } from './templates';
import { resolvePageSettings } from './settings';
import type {
  BlockNode,
  BlockType,
  PageDocument,
  PageMeta,
  PageSettings,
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
  updateBlockName: (id: string, name: string) => void;
  toggleBlockHidden: (id: string, viewport?: ViewportMode) => void;
  toggleBlockLocked: (id: string) => void;

  duplicateBlock: (id: string) => void;
  deleteBlock: (id: string) => void;

  undo: () => void;
  redo: () => void;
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
