import { errorJson, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestPost = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return json({ ok: true, skipped: true });
  try {
    const page = await env.DB.prepare(
      `SELECT id, user_id as userId FROM pages WHERE slug = ?1 AND status = 'published'`
    )
      .bind(params.slug)
      .first<{ id: string; userId: string }>();
    if (!page) return errorJson('Not found', 404);

    const body = (await request.json().catch(() => ({}))) as {
      xPct?: number;
      yPct?: number;
      scrollDepth?: number;
      device?: string;
    };

    const xPct = Math.max(0, Math.min(100, Number(body.xPct ?? 50)));
    const yPct = Math.max(0, Math.min(100, Number(body.yPct ?? 0)));
    const scrollDepth = Math.max(0, Math.min(100, Math.round(Number(body.scrollDepth ?? 0))));
    const device = ['desktop', 'tablet', 'mobile'].includes(body.device || '') ? body.device! : 'desktop';

    await env.DB.prepare(
      `INSERT INTO heatmap_points (id, page_id, user_id, x_pct, y_pct, scroll_depth, device, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
    )
      .bind(`hm_${randomHex(8)}`, page.id, page.userId, xPct, yPct, scrollDepth, device, new Date().toISOString())
      .run();

    return json({ ok: true });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Heatmap track error', 500);
  }
};
