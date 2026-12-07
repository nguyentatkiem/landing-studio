import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Code2,
  Eye,
  FlaskConical,
  Globe,
  Layers,
  LayoutDashboard,
  Menu,
  Monitor,
  MousePointerClick,
  Plus,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Wand2,
  Webhook,
  X,
  Zap,
} from 'lucide-react';
import {
  createPageFromTemplate,
  TEMPLATE_CATALOG,
  TEMPLATE_CATEGORY_LABELS,
  useWorkspaceStore,
  type TemplateCategoryId,
  type TemplateId,
  type ViewportMode,
} from '@landing-studio/core';
import { BlockNodeRenderer } from '@landing-studio/blocks';
import { saasApi } from '../lib/api';
import { ThemeToggleButton } from '../lib/uiTheme';

const HERO_FEATURES = [
  {
    id: 'freeform',
    icon: MousePointerClick,
    title: 'Hybrid Free-Form (x,y) + Auto-Layout',
    badge: 'Chuẩn Figma × LadiPage',
    desc: 'Chuyển đổi linh hoạt giữa kéo thả tự do tọa độ (x,y) với Resize 8 góc, xoay Sticker, Smart Guides tự hít và Auto-Layout chuẩn responsive. Kèm 1-Click Auto-Mobile tự sắp xếp bản điện thoại.',
    bullets: [
      'Kéo thả tự do mọi phần tử + đường căn gióng Smart Guides',
      '1-Click Auto-Mobile tối ưu bố cục điện thoại không ảnh hưởng Desktop',
      'Rich Text Toolbar bôi đen đổi màu, gạch ngang giá gốc trực tiếp trên Canvas',
      'Menu chuột phải: Copy/Paste Style, Layer Z-Index, Khóa & Lưu khối cá nhân',
    ],
  },
  {
    id: 'conversion',
    icon: Rocket,
    title: 'Vũ Khí Chốt Đơn Độc Quyền',
    badge: '30 Block & 30 Section',
    desc: 'Tích hợp sẵn toàn bộ các khối tâm lý chuyển đổi cao nhất thị trường Việt Nam — không cần cài plugin ngoài hay viết code phức tạp.',
    bullets: [
      'Before / After Image Slider kéo so sánh kết quả thực tế',
      'Vòng Quay May Mắn (Lucky Spin) thu SĐT đổi mã Voucher',
      'Đánh giá kiểu Shopee 4.9★ kèm Lightbox ảnh + Video Reels 9:16',
      'Multi-Popup Builder (Delay, Exit-Intent, Scroll, Click nút) + Sticky CTA',
    ],
  },
  {
    id: 'ai',
    icon: Wand2,
    title: 'AI Builder & Copywriter (Cloudflare AI)',
    badge: 'Workers AI Edge',
    desc: 'Chỉ cần nhập 1 câu mô tả sản phẩm — AI tự động viết nội dung bán hàng chuẩn AIDA/PAS và dựng trọn vẹn Landing Page 10 khối trong chưa đầy 10 giây.',
    bullets: [
      'Tạo trọn trang Landing Page đa ngành bằng tiếng Việt hoặc tiếng Anh',
      'AI Copywriter trong Inspector: viết lại Chốt đơn, Ngắn gọn, FOMO, Sang trọng',
      'Dịch thuật 1-Click VI ↔ EN giữ nguyên ngữ cảnh marketing',
      'Chạy trực tiếp trên Cloudflare Workers AI, không cần tự mua API Key',
    ],
  },
  {
    id: 'growth',
    icon: Webhook,
    title: 'A/B Testing, CRM & Webhook Tự Động',
    badge: 'Full SaaS Cloud D1',
    desc: 'Xuất bản 1 click lên mạng lưới Cloudflare Edge toàn cầu, gắn tên miền riêng CNAME, chạy A/B Test 50/50 và bắn Lead tự động về Google Sheets, Telegram, Zalo.',
    bullets: [
      'A/B Testing chia traffic 50/50, đo riêng Views / Leads / Tỷ lệ chuyển đổi CR%',
      'Tự động bắn sự kiện Lead sang GA4, Meta Pixel, TikTok Pixel & GTM',
      'Webhook tức thì về Google Sheets, Make, n8n, Telegram Bot kèm Logs chi tiết',
      'Lưu lịch sử phiên bản (Snapshots) & khôi phục 1-click không lo mất dữ liệu',
    ],
  },
  {
    id: 'export',
    icon: Code2,
    title: 'Xuất Mã Nguồn Sạch Đa Nền Tảng',
    badge: 'Không bị khóa Vendor',
    desc: 'Khác với các nền tảng đóng, bạn toàn quyền sở hữu mã nguồn: tải HTML/CSS/JS tĩnh siêu nhẹ, React + Tailwind (.tsx) hoặc Next.js App Router chỉ trong 1 giây.',
    bullets: [
      'Static HTML/CSS/JS độc lập đạt điểm PageSpeed 95–100/100',
      'Xuất component React + Tailwind CSS (.tsx) dùng ngay cho dự án dev',
      'Xuất chuẩn Next.js App Router (page.tsx) kèm Metadata SEO',
      'Import / Export JSON Schema để bàn giao dễ dàng cho Agency & khách hàng',
    ],
  },
];

