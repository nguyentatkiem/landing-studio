import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const contact = await env.DB.prepare(
    `SELECT id, full_name as fullName, phone, email, tags_json as tagsJson,
            ltv_vnd as ltvVnd, source, lifecycle, notes,
            last_activity_at as lastActivityAt, created_at as createdAt, updated_at as updatedAt
     FROM contacts WHERE id = ?1 AND user_id = ?2`
  )
    .bind(params.id, user.id)
    .first<Record<string, any>>();

  if (!contact) return errorJson('Không tìm thấy khách hàng', 404);

  const [actsRes, oppsRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, contact_id as contactId, activity_type as activityType, title, detail_json as detailJson, created_at as createdAt
       FROM contact_activities WHERE contact_id = ?1 AND user_id = ?2 ORDER BY created_at DESC LIMIT 40`
    )
      .bind(params.id, user.id)
      .all<Record<string, any>>(),
    env.DB.prepare(
      `SELECT id, pipeline_id as pipelineId, stage_id as stageId, title, value_vnd as valueVnd, status, owner_name as ownerName, created_at as createdAt
       FROM opportunities WHERE contact_id = ?1 AND user_id = ?2 ORDER BY updated_at DESC LIMIT 20`
    )
      .bind(params.id, user.id)
      .all<Record<string, any>>(),
  ]);

  return json({
    contact: {
      id: contact.id,
      fullName: contact.fullName,
      phone: contact.phone || '',
      email: contact.email || '',
      tags: JSON.parse(contact.tagsJson || '[]'),
      ltvVnd: Number(contact.ltvVnd || 0),
      source: contact.source || 'direct',
      lifecycle: contact.lifecycle || 'lead',
      notes: contact.notes || '',
      lastActivityAt: contact.lastActivityAt,
      createdAt: contact.createdAt,
      updatedAt: contact.updatedAt,
    },
    activities: (actsRes.results || []).map((a) => ({
      id: a.id,
      contactId: a.contactId,
      activityType: a.activityType,
      title: a.title,
      detail: JSON.parse(a.detailJson || '{}'),
      createdAt: a.createdAt,
    })),
    opportunities: oppsRes.results || [],
  });
};

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare(
    `SELECT * FROM contacts WHERE id = ?1 AND user_id = ?2`
  )
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy khách hàng', 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  const nextTags = Array.isArray(body.tags)
    ? JSON.stringify(Array.from(new Set(body.tags.map(String).filter(Boolean))))
    : existing.tags_json;

  await env.DB.prepare(
    `UPDATE contacts
     SET full_name = ?1, phone = ?2, email = ?3, tags_json = ?4, ltv_vnd = ?5,
         lifecycle = ?6, notes = ?7, last_activity_at = ?8, updated_at = ?8
     WHERE id = ?9 AND user_id = ?10`
  )
    .bind(
      body.fullName ?? existing.full_name,
      body.phone !== undefined ? body.phone || null : existing.phone,
      body.email !== undefined ? (body.email || '').toLowerCase() || null : existing.email,
      nextTags,
      body.ltvVnd !== undefined ? Math.max(0, Number(body.ltvVnd)) : existing.ltv_vnd,
      body.lifecycle ?? existing.lifecycle,
      body.notes !== undefined ? String(body.notes) : existing.notes,
      now,
      params.id,
      user.id
    )
    .run();

  if (body.tags !== undefined) {
    await env.DB.prepare(
      `INSERT INTO contact_activities (id, contact_id, user_id, activity_type, title, detail_json, created_at)
       VALUES (?1, ?2, ?3, 'tag', ?4, '{}', ?5)`
    )
      .bind(`act_${randomHex(7)}`, params.id, user.id, `Cập nhật Tags: ${(body.tags || []).join(', ')}`, now)
      .run();
  }

  return json({ ok: true, id: params.id, updatedAt: now });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await Promise.all([
    env.DB.prepare('DELETE FROM contact_activities WHERE contact_id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
    env.DB.prepare('DELETE FROM messages WHERE contact_id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
    env.DB.prepare('DELETE FROM conversations WHERE contact_id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
    env.DB.prepare('DELETE FROM contacts WHERE id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
  ]);

  return json({ ok: true });
};
