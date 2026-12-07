import { errorJson, json, type PagesContext } from '../../../_lib/env';
import { ingestInboundMessage } from '../../../_lib/integrations';

export const onRequestPost = async ({ request, env, params }: PagesContext<{ userId: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);
  const userId = String(params.userId || '').trim();
  if (!userId) return errorJson('Missing userId', 400);

  const update = (await request.json().catch(() => ({}))) as any;
  const msg = update?.message || update?.edited_message;
  if (!msg || !msg.chat?.id) {
    return json({ ok: true, ignored: true });
  }

  const chatId = String(msg.chat.id);
  const text = String(msg.text || msg.caption || '[Tệp đính kèm Telegram]').trim();
  const fullName =
    [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ').trim() ||
    (msg.from?.username ? `@${msg.from.username}` : `Telegram #${chatId}`);

  const saved = await ingestInboundMessage(env, {
    userId,
    channel: 'telegram',
    externalId: chatId,
    senderName: fullName,
    text,
    subject: `Telegram • ${fullName}`,
    meta: {
      chatId,
      telegramUsername: msg.from?.username || '',
      telegramMessageId: msg.message_id,
    },
  });

  return json({ ok: true, ...saved });
};
