import { createNodeId } from './tree';
import type { BlockNode, PageDocument, TemplateId } from './types';
import { createDefaultBlock, type StarterSectionPreset } from './templates';
import {
  blueprintToCatalogItem,
  synthesizeTemplatePage,
  TEMPLATE_ARCHITECTURE_LABELS,
  TEMPLATE_ARCHITECTURE_SHORT,
  TEMPLATE_CATEGORY_LABELS,
  type SurfacePalette,
  type TemplateArchitectureId,
  type TemplateBlueprint,
  type TemplateCatalogItem,
  type TemplateCategoryId,
} from './templateBlueprints';
import { TEMPLATES_PART_1 } from './templateDataPart1';
import { TEMPLATES_PART_2 } from './templateDataPart2';
import { TEMPLATES_PART_3 } from './templateDataPart3';
import { TEMPLATES_PART_4 } from './templateDataPart4';
import { TEMPLATES_PART_5 } from './templateDataPart5';

export {
  TEMPLATE_ARCHITECTURE_LABELS,
  TEMPLATE_ARCHITECTURE_SHORT,
  TEMPLATE_CATEGORY_LABELS,
  blueprintToCatalogItem,
  synthesizeTemplatePage,
  type SurfacePalette,
  type TemplateArchitectureId,
  type TemplateBlueprint,
  type TemplateCatalogItem,
  type TemplateCategoryId,
};

export const ALL_TEMPLATE_BLUEPRINTS: TemplateBlueprint[] = [
  ...TEMPLATES_PART_3,
  ...TEMPLATES_PART_4,
  ...TEMPLATES_PART_5,
  ...TEMPLATES_PART_1,
  ...TEMPLATES_PART_2,
];

const BLANK_CATALOG_ITEM: TemplateCatalogItem = {
  id: 'blank',
  title: 'Trang Trắng (Blank Canvas)',
  desc: 'Tự do sáng tạo từ con số 0 với kho 37 Pre-built Sections, 37 Block lõi & Free-Form (x,y).',
  badge: 'Tự do 100%',
  category: 'personal',
  heroImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1000&q=80',
  primaryColor: '#475569',
  secondaryColor: '#94a3b8',
  surfaceBg: '#ffffff',
  fontFamily: 'Be Vietnam Pro',
  heroGradient: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
  heroLayout: 'editorial-light',
  sectionCount: 1,
  highlights: ['Auto-Layout', 'Free-Form (x,y)', '37 Block & 37 Section'],
};

export const TEMPLATE_CATALOG: TemplateCatalogItem[] = [
  ...ALL_TEMPLATE_BLUEPRINTS.map(blueprintToCatalogItem),
  BLANK_CATALOG_ITEM,
];

/* ==================== 8 PHASE 6 PRE-BUILT SECTIONS ==================== */

export function buildBeforeAfterSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'So sánh Trước / Sau (Before-After)',
    props: { tag: 'section' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '68px',
        paddingBottom: '68px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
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
          {
            ...createDefaultBlock('heading'),
            props: { text: '🎰 Quay Là Trúng — Nhận Voucher Đến 50%!', level: 'h2' },
            styles: { base: { fontSize: '34px', fontWeight: '800', color: '#ffffff', textAlign: 'center' } },
          },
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
      base: {
        width: '100%',
        paddingTop: '68px',
        paddingBottom: '68px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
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
      base: {
        width: '100%',
        paddingTop: '68px',
        paddingBottom: '68px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#0f172a',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Reels Container',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1120px', display: 'flex', flexDirection: 'column', gap: '24px' } },
        children: [
          {
            ...createDefaultBlock('heading'),
            props: { text: 'Khách hàng review trực tiếp trên TikTok & Reels', level: 'h2' },
            styles: { base: { fontSize: '34px', fontWeight: '800', color: '#ffffff', textAlign: 'center' } },
          },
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
      base: {
        width: '100%',
        paddingTop: '68px',
        paddingBottom: '68px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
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
      base: {
        width: '100%',
        paddingTop: '68px',
        paddingBottom: '68px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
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
      base: {
        width: '100%',
        paddingTop: '64px',
        paddingBottom: '64px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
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
      base: {
        width: '100%',
        paddingTop: '32px',
        paddingBottom: '32px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: '#fff1f2',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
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

export function buildProductShowcaseSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Thẻ Sản Phẩm Chọn Biến Thể',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '64px', paddingBottom: '64px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Product Showcase Container',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1040px' } },
        children: [createDefaultBlock('product-showcase')],
      },
    ],
  };
}

