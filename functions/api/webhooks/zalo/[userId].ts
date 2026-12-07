import { errorJson, json, type PagesContext } from '../../../_lib/env';
import { ingestInboundMessage } from '../../../_lib/integrations';

export const onRequestPost = async ({ request, env, params }: PagesContext<{ userId: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);
  const userId = String(params.userId || '').trim();
  if (!userId) return errorJson('Missing userId', 400);

  const payload = (await request.json().catch(() => ({}))) as any;
  const eventName = String(payload?.event_name || '');
  const senderId = String(payload?.sender?.id || payload?.follower?.id || '');

  if (!senderId || !eventName.startsWith('user_send_')) {
    return json({ ok: true, ignored: true, eventName });
  }

  const text =
    String(payload?.message?.text || '').trim() ||
    (payload?.message?.attachments?.length ? '[Hình ảnh / Tệp Zalo OA]' : '[Tin nhắn Zalo OA]');

  const saved = await ingestInboundMessage(env, {
    userId,
    channel: 'zalo',
    externalId: senderId,
    senderName: String(payload?.sender?.name || `Khách Zalo ${senderId.slice(-5)}`),
    text,
    subject: `Zalo OA • ${senderId.slice(-6)}`,
    meta: {
      zaloUserId: senderId,
      eventName,
      msgId: payload?.message?.msg_id || '',
    },
  });

  return json({ ok: true, ...saved });
};
