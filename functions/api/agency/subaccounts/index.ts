import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const res = await env.DB.prepare(
    `SELECT id, name, industry, owner_email as ownerEmail, custom_domain as customDomain,
            logo_url as logoUrl, primary_color as primaryColor, status,
            snapshot_applied as snapshotApplied, created_at as createdAt, updated_at as updatedAt
     FROM agency_subaccounts WHERE agency_user_id = ?1 ORDER BY created_at DESC`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  return json({ subAccounts: res.results || [] });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const name = String(body.name || '').trim();
  const ownerEmail = String(body.ownerEmail || '').trim().toLowerCase();
  if (!name || !ownerEmail) return errorJson('Vui lòng nhập tên Sub-Account và Email chủ sở hữu', 400);

  const id = `sub_${randomHex(6)}`;
  const now = new Date().toISOString();
  const industry = String(body.industry || 'Đa ngành');
  const customDomain = String(body.customDomain || '');
  const primaryColor = String(body.primaryColor || '#4f46e5');
  const snapshotApplied = String(body.snapshotApplied || '');

  await env.DB.prepare(
    `INSERT INTO agency_subaccounts (id, agency_user_id, name, industry, owner_email, custom_domain, logo_url, primary_color, status, snapshot_applied, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'active', ?9, ?10, ?10)`
  )
    .bind(id, user.id, name, industry, ownerEmail, customDomain, String(body.logoUrl || ''), primaryColor, snapshotApplied, now)
    .run();

  return json(
    {
      subAccount: {
        id,
        name,
        industry,
        ownerEmail,
        customDomain,
        logoUrl: String(body.logoUrl || ''),
        primaryColor,
        status: 'active',
        snapshotApplied,
        createdAt: now,
        updatedAt: now,
      },
    },
    201
  );
};
