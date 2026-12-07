import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';
import { ensureDefaultPipelines } from '../../_lib/crmSync';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await ensureDefaultPipelines(env, user.id);

  const res = await env.DB.prepare(
    `SELECT id, name, description, stages_json as stagesJson, is_default as isDefault,
            created_at as createdAt, updated_at as updatedAt
     FROM pipelines
     WHERE user_id = ?1
     ORDER BY is_default DESC, created_at ASC`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  const pipelines = (res.results || []).map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description || '',
    stages: JSON.parse(p.stagesJson || '[]'),
    isDefault: Boolean(p.isDefault),
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }));

  return json({ pipelines });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const name = String(body.name || '').trim();
  if (!name) return errorJson('Vui lòng nhập tên Pipeline', 400);

  const id = String(body.id || `pipe_${randomHex(6)}`);
  const now = new Date().toISOString();
  const description = String(body.description || '');
  const stages = Array.isArray(body.stages) && body.stages.length > 0
    ? body.stages
    : [
        { id: 'stg_1', name: 'Lead Mới', color: '#0ea5e9', winProbability: 20 },
        { id: 'stg_2', name: 'Đang Tư Vấn', color: '#6366f1', winProbability: 50 },
        { id: 'stg_3', name: 'Chốt Đơn (Won)', color: '#10b981', winProbability: 100 },
      ];
  const isDefault = body.isDefault ? 1 : 0;

  const existing = await env.DB.prepare('SELECT id FROM pipelines WHERE id = ?1 AND user_id = ?2')
    .bind(id, user.id)
    .first();

  if (existing) {
    await env.DB.prepare(
      `UPDATE pipelines SET name = ?1, description = ?2, stages_json = ?3, is_default = ?4, updated_at = ?5
       WHERE id = ?6 AND user_id = ?7`
    )
      .bind(name, description, JSON.stringify(stages), isDefault, now, id, user.id)
      .run();
  } else {
    await env.DB.prepare(
      `INSERT INTO pipelines (id, user_id, name, description, stages_json, is_default, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7)`
    )
      .bind(id, user.id, name, description, JSON.stringify(stages), isDefault, now)
      .run();
  }

  return json(
    {
      pipeline: {
        id,
        name,
        description,
        stages,
        isDefault: Boolean(isDefault),
        createdAt: body.createdAt || now,
        updatedAt: now,
      },
    },
    201
  );
};
