import { errorJson, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestGet = async ({ env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const group = await env.DB.prepare(
    `SELECT id, user_id as userId, slug, name, description, cover_image as coverImage,
            linked_course_slug as linkedCourseSlug, created_at as createdAt
     FROM community_groups WHERE slug = ?1 LIMIT 1`
  )
    .bind(params.slug)
    .first<Record<string, any>>();

  if (!group) return errorJson('Không tìm thấy cộng đồng này', 404);

  const postsRes = await env.DB.prepare(
    `SELECT id, group_id as groupId, author_name as authorName, author_email as authorEmail,
            category, title, body, likes_count as likesCount, pinned, created_at as createdAt
     FROM community_posts WHERE group_id = ?1 ORDER BY pinned DESC, created_at DESC LIMIT 80`
  )
    .bind(group.id)
    .all<Record<string, any>>();

  const posts = postsRes.results || [];
  const commentsRes = await env.DB.prepare(
    `SELECT c.id, c.post_id as postId, c.author_name as authorName, c.author_email as authorEmail,
            c.body, c.created_at as createdAt
     FROM community_comments c
     INNER JOIN community_posts p ON p.id = c.post_id
     WHERE p.group_id = ?1
     ORDER BY c.created_at ASC LIMIT 300`
  )
    .bind(group.id)
    .all<Record<string, any>>();

  const commentsByPost = new Map<string, Array<Record<string, any>>>();
  for (const c of commentsRes.results || []) {
    const arr = commentsByPost.get(c.postId) || [];
    arr.push(c);
    commentsByPost.set(c.postId, arr);
  }

  return json({
    group,
    posts: posts.map((p) => ({
      ...p,
      likesCount: Number(p.likesCount || 0),
      pinned: Boolean(p.pinned),
      comments: commentsByPost.get(p.id) || [],
    })),
  });
};

export const onRequestPost = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const group = await env.DB.prepare('SELECT id, user_id as userId FROM community_groups WHERE slug = ?1 LIMIT 1')
    .bind(params.slug)
    .first<{ id: string; userId: string }>();
  if (!group) return errorJson('Không tìm thấy cộng đồng', 404);

  const body = (await request.json().catch(() => ({}))) as {
    action?: 'create_post' | 'comment' | 'like';
    postId?: string;
    authorName?: string;
    authorEmail?: string;
    category?: string;
    title?: string;
    body?: string;
  };

  const now = new Date().toISOString();

  if (body.action === 'like' && body.postId) {
    await env.DB.prepare('UPDATE community_posts SET likes_count = likes_count + 1 WHERE id = ?1 AND group_id = ?2')
      .bind(body.postId, group.id)
      .run();
    return json({ ok: true });
  }

  if (body.action === 'comment' && body.postId) {
    const text = String(body.body || '').trim();
    const authorName = String(body.authorName || 'Thành viên').trim();
    if (!text) return errorJson('Bình luận không được trống', 400);
    const cid = `cmt_${randomHex(6)}`;
    await env.DB.prepare(
      `INSERT INTO community_comments (id, post_id, author_name, author_email, body, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    )
      .bind(cid, body.postId, authorName, String(body.authorEmail || ''), text.slice(0, 1000), now)
      .run();
    return json(
      {
        comment: {
          id: cid,
          postId: body.postId,
          authorName,
          authorEmail: String(body.authorEmail || ''),
          body: text.slice(0, 1000),
          createdAt: now,
        },
      },
      201
    );
  }

  // Create Post
  const title = String(body.title || '').trim();
  const content = String(body.body || '').trim();
  const authorName = String(body.authorName || 'Thành viên').trim();
  if (!title || !content) return errorJson('Vui lòng nhập tiêu đề và nội dung bài viết', 400);
  const pid = `pst_${randomHex(6)}`;
  const category = ['discussion', 'question', 'win', 'resource'].includes(body.category || '')
    ? body.category!
    : 'discussion';

  await env.DB.prepare(
    `INSERT INTO community_posts (id, group_id, user_id, author_name, author_email, category, title, body, likes_count, pinned, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 1, 0, ?9)`
  )
    .bind(pid, group.id, group.userId, authorName, String(body.authorEmail || ''), category, title.slice(0, 180), content.slice(0, 2500), now)
    .run();

  return json(
    {
      post: {
        id: pid,
        groupId: group.id,
        authorName,
        authorEmail: String(body.authorEmail || ''),
        category,
        title: title.slice(0, 180),
        body: content.slice(0, 2500),
        likesCount: 1,
        pinned: false,
        comments: [],
        createdAt: now,
      },
    },
    201
  );
};
