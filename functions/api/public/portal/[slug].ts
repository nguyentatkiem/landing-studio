import { errorJson, json, randomHex, type PagesContext } from '../../../_lib/env';

function countTotalLessons(modules: Array<{ lessons?: Array<{ id: string }> }>): Set<string> {
  const set = new Set<string>();
  for (const m of modules || []) {
    for (const l of m.lessons || []) {
      if (l?.id) set.add(l.id);
    }
  }
  return set;
}

export const onRequestGet = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa sẵn sàng', 503);

  const course = await env.DB.prepare(
    `SELECT id, user_id as userId, slug, title, subtitle, cover_image as coverImage,
            instructor_name as instructorName, price_vnd as priceVnd, status,
            modules_json as modulesJson, created_at as createdAt, updated_at as updatedAt
     FROM courses WHERE slug = ?1 AND status = 'published'`
  )
    .bind(params.slug)
    .first<Record<string, any>>();

  if (!course) return errorJson('Không tìm thấy khóa học hoặc khóa học chưa xuất bản', 404);

  const email = (new URL(request.url).searchParams.get('email') || '').trim().toLowerCase();
  let enrollment: Record<string, any> | null = null;
  if (email) {
    const row = await env.DB.prepare(
      `SELECT id, student_name as studentName, student_email as studentEmail,
              completed_lessons_json as completedJson, progress_pct as progressPct,
              certificate_issued_at as certificateIssuedAt, enrolled_at as enrolledAt
       FROM course_enrollments WHERE course_id = ?1 AND student_email = ?2 LIMIT 1`
    )
      .bind(course.id, email)
      .first<Record<string, any>>();

    if (row) {
      enrollment = {
        id: row.id,
        courseId: course.id,
        studentName: row.studentName,
        studentEmail: row.studentEmail,
        completedLessonIds: JSON.parse(row.completedJson || '[]'),
        progressPct: Number(row.progressPct || 0),
        certificateIssuedAt: row.certificateIssuedAt || null,
        enrolledAt: row.enrolledAt,
      };
    }
  }

  return json({
    course: {
      id: course.id,
      slug: course.slug,
      title: course.title,
      subtitle: course.subtitle || '',
      coverImage: course.coverImage || '',
      instructorName: course.instructorName || 'Giảng viên',
      priceVnd: Number(course.priceVnd || 0),
      status: course.status,
      modules: JSON.parse(course.modulesJson || '[]'),
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
    },
    enrollment,
  });
};

export const onRequestPost = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa sẵn sàng', 503);

  const course = await env.DB.prepare(
    `SELECT id, user_id as userId, modules_json as modulesJson FROM courses WHERE slug = ?1 AND status = 'published'`
  )
    .bind(params.slug)
    .first<{ id: string; userId: string; modulesJson: string }>();

  if (!course) return errorJson('Không tìm thấy khóa học', 404);

  const body = (await request.json().catch(() => ({}))) as {
    action?: 'access' | 'toggle_lesson';
    studentName?: string;
    studentEmail?: string;
    studentPhone?: string;
    lessonId?: string;
  };

  const email = String(body.studentEmail || '').trim().toLowerCase();
  if (!email.includes('@')) return errorJson('Vui lòng nhập Email hợp lệ', 400);

  const now = new Date().toISOString();
  let enr = await env.DB.prepare(
    `SELECT * FROM course_enrollments WHERE course_id = ?1 AND student_email = ?2 LIMIT 1`
  )
    .bind(course.id, email)
    .first<Record<string, any>>();

  if (!enr) {
    const id = `enr_${randomHex(7)}`;
    const name = String(body.studentName || email.split('@')[0]).trim();
    await env.DB.prepare(
      `INSERT INTO course_enrollments (id, course_id, user_id, student_name, student_email, student_phone, completed_lessons_json, progress_pct, enrolled_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, '[]', 0, ?7, ?7)`
    )
      .bind(id, course.id, course.userId, name, email, String(body.studentPhone || ''), now)
      .run();
    enr = {
      id,
      student_name: name,
      student_email: email,
      completed_lessons_json: '[]',
      progress_pct: 0,
      certificate_issued_at: null,
      enrolled_at: now,
    };
  }

  let completedIds: string[] = JSON.parse(enr.completed_lessons_json || '[]');
  let progressPct = Number(enr.progress_pct || 0);
  let certAt: string | null = enr.certificate_issued_at || null;

  if (body.action === 'toggle_lesson' && body.lessonId) {
    const modules = JSON.parse(course.modulesJson || '[]');
    const validIds = countTotalLessons(modules);
    if (completedIds.includes(body.lessonId)) {
      completedIds = completedIds.filter((id) => id !== body.lessonId);
    } else {
      completedIds = Array.from(new Set([...completedIds, body.lessonId]));
    }
    const validDone = completedIds.filter((id) => validIds.has(id)).length;
    progressPct = validIds.size > 0 ? Math.min(100, Math.round((validDone / validIds.size) * 100)) : 0;
    if (progressPct === 100 && !certAt) certAt = now;

    await env.DB.prepare(
      `UPDATE course_enrollments
       SET completed_lessons_json = ?1, progress_pct = ?2, certificate_issued_at = ?3, updated_at = ?4
       WHERE id = ?5`
    )
      .bind(JSON.stringify(completedIds), progressPct, certAt, now, enr.id)
      .run();
  }

  return json({
    enrollment: {
      id: enr.id,
      courseId: course.id,
      studentName: enr.student_name,
      studentEmail: enr.student_email,
      completedLessonIds: completedIds,
      progressPct,
      certificateIssuedAt: certAt,
      enrolledAt: enr.enrolled_at,
    },
  });
};
