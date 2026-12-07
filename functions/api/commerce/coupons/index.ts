import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const res = await env.DB.prepare(
    `SELECT id, code, discount_type as discountType, discount_value as discountValue,
            min_order_vnd as minOrderVnd, max_uses as maxUses, used_count as usedCount,
            expires_at as expiresAt, active, created_at as createdAt
     FROM coupons WHERE user_id = ?1 ORDER BY created_at DESC`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  const coupons = (res.results || []).map((c) => ({
    ...c,
    discountValue: Number(c.discountValue || 0),
    minOrderVnd: Number(c.minOrderVnd || 0),
    maxUses: Number(c.maxUses || 0),
    usedCount: Number(c.usedCount || 0),
    active: Boolean(c.active),
  }));

  return json({ coupons });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const code = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!code) return errorJson('Vui lòng nhập mã giảm giá hợp lệ (VD: SALE20)', 400);

  const id = `cpn_${randomHex(6)}`;
  const now = new Date().toISOString();
  const discountType = body.discountType === 'fixed' ? 'fixed' : 'percent';
  const discountValue = Math.max(1, Number(body.discountValue || 10));
  const minOrderVnd = Math.max(0, Number(body.minOrderVnd || 0));
  const maxUses = Math.max(0, Number(body.maxUses ?? 100));
  const expiresAt = body.expiresAt ? String(body.expiresAt) : null;

  await env.DB.prepare(
    `INSERT INTO coupons (id, user_id, code, discount_type, discount_value, min_order_vnd, max_uses, used_count, expires_at, active, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 0, ?8, 1, ?9)`
  )
    .bind(id, user.id, code, discountType, discountValue, minOrderVnd, maxUses, expiresAt, now)
    .run();

  return json(
    {
      coupon: {
        id,
        code,
        discountType,
        discountValue,
        minOrderVnd,
        maxUses,
        usedCount: 0,
        expiresAt,
        active: true,
        createdAt: now,
      },
    },
    201
  );
};
