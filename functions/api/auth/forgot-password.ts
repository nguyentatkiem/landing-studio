import { errorJson, hashPassword, json, randomHex, type PagesContext } from '../../_lib/env';

/**
 * Step 1: { email } -> creates a 15-min 6-char reset code in D1
 * Step 2: { email, resetCode, newPassword } -> verifies & updates password
 */
export const onRequestPost = async ({ request, env }: PagesContext) => {
  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    resetCode?: string;
    newPassword?: string;
  };
  const email = (body.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return errorJson('Email không hợp lệ', 400);
  }

  const user = await env.DB.prepare('SELECT id FROM users WHERE email = ?1')
    .bind(email)
    .first<{ id: string }>();
  if (!user) {
    return errorJson('Không tìm thấy tài khoản với email này', 404);
  }

  // Step 2: Complete reset
  if (body.resetCode && body.newPassword) {
    if (body.newPassword.length < 6) {
      return errorJson('Mật khẩu mới cần tối thiểu 6 ký tự', 400);
    }
    const token = body.resetCode.trim().toUpperCase();
    const row = await env.DB.prepare(
      'SELECT token, user_id as userId, expires_at as expiresAt, used FROM password_resets WHERE token = ?1 AND user_id = ?2'
    )
      .bind(token, user.id)
      .first<{ token: string; userId: string; expiresAt: string; used: number }>();

    if (!row || row.used === 1 || new Date(row.expiresAt).getTime() < Date.now()) {
      return errorJson('Mã khôi phục không hợp lệ hoặc đã hết hạn', 400);
    }

    const salt = randomHex(16);
    const hash = await hashPassword(body.newPassword, salt);
    await env.DB.prepare('UPDATE users SET password_hash = ?1, salt = ?2 WHERE id = ?3')
      .bind(hash, salt, user.id)
      .run();
    await env.DB.prepare('UPDATE password_resets SET used = 1 WHERE token = ?1')
      .bind(token)
      .run();

    return json({ ok: true, message: 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.' });
  }

  // Step 1: Issue 6-char recovery code
  const code = randomHex(3).toUpperCase();
  const now = new Date();
  const expires = new Date(now.getTime() + 15 * 60 * 1000);
  await env.DB.prepare(
    `INSERT INTO password_resets (token, user_id, expires_at, used, created_at)
     VALUES (?1, ?2, ?3, 0, ?4)`
  )
    .bind(code, user.id, expires.toISOString(), now.toISOString())
    .run();

  return json({
    ok: true,
    demoResetCode: code,
    message: `Mã khôi phục 15 phút đã được khởi tạo (${code}).`,
  });
};
