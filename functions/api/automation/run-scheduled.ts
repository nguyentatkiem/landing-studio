import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';
import { dispatchEmail } from '../../_lib/integrations';

export const onRequestPost = async ({ request, env }: PagesContext) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const user = await getAuthUser(request, env);
  const cronHeader = request.headers.get('x-cron-secret') || '';
  const isCron = Boolean(cronHeader && env.CRON_SECRET && cronHeader === env.CRON_SECRET);
  if (!user && !isCron) return errorJson('Vui lòng đăng nhập hoặc cung cấp x-cron-secret', 401);

  const nowDate = new Date();
  const now = nowDate.toISOString();
  const today = now.slice(0, 10);
  const currentTimeHHMM = now.slice(11, 16);
  const tomorrow = new Date(nowDate.getTime() + 86400000).toISOString().slice(0, 10);
  const twoHoursAgo = new Date(nowDate.getTime() - 2 * 3600 * 1000).toISOString();

  // JOB 1: Auto-send 24h Appointment Reminders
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
    if (a.customer_email && String(a.customer_email).includes('@')) {
      await dispatchEmail(env, a.user_id, {
        to: String(a.customer_email),
        subject: `📅 Nhắc lịch hẹn ${a.booking_time} ngày ${a.booking_date} — ${a.service_name}`,
        html: `<p>Xin chào <strong>${a.customer_name}</strong>,</p><p>Nhắc bạn lịch hẹn <strong>${a.service_name}</strong> vào lúc <strong>${a.booking_time}</strong> ngày <strong>${a.booking_date}</strong> cùng <strong>${a.assigned_staff}</strong>.</p>`,
      });
    }
    await env.DB.prepare(`UPDATE appointments SET reminder_sent = 1, updated_at = ?1 WHERE id = ?2`)
      .bind(now, a.id)
      .run();
    remindersSent += 1;
  }

  // JOB 2: Process Active Email Drip Campaigns
  const dripQuery = user
    ? env.DB.prepare(`SELECT * FROM email_campaigns WHERE user_id = ?1 AND type = 'drip' AND status = 'active' LIMIT 20`).bind(user.id)
    : env.DB.prepare(`SELECT * FROM email_campaigns WHERE type = 'drip' AND status = 'active' LIMIT 20`);

  const drips = (await dripQuery.all<Record<string, any>>()).results || [];
  let dripEmailsQueued = 0;

  for (const d of drips) {
    const contactsRes = await env.DB.prepare(
      `SELECT id, full_name as fullName, email FROM contacts WHERE user_id = ?1 AND email IS NOT NULL AND email != '' LIMIT 30`
    )
      .bind(d.user_id)
      .all<{ id: string; fullName: string; email: string }>();
    const recipients = contactsRes.results || [];
    if (recipients.length > 0) {
      dripEmailsQueued += recipients.length;
      await env.DB.prepare(
        `UPDATE email_campaigns SET sent_count = sent_count + ?1, last_sent_at = ?2, updated_at = ?2 WHERE id = ?3`
      )
        .bind(recipients.length, now, d.id)
        .run();
      await env.DB.prepare(
        `INSERT INTO email_events (id, campaign_id, user_id, recipient_email, event_type, target_url, created_at)
         VALUES (?1, ?2, ?3, ?4, 'sent', 'drip-cron', ?5)`
      )
        .bind(`drp_${randomHex(6)}`, d.id, d.user_id, `batch:${recipients.length}`, now)
        .run();
    }
  }

  // JOB 3: Auto-Recover Abandoned Carts (unpaid orders older than 2 hours)
  const abandonedQuery = user
    ? env.DB.prepare(
        `SELECT * FROM commerce_orders
         WHERE user_id = ?1 AND payment_status = 'unpaid' AND abandoned_recovered = 0 AND created_at <= ?2
         LIMIT 30`
      ).bind(user.id, twoHoursAgo)
    : env.DB.prepare(
        `SELECT * FROM commerce_orders
         WHERE payment_status = 'unpaid' AND abandoned_recovered = 0 AND created_at <= ?1
         LIMIT 30`
      ).bind(twoHoursAgo);

  const abandonedOrders = (await abandonedQuery.all<Record<string, any>>()).results || [];
  let abandonedRecovered = 0;

  for (const o of abandonedOrders) {
    if (o.customer_email && String(o.customer_email).includes('@')) {
      await dispatchEmail(env, o.user_id, {
        to: String(o.customer_email),
        subject: `⏳ Đơn hàng ${o.order_code} đang chờ bạn — Tặng thêm ưu đãi 5%!`,
        html: `<p>Xin chào <strong>${o.customer_name}</strong>,</p><p>Đơn hàng <strong>${o.items_summary}</strong> (${Number(o.total_vnd).toLocaleString('vi-VN')}đ) của bạn chưa hoàn tất thanh toán. Chuyển khoản với nội dung <strong>${o.order_code}</strong> hoặc dùng mã <strong>BACK5</strong> để nhận ưu đãi ngay hôm nay!</p>`,
      });
    }
    await env.DB.prepare(
      `UPDATE commerce_orders SET abandoned_recovered = 1, updated_at = ?1 WHERE id = ?2`
    )
      .bind(now, o.id)
      .run();
    abandonedRecovered += 1;
  }

  // JOB 4: Auto-Publish Due Scheduled Social Posts
  const socialQuery = user
    ? env.DB.prepare(
        `SELECT id FROM social_posts
         WHERE user_id = ?1 AND status = 'scheduled'
           AND (scheduled_date < ?2 OR (scheduled_date = ?2 AND scheduled_time <= ?3))
         LIMIT 40`
      ).bind(user.id, today, currentTimeHHMM)
    : env.DB.prepare(
        `SELECT id FROM social_posts
         WHERE status = 'scheduled'
           AND (scheduled_date < ?1 OR (scheduled_date = ?1 AND scheduled_time <= ?2))
         LIMIT 40`
      ).bind(today, currentTimeHHMM);

  const duePosts = (await socialQuery.all<{ id: string }>()).results || [];
  let socialPostsPublished = 0;

  for (const p of duePosts) {
    await env.DB.prepare(
      `UPDATE social_posts SET status = 'published', updated_at = ?1 WHERE id = ?2`
    )
      .bind(now, p.id)
      .run();
    socialPostsPublished += 1;
  }

  return json({
    ok: true,
    trigger: isCron ? 'cloudflare-cron' : 'manual-user',
    remindersSent,
    dripCampaignsProcessed: drips.length,
    dripEmailsQueued,
    abandonedRecovered,
    socialPostsPublished,
    ranAt: now,
  });
};
