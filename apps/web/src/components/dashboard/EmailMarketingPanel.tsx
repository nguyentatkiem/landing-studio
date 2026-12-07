import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  Mail,
  Monitor,
  MousePointerClick,
  Plus,
  Save,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  EMAIL_TEMPLATE_PRESETS,
  createDefaultEmailBlock,
  renderEmailBlocksToHtml,
  useWorkspaceStore,
  type EmailBlockNode,
  type EmailBlockType,
  type EmailCampaignRecord,
  type EmailDripStep,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const LOCAL_EMAIL_KEY = 'landing-studio-email-campaigns-v1';

const BLOCK_PALETTE: Array<{ type: EmailBlockType; label: string }> = [
  { type: 'header', label: '🏷️ Header Thương Hiệu' },
  { type: 'hero', label: '🖼️ Hero Banner + Ảnh' },
  { type: 'text', label: '📝 Đoạn Văn Bản' },
  { type: 'coupon', label: '🎟️ Khung Mã Giảm Giá' },
  { type: 'product', label: '🛍️ Thẻ Sản Phẩm' },
  { type: 'button', label: '🔘 Nút CTA Chuyển Đổi' },
  { type: 'divider', label: '➖ Đường Kẻ Ngăn' },
  { type: 'footer', label: '📌 Footer + Hủy ĐK' },
];

function loadLocalCampaigns(): EmailCampaignRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_EMAIL_KEY);
    return raw ? (JSON.parse(raw) as EmailCampaignRecord[]) : [];
  } catch {
    return [];
  }
}

