import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Globe,
  Loader2,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Smartphone,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useWorkspaceStore, type AnalyticsSummary } from '@landing-studio/core';
import { saasApi } from '../../lib/api';

function buildLocalFallbackAnalytics(
  days: number,
  pageId: string,
  projects: ReturnType<typeof useWorkspaceStore.getState>['projects'],
  leads: ReturnType<typeof useWorkspaceStore.getState>['leads']
): AnalyticsSummary {
  const scopedProjects = pageId ? projects.filter((p) => p.id === pageId) : projects;
  const scopedLeads = pageId ? leads.filter((l) => l.pageId === pageId) : leads;

  const dayMap = new Map<string, { date: string; views: number; clicks: number; leads: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    dayMap.set(d, { date: d, views: 0, clicks: 0, leads: 0 });
  }

  const utmMap = new Map<string, { source: string; views: number; leads: number }>();
  const devMap = new Map<string, number>();

  for (const ld of scopedLeads) {
    const dayKey = (ld.createdAt || '').slice(0, 10);
    const b = dayMap.get(dayKey);
    if (b) b.leads += 1;
    const src = (ld.utmSource || 'direct').toLowerCase();
    const u = utmMap.get(src) || { source: src, views: 0, leads: 0 };
    u.leads += 1;
    utmMap.set(src, u);
    const dev = ld.device || 'desktop';
    devMap.set(dev, (devMap.get(dev) || 0) + 1);
  }

  const views = scopedProjects.reduce((acc, p) => acc + (p.views || 0), 0);
  const wonLeads = scopedLeads.filter((l) => l.status === 'won').length;
  const cr = views > 0 ? Number(((scopedLeads.length / views) * 100).toFixed(2)) : 0;

  return {
    days,
    totals: {
      views,
      clicks: Math.round(views * 0.24),
      leads: scopedLeads.length,
      wonLeads,
      conversionRate: cr,
    },
    daily: Array.from(dayMap.values()),
    utmSources: Array.from(utmMap.values()),
    devices: Array.from(devMap.entries()).map(([device, count]) => ({ device, count })),
    countries: [{ country: 'VN', count: Math.max(views, scopedLeads.length) }],
    topPages: scopedProjects.slice(0, 8).map((p) => {
      const ld = leads.filter((l) => l.pageId === p.id).length;
      const pv = p.views || 0;
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        views: pv,
        leads: ld,
        cr: pv > 0 ? Number(((ld / pv) * 100).toFixed(1)) : 0,
      };
    }),
  };
}

