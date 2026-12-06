import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const url = new URL(request.url);
  const daysRaw = Number(url.searchParams.get('days') || '14');
  const days = [7, 14, 30].includes(daysRaw) ? daysRaw : 14;
  const pageIdFilter = url.searchParams.get('pageId') || '';

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  // Build day buckets
  const dayMap = new Map<string, { date: string; views: number; clicks: number; leads: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    dayMap.set(d, { date: d, views: 0, clicks: 0, leads: 0 });
  }

  // Fetch events
  const eventsQuery = pageIdFilter
    ? env.DB.prepare(
        `SELECT event_type as eventType, utm_source as utmSource, device, country, created_at as createdAt
         FROM page_events WHERE user_id = ?1 AND page_id = ?2 AND created_at >= ?3`
      ).bind(user.id, pageIdFilter, since)
    : env.DB.prepare(
        `SELECT event_type as eventType, utm_source as utmSource, device, country, created_at as createdAt
         FROM page_events WHERE user_id = ?1 AND created_at >= ?2`
      ).bind(user.id, since);

  const leadsQuery = pageIdFilter
    ? env.DB.prepare(
        `SELECT page_id as pageId, status, utm_source as utmSource, created_at as createdAt
         FROM leads WHERE user_id = ?1 AND page_id = ?2 AND created_at >= ?3`
      ).bind(user.id, pageIdFilter, since)
    : env.DB.prepare(
        `SELECT page_id as pageId, status, utm_source as utmSource, created_at as createdAt
         FROM leads WHERE user_id = ?1 AND created_at >= ?2`
      ).bind(user.id, since);

  const pagesQuery = env.DB.prepare(
    `SELECT id, name, slug, views FROM pages WHERE user_id = ?1 ORDER BY views DESC LIMIT 12`
  ).bind(user.id);

  const [eventsRes, leadsRes, pagesRes] = await Promise.all([
    eventsQuery.all<{
      eventType: string;
      utmSource: string | null;
      device: string | null;
      country: string | null;
      createdAt: string;
    }>(),
    leadsQuery.all<{
      pageId: string;
      status: string | null;
      utmSource: string | null;
      createdAt: string;
    }>(),
    pagesQuery.all<{ id: string; name: string; slug: string; views: number }>(),
  ]);

  let totalViews = 0;
  let totalClicks = 0;
  const utmMap = new Map<string, { source: string; views: number; leads: number }>();
  const deviceMap = new Map<string, number>();
  const countryMap = new Map<string, number>();

  for (const ev of eventsRes.results) {
    const dayKey = (ev.createdAt || '').slice(0, 10);
    const bucket = dayMap.get(dayKey);
    const source = (ev.utmSource || 'direct').toLowerCase();

    if (ev.eventType === 'pageview') {
      totalViews += 1;
      if (bucket) bucket.views += 1;
      const u = utmMap.get(source) || { source, views: 0, leads: 0 };
      u.views += 1;
      utmMap.set(source, u);

      const dev = ev.device || 'desktop';
      deviceMap.set(dev, (deviceMap.get(dev) || 0) + 1);

      const cty = ev.country || 'VN';
      countryMap.set(cty, (countryMap.get(cty) || 0) + 1);
    } else if (ev.eventType === 'cta_click' || ev.eventType === 'popup_open') {
      totalClicks += 1;
      if (bucket) bucket.clicks += 1;
    }
  }

  let totalLeads = 0;
  let wonLeads = 0;
  const leadsByPage = new Map<string, number>();

  for (const ld of leadsRes.results) {
    totalLeads += 1;
    if (ld.status === 'won') wonLeads += 1;
    leadsByPage.set(ld.pageId, (leadsByPage.get(ld.pageId) || 0) + 1);

    const dayKey = (ld.createdAt || '').slice(0, 10);
    const bucket = dayMap.get(dayKey);
    if (bucket) bucket.leads += 1;

    const source = (ld.utmSource || 'direct').toLowerCase();
    const u = utmMap.get(source) || { source, views: 0, leads: 0 };
    u.leads += 1;
    utmMap.set(source, u);
  }

  // Fallback views sum from pages table if no granular page_events recorded yet
  const pagesViewsSum = pagesRes.results.reduce((s, p) => s + (p.views || 0), 0);
  const effectiveViews = Math.max(totalViews, pageIdFilter ? totalViews : pagesViewsSum);
  const conversionRate =
    effectiveViews > 0 ? Number(((totalLeads / effectiveViews) * 100).toFixed(2)) : 0;

  return json({
    days,
    totals: {
      views: effectiveViews,
      clicks: totalClicks,
      leads: totalLeads,
      wonLeads,
      conversionRate,
    },
    daily: Array.from(dayMap.values()),
    utmSources: Array.from(utmMap.values())
      .sort((a, b) => b.views + b.leads * 5 - (a.views + a.leads * 5))
      .slice(0, 8),
    devices: Array.from(deviceMap.entries()).map(([device, count]) => ({ device, count })),
    countries: Array.from(countryMap.entries())
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
    topPages: pagesRes.results.map((p) => {
      const ldCount = leadsByPage.get(p.id) || 0;
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        views: p.views || 0,
        leads: ldCount,
        cr: p.views > 0 ? Number(((ldCount / p.views) * 100).toFixed(1)) : 0,
      };
    }),
  });
};
