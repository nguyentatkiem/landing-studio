import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  let aff = await env.DB.prepare(
    `SELECT id, code, commission_rate as commissionRate, total_referrals as totalReferrals, total_earned_vnd as totalEarnedVnd
     FROM affiliates WHERE user_id = ?1`
  )
    .bind(user.id)
    .first<{
      id: string;
      code: string;
      commissionRate: number;
      totalReferrals: number;
      totalEarnedVnd: number;
    }>();

  if (!aff) {
    const id = `aff_${randomHex(6)}`;
    const code = `LS${randomHex(3).toUpperCase()}`;
    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO affiliates (id, user_id, code, commission_rate, total_referrals, total_earned_vnd, created_at)
       VALUES (?1, ?2, ?3, 30, 0, 0, ?4)`
    )
      .bind(id, user.id, code, now)
      .run();
    aff = { id, code, commissionRate: 30, totalReferrals: 0, totalEarnedVnd: 0 };
  }

  const { results } = await env.DB.prepare(
    `SELECT r.id, u.email as referredEmail, u.name as referredName, r.commission_vnd as commissionVnd, r.status, r.created_at as createdAt
     FROM affiliate_referrals r
     LEFT JOIN users u ON u.id = r.referred_user_id
     WHERE r.affiliate_id = ?1
     ORDER BY r.created_at DESC LIMIT 50`
  )
    .bind(aff.id)
    .all();

  return json({
    code: aff.code,
    commissionRate: aff.commissionRate,
    totalReferrals: aff.totalReferrals,
    totalEarnedVnd: aff.totalEarnedVnd,
    referrals: results,
  });
};
