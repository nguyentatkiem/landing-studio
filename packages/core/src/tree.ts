import { nanoid } from 'nanoid';
import type {
  BlockNode,
  BlockType,
  FreeformBox,
  ResponsiveFreeform,
  ResponsiveStyles,
  StyleProperties,
  ViewportMode,
} from './types';

export function deepClone<T>(value: T): T {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

export function createNodeId(prefix = 'blk'): string {
  return `${prefix}_${nanoid(8)}`;
}

export function canAcceptChildren(type: BlockType): boolean {
  return type === 'section' || type === 'container' || type === 'columns';
}

export function cloneNodeWithNewIds(node: BlockNode): BlockNode {
  const cloned: BlockNode = {
    ...node,
    id: createNodeId(node.type),
    props: deepClone(node.props),
    styles: deepClone(node.styles),
    freeform: node.freeform ? deepClone(node.freeform) : undefined,
    animation: node.animation ? deepClone(node.animation) : undefined,
    hidden: node.hidden ? deepClone(node.hidden) : undefined,
  };
  if (node.children) {
    cloned.children = node.children.map(cloneNodeWithNewIds);
  }
  return cloned;
}

export function findNodeById(nodes: BlockNode[], id: string): BlockNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children?.length) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

export interface ParentLookup {
  parent: BlockNode | null;
  list: BlockNode[];
  index: number;
}

export function findParentAndIndex(
  nodes: BlockNode[],
  id: string,
  parent: BlockNode | null = null
): ParentLookup | null {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.id === id) {
      return { parent, list: nodes, index: i };
    }
    if (node.children?.length) {
      const found = findParentAndIndex(node.children, id, node);
      if (found) return found;
    }
  }
  return null;
}

export function isDescendant(nodes: BlockNode[], ancestorId: string, candidateId: string): boolean {
  if (ancestorId === candidateId) return true;
  const ancestor = findNodeById(nodes, ancestorId);
  if (!ancestor?.children?.length) return false;
  return findNodeById(ancestor.children, candidateId) !== null;
}

export function removeNodeById(nodes: BlockNode[], id: string): BlockNode | null {
  const lookup = findParentAndIndex(nodes, id);
  if (!lookup) return null;
  const [removed] = lookup.list.splice(lookup.index, 1);
  return removed ?? null;
}

export function insertNodeAt(
  nodes: BlockNode[],
  node: BlockNode,
  parentId: string | null,
  index?: number
): boolean {
  if (!parentId) {
    const targetIdx = index === undefined ? nodes.length : Math.max(0, Math.min(index, nodes.length));
    nodes.splice(targetIdx, 0, node);
    return true;
  }
  const parent = findNodeById(nodes, parentId);
  if (!parent || !canAcceptChildren(parent.type)) return false;
  if (!parent.children) parent.children = [];
  const targetIdx =
    index === undefined ? parent.children.length : Math.max(0, Math.min(index, parent.children.length));
  parent.children.splice(targetIdx, 0, node);
  return true;
}

export function resolveNodeStyles(styles: ResponsiveStyles, viewport: ViewportMode): StyleProperties {
  if (viewport === 'desktop') {
    return { ...styles.base };
  }
  if (viewport === 'tablet') {
    return { ...styles.base, ...(styles.tablet ?? {}) };
  }
  return { ...styles.base, ...(styles.tablet ?? {}), ...(styles.mobile ?? {}) };
}

export function resolveFreeformBox(
  freeform: ResponsiveFreeform | undefined,
  viewport: ViewportMode,
  fallbackIndex = 0
): FreeformBox {
  const base: FreeformBox = freeform?.desktop ?? {
    x: 40 + (fallbackIndex % 3) * 32,
    y: 40 + fallbackIndex * 76,
    w: 320,
    h: 72,
    rotate: 0,
    zIndex: fallbackIndex + 1,
  };
  if (viewport === 'desktop') return { ...base };
  if (viewport === 'tablet') return { ...base, ...(freeform?.tablet ?? {}) };
  return { ...base, ...(freeform?.tablet ?? {}), ...(freeform?.mobile ?? {}) };
}

export function isNodeHiddenOnViewport(node: BlockNode, viewport: ViewportMode): boolean {
  if (!node.hidden) return false;
  return Boolean(node.hidden[viewport]);
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || `page-${nanoid(5).toLowerCase()}`
  );
}
