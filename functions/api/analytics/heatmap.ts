import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const url = new URL(request.url);
  const pageId = url.searchParams.get('pageId') || '';

  const stmt = pageId
    ? env.DB.prepare(
        `SELECT x_pct as xPct, y_pct as yPct, scroll_depth as scrollDepth, device
         FROM heatmap_points WHERE user_id = ?1 AND page_id = ?2 ORDER BY created_at DESC LIMIT 300`
      ).bind(user.id, pageId)
    : env.DB.prepare(
        `SELECT x_pct as xPct, y_pct as yPct, scroll_depth as scrollDepth, device
         FROM heatmap_points WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 300`
      ).bind(user.id);

  const { results } = await stmt.all<{
    xPct: number;
    yPct: number;
    scrollDepth: number;
    device: string;
  }>();

  const total = results.length;
  const scrollBuckets = {
    d25: results.filter((r) => r.scrollDepth >= 25).length,
    d50: results.filter((r) => r.scrollDepth >= 50).length,
    d75: results.filter((r) => r.scrollDepth >= 75).length,
    d100: results.filter((r) => r.scrollDepth >= 95).length,
  };

  return json({
    totalPoints: total,
    points: results.slice(0, 150),
    scrollDepth: scrollBuckets,
  });
};
