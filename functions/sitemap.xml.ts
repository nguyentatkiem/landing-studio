import type { PagesContext } from './_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const origin = new URL(request.url).origin;
  const staticUrls = [
    { loc: `${origin}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${origin}/templates`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${origin}/login`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${origin}/register`, priority: '0.7', changefreq: 'monthly' },
  ];

  let livePages: Array<{ slug: string; updatedAt: string }> = [];
  if (env.DB) {
    try {
      const { results } = await env.DB.prepare(
        `SELECT slug, updated_at as updatedAt FROM pages WHERE status = 'published' ORDER BY updated_at DESC LIMIT 500`
      ).all<{ slug: string; updatedAt: string }>();
      livePages = results;
    } catch {
      // ignore
    }
  }

  const xmlItems = [
    ...staticUrls.map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    ),
    ...livePages.map(
      (p) => `  <url>
    <loc>${origin}/p/${encodeURIComponent(p.slug)}</loc>
    <lastmod>${(p.updatedAt || new Date().toISOString()).slice(0, 10)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
    ),
  ].join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlItems}
</urlset>`;

  return new Response(xml, {
    headers: {
      'content-type': 'application/xml; charset=UTF-8',
      'cache-control': 'public, max-age=300',
    },
  });
};
