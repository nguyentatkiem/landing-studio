import { errorJson, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const row = await env.DB.prepare(
    `SELECT id, name, slug, status, document_json as documentJson, views
     FROM pages WHERE slug = ?1 AND status = 'published'`
  )
    .bind(params.slug)
    .first<{
      id: string;
      name: string;
      slug: string;
      status: string;
      documentJson: string;
      views: number;
    }>();

  if (!row) return errorJson('Trang chưa xuất bản hoặc không tồn tại', 404);

  // Increment view count asynchronously (non-blocking)
  await env.DB.prepare('UPDATE pages SET views = views + 1 WHERE id = ?1').bind(row.id).run();

  return json({
    page: {
      ...JSON.parse(row.documentJson),
      views: row.views + 1,
    },
  });
};
