import { randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const reqUrl = new URL(request.url);
  const cid = (reqUrl.searchParams.get('cid') || '').trim();
  const eid = (reqUrl.searchParams.get('eid') || '').trim();
  const rawTarget = (reqUrl.searchParams.get('url') || '').trim();

  const safeTarget = /^https?:\/\//i.test(rawTarget) ? rawTarget : `${reqUrl.origin}/`;

  if (cid && env.DB) {
    try {
      const now = new Date().toISOString();
      await Promise.all([
        env.DB.prepare(
          `INSERT INTO email_events (id, campaign_id, recipient_email, event_type, target_url, created_at)
           VALUES (?1, ?2, ?3, 'click', ?4, ?5)`
        )
          .bind(`clk_${randomHex(7)}`, cid, eid, safeTarget.slice(0, 500), now)
          .run(),
        env.DB.prepare(`UPDATE email_campaigns SET click_count = click_count + 1 WHERE id = ?1`)
          .bind(cid)
          .run(),
      ]);
    } catch {
      // non-fatal
    }
  }

  return Response.redirect(safeTarget, 302);
};
