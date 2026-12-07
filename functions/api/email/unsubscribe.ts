import { randomHex, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const url = new URL(request.url);
  const cid = (url.searchParams.get('cid') || '').trim();
  const email = (url.searchParams.get('email') || '').trim().toLowerCase();

  if (env.DB) {
    try {
      const now = new Date().toISOString();
      if (cid) {
        await Promise.all([
          env.DB.prepare(
            `INSERT INTO email_events (id, campaign_id, recipient_email, event_type, target_url, created_at)
             VALUES (?1, ?2, ?3, 'unsubscribe', '', ?4)`
          )
            .bind(`uns_${randomHex(7)}`, cid, email, now)
            .run(),
          env.DB.prepare(`UPDATE email_campaigns SET unsub_count = unsub_count + 1 WHERE id = ?1`)
            .bind(cid)
            .run(),
        ]);
      }

      if (email) {
        const contact = await env.DB.prepare(
          `SELECT id, tags_json as tagsJson FROM contacts WHERE email = ?1 LIMIT 1`
        )
          .bind(email)
          .first<{ id: string; tagsJson: string }>();
        if (contact) {
          const tags = Array.from(new Set([...(JSON.parse(contact.tagsJson || '[]') as string[]), '#Unsubscribed']));
          await env.DB.prepare(
            `UPDATE contacts SET tags_json = ?1, lifecycle = 'unsubscribed', updated_at = ?2 WHERE id = ?3`
          )
            .bind(JSON.stringify(tags), now, contact.id)
            .run();
        }
      }
    } catch {
      // non-fatal
    }
  }

  return new Response(
    `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Đã hủy nhận email</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;font-family:system-ui,sans-serif;color:#f8fafc;padding:20px;">
  <div style="max-width:440px;background:#1e293b;border:1px solid #334155;border-radius:20px;padding:32px;text-align:center;">
    <div style="font-size:40px;margin-bottom:12px;">✅</div>
    <h1 style="margin:0;font-size:20px;font-weight:800;">Đã hủy đăng ký nhận Email</h1>
    <p style="margin:12px 0 0;font-size:14px;color:#cbd5e1;line-height:1.6;">
      Địa chỉ <strong>${email || 'của bạn'}</strong> đã được gỡ khỏi danh sách nhận bản tin tự động. Bạn sẽ không nhận thêm email quảng bá từ chiến dịch này nữa.
    </p>
  </div>
</body></html>`,
    { status: 200, headers: { 'content-type': 'text/html;charset=UTF-8' } }
  );
};
