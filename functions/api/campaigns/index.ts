import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const [campRes, pagesRes, leadsRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, name, objective, status, budget_vnd as budgetVnd, goal_leads as goalLeads,
              start_date as startDate, end_date as endDate, utm_campaign as utmCampaign,
              channels_json as channelsJson, page_ids_json as pageIdsJson, notes,
              created_at as createdAt, updated_at as updatedAt
       FROM campaigns WHERE user_id = ?1 ORDER BY updated_at DESC`
    )
      .bind(user.id)
      .all<Record<string, any>>(),
    env.DB.prepare('SELECT id, views FROM pages WHERE user_id = ?1')
      .bind(user.id)
      .all<{ id: string; views: number }>(),
    env.DB.prepare('SELECT page_id as pageId, utm_campaign as utmCampaign, status FROM leads WHERE user_id = ?1')
      .bind(user.id)
      .all<{ pageId: string; utmCampaign: string | null; status: string | null }>(),
  ]);

  const viewsByPage = new Map<string, number>();
  for (const p of pagesRes.results) viewsByPage.set(p.id, p.views || 0);

  const campaigns = campRes.results.map((c) => {
    const pageIds: string[] = JSON.parse(c.pageIdsJson || '[]');
    const channels: string[] = JSON.parse(c.channelsJson || '[]');
    const pageSet = new Set(pageIds);

    const viewsCount = pageIds.reduce((sum, pid) => sum + (viewsByPage.get(pid) || 0), 0);
    const matchedLeads = leadsRes.results.filter(
      (l) =>
        pageSet.has(l.pageId) ||
        (c.utmCampaign && l.utmCampaign && l.utmCampaign.toLowerCase() === String(c.utmCampaign).toLowerCase())
    );
    const wonCount = matchedLeads.filter((l) => l.status === 'won').length;

    return {
      id: c.id,
      name: c.name,
      objective: c.objective,
      status: c.status,
      budgetVnd: Number(c.budgetVnd || 0),
      goalLeads: Number(c.goalLeads || 100),
      startDate: c.startDate || '',
      endDate: c.endDate || '',
      utmCampaign: c.utmCampaign,
      channels,
      pageIds,
      notes: c.notes || '',
      viewsCount,
      leadsCount: matchedLeads.length,
      wonCount,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    };
  });

  return json({ campaigns });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const name = String(body.name || '').trim();
  if (!name) return errorJson('Vui lòng nhập tên chiến dịch', 400);

  const id = String(body.id || `cmp_${randomHex(7)}`);
  const now = new Date().toISOString();
  const utmCampaign = String(
    body.utmCampaign ||
      name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      `camp-${randomHex(2)}`
  ).slice(0, 64);

  const objective = ['leads', 'sales', 'webinar', 'branding'].includes(body.objective)
    ? body.objective
    : 'leads';
  const status = ['active', 'scheduled', 'paused', 'ended'].includes(body.status)
    ? body.status
    : 'active';
  const budgetVnd = Math.max(0, Number(body.budgetVnd || 0));
  const goalLeads = Math.max(1, Number(body.goalLeads || 100));
  const channels = Array.isArray(body.channels) ? body.channels : ['facebook', 'tiktok'];
  const pageIds = Array.isArray(body.pageIds) ? body.pageIds : [];

  await env.DB.prepare(
    `INSERT INTO campaigns (id, user_id, name, objective, status, budget_vnd, goal_leads, start_date, end_date, utm_campaign, channels_json, page_ids_json, notes, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?14)`
  )
    .bind(
      id,
      user.id,
      name,
      objective,
      status,
      budgetVnd,
      goalLeads,
      body.startDate || null,
      body.endDate || null,
      utmCampaign,
      JSON.stringify(channels),
      JSON.stringify(pageIds),
      body.notes || '',
      now
    )
    .run();

  return json(
    {
      campaign: {
        id,
        name,
        objective,
        status,
        budgetVnd,
        goalLeads,
        startDate: body.startDate || '',
        endDate: body.endDate || '',
        utmCampaign,
        channels,
        pageIds,
        notes: body.notes || '',
        viewsCount: 0,
        leadsCount: 0,
        wonCount: 0,
        createdAt: now,
        updatedAt: now,
      },
    },
    201
  );
};
