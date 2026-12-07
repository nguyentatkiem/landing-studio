import { createNodeId } from './tree';
import { createDefaultBlock } from './templates';
import type { BlockNode, PageDocument } from './types';

export interface CopilotStylePreset {
  id: string;
  label: string;
  desc: string;
  fontFamily: string;
  primaryColor: string;
  secondaryColor: string;
  pageBg: string;
  altBg: string;
  cardBg: string;
  cardBorder: string;
  darkBandBg: string;
  textColor: string;
  mutedColor: string;
  heroGradient: string;
  isDark: boolean;
  radius: string;
}

export const COPILOT_STYLE_PRESETS: CopilotStylePreset[] = [
  {
    id: 'luxury-serif-gold',
    label: 'Luxury Kem & Vàng Kim',
    desc: 'Serif cao cấp cho BĐS, Kim cương, Spa & Thời trang sang trọng',
    fontFamily: 'Playfair Display',
    primaryColor: '#926c2d',
    secondaryColor: '#e5c17b',
    pageBg: '#fbf8f3',
    altBg: '#f2ece1',
    cardBg: '#fffdfa',
    cardBorder: '#dfd3c1',
    darkBandBg: '#141210',
    textColor: '#1a1714',
    mutedColor: '#665d52',
    heroGradient: 'linear-gradient(135deg, #141210 0%, #3d2e1e 55%, #7c5c26 100%)',
    isDark: false,
    radius: '6px',
  },
  {
    id: 'dark-cyber-neon',
    label: 'Dark Cyber Neon Tím',
    desc: 'Toàn trang nền tối Obsidian phát sáng cho AI, SaaS, Gaming & Tech',
    fontFamily: 'Space Grotesk',
    primaryColor: '#8b5cf6',
    secondaryColor: '#22d3ee',
    pageBg: '#030712',
    altBg: '#0b1120',
    cardBg: '#111827',
    cardBorder: '#312e81',
    darkBandBg: '#020617',
    textColor: '#f8fafc',
    mutedColor: '#94a3b8',
    heroGradient: 'linear-gradient(135deg, #020617 0%, #312e81 55%, #0e7490 100%)',
    isDark: true,
    radius: '16px',
  },
  {
    id: 'clinic-mint-clean',
    label: 'Y Khoa Sạch Mát Aqua',
    desc: 'Tông xanh y tế tinh khiết cho Nha khoa, Phòng khám, Mỹ phẩm',
    fontFamily: 'Be Vietnam Pro',
    primaryColor: '#0891b2',
    secondaryColor: '#34d399',
    pageBg: '#ffffff',
    altBg: '#ecfeff',
    cardBg: '#ffffff',
    cardBorder: '#a5f3fc',
    darkBandBg: '#083344',
    textColor: '#0f172a',
    mutedColor: '#475569',
    heroGradient: 'linear-gradient(135deg, #083344 0%, #0e7490 60%, #06b6d4 100%)',
    isDark: false,
    radius: '20px',
  },
  {
    id: 'fnb-warm-terracotta',
    label: 'F&B Ấm Áp Terracotta',
    desc: 'Tông kem ấm & cam đất kích thích vị giác cho Nhà hàng, Cà phê, Resort',
    fontFamily: 'Playfair Display',
    primaryColor: '#c2410c',
    secondaryColor: '#f59e0b',
    pageBg: '#fdf8f3',
    altBg: '#f5ebe0',
    cardBg: '#ffffff',
    cardBorder: '#e6ccb2',
    darkBandBg: '#2b1b12',
    textColor: '#2b1b12',
    mutedColor: '#6f4e37',
    heroGradient: 'linear-gradient(135deg, #2b1b12 0%, #7c2d12 55%, #c2410c 100%)',
    isDark: false,
    radius: '16px',
  },
  {
    id: 'swiss-minimal-bw',
    label: 'Swiss Tối Giản Đen Trắng',
    desc: 'Tương phản cao, viền sắc nét 2px cho B2B, Kiến trúc, Agency',
    fontFamily: 'Space Grotesk',
    primaryColor: '#18181b',
    secondaryColor: '#f59e0b',
    pageBg: '#ffffff',
    altBg: '#f4f4f5',
    cardBg: '#ffffff',
    cardBorder: '#18181b',
    darkBandBg: '#09090b',
    textColor: '#09090b',
    mutedColor: '#52525b',
    heroGradient: 'linear-gradient(135deg, #09090b 0%, #27272a 100%)',
    isDark: false,
    radius: '6px',
  },
  {
    id: 'botanical-organic-green',
    label: 'Thảo Mộc Xanh Organic',
    desc: 'Tông xanh lá tự nhiên cho Nông sản, Sức khỏe, Trà, Chay & Wellness',
    fontFamily: 'Be Vietnam Pro',
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    pageBg: '#f6faf5',
    altBg: '#e9f5e6',
    cardBg: '#ffffff',
    cardBorder: '#bbf7d0',
    darkBandBg: '#14331b',
    textColor: '#142919',
    mutedColor: '#3f6247',
    heroGradient: 'linear-gradient(135deg, #052e16 0%, #15803d 60%, #4d7c0f 100%)',
    isDark: false,
    radius: '18px',
  },
];

