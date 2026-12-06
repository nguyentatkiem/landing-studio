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
    const body = (await request.json()) as {
      data?: Record<string, string>;
      abTestId?: string | null;
      variant?: 'A' | 'B' | null;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      device?: string;
    };
    const leadData = body.data || {};
    const leadId = `lead_${randomHex(8)}`;
    const now = new Date().toISOString();
    const utmSource = (body.utmSource || 'direct').slice(0, 64);
    const utmCampaign = (body.utmCampaign || '').slice(0, 100);
    const device = ['desktop', 'tablet', 'mobile'].includes(body.device || '') ? body.device! : 'desktop';
    const cfCountry = ((request as unknown as { cf?: { country?: string } }).cf?.country || 'VN').slice(0, 8);

    const enrichedData = body.variant
      ? { ...leadData, _abVariant: `Bản ${body.variant}` }
      : leadData;

    await env.DB.prepare(
      `INSERT INTO leads (id, page_id, user_id, page_name, data_json, status, notes, utm_source, utm_campaign, device, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 'new', '', ?6, ?7, ?8, ?9, ?9)`
    )
      .bind(
        leadId,
        page.id,
        page.userId,
        page.name,
        JSON.stringify(enrichedData),
        utmSource,
        utmCampaign,
        device,
        now
      )
      .run();

    // Also record form_submit event for funnel analytics
    await env.DB.prepare(
      `INSERT INTO page_events (id, page_id, user_id, event_type, utm_source, utm_medium, utm_campaign, device, referrer, country, created_at)
       VALUES (?1, ?2, ?3, 'form_submit', ?4, ?5, ?6, ?7, '', ?8, ?9)`
    )
      .bind(
        `evt_${randomHex(8)}`,
        page.id,
        page.userId,
        utmSource,
        (body.utmMedium || '').slice(0, 64),
        utmCampaign,
        device,
        cfCountry,
        now
      )
      .run();

    // Track A/B conversion counter if visitor came from an active A/B test
    if (body.abTestId && (body.variant === 'A' || body.variant === 'B')) {
      const col = body.variant === 'B' ? 'leads_b' : 'leads_a';
      await env.DB.prepare(`UPDATE ab_tests SET ${col} = ${col} + 1 WHERE id = ?1`)
        .bind(body.abTestId)
        .run();
    }

    const parsedDoc = JSON.parse(page.documentJson || '{}');
    const webhookResults = await dispatchLeadWebhooks(env, {
      pageId: page.id,
      userId: page.userId,
      pageName: page.name,
      slug: page.slug,
      webhooks: parsedDoc?.settings?.webhooks,
      leadData: enrichedData,
    });

    return json({ ok: true, id: leadId, webhooks: webhookResults }, 201);
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi gửi form', 500);
  }
};
