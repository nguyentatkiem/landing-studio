import { synthesizeArchitecturalPage } from './templateArchitectures';
import type { SurfacePalette, TemplateArchitectureId, TemplateBlueprint } from './templateBlueprints';
import type { PageDocument } from './types';

export interface AiGeneratedCopy {
  brand: string;
  primaryColor: string;
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaLabel: string;
  featuresTitle: string;
  features: Array<{ title: string; description: string }>;
  stats: Array<{ value: string; label: string }>;
  pricing: Array<{ name: string; price: string; desc: string }>;
  testimonials: Array<{ quote: string; author: string; role: string }>;
  faqs: Array<{ question: string; answer: string }>;
  formTitle: string;
  formSubtitle: string;
  submitText: string;
  architecture?: TemplateArchitectureId;
}

/**
 * Picks a genuinely distinct structural architecture, typography, and surface palette
 * based on the user's generated brand/topic so AI-generated pages are NEVER uniform!
 */
function inferDesignSystem(copy: AiGeneratedCopy, primary: string): {
  architecture: TemplateArchitectureId;
  fontFamily: string;
  heroLayout: TemplateBlueprint['heroLayout'];
  secondaryColor: string;
  heroGradient: string;
  surfacePalette: Partial<SurfacePalette>;
  heroImage: string;
} {
  const text = `${copy.brand} ${copy.badge} ${copy.heroTitle} ${copy.heroSubtitle}`.toLowerCase();

  if (copy.architecture) {
    return {
      architecture: copy.architecture,
      fontFamily: 'Be Vietnam Pro',
      heroLayout: 'split-2col',
      secondaryColor: '#f59e0b',
      heroGradient: `linear-gradient(135deg, #0f172a 0%, ${primary} 100%)`,
      surfacePalette: {},
      heroImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
    };
  }

  // Clinic / Medical / Dental / Spa
  if (/nha khoa|phòng khám|bệnh viện|y khoa|da liễu|trị mụn|thẩm mỹ|spa|bác sĩ|sức khỏe/.test(text)) {
    return {
      architecture: 'clinic-trust-medical',
      fontFamily: 'Be Vietnam Pro',
      heroLayout: 'split-2col',
      secondaryColor: '#38bdf8',
      heroGradient: `linear-gradient(135deg, #0c4a6e 0%, ${primary} 100%)`,
      surfacePalette: {
        pageBg: '#ffffff',
        altBg: '#f0f9ff',
        cardBg: '#ffffff',
        cardBorder: '#bae6fd',
        darkBandBg: '#0c4a6e',
        textColor: '#0f172a',
        mutedColor: '#475569',
        accentSoftBg: '#e0f2fe',
        radius: '20px',
        navbarStyle: 'light',
      },
      heroImage: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=80',
    };
  }

  // Luxury / Jewelry / Real Estate / Wine / Villa
  if (/biệt thự|bất động sản|shophouse|kim cương|đồng hồ|luxury|thượng lưu|resort|rượu vang/.test(text)) {
    return {
      architecture: 'luxury-editorial-serif',
      fontFamily: 'Playfair Display',
      heroLayout: 'editorial-light',
      secondaryColor: '#d4af37',
      heroGradient: `linear-gradient(135deg, #141210 0%, ${primary} 100%)`,
      surfacePalette: {
        pageBg: '#fbf8f3',
        altBg: '#f2ece1',
        cardBg: '#fffdfa',
        cardBorder: '#dfd3c1',
        darkBandBg: '#141210',
        textColor: '#1a1714',
        mutedColor: '#665d52',
        accentSoftBg: '#efe5d4',
        radius: '6px',
        navbarStyle: 'light',
      },
      heroImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
    };
  }

  // F&B / Coffee / Restaurant / Tea / Bakery / Homestay
  if (/nhà hàng|cà phê|trà sữa|ẩm thực|hải sản|chay|bánh|homestay|quán ăn|bếp/.test(text)) {
    return {
      architecture: 'fnb-hospitality-warm',
      fontFamily: 'Playfair Display',
      heroLayout: 'freeform-sticker',
      secondaryColor: '#fbbf24',
      heroGradient: `linear-gradient(135deg, #2b1b12 0%, ${primary} 100%)`,
      surfacePalette: {
        pageBg: '#fdf8f3',
        altBg: '#f5ebe0',
        cardBg: '#ffffff',
        cardBorder: '#e6ccb2',
        darkBandBg: '#2b1b12',
        textColor: '#2b1b12',
        mutedColor: '#6f4e37',
        accentSoftBg: '#faedcd',
        radius: '18px',
        navbarStyle: 'dark',
      },
      heroImage: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1000&q=80',
    };
  }

  // Education / Course / Bootcamp / Academy / IELTS
  if (/khóa học|đào tạo|học viện|ielts|lập trình|chứng khoán|coaching|lái xe|học viên|giảng viên/.test(text)) {
    return {
      architecture: 'education-cohort-funnel',
      fontFamily: 'Plus Jakarta Sans',
      heroLayout: 'split-2col',
      secondaryColor: '#f59e0b',
      heroGradient: `linear-gradient(135deg, #1e1b4b 0%, ${primary} 100%)`,
      surfacePalette: {
        pageBg: '#ffffff',
        altBg: '#eef2ff',
        cardBg: '#ffffff',
        cardBorder: '#c7d2fe',
        darkBandBg: '#1e1b4b',
        textColor: '#0f172a',
        mutedColor: '#475569',
        accentSoftBg: '#e0e7ff',
        radius: '14px',
        navbarStyle: 'light',
      },
      heroImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80',
    };
  }

  // E-Commerce / Product / Shop / Serum / Flash Sale
  if (/serum|mỹ phẩm|combo|freeship|đặt mua|sản phẩm|shop|flash sale|giảm giá|yến sào|nệm/.test(text)) {
    return {
      architecture: 'ecom-direct-checkout',
      fontFamily: 'Be Vietnam Pro',
      heroLayout: 'freeform-sticker',
      secondaryColor: '#fde047',
      heroGradient: `linear-gradient(135deg, #1c1917 0%, ${primary} 100%)`,
      surfacePalette: {
        pageBg: '#fffdfb',
        altBg: '#fff5ee',
        cardBg: '#ffffff',
        cardBorder: '#fed7aa',
        darkBandBg: '#1c1917',
        textColor: '#1c1917',
        mutedColor: '#57534e',
        accentSoftBg: '#ffedd5',
        radius: '18px',
        navbarStyle: 'light',
      },
      heroImage: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
    };
  }

  // Default: Dark Cyber SaaS / Tech Platform (13 rich dark sections!)
  return {
    architecture: 'dark-cyber-saas',
    fontFamily: 'Space Grotesk',
    heroLayout: 'dark-gradient',
    secondaryColor: '#38bdf8',
    heroGradient: `linear-gradient(135deg, #020617 0%, ${primary} 100%)`,
    surfacePalette: {
      pageBg: '#030712',
      altBg: '#0b1120',
      cardBg: '#111827',
      cardBorder: '#1f2937',
      darkBandBg: '#020617',
      textColor: '#f8fafc',
      mutedColor: '#94a3b8',
      accentSoftBg: `${primary}28`,
      isDark: true,
      radius: '16px',
      navbarStyle: 'dark',
    },
    heroImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
  };
}

