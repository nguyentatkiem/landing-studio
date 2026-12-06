import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestGet = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const { results } = await env.DB.prepare(
    `SELECT id, page_id as pageId, label, document_json as documentJson, created_at as createdAt
     FROM page_versions WHERE page_id = ?1 AND user_id = ?2 ORDER BY created_at DESC LIMIT 20`
  )
    .bind(params.id, user.id)
    .all<{
      id: string;
      pageId: string;
      label: string;
      documentJson: string;
      createdAt: string;
    }>();

  return json({
    versions: results.map((r) => ({
      id: r.id,
      pageId: r.pageId,
      label: r.label,
      document: JSON.parse(r.documentJson),
      createdAt: r.createdAt,
    })),
  });
};

export const onRequestPost = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  try {
    const body = (await request.json()) as { label?: string; document?: unknown };
    if (!body.document) return errorJson('Thiếu dữ liệu phiên bản', 400);

    const id = `ver_${randomHex(6)}`;
    const now = new Date().toISOString();
    const label = (body.label || `Snapshot ${new Date().toLocaleString('vi-VN')}`).slice(0, 80);

    await env.DB.prepare(
      `INSERT INTO page_versions (id, page_id, user_id, label, document_json, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    )
      .bind(id, params.id, user.id, label, JSON.stringify(body.document), now)
      .run();

    return json(
      { version: { id, pageId: params.id, label, document: body.document, createdAt: now } },
      201
    );
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi lưu phiên bản', 500);
  }
};
