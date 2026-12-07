import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Layers,
  Loader2,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  useWorkspaceStore,
  type FunnelDefinition,
  type FunnelStep,
  type FunnelStepRole,
  type TemplateId,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const LOCAL_FUNNELS_KEY = 'landing-studio-funnels-v1';

const ROLE_META: Record<
  FunnelStepRole,
  { label: string; color: string; badge: string; desc: string }
> = {
  optin: {
    label: 'Thu Lead (Opt-in)',
    color: 'border-sky-500/40 bg-sky-500/10',
    badge: 'bg-sky-500/20 text-sky-300',
    desc: 'Thu SĐT / Email / Đăng ký Webinar',
  },
  sales: {
    label: 'Trang Bán Hàng',
    color: 'border-indigo-500/40 bg-indigo-500/10',
    badge: 'bg-indigo-500/20 text-indigo-300',
    desc: 'Giới thiệu sản phẩm & thuyết phục',
  },
  checkout: {
    label: 'Đặt Đơn / Đặt Hẹn',
    color: 'border-emerald-500/40 bg-emerald-500/10',
    badge: 'bg-emerald-500/20 text-emerald-300',
    desc: 'Form VN Checkout / Lịch Booking',
  },
  upsell: {
    label: '1-Click Upsell',
    color: 'border-amber-500/40 bg-amber-500/10',
    badge: 'bg-amber-500/20 text-amber-300',
    desc: 'Chào thêm gói VIP ngay sau chốt đơn',
  },
  downsell: {
    label: 'Ưu Đãi Downsell',
    color: 'border-fuchsia-500/40 bg-fuchsia-500/10',
    badge: 'bg-fuchsia-500/20 text-fuchsia-300',
    desc: 'Gói nhẹ hơn giữ chân khách rời trang',
  },
  thankyou: {
    label: 'Trang Cảm Ơn',
    color: 'border-teal-500/40 bg-teal-500/10',
    badge: 'bg-teal-500/20 text-teal-300',
    desc: 'Xác nhận đơn, nhóm Zalo & quà tặng',
  },
};

interface BlueprintSpec {
  id: string;
  name: string;
  desc: string;
  badge: string;
  steps: Array<{
    role: FunnelStepRole;
    label: string;
    pageTitle: string;
    templateId: TemplateId;
  }>;
}

const FUNNEL_BLUEPRINTS: BlueprintSpec[] = [
  {
    id: 'ecom-4step',
    name: 'Phễu TMĐT Chốt Đơn & Upsell 4 Bước',
    desc: 'Bán hàng → Chốt đơn VN/VietQR → Chào thêm Combo VIP (Upsell) → Cảm ơn & Zalo CSKH',
    badge: 'Tăng +38% AOV',
    steps: [
      { role: 'sales', label: 'Trang Sales Chính', pageTitle: 'Phễu TMĐT — Trang Bán Hàng', templateId: 'ecommerce-sale' },
      { role: 'checkout', label: 'Đặt Đơn & VietQR', pageTitle: 'Phễu TMĐT — Form Chốt Đơn', templateId: 'skincare-beauty' },
      { role: 'upsell', label: 'Ưu Đãi Upsell -50%', pageTitle: 'Phễu TMĐT — 1-Click Upsell VIP', templateId: 'fashion-brand' },
      { role: 'thankyou', label: 'Cảm Ơn & Xác Nhận', pageTitle: 'Phễu TMĐT — Trang Cảm Ơn', templateId: 'saas-launch' },
    ],
  },
  {
    id: 'course-3step',
    name: 'Phễu Khóa Học / Webinar 3 Bước',
    desc: 'Đăng ký giữ chỗ miễn phí → Trang Ưu Đãi OTO học thử → Xác nhận vào nhóm Zoom',
    badge: 'CR 28–42%',
    steps: [
      { role: 'optin', label: 'Đăng Ký Webinar', pageTitle: 'Phễu Khóa Học — Đăng Ký Miễn Phí', templateId: 'graphic-uiux-course' },
      { role: 'upsell', label: 'Ưu Đãi Đặc Biệt OTO', pageTitle: 'Phễu Khóa Học — Gói VIP OTO', templateId: 'ai-saas-agent' },
      { role: 'thankyou', label: 'Vào Nhóm & Nhận Quà', pageTitle: 'Phễu Khóa Học — Xác Nhận Zoom', templateId: 'stock-crypto-academy' },
    ],
  },
  {
    id: 'booking-3step',
    name: 'Phễu Spa / Nha Khoa Đặt Lịch 3 Bước',
    desc: 'Trang dịch vụ & bằng chứng → Chọn giờ trên Lịch Booking → Xác nhận lịch hẹn & chỉ đường',
    badge: 'Auto Booking',
    steps: [
      { role: 'sales', label: 'Dịch Vụ & Ưu Đãi', pageTitle: 'Phễu Spa — Giới Thiệu Liệu Trình', templateId: 'spa-aesthetic' },
      { role: 'checkout', label: 'Đặt Lịch Booking', pageTitle: 'Phễu Spa — Lịch Đặt Hẹn Trực Tuyến', templateId: 'dental-clinic' },
      { role: 'thankyou', label: 'Xác Nhận Lịch Hẹn', pageTitle: 'Phễu Spa — Xác Nhận & Chỉ Đường', templateId: 'general-clinic' },
    ],
  },
];

