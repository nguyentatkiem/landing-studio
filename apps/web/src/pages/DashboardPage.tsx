import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  Calendar,
  Cloud,
  CloudOff,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  FilePlus2,
  FileSignature,
  FlaskConical,
  Folder,
  Gift,
  GitBranch,
  Globe,
  GraduationCap,
  Images,
  Inbox,
  Kanban,
  Layers,
  LayoutTemplate,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Pencil,
  Plug,
  Plus,
  QrCode,
  RefreshCw,
  Rocket,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Users,
  Wand2,
  Workflow,
  X,
} from 'lucide-react';
import {
  useWorkspaceStore,
  type AbTestRecord,
  type AgencySubAccount,
  type PageDocument,
  type TemplateId,
  type WebhookLogItem,
  type WhiteLabelSettings,
} from '@landing-studio/core';
import { downloadTextFile, exportPageToHtml } from '@landing-studio/exporter';
import { AiGeneratorModal } from '../components/AiGeneratorModal';
import { AssetManagerPanel } from '../components/AssetManagerModal';
import { AuthModal } from '../components/AuthModal';
import { QrShareModal } from '../components/QrShareModal';
import { TemplateMarketplaceModal } from '../components/TemplateMarketplaceModal';
import { AccountSettingsModal } from '../components/dashboard/AccountSettingsModal';
import { AffiliatePanel } from '../components/dashboard/AffiliatePanel';
import { AgencyWhiteLabelPanel } from '../components/dashboard/AgencyWhiteLabelPanel';
import { AnalyticsPanel } from '../components/dashboard/AnalyticsPanel';
import { CalendarSuitePanel } from '../components/dashboard/CalendarSuitePanel';
import { CampaignsPanel } from '../components/dashboard/CampaignsPanel';
import { CommerceStorePanel } from '../components/dashboard/CommerceStorePanel';
import { CommunityPanel } from '../components/dashboard/CommunityPanel';
import { CoursesLmsPanel } from '../components/dashboard/CoursesLmsPanel';
import { EmailMarketingPanel } from '../components/dashboard/EmailMarketingPanel';
import { FunnelsPanel } from '../components/dashboard/FunnelsPanel';
import { InboxContactsPanel } from '../components/dashboard/InboxContactsPanel';
import { LeadCrmPanel } from '../components/dashboard/LeadCrmPanel';
import { OnboardingWizardModal } from '../components/dashboard/OnboardingWizardModal';
import { PipelinesPanel } from '../components/dashboard/PipelinesPanel';
import { ProposalsPanel } from '../components/dashboard/ProposalsPanel';
import { ReputationSocialPanel } from '../components/dashboard/ReputationSocialPanel';
import { IntegrationsPanel } from '../components/dashboard/IntegrationsPanel';
import { TeamWorkspacePanel } from '../components/dashboard/TeamWorkspacePanel';
import { WorkflowsPanel } from '../components/dashboard/WorkflowsPanel';
import { saasApi, syncWorkspaceFromCloud } from '../lib/api';
import { ThemeToggleButton } from '../lib/uiTheme';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  type DashboardTab =
    | 'pages'
    | 'funnels'
    | 'inbox'
    | 'pipelines'
    | 'email'
    | 'courses'
    | 'calendar'
    | 'store'
    | 'proposals'
    | 'community'
    | 'reputation'
    | 'agency'
    | 'integrations'
    | 'campaigns'
    | 'workflows'
    | 'analytics'
    | 'leads'
    | 'assets'
    | 'ab'
    | 'team'
    | 'affiliate';
  const [activeTab, setActiveTab] = useState<DashboardTab>('pages');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeSubAccount, setActiveSubAccount] = useState<AgencySubAccount | null>(null);
  const [whiteLabel, setWhiteLabel] = useState<WhiteLabelSettings | null>(() => {
    try {
      const raw = localStorage.getItem('landing-studio-whitelabel-v1');
      return raw ? (JSON.parse(raw) as WhiteLabelSettings) : null;
    } catch {
      return null;
    }
  });
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState<'all' | 'live' | 'draft' | 'favorite'>('all');
  const [folderFilter, setFolderFilter] = useState<string>('all');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [qrPage, setQrPage] = useState<PageDocument | null>(null);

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
  const updateProjectMeta = useWorkspaceStore((s) => s.updateProjectMeta);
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

  const folders = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) {
      if (p.folder && p.folder.trim()) set.add(p.folder.trim());
    }
    return Array.from(set).sort();
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (projectFilter === 'live' && p.status !== 'published') return false;
      if (projectFilter === 'draft' && p.status !== 'draft') return false;
      if (projectFilter === 'favorite' && !p.favorite) return false;
      if (folderFilter !== 'all' && (p.folder || '') !== folderFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.folder || '').toLowerCase().includes(q)
      );
    });
  }, [projects, projectFilter, folderFilter, search]);

  const handleCreateFromMarketplace = async (name: string, templateId: TemplateId) => {
    const created = createProject(name.trim() || 'Landing Page Mới', templateId);
    if (token) {
      try {
        const res = await saasApi.upsertPage(created);
        saveProject(res.page);
      } catch {
        // local already saved
      }
    }
    setShowCreateModal(false);
    navigate(`/editor/${created.id}`);
  };

  const handleToggleFavorite = async (project: PageDocument) => {
    const updated = updateProjectMeta(project.id, { favorite: !project.favorite });
    if (updated && token) {
      try {
        await saasApi.upsertPage(updated);
      } catch {
        // ignore
      }
    }
  };

  const handleAssignFolder = async (project: PageDocument) => {
    const next = window.prompt(
      'Nhập tên thư mục / chiến dịch cho trang này (để trống để bỏ thư mục):',
      project.folder || ''
    );
    if (next === null) return;
    const updated = updateProjectMeta(project.id, { folder: next.trim() || undefined });
    if (updated && token) {
      try {
        await saasApi.upsertPage(updated);
      } catch {
        // ignore
      }
    }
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top SaaS Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Mở menu điều hướng"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 lg:hidden"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <Link to="/" className="group flex items-center gap-3">
            <div
              style={
                whiteLabel?.primaryColor
                  ? { background: `linear-gradient(135deg, ${whiteLabel.primaryColor}, ${whiteLabel.accentColor || '#06b6d4'})` }
                  : undefined
              }
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25 transition group-hover:scale-105"
            >
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-white">
                  {whiteLabel?.brandName || 'LandingStudio'}
                </span>
                {activeSubAccount ? (
                  <span className="hidden rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-200 ring-1 ring-cyan-400/40 sm:inline-flex">
                    🏢 {activeSubAccount.name}
                  </span>
                ) : (
                  <span className="hidden rounded-full bg-gradient-to-r from-indigo-500/25 to-emerald-500/25 px-2 py-0.5 text-[10px] font-bold text-emerald-200 ring-1 ring-emerald-400/30 sm:inline-flex">
                    ALL-IN-ONE CRM & FUNNELS • FREE 100%
                  </span>
                )}
              </div>
              <p className="hidden text-[11px] text-slate-400 md:block">
                Full GoHighLevel + ClickFunnels + Skool Suite (Phase 1–38) • Miễn phí 100% Trọn đời
              </p>
            </div>
          </Link>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggleButton compact />
            {user ? (
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5">
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    title="Super Admin SaaS"
                    className="rounded-lg bg-amber-500/20 px-2 py-1 text-[10px] font-black text-amber-300 hover:bg-amber-500 hover:text-slate-950"
                  >
                    ADMIN
                  </Link>
                )}
                <Cloud className="h-4 w-4 text-emerald-400" />
                <div className="hidden text-left sm:block">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <span>{user.name}</span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-black text-emerald-300 uppercase">
                      FREE ∞
                    </span>
                  </div>
                  <div className="text-[10px] text-emerald-400">
                    {syncStatus === 'syncing' ? 'Đang đồng bộ...' : 'Cloud D1 Connected'}
                  </div>
                </div>
                <button
                  type="button"
                  title="Cài đặt tài khoản & Gói SaaS"
                  onClick={() => setShowAccountModal(true)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <Settings className="h-3.5 w-3.5" />
                </button>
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
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-xs font-bold text-indigo-300 transition hover:bg-indigo-600 hover:text-white"
              >
                <LogIn className="h-4 w-4" />
                <span className="hidden sm:inline">Đăng nhập Cloud D1</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              title="Thiết lập nhanh 60 giây & Cài App PWA"
              className="hidden items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-600 hover:text-white xl:inline-flex"
            >
              <Rocket className="h-3.5 w-3.5" /> 60s Setup
            </button>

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

      <div className="mx-auto flex max-w-[1600px]">
        {/* GoHighLevel-Inspired 4-Group Left Sidebar */}
        <aside
          className={`${
            mobileNavOpen ? 'fixed inset-y-16 left-0 z-20 block shadow-2xl' : 'hidden'
          } w-64 shrink-0 overflow-y-auto border-r border-slate-800/90 bg-slate-950/95 p-4 lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)]`}
        >
          <nav className="space-y-5">
            {[
              {
                group: 'Xây Dựng & Phễu',
                items: [
                  { id: 'pages', label: 'Dự án (Pages)', icon: Layers, count: projects.length },
                  { id: 'funnels', label: 'Phễu Đa Trang', icon: GitBranch },
                  { id: 'assets', label: 'Kho Media', icon: Images, count: assets.length },
                ],
              },
              {
                group: 'CRM & Hội Thoại',
                items: [
                  { id: 'inbox', label: 'Hộp Thư & Contacts 360°', icon: Inbox },
                  { id: 'pipelines', label: 'Pipelines & Doanh Thu', icon: Kanban },
                  { id: 'calendar', label: 'Lịch Hẹn Calendar', icon: Calendar, badge: 'MỚI' },
                  { id: 'leads', label: 'Leads CRM & Webhook', icon: Users, count: leads.length },
                ],
              },
              {
                group: 'Bán Hàng & Đào Tạo',
                items: [
                  { id: 'store', label: 'Sản Phẩm, Mã & Đơn Hàng', icon: ShoppingBag },
                  { id: 'proposals', label: 'Báo Giá & Ký Điện Tử', icon: FileSignature, badge: 'MỚI' },
                  { id: 'courses', label: 'Khóa Học & Portal LMS', icon: GraduationCap },
                  { id: 'community', label: 'Cộng Đồng Skool', icon: Trophy, badge: 'MỚI' },
                ],
              },
              {
                group: 'Marketing & Tự Động',
                items: [
                  { id: 'email', label: 'Email & Drip Builder', icon: Mail },
                  { id: 'reputation', label: 'Review 5★ & Social AI', icon: Star, badge: 'MỚI' },
                  { id: 'campaigns', label: 'Chiến dịch UTM', icon: Rocket },
                  { id: 'workflows', label: 'Workflows Tự Động', icon: Workflow },
                ],
              },
              {
                group: 'Agency & Phân Tích',
                items: [
                  { id: 'integrations', label: 'Kết nối & Webhooks', icon: Plug, badge: 'MỚI' },
                  { id: 'agency', label: 'Agency, Snapshots & WL', icon: Building2 },
                  { id: 'analytics', label: 'Analytics & Heatmap', icon: BarChart3 },
                  { id: 'ab', label: 'A/B Testing', icon: FlaskConical, count: abTests.length },
                  { id: 'team', label: 'Team & Nhật ký', icon: Shield },
                  { id: 'affiliate', label: 'Affiliate 30%', icon: Gift },
                ],
              },
            ].map((section) => (
              <div key={section.group}>
                <div className="mb-1.5 px-2.5 text-[10px] font-black tracking-wider text-slate-500 uppercase">
                  {section.group}
                </div>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id as DashboardTab);
                          setMobileNavOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ${
                          active
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                            : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {'badge' in item && item.badge ? (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[9px] font-black ${
                              active ? 'bg-white/20 text-white' : 'bg-emerald-500/20 text-emerald-300'
                            }`}
                          >
                            {item.badge}
                          </span>
                        ) : 'count' in item && typeof item.count === 'number' ? (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              active ? 'bg-white/20 text-white' : 'bg-slate-900 text-slate-400'
                            }`}
                          >
                            {item.count}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Cloud Notice Banner when Guest */}
        {!user && (
          <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/80 to-slate-900 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                <CloudOff className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  Bạn đang dùng chế độ Trải nghiệm cục bộ (Local Sandbox)
                </div>
                <p className="text-xs text-slate-300">
                  Đăng ký miễn phí 10 giây để bật đồng bộ <strong>Cloudflare D1</strong>, xuất bản link <code>/p/slug</code> toàn cầu, bật Edge Analytics & CRM Kanban.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Kích hoạt Cloud Sync →
              </button>
            </div>
          </div>
        )}

        {/* KPI Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold tracking-wider uppercase">Landing Page</span>
              <LayoutTemplate className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">{projects.length}</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold tracking-wider uppercase">Đang Live</span>
              <Globe className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-emerald-400 sm:text-3xl">{publishedCount}</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold tracking-wider uppercase">Lượt xem</span>
              <Eye className="h-4 w-4 text-violet-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-violet-300 sm:text-3xl">{totalViews}</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold tracking-wider uppercase">Leads CRM</span>
              <Users className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-cyan-400 sm:text-3xl">{leads.length}</div>
          </div>
        </div>

        {/* Search Bar for Pages Tab */}
        {activeTab === 'pages' && (
          <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-lg font-black text-white">Danh sách Landing Page ({projects.length})</h2>
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo tên, slug, thư mục..."
                className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pr-3 pl-9 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        )}

        {/* Projects Grid + Folders & Favorites Bar */}
        {activeTab === 'pages' && (
          <>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: `Tất cả (${projects.length})` },
                  { id: 'live', label: `● Đang Live (${publishedCount})` },
                  { id: 'draft', label: `Bản nháp (${projects.length - publishedCount})` },
                  { id: 'favorite', label: `⭐ Yêu thích (${projects.filter((p) => p.favorite).length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setProjectFilter(f.id as typeof projectFilter)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      projectFilter === f.id
                        ? 'bg-slate-800 text-white ring-1 ring-indigo-500/60'
                        : 'bg-slate-900/70 text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {folders.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Folder className="h-3.5 w-3.5 text-slate-500" />
                  <button
                    type="button"
                    onClick={() => setFolderFilter('all')}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                      folderFilter === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    Mọi thư mục
                  </button>
                  {folders.map((folder) => (
                    <button
                      key={folder}
                      type="button"
                      onClick={() => setFolderFilter(folder)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                        folderFilter === folder ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      {folder}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 transition hover:border-indigo-500/60"
                >
                  <div
                    data-ls-keep-dark="true"
                    style={{
                      background: `linear-gradient(135deg, ${project.theme.primaryColor} 0%, #0f172a 100%)`,
                    }}
                    className="relative flex h-36 flex-col justify-between p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold backdrop-blur ${
                            project.status === 'published'
                              ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/40'
                              : 'bg-slate-950/60 text-slate-300 ring-1 ring-white/15'
                          }`}
                        >
                          {project.status === 'published' ? '● Live' : 'Bản nháp'}
                        </span>
                        {project.folder && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/60 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
                            <Folder className="h-2.5 w-2.5" /> {project.folder}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-950/50 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                          <Eye className="h-3 w-3" /> {project.views || 0}
                        </span>
                        <button
                          type="button"
                          title={project.favorite ? 'Bỏ yêu thích' : 'Đánh dấu yêu thích'}
                          onClick={() => handleToggleFavorite(project)}
                          className="rounded-md bg-slate-950/50 p-1 text-slate-300 hover:text-amber-300"
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              project.favorite ? 'fill-amber-400 text-amber-400' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="truncate text-lg font-extrabold text-white">{project.name}</h3>
                      <p className="truncate font-mono text-xs text-white/75">/p/{project.slug}</p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Cập nhật: {new Date(project.updatedAt).toLocaleDateString('vi-VN')}</span>
                      <button
                        type="button"
                        onClick={() => handleAssignFolder(project)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-indigo-300"
                      >
                        <Folder className="h-3 w-3" /> {project.folder ? 'Đổi thư mục' : 'Gắn thư mục'}
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                      <Link
                        to={`/editor/${project.id}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Mở Editor
                      </Link>

                      <button
                        type="button"
                        title="Chia sẻ link UTM & Mã QR"
                        onClick={() => setQrPage(project)}
                        className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 transition hover:border-indigo-500 hover:text-white"
                      >
                        <QrCode className="h-4 w-4" />
                      </button>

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
                <span className="text-xs text-slate-500">Chọn từ 104 Template đa ngành (10 kiến trúc, đủ 12–13 phần) & xem trước</span>
              </button>
            </div>
          </>
        )}

        {/* Phase 21: Unified Omnichannel Inbox & Smart Contacts 360° */}
        {activeTab === 'inbox' && (
          <div className="mt-6">
            <InboxContactsPanel />
          </div>
        )}

        {/* Phase 22: Multi-Pipeline Opportunities & Revenue Forecast */}
        {activeTab === 'pipelines' && (
          <div className="mt-6">
            <PipelinesPanel />
          </div>
        )}

        {/* Phase 23: Visual Email Builder, Broadcast & Drip Sequences */}
        {activeTab === 'email' && (
          <div className="mt-6">
            <EmailMarketingPanel />
          </div>
        )}

        {/* Phase 24: Courses LMS & Membership Portal */}
        {activeTab === 'courses' && (
          <div className="mt-6">
            <CoursesLmsPanel />
          </div>
        )}

        {/* Phase 25: Appointment Calendar Suite & Round-Robin */}
        {activeTab === 'calendar' && (
          <div className="mt-6">
            <CalendarSuitePanel />
          </div>
        )}

        {/* Phase 26: Product Catalog, Coupons & Commerce Orders */}
        {activeTab === 'store' && (
          <div className="mt-6">
            <CommerceStorePanel />
          </div>
        )}

        {/* Phase 31: Proposals, E-Signature & VietQR Deposit */}
        {activeTab === 'proposals' && (
          <div className="mt-6">
            <ProposalsPanel />
          </div>
        )}

        {/* Phase 32: Community Groups & Skool Leaderboard */}
        {activeTab === 'community' && (
          <div className="mt-6">
            <CommunityPanel />
          </div>
        )}

        {/* Phase 27: Reputation 5★ & AI Social Content Planner */}
        {activeTab === 'reputation' && (
          <div className="mt-6">
            <ReputationSocialPanel />
          </div>
        )}

        {/* Phase 28: Agency Sub-Accounts, Snapshots & White-Label */}
        {activeTab === 'agency' && (
          <div className="mt-6">
            <AgencyWhiteLabelPanel
              activeSubAccountName={activeSubAccount?.name || null}
              onSelectSubAccount={(sub) => setActiveSubAccount(sub)}
              onWhiteLabelChanged={(wlNext) => setWhiteLabel(wlNext)}
            />
          </div>
        )}

        {/* Phase 20: Visual Multi-Page Funnel Builder */}
        {activeTab === 'funnels' && <FunnelsPanel />}

        {/* Phase 17: Multi-Channel Campaigns Command Center */}
        {activeTab === 'campaigns' && <CampaignsPanel />}

        {/* Phase 17: Visual Automation Workflows Studio */}
        {activeTab === 'workflows' && <WorkflowsPanel />}

        {/* Phase 8 Edge Analytics Tab */}
        {activeTab === 'analytics' && <AnalyticsPanel />}

        {/* Phase 8 Leads CRM Kanban & Table Tab */}
        {activeTab === 'leads' && (
          <LeadCrmPanel webhookLogs={webhookLogs} onDeleteLead={handleDeleteLead} />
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
        {/* Team Collaboration & Activity Logs Tab (Phase 10) */}
        {activeTab === 'team' && <TeamWorkspacePanel />}

        {/* Production Integrations Hub (Phase 34-36) */}
        {activeTab === 'integrations' && <IntegrationsPanel />}

        {/* Affiliate 30% Partner Dashboard (Phase 11) */}
        {activeTab === 'affiliate' && <AffiliatePanel />}
        </main>
      </div>

      <TemplateMarketplaceModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateFromMarketplace}
      />

      <AuthModal open={showAuthModal} onClose={() => setShowAuthModal(false)} />
      <AiGeneratorModal open={showAiModal} onClose={() => setShowAiModal(false)} />
      <AccountSettingsModal open={showAccountModal} onClose={() => setShowAccountModal(false)} />
      <OnboardingWizardModal
        open={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onCreatedPage={(pageId) => {
          setShowOnboarding(false);
          navigate(`/editor/${pageId}`);
        }}
      />
      <QrShareModal page={qrPage} onClose={() => setQrPage(null)} />
    </div>
  );
};
