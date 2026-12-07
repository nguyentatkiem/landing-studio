import { createNodeId, slugify } from './tree';
import type { BlockNode, PageDocument, ShapeDividerType, ThemeConfig } from './types';
import { createDefaultBlock, DEFAULT_THEME } from './templates';
import type { SurfacePalette, TemplateArchitectureId, TemplateBlueprint } from './templateBlueprints';

/**
 * 10 Completely Distinct Visual & Structural Architectures for LandingStudio Phase 18.
 * Each architecture enforces:
 *   - Unique visual surface palette (dark obsidian, warm ivory editorial, botanical earth, clinical mint/ice,
 *     high-contrast swiss, vibrant flash commerce, terracotta hospitality, matrix cyber, sport arena, academic cohort)
 *   - Unique 12-to-13-section structural sequence (NO two architectures share the same section order!)
 *   - Full utilization of all 37 LandingStudio blocks (marquee-ticker, product-showcase, vn-checkout,
 *     quiz-funnel, order-bump, pricing-toggle, google-map, before-after, lucky-spin, shopee-reviews,
 *     video-reels, comparison-table, timeline, tabs, progress-bar, sticker, logo-cloud, countdown, form)
 */

export const DEFAULT_PALETTE_BY_ARCH: Record<TemplateArchitectureId, SurfacePalette> = {
  'ecom-direct-checkout': {
    pageBg: '#fffdfb',
    altBg: '#fff5ee',
    cardBg: '#ffffff',
    cardBorder: '#fed7aa',
    darkBandBg: '#1c1917',
    textColor: '#1c1917',
    mutedColor: '#57534e',
    accentSoftBg: '#ffedd5',
    isDark: false,
    radius: '18px',
    borderWidth: '1px',
    navbarStyle: 'light',
  },
  'luxury-editorial-serif': {
    pageBg: '#faf7f2',
    altBg: '#f3ede2',
    cardBg: '#fffdf9',
    cardBorder: '#dfd3c3',
    darkBandBg: '#141210',
    textColor: '#1c1917',
    mutedColor: '#6b635b',
    accentSoftBg: '#efe5d6',
    isDark: false,
    radius: '4px',
    borderWidth: '1px',
    navbarStyle: 'light',
  },
  'dark-cyber-saas': {
    pageBg: '#030712',
    altBg: '#0b1120',
    cardBg: '#111827',
    cardBorder: '#1f2937',
    darkBandBg: '#020617',
    textColor: '#f8fafc',
    mutedColor: '#94a3b8',
    accentSoftBg: 'rgba(99,102,241,0.18)',
    isDark: true,
    radius: '16px',
    borderWidth: '1px',
    navbarStyle: 'dark',
  },
  'clinic-trust-medical': {
    pageBg: '#ffffff',
    altBg: '#f0f9ff',
    cardBg: '#ffffff',
    cardBorder: '#bae6fd',
    darkBandBg: '#0c4a6e',
    textColor: '#0f172a',
    mutedColor: '#475569',
    accentSoftBg: '#e0f2fe',
    isDark: false,
    radius: '20px',
    borderWidth: '1px',
    navbarStyle: 'light',
  },
  'fnb-hospitality-warm': {
    pageBg: '#fdf8f3',
    altBg: '#f5ebe0',
    cardBg: '#ffffff',
    cardBorder: '#e6ccb2',
    darkBandBg: '#2b1b12',
    textColor: '#2b1b12',
    mutedColor: '#6f4e37',
    accentSoftBg: '#faedcd',
    isDark: false,
    radius: '16px',
    borderWidth: '1px',
    navbarStyle: 'dark',
  },
  'education-cohort-funnel': {
    pageBg: '#ffffff',
    altBg: '#eef2ff',
    cardBg: '#ffffff',
    cardBorder: '#c7d2fe',
    darkBandBg: '#1e1b4b',
    textColor: '#0f172a',
    mutedColor: '#475569',
    accentSoftBg: '#e0e7ff',
    isDark: false,
    radius: '14px',
    borderWidth: '1px',
    navbarStyle: 'light',
  },
  'b2b-swiss-minimal': {
    pageBg: '#ffffff',
    altBg: '#f4f4f5',
    cardBg: '#ffffff',
    cardBorder: '#18181b',
    darkBandBg: '#09090b',
    textColor: '#09090b',
    mutedColor: '#52525b',
    accentSoftBg: '#e4e4e7',
    isDark: false,
    radius: '6px',
    borderWidth: '2px',
    navbarStyle: 'light',
  },
  'flash-gamified-viral': {
    pageBg: '#fff7ed',
    altBg: '#fef2f2',
    cardBg: '#ffffff',
    cardBorder: '#fecaca',
    darkBandBg: '#450a0a',
    textColor: '#18181b',
    mutedColor: '#52525b',
    accentSoftBg: '#fee2e2',
    isDark: false,
    radius: '20px',
    borderWidth: '2px',
    navbarStyle: 'brand',
  },
  'local-service-geo': {
    pageBg: '#f8fafc',
    altBg: '#eff6ff',
    cardBg: '#ffffff',
    cardBorder: '#bfdbfe',
    darkBandBg: '#172554',
    textColor: '#0f172a',
    mutedColor: '#475569',
    accentSoftBg: '#dbeafe',
    isDark: false,
    radius: '14px',
    borderWidth: '1px',
    navbarStyle: 'light',
  },
  'event-creator-bold': {
    pageBg: '#09090b',
    altBg: '#18181b',
    cardBg: '#18181b',
    cardBorder: '#27272a',
    darkBandBg: '#000000',
    textColor: '#fafafa',
    mutedColor: '#a1a1aa',
    accentSoftBg: 'rgba(249,115,22,0.18)',
    isDark: true,
    radius: '16px',
    borderWidth: '1px',
    navbarStyle: 'dark',
  },
};

function resolvePalette(bp: TemplateBlueprint): SurfacePalette {
  const base = bp.architecture
    ? DEFAULT_PALETTE_BY_ARCH[bp.architecture]
    : DEFAULT_PALETTE_BY_ARCH['b2b-swiss-minimal'];
  return {
    ...base,
    ...(bp.pageBg ? { pageBg: bp.pageBg } : {}),
    ...(bp.surfacePalette || {}),
  };
}