export function buildPricingToggleSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Bảng Giá Tháng / Năm -30%',
    props: { tag: 'section', anchorId: 'pricing' },
    styles: {
      base: { width: '100%', paddingTop: '72px', paddingBottom: '72px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Pricing Toggle Container',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1080px', display: 'flex', flexDirection: 'column', gap: '16px' } },
        children: [
          { ...createDefaultBlock('heading'), props: { text: 'Bảng giá linh hoạt — Tiết kiệm 30% khi đăng ký năm', level: 'h2' } },
          createDefaultBlock('pricing-toggle'),
        ],
      },
    ],
  };
}

export function buildOrderBumpSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Combo Mua Kèm (Order Bump)',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '56px', paddingBottom: '56px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Order Bump Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '760px' } },
        children: [createDefaultBlock('order-bump')],
      },
    ],
  };
}

export function buildGoogleMapSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Bản Đồ Showroom & Địa Chỉ',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '64px', paddingBottom: '64px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Map Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '1040px' } },
        children: [createDefaultBlock('google-map')],
      },
    ],
  };
}

export function buildMarqueeTickerSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Thanh Chữ Chạy Vô Hạn (Marquee)',
    props: { tag: 'section' },
    styles: {
      base: { width: '100%', paddingTop: '0px', paddingBottom: '0px', paddingLeft: '0px', paddingRight: '0px', backgroundColor: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [createDefaultBlock('marquee-ticker')],
  };
}

export function buildVnCheckoutSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Form Chốt Đơn TMĐT VN (Tỉnh/Huyện/Xã + VietQR)',
    props: { tag: 'section', anchorId: 'checkout' },
    styles: {
      base: { width: '100%', paddingTop: '68px', paddingBottom: '68px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'VN Checkout Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '820px' } },
        children: [createDefaultBlock('vn-checkout')],
      },
    ],
  };
}

export function buildQuizFunnelSection(): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Form Khảo Sát Nhiều Bước (Quiz Funnel)',
    props: { tag: 'section', anchorId: 'quiz' },
    styles: {
      base: { width: '100%', paddingTop: '68px', paddingBottom: '68px', paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'Quiz Funnel Wrapper',
        props: {},
        styles: { base: { width: '100%', maxWidth: '760px' } },
        children: [createDefaultBlock('quiz-funnel')],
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
  { id: 'product-showcase-sec', label: '🛍️ Thẻ Sản Phẩm + Biến Thể', description: 'Gallery ảnh + Chọn Combo/SL + Đặt mua nhanh', category: 'conversion', build: buildProductShowcaseSection },
  { id: 'pricing-toggle-sec', label: 'Bảng Giá Tháng / Năm -30%', description: 'Chuyển đổi chu kỳ thanh toán tương tác', category: 'pricing', build: buildPricingToggleSection },
  { id: 'order-bump-sec', label: '🎁 Combo Mua Kèm (Order Bump)', description: 'Checkbox mua kèm tự cộng tổng tiền tăng AOV', category: 'conversion', build: buildOrderBumpSection },
  { id: 'vn-checkout-sec', label: '🇻🇳 Checkout TMĐT VN (Tỉnh/Huyện/Xã + VietQR)', description: 'Chọn địa chỉ VN, kiểm tra SĐT, COD hoặc VietQR', category: 'conversion', build: buildVnCheckoutSection },
  { id: 'quiz-funnel-sec', label: '🎯 Quiz Funnel Khảo Sát Nhiều Bước', description: 'Hỏi từng bước chọn nhu cầu → Ngân sách → SĐT', category: 'conversion', build: buildQuizFunnelSection },
  { id: 'google-map-sec', label: '📍 Bản Đồ Showroom Google Maps', description: 'Nhúng bản đồ + Hotline + Giờ mở cửa', category: 'features', build: buildGoogleMapSection },
  { id: 'marquee-ticker-sec', label: '⚡ Thanh Chữ Chạy Marquee', description: 'Dải ưu đãi chạy ngang vô hạn cực thu hút', category: 'hero', build: buildMarqueeTickerSection },
];

export function createPhase6IndustryTemplate(
  templateId: TemplateId,
  customName?: string
): PageDocument | null {
  if (templateId === 'blank') return null;
  const bp = ALL_TEMPLATE_BLUEPRINTS.find((item) => item.id === templateId);
  if (!bp) return null;
  return synthesizeTemplatePage(bp, customName);
}
