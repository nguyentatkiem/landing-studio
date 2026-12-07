import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Layers,
  Loader2,
  Palette,
  Play,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_WHITELABEL_SETTINGS,
  INDUSTRY_SNAPSHOT_BLUEPRINTS,
  useWorkspaceStore,
  type AgencySnapshotRecord,
  type AgencySubAccount,
  type IndustrySnapshotBlueprint,
  type WhiteLabelSettings,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const LOCAL_SUBACCOUNTS_KEY = 'landing-studio-subaccounts-v1';
const LOCAL_WL_KEY = 'landing-studio-whitelabel-v1';
const LOCAL_SNAPSHOTS_KEY = 'landing-studio-snapshots-v1';

interface AgencyWhiteLabelPanelProps {
  activeSubAccountName?: string | null;
  onSelectSubAccount?: (sub: AgencySubAccount | null) => void;
  onWhiteLabelChanged?: (wl: WhiteLabelSettings) => void;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const AgencyWhiteLabelPanel: React.FC<AgencyWhiteLabelPanelProps> = ({
  activeSubAccountName,
  onSelectSubAccount,
  onWhiteLabelChanged,
}) => {
  const token = useWorkspaceStore((s) => s.token);
  const createProject = useWorkspaceStore((s) => s.createProject);
  const saveProject = useWorkspaceStore((s) => s.saveProject);

  const [subTab, setSubTab] = useState<'subaccounts' | 'snapshots' | 'whitelabel'>('subaccounts');
  const [subAccounts, setSubAccounts] = useState<AgencySubAccount[]>([]);
  const [snapshots, setSnapshots] = useState<AgencySnapshotRecord[]>([]);
  const [wl, setWl] = useState<WhiteLabelSettings>(DEFAULT_WHITELABEL_SETTINGS);
  const [loading, setLoading] = useState(false);
  const [deployingId, setDeployingId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [newSub, setNewSub] = useState({
    name: '',
    industry: 'Làm đẹp & Spa',
    ownerEmail: '',
    customDomain: '',
    primaryColor: '#4f46e5',
  });
  const [targetSubId, setTargetSubId] = useState<string>('');

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4000);
  };

