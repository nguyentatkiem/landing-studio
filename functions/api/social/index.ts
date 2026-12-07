import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const res = await env.DB.prepare(
    `SELECT id, platform, title, content, hashtags, scheduled_date as scheduledDate,
            scheduled_time as scheduledTime, status, source_page_id as sourcePageId,
            created_at as createdAt, updated_at as updatedAt
     FROM social_posts WHERE user_id = ?1 ORDER BY scheduled_date ASC, scheduled_time ASC LIMIT 120`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  return json({ posts: res.results || [] });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const title = String(body.title || '').trim();
  const content = String(body.content || '').trim();
  if (!title || !content) return errorJson('Thiếu tiêu đề hoặc nội dung bài đăng', 400);

  const id = String(body.id || `soc_${randomHex(6)}`);
  const now = new Date().toISOString();
  const platform = ['facebook', 'tiktok', 'zalo', 'linkedin'].includes(body.platform)
    ? body.platform
    : 'facebook';
  const hashtags = String(body.hashtags || '');
  const scheduledDate = String(body.scheduledDate || now.slice(0, 10));
  const scheduledTime = String(body.scheduledTime || '09:00');
  const status = String(body.status || 'scheduled');

  const existing = await env.DB.prepare('SELECT id FROM social_posts WHERE id = ?1 AND user_id = ?2')
    .bind(id, user.id)
    .first();

  if (existing) {
    await env.DB.prepare(
      `UPDATE social_posts
       SET platform = ?1, title = ?2, content = ?3, hashtags = ?4, scheduled_date = ?5,
           scheduled_time = ?6, status = ?7, updated_at = ?8
       WHERE id = ?9 AND user_id = ?10`
    )
      .bind(platform, title, content, hashtags, scheduledDate, scheduledTime, status, now, id, user.id)
      .run();
  } else {
    await env.DB.prepare(
      `INSERT INTO social_posts (id, user_id, platform, title, content, hashtags, scheduled_date, scheduled_time, status, source_page_id, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11)`
    )
      .bind(id, user.id, platform, title, content, hashtags, scheduledDate, scheduledTime, status, String(body.sourcePageId || ''), now)
      .run();
  }

  return json(
    {
      post: {
        id,
        platform,
        title,
        content,
        hashtags,
        scheduledDate,
        scheduledTime,
        status,
        sourcePageId: String(body.sourcePageId || ''),
        createdAt: body.createdAt || now,
        updatedAt: now,
      },
    },
    201
  );
};
