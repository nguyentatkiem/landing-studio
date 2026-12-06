import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestGet = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const row = await env.DB.prepare(
    `SELECT id, page_id as pageId, name, status, split_ratio as splitRatio,
            variant_b_json as variantBJson, views_a as viewsA, views_b as viewsB,
            leads_a as leadsA, leads_b as leadsB, winner, created_at as createdAt, updated_at as updatedAt
     FROM ab_tests WHERE page_id = ?1 AND user_id = ?2`
  )
    .bind(params.id, user.id)
    .first<{
      id: string;
      pageId: string;
      name: string;
      status: string;
      splitRatio: number;
      variantBJson: string;
      viewsA: number;
      viewsB: number;
      leadsA: number;
      leadsB: number;
      winner: string | null;
      createdAt: string;
      updatedAt: string;
    }>();

  if (!row) return json({ test: null });

  return json({
    test: {
      ...row,
      variantB: JSON.parse(row.variantBJson),
    },
  });
};

export const onRequestPost = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập Cloud D1 để dùng A/B Testing', 401);

  try {
    const body = (await request.json()) as {
      name?: string;
      status?: 'running' | 'paused' | 'completed';
      splitRatio?: number;
      variantB?: Record<string, any>;
      winner?: 'A' | 'B' | null;
      resetStats?: boolean;
      promoteWinnerB?: boolean;
    };

    const now = new Date().toISOString();
    const existing = await env.DB.prepare(
      'SELECT id, variant_b_json as variantBJson FROM ab_tests WHERE page_id = ?1 AND user_id = ?2'
    )
      .bind(params.id, user.id)
      .first<{ id: string; variantBJson: string }>();

    const splitRatio = Math.min(90, Math.max(10, Number(body.splitRatio ?? 50)));
    const status = body.status || 'running';
    const name = (body.name || 'Thử nghiệm A/B Tiêu đề & CTA').slice(0, 100);
    const variantBJson = body.variantB ? JSON.stringify(body.variantB) : existing?.variantBJson;

    if (!variantBJson) {
      return errorJson('Thiếu dữ liệu phiên bản B', 400);
    }

    if (existing) {
      if (body.resetStats) {
        await env.DB.prepare(
          `UPDATE ab_tests SET name = ?1, status = ?2, split_ratio = ?3, variant_b_json = ?4,
           views_a = 0, views_b = 0, leads_a = 0, leads_b = 0, winner = NULL, updated_at = ?5
           WHERE id = ?6`
        )
          .bind(name, status, splitRatio, variantBJson, now, existing.id)
          .run();
      } else {
        await env.DB.prepare(
          `UPDATE ab_tests SET name = ?1, status = ?2, split_ratio = ?3, variant_b_json = ?4,
           winner = ?5, updated_at = ?6 WHERE id = ?7`
        )
          .bind(name, status, splitRatio, variantBJson, body.winner ?? null, now, existing.id)
          .run();
      }
    } else {
      const id = `abt_${randomHex(6)}`;
      await env.DB.prepare(
        `INSERT INTO ab_tests (id, page_id, user_id, name, status, split_ratio, variant_b_json, views_a, views_b, leads_a, leads_b, winner, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 0, 0, 0, 0, NULL, ?8, ?9)`
      )
        .bind(id, params.id, user.id, name, status, splitRatio, variantBJson, now, now)
        .run();
    }

    // If user promotes Variant B as the winning main page
    if (body.promoteWinnerB && body.variantB) {
      await env.DB.prepare(
        `UPDATE pages SET document_json = ?1, updated_at = ?2 WHERE id = ?3 AND user_id = ?4`
      )
        .bind(JSON.stringify({ ...body.variantB, updatedAt: now }), now, params.id, user.id)
        .run();
    }

    const updated = await env.DB.prepare(
      `SELECT id, page_id as pageId, name, status, split_ratio as splitRatio,
              variant_b_json as variantBJson, views_a as viewsA, views_b as viewsB,
              leads_a as leadsA, leads_b as leadsB, winner, created_at as createdAt, updated_at as updatedAt
       FROM ab_tests WHERE page_id = ?1 AND user_id = ?2`
    )
      .bind(params.id, user.id)
      .first<any>();

    return json({
      test: updated ? { ...updated, variantB: JSON.parse(updated.variantBJson) } : null,
    });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi cập nhật A/B Test', 500);
  }
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await env.DB.prepare('DELETE FROM ab_tests WHERE page_id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