export function buildPageFromAiCopy(copy: AiGeneratedCopy, pageName?: string): PageDocument {
  const primary = /^#[0-9a-fA-F]{6}$/.test(copy.primaryColor) ? copy.primaryColor : '#6366f1';
  const name = pageName?.trim() || `${copy.brand} — AI Landing Page`;
  const design = inferDesignSystem(copy, primary);
  const icons = ['sparkles', 'zap', 'shield'];

  const bp: TemplateBlueprint = {
    id: `ai-${Date.now()}`,
    title: name,
    desc: copy.heroSubtitle,
    badge: copy.badge,
    category: 'b2b',
    architecture: design.architecture,
    surfacePalette: design.surfacePalette,
    highlights: ['AI 13 phần', design.architecture, design.fontFamily],
    brand: copy.brand,
    fontFamily: design.fontFamily,
    primaryColor: primary,
    secondaryColor: design.secondaryColor,
    heroLayout: design.heroLayout,
    heroGradient: design.heroGradient,
    heroImage: design.heroImage,
    dividerType: 'wave',
    navLinks: [
      { label: 'Điểm nổi bật', href: '#features' },
      { label: 'Bảng giá', href: '#pricing' },
      { label: 'Hỏi đáp', href: '#faq' },
    ],
    heroBadge: copy.badge,
    heroTitle: copy.heroTitle,
    heroSubtitle: copy.heroSubtitle,
    heroCta: copy.ctaLabel,
    stats: copy.stats.slice(0, 4),
    featuresHeading: copy.featuresTitle,
    features: copy.features.slice(0, 3).map((f, idx) => ({
      icon: icons[idx % icons.length],
      title: f.title,
      description: f.description,
    })),
    pricing: {
      heading: `Bảng giá & Gói dịch vụ ${copy.brand}`,
      tiers: copy.pricing.slice(0, 3).map((p, idx) => ({
        name: p.name,
        price: p.price,
        desc: p.desc,
        featured: idx === 1,
        cta: `Chọn ${p.name}`,
      })),
    },
    testimonials: {
      heading: `Khách hàng nói gì về ${copy.brand}`,
      items: copy.testimonials.slice(0, 3).map((t, idx) => ({
        quote: t.quote,
        author: t.author,
        role: t.role,
        avatar:
          idx === 0
            ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'
            : idx === 1
            ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
            : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      })),
    },
    faqs: copy.faqs.slice(0, 4),
    form: {
      heading: copy.formTitle,
      subtitle: copy.formSubtitle,
      submitText: copy.submitText,
      successMessage: `Cảm ơn bạn đã đăng ký với ${copy.brand}! Chúng tôi sẽ liên hệ trong ít phút.`,
      showCountdown: true,
      fields: [
        { name: 'fullName', label: 'Họ và tên', type: 'text', placeholder: 'Nguyễn Văn A', required: true },
        { name: 'phone', label: 'Số điện thoại / Zalo', type: 'tel', placeholder: '09xx xxx xxx', required: true },
        { name: 'email', label: 'Email', type: 'email', placeholder: 'ban@congty.vn', required: false },
      ],
    },
    footerText: `© 2026 ${copy.brand} • Khởi tạo chuyên nghiệp với LandingStudio AI Multi-Architecture Engine.`,
  };

  return synthesizeArchitecturalPage(bp, name);
}
