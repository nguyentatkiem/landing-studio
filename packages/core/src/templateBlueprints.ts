import { createNodeId, slugify } from './tree';
import type { BlockNode, PageDocument, ShapeDividerType, ThemeConfig } from './types';
import { createDefaultBlock, DEFAULT_THEME } from './templates';
import { DEFAULT_PALETTE_BY_ARCH, synthesizeArchitecturalPage } from './templateArchitectures';

export type TemplateArchitectureId =
  | 'ecom-direct-checkout'
  | 'luxury-editorial-serif'
  | 'dark-cyber-saas'
  | 'clinic-trust-medical'
  | 'fnb-hospitality-warm'
  | 'education-cohort-funnel'
  | 'b2b-swiss-minimal'
  | 'flash-gamified-viral'
  | 'local-service-geo'
  | 'event-creator-bold';

export const TEMPLATE_ARCHITECTURE_LABELS: Record<'all' | TemplateArchitectureId, string> = {
  all: 'Tất cả 10 kiến trúc thiết kế',
  'ecom-direct-checkout': '🛒 TMĐT Chốt Đơn VN (13 phần)',
  'luxury-editorial-serif': '✨ Luxury Editorial Serif (13 phần)',
  'dark-cyber-saas': '⚡ Dark Cyber / SaaS (13 phần)',
  'clinic-trust-medical': '🏥 Y Tế & Clinic Chuẩn (13 phần)',
  'fnb-hospitality-warm': '🍽️ F&B & Lưu Trú Ấm Áp (13 phần)',
  'education-cohort-funnel': '🎓 Giáo Dục Cohort (13 phần)',
  'b2b-swiss-minimal': '📐 B2B Swiss Minimal (13 phần)',
  'flash-gamified-viral': '🎰 Viral Flash Sale (12 phần)',
  'local-service-geo': '📍 Dịch Vụ Địa Phương DTR (13 phần)',
  'event-creator-bold': '🔥 Sự Kiện & Thể Thao (13 phần)',
};

export const TEMPLATE_ARCHITECTURE_SHORT: Record<TemplateArchitectureId, string> = {
  'ecom-direct-checkout': 'TMĐT Chốt Đơn',
  'luxury-editorial-serif': 'Luxury Serif',
  'dark-cyber-saas': 'Dark Cyber',
  'clinic-trust-medical': 'Clinic Y Khoa',
  'fnb-hospitality-warm': 'F&B Ấm Áp',
  'education-cohort-funnel': 'Giáo Dục Cohort',
  'b2b-swiss-minimal': 'Swiss B2B',
  'flash-gamified-viral': 'Flash Viral',
  'local-service-geo': 'Local DTR',
  'event-creator-bold': 'Event Bold',
};

export interface SurfacePalette {
  pageBg: string;
  altBg: string;
  cardBg: string;
  cardBorder: string;
  darkBandBg: string;
  textColor: string;
  mutedColor: string;
  accentSoftBg: string;
  isDark?: boolean;
  radius?: string;
  borderWidth?: string;
  navbarStyle?: 'dark' | 'light' | 'brand' | 'transparent-dark';
}

export type TemplateCategoryId =
  | 'ecommerce'
  | 'home-living'
  | 'beauty'
  | 'healthcare'
  | 'education'
  | 'realestate'
  | 'fnb'
  | 'travel'
  | 'auto-tech'
  | 'b2b'
  | 'finance-legal'
  | 'services-logistics'
  | 'events'
  | 'personal';

export const TEMPLATE_CATEGORY_LABELS: Record<'all' | TemplateCategoryId, string> = {
  all: 'Tất cả (104)',
  ecommerce: 'TMĐT, Thời trang & Quà tặng (15)',
  'home-living': 'Gia dụng, Nội thất & Sức khỏe (5)',
  beauty: 'Làm đẹp, Spa & Thẩm mỹ (9)',
  healthcare: 'Y tế, Phòng khám & Bệnh viện (4)',
  education: 'Giáo dục, Kỹ năng & Đầu tư (11)',
  realestate: 'BĐS, Kho xưởng & Xây dựng (9)',
  fnb: 'Ẩm thực, F&B & Nhượng quyền (11)',
  travel: 'Du lịch, Homestay & Visa (6)',
  'auto-tech': 'Ô tô, Xe máy & Gaming (8)',
  b2b: 'SaaS, AI & Công nghiệp B2B (12)',
  'finance-legal': 'Tài chính & Ngân hàng (1)',
  'services-logistics': 'Dịch vụ Gia đình & Logistics (3)',
  events: 'Sự kiện, Thể thao & Cưới (6)',
  personal: 'Cá nhân & Tuyển dụng (4)',
};

