import { errorJson, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const row = await env.DB.prepare(
    `SELECT id, name, slug, status, document_json as documentJson, views
     FROM pages WHERE slug = ?1 AND status = 'published'`
  )
    .bind(params.slug)
    .first<{
      id: string;
      name: string;
      slug: string;
      status: string;
      documentJson: string;
      views: number;
    }>();

  if (!row) return errorJson('Trang chưa xuất bản hoặc không tồn tại', 404);

  await env.DB.prepare('UPDATE pages SET views = views + 1 WHERE id = ?1').bind(row.id).run();

  // Check if an active A/B Test exists for this page
  const abTest = await env.DB.prepare(
    `SELECT id, split_ratio as splitRatio, variant_b_json as variantBJson
     FROM ab_tests WHERE page_id = ?1 AND status = 'running'`
  )
    .bind(row.id)
    .first<{ id: string; splitRatio: number; variantBJson: string }>();

  const url = new URL(request.url);
  const forcedVariant = url.searchParams.get('variant')?.toUpperCase();

  if (abTest) {
    const pickB =
      forcedVariant === 'B'
        ? true
        : forcedVariant === 'A'
        ? false
        : Math.random() * 100 < (abTest.splitRatio || 50);

    const variant = pickB ? 'B' : 'A';
    const col = pickB ? 'views_b' : 'views_a';
    await env.DB.prepare(`UPDATE ab_tests SET ${col} = ${col} + 1 WHERE id = ?1`)
      .bind(abTest.id)
      .run();

    const doc = pickB ? JSON.parse(abTest.variantBJson) : JSON.parse(row.documentJson);
    return json({
      page: { ...doc, id: row.id, slug: row.slug, views: row.views + 1 },
      abTestId: abTest.id,
      variant,
    });
  }

  return json({
    page: {
      ...JSON.parse(row.documentJson),
      views: row.views + 1,
    },
    abTestId: null,
    variant: null,
  });
};
