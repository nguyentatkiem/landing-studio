import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare('SELECT * FROM pipelines WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy Pipeline', 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE pipelines SET name = ?1, description = ?2, stages_json = ?3, updated_at = ?4
     WHERE id = ?5 AND user_id = ?6`
  )
    .bind(
      body.name ?? existing.name,
      body.description ?? existing.description,
      body.stages ? JSON.stringify(body.stages) : existing.stages_json,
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

  await Promise.all([
    env.DB.prepare('DELETE FROM opportunities WHERE pipeline_id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
    env.DB.prepare('DELETE FROM pipelines WHERE id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
  ]);

  return json({ ok: true });
};
