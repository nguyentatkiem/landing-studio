import {
  createSession,
  errorJson,
  hashPassword,
  json,
  randomHex,
  type PagesContext,
} from '../../_lib/env';

export const onRequestPost = async ({ request, env }: PagesContext) => {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      name?: string;
      refCode?: string;
    };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    const name = (body.name || '').trim() || email.split('@')[0];
    const refCode = (body.refCode || '').trim().toUpperCase();

    if (!email || !email.includes('@')) {
      return errorJson('Email không hợp lệ', 400);
    }
    if (password.length < 6) {
      return errorJson('Mật khẩu cần tối thiểu 6 ký tự', 400);
    }

    const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?1')
      .bind(email)
      .first();
    if (existing) {
      return errorJson('Email này đã được đăng ký', 409);
    }

    // First user in database automatically becomes Super Admin
    const countRow = await env.DB.prepare('SELECT COUNT(*) as cnt FROM users').first<{ cnt: number }>();
    const role: 'admin' | 'user' = (countRow?.cnt || 0) === 0 ? 'admin' : 'user';

    let referrerAffiliateId: string | null = null;
    if (refCode) {
      const aff = await env.DB.prepare('SELECT id FROM affiliates WHERE code = ?1')
        .bind(refCode)
        .first<{ id: string }>();
      if (aff) referrerAffiliateId = aff.id;
    }

    const userId = `usr_${randomHex(8)}`;
    const salt = randomHex(16);
    const passwordHash = await hashPassword(password, salt);
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO users (id, email, name, password_hash, salt, plan, role, referred_by, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 'free', ?6, ?7, ?8)`
    )
      .bind(userId, email, name, passwordHash, salt, role, refCode || null, now)
      .run();

    // Auto-create affiliate profile for the new user
    const ownCode = `LS${randomHex(3).toUpperCase()}`;
    try {
      await env.DB.prepare(
        `INSERT INTO affiliates (id, user_id, code, commission_rate, total_referrals, total_earned_vnd, created_at)
         VALUES (?1, ?2, ?3, 30, 0, 0, ?4)`
      )
        .bind(`aff_${randomHex(6)}`, userId, ownCode, now)
        .run();

      if (referrerAffiliateId) {
        await env.DB.prepare(
          'UPDATE affiliates SET total_referrals = total_referrals + 1 WHERE id = ?1'
        )
          .bind(referrerAffiliateId)
          .run();
        await env.DB.prepare(
          `INSERT INTO affiliate_referrals (id, affiliate_id, referred_user_id, commission_vnd, status, created_at)
           VALUES (?1, ?2, ?3, 0, 'signed_up', ?4)`
        )
          .bind(`ref_${randomHex(6)}`, referrerAffiliateId, userId, now)
          .run();
      }
    } catch {
      // ignore if affiliate tables not ready
    }

    const token = await createSession(userId, env);

    return json(
      {
        token,
        user: { id: userId, email, name, plan: 'free', role, createdAt: now },
      },
      201
    );
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi đăng ký tài khoản', 500);
  }
};
