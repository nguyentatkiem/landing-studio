import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const row = await env.DB.prepare(
    `SELECT id, name, slug, status, document_json as documentJson, views, created_at as createdAt, updated_at as updatedAt
     FROM pages WHERE id = ?1 AND user_id = ?2`
  )
    .bind(params.id, user.id)
    .first<{
      id: string;
      name: string;
      slug: string;
      status: string;
      documentJson: string;
      views: number;
      createdAt: string;
      updatedAt: string;
    }>();

  if (!row) return errorJson('Không tìm thấy trang', 404);
  return json({
    page: {
      ...JSON.parse(row.documentJson),
      views: row.views,
      status: row.status,
      slug: row.slug,
      updatedAt: row.updatedAt,
    },
  });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await env.DB.prepare('DELETE FROM pages WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
