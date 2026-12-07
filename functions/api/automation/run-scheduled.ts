import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

export const onRequestPost = async ({ request, env }: PagesContext) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const user = await getAuthUser(request, env);
  const cronHeader = request.headers.get('x-cron-secret') || '';
  const isCron = Boolean(cronHeader && cronHeader === (env as any).CRON_SECRET);
  if (!user && !isCron) return errorJson('Vui lòng đăng nhập hoặc cung cấp x-cron-secret', 401);

  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const now = new Date().toISOString();

  // 1. Auto-send 24h Appointment Reminders
  const aptQuery = user
    ? env.DB.prepare(
        `SELECT * FROM appointments WHERE user_id = ?1 AND reminder_sent = 0 AND status IN ('pending','confirmed') AND booking_date IN (?2, ?3) LIMIT 50`
      ).bind(user.id, today, tomorrow)
    : env.DB.prepare(
        `SELECT * FROM appointments WHERE reminder_sent = 0 AND status IN ('pending','confirmed') AND booking_date IN (?1, ?2) LIMIT 50`
      ).bind(today, tomorrow);

  const apts = (await aptQuery.all<Record<string, any>>()).results || [];
  let remindersSent = 0;

  for (const a of apts) {
    if (env.RESEND_API_KEY && a.customer_email && String(a.customer_email).includes('@')) {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            authorization: `Bearer ${env.RESEND_API_KEY}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            from: env.EMAIL_FROM || 'LandingStudio <no-reply@takiuni.com>',
            to: [a.customer_email],
            subject: `📅 Nhắc lịch hẹn ${a.booking_time} ngày ${a.booking_date} — ${a.service_name}`,
            html: `<p>Xin chào <strong>${a.customer_name}</strong>,</p><p>Nhắc bạn lịch hẹn <strong>${a.service_name}</strong> vào lúc <strong>${a.booking_time}</strong> ngày <strong>${a.booking_date}</strong> cùng <strong>${a.assigned_staff}</strong>.</p>`,
          }),
        });
      } catch {
        // non-fatal
      }
    }
    await env.DB.prepare(`UPDATE appointments SET reminder_sent = 1, updated_at = ?1 WHERE id = ?2`)
      .bind(now, a.id)
      .run();
    remindersSent += 1;
  }

  // 2. Process Active Email Drip Campaigns
  const dripQuery = user
    ? env.DB.prepare(`SELECT * FROM email_campaigns WHERE user_id = ?1 AND type = 'drip' AND status = 'active' LIMIT 20`).bind(user.id)
    : env.DB.prepare(`SELECT * FROM email_campaigns WHERE type = 'drip' AND status = 'active' LIMIT 20`);

  const drips = (await dripQuery.all<Record<string, any>>()).results || [];
  let dripEmailsQueued = 0;

  for (const d of drips) {
    const contactsRes = await env.DB.prepare(
      `SELECT id, email FROM contacts WHERE user_id = ?1 AND email IS NOT NULL AND email != '' LIMIT 30`
    )
      .bind(d.user_id)
      .all<{ id: string; email: string }>();
    const count = (contactsRes.results || []).length;
    if (count > 0) {
      dripEmailsQueued += count;
      await env.DB.prepare(
        `UPDATE email_campaigns SET sent_count = sent_count + ?1, last_sent_at = ?2, updated_at = ?2 WHERE id = ?3`
      )
        .bind(count, now, d.id)
        .run();
      await env.DB.prepare(
        `INSERT INTO email_events (id, campaign_id, user_id, recipient_email, event_type, target_url, created_at)
         VALUES (?1, ?2, ?3, ?4, 'sent', 'drip-cron', ?5)`
      )
        .bind(`drp_${randomHex(6)}`, d.id, d.user_id, `batch:${count}`, now)
        .run();
    }
  }

  return json({
    ok: true,
    remindersSent,
    dripCampaignsProcessed: drips.length,
    dripEmailsQueued,
    ranAt: now,
  });
};
