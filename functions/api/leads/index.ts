import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const { results } = await env.DB.prepare(
    `SELECT id, page_id as pageId, page_name as pageName, data_json as dataJson,
            status, notes, utm_source as utmSource, utm_campaign as utmCampaign,
            device, created_at as createdAt, updated_at as updatedAt
     FROM leads WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 300`
  )
    .bind(user.id)
    .all<{
      id: string;
      pageId: string;
      pageName: string;
      dataJson: string;
      status: string | null;
      notes: string | null;
      utmSource: string | null;
      utmCampaign: string | null;
      device: string | null;
      createdAt: string;
      updatedAt: string | null;
    }>();

  return json({
    leads: results.map((r) => ({
      id: r.id,
      pageId: r.pageId,
      pageName: r.pageName,
      data: JSON.parse(r.dataJson || '{}'),
      status: r.status || 'new',
      notes: r.notes || '',
      utmSource: r.utmSource || undefined,
      utmCampaign: r.utmCampaign || undefined,
      device: r.device || undefined,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt || r.createdAt,
    })),
  });
};
