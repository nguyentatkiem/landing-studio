import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Kanban,
  MessageSquare,
  Phone,
  Search,
  Table2,
  Trash2,
  Users,
  Webhook,
  X,
  XCircle,
} from 'lucide-react';
import {
  useWorkspaceStore,
  type LeadStatus,
  type SaaSLead,
  type WebhookLogItem,
} from '@landing-studio/core';
import { downloadTextFile } from '@landing-studio/exporter';
import { saasApi } from '../../lib/api';

interface LeadCrmPanelProps {
  webhookLogs: WebhookLogItem[];
  onDeleteLead: (id: string) => void;
}

const LEAD_STAGES: Array<{ id: LeadStatus; label: string; badge: string; dot: string }> = [
  { id: 'new', label: 'Lead Mới', badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30', dot: 'bg-sky-400' },
  { id: 'contacted', label: 'Đã Liên Hệ', badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30', dot: 'bg-indigo-400' },
  { id: 'qualified', label: 'Tiềm Năng', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30', dot: 'bg-amber-400' },
  { id: 'won', label: 'Đã Chốt Đơn', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', dot: 'bg-emerald-400' },
  { id: 'lost', label: 'Hủy / Không Nhu Cầu', badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30', dot: 'bg-rose-400' },
];

function extractLeadSummary(lead: SaaSLead): { name: string; phone?: string; email?: string } {
  const entries = Object.entries(lead.data || {});
  const findByKeys = (patterns: string[]) =>
    entries.find(([k]) => patterns.some((p) => k.toLowerCase().includes(p)))?.[1];
  const name = findByKeys(['name', 'ten', 'họ', 'khách']) || entries[0]?.[1] || 'Khách hàng';
  const phone = findByKeys(['phone', 'sdt', 'điện thoại', 'tel', 'zalo']);
  const email = findByKeys(['email', 'mail']);
  return { name, phone, email };
}

export const LeadCrmPanel: React.FC<LeadCrmPanelProps> = ({ webhookLogs, onDeleteLead }) => {
  const leads = useWorkspaceStore((s) => s.leads);
  const token = useWorkspaceStore((s) => s.token);
  const updateLead = useWorkspaceStore((s) => s.updateLead);

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [search, setSearch] = useState('');
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);
  const [savingNotes, setSavingNotes] = useState(false);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      const st = (l.status || 'new') as LeadStatus;
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        l.pageName.toLowerCase().includes(q) ||
        (l.utmSource || '').toLowerCase().includes(q) ||
        (l.notes || '').toLowerCase().includes(q) ||
        Object.values(l.data).some((v) => String(v).toLowerCase().includes(q))
      );
    });
  }, [leads, statusFilter, search]);

  const activeLead = leads.find((l) => l.id === activeLeadId) || null;

  const handleChangeLead = async (id: string, patch: { status?: LeadStatus; notes?: string }) => {
    updateLead(id, patch);
    if (token) {
      setSavingNotes(true);
      try {
        await saasApi.updateLead(id, patch);
      } catch {
        // local already updated
      } finally {
        setSavingNotes(false);
      }
    }
  };

  const handleExportCsv = () => {
    if (filteredLeads.length === 0) return;
    const keys = Array.from(new Set(filteredLeads.flatMap((l) => Object.keys(l.data))));
    const header = ['Thời gian', 'Trang', 'Trạng thái', 'UTM Source', 'Ghi chú', ...keys].join(',');
    const rows = filteredLeads.map((l) =>
      [
        new Date(l.createdAt).toLocaleString('vi-VN'),
        `"${l.pageName.replace(/"/g, '""')}"`,
        `"${l.status || 'new'}"`,
        `"${l.utmSource || 'direct'}"`,
        `"${(l.notes || '').replace(/"/g, '""')}"`,
        ...keys.map((k) => `"${String(l.data[k] || '').replace(/"/g, '""')}"`),
      ].join(',')
    );
    downloadTextFile('landing-studio-leads-crm.csv', `\uFEFF${header}\n${rows.join('\n')}`, 'text/csv;charset=utf-8');
  };

  return (
    <div className="mt-6 space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'kanban' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" /> Kanban Pipeline
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" /> Bảng chi tiết
            </button>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | LeadStatus)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 outline-none"
          >
            <option value="all">Tất cả trạng thái ({leads.length})</option>
            {LEAD_STAGES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label} ({leads.filter((l) => (l.status || 'new') === st.id).length})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, SĐT, UTM..."
              className="w-52 rounded-xl border border-slate-700 bg-slate-950 py-1.5 pr-3 pl-8 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="button"
            disabled={filteredLeads.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" /> Xuất CSV ({filteredLeads.length})
          </button>
        </div>
      </div>

      {/* Empty State */}
      {leads.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-600" />
          <h3 className="mt-3 text-base font-bold text-slate-200">Chưa có Lead nào trong CRM</h3>
          <p className="mt-1 text-xs text-slate-500">
            Mở trang Live <code>/p/slug</code> và điền Form — dữ liệu khách hàng + UTM nguồn quảng cáo sẽ tự động đổ vào Pipeline CRM này.
          </p>
        </div>
      ) : viewMode === 'kanban' ? (
        /* KANBAN PIPELINE VIEW */
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3 xl:grid-cols-5">
          {LEAD_STAGES.map((stage) => {
            const stageLeads = filteredLeads.filter((l) => (l.status || 'new') === stage.id);
            return (
              <div
                key={stage.id}
                className="flex min-h-[320px] flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${stage.dot}`} />
                    <span className="text-xs font-extrabold text-slate-200">{stage.label}</span>
                  </div>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-300">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="flex-1 space-y-2.5">
                  {stageLeads.map((lead) => {
                    const summary = extractLeadSummary(lead);
                    return (
                      <div
                        key={lead.id}
                        onClick={() => setActiveLeadId(lead.id)}
                        className="cursor-pointer rounded-xl border border-slate-800 bg-slate-950/90 p-3 transition hover:border-indigo-500/60"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="truncate text-xs font-extrabold text-white">{summary.name}</div>
                          {lead.utmSource && (
                            <span className="shrink-0 rounded bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-bold text-indigo-300">
                              {lead.utmSource}
                            </span>
                          )}
                        </div>
                        {summary.phone && (
                          <div className="mt-1 flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                            <Phone className="h-3 w-3" /> {summary.phone}
                          </div>
                        )}
                        <div className="mt-1.5 truncate text-[10px] text-slate-400">{lead.pageName}</div>
                        {lead.notes && (
                          <div className="mt-1.5 line-clamp-1 flex items-center gap-1 text-[10px] text-amber-300">
                            <MessageSquare className="h-3 w-3 shrink-0" /> {lead.notes}
                          </div>
                        )}
                        <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/80 pt-2">
                          <span className="text-[9px] text-slate-500">
                            {new Date(lead.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                          <select
                            value={lead.status || 'new'}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              handleChangeLead(lead.id, { status: e.target.value as LeadStatus })
                            }
                            className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 outline-none"
                          >
                            {LEAD_STAGES.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Thời gian</th>
                  <th className="px-4 py-3 font-semibold">Trang / Nguồn</th>
                  <th className="px-4 py-3 font-semibold">Trạng thái CRM</th>
                  <th className="px-4 py-3 font-semibold">Thông tin khách hàng</th>
                  <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredLeads.map((lead) => {
                  const stageInfo = LEAD_STAGES.find((s) => s.id === (lead.status || 'new')) || LEAD_STAGES[0];
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => setActiveLeadId(lead.id)}
                      className="cursor-pointer hover:bg-slate-800/40"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                        {new Date(lead.createdAt).toLocaleString('vi-VN')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-indigo-300">{lead.pageName}</div>
                        <div className="mt-0.5 text-[10px] text-slate-500">
                          UTM: {lead.utmSource || 'direct'} {lead.device ? `• ${lead.device}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={lead.status || 'new'}
                          onChange={(e) =>
                            handleChangeLead(lead.id, { status: e.target.value as LeadStatus })
                          }
                          className={`rounded-lg border px-2 py-1 text-[11px] font-bold outline-none ${stageInfo.badge}`}
                        >
                          {LEAD_STAGES.map((opt) => (
                            <option key={opt.id} value={opt.id} className="bg-slate-900 text-white">
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {Object.entries(lead.data).map(([k, v]) => (
                            <span key={k} className="rounded-md bg-slate-800 px-2 py-0.5 text-slate-200">
                              <strong className="text-slate-400">{k}:</strong> {v}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => onDeleteLead(lead.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-600 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Webhook Logs */}
      {webhookLogs.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
          <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3 text-xs font-bold text-slate-200">
            <Webhook className="h-4 w-4 text-indigo-400" />
            Lịch sử gửi Webhook gần đây ({webhookLogs.length})
          </div>
          <div className="divide-y divide-slate-800/70 text-xs">
            {webhookLogs.slice(0, 12).map((log) => (
              <div key={log.id} className="flex items-center justify-between px-4 py-2.5">
                <div className="flex items-center gap-2">
                  {log.ok ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400" />
                  )}
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-300 uppercase">
                    {log.targetType}
                  </span>
                  <span className={log.ok ? 'text-emerald-300' : 'text-rose-300'}>
                    {log.ok ? `HTTP ${log.statusCode ?? 200}` : log.errorMessage || 'Thất bại'}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {new Date(log.createdAt).toLocaleString('vi-VN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lead CRM Detail Modal */}
      {activeLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <h3 className="text-sm font-extrabold text-white">Chi Tiết Khách Hàng (CRM)</h3>
                <p className="text-[11px] text-slate-400">
                  {activeLead.pageName} • {new Date(activeLead.createdAt).toLocaleString('vi-VN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLeadId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-300">Trạng thái chăm sóc</label>
                <div className="flex flex-wrap gap-1.5">
                  {LEAD_STAGES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleChangeLead(activeLead.id, { status: st.id })}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                        (activeLead.status || 'new') === st.id
                          ? st.badge
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                <div className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Dữ liệu khách điền Form
                </div>
                <div className="space-y-1.5 text-xs">
                  {Object.entries(activeLead.data).map(([k, v]) => (
                    <div key={k} className="flex items-start justify-between gap-3">
                      <span className="text-slate-400">{k}</span>
                      <span className="text-right font-semibold text-white">{v}</span>
                    </div>
                  ))}
                  <div className="mt-2 flex items-center justify-between border-t border-slate-800 pt-2 text-[11px] text-slate-400">
                    <span>Nguồn UTM: {activeLead.utmSource || 'direct'}</span>
                    <span>Thiết bị: {activeLead.device || 'desktop'}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">Ghi chú Sales / Tư vấn</label>
                  {savingNotes && <span className="text-[10px] text-indigo-400">Đang lưu...</span>}
                </div>
                <textarea
                  rows={3}
                  value={activeLead.notes || ''}
                  onChange={(e) => handleChangeLead(activeLead.id, { notes: e.target.value })}
                  placeholder="VD: Đã gọi lần 1, khách hẹn tối nay chuyển khoản gói VIP..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteLead(activeLead.id);
                    setActiveLeadId(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Xóa Lead
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLeadId(null)}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