function makeBand(
  name: string,
  bg: { color?: string; gradient?: string },
  children: BlockNode[],
  opts?: {
    anchorId?: string;
    paddingY?: string;
    maxWidth?: string;
    bottomDivider?: { type: ShapeDividerType; color: string; height: number };
    borderBottom?: string;
  }
): BlockNode {
  const py = opts?.paddingY || '48px';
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
        borderWidth: opts?.borderBottom ? '0 0 1px 0' : undefined,
        borderStyle: opts?.borderBottom ? 'solid' : undefined,
        borderColor: opts?.borderBottom,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
      mobile: {
        paddingTop: '32px',
        paddingBottom: '32px',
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
            maxWidth: opts?.maxWidth || '1120px',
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

function makeHeading(text: string, color: string, align: 'left' | 'center' = 'center', size = '30px'): BlockNode {
  return {
    ...createDefaultBlock('heading'),
    props: { text, level: 'h2' },
    styles: {
      base: {
        fontSize: size,
        fontWeight: '800',
        lineHeight: '1.22',
        color,
        textAlign: align,
        letterSpacing: '-0.02em',
      },
      mobile: { fontSize: '22px' },
    },
  };
}

function makeBadge(text: string, bg: string, color: string, align: 'left' | 'center' = 'center'): BlockNode {
  return {
    ...createDefaultBlock('badge'),
    props: { text, align },
    styles: {
      base: {
        backgroundColor: bg,
        color,
        fontSize: '12px',
        fontWeight: '700',
        paddingTop: '6px',
        paddingBottom: '6px',
        paddingLeft: '14px',
        paddingRight: '14px',
        borderRadius: '9999px',
        letterSpacing: '0.03em',
      },
    },
  };
}

/* ==================== REUSABLE ARCHITECTURAL SECTION BUILDERS ==================== */

function secNavbar(bp: TemplateBlueprint, pal: SurfacePalette): BlockNode {
  const nav = createDefaultBlock('navbar');
  nav.props.brand = bp.brand;
  nav.props.links = bp.navLinks;
  nav.props.ctaLabel = bp.heroCta.replace(/\s*→$/, '').slice(0, 22);
  nav.props.ctaHref = '#register';

  if (pal.navbarStyle === 'brand') {
    nav.styles.base.backgroundColor = bp.primaryColor;
    nav.styles.base.color = '#ffffff';
    nav.styles.base.borderColor = 'rgba(255,255,255,0.2)';
  } else if (pal.navbarStyle === 'dark' || pal.isDark) {
    nav.styles.base.backgroundColor = pal.darkBandBg;
    nav.styles.base.color = '#f8fafc';
    nav.styles.base.borderColor = 'rgba(255,255,255,0.12)';
  } else {
    nav.styles.base.backgroundColor = pal.pageBg;
    nav.styles.base.color = pal.textColor;
    nav.styles.base.borderColor = pal.cardBorder;
  }
  return nav;
}

function secMarquee(bp: TemplateBlueprint, pal: SurfacePalette, useBrandBg = false): BlockNode {
  const m = createDefaultBlock('marquee-ticker');
  m.props.items =
    bp.marqueeItems && bp.marqueeItems.length > 0
      ? bp.marqueeItems
      : [
          `⚡ ${bp.brand.toUpperCase()} — CHÍNH HÃNG 100%`,
          `🎁 ${bp.heroBadge}`,
          `⭐ ${bp.stats[0]?.value || '99%'} ${bp.stats[0]?.label || 'KHÁCH HÀNG HÀI LÒNG'}`,
          `🚀 ${bp.stats[1]?.value || '24/7'} ${bp.stats[1]?.label || 'HỖ TRỢ TẬN TÂM'}`,
          `🛡️ CAM KẾT MINH BẠCH & BẢO HÀNH DÀI HẠN`,
        ];
  m.styles.base.backgroundColor = useBrandBg ? bp.primaryColor : pal.darkBandBg;
  m.styles.base.color = '#ffffff';
  return m;
}

function secHero(bp: TemplateBlueprint, pal: SurfacePalette): BlockNode {
  const divider =
    bp.dividerType && bp.dividerType !== 'none'
      ? { type: bp.dividerType, color: pal.pageBg, height: 52 }
      : undefined;

  if (bp.heroLayout === 'freeform-sticker') {
    return {
      id: createNodeId('section'),
      type: 'section',
      name: `Hero Tự Do — ${bp.brand}`,
      props: { tag: 'section', layoutMode: 'freeform', bottomDivider: divider },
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
          ...makeBadge(bp.heroBadge, 'rgba(255,255,255,0.16)', '#fef08a', 'left'),
          freeform: {
            desktop: { x: 44, y: 48, w: 510, h: 32, rotate: 0, zIndex: 4 },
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
            base: { fontSize: '15px', lineHeight: '1.6', color: '#f1f5f9', textAlign: 'left' },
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
              borderRadius: pal.radius || '14px',
              boxShadow: '0 16px 32px -6px rgba(0,0,0,0.4)',
            },
          },
          animation: { entrance: 'zoom-in', attention: 'shine', durationMs: 500, delayMs: 180 },
          freeform: {
            desktop: { x: 44, y: 386, w: 340, h: 52, rotate: 0, zIndex: 6 },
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
              borderRadius: pal.radius || '22px',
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
            text: bp.stickerText || 'HOT',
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
    const isDarkHero = Boolean(pal.isDark);
    const reverseOrder = bp.architecture === 'b2b-swiss-minimal';
    const textCol: BlockNode = {
      id: createNodeId('container'),
      type: 'container',
      name: 'Hero Content',
      props: {},
      styles: { base: { display: 'flex', flexDirection: 'column', gap: '16px' } },
      children: [
        makeBadge(bp.heroBadge, pal.accentSoftBg, bp.primaryColor, 'left'),
        {
          ...createDefaultBlock('heading'),
          props: { text: bp.heroTitle, richHtml: bp.heroRichTitle, level: 'h1' },
          styles: {
            base: {
              fontSize: '42px',
              fontWeight: '800',
              lineHeight: '1.15',
              color: isDarkHero ? '#ffffff' : pal.textColor,
              textAlign: 'left',
              letterSpacing: '-0.025em',
            },
            mobile: { fontSize: '28px' },
          },
          animation: { entrance: 'fade-up', durationMs: 600, delayMs: 0 },
        },
        {
          ...createDefaultBlock('text'),
          props: { text: bp.heroSubtitle },
          styles: {
            base: {
              fontSize: '16px',
              lineHeight: '1.68',
              color: isDarkHero ? '#cbd5e1' : pal.mutedColor,
              textAlign: 'left',
            },
          },
        },
        {
          ...createDefaultBlock('button'),
          props: { label: bp.heroCta, href: '#register', actionType: 'scroll', align: 'left' },
          styles: {
            base: {
              backgroundColor: bp.primaryColor,
              color: '#ffffff',
              fontSize: '15px',
              fontWeight: '700',
              paddingTop: '15px',
              paddingBottom: '15px',
              paddingLeft: '30px',
              paddingRight: '30px',
              borderRadius: pal.radius || '12px',
              boxShadow: `0 14px 28px -8px ${bp.primaryColor}70`,
            },
          },
          animation: { entrance: 'zoom-in', attention: 'shine', durationMs: 500, delayMs: 160 },
        },
      ],
    };

    const imgCol: BlockNode = {
      ...createDefaultBlock('image'),
      props: { src: bp.heroImage, alt: bp.title },
      styles: {
        base: {
          width: '100%',
          height: '380px',
          objectFit: 'cover',
          borderRadius: pal.radius || '20px',
          borderWidth: pal.borderWidth || '1px',
          borderStyle: 'solid',
          borderColor: pal.cardBorder,
          boxShadow: isDarkHero
            ? `0 24px 60px -15px ${bp.primaryColor}45`
            : '0 24px 50px -15px rgba(15,23,42,0.18)',
        },
        mobile: { height: '230px' },
      },
      animation: { entrance: 'fade-left', durationMs: 650, delayMs: 100 },
    };

    return makeBand(
      `Hero Split — ${bp.brand}`,
      isDarkHero ? { gradient: bp.heroGradient } : { color: pal.pageBg },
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
              gap: '36px',
              alignItems: 'center',
            },
            mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))', gap: '24px' },
          },
          children: reverseOrder ? [imgCol, textCol] : [textCol, imgCol],
        },
      ],
      { paddingY: '56px', bottomDivider: divider, borderBottom: pal.isDark ? undefined : pal.cardBorder }
    );
  }

  // editorial-light or dark-gradient
  const isLight = bp.heroLayout === 'editorial-light' && !pal.isDark;
  return makeBand(
    `Hero — ${bp.brand}`,
    isLight ? { color: pal.pageBg } : { gradient: bp.heroGradient },
    [
      makeBadge(
        bp.heroBadge,
        isLight ? pal.accentSoftBg : 'rgba(255,255,255,0.14)',
        isLight ? bp.primaryColor : bp.secondaryColor,
        'center'
      ),
      {
        ...createDefaultBlock('heading'),
        props: { text: bp.heroTitle, richHtml: bp.heroRichTitle, level: 'h1' },
        styles: {
          base: {
            fontSize: '46px',
            fontWeight: '800',
            lineHeight: '1.14',
            color: isLight ? pal.textColor : '#ffffff',
            textAlign: 'center',
            maxWidth: '920px',
            marginLeft: 'auto',
            marginRight: 'auto',
            letterSpacing: '-0.025em',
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
            lineHeight: '1.68',
            color: isLight ? pal.mutedColor : '#e2e8f0',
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
            borderRadius: pal.radius || '14px',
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
            maxWidth: '900px',
            height: '370px',
            objectFit: 'cover',
            borderRadius: pal.radius || '20px',
            borderWidth: pal.borderWidth || '1px',
            borderStyle: 'solid',
            borderColor: isLight ? pal.cardBorder : 'rgba(255,255,255,0.16)',
            marginLeft: 'auto',
            marginRight: 'auto',
            marginTop: '10px',
            boxShadow: '0 24px 48px -16px rgba(0,0,0,0.35)',
          },
          mobile: { height: '220px' },
        },
        animation: { entrance: 'fade-up', durationMs: 700, delayMs: 180 },
      },
    ],
    { paddingY: '58px', bottomDivider: divider }
  );
}