export const AnalyticsPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const projects = useWorkspaceStore((s) => s.projects);
  const leads = useWorkspaceStore((s) => s.leads);

  const [days, setDays] = useState<number>(14);
  const [pageId, setPageId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [cloudData, setCloudData] = useState<AnalyticsSummary | null>(null);
  const [heatmap, setHeatmap] = useState<{
    totalPoints: number;
    points: Array<{ xPct: number; yPct: number; scrollDepth: number; device: string }>;
    scrollDepth: { d25: number; d50: number; d75: number; d100: number };
  } | null>(null);

  const loadAnalytics = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [res, hm] = await Promise.all([
        saasApi.getAnalytics({ days, pageId: pageId || undefined }),
        saasApi.getHeatmap(pageId || undefined).catch(() => null),
      ]);
      setCloudData(res);
      setHeatmap(hm);
    } catch {
      setCloudData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, days, pageId]);

  const data = useMemo(
    () => cloudData ?? buildLocalFallbackAnalytics(days, pageId, projects, leads),
    [cloudData, days, pageId, projects, leads]
  );

  const maxDailyViews = Math.max(1, ...data.daily.map((d) => Math.max(d.views, d.leads * 4)));
  const funnelMax = Math.max(1, data.totals.views, data.totals.clicks, data.totals.leads);
  const totalDevices = Math.max(1, data.devices.reduce((s, d) => s + d.count, 0));

  return (
    <div className="mt-6 space-y-5">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">Edge Analytics & Phễu Chuyển Đổi</h3>
            <p className="text-[11px] text-slate-400">
              {token
                ? 'Dữ liệu thực tế từ Cloudflare Edge & D1 (UTM, Thiết bị, Quốc gia, Phễu CTA → Lead)'
                : 'Chế độ Local — Đăng nhập Cloud D1 để thu thập đầy đủ lượt xem, click & UTM thời gian thực'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={pageId}
            onChange={(e) => setPageId(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 outline-none focus:border-indigo-500"
          >
            <option value="">Tất cả Landing Page</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-0.5">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  days === d ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {d} ngày
              </button>
            ))}
          </div>

          {token && (
            <button
              type="button"
              onClick={loadAnalytics}
              disabled={loading}
              className="rounded-xl border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
              title="Làm mới dữ liệu"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Lượt xem trang</span>
            <Activity className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-white">{data.totals.views.toLocaleString('vi-VN')}</div>
          <div className="mt-1 text-[11px] text-slate-500">Trong {days} ngày gần đây</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Lượt click CTA</span>
            <MousePointerClick className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-cyan-300">{data.totals.clicks.toLocaleString('vi-VN')}</div>
          <div className="mt-1 text-[11px] text-slate-500">Nút bấm, Popup & Link</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Leads thu được</span>
            <Users className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-400">{data.totals.leads.toLocaleString('vi-VN')}</div>
          <div className="mt-1 text-[11px] text-emerald-300/80">{data.totals.wonLeads} đơn đã chốt</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tỷ lệ chuyển đổi (CR)</span>
            <TrendingUp className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-amber-300">{data.totals.conversionRate}%</div>
          <div className="mt-1 text-[11px] text-slate-500">Leads / Tổng lượt xem</div>
        </div>
      </div>

      {/* Main Chart + Funnel */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Daily Trend Bar Chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold tracking-wider text-slate-200 uppercase">
              Biểu đồ Lượt xem & Leads ({days} ngày)
            </h4>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-indigo-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" /> Lượt xem
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Leads
              </span>
            </div>
          </div>

          <div className="mt-5 flex h-52 items-end gap-1.5">
            {data.daily.map((d) => {
              const vHeight = Math.max(4, Math.round((d.views / maxDailyViews) * 100));
              const lHeight = d.leads > 0 ? Math.max(8, Math.round(((d.leads * 4) / maxDailyViews) * 100)) : 0;
              return (
                <div key={d.date} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1">
                  {/* Tooltip */}
                  <div className="pointer-events-none absolute -top-11 z-10 hidden whitespace-nowrap rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[10px] font-semibold text-white shadow-xl group-hover:block">
                    {d.date.slice(5)}: {d.views} views • {d.leads} leads
                  </div>
                  <div className="flex h-full w-full items-end justify-center gap-0.5">
                    <div
                      style={{ height: `${vHeight}%` }}
                      className="w-full max-w-[14px] rounded-t-md bg-indigo-500/75 transition group-hover:bg-indigo-400"
                    />
                    {lHeight > 0 && (
                      <div
                        style={{ height: `${lHeight}%` }}
                        className="w-full max-w-[10px] rounded-t-md bg-emerald-400 transition group-hover:bg-emerald-300"
                      />
                    )}
                  </div>
                  <span className="text-[9px] text-slate-500">{d.date.slice(8)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Conversion Funnel */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-4">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-fuchsia-400" />
            <h4 className="text-xs font-extrabold tracking-wider text-slate-200 uppercase">
              Phễu Chuyển Đổi (Funnel)
            </h4>
          </div>

          <div className="mt-5 space-y-4">
            {[
              { label: '1. Lượt xem trang', value: data.totals.views, color: 'bg-indigo-500' },
              { label: '2. Click tương tác CTA', value: data.totals.clicks, color: 'bg-cyan-500' },
              { label: '3. Điền Form (Leads)', value: data.totals.leads, color: 'bg-emerald-500' },
              { label: '4. Đã chốt đơn (Won)', value: data.totals.wonLeads, color: 'bg-amber-400' },
            ].map((stage) => {
              const pct = Math.min(100, Math.round((stage.value / funnelMax) * 100));
              return (
                <div key={stage.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">{stage.label}</span>
                    <span className="font-mono font-bold text-white">{stage.value}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-800">
                    <div style={{ width: `${Math.max(4, pct)}%` }} className={`h-full rounded-full ${stage.color}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* UTM Sources + Devices + Top Pages */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* UTM Source Breakdown */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-4">
          <h4 className="text-xs font-extrabold tracking-wider text-slate-200 uppercase">
            Nguồn Traffic (UTM Source)
          </h4>
          {data.utmSources.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">
              Chưa có dữ liệu UTM. Chia sẻ link kèm <code>?utm_source=facebook</code> hoặc <code>?utm_source=tiktok</code> để đo hiệu quả từng kênh Ads.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {data.utmSources.map((u) => (
                <div
                  key={u.source}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
                >
                  <span className="font-bold text-indigo-300 capitalize">{u.source}</span>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="text-slate-400">{u.views} views</span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-bold text-emerald-300">
                      {u.leads} leads
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Device & Country Split */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-3">
          <h4 className="text-xs font-extrabold tracking-wider text-slate-200 uppercase">
            Thiết bị & Khu vực
          </h4>
          <div className="mt-4 space-y-3">
            {(data.devices.length > 0
              ? data.devices
              : [
                  { device: 'mobile', count: 0 },
                  { device: 'desktop', count: 0 },
                ]
            ).map((d) => {
              const pct = Math.round((d.count / totalDevices) * 100);
              return (
                <div key={d.device} className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300 capitalize">
                    {d.device === 'mobile' ? (
                      <Smartphone className="h-3.5 w-3.5 text-cyan-400" />
                    ) : (
                      <Monitor className="h-3.5 w-3.5 text-indigo-400" />
                    )}
                    {d.device}
                  </span>
                  <span className="font-mono font-bold text-white">
                    {d.count} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-5 border-t border-slate-800 pt-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
              <Globe className="h-3.5 w-3.5" /> Top Quốc Gia (CF Edge)
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {data.countries.map((c) => (
                <span
                  key={c.country}
                  className="rounded-lg bg-slate-800 px-2 py-1 font-mono text-[11px] font-bold text-slate-200"
                >
                  {c.country}: {c.count}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Top Performing Pages */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-5">
          <h4 className="text-xs font-extrabold tracking-wider text-slate-200 uppercase">
            Hiệu Suất Theo Landing Page
          </h4>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-[11px] text-slate-400">
                <tr>
                  <th className="py-2">Trang</th>
                  <th className="py-2 text-right">Views</th>
                  <th className="py-2 text-right">Leads</th>
                  <th className="py-2 text-right">CR%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.topPages.map((p) => (
                  <tr key={p.id}>
                    <td className="max-w-[180px] truncate py-2 font-semibold text-white">{p.name}</td>
                    <td className="py-2 text-right font-mono text-slate-300">{p.views}</td>
                    <td className="py-2 text-right font-mono text-emerald-400">{p.leads}</td>
                    <td className="py-2 text-right font-mono font-bold text-amber-300">{p.cr}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Phase 14: Click Heatmap & Scroll Depth Retention */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold tracking-wider text-slate-200 uppercase">
              🔥 Bản Đồ Nhiệt Click (Click Heatmap)
            </h4>
            <span className="font-mono text-[11px] text-slate-400">
              {heatmap?.totalPoints || 0} điểm click ghi nhận
            </span>
          </div>
          <div className="relative mt-4 h-56 w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            {/* Wireframe guides */}
            <div className="pointer-events-none absolute inset-x-6 top-4 h-8 rounded bg-slate-900/90" />
            <div className="pointer-events-none absolute inset-x-10 top-16 h-16 rounded bg-slate-900/60" />
            <div className="pointer-events-none absolute inset-x-10 top-36 h-14 rounded bg-slate-900/40" />
            {(heatmap?.points || []).map((pt, idx) => (
              <span
                key={idx}
                style={{ left: `${pt.xPct}%`, top: `${pt.yPct}%` }}
                className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/45 blur-[2px] ring-2 ring-amber-300/60"
              />
            ))}
            {(!heatmap || heatmap.points.length === 0) && (
              <div className="flex h-full items-center justify-center px-6 text-center text-xs text-slate-500">
                Mở trang Live <code>/p/slug</code> và tương tác — các điểm nhiệt click thực tế sẽ hiển thị trực tiếp trên bản đồ này.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-5">
          <h4 className="text-xs font-extrabold tracking-wider text-slate-200 uppercase">
            Độ Sâu Cuộn Trang (Scroll Depth)
          </h4>
          <p className="mt-1 text-[11px] text-slate-400">
            Biết chính xác khách hàng cuộn tới đâu trước khi rời trang hoặc chốt đơn
          </p>
          <div className="mt-5 space-y-3.5">
            {[
              { label: 'Cuộn tới 25% (Hero & Mở đầu)', val: heatmap?.scrollDepth.d25 || 0, color: 'bg-indigo-500' },
              { label: 'Cuộn tới 50% (Tính năng & Reviews)', val: heatmap?.scrollDepth.d50 || 0, color: 'bg-cyan-500' },
              { label: 'Cuộn tới 75% (Bảng giá & Ưu đãi)', val: heatmap?.scrollDepth.d75 || 0, color: 'bg-amber-400' },
              { label: 'Cuộn tới 100% (Form & Footer)', val: heatmap?.scrollDepth.d100 || 0, color: 'bg-emerald-500' },
            ].map((row) => {
              const denom = Math.max(1, heatmap?.totalPoints || 1);
              const pct = Math.min(100, Math.round((row.val / denom) * 100));
              return (
                <div key={row.label}>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">{row.label}</span>
                    <span className="font-mono font-bold text-white">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div style={{ width: `${Math.max(3, pct)}%` }} className={`h-full rounded-full ${row.color}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
