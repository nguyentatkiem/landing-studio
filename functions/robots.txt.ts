import type { PagesContext } from './_lib/env';

export const onRequestGet = async ({ request }: PagesContext) => {
  const origin = new URL(request.url).origin;
  const body = [
    'User-agent: *',
    'Allow: /',
    'Allow: /p/',
    'Allow: /templates',
    'Disallow: /api/',
    'Disallow: /editor/',
    'Disallow: /admin',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
  ].join('\n');

  return new Response(body, {
    headers: {
      'content-type': 'text/plain; charset=UTF-8',
      'cache-control': 'public, max-age=3600',
    },
  });
};
