import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FilePlus2,
  FlaskConical,
  Globe,
  Images,
  Layers,
  LayoutTemplate,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Users,
  Wand2,
  Webhook,
  X,
  XCircle,
} from 'lucide-react';
import {
  useWorkspaceStore,
  type AbTestRecord,
  type TemplateId,
  type WebhookLogItem,
} from '@landing-studio/core';
import { downloadTextFile, exportPageToHtml } from '@landing-studio/exporter';
import { AuthModal } from '../components/AuthModal';
import { AiGeneratorModal } from '../components/AiGeneratorModal';
import { AssetManagerPanel } from '../components/AssetManagerModal';
import { saasApi, syncWorkspaceFromCloud } from '../lib/api';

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
    desc: 'Navbar, Hero, Logo đối tác, Tính năng 3 cột, KPI, Bảng giá, Đánh giá, FAQ & Form.',
    badge: 'Đầy đủ nhất',
    gradient: 'from-indigo-600 to-violet-700',
  },
  {
    id: 'ecommerce-sale',
    title: 'Flash Sale Bán Hàng',
    desc: 'Tối ưu chốt đơn nhanh với ảnh sản phẩm, thẻ ưu đãi, đánh giá 5 sao & đếm ngược.',
    badge: 'Chuyển đổi cao',
    gradient: 'from-rose-600 to-orange-600',
  },
  {
    id: 'course-webinar',
    title: 'Khóa Học / Workshop AI',
    desc: 'Thu học viên trực tuyến với quy trình 3 bước, FAQ hỏi đáp và form giữ suất.',
    badge: 'Giáo dục',
    gradient: 'from-emerald-600 to-cyan-700',
  },
  {
    id: 'real-estate',
    title: 'Dự Án Bất Động Sản',
    desc: 'Tông màu sang trọng Luxury Gold, thư viện ảnh dự án, thông số KPI & form nhận bảng giá.',
    badge: 'Mới • BĐS',
    gradient: 'from-amber-700 to-stone-900',
  },
  {
    id: 'agency-portfolio',
    title: 'Agency / Dịch Vụ B2B',
    desc: 'Hero Split 2 cột, Showcase sản phẩm, Gallery dự án nổi bật & CTA đặt lịch tư vấn.',
    badge: 'Mới • Agency',
    gradient: 'from-slate-800 to-indigo-900',
  },
  {
    id: 'blank',
    title: 'Trang Trắng (Blank)',
    desc: 'Tự do kéo thả từng khối từ kho 21 Pre-built Sections và 20 Block lõi.',
    badge: 'Tự do',
    gradient: 'from-slate-700 to-slate-800',
  },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pages' | 'leads' | 'assets' | 'ab'>('pages');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('saas-launch');
  const [webhookLogs, setWebhookLogs] = useState<WebhookLogItem[]>([]);
  const [abTests, setAbTests] = useState<AbTestRecord[]>([]);

  const user = useWorkspaceStore((s) => s.user);
  const token = useWorkspaceStore((s) => s.token);
  const syncStatus = useWorkspaceStore((s) => s.syncStatus);
  const projects = useWorkspaceStore((s) => s.projects);
  const leads = useWorkspaceStore((s) => s.leads);
  const assets = useWorkspaceStore((s) => s.assets);

  const setAuth = useWorkspaceStore((s) => s.setAuth);
  const createProject = useWorkspaceStore((s) => s.createProject);
  const saveProject = useWorkspaceStore((s) => s.saveProject);
  const duplicateProject = useWorkspaceStore((s) => s.duplicateProject);
  const deleteProject = useWorkspaceStore((s) => s.deleteProject);
  const deleteLead = useWorkspaceStore((s) => s.deleteLead);

  useEffect(() => {
    if (token) {
      syncWorkspaceFromCloud();
      saasApi
        .listWebhookLogs()
        .then((res) => setWebhookLogs(res.logs))
        .catch(() => {});
      saasApi
        .listAbTests()
        .then((res) => setAbTests(res.tests))
        .catch(() => {});
    }
  }, [token]);

  const publishedCount = projects.filter((p) => p.status === 'published').length;
  const totalViews = projects.reduce((acc, p) => acc + (p.views || 0), 0);

  const filteredProjects = projects.filter(
    (p) =>
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = createProject(newName.trim() || 'Landing Page Mới', selectedTemplate);
    if (token) {
      try {
        const res = await saasApi.upsertPage(created);
        saveProject(res.page);
      } catch {
        // local already saved
      }
    }
    setShowCreateModal(false);
    setNewName('');
    navigate(`/editor/${created.id}`);
  };

  const handleDuplicate = async (id: string) => {
    const copy = duplicateProject(id);
    if (copy && token) {
      try {
        const res = await saasApi.upsertPage(copy);
        saveProject(res.page);
      } catch {
        // ignore
      }
    }
  };

  const handleDeleteProject = async (id: string, name: string) => {
    if (!window.confirm(`Xóa "${name}"?`)) return;
    deleteProject(id);
    if (token) {
      try {
        await saasApi.deletePage(id);
      } catch {
        // ignore
      }
    }
  };

  const handleDeleteLead = async (id: string) => {
    deleteLead(id);
    if (token) {
      try {
        await saasApi.deleteLead(id);
      } catch {
        // ignore
      }
    }
  };

  const handleLogout = async () => {
    try {
      await saasApi.logout();
    } catch {
      // ignore
    }
    setAuth(null, null);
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
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-white">
                  LandingStudio
                </span>
                <span className="hidden rounded-full bg-gradient-to-r from-indigo-500/25 to-fuchsia-500/25 px-2 py-0.5 text-[10px] font-bold text-indigo-200 ring-1 ring-indigo-400/30 sm:inline-flex">
                  ALL-IN-ONE SAAS • PHASE 5 PRO CANVAS
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-400 md:block">
                Free-Form (x,y) • Resize 8 góc • Smart Guides • Rich Text • Workers AI • A/B Test
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5">
                <Cloud className="h-4 w-4 text-emerald-400" />
                <div className="hidden text-left sm:block">
                  <div className="text-xs font-bold text-white">{user.name}</div>
                  <div className="text-[10px] text-emerald-400">
                    {syncStatus === 'syncing' ? 'Đang đồng bộ...' : 'Cloud D1 Connected'}
                  </div>
                </div>
                <button
                  type="button"
                  title="Đồng bộ lại từ Cloud"
                  onClick={() => syncWorkspaceFromCloud()}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  title="Đăng xuất"
                  onClick={handleLogout}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-600 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-xs font-bold text-indigo-300 transition hover:bg-indigo-600 hover:text-white"
              >
                <LogIn className="h-4 w-4" />
                <span className="hidden sm:inline">Đăng nhập Cloud D1</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowAiModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-violet-600/25 transition hover:opacity-95 sm:text-sm"
            >
              <Wand2 className="h-4 w-4" />
              <span className="hidden sm:inline">Tạo bằng AI</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Tạo trang</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
        {/* Cloud Notice Banner when Guest */}
        {!user && (
          <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/80 to-slate-900 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                <CloudOff className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  Bạn đang dùng chế độ Trải nghiệm cục bộ (Local)
                </div>
                <p className="text-xs text-slate-300">
                  Đăng ký miễn phí 10 giây để bật đồng bộ <strong>Cloudflare D1</strong>, xuất bản link <code>/p/slug</code> công khai toàn cầu và lưu kho ảnh WebP vĩnh viễn.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
            >
              Kích hoạt Cloud Sync →
            </button>
          </div>
        )}

        {/* KPI Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Landing Page</span>
              <LayoutTemplate className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">{projects.length}</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Đang Live</span>
              <Globe className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-emerald-400 sm:text-3xl">{publishedCount}</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Lượt xem</span>
              <Eye className="h-4 w-4 text-violet-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-violet-300 sm:text-3xl">{totalViews}</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Leads CRM</span>
              <Users className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-cyan-400 sm:text-3xl">{leads.length}</div>
          </div>
        </div>

        {/* Workspace Tabs + Search */}
        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="inline-flex flex-wrap rounded-xl border border-slate-800 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('pages')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                activeTab === 'pages' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" /> Dự án ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('leads')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                activeTab === 'leads' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="h-4 w-4" /> Leads ({leads.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('assets')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                activeTab === 'assets' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Images className="h-4 w-4" /> Kho Media ({assets.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ab')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                activeTab === 'ab' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <FlaskConical className="h-4 w-4" /> A/B Testing ({abTests.length})
            </button>
          </div>

          {activeTab === 'pages' && (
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
          )}

          {activeTab === 'leads' && (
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
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-950/50 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                        <Eye className="h-3 w-3" /> {project.views || 0}
                      </span>
                      <span className="rounded-md bg-slate-950/50 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                        {project.root.length} khối
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="truncate text-lg font-extrabold text-white">{project.name}</h3>
                    <p className="truncate font-mono text-xs text-white/75">/p/{project.slug}</p>
                  </div>
                </div>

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
                      onClick={() => handleDuplicate(project.id)}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 transition hover:border-indigo-500 hover:text-white"
                    >
                      <Copy className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      title="Xóa dự án"
                      onClick={() => handleDeleteProject(project.id, project.name)}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-400 transition hover:border-rose-500 hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/30 p-6 text-slate-400 transition hover:border-indigo-500 hover:bg-slate-900/70 hover:text-indigo-300"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800">
                <FilePlus2 className="h-6 w-6" />
              </div>
              <span className="text-sm font-bold">Tạo Landing Page mới</span>
              <span className="text-xs text-slate-500">Chọn từ 6 Template ngành dựng sẵn</span>
            </button>
          </div>
        )}

        {/* Leads & Webhook Logs Tab */}
        {activeTab === 'leads' && (
          <div className="mt-6 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
              {leads.length === 0 ? (
                <div className="p-12 text-center">
                  <Users className="mx-auto h-10 w-10 text-slate-600" />
                  <h3 className="mt-3 text-base font-bold text-slate-200">Chưa có Lead nào</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Mở trang Live <code>/p/slug</code> và điền Form — dữ liệu sẽ đổ về đây qua Cloudflare D1 và tự động bắn sang Telegram / Google Sheets nếu đã bật Webhook.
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
                          <td className="px-4 py-3 font-semibold text-indigo-300">{lead.pageName}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              {Object.entries(lead.data).map(([k, v]) => (
                                <span key={k} className="rounded-md bg-slate-800 px-2 py-1 text-slate-200">
                                  <strong className="text-slate-400">{k}:</strong> {v}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteLead(lead.id)}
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

            {webhookLogs.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
                <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3 text-xs font-bold text-slate-200">
                  <Webhook className="h-4 w-4 text-indigo-400" />
                  Lịch sử gửi Webhook gần đây ({webhookLogs.length})
                </div>
                <div className="divide-y divide-slate-800/70 text-xs">
                  {webhookLogs.slice(0, 15).map((log) => (
                    <div key={log.id} className="flex items-center justify-between px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        {log.ok ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-400" />
                        )}
                        <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-indigo-300">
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
          </div>
        )}

        {/* Asset Manager Tab */}
        {activeTab === 'assets' && (
          <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
            <AssetManagerPanel />
          </div>
        )}

        {/* A/B Testing Analytics Tab */}
        {activeTab === 'ab' && (
          <div className="mt-6 space-y-4">
            {abTests.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center">
                <FlaskConical className="mx-auto h-10 w-10 text-cyan-400/70" />
                <h3 className="mt-3 text-base font-bold text-slate-200">Chưa có chiến dịch A/B Testing nào</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Mở bất kỳ trang nào trong Editor rồi bấm nút <strong>A/B Test</strong> trên thanh công cụ để tạo Bản B và chia traffic 50/50 tự động.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {abTests.map((t) => {
                  const crA = t.viewsA ? ((t.leadsA / t.viewsA) * 100).toFixed(1) : '0.0';
                  const crB = t.viewsB ? ((t.leadsB / t.viewsB) * 100).toFixed(1) : '0.0';
                  return (
                    <div
                      key={t.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-extrabold text-white">{t.name}</div>
                          <div className="text-xs text-slate-400">
                            {t.pageName} (<code>/p/{t.pageSlug}</code>)
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            t.status === 'running'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {t.status === 'running' ? '● Đang chạy' : t.status}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 text-center text-xs">
                        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                          <div className="font-bold text-indigo-300">Bản A ({100 - t.splitRatio}%)</div>
                          <div className="mt-1 text-xl font-extrabold text-white">{crA}% CR</div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {t.viewsA} views • {t.leadsA} leads
                          </div>
                        </div>
                        <div className="rounded-xl border border-cyan-500/30 bg-slate-950 p-3">
                          <div className="font-bold text-cyan-300">Bản B ({t.splitRatio}%)</div>
                          <div className="mt-1 text-xl font-extrabold text-emerald-400">{crB}% CR</div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {t.viewsB} views • {t.leadsB} leads
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex justify-end">
                        <Link
                          to={`/editor/${t.pageId}`}
                          className="text-xs font-bold text-indigo-400 hover:underline"
                        >
                          Mở Editor để quản lý →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <h2 className="text-base font-extrabold text-white">
                Tạo Landing Page mới (6 Template chuẩn ngành)
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="flex-1 overflow-y-auto p-5">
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
                  Chọn mẫu khởi tạo
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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

      <AuthModal open={showAuthModal} onClose={() => setShowAuthModal(false)} />
      <AiGeneratorModal open={showAiModal} onClose={() => setShowAiModal(false)} />
    </div>
  );
};
