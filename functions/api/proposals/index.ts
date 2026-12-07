import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 44) || `bao-gia-${randomHex(3)}`
  );
}

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const res = await env.DB.prepare(
    `SELECT id, slug, opportunity_id as opportunityId, title, client_name as clientName,
            client_email as clientEmail, client_phone as clientPhone, items_json as itemsJson,
            deposit_percent as depositPercent, total_vnd as totalVnd, terms_text as termsText,
            status, signature_data_url as signatureDataUrl, signed_at as signedAt,
            created_at as createdAt, updated_at as updatedAt
     FROM proposals WHERE user_id = ?1 ORDER BY updated_at DESC LIMIT 100`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  const proposals = (res.results || []).map((p) => ({
    ...p,
    items: JSON.parse(p.itemsJson || '[]'),
    depositPercent: Number(p.depositPercent || 30),
    totalVnd: Number(p.totalVnd || 0),
  }));

  return json({ proposals });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const title = String(body.title || '').trim();
  const clientName = String(body.clientName || '').trim();
  if (!title || !clientName) return errorJson('Vui lòng nhập tiêu đề báo giá & tên khách hàng', 400);

  const id = String(body.id || `prp_${randomHex(6)}`);
  const now = new Date().toISOString();
  const items = Array.isArray(body.items) ? body.items : [];
  const totalVnd = items.reduce(
    (acc: number, it: any) => acc + (it.optional && it.selected === false ? 0 : Math.max(1, Number(it.qty || 1)) * Math.max(0, Number(it.unitPriceVnd || 0))),
    0
  );
  const depositPercent = Math.min(100, Math.max(0, Number(body.depositPercent ?? 30)));
  const termsText = String(body.termsText || '');
  const status = String(body.status || 'sent');

  const existing = await env.DB.prepare('SELECT id, slug FROM proposals WHERE id = ?1 AND user_id = ?2')
    .bind(id, user.id)
    .first<{ id: string; slug: string }>();

  let slug = existing?.slug || `${slugify(title)}-${randomHex(2)}`;
  if (!existing) {
    const clash = await env.DB.prepare('SELECT id FROM proposals WHERE slug = ?1').bind(slug).first();
    if (clash) slug = `${slug}-${randomHex(2)}`;
  }

  if (existing) {
    await env.DB.prepare(
      `UPDATE proposals
       SET title = ?1, client_name = ?2, client_email = ?3, client_phone = ?4, items_json = ?5,
           deposit_percent = ?6, total_vnd = ?7, terms_text = ?8, status = ?9, updated_at = ?10
       WHERE id = ?11 AND user_id = ?12`
    )
      .bind(
        title,
        clientName,
        String(body.clientEmail || ''),
        String(body.clientPhone || ''),
        JSON.stringify(items),
        depositPercent,
        totalVnd,
        termsText,
        status,
        now,
        id,
        user.id
      )
      .run();
  } else {
    await env.DB.prepare(
      `INSERT INTO proposals (id, user_id, slug, opportunity_id, title, client_name, client_email, client_phone, items_json, deposit_percent, total_vnd, terms_text, status, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?14)`
    )
      .bind(
        id,
        user.id,
        slug,
        body.opportunityId ? String(body.opportunityId) : null,
        title,
        clientName,
        String(body.clientEmail || ''),
        String(body.clientPhone || ''),
        JSON.stringify(items),
        depositPercent,
        totalVnd,
        termsText,
        status,
        now
      )
      .run();
  }

  return json(
    {
      proposal: {
        id,
        slug,
        opportunityId: body.opportunityId || null,
        title,
        clientName,
        clientEmail: String(body.clientEmail || ''),
        clientPhone: String(body.clientPhone || ''),
        items,
        depositPercent,
        totalVnd,
        termsText,
        status,
        signatureDataUrl: body.signatureDataUrl || null,
        signedAt: body.signedAt || null,
        createdAt: body.createdAt || now,
        updatedAt: now,
      },
    },
    201
  );
};
