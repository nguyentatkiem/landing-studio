import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Code2,
  Copy,
  Download,
  ExternalLink,
  FilePlus2,
  Globe,
  Layers,
  LayoutTemplate,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useWorkspaceStore, type TemplateId } from '@landing-studio/core';
import { downloadTextFile, exportPageToHtml } from '@landing-studio/exporter';

const TEMPLATE_OPTIONS: Array<{
  id: TemplateId;
  title: string;
  desc: string;
  badge: string;
  gradient: string;
}> = [
  {
    id: 'saas-launch',
    title: 'Ra Mắt SaaS / Phần Mềm',
    desc: 'Đầy đủ Hero, Tính năng 3 cột, Bảng giá 3 gói, Countdown & Form Lead.',
    badge: 'Khuyên dùng',
    gradient: 'from-indigo-600 to-violet-700',
  },
  {
    id: 'ecommerce-sale',
    title: 'Flash Sale Bán Hàng',
    desc: 'Tối ưu chốt đơn nhanh với ảnh sản phẩm, ưu đãi sốc & đếm ngược.',
    badge: 'Chuyển đổi cao',
    gradient: 'from-rose-600 to-orange-600',
  },
  {
    id: 'course-webinar',
    title: 'Khóa Học / Workshop',
    desc: 'Thu học viên trực tuyến với Hero nổi bật và form đăng ký giữ suất.',
    badge: 'Giáo dục',
    gradient: 'from-emerald-600 to-cyan-700',
  },
  {
    id: 'blank',
    title: 'Trang Trắng (Blank)',
    desc: 'Tự do kéo thả từng section và block từ con số 0.',
    badge: 'Tự do',
    gradient: 'from-slate-700 to-slate-800',
  },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pages' | 'leads'>('pages');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('saas-launch');

  const projects = useWorkspaceStore((s) => s.projects);
  const leads = useWorkspaceStore((s) => s.leads);
  const createProject = useWorkspaceStore((s) => s.createProject);
  const duplicateProject = useWorkspaceStore((s) => s.duplicateProject);
  const deleteProject = useWorkspaceStore((s) => s.deleteProject);
  const deleteLead = useWorkspaceStore((s) => s.deleteLead);

  const publishedCount = projects.filter((p) => p.status === 'published').length;
  const filteredProjects = projects.filter(
    (p) =>
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createProject(newName.trim() || 'Landing Page Mới', selectedTemplate);
    setShowCreateModal(false);
    setNewName('');
    navigate(`/editor/${created.id}`);
  };

  const handleExportLeadsCsv = () => {
    if (leads.length === 0) return;
    const keys = Array.from(new Set(leads.flatMap((l) => Object.keys(l.data))));
    const header = ['Thời gian', 'Trang Landing Page', ...keys].join(',');
    const rows = leads.map((l) =>
      [
        new Date(l.createdAt).toLocaleString('vi-VN'),
        `"${l.pageName.replace(/"/g, '""')}"`,
        ...keys.map((k) => `"${String(l.data[k] || '').replace(/"/g, '""')}"`),
      ].join(',')
    );
    downloadTextFile('landing-studio-leads.csv', `\uFEFF${header}\n${rows.join('\n')}`, 'text/csv;charset=utf-8');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top SaaS Navigation */}
      <header className="sticky top-0 z-20 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-white">
                  LandingStudio
                </span>
                <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                  ALL-IN-ONE SAAS • PHASE 1
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Kéo thả trực quan • React + dnd-kit + Zustand • Xuất HTML & Publish
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Tạo Landing Page
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* KPI Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Tổng Landing Page</span>
              <LayoutTemplate className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-white">{projects.length}</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Đang xuất bản (Live)</span>
              <Globe className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-emerald-400">{publishedCount}</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Leads thu thập được</span>
              <Users className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-cyan-400">{leads.length}</div>
          </div>
        </div>

        {/* Workspace Tabs + Search */}
        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('pages')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                activeTab === 'pages'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
              Dự án Landing Page ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('leads')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                activeTab === 'leads'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="h-4 w-4" />
              Danh sách Leads ({leads.length})
            </button>
          </div>

          {activeTab === 'pages' ? (
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo tên hoặc slug..."
                className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pr-3 pl-9 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500"
              />
            </div>
          ) : (
            <button
              type="button"
              disabled={leads.length === 0}
              onClick={handleExportLeadsCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 disabled:opacity-40"
            >
              <Download className="h-4 w-4" /> Xuất CSV
            </button>
          )}
        </div>

        {/* Projects Grid */}
        {activeTab === 'pages' && (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 transition hover:border-indigo-500/60"
              >
                {/* Visual Preview Banner */}
                <div
                  style={{
                    background: `linear-gradient(135deg, ${project.theme.primaryColor} 0%, #0f172a 100%)`,
                  }}
                  className="relative flex h-36 flex-col justify-between p-4"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold backdrop-blur ${
                        project.status === 'published'
                          ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/40'
                          : 'bg-slate-950/60 text-slate-300 ring-1 ring-white/15'
                      }`}
                    >
                      {project.status === 'published' ? '● Live' : 'Bản nháp'}
                    </span>
                    <span className="rounded-md bg-slate-950/50 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                      {project.root.length} sections
                    </span>
                  </div>

                  <div>
                    <h3 className="truncate text-lg font-extrabold text-white">{project.name}</h3>
                    <p className="truncate font-mono text-xs text-white/75">/p/{project.slug}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div className="text-xs text-slate-400">
                    Cập nhật: {new Date(project.updatedAt).toLocaleString('vi-VN')}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      to={`/editor/${project.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Mở Editor
                    </Link>

                    <Link
                      to={`/p/${project.slug}`}
                      target="_blank"
                      title="Xem trang Live"
                      className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 transition hover:border-indigo-500 hover:text-white"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      title="Xuất HTML thuần"
                      onClick={() =>
                        downloadTextFile(
                          `${project.slug}.html`,
                          exportPageToHtml(project),
                          'text/html;charset=utf-8'
                        )
                      }
                      className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 transition hover:border-indigo-500 hover:text-white"
                    >
                      <Code2 className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      title="Nhân bản trang"
                      onClick={() => duplicateProject(project.id)}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 transition hover:border-indigo-500 hover:text-white"
                    >
                      <Copy className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      title="Xóa dự án"
                      onClick={() => {
                        if (window.confirm(`Xóa "${project.name}"?`)) {
                          deleteProject(project.id);
                        }
                      }}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-400 transition hover:border-rose-500 hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Quick Add Card */}
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/30 p-6 text-slate-400 transition hover:border-indigo-500 hover:bg-slate-900/70 hover:text-indigo-300"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800">
                <FilePlus2 className="h-6 w-6" />
              </div>
              <span className="text-sm font-bold">Tạo Landing Page mới</span>
              <span className="text-xs text-slate-500">Chọn mẫu dựng sẵn hoặc bắt đầu từ trang trắng</span>
            </button>
          </div>
        )}

        {/* Leads Table */}
        {activeTab === 'leads' && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
            {leads.length === 0 ? (
              <div className="p-12 text-center">
                <Users className="mx-auto h-10 w-10 text-slate-600" />
                <h3 className="mt-3 text-base font-bold text-slate-200">Chưa có Lead nào</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Mở trang Live hoặc chế độ Xem trước trong Editor và điền thử Form để kiểm tra thu Lead tự động.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Thời gian</th>
                      <th className="px-4 py-3 font-semibold">Landing Page</th>
                      <th className="px-4 py-3 font-semibold">Dữ liệu khách hàng</th>
                      <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-800/40">
                        <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                          {new Date(lead.createdAt).toLocaleString('vi-VN')}
                        </td>
                        <td className="px-4 py-3 font-semibold text-indigo-300">
                          {lead.pageName}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(lead.data).map(([k, v]) => (
                              <span
                                key={k}
                                className="rounded-md bg-slate-800 px-2 py-1 text-slate-200"
                              >
                                <strong className="text-slate-400">{k}:</strong> {v}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteLead(lead.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-600 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <h2 className="text-base font-extrabold text-white">Tạo Landing Page mới</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Tên Landing Page
                </label>
                <input
                  type="text"
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ví dụ: Chiến dịch Flash Sale Tết 2026"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Chọn mẫu khởi tạo (Starter Template)
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {TEMPLATE_OPTIONS.map((tpl) => {
                    const active = selectedTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplate(tpl.id)}
                        className={`flex flex-col overflow-hidden rounded-xl border text-left transition ${
                          active
                            ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/40'
                            : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                        }`}
                      >
                        <div className={`bg-gradient-to-r ${tpl.gradient} px-3.5 py-2.5`}>
                          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white">
                            {tpl.badge}
                          </span>
                        </div>
                        <div className="p-3.5">
                          <div className="text-sm font-bold text-white">{tpl.title}</div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">{tpl.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  <Plus className="h-4 w-4" /> Tạo & Mở Editor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
