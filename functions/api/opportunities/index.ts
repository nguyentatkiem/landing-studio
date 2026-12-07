import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const url = new URL(request.url);
  const pipelineId = url.searchParams.get('pipelineId');

  const query = pipelineId
    ? env.DB.prepare(
        `SELECT o.id, o.pipeline_id as pipelineId, o.stage_id as stageId, o.contact_id as contactId,
                o.title, o.value_vnd as valueVnd, o.status, o.owner_name as ownerName,
                o.source, o.lost_reason as lostReason, o.expected_close_date as expectedCloseDate,
                o.notes, o.created_at as createdAt, o.updated_at as updatedAt,
                c.full_name as contactName, c.phone as contactPhone, c.email as contactEmail
         FROM opportunities o
         LEFT JOIN contacts c ON c.id = o.contact_id
         WHERE o.user_id = ?1 AND o.pipeline_id = ?2
         ORDER BY o.updated_at DESC LIMIT 200`
      ).bind(user.id, pipelineId)
    : env.DB.prepare(
        `SELECT o.id, o.pipeline_id as pipelineId, o.stage_id as stageId, o.contact_id as contactId,
                o.title, o.value_vnd as valueVnd, o.status, o.owner_name as ownerName,
                o.source, o.lost_reason as lostReason, o.expected_close_date as expectedCloseDate,
                o.notes, o.created_at as createdAt, o.updated_at as updatedAt,
                c.full_name as contactName, c.phone as contactPhone, c.email as contactEmail
         FROM opportunities o
         LEFT JOIN contacts c ON c.id = o.contact_id
         WHERE o.user_id = ?1
         ORDER BY o.updated_at DESC LIMIT 200`
      ).bind(user.id);

  const res = await query.all<Record<string, any>>();

  const opportunities = (res.results || []).map((r) => ({
    id: r.id,
    pipelineId: r.pipelineId,
    stageId: r.stageId,
    contactId: r.contactId || null,
    contactName: r.contactName || '',
    contactPhone: r.contactPhone || '',
    contactEmail: r.contactEmail || '',
    title: r.title,
    valueVnd: Number(r.valueVnd || 0),
    status: r.status || 'open',
    ownerName: r.ownerName || 'Admin',
    source: r.source || 'direct',
    lostReason: r.lostReason || '',
    expectedCloseDate: r.expectedCloseDate || '',
    notes: r.notes || '',
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));

  return json({ opportunities });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const title = String(body.title || '').trim();
  const pipelineId = String(body.pipelineId || '').trim();
  const stageId = String(body.stageId || '').trim();
  if (!title || !pipelineId || !stageId) {
    return errorJson('Thiếu tiêu đề Deal, Pipeline hoặc Giai đoạn', 400);
  }

  const now = new Date().toISOString();
  const id = `opp_${randomHex(7)}`;
  const valueVnd = Math.max(0, Number(body.valueVnd || 0));
  const ownerName = String(body.ownerName || user.name || 'Admin');
  const contactId = body.contactId ? String(body.contactId) : null;
  const source = String(body.source || 'manual');
  const notes = String(body.notes || '');
  const expectedCloseDate = body.expectedCloseDate ? String(body.expectedCloseDate) : null;

  await env.DB.prepare(
    `INSERT INTO opportunities (id, user_id, pipeline_id, stage_id, contact_id, title, value_vnd, status, owner_name, source, expected_close_date, notes, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'open', ?8, ?9, ?10, ?11, ?12, ?12)`
  )
    .bind(id, user.id, pipelineId, stageId, contactId, title, valueVnd, ownerName, source, expectedCloseDate, notes, now)
    .run();

  if (contactId) {
    await env.DB.prepare(
      `INSERT INTO contact_activities (id, contact_id, user_id, activity_type, title, detail_json, created_at)
       VALUES (?1, ?2, ?3, 'deal_created', ?4, ?5, ?6)`
    )
      .bind(
        `act_${randomHex(7)}`,
        contactId,
        user.id,
        `Tạo cơ hội "${title}" (${valueVnd.toLocaleString('vi-VN')}đ)`,
        JSON.stringify({ opportunityId: id, valueVnd }),
        now
      )
      .run();
  }

  return json(
    {
      opportunity: {
        id,
        pipelineId,
        stageId,
        contactId,
        title,
        valueVnd,
        status: 'open',
        ownerName,
        source,
        lostReason: '',
        expectedCloseDate: expectedCloseDate || '',
        notes,
        createdAt: now,
        updatedAt: now,
      },
    },
    201
  );
};
