import { createNodeId, slugify } from './tree';
import type { BlockNode, PageDocument, TemplateId } from './types';
import {
  buildConversionFormSection,
  buildCtaBannerSection,
  buildFaqSection,
  buildFeaturesSection,
  buildFooterSection,
  buildFreeformHeroSection,
  buildGallerySection,
  buildHeroSection,
  buildLogoCloudSection,
  buildNavbarDark,
  buildNavbarLight,
  buildPricingSection,
  buildSingleOfferPricingSection,
  buildStatsSection,
  buildTestimonialsSection,
  createDefaultBlock,
  DEFAULT_THEME,
  THEME_PRESETS,
  type StarterSectionPreset,
} from './templates';

export interface TemplateCatalogItem {
  id: TemplateId;
  title: string;
  desc: string;
  badge: string;
  category: 'ecommerce' | 'beauty' | 'education' | 'high-ticket' | 'b2b';
  gradient: string;
  highlights: string[];
}

export const TEMPLATE_CATEGORY_LABELS: Record<'all' | TemplateCatalogItem['category'], string> = {
  all: 'Tất cả (16)',
  ecommerce: 'TMĐT & Bán lẻ',
  beauty: 'Làm đẹp & Y tế',
  education: 'Giáo dục & Khóa học',
  'high-ticket': 'BĐS, Ô tô & Nội thất',
  b2b: 'SaaS, Agency & Sự kiện',
};

