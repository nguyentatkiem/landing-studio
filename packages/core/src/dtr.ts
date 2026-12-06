import type { BlockNode, PageDocument } from './types';

/**
 * Dynamic Text Replacement (DTR) for Google/Facebook/TikTok Ads.
 * Syntax inside any heading/text/badge/button/sticker:
 *   {{kw|Default Keyword}}  or  {{city|Toàn Quốc}}  or  {{utm_source|Online}}
 */
export function resolveDynamicTokens(
  text: string,
  params: URLSearchParams
): string {
  if (!text || !text.includes('{{')) return text;
  return text.replace(/\{\{\s*([a-zA-Z0-9_-]+)(?:\|([^}]*))?\s*\}\}/g, (_, key: string, fallback?: string) => {
    const val = params.get(key) || params.get(key.toLowerCase());
    if (val && val.trim()) {
      return val.trim().slice(0, 120);
    }
    return fallback !== undefined ? fallback : '';
  });
}

function replaceInNode(node: BlockNode, params: URLSearchParams): BlockNode {
  const props = { ...node.props };
  for (const field of ['text', 'richHtml', 'label', 'title', 'subtitle', 'badge', 'brand', 'ctaLabel']) {
    if (typeof props[field] === 'string' && props[field].includes('{{')) {
      props[field] = resolveDynamicTokens(props[field], params);
    }
  }
  return {
    ...node,
    props,
    children: node.children ? node.children.map((c) => replaceInNode(c, params)) : undefined,
  };
}

export function applyDynamicTextToPage(doc: PageDocument, search: string): PageDocument {
  const params = new URLSearchParams(search);
  if ([...params.keys()].length === 0) return doc;
  return {
    ...doc,
    meta: {
      ...doc.meta,
      title: resolveDynamicTokens(doc.meta.title || '', params),
      description: resolveDynamicTokens(doc.meta.description || '', params),
    },
    root: doc.root.map((n) => replaceInNode(n, params)),
  };
}
