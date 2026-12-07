import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare(
    `SELECT * FROM opportunities WHERE id = ?1 AND user_id = ?2`
  )
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy cơ hội bán hàng', 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  const nextStatus = body.status ?? existing.status;
  const nextValue = body.valueVnd !== undefined ? Math.max(0, Number(body.valueVnd)) : Number(existing.value_vnd || 0);
  const nextStageId = body.stageId ?? existing.stage_id;

  await env.DB.prepare(
    `UPDATE opportunities
     SET stage_id = ?1, title = ?2, value_vnd = ?3, status = ?4, owner_name = ?5,
         lost_reason = ?6, expected_close_date = ?7, notes = ?8, updated_at = ?9
     WHERE id = ?10 AND user_id = ?11`
  )
    .bind(
      nextStageId,
      body.title ?? existing.title,
      nextValue,
      nextStatus,
      body.ownerName ?? existing.owner_name,
      body.lostReason !== undefined ? body.lostReason : existing.lost_reason,
      body.expectedCloseDate !== undefined ? body.expectedCloseDate : existing.expected_close_date,
      body.notes !== undefined ? body.notes : existing.notes,
      now,
      params.id,
      user.id
    )
    .run();

  // If marked Won for the first time & linked to a contact, increment Contact LTV & lifecycle
  if (existing.contact_id) {
    if (nextStatus === 'won' && existing.status !== 'won') {
      await Promise.all([
        env.DB.prepare(
          `UPDATE contacts SET ltv_vnd = ltv_vnd + ?1, lifecycle = 'customer', last_activity_at = ?2, updated_at = ?2 WHERE id = ?3 AND user_id = ?4`
        )
          .bind(nextValue, now, existing.contact_id, user.id)
          .run(),
        env.DB.prepare(
          `INSERT INTO contact_activities (id, contact_id, user_id, activity_type, title, detail_json, created_at)
           VALUES (?1, ?2, ?3, 'deal_won', ?4, ?5, ?6)`
        )
          .bind(
            `act_${randomHex(7)}`,
            existing.contact_id,
            user.id,
            `🎉 Chốt thắng Deal "${existing.title}" (+${nextValue.toLocaleString('vi-VN')}đ)`,
            JSON.stringify({ opportunityId: params.id, valueVnd: nextValue }),
            now
          )
          .run(),
      ]);
    } else if (nextStatus === 'lost' && existing.status !== 'lost') {
      await env.DB.prepare(
        `INSERT INTO contact_activities (id, contact_id, user_id, activity_type, title, detail_json, created_at)
         VALUES (?1, ?2, ?3, 'deal_lost', ?4, ?5, ?6)`
      )
        .bind(
          `act_${randomHex(7)}`,
          existing.contact_id,
          user.id,
          `Mất Deal "${existing.title}" (${body.lostReason || 'Chưa rõ lý do'})`,
          JSON.stringify({ opportunityId: params.id }),
          now
        )
        .run();
    } else if (nextStageId !== existing.stage_id) {
      await env.DB.prepare(
        `INSERT INTO contact_activities (id, contact_id, user_id, activity_type, title, detail_json, created_at)
         VALUES (?1, ?2, ?3, 'deal_stage', ?4, ?5, ?6)`
      )
        .bind(
          `act_${randomHex(7)}`,
          existing.contact_id,
          user.id,
          `Chuyển giai đoạn Deal "${existing.title}"`,
          JSON.stringify({ opportunityId: params.id, stageId: nextStageId }),
          now
        )
        .run();
    }
  }

  return json({ ok: true, id: params.id, updatedAt: now });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await env.DB.prepare('DELETE FROM opportunities WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
