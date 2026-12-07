import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowDown,
  Bot,
  CheckCircle2,
  Clock,
  GitBranch,
  GraduationCap,
  Loader2,
  Mail,
  MessageSquare,
  Play,
  Plus,
  Save,
  Send,
  Sparkles,
  Split,
  Tag,
  Trash2,
  Webhook,
  Workflow,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  createNodeId,
  useWorkspaceStore,
  type WorkflowDefinition,
  type WorkflowRunLog,
  type WorkflowStep,
  type WorkflowStepType,
  type WorkflowTriggerType,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';
import { WorkflowFlowCanvas } from './WorkflowFlowCanvas';

const TRIGGER_META: Record<WorkflowTriggerType, { label: string; desc: string }> = {
  lead_submitted: { label: 'Khi khách điền bất kỳ Form nào', desc: 'Kích hoạt ngay khi có Lead mới từ Landing Page' },
  vn_checkout_order: { label: 'Khi có đơn hàng VN Checkout', desc: 'Kích hoạt khi khách đặt đơn chọn Tỉnh/Huyện/Xã + COD/VietQR' },
  quiz_completed: { label: 'Khi khách hoàn thành Quiz Funnel', desc: 'Kích hoạt khi khách trả lời xong bảng khảo sát nhiều bước' },
  upsell_accepted: { label: 'Khi khách bấm chốt Upsell 1-Click', desc: 'Kích hoạt ngay khi khách mua thêm gói Upsell sau đặt hàng' },
};

const STEP_PALETTE: Array<{
  type: WorkflowStepType;
  label: string;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultConfig: Record<string, string>;
}> = [
  {
    type: 'condition',
    label: 'Điều kiện nhánh (If)',
    color: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    icon: GitBranch,
    defaultConfig: { field: 'utm_source', operator: 'contains', value: 'facebook' },
  },
  {
    type: 'wait_delay',
    label: 'Chờ theo thời gian (Wait)',
    color: 'border-purple-500/40 bg-purple-500/10 text-purple-300',
    icon: Clock,
    defaultConfig: { duration: '1 ngày' },
  },
  {
    type: 'ab_split',
    label: 'Chia nhánh A/B 50/50',
    color: 'border-pink-500/40 bg-pink-500/10 text-pink-300',
    icon: Split,
    defaultConfig: { split: '50/50' },
  },
  {
    type: 'auto_enroll_lms',
    label: 'Tự mở Khóa Học LMS',
    color: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
    icon: GraduationCap,
    defaultConfig: { courseSlug: 'pheu-ban-hang-x3' },
  },
  {
    type: 'ai_lead_score',
    label: 'AI Chấm điểm Lead',
    color: 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-300',
    icon: Bot,
    defaultConfig: {},
  },
  {
    type: 'crm_update_status',
    label: 'Chuyển trạng thái CRM',
    color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    icon: Tag,
    defaultConfig: { status: 'qualified' },
  },
  {
    type: 'crm_add_note',
    label: 'Gắn ghi chú CRM',
    color: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300',
    icon: MessageSquare,
    defaultConfig: { note: '[Auto] Khách từ {{utm_source}} quan tâm {{product}}' },
  },
  {
    type: 'telegram_alert',
    label: 'Gửi Telegram Sales',
    color: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    icon: Send,
    defaultConfig: {
      botToken: '',
      chatId: '',
      message: '🔥 [{{pageName}}] {{fullName}} ({{phone}}) — {{product}} ({{total}}) từ {{utm_source}}',
    },
  },
  {
    type: 'email_resend',
    label: 'Gửi Email tự động',
    color: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
    icon: Mail,
    defaultConfig: {
      to: '{{email}}',
      subject: 'Xác nhận đăng ký ưu đãi tại {{pageName}}',
      body: 'Xin chào {{fullName}}, chúng tôi đã ghi nhận thông tin của bạn và sẽ liên hệ trong 10 phút!',
    },
  },
  {
    type: 'zalo_zns',
    label: 'Gửi Zalo OA ZNS',
    color: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
    icon: Zap,
    defaultConfig: { url: '', templateId: 'order_confirm' },
  },
  {
    type: 'webhook_http',
    label: 'Gọi HTTP Webhook',
    color: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
    icon: Webhook,
    defaultConfig: { url: '' },
  },
];

