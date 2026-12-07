import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare(
    'SELECT * FROM workflows WHERE id = ?1 AND user_id = ?2'
  )
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy Workflow', 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE workflows
     SET name = ?1, description = ?2, enabled = ?3, trigger_type = ?4, trigger_page_id = ?5, nodes_json = ?6, updated_at = ?7
     WHERE id = ?8 AND user_id = ?9`
  )
    .bind(
      body.name ?? existing.name,
      body.description ?? existing.description,
      body.enabled !== undefined ? (body.enabled ? 1 : 0) : existing.enabled,
      body.triggerType ?? existing.trigger_type,
      body.triggerPageId !== undefined ? body.triggerPageId || null : existing.trigger_page_id,
      body.nodes !== undefined ? JSON.stringify(body.nodes) : existing.nodes_json,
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

  await env.DB.prepare('DELETE FROM workflows WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
