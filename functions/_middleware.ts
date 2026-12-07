import type { Env } from './_lib/env';

function escapeAttr(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function findFirstHeroImage(nodes: any[]): string | null {
  for (const n of nodes || []) {
    if (n?.type === 'image' && typeof n.props?.src === 'string' && n.props.src.startsWith('http')) {
      return n.props.src;
    }
    if (typeof n?.styles?.base?.backgroundImage === 'string') {
      const m = n.styles.base.backgroundImage.match(/https?:\/\/[^"')]+/);
      if (m) return m[0];
    }
    if (Array.isArray(n?.children)) {
      const nested = findFirstHeroImage(n.children);
      if (nested) return nested;
    }
  }
  return null;
}

export const onRequest = async (context: {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}): Promise<Response> => {
  const { request, env, next } = context;
  const url = new URL(request.url);

  // Only enrich GET requests to published Landing Pages (/p/:slug)
  if (request.method !== 'GET' || !url.pathname.startsWith('/p/')) {
    return next();
  }

  const slug = decodeURIComponent(url.pathname.slice(3).replace(/\/+$/, ''));
  if (!slug || slug.includes('/') || !env.DB) {
    return next();
  }

  const response = await next();
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) {
    return response;
  }

  try {
    const row = await env.DB.prepare(
      `SELECT name, slug, document_json as documentJson FROM pages WHERE slug = ?1 AND status = 'published'`
    )
      .bind(slug)
      .first<{ name: string; slug: string; documentJson: string }>();

    if (!row) return response;

    const doc = JSON.parse(row.documentJson || '{}');
    const title = String(doc?.meta?.title || row.name || 'LandingStudio Page');
    const description = String(
      doc?.meta?.description || `${title} — Thiết kế & xuất bản trên LandingStudio`
    );
    const ogImage =
      doc?.meta?.ogImage ||
      findFirstHeroImage(doc?.root || []) ||
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80';
    const canonical = doc?.meta?.canonicalUrl || url.href;
    const fontFamily = String(doc?.theme?.fontFamily || 'Be Vietnam Pro');
    const noIndex = Boolean(doc?.meta?.noIndex);

    const seoTags = [
      `<title>${escapeAttr(title)}</title>`,
      `<meta name="description" content="${escapeAttr(description)}" />`,
      noIndex ? `<meta name="robots" content="noindex, nofollow" />` : `<meta name="robots" content="index, follow" />`,
      `<link rel="canonical" href="${escapeAttr(canonical)}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:url" content="${escapeAttr(canonical)}" />`,
      `<meta property="og:title" content="${escapeAttr(title)}" />`,
      `<meta property="og:description" content="${escapeAttr(description)}" />`,
      `<meta property="og:image" content="${escapeAttr(ogImage)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
      `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
      `<meta name="twitter:image" content="${escapeAttr(ogImage)}" />`,
      `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(
        fontFamily
      )}:wght@400;600;700;800;900&display=swap" />`,
    ].join('\n    ');

    let html = await response.text();
    html = html.replace(/<title>[\s\S]*?<\/title>/i, '');
    html = html.replace('</head>', `    ${seoTags}\n  </head>`);

    const headers = new Headers(response.headers);
    headers.set('content-type', 'text/html; charset=UTF-8');
    headers.set('x-ls-og-injected', '1');
    return new Response(html, { status: response.status, headers });
  } catch {
    return response;
  }
};
