import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

async function fulfillOrder(env: PagesContext['env'], orderId: string, provider = 'vietqr') {
  const order = await env.DB.prepare(
    `SELECT id, user_id as userId, plan, amount_vnd as amountVnd, status
     FROM billing_orders WHERE id = ?1`
  )
    .bind(orderId)
    .first<{ id: string; userId: string; plan: string; amountVnd: number; status: string }>();

  if (!order) return null;
  if (order.status === 'paid') return order;

  const now = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE billing_orders SET status = 'paid', provider = ?1, paid_at = ?2 WHERE id = ?3`
  )
    .bind(provider, now, order.id)
    .run();

  await env.DB.prepare('UPDATE users SET plan = ?1 WHERE id = ?2')
    .bind(order.plan, order.userId)
    .run();

  // Credit 30% affiliate commission if buyer was referred
  const buyer = await env.DB.prepare('SELECT referred_by as referredBy FROM users WHERE id = ?1')
    .bind(order.userId)
    .first<{ referredBy: string | null }>();

  if (buyer?.referredBy) {
    const aff = await env.DB.prepare(
      'SELECT id, commission_rate as rate FROM affiliates WHERE code = ?1'
    )
      .bind(buyer.referredBy)
      .first<{ id: string; rate: number }>();

    if (aff) {
      const commission = Math.round((order.amountVnd * (aff.rate || 30)) / 100);
      await env.DB.prepare(
        'UPDATE affiliates SET total_earned_vnd = total_earned_vnd + ?1 WHERE id = ?2'
      )
        .bind(commission, aff.id)
        .run();
      await env.DB.prepare(
        `INSERT INTO affiliate_referrals (id, affiliate_id, referred_user_id, order_id, commission_vnd, status, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, 'paid', ?6)`
      )
        .bind(`ref_${randomHex(6)}`, aff.id, order.userId, order.id, commission, now)
        .run();
    }
  }

  return { ...order, status: 'paid' };
}

/**
 * Supports:
 * 1) SePay / Casso / PayOS bank transfer webhook payload: { content / description, transferAmount / amount }
 * 2) Authenticated instant sandbox confirmation: { confirmOrderId }
 */
export const onRequestPost = async ({ request, env }: PagesContext) => {
  const body = (await request.json().catch(() => ({}))) as {
    confirmOrderId?: string;
    content?: string;
    description?: string;
    transferAmount?: number;
    amount?: number;
    gateway?: string;
  };

  // Mode 1: Authenticated user confirming their own order (disabled when PRODUCTION_BILLING_STRICT === 'true')
  if (body.confirmOrderId) {
    const user = await getAuthUser(request, env);
    if (!user) return errorJson('Vui lòng đăng nhập', 401);
    if (env.PRODUCTION_BILLING_STRICT === 'true' && user.role !== 'admin') {
      return errorJson('Hệ thống đang ở chế độ đối soát ngân hàng tự động SePay. Vui lòng chuyển khoản đúng mã giao dịch.', 403);
    }

    const row = await env.DB.prepare(
      'SELECT id, user_id as userId FROM billing_orders WHERE id = ?1'
    )
      .bind(body.confirmOrderId)
      .first<{ id: string; userId: string }>();
    if (!row) return errorJson('Không tìm thấy đơn thanh toán', 404);
    if (row.userId !== user.id && user.role !== 'admin') {
      return errorJson('Không có quyền xác nhận đơn này', 403);
    }

    const done = await fulfillOrder(env, row.id, 'vietqr-instant');
    return json({ ok: true, order: done, plan: done?.plan });
  }

  // Mode 2: SePay / Casso / PayOS Automated Bank Webhook (verifies SEPAY_API_KEY if configured)
  if (env.SEPAY_API_KEY) {
    const authHeader = request.headers.get('authorization') || request.headers.get('x-api-key') || '';
    const cleanKey = authHeader.replace(/^(Apikey|Bearer)\s+/i, '').trim();
    if (cleanKey !== env.SEPAY_API_KEY) {
      return errorJson('Invalid webhook API key', 401);
    }
  }
  const desc = String(body.content || body.description || '').toUpperCase();
  const paidAmount = Number(body.transferAmount ?? body.amount ?? 0);
  const match = desc.match(/(LSPRO|LSAGY)[A-Z0-9]{6}/);
  if (!match) {
    return json({ ok: true, ignored: true, reason: 'No matching transfer code' });
  }

  const code = match[0];
  const order = await env.DB.prepare(
    `SELECT id, amount_vnd as amountVnd FROM billing_orders WHERE transfer_code = ?1 AND status = 'pending'`
  )
    .bind(code)
    .first<{ id: string; amountVnd: number }>();

  if (!order) {
    return json({ ok: true, ignored: true, reason: 'Order not found or already paid' });
  }
  if (paidAmount > 0 && paidAmount < order.amountVnd) {
    return errorJson('Số tiền chuyển khoản chưa đủ', 400);
  }

  const done = await fulfillOrder(env, order.id, body.gateway || 'sepay-webhook');
  return json({ ok: true, order: done });
};
