import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const enrollmentsRes = await env.DB.prepare(
    `SELECT id, course_id as courseId, student_name as studentName, student_email as studentEmail,
            student_phone as studentPhone, completed_lessons_json as completedJson,
            progress_pct as progressPct, certificate_issued_at as certificateIssuedAt,
            enrolled_at as enrolledAt
     FROM course_enrollments
     WHERE course_id = ?1 AND user_id = ?2
     ORDER BY enrolled_at DESC LIMIT 200`
  )
    .bind(params.id, user.id)
    .all<Record<string, any>>();

  const enrollments = (enrollmentsRes.results || []).map((e) => ({
    id: e.id,
    courseId: e.courseId,
    studentName: e.studentName,
    studentEmail: e.studentEmail,
    studentPhone: e.studentPhone || '',
    completedLessonIds: JSON.parse(e.completedJson || '[]'),
    progressPct: Number(e.progressPct || 0),
    certificateIssuedAt: e.certificateIssuedAt || null,
    enrolledAt: e.enrolledAt,
  }));

  return json({ enrollments });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await Promise.all([
    env.DB.prepare('DELETE FROM course_enrollments WHERE course_id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
    env.DB.prepare('DELETE FROM courses WHERE id = ?1 AND user_id = ?2')
      .bind(params.id, user.id)
      .run(),
  ]);

  return json({ ok: true });
};
