import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  Loader2,
  Lock,
  PlayCircle,
  Printer,
} from 'lucide-react';
import type { CourseDefinition, CourseEnrollment, CourseLesson } from '@landing-studio/core';
import { saasApi } from '../lib/api';

const LOCAL_COURSES_KEY = 'landing-studio-courses-v1';

export const PortalPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [course, setCourse] = useState<CourseDefinition | null>(null);
  const [enrollment, setEnrollment] = useState<CourseEnrollment | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState(() => localStorage.getItem('ls_portal_email') || '');
  const [showCert, setShowCert] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    const savedEmail = localStorage.getItem('ls_portal_email') || '';

    saasApi
      .getPublicPortalCourse(slug, savedEmail || undefined)
      .then((res) => {
        setCourse(res.course);
        setEnrollment(res.enrollment);
        const firstLes = res.course.modules?.[0]?.lessons?.[0];
        if (firstLes) setActiveLessonId(firstLes.id);
      })
      .catch(() => {
        // Local Sandbox fallback
        try {
          const raw = localStorage.getItem(LOCAL_COURSES_KEY);
          const list = raw ? (JSON.parse(raw) as CourseDefinition[]) : [];
          const found = list.find((c) => c.slug === slug);
          if (found) {
            setCourse(found);
            const firstLes = found.modules?.[0]?.lessons?.[0];
            if (firstLes) setActiveLessonId(firstLes.id);
          }
        } catch {
          // ignore
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const allLessons = useMemo<CourseLesson[]>(() => {
    if (!course) return [];
    return course.modules.flatMap((m) => m.lessons || []);
  }, [course]);

  const activeLesson = useMemo(
    () => allLessons.find((l) => l.id === activeLessonId) || allLessons[0] || null,
    [allLessons, activeLessonId]
  );

  const daysSinceEnrolled = useMemo(() => {
    if (!enrollment?.enrolledAt) return 999;
    return Math.floor((Date.now() - new Date(enrollment.enrolledAt).getTime()) / 86400000);
  }, [enrollment]);

  const handleJoinPortal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !studentEmail.includes('@')) return;
    localStorage.setItem('ls_portal_email', studentEmail.trim().toLowerCase());
    try {
      const res = await saasApi.submitPortalAction(slug, {
        action: 'access',
        studentName: studentName.trim() || studentEmail.split('@')[0],
        studentEmail: studentEmail.trim(),
      });
      setEnrollment(res.enrollment);
    } catch {
      // local fallback
      setEnrollment({
        id: `enr_local_${Date.now()}`,
        courseId: course?.id || '',
        studentName: studentName.trim() || studentEmail.split('@')[0],
        studentEmail: studentEmail.trim().toLowerCase(),
        completedLessonIds: [],
        progressPct: 0,
        certificateIssuedAt: null,
        enrolledAt: new Date().toISOString(),
      });
    }
  };

  const handleToggleLesson = async (lessonId: string) => {
    if (!slug || !enrollment) return;
    try {
      const res = await saasApi.submitPortalAction(slug, {
        action: 'toggle_lesson',
        studentEmail: enrollment.studentEmail,
        lessonId,
      });
      setEnrollment(res.enrollment);
    } catch {
      const has = enrollment.completedLessonIds.includes(lessonId);
      const nextIds = has
        ? enrollment.completedLessonIds.filter((x) => x !== lessonId)
        : [...enrollment.completedLessonIds, lessonId];
      const pct = allLessons.length ? Math.round((nextIds.length / allLessons.length) * 100) : 0;
      setEnrollment({
        ...enrollment,
        completedLessonIds: nextIds,
        progressPct: pct,
        certificateIssuedAt: pct === 100 ? new Date().toISOString() : enrollment.certificateIssuedAt,
      });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
        <GraduationCap className="h-12 w-12 text-violet-400" />
        <h1 className="mt-3 text-xl font-black">Không tìm thấy Khóa học / Cổng Thành viên</h1>
        <Link to="/dashboard" className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">
          <ArrowLeft className="h-4 w-4" /> Về Dashboard
        </Link>
      </div>
    );
  }

  if (!enrollment) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-white">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
          {course.coverImage && (
            <img src={course.coverImage} alt={course.title} className="h-44 w-full object-cover" />
          )}
          <form onSubmit={handleJoinPortal} className="p-6">
            <span className="rounded-full bg-violet-500/20 px-2.5 py-1 text-[10px] font-black text-violet-300">
              CỔNG HỌC VIÊN • MEMBERSHIP PORTAL
            </span>
            <h1 className="mt-3 text-xl font-black text-white">{course.title}</h1>
            <p className="mt-1 text-xs text-slate-400">Giảng viên: {course.instructorName}</p>

            <div className="mt-5 space-y-3">
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Họ và tên của bạn (để in lên Chứng chỉ)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-violet-500"
              />
              <input
                required
                type="email"
                value={studentEmail}
                onChange={(e) => setStudentEmail(e.target.value)}
                placeholder="Nhập Email học viên để vào lớp *"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-violet-500"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3 text-xs font-black text-white shadow-lg hover:brightness-110"
              >
                Vào Lớp Học Ngay →
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const isCompleted = activeLesson ? enrollment.completedLessonIds.includes(activeLesson.id) : false;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Portal Header */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/95 px-4 backdrop-blur sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-black text-white">{course.title}</h1>
            <p className="text-[11px] text-slate-400">Học viên: {enrollment.studentName}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden w-40 sm:block">
            <div className="mb-1 flex justify-between text-[10px]">
              <span className="text-slate-400">Tiến độ khóa học</span>
              <strong className="text-emerald-400">{enrollment.progressPct}%</strong>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                style={{ width: `${enrollment.progressPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all"
              />
            </div>
          </div>

          {enrollment.progressPct === 100 && (
            <button
              type="button"
              onClick={() => setShowCert(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-black text-slate-950 shadow hover:bg-amber-400"
            >
              <Award className="h-4 w-4" /> Nhận Chứng Chỉ
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 p-4 lg:grid-cols-12 lg:p-6">
        {/* Curriculum Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          {course.modules.map((mod) => (
            <div key={mod.id} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
              <div className="border-b border-slate-800 bg-slate-950/60 px-4 py-3 text-xs font-black text-violet-300">
                {mod.title}
              </div>
              <div className="divide-y divide-slate-800/70">
                {mod.lessons.map((les) => {
                  const done = enrollment.completedLessonIds.includes(les.id);
                  const active = activeLesson?.id === les.id;
                  const locked = les.dripDay > 0 && daysSinceEnrolled < les.dripDay && !les.isFreePreview;
                  return (
                    <button
                      key={les.id}
                      type="button"
                      disabled={locked}
                      onClick={() => setActiveLessonId(les.id)}
                      className={`flex w-full items-start gap-2.5 p-3.5 text-left text-xs transition ${
                        active ? 'bg-violet-600/20 text-white' : 'text-slate-300 hover:bg-slate-800/50'
                      } disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      {locked ? (
                        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      ) : done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-bold">{les.title}</div>
                        <div className="mt-0.5 flex items-center gap-2 text-[10px] text-slate-500">
                          <span className="inline-flex items-center gap-0.5">
                            <Clock className="h-3 w-3" /> {les.durationMin} phút
                          </span>
                          {locked && <span className="text-amber-400">Mở sau ngày +{les.dripDay}</span>}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        {/* Lesson Video & Content */}
        <main className="lg:col-span-8">
          {activeLesson && (
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
              {activeLesson.videoUrl ? (
                <div className="aspect-video w-full bg-black">
                  <iframe
                    src={activeLesson.videoUrl}
                    title={activeLesson.title}
                    className="h-full w-full border-0"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center bg-slate-950 text-slate-500">
                  <PlayCircle className="h-12 w-12" />
                </div>
              )}

              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-black text-white">{activeLesson.title}</h2>
                  <button
                    type="button"
                    onClick={() => handleToggleLesson(activeLesson.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition ${
                      isCompleted
                        ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                        : 'bg-indigo-600 text-white hover:bg-indigo-500'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isCompleted ? 'Đã hoàn thành bài này' : 'Đánh dấu hoàn thành'}
                  </button>
                </div>

                <div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                  {activeLesson.content}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Printable Certificate Modal */}
      {showCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-3xl border-4 border-amber-400 bg-gradient-to-br from-amber-50 via-white to-amber-50 p-8 text-center text-slate-900 shadow-2xl">
            <Award className="mx-auto h-14 w-14 text-amber-500" />
            <div className="mt-2 text-xs font-black tracking-[0.25em] text-amber-700 uppercase">
              CHỨNG CHỈ HOÀN THÀNH KHÓA HỌC
            </div>
            <h2 className="mt-4 font-serif text-3xl font-black text-slate-900">
              {enrollment.studentName}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Đã hoàn thành xuất sắc 100% chương trình đào tạo:
            </p>
            <div className="mt-2 text-lg font-extrabold text-indigo-700">{course.title}</div>
            <div className="mt-6 flex items-center justify-between border-t border-amber-200 pt-4 text-xs text-slate-500">
              <span>Giảng viên: <strong>{course.instructorName}</strong></span>
              <span>Ngày cấp: {new Date(enrollment.certificateIssuedAt || Date.now()).toLocaleDateString('vi-VN')}</span>
            </div>
            <div className="mt-6 flex justify-center gap-3 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
              >
                <Printer className="h-4 w-4" /> In / Lưu PDF Chứng Chỉ
              </button>
              <button
                type="button"
                onClick={() => setShowCert(false)}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
