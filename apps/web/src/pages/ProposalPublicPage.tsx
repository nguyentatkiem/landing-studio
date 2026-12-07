import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Eraser,
  FileSignature,
  Loader2,
  Printer,
} from 'lucide-react';
import {
  buildVietQrUrl,
  calculateProposalTotals,
  type ProposalItem,
  type ProposalRecord,
} from '@landing-studio/core';
import { saasApi } from '../lib/api';

const LOCAL_PROPOSALS_KEY = 'landing-studio-proposals-v1';

export const ProposalPublicPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [proposal, setProposal] = useState<ProposalRecord | null>(null);
  const [senderName, setSenderName] = useState('LandingStudio Partner');
  const [items, setItems] = useState<ProposalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [signedOrderCode, setSignedOrderCode] = useState<string | null>(null);
  const [hasStroke, setHasStroke] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    saasApi
      .getPublicProposal(slug)
      .then((res) => {
        setProposal(res.proposal);
        setItems(res.proposal.items || []);
        setSenderName(res.senderName);
      })
      .catch(() => {
        try {
          const raw = localStorage.getItem(LOCAL_PROPOSALS_KEY);
          const list = raw ? (JSON.parse(raw) as ProposalRecord[]) : [];
          const found = list.find((p) => p.slug === slug);
          if (found) {
            setProposal(found);
            setItems(found.items || []);
          }
        } catch {
          // ignore
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const handleStartDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    drawingRef.current = true;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handleMoveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    setHasStroke(true);
  };

  const handleEndDraw = () => {
    drawingRef.current = false;
  };

  const clearSignature = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx?.clearRect(0, 0, c.width, c.height);
    setHasStroke(false);
  };

  const handleSignSubmit = async () => {
    if (!proposal || !canvasRef.current || !hasStroke) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    setSigning(true);
    try {
      const res = await saasApi.signPublicProposal(proposal.slug, {
        signatureDataUrl: dataUrl,
        items,
        clientName: proposal.clientName,
      });
      setProposal({
        ...proposal,
        items,
        totalVnd: res.totalVnd,
        status: 'signed',
        signatureDataUrl: dataUrl,
        signedAt: res.signedAt,
      });
      setSignedOrderCode(res.orderCode);
    } catch {
      // Local fallback
      const now = new Date().toISOString();
      const totals = calculateProposalTotals(items, proposal.depositPercent);
      const updated: ProposalRecord = {
        ...proposal,
        items,
        totalVnd: totals.totalVnd,
        status: 'signed',
        signatureDataUrl: dataUrl,
        signedAt: now,
      };
      setProposal(updated);
      setSignedOrderCode(`HD${Date.now().toString().slice(-5)}`);
      try {
        const raw = localStorage.getItem(LOCAL_PROPOSALS_KEY);
        const list = raw ? (JSON.parse(raw) as ProposalRecord[]) : [];
        localStorage.setItem(
          LOCAL_PROPOSALS_KEY,
          JSON.stringify(list.map((x) => (x.id === proposal.id ? updated : x)))
        );
      } catch {
        // ignore
      }
    } finally {
      setSigning(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
        <h1 className="text-xl font-black">Không tìm thấy Báo Giá / Hợp Đồng</h1>
        <Link to="/dashboard" className="mt-4 inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold">
          <ArrowLeft className="h-4 w-4" /> Về Dashboard
        </Link>
      </div>
    );
  }

  const totals = calculateProposalTotals(items, proposal.depositPercent);
  const isSigned = proposal.status === 'signed' || proposal.status === 'paid';
  const qrUrl = buildVietQrUrl({
    amount: totals.depositVnd || totals.totalVnd,
    addInfo: `DATCOC ${signedOrderCode || proposal.slug.slice(0, 10).toUpperCase()}`,
  });

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 text-slate-900">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="bg-slate-950 px-6 py-7 text-white sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[10px] font-black text-emerald-300">
              <FileSignature className="h-3.5 w-3.5" /> BÁO GIÁ & HỢP ĐỒNG ĐIỆN TỬ
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20 print:hidden"
            >
              <Printer className="h-3.5 w-3.5" /> In / Lưu PDF
            </button>
          </div>
          <h1 className="mt-3 text-2xl font-black sm:text-3xl">{proposal.title}</h1>
          <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-slate-300 sm:grid-cols-2">
            <div>Bên cung cấp: <strong className="text-white">{senderName}</strong></div>
            <div>Khách hàng: <strong className="text-white">{proposal.clientName}</strong></div>
          </div>
        </div>

        {/* Scope & Line Items */}
        <div className="space-y-6 p-6 sm:p-8">
          <div>
            <h2 className="text-xs font-black tracking-wider text-slate-500 uppercase">
              Chi tiết hạng mục triển khai
            </h2>
            <div className="mt-3 divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {items.map((it, idx) => (
                <div key={it.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="flex items-start gap-2.5">
                    {it.optional && !isSigned && (
                      <input
                        type="checkbox"
                        checked={it.selected !== false}
                        onChange={(e) => {
                          const next = [...items];
                          next[idx] = { ...it, selected: e.target.checked };
                          setItems(next);
                        }}
                        className="mt-1 h-4 w-4 accent-indigo-600"
                      />
                    )}
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">{it.name}</div>
                      {it.optional && (
                        <span className="text-[11px] font-semibold text-indigo-600">
                          Hạng mục tùy chọn (tick để thêm vào hợp đồng)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right font-mono text-sm font-black text-slate-900">
                    {(it.qty * it.unitPriceVnd).toLocaleString('vi-VN')}đ
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Box */}
          <div className="rounded-2xl bg-slate-50 p-5 text-sm">
            <div className="flex justify-between font-bold text-slate-700">
              <span>Tổng giá trị hợp đồng:</span>
              <span className="text-lg font-black text-slate-950">
                {totals.totalVnd.toLocaleString('vi-VN')}đ
              </span>
            </div>
            <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-black text-emerald-700">
              <span>Đặt cọc triển khai ({proposal.depositPercent}%):</span>
              <span className="text-xl">{totals.depositVnd.toLocaleString('vi-VN')}đ</span>
            </div>
          </div>

          {/* Terms */}
          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="text-xs font-black text-slate-500 uppercase">Điều khoản cam kết</div>
            <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
              {proposal.termsText}
            </p>
          </div>

          {/* Signature & VietQR Deposit */}
          {isSigned ? (
            <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="mt-2 text-lg font-black text-emerald-900">
                Hợp Đồng Đã Được Ký Điện Tử Thành Công!
              </h3>
              <p className="mt-1 text-xs text-emerald-700">
                Ký bởi <strong>{proposal.clientName}</strong> lúc{' '}
                {proposal.signedAt ? new Date(proposal.signedAt).toLocaleString('vi-VN') : ''}
              </p>
              {proposal.signatureDataUrl && (
                <img
                  src={proposal.signatureDataUrl}
                  alt="Chữ ký điện tử"
                  className="mx-auto mt-3 h-20 rounded-xl border border-emerald-200 bg-white px-6 py-2 object-contain"
                />
              )}

              <div className="mt-5 inline-flex flex-col items-center rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
                <img src={qrUrl} alt="VietQR Đặt Cọc" className="h-48 w-48 object-contain" />
                <div className="mt-2 text-xs font-black text-slate-900">
                  Quét mã VietQR đặt cọc {totals.depositVnd.toLocaleString('vi-VN')}đ
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-5 print:hidden">
              <div className="flex items-center justify-between">
                <div className="text-xs font-black text-indigo-900">
                  ✍️ Ký Tên Xác Nhận Hợp Đồng (Vẽ bằng chuột hoặc ngón tay)
                </div>
                <button
                  type="button"
                  onClick={clearSignature}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200 hover:text-rose-600"
                >
                  <Eraser className="h-3.5 w-3.5" /> Xóa ký lại
                </button>
              </div>
              <canvas
                ref={canvasRef}
                width={640}
                height={170}
                onPointerDown={handleStartDraw}
                onPointerMove={handleMoveDraw}
                onPointerUp={handleEndDraw}
                onPointerCancel={handleEndDraw}
                className="w-full touch-none rounded-xl border border-slate-300 bg-white shadow-inner cursor-crosshair"
              />
              <button
                type="button"
                disabled={signing || !hasStroke}
                onClick={handleSignSubmit}
                className="w-full rounded-2xl bg-indigo-600 py-3.5 text-sm font-black text-white shadow-lg transition hover:bg-indigo-500 disabled:opacity-40"
              >
                {signing ? 'Đang lưu biên bản ký...' : '✓ Xác Nhận Ký Hợp Đồng & Lấy Mã VietQR Đặt Cọc'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
