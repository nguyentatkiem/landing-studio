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
    phase: 11,
    db: dbStatus,
    ai: env.AI ? 'connected' : 'fallback',
    r2: env.ASSETS_BUCKET ? 'connected' : 'd1-fallback',
    features: [
      'auth',
      'vietqr-billing',
      'plan-quotas',
      'affiliate-30',
      'super-admin',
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
      'd1-pages',
      'leads',
      'webhooks',
      'versions',
      'custom-domain',
      'assets',
      'workers-ai',
      'ab-testing',
      'react-nextjs-export',
      'freeform-canvas',
      'smart-guides',
      'rich-text',
      'scroll-animations',
      'shape-dividers',
      '35-blocks',
      '35-sections',
      '54-industry-templates',
      'multi-popup',
      'lucky-spin',
      'before-after',
      'product-showcase',
      'order-bump',
    ],
    timestamp: new Date().toISOString(),
  });
};
