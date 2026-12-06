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
    phase: 5,
    db: dbStatus,
    ai: env.AI ? 'connected' : 'fallback',
    r2: env.ASSETS_BUCKET ? 'connected' : 'd1-fallback',
    features: [
      'auth',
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
    ],
    timestamp: new Date().toISOString(),
  });
};