const COMPARE_ROWS = [
  { label: 'Kéo thả Free-Form (x,y) + Auto-Layout + Auto-Mobile', ls: true, ladi: 'Chỉ Free-Form', wf: 'Chỉ Box-Model', code: 'Chậm' },
  { label: 'Kho 104 Template 14 ngành & 10 kiến trúc thiết kế (12–13 phần)', ls: true, ladi: true, wf: false, code: false },
  { label: 'Before/After, Vòng Quay May Mắn, Shopee Reviews 4.9★', ls: true, ladi: 'Gói trả phí cao', wf: false, code: 'Tự code' },
  { label: 'Cloudflare Workers AI sinh trọn trang & viết lại Copy', ls: true, ladi: 'Giới hạn lượt', wf: 'Tính phí thêm', code: false },
  { label: 'A/B Testing 50/50 + Lead CRM + Webhook Sheets/Telegram', ls: true, ladi: true, wf: 'Cần tool ngoài', code: 'Tự build' },
  { label: 'Xuất code sạch HTML + React TSX + Next.js App Router', ls: true, ladi: 'Chỉ HTML cơ bản', wf: 'Chỉ HTML/CSS', code: true },
  { label: 'Hạ tầng Edge toàn cầu (Cloudflare Pages + D1)', ls: true, ladi: 'Server nội địa', wf: 'AWS CloudFront', code: 'Tự thuê VPS' },
  { label: 'Chi phí khởi điểm', ls: 'Miễn phí 0đ', ladi: 'Từ 299K/tháng', wf: 'Từ 450K/tháng', code: '5–20 triệu/trang' },
];

