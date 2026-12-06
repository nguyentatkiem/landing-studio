import { errorJson, json, randomHex, type PagesContext } from '../../../_lib/env';
import { dispatchLeadWebhooks } from '../../../_lib/webhooks';

export const onRequestPost = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const page = await env.DB.prepare(
    `SELECT id, user_id as userId, name, slug, document_json as documentJson
     FROM pages WHERE slug = ?1 AND status = 'published'`
  )
    .bind(params.slug)
    .first<{ id: string; userId: string; name: string; slug: string; documentJson: string }>();

  if (!page) return errorJson('Không tìm thấy trang', 404);

  try {
    const body = (await request.json()) as { data?: Record<string, string> };
    const leadData = body.data || {};
    const leadId = `lead_${randomHex(8)}`;
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO leads (id, page_id, user_id, page_name, data_json, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    )
      .bind(leadId, page.id, page.userId, page.name, JSON.stringify(leadData), now)
      .run();

    // Dispatch configured webhooks (Google Sheets / Telegram / Zalo / Custom CRM)
    const parsedDoc = JSON.parse(page.documentJson || '{}');
    const webhookResults = await dispatchLeadWebhooks(env, {
      pageId: page.id,
      userId: page.userId,
      pageName: page.name,
      slug: page.slug,
      webhooks: parsedDoc?.settings?.webhooks,
      leadData,
    });

    return json({ ok: true, id: leadId, webhooks: webhookResults }, 201);
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi gửi form', 500);
  }
};