function loadLocalFunnels(): FunnelDefinition[] {
  try {
    const raw = localStorage.getItem(LOCAL_FUNNELS_KEY);
    return raw ? (JSON.parse(raw) as FunnelDefinition[]) : [];
  } catch {
    return [];
  }
}

function saveLocalFunnels(list: FunnelDefinition[]) {
  try {
    localStorage.setItem(LOCAL_FUNNELS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export const FunnelsPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const projects = useWorkspaceStore((s) => s.projects);
  const createProject = useWorkspaceStore((s) => s.createProject);
  const saveProject = useWorkspaceStore((s) => s.saveProject);

  const [funnels, setFunnels] = useState<FunnelDefinition[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyBlueprint, setBusyBlueprint] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg((cur) => (cur === msg ? null : cur)), 3600);
  };

  useEffect(() => {
    if (!token) {
      setFunnels(loadLocalFunnels());
      return;
    }
    setLoading(true);
    saasApi
      .listFunnels()
      .then((res) => {
        setFunnels(res.funnels);
        saveLocalFunnels(res.funnels);
      })
      .catch(() => {
        setFunnels(loadLocalFunnels());
      })
      .finally(() => setLoading(false));
  }, [token]);

  const persistFunnel = async (funnel: FunnelDefinition, isNew = false) => {
    setFunnels((prev) => {
      const next = isNew
        ? [funnel, ...prev]
        : prev.map((f) => (f.id === funnel.id ? funnel : f));
      saveLocalFunnels(next);
      return next;
    });

    if (token) {
      try {
        if (isNew) {
          const res = await saasApi.saveFunnel(funnel);
          setFunnels((prev) => {
            const next = prev.map((f) => (f.id === funnel.id ? res.funnel : f));
            saveLocalFunnels(next);
            return next;
          });
        } else {
          await saasApi.updateFunnel(funnel.id, funnel);
        }
      } catch {
        // local state kept
      }
    }
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setCreating(true);
    try {
      const firstPage = projects[0];
      const secondPage = projects[1] || projects[0];
      const now = new Date().toISOString();
      const steps: FunnelStep[] = firstPage
        ? [
            {
              id: `step_${Date.now()}_1`,
              pageId: firstPage.id,
              pageSlug: firstPage.slug,
              pageName: firstPage.name,
              role: 'sales',
              label: 'Bước 1: Trang Bán Hàng',
              views: 0,
              conversions: 0,
            },
            ...(secondPage && secondPage.id !== firstPage.id
              ? [
                  {
                    id: `step_${Date.now()}_2`,
                    pageId: secondPage.id,
                    pageSlug: secondPage.slug,
                    pageName: secondPage.name,
                    role: 'thankyou' as FunnelStepRole,
                    label: 'Bước 2: Cảm Ơn / Xác Nhận',
                    views: 0,
                    conversions: 0,
                  },
                ]
              : []),
          ]
        : [];

      const created: FunnelDefinition = {
        id: `fnl_${Date.now().toString(36)}`,
        name: trimmed,
        description: 'Tự động dẫn khách qua từng bước sau khi gửi form hoặc đặt hẹn',
        status: 'active',
        steps,
        createdAt: now,
        updatedAt: now,
      };
      await persistFunnel(created, true);
      setNewName('');
      flash(`Đã tạo phễu "${trimmed}"!`);
    } finally {
      setCreating(false);
    }
  };

  const handleLaunchBlueprint = async (bp: BlueprintSpec) => {
    setBusyBlueprint(bp.id);
    try {
      const steps: FunnelStep[] = [];
      for (let i = 0; i < bp.steps.length; i += 1) {
        const spec = bp.steps[i];
        let page = projects[i];
        if (!page) {
          page = createProject(spec.pageTitle, spec.templateId);
          page = { ...page, status: 'published' };
          saveProject(page);
          if (token) {
            try {
              const res = await saasApi.upsertPage(page);
              page = res.page;
              saveProject(page);
            } catch {
              // ignore
            }
          }
        }
        steps.push({
          id: `step_${Date.now().toString(36)}_${i + 1}`,
          pageId: page.id,
          pageSlug: page.slug,
          pageName: page.name,
          role: spec.role,
          label: spec.label,
          views: 0,
          conversions: 0,
        });
      }

      const now = new Date().toISOString();
      const funnel: FunnelDefinition = {
        id: `fnl_${Date.now().toString(36)}`,
        name: bp.name,
        description: bp.desc,
        status: 'active',
        steps,
        createdAt: now,
        updatedAt: now,
      };
      await persistFunnel(funnel, true);
      flash(`🚀 Đã dựng xong "${bp.name}" với ${steps.length} trang liên kết tự động!`);
    } finally {
      setBusyBlueprint(null);
    }
  };

  const updateFunnelSteps = (funnel: FunnelDefinition, nextSteps: FunnelStep[]) => {
    const updated: FunnelDefinition = {
      ...funnel,
      steps: nextSteps,
      updatedAt: new Date().toISOString(),
    };
    persistFunnel(updated, false);
  };

  const addStepToFunnel = (funnel: FunnelDefinition) => {
    const defaultPage = projects[funnel.steps.length % Math.max(1, projects.length)] || projects[0];
    if (!defaultPage) {
      flash('Bạn cần tạo ít nhất 1 Landing Page trong tab Dự án trước.');
      return;
    }
    const rolesOrder: FunnelStepRole[] = ['optin', 'sales', 'checkout', 'upsell', 'downsell', 'thankyou'];
    const nextRole = rolesOrder[Math.min(funnel.steps.length, rolesOrder.length - 1)];
    const newStep: FunnelStep = {
      id: `step_${Date.now().toString(36)}`,
      pageId: defaultPage.id,
      pageSlug: defaultPage.slug,
      pageName: defaultPage.name,
      role: nextRole,
      label: ROLE_META[nextRole].label,
      views: 0,
      conversions: 0,
    };
    updateFunnelSteps(funnel, [...funnel.steps, newStep]);
  };

  const moveStep = (funnel: FunnelDefinition, idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= funnel.steps.length) return;
    const arr = [...funnel.steps];
    const [item] = arr.splice(idx, 1);
    arr.splice(target, 0, item);
    updateFunnelSteps(funnel, arr);
  };

  const removeStep = (funnel: FunnelDefinition, stepId: string) => {
    updateFunnelSteps(
      funnel,
      funnel.steps.filter((s) => s.id !== stepId)
    );
  };

  const updateStepField = (
    funnel: FunnelDefinition,
    stepId: string,
    patch: Partial<FunnelStep>
  ) => {
    updateFunnelSteps(
      funnel,
      funnel.steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s))
    );
  };

  const toggleStatus = (funnel: FunnelDefinition) => {
    const updated: FunnelDefinition = {
      ...funnel,
      status: funnel.status === 'active' ? 'draft' : 'active',
      updatedAt: new Date().toISOString(),
    };
    persistFunnel(updated, false);
  };

  const handleDelete = async (funnel: FunnelDefinition) => {
    if (!window.confirm(`Xóa phễu "${funnel.name}"?`)) return;
    setFunnels((prev) => {
      const next = prev.filter((f) => f.id !== funnel.id);
      saveLocalFunnels(next);
      return next;
    });
    if (token) {
      try {
        await saasApi.deleteFunnel(funnel.id);
      } catch {
        // ignore
      }
    }
    flash(`Đã xóa phễu "${funnel.name}".`);
  };

  const copyEntryUrl = (funnel: FunnelDefinition) => {
    const first = funnel.steps[0];
    if (!first) return;
    const url = `${window.location.origin}/p/${first.pageSlug}?funnel=${funnel.id}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(funnel.id);
    flash('Đã copy Link Phễu đầu vào! Khách gửi form sẽ tự chuyển sang các bước tiếp theo.');
    window.setTimeout(() => setCopiedId((cur) => (cur === funnel.id ? null : cur)), 2200);
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Header + Create Form */}
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-950 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-black text-emerald-300 ring-1 ring-emerald-400/30">
              <GitBranch className="h-3.5 w-3.5" /> PHASE 20 • VISUAL MULTI-PAGE FUNNEL BUILDER (MIỄN PHÍ 100%)
            </div>
            <h2 className="mt-2.5 text-xl font-black text-white sm:text-2xl">
              Xây Dựng Phễu Bán Hàng Đa Trang Tự Động Chuyển Bước
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300">
              Liên kết nhiều Landing Page thành một chuỗi chuyển đổi khép kín (<strong>Opt-in / Sales → Đặt đơn / Booking → 1-Click Upsell → Cảm ơn</strong>). Khi khách gửi form ở Bước 1, hệ thống tự động dẫn tới Bước 2 và đo tỷ lệ rơi rụng theo thời gian thực.
            </p>
          </div>

          <form onSubmit={handleCreateCustom} className="flex w-full max-w-md items-center gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Tên phễu mới (VD: Phễu Khai Trương Q4)..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={creating || !newName.trim()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Tạo Phễu
            </button>
          </form>
        </div>

        {statusMsg && (
          <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-300">
            {statusMsg}
          </div>
        )}
      </div>

      {/* 3 One-Click Funnel Blueprints */}
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs font-extrabold tracking-wider text-slate-400 uppercase">
          <Sparkles className="h-4 w-4 text-amber-400" /> Khởi Tạo Nhanh Từ 3 Kịch Bản Phễu Thực Chiến (1-Click)
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {FUNNEL_BLUEPRINTS.map((bp) => (
            <div
              key={bp.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4 transition hover:border-indigo-500/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-black text-indigo-300">
                    {bp.steps.length} BƯỚC TỰ ĐỘNG
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                    {bp.badge}
                  </span>
                </div>
                <h3 className="mt-2.5 text-sm font-extrabold text-white">{bp.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{bp.desc}</p>
                <div className="mt-3 flex flex-wrap items-center gap-1 text-[10px] font-bold text-slate-300">
                  {bp.steps.map((s, idx) => (
                    <React.Fragment key={s.label}>
                      <span className={`rounded-md px-1.5 py-0.5 ${ROLE_META[s.role].badge}`}>
                        {idx + 1}. {s.label}
                      </span>
                      {idx < bp.steps.length - 1 && <ArrowRight className="h-3 w-3 text-slate-600" />}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={busyBlueprint !== null}
                onClick={() => handleLaunchBlueprint(bp)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-600/20 py-2 text-xs font-extrabold text-indigo-200 transition hover:bg-indigo-600 hover:text-white disabled:opacity-50"
              >
                {busyBlueprint === bp.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Dựng Phễu Này Ngay (1-Click)
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Active Funnels Visual Flow List */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50 py-14 text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
          <span className="ml-2 text-xs font-semibold">Đang tải danh sách phễu từ Cloudflare D1...</span>
        </div>
      ) : funnels.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center">
          <GitBranch className="mx-auto h-10 w-10 text-indigo-400/70" />
          <h3 className="mt-3 text-base font-extrabold text-white">Chưa có phễu đa trang nào</h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
            Chọn 1 trong 3 kịch bản phễu mẫu ở trên để hệ thống tự dựng chuỗi trang liên kết hoặc nhập tên để tạo phễu tùy chỉnh ngay.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {funnels.map((funnel) => {
            const firstStep = funnel.steps[0];
            const totalEntryViews = firstStep?.views || 0;
            const lastConversions =
              funnel.steps.length > 0
                ? funnel.steps[funnel.steps.length - 1].views ||
                  funnel.steps[0].conversions ||
                  0
                : 0;
            const overallCr =
              totalEntryViews > 0 ? ((lastConversions / totalEntryViews) * 100).toFixed(1) : '0.0';

            return (
              <div
                key={funnel.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75"
              >
                {/* Funnel Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/60 px-5 py-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-black text-white">{funnel.name}</h3>
                      <button
                        type="button"
                        onClick={() => toggleStatus(funnel)}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-black transition ${
                          funnel.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {funnel.status === 'active' ? '● ĐANG CHẠY TỰ ĐỘNG' : 'BẢN NHÁP'}
                      </button>
                      <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300">
                        {funnel.steps.length} bước • Tỷ lệ hoàn thành {overallCr}%
                      </span>
                    </div>
                    {funnel.description && (
                      <p className="mt-1 text-xs text-slate-400">{funnel.description}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {firstStep && (
                      <>
                        <button
                          type="button"
                          onClick={() => copyEntryUrl(funnel)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-200 transition hover:bg-indigo-600 hover:text-white"
                        >
                          {copiedId === funnel.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          Copy Link Đầu Phễu
                        </button>
                        <a
                          href={`/p/${firstStep.pageSlug}?funnel=${funnel.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:border-indigo-500 hover:text-white"
                        >
                          Chạy thử <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => addStepToFunnel(funnel)}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                    >
                      <Plus className="h-3.5 w-3.5" /> Thêm bước
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(funnel)}
                      title="Xóa phễu"
                      className="rounded-xl border border-slate-700 bg-slate-800 p-1.5 text-slate-400 transition hover:border-rose-500 hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Horizontal Visual Step Flow */}
                <div className="overflow-x-auto p-5">
                  <div className="flex min-w-max items-stretch gap-3">
                    {funnel.steps.map((step, idx) => {
                      const meta = ROLE_META[step.role] || ROLE_META.sales;
                      const views = step.views || 0;
                      const conv = step.conversions || 0;
                      const stepCr = views > 0 ? Math.min(100, Math.round((conv / views) * 100)) : 0;
                      const nextStep = funnel.steps[idx + 1];
                      const dropOffPct =
                        views > 0 && nextStep
                          ? Math.max(0, Math.round(((views - (nextStep.views || 0)) / views) * 100))
                          : 0;

                      return (
                        <React.Fragment key={step.id}>
                          <div
                            className={`flex w-72 shrink-0 flex-col justify-between rounded-2xl border p-4 ${meta.color}`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${meta.badge}`}
                                >
                                  BƯỚC {idx + 1} • {meta.label}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => moveStep(funnel, idx, -1)}
                                    title="Chuyển sang trái"
                                    className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-25"
                                  >
                                    <ArrowLeft className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === funnel.steps.length - 1}
                                    onClick={() => moveStep(funnel, idx, 1)}
                                    title="Chuyển sang phải"
                                    className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-25"
                                  >
                                    <ArrowRight className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeStep(funnel, step.id)}
                                    title="Xóa bước này"
                                    className="rounded p-1 text-slate-400 hover:bg-rose-600 hover:text-white"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>

                              {/* Editable Role & Page Selector */}
                              <div className="mt-3 space-y-2">
                                <select
                                  value={step.role}
                                  onChange={(e) => {
                                    const nextRole = e.target.value as FunnelStepRole;
                                    updateStepField(funnel, step.id, {
                                      role: nextRole,
                                      label: ROLE_META[nextRole].label,
                                    });
                                  }}
                                  className="w-full rounded-lg border border-slate-700/80 bg-slate-950/90 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 outline-none focus:border-indigo-500"
                                >
                                  {Object.entries(ROLE_META).map(([roleKey, info]) => (
                                    <option key={roleKey} value={roleKey}>
                                      {info.label} — {info.desc}
                                    </option>
                                  ))}
                                </select>

                                <select
                                  value={step.pageId}
                                  onChange={(e) => {
                                    const chosen = projects.find((p) => p.id === e.target.value);
                                    if (!chosen) return;
                                    updateStepField(funnel, step.id, {
                                      pageId: chosen.id,
                                      pageSlug: chosen.slug,
                                      pageName: chosen.name,
                                    });
                                  }}
                                  className="w-full rounded-lg border border-slate-700/80 bg-slate-950/90 px-2.5 py-1.5 text-xs font-bold text-white outline-none focus:border-indigo-500"
                                >
                                  {projects.length === 0 && (
                                    <option value={step.pageId}>{step.pageName}</option>
                                  )}
                                  {projects.map((p) => (
                                    <option key={p.id} value={p.id}>
                                      {p.name} (/p/{p.slug})
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* Live Funnel Step Metrics + Actions */}
                            <div className="mt-4 space-y-2.5 border-t border-slate-800/80 pt-3">
                              <div className="grid grid-cols-3 gap-1.5 text-center">
                                <div className="rounded-lg bg-slate-950/70 p-1.5">
                                  <div className="text-[9px] text-slate-400">Lượt vào</div>
                                  <div className="text-xs font-black text-white">{views}</div>
                                </div>
                                <div className="rounded-lg bg-slate-950/70 p-1.5">
                                  <div className="text-[9px] text-slate-400">Chốt bước</div>
                                  <div className="text-xs font-black text-emerald-400">{conv}</div>
                                </div>
                                <div className="rounded-lg bg-slate-950/70 p-1.5">
                                  <div className="text-[9px] text-slate-400">Tỷ lệ CR</div>
                                  <div className="text-xs font-black text-indigo-300">{stepCr}%</div>
                                </div>
                              </div>

                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
                                <div
                                  style={{ width: `${Math.max(stepCr, views > 0 ? 8 : 0)}%` }}
                                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
                                />
                              </div>

                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <Link
                                  to={`/editor/${step.pageId}`}
                                  className="inline-flex items-center gap-1 font-bold text-indigo-300 hover:text-white"
                                >
                                  <Pencil className="h-3 w-3" /> Sửa trang
                                </Link>
                                <a
                                  href={`/p/${step.pageSlug}?funnel=${funnel.id}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400 hover:text-white"
                                >
                                  /p/{step.pageSlug} <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                            </div>
                          </div>

                          {/* Connector Arrow + Drop-off Indicator */}
                          {idx < funnel.steps.length - 1 && (
                            <div className="flex w-16 shrink-0 flex-col items-center justify-center gap-1 text-center">
                              <div className="rounded-full border border-slate-700 bg-slate-950 p-2 text-indigo-400 shadow">
                                <ArrowRight className="h-4 w-4" />
                              </div>
                              <span className="text-[9px] font-bold text-slate-400">Auto-Next</span>
                              {views > 0 && (
                                <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[9px] font-black text-rose-300">
                                  -{dropOffPct}%
                                </span>
                              )}
                            </div>
                          )}
                        </React.Fragment>
                      );
                    })}

                    {/* Quick Add Step Card */}
                    <button
                      type="button"
                      onClick={() => addStepToFunnel(funnel)}
                      className="flex w-44 shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-800 bg-slate-950/40 p-4 text-slate-400 transition hover:border-indigo-500 hover:text-indigo-300"
                    >
                      <Layers className="h-6 w-6" />
                      <span className="text-xs font-bold">+ Thêm Bước</span>
                      <span className="text-center text-[10px] text-slate-500">
                        Upsell / Booking / Thank You
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
