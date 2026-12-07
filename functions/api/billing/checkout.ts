import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

const PLAN_PRICES: Record<string, { monthly: number; yearlyTotal: number }> = {
  pro: { monthly: 299000, yearlyTotal: 209000 * 12 },
  agency: { monthly: 899000, yearlyTotal: 629000 * 12 },
};

function resolveBank(env: PagesContext['env']) {
  return {
    bankId: env.VIETQR_BANK_ID || 'MB',
    bankName: env.VIETQR_BANK_NAME || 'MB Bank (Quân Đội)',
    accountNo: env.VIETQR_ACCOUNT_NO || '0988886688',
    accountName: env.VIETQR_ACCOUNT_NAME || 'LANDINGSTUDIO SAAS',
  };
}

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);
  const bank = resolveBank(env);

  const [ordersRes, livePagesRes, leadsMonthRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, plan, billing_cycle as billingCycle, amount_vnd as amountVnd, transfer_code as transferCode,
              status, provider, paid_at as paidAt, created_at as createdAt
       FROM billing_orders WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 20`
    )
      .bind(user.id)
      .all(),
    env.DB.prepare(`SELECT COUNT(*) as cnt FROM pages WHERE user_id = ?1 AND status = 'published'`)
      .bind(user.id)
      .first<{ cnt: number }>(),
    env.DB.prepare(
      `SELECT COUNT(*) as cnt FROM leads WHERE user_id = ?1 AND created_at >= ?2`
    )
      .bind(user.id, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .first<{ cnt: number }>(),
  ]);

  return json({
    orders: ordersRes.results,
    usage: {
      livePages: livePagesRes?.cnt || 0,
      leadsLast30Days: leadsMonthRes?.cnt || 0,
    },
    bank,
  });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);
  const bank = resolveBank(env);

  const body = (await request.json().catch(() => ({}))) as {
    plan?: string;
    billingCycle?: 'monthly' | 'yearly';
  };

  const plan = body.plan === 'agency' ? 'agency' : 'pro';
  const billingCycle = body.billingCycle === 'monthly' ? 'monthly' : 'yearly';
  const amountVnd =
    billingCycle === 'yearly' ? PLAN_PRICES[plan].yearlyTotal : PLAN_PRICES[plan].monthly;

  const id = `ord_${randomHex(6)}`;
  const prefix = plan === 'agency' ? 'LSAGY' : 'LSPRO';
  const transferCode = `${prefix}${randomHex(3).toUpperCase()}`;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO billing_orders (id, user_id, plan, billing_cycle, amount_vnd, transfer_code, status, provider, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'pending', 'vietqr', ?7)`
  )
    .bind(id, user.id, plan, billingCycle, amountVnd, transferCode, now)
    .run();

  const qrUrl = `https://img.vietqr.io/image/${bank.bankId}-${bank.accountNo}-compact2.png?amount=${amountVnd}&addInfo=${encodeURIComponent(
    transferCode
  )}&accountName=${encodeURIComponent(bank.accountName)}`;

  return json(
    {
      order: {
        id,
        plan,
        billingCycle,
        amountVnd,
        transferCode,
        status: 'pending',
        provider: 'vietqr',
        createdAt: now,
      },
      qrUrl,
      bank,
    },
    201
  );
};
