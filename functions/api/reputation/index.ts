import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

const DEFAULT_SETTINGS = {
  brandName: 'LandingStudio Partner',
  googleReviewUrl: 'https://g.page/r/your-business/review',
  facebookReviewUrl: 'https://facebook.com/yourpage/reviews',
  minPublicRating: 4,
  thankYouMessage: 'Cảm ơn anh/chị đã dành thời gian đánh giá! Mọi góp ý giúp chúng tôi phục vụ tốt hơn mỗi ngày.',
};

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const [revRes, cfgRow] = await Promise.all([
    env.DB.prepare(
      `SELECT id, page_slug as pageSlug, customer_name as customerName, customer_phone as customerPhone,
              rating, comment, routed_to as routedTo, status, ai_reply_draft as aiReplyDraft,
              created_at as createdAt
       FROM reviews WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 200`
    )
      .bind(user.id)
      .all<Record<string, any>>(),
    env.DB.prepare(`SELECT settings_json as settingsJson FROM reputation_settings WHERE user_id = ?1`)
      .bind(user.id)
      .first<{ settingsJson: string }>(),
  ]);

  const settings = cfgRow
    ? JSON.parse(cfgRow.settingsJson || '{}')
    : { ...DEFAULT_SETTINGS, brandName: user.name || DEFAULT_SETTINGS.brandName };

  return json({
    reviews: (revRes.results || []).map((r) => ({ ...r, rating: Number(r.rating || 5) })),
    settings,
    reviewLinkUserId: user.id,
  });
};

export const onRequestPut = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO reputation_settings (user_id, settings_json, updated_at)
     VALUES (?1, ?2, ?3)
     ON CONFLICT(user_id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at`
  )
    .bind(user.id, JSON.stringify(body), now)
    .run();

  return json({ ok: true, settings: body });
};

export const onRequestPatch = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    status?: string;
    generateAiReply?: boolean;
  };
  if (!body.id) return errorJson('Thiếu id đánh giá', 400);

  const existing = await env.DB.prepare('SELECT * FROM reviews WHERE id = ?1 AND user_id = ?2')
    .bind(body.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy đánh giá', 404);

  let aiReply = existing.ai_reply_draft || '';
  if (body.generateAiReply) {
    if (env.AI) {
      try {
        const aiRes = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
          messages: [
            {
              role: 'system',
              content:
                'Bạn là quản lý CSKH chuyên nghiệp. Viết đúng 1 câu trả lời cảm ơn hoặc xin lỗi cầu thị bằng tiếng Việt (2-3 câu) cho đánh giá sau.',
            },
            {
              role: 'user',
              content: `Khách ${existing.customer_name} đánh giá ${existing.rating}/5 sao: "${existing.comment}"`,
            },
          ],
          max_tokens: 180,
        });
        aiReply = String(aiRes?.response || '').trim();
      } catch {
        // fallback
      }
    }
    if (!aiReply) {
      aiReply =
        Number(existing.rating) >= 4
          ? `Cảm ơn anh/chị ${existing.customer_name} đã dành đánh giá ${existing.rating}★ tuyệt vời! Đội ngũ rất vui được đồng hành và luôn sẵn sàng hỗ trợ anh/chị trong những lần tới ạ.`
          : `Chân thành xin lỗi anh/chị ${existing.customer_name} về trải nghiệm chưa trọn vẹn. Quản lý CSKH sẽ liên hệ trực tiếp trong 15 phút tới để khắc phục và gửi quà đền bù cho anh/chị ngay ạ!`;
    }
  }

  await env.DB.prepare(`UPDATE reviews SET status = ?1, ai_reply_draft = ?2 WHERE id = ?3 AND user_id = ?4`)
    .bind(body.status ?? existing.status, aiReply, body.id, user.id)
    .run();

  return json({ ok: true, aiReplyDraft: aiReply });
};
