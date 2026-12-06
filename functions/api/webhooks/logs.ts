import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const { results } = await env.DB.prepare(
    `SELECT id, page_id as pageId, target_type as targetType, status_code as statusCode, ok, error_message as errorMessage, created_at as createdAt
     FROM webhook_logs WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 50`
  )
    .bind(user.id)
    .all<{
      id: string;
      pageId: string;
      targetType: string;
      statusCode: number | null;
      ok: number;
      errorMessage: string | null;
      createdAt: string;
    }>();

  return json({
    logs: results.map((r) => ({
      ...r,
      ok: r.ok === 1,
    })),
  });
};