export interface TemplateBlueprint {
  id: string;
  title: string;
  desc: string;
  badge: string;
  category: TemplateCategoryId;
  highlights: string[];
  brand: string;
  fontFamily: string;
  primaryColor: string;
  secondaryColor: string;
  pageBg?: string;
  architecture?: TemplateArchitectureId;
  surfacePalette?: Partial<SurfacePalette>;
  heroLayout: 'dark-gradient' | 'split-2col' | 'freeform-sticker' | 'editorial-light';
  heroGradient: string;
  heroImage: string;
  dividerType?: ShapeDividerType;
  navLinks: Array<{ label: string; href: string }>;
  marqueeItems?: string[];
  logoCloud?: { heading: string; logos: string[] };
  productShowcase?: {
    badge: string;
    title: string;
    rating: number;
    soldCount: number;
    images: string[];
    variants: Array<{ name: string; price: number; originalPrice: number; tag?: string }>;
    ctaText: string;
  };
  orderBump?: {
    heading: string;
    baseProductName: string;
    basePrice: number;
    addons: Array<{ id: string; title: string; price: number; originalPrice: number; badge?: string }>;
    submitText: string;
  };
  pricingToggle?: {
    heading: string;
    yearlyDiscountLabel: string;
    plans: Array<{
      name: string;
      monthlyPrice: string;
      yearlyPrice: string;
      desc: string;
      features: string[];
      cta: string;
      featured?: boolean;
    }>;
  };
  quizFunnel?: {
    badge: string;
    heading: string;
    steps: Array<{ question: string; options: string[] }>;
    finalTitle: string;
    submitText: string;
    successMessage: string;
  };
  googleMap?: {
    title: string;
    address: string;
    hotline: string;
    hours: string;
    embedUrl?: string;
  };
  vnCheckout?: {
    heading: string;
    subtitle: string;
    freeShipThreshold?: number;
    shippingFee?: number;
    products: Array<{ name: string; price: number; originalPrice?: number }>;
    submitText: string;
  };
  heroBadge: string;
  heroTitle: string;
  heroRichTitle?: string;
  heroSubtitle: string;
  heroCta: string;
  stickerText?: string;
  stickerSubtext?: string;
  scarcity?: { label: string; current: number; total: number; color?: string };
  stats: Array<{ value: string; label: string }>;
  featuresHeading: string;
  features: Array<{ icon: string; title: string; description: string }>;
  beforeAfter?: { beforeImg: string; afterImg: string; beforeLabel: string; afterLabel: string; heading: string };
  comparison?: { heading: string; usTitle: string; themTitle: string; rows: Array<{ feature: string; us: boolean; them: boolean }> };
  timeline?: { heading: string; steps: Array<{ step: string; title: string; desc: string }> };
  tabs?: { heading: string; items: Array<{ label: string; title: string; content: string }> };
  gallery?: { heading: string; images: Array<{ src: string; caption: string }> };
  videoReels?: { heading: string; items: Array<{ title: string; author: string; views: string; poster: string }> };
  luckySpin?: { heading: string; subtitle: string; prizes: Array<{ label: string; color: string }> };
  pricing?: {
    heading: string;
    tiers: Array<{ name: string; price: string; desc: string; featured?: boolean; cta?: string }>;
  };
  shopeeReviews?: {
    heading: string;
    avg: number;
    total: number;
    items: Array<{ author: string; variant: string; comment: string; date: string; img?: string }>;
  };
  testimonials?: {
    heading: string;
    items: Array<{ quote: string; author: string; role: string; avatar: string }>;
  };
  faqs: Array<{ question: string; answer: string }>;
  form: {
    heading: string;
    subtitle: string;
    submitText: string;
    successMessage: string;
    showCountdown?: boolean;
    fields: Array<{ name: string; label: string; type: string; placeholder: string; required?: boolean }>;
  };
  footerText: string;
}

export interface TemplateCatalogItem {
  id: string;
  title: string;
  desc: string;
  badge: string;
  category: TemplateCategoryId;
  heroImage: string;
  primaryColor: string;
  secondaryColor: string;
  surfaceBg: string;
  fontFamily: string;
  heroGradient: string;
  heroLayout: TemplateBlueprint['heroLayout'];
  architecture?: TemplateArchitectureId;
  sectionCount: number;
  highlights: string[];
}

