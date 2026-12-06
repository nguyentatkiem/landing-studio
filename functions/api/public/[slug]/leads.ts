import { errorJson, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestPost = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const page = await env.DB.prepare(
    `SELECT id, user_id as userId, name FROM pages WHERE slug = ?1 AND status = 'published'`
  )
    .bind(params.slug)
    .first<{ id: string; userId: string; name: string }>();

  if (!page) return errorJson('Không tìm thấy trang', 404);

  try {
    const body = (await request.json()) as { data?: Record<string, string> };
    const leadId = `lead_${randomHex(8)}`;
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO leads (id, page_id, user_id, page_name, data_json, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    )
      .bind(leadId, page.id, page.userId, page.name, JSON.stringify(body.data || {}), now)
      .run();

    return json({ ok: true, id: leadId }, 201);
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi gửi form', 500);
  }
};
