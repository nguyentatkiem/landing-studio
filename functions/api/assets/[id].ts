import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare(
    'SELECT r2_key as r2Key FROM assets WHERE id = ?1 AND user_id = ?2'
  )
    .bind(params.id, user.id)
    .first<{ r2Key: string | null }>();

  if (existing?.r2Key && env.ASSETS_BUCKET) {
    await env.ASSETS_BUCKET.delete(existing.r2Key);
  }

  await env.DB.prepare('DELETE FROM assets WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
