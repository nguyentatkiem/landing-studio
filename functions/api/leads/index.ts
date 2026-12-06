import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const { results } = await env.DB.prepare(
    `SELECT id, page_id as pageId, page_name as pageName, data_json as dataJson, created_at as createdAt
     FROM leads WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 200`
  )
    .bind(user.id)
    .all<{
      id: string;
      pageId: string;
      pageName: string;
      dataJson: string;
      createdAt: string;
    }>();

  return json({
    leads: results.map((r) => ({
      id: r.id,
      pageId: r.pageId,
      pageName: r.pageName,
      data: JSON.parse(r.dataJson),
      createdAt: r.createdAt,
    })),
  });
};