const HOME_FAQS = [
  {
    q: 'Tôi không biết lập trình có tự tạo được Landing Page đẹp không?',
    a: 'Hoàn toàn được! Bạn chỉ cần chọn 1 trong 104 mẫu thiết kế sẵn (10 kiến trúc khác biệt hoàn toàn, đủ 12–13 phần chi tiết) theo đúng ngành nghề hoặc để AI tự tạo, sau đó bấm trực tiếp lên chữ để sửa và nhấn Xuất bản.',
  },
  {
    q: 'Tôi có thể trải nghiệm trước khi đăng ký tài khoản không?',
    a: 'Có! Bạn có thể bấm "Thử kéo thả ngay" để vào thẳng Workspace trải nghiệm đầy đủ 104 mẫu và 37 block. Khi muốn xuất bản link công khai /p/slug, lưu Cloud D1 và thu Lead thật, bạn chỉ mất 10 giây đăng ký miễn phí.',
  },
  {
    q: 'LandingStudio có hỗ trợ gắn tên miền riêng và Tracking Pixel quảng cáo không?',
    a: 'Có đầy đủ. Bạn có thể trỏ tên miền riêng qua CNAME (ví dụ: khuyenmai.thuonghieu.vn), gắn Meta Pixel, TikTok Pixel, GA4, Google Tag Manager và kết nối Webhook đẩy Lead về Google Sheets, Telegram, Zalo tức thì.',
  },
  {
    q: 'Tôi có thể xuất mã nguồn HTML hoặc React để tự host riêng không?',
    a: 'Có! Ngay trong Editor có Export Code Studio cho phép bạn xem trước, copy và tải xuống file HTML/CSS/JS độc lập, React + Tailwind (.tsx), Next.js App Router (page.tsx) và JSON Schema bất kỳ lúc nào.',
  },
  {
    q: 'Tốc độ tải trang trên điện thoại khi chạy Ads Facebook/TikTok như thế nào?',
    a: 'Toàn bộ Landing Page xuất bản từ LandingStudio chạy trên mạng lưới biên Cloudflare Pages Edge + ảnh tự động nén chuẩn WebP, giúp tốc độ mở trang cực nhanh (<1 giây trên 4G), giảm tối đa tỷ lệ thoát khi chạy quảng cáo.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Team Performance bên mình chạy 15 chiến dịch Mỹ phẩm & Nha khoa mỗi tuần. Kho 54 mẫu kết hợp Vòng quay may mắn và Shopee Reviews giúp CR tăng từ 2.8% lên 6.4% ngay tuần đầu!',
    author: 'Nguyễn Minh Hoàng',
    role: 'Head of Growth, Vela Commerce',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
  },
  {
    quote:
      'Điểm mình thích nhất là kéo thả tự do kiểu LadiPage nhưng lại có 1-Click Auto-Mobile và xuất được code React/Next.js sạch đẹp. Tiết kiệm cả chục triệu thuê dev mỗi tháng.',
    author: 'Trần Thảo Linh',
    role: 'Founder, Studio Sáng Tạo Lumia',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
  },
  {
    quote:
      'Webhook bắn đơn trực tiếp về Telegram và Google Sheets trong 1 giây, cộng thêm A/B Test đo rõ Bản A/B bản nào ra nhiều Lead hơn. Quá đỉnh cho một nền tảng All-in-One!',
    author: 'Lê Quang Dũng',
    role: 'Giám đốc Kinh doanh, BĐS GrandCity',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=160&q=80',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useWorkspaceStore((s) => s.user);
  const token = useWorkspaceStore((s) => s.token);
  const createProject = useWorkspaceStore((s) => s.createProject);
  const saveProject = useWorkspaceStore((s) => s.saveProject);

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      try {
        localStorage.setItem('ls_ref_code', ref.trim().toUpperCase());
      } catch {
        // ignore
      }
    }
  }, [searchParams]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroPreviewVp, setHeroPreviewVp] = useState<'desktop' | 'mobile'>('desktop');
  const [activeFeatureId, setActiveFeatureId] = useState<string>('freeform');
  const [selectedCat, setSelectedCat] = useState<'all' | TemplateCategoryId>('all');
  const [previewId, setPreviewId] = useState<TemplateId | null>(null);
  const [previewVp, setPreviewVp] = useState<ViewportMode>('desktop');
  const [yearlyBilling, setYearlyBilling] = useState(true);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const activeFeature = HERO_FEATURES.find((f) => f.id === activeFeatureId) || HERO_FEATURES[0];

  const featuredTemplates = useMemo(() => {
    const list = TEMPLATE_CATALOG.filter((t) => t.id !== 'blank' && (selectedCat === 'all' || t.category === selectedCat));
    return list.slice(0, 8);
  }, [selectedCat]);

  const previewDoc = useMemo(
    () => (previewId ? createPageFromTemplate(previewId) : null),
    [previewId]
  );

  const handleUseTemplate = async (templateId: TemplateId, title: string) => {
    const created = createProject(title, templateId);
    if (token) {
      try {
        const res = await saasApi.upsertPage(created);
        saveProject(res.page);
      } catch {
        // local already saved
      }
    }
    setPreviewId(null);
    navigate(`/editor/${created.id}`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/40 selection:text-white">
      {/* Ambient Hero Glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[620px] overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[960px] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-600/25 via-fuchsia-600/20 to-cyan-500/20 blur-3xl" />
      </div>

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-white">LandingStudio</span>
                <span className="rounded-full bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-bold text-indigo-300 ring-1 ring-indigo-500/30">
                  PRO SAAS
                </span>
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-semibold text-slate-300 md:flex">
            <a href="#features" className="transition hover:text-white">Tính năng</a>
            <Link to="/templates" className="transition hover:text-white">
              Kho 104 Template
            </Link>
            <a href="#compare" className="transition hover:text-white">So sánh</a>
            <a href="#pricing" className="transition hover:text-white">Bảng giá</a>
            <a href="#faq" className="transition hover:text-white">Hỏi đáp</a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <ThemeToggleButton compact />
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500"
              >
                <LayoutDashboard className="h-4 w-4" />
                Vào Workspace ({user.name})
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-xs font-bold text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/dashboard"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:border-indigo-500/60 hover:text-white"
                >
                  Thử kéo thả
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:opacity-95"
                >
                  Bắt đầu miễn phí <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="space-y-2 border-t border-slate-800 bg-slate-950 px-4 py-4 md:hidden">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-900">Tính năng</a>
            <Link to="/templates" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-900">Kho 104 Template</Link>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-900">Bảng giá</a>
            <div className="flex flex-col gap-2 pt-2">
              <Link to="/login" className="rounded-xl border border-slate-700 py-2.5 text-center text-xs font-bold text-white">Đăng nhập</Link>
              <Link to="/register" className="rounded-xl bg-indigo-600 py-2.5 text-center text-xs font-bold text-white">Đăng ký miễn phí</Link>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden px-4 pt-14 pb-20 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-6xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-bold text-indigo-300 backdrop-blur">
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            All-in-One Landing Page SaaS • 104 Template 14 Ngành (10 Kiến trúc) • Cloudflare Edge + Workers AI
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl text-4xl leading-[1.12] font-black tracking-tight text-white sm:text-6xl">
            Thiết Kế Landing Page{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              Chốt Đơn Đỉnh Cao
            </span>{' '}
            Chỉ Trong 5 Phút
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Kéo thả tự do chuẩn <strong className="text-slate-200">LadiPage × Figma</strong>, tích hợp sẵn{' '}
            <strong className="text-slate-200">104 Template ngành Việt Nam (đủ 12–13 phần)</strong>, Vòng quay may mắn, Before/After, AI viết nội dung, A/B Testing & xuất code sạch HTML/React/Next.js.
          </p>

          {/* Hero CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="ls-anim-shine inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-7 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-indigo-600/30 transition hover:scale-[1.02]"
            >
              <Rocket className="h-4 w-4" />
              {user ? 'Mở Workspace của bạn' : 'Tạo Landing Page Miễn Phí'}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/90 px-6 py-3.5 text-sm font-bold text-slate-100 transition hover:border-indigo-500 hover:bg-slate-800"
            >
              <MousePointerClick className="h-4 w-4 text-cyan-400" />
              Thử kéo thả ngay (Không cần đăng nhập)
            </Link>

            <Link
              to="/templates"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-950 px-5 py-3.5 text-sm font-bold text-slate-300 transition hover:border-slate-600 hover:text-white"
            >
              <Eye className="h-4 w-4 text-indigo-400" />
              Xem 104 Template
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" /> Miễn phí trọn đời gói Starter</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" /> Xuất bản link công khai & Tên miền riêng</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" /> Cloud D1 + Workers AI tích hợp sẵn</span>
          </div>

          {/* Interactive Studio Preview Window */}
          <div className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl shadow-indigo-950/60 ring-1 ring-white/5">
            {/* Mock Editor Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/90 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                <span className="ml-2 rounded-md bg-slate-900 px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
                  landing-studio-eoi.pages.dev/editor/skincare-pro
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setHeroPreviewVp('desktop')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    heroPreviewVp === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" /> Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setHeroPreviewVp('mobile')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    heroPreviewVp === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" /> 1-Click Auto-Mobile
                </button>
                <Link
                  to="/dashboard"
                  className="ml-2 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                >
                  Mở Editor thật →
                </Link>
              </div>
            </div>

            {/* Mock Editor Body */}
            <div className="grid grid-cols-12 text-left">
              {/* Left Sidebar Mock */}
              <div className="hidden border-r border-slate-800 bg-slate-950/70 p-3 lg:col-span-3 lg:block">
                <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">30 Block Chuyển Đổi</div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                  {[
                    '✨ Free-Form',
                    '🎰 Vòng Quay',
                    '⚖️ Before/After',
                    '⭐ Shopee 4.9★',
                    '🎬 Reels 9:16',
                    '⏳ Countdown',
                    '🔥 Khan hiếm',
                    '📋 Form Lead',
                  ].map((item) => (
                    <div
                      key={item}
                      className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 font-semibold text-slate-300"
                    >
                      {item}
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-300">
                    <Wand2 className="h-3.5 w-3.5" /> Workers AI Copilot
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
                    Tự động sinh 10 khối bán hàng & viết lại tiêu đề FOMO chỉ trong 1 click.
                  </p>
                </div>
              </div>

              {/* Center Canvas Mock */}
              <div className="col-span-12 bg-slate-900/60 p-5 lg:col-span-6">
                <div
                  className={`relative mx-auto overflow-hidden rounded-2xl bg-gradient-to-br from-rose-950 via-pink-900 to-slate-900 p-6 shadow-xl transition-all duration-300 ${
                    heroPreviewVp === 'mobile' ? 'max-w-[300px]' : 'w-full'
                  }`}
                >
                  {/* Smart Guide Dashed Center Line */}
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-cyan-400/50" />
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold text-amber-300 backdrop-blur">
                    🌸 SERUM PHỤC HỒI HÀN QUỐC • ĐÃ BÁN 12.400+ CHAI
                  </span>

                  {/* Selected Free-form Box with 8 resize handles */}
                  <div className="relative mt-4 rounded-xl border-2 border-indigo-400 bg-slate-950/30 p-3">
                    <span className="absolute -top-5 left-0 rounded bg-indigo-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                      Heading • Free-Form (x: 32, y: 84)
                    </span>
                    <span className="absolute -top-1.5 -left-1.5 h-2.5 w-2.5 rounded-full border-2 border-indigo-500 bg-white" />
                    <span className="absolute -top-1.5 -right-1.5 h-2.5 w-2.5 rounded-full border-2 border-indigo-500 bg-white" />
                    <span className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 rounded-full border-2 border-indigo-500 bg-white" />
                    <span className="absolute -right-1.5 -bottom-1.5 h-2.5 w-2.5 rounded-full border-2 border-indigo-500 bg-white" />
                    <h3 className={`font-black text-white ${heroPreviewVp === 'mobile' ? 'text-lg' : 'text-2xl'}`}>
                      Da Căng Bóng & Mờ Thâm Sau <span className="text-amber-300">14 Ngày</span>
                    </h3>
                  </div>

                  {/* Floating Rotated Sale Sticker */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg">
                      Nhận ưu đãi Mua 1 Tặng 1 →
                    </div>
                    <div className="rotate-6 rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-black text-white shadow-lg ring-2 ring-white/40">
                      GIẢM 50% HÔM NAY
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Inspector Mock */}
              <div className="hidden border-l border-slate-800 bg-slate-950/70 p-3 lg:col-span-3 lg:block">
                <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Inspector • Free-Form</div>
                <div className="mt-2.5 space-y-2.5 text-[11px]">
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="rounded-lg bg-slate-900 p-2">
                      <div className="text-[9px] text-slate-500">X (px)</div>
                      <div className="font-mono font-bold text-white">32</div>
                    </div>
                    <div className="rounded-lg bg-slate-900 p-2">
                      <div className="text-[9px] text-slate-500">Y (px)</div>
                      <div className="font-mono font-bold text-white">84</div>
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-900 p-2">
                    <div className="text-[9px] text-slate-500">Hiệu ứng CTA</div>
                    <div className="mt-1 font-bold text-indigo-300">Shine + Scroll Fade-Up</div>
                  </div>
                  <div className="rounded-lg bg-slate-900 p-2">
                    <div className="text-[9px] text-slate-500">Đường cắt Shape Divider</div>
                    <div className="mt-1 font-bold text-cyan-300">Wave Sóng Mềm (72px)</div>
                  </div>
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2 text-emerald-300">
                    <div className="text-[10px] font-bold">● PageSpeed Mobile: 98/100</div>
                    <div className="text-[9px] text-emerald-200/80">Cloudflare Edge CDN Ready</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* METRICS BAR */}
      <section className="border-y border-slate-800/80 bg-slate-900/40 px-4 py-10 sm:px-6">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 text-center md:grid-cols-4">
          {[
            { value: '54+', label: 'Template Chuyên Sâu 10 Ngành' },
            { value: '30+', label: 'Block & Section Chốt Đơn' },
            { value: '< 50ms', label: 'Phản Hồi Cloudflare Edge' },
            { value: '3.2x', label: 'Tăng Tỷ Lệ Chuyển Đổi Trung Bình' },
          ].map((m) => (
            <div key={m.label}>
              <div className="bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-3xl font-black text-transparent sm:text-4xl">
                {m.value}
              </div>
              <div className="mt-1 text-xs font-medium text-slate-400">{m.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE FEATURE SHOWCASE */}
      <section id="features" className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-300">
              CÔNG NGHỆ ALL-IN-ONE
            </span>
            <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">
              Mọi Thứ Marketer & Agency Cần Trong Một Nền Tảng Duy Nhất
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400">
              Không cần ghép 5–6 công cụ rời rạc. Thiết kế, viết AI, chạy A/B Test, quản lý Lead CRM và xuất bản tốc độ ánh sáng ngay trên một Workspace.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Tabs Left */}
            <div className="space-y-2 lg:col-span-5">
              {HERO_FEATURES.map((f) => {
                const Icon = f.icon;
                const active = f.id === activeFeatureId;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveFeatureId(f.id)}
                    className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10'
                        : 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        active ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-white">{f.title}</div>
                      <div className="mt-0.5 text-[11px] font-semibold text-indigo-400">{f.badge}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Feature Detail Right */}
            <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 p-7 lg:col-span-7">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-300">
                  <Sparkles className="h-3.5 w-3.5" /> {activeFeature.badge}
                </span>
                <h3 className="mt-4 text-2xl font-black text-white">{activeFeature.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{activeFeature.desc}</p>

                <div className="mt-6 space-y-3">
                  {activeFeature.bullets.map((b) => (
                    <div
                      key={b}
                      className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5"
                    >
                      <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                        <Check className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-xs font-medium text-slate-200">{b}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  Trải nghiệm ngay trong Editor <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/templates"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
                >
                  Xem các mẫu áp dụng
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE 54-TEMPLATE SHOWCASE SECTION */}
      <section id="templates" className="border-y border-slate-800/80 bg-slate-900/30 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-300">
                KHO 104 TEMPLATE • 14 NGÀNH • 10 KIẾN TRÚC THIẾT KẾ
              </span>
              <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">
                Chọn Ngành Nghề — Xem Trước Sống — Dùng Ngay 1 Click
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                Mỗi mẫu được thiết kế riêng từ 8–12 khối với nội dung bán hàng chuẩn thị trường Việt Nam, ảnh thực tế, bộ màu và Form riêng biệt.
              </p>
            </div>
            <Link
              to="/templates"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-indigo-100"
            >
              Mở toàn bộ 104 Template <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Industry Pills */}
          <div className="mt-7 flex flex-wrap gap-1.5">
            {(Object.keys(TEMPLATE_CATEGORY_LABELS) as Array<keyof typeof TEMPLATE_CATEGORY_LABELS>).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  selectedCat === cat
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900 text-slate-400 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {TEMPLATE_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          {/* 8 Template Visual Cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 transition hover:-translate-y-1 hover:border-indigo-500/60 hover:shadow-xl hover:shadow-indigo-950/40"
              >
                <div style={{ background: tpl.heroGradient }} data-ls-keep-dark="true" className="relative h-40 overflow-hidden">
                  <img
                    src={tpl.heroImage}
                    alt={tpl.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                  <div className="absolute inset-x-3 top-2.5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                      <span style={{ backgroundColor: tpl.primaryColor }} className="h-2 w-2 rounded-full" />
                      {tpl.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewId(tpl.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-indigo-600"
                    >
                      <Eye className="h-3 w-3" /> Xem trước
                    </button>
                  </div>
                  <h3 className="absolute inset-x-3 bottom-2.5 line-clamp-1 text-sm font-extrabold text-white">
                    {tpl.title}
                  </h3>
                </div>
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-400">{tpl.desc}</p>
                  <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap gap-1">
                      {tpl.highlights.slice(0, 2).map((h) => (
                        <span key={h} className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-semibold text-indigo-300">
                          {h}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUseTemplate(tpl.id, tpl.title)}
                      className="shrink-0 rounded-lg bg-indigo-600/20 px-2.5 py-1 text-[10px] font-bold text-indigo-300 transition hover:bg-indigo-600 hover:text-white"
                    >
                      Dùng mẫu →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMPARISON MATRIX */}
      <section id="compare" className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-300">
              SO SÁNH MINH BẠCH
            </span>
            <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">
              Vì Sao Các Đội Marketing Chuyển Sang LandingStudio?
            </h2>
          </div>

          <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-400">
                  <th className="px-5 py-4 font-bold">Tiêu chí quan trọng</th>
                  <th className="bg-indigo-600/15 px-5 py-4 text-center font-extrabold text-indigo-300">
                    ✨ LandingStudio
                  </th>
                  <th className="px-5 py-4 text-center font-bold">LadiPage</th>
                  <th className="px-5 py-4 text-center font-bold">Webflow / Framer</th>
                  <th className="px-5 py-4 text-center font-bold">Thuê Code Tay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-slate-800/30">
                    <td className="px-5 py-3.5 font-semibold text-slate-200">{row.label}</td>
                    <td className="bg-indigo-600/10 px-5 py-3.5 text-center font-bold text-emerald-400">
                      {row.ls === true ? '✓ Đầy đủ' : row.ls}
                    </td>
                    <td className="px-5 py-3.5 text-center text-slate-400">
                      {row.ladi === true ? '✓ Có' : row.ladi === false ? '✕ Không' : row.ladi}
                    </td>
                    <td className="px-5 py-3.5 text-center text-slate-400">
                      {row.wf === true ? '✓ Có' : row.wf === false ? '✕ Không' : row.wf}
                    </td>
                    <td className="px-5 py-3.5 text-center text-slate-400">
                      {row.code === true ? '✓ Có' : row.code === false ? '✕ Không' : row.code}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SAAS PRICING SECTION */}
      <section id="pricing" className="border-y border-slate-800/80 bg-slate-900/30 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
              BẢNG GIÁ LINH HOẠT
            </span>
            <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">
              Bắt Đầu Miễn Phí — Mở Rộng Không Giới Hạn
            </h2>

            {/* Billing Toggle */}
            <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-950 p-1.5">
              <button
                type="button"
                onClick={() => setYearlyBilling(false)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  !yearlyBilling ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Thanh toán tháng
              </button>
              <button
                type="button"
                onClick={() => setYearlyBilling(true)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  yearlyBilling ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Thanh toán năm
                <span className="rounded-full bg-emerald-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                  -30%
                </span>
              </button>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[
              {
                name: 'Starter',
                subtitle: 'Dành cho cá nhân & người mới bắt đầu',
                price: '0đ',
                period: '/ mãi mãi',
                featured: false,
                cta: 'Bắt đầu miễn phí',
                features: [
                  'Tối đa 3 Landing Page Live (/p/slug)',
                  'Toàn bộ 104 Template đa ngành (12–13 phần)',
                  'Đủ 30 Block & 30 Section chuyển đổi',
                  'Thu tối đa 300 Leads/tháng trên Cloud D1',
                  'Xuất file HTML/CSS/JS độc lập',
                ],
              },
              {
                name: 'Pro Growth',
                subtitle: 'Lựa chọn số 1 cho Shop, Clinic & Performance Ads',
                price: yearlyBilling ? '209.000đ' : '299.000đ',
                period: '/ tháng',
                featured: true,
                cta: 'Dùng thử Pro miễn phí 14 ngày',
                features: [
                  'Không giới hạn Landing Page & Lượt truy cập',
                  'Gắn Tên miền riêng (Custom Domain CNAME)',
                  'A/B Testing 50/50 & Tracking Pixel đầy đủ',
                  'Cloudflare Workers AI sinh trang & viết Copy',
                  'Webhook Google Sheets, Telegram, Zalo tự động',
                  'Xuất code React TSX + Next.js App Router',
                ],
              },
              {
                name: 'Agency & Enterprise',
                subtitle: 'Dành cho Marketing Agency & Doanh nghiệp lớn',
                price: yearlyBilling ? '629.000đ' : '899.000đ',
                period: '/ tháng',
                featured: false,
                cta: 'Kích hoạt gói Agency',
                features: [
                  'Mọi tính năng gói Pro Growth',
                  'Quản lý đa Workspace & 15+ thành viên Team',
                  'White-label xóa toàn bộ thương hiệu hệ thống',
                  'Không giới hạn Custom Domain & Kho ảnh WebP',
                  'Hỗ trợ kỹ thuật ưu tiên 1-1 qua Zalo/Telegram',
                ],
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`relative flex flex-col justify-between rounded-3xl border p-7 ${
                  tier.featured
                    ? 'border-indigo-500 bg-gradient-to-b from-indigo-950/80 to-slate-900 shadow-2xl shadow-indigo-600/20 ring-2 ring-indigo-500/40'
                    : 'border-slate-800 bg-slate-900/70'
                }`}
              >
                {tier.featured && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-3.5 py-1 text-[10px] font-black tracking-wider text-white uppercase shadow-lg">
                    PHỔ BIẾN NHẤT
                  </span>
                )}
                <div>
                  <h3 className="text-lg font-extrabold text-white">{tier.name}</h3>
                  <p className="mt-1 text-xs text-slate-400">{tier.subtitle}</p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-black text-white">{tier.price}</span>
                    <span className="text-xs text-slate-400">{tier.period}</span>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs text-slate-200">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={user ? '/dashboard' : '/register'}
                  className={`mt-8 block rounded-xl py-3 text-center text-xs font-extrabold transition ${
                    tier.featured
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500'
                      : 'border border-slate-700 bg-slate-950 text-white hover:border-indigo-500'
                  }`}
                >
                  {tier.cta} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="text-3xl font-black text-white">Được Tin Dùng Bởi Marketer & Agency Việt Nam</h2>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.author} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <div>
                  <div className="flex gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-slate-300">“{t.quote}”</p>
                </div>
                <div className="mt-5 flex items-center gap-3 border-t border-slate-800 pt-4">
                  <img src={t.avatar} alt={t.author} className="h-10 w-10 rounded-full object-cover" />
                  <div>
                    <div className="text-xs font-extrabold text-white">{t.author}</div>
                    <div className="text-[11px] text-slate-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="border-t border-slate-800/80 bg-slate-900/30 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-black text-white">Câu Hỏi Thường Gặp</h2>
          <div className="mt-8 space-y-3">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition ${isOpen ? 'rotate-180 text-indigo-400' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-800/80 px-5 py-4 text-xs leading-relaxed text-slate-400">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950 via-violet-950 to-slate-900 p-10 text-center shadow-2xl">
          <h2 className="text-3xl font-black text-white sm:text-4xl">
            Sẵn Sàng Nhân Đôi Tỷ Lệ Chốt Đơn Ngay Hôm Nay?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Khởi tạo tài khoản miễn phí trong 10 giây — nhận ngay toàn bộ 104 Template đa ngành (10 kiến trúc), Cloudflare AI Builder và hệ thống xuất bản tốc độ cao.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-3.5 text-sm font-black text-slate-950 shadow-xl transition hover:bg-indigo-50"
            >
              Đăng ký miễn phí ngay <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
            >
              Đăng nhập tài khoản
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-800 bg-slate-950 px-4 py-12 sm:px-6">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="text-base font-extrabold text-white">LandingStudio</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Nền tảng thiết kế Landing Page All-in-One thế hệ mới chạy trên Cloudflare Edge, D1 & Workers AI.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-extrabold tracking-wider text-white uppercase">Sản phẩm</h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li><a href="#features" className="hover:text-white">Visual Editor Pro</a></li>
              <li><Link to="/templates" className="hover:text-white">Kho 104 Template</Link></li>
              <li><a href="#pricing" className="hover:text-white">Bảng giá SaaS</a></li>
              <li><Link to="/dashboard" className="hover:text-white">Workspace Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-extrabold tracking-wider text-white uppercase">Tính năng nổi bật</h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>Free-Form (x,y) & Auto-Mobile</li>
              <li>Before/After & Vòng Quay May Mắn</li>
              <li>A/B Testing & Lead CRM</li>
              <li>Xuất Code HTML / React / Next.js</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-extrabold tracking-wider text-white uppercase">Tài khoản</h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li><Link to="/login" className="hover:text-white">Đăng nhập Cloud SaaS</Link></li>
              <li><Link to="/register" className="hover:text-white">Đăng ký miễn phí</Link></li>
              <li className="inline-flex items-center gap-1.5 text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> Hệ thống hoạt động ổn định 99.99%
              </li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-7xl flex-wrap items-center justify-between gap-2 border-t border-slate-900 pt-6 text-xs text-slate-500">
          <span>© 2026 LandingStudio SaaS. All rights reserved.</span>
          <span className="inline-flex items-center gap-3">
            <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Cloudflare Pages</span>
            <span className="inline-flex items-center gap-1"><Layers className="h-3.5 w-3.5" /> D1 Cloud</span>
            <span className="inline-flex items-center gap-1"><FlaskConical className="h-3.5 w-3.5" /> Workers AI</span>
            <span className="inline-flex items-center gap-1"><BarChart3 className="h-3.5 w-3.5" /> Edge Analytics</span>
          </span>
        </div>
      </footer>

      {/* LIVE TEMPLATE PREVIEW MODAL */}
      {previewId && previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-sm sm:p-5">
          <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold text-white">Xem trước: {previewDoc.name}</span>
                <span className="hidden rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300 sm:inline">
                  {previewDoc.root.length} Section
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-lg border border-slate-800 bg-slate-900 p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewVp('desktop')}
                    className={`rounded-md p-1.5 ${previewVp === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    <Monitor className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewVp('mobile')}
                    className={`rounded-md p-1.5 ${previewVp === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    <Smartphone className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleUseTemplate(previewId, previewDoc.name)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  <Plus className="h-4 w-4" /> Dùng mẫu này ngay
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewId(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto bg-slate-900 p-4 sm:p-5">
              <div
                data-ls-canvas="true"
                style={{
                  fontFamily: `'${previewDoc.theme.fontFamily}', system-ui, sans-serif`,
                  backgroundColor: previewDoc.theme.backgroundColor,
                  color: previewDoc.theme.textColor,
                }}
                className={`mx-auto overflow-x-hidden rounded-2xl shadow-2xl ring-1 ring-slate-700 transition-all ${
                  previewVp === 'mobile' ? 'w-[390px] max-w-full' : 'w-full max-w-[1160px]'
                }`}
              >
                {previewDoc.root.map((node) => (
                  <BlockNodeRenderer
                    key={node.id}
                    node={node}
                    viewport={previewVp}
                    theme={previewDoc.theme}
                    isEditor={false}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
