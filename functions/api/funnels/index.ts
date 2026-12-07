import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

interface RawFunnelStep {
  id: string;
  pageId: string;
  pageSlug: string;
  pageName: string;
  role: string;
  label: string;
}

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const [funnelsRes, eventsRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, name, description, status, steps_json as stepsJson,
              created_at as createdAt, updated_at as updatedAt
       FROM funnels
       WHERE user_id = ?1
       ORDER BY updated_at DESC`
    )
      .bind(user.id)
      .all<Record<string, any>>(),
    env.DB.prepare(
      `SELECT fe.funnel_id as funnelId, fe.step_id as stepId, fe.event_type as eventType, COUNT(*) as cnt
       FROM funnel_events fe
       INNER JOIN funnels f ON f.id = fe.funnel_id
       WHERE f.user_id = ?1
       GROUP BY fe.funnel_id, fe.step_id, fe.event_type`
    )
      .bind(user.id)
      .all<Record<string, any>>(),
  ]);

  const metricsMap = new Map<string, { views: number; conversions: number }>();
  for (const row of eventsRes.results || []) {
    const key = `${row.funnelId}:${row.stepId}`;
    const cur = metricsMap.get(key) || { views: 0, conversions: 0 };
    if (row.eventType === 'view') cur.views += Number(row.cnt || 0);
    if (row.eventType === 'conversion') cur.conversions += Number(row.cnt || 0);
    metricsMap.set(key, cur);
  }

  const funnels = (funnelsRes.results || []).map((f) => {
    const rawSteps: RawFunnelStep[] = JSON.parse(f.stepsJson || '[]');
    const steps = rawSteps.map((s) => {
      const m = metricsMap.get(`${f.id}:${s.id}`) || { views: 0, conversions: 0 };
      return {
        ...s,
        views: m.views,
        conversions: m.conversions,
      };
    });
    return {
      id: f.id,
      name: f.name,
      description: f.description || '',
      status: f.status === 'draft' ? 'draft' : 'active',
      steps,
      createdAt: f.createdAt,
      updatedAt: f.updatedAt,
    };
  });

  return json({ funnels });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const name = String(body.name || '').trim();
  if (!name) return errorJson('Vui lòng nhập tên Phễu (Funnel)', 400);

  const id = String(body.id || `fnl_${randomHex(7)}`);
  const now = new Date().toISOString();
  const status = body.status === 'draft' ? 'draft' : 'active';
  const description = String(body.description || '');
  const steps = Array.isArray(body.steps) ? body.steps : [];

  const existing = await env.DB.prepare('SELECT id FROM funnels WHERE id = ?1 AND user_id = ?2')
    .bind(id, user.id)
    .first();

  if (existing) {
    await env.DB.prepare(
      `UPDATE funnels
       SET name = ?1, description = ?2, status = ?3, steps_json = ?4, updated_at = ?5
       WHERE id = ?6 AND user_id = ?7`
    )
      .bind(name, description, status, JSON.stringify(steps), now, id, user.id)
      .run();
  } else {
    await env.DB.prepare(
      `INSERT INTO funnels (id, user_id, name, description, status, steps_json, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7)`
    )
      .bind(id, user.id, name, description, status, JSON.stringify(steps), now)
      .run();
  }

  return json(
    {
      funnel: {
        id,
        name,
        description,
        status,
        steps,
        createdAt: body.createdAt || now,
        updatedAt: now,
      },
    },
    201
  );
};
