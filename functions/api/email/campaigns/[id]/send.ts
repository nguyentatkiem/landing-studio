import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../../../_lib/env';

function interpolate(text: string, vars: Record<string, string>): string {
  return String(text || '').replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, k) => vars[k] ?? '');
}

export const onRequestPost = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const campaign = await env.DB.prepare('SELECT * FROM email_campaigns WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!campaign) return errorJson('Không tìm thấy chiến dịch Email', 404);

  const body = (await request.json().catch(() => ({}))) as {
    renderedHtml?: string;
    testEmail?: string;
  };

  const origin = new URL(request.url).origin;
  const now = new Date().toISOString();
  const targetTag = String(campaign.target_tag || '').trim().toLowerCase();

  let recipients: Array<{ contactId: string | null; fullName: string; email: string }> = [];

  if (body.testEmail && body.testEmail.includes('@')) {
    recipients = [{ contactId: null, fullName: user.name || 'Test', email: body.testEmail.trim() }];
  } else {
    const contactsRes = await env.DB.prepare(
      `SELECT id, full_name as fullName, email, tags_json as tagsJson
       FROM contacts
       WHERE user_id = ?1 AND email IS NOT NULL AND email != ''
       LIMIT 200`
    )
      .bind(user.id)
      .all<Record<string, any>>();

    for (const c of contactsRes.results || []) {
      const tags = (JSON.parse(c.tagsJson || '[]') as string[]).map((t) => t.toLowerCase());
      if (tags.includes('#unsubscribed')) continue;
      if (targetTag && !tags.includes(targetTag)) continue;
      recipients.push({ contactId: c.id, fullName: c.fullName || 'Quý khách', email: c.email });
    }
  }

  let sentCount = 0;
  const mode = env.RESEND_API_KEY ? 'resend-live' : 'edge-preview';

  for (const r of recipients) {
    const eventToken = `ev_${randomHex(6)}`;
    const vars = { fullName: r.fullName, email: r.email, brand: user.name || 'LandingStudio' };
    const subject = interpolate(campaign.subject, vars);
    const openPixel = `<img src="${origin}/api/email/track/open?cid=${encodeURIComponent(
      campaign.id
    )}&eid=${eventToken}" width="1" height="1" alt="" style="display:block;border:0;" />`;
    const baseHtml = body.renderedHtml
      ? interpolate(body.renderedHtml, vars)
      : `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px"><h2>${subject}</h2><p>Xin chào ${r.fullName},</p><p><a href="${origin}/api/email/track/click?cid=${encodeURIComponent(
          campaign.id
        )}&eid=${eventToken}&url=${encodeURIComponent(origin)}">Xem chi tiết ngay →</a></p><hr/><small><a href="${origin}/api/email/unsubscribe?cid=${encodeURIComponent(
          campaign.id
        )}&email=${encodeURIComponent(r.email)}">Hủy đăng ký nhận email</a></small></div>`;
    const finalHtml = baseHtml.includes('/api/email/track/open') ? baseHtml : `${baseHtml}${openPixel}`;

    if (env.RESEND_API_KEY) {
      try {
        const resp = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            authorization: `Bearer ${env.RESEND_API_KEY}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            from: env.EMAIL_FROM || 'LandingStudio <no-reply@takiuni.com>',
            to: [r.email],
            subject,
            html: finalHtml,
          }),
        });
        if (!resp.ok) continue;
      } catch {
        continue;
      }
    }

    sentCount += 1;
    await env.DB.prepare(
      `INSERT INTO email_events (id, campaign_id, user_id, contact_id, recipient_email, event_type, target_url, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 'sent', '', ?6)`
    )
      .bind(eventToken, campaign.id, user.id, r.contactId, r.email, now)
      .run();

    if (r.contactId) {
      await env.DB.prepare(
        `INSERT INTO contact_activities (id, contact_id, user_id, activity_type, title, detail_json, created_at)
         VALUES (?1, ?2, ?3, 'email_sent', ?4, ?5, ?6)`
      )
        .bind(
          `act_${randomHex(7)}`,
          r.contactId,
          user.id,
          `Gửi Email chiến dịch "${campaign.name}"`,
          JSON.stringify({ campaignId: campaign.id, mode }),
          now
        )
        .run();
    }
  }

  const nextStatus = campaign.type === 'drip' ? 'active' : 'sent';
  await env.DB.prepare(
    `UPDATE email_campaigns
     SET status = ?1, sent_count = sent_count + ?2, last_sent_at = ?3, updated_at = ?3
     WHERE id = ?4 AND user_id = ?5`
  )
    .bind(nextStatus, sentCount, now, campaign.id, user.id)
    .run();

  return json({
    ok: true,
    mode,
    sentCount,
    totalEligible: recipients.length,
    trackingSample: {
      openPixelUrl: `${origin}/api/email/track/open?cid=${encodeURIComponent(campaign.id)}&eid=preview`,
      clickUrl: `${origin}/api/email/track/click?cid=${encodeURIComponent(campaign.id)}&eid=preview&url=${encodeURIComponent(origin)}`,
      unsubscribeUrl: `${origin}/api/email/unsubscribe?cid=${encodeURIComponent(campaign.id)}&email=demo@takiuni.com`,
    },
  });
};
