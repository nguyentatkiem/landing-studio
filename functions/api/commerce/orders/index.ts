import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const res = await env.DB.prepare(
    `SELECT id, order_code as orderCode, page_slug as pageSlug, customer_name as customerName,
            customer_phone as customerPhone, customer_email as customerEmail,
            shipping_address as shippingAddress, items_summary as itemsSummary,
            subtotal_vnd as subtotalVnd, discount_vnd as discountVnd, coupon_code as couponCode,
            total_vnd as totalVnd, payment_method as paymentMethod, payment_status as paymentStatus,
            fulfillment_status as fulfillmentStatus, abandoned_recovered as abandonedRecovered,
            created_at as createdAt, updated_at as updatedAt
     FROM commerce_orders WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 200`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  const orders = (res.results || []).map((o) => ({
    ...o,
    subtotalVnd: Number(o.subtotalVnd || 0),
    discountVnd: Number(o.discountVnd || 0),
    totalVnd: Number(o.totalVnd || 0),
    abandonedRecovered: Boolean(o.abandonedRecovered),
  }));

  return json({ orders });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const customerName = String(body.customerName || '').trim();
  if (!customerName) return errorJson('Thiếu tên khách hàng', 400);

  const id = `ord_${randomHex(7)}`;
  const orderCode = String(body.orderCode || `ORD${randomHex(3).toUpperCase()}`);
  const now = new Date().toISOString();
  const subtotalVnd = Math.max(0, Number(body.subtotalVnd || body.totalVnd || 0));
  const discountVnd = Math.max(0, Number(body.discountVnd || 0));
  const totalVnd = Math.max(0, subtotalVnd - discountVnd);
  const paymentMethod = body.paymentMethod === 'vietqr' ? 'vietqr' : 'cod';

  await env.DB.prepare(
    `INSERT INTO commerce_orders (id, user_id, order_code, page_slug, customer_name, customer_phone, customer_email, shipping_address, items_summary, subtotal_vnd, discount_vnd, coupon_code, total_vnd, payment_method, payment_status, fulfillment_status, abandoned_recovered, created_at, updated_at)
     VALUES (?1, ?2, ?3, '', ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, 'unpaid', 'pending', 0, ?14, ?14)`
  )
    .bind(
      id,
      user.id,
      orderCode,
      customerName,
      String(body.customerPhone || '—'),
      String(body.customerEmail || ''),
      String(body.shippingAddress || ''),
      String(body.itemsSummary || 'Đơn hàng mới'),
      subtotalVnd,
      discountVnd,
      String(body.couponCode || ''),
      totalVnd,
      paymentMethod,
      now
    )
    .run();

  return json(
    {
      order: {
        id,
        orderCode,
        customerName,
        customerPhone: String(body.customerPhone || '—'),
        customerEmail: String(body.customerEmail || ''),
        shippingAddress: String(body.shippingAddress || ''),
        itemsSummary: String(body.itemsSummary || 'Đơn hàng mới'),
        subtotalVnd,
        discountVnd,
        couponCode: String(body.couponCode || ''),
        totalVnd,
        paymentMethod,
        paymentStatus: 'unpaid',
        fulfillmentStatus: 'pending',
        abandonedRecovered: false,
        createdAt: now,
        updatedAt: now,
      },
    },
    201
  );
};
