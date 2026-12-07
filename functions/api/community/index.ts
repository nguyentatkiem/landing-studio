import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 44) || `cong-dong-${randomHex(3)}`
  );
}

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const [grpRes, cntRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, slug, name, description, cover_image as coverImage,
              linked_course_slug as linkedCourseSlug, created_at as createdAt
       FROM community_groups WHERE user_id = ?1 ORDER BY created_at DESC`
    )
      .bind(user.id)
      .all<Record<string, any>>(),
    env.DB.prepare(
      `SELECT group_id as groupId, COUNT(*) as cnt FROM community_posts WHERE user_id = ?1 GROUP BY group_id`
    )
      .bind(user.id)
      .all<{ groupId: string; cnt: number }>(),
  ]);

  const map = new Map<string, number>();
  for (const r of cntRes.results || []) map.set(r.groupId, Number(r.cnt || 0));

  return json({
    groups: (grpRes.results || []).map((g) => ({
      ...g,
      postsCount: map.get(g.id) || 0,
    })),
  });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const name = String(body.name || '').trim();
  if (!name) return errorJson('Vui lòng nhập tên Cộng đồng', 400);

  const id = `grp_${randomHex(6)}`;
  const now = new Date().toISOString();
  let slug = slugify(String(body.slug || name));
  const clash = await env.DB.prepare('SELECT id FROM community_groups WHERE slug = ?1').bind(slug).first();
  if (clash) slug = `${slug}-${randomHex(2)}`;

  const description = String(body.description || 'Nơi kết nối học viên & khách hàng VIP chia sẻ kinh nghiệm thực chiến.');
  const linkedCourseSlug = String(body.linkedCourseSlug || '');

  await env.DB.prepare(
    `INSERT INTO community_groups (id, user_id, slug, name, description, cover_image, linked_course_slug, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
  )
    .bind(
      id,
      user.id,
      slug,
      name,
      description,
      String(body.coverImage || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80'),
      linkedCourseSlug,
      now
    )
    .run();

  // Seed a welcome pinned post
  await env.DB.prepare(
    `INSERT INTO community_posts (id, group_id, user_id, author_name, author_email, category, title, body, likes_count, pinned, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, 'resource', ?6, ?7, 5, 1, ?8)`
  )
    .bind(
      `pst_${randomHex(6)}`,
      id,
      user.id,
      user.name || 'Quản trị viên',
      user.email,
      `👋 Chào mừng bạn đến với cộng đồng ${name}!`,
      'Hãy giới thiệu bản thân, mục tiêu của bạn và đặt bất kỳ câu hỏi nào bên dưới. Tích cực thảo luận để thăng hạng Level 1 → Level 5 và mở khóa tài liệu VIP nhé!',
      now
    )
    .run();

  return json(
    {
      group: {
        id,
        slug,
        name,
        description,
        linkedCourseSlug,
        postsCount: 1,
        createdAt: now,
      },
    },
    201
  );
};

export const onRequestDelete = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return errorJson('Thiếu id', 400);

  await Promise.all([
    env.DB.prepare('DELETE FROM community_posts WHERE group_id = ?1 AND user_id = ?2').bind(id, user.id).run(),
    env.DB.prepare('DELETE FROM community_groups WHERE id = ?1 AND user_id = ?2').bind(id, user.id).run(),
  ]);

  return json({ ok: true });
};
