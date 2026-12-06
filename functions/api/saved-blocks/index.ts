import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const { results } = await env.DB.prepare(
    `SELECT id, name, category, node_json as nodeJson, created_at as createdAt
     FROM saved_blocks WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 100`
  )
    .bind(user.id)
    .all<{
      id: string;
      name: string;
      category: string;
      nodeJson: string;
      createdAt: string;
    }>();

  return json({
    blocks: results.map((b) => ({
      id: b.id,
      name: b.name,
      category: b.category,
      node: JSON.parse(b.nodeJson),
      createdAt: b.createdAt,
    })),
  });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  try {
    const body = (await request.json()) as { name?: string; category?: string; node?: unknown };
    if (!body.node) return errorJson('Thiếu dữ liệu block', 400);

    const id = `sb_${randomHex(8)}`;
    const name = (body.name || 'Khối đã lưu').slice(0, 80);
    const category = body.category || 'custom';
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO saved_blocks (id, user_id, name, category, node_json, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    )
      .bind(id, user.id, name, category, JSON.stringify(body.node), now)
      .run();

    return json({ block: { id, name, category, node: body.node, createdAt: now } }, 201);
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi lưu block', 500);
  }
};
