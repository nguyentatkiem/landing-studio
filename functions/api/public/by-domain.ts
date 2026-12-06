import { errorJson, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);
  const url = new URL(request.url);
  const host = (url.searchParams.get('host') || request.headers.get('host') || '')
    .toLowerCase()
    .replace(/:\d+$/, '');

  if (!host) return errorJson('Thiếu tên miền', 400);

  const row = await env.DB.prepare(
    `SELECT id, document_json as documentJson, views
     FROM pages WHERE custom_domain = ?1 AND status = 'published'`
  )
    .bind(host)
    .first<{ id: string; documentJson: string; views: number }>();

  if (!row) return errorJson('Không có trang nào gắn với tên miền này', 404);

  await env.DB.prepare('UPDATE pages SET views = views + 1 WHERE id = ?1').bind(row.id).run();
  return json({ page: { ...JSON.parse(row.documentJson), views: row.views + 1 } });
};
