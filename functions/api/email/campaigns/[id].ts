import { errorJson, getAuthUser, json, type PagesContext } from '../../../_lib/env';

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare('SELECT * FROM email_campaigns WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy chiến dịch Email', 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE email_campaigns
     SET name = ?1, type = ?2, status = ?3, subject = ?4, preheader = ?5, target_tag = ?6,
         blocks_json = ?7, steps_json = ?8, updated_at = ?9
     WHERE id = ?10 AND user_id = ?11`
  )
    .bind(
      body.name ?? existing.name,
      body.type ?? existing.type,
      body.status ?? existing.status,
      body.subject ?? existing.subject,
      body.preheader ?? existing.preheader,
      body.targetTag !== undefined ? body.targetTag : existing.target_tag,
      body.blocks !== undefined ? JSON.stringify(body.blocks) : existing.blocks_json,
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

  await Promise.all([
    env.DB.prepare('DELETE FROM email_events WHERE campaign_id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
    env.DB.prepare('DELETE FROM email_campaigns WHERE id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
  ]);

  return json({ ok: true });
};