  useEffect(() => {
    if (!token) {
      const now = new Date().toISOString();
      let localSubs = loadJson<AgencySubAccount[]>(LOCAL_SUBACCOUNTS_KEY, []);
      if (localSubs.length === 0) {
        localSubs = [
          {
            id: 'sub_demo_1',
            name: 'Aura Luxury Spa — Chi nhánh Q1',
            industry: 'Làm đẹp & Spa',
            ownerEmail: 'ceo@auraspa.vn',
            customDomain: 'promo.auraspa.vn',
            primaryColor: '#db2777',
            status: 'active',
            snapshotApplied: 'Snapshot Spa & Thẩm Mỹ Viện Toàn Diện',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 'sub_demo_2',
            name: 'Nha Khoa SmilePro Sài Gòn',
            industry: 'Nha khoa & Y tế',
            ownerEmail: 'admin@smilepro.vn',
            customDomain: 'datlich.smilepro.vn',
            primaryColor: '#0284c7',
            status: 'active',
            snapshotApplied: 'Snapshot Nha Khoa Implant & Dán Sứ',
            createdAt: now,
            updatedAt: now,
          },
        ];
        localStorage.setItem(LOCAL_SUBACCOUNTS_KEY, JSON.stringify(localSubs));
      }
      setSubAccounts(localSubs);
      setSnapshots(loadJson<AgencySnapshotRecord[]>(LOCAL_SNAPSHOTS_KEY, []));
      setWl(loadJson<WhiteLabelSettings>(LOCAL_WL_KEY, DEFAULT_WHITELABEL_SETTINGS));
      return;
    }

    setLoading(true);
    Promise.all([saasApi.listSubAccounts(), saasApi.getWhiteLabel(), saasApi.listSnapshots()])
      .then(([sRes, wlRes, snpRes]) => {
        setSubAccounts(sRes.subAccounts);
        setWl(wlRes.settings);
        setSnapshots(snpRes.snapshots);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const handleCreateSubAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSub.name.trim() || !newSub.ownerEmail.includes('@')) return;

    if (!token) {
      const now = new Date().toISOString();
      const created: AgencySubAccount = {
        id: `sub_${Date.now().toString(36)}`,
        name: newSub.name.trim(),
        industry: newSub.industry,
        ownerEmail: newSub.ownerEmail.trim().toLowerCase(),
        customDomain: newSub.customDomain.trim(),
        primaryColor: newSub.primaryColor,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      };
      const next = [created, ...subAccounts];
      setSubAccounts(next);
      localStorage.setItem(LOCAL_SUBACCOUNTS_KEY, JSON.stringify(next));
      setNewSub({ name: '', industry: 'Làm đẹp & Spa', ownerEmail: '', customDomain: '', primaryColor: '#4f46e5' });
      flash(`✅ Đã tạo Sub-Account "${created.name}"!`);
      return;
    }

    try {
      const res = await saasApi.createSubAccount(newSub);
      setSubAccounts((prev) => [res.subAccount, ...prev]);
      setNewSub({ name: '', industry: 'Làm đẹp & Spa', ownerEmail: '', customDomain: '', primaryColor: '#4f46e5' });
      flash(`✅ Đã khởi tạo Sub-Account "${res.subAccount.name}" trên Cloudflare D1!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi tạo Sub-Account');
    }
  };

  const handleDeploySnapshot = async (bp: IndustrySnapshotBlueprint) => {
    setDeployingId(bp.id);
    try {
      // Create actual Landing Pages from the snapshot blueprint!
      for (let i = 0; i < Math.min(2, bp.templateIds.length); i += 1) {
        const tplId = bp.templateIds[i];
        let created = createProject(`[${bp.industry}] ${bp.name.slice(0, 26)} #${i + 1}`, tplId);
        created = { ...created, status: 'published', folder: bp.industry };
        saveProject(created);
        if (token) {
          try {
            const res = await saasApi.upsertPage(created);
            saveProject(res.page);
          } catch {
            // ignore
          }
        }
      }

      if (token) {
        const res = await saasApi.createSnapshot({
          name: bp.name,
          industry: bp.industry,
          bundleSummary: bp.tagline,
          subAccountId: targetSubId || undefined,
        });
        setSnapshots((prev) => [res.snapshot, ...prev]);
        if (targetSubId) {
          setSubAccounts((prev) =>
            prev.map((s) => (s.id === targetSubId ? { ...s, snapshotApplied: bp.name } : s))
          );
        }
        flash(
          `🚀 Đã triển khai 1-Click "${bp.name}" (Mã chia sẻ: ${res.snapshot.shareCode}) — các Landing Page đã sẵn sàng trong tab Dự án!`
        );
      } else {
        const rec: AgencySnapshotRecord = {
          id: `snp_${Date.now().toString(36)}`,
          shareCode: `SNP-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
          name: bp.name,
          industry: bp.industry,
          bundleSummary: bp.tagline,
          installsCount: 1,
          createdAt: new Date().toISOString(),
        };
        const next = [rec, ...snapshots];
        setSnapshots(next);
        localStorage.setItem(LOCAL_SNAPSHOTS_KEY, JSON.stringify(next));
        flash(`🚀 Đã cài đặt "${bp.name}" (Mã: ${rec.shareCode}) & sinh Landing Page vào Dự án!`);
      }
    } finally {
      setDeployingId(null);
    }
  };

  const handleSaveWhiteLabel = async () => {
    localStorage.setItem(LOCAL_WL_KEY, JSON.stringify(wl));
    onWhiteLabelChanged?.(wl);
    if (token) {
      try {
        await saasApi.saveWhiteLabel(wl);
      } catch {
        // ignore
      }
    }
    flash(`✅ Đã áp dụng thương hiệu White-Label "${wl.brandName}" lên toàn bộ Dashboard!`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/60 via-slate-900 to-slate-950 p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-[10px] font-black text-cyan-300 ring-1 ring-cyan-400/30">
            <Building2 className="h-3.5 w-3.5" /> PHASE 28 • AGENCY SUB-ACCOUNTS, 1-CLICK SNAPSHOTS & WHITE-LABEL (GHL)
          </div>
          <h2 className="mt-2 text-xl font-black text-white">
            Quản Trị Đa Khách Hàng Agency, Nhân Bản Snapshot Toàn Ngành & White-Label
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Tạo không gian riêng cho từng khách hàng/chi nhánh, cài nguyên bộ phễu 1 ngành trong 5 giây & gắn thương hiệu Agency riêng của bạn.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          {[
            { id: 'subaccounts', label: `Sub-Accounts (${subAccounts.length})` },
            { id: 'snapshots', label: '⚡ 1-Click Snapshots' },
            { id: 'whitelabel', label: '🎨 White-Label' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                subTab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
        </div>
      ) : subTab === 'subaccounts' ? (
        <div className="space-y-5">
          {activeSubAccountName && (
            <div className="flex items-center justify-between rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs">
              <span className="font-bold text-cyan-200">
                🏢 Đang làm việc trong không gian Sub-Account: <strong>{activeSubAccountName}</strong>
              </span>
              <button
                type="button"
                onClick={() => onSelectSubAccount?.(null)}
                className="rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-slate-800"
              >
                Về tài khoản Agency chính
              </button>
            </div>
          )}

          {/* Create Sub-Account Form */}
          <form onSubmit={handleCreateSubAccount} className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:grid-cols-12">
            <input
              required
              type="text"
              value={newSub.name}
              onChange={(e) => setNewSub({ ...newSub, name: e.target.value })}
              placeholder="Tên khách hàng / Chi nhánh Sub-Account *"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-3"
            />
            <input
              required
              type="email"
              value={newSub.ownerEmail}
              onChange={(e) => setNewSub({ ...newSub, ownerEmail: e.target.value })}
              placeholder="Email chủ tài khoản *"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-3"
            />
            <input
              type="text"
              value={newSub.industry}
              onChange={(e) => setNewSub({ ...newSub, industry: e.target.value })}
              placeholder="Ngành kinh doanh"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
            />
            <input
              type="text"
              value={newSub.customDomain}
              onChange={(e) => setNewSub({ ...newSub, customDomain: e.target.value })}
              placeholder="Tên miền riêng (tùy chọn)"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-cyan-600 px-3 py-2 text-xs font-black text-white hover:bg-cyan-500 sm:col-span-2"
            >
              <Plus className="h-4 w-4" /> Thêm Sub
            </button>
          </form>

          {/* Sub-Accounts Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {subAccounts.map((sub) => (
              <div key={sub.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        style={{ backgroundColor: sub.primaryColor }}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-xs font-black text-white"
                      >
                        {sub.name.slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <div className="text-sm font-extrabold text-white">{sub.name}</div>
                        <div className="text-[11px] text-slate-400">{sub.ownerEmail}</div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${
                        sub.status === 'active'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-[11px] text-slate-400">
                    <div>Ngành: <strong className="text-slate-200">{sub.industry}</strong></div>
                    {sub.customDomain && (
                      <div>Domain: <code className="text-cyan-300">{sub.customDomain}</code></div>
                    )}
                    {sub.snapshotApplied && (
                      <div className="rounded-lg bg-indigo-500/10 px-2 py-1 text-[10px] font-bold text-indigo-300">
                        ⚡ Snapshot: {sub.snapshotApplied}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSubAccount?.(sub);
                      flash(`Đã chuyển sang không gian làm việc "${sub.name}"!`);
                    }}
                    className="flex-1 rounded-xl bg-indigo-600/20 py-1.5 text-xs font-bold text-indigo-300 hover:bg-indigo-600 hover:text-white"
                  >
                    Chuyển vào Sub-Account →
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Xóa Sub-Account "${sub.name}"?`)) return;
                      const next = subAccounts.filter((x) => x.id !== sub.id);
                      setSubAccounts(next);
                      if (token) await saasApi.deleteSubAccount(sub.id).catch(() => {});
                      else localStorage.setItem(LOCAL_SUBACCOUNTS_KEY, JSON.stringify(next));
                    }}
                    className="rounded-xl p-1.5 text-slate-500 hover:bg-rose-600 hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : subTab === 'snapshots' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Chọn đích cài đặt Snapshot (1-Click tạo Pages + Funnel + Pipeline + Email Drip):
            </div>
            <select
              value={targetSubId}
              onChange={(e) => setTargetSubId(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-white"
            >
              <option value="">Tài khoản Workspace chính hiện tại</option>
              {subAccounts.map((s) => (
                <option key={s.id} value={s.id}>
                  Gắn cho Sub-Account: {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {INDUSTRY_SNAPSHOT_BLUEPRINTS.map((bp) => (
              <div key={bp.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-black text-cyan-300">
                      {bp.industry}
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black text-emerald-300">
                      {bp.badge}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-black text-white">{bp.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{bp.tagline}</p>

                  <div className="mt-3 space-y-1 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
                    <div>📄 {bp.templateIds.length} Landing Page 12–13 phần</div>
                    <div>🔀 Phễu đa trang {bp.funnelStepsCount} bước tự động</div>
                    <div>💼 {bp.pipelineName}</div>
                    <div>✉️ {bp.emailTemplatesCount} Email Drip + ⚡ {bp.workflowName}</div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={deployingId !== null}
                  onClick={() => handleDeploySnapshot(bp)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 py-2.5 text-xs font-black text-white shadow hover:brightness-110 disabled:opacity-50"
                >
                  {deployingId === bp.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                  Cài Snapshot Này Ngay (1-Click)
                </button>
              </div>
            ))}
          </div>

          {snapshots.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
              <div className="mb-3 flex items-center gap-1.5 text-xs font-black text-slate-300 uppercase">
                <Layers className="h-4 w-4 text-indigo-400" /> Kho Snapshot Đã Đóng Gói ({snapshots.length})
              </div>
              <div className="space-y-2">
                {snapshots.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                    <div>
                      <span className="font-mono font-black text-amber-300">{s.shareCode}</span>
                      <span className="ml-2 font-bold text-white">{s.name}</span>
                      <div className="text-[11px] text-slate-400">{s.bundleSummary}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(s.shareCode);
                        setCopiedCode(s.shareCode);
                        flash(`Đã copy mã Snapshot ${s.shareCode}!`);
                        window.setTimeout(() => setCopiedCode(null), 1800);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:border-indigo-500"
                    >
                      {copiedCode === s.shareCode ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      Copy Mã Chia Sẻ
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* FULL WHITE-LABEL BRANDING */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-7">
            <div className="flex items-center gap-2 text-sm font-black text-white">
              <Palette className="h-4 w-4 text-cyan-400" /> Tùy Biến Thương Hiệu Riêng (Full White-Label)
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-400">Tên Nền Tảng / Agency</label>
                <input
                  type="text"
                  value={wl.brandName}
                  onChange={(e) => setWl({ ...wl, brandName: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-bold text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-400">Tên Miền Dashboard Riêng</label>
                <input
                  type="text"
                  value={wl.customDashboardDomain || ''}
                  onChange={(e) => setWl({ ...wl, customDashboardDomain: e.target.value })}
                  placeholder="app.agencycuaban.com"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-400">Màu Chủ Đạo (Primary)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={wl.primaryColor}
                    onChange={(e) => setWl({ ...wl, primaryColor: e.target.value })}
                    className="h-9 w-12 rounded border border-slate-700 bg-slate-950"
                  />
                  <input
                    type="text"
                    value={wl.primaryColor}
                    onChange={(e) => setWl({ ...wl, primaryColor: e.target.value })}
                    className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-400">Email Hỗ Trợ Khách Hàng</label>
                <input
                  type="email"
                  value={wl.supportEmail || ''}
                  onChange={(e) => setWl({ ...wl, supportEmail: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <input
                type="checkbox"
                checked={wl.hideLandingStudioBadge}
                onChange={(e) => setWl({ ...wl, hideLandingStudioBadge: e.target.checked })}
              />
              Ẩn nhãn "Powered by LandingStudio" trên toàn bộ trang xuất bản của khách hàng
            </label>

            <button
              type="button"
              onClick={handleSaveWhiteLabel}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-black text-white shadow hover:bg-emerald-500"
            >
              <Save className="h-4 w-4" /> Lưu & Áp Dụng White-Label Ngay
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-5">
            <div className="text-[11px] font-black text-slate-400 uppercase">Xem Trước Header Thương Hiệu Riêng</div>
            <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="flex items-center gap-3">
                <div
                  style={{ background: `linear-gradient(135deg, ${wl.primaryColor}, ${wl.accentColor})` }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-base font-black text-white shadow-lg"
                >
                  {(wl.brandName || 'L').slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div className="text-base font-black text-white">{wl.brandName || 'Agency SaaS'}</div>
                  <div className="font-mono text-[11px] text-cyan-400">
                    https://{wl.customDashboardDomain || 'landing.takiuni.com'}
                  </div>
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-3 text-[11px] text-slate-400">
                Hỗ trợ khách hàng: <strong className="text-white">{wl.supportEmail || 'support@takiuni.com'}</strong>
                <br />
                Trạng thái nhãn gốc: <strong className="text-emerald-400">{wl.hideLandingStudioBadge ? 'Đã ẩn 100% (Full White-Label)' : 'Hiển thị mặc định'}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
