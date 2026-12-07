import { errorJson, getAuthUser, json, type PagesContext } from '../../../_lib/env';

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare('SELECT * FROM commerce_orders WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy đơn hàng', 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();
  let abandonedRecovered = existing.abandoned_recovered;
  let recoveryNote = '';

  if (body.recoverAbandoned) {
    abandonedRecovered = 1;
    if (env.RESEND_API_KEY && existing.customer_email && String(existing.customer_email).includes('@')) {
      try {
        const resp = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            authorization: `Bearer ${env.RESEND_API_KEY}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            from: env.EMAIL_FROM || 'LandingStudio <no-reply@takiuni.com>',
            to: [existing.customer_email],
            subject: `⏳ Đơn hàng ${existing.order_code} đang chờ bạn — Tặng thêm mã giảm 5%!`,
            html: `<p>Xin chào <strong>${existing.customer_name}</strong>,</p><p>Đơn hàng <strong>${existing.items_summary}</strong> (${Number(existing.total_vnd).toLocaleString('vi-VN')}đ) của bạn đang chờ hoàn tất. Nhập mã <strong>BACK5</strong> để được giảm thêm 5% + Freeship ngay hôm nay!</p>`,
          }),
        });
        recoveryNote = resp.ok ? `Đã gửi Email thu hồi giỏ bỏ quên tới ${existing.customer_email}` : `Resend HTTP ${resp.status}`;
      } catch {
        recoveryNote = 'Đã ghi nhận nhắc đơn bỏ quên';
      }
    } else {
      recoveryNote = `Đã kích hoạt nhắc đơn bỏ quên ${existing.order_code} (${existing.customer_phone})`;
    }
  }

  await env.DB.prepare(
    `UPDATE commerce_orders
     SET payment_status = ?1, fulfillment_status = ?2, abandoned_recovered = ?3, updated_at = ?4
     WHERE id = ?5 AND user_id = ?6`
  )
    .bind(
      body.paymentStatus ?? existing.payment_status,
      body.fulfillmentStatus ?? existing.fulfillment_status,
      abandonedRecovered,
      now,
      params.id,
      user.id
    )
    .run();

  return json({ ok: true, id: params.id, recoveryNote, updatedAt: now });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await env.DB.prepare('DELETE FROM commerce_orders WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