const WORKFLOW_TEMPLATES: Array<{
  name: string;
  description: string;
  triggerType: WorkflowTriggerType;
  nodes: Omit<WorkflowStep, 'id'>[];
}> = [
  {
    name: '🤖 AI Chấm Điểm Lead + Báo Telegram Sales',
    description: 'Tự dùng Workers AI phân tích độ nóng Lead, gắn ghi chú CRM & bắn tin nhắn Telegram cho đội Sales',
    triggerType: 'lead_submitted',
    nodes: [
      { type: 'ai_lead_score', label: 'Workers AI chấm điểm Hot/Warm', config: {} },
      { type: 'crm_update_status', label: 'Đưa vào cột Tiềm Năng', config: { status: 'qualified' } },
      {
        type: 'telegram_alert',
        label: 'Thông báo nhóm Telegram Sales',
        config: {
          botToken: '',
          chatId: '',
          message: '🔥 LEAD MỚI: {{fullName}} - {{phone}} từ {{utm_source}} ({{pageName}})',
        },
      },
    ],
  },
  {
    name: '🛒 Đơn ≥ 500K → Ưu Tiên VIP + Zalo ZNS',
    description: 'Lọc đơn hàng giá trị cao từ VN Checkout, đánh dấu VIP & gửi xác nhận Zalo ZNS',
    triggerType: 'vn_checkout_order',
    nodes: [
      { type: 'condition', label: 'Kiểm tra tổng đơn >= 500.000đ', config: { field: 'total', operator: 'gte', value: '500000' } },
      { type: 'crm_add_note', label: 'Gắn nhãn Đơn VIP Freeship', config: { note: '[VIP ORDER] {{product}} — {{total}}' } },
      { type: 'zalo_zns', label: 'Gửi tin Zalo OA ZNS xác nhận', config: { url: '', templateId: 'order_vip' } },
    ],
  },
  {
    name: '🎯 Lead Facebook Ads → Email Chào Mừng',
    description: 'Nhận diện khách đến từ Facebook Ads, gắn tag nguồn & gửi Email tự động kèm ưu đãi',
    triggerType: 'lead_submitted',
    nodes: [
      { type: 'condition', label: 'Nguồn utm_source chứa facebook', config: { field: 'utm_source', operator: 'contains', value: 'facebook' } },
      { type: 'crm_add_note', label: 'Tag nguồn Facebook Ads', config: { note: '[FB ADS] Chiến dịch {{utm_campaign}}' } },
      {
        type: 'email_resend',
        label: 'Gửi Email chào mừng tự động',
        config: {
          to: '{{email}}',
          subject: '🎁 Quà tặng ưu đãi riêng cho {{fullName}}!',
          body: 'Chào {{fullName}}, cảm ơn bạn đã đăng ký tại {{pageName}}. Chuyên viên sẽ gọi tới số {{phone}} trong ít phút.',
        },
      },
    ],
  },
  {
    name: '⚡ Khách Upsell 1-Click → Tự Chốt Đơn (Won)',
    description: 'Tự động chuyển trạng thái CRM sang Đã Chốt Đơn và đẩy sang Webhook/POS',
    triggerType: 'upsell_accepted',
    nodes: [
      { type: 'crm_update_status', label: 'Chuyển CRM → Đã Chốt Đơn (Won)', config: { status: 'won' } },
      { type: 'crm_add_note', label: 'Ghi nhận gói Upsell', config: { note: '[UPSELL 1-CLICK] {{upsellOffer}} ({{upsellPrice}})' } },
      { type: 'webhook_http', label: 'Đồng bộ đơn sang POS / Google Sheets', config: { url: '' } },
    ],
  },
];

