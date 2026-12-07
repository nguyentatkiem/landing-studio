import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const [wfRes, runsRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, name, description, enabled, trigger_type as triggerType,
              trigger_page_id as triggerPageId, nodes_json as nodesJson,
              runs_count as runsCount, last_run_at as lastRunAt,
              created_at as createdAt, updated_at as updatedAt
       FROM workflows WHERE user_id = ?1 ORDER BY updated_at DESC`
    )
      .bind(user.id)
      .all<Record<string, any>>(),
    env.DB.prepare(
      `SELECT r.id, r.workflow_id as workflowId, w.name as workflowName,
              r.trigger_event as triggerEvent, r.status, r.steps_log_json as stepsLogJson,
              r.created_at as createdAt
       FROM workflow_runs r
       LEFT JOIN workflows w ON w.id = r.workflow_id
       WHERE r.user_id = ?1 ORDER BY r.created_at DESC LIMIT 30`
    )
      .bind(user.id)
      .all<Record<string, any>>(),
  ]);

  return json({
    workflows: wfRes.results.map((w) => ({
      id: w.id,
      name: w.name,
      description: w.description || '',
      enabled: Boolean(w.enabled),
      triggerType: w.triggerType,
      triggerPageId: w.triggerPageId || '',
      nodes: JSON.parse(w.nodesJson || '[]'),
      runsCount: Number(w.runsCount || 0),
      lastRunAt: w.lastRunAt || null,
      createdAt: w.createdAt,
      updatedAt: w.updatedAt,
    })),
    runs: runsRes.results.map((r) => ({
      id: r.id,
      workflowId: r.workflowId,
      workflowName: r.workflowName || 'Workflow',
      triggerEvent: r.triggerEvent,
      status: r.status,
      stepsLog: JSON.parse(r.stepsLogJson || '[]'),
      createdAt: r.createdAt,
    })),
  });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const name = String(body.name || '').trim();
  if (!name) return errorJson('Vui lòng nhập tên Workflow', 400);

  const id = String(body.id || `wf_${randomHex(7)}`);
  const now = new Date().toISOString();
  const enabled = body.enabled === false ? 0 : 1;
  const triggerType = body.triggerType || 'lead_submitted';
  const triggerPageId = body.triggerPageId || null;
  const nodes = Array.isArray(body.nodes) ? body.nodes : [];

  const existing = await env.DB.prepare('SELECT id FROM workflows WHERE id = ?1 AND user_id = ?2')
    .bind(id, user.id)
    .first();

  if (existing) {
    await env.DB.prepare(
      `UPDATE workflows
       SET name = ?1, description = ?2, enabled = ?3, trigger_type = ?4, trigger_page_id = ?5, nodes_json = ?6, updated_at = ?7
       WHERE id = ?8 AND user_id = ?9`
    )
      .bind(name, body.description || '', enabled, triggerType, triggerPageId, JSON.stringify(nodes), now, id, user.id)
      .run();
  } else {
    await env.DB.prepare(
      `INSERT INTO workflows (id, user_id, name, description, enabled, trigger_type, trigger_page_id, nodes_json, runs_count, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 0, ?9, ?9)`
    )
      .bind(id, user.id, name, body.description || '', enabled, triggerType, triggerPageId, JSON.stringify(nodes), now)
      .run();
  }

  return json(
    {
      workflow: {
        id,
        name,
        description: body.description || '',
        enabled: Boolean(enabled),
        triggerType,
        triggerPageId: triggerPageId || '',
        nodes,
        runsCount: Number(body.runsCount || 0),
        lastRunAt: body.lastRunAt || null,
        createdAt: body.createdAt || now,
        updatedAt: now,
      },
    },
    201
  );
};
