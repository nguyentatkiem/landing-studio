import { errorJson, json, randomHex, type PagesContext } from '../../../_lib/env';

const DEFAULT_SETTINGS = {
  brandName: 'LandingStudio Partner',
  googleReviewUrl: 'https://g.page/r/your-business/review',
  facebookReviewUrl: 'https://facebook.com/yourpage/reviews',
  minPublicRating: 4,
  thankYouMessage: 'Cảm ơn anh/chị đã gửi đánh giá! Đội ngũ chúng tôi rất trân trọng ý kiến của bạn.',
};

export const onRequestGet = async ({ env, params }: PagesContext<{ userId: string }>) => {
  const uid = String(params.userId || '').trim();
  let settings = DEFAULT_SETTINGS;

  if (env.DB && uid && uid !== 'demo') {
    const row = await env.DB.prepare(
      `SELECT settings_json as settingsJson FROM reputation_settings WHERE user_id = ?1`
    )
      .bind(uid)
      .first<{ settingsJson: string }>();
    if (row) {
      settings = { ...DEFAULT_SETTINGS, ...JSON.parse(row.settingsJson || '{}') };
    } else {
      const user = await env.DB.prepare(`SELECT name FROM users WHERE id = ?1`)
        .bind(uid)
        .first<{ name: string }>();
      if (user?.name) settings = { ...DEFAULT_SETTINGS, brandName: user.name };
    }
  }

  return json({ settings });
};

export const onRequestPost = async ({ request, env, params }: PagesContext<{ userId: string }>) => {
  const uid = String(params.userId || '').trim();
  const body = (await request.json().catch(() => ({}))) as {
    customerName?: string;
    customerPhone?: string;
    rating?: number;
    comment?: string;
  };

  const customerName = String(body.customerName || 'Khách hàng').trim();
  const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating || 5))));
  const comment = String(body.comment || '').trim().slice(0, 1000);

  let settings = DEFAULT_SETTINGS;
  if (env.DB && uid && uid !== 'demo') {
    const row = await env.DB.prepare(
      `SELECT settings_json as settingsJson FROM reputation_settings WHERE user_id = ?1`
    )
      .bind(uid)
      .first<{ settingsJson: string }>();
    if (row) settings = { ...DEFAULT_SETTINGS, ...JSON.parse(row.settingsJson || '{}') };
  }

  const isPositive = rating >= Number(settings.minPublicRating || 4);
  const routedTo = isPositive
    ? settings.googleReviewUrl
      ? 'google'
      : 'facebook'
    : 'internal_feedback';
  const redirectUrl = isPositive
    ? settings.googleReviewUrl || settings.facebookReviewUrl || ''
    : '';

  if (env.DB && uid && uid !== 'demo') {
    await env.DB.prepare(
      `INSERT INTO reviews (id, user_id, page_slug, customer_name, customer_phone, rating, comment, routed_to, status, created_at)
       VALUES (?1, ?2, '', ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
    )
      .bind(
        `rev_${randomHex(7)}`,
        uid,
        customerName,
        String(body.customerPhone || ''),
        rating,
        comment,
        routedTo,
        isPositive ? 'published' : 'internal',
        new Date().toISOString()
      )
      .run();
  }

  return json(
    {
      ok: true,
      routedTo,
      redirectUrl,
      thankYouMessage: settings.thankYouMessage,
    },
    201
  );
};