export const EmailMarketingPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const user = useWorkspaceStore((s) => s.user);

  const [subTab, setSubTab] = useState<'campaigns' | 'builder'>('campaigns');
  const [campaigns, setCampaigns] = useState<EmailCampaignRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Builder state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('Chiến dịch Chào mừng & Tặng quà -20%');
  const [type, setType] = useState<'broadcast' | 'drip'>('broadcast');
  const [subject, setSubject] = useState(EMAIL_TEMPLATE_PRESETS[0].subject);
  const [targetTag, setTargetTag] = useState('');
  const [blocks, setBlocks] = useState<EmailBlockNode[]>(EMAIL_TEMPLATE_PRESETS[0].blocks);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    EMAIL_TEMPLATE_PRESETS[0].blocks[1]?.id || null
  );
  const [dripSteps, setDripSteps] = useState<EmailDripStep[]>([
    { id: 'dr_0', delayDays: 0, subject: '🎁 Ngày 0: Chào mừng & Quà tặng -20%', blocks: EMAIL_TEMPLATE_PRESETS[0].blocks },
    { id: 'dr_2', delayDays: 2, subject: '🔥 Ngày 2: Case study & Ưu đãi sắp hết hạn', blocks: EMAIL_TEMPLATE_PRESETS[2].blocks },
    { id: 'dr_5', delayDays: 5, subject: '👑 Ngày 5: Đặc quyền VIP cuối cùng dành cho bạn', blocks: EMAIL_TEMPLATE_PRESETS[5].blocks },
  ]);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4000);
  };

  useEffect(() => {
    if (!token) {
      let local = loadLocalCampaigns();
      if (local.length === 0) {
        const now = new Date().toISOString();
        local = [
          {
            id: 'emc_demo_1',
            name: 'Chào mừng Lead Mới & Tặng Mã -20%',
            type: 'broadcast',
            status: 'sent',
            subject: EMAIL_TEMPLATE_PRESETS[0].subject,
            targetTag: '#FormLead',
            blocks: EMAIL_TEMPLATE_PRESETS[0].blocks,
            sentCount: 128,
            openCount: 61,
            clickCount: 24,
            unsubCount: 1,
            lastSentAt: now,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 'emc_demo_2',
            name: 'Chuỗi Drip Chăm Sóc 7 Ngày (Tự Động)',
            type: 'drip',
            status: 'active',
            subject: 'Chuỗi 3 Email Chăm Sóc Tự Động',
            targetTag: '#HotLead',
            blocks: EMAIL_TEMPLATE_PRESETS[1].blocks,
            steps: dripSteps,
            sentCount: 84,
            openCount: 47,
            clickCount: 19,
            unsubCount: 0,
            lastSentAt: now,
            createdAt: now,
            updatedAt: now,
          },
        ];
        localStorage.setItem(LOCAL_EMAIL_KEY, JSON.stringify(local));
      }
      setCampaigns(local);
      return;
    }

    setLoading(true);
    saasApi
      .listEmailCampaigns()
      .then((res) => setCampaigns(res.campaigns))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const previewHtml = useMemo(
    () =>
      renderEmailBlocksToHtml(blocks, {
        vars: {
          fullName: 'Nguyễn Minh Anh',
          email: 'minhanh@example.com',
          brand: user?.name || 'LandingStudio',
        },
        baseUrl: window.location.origin,
        campaignId: editingId || 'preview',
        eventToken: 'preview',
      }),
    [blocks, user?.name, editingId]
  );

  const selectedBlock = useMemo(
    () => blocks.find((b) => b.id === selectedBlockId) || blocks[0] || null,
    [blocks, selectedBlockId]
  );

  const applyTemplatePreset = (presetId: string) => {
    const preset = EMAIL_TEMPLATE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const cloned = preset.blocks.map((b) => ({
      ...b,
      id: `eb_${b.type}_${Math.random().toString(36).slice(2, 7)}`,
      props: { ...b.props },
    }));
    setName(preset.name);
    setSubject(preset.subject);
    setBlocks(cloned);
    setSelectedBlockId(cloned[1]?.id || cloned[0]?.id || null);
    setSubTab('builder');
    flash(`Đã nạp mẫu "${preset.name}" vào Visual Email Builder!`);
  };

  const openCampaignInBuilder = (c: EmailCampaignRecord) => {
    setEditingId(c.id);
    setName(c.name);
    setType(c.type);
    setSubject(c.subject);
    setTargetTag(c.targetTag || '');
    setBlocks(c.blocks.length ? c.blocks : EMAIL_TEMPLATE_PRESETS[0].blocks);
    if (c.steps && c.steps.length > 0) setDripSteps(c.steps);
    setSelectedBlockId(c.blocks[0]?.id || null);
    setSubTab('builder');
  };

  const updateSelectedProp = (key: string, value: string) => {
    if (!selectedBlock) return;
    setBlocks((prev) =>
      prev.map((b) => (b.id === selectedBlock.id ? { ...b, props: { ...b.props, [key]: value } } : b))
    );
  };

  const addBlock = (bType: EmailBlockType) => {
    const created = createDefaultEmailBlock(bType);
    setBlocks((prev) => [...prev, created]);
    setSelectedBlockId(created.id);
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= blocks.length) return;
    const arr = [...blocks];
    const [item] = arr.splice(idx, 1);
    arr.splice(target, 0, item);
    setBlocks(arr);
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    if (selectedBlockId === id) setSelectedBlockId(null);
  };

  const handleSaveCampaign = async () => {
    if (!name.trim() || !subject.trim()) {
      flash('Vui lòng nhập tên chiến dịch & tiêu đề Email.');
      return;
    }
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const payload: Partial<EmailCampaignRecord> = {
        id: editingId || undefined,
        name: name.trim(),
        type,
        status: type === 'drip' ? 'active' : 'draft',
        subject: subject.trim(),
        targetTag: targetTag.trim(),
        blocks,
        steps: type === 'drip' ? dripSteps : [],
      };

      if (!token) {
        const id = editingId || `emc_${Date.now().toString(36)}`;
        const existing = campaigns.find((c) => c.id === id);
        const rec: EmailCampaignRecord = {
          id,
          name: payload.name!,
          type,
          status: (payload.status as any) || 'draft',
          subject: payload.subject!,
          targetTag: payload.targetTag,
          blocks,
          steps: payload.steps,
          sentCount: existing?.sentCount || 0,
          openCount: existing?.openCount || 0,
          clickCount: existing?.clickCount || 0,
          unsubCount: existing?.unsubCount || 0,
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };
        const next = existing
          ? campaigns.map((c) => (c.id === id ? rec : c))
          : [rec, ...campaigns];
        setCampaigns(next);
        setEditingId(id);
        localStorage.setItem(LOCAL_EMAIL_KEY, JSON.stringify(next));
        flash(`Đã lưu chiến dịch "${rec.name}"!`);
        setSubTab('campaigns');
        return;
      }

      const res = await saasApi.saveEmailCampaign(payload);
      setCampaigns((prev) => {
        const exists = prev.some((c) => c.id === res.campaign.id);
        return exists
          ? prev.map((c) => (c.id === res.campaign.id ? res.campaign : c))
          : [res.campaign, ...prev];
      });
      setEditingId(res.campaign.id);
      flash(`Đã lưu chiến dịch "${res.campaign.name}" lên Cloudflare D1!`);
      setSubTab('campaigns');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi lưu chiến dịch Email');
    } finally {
      setSaving(false);
    }
  };

  const handleSendCampaign = async (c: EmailCampaignRecord, askTestEmail = false) => {
    let testEmail: string | undefined;
    if (askTestEmail) {
      const entered = window.prompt('Nhập địa chỉ Email để gửi thử bản xem trước:', user?.email || '');
      if (!entered || !entered.includes('@')) return;
      testEmail = entered.trim();
    }

    setBusyId(c.id);
    try {
      const renderedHtml = renderEmailBlocksToHtml(c.blocks, {
        vars: { brand: user?.name || 'LandingStudio' },
        baseUrl: window.location.origin,
        campaignId: c.id,
        eventToken: `ev_${Date.now().toString(36)}`,
      });

      if (!token) {
        const next = campaigns.map((item) =>
          item.id === c.id
            ? {
                ...item,
                status: c.type === 'drip' ? ('active' as const) : ('sent' as const),
                sentCount: item.sentCount + (testEmail ? 1 : 12),
                lastSentAt: new Date().toISOString(),
              }
            : item
        );
        setCampaigns(next);
        localStorage.setItem(LOCAL_EMAIL_KEY, JSON.stringify(next));
        flash(
          testEmail
            ? `Đã mô phỏng gửi thử Email tới ${testEmail} (Đăng nhập Cloud D1 để bật gửi thật qua Resend)!`
            : `Đã kích hoạt chiến dịch "${c.name}" trong Sandbox!`
        );
        return;
      }

      const res = await saasApi.sendEmailCampaign(c.id, { renderedHtml, testEmail });
      setCampaigns((prev) =>
        prev.map((item) =>
          item.id === c.id
            ? {
                ...item,
                status: c.type === 'drip' ? 'active' : 'sent',
                sentCount: item.sentCount + res.sentCount,
                lastSentAt: new Date().toISOString(),
              }
            : item
        )
      );
      flash(
        res.mode === 'resend-live'
          ? `🚀 Đã gửi thật ${res.sentCount} Email qua Resend (có Edge Open/Click Tracking)!`
          : `✅ Edge Preview đã xử lý ${res.sentCount}/${res.totalEligible} người nhận (gắn RESEND_API_KEY để phát Email thật).`
      );
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi gửi chiến dịch');
    } finally {
      setBusyId(null);
    }
  };

  const totals = useMemo(() => {
    const sent = campaigns.reduce((a, c) => a + c.sentCount, 0);
    const open = campaigns.reduce((a, c) => a + c.openCount, 0);
    const click = campaigns.reduce((a, c) => a + c.clickCount, 0);
    return {
      sent,
      openRate: sent > 0 ? ((open / sent) * 100).toFixed(1) : '0.0',
      clickRate: sent > 0 ? ((click / sent) * 100).toFixed(1) : '0.0',
    };
  }, [campaigns]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-950 p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-[10px] font-black text-amber-300 ring-1 ring-amber-400/30">
            <Mail className="h-3.5 w-3.5" /> PHASE 23 • VISUAL EMAIL BUILDER, BROADCAST & DRIP SEQUENCES
          </div>
          <h2 className="mt-2 text-xl font-black text-white">
            Email Marketing Kéo Thả, Broadcast & Chuỗi Drip Tự Động
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            8 mẫu Email chuyển đổi cao + trình thiết kế kéo thả + Cloudflare Edge Tracking đo Open Rate, Click Rate & Hủy đăng ký.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setSubTab('campaigns')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                subTab === 'campaigns' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Chiến Dịch ({campaigns.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('builder')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                subTab === 'builder' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              ✨ Visual Email Builder
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              applyTemplatePreset('welcome-lead');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-black text-slate-950 shadow hover:bg-amber-400"
          >
            <Plus className="h-4 w-4" /> Tạo Email Mới
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {/* SUBTAB 1: CAMPAIGNS LIST + 8 TEMPLATES */}
      {subTab === 'campaigns' && (
        <div className="space-y-6">
          {/* 3 Email KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
                <span>Tổng Email Đã Gửi</span>
                <Send className="h-4 w-4 text-indigo-400" />
              </div>
              <div className="mt-2 text-2xl font-black text-white">{totals.sent.toLocaleString('vi-VN')}</div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
                <span>Tỷ Lệ Mở Mail (Open Rate)</span>
                <Eye className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2 text-2xl font-black text-emerald-400">{totals.openRate}%</div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
                <span>Tỷ Lệ Click Link (CTR)</span>
                <MousePointerClick className="h-4 w-4 text-amber-400" />
              </div>
              <div className="mt-2 text-2xl font-black text-amber-300">{totals.clickRate}%</div>
            </div>
          </div>

          {/* Active Campaigns */}
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
            </div>
          ) : (
            <div className="space-y-3">
              {campaigns.map((c) => {
                const openPct = c.sentCount > 0 ? Math.round((c.openCount / c.sentCount) * 100) : 0;
                const clickPct = c.sentCount > 0 ? Math.round((c.clickCount / c.sentCount) * 100) : 0;
                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:flex-row lg:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                            c.type === 'drip'
                              ? 'bg-fuchsia-500/20 text-fuchsia-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {c.type === 'drip' ? '⏱️ Drip Sequence' : '📣 Broadcast'}
                        </span>
                        <h3 className="text-sm font-extrabold text-white">{c.name}</h3>
                        {c.targetTag && (
                          <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-bold text-indigo-300">
                            Tag: {c.targetTag}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-400">Tiêu đề: {c.subject}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-3 text-center text-xs">
                        <div>
                          <div className="text-[10px] text-slate-500">Đã gửi</div>
                          <div className="font-black text-white">{c.sentCount}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500">Mở mail</div>
                          <div className="font-black text-emerald-400">{openPct}%</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500">Click</div>
                          <div className="font-black text-amber-300">{clickPct}%</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openCampaignInBuilder(c)}
                          className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-indigo-500 hover:text-white"
                        >
                          Sửa giao diện
                        </button>
                        <button
                          type="button"
                          disabled={busyId === c.id}
                          onClick={() => handleSendCampaign(c, true)}
                          className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-bold text-slate-300 hover:border-amber-500"
                        >
                          Gửi thử
                        </button>
                        <button
                          type="button"
                          disabled={busyId === c.id}
                          onClick={() => handleSendCampaign(c, false)}
                          className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
                        >
                          {busyId === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                          {c.type === 'drip' ? 'Kích hoạt' : 'Gửi Ngay'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Xóa chiến dịch "${c.name}"?`)) return;
                            const next = campaigns.filter((x) => x.id !== c.id);
                            setCampaigns(next);
                            if (token) await saasApi.deleteEmailCampaign(c.id).catch(() => {});
                            else localStorage.setItem(LOCAL_EMAIL_KEY, JSON.stringify(next));
                          }}
                          className="rounded-xl p-1.5 text-slate-500 hover:bg-rose-600 hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 8 Vietnamese Email Templates Gallery */}
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-extrabold tracking-wider text-slate-400 uppercase">
              <Sparkles className="h-4 w-4 text-amber-400" /> Kho 8 Mẫu Email Marketing Chuyển Đổi Cao (1-Click Mở Builder)
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {EMAIL_TEMPLATE_PRESETS.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    applyTemplatePreset(tpl.id);
                  }}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition hover:border-amber-500/60"
                >
                  <div>
                    <span
                      style={{ backgroundColor: `${tpl.accentColor}26`, color: tpl.accentColor }}
                      className="rounded-full px-2 py-0.5 text-[10px] font-black"
                    >
                      {tpl.category}
                    </span>
                    <div className="mt-2 text-xs font-extrabold text-white">{tpl.name}</div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">{tpl.subject}</p>
                  </div>
                  <div className="mt-3 text-[11px] font-bold text-indigo-300">Dùng mẫu này →</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: VISUAL DRAG-AND-DROP EMAIL BUILDER */}
      {subTab === 'builder' && (
        <div className="space-y-4">
          {/* Campaign Config Bar */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:grid-cols-12">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tên chiến dịch..."
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-white outline-none focus:border-indigo-500 lg:col-span-3"
            />
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Tiêu đề Email (hỗ trợ {{fullName}})..."
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 lg:col-span-4"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'broadcast' | 'drip')}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-white outline-none lg:col-span-2"
            >
              <option value="broadcast">📣 Gửi 1 lần (Broadcast)</option>
              <option value="drip">⏱️ Chuỗi Drip theo ngày</option>
            </select>
            <input
              type="text"
              value={targetTag}
              onChange={(e) => setTargetTag(e.target.value)}
              placeholder="Lọc Tag (VD: #VIP)..."
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 lg:col-span-2"
            />
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveCampaign}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white hover:bg-emerald-500 disabled:opacity-50 lg:col-span-1"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Lưu
            </button>
          </div>

          {type === 'drip' && (
            <div className="rounded-2xl border border-fuchsia-500/30 bg-fuchsia-950/20 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-black text-fuchsia-300">
                <Clock className="h-4 w-4" /> Lịch Chạy Chuỗi Drip Sequence Tự Động
              </div>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                {dripSteps.map((st, idx) => (
                  <div key={st.id} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-fuchsia-300">Bước {idx + 1}</span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                        {st.delayDays === 0 ? 'Gửi ngay' : `Sau +${st.delayDays} ngày`}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={st.subject}
                      onChange={(e) =>
                        setDripSteps((prev) =>
                          prev.map((x) => (x.id === st.id ? { ...x, subject: e.target.value } : x))
                        )
                      }
                      className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-white outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3-Column Builder Workspace */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left: Block Palette & Structure */}
            <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-3">
              <div>
                <div className="mb-2 text-[11px] font-black text-slate-400 uppercase">Thêm khối Email</div>
                <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
                  {BLOCK_PALETTE.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => addBlock(item.type)}
                      className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-left text-[11px] font-bold text-slate-200 transition hover:border-indigo-500 hover:text-white"
                    >
                      + {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-[11px] font-black text-slate-400 uppercase">
                  Thứ tự các khối ({blocks.length})
                </div>
                <div className="space-y-1.5">
                  {blocks.map((b, idx) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBlockId(b.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${
                        selectedBlock?.id === b.id
                          ? 'border-indigo-500 bg-indigo-600/20 text-white'
                          : 'border-slate-800 bg-slate-950 text-slate-400'
                      }`}
                    >
                      <span className="truncate uppercase">{idx + 1}. {b.type}</span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveBlock(idx, -1);
                          }}
                          className="p-0.5 hover:text-white"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveBlock(idx, 1);
                          }}
                          className="p-0.5 hover:text-white"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeBlock(b.id);
                          }}
                          className="p-0.5 hover:text-rose-400"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Center: Live Email Preview (Desktop / Mobile) */}
            <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-300">
                  Xem trước HTML Email (đã nhúng Edge Open Pixel & Click Tracking)
                </span>
                <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('desktop')}
                    className={`rounded-md p-1.5 ${previewMode === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('mobile')}
                    className={`rounded-md p-1.5 ${previewMode === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-1 justify-center overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-3">
                <iframe
                  title="Email Live Preview"
                  srcDoc={previewHtml}
                  className={`h-[560px] rounded-xl bg-white shadow-xl transition-all ${
                    previewMode === 'mobile' ? 'w-[375px]' : 'w-full'
                  }`}
                />
              </div>
            </div>

            {/* Right: Selected Block Property Inspector */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-3">
              <div className="mb-3 text-[11px] font-black text-slate-400 uppercase">
                Thuộc tính khối {selectedBlock ? `(${selectedBlock.type})` : ''}
              </div>
              {selectedBlock ? (
                <div className="space-y-3">
                  {Object.entries(selectedBlock.props || {}).map(([k, v]) => (
                    <div key={k}>
                      <label className="mb-1 block text-[11px] font-bold text-slate-400 capitalize">
                        {k}
                      </label>
                      {k.toLowerCase().includes('color') ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={String(v || '#4f46e5')}
                            onChange={(e) => updateSelectedProp(k, e.target.value)}
                            className="h-8 w-10 cursor-pointer rounded border border-slate-700 bg-slate-950"
                          />
                          <input
                            type="text"
                            value={String(v || '')}
                            onChange={(e) => updateSelectedProp(k, e.target.value)}
                            className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none"
                          />
                        </div>
                      ) : k === 'body' || k === 'subtitle' || k === 'description' ? (
                        <textarea
                          rows={4}
                          value={String(v || '')}
                          onChange={(e) => updateSelectedProp(k, e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                        />
                      ) : (
                        <input
                          type="text"
                          value={String(v || '')}
                          onChange={(e) => updateSelectedProp(k, e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                        />
                      )}
                    </div>
                  ))}
                  <p className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-[10px] leading-relaxed text-slate-400">
                    Mẹo: Dùng <code className="text-indigo-300">{'{{fullName}}'}</code> hoặc{' '}
                    <code className="text-indigo-300">{'{{brand}}'}</code> để cá nhân hóa tên từng khách hàng tự động khi gửi.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500">Chọn một khối bên trái để chỉnh sửa nội dung & màu sắc.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