function secLogoCloud(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const lc = createDefaultBlock('logo-cloud');
  lc.props.title = bp.logoCloud?.heading || `Được tin dùng & báo chí nhắc tên cùng ${bp.brand}`;
  lc.props.logos =
    bp.logoCloud?.logos || ['VnExpress', 'CafeF', 'Forbes VN', 'VTV1', 'TikTok Shop Mall', 'Zalo OA Verified'];
  lc.styles.base.color = pal.isDark ? '#cbd5e1' : pal.mutedColor;
  return makeBand('Đối tác & Chứng nhận', { color: bgColor }, [lc], { paddingY: '28px' });
}

function secScarcity(bp: TemplateBlueprint, pal: SurfacePalette, withCountdown = false): BlockNode {
  const pb = createDefaultBlock('progress-bar');
  pb.props.label =
    bp.scarcity?.label || `🔥 Đã có 44/50 suất ưu đãi ${bp.brand} được giữ hôm nay — Chỉ còn 6 suất cuối!`;
  pb.props.current = bp.scarcity?.current ?? 44;
  pb.props.total = bp.scarcity?.total ?? 50;
  pb.props.barColor = bp.scarcity?.color || bp.primaryColor;
  pb.styles.base.backgroundColor = pal.cardBg;
  pb.styles.base.borderColor = bp.primaryColor;
  pb.styles.base.borderRadius = pal.radius || '14px';

  const children: BlockNode[] = [pb];
  if (withCountdown) {
    const cd = createDefaultBlock('countdown');
    cd.props.label = '⏰ Ưu đãi kết thúc sau:';
    cd.styles.base.backgroundColor = pal.darkBandBg;
    cd.styles.base.borderRadius = pal.radius || '14px';
    children.unshift(cd);
  }
  return makeBand('Thanh Khan Hiếm & Ưu Đãi', { color: pal.altBg }, children, { paddingY: '24px' });
}

