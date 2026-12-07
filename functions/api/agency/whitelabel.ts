import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

const DEFAULT_WL = {
  brandName: 'LandingStudio',
  logoUrl: '',
  primaryColor: '#4f46e5',
  accentColor: '#06b6d4',
  customDashboardDomain: 'landing.takiuni.com',
  supportEmail: 'support@takiuni.com',
  hideLandingStudioBadge: false,
};

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const row = await env.DB.prepare(
    `SELECT settings_json as settingsJson FROM whitelabel_settings WHERE user_id = ?1`
  )
    .bind(user.id)
    .first<{ settingsJson: string }>();

  return json({
    settings: row ? { ...DEFAULT_WL, ...JSON.parse(row.settingsJson || '{}') } : DEFAULT_WL,
  });
};

export const onRequestPut = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO whitelabel_settings (user_id, settings_json, updated_at)
     VALUES (?1, ?2, ?3)
     ON CONFLICT(user_id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at`
  )
    .bind(user.id, JSON.stringify(body), now)
    .run();

  return json({ ok: true, settings: body });
};
