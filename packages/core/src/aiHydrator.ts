import { createNodeId, slugify } from './tree';
import {
  buildConversionFormSection,
  buildFaqSection,
  buildFeaturesSection,
  buildFooterSection,
  buildHeroSection,
  buildLogoCloudSection,
  buildNavbarDark,
  buildPricingSection,
  buildStatsSection,
  buildTestimonialsSection,
  DEFAULT_THEME,
} from './templates';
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
}

export function buildPageFromAiCopy(copy: AiGeneratedCopy, pageName?: string): PageDocument {
  const now = new Date().toISOString();
  const primary = /^#[0-9a-fA-F]{6}$/.test(copy.primaryColor) ? copy.primaryColor : '#6366f1';
  const name = pageName?.trim() || `${copy.brand} — AI Landing Page`;

  // 1. Navbar
  const navbar = buildNavbarDark();
  navbar.props.brand = copy.brand;
  navbar.props.ctaLabel = copy.ctaLabel.replace(/\s*→$/, '');

  // 2. Hero
  const hero = buildHeroSection();
  const heroBox = hero.children?.[0];
  if (heroBox?.children) {
    heroBox.children[0].props.text = copy.badge;
    heroBox.children[1].props.text = copy.heroTitle;
    heroBox.children[2].props.text = copy.heroSubtitle;
    heroBox.children[3].props.label = copy.ctaLabel;
    heroBox.children[3].styles.base.backgroundColor = primary;
  }

  // 3. Logo Cloud
  const logos = buildLogoCloudSection();

  // 4. Features 3-Col
  const features = buildFeaturesSection();
  const featBox = features.children?.[0];
  if (featBox?.children) {
    featBox.children[0].props.text = copy.featuresTitle;
    const cols = featBox.children[2];
    if (cols?.children) {
      copy.features.slice(0, 3).forEach((f, idx) => {
        if (cols.children?.[idx]) {
          cols.children[idx].props.title = f.title;
          cols.children[idx].props.description = f.description;
        }
      });
    }
  }

  // 5. Stats KPI
  const stats = buildStatsSection();
  const statsNode = stats.children?.[0]?.children?.[0];
  if (statsNode) {
    statsNode.props.items = copy.stats.slice(0, 4);
  }

  // 6. Pricing 3-Tier
  const pricing = buildPricingSection();
  const pricingCols = pricing.children?.[0]?.children?.[1];
  if (pricingCols?.children) {
    copy.pricing.slice(0, 3).forEach((tier, idx) => {
      const card = pricingCols.children?.[idx];
      if (card?.children) {
        card.children[0].props.text = idx === 1 ? `🔥 ${tier.name}` : tier.name;
        card.children[1].props.text = tier.price;
        card.children[2].props.text = tier.desc;
        card.children[3].props.label = `Chọn ${tier.name}`;
        if (idx === 1) {
          card.styles.base.borderColor = primary;
          card.children[3].styles.base.backgroundColor = primary;
        }
      }
    });
  }

  // 7. Testimonials
  const testimonials = buildTestimonialsSection();
  const testCols = testimonials.children?.[0]?.children?.[1];
  if (testCols?.children) {
    copy.testimonials.slice(0, 3).forEach((t, idx) => {
      if (testCols.children?.[idx]) {
        testCols.children[idx].props.quote = t.quote;
        testCols.children[idx].props.author = t.author;
        testCols.children[idx].props.role = t.role;
      }
    });
  }

  // 8. FAQ
  const faq = buildFaqSection();
  const accNode = faq.children?.[0]?.children?.[1];
  if (accNode) {
    accNode.props.items = copy.faqs.slice(0, 3);
  }

  // 9. Conversion Form
  const conv = buildConversionFormSection();
  const convBox = conv.children?.[0];
  if (convBox?.children) {
    convBox.children[0].props.text = copy.formTitle;
    const formNode = convBox.children[2];
    if (formNode) {
      formNode.props.title = copy.formTitle;
      formNode.props.subtitle = copy.formSubtitle;
      formNode.props.submitText = copy.submitText;
    }
  }

  // 10. Footer
  const footer = buildFooterSection();
  if (footer.children?.[0]) {
    footer.children[0].props.text = `© 2026 ${copy.brand}. Tạo nhanh bằng LandingStudio AI.`;
  }

  return {
    id: createNodeId('page'),
    name,
    slug: slugify(name),
    status: 'draft',
    meta: {
      title: `${copy.brand} — ${copy.heroTitle}`,
      description: copy.heroSubtitle,
      schemaType: 'Product',
    },
    theme: {
      ...DEFAULT_THEME,
      primaryColor: primary,
    },
    root: [navbar, hero, logos, features, stats, pricing, testimonials, faq, conv, footer],
    createdAt: now,
    updatedAt: now,
  };
}
