// Cloudflare Pages Function — SaaS API Health & Phase 2/3 Backend Ready
export const onRequestGet = async () => {
  return new Response(
    JSON.stringify({
      status: 'ok',
      service: 'landing-studio-api',
      phase: 1,
      timestamp: new Date().toISOString(),
    }),
    {
      headers: {
        'content-type': 'application/json;charset=UTF-8',
        'cache-control': 'no-store',
      },
    }
  );
};
