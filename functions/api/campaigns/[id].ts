import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare(
    'SELECT * FROM campaigns WHERE id = ?1 AND user_id = ?2'
  )
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy chiến dịch', 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE campaigns
     SET name = ?1, objective = ?2, status = ?3, budget_vnd = ?4, goal_leads = ?5,
         start_date = ?6, end_date = ?7, utm_campaign = ?8, channels_json = ?9,
         page_ids_json = ?10, notes = ?11, updated_at = ?12
     WHERE id = ?13 AND user_id = ?14`
  )
    .bind(
      body.name ?? existing.name,
      body.objective ?? existing.objective,
      body.status ?? existing.status,
      body.budgetVnd !== undefined ? Number(body.budgetVnd) : existing.budget_vnd,
      body.goalLeads !== undefined ? Number(body.goalLeads) : existing.goal_leads,
      body.startDate !== undefined ? body.startDate : existing.start_date,
      body.endDate !== undefined ? body.endDate : existing.end_date,
      body.utmCampaign ?? existing.utm_campaign,
      body.channels !== undefined ? JSON.stringify(body.channels) : existing.channels_json,
      body.pageIds !== undefined ? JSON.stringify(body.pageIds) : existing.page_ids_json,
      body.notes !== undefined ? body.notes : existing.notes,
      now,
      params.id,
      user.id
    )
    .run();

  return json({ ok: true, id: params.id, updatedAt: now });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await env.DB.prepare('DELETE FROM campaigns WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
