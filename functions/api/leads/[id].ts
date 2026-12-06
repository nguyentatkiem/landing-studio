import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

const ALLOWED_STATUSES = new Set(['new', 'contacted', 'qualified', 'won', 'lost']);

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as {
    status?: string;
    notes?: string;
  };

  const existing = await env.DB.prepare(
    'SELECT id, status, notes FROM leads WHERE id = ?1 AND user_id = ?2'
  )
    .bind(params.id, user.id)
    .first<{ id: string; status: string | null; notes: string | null }>();

  if (!existing) return errorJson('Không tìm thấy Lead', 404);

  const nextStatus =
    body.status && ALLOWED_STATUSES.has(body.status) ? body.status : existing.status || 'new';
  const nextNotes = typeof body.notes === 'string' ? body.notes.slice(0, 2000) : existing.notes || '';
  const now = new Date().toISOString();

  await env.DB.prepare(
    'UPDATE leads SET status = ?1, notes = ?2, updated_at = ?3 WHERE id = ?4 AND user_id = ?5'
  )
    .bind(nextStatus, nextNotes, now, params.id, user.id)
    .run();

  return json({ ok: true, id: params.id, status: nextStatus, notes: nextNotes, updatedAt: now });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await env.DB.prepare('DELETE FROM leads WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