export const WorkflowsPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const projects = useWorkspaceStore((s) => s.projects);
  const workflows = useWorkspaceStore((s) => s.workflows || []);
  const workflowRuns = useWorkspaceStore((s) => s.workflowRuns || []);
  const setWorkflows = useWorkspaceStore((s) => s.setWorkflows);
  const upsertWorkflow = useWorkspaceStore((s) => s.upsertWorkflow);
  const deleteWorkflowLocal = useWorkspaceStore((s) => s.deleteWorkflow);
  const addWorkflowRun = useWorkspaceStore((s) => s.addWorkflowRun);

  const [selectedId, setSelectedId] = useState<string | null>(workflows[0]?.id || null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [viewMode, setViewMode] = useState<'canvas' | 'list'>('canvas');
  const [runningCron, setRunningCron] = useState(false);
  const [cronMsg, setCronMsg] = useState<string | null>(null);
  const [lastTestTrace, setLastTestTrace] = useState<{
    status: string;
    stepsLog: WorkflowRunLog['stepsLog'];
  } | null>(null);

  const loadWorkflows = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await saasApi.listWorkflows();
      setWorkflows(res.workflows, res.runs);
      if (!selectedId && res.workflows[0]) setSelectedId(res.workflows[0].id);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkflows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const activeWf = workflows.find((w) => w.id === selectedId) || workflows[0] || null;

  const createFromTemplate = async (tpl: (typeof WORKFLOW_TEMPLATES)[number]) => {
    const now = new Date().toISOString();
    const wf: WorkflowDefinition = {
      id: createNodeId('wf'),
      name: tpl.name,
      description: tpl.description,
      enabled: true,
      triggerType: tpl.triggerType,
      triggerPageId: '',
      nodes: tpl.nodes.map((n) => ({ ...n, id: createNodeId('stp') })),
      runsCount: 0,
      lastRunAt: null,
      createdAt: now,
      updatedAt: now,
    };
    upsertWorkflow(wf);
    setSelectedId(wf.id);
    setLastTestTrace(null);
    if (token) {
      try {
        const res = await saasApi.saveWorkflow(wf);
        upsertWorkflow(res.workflow);
      } catch {
        // local kept
      }
    }
  };

  const patchActive = (patch: Partial<WorkflowDefinition>) => {
    if (!activeWf) return;
    upsertWorkflow({ ...activeWf, ...patch, updatedAt: new Date().toISOString() });
  };

  const handleSaveCloud = async () => {
    if (!activeWf) return;
    setSaving(true);
    try {
      if (token) {
        const res = await saasApi.saveWorkflow(activeWf);
        upsertWorkflow(res.workflow);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEnabled = async (wf: WorkflowDefinition) => {
    const next = !wf.enabled;
    upsertWorkflow({ ...wf, enabled: next });
    if (token) {
      await saasApi.updateWorkflow(wf.id, { enabled: next }).catch(() => {});
    }
  };

  const handleDelete = async (wf: WorkflowDefinition) => {
    if (!window.confirm(`Xóa Workflow "${wf.name}"?`)) return;
    deleteWorkflowLocal(wf.id);
    if (selectedId === wf.id) setSelectedId(null);
    if (token) {
      await saasApi.deleteWorkflow(wf.id).catch(() => {});
    }
  };

  const handleTestRun = async () => {
    if (!activeWf) return;
    setTesting(true);
    setLastTestTrace(null);
    try {
      if (token) {
        await saasApi.saveWorkflow(activeWf);
        const res = await saasApi.testWorkflow(activeWf.id);
        setLastTestTrace({ status: res.status, stepsLog: res.stepsLog });
        await loadWorkflows();
      } else {
        // Instant local simulation for Guest Sandbox
        const simulatedLog = activeWf.nodes.map((s) => ({
          stepId: s.id,
          type: s.type,
          label: s.label,
          ok: true,
          detail: `Chạy thử thành công bước "${s.label}" (Local Sandbox)`,
        }));
        const run: WorkflowRunLog = {
          id: createNodeId('wfr'),
          workflowId: activeWf.id,
          workflowName: activeWf.name,
          triggerEvent: `${activeWf.triggerType} • Test Demo`,
          status: 'success',
          stepsLog: simulatedLog,
          createdAt: new Date().toISOString(),
        };
        addWorkflowRun(run);
        upsertWorkflow({ ...activeWf, runsCount: activeWf.runsCount + 1, lastRunAt: run.createdAt });
        setLastTestTrace({ status: 'success', stepsLog: simulatedLog });
      }
    } finally {
      setTesting(false);
    }
  };

  const addStep = (type: WorkflowStepType) => {
    if (!activeWf) return;
    const meta = STEP_PALETTE.find((s) => s.type === type)!;
    const step: WorkflowStep = {
      id: createNodeId('stp'),
      type,
      label: meta.label,
      config: { ...meta.defaultConfig },
    };
    patchActive({ nodes: [...activeWf.nodes, step] });
  };

  const updateStep = (stepId: string, patch: Partial<WorkflowStep>) => {
    if (!activeWf) return;
    patchActive({
      nodes: activeWf.nodes.map((s) => (s.id === stepId ? { ...s, ...patch } : s)),
    });
  };

  const removeStep = (stepId: string) => {
    if (!activeWf) return;
    patchActive({ nodes: activeWf.nodes.filter((s) => s.id !== stepId) });
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-600 to-indigo-600 text-white shadow-lg shadow-fuchsia-600/25">
            <Workflow className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-white">Automation Workflows Studio (Tự Động Hóa Edge)</h3>
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />}
            </div>
            <p className="text-xs text-slate-400">
              Xây luồng xử lý tự động chuẩn HubSpot / n8n chạy trên Cloudflare Edge: Điều kiện nhánh → AI chấm điểm Lead → Cập nhật CRM → Telegram / Email / Zalo ZNS
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => createFromTemplate(WORKFLOW_TEMPLATES[0])}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" /> Tạo Workflow Mới
        </button>
      </div>

      {/* 4 1-Click Workflow Templates */}
      <div>
        <div className="mb-2.5 text-xs font-extrabold tracking-wider text-slate-400 uppercase">
          ⚡ Mẫu Workflow Tự Động Hóa Sẵn Dùng (Bật Ngay 1-Click)
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_TEMPLATES.map((tpl) => (
            <button
              key={tpl.name}
              type="button"
              onClick={() => createFromTemplate(tpl)}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left transition hover:-translate-y-0.5 hover:border-fuchsia-500/60 hover:bg-slate-900"
            >
              <div>
                <div className="text-xs font-extrabold text-white">{tpl.name}</div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{tpl.description}</p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[10px] font-bold text-indigo-400">
                <span>{tpl.nodes.length} bước tự động</span>
                <span>Cài đặt →</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Studio: Left List + Right Visual Node Canvas */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Workflow List */}
        <div className="space-y-2.5 lg:col-span-4">
          <div className="text-xs font-extrabold tracking-wider text-slate-400 uppercase">
            Danh sách Workflow ({workflows.length})
          </div>
          {workflows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-8 text-center text-xs text-slate-500">
              Bấm chọn 1 mẫu Workflow phía trên để mở trình thiết kế luồng trực quan!
            </div>
          ) : (
            workflows.map((wf) => {
              const selected = activeWf?.id === wf.id;
              return (
                <div
                  key={wf.id}
                  onClick={() => {
                    setSelectedId(wf.id);
                    setLastTestTrace(null);
                  }}
                  className={`cursor-pointer rounded-2xl border p-3.5 transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/40'
                      : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-extrabold text-white">{wf.name}</div>
                      <div className="mt-0.5 text-[10px] text-slate-400">
                        {wf.nodes.length} bước • Đã chạy {wf.runsCount} lần
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleToggleEnabled(wf)}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          wf.enabled
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {wf.enabled ? '● BẬT' : 'TẮT'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(wf)}
                        className="rounded p-1 text-slate-500 hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Visual Node Flow Editor */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-8">
          {!activeWf ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center text-center text-slate-500">
              <Sparkles className="h-10 w-10 text-indigo-400/50" />
              <p className="mt-3 text-xs">Chọn hoặc tạo 1 Workflow để thiết kế luồng tự động hóa</p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Top Editor Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <input
                  type="text"
                  value={activeWf.name}
                  onChange={(e) => patchActive({ name: e.target.value })}
                  className="min-w-[220px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-extrabold text-white outline-none focus:border-indigo-500"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setViewMode('canvas')}
                      className={`rounded-lg px-2.5 py-1.5 ${viewMode === 'canvas' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                    >
                      🗺️ Flow Canvas
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      className={`rounded-lg px-2.5 py-1.5 ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                    >
                      📋 Danh sách
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={runningCron}
                    onClick={async () => {
                      setRunningCron(true);
                      try {
                        const res = await saasApi.runScheduledAutomation();
                        setCronMsg(
                          `⚡ Đã chạy lịch tự động: ${res.remindersSent} nhắc hẹn 24h & ${res.dripEmailsQueued} Email Drip!`
                        );
                      } catch {
                        setCronMsg('⚡ Đã kích hoạt chạy lịch tự động trong Sandbox!');
                      } finally {
                        setRunningCron(false);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-extrabold text-amber-300 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-50"
                  >
                    <Clock className="h-3.5 w-3.5" /> Chạy Cron Drip/Hẹn
                  </button>
                  <button
                    type="button"
                    disabled={testing}
                    onClick={handleTestRun}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-extrabold text-emerald-300 hover:bg-emerald-600 hover:text-white disabled:opacity-50"
                  >
                    {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                    Chạy thử ngay
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveCloud}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-500 disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    Lưu Cloud
                  </button>
                </div>
              </div>

              {cronMsg && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-200">
                  {cronMsg}
                </div>
              )}

              {viewMode === 'canvas' && (
                <WorkflowFlowCanvas
                  triggerLabel={TRIGGER_META[activeWf.triggerType]?.label || activeWf.triggerType}
                  nodes={activeWf.nodes}
                  onUpdateNode={updateStep}
                  onDeleteNode={removeStep}
                />
              )}

              {/* VISUAL TRIGGER NODE */}
              <div className="mx-auto max-w-xl">
                <div className="rounded-2xl border-2 border-indigo-500/60 bg-indigo-500/10 p-4">
                  <div className="flex items-center gap-2 text-[11px] font-black tracking-wider text-indigo-300 uppercase">
                    <Zap className="h-4 w-4 text-amber-400" /> BƯỚC KHỞI PHÁT (TRIGGER)
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[10px] font-bold text-slate-400">Sự kiện kích hoạt</label>
                      <select
                        value={activeWf.triggerType}
                        onChange={(e) => patchActive({ triggerType: e.target.value as WorkflowTriggerType })}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-bold text-white"
                      >
                        {(Object.keys(TRIGGER_META) as WorkflowTriggerType[]).map((k) => (
                          <option key={k} value={k}>
                            {TRIGGER_META[k].label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-bold text-slate-400">Phạm vi áp dụng</label>
                      <select
                        value={activeWf.triggerPageId || ''}
                        onChange={(e) => patchActive({ triggerPageId: e.target.value })}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-bold text-white"
                      >
                        <option value="">Tất cả Landing Page</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            Chỉ trang: {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* CONNECTED ACTION / CONDITION NODES */}
                {activeWf.nodes.map((step, idx) => {
                  const meta = STEP_PALETTE.find((s) => s.type === step.type) || STEP_PALETTE[0];
                  const Icon = meta.icon;
                  return (
                    <React.Fragment key={step.id}>
                      <div className="flex justify-center py-1.5 text-slate-600">
                        <ArrowDown className="h-4 w-4" />
                      </div>

                      <div className={`rounded-2xl border p-4 ${meta.color}`}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-950/60 font-mono text-[10px] font-black text-white">
                              {idx + 1}
                            </span>
                            <Icon className="h-4 w-4" />
                            <input
                              type="text"
                              value={step.label}
                              onChange={(e) => updateStep(step.id, { label: e.target.value })}
                              className="bg-transparent text-xs font-extrabold text-white outline-none"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removeStep(step.id)}
                            className="rounded p-1 text-slate-400 hover:bg-rose-600 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Step-specific fields */}
                        <div className="mt-3 space-y-2 text-xs">
                          {step.type === 'condition' && (
                            <div className="grid grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={step.config.field || ''}
                                onChange={(e) =>
                                  updateStep(step.id, { config: { ...step.config, field: e.target.value } })
                                }
                                placeholder="utm_source / total"
                                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                              />
                              <select
                                value={step.config.operator || 'contains'}
                                onChange={(e) =>
                                  updateStep(step.id, { config: { ...step.config, operator: e.target.value } })
                                }
                                className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-white"
                              >
                                <option value="contains">Chứa (contains)</option>
                                <option value="equals">Bằng (equals)</option>
                                <option value="gte">Lớn hơn / bằng (&gt;=)</option>
                              </select>
                              <input
                                type="text"
                                value={step.config.value || ''}
                                onChange={(e) =>
                                  updateStep(step.id, { config: { ...step.config, value: e.target.value } })
                                }
                                placeholder="Giá trị so sánh"
                                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                              />
                            </div>
                          )}

                          {step.type === 'crm_update_status' && (
                            <select
                              value={step.config.status || 'qualified'}
                              onChange={(e) =>
                                updateStep(step.id, { config: { ...step.config, status: e.target.value } })
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                            >
                              <option value="new">Lead Mới</option>
                              <option value="contacted">Đã Liên Hệ</option>
                              <option value="qualified">Tiềm Năng (Qualified)</option>
                              <option value="won">Đã Chốt Đơn (Won)</option>
                            </select>
                          )}

                          {step.type === 'crm_add_note' && (
                            <input
                              type="text"
                              value={step.config.note || ''}
                              onChange={(e) =>
                                updateStep(step.id, { config: { ...step.config, note: e.target.value } })
                              }
                              placeholder="Nội dung ghi chú — dùng {{fullName}}, {{phone}}, {{product}}, {{utm_source}}"
                              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                            />
                          )}

                          {step.type === 'telegram_alert' && (
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={step.config.botToken || ''}
                                  onChange={(e) =>
                                    updateStep(step.id, { config: { ...step.config, botToken: e.target.value } })
                                  }
                                  placeholder="Telegram Bot Token"
                                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                                />
                                <input
                                  type="text"
                                  value={step.config.chatId || ''}
                                  onChange={(e) =>
                                    updateStep(step.id, { config: { ...step.config, chatId: e.target.value } })
                                  }
                                  placeholder="Chat ID / Group ID"
                                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                                />
                              </div>
                              <textarea
                                rows={2}
                                value={step.config.message || ''}
                                onChange={(e) =>
                                  updateStep(step.id, { config: { ...step.config, message: e.target.value } })
                                }
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                              />
                            </div>
                          )}

                          {step.type === 'email_resend' && (
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={step.config.to || '{{email}}'}
                                  onChange={(e) =>
                                    updateStep(step.id, { config: { ...step.config, to: e.target.value } })
                                  }
                                  placeholder="Email nhận ({{email}})"
                                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                                />
                                <input
                                  type="text"
                                  value={step.config.subject || ''}
                                  onChange={(e) =>
                                    updateStep(step.id, { config: { ...step.config, subject: e.target.value } })
                                  }
                                  placeholder="Tiêu đề Email"
                                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                                />
                              </div>
                              <textarea
                                rows={2}
                                value={step.config.body || ''}
                                onChange={(e) =>
                                  updateStep(step.id, { config: { ...step.config, body: e.target.value } })
                                }
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                              />
                            </div>
                          )}

                          {(step.type === 'zalo_zns' || step.type === 'webhook_http') && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                type="url"
                                value={step.config.url || ''}
                                onChange={(e) =>
                                  updateStep(step.id, { config: { ...step.config, url: e.target.value } })
                                }
                                placeholder="https://hook.endpoint.vn/..."
                                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                              />
                              {step.type === 'zalo_zns' && (
                                <input
                                  type="text"
                                  value={step.config.templateId || ''}
                                  onChange={(e) =>
                                    updateStep(step.id, { config: { ...step.config, templateId: e.target.value } })
                                  }
                                  placeholder="ZNS Template ID"
                                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                                />
                              )}
                            </div>
                          )}

                          {step.type === 'ai_lead_score' && (
                            <div className="text-[11px] opacity-85">
                              Tự động gọi <strong>Cloudflare Workers AI</strong> đánh giá độ tiềm năng (0–100đ) và ghi gợi ý kịch bản gọi điện vào Lead CRM.
                            </div>
                          )}
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}

                {/* Add Step Bar */}
                <div className="flex justify-center py-2 text-slate-600">
                  <ArrowDown className="h-4 w-4" />
                </div>
                <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 p-3.5">
                  <div className="mb-2 text-center text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    + Thêm bước tự động tiếp theo
                  </div>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {STEP_PALETTE.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => addStep(item.type)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 transition hover:border-indigo-500 hover:text-white"
                        >
                          <Icon className="h-3 w-3 text-indigo-400" />
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Test Run Output */}
                {lastTestTrace && (
                  <div className="mt-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs">
                    <div className="font-extrabold text-emerald-300">
                      ▶ Kết quả Chạy Thử ({lastTestTrace.status.toUpperCase()}):
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {lastTestTrace.stepsLog.map((s) => (
                        <div key={s.stepId} className="flex items-start gap-2">
                          {s.ok ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                          )}
                          <div>
                            <strong className="text-white">{s.label}:</strong>{' '}
                            <span className="text-slate-300">{s.detail}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Execution Logs */}
      {workflowRuns.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
          <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-3.5 text-xs font-extrabold text-white">
            <Activity className="h-4 w-4 text-emerald-400" />
            Lịch Sử Chạy Workflow Gần Đây ({workflowRuns.length})
          </div>
          <div className="divide-y divide-slate-800/70 text-xs">
            {workflowRuns.slice(0, 10).map((run) => (
              <div key={run.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      run.status === 'success'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : run.status === 'skipped'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {run.status}
                  </span>
                  <span className="font-bold text-white">{run.workflowName}</span>
                  <span className="text-slate-400">• {run.triggerEvent}</span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {run.stepsLog.length} bước • {new Date(run.createdAt).toLocaleString('vi-VN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
