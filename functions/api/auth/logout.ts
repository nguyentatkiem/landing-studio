import { extractBearerToken, json, type PagesContext } from '../../_lib/env';

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const token = extractBearerToken(request);
  if (token && env.DB) {
    await env.DB.prepare('DELETE FROM sessions WHERE token = ?1').bind(token).run();
  }
  return json({ ok: true });
};
