import { errorJson, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestGet = async ({ env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const p = await env.DB.prepare(
    `SELECT id, user_id as userId, slug, opportunity_id as opportunityId, title,
            client_name as clientName, client_email as clientEmail, client_phone as clientPhone,
            items_json as itemsJson, deposit_percent as depositPercent, total_vnd as totalVnd,
            terms_text as termsText, status, signature_data_url as signatureDataUrl,
            signed_at as signedAt, created_at as createdAt, updated_at as updatedAt
     FROM proposals WHERE slug = ?1 LIMIT 1`
  )
    .bind(params.slug)
    .first<Record<string, any>>();

  if (!p) return errorJson('Không tìm thấy Báo giá / Hợp đồng', 404);

  const owner = await env.DB.prepare('SELECT name, email FROM users WHERE id = ?1')
    .bind(p.userId)
    .first<{ name: string; email: string }>();

  return json({
    proposal: {
      ...p,
      items: JSON.parse(p.itemsJson || '[]'),
      depositPercent: Number(p.depositPercent || 30),
      totalVnd: Number(p.totalVnd || 0),
    },
    senderName: owner?.name || 'LandingStudio Partner',
    senderEmail: owner?.email || '',
  });
};

export const onRequestPost = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const p = await env.DB.prepare('SELECT * FROM proposals WHERE slug = ?1 LIMIT 1')
    .bind(params.slug)
    .first<Record<string, any>>();
  if (!p) return errorJson('Không tìm thấy Báo giá / Hợp đồng', 404);

  const body = (await request.json().catch(() => ({}))) as {
    signatureDataUrl?: string;
    items?: Array<any>;
    clientName?: string;
  };
  const sig = String(body.signatureDataUrl || '');
  if (!sig.startsWith('data:image/')) {
    return errorJson('Vui lòng ký tên điện tử trên khung chữ ký trước khi xác nhận', 400);
  }

  const now = new Date().toISOString();
  const items = Array.isArray(body.items) ? body.items : JSON.parse(p.items_json || '[]');
  const totalVnd = items.reduce(
    (acc: number, it: any) =>
      acc + (it.optional && it.selected === false ? 0 : Math.max(1, Number(it.qty || 1)) * Math.max(0, Number(it.unitPriceVnd || 0))),
    0
  );
  const depositVnd = Math.round((totalVnd * Number(p.deposit_percent || 30)) / 100);

  await env.DB.prepare(
    `UPDATE proposals
     SET items_json = ?1, total_vnd = ?2, status = 'signed', signature_data_url = ?3, signed_at = ?4, updated_at = ?4
     WHERE id = ?5`
  )
    .bind(JSON.stringify(items), totalVnd, sig.slice(0, 120000), now, p.id)
    .run();

  // Auto-mark linked Opportunity as WON & create Deposit Order in Commerce Store!
  if (p.opportunity_id) {
    await env.DB.prepare(
      `UPDATE opportunities SET status = 'won', value_vnd = ?1, updated_at = ?2 WHERE id = ?3 AND user_id = ?4`
    )
      .bind(totalVnd, now, p.opportunity_id, p.user_id)
      .run();
  }

  const orderCode = `HD${randomHex(3).toUpperCase()}`;
  await env.DB.prepare(
    `INSERT INTO commerce_orders (id, user_id, order_code, page_slug, customer_name, customer_phone, customer_email, shipping_address, items_summary, subtotal_vnd, discount_vnd, coupon_code, total_vnd, payment_method, payment_status, fulfillment_status, abandoned_recovered, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'Hợp đồng điện tử đã ký', ?8, ?9, 0, '', ?10, 'vietqr', 'unpaid', 'pending', 0, ?11, ?11)`
  )
    .bind(
      `ord_${randomHex(7)}`,
      p.user_id,
      orderCode,
      p.slug,
      String(body.clientName || p.client_name),
      String(p.client_phone || '—'),
      String(p.client_email || ''),
      `[Đặt cọc ${p.deposit_percent}%] ${p.title}`,
      totalVnd,
      depositVnd || totalVnd,
      now
    )
    .run();

  return json({
    ok: true,
    status: 'signed',
    signedAt: now,
    totalVnd,
    depositVnd,
    orderCode,
  });
};
