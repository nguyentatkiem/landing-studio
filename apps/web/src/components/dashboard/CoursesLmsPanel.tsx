import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  GraduationCap,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import {
  buildSampleCourseModules,
  useWorkspaceStore,
  type CourseDefinition,
  type CourseEnrollment,
  type CourseModule,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const LOCAL_COURSES_KEY = 'landing-studio-courses-v1';

function loadLocalCourses(): CourseDefinition[] {
  try {
    const raw = localStorage.getItem(LOCAL_COURSES_KEY);
    return raw ? (JSON.parse(raw) as CourseDefinition[]) : [];
  } catch {
    return [];
  }
}

export const CoursesLmsPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const user = useWorkspaceStore((s) => s.user);

  const [courses, setCourses] = useState<CourseDefinition[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // New student enroll form
  const [studentForm, setStudentForm] = useState({ name: '', email: '', phone: '' });

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3600);
  };

  useEffect(() => {
    if (!token) {
      let local = loadLocalCourses();
      if (local.length === 0) {
        const now = new Date().toISOString();
        local = [
          {
            id: 'crs_demo_1',
            slug: 'pheu-ban-hang-x3',
            title: 'Làm Chủ Phễu Bán Hàng & Tự Động Hóa CRM 2026',
            subtitle: 'Từ 0 đến hệ thống chốt đơn tự động 24/7 trên LandingStudio',
            coverImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80',
            instructorName: user?.name || 'Chuyên gia TakiUni',
            priceVnd: 1990000,
            status: 'published',
            modules: buildSampleCourseModules(),
            enrollmentCount: 2,
            createdAt: now,
            updatedAt: now,
          },
        ];
        localStorage.setItem(LOCAL_COURSES_KEY, JSON.stringify(local));
      }
      setCourses(local);
      setSelectedId(local[0]?.id || null);
      return;
    }

    setLoading(true);
    saasApi
      .listCourses()
      .then((res) => {
        setCourses(res.courses);
        if (res.courses[0]) setSelectedId(res.courses[0].id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const activeCourse = courses.find((c) => c.id === selectedId) || null;

  useEffect(() => {
    if (!activeCourse) {
      setEnrollments([]);
      return;
    }
    if (!token) {
      setEnrollments([
        {
          id: 'enr_demo_1',
          courseId: activeCourse.id,
          studentName: 'Nguyễn Minh Anh',
          studentEmail: 'minhanh@example.com',
          studentPhone: '0912888999',
          completedLessonIds: ['les_1_1', 'les_1_2'],
          progressPct: 50,
          certificateIssuedAt: null,
          enrolledAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: 'enr_demo_2',
          courseId: activeCourse.id,
          studentName: 'Trần Quốc Bảo',
          studentEmail: 'quocbao@example.com',
          studentPhone: '0987654321',
          completedLessonIds: ['les_1_1', 'les_1_2', 'les_2_1', 'les_2_2'],
          progressPct: 100,
          certificateIssuedAt: new Date().toISOString(),
          enrolledAt: new Date(Date.now() - 3 * 86400000).toISOString(),
        },
      ]);
      return;
    }

    saasApi
      .listCourseEnrollments(activeCourse.id)
      .then((res) => setEnrollments(res.enrollments))
      .catch(() => {});
  }, [activeCourse?.id, token]);

  const persistLocal = (next: CourseDefinition[]) => {
    setCourses(next);
    if (!token) localStorage.setItem(LOCAL_COURSES_KEY, JSON.stringify(next));
  };

  const handleCreateSampleCourse = async () => {
    const title = window.prompt('Nhập tên khóa học / sản phẩm số mới:', 'Khóa Học Thực Chiến Marketing Automation');
    if (!title || !title.trim()) return;
    const now = new Date().toISOString();
    const draft: Partial<CourseDefinition> = {
      title: title.trim(),
      subtitle: 'Học trực tuyến qua video, tài liệu PDF & nhận chứng chỉ tự động',
      instructorName: user?.name || 'Giảng viên',
      priceVnd: 1490000,
      status: 'published',
      modules: buildSampleCourseModules(),
    };

    if (!token) {
      const created: CourseDefinition = {
        id: `crs_${Date.now().toString(36)}`,
        slug: `khoa-hoc-${Date.now().toString(36)}`,
        title: draft.title!,
        subtitle: draft.subtitle,
        instructorName: draft.instructorName!,
        priceVnd: draft.priceVnd!,
        status: 'published',
        modules: draft.modules!,
        enrollmentCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      persistLocal([created, ...courses]);
      setSelectedId(created.id);
      flash(`Đã khởi tạo khóa học "${created.title}"!`);
      return;
    }

    try {
      const res = await saasApi.saveCourse(draft);
      setCourses((prev) => [res.course, ...prev]);
      setSelectedId(res.course.id);
      flash(`🚀 Đã tạo khóa học & xuất bản Cổng học viên /portal/${res.course.slug}!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi tạo khóa học');
    }
  };

  const updateActiveCourse = (patch: Partial<CourseDefinition>) => {
    if (!activeCourse) return;
    persistLocal(courses.map((c) => (c.id === activeCourse.id ? { ...c, ...patch } : c)));
  };

  const handleSaveCourse = async () => {
    if (!activeCourse) return;
    setSaving(true);
    try {
      if (token) {
        const res = await saasApi.saveCourse(activeCourse);
        setCourses((prev) => prev.map((c) => (c.id === res.course.id ? res.course : c)));
      }
      flash(`Đã lưu cấu trúc khóa học "${activeCourse.title}"!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi lưu khóa học');
    } finally {
      setSaving(false);
    }
  };

  const addModule = () => {
    if (!activeCourse) return;
    const mod: CourseModule = {
      id: `mod_${Date.now().toString(36)}`,
      title: `Chương ${activeCourse.modules.length + 1}: Nội dung mới`,
      lessons: [
        {
          id: `les_${Date.now().toString(36)}`,
          title: 'Bài học mới',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          content: 'Nội dung hướng dẫn chi tiết và tài liệu thực hành cho học viên.',
          durationMin: 15,
          dripDay: 0,
        },
      ],
    };
    updateActiveCourse({ modules: [...activeCourse.modules, mod] });
  };

  const addLesson = (moduleId: string) => {
    if (!activeCourse) return;
    const nextMods = activeCourse.modules.map((m) =>
      m.id === moduleId
        ? {
            ...m,
            lessons: [
              ...m.lessons,
              {
                id: `les_${Date.now().toString(36)}`,
                title: `Bài ${m.lessons.length + 1}: Tiêu đề bài học`,
                videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                content: 'Nội dung bài học chi tiết...',
                durationMin: 12,
                dripDay: 0,
              },
            ],
          }
        : m
    );
    updateActiveCourse({ modules: nextMods });
  };

  const handleEnrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse || !studentForm.name.trim() || !studentForm.email.includes('@')) return;

    if (!token) {
      const enr: CourseEnrollment = {
        id: `enr_${Date.now().toString(36)}`,
        courseId: activeCourse.id,
        studentName: studentForm.name.trim(),
        studentEmail: studentForm.email.trim().toLowerCase(),
        studentPhone: studentForm.phone.trim(),
        completedLessonIds: [],
        progressPct: 0,
        certificateIssuedAt: null,
        enrolledAt: new Date().toISOString(),
      };
      setEnrollments((prev) => [enr, ...prev]);
      setStudentForm({ name: '', email: '', phone: '' });
      flash(`Đã cấp quyền học cho ${enr.studentName}!`);
      return;
    }

    try {
      const res = await saasApi.enrollCourseStudent(activeCourse.id, {
        studentName: studentForm.name.trim(),
        studentEmail: studentForm.email.trim(),
        studentPhone: studentForm.phone.trim(),
      });
      setEnrollments((prev) => [res.enrollment, ...prev]);
      setStudentForm({ name: '', email: '', phone: '' });
      flash(`Đã cấp quyền học viên ${res.enrollment.studentName} vào cổng /portal/${activeCourse.slug}!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi cấp quyền học viên');
    }
  };

  const copyPortalUrl = (slug: string) => {
    const url = `${window.location.origin}/portal/${slug}`;
    navigator.clipboard?.writeText(url);
    setCopiedSlug(slug);
    flash(`Đã copy Link Cổng Học Viên: ${url}`);
    window.setTimeout(() => setCopiedSlug(null), 2200);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-500/30 bg-gradient-to-r from-violet-950/60 via-slate-900 to-slate-950 p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-[10px] font-black text-violet-300 ring-1 ring-violet-400/30">
            <GraduationCap className="h-3.5 w-3.5" /> PHASE 24 • MEMBERSHIP PORTAL & COURSE LMS (CLICKFUNNELS 2.0)
          </div>
          <h2 className="mt-2 text-xl font-black text-white">
            Xây Dựng Khóa Học, Sản Phẩm Số & Cổng Thành Viên (`/portal/:slug`)
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Tạo Chương → Bài học Video/PDF, mở bài nhỏ giọt (Drip Day), theo dõi tiến độ học viên & tự cấp Chứng Chỉ khi đạt 100%.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateSampleCourse}
          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-violet-600/25 hover:bg-violet-500"
        >
          <Plus className="h-4 w-4" /> Tạo Khóa Học Mới
        </button>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Courses List */}
          <div className="space-y-3 lg:col-span-4">
            {courses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-8 text-center">
                <BookOpen className="mx-auto h-9 w-9 text-violet-400/70" />
                <p className="mt-2 text-xs text-slate-400">Chưa có khóa học nào. Bấm nút trên để tạo ngay!</p>
              </div>
            ) : (
              courses.map((c) => {
                const isActive = c.id === activeCourse?.id;
                const lessonCount = c.modules.reduce((acc, m) => acc + m.lessons.length, 0);
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`cursor-pointer rounded-2xl border p-4 transition ${
                      isActive
                        ? 'border-violet-500 bg-violet-950/25 shadow-lg'
                        : 'border-slate-800 bg-slate-900/75 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                          {c.status === 'published' ? '● Đang mở Portal' : 'Nháp'}
                        </span>
                        <h3 className="mt-1.5 text-sm font-extrabold text-white">{c.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (!window.confirm(`Xóa khóa học "${c.title}"?`)) return;
                          persistLocal(courses.filter((x) => x.id !== c.id));
                          if (token) await saasApi.deleteCourse(c.id).catch(() => {});
                        }}
                        className="rounded-lg p-1 text-slate-500 hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      <span>{c.modules.length} chương • {lessonCount} bài</span>
                      <span>•</span>
                      <span className="font-bold text-emerald-400">{c.priceVnd.toLocaleString('vi-VN')}đ</span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyPortalUrl(c.slug);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[10px] font-bold text-slate-200 hover:border-violet-500"
                      >
                        {copiedSlug === c.slug ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                        Copy Link Portal
                      </button>
                      <a
                        href={`/portal/${c.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-lg bg-violet-600/20 px-2.5 py-1 text-[10px] font-bold text-violet-300 hover:bg-violet-600 hover:text-white"
                      >
                        Mở Cổng Học <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Course Curriculum Editor & Student Enrollments */}
          {activeCourse && (
            <div className="space-y-5 lg:col-span-8">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-violet-400" />
                    <h3 className="text-sm font-black text-white">Giáo Trình & Nội Dung Khóa Học</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={addModule}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-violet-500"
                    >
                      <Plus className="h-3.5 w-3.5" /> Thêm Chương
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSaveCourse}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-black text-white hover:bg-emerald-500 disabled:opacity-50"
                    >
                      {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                      Lưu Khóa Học
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={activeCourse.title}
                    onChange={(e) => updateActiveCourse({ title: e.target.value })}
                    placeholder="Tên khóa học"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-bold text-white outline-none focus:border-violet-500"
                  />
                  <input
                    type="text"
                    value={activeCourse.instructorName}
                    onChange={(e) => updateActiveCourse({ instructorName: e.target.value })}
                    placeholder="Tên giảng viên"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-violet-500"
                  />
                </div>

                <div className="mt-4 space-y-4">
                  {activeCourse.modules.map((mod, mIdx) => (
                    <div key={mod.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={mod.title}
                          onChange={(e) => {
                            const next = activeCourse.modules.map((m) =>
                              m.id === mod.id ? { ...m, title: e.target.value } : m
                            );
                            updateActiveCourse({ modules: next });
                          }}
                          className="flex-1 bg-transparent text-xs font-extrabold text-violet-300 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => addLesson(mod.id)}
                          className="rounded-lg bg-violet-600/20 px-2 py-1 text-[10px] font-bold text-violet-300 hover:bg-violet-600 hover:text-white"
                        >
                          + Bài học
                        </button>
                      </div>

                      <div className="mt-3 space-y-2">
                        {mod.lessons.map((les) => (
                          <div
                            key={les.id}
                            className="grid grid-cols-1 gap-2 rounded-lg border border-slate-800/80 bg-slate-900 p-2.5 sm:grid-cols-12"
                          >
                            <div className="flex items-center gap-2 sm:col-span-6">
                              <Video className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                              <input
                                type="text"
                                value={les.title}
                                onChange={(e) => {
                                  const next = activeCourse.modules.map((m, idx) =>
                                    idx === mIdx
                                      ? {
                                          ...m,
                                          lessons: m.lessons.map((l) =>
                                            l.id === les.id ? { ...l, title: e.target.value } : l
                                          ),
                                        }
                                      : m
                                  );
                                  updateActiveCourse({ modules: next });
                                }}
                                className="w-full bg-transparent text-xs font-semibold text-white outline-none"
                              />
                            </div>
                            <input
                              type="text"
                              value={les.videoUrl || ''}
                              onChange={(e) => {
                                const next = activeCourse.modules.map((m, idx) =>
                                  idx === mIdx
                                    ? {
                                        ...m,
                                        lessons: m.lessons.map((l) =>
                                          l.id === les.id ? { ...l, videoUrl: e.target.value } : l
                                        ),
                                      }
                                    : m
                                );
                                updateActiveCourse({ modules: next });
                              }}
                              placeholder="Link Video Embed (YouTube/Vimeo)"
                              className="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-[11px] text-slate-300 outline-none sm:col-span-4"
                            />
                            <div className="flex items-center justify-end gap-1.5 sm:col-span-2">
                              <span className="text-[10px] text-slate-500">Drip D+</span>
                              <input
                                type="number"
                                min={0}
                                value={les.dripDay}
                                onChange={(e) => {
                                  const next = activeCourse.modules.map((m, idx) =>
                                    idx === mIdx
                                      ? {
                                          ...m,
                                          lessons: m.lessons.map((l) =>
                                            l.id === les.id ? { ...l, dripDay: Math.max(0, Number(e.target.value)) } : l
                                          ),
                                        }
                                      : m
                                  );
                                  updateActiveCourse({ modules: next });
                                }}
                                className="w-12 rounded border border-slate-800 bg-slate-950 px-1.5 py-1 text-center text-[11px] font-bold text-amber-300 outline-none"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Student Enrollments & Certificates */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-black text-white">
                    <Users className="h-4 w-4 text-emerald-400" /> Học Viên & Tiến Độ Hoàn Thành ({enrollments.length})
                  </div>
                </div>

                <form onSubmit={handleEnrollStudent} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    required
                    type="text"
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                    placeholder="Họ tên học viên *"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none sm:col-span-4"
                  />
                  <input
                    required
                    type="email"
                    value={studentForm.email}
                    onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                    placeholder="Email đăng nhập Portal *"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none sm:col-span-4"
                  />
                  <input
                    type="tel"
                    value={studentForm.phone}
                    onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                    placeholder="SĐT / Zalo"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none sm:col-span-2"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500 sm:col-span-2"
                  >
                    <UserPlus className="h-3.5 w-3.5" /> Cấp quyền
                  </button>
                </form>

                <div className="mt-4 space-y-2">
                  {enrollments.map((enr) => (
                    <div
                      key={enr.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs"
                    >
                      <div>
                        <div className="font-extrabold text-white">{enr.studentName}</div>
                        <div className="text-[11px] text-slate-400">{enr.studentEmail}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-32">
                          <div className="mb-1 flex justify-between text-[10px]">
                            <span className="text-slate-400">Tiến độ</span>
                            <strong className="text-emerald-400">{enr.progressPct}%</strong>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                            <div
                              style={{ width: `${enr.progressPct}%` }}
                              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400"
                            />
                          </div>
                        </div>
                        {enr.certificateIssuedAt && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-black text-amber-300">
                            <Award className="h-3 w-3" /> Đã cấp Chứng chỉ
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