/**
 * Re-skins an entire PageDocument in-place to match a new CopilotStylePreset
 * while preserving 100% of the user's copy, images, and layout structure.
 */
export function restylePageDocument(doc: PageDocument, preset: CopilotStylePreset): void {
  doc.theme.fontFamily = preset.fontFamily;
  doc.theme.primaryColor = preset.primaryColor;
  doc.theme.secondaryColor = preset.secondaryColor;
  doc.theme.backgroundColor = preset.pageBg;
  doc.theme.textColor = preset.textColor;

  let sectionIdx = 0;

  const walk = (node: BlockNode, onDarkBand: boolean) => {
    if (node.type === 'navbar') {
      node.styles.base.backgroundColor = preset.isDark ? preset.darkBandBg : preset.pageBg;
      node.styles.base.color = preset.isDark ? '#f8fafc' : preset.textColor;
      node.styles.base.borderColor = preset.isDark ? 'rgba(255,255,255,0.12)' : preset.cardBorder;
    } else if (node.type === 'marquee-ticker') {
      node.styles.base.backgroundColor = preset.primaryColor;
      node.styles.base.color = '#ffffff';
    } else if (node.type === 'section') {
      const isFooter = node.props.tag === 'footer';
      const isHero = sectionIdx === 0;
      sectionIdx++;

      if (isFooter) {
        node.styles.base.backgroundColor = preset.darkBandBg;
        node.styles.base.backgroundGradient = undefined;
        onDarkBand = true;
      } else if (isHero && (node.styles.base.backgroundGradient || preset.isDark)) {
        node.styles.base.backgroundGradient = preset.heroGradient;
        node.styles.base.backgroundColor = undefined;
        onDarkBand = true;
      } else if (node.styles.base.backgroundGradient) {
        node.styles.base.backgroundGradient = preset.heroGradient;
        onDarkBand = true;
      } else {
        const useAlt = sectionIdx % 2 === 0;
        node.styles.base.backgroundColor = useAlt ? preset.altBg : preset.pageBg;
        onDarkBand = preset.isDark;
      }
    } else if (node.type === 'heading') {
      node.styles.base.color = onDarkBand ? '#ffffff' : preset.textColor;
    } else if (node.type === 'text') {
      node.styles.base.color = onDarkBand ? '#cbd5e1' : preset.mutedColor;
    } else if (node.type === 'button') {
      node.styles.base.backgroundColor = onDarkBand ? preset.secondaryColor : preset.primaryColor;
      node.styles.base.color = onDarkBand ? '#0f172a' : '#ffffff';
      node.styles.base.borderRadius = preset.radius;
    } else if (node.type === 'icon-box' || node.type === 'testimonial') {
      node.styles.base.backgroundColor = preset.cardBg;
      node.styles.base.borderColor = preset.cardBorder;
      node.styles.base.borderRadius = preset.radius;
      node.styles.base.color = preset.textColor;
    } else if (node.type === 'stats') {
      node.styles.base.backgroundColor = preset.darkBandBg;
      node.styles.base.color = '#ffffff';
      node.styles.base.borderRadius = preset.radius;
    }

    for (const child of node.children || []) {
      walk(child, onDarkBand);
    }
  };

  for (const rootNode of doc.root) {
    walk(rootNode, preset.isDark);
  }
}

