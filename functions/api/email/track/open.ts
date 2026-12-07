import { randomHex, type PagesContext } from '../../../_lib/env';

// 1x1 transparent GIF binary
const TRANSPARENT_GIF = new Uint8Array([
  71, 73, 70, 56, 57, 97, 1, 0, 1, 0, 128, 0, 0, 0, 0, 0, 255, 255, 255, 33, 249, 4, 1, 0, 0, 0, 0,
  44, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 68, 1, 0, 59,
]);

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const url = new URL(request.url);
  const cid = (url.searchParams.get('cid') || '').trim();
  const eid = (url.searchParams.get('eid') || '').trim();

  if (cid && env.DB) {
    try {
      const now = new Date().toISOString();
      await Promise.all([
        env.DB.prepare(
          `INSERT INTO email_events (id, campaign_id, recipient_email, event_type, target_url, created_at)
           VALUES (?1, ?2, ?3, 'open', '', ?4)`
        )
          .bind(`opn_${randomHex(7)}`, cid, eid, now)
          .run(),
        env.DB.prepare(`UPDATE email_campaigns SET open_count = open_count + 1 WHERE id = ?1`)
          .bind(cid)
          .run(),
      ]);
    } catch {
      // non-fatal pixel tracking
    }
  }

  return new Response(TRANSPARENT_GIF, {
    status: 200,
    headers: {
      'content-type': 'image/gif',
      'cache-control': 'no-store, no-cache, must-revalidate, max-age=0',
    },
  });
};