export const TEMPLATE_CATALOG: TemplateCatalogItem[] = [
  {
    id: 'saas-launch',
    title: 'Ra Mắt SaaS / Phần Mềm',
    desc: 'Đầy đủ Navbar, Hero, Logo đối tác, Tính năng, KPI, Bảng giá 3 gói, Đánh giá, FAQ & Form.',
    badge: 'Phổ biến',
    category: 'b2b',
    gradient: 'from-indigo-600 to-violet-700',
    highlights: ['Bảng giá 3 gói', 'FAQ Accordion', 'KPI Stats'],
  },
  {
    id: 'ecommerce-sale',
    title: 'Flash Sale Chốt Đơn Nhanh',
    desc: 'Hero đỏ/vàng, Thanh khan hiếm số lượng, Đánh giá kiểu Shopee & Form chốt đơn.',
    badge: 'Chuyển đổi cao',
    category: 'ecommerce',
    gradient: 'from-rose-600 to-orange-600',
    highlights: ['Thanh khan hiếm', 'Shopee Reviews', 'Countdown'],
  },
  {
    id: 'skincare-beauty',
    title: 'Mỹ Phẩm & Skincare Cao Cấp',
    desc: 'So sánh Before/After, Video Reels 9:16, Đánh giá 5★ kèm ảnh & Vòng quay may mắn.',
    badge: 'LadiPage Hot',
    category: 'beauty',
    gradient: 'from-pink-600 to-rose-500',
    highlights: ['Before/After', 'Vòng quay Voucher', 'Shopee Reviews'],
  },
  {
    id: 'dental-clinic',
    title: 'Nha Khoa Thẩm Mỹ / Dán Sứ',
    desc: 'Kéo so sánh Trước–Sau nụ cười, Lộ trình 4 bước thực hiện, Bảng so sánh & Đặt lịch.',
    badge: 'Y tế / Clinic',
    category: 'beauty',
    gradient: 'from-sky-600 to-teal-600',
    highlights: ['Before/After', 'Lộ trình 4 bước', 'So sánh công nghệ'],
  },
  {
    id: 'spa-aesthetic',
    title: 'Spa / Thẩm Mỹ Viện Trẻ Hóa',
    desc: 'Hero tự do Free-Form kèm Sticker -50%, Video Reels khách thực tế & Vòng quay quà tặng.',
    badge: 'Free-Form + Spin',
    category: 'beauty',
    gradient: 'from-fuchsia-600 to-purple-700',
    highlights: ['Hero Free-Form', 'Reels 9:16', 'Lucky Spin'],
  },
  {
    id: 'fashion-brand',
    title: 'Thời Trang Local Brand',
    desc: 'Bộ sưu tập Lookbook, Tab thông tin chất liệu & Bảng Size, Đánh giá khách mua.',
    badge: 'Thời trang',
    category: 'ecommerce',
    gradient: 'from-zinc-800 to-neutral-950',
    highlights: ['Tabs Bảng Size', 'Lookbook Gallery', 'Shopee Reviews'],
  },
  {
    id: 'health-supplement',
    title: 'Thực Phẩm Chức Năng & Sức Khỏe',
    desc: 'Bảng so sánh thành phần vượt trội, 4 chỉ số lâm sàng, Đánh giá chuyên gia & Combo.',
    badge: 'Sức khỏe',
    category: 'ecommerce',
    gradient: 'from-emerald-700 to-green-900',
    highlights: ['Comparison Table', 'Thanh khan hiếm', 'Combo ưu đãi'],
  },
  {
    id: 'smart-home',
    title: 'Đồ Gia Dụng Thông Minh',
    desc: 'Video Reels review sử dụng thực tế, So sánh tiết kiệm điện, Flash Sale & Form đặt hàng.',
    badge: 'Gia dụng',
    category: 'ecommerce',
    gradient: 'from-blue-600 to-indigo-800',
    highlights: ['Video Reels 9:16', 'Comparison Table', 'Countdown'],
  },
  {
    id: 'course-webinar',
    title: 'Khóa Học / Workshop AI',
    desc: 'Thu học viên trực tuyến với Lộ trình học chi tiết, Đánh giá học viên & Form giữ suất.',
    badge: 'Giáo dục',
    category: 'education',
    gradient: 'from-emerald-600 to-cyan-700',
    highlights: ['Timeline Lộ trình', 'FAQ Accordion', 'Countdown'],
  },
  {
    id: 'ielts-academy',
    title: 'Trung Tâm IELTS / Tiếng Anh',
    desc: 'Cam kết đầu ra 7.0+, Bảng so sánh phương pháp, Lộ trình 3 tháng & Đánh giá học viên.',
    badge: 'Đào tạo',
    category: 'education',
    gradient: 'from-blue-700 to-sky-600',
    highlights: ['Comparison Table', 'Timeline 4 chặng', 'KPI Stats'],
  },
  {
    id: 'real-estate',
    title: 'Dự Án Bất Động Sản Cao Cấp',
    desc: 'Tông màu Luxury Gold, Thư viện phối cảnh, Tiện ích Tabs & Form nhận bảng giá đợt 1.',
    badge: 'Luxury BĐS',
    category: 'high-ticket',
    gradient: 'from-amber-700 to-stone-900',
    highlights: ['Gallery phối cảnh', 'Tabs Mặt bằng', 'Form nhận bảng giá'],
  },
  {
    id: 'auto-testdrive',
    title: 'Showroom & Lái Thử Ô Tô',
    desc: 'Tabs so sánh các phiên bản xe, Thông số KPI nổi bật, Gallery & Đặt lịch lái thử.',
    badge: 'Ô tô',
    category: 'high-ticket',
    gradient: 'from-slate-800 to-red-900',
    highlights: ['Tabs Phiên bản', 'Gallery nội thất', 'Đặt lịch lái thử'],
  },
  {
    id: 'interior-design',
    title: 'Thiết Kế & Thi Công Nội Thất',
    desc: 'Slider Before/After cải tạo căn hộ, Quy trình thi công 4 bước & Nhận báo giá trọn gói.',
    badge: 'Nội thất',
    category: 'high-ticket',
    gradient: 'from-stone-700 to-amber-900',
    highlights: ['Before/After Cải tạo', 'Timeline thi công', 'Gallery dự án'],
  },
  {
    id: 'agency-portfolio',
    title: 'Agency Marketing / Dịch Vụ B2B',
    desc: 'Hero Split 2 cột, Logo đối tác, Case study KPI, Bảng so sánh & Đặt lịch tư vấn.',
    badge: 'Agency B2B',
    category: 'b2b',
    gradient: 'from-slate-800 to-indigo-900',
    highlights: ['Hero Split', 'Logo Cloud', 'Case Study KPI'],
  },
  {
    id: 'event-summit',
    title: 'Sự Kiện / Hội Thảo Kinh Doanh',
    desc: 'Lịch trình diễn giả Timeline, Thanh vé sắp hết, Bảng giá vé Early Bird/VIP & Đăng ký.',
    badge: 'Sự kiện',
    category: 'b2b',
    gradient: 'from-violet-700 to-fuchsia-800',
    highlights: ['Timeline Lịch trình', 'Scarcity Vé', '3 hạng vé'],
  },
  {
    id: 'blank',
    title: 'Trang Trắng (Blank)',
    desc: 'Tự do kéo thả từng khối từ kho 30 Pre-built Sections và 30 Block lõi.',
    badge: 'Tự do',
    category: 'b2b',
    gradient: 'from-slate-700 to-slate-800',
    highlights: ['Auto-Layout', 'Free-Form (x,y)', 'Tùy biến 100%'],
  },
];

