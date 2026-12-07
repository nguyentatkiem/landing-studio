import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const res = await env.DB.prepare(
    `SELECT id, share_code as shareCode, name, industry, bundle_summary as bundleSummary,
            installs_count as installsCount, created_at as createdAt
     FROM agency_snapshots WHERE user_id = ?1 ORDER BY created_at DESC`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  return json({
    snapshots: (res.results || []).map((s) => ({
      ...s,
      installsCount: Number(s.installsCount || 0),
    })),
  });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    industry?: string;
    bundleSummary?: string;
    subAccountId?: string;
  };
  const name = String(body.name || '').trim();
  if (!name) return errorJson('Thiếu tên Snapshot', 400);

  const id = `snp_${randomHex(6)}`;
  const shareCode = `SNP-${randomHex(3).toUpperCase()}`;
  const now = new Date().toISOString();
  const industry = String(body.industry || 'Đa ngành');
  const bundleSummary = String(
    body.bundleSummary || 'Landing Pages + Multi-Page Funnel + Pipeline CRM + Email Drip + Workflows'
  );

  await env.DB.prepare(
    `INSERT INTO agency_snapshots (id, user_id, share_code, name, industry, bundle_summary, installs_count, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7)`
  )
    .bind(id, user.id, shareCode, name, industry, bundleSummary, now)
    .run();

  if (body.subAccountId) {
    await env.DB.prepare(
      `UPDATE agency_subaccounts SET snapshot_applied = ?1, updated_at = ?2 WHERE id = ?3 AND agency_user_id = ?4`
    )
      .bind(name, now, body.subAccountId, user.id)
      .run();
  }

  return json(
    {
      snapshot: {
        id,
        shareCode,
        name,
        industry,
        bundleSummary,
        installsCount: 1,
        createdAt: now,
      },
    },
    201
  );
};
