import React, { useEffect, useState } from 'react';
import {
  Crown,
  Download,
  Loader2,
  Lock,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import {
  getPlanConfig,
  useWorkspaceStore,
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
  const [usage, setUsage] = useState<{ livePages: number; leadsLast30Days: number } | null>(null);

  const loadBilling = async () => {
    if (!token) return;
    try {
      const res = await saasApi.getBilling();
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
            <h2 className="text-base font-extrabold text-white">Cài Đặt Tài Khoản & Gói Miễn Phí</h2>
            <p className="text-xs text-slate-400">
              {user.email} • Gói hiện tại:{' '}
              <strong className="text-emerald-300 uppercase">{planCfg.name}</strong>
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
            { id: 'plan', label: 'Gói Miễn Phí 100%', icon: Crown },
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
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-black text-emerald-300 uppercase">
                      MIỄN PHÍ 100% TRỌN ĐỜI
                    </span>
                    <h4 className="mt-2 text-base font-black text-white">
                      Gói Toàn Diện Unlimited (0đ)
                    </h4>
                    <p className="mt-1 text-xs text-slate-300">
                      Toàn bộ hệ thống đã mở miễn phí hoàn toàn — không giới hạn Landing Page Live, Leads CRM, AI Copilot, Multi-Page Funnel, Automation Workflows hay Custom Domain.
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-2xl font-black text-emerald-400">0đ</span>
                </div>
              </div>

              {usage && (
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
                  <div>
                    <div className="text-slate-400">Trang đang Live</div>
                    <div className="mt-1 font-mono text-base font-black text-white">
                      {usage.livePages} / ∞
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Leads 30 ngày qua</div>
                    <div className="mt-1 font-mono text-base font-black text-emerald-400">
                      {usage.leadsLast30Days} / ∞
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs sm:grid-cols-2">
                {[
                  '✓ Không giới hạn Landing Page Live',
                  '✓ Không giới hạn Leads CRM & Export CSV',
                  '✓ AI Copilot trong Editor & Workers AI',
                  '✓ Visual Multi-Page Funnel Builder',
                  '✓ Chiến dịch & Automation Workflows',
                  '✓ Gắn Tên miền riêng (Custom Domain)',
                  '✓ A/B Testing 50/50 & Click Heatmap',
                  '✓ Xuất code HTML / React TSX / Next.js',
                ].map((f) => (
                  <div key={f} className="font-semibold text-emerald-300">
                    {f}
                  </div>
                ))}
              </div>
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
