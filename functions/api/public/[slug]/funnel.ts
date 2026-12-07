import { errorJson, json, randomHex, type PagesContext } from '../../../_lib/env';

interface StoredStep {
  id: string;
  pageId: string;
  pageSlug: string;
  pageName: string;
  role: string;
  label: string;
}

export const onRequestGet = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  const slug = String(params.slug || '').trim();
  if (!slug) return json({ active: false });

  const url = new URL(request.url);
  const requestedFunnelId = url.searchParams.get('funnelId');

  try {
    let candidates: Array<Record<string, any>> = [];
    if (requestedFunnelId) {
      const exact = await env.DB.prepare(
        `SELECT id, name, steps_json as stepsJson FROM funnels WHERE id = ?1 AND status = 'active' LIMIT 1`
      )
        .bind(requestedFunnelId)
        .first<Record<string, any>>();
      if (exact) candidates = [exact];
    }

    if (candidates.length === 0) {
      const res = await env.DB.prepare(
        `SELECT id, name, steps_json as stepsJson
         FROM funnels
         WHERE status = 'active' AND steps_json LIKE ?1
         ORDER BY updated_at DESC
         LIMIT 10`
      )
        .bind(`%"pageSlug":"${slug}"%`)
        .all<Record<string, any>>();
      candidates = res.results || [];
    }

    for (const f of candidates) {
      const steps: StoredStep[] = JSON.parse(f.stepsJson || '[]');
      const idx = steps.findIndex((s) => s.pageSlug === slug);
      if (idx >= 0) {
        return json({
          active: true,
          funnelId: f.id,
          funnelName: f.name,
          stepIndex: idx,
          totalSteps: steps.length,
          currentStep: steps[idx],
          nextStep: idx + 1 < steps.length ? steps[idx + 1] : null,
        });
      }
    }

    return json({ active: false });
  } catch {
    return json({ active: false });
  }
};

export const onRequestPost = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  const slug = String(params.slug || '').trim();
  if (!slug) return errorJson('Thiếu slug', 400);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const funnelId = String(body.funnelId || '').trim();
  const stepId = String(body.stepId || '').trim();
  const eventType = body.eventType === 'conversion' ? 'conversion' : 'view';

  if (!funnelId || !stepId) return errorJson('Thiếu funnelId hoặc stepId', 400);

  try {
    await env.DB.prepare(
      `INSERT INTO funnel_events (id, funnel_id, step_id, page_slug, event_type, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    )
      .bind(`fev_${randomHex(8)}`, funnelId, stepId, slug, eventType, new Date().toISOString())
      .run();
    return json({ ok: true });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi ghi nhận sự kiện phễu', 500);
  }
};
