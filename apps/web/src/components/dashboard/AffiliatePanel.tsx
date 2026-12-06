import React, { useEffect, useState } from 'react';
import { Check, Copy, Gift, Loader2, Share2, TrendingUp, Users } from 'lucide-react';
import { useWorkspaceStore, type AffiliateDashboardData } from '@landing-studio/core';
import { saasApi } from '../../lib/api';

export const AffiliatePanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const [data, setData] = useState<AffiliateDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    saasApi
      .getAffiliate()
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const refCode = data?.code || 'LSPARTNER';
  const refUrl = `${window.location.origin}/?ref=${refCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(refUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mt-6 space-y-5">
      {/* Hero Banner */}
      <div className="rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950 via-violet-950/90 to-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300">
              <Gift className="h-3.5 w-3.5" /> CHƯƠNG TRÌNH ĐỐI TÁC AFFILIATE 30% TRỌN ĐỜI
            </span>
            <h3 className="mt-3 text-2xl font-black text-white">
              Giới Thiệu LandingStudio — Nhận Hoa Hồng 30% Mỗi Đơn Nâng Cấp
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Mỗi khách hàng đăng ký qua link giới thiệu của bạn và thanh toán gói <strong>Pro (2.508.000đ/năm)</strong> hoặc <strong>Agency (7.548.000đ/năm)</strong>, bạn nhận ngay <strong>752.000đ – 2.264.000đ</strong> tự động qua hệ thống VietQR.
            </p>
          </div>
          {loading && <Loader2 className="h-5 w-5 animate-spin text-indigo-300" />}
        </div>

        {/* Shareable Link Box */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2.5">
            <Share2 className="h-4 w-4 shrink-0 text-indigo-400" />
            <span className="truncate font-mono text-xs text-indigo-200">{refUrl}</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg hover:bg-indigo-500"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Đã sao chép link!' : 'Sao chép Link Giới Thiệu'}
          </button>
        </div>
        {!token && (
          <p className="mt-2 text-[11px] text-amber-300">
            Đăng nhập Cloud D1 để kích hoạt mã giới thiệu cá nhân & theo dõi hoa hồng thực tế.
          </p>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tỷ lệ hoa hồng</span>
            <TrendingUp className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-indigo-300">
            {data?.commissionRate || 30}%
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Người đăng ký qua link</span>
            <Users className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white">{data?.totalReferrals || 0}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tổng hoa hồng tích lũy</span>
            <Gift className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-emerald-400">
            {(data?.totalEarnedVnd || 0).toLocaleString('vi-VN')}đ
          </div>
        </div>
      </div>

      {/* Referrals Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
        <div className="border-b border-slate-800 px-5 py-3.5 text-xs font-extrabold text-white">
          Lịch Sử Giới Thiệu & Hoa Hồng
        </div>
        {!data || data.referrals.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            Chưa có lượt giới thiệu nào. Chia sẻ link <code>{refUrl}</code> lên Facebook, TikTok, YouTube hoặc nhóm Marketing để bắt đầu kiếm thu nhập thụ động!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                <tr>
                  <th className="px-4 py-3">Khách hàng</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Hoa hồng</th>
                  <th className="px-4 py-3 text-right">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {data.referrals.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-semibold text-white">
                      {r.referredName || r.referredEmail}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          r.status === 'paid'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {r.status === 'paid' ? 'Đã ghi nhận hoa hồng' : 'Đã đăng ký'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-400">
                      +{r.commissionVnd.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="px-4 py-3 text-right text-slate-400">
                      {new Date(r.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
