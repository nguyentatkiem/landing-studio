import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Globe,
  Layers,
  Loader2,
  RefreshCw,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';
import { useWorkspaceStore } from '@landing-studio/core';
import { saasApi } from '../lib/api';
import { ThemeToggleButton } from '../lib/uiTheme';

export const AdminPage: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Awaited<ReturnType<typeof saasApi.getAdminOverview>> | null>(null);

  const load = async () => {
    if (!token) {
      setError('Vui lòng đăng nhập tài khoản Super Admin để xem trang quản trị.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await saasApi.getAdminOverview();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không có quyền truy cập Super Admin');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handlePlanChange = async (targetUserId: string, plan: string) => {
    await saasApi.adminUpdate({ targetUserId, plan });
    await load();
  };

  const handleApproveOrder = async (approveOrderId: string) => {
    await saasApi.adminUpdate({ approveOrderId });
    await load();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 text-white">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-white">LandingStudio Super Admin</span>
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  SAAS CONTROL TOWER
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Quản trị toàn hệ thống, doanh thu VietQR & phân quyền gói</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggleButton compact />
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Làm mới
            </button>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Về Workspace
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {loading ? (
          <div className="flex py-20 justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
          </div>
        ) : error ? (
          <div className="mx-auto max-w-md rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
            <Shield className="mx-auto h-10 w-10 text-rose-400" />
            <h2 className="mt-3 text-base font-extrabold text-white">{error}</h2>
            <Link
              to="/login"
              className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white"
            >
              Đăng nhập ngay
            </Link>
          </div>
        ) : (
          data && (
            <div className="space-y-6">
              {/* System KPIs */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                {[
                  { label: 'Tổng Doanh Thu', val: `${data.kpis.totalRevenueVnd.toLocaleString('vi-VN')}đ`, icon: CreditCard, color: 'text-emerald-400' },
                  { label: 'Người dùng SaaS', val: data.kpis.totalUsers, icon: Users, color: 'text-indigo-300' },
                  { label: 'Tổng Landing Page', val: data.kpis.totalPages, icon: Layers, color: 'text-white' },
                  { label: 'Trang đang Live', val: data.kpis.livePages, icon: Globe, color: 'text-cyan-400' },
                  { label: 'Tổng Leads toàn sàn', val: data.kpis.totalLeads, icon: Sparkles, color: 'text-amber-300' },
                ].map((k) => {
                  const Icon = k.icon;
                  return (
                    <div key={k.label} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{k.label}</span>
                        <Icon className="h-4 w-4 text-slate-500" />
                      </div>
                      <div className={`mt-2 text-xl font-black ${k.color}`}>{k.val}</div>
                    </div>
                  );
                })}
              </div>

              {/* Pending & Recent VietQR Orders */}
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
                <div className="border-b border-slate-800 px-5 py-3.5 text-xs font-extrabold text-white">
                  Giao Dịch Thanh Toán VietQR ({data.orders.length})
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Mã CK</th>
                        <th className="px-4 py-3">Khách hàng</th>
                        <th className="px-4 py-3">Gói</th>
                        <th className="px-4 py-3 text-right">Số tiền</th>
                        <th className="px-4 py-3">Trạng thái</th>
                        <th className="px-4 py-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {data.orders.map((o) => (
                        <tr key={o.id}>
                          <td className="px-4 py-3 font-mono font-bold text-indigo-300">{o.transferCode}</td>
                          <td className="px-4 py-3 text-slate-200">{o.userEmail}</td>
                          <td className="px-4 py-3 uppercase font-bold text-white">
                            {o.plan} ({o.billingCycle})
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-emerald-400">
                            {o.amountVnd.toLocaleString('vi-VN')}đ
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                o.status === 'paid'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {o.status === 'paid' ? 'Đã thanh toán' : 'Chờ duyệt'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {o.status !== 'paid' && (
                              <button
                                type="button"
                                onClick={() => handleApproveOrder(o.id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Duyệt & Nâng gói
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Users Management */}
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
                <div className="border-b border-slate-800 px-5 py-3.5 text-xs font-extrabold text-white">
                  Danh Sách Người Dùng SaaS ({data.users.length})
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Họ tên</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Vai trò</th>
                        <th className="px-4 py-3">Ref</th>
                        <th className="px-4 py-3">Gói hiện tại</th>
                        <th className="px-4 py-3 text-right">Ngày tham gia</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {data.users.map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-3 font-bold text-white">{u.name}</td>
                          <td className="px-4 py-3 text-slate-300">{u.email}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                                u.role === 'admin'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-indigo-300">
                            {u.referredBy || '—'}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={u.plan}
                              onChange={(e) => handlePlanChange(u.id, e.target.value)}
                              className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-white uppercase outline-none"
                            >
                              <option value="free">FREE</option>
                              <option value="pro">PRO</option>
                              <option value="agency">AGENCY</option>
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right text-slate-400">
                            {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
};
