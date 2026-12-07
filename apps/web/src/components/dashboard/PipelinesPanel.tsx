import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  DollarSign,
  Kanban,
  Loader2,
  Plus,
  Target,
  Trash2,
  TrendingUp,
  User,
  X,
  XCircle,
} from 'lucide-react';
import {
  DEFAULT_PIPELINE_BLUEPRINTS,
  calculatePipelineForecast,
  useWorkspaceStore,
  type OpportunityRecord,
  type PipelineDefinition,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const LOCAL_PIPELINES_KEY = 'landing-studio-pipelines-v1';
const LOCAL_OPPS_KEY = 'landing-studio-opps-v1';

const DEMO_OPPS: OpportunityRecord[] = [
  {
    id: 'opp_demo_1',
    pipelineId: 'pipe_sales_main',
    stageId: 'stg_proposal',
    title: 'Nguyễn Minh Anh — Gói Liệu Trình VIP 6 Tháng',
    valueVnd: 12500000,
    status: 'open',
    ownerName: 'Lan Anh (Sale)',
    source: 'facebook-ads',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'opp_demo_2',
    pipelineId: 'pipe_sales_main',
    stageId: 'stg_negotiation',
    title: 'Công ty TechViet — Gói Combo Doanh Nghiệp',
    valueVnd: 28000000,
    status: 'open',
    ownerName: 'Quốc Huy (Sale)',
    source: 'google-ads',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'opp_demo_3',
    pipelineId: 'pipe_sales_main',
    stageId: 'stg_won',
    title: 'Trần Quốc Bảo — Đơn VietQR Đã Thanh Toán',
    valueVnd: 8900000,
    status: 'won',
    ownerName: 'Lan Anh (Sale)',
    source: 'tiktok-ads',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const PipelinesPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const user = useWorkspaceStore((s) => s.user);

  const [pipelines, setPipelines] = useState<PipelineDefinition[]>([]);
  const [activePipelineId, setActivePipelineId] = useState<string>('');
  const [opportunities, setOpportunities] = useState<OpportunityRecord[]>([]);
  const [ownerFilter, setOwnerFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [showNewDeal, setShowNewDeal] = useState(false);
  const [newDeal, setNewDeal] = useState({
    title: '',
    valueVnd: '5000000',
    ownerName: user?.name || 'Admin',
    stageId: '',
    source: 'facebook-ads',
  });

  const [showNewPipeline, setShowNewPipeline] = useState(false);
  const [newPipeName, setNewPipeName] = useState('');
  const [newPipeStages, setNewPipeStages] = useState(
    'Lead Mới (15), Đã Tư Vấn (40), Gửi Báo Giá (70), Chốt Đơn (100)'
  );

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  useEffect(() => {
    if (!token) {
      const now = new Date().toISOString();
      let localPipes = loadJson<PipelineDefinition[]>(LOCAL_PIPELINES_KEY, []);
      if (localPipes.length === 0) {
        localPipes = DEFAULT_PIPELINE_BLUEPRINTS.map((b) => ({
          ...b,
          createdAt: now,
          updatedAt: now,
        }));
        localStorage.setItem(LOCAL_PIPELINES_KEY, JSON.stringify(localPipes));
      }
      let localOpps = loadJson<OpportunityRecord[]>(LOCAL_OPPS_KEY, []);
      if (localOpps.length === 0) {
        localOpps = DEMO_OPPS;
        localStorage.setItem(LOCAL_OPPS_KEY, JSON.stringify(localOpps));
      }
      setPipelines(localPipes);
      setActivePipelineId(localPipes[0].id);
      setOpportunities(localOpps);
      return;
    }

    setLoading(true);
    Promise.all([saasApi.listPipelines(), saasApi.listOpportunities()])
      .then(([pRes, oRes]) => {
        setPipelines(pRes.pipelines);
        if (pRes.pipelines[0]) setActivePipelineId(pRes.pipelines[0].id);
        setOpportunities(oRes.opportunities);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const activePipeline = useMemo(
    () => pipelines.find((p) => p.id === activePipelineId) || pipelines[0] || null,
    [pipelines, activePipelineId]
  );

  const pipeOpportunities = useMemo(
    () =>
      opportunities.filter((o) => {
        if (!activePipeline || o.pipelineId !== activePipeline.id) return false;
        if (ownerFilter !== 'all' && o.ownerName !== ownerFilter) return false;
        return true;
      }),
    [opportunities, activePipeline, ownerFilter]
  );

  const forecast = useMemo(
    () =>
      activePipeline
        ? calculatePipelineForecast(activePipeline, pipeOpportunities)
        : {
            openCount: 0,
            openValueVnd: 0,
            weightedForecastVnd: 0,
            wonCount: 0,
            wonValueVnd: 0,
            lostCount: 0,
            winRatePct: 0,
          },
    [activePipeline, pipeOpportunities]
  );

  const owners = useMemo(
    () => Array.from(new Set(opportunities.map((o) => o.ownerName).filter(Boolean))),
    [opportunities]
  );

  const ownerLeaderboard = useMemo(() => {
    const map = new Map<string, { owner: string; wonVnd: number; openVnd: number; wonCount: number }>();
    for (const o of pipeOpportunities) {
      const cur = map.get(o.ownerName) || { owner: o.ownerName, wonVnd: 0, openVnd: 0, wonCount: 0 };
      if (o.status === 'won') {
        cur.wonVnd += o.valueVnd;
        cur.wonCount += 1;
      } else if (o.status === 'open') {
        cur.openVnd += o.valueVnd;
      }
      map.set(o.ownerName, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.wonVnd + b.openVnd - (a.wonVnd + a.openVnd));
  }, [pipeOpportunities]);

  const persistLocalOpps = (next: OpportunityRecord[]) => {
    setOpportunities(next);
    if (!token) localStorage.setItem(LOCAL_OPPS_KEY, JSON.stringify(next));
  };

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePipeline || !newDeal.title.trim()) return;
    const stageId = newDeal.stageId || activePipeline.stages[0]?.id || 'stg_new';
    const val = Math.max(0, Number(newDeal.valueVnd.replace(/[^\d]/g, '')) || 0);

    if (!token) {
      const now = new Date().toISOString();
      const created: OpportunityRecord = {
        id: `opp_${Date.now().toString(36)}`,
        pipelineId: activePipeline.id,
        stageId,
        title: newDeal.title.trim(),
        valueVnd: val,
        status: 'open',
        ownerName: newDeal.ownerName.trim() || 'Admin',
        source: newDeal.source,
        createdAt: now,
        updatedAt: now,
      };
      persistLocalOpps([created, ...opportunities]);
      setShowNewDeal(false);
      setNewDeal({ title: '', valueVnd: '5000000', ownerName: user?.name || 'Admin', stageId: '', source: 'facebook-ads' });
      flash(`Đã thêm cơ hội "${created.title}"!`);
      return;
    }

    try {
      const res = await saasApi.createOpportunity({
        pipelineId: activePipeline.id,
        stageId,
        title: newDeal.title.trim(),
        valueVnd: val,
        ownerName: newDeal.ownerName.trim() || user?.name || 'Admin',
        source: newDeal.source,
      });
      setOpportunities((prev) => [res.opportunity, ...prev]);
      setShowNewDeal(false);
      setNewDeal({ title: '', valueVnd: '5000000', ownerName: user?.name || 'Admin', stageId: '', source: 'facebook-ads' });
      flash(`Đã tạo cơ hội bán hàng "${res.opportunity.title}"!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi tạo cơ hội');
    }
  };

  const handleUpdateDeal = async (opp: OpportunityRecord, patch: Partial<OpportunityRecord>) => {
    const next = opportunities.map((o) =>
      o.id === opp.id ? { ...o, ...patch, updatedAt: new Date().toISOString() } : o
    );
    persistLocalOpps(next);
    if (token) {
      await saasApi.updateOpportunity(opp.id, patch).catch(() => {});
    }
    if (patch.status === 'won') flash(`🎉 Đã chốt thắng "${opp.title}" (+${opp.valueVnd.toLocaleString('vi-VN')}đ)!`);
    else if (patch.status === 'lost') flash(`Đã ghi nhận mất Deal "${opp.title}".`);
  };

  const handleCreatePipeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPipeName.trim()) return;
    const colors = ['#0ea5e9', '#6366f1', '#f59e0b', '#ec4899', '#10b981'];
    const parsedStages = newPipeStages
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((item, idx) => {
        const m = item.match(/^(.*?)\s*\((\d+)\)$/);
        return {
          id: `stg_${Date.now().toString(36)}_${idx}`,
          name: (m ? m[1] : item).trim(),
          color: colors[idx % colors.length],
          winProbability: m ? Math.min(100, Number(m[2])) : Math.min(100, (idx + 1) * 25),
        };
      });

    if (!token) {
      const now = new Date().toISOString();
      const created: PipelineDefinition = {
        id: `pipe_${Date.now().toString(36)}`,
        name: newPipeName.trim(),
        stages: parsedStages,
        createdAt: now,
        updatedAt: now,
      };
      const next = [...pipelines, created];
      setPipelines(next);
      setActivePipelineId(created.id);
      localStorage.setItem(LOCAL_PIPELINES_KEY, JSON.stringify(next));
      setShowNewPipeline(false);
      setNewPipeName('');
      flash(`Đã tạo Pipeline "${created.name}"!`);
      return;
    }

    try {
      const res = await saasApi.savePipeline({ name: newPipeName.trim(), stages: parsedStages });
      setPipelines((prev) => [...prev, res.pipeline]);
      setActivePipelineId(res.pipeline.id);
      setShowNewPipeline(false);
      setNewPipeName('');
      flash(`Đã tạo Pipeline "${res.pipeline.name}"!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi tạo Pipeline');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Pipeline Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/50 via-slate-900 to-slate-950 p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[10px] font-black text-emerald-300 ring-1 ring-emerald-400/30">
            <Kanban className="h-3.5 w-3.5" /> PHASE 22 • MULTI-PIPELINE OPPORTUNITIES & REVENUE FORECAST
          </div>
          <h2 className="mt-2 text-xl font-black text-white">
            Đa Pipeline Bán Hàng & Dự Báo Doanh Thu Chuẩn GoHighLevel
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Tùy biến nhiều Pipeline, theo dõi giá trị từng Deal, tính tự động Doanh thu dự báo theo xác suất chốt & BXH nhân viên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activePipeline?.id || ''}
            onChange={(e) => setActivePipelineId(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-extrabold text-white outline-none focus:border-indigo-500"
          >
            {pipelines.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-slate-200 outline-none"
          >
            <option value="all">Mọi nhân viên</option>
            {owners.map((ow) => (
              <option key={ow} value={ow}>
                Sale: {ow}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewPipeline(true)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:border-indigo-500 hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Pipeline Mới
          </button>

          <button
            type="button"
            onClick={() => setShowNewDeal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" /> Tạo Deal Mới
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {/* 4 Revenue KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Giá trị Đang Mở ({forecast.openCount})</span>
            <DollarSign className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 text-xl font-black text-white sm:text-2xl">
            {forecast.openValueVnd.toLocaleString('vi-VN')}đ
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/30 p-4">
          <div className="flex items-center justify-between text-[11px] font-bold text-indigo-300 uppercase">
            <span>Dự Báo Có Trọng Số</span>
            <TrendingUp className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-xl font-black text-indigo-300 sm:text-2xl">
            {forecast.weightedForecastVnd.toLocaleString('vi-VN')}đ
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300 uppercase">
            <span>Đã Chốt Thắng ({forecast.wonCount})</span>
            <Award className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-xl font-black text-emerald-400 sm:text-2xl">
            {forecast.wonValueVnd.toLocaleString('vi-VN')}đ
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Tỷ Lệ Chốt (Win Rate)</span>
            <Target className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-xl font-black text-amber-300 sm:text-2xl">
            {forecast.winRatePct}%
          </div>
          <div className="text-[10px] text-slate-500">
            Thắng {forecast.wonCount} / Thua {forecast.lostCount}
          </div>
        </div>
      </div>

      {/* Kanban Stages Columns */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
        </div>
      ) : activePipeline ? (
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max gap-4">
            {activePipeline.stages.map((stage, sIdx) => {
              const stageDeals = pipeOpportunities.filter(
                (o) => o.stageId === stage.id && o.status !== 'lost'
              );
              const stageSum = stageDeals.reduce((acc, d) => acc + d.valueVnd, 0);
              const nextStage = activePipeline.stages[sIdx + 1];

              return (
                <div
                  key={stage.id}
                  className="flex w-72 shrink-0 flex-col rounded-2xl border border-slate-800 bg-slate-900/75"
                >
                  <div
                    style={{ borderTopColor: stage.color }}
                    className="rounded-t-2xl border-t-4 border-b border-slate-800 bg-slate-950/60 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-white">{stage.name}</span>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                        {stage.winProbability}%
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">{stageDeals.length} deal</span>
                      <strong className="text-emerald-400">{stageSum.toLocaleString('vi-VN')}đ</strong>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2.5 p-3">
                    {stageDeals.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-[11px] text-slate-600">
                        Chưa có cơ hội ở bước này
                      </div>
                    ) : (
                      stageDeals.map((opp) => (
                        <div
                          key={opp.id}
                          className={`rounded-xl border p-3 transition ${
                            opp.status === 'won'
                              ? 'border-emerald-500/40 bg-emerald-950/30'
                              : 'border-slate-800 bg-slate-950/80 hover:border-indigo-500/50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-xs font-extrabold text-white">{opp.title}</div>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!window.confirm(`Xóa Deal "${opp.title}"?`)) return;
                                persistLocalOpps(opportunities.filter((x) => x.id !== opp.id));
                                if (token) await saasApi.deleteOpportunity(opp.id).catch(() => {});
                              }}
                              className="text-slate-600 hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-sm font-black text-emerald-400">
                              {opp.valueVnd.toLocaleString('vi-VN')}đ
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                              <User className="h-3 w-3" /> {opp.ownerName}
                            </span>
                          </div>

                          {opp.status === 'won' ? (
                            <div className="mt-2.5 rounded-lg bg-emerald-500/20 py-1 text-center text-[10px] font-black text-emerald-300">
                              ✓ ĐÃ CHỐT THẮNG (WON)
                            </div>
                          ) : (
                            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-800 pt-2.5">
                              {nextStage && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateDeal(opp, { stageId: nextStage.id })}
                                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-600/20 px-2 py-1 text-[10px] font-bold text-indigo-300 hover:bg-indigo-600 hover:text-white"
                                >
                                  Bước sau <ArrowRight className="h-3 w-3" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateDeal(opp, {
                                    status: 'won',
                                    stageId: activePipeline.stages[activePipeline.stages.length - 1]?.id || opp.stageId,
                                  })
                                }
                                title="Đánh dấu Chốt Thắng (Won)"
                                className="inline-flex items-center gap-0.5 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-600 hover:text-white"
                              >
                                <CheckCircle2 className="h-3 w-3" /> Won
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const reason = window.prompt('Lý do mất đơn (giúp tối ưu kịch bản chốt):', 'Chê giá cao');
                                  if (reason === null) return;
                                  handleUpdateDeal(opp, { status: 'lost', lostReason: reason });
                                }}
                                title="Đánh dấu Mất Đơn (Lost)"
                                className="inline-flex items-center gap-0.5 rounded-lg bg-rose-500/15 px-2 py-1 text-[10px] font-bold text-rose-300 hover:bg-rose-600 hover:text-white"
                              >
                                <XCircle className="h-3 w-3" /> Lost
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Owner Sales Leaderboard */}
      {ownerLeaderboard.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="mb-3 text-xs font-extrabold tracking-wider text-slate-400 uppercase">
            🏆 Bảng Xếp Hạng Doanh Số Theo Nhân Viên Phụ Trách
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {ownerLeaderboard.map((row, i) => (
              <div
                key={row.owner}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-black text-indigo-300">
                    #{i + 1}
                  </span>
                  <div>
                    <div className="text-xs font-extrabold text-white">{row.owner}</div>
                    <div className="text-[10px] text-slate-400">{row.wonCount} đơn đã chốt</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-black text-emerald-400">
                    {row.wonVnd.toLocaleString('vi-VN')}đ
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Mở: {row.openVnd.toLocaleString('vi-VN')}đ
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal New Deal */}
      {showNewDeal && activePipeline && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreateDeal}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Tạo Cơ Hội Bán Hàng (Deal)</h3>
              <button
                type="button"
                onClick={() => setShowNewDeal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <input
                required
                type="text"
                value={newDeal.title}
                onChange={(e) => setNewDeal({ ...newDeal, title: e.target.value })}
                placeholder="Tên Deal (VD: Chị Hoa — Gói Nha Khoa Dán Sứ) *"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
              <input
                type="number"
                value={newDeal.valueVnd}
                onChange={(e) => setNewDeal({ ...newDeal, valueVnd: e.target.value })}
                placeholder="Giá trị dự kiến (VNĐ)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
              <select
                value={newDeal.stageId || activePipeline.stages[0]?.id}
                onChange={(e) => setNewDeal({ ...newDeal, stageId: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none"
              >
                {activePipeline.stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    Giai đoạn: {s.name} ({s.winProbability}%)
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newDeal.ownerName}
                onChange={(e) => setNewDeal({ ...newDeal, ownerName: e.target.value })}
                placeholder="Nhân viên phụ trách (Sale)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewDeal(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Thêm Vào Pipeline
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal New Pipeline */}
      {showNewPipeline && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreatePipeline}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Tạo Pipeline Bán Hàng Mới</h3>
              <button
                type="button"
                onClick={() => setShowNewPipeline(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <input
                required
                type="text"
                value={newPipeName}
                onChange={(e) => setNewPipeName(e.target.value)}
                placeholder="Tên Pipeline (VD: Pipeline Bất Động Sản Q4) *"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-400">
                  Các giai đoạn & xác suất thắng (%, cách nhau dấu phẩy):
                </label>
                <textarea
                  rows={3}
                  value={newPipeStages}
                  onChange={(e) => setNewPipeStages(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewPipeline(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Tạo Pipeline
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