function secStats(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const st = createDefaultBlock('stats');
  st.props.items = bp.stats;
  st.styles.base.backgroundColor = pal.darkBandBg;
  st.styles.base.color = '#ffffff';
  st.styles.base.borderRadius = pal.radius || '20px';
  st.styles.base.paddingTop = '28px';
  st.styles.base.paddingBottom = '28px';
  st.styles.base.borderWidth = pal.isDark ? '1px' : undefined;
  st.styles.base.borderStyle = pal.isDark ? 'solid' : undefined;
  st.styles.base.borderColor = pal.isDark ? `${bp.primaryColor}55` : undefined;
  return makeBand('Con số chứng minh', { color: bgColor }, [st], { paddingY: '32px' });
}

function secFeatures(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const cards: BlockNode[] = bp.features.map((f) => {
    const card = createDefaultBlock('icon-box');
    card.props = { icon: f.icon, title: f.title, description: f.description };
    card.styles.base.backgroundColor = pal.cardBg;
    card.styles.base.borderColor = pal.cardBorder;
    card.styles.base.borderWidth = pal.borderWidth || '1px';
    card.styles.base.borderRadius = pal.radius || '16px';
    card.styles.base.color = pal.textColor;
    return card;
  });

  return makeBand(
    'Giá trị cốt lõi',
    { color: bgColor },
    [
      makeBadge(`✨ TẠI SAO CHỌN ${bp.brand.toUpperCase()}`, pal.accentSoftBg, bp.primaryColor),
      makeHeading(bp.featuresHeading, pal.textColor),
      {
        id: createNodeId('columns'),
        type: 'columns',
        name: 'Lưới 3 Đặc Điểm',
        props: { columns: 3 },
        styles: {
          base: { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '22px' },
          tablet: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
          mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
        },
        children: cards,
      },
    ],
    { anchorId: 'features' }
  );
}

function secProductShowcase(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const ps = createDefaultBlock('product-showcase');
  if (bp.productShowcase) {
    ps.props = { ...ps.props, ...bp.productShowcase };
  } else {
    ps.props.badge = `🔥 ${bp.badge.toUpperCase()}`;
    ps.props.title = bp.title;
    ps.props.images = [
      bp.heroImage,
      ...(bp.gallery?.images.slice(0, 2).map((i) => i.src) || [bp.heroImage]),
    ];
    ps.props.ctaText = bp.heroCta.replace(/\s*→$/, '');
  }
  ps.styles.base.backgroundColor = pal.isDark ? '#ffffff' : pal.cardBg;
  ps.styles.base.borderColor = pal.cardBorder;
  ps.styles.base.borderRadius = pal.radius || '20px';
  return makeBand(
    'Trưng bày sản phẩm & Biến thể',
    { color: bgColor },
    [makeHeading(`Chọn phiên bản ${bp.brand} phù hợp nhất`, pal.textColor), ps],
    { anchorId: 'product' }
  );
}

function secBeforeAfter(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const ba = createDefaultBlock('before-after');
  ba.styles.base.height = '350px';
  ba.styles.mobile = { height: '230px' };
  if (bp.beforeAfter) {
    ba.props.beforeImage = bp.beforeAfter.beforeImg;
    ba.props.afterImage = bp.beforeAfter.afterImg;
    ba.props.beforeLabel = bp.beforeAfter.beforeLabel;
    ba.props.afterLabel = bp.beforeAfter.afterLabel;
  } else {
    ba.props.beforeImage = bp.heroImage;
    ba.props.afterImage = bp.gallery?.images[0]?.src || bp.heroImage;
    ba.props.beforeLabel = 'TRƯỚC KHI SỬ DỤNG';
    ba.props.afterLabel = 'SAU KHI TRẢI NGHIỆM';
  }
  return makeBand('So sánh Trước / Sau', { color: bgColor }, [
    makeBadge('🔍 KIỂM CHỨNG THỰC TẾ', pal.accentSoftBg, bp.primaryColor),
    makeHeading(bp.beforeAfter?.heading || `Kéo thanh trượt xem khác biệt cùng ${bp.brand}`, pal.textColor),
    ba,
  ]);
}

function secVideoReels(bp: TemplateBlueprint, pal: SurfacePalette): BlockNode {
  const vr = createDefaultBlock('video-reels');
  if (bp.videoReels) {
    vr.props.items = bp.videoReels.items;
  } else {
    vr.props.items = [
      { title: `Trải nghiệm thực tế ${bp.brand}`, author: '@review.chuan', views: '186K', poster: bp.heroImage },
      {
        title: 'Đánh giá chi tiết sau 14 ngày dùng',
        author: '@koc.vietnam',
        views: '124K',
        poster: bp.gallery?.images[0]?.src || bp.heroImage,
      },
      {
        title: 'So sánh trực tiếp với hàng thị trường',
        author: '@expert.check',
        views: '98.4K',
        poster: bp.gallery?.images[1]?.src || bp.heroImage,
      },
    ];
  }
  return makeBand('Video Reels 9:16', { color: pal.darkBandBg }, [
    makeBadge('🎬 VIDEO THỰC TẾ 9:16', 'rgba(255,255,255,0.14)', bp.secondaryColor),
    makeHeading(bp.videoReels?.heading || `Video khách hàng review thực tế ${bp.brand}`, '#ffffff'),
    vr,
  ]);
}

function secGallery(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const gal = createDefaultBlock('gallery');
  if (bp.gallery) {
    gal.props.images = bp.gallery.images;
  } else {
    gal.props.images = [
      { src: bp.heroImage, caption: `${bp.brand} — Hình ảnh thực tế 01` },
      { src: bp.heroImage, caption: `${bp.brand} — Hình ảnh thực tế 02` },
      { src: bp.heroImage, caption: `${bp.brand} — Hình ảnh thực tế 03` },
    ];
  }
  return makeBand('Thư viện hình ảnh thực tế', { color: bgColor }, [
    makeHeading(bp.gallery?.heading || `Hình ảnh thực tế tại ${bp.brand}`, pal.textColor),
    gal,
  ]);
}