export type CopilotSectionKind =
  | 'booking-calendar'
  | 'comparison-table'
  | 'pricing-toggle'
  | 'lucky-spin'
  | 'quiz-funnel'
  | 'vn-checkout'
  | 'marquee-ticker'
  | 'faq'
  | 'google-map'
  | 'stats';

export function buildCopilotSection(
  kind: CopilotSectionKind,
  opts: {
    brand: string;
    primaryColor: string;
    pageBg: string;
    textColor: string;
    heading?: string;
    customProps?: Record<string, any>;
  }
): BlockNode {
  const { brand, primaryColor, pageBg, textColor, heading, customProps } = opts;

  if (kind === 'marquee-ticker') {
    const m = createDefaultBlock('marquee-ticker');
    m.styles.base.backgroundColor = primaryColor;
    m.styles.base.color = '#ffffff';
    if (customProps?.items) m.props.items = customProps.items;
    else {
      m.props.items = [
        `⚡ ${brand.toUpperCase()} — ƯU ĐÃI ĐỘC QUYỀN HÔM NAY`,
        '🛡️ BẢO HÀNH CHÍNH HÃNG & CAM KẾT MINH BẠCH',
        '🚀 HỖ TRỢ TƯ VẤN 1-1 SIÊU TỐC 24/7',
      ];
    }
    return m;
  }

  const blockType = kind === 'faq' ? 'accordion' : kind;
  const inner = createDefaultBlock(blockType);
  if (customProps) {
    inner.props = { ...inner.props, ...customProps };
  }

  const children: BlockNode[] = [];
  if (heading || (kind !== 'booking-calendar' && kind !== 'quiz-funnel' && kind !== 'vn-checkout')) {
    children.push({
      ...createDefaultBlock('heading'),
      props: {
        text:
          heading ||
          (kind === 'comparison-table'
            ? `Vì sao ${brand} vượt trội hơn giải pháp thông thường?`
            : kind === 'pricing-toggle'
            ? `Bảng giá minh bạch & linh hoạt tại ${brand}`
            : kind === 'lucky-spin'
            ? `🎰 Quay Trúng Ưu Đãi Độc Quyền Từ ${brand}`
            : kind === 'faq'
            ? 'Giải đáp nhanh mọi câu hỏi thường gặp'
            : kind === 'google-map'
            ? `Ghé thăm trực tiếp Showroom ${brand}`
            : kind === 'stats'
            ? `Con số chứng minh uy tín của ${brand}`
            : `Đặt lịch & Đăng ký cùng ${brand}`),
        level: 'h2',
      },
      styles: {
        base: {
          fontSize: '30px',
          fontWeight: '800',
          color: kind === 'lucky-spin' ? '#ffffff' : textColor,
          textAlign: 'center',
        },
        mobile: { fontSize: '22px' },
      },
    });
  }
  children.push(inner);

  return {
    id: createNodeId('section'),
    type: 'section',
    name: `AI Copilot — ${inner.name}`,
    props: { tag: 'section' },
    styles: {
      base: {
        width: '100%',
        paddingTop: '48px',
        paddingBottom: '48px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: kind === 'lucky-spin' ? undefined : pageBg,
        backgroundGradient:
          kind === 'lucky-spin'
            ? `linear-gradient(135deg, #0f172a 0%, ${primaryColor} 100%)`
            : undefined,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
      mobile: { paddingTop: '32px', paddingBottom: '32px', paddingLeft: '14px', paddingRight: '14px' },
    },
    children: [
      {
        id: createNodeId('container'),
        type: 'container',
        name: 'AI Section Container',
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

export interface TextSlot {
  nodeId: string;
  propKey: string;
  text: string;
}

export function extractEditableTextSlots(doc: PageDocument, maxSlots = 35): TextSlot[] {
  const slots: TextSlot[] = [];
  const walk = (node: BlockNode) => {
    if (slots.length >= maxSlots) return;
    if (node.type === 'heading' || node.type === 'text' || node.type === 'badge') {
      if (typeof node.props.text === 'string' && node.props.text.trim()) {
        slots.push({ nodeId: node.id, propKey: 'text', text: node.props.text });
      }
    } else if (node.type === 'button') {
      if (typeof node.props.label === 'string' && node.props.label.trim()) {
        slots.push({ nodeId: node.id, propKey: 'label', text: node.props.label });
      }
    } else if (node.type === 'icon-box') {
      if (node.props.title) slots.push({ nodeId: node.id, propKey: 'title', text: node.props.title });
      if (node.props.description) slots.push({ nodeId: node.id, propKey: 'description', text: node.props.description });
    } else if (node.type === 'form') {
      if (node.props.title) slots.push({ nodeId: node.id, propKey: 'title', text: node.props.title });
      if (node.props.subtitle) slots.push({ nodeId: node.id, propKey: 'subtitle', text: node.props.subtitle });
      if (node.props.submitText) slots.push({ nodeId: node.id, propKey: 'submitText', text: node.props.submitText });
    }
    for (const c of node.children || []) walk(c);
  };
  for (const r of doc.root) walk(r);
  return slots;
}

export function applyTextSlots(doc: PageDocument, updates: Array<{ nodeId: string; propKey: string; text: string }>): number {
  const map = new Map<string, string>();
  for (const u of updates) {
    if (u.nodeId && u.propKey && typeof u.text === 'string' && u.text.trim()) {
      map.set(`${u.nodeId}::${u.propKey}`, u.text.trim());
    }
  }
  let applied = 0;
  const walk = (node: BlockNode) => {
    for (const key of ['text', 'label', 'title', 'description', 'subtitle', 'submitText']) {
      const next = map.get(`${node.id}::${key}`);
      if (next !== undefined) {
        node.props[key] = next;
        if (key === 'text' && node.props.richHtml) {
          node.props.richHtml = next;
        }
        applied++;
      }
    }
    for (const c of node.children || []) walk(c);
  };
  for (const r of doc.root) walk(r);
  return applied;
}

export interface CopilotCroIssue {
  id: string;
  severity: 'high' | 'medium';
  title: string;
  fixLabel: string;
  fixSection: CopilotSectionKind;
}

export function auditPageForCopilot(doc: PageDocument): { score: number; issues: CopilotCroIssue[] } {
  const types = new Set<string>();
  const walk = (n: BlockNode) => {
    types.add(n.type);
    for (const c of n.children || []) walk(c);
  };
  for (const r of doc.root) walk(r);

  const issues: CopilotCroIssue[] = [];
  if (!types.has('form') && !types.has('vn-checkout') && !types.has('booking-calendar') && !types.has('quiz-funnel')) {
    issues.push({
      id: 'missing-conversion',
      severity: 'high',
      title: 'Trang chưa có Form / Lịch Đặt Hẹn / Chốt đơn VN',
      fixLabel: 'Chèn Lịch Đặt Hẹn ngay',
      fixSection: 'booking-calendar',
    });
  }
  if (!types.has('comparison-table')) {
    issues.push({
      id: 'missing-comparison',
      severity: 'medium',
      title: 'Thiếu Bảng So Sánh ✓/✕ để thuyết phục khách chọn bạn',
      fixLabel: 'Chèn Bảng So Sánh',
      fixSection: 'comparison-table',
    });
  }
  if (!types.has('accordion')) {
    issues.push({
      id: 'missing-faq',
      severity: 'medium',
      title: 'Thiếu khối Hỏi Đáp (FAQ) xử lý từ chối trước khi mua',
      fixLabel: 'Chèn khối FAQ',
      fixSection: 'faq',
    });
  }
  if (!types.has('marquee-ticker')) {
    issues.push({
      id: 'missing-marquee',
      severity: 'medium',
      title: 'Chưa có thanh chạy chữ ưu đãi (Marquee) tăng chú ý ngay đầu trang',
      fixLabel: 'Thêm thanh Marquee',
      fixSection: 'marquee-ticker',
    });
  }
  if (!types.has('stats')) {
    issues.push({
      id: 'missing-stats',
      severity: 'medium',
      title: 'Thiếu 4 Con Số KPI chứng minh uy tín',
      fixLabel: 'Chèn khối 4 KPI',
      fixSection: 'stats',
    });
  }

  const score = Math.max(45, 100 - issues.reduce((s, i) => s + (i.severity === 'high' ? 25 : 10), 0));
  return { score, issues };
}
