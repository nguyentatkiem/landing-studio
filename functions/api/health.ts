import { json, type PagesContext } from '../_lib/env';

export const onRequestGet = async ({ env }: PagesContext) => {
  let dbStatus = 'not_bound';
  if (env.DB) {
    try {
      await env.DB.prepare('SELECT 1 as ok').first();
      dbStatus = 'connected';
    } catch {
      dbStatus = 'error';
    }
  }
  return json({
    status: 'ok',
    service: 'landing-studio-api',
    phase: 26,
    pricing: '100-percent-free-unlimited',
    domain: 'landing.takiuni.com',
    db: dbStatus,
    ai: env.AI ? 'connected' : 'fallback',
    r2: env.ASSETS_BUCKET ? 'connected' : 'd1-fallback',
    features: [
      'auth',
      '10-design-architectures',
      '12-section-pro-templates',
      '104-industry-templates',
      'ai-multi-architecture-hydrator',
      'light-dark-theme',
      'campaigns-center',
      'automation-workflows',
      'ai-lead-scoring',
      'password-recovery',
      'edge-og-middleware',
      'dynamic-sitemap-robots',
      'template-clone-link',
      'quiz-funnel',
      'automated-tests',
      'vietqr-billing',
      'plan-quotas',
      'affiliate-30',
      'super-admin',
      'vn-checkout-cod-vietqr',
      'ads-dtr',
      'funnel-upsell',
      'anti-spam-lead',
      'ai-url-cloner',
      'ai-flux-images',
      'ai-sales-chatbot',
      'click-heatmap-scroll-depth',
      'global-header-footer-sync',
      'pos-pancake-sapo-kiotviet-zns',
      'saas-homepage',
      'dedicated-auth-pages',
      'public-templates-gallery',
      'edge-analytics',
      'utm-attribution',
      'lead-crm-kanban',
      'qr-share',
      'account-plans',
      'command-palette',
      'seo-cro-auditor',
      'brand-kit',
      'keyboard-nudge',
      'autosave',
      'team-workspace',
      'code-splitting',
      '100-percent-free-unlimited',
      'domain-landing-takiuni-com',
      'ai-copilot-editor',
      'multi-page-funnel-builder',
      '38-blocks-booking-calendar',
      '38-sections',
      'unified-omnichannel-inbox',
      'contacts-360-smart-lists',
      'multi-pipeline-deals-forecast',
      'visual-email-builder-drip-tracking',
      'membership-lms-portal-certificates',
      'calendar-booking-suite-round-robin',
      'product-catalog-coupons-orders-vietqr',
    ],
    timestamp: new Date().toISOString(),
  });
};
