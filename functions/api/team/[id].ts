import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

const ALLOWED_ROLES = new Set(['admin', 'editor', 'viewer']);

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as { role?: string };
  if (!body.role || !ALLOWED_ROLES.has(body.role)) {
    return errorJson('Vai trò không hợp lệ', 400);
  }

  await env.DB.prepare(
    'UPDATE workspace_members SET role = ?1 WHERE id = ?2 AND owner_id = ?3'
  )
    .bind(body.role, params.id, user.id)
    .run();

  return json({ ok: true, id: params.id, role: body.role });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const row = await env.DB.prepare(
    'SELECT member_email as memberEmail FROM workspace_members WHERE id = ?1 AND owner_id = ?2'
  )
    .bind(params.id, user.id)
    .first<{ memberEmail: string }>();

  await env.DB.prepare('DELETE FROM workspace_members WHERE id = ?1 AND owner_id = ?2')
    .bind(params.id, user.id)
    .run();

  if (row) {
    await env.DB.prepare(
      `INSERT INTO activity_logs (id, user_id, action, target_name, created_at)
       VALUES (?1, ?2, 'remove_member', ?3, ?4)`
    )
      .bind(`act_${randomHex(8)}`, user.id, row.memberEmail, new Date().toISOString())
      .run();
  }

  return json({ ok: true });
};
