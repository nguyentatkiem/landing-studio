import {
  createSession,
  errorJson,
  hashPassword,
  json,
  type PagesContext,
} from '../../_lib/env';

export const onRequestPost = async ({ request, env }: PagesContext) => {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !password) {
      return errorJson('Vui lòng nhập đầy đủ email và mật khẩu', 400);
    }

    const user = await env.DB.prepare(
      `SELECT id, email, name, plan, role, password_hash as passwordHash, salt, created_at as createdAt
       FROM users WHERE email = ?1`
    )
      .bind(email)
      .first<{
        id: string;
        email: string;
        name: string;
        plan: string;
        role: string | null;
        passwordHash: string;
        salt: string;
        createdAt: string;
      }>();

    if (!user) {
      return errorJson('Email hoặc mật khẩu không chính xác', 401);
    }

    const candidateHash = await hashPassword(password, user.salt);
    if (candidateHash !== user.passwordHash) {
      return errorJson('Email hoặc mật khẩu không chính xác', 401);
    }

    const token = await createSession(user.id, env);
    return json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        role: user.role === 'admin' ? 'admin' : 'user',
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi đăng nhập', 500);
  }
};