export function blueprintToCatalogItem(bp: TemplateBlueprint): TemplateCatalogItem {
  const archPal = bp.architecture ? DEFAULT_PALETTE_BY_ARCH[bp.architecture] : undefined;
  const surfaceBg = bp.surfacePalette?.pageBg || bp.pageBg || archPal?.pageBg || '#ffffff';
  const sectionCount = bp.architecture
    ? bp.architecture === 'flash-gamified-viral'
      ? 12
      : 13
    : 8 +
      (bp.scarcity ? 1 : 0) +
      (bp.beforeAfter ? 1 : 0) +
      (bp.videoReels ? 1 : 0) +
      (bp.gallery ? 1 : 0) +
      (bp.comparison ? 1 : 0) +
      (bp.timeline ? 1 : 0) +
      (bp.tabs ? 1 : 0) +
      (bp.pricing ? 1 : 0) +
      (bp.luckySpin ? 1 : 0);

  return {
    id: bp.id,
    title: bp.title,
    desc: bp.desc,
    badge: bp.badge,
    category: bp.category,
    heroImage: bp.heroImage,
    primaryColor: bp.primaryColor,
    secondaryColor: bp.secondaryColor,
    surfaceBg,
    fontFamily: bp.fontFamily,
    heroGradient: bp.heroGradient,
    heroLayout: bp.heroLayout,
    architecture: bp.architecture,
    sectionCount,
    highlights: bp.highlights,
  };
}

