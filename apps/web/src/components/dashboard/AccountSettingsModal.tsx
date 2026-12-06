import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import {
  getPlanConfig,
  SAAS_PLANS,
  useWorkspaceStore,
  type BillingCycle,
  type BillingOrder,
} from '@landing-studio/core';
import { downloadTextFile } from '@landing-studio/exporter';
import { saasApi } from '../../lib/api';

interface AccountSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const AccountSettingsModal: React.FC<AccountSettingsModalProps> = ({ open, onClose }) => {
  const user = useWorkspaceStore((s) => s.user);
  const token = useWorkspaceStore((s) => s.token);
  const setAuth = useWorkspaceStore((s) => s.setAuth);

  const [tab, setTab] = useState<'profile' | 'plan' | 'security'>('plan');
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // VietQR Checkout State
  const [cycle, setCycle] = useState<BillingCycle>('yearly');
  const [orders, setOrders] = useState<BillingOrder[]>([]);
  const [usage, setUsage] = useState<{ livePages: number; leadsLast30Days: number } | null>(null);
  const [activeCheckout, setActiveCheckout] = useState<{
    order: BillingOrder;
    qrUrl: string;
    bank: { bankId: string; bankName: string; accountNo: string; accountName: string };
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const loadBilling = async () => {
    if (!token) return;
    try {
      const res = await saasApi.getBilling();
      setOrders(res.orders);
      setUsage(res.usage);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (open && token) {
      loadBilling();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, token]);

  if (!open || !user) return null;

  const planCfg = getPlanConfig(user.plan);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      const res = await saasApi.updateProfile({ name: name.trim() });
      setAuth(res.user, token);
      setMessage({ type: 'ok', text: 'Đã cập nhật hồ sơ thành công!' });
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi cập nhật' });
    } finally {
      setLoading(false);
    }
  };

