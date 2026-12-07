import { errorJson, json, type PagesContext } from '../../../_lib/env';

export const onRequestPost = async ({ request, env }: PagesContext) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);
  const body = (await request.json().catch(() => ({}))) as {
    code?: string;
    subtotalVnd?: number;
  };
  const code = String(body.code || '').trim().toUpperCase();
  const subtotal = Math.max(0, Number(body.subtotalVnd || 0));
  if (!code) return errorJson('Thiếu mã giảm giá', 400);

  const c = await env.DB.prepare(
    `SELECT * FROM coupons WHERE code = ?1 AND active = 1 ORDER BY created_at DESC LIMIT 1`
  )
    .bind(code)
    .first<Record<string, any>>();

  if (!c) return json({ valid: false, discountVnd: 0, finalTotalVnd: subtotal, reason: 'Mã giảm giá không tồn tại hoặc đã tắt.' });

  if (c.expires_at && new Date(c.expires_at).getTime() < Date.now()) {
    return json({ valid: false, discountVnd: 0, finalTotalVnd: subtotal, reason: 'Mã giảm giá đã hết hạn.' });
  }
  if (Number(c.max_uses) > 0 && Number(c.used_count) >= Number(c.max_uses)) {
    return json({ valid: false, discountVnd: 0, finalTotalVnd: subtotal, reason: 'Mã giảm giá đã hết lượt.' });
  }
  if (Number(c.min_order_vnd) > 0 && subtotal < Number(c.min_order_vnd)) {
    return json({
      valid: false,
      discountVnd: 0,
      finalTotalVnd: subtotal,
      reason: `Đơn tối thiểu ${Number(c.min_order_vnd).toLocaleString('vi-VN')}đ.`,
    });
  }

  const rawDiscount =
    c.discount_type === 'percent'
      ? Math.round((subtotal * Math.min(100, Number(c.discount_value || 0))) / 100)
      : Number(c.discount_value || 0);
  const discountVnd = Math.min(subtotal, Math.max(0, rawDiscount));

  return json({
    valid: true,
    code: c.code,
    discountVnd,
    finalTotalVnd: Math.max(0, subtotal - discountVnd),
  });
};
