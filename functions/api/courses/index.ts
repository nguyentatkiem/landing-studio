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
      .slice(0, 48) || `khoa-hoc-${randomHex(3)}`
  );
}

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const [coursesRes, cntRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, slug, title, subtitle, cover_image as coverImage, instructor_name as instructorName,
              price_vnd as priceVnd, status, modules_json as modulesJson,
              created_at as createdAt, updated_at as updatedAt
       FROM courses WHERE user_id = ?1 ORDER BY updated_at DESC`
    )
      .bind(user.id)
      .all<Record<string, any>>(),
    env.DB.prepare(
      `SELECT course_id as courseId, COUNT(*) as cnt FROM course_enrollments WHERE user_id = ?1 GROUP BY course_id`
    )
      .bind(user.id)
      .all<{ courseId: string; cnt: number }>(),
  ]);

  const cntMap = new Map<string, number>();
  for (const row of cntRes.results || []) cntMap.set(row.courseId, Number(row.cnt || 0));

  const courses = (coursesRes.results || []).map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle || '',
    coverImage: c.coverImage || '',
    instructorName: c.instructorName || 'Giảng viên',
    priceVnd: Number(c.priceVnd || 0),
    status: c.status === 'draft' ? 'draft' : 'published',
    modules: JSON.parse(c.modulesJson || '[]'),
    enrollmentCount: cntMap.get(c.id) || 0,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  }));

  return json({ courses });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const title = String(body.title || '').trim();
  if (!title) return errorJson('Vui lòng nhập tên khóa học', 400);

  const id = String(body.id || `crs_${randomHex(6)}`);
  const now = new Date().toISOString();
  const baseSlug = slugify(String(body.slug || title));
  const subtitle = String(body.subtitle || '');
  const coverImage = String(
    body.coverImage || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80'
  );
  const instructorName = String(body.instructorName || user.name || 'Giảng viên');
  const priceVnd = Math.max(0, Number(body.priceVnd || 0));
  const status = body.status === 'draft' ? 'draft' : 'published';
  const modules = Array.isArray(body.modules) ? body.modules : [];

  const existing = await env.DB.prepare('SELECT id, slug FROM courses WHERE id = ?1 AND user_id = ?2')
    .bind(id, user.id)
    .first<{ id: string; slug: string }>();

  let finalSlug = existing?.slug || baseSlug;
  if (!existing) {
    const clash = await env.DB.prepare('SELECT id FROM courses WHERE slug = ?1').bind(finalSlug).first();
    if (clash) finalSlug = `${baseSlug}-${randomHex(2)}`;
  }

  if (existing) {
    await env.DB.prepare(
      `UPDATE courses
       SET title = ?1, subtitle = ?2, cover_image = ?3, instructor_name = ?4, price_vnd = ?5,
           status = ?6, modules_json = ?7, updated_at = ?8
       WHERE id = ?9 AND user_id = ?10`
    )
      .bind(title, subtitle, coverImage, instructorName, priceVnd, status, JSON.stringify(modules), now, id, user.id)
      .run();
  } else {
    await env.DB.prepare(
      `INSERT INTO courses (id, user_id, slug, title, subtitle, cover_image, instructor_name, price_vnd, status, modules_json, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11)`
    )
      .bind(id, user.id, finalSlug, title, subtitle, coverImage, instructorName, priceVnd, status, JSON.stringify(modules), now)
      .run();
  }

  return json(
    {
      course: {
        id,
        slug: finalSlug,
        title,
        subtitle,
        coverImage,
        instructorName,
        priceVnd,
        status,
        modules,
        enrollmentCount: Number(body.enrollmentCount || 0),
        createdAt: body.createdAt || now,
        updatedAt: now,
      },
    },
    201
  );
};