  const handleStartVietQr = async (planId: 'pro' | 'agency') => {
    setMessage(null);
    setLoading(true);
    try {
      const res = await saasApi.createVietQrOrder({ plan: planId, billingCycle: cycle });
      setActiveCheckout(res);
      await loadBilling();
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'Không thể tạo mã VietQR' });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmVietQr = async () => {
    if (!activeCheckout) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await saasApi.confirmVietQrOrder(activeCheckout.order.id);
      if (res.ok) {
        const me = await saasApi.me();
        setAuth(me.user, token);
        setActiveCheckout(null);
        await loadBilling();
        setMessage({
          type: 'ok',
          text: `🎉 Thanh toán VietQR thành công! Tài khoản đã nâng lên gói ${(res.plan || 'PRO').toUpperCase()}.`,
        });
      }
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi xác nhận' });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      await saasApi.updateProfile({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setMessage({ type: 'ok', text: 'Đổi mật khẩu thành công!' });
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi đổi mật khẩu' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-white">Cài Đặt Tài Khoản & Thanh Toán VietQR</h2>
            <p className="text-xs text-slate-400">
              {user.email} • Gói hiện tại:{' '}
              <strong className="text-indigo-300 uppercase">{planCfg.name}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex border-b border-slate-800 bg-slate-950/50 px-5 pt-2">
          {[
            { id: 'plan', label: 'Gói & Thanh toán VietQR', icon: Crown },
            { id: 'profile', label: 'Hồ sơ', icon: User },
            { id: 'security', label: 'Bảo mật', icon: Lock },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id as typeof tab);
                  setMessage(null);
                }}
                className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-xs font-bold transition ${
                  tab === t.id
                    ? 'border-indigo-500 text-white'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {message && (
            <div
              className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                message.type === 'ok'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
              }`}
            >
              {message.text}
            </div>
          )}

          {tab === 'plan' && (
            <div className="space-y-4">
              {/* Quota Usage Summary */}
              {usage && (
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
                  <div>
                    <div className="text-slate-400">Trang đang Live</div>
                    <div className="mt-1 font-mono text-base font-black text-white">
                      {usage.livePages} / {planCfg.maxLivePages === -1 ? '∞' : planCfg.maxLivePages}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Leads 30 ngày qua</div>
                    <div className="mt-1 font-mono text-base font-black text-emerald-400">
                      {usage.leadsLast30Days} / {planCfg.maxLeadsPerMonth === -1 ? '∞' : planCfg.maxLeadsPerMonth}
                    </div>
                  </div>
                </div>
              )}

              {/* Active VietQR Checkout Screen */}
              {activeCheckout ? (
                <div className="rounded-2xl border border-indigo-500/40 bg-slate-950 p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                      <QrCode className="h-4 w-4 text-indigo-400" />
                      Quét Mã VietQR Để Nâng Gói {activeCheckout.order.plan.toUpperCase()}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveCheckout(null)}
                      className="text-xs font-bold text-slate-400 hover:text-white"
                    >
                      Đổi gói khác
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-12">
                    <div className="flex flex-col items-center justify-center rounded-xl bg-white p-3 sm:col-span-5">
                      <img src={activeCheckout.qrUrl} alt="VietQR" className="h-48 w-48 object-contain" />
                      <span className="mt-1 text-[10px] font-bold text-slate-600">
                        Hỗ trợ 40+ Ngân hàng & MoMo / ZaloPay
                      </span>
                    </div>

                    <div className="flex flex-col justify-between space-y-3 text-xs sm:col-span-7">
                      <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900 p-3.5">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Ngân hàng:</span>
                          <strong className="text-white">{activeCheckout.bank.bankName}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Số tài khoản:</span>
                          <strong className="font-mono text-white">{activeCheckout.bank.accountNo}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Chủ TK:</span>
                          <strong className="text-white">{activeCheckout.bank.accountName}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Số tiền:</span>
                          <strong className="font-mono text-sm text-emerald-400">
                            {activeCheckout.order.amountVnd.toLocaleString('vi-VN')}đ
                          </strong>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-800 pt-2">
                          <span className="text-slate-400">Nội dung CK:</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(activeCheckout.order.transferCode);
                              setCopiedCode(true);
                              window.setTimeout(() => setCopiedCode(false), 1800);
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-indigo-500/20 px-2 py-0.5 font-mono font-bold text-indigo-300"
                          >
                            {activeCheckout.order.transferCode}
                            {copiedCode ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[11px] text-slate-400">
                          Webhook SePay/Casso tự động kích hoạt sau 5 giây. Trong chế độ trải nghiệm, bấm nút dưới đây để xác nhận kích hoạt ngay:
                        </p>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={handleConfirmVietQr}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:opacity-50"
                        >
                          {loading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                          Tôi đã chuyển khoản — Kích hoạt ngay
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Billing Cycle Toggle */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300">Chọn chu kỳ thanh toán</span>
                    <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setCycle('monthly')}
                        className={`rounded-lg px-3 py-1 font-bold ${
                          cycle === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        Tháng
                      </button>
                      <button
                        type="button"
                        onClick={() => setCycle('yearly')}
                        className={`rounded-lg px-3 py-1 font-bold ${
                          cycle === 'yearly' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        Năm (-30%)
                      </button>
                    </div>
                  </div>

                  {/* Plan Cards */}
                  <div className="space-y-2.5">
                    {(['free', 'pro', 'agency'] as const).map((pid) => {
                      const p = SAAS_PLANS[pid];
                      const active = (user.plan || 'free') === pid;
                      const priceNum = cycle === 'yearly' ? p.yearlyMonthlyVnd : p.monthlyVnd;
                      return (
                        <div
                          key={pid}
                          className={`flex items-center justify-between gap-4 rounded-2xl border p-4 ${
                            active
                              ? 'border-indigo-500 bg-indigo-500/10'
                              : 'border-slate-800 bg-slate-950/60'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-extrabold text-white">{p.name}</span>
                              <span className="font-mono text-xs font-bold text-indigo-300">
                                {priceNum === 0 ? '0đ' : `${priceNum.toLocaleString('vi-VN')}đ/tháng`}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-400">{p.tagline}</p>
                          </div>
                          {active ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                              <Check className="h-3.5 w-3.5" /> Đang dùng
                            </span>
                          ) : pid !== 'free' ? (
                            <button
                              type="button"
                              disabled={loading}
                              onClick={() => handleStartVietQr(pid)}
                              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
                            >
                              <QrCode className="h-3.5 w-3.5" /> Thanh toán VietQR
                            </button>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Order History */}
              {orders.length > 0 && (
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <div className="mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Lịch sử giao dịch VietQR
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="flex items-center justify-between">
                        <span className="font-mono text-indigo-300">
                          {o.transferCode} ({o.plan.toUpperCase()})
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-200">
                            {o.amountVnd.toLocaleString('vi-VN')}đ
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              o.status === 'paid'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {o.status === 'paid' ? 'Đã TT' : 'Chờ TT'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Họ tên / Tên Workspace</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Email đăng nhập</label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-3.5 py-2.5 text-sm text-slate-500"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Lưu thay đổi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const state = useWorkspaceStore.getState();
                    const backup = JSON.stringify(
                      {
                        exportedAt: new Date().toISOString(),
                        user: state.user,
                        projects: state.projects,
                        leads: state.leads,
                        savedBlocks: state.savedBlocks,
                      },
                      null,
                      2
                    );
                    downloadTextFile(
                      `landingstudio-workspace-backup-${new Date().toISOString().slice(0, 10)}.json`,
                      backup,
                      'application/json;charset=utf-8'
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" /> Sao lưu toàn Workspace (.json)
                </button>
              </div>
            </form>
          )}

          {tab === 'security' && (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Mật khẩu của bạn được băm an toàn bằng PBKDF2-SHA256 (100.000 vòng) trên Cloudflare Edge.
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Mật khẩu hiện tại</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Mật khẩu mới</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Cập nhật mật khẩu
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
