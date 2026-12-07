export interface Env {
  TARGET_URL: string;
  CRON_SECRET?: string;
}

async function triggerScheduledJobs(env: Env): Promise<{ ok: boolean; status: number; body: string }> {
  const url = env.TARGET_URL || 'https://landing.takiuni.com/api/automation/run-scheduled';
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-cron-secret': env.CRON_SECRET || '',
    },
    body: JSON.stringify({ source: 'cloudflare-cron-worker' }),
  });
  const body = await resp.text();
  return { ok: resp.ok, status: resp.status, body };
}

export default {
  async scheduled(_controller: unknown, env: Env, ctx: { waitUntil: (p: Promise<unknown>) => void }) {
    ctx.waitUntil(
      triggerScheduledJobs(env).then((res) => {
        console.log('[landing-studio-cron]', res.status, res.body);
      })
    );
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/run' && request.method === 'POST') {
      const result = await triggerScheduledJobs(env);
      return new Response(JSON.stringify(result), {
        status: result.ok ? 200 : 502,
        headers: { 'content-type': 'application/json' },
      });
    }
    return new Response(
      JSON.stringify({
        status: 'ok',
        worker: 'landing-studio-cron',
        schedule: '*/15 * * * *',
        target: env.TARGET_URL,
        secretConfigured: Boolean(env.CRON_SECRET),
        timestamp: new Date().toISOString(),
      }),
      { headers: { 'content-type': 'application/json' } }
    );
  },
};