/* ==================== 8 PHASE 6 PRE-BUILT SECTIONS ==================== */

export function buildBeforeAfterSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'So sánh Trước / Sau (Before-After)',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '68px', paddingBottom: '68px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Before/After Container',
        props: {},
        styles: { base: { width: '100%', maxWidth: '860px', display: 'flex', flexDirection: 'column', gap: '20px' } },
        children: [
          { ...createDefaultBlock('badge'), props: { text: '✨ KẾT QUẢ THỰC TẾ ĐƯỢC KIỂM CHỨNG', align: 'center' } },
          { ...createDefaultBlock('heading'), props: { text: 'Kéo thanh trượt để thấy sự khác biệt rõ rệt', level: 'h2' } },
          createDefaultBlock('before-after'),
        ],
      },
    ],
  };
}

export function buildLuckySpinSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Vòng Quay May Mắn (Lucky Spin)',
    props: { tag: 'section' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '72px',
        paddingBottom: '72px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundGradient: 'linear-gradient(135deg, #1e1b4b 0%, #581c87 55%, #9d174d 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Lucky Spin Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '880px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: '🎰 Quay Là Trúng — Nhận Voucher Đến 50%!', level: 'h2' }, styles: { base: { fontSize: '34px', fontWeight: '800', color: '#ffffff', textAlign: 'center' } } },
          createDefaultBlock('lucky-spin'),
        ],
      },
    ],
  };
}

export function buildShopeeReviewsSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Đánh Giá Kiểu Shopee (4.9★ + Ảnh)',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '68px', paddingBottom: '68px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Shopee Reviews Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '960px', display: 'flex', flexDirection: 'column', gap: '20px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Hơn 2.400+ khách hàng đánh giá 5 sao thực tế', level: 'h2' } },
          createDefaultBlock('shopee-reviews'),
        ],
      },
    ],
  };
}

export function buildVideoReelsSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Video Reviews Dọc 9:16 (TikTok/Reels)',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '68px', paddingBottom: '68px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Reels Container',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1120px', display: 'flex', flexDirection: 'column', gap: '24px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Khách hàng review trực tiếp trên TikTok & Reels', level: 'h2' }, styles: { base: { fontSize: '34px', fontWeight: '800', color: '#ffffff', textAlign: 'center' } } },
          createDefaultBlock('video-reels'),
        ],
      },
    ],
  };
}

export function buildComparisonSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Bảng So Sánh (Chúng Tôi vs Thông Thường)',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '68px', paddingBottom: '68px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Comparison Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '920px', display: 'flex', flexDirection: 'column', gap: '24px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Vì sao giải pháp của chúng tôi vượt trội hoàn toàn?', level: 'h2' } },
          createDefaultBlock('comparison-table'),
        ],
      },
    ],
  };
}

export function buildTimelineSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Lộ Trình / Quy Trình 4 Bước (Timeline)',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '68px', paddingBottom: '68px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Timeline Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '860px', display: 'flex', flexDirection: 'column', gap: '24px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Lộ trình triển khai bài bản trong 4 bước', level: 'h2' } },
          createDefaultBlock('timeline'),
        ],
      },
    ],
  };
}

export function buildTabsSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Tab Thông Tin Sản Phẩm / Phiên Bản',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '64px', paddingBottom: '64px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Tabs Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '920px', display: 'flex', flexDirection: 'column', gap: '20px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Thông tin chi tiết & Chính sách cam kết', level: 'h2' } },
          createDefaultBlock('tabs'),
        ],
      },
    ],
  };
}

export function buildScarcityBannerSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Thanh Khan Hiếm (Chỉ Còn 7 Suất)',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '32px', paddingBottom: '32px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#fff1f2', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Scarcity Box',
        props: {},
        styles: { base: { width: '100%', maxWidth: '720px' } },
        children: [createDefaultBlock('progress-bar')],
      },
    ],
  };
}

