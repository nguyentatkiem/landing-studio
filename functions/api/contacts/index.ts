import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';
import { extractContactFields, syncInboundToCrm } from '../../_lib/crmSync';

function mapContactRow(r: Record<string, any>) {
  return {
    id: r.id,
    fullName: r.fullName || r.full_name || 'Khách hàng',
    phone: r.phone || '',
    email: r.email || '',
    tags: JSON.parse(r.tagsJson || r.tags_json || '[]') as string[],
    ltvVnd: Number(r.ltvVnd ?? r.ltv_vnd ?? 0),
    source: r.source || 'direct',
    lifecycle: r.lifecycle || 'lead',
    notes: r.notes || '',
    lastActivityAt: r.lastActivityAt || r.last_activity_at,
    createdAt: r.createdAt || r.created_at,
    updatedAt: r.updatedAt || r.updated_at,
  };
}

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const url = new URL(request.url);
  const shouldSync = url.searchParams.get('syncFromLeads') === '1';

  // Auto-sync historical leads into contacts on explicit request or first empty load
  const countRow = await env.DB.prepare('SELECT COUNT(*) as cnt FROM contacts WHERE user_id = ?1')
    .bind(user.id)
    .first<{ cnt: number }>();

  if (shouldSync || Number(countRow?.cnt || 0) === 0) {
    const leadsRes = await env.DB.prepare(
      `SELECT id, page_name as pageName, data_json as dataJson, utm_source as utmSource, created_at as createdAt
       FROM leads WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 60`
    )
      .bind(user.id)
      .all<Record<string, any>>();

    for (const l of leadsRes.results || []) {
      const data = JSON.parse(l.dataJson || '{}') as Record<string, string>;
      const f = extractContactFields(data);
      const summary = Object.entries(data)
        .filter(([k]) => !k.startsWith('_'))
        .map(([k, v]) => `${k}: ${v}`)
        .join(' • ');
      await syncInboundToCrm(env, {
        userId: user.id,
        pageName: l.pageName || 'Landing Page',
        channel: data.bookingDate ? 'booking' : 'form',
        fullName: f.fullName,
        phone: f.phone,
        email: f.email,
        source: l.utmSource || 'direct',
        tags: [data.bookingDate ? '#Booking' : '#FormLead'],
        messageBody: summary || `Lead từ ${l.pageName}`,
        activityType: data.bookingDate ? 'booking' : 'form_submit',
        activityTitle: `Đồng bộ từ Leads CRM (${l.pageName})`,
        dealValueVnd: f.estimatedValueVnd,
        createOpportunity: false,
      });
    }
  }

  const res = await env.DB.prepare(
    `SELECT id, full_name as fullName, phone, email, tags_json as tagsJson,
            ltv_vnd as ltvVnd, source, lifecycle, notes,
            last_activity_at as lastActivityAt, created_at as createdAt, updated_at as updatedAt
     FROM contacts
     WHERE user_id = ?1
     ORDER BY last_activity_at DESC
     LIMIT 200`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  return json({ contacts: (res.results || []).map(mapContactRow) });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const fullName = String(body.fullName || '').trim();
  if (!fullName) return errorJson('Vui lòng nhập họ tên khách hàng', 400);

  const now = new Date().toISOString();
  const id = `cnt_${randomHex(7)}`;
  const phone = String(body.phone || '').replace(/[\s.-]/g, '').replace(/^\+84/, '0').trim() || null;
  const email = String(body.email || '').trim().toLowerCase() || null;
  const tags = Array.isArray(body.tags) ? body.tags.map(String).filter(Boolean) : ['#Manual'];
  const ltvVnd = Math.max(0, Number(body.ltvVnd || 0));
  const lifecycle = String(body.lifecycle || 'lead');
  const source = String(body.source || 'manual');
  const notes = String(body.notes || '');

  await env.DB.prepare(
    `INSERT INTO contacts (id, user_id, full_name, phone, email, tags_json, ltv_vnd, source, lifecycle, notes, last_activity_at, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11, ?11)`
  )
    .bind(id, user.id, fullName, phone, email, JSON.stringify(tags), ltvVnd, source, lifecycle, notes, now)
    .run();

  await env.DB.prepare(
    `INSERT INTO contact_activities (id, contact_id, user_id, activity_type, title, detail_json, created_at)
     VALUES (?1, ?2, ?3, 'note', ?4, '{}', ?5)`
  )
    .bind(`act_${randomHex(7)}`, id, user.id, `Tạo hồ sơ khách hàng mới (${source})`, now)
    .run();

  return json(
    {
      contact: {
        id,
        fullName,
        phone: phone || '',
        email: email || '',
        tags,
        ltvVnd,
        source,
        lifecycle,
        notes,
        lastActivityAt: now,
        createdAt: now,
        updatedAt: now,
      },
    },
    201
  );
};
