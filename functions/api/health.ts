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
    phase: 15,
    db: dbStatus,
    ai: env.AI ? 'connected' : 'fallback',
    r2: env.ASSETS_BUCKET ? 'connected' : 'd1-fallback',
    features: [
      'auth',
      'password-recovery',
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
      '36-blocks',
      '36-sections',
      '54-industry-templates',
    ],
    timestamp: new Date().toISOString(),
  });
};