function makeSection(
  name: string,
  bg: { color?: string; gradient?: string },
  children: BlockNode[],
  opts?: { anchorId?: string; paddingY?: string; bottomDivider?: { type: ShapeDividerType; color: string; height: number } }
): BlockNode {
  const py = opts?.paddingY || '50px';
  return {
    id: createNodeId('section'),
    type: 'section',
    name,
    props: {
      tag: 'section',
      anchorId: opts?.anchorId,
      bottomDivider: opts?.bottomDivider,
    },
    styles: {
      base: {
        width: '100%',
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: bg.color,
        backgroundGradient: bg.gradient,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
      mobile: {
        paddingTop: '34px',
        paddingBottom: '34px',
        paddingLeft: '14px',
        paddingRight: '14px',
      },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: `${name} Container`,
        props: {},
        styles: {
          base: {
            width: '100%',
            maxWidth: '1120px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          },
        },
        children,
      },
    ],
  };
}

function buildHeroFromBlueprint(bp: TemplateBlueprint): BlockNode {
  const isLight = bp.heroLayout === 'editorial-light' || bp.heroLayout === 'split-2col';
  const bottomDivider =
    bp.dividerType && bp.dividerType !== 'none'
      ? { type: bp.dividerType, color: bp.pageBg || '#ffffff', height: 56 }
      : undefined;

  if (bp.heroLayout === 'freeform-sticker') {
    return {
      id: createNodeId('section'),
      type: 'section',
      name: `Hero Tự Do — ${bp.brand}`,
      props: { tag: 'section', layoutMode: 'freeform', bottomDivider },
      styles: {
        base: {
          width: '100%',
          minHeight: '530px',
          backgroundGradient: bp.heroGradient,
          paddingTop: '0px',
          paddingBottom: '0px',
          paddingLeft: '0px',
          paddingRight: '0px',
        },
        mobile: { minHeight: '760px' },
      },
      children: [
        {
          ...createDefaultBlock('badge'),
          props: { text: bp.heroBadge, align: 'left' },
          styles: {
            base: {
              backgroundColor: 'rgba(255,255,255,0.16)',
              color: '#fef08a',
              fontSize: '12px',
              fontWeight: '700',
              paddingTop: '6px',
              paddingBottom: '6px',
              paddingLeft: '14px',
              paddingRight: '14px',
              borderRadius: '9999px',
            },
          },
          freeform: {
            desktop: { x: 44, y: 48, w: 500, h: 32, rotate: 0, zIndex: 4 },
            mobile: { x: 16, y: 22, w: 358, h: 32, rotate: 0, zIndex: 4 },
          },
        },
        {
          ...createDefaultBlock('heading'),
          props: { text: bp.heroTitle, richHtml: bp.heroRichTitle || bp.heroTitle, level: 'h1' },
          styles: {
            base: { fontSize: '36px', fontWeight: '800', lineHeight: '1.18', color: '#ffffff', textAlign: 'left' },
            mobile: { fontSize: '23px', lineHeight: '1.24', textAlign: 'center' },
          },
          animation: { entrance: 'fade-up', durationMs: 600, delayMs: 0 },
          freeform: {
            desktop: { x: 44, y: 96, w: 530, h: 146, rotate: 0, zIndex: 5 },
            mobile: { x: 16, y: 66, w: 358, h: 112, rotate: 0, zIndex: 5 },
          },
        },
        {
          ...createDefaultBlock('text'),
          props: { text: bp.heroSubtitle },
          styles: {
            base: { fontSize: '15px', lineHeight: '1.6', color: '#e2e8f0', textAlign: 'left' },
            mobile: { fontSize: '13px', lineHeight: '1.55', textAlign: 'center' },
          },
          freeform: {
            desktop: { x: 44, y: 256, w: 515, h: 108, rotate: 0, zIndex: 5 },
            mobile: { x: 16, y: 194, w: 358, h: 108, rotate: 0, zIndex: 5 },
          },
        },
        {
          ...createDefaultBlock('button'),
          props: { label: bp.heroCta, href: '#register', actionType: 'scroll', align: 'left' },
          styles: {
            base: {
              backgroundColor: bp.secondaryColor,
              color: '#0f172a',
              fontSize: '15px',
              fontWeight: '800',
              paddingTop: '14px',
              paddingBottom: '14px',
              paddingLeft: '26px',
              paddingRight: '26px',
              borderRadius: '14px',
              boxShadow: '0 16px 32px -6px rgba(0,0,0,0.4)',
            },
          },
          animation: { entrance: 'zoom-in', attention: 'shine', durationMs: 500, delayMs: 180 },
          freeform: {
            desktop: { x: 44, y: 386, w: 330, h: 52, rotate: 0, zIndex: 6 },
            mobile: { x: 35, y: 320, w: 320, h: 48, rotate: 0, zIndex: 6 },
          },
        },
        {
          ...createDefaultBlock('image'),
          props: { src: bp.heroImage, alt: bp.title },
          styles: {
            base: {
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '22px',
              boxShadow: '0 28px 56px -14px rgba(0,0,0,0.5)',
            },
          },
          animation: { entrance: 'fade-left', durationMs: 650, delayMs: 100 },
          freeform: {
            desktop: { x: 616, y: 64, w: 460, h: 388, rotate: -1.5, zIndex: 3 },
            mobile: { x: 20, y: 404, w: 350, h: 270, rotate: 0, zIndex: 3 },
          },
        },
        {
          ...createDefaultBlock('sticker'),
          props: {
            text: bp.stickerText || '-45%',
            subtext: bp.stickerSubtext || 'ƯU ĐÃI',
            variant: 'starburst',
          },
          styles: {
            base: {
              backgroundColor: bp.primaryColor,
              color: '#ffffff',
              fontSize: '19px',
              fontWeight: '800',
              borderRadius: '9999px',
              boxShadow: '0 14px 28px rgba(0,0,0,0.45)',
            },
          },
          animation: { entrance: 'zoom-in', attention: 'pulse', durationMs: 500, delayMs: 260 },
          freeform: {
            desktop: { x: 984, y: 30, w: 108, h: 108, rotate: 12, zIndex: 10 },
            mobile: { x: 278, y: 382, w: 90, h: 90, rotate: 10, zIndex: 10 },
          },
        },
      ],
    };
  }

  if (bp.heroLayout === 'split-2col') {
    return makeSection(
      `Hero Split — ${bp.brand}`,
      { color: bp.pageBg || '#ffffff' },
      [
        {
          id: createNodeId('columns'),
          type: 'columns',
          name: 'Hero Split Grid',
          props: { columns: 2 },
          styles: {
            base: {
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '40px',
              alignItems: 'center',
            },
            mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
          },
          children: [
            {
              id: createNodeId('container'),
              type: 'container',
              name: 'Hero Text',
              props: {},
              styles: { base: { display: 'flex', flexDirection: 'column', gap: '16px' } },
              children: [
                {
                  ...createDefaultBlock('badge'),
                  props: { text: bp.heroBadge, align: 'left' },
                  styles: {
                    base: {
                      backgroundColor: `${bp.primaryColor}16`,
                      color: bp.primaryColor,
                      fontSize: '12px',
                      fontWeight: '700',
                      paddingTop: '6px',
                      paddingBottom: '6px',
                      paddingLeft: '14px',
                      paddingRight: '14px',
                      borderRadius: '9999px',
                    },
                  },
                },
                {
                  ...createDefaultBlock('heading'),
                  props: { text: bp.heroTitle, richHtml: bp.heroRichTitle, level: 'h1' },
                  styles: {
                    base: { fontSize: '42px', fontWeight: '800', lineHeight: '1.16', color: '#0f172a', textAlign: 'left' },
                    mobile: { fontSize: '28px' },
                  },
                  animation: { entrance: 'fade-up', durationMs: 600, delayMs: 0 },
                },
                {
                  ...createDefaultBlock('text'),
                  props: { text: bp.heroSubtitle },
                  styles: { base: { fontSize: '16px', lineHeight: '1.65', color: '#475569', textAlign: 'left' } },
                },
                {
                  ...createDefaultBlock('button'),
                  props: { label: bp.heroCta, href: '#register', actionType: 'scroll', align: 'left' },
                  styles: {
                    base: {
                      backgroundColor: bp.primaryColor,
                      color: '#ffffff',
                      fontSize: '16px',
                      fontWeight: '700',
                      paddingTop: '15px',
                      paddingBottom: '15px',
                      paddingLeft: '30px',
                      paddingRight: '30px',
                      borderRadius: '12px',
                      boxShadow: `0 14px 28px -8px ${bp.primaryColor}80`,
                    },
                  },
                  animation: { entrance: 'zoom-in', attention: 'shine', durationMs: 500, delayMs: 180 },
                },
              ],
            },
            {
              ...createDefaultBlock('image'),
              props: { src: bp.heroImage, alt: bp.title },
              styles: {
                base: {
                  width: '100%',
                  height: '430px',
                  objectFit: 'cover',
                  borderRadius: '24px',
                  boxShadow: '0 24px 50px -15px rgba(15,23,42,0.22)',
                },
                mobile: { height: '260px' },
              },
              animation: { entrance: 'fade-left', durationMs: 650, delayMs: 100 },
            },
          ],
        },
      ],
      { paddingY: '76px', bottomDivider }
    );
  }

  // dark-gradient or editorial-light
  return makeSection(
    `Hero — ${bp.brand}`,
    isLight ? { color: bp.pageBg || '#fffbeb' } : { gradient: bp.heroGradient },
    [
      {
        ...createDefaultBlock('badge'),
        props: { text: bp.heroBadge, align: 'center' },
        styles: {
          base: {
            backgroundColor: isLight ? `${bp.primaryColor}18` : 'rgba(255,255,255,0.16)',
            color: isLight ? bp.primaryColor : '#fef08a',
            fontSize: '13px',
            fontWeight: '700',
            paddingTop: '6px',
            paddingBottom: '6px',
            paddingLeft: '16px',
            paddingRight: '16px',
            borderRadius: '9999px',
          },
        },
      },
      {
        ...createDefaultBlock('heading'),
        props: { text: bp.heroTitle, richHtml: bp.heroRichTitle, level: 'h1' },
        styles: {
          base: {
            fontSize: '46px',
            fontWeight: '800',
            lineHeight: '1.15',
            color: isLight ? '#0f172a' : '#ffffff',
            textAlign: 'center',
            maxWidth: '900px',
            marginLeft: 'auto',
            marginRight: 'auto',
          },
          mobile: { fontSize: '29px' },
        },
        animation: { entrance: 'fade-up', durationMs: 600, delayMs: 0 },
      },
      {
        ...createDefaultBlock('text'),
        props: { text: bp.heroSubtitle },
        styles: {
          base: {
            fontSize: '17px',
            lineHeight: '1.65',
            color: isLight ? '#475569' : '#e2e8f0',
            textAlign: 'center',
            maxWidth: '720px',
            marginLeft: 'auto',
            marginRight: 'auto',
          },
          mobile: { fontSize: '15px' },
        },
      },
      {
        ...createDefaultBlock('button'),
        props: { label: bp.heroCta, href: '#register', actionType: 'scroll', align: 'center' },
        styles: {
          base: {
            backgroundColor: isLight ? bp.primaryColor : bp.secondaryColor,
            color: isLight ? '#ffffff' : '#0f172a',
            fontSize: '16px',
            fontWeight: '800',
            paddingTop: '16px',
            paddingBottom: '16px',
            paddingLeft: '34px',
            paddingRight: '34px',
            borderRadius: '14px',
            boxShadow: '0 16px 32px -8px rgba(0,0,0,0.35)',
          },
        },
        animation: { entrance: 'zoom-in', attention: 'shine', durationMs: 550, delayMs: 160 },
      },
      {
        ...createDefaultBlock('image'),
        props: { src: bp.heroImage, alt: bp.title },
        styles: {
          base: {
            width: '100%',
            maxWidth: '940px',
            height: '430px',
            objectFit: 'cover',
            borderRadius: '22px',
            marginLeft: 'auto',
            marginRight: 'auto',
            marginTop: '14px',
            boxShadow: '0 28px 56px -16px rgba(0,0,0,0.35)',
          },
          mobile: { height: '240px' },
        },
        animation: { entrance: 'fade-up', durationMs: 700, delayMs: 180 },
      },
    ],
    { paddingY: '82px', bottomDivider }
  );
}

export function synthesizeTemplatePage(bp: TemplateBlueprint, customName?: string): PageDocument {
  if (bp.architecture) {
    return synthesizeArchitecturalPage(bp, customName);
  }
  const now = new Date().toISOString();
  const name = customName?.trim() || bp.title;
  const pageBg = bp.pageBg || '#ffffff';
  const theme: ThemeConfig = {
    ...DEFAULT_THEME,
    primaryColor: bp.primaryColor,
    secondaryColor: bp.secondaryColor,
    backgroundColor: pageBg,
    fontFamily: bp.fontFamily,
  };

  const root: BlockNode[] = [];

  // 1. Navbar
  const nav = createDefaultBlock('navbar');
  const darkNav = bp.heroLayout === 'dark-gradient' || bp.heroLayout === 'freeform-sticker';
  nav.props.brand = bp.brand;
  nav.props.links = bp.navLinks;
  nav.props.ctaLabel = bp.heroCta.replace(/\s*→$/, '').slice(0, 22);
  nav.props.ctaHref = '#register';
  if (darkNav) {
    nav.styles.base.backgroundColor = '#0f172a';
    nav.styles.base.color = '#f8fafc';
    nav.styles.base.borderColor = '#1e293b';
  }
  root.push(nav);

  // 2. Hero
  root.push(buildHeroFromBlueprint(bp));

  // 3. Optional Scarcity Bar
  if (bp.scarcity) {
    const pb = createDefaultBlock('progress-bar');
    pb.props.label = bp.scarcity.label;
    pb.props.current = bp.scarcity.current;
    pb.props.total = bp.scarcity.total;
    pb.props.barColor = bp.scarcity.color || bp.primaryColor;
    root.push(makeSection('Thanh Khan Hiếm', { color: '#fff1f2' }, [pb], { paddingY: '28px' }));
  }

  // 4. Stats KPI
  const statsBlock = createDefaultBlock('stats');
  statsBlock.props.items = bp.stats;
  root.push(makeSection('Chỉ số nổi bật', { color: pageBg }, [statsBlock], { paddingY: '42px' }));

  // 5. Features 3-Col
  const featureCards: BlockNode[] = bp.features.map((f) => ({
    ...createDefaultBlock('icon-box'),
    props: { icon: f.icon, title: f.title, description: f.description },
  }));
  root.push(
    makeSection(
      'Lợi ích nổi bật',
      { color: '#f8fafc' },
      [
        { ...createDefaultBlock('heading'), props: { text: bp.featuresHeading, level: 'h2' } },
        {
          id: createNodeId('columns'),
          type: 'columns',
          name: 'Lưới 3 Lợi Ích',
          props: { columns: 3 },
          styles: {
            base: { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '22px' },
            tablet: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
            mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
          },
          children: featureCards,
        },
      ],
      { anchorId: 'features' }
    )
  );

  // 6. Optional Before/After
  if (bp.beforeAfter) {
    const ba = createDefaultBlock('before-after');
    ba.props.beforeImage = bp.beforeAfter.beforeImg;
    ba.props.afterImage = bp.beforeAfter.afterImg;
    ba.props.beforeLabel = bp.beforeAfter.beforeLabel;
    ba.props.afterLabel = bp.beforeAfter.afterLabel;
    root.push(
      makeSection('So sánh Trước / Sau', { color: pageBg }, [
        { ...createDefaultBlock('heading'), props: { text: bp.beforeAfter.heading, level: 'h2' } },
        ba,
      ])
    );
  }

  // 7. Optional Video Reels
  if (bp.videoReels) {
    const vr = createDefaultBlock('video-reels');
    vr.props.items = bp.videoReels.items;
    root.push(
      makeSection('Video Reels Thực Tế', { color: '#0f172a' }, [
        {
          ...createDefaultBlock('heading'),
          props: { text: bp.videoReels.heading, level: 'h2' },
          styles: { base: { fontSize: '34px', fontWeight: '800', color: '#ffffff', textAlign: 'center' } },
        },
        vr,
      ])
    );
  }

  // 8. Optional Gallery
  if (bp.gallery) {
    const gal = createDefaultBlock('gallery');
    gal.props.images = bp.gallery.images;
    root.push(
      makeSection('Thư viện hình ảnh', { color: pageBg }, [
        { ...createDefaultBlock('heading'), props: { text: bp.gallery.heading, level: 'h2' } },
        gal,
      ])
    );
  }

  // 9. Optional Comparison Table
  if (bp.comparison) {
    const cmp = createDefaultBlock('comparison-table');
    cmp.props.usTitle = bp.comparison.usTitle;
    cmp.props.themTitle = bp.comparison.themTitle;
    cmp.props.rows = bp.comparison.rows;
    root.push(
      makeSection('Bảng So Sánh', { color: '#f8fafc' }, [
        { ...createDefaultBlock('heading'), props: { text: bp.comparison.heading, level: 'h2' } },
        cmp,
      ])
    );
  }

  // 10. Optional Timeline
  if (bp.timeline) {
    const tl = createDefaultBlock('timeline');
    tl.props.steps = bp.timeline.steps;
    root.push(
      makeSection('Lộ trình chi tiết', { color: pageBg }, [
        { ...createDefaultBlock('heading'), props: { text: bp.timeline.heading, level: 'h2' } },
        tl,
      ])
    );
  }

  // 11. Optional Tabs
  if (bp.tabs) {
    const tb = createDefaultBlock('tabs');
    tb.props.tabs = bp.tabs.items;
    root.push(
      makeSection('Thông tin chi tiết (Tabs)', { color: '#f8fafc' }, [
        { ...createDefaultBlock('heading'), props: { text: bp.tabs.heading, level: 'h2' } },
        tb,
      ])
    );
  }

  // 12. Optional Pricing 3-Tier
  if (bp.pricing) {
    const tierNodes: BlockNode[] = bp.pricing.tiers.map((t) => {
      const feat = Boolean(t.featured);
      return {
        id: createNodeId('container'),
        type: 'container',
        name: `Gói ${t.name}`,
        props: {},
        styles: {
          base: {
            backgroundColor: feat ? '#0f172a' : '#ffffff',
            borderWidth: feat ? '2px' : '1px',
            borderStyle: 'solid',
            borderColor: feat ? bp.primaryColor : '#e2e8f0',
            borderRadius: '20px',
            paddingTop: '30px',
            paddingBottom: '30px',
            paddingLeft: '24px',
            paddingRight: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            boxShadow: feat ? `0 22px 44px -12px ${bp.primaryColor}55` : '0 4px 12px rgba(15,23,42,0.05)',
          },
        },
        children: [
          {
            ...createDefaultBlock('badge'),
            props: { text: feat ? `🔥 ${t.name}` : t.name, align: 'left' },
            styles: {
              base: {
                backgroundColor: feat ? `${bp.primaryColor}33` : '#f1f5f9',
                color: feat ? '#fde68a' : '#334155',
                fontSize: '12px',
                fontWeight: '700',
                paddingTop: '5px',
                paddingBottom: '5px',
                paddingLeft: '12px',
                paddingRight: '12px',
                borderRadius: '9999px',
              },
            },
          },
          {
            ...createDefaultBlock('heading'),
            props: { text: t.price, level: 'h3' },
            styles: {
              base: { fontSize: '32px', fontWeight: '800', color: feat ? '#ffffff' : '#0f172a', textAlign: 'left' },
            },
          },
          {
            ...createDefaultBlock('text'),
            props: { text: t.desc },
            styles: {
              base: { fontSize: '14px', lineHeight: '1.6', color: feat ? '#cbd5e1' : '#64748b', textAlign: 'left' },
            },
          },
          {
            ...createDefaultBlock('button'),
            props: { label: t.cta || `Chọn ${t.name}`, href: '#register', actionType: 'scroll', align: 'left' },
            styles: {
              base: {
                backgroundColor: feat ? bp.primaryColor : '#0f172a',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: '700',
                paddingTop: '12px',
                paddingBottom: '12px',
                paddingLeft: '20px',
                paddingRight: '20px',
                borderRadius: '10px',
                width: '100%',
              },
            },
          },
        ],
      };
    });

    root.push(
      makeSection(
        'Bảng giá & Gói dịch vụ',
        { color: '#f8fafc' },
        [
          { ...createDefaultBlock('heading'), props: { text: bp.pricing.heading, level: 'h2' } },
          {
            id: createNodeId('columns'),
            type: 'columns',
            name: 'Lưới bảng giá',
            props: { columns: tierNodes.length },
            styles: {
              base: {
                width: '100%',
                display: 'grid',
                gridTemplateColumns: `repeat(${tierNodes.length}, minmax(0, 1fr))`,
                gap: '22px',
              },
              tablet: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
              mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
            },
            children: tierNodes,
          },
        ],
        { anchorId: 'pricing' }
      )
    );
  }

  // 13. Optional Lucky Spin
  if (bp.luckySpin) {
    const spin = createDefaultBlock('lucky-spin');
    spin.props.subtitle = bp.luckySpin.subtitle;
    spin.props.prizes = bp.luckySpin.prizes;
    root.push(
      makeSection('Vòng Quay May Mắn', { gradient: bp.heroGradient }, [
        {
          ...createDefaultBlock('heading'),
          props: { text: bp.luckySpin.heading, level: 'h2' },
          styles: { base: { fontSize: '34px', fontWeight: '800', color: '#ffffff', textAlign: 'center' } },
        },
        spin,
      ])
    );
  }

  // 14. Shopee Reviews OR Testimonials
  if (bp.shopeeReviews) {
    const sr = createDefaultBlock('shopee-reviews');
    sr.props.averageRating = bp.shopeeReviews.avg;
    sr.props.totalReviews = bp.shopeeReviews.total;
    sr.props.reviews = bp.shopeeReviews.items.map((it) => ({
      author: it.author,
      rating: 5,
      variant: it.variant,
      comment: it.comment,
      date: it.date,
      images: it.img ? [it.img] : [],
    }));
    root.push(
      makeSection('Đánh giá thực tế', { color: pageBg }, [
        { ...createDefaultBlock('heading'), props: { text: bp.shopeeReviews.heading, level: 'h2' } },
        sr,
      ])
    );
  } else if (bp.testimonials) {
    const cards = bp.testimonials.items.map((t) => ({
      ...createDefaultBlock('testimonial'),
      props: { quote: t.quote, author: t.author, role: t.role, avatar: t.avatar, rating: 5 },
    }));
    root.push(
      makeSection('Đánh giá khách hàng', { color: pageBg }, [
        { ...createDefaultBlock('heading'), props: { text: bp.testimonials.heading, level: 'h2' } },
        {
          id: createNodeId('columns'),
          type: 'columns',
          name: 'Testimonials Grid',
          props: { columns: 3 },
          styles: {
            base: { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px' },
            mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
          },
          children: cards,
        },
      ])
    );
  }

  // 15. FAQ Accordion
  const faqBlock = createDefaultBlock('accordion');
  faqBlock.props.items = bp.faqs;
  root.push(
    makeSection(
      'Câu hỏi thường gặp',
      { color: '#f8fafc' },
      [{ ...createDefaultBlock('heading'), props: { text: 'Giải đáp thắc mắc nhanh', level: 'h2' } }, faqBlock],
      { anchorId: 'faq' }
    )
  );

  // 16. Lead / Order Form
  const formBlock = createDefaultBlock('form');
  formBlock.props.title = bp.form.heading;
  formBlock.props.subtitle = bp.form.subtitle;
  formBlock.props.submitText = bp.form.submitText;
  formBlock.props.successMessage = bp.form.successMessage;
  formBlock.props.fields = bp.form.fields;

  const formChildren: BlockNode[] = [];
  if (bp.form.showCountdown) {
    formChildren.push(createDefaultBlock('countdown'));
  }
  formChildren.push(formBlock);

  root.push(
    makeSection(
      'Đăng ký / Đặt hàng',
      { gradient: `linear-gradient(180deg, ${bp.primaryColor}14 0%, #ffffff 100%)` },
      formChildren,
      { anchorId: 'register' }
    )
  );

  // 17. Footer
  root.push({
    id: createNodeId('section'),
    type: 'section',
    name: 'Footer',
    props: { tag: 'footer' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '36px',
        paddingBottom: '36px',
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
        ...createDefaultBlock('text'),
        props: { text: bp.footerText },
        styles: { base: { fontSize: '13px', color: '#94a3b8', textAlign: 'center' } },
      },
    ],
  });

  return {
    id: createNodeId('page'),
    name,
    slug: slugify(name),
    status: 'draft',
    meta: {
      title: `${bp.brand} — ${bp.title}`,
      description: bp.heroSubtitle,
      ogImage: bp.heroImage,
      schemaType: bp.category === 'education' ? 'Course' : bp.category === 'b2b' ? 'SoftwareApplication' : 'Product',
    },
    theme,
    root,
    createdAt: now,
    updatedAt: now,
  };
}
