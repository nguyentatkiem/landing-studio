import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Flame,
  Loader2,
  Pause,
  Play,
  Plus,
  Rocket,
  Target,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import {
  createNodeId,
  slugify,
  useWorkspaceStore,
  type CampaignItem,
  type CampaignObjective,
  type CampaignStatus,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const CHANNELS = [
  { id: 'facebook', label: 'Facebook Ads', color: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  { id: 'tiktok', label: 'TikTok Ads', color: 'bg-pink-500/15 text-pink-400 border-pink-500/30' },
  { id: 'google', label: 'Google Ads', color: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  { id: 'zalo', label: 'Zalo OA / Ads', color: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30' },
  { id: 'email', label: 'Email / SMS', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
];

const OBJECTIVE_LABELS: Record<CampaignObjective, string> = {
  leads: 'Thu Lead Tư Vấn',
  sales: 'Chốt Đơn TMĐT',
  webinar: 'Đăng Ký Webinar',
  branding: 'Nhận Diện & Ra Mắt',
};

const STATUS_BADGES: Record<CampaignStatus, { label: string; cls: string }> = {
  active: { label: '● Đang chạy', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  scheduled: { label: 'Lên lịch', cls: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
  paused: { label: 'Tạm dừng', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  ended: { label: 'Đã kết thúc', cls: 'bg-slate-800 text-slate-400 border-slate-700' },
};

const CAMPAIGN_BLUEPRINTS: Array<{
  title: string;
  desc: string;
  objective: CampaignObjective;
  budgetVnd: number;
  goalLeads: number;
  utmCampaign: string;
  channels: string[];
}> = [
  {
    title: 'Flash Sale Chốt Đơn Đa Kênh',
    desc: 'Facebook + TikTok Ads dẫn về Landing Page chốt đơn VN Checkout & Upsell',
    objective: 'sales',
    budgetVnd: 15000000,
    goalLeads: 300,
    utmCampaign: 'flash-sale-t12',
    channels: ['facebook', 'tiktok', 'zalo'],
  },
  {
    title: 'Phễu Webinar / Khóa Học AI',
    desc: 'Thu học viên đăng ký giữ suất kết hợp Email & Telegram tự động',
    objective: 'webinar',
    budgetVnd: 8000000,
    goalLeads: 250,
    utmCampaign: 'webinar-ai-2026',
    channels: ['facebook', 'google', 'email'],
  },
  {
    title: 'Chiến Dịch BĐS / High-Ticket VIP',
    desc: 'Google Search + DTR từ khóa + Quiz Funnel sàng lọc khách hàng tiềm năng',
    objective: 'leads',
    budgetVnd: 35000000,
    goalLeads: 120,
    utmCampaign: 'vip-launch-q4',
    channels: ['google', 'facebook', 'zalo'],
  },
  {
    title: 'Ra Mắt Sản Phẩm Mới (Launch)',
    desc: 'Tạo độ phủ thương hiệu đa kênh + Vòng quay nhận mã Early Bird',
    objective: 'branding',
    budgetVnd: 20000000,
    goalLeads: 400,
    utmCampaign: 'new-product-launch',
    channels: ['tiktok', 'facebook', 'google'],
  },
];

export const CampaignsPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const projects = useWorkspaceStore((s) => s.projects);
  const leads = useWorkspaceStore((s) => s.leads);
  const campaigns = useWorkspaceStore((s) => s.campaigns || []);
  const setCampaigns = useWorkspaceStore((s) => s.setCampaigns);
  const upsertCampaign = useWorkspaceStore((s) => s.upsertCampaign);
  const deleteCampaignLocal = useWorkspaceStore((s) => s.deleteCampaign);

  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Create form state
  const [name, setName] = useState('');
  const [objective, setObjective] = useState<CampaignObjective>('leads');
  const [budgetVnd, setBudgetVnd] = useState(10000000);
  const [goalLeads, setGoalLeads] = useState(200);
  const [utmCampaign, setUtmCampaign] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(
    () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [selectedChannels, setSelectedChannels] = useState<string[]>(['facebook', 'tiktok']);
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCampaigns = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await saasApi.listCampaigns();
      setCampaigns(res.campaigns);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Enrich local guest campaigns with live metrics from local projects/leads
  const enrichedCampaigns = useMemo(() => {
    return campaigns.map((c) => {
      if (token && c.viewsCount !== undefined && c.leadsCount !== undefined) return c;
      const pidSet = new Set(c.pageIds);
      const viewsCount = projects
        .filter((p) => pidSet.has(p.id))
        .reduce((s, p) => s + (p.views || 0), 0);
      const matched = leads.filter(
        (l) =>
          pidSet.has(l.pageId) ||
          (c.utmCampaign &&
            l.utmCampaign &&
            l.utmCampaign.toLowerCase() === c.utmCampaign.toLowerCase())
      );
      return {
        ...c,
        viewsCount,
        leadsCount: matched.length,
        wonCount: matched.filter((l) => l.status === 'won').length,
      };
    });
  }, [campaigns, projects, leads, token]);

  const totalBudget = enrichedCampaigns.reduce((s, c) => s + (c.budgetVnd || 0), 0);
  const totalLeads = enrichedCampaigns.reduce((s, c) => s + (c.leadsCount || 0), 0);
  const activeCount = enrichedCampaigns.filter((c) => c.status === 'active').length;
  const avgCpl = totalLeads > 0 ? Math.round(totalBudget / totalLeads) : 0;

  const openFromBlueprint = (bp: (typeof CAMPAIGN_BLUEPRINTS)[number]) => {
    setName(bp.title);
    setObjective(bp.objective);
    setBudgetVnd(bp.budgetVnd);
    setGoalLeads(bp.goalLeads);
    setUtmCampaign(bp.utmCampaign);
    setSelectedChannels(bp.channels);
    setSelectedPageIds(projects[0] ? [projects[0].id] : []);
    setNotes(bp.desc);
    setModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const now = new Date().toISOString();
    const cleanUtm = utmCampaign.trim() || slugify(name);
    const draft: CampaignItem = {
      id: createNodeId('cmp'),
      name: name.trim(),
      objective,
      status: 'active',
      budgetVnd: Number(budgetVnd) || 0,
      goalLeads: Math.max(1, Number(goalLeads) || 100),
      startDate,
      endDate,
      utmCampaign: cleanUtm,
      channels: selectedChannels,
      pageIds: selectedPageIds,
      notes: notes.trim(),
      viewsCount: 0,
      leadsCount: 0,
      wonCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    try {
      if (token) {
        const res = await saasApi.createCampaign(draft);
        upsertCampaign(res.campaign);
      } else {
        upsertCampaign(draft);
      }
      setModalOpen(false);
      setName('');
      setUtmCampaign('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (c: CampaignItem) => {
    const nextStatus: CampaignStatus = c.status === 'active' ? 'paused' : 'active';
    upsertCampaign({ ...c, status: nextStatus });
    if (token) {
      await saasApi.updateCampaign(c.id, { status: nextStatus }).catch(() => {});
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Xóa chiến dịch "${title}"?`)) return;
    deleteCampaignLocal(id);
    if (token) {
      await saasApi.deleteCampaign(id).catch(() => {});
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25">
            <Rocket className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-white">Trung Tâm Quản Lý Chiến Dịch (Campaigns)</h3>
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />}
            </div>
            <p className="text-xs text-slate-400">
              Gom nhiều Landing Page vào từng chiến dịch quảng cáo, tự sinh link UTM theo kênh & đo tiến độ KPI / CPL theo thời gian thực
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setName('');
            setUtmCampaign('');
            setSelectedPageIds(projects[0] ? [projects[0].id] : []);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" /> Tạo Chiến Dịch Mới
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Đang hoạt động</span>
            <Flame className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-400">
            {activeCount} / {enrichedCampaigns.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tổng ngân sách Ads</span>
            <Wallet className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-white">
            {totalBudget.toLocaleString('vi-VN')}đ
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Leads từ chiến dịch</span>
            <Target className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-cyan-400">{totalLeads}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Chi phí / Lead (CPL)</span>
            <TrendingUp className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-amber-300">
            {avgCpl > 0 ? `${avgCpl.toLocaleString('vi-VN')}đ` : '—'}
          </div>
        </div>
      </div>

      {/* 4 Campaign Blueprints Quick-Start */}
      <div>
        <div className="mb-2.5 text-xs font-extrabold tracking-wider text-slate-400 uppercase">
          ✨ Khởi tạo nhanh từ Mẫu Chiến Dịch (1-Click Blueprints)
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CAMPAIGN_BLUEPRINTS.map((bp) => (
            <button
              key={bp.title}
              type="button"
              onClick={() => openFromBlueprint(bp)}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left transition hover:-translate-y-0.5 hover:border-indigo-500/60 hover:bg-slate-900"
            >
              <div>
                <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                  {OBJECTIVE_LABELS[bp.objective]}
                </span>
                <div className="mt-2 text-sm font-extrabold text-white">{bp.title}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{bp.desc}</p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[10px] font-bold text-indigo-400">
                <span>KPI: {bp.goalLeads} Leads</span>
                <span>Dùng mẫu →</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Campaigns List */}
      {enrichedCampaigns.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
          <Rocket className="mx-auto h-10 w-10 text-indigo-400/60" />
          <h4 className="mt-3 text-base font-extrabold text-white">Chưa có chiến dịch nào</h4>
          <p className="mt-1 text-xs text-slate-400">
            Chọn 1 mẫu chiến dịch phía trên hoặc bấm <strong>Tạo Chiến Dịch Mới</strong> để gom các Landing Page, gắn UTM theo kênh và đo hiệu quả Ads.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {enrichedCampaigns.map((c) => {
            const st = STATUS_BADGES[c.status] || STATUS_BADGES.active;
            const pct = Math.min(100, Math.round(((c.leadsCount || 0) / Math.max(1, c.goalLeads)) * 100));
            const cpl = c.leadsCount && c.leadsCount > 0 ? Math.round(c.budgetVnd / c.leadsCount) : 0;
            const linkedPages = projects.filter((p) => c.pageIds.includes(p.id));
            const primaryPage = linkedPages[0] || projects[0];

            return (
              <div
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${st.cls}`}>
                          {st.label}
                        </span>
                        <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
                          {OBJECTIVE_LABELS[c.objective]}
                        </span>
                        <span className="font-mono text-[10px] text-indigo-300">
                          utm_campaign={c.utmCampaign}
                        </span>
                      </div>
                      <h4 className="mt-2 text-base font-black text-white">{c.name}</h4>
                      {(c.startDate || c.endDate) && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Calendar className="h-3 w-3" /> {c.startDate || '...'} → {c.endDate || '...'}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title={c.status === 'active' ? 'Tạm dừng' : 'Chạy tiếp'}
                        onClick={() => handleToggleStatus(c)}
                        className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-300 hover:border-indigo-500 hover:text-white"
                      >
                        {c.status === 'active' ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        title="Xóa chiến dịch"
                        onClick={() => handleDelete(c.id, c.name)}
                        className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-400 hover:border-rose-500 hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Metrics Grid */}
                  <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-center text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400">Ngân sách</div>
                      <div className="mt-0.5 font-mono font-bold text-white">
                        {(c.budgetVnd / 1000000).toFixed(1)}Tr
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Lượt xem</div>
                      <div className="mt-0.5 font-mono font-bold text-indigo-300">{c.viewsCount || 0}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Leads / KPI</div>
                      <div className="mt-0.5 font-mono font-bold text-emerald-400">
                        {c.leadsCount || 0}/{c.goalLeads}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">CPL</div>
                      <div className="mt-0.5 font-mono font-bold text-amber-300">
                        {cpl > 0 ? `${Math.round(cpl / 1000)}K` : '—'}
                      </div>
                    </div>
                  </div>

                  {/* Goal Progress */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-400">Tiến độ mục tiêu Leads</span>
                      <span className="text-emerald-400">{pct}%</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        style={{ width: `${Math.max(3, pct)}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400"
                      />
                    </div>
                  </div>

                  {/* Auto-generated Channel UTM Links */}
                  {primaryPage && c.channels.length > 0 && (
                    <div className="mt-4 space-y-1.5 border-t border-slate-800/80 pt-3">
                      <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        Link Ads gắn UTM tự động ({linkedPages.length || 1} trang):
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {c.channels.map((ch) => {
                          const utmUrl = `${window.location.origin}/p/${primaryPage.slug}?utm_source=${ch}&utm_campaign=${c.utmCampaign}`;
                          const key = `${c.id}-${ch}`;
                          return (
                            <button
                              key={ch}
                              type="button"
                              onClick={() => copyText(key, utmUrl)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[10px] font-bold text-slate-200 transition hover:border-indigo-500 hover:text-indigo-300"
                            >
                              {copiedKey === key ? (
                                <Check className="h-3 w-3 text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3 text-slate-400" />
                              )}
                              <span className="capitalize">{ch}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Campaign Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <h3 className="text-base font-extrabold text-white">Tạo Chiến Dịch Quảng Cáo Mới</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="max-h-[80vh] space-y-4 overflow-y-auto p-5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-300">Tên chiến dịch *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VD: Flash Sale Skincare 12.12 — Facebook & TikTok"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-300">Mục tiêu</label>
                  <select
                    value={objective}
                    onChange={(e) => setObjective(e.target.value as CampaignObjective)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  >
                    {Object.entries(OBJECTIVE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-300">Ngân sách (VNĐ)</label>
                  <input
                    type="number"
                    min={0}
                    step={500000}
                    value={budgetVnd}
                    onChange={(e) => setBudgetVnd(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-300">Mục tiêu KPI Leads</label>
                  <input
                    type="number"
                    min={1}
                    value={goalLeads}
                    onChange={(e) => setGoalLeads(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-300">Mã utm_campaign</label>
                  <input
                    type="text"
                    value={utmCampaign}
                    onChange={(e) => setUtmCampaign(e.target.value)}
                    placeholder="flash-sale-12-12"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-300">Ngày bắt đầu</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-300">Ngày kết thúc</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-bold text-slate-300">Kênh chạy quảng cáo</label>
                <div className="flex flex-wrap gap-1.5">
                  {CHANNELS.map((ch) => {
                    const active = selectedChannels.includes(ch.id);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() =>
                          setSelectedChannels((prev) =>
                            prev.includes(ch.id) ? prev.filter((x) => x !== ch.id) : [...prev, ch.id]
                          )
                        }
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'border-indigo-500 bg-indigo-600 text-white'
                            : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-white'
                        }`}
                      >
                        {ch.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-bold text-slate-300">
                  Landing Page thuộc chiến dịch ({selectedPageIds.length} đã chọn)
                </label>
                <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  {projects.map((p) => {
                    const checked = selectedPageIds.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 hover:bg-slate-900"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedPageIds((prev) =>
                                prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                              )
                            }
                            className="h-4 w-4 accent-indigo-600"
                          />
                          <span className="font-semibold text-white">{p.name}</span>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">/p/{p.slug}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 font-bold text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 font-extrabold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Tạo chiến dịch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