function secComparison(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const cmp = createDefaultBlock('comparison-table');
  if (bp.comparison) {
    cmp.props.usTitle = bp.comparison.usTitle;
    cmp.props.themTitle = bp.comparison.themTitle;
    cmp.props.rows = bp.comparison.rows;
  } else {
    cmp.props.usTitle = bp.brand;
    cmp.props.themTitle = 'Giải pháp thông thường';
  }
  cmp.styles.base.borderRadius = pal.radius || '18px';
  cmp.styles.base.borderColor = pal.cardBorder;
  return makeBand('Bảng So Sánh Vượt Trội', { color: bgColor }, [
    makeHeading(bp.comparison?.heading || `So sánh ${bp.brand} với thị trường`, pal.textColor),
    cmp,
  ]);
}

function secTimeline(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const tl = createDefaultBlock('timeline');
  if (bp.timeline) {
    tl.props.steps = bp.timeline.steps;
  }
  return makeBand('Quy trình / Lộ trình 4 bước', { color: bgColor }, [
    makeBadge('📍 LỘ TRÌNH MINH BẠCH', pal.accentSoftBg, bp.primaryColor),
    makeHeading(bp.timeline?.heading || `Quy trình 4 bước chuẩn mực tại ${bp.brand}`, pal.textColor),
    tl,
  ]);
}

function secTabs(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const tb = createDefaultBlock('tabs');
  if (bp.tabs) {
    tb.props.tabs = bp.tabs.items;
  }
  tb.styles.base.borderRadius = pal.radius || '18px';
  tb.styles.base.borderColor = pal.cardBorder;
  return makeBand('Thông tin chi tiết (Tabs)', { color: bgColor }, [
    makeHeading(bp.tabs?.heading || `Chi tiết thông số & chính sách ${bp.brand}`, pal.textColor),
    tb,
  ]);
}

function secPricingToggle(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const pt = createDefaultBlock('pricing-toggle');
  if (bp.pricingToggle) {
    pt.props.yearlyDiscountLabel = bp.pricingToggle.yearlyDiscountLabel;
    pt.props.plans = bp.pricingToggle.plans;
  }
  return makeBand(
    'Bảng giá linh hoạt Tháng/Năm',
    { color: bgColor },
    [
      makeBadge('💎 BẢNG GIÁ MINH BẠCH', pal.accentSoftBg, bp.primaryColor),
      makeHeading(bp.pricingToggle?.heading || bp.pricing?.heading || 'Chọn gói phù hợp nhu cầu', pal.textColor),
      pt,
    ],
    { anchorId: 'pricing' }
  );
}