export const PHASE6_STARTER_SECTIONS: StarterSectionPreset[] = [
  { id: 'before-after-sec', label: 'So sánh Before / After', description: 'Kéo thanh trượt so sánh ảnh Trước – Sau', category: 'features', build: buildBeforeAfterSection },
  { id: 'lucky-spin-sec', label: '🎰 Vòng Quay May Mắn', description: 'Quay thưởng voucher kéo Lead cực mạnh', category: 'conversion', build: buildLuckySpinSection },
  { id: 'shopee-reviews-sec', label: 'Đánh giá kiểu Shopee 4.9★', description: 'Thanh phân bổ sao + ảnh review phóng to', category: 'social', build: buildShopeeReviewsSection },
  { id: 'video-reels-sec', label: 'Video Reels dọc 9:16', description: 'Lưới video review chuẩn TikTok / Shorts', category: 'social', build: buildVideoReelsSection },
  { id: 'comparison-sec', label: 'Bảng So Sánh ✓ / ✕', description: 'So sánh ưu thế vượt trội với đối thủ', category: 'features', build: buildComparisonSection },
  { id: 'timeline-sec', label: 'Lộ trình 4 Bước Timeline', description: 'Trình bày quy trình / lộ trình khóa học', category: 'features', build: buildTimelineSection },
  { id: 'tabs-sec', label: 'Tab Switcher Chi tiết', description: 'Chuyển tab thông số / bảng size / chính sách', category: 'features', build: buildTabsSection },
  { id: 'scarcity-sec', label: 'Thanh Khan Hiếm Suất', description: 'Progress Bar "Đã bán 43/50 suất"', category: 'conversion', build: buildScarcityBannerSection },
];

