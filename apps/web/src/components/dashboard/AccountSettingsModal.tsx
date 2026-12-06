import React, { useState } from 'react';
import { Check, Crown, Loader2, Lock, ShieldCheck, User, X } from 'lucide-react';
import { useWorkspaceStore } from '@landing-studio/core';
import { saasApi } from '../../lib/api';

interface AccountSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const PLANS = [
  {
    id: 'free',
    name: 'Starter (Miễn phí)',
    price: '0đ/tháng',
    desc: '3 Landing Page Live, 54 Template, 300 Leads/tháng',
  },
  {
    id: 'pro',
    name: 'Pro Growth',
    price: '209K/tháng',
    desc: 'Không giới hạn Trang, Custom Domain, A/B Test, AI, Webhook, React/Next.js Export',
  },
  {
    id: 'agency',
    name: 'Agency Enterprise',
    price: '629K/tháng',
    desc: 'Đa Workspace, 15+ thành viên Team, White-label & hỗ trợ ưu tiên 1-1',
  },
];

export const AccountSettingsModal: React.FC<AccountSettingsModalProps> = ({ open, onClose }) => {
  const user = useWorkspaceStore((s) => s.user);
  const token = useWorkspaceStore((s) => s.token);
  const setAuth = useWorkspaceStore((s) => s.setAuth);

  const [tab, setTab] = useState<'profile' | 'plan' | 'security'>('profile');
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!open || !user) return null;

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

  const handleChangePlan = async (planId: string) => {
    setMessage(null);
    setLoading(true);
    try {
      const res = await saasApi.updateProfile({ plan: planId });
      setAuth(res.user, token);
      setMessage({ type: 'ok', text: `Đã kích hoạt gói ${planId.toUpperCase()} thành công!` });
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi đổi gói' });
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
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-white">Cài Đặt Tài Khoản & Gói SaaS</h2>
            <p className="text-xs text-slate-400">{user.email}</p>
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
            { id: 'profile', label: 'Hồ sơ', icon: User },
            { id: 'plan', label: 'Gói dịch vụ', icon: Crown },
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

        <div className="p-5">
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
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Lưu thay đổi
              </button>
            </form>
          )}

          {tab === 'plan' && (
            <div className="space-y-3">
              {PLANS.map((p) => {
                const active = (user.plan || 'free') === p.id;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between gap-4 rounded-2xl border p-4 ${
                      active
                        ? 'border-indigo-500 bg-indigo-500/10'
                        : 'border-slate-800 bg-slate-950/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-white">{p.name}</span>
                        <span className="font-mono text-xs font-bold text-indigo-300">{p.price}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{p.desc}</p>
                    </div>
                    {active ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                        <Check className="h-3.5 w-3.5" /> Đang dùng
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleChangePlan(p.id)}
                        className="shrink-0 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
                      >
                        Chọn gói
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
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