function secPricingTiers(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const tiers = bp.pricing?.tiers || [
    { name: 'Gói Tiêu Chuẩn', price: '1.990.000đ', desc: 'Đầy đủ hạng mục cốt lõi, bảo hành chính hãng 12 tháng.' },
    {
      name: 'Gói Bán Chạy Nhất',
      price: '3.490.000đ',
      desc: 'Tối ưu nhất về chi phí & quyền lợi ưu tiên, tặng quà độc quyền.',
      featured: true,
      cta: 'Chọn gói phổ biến',
    },
    { name: 'Gói VIP Trọn Gói', price: '6.900.000đ', desc: 'Chăm sóc 1-1 riêng biệt & bảo hành VIP trọn đời.' },
  ];

  const tierNodes: BlockNode[] = tiers.map((t) => {
    const feat = Boolean(t.featured);
    return {
      id: createNodeId('container'),
      type: 'container',
      name: `Gói ${t.name}`,
      props: {},
      styles: {
        base: {
          backgroundColor: feat ? pal.darkBandBg : pal.cardBg,
          borderWidth: feat ? '2px' : pal.borderWidth || '1px',
          borderStyle: 'solid',
          borderColor: feat ? bp.primaryColor : pal.cardBorder,
          borderRadius: pal.radius || '18px',
          paddingTop: '30px',
          paddingBottom: '30px',
          paddingLeft: '24px',
          paddingRight: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          boxShadow: feat ? `0 22px 44px -12px ${bp.primaryColor}55` : '0 4px 14px rgba(15,23,42,0.06)',
        },
      },
      children: [
        makeBadge(
          feat ? `🔥 ${t.name}` : t.name,
          feat ? `${bp.primaryColor}33` : pal.accentSoftBg,
          feat ? bp.secondaryColor : bp.primaryColor,
          'left'
        ),
        {
          ...createDefaultBlock('heading'),
          props: { text: t.price, level: 'h3' },
          styles: {
            base: { fontSize: '30px', fontWeight: '800', color: feat ? '#ffffff' : pal.textColor, textAlign: 'left' },
          },
        },
        {
          ...createDefaultBlock('text'),
          props: { text: t.desc },
          styles: {
            base: { fontSize: '14px', lineHeight: '1.6', color: feat ? '#cbd5e1' : pal.mutedColor, textAlign: 'left' },
          },
        },
        {
          ...createDefaultBlock('button'),
          props: { label: t.cta || `Chọn ${t.name}`, href: '#register', actionType: 'scroll', align: 'left' },
          styles: {
            base: {
              backgroundColor: feat ? bp.primaryColor : pal.darkBandBg,
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '700',
              paddingTop: '12px',
              paddingBottom: '12px',
              paddingLeft: '20px',
              paddingRight: '20px',
              borderRadius: pal.radius || '10px',
              width: '100%',
            },
          },
        },
      ],
    };
  });

  return makeBand(
    'Bảng giá & Gói dịch vụ',
    { color: bgColor },
    [
      makeHeading(bp.pricing?.heading || `Bảng giá ưu đãi tại ${bp.brand}`, pal.textColor),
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
  );
}

function secOrderBump(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const ob = createDefaultBlock('order-bump');
  if (bp.orderBump) {
    ob.props = { ...ob.props, ...bp.orderBump };
  }
  ob.styles.base.borderColor = bp.primaryColor;
  ob.styles.base.borderRadius = pal.radius || '18px';
  return makeBand('Ưu đãi mua kèm (Order Bump)', { color: bgColor }, [ob], { paddingY: '52px' });
}

function secLuckySpin(bp: TemplateBlueprint): BlockNode {
  const spin = createDefaultBlock('lucky-spin');
  if (bp.luckySpin) {
    spin.props.subtitle = bp.luckySpin.subtitle;
    spin.props.prizes = bp.luckySpin.prizes;
  }
  return makeBand('Vòng Quay May Mắn', { gradient: bp.heroGradient }, [
    makeHeading(bp.luckySpin?.heading || `🎰 Quay Trúng Quà Độc Quyền Từ ${bp.brand}`, '#ffffff'),
    spin,
  ]);
}

function secShopeeReviews(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const sr = createDefaultBlock('shopee-reviews');
  if (bp.shopeeReviews) {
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
  }
  sr.styles.base.borderRadius = pal.radius || '18px';
  return makeBand('Đánh giá thực tế 4.9★', { color: bgColor }, [
    makeHeading(bp.shopeeReviews?.heading || `Hàng nghìn khách hàng đánh giá 5★ cho ${bp.brand}`, pal.textColor),
    sr,
  ]);
}

function secTestimonials(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const items = bp.testimonials?.items || [
    {
      quote: `Chất lượng vượt xa kỳ vọng. Đội ngũ ${bp.brand} tư vấn cực kỳ tận tâm và minh bạch từ đầu đến cuối.`,
      author: 'Nguyễn Minh Quân',
      role: 'Khách hàng xác thực',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    },
    {
      quote: 'Trải nghiệm mượt mà, đúng cam kết thời gian và chất lượng. Chắc chắn sẽ giới thiệu cho người thân và đối tác!',
      author: 'Trần Thảo Vy',
      role: 'Khách hàng VIP',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    },
    {
      quote: 'Rất ấn tượng với dịch vụ hậu mãi & bảo hành rõ ràng. Đáng đồng tiền bát gạo từng chi tiết nhỏ.',
      author: 'Lê Hoàng Nam',
      role: 'Doanh nhân TP.HCM',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    },
  ];
  const cards = items.map((t) => {
    const node = createDefaultBlock('testimonial');
    node.props = { quote: t.quote, author: t.author, role: t.role, avatar: t.avatar, rating: 5 };
    node.styles.base.backgroundColor = pal.cardBg;
    node.styles.base.borderColor = pal.cardBorder;
    node.styles.base.borderWidth = pal.borderWidth || '1px';
    node.styles.base.borderRadius = pal.radius || '16px';
    node.styles.base.color = pal.textColor;
    return node;
  });

  return makeBand('Đánh giá khách hàng', { color: bgColor }, [
    makeHeading(bp.testimonials?.heading || `Khách hàng nói gì về ${bp.brand}`, pal.textColor),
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
  ]);
}

function secQuizFunnel(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const qf = createDefaultBlock('quiz-funnel');
  if (bp.quizFunnel) {
    qf.props = { ...qf.props, ...bp.quizFunnel };
  }
  qf.styles.base.borderRadius = pal.radius || '18px';
  qf.styles.base.borderColor = bp.primaryColor;
  return makeBand('Khảo sát sàng lọc (Quiz Funnel)', { color: bgColor }, [qf], { paddingY: '58px' });
}

function secGoogleMap(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const gm = createDefaultBlock('google-map');
  if (bp.googleMap) {
    gm.props = { ...gm.props, ...bp.googleMap };
  } else {
    gm.props.title = `Địa chỉ trụ sở & Showroom ${bp.brand}`;
  }
  gm.styles.base.borderRadius = pal.radius || '18px';
  gm.styles.base.borderColor = pal.cardBorder;
  return makeBand('Bản đồ & Showroom', { color: bgColor }, [gm], { paddingY: '56px' });
}

function secFaq(bp: TemplateBlueprint, pal: SurfacePalette, bgColor: string): BlockNode {
  const acc = createDefaultBlock('accordion');
  acc.props.items = bp.faqs;
  return makeBand(
    'Câu hỏi thường gặp',
    { color: bgColor },
    [makeHeading('Giải đáp mọi thắc mắc trước khi đăng ký', pal.textColor), acc],
    { anchorId: 'faq' }
  );
}

function secVnCheckout(bp: TemplateBlueprint, pal: SurfacePalette): BlockNode {
  const vn = createDefaultBlock('vn-checkout');
  if (bp.vnCheckout) {
    vn.props = { ...vn.props, ...bp.vnCheckout };
  } else {
    vn.props.heading = bp.form.heading;
    vn.props.subtitle = bp.form.subtitle;
    vn.props.submitText = bp.form.submitText;
  }
  vn.styles.base.borderRadius = pal.radius || '20px';
  vn.styles.base.borderColor = bp.primaryColor;
  return makeBand(
    'Đặt hàng nhanh (COD / VietQR)',
    { gradient: `linear-gradient(180deg, ${bp.primaryColor}18 0%, ${pal.pageBg} 100%)` },
    [vn],
    { anchorId: 'register' }
  );
}

function secLeadForm(bp: TemplateBlueprint, pal: SurfacePalette): BlockNode {
  const formBlock = createDefaultBlock('form');
  formBlock.props.title = bp.form.heading;
  formBlock.props.subtitle = bp.form.subtitle;
  formBlock.props.submitText = bp.form.submitText;
  formBlock.props.successMessage = bp.form.successMessage;
  formBlock.props.fields = bp.form.fields;
  formBlock.styles.base.borderRadius = pal.radius || '18px';

  const children: BlockNode[] = [];
  if (bp.form.showCountdown) {
    const cd = createDefaultBlock('countdown');
    cd.styles.base.backgroundColor = pal.darkBandBg;
    children.push(cd);
  }
  children.push(formBlock);

  return makeBand(
    'Đăng ký / Đặt lịch ngay',
    pal.isDark
      ? { gradient: bp.heroGradient }
      : { gradient: `linear-gradient(180deg, ${bp.primaryColor}14 0%, ${pal.altBg} 100%)` },
    children,
    { anchorId: 'register' }
  );
}

function secFooter(bp: TemplateBlueprint, pal: SurfacePalette): BlockNode {
  return {
    id: createNodeId('section'),
    type: 'section',
    name: 'Footer',
    props: { tag: 'footer' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '40px',
        paddingBottom: '40px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: pal.darkBandBg,
        borderWidth: '1px 0 0 0',
        borderStyle: 'solid',
        borderColor: 'rgba(255,255,255,0.1)',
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
  };
}

/* ==================== 10 DISTINCT 12-SECTION ARCHITECTURAL SYNTHESIZER ==================== */

export function synthesizeArchitecturalPage(bp: TemplateBlueprint, customName?: string): PageDocument {
  const now = new Date().toISOString();
  const name = customName?.trim() || bp.title;
  const pal = resolvePalette(bp);
  const arch: TemplateArchitectureId = bp.architecture || 'b2b-swiss-minimal';

  const theme: ThemeConfig = {
    ...DEFAULT_THEME,
    primaryColor: bp.primaryColor,
    secondaryColor: bp.secondaryColor,
    backgroundColor: pal.pageBg,
    textColor: pal.textColor,
    fontFamily: bp.fontFamily,
  };

  let root: BlockNode[] = [];

  switch (arch) {
    // 1. E-COM DIRECT CHECKOUT (13 sections: Marquee → Nav → Hero → Scarcity → Product Showcase → Features → Video Reels → Comparison/BeforeAfter → Order Bump → Shopee Reviews → FAQ → VN Checkout → Footer)
    case 'ecom-direct-checkout':
      root = [
        secMarquee(bp, pal, true),
        secNavbar(bp, pal),
        secHero(bp, pal),
        secScarcity(bp, pal, false),
        secProductShowcase(bp, pal, pal.pageBg),
        secFeatures(bp, pal, pal.altBg),
        secVideoReels(bp, pal),
        bp.beforeAfter ? secBeforeAfter(bp, pal, pal.pageBg) : secComparison(bp, pal, pal.pageBg),
        secOrderBump(bp, pal, pal.altBg),
        secShopeeReviews(bp, pal, pal.pageBg),
        secFaq(bp, pal, pal.altBg),
        secVnCheckout(bp, pal),
        secFooter(bp, pal),
      ];
      break;

    // 2. LUXURY EDITORIAL SERIF (13 sections: Nav → Editorial Hero → Press Logos → Heritage Stats → Craftsmanship → Gallery → Specs Tabs → Bespoke Timeline → VIP Testimonials → VIP Quiz → Showroom Map → Private Form → Luxury Footer)
    case 'luxury-editorial-serif':
      root = [
        secNavbar(bp, pal),
        secHero(bp, pal),
        secLogoCloud(bp, pal, pal.altBg),
        secStats(bp, pal, pal.pageBg),
        secFeatures(bp, pal, pal.altBg),
        secGallery(bp, pal, pal.pageBg),
        secTabs(bp, pal, pal.altBg),
        secTimeline(bp, pal, pal.pageBg),
        secTestimonials(bp, pal, pal.altBg),
        secQuizFunnel(bp, pal, pal.pageBg),
        secGoogleMap(bp, pal, pal.altBg),
        secLeadForm(bp, pal),
        secFooter(bp, pal),
      ];
      break;

    // 3. DARK CYBER / FUTURISTIC SAAS (13 sections: Dark Nav → Cyber Hero → Tech Marquee → Logo Cloud → KPI Stats → Bento Features → Comparison → Pricing Toggle → Onboarding Timeline → Testimonials → FAQ → Form → Dark Footer)
    case 'dark-cyber-saas':
      root = [
        secNavbar(bp, pal),
        secHero(bp, pal),
        secMarquee(bp, pal, false),
        secLogoCloud(bp, pal, pal.altBg),
        secStats(bp, pal, pal.pageBg),
        secFeatures(bp, pal, pal.altBg),
        bp.productShowcase ? secProductShowcase(bp, pal, pal.pageBg) : secComparison(bp, pal, pal.pageBg),
        bp.pricingToggle ? secPricingToggle(bp, pal, pal.altBg) : secPricingTiers(bp, pal, pal.altBg),
        secTimeline(bp, pal, pal.pageBg),
        secTestimonials(bp, pal, pal.altBg),
        secFaq(bp, pal, pal.pageBg),
        secLeadForm(bp, pal),
        secFooter(bp, pal),
      ];
      break;

    // 4. CLINIC TRUST MEDICAL (13 sections: Clinic Nav → Split Trust Hero → Medical Stats → Before/After → Doctor/Tech Pillars → Medical Timeline → Comparison → Clinical Tabs → Verified Reviews → Screening Quiz → Clinic Map → Appointment Form → Footer)
    case 'clinic-trust-medical':
      root = [
        secNavbar(bp, pal),
        secHero(bp, pal),
        secStats(bp, pal, pal.altBg),
        secBeforeAfter(bp, pal, pal.pageBg),
        secFeatures(bp, pal, pal.altBg),
        secTimeline(bp, pal, pal.pageBg),
        secComparison(bp, pal, pal.altBg),
        secTabs(bp, pal, pal.pageBg),
        bp.shopeeReviews ? secShopeeReviews(bp, pal, pal.altBg) : secTestimonials(bp, pal, pal.altBg),
        secQuizFunnel(bp, pal, pal.pageBg),
        secGoogleMap(bp, pal, pal.altBg),
        secLeadForm(bp, pal),
        secFooter(bp, pal),
      ];
      break;

    // 5. F&B & HOSPITALITY WARM (13 sections: Warm Nav → Sticker Hero → Signature Marquee → Stats → Food/Space Gallery → Menu Tabs → Chef Highlights → Lucky Spin Voucher → Combo Pricing → Reviews → Branch Map → Booking Form → Warm Footer)
    case 'fnb-hospitality-warm':
      root = [
        secNavbar(bp, pal),
        secHero(bp, pal),
        secMarquee(bp, pal, true),
        secStats(bp, pal, pal.pageBg),
        secGallery(bp, pal, pal.altBg),
        secTabs(bp, pal, pal.pageBg),
        secFeatures(bp, pal, pal.altBg),
        secLuckySpin(bp),
        secPricingTiers(bp, pal, pal.pageBg),
        secTestimonials(bp, pal, pal.altBg),
        secGoogleMap(bp, pal, pal.pageBg),
        secLeadForm(bp, pal),
        secFooter(bp, pal),
      ];
      break;

    // 6. EDUCATION COHORT FUNNEL (13 sections: Academic Nav → Split Hero → Seat Scarcity → Alumni Stats → Outcomes → 4-Stage Curriculum Timeline → Comparison → Student Video Reels → Tuition Tiers → Alumni Reviews → FAQ → Countdown Form → Footer)
    case 'education-cohort-funnel':
      root = [
        secNavbar(bp, pal),
        secHero(bp, pal),
        secScarcity(bp, pal, false),
        secStats(bp, pal, pal.pageBg),
        secFeatures(bp, pal, pal.altBg),
        secTimeline(bp, pal, pal.pageBg),
        secComparison(bp, pal, pal.altBg),
        secVideoReels(bp, pal),
        bp.pricingToggle ? secPricingToggle(bp, pal, pal.pageBg) : secPricingTiers(bp, pal, pal.pageBg),
        secTestimonials(bp, pal, pal.altBg),
        secFaq(bp, pal, pal.pageBg),
        secLeadForm(bp, pal),
        secFooter(bp, pal),
      ];
      break;

    // 7. B2B SWISS MINIMAL (13 sections: Swiss Nav → Asymmetric Split Hero → Enterprise Logos → ROI Stats → Capability Matrix → Solution Tabs → Delivery Timeline → Comparison → Pricing → Executive Testimonials → Assessment Quiz → Form → Footer)
    case 'b2b-swiss-minimal':
      root = [
        secNavbar(bp, pal),
        secHero(bp, pal),
        secLogoCloud(bp, pal, pal.altBg),
        secStats(bp, pal, pal.pageBg),
        secFeatures(bp, pal, pal.altBg),
        secTabs(bp, pal, pal.pageBg),
        secTimeline(bp, pal, pal.altBg),
        secComparison(bp, pal, pal.pageBg),
        bp.pricingToggle ? secPricingToggle(bp, pal, pal.altBg) : secPricingTiers(bp, pal, pal.altBg),
        secTestimonials(bp, pal, pal.pageBg),
        secQuizFunnel(bp, pal, pal.altBg),
        secLeadForm(bp, pal),
        secFooter(bp, pal),
      ];
      break;

    // 8. FLASH GAMIFIED VIRAL (12 sections: Flash Marquee → Bold Nav → Freeform Sticker Hero → Countdown+Scarcity → Product Showcase → Lucky Spin → Video Reels → Order Bump → Shopee Reviews → Policy Tabs → VN Checkout → Footer)
    case 'flash-gamified-viral':
      root = [
        secMarquee(bp, pal, true),
        secNavbar(bp, pal),
        secHero(bp, pal),
        secScarcity(bp, pal, true),
        secProductShowcase(bp, pal, pal.pageBg),
        secLuckySpin(bp),
        secVideoReels(bp, pal),
        secOrderBump(bp, pal, pal.altBg),
        secShopeeReviews(bp, pal, pal.pageBg),
        secTabs(bp, pal, pal.altBg),
        secVnCheckout(bp, pal),
        secFooter(bp, pal),
      ];
      break;

    // 9. LOCAL SERVICE GEO + DTR (13 sections: Clean Nav → Geo DTR Hero → Service Stats → Guarantees → Before/After Proof → Fast Dispatch Timeline → Pricing → Work Gallery → Local Reviews → Instant Quote Quiz → Service Map → Booking Form → Footer)
    case 'local-service-geo':
      root = [
        secNavbar(bp, pal),
        secHero(bp, pal),
        secStats(bp, pal, pal.altBg),
        secFeatures(bp, pal, pal.pageBg),
        secBeforeAfter(bp, pal, pal.altBg),
        secTimeline(bp, pal, pal.pageBg),
        secPricingTiers(bp, pal, pal.altBg),
        secGallery(bp, pal, pal.pageBg),
        secTestimonials(bp, pal, pal.altBg),
        secQuizFunnel(bp, pal, pal.pageBg),
        secGoogleMap(bp, pal, pal.altBg),
        secLeadForm(bp, pal),
        secFooter(bp, pal),
      ];
      break;

    // 10. EVENT & COMMUNITY BOLD (13 sections: Bold Nav → Gradient Hero → Lineup Marquee → Countdown+Scarcity → Scale Stats → Gallery → Why Join → Schedule Timeline → Ticket Tiers → Sponsors → Venue Map → Ticket Form → Footer)
    case 'event-creator-bold':
      root = [
        secNavbar(bp, pal),
        secHero(bp, pal),
        secMarquee(bp, pal, true),
        secScarcity(bp, pal, true),
        secStats(bp, pal, pal.pageBg),
        secGallery(bp, pal, pal.altBg),
        secFeatures(bp, pal, pal.pageBg),
        secTimeline(bp, pal, pal.altBg),
        secPricingTiers(bp, pal, pal.pageBg),
        secLogoCloud(bp, pal, pal.altBg),
        secGoogleMap(bp, pal, pal.pageBg),
        secLeadForm(bp, pal),
        secFooter(bp, pal),
      ];
      break;
  }

  return {
    id: createNodeId('page'),
    name,
    slug: slugify(name),
    status: 'draft',
    meta: {
      title: `${bp.brand} — ${bp.title}`,
      description: bp.heroSubtitle,
      ogImage: bp.heroImage,
      schemaType:
        bp.category === 'education'
          ? 'Course'
          : bp.category === 'b2b'
          ? 'SoftwareApplication'
          : bp.category === 'healthcare' || bp.category === 'fnb' || bp.category === 'services-logistics'
          ? 'LocalBusiness'
          : 'Product',
    },
    theme,
    root,
    createdAt: now,
    updatedAt: now,
  };
}
