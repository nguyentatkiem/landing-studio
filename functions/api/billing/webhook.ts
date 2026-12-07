import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';
import { dispatchEmail, getUserIntegrations } from '../../_lib/integrations';

async function fulfillBillingOrder(env: PagesContext['env'], orderId: string, provider = 'vietqr') {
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

async function fulfillCommerceOrProposalOrder(
  env: PagesContext['env'],
  order: Record<string, any>,
  isProposalDeposit: boolean,
  origin: string
) {
  const now = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE commerce_orders
     SET payment_status = 'paid', fulfillment_status = 'confirmed', updated_at = ?1
     WHERE id = ?2`
  )
    .bind(now, order.id)
    .run();

  let proposalUpdated = false;
  if (isProposalDeposit && order.page_slug) {
    const res = await env.DB.prepare(
      `UPDATE proposals SET status = 'paid', updated_at = ?1 WHERE slug = ?2 AND user_id = ?3`
    )
      .bind(now, order.page_slug, order.user_id)
      .run();
    proposalUpdated = Boolean(res.success);
  }

  // Auto-enroll buyer into matching published LMS course (if customer_email provided)
  let enrolledCourseSlug: string | null = null;
  if (order.customer_email && String(order.customer_email).includes('@')) {
    const coursesRes = await env.DB.prepare(
      `SELECT id, slug, title FROM courses WHERE user_id = ?1 AND status = 'published' LIMIT 20`
    )
      .bind(order.user_id)
      .all<{ id: string; slug: string; title: string }>();

    const summaryLower = String(order.items_summary || '').toLowerCase();
    const matchedCourse =
      (coursesRes.results || []).find(
        (c) =>
          summaryLower.includes(c.title.toLowerCase()) ||
          summaryLower.includes(c.slug.toLowerCase()) ||
          summaryLower.includes('khóa học') ||
          summaryLower.includes('course')
      ) || null;

    if (matchedCourse) {
      const existingEnroll = await env.DB.prepare(
        `SELECT id FROM course_enrollments WHERE course_id = ?1 AND lower(student_email) = lower(?2)`
      )
        .bind(matchedCourse.id, order.customer_email)
        .first();
      if (!existingEnroll) {
        await env.DB.prepare(
          `INSERT INTO course_enrollments (id, course_id, user_id, student_name, student_email, student_phone, completed_lessons_json, progress_pct, enrolled_at, updated_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, '[]', 0, ?7, ?7)`
        )
          .bind(
            `enr_${randomHex(7)}`,
            matchedCourse.id,
            order.user_id,
            String(order.customer_name || 'Học viên'),
            String(order.customer_email).trim(),
            String(order.customer_phone || ''),
            now
          )
          .run();
      }
      enrolledCourseSlug = matchedCourse.slug;
    }

    // Send payment receipt email via Resend (per-user or global)
    const portalNote = enrolledCourseSlug
      ? `<p>🎓 Tài khoản học viên của bạn đã được kích hoạt tự động! Vào học ngay tại: <a href="${origin}/portal/${enrolledCourseSlug}">${origin}/portal/${enrolledCourseSlug}</a></p>`
      : '';
    await dispatchEmail(env, order.user_id, {
      to: String(order.customer_email),
      subject: `✅ Xác nhận thanh toán thành công — Mã ${order.order_code}`,
      html: `<div style="font-family:sans-serif;line-height:1.6">
        <h2>Thanh toán thành công!</h2>
        <p>Xin chào <strong>${order.customer_name}</strong>,</p>
        <p>Hệ thống đã tự động ghi nhận chuyển khoản cho mã <strong>${order.order_code}</strong> (${order.items_summary}) với số tiền <strong>${Number(order.total_vnd).toLocaleString('vi-VN')}đ</strong>.</p>
        ${portalNote}
        <p>Cảm ơn bạn đã tin tưởng sử dụng dịch vụ!</p>
      </div>`,
    });
  }

  return {
    id: order.id,
    orderCode: order.order_code,
    paymentStatus: 'paid',
    fulfillmentStatus: 'confirmed',
    proposalUpdated,
    enrolledCourseSlug,
  };
}

/**
 * Supports:
 * 1) SePay / Casso / PayOS bank transfer webhook payload: { content / description, transferAmount / amount }
 *    Matches:
 *    - LSPROxxxxxx / LSAGYxxxxxx -> SaaS Billing Orders
 *    - ORDxxxxxx -> E-Commerce Orders (+ Auto-Enroll LMS + Receipt Email)
 *    - HDxxxxxx  -> Proposal Deposit Orders (+ Proposal status='paid' + Receipt Email)
 * 2) Authenticated instant confirmation: { confirmOrderId }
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
  const origin = new URL(request.url).origin;

  // Mode 1: Authenticated user confirming their own billing order
  if (body.confirmOrderId) {
    const user = await getAuthUser(request, env);
    if (!user) return errorJson('Vui lòng đăng nhập', 401);
    if (env.PRODUCTION_BILLING_STRICT === 'true' && user.role !== 'admin') {
      return errorJson(
        'Hệ thống đang ở chế độ đối soát ngân hàng tự động SePay. Vui lòng chuyển khoản đúng mã giao dịch.',
        403
      );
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

    const done = await fulfillBillingOrder(env, row.id, 'vietqr-instant');
    return json({ ok: true, order: done, plan: done?.plan });
  }

  // Mode 2: SePay / Casso / PayOS Automated Bank Webhook
  const authHeader = request.headers.get('authorization') || request.headers.get('x-api-key') || '';
  const incomingKey = authHeader.replace(/^(Apikey|Bearer)\s+/i, '').trim();

  const desc = String(body.content || body.description || '').toUpperCase();
  const paidAmount = Number(body.transferAmount ?? body.amount ?? 0);

  // 2A. Check Commerce Order (ORDxxxxxx) or Proposal Deposit (HDxxxxxx)
  const commerceMatch = desc.match(/\b(ORD|HD)[A-Z0-9]{4,10}\b/);
  if (commerceMatch) {
    const orderCode = commerceMatch[0];
    const isProposalDeposit = orderCode.startsWith('HD');
    const cOrder = await env.DB.prepare(
      `SELECT * FROM commerce_orders WHERE upper(order_code) = ?1 AND payment_status != 'paid' LIMIT 1`
    )
      .bind(orderCode)
      .first<Record<string, any>>();

    if (!cOrder) {
      return json({ ok: true, ignored: true, reason: `Commerce order ${orderCode} not found or already paid` });
    }

    // Verify API key against user's configured sepay_api_key OR global env.SEPAY_API_KEY
    const userCfg = await getUserIntegrations(env, cOrder.user_id);
    const expectedKey = userCfg.sepayApiKey || env.SEPAY_API_KEY || '';
    if (expectedKey && incomingKey !== expectedKey) {
      return errorJson('Invalid SePay webhook API key', 401);
    }

    const requiredVnd = Math.max(0, Number(cOrder.total_vnd || 0));
    if (paidAmount > 0 && paidAmount + 1000 < requiredVnd) {
      return errorJson(`Số tiền chuyển khoản (${paidAmount}) chưa đủ so với đơn hàng (${requiredVnd})`, 400);
    }

    const result = await fulfillCommerceOrProposalOrder(env, cOrder, isProposalDeposit, origin);
    return json({
      ok: true,
      type: isProposalDeposit ? 'proposal-deposit' : 'commerce-order',
      result,
    });
  }

  // 2B. Check SaaS Billing Order (LSPROxxxxxx / LSAGYxxxxxx)
  if (env.SEPAY_API_KEY && incomingKey !== env.SEPAY_API_KEY) {
    return errorJson('Invalid webhook API key', 401);
  }

  const billingMatch = desc.match(/(LSPRO|LSAGY)[A-Z0-9]{6}/);
  if (!billingMatch) {
    return json({ ok: true, ignored: true, reason: 'No matching transfer code (LSPRO/LSAGY/ORD/HD)' });
  }

  const code = billingMatch[0];
  const order = await env.DB.prepare(
    `SELECT id, amount_vnd as amountVnd FROM billing_orders WHERE transfer_code = ?1 AND status = 'pending'`
  )
    .bind(code)
    .first<{ id: string; amountVnd: number }>();

  if (!order) {
    return json({ ok: true, ignored: true, reason: 'Billing order not found or already paid' });
  }
  if (paidAmount > 0 && paidAmount < order.amountVnd) {
    return errorJson('Số tiền chuyển khoản chưa đủ', 400);
  }

  const done = await fulfillBillingOrder(env, order.id, body.gateway || 'sepay-webhook');
  return json({ ok: true, type: 'billing-order', order: done });
};
