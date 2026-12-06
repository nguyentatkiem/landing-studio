import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const { results } = await env.DB.prepare(
    `SELECT t.id, t.page_id as pageId, p.name as pageName, p.slug as pageSlug,
            t.name, t.status, t.split_ratio as splitRatio, t.variant_b_json as variantBJson,
            t.views_a as viewsA, t.views_b as viewsB, t.leads_a as leadsA, t.leads_b as leadsB,
            t.winner, t.created_at as createdAt, t.updated_at as updatedAt
     FROM ab_tests t
     LEFT JOIN pages p ON p.id = t.page_id
     WHERE t.user_id = ?1
     ORDER BY t.updated_at DESC`
  )
    .bind(user.id)
    .all<{
      id: string;
      pageId: string;
      pageName: string | null;
      pageSlug: string | null;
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

  return json({
    tests: results.map((r) => ({
      id: r.id,
      pageId: r.pageId,
      pageName: r.pageName || 'Landing Page',
      pageSlug: r.pageSlug || '',
      name: r.name,
      status: r.status,
      splitRatio: r.splitRatio,
      variantB: JSON.parse(r.variantBJson),
      viewsA: r.viewsA,
      viewsB: r.viewsB,
      leadsA: r.leadsA,
      leadsB: r.leadsB,
      winner: r.winner,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    })),
  });
};
