import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  // Allow access if user is admin OR if no admin exists yet (promote current user as first admin)
  const adminCount = await env.DB.prepare(`SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'`)
    .first<{ cnt: number }>();
  let isAdmin = user.role === 'admin';
  if (!isAdmin && (adminCount?.cnt || 0) === 0) {
    await env.DB.prepare(`UPDATE users SET role = 'admin' WHERE id = ?1`).bind(user.id).run();
    isAdmin = true;
  }
  if (!isAdmin) return errorJson('Chỉ Super Admin mới có quyền truy cập', 403);

  const [usersRes, pagesCount, livePagesCount, leadsCount, ordersRes, revenueRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, email, name, plan, role, referred_by as referredBy, created_at as createdAt
       FROM users ORDER BY created_at DESC LIMIT 100`
    ).all(),
    env.DB.prepare('SELECT COUNT(*) as cnt FROM pages').first<{ cnt: number }>(),
    env.DB.prepare(`SELECT COUNT(*) as cnt FROM pages WHERE status = 'published'`).first<{ cnt: number }>(),
    env.DB.prepare('SELECT COUNT(*) as cnt FROM leads').first<{ cnt: number }>(),
    env.DB.prepare(
      `SELECT o.id, o.user_id as userId, u.email as userEmail, o.plan, o.billing_cycle as billingCycle,
              o.amount_vnd as amountVnd, o.transfer_code as transferCode, o.status, o.created_at as createdAt
       FROM billing_orders o
       LEFT JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC LIMIT 50`
    ).all(),
    env.DB.prepare(
      `SELECT COALESCE(SUM(amount_vnd), 0) as totalRevenue FROM billing_orders WHERE status = 'paid'`
    ).first<{ totalRevenue: number }>(),
  ]);

  return json({
    kpis: {
      totalUsers: usersRes.results.length,
      totalPages: pagesCount?.cnt || 0,
      livePages: livePagesCount?.cnt || 0,
      totalLeads: leadsCount?.cnt || 0,
      totalRevenueVnd: revenueRes?.totalRevenue || 0,
    },
    users: usersRes.results,
    orders: ordersRes.results,
  });
};

export const onRequestPatch = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user || user.role !== 'admin') return errorJson('Không có quyền Super Admin', 403);

  const body = (await request.json().catch(() => ({}))) as {
    targetUserId?: string;
    plan?: string;
    role?: string;
    approveOrderId?: string;
  };

  if (body.approveOrderId) {
    const order = await env.DB.prepare(
      'SELECT id, user_id as userId, plan FROM billing_orders WHERE id = ?1'
    )
      .bind(body.approveOrderId)
      .first<{ id: string; userId: string; plan: string }>();
    if (!order) return errorJson('Không tìm thấy đơn hàng', 404);
    await env.DB.prepare(
      `UPDATE billing_orders SET status = 'paid', paid_at = ?1 WHERE id = ?2`
    )
      .bind(new Date().toISOString(), order.id)
      .run();
    await env.DB.prepare('UPDATE users SET plan = ?1 WHERE id = ?2')
      .bind(order.plan, order.userId)
      .run();
    return json({ ok: true });
  }

  if (body.targetUserId) {
    if (body.plan && ['free', 'pro', 'agency'].includes(body.plan)) {
      await env.DB.prepare('UPDATE users SET plan = ?1 WHERE id = ?2')
        .bind(body.plan, body.targetUserId)
        .run();
    }
    if (body.role && ['user', 'admin'].includes(body.role)) {
      await env.DB.prepare('UPDATE users SET role = ?1 WHERE id = ?2')
        .bind(body.role, body.targetUserId)
        .run();
    }
    return json({ ok: true });
  }

  return errorJson('Thiếu tham số cập nhật', 400);
};