export function createPhase6IndustryTemplate(
  templateId: TemplateId,
  customName?: string
): PageDocument | null {
  const now = new Date().toISOString();
  const id = createNodeId('page');

  const wrap = (
    defaultName: string,
    description: string,
    primaryColor: string,
    root: BlockNode[],
    status: 'draft' | 'published' = 'draft'
  ): PageDocument => {
    const name = customName || defaultName;
    return {
      id,
      name,
      slug: slugify(name),
      status,
      meta: { title: name, description, schemaType: 'Product' },
      theme: { ...DEFAULT_THEME, primaryColor },
      root,
      createdAt: now,
      updatedAt: now,
    };
  };

  const makeCustomHero = (gradient: string, badge: string, title: string, subtitle: string, cta: string, btnBg: string) => {
    const hero = buildHeroSection();
    hero.styles.base.backgroundGradient = gradient;
    const c = hero.children?.[0];
    if (c?.children) {
      c.children[0].props.text = badge;
      c.children[1].props.text = title;
      c.children[2].props.text = subtitle;
      c.children[3].props.label = cta;
      c.children[3].styles.base.backgroundColor = btnBg;
    }
    return hero;
  };

  switch (templateId) {
    case 'skincare-beauty': {
      const hero = makeCustomHero(
        'linear-gradient(135deg, #831843 0%, #be185d 55%, #f43f5e 100%)',
        '🌸 SERUM PHỤC HỒI CHUYÊN SÂU • CHUẨN HÀN QUỐC',
        'Căng Bóng & Sáng Mịn Da Chỉ Sau 14 Ngày Sử Dụng',
        'Chiết xuất Niacinamide 10% + Peptide tinh khiết giúp mờ thâm nám, cấp ẩm tầng sâu, an toàn cho cả da nhạy cảm.',
        'Nhận ưu đãi Mua 1 Tặng 1 →',
        '#f59e0b'
      );
      return wrap(
        'Mỹ Phẩm Lumiere Skincare',
        'Serum phục hồi căng bóng da chuẩn Hàn Quốc',
        '#e11d48',
        [
          buildNavbarLight(),
          hero,
          buildScarcityBannerSection(),
          buildBeforeAfterSection(),
          buildVideoReelsSection(),
          buildShopeeReviewsSection(),
          buildLuckySpinSection(),
          buildConversionFormSection(),
          buildFooterSection(),
        ]
      );
    }

    case 'dental-clinic': {
      const hero = makeCustomHero(
        'linear-gradient(135deg, #0c4a6e 0%, #0369a1 55%, #0d9488 100%)',
        '🦷 NHA KHOA QUỐC TẾ • BẢO HÀNH CHÍNH HÃNG 15 NĂM',
        'Dán Sứ Veneer Siêu Mỏng — Không Mài Nhỏ Răng, Đẹp Tự Nhiên',
        'Công nghệ thiết kế nụ cười 3D DSD độc quyền, hoàn thiện chỉ sau 2 buổi hẹn cùng bác sĩ chuyên khoa trên 15 năm kinh nghiệm.',
        'Đặt lịch khám & thiết kế nụ cười miễn phí',
        '#14b8a6'
      );
      return wrap(
        'Nha Khoa Thẩm Mỹ Quốc Tế',
        'Dán sứ Veneer công nghệ 3D không đau',
        '#0284c7',
        [
          buildNavbarLight(),
          hero,
          buildStatsSection(),
          buildBeforeAfterSection(),
          buildTimelineSection(),
          buildComparisonSection(),
          buildShopeeReviewsSection(),
          buildFaqSection(),
          buildConversionFormSection(),
          buildFooterSection(),
        ]
      );
    }

    case 'spa-aesthetic': {
      const ffHero = buildFreeformHeroSection();
      return wrap(
        'Spa Clinic Trẻ Hóa Công Nghệ Cao',
        'Trẻ hóa da nâng cơ công nghệ Hàn Quốc giảm 50%',
        '#c026d3',
        [
          buildNavbarDark(),
          ffHero,
          buildBeforeAfterSection(),
          buildVideoReelsSection(),
          buildLuckySpinSection(),
          buildShopeeReviewsSection(),
          buildConversionFormSection(),
          buildFooterSection(),
        ]
      );
    }

    case 'fashion-brand': {
      const hero = makeCustomHero(
        'linear-gradient(135deg, #18181b 0%, #27272a 60%, #3f3f46 100%)',
        '🧥 BỘ SƯU TẬP NEW ARRIVAL 2026 • LIMITED EDITION',
        'Minimalist Streetwear — Phong Cách Tối Giản Chuẩn Form',
        'Chất liệu Cotton Compact 280gsm thoáng mát, chống nhăn, đổi size miễn phí trong 30 ngày toàn quốc.',
        'Khám phá & Đặt hàng ngay',
        '#ffffff'
      );
      if (hero.children?.[0]?.children?.[3]) {
        hero.children[0].children[3].styles.base.color = '#09090b';
      }
      return wrap(
        'Local Brand Minimal Studio',
        'Bộ sưu tập thời trang tối giản 2026',
        '#18181b',
        [
          buildNavbarDark(),
          hero,
          buildScarcityBannerSection(),
          buildGallerySection(),
          buildTabsSection(),
          buildShopeeReviewsSection(),
          buildConversionFormSection(),
          buildFooterSection(),
        ]
      );
    }

    case 'health-supplement': {
      const hero = makeCustomHero(
        'linear-gradient(135deg, #064e3b 0%, #047857 60%, #15803d 100%)',
        '🌿 ĐÔNG TRÙNG HẠ THẢO HỮU CƠ • ĐẠT CHUẨN GMP',
        'Tăng Đề Kháng, Ngủ Ngon Sâu Giấc & Phục Hồi Thể Lực Tự Nhiên',
        'Hàm lượng Cordycepin cao gấp 3 lần thông thường, kiểm nghiệm bởi Viện Kiểm Nghiệm An Toàn Thực Phẩm Quốc Gia.',
        'Đặt Combo Tiết Kiệm 40% Ngay',
        '#f59e0b'
      );
      return wrap(
        'Thực Phẩm Bảo Vệ Sức Khỏe Gold',
        'Đông trùng hạ thảo chuẩn GMP chính hãng',
        '#059669',
        [
          buildNavbarLight(),
          hero,
          buildStatsSection(),
          buildComparisonSection(),
          buildSingleOfferPricingSection(),
          buildShopeeReviewsSection(),
          buildFaqSection(),
          buildConversionFormSection(),
          buildFooterSection(),
        ]
      );
    }

    case 'smart-home': {
      const hero = makeCustomHero(
        'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 55%, #0284c7 100%)',
        '🤖 ROBOT HÚT BỤI LAU NHÀ AI THẾ HỆ MỚI 2026',
        'Nhà Sạch Bóng Mỗi Ngày Mà Không Cần Đụng Tay',
        'Lực hút 10.000Pa, tự động giặt & sấy khô giẻ bằng khí nóng 60°C, né vật cản AI 3D, bảo hành chính hãng 24 tháng.',
        'Săn Deal Mở Bán Giảm 3.5 Triệu',
        '#f59e0b'
      );
      return wrap(
        'Gia Dụng Thông Minh RoboClean X10',
        'Robot hút bụi lau nhà AI tự giặt sấy',
        '#2563eb',
        [
          buildNavbarDark(),
          hero,
          buildScarcityBannerSection(),
          buildVideoReelsSection(),
          buildComparisonSection(),
          buildTabsSection(),
          buildShopeeReviewsSection(),
          buildConversionFormSection(),
          buildFooterSection(),
        ]
      );
    }

    case 'ielts-academy': {
      const hero = makeCustomHero(
        'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 50%, #0ea5e9 100%)',
        '🎓 CAM KẾT ĐẦU RA IELTS 7.0+ BẰNG HỢP ĐỒNG',
        'Bứt Phá IELTS Từ Mất Gốc Lên 7.0+ Chỉ Trong 4 Tháng',
        'Lộ trình cá nhân hóa 1 kèm 1 kết hợp AI chấm Speaking/Writing chuẩn giám khảo bản xứ 24/7.',
        'Đăng ký Test Trình Độ Miễn Phí',
        '#f59e0b'
      );
      return wrap(
        'Học Viện IELTS Pro Mastery',
        'Luyện thi IELTS cam kết đầu ra 7.0+',
        '#1d4ed8',
        [
          buildNavbarLight(),
          hero,
          buildStatsSection(),
          buildTimelineSection(),
          buildComparisonSection(),
          buildTestimonialsSection(),
          buildFaqSection(),
          buildConversionFormSection(),
          buildFooterSection(),
        ]
      );
    }

    case 'auto-testdrive': {
      const hero = makeCustomHero(
        'linear-gradient(135deg, #09090b 0%, #27272a 55%, #7f1d1d 100%)',
        '🚘 MẪU SUV ĐIỆN THÔNG MINH 2026 • LÃI SUẤT 0%',
        'Trải Nghiệm Lái Thử Đỉnh Cao — Tặng Ngay 50 Triệu Phí Trước Bạ',
        'Quãng đường 580km mỗi lần sạc, tăng tốc 0–100km/h trong 4.8 giây, trợ lái nâng cao ADAS cấp độ 2+.',
        'Đăng ký lái thử tận nhà miễn phí',
        '#dc2626'
      );
      return wrap(
        'Showroom Lái Thử SUV Electric 2026',
        'Đăng ký lái thử và nhận báo giá lăn bánh ưu đãi',
        '#dc2626',
        [
          buildNavbarDark(),
          hero,
          buildStatsSection(),
          buildGallerySection(),
          buildTabsSection(),
          buildConversionFormSection(),
          buildFooterSection(),
        ]
      );
    }

    case 'interior-design': {
      const hero = makeCustomHero(
        'linear-gradient(135deg, #292524 0%, #44403c 55%, #78350f 100%)',
        '🏡 THIẾT KẾ & THI CÔNG NỘI THẤT TRỌN GÓI CHÌA KHÓA TRAO TAY',
        'Biến Căn Hộ Thô Thành Không Gian Sống Chuẩn Resort 5 Sao',
        'Miễn phí 100% phí thiết kế 3D khi ký thi công, xưởng sản xuất trực tiếp tiết kiệm 25% chi phí, bảo hành 5 năm.',
        'Nhận Báo Giá & Mẫu 3D Miễn Phí',
        '#d97706'
      );
      return {
        ...wrap(
          'Nội Thất Kiến Tạo Luxury Home',
          'Thiết kế thi công nội thất trọn gói không phát sinh',
          '#b45309',
          [
            buildNavbarDark(),
            hero,
            buildBeforeAfterSection(),
            buildGallerySection(),
            buildTimelineSection(),
            buildTestimonialsSection(),
            buildConversionFormSection(),
            buildFooterSection(),
          ]
        ),
        theme: { ...THEME_PRESETS[3].theme },
      };
    }

    case 'event-summit': {
      const hero = makeCustomHero(
        'linear-gradient(135deg, #3b0764 0%, #6b21a8 55%, #be185d 100%)',
        '🎤 BUSINESS GROWTH SUMMIT 2026 • 1.500+ CEO & FOUNDER',
        'Bứt Phá Doanh Thu X3 Với Chiến Lược AI & Tự Động Hóa',
        'Hội thảo quy tụ 12 diễn giả hàng đầu Việt Nam — 1 ngày thực chiến chiến lược tăng trưởng, kết nối đối tác VIP.',
        'Đặt Vé Early Bird Giảm 50% Ngay',
        '#f59e0b'
      );
      return wrap(
        'Business Growth Summit 2026',
        'Hội thảo kinh doanh & tăng trưởng AI lớn nhất năm',
        '#9333ea',
        [
          buildNavbarDark(),
          hero,
          buildScarcityBannerSection(),
          buildLogoCloudSection(),
          buildTimelineSection(),
          buildPricingSection(),
          buildCtaBannerSection(),
          buildConversionFormSection(),
          buildFooterSection(),
        ]
      );
    }

    default:
      return null;
  }
}
