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
    const body = (await request.json()) as { email?: string; password?: string; name?: string };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    const name = (body.name || '').trim() || email.split('@')[0];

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

    const userId = `usr_${randomHex(8)}`;
    const salt = randomHex(16);
    const passwordHash = await hashPassword(password, salt);
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO users (id, email, name, password_hash, salt, plan, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 'pro', ?6)`
    )
      .bind(userId, email, name, passwordHash, salt, now)
      .run();

    const token = await createSession(userId, env);

    return json(
      {
        token,
        user: { id: userId, email, name, plan: 'pro', createdAt: now },
      },
      201
    );
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi đăng ký tài khoản', 500);
  }
};
