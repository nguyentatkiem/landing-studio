import { errorJson, getAuthUser, json, type PagesContext } from '../../../_lib/env';

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare(
    `SELECT * FROM agency_subaccounts WHERE id = ?1 AND agency_user_id = ?2`
  )
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy Sub-Account', 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE agency_subaccounts
     SET name = ?1, industry = ?2, custom_domain = ?3, primary_color = ?4, status = ?5, snapshot_applied = ?6, updated_at = ?7
     WHERE id = ?8 AND agency_user_id = ?9`
  )
    .bind(
      body.name ?? existing.name,
      body.industry ?? existing.industry,
      body.customDomain !== undefined ? body.customDomain : existing.custom_domain,
      body.primaryColor ?? existing.primary_color,
      body.status ?? existing.status,
      body.snapshotApplied !== undefined ? body.snapshotApplied : existing.snapshot_applied,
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

  await env.DB.prepare('DELETE FROM agency_subaccounts WHERE id = ?1 AND agency_user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
