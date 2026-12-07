import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare(
    'SELECT * FROM funnels WHERE id = ?1 AND user_id = ?2'
  )
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy Phễu (Funnel)', 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE funnels
     SET name = ?1, description = ?2, status = ?3, steps_json = ?4, updated_at = ?5
     WHERE id = ?6 AND user_id = ?7`
  )
    .bind(
      body.name ?? existing.name,
      body.description ?? existing.description,
      body.status ?? existing.status,
      body.steps !== undefined ? JSON.stringify(body.steps) : existing.steps_json,
      now,
      params.id,
      user.id
    )
    .run();

  return json({ ok: true, id: params.id, updatedAt: now });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare(
    'SELECT id FROM funnels WHERE id = ?1 AND user_id = ?2'
  )
    .bind(params.id, user.id)
    .first();
  if (!existing) return errorJson('Không tìm thấy Phễu (Funnel)', 404);

  await Promise.all([
    env.DB.prepare('DELETE FROM funnel_events WHERE funnel_id = ?1').bind(params.id).run(),
    env.DB.prepare('DELETE FROM funnels WHERE id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
  ]);

  return json({ ok: true });
};
