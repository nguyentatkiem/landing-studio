import { errorJson, json, type PagesContext } from '../../../_lib/env';
import { getUserIntegrations, ingestInboundMessage } from '../../../_lib/integrations';

// Meta Webhook Verification (GET hub.challenge)
export const onRequestGet = async ({ request, env, params }: PagesContext<{ userId: string }>) => {
  const url = new URL(request.url);
  const mode = url.searchParams.get('hub.mode');
  const token = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge') || '';

  const cfg = await getUserIntegrations(env, String(params.userId || ''));
  if (mode === 'subscribe' && token && token === cfg.metaVerifyToken) {
    return new Response(challenge, { status: 200, headers: { 'content-type': 'text/plain' } });
  }
  return errorJson('Meta verify_token không khớp', 403);
};

// Meta Messenger Inbound Events
export const onRequestPost = async ({ request, env, params }: PagesContext<{ userId: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);
  const userId = String(params.userId || '').trim();
  if (!userId) return errorJson('Missing userId', 400);

  const payload = (await request.json().catch(() => ({}))) as any;
  const entries = Array.isArray(payload?.entry) ? payload.entry : [];
  let ingested = 0;

  for (const entry of entries) {
    const events = Array.isArray(entry?.messaging) ? entry.messaging : [];
    for (const ev of events) {
      if (ev?.message?.is_echo) continue;
      const psid = String(ev?.sender?.id || '');
      const text = String(ev?.message?.text || '').trim() || (ev?.message?.attachments?.length ? '[Đính kèm Messenger]' : '');
      if (!psid || !text) continue;

      await ingestInboundMessage(env, {
        userId,
        channel: 'messenger',
        externalId: psid,
        senderName: `Khách Messenger ${psid.slice(-5)}`,
        text,
        subject: `Facebook Messenger • ${psid.slice(-6)}`,
        meta: {
          psid,
          mid: ev?.message?.mid || '',
        },
      });
      ingested += 1;
    }
  }

  return json({ ok: true, ingested });
};
