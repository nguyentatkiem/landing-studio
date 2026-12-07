import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestPost = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const course = await env.DB.prepare('SELECT id, title FROM courses WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .first<{ id: string; title: string }>();
  if (!course) return errorJson('Không tìm thấy khóa học', 404);

  const body = (await request.json().catch(() => ({}))) as {
    studentName?: string;
    studentEmail?: string;
    studentPhone?: string;
  };
  const studentName = String(body.studentName || '').trim();
  const studentEmail = String(body.studentEmail || '').trim().toLowerCase();
  if (!studentName || !studentEmail.includes('@')) {
    return errorJson('Vui lòng nhập họ tên & Email học viên hợp lệ', 400);
  }

  const existing = await env.DB.prepare(
    `SELECT id FROM course_enrollments WHERE course_id = ?1 AND student_email = ?2 LIMIT 1`
  )
    .bind(course.id, studentEmail)
    .first();
  if (existing) {
    return errorJson('Học viên này đã được cấp quyền vào khóa học rồi!', 409);
  }

  const id = `enr_${randomHex(7)}`;
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO course_enrollments (id, course_id, user_id, student_name, student_email, student_phone, completed_lessons_json, progress_pct, enrolled_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, '[]', 0, ?7, ?7)`
  )
    .bind(id, course.id, user.id, studentName, studentEmail, String(body.studentPhone || ''), now)
    .run();

  return json(
    {
      enrollment: {
        id,
        courseId: course.id,
        studentName,
        studentEmail,
        studentPhone: String(body.studentPhone || ''),
        completedLessonIds: [],
        progressPct: 0,
        certificateIssuedAt: null,
        enrolledAt: now,
      },
    },
    201
  );
};
