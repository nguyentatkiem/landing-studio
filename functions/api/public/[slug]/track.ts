import { errorJson, json, randomHex, type PagesContext } from '../../../_lib/env';

const ALLOWED_EVENTS = new Set(['pageview', 'cta_click', 'popup_open', 'form_submit', 'spin_win']);

export const onRequestPost = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return json({ ok: true, skipped: true });

  try {
    const page = await env.DB.prepare(
      `SELECT id, user_id as userId FROM pages WHERE slug = ?1 AND status = 'published'`
    )
      .bind(params.slug)
      .first<{ id: string; userId: string }>();

    if (!page) return errorJson('Page not found', 404);

    const body = (await request.json().catch(() => ({}))) as {
      eventType?: string;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      device?: string;
      referrer?: string;
    };

    const eventType = ALLOWED_EVENTS.has(body.eventType || '') ? body.eventType! : 'pageview';
    const device = ['desktop', 'tablet', 'mobile'].includes(body.device || '') ? body.device! : 'desktop';
    const cfCountry = ((request as unknown as { cf?: { country?: string } }).cf?.country || 'VN').slice(0, 8);
    const id = `evt_${randomHex(8)}`;
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO page_events (id, page_id, user_id, event_type, utm_source, utm_medium, utm_campaign, device, referrer, country, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
    )
      .bind(
        id,
        page.id,
        page.userId,
        eventType,
        (body.utmSource || 'direct').slice(0, 64),
        (body.utmMedium || '').slice(0, 64),
        (body.utmCampaign || '').slice(0, 100),
        device,
        (body.referrer || '').slice(0, 200),
        cfCountry,
        now
      )
      .run();

    return json({ ok: true, id });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Track failed', 500);
  }
};
