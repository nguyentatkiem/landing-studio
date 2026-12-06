import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

const ALLOWED_ROLES = new Set(['admin', 'editor', 'viewer']);

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const [membersRes, logsRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, member_email as memberEmail, member_name as memberName, role, status, created_at as createdAt
       FROM workspace_members WHERE owner_id = ?1 ORDER BY created_at DESC`
    )
      .bind(user.id)
      .all(),
    env.DB.prepare(
      `SELECT id, action, target_name as targetName, created_at as createdAt
       FROM activity_logs WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 30`
    )
      .bind(user.id)
      .all(),
  ]);

  return json({
    members: membersRes.results,
    logs: logsRes.results,
  });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as {
    memberEmail?: string;
    memberName?: string;
    role?: string;
  };

  const email = (body.memberEmail || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return errorJson('Email thành viên không hợp lệ', 400);
  }
  const name = (body.memberName || email.split('@')[0]).trim().slice(0, 80);
  const role = ALLOWED_ROLES.has(body.role || '') ? body.role! : 'editor';

  const existing = await env.DB.prepare(
    'SELECT id FROM workspace_members WHERE owner_id = ?1 AND member_email = ?2'
  )
    .bind(user.id, email)
    .first();
  if (existing) return errorJson('Thành viên này đã có trong Workspace', 409);

  const id = `mem_${randomHex(8)}`;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO workspace_members (id, owner_id, member_email, member_name, role, status, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, 'active', ?6)`
  )
    .bind(id, user.id, email, name, role, now)
    .run();

  await env.DB.prepare(
    `INSERT INTO activity_logs (id, user_id, action, target_name, created_at)
     VALUES (?1, ?2, 'invite_member', ?3, ?4)`
  )
    .bind(`act_${randomHex(8)}`, user.id, `${name} (${email}) — ${role}`, now)
    .run();

  return json(
    {
      member: {
        id,
        memberEmail: email,
        memberName: name,
        role,
        status: 'active',
        createdAt: now,
      },
    },
    201
  );
};
