import { errorJson, getAuthUser, json, type PagesContext } from '../../../_lib/env';

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as { active?: boolean };
  await env.DB.prepare('UPDATE coupons SET active = ?1 WHERE id = ?2 AND user_id = ?3')
    .bind(body.active ? 1 : 0, params.id, user.id)
    .run();

  return json({ ok: true });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await env.DB.prepare('DELETE FROM coupons WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
