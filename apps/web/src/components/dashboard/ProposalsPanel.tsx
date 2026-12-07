import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileSignature,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_PROPOSAL_TERMS,
  calculateProposalTotals,
  useWorkspaceStore,
  type ProposalItem,
  type ProposalRecord,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const LOCAL_PROPOSALS_KEY = 'landing-studio-proposals-v1';

function loadLocalProposals(): ProposalRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_PROPOSALS_KEY);
    return raw ? (JSON.parse(raw) as ProposalRecord[]) : [];
  } catch {
    return [];
  }
}

export const ProposalsPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const [proposals, setProposals] = useState<ProposalRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [title, setTitle] = useState('Hợp Đồng Triển Khai Hệ Thống Phễu & CRM Toàn Diện');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [depositPercent, setDepositPercent] = useState(30);
  const [items, setItems] = useState<ProposalItem[]>([
    { id: 'pi_1', name: 'Thiết kế 3 Landing Page 12 phần + Phễu chốt đơn', qty: 1, unitPriceVnd: 12000000 },
    { id: 'pi_2', name: 'Cấu hình CRM, Email Drip & AI Chatbot 24/7', qty: 1, unitPriceVnd: 6500000 },
    { id: 'pi_3', name: '[Tùy chọn] Quay dựng 5 Video Reels quảng cáo', qty: 1, unitPriceVnd: 4500000, optional: true, selected: true },
  ]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3600);
  };

  useEffect(() => {
    if (!token) {
      let local = loadLocalProposals();
      if (local.length === 0) {
        const now = new Date().toISOString();
        local = [
          {
            id: 'prp_demo_1',
            slug: 'hop-dong-trien-khai-vip-demo',
            title: 'Báo Giá & Hợp Đồng Triển Khai Phễu VIP 2026',
            clientName: 'Công Ty TNHH Minh Khang',
            clientPhone: '0912888999',
            clientEmail: 'ceo@minhkhang.vn',
            items,
            depositPercent: 30,
            totalVnd: 23000000,
            termsText: DEFAULT_PROPOSAL_TERMS,
            status: 'sent',
            createdAt: now,
            updatedAt: now,
          },
        ];
        localStorage.setItem(LOCAL_PROPOSALS_KEY, JSON.stringify(local));
      }
      setProposals(local);
      return;
    }

    setLoading(true);
    saasApi
      .listProposals()
      .then((res) => setProposals(res.proposals))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const previewTotals = calculateProposalTotals(items, depositPercent);

  const handleCreateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !clientName.trim()) return;

    const payload: Partial<ProposalRecord> = {
      title: title.trim(),
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      clientEmail: clientEmail.trim(),
      items,
      depositPercent,
      totalVnd: previewTotals.totalVnd,
      termsText: DEFAULT_PROPOSAL_TERMS,
      status: 'sent',
    };

    if (!token) {
      const now = new Date().toISOString();
      const created: ProposalRecord = {
        id: `prp_${Date.now().toString(36)}`,
        slug: `hop-dong-${Date.now().toString(36)}`,
        title: payload.title!,
        clientName: payload.clientName!,
        clientPhone: payload.clientPhone,
        clientEmail: payload.clientEmail,
        items,
        depositPercent,
        totalVnd: previewTotals.totalVnd,
        termsText: DEFAULT_PROPOSAL_TERMS,
        status: 'sent',
        createdAt: now,
        updatedAt: now,
      };
      const next = [created, ...proposals];
      setProposals(next);
      localStorage.setItem(LOCAL_PROPOSALS_KEY, JSON.stringify(next));
      setClientName('');
      setClientPhone('');
      setClientEmail('');
      flash(`✅ Đã tạo báo giá ký điện tử /proposal/${created.slug}!`);
      return;
    }

    try {
      const res = await saasApi.saveProposal(payload);
      setProposals((prev) => [res.proposal, ...prev]);
      setClientName('');
      setClientPhone('');
      setClientEmail('');
      flash(`🚀 Đã phát hành Báo giá ký tay điện tử /proposal/${res.proposal.slug}!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi tạo báo giá');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/50 via-slate-900 to-slate-950 p-5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[10px] font-black text-emerald-300 ring-1 ring-emerald-400/30">
          <FileSignature className="h-3.5 w-3.5" /> PHASE 31 • PROPOSALS, E-SIGNATURE & VIETQR DEPOSIT (GHL)
        </div>
        <h2 className="mt-2 text-xl font-black text-white">
          Tạo Báo Giá, Hợp Đồng Ký Tên Điện Tử Online & Đặt Cọc VietQR
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Gửi link `/proposal/:slug` để khách hàng chọn hạng mục, ký tay trực tiếp trên màn hình cảm ứng/chuột, quét VietQR đặt cọc & tự chốt Deal WON!
        </p>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {/* Create Proposal Form */}
      <form onSubmit={handleCreateProposal} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <input
            required
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề Báo giá / Hợp đồng *"
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-bold text-white sm:col-span-5"
          />
          <input
            required
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Tên khách hàng / Doanh nghiệp *"
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-3"
          />
          <input
            type="tel"
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
            placeholder="SĐT khách"
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
          />
          <div className="flex items-center gap-1.5 sm:col-span-2">
            <span className="text-[11px] text-slate-400">Cọc %</span>
            <input
              type="number"
              min={0}
              max={100}
              value={depositPercent}
              onChange={(e) => setDepositPercent(Number(e.target.value) || 0)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-2.5 py-2 text-center text-xs font-black text-amber-300"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Hạng mục báo giá ({items.length})</span>
            <button
              type="button"
              onClick={() =>
                setItems([
                  ...items,
                  { id: `pi_${Date.now()}`, name: 'Hạng mục dịch vụ mới', qty: 1, unitPriceVnd: 2000000 },
                ])
              }
              className="rounded-lg bg-indigo-600/20 px-2.5 py-1 text-[11px] font-bold text-indigo-300 hover:bg-indigo-600 hover:text-white"
            >
              + Thêm hạng mục
            </button>
          </div>
          {items.map((it, idx) => (
            <div key={it.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={it.name}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...it, name: e.target.value };
                  setItems(next);
                }}
                className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-white sm:col-span-7"
              />
              <input
                type="number"
                value={it.unitPriceVnd}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...it, unitPriceVnd: Number(e.target.value) || 0 };
                  setItems(next);
                }}
                className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs font-bold text-emerald-400 sm:col-span-3"
              />
              <button
                type="button"
                onClick={() => setItems(items.filter((_, i) => i !== idx))}
                className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-1.5 text-xs text-slate-500 hover:text-rose-400 sm:col-span-2"
              >
                Xóa
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
          <div className="text-xs text-slate-300">
            Tổng hợp đồng: <strong className="text-base text-white">{previewTotals.totalVnd.toLocaleString('vi-VN')}đ</strong>
            <span className="ml-3 text-emerald-400">
              Đặt cọc {depositPercent}%: <strong>{previewTotals.depositVnd.toLocaleString('vi-VN')}đ</strong>
            </span>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white shadow hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" /> Phát Hành Link Ký Điện Tử
          </button>
        </div>
      </form>

      {/* Proposals List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {proposals.map((p) => (
            <div key={p.id} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                      p.status === 'signed' || p.status === 'paid'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {p.status === 'signed' ? '✓ ĐÃ KÝ ĐIỆN TỬ' : p.status === 'paid' ? '✓ ĐÃ ĐẶT CỌC' : 'CHỜ KHÁCH KÝ'}
                  </span>
                  <h3 className="mt-1.5 text-sm font-extrabold text-white">{p.title}</h3>
                  <div className="mt-0.5 text-xs text-slate-400">
                    Khách hàng: <strong className="text-slate-200">{p.clientName}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const next = proposals.filter((x) => x.id !== p.id);
                    setProposals(next);
                    if (token) await saasApi.deleteProposal(p.id).catch(() => {});
                    else localStorage.setItem(LOCAL_PROPOSALS_KEY, JSON.stringify(next));
                  }}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex items-baseline justify-between rounded-xl border border-slate-800 bg-slate-950 p-3">
                <span className="text-xs text-slate-400">Tổng giá trị (Cọc {p.depositPercent}%):</span>
                <span className="text-base font-black text-emerald-400">
                  {p.totalVnd.toLocaleString('vi-VN')}đ
                </span>
              </div>

              {p.signatureDataUrl && (
                <div className="mt-2 rounded-xl border border-emerald-500/30 bg-white p-2 text-center">
                  <img src={p.signatureDataUrl} alt="Chữ ký khách" className="mx-auto h-12 object-contain" />
                  <div className="text-[10px] font-bold text-slate-500">
                    Ký lúc {p.signedAt ? new Date(p.signedAt).toLocaleString('vi-VN') : ''}
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const url = `${window.location.origin}/proposal/${p.slug}`;
                    navigator.clipboard?.writeText(url);
                    setCopiedSlug(p.slug);
                    flash(`Đã copy Link Báo Giá: ${url}`);
                    window.setTimeout(() => setCopiedSlug(null), 2000);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-950 py-2 text-xs font-bold text-slate-200 hover:border-indigo-500"
                >
                  {copiedSlug === p.slug ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy Link Gửi Khách
                </button>
                <a
                  href={`/proposal/${p.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  Mở Ký Thử <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
