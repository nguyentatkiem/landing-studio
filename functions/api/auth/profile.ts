import { errorJson, getAuthUser, hashPassword, json, randomHex, type PagesContext } from '../../_lib/env';

const ALLOWED_PLANS = new Set(['free', 'pro', 'agency']);

export const onRequestPatch = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    plan?: string;
    currentPassword?: string;
    newPassword?: string;
  };

  if (body.newPassword) {
    if (body.newPassword.length < 6) {
      return errorJson('Mật khẩu mới cần tối thiểu 6 ký tự', 400);
    }
    const row = await env.DB.prepare('SELECT password_hash as hash, salt FROM users WHERE id = ?1')
      .bind(user.id)
      .first<{ hash: string; salt: string }>();
    if (!row) return errorJson('Tài khoản không tồn tại', 404);
    const verifyHash = await hashPassword(body.currentPassword || '', row.salt);
    if (verifyHash !== row.hash) {
      return errorJson('Mật khẩu hiện tại không chính xác', 400);
    }
    const newSalt = randomHex(16);
    const newHash = await hashPassword(body.newPassword, newSalt);
    await env.DB.prepare('UPDATE users SET password_hash = ?1, salt = ?2 WHERE id = ?3')
      .bind(newHash, newSalt, user.id)
      .run();
  }

  const nextName = body.name && body.name.trim().length >= 2 ? body.name.trim().slice(0, 80) : user.name;
  const nextPlan = body.plan && ALLOWED_PLANS.has(body.plan) ? body.plan : user.plan;

  await env.DB.prepare('UPDATE users SET name = ?1, plan = ?2 WHERE id = ?3')
    .bind(nextName, nextPlan, user.id)
    .run();

  return json({
    user: {
      ...user,
      name: nextName,
      plan: nextPlan,
    },
  });
};
