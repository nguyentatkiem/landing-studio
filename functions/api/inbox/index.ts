import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';
import {
  dispatchEmail,
  dispatchMetaMessenger,
  dispatchTelegramMessage,
  dispatchZaloMessage,
  getUserIntegrations,
} from '../../_lib/integrations';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const url = new URL(request.url);
  const conversationId = url.searchParams.get('conversationId');

  const convsRes = await env.DB.prepare(
    `SELECT c.id, c.contact_id as contactId, c.channel, c.subject, c.status,
            c.unread_count as unreadCount, c.last_message_preview as lastMessagePreview,
            c.last_message_at as lastMessageAt, c.created_at as createdAt, c.updated_at as updatedAt,
            ct.full_name as contactName, ct.phone as contactPhone, ct.email as contactEmail,
            ct.tags_json as contactTagsJson
     FROM conversations c
     INNER JOIN contacts ct ON ct.id = c.contact_id
     WHERE c.user_id = ?1
     ORDER BY c.last_message_at DESC
     LIMIT 100`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  const threads = (convsRes.results || []).map((r) => ({
    id: r.id,
    contactId: r.contactId,
    contactName: r.contactName || 'Khách hàng',
    contactPhone: r.contactPhone || '',
    contactEmail: r.contactEmail || '',
    contactTags: JSON.parse(r.contactTagsJson || '[]'),
    channel: r.channel || 'form',
    subject: r.subject || '',
    status: r.status === 'closed' ? 'closed' : 'open',
    unreadCount: Number(r.unreadCount || 0),
    lastMessagePreview: r.lastMessagePreview || '',
    lastMessageAt: r.lastMessageAt,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));

  let messages: Array<Record<string, any>> = [];
  if (conversationId) {
    await env.DB.prepare(
      `UPDATE conversations SET unread_count = 0 WHERE id = ?1 AND user_id = ?2`
    )
      .bind(conversationId, user.id)
      .run();

    const msgRes = await env.DB.prepare(
      `SELECT id, conversation_id as conversationId, contact_id as contactId, channel,
              direction, sender_name as senderName, body, meta_json as metaJson, created_at as createdAt
       FROM messages
       WHERE conversation_id = ?1 AND user_id = ?2
       ORDER BY created_at ASC
       LIMIT 100`
    )
      .bind(conversationId, user.id)
      .all<Record<string, any>>();

    messages = (msgRes.results || []).map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      contactId: m.contactId,
      channel: m.channel,
      direction: m.direction,
      senderName: m.senderName,
      body: m.body,
      meta: JSON.parse(m.metaJson || '{}'),
      createdAt: m.createdAt,
    }));
  }

  return json({ threads, messages });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as {
    conversationId?: string;
    contactId?: string;
    channel?: 'webchat' | 'form' | 'booking' | 'email' | 'zalo' | 'telegram' | 'messenger';
    direction?: 'outbound' | 'note';
    body?: string;
    subject?: string;
    status?: 'open' | 'closed';
  };

  const now = new Date().toISOString();

  // Status toggle only
  if (body.conversationId && body.status && !body.body) {
    await env.DB.prepare(
      `UPDATE conversations SET status = ?1, updated_at = ?2 WHERE id = ?3 AND user_id = ?4`
    )
      .bind(body.status, now, body.conversationId, user.id)
      .run();
    return json({ ok: true });
  }

  const text = String(body.body || '').trim();
  if (!text) return errorJson('Nội dung tin nhắn không được trống', 400);

  let conversationId = body.conversationId || '';
  let contactId = body.contactId || '';
  const channel = body.channel || 'email';
  const direction = body.direction === 'note' ? 'note' : 'outbound';

  if (conversationId) {
    const conv = await env.DB.prepare(
      `SELECT id, contact_id as contactId FROM conversations WHERE id = ?1 AND user_id = ?2`
    )
      .bind(conversationId, user.id)
      .first<{ id: string; contactId: string }>();
    if (!conv) return errorJson('Không tìm thấy hội thoại', 404);
    contactId = conv.contactId;
  } else if (contactId) {
    conversationId = `cnv_${randomHex(7)}`;
    await env.DB.prepare(
      `INSERT INTO conversations (id, user_id, contact_id, channel, subject, status, unread_count, last_message_preview, last_message_at, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 'open', 0, ?6, ?7, ?7, ?7)`
    )
      .bind(conversationId, user.id, contactId, channel, body.subject || 'Hội thoại mới', text.slice(0, 140), now)
      .run();
  } else {
    return errorJson('Thiếu conversationId hoặc contactId', 400);
  }

  let deliveryNote = direction === 'note' ? 'Ghi chú nội bộ' : 'Đã lưu vào Hộp thư hợp nhất';

  // Real 2-way outbound dispatch (Email Resend / Telegram Bot / Zalo OA / Meta Messenger)
  if (direction === 'outbound') {
    if (channel === 'email') {
      const contact = await env.DB.prepare(
        `SELECT email, full_name as fullName FROM contacts WHERE id = ?1 AND user_id = ?2`
      )
        .bind(contactId, user.id)
        .first<{ email?: string; fullName?: string }>();

      if (contact?.email && contact.email.includes('@')) {
        const res = await dispatchEmail(env, user.id, {
          to: contact.email,
          subject: body.subject || `Phản hồi từ ${user.name}`,
          html: `<div style="font-family:sans-serif;line-height:1.6">${text.replace(/\n/g, '<br/>')}</div>`,
        });
        deliveryNote = res.note;
      }
    } else if (channel === 'telegram' || channel === 'zalo' || channel === 'messenger') {
      const cfg = await getUserIntegrations(env, user.id);
      const lastInbound = await env.DB.prepare(
        `SELECT meta_json as metaJson FROM messages
         WHERE conversation_id = ?1 AND user_id = ?2 AND direction = 'inbound'
         ORDER BY created_at DESC LIMIT 1`
      )
        .bind(conversationId, user.id)
        .first<{ metaJson?: string }>();
      const meta = lastInbound?.metaJson ? JSON.parse(lastInbound.metaJson) : {};
      const externalId = String(meta.externalId || meta.chatId || meta.zaloUserId || meta.psid || '');

      if (channel === 'telegram' && cfg.telegramBotToken && externalId) {
        const res = await dispatchTelegramMessage(cfg.telegramBotToken, externalId, text);
        deliveryNote = res.note;
      } else if (channel === 'zalo' && cfg.zaloOaAccessToken && externalId) {
        const res = await dispatchZaloMessage(cfg.zaloOaAccessToken, externalId, text);
        deliveryNote = res.note;
      } else if (channel === 'messenger' && cfg.metaPageAccessToken && externalId) {
        const res = await dispatchMetaMessenger(cfg.metaPageAccessToken, externalId, text);
        deliveryNote = res.note;
      }
    }
  }

  const msgId = `msg_${randomHex(7)}`;
  await Promise.all([
    env.DB.prepare(
      `INSERT INTO messages (id, conversation_id, user_id, contact_id, channel, direction, sender_name, body, meta_json, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
    )
      .bind(
        msgId,
        conversationId,
        user.id,
        contactId,
        channel,
        direction,
        user.name || 'Sales',
        text,
        JSON.stringify({ deliveryNote }),
        now
      )
      .run(),
    env.DB.prepare(
      `UPDATE conversations SET unread_count = 0, last_message_preview = ?1, last_message_at = ?2, updated_at = ?2 WHERE id = ?3`
    )
      .bind(direction === 'note' ? `[Ghi chú] ${text.slice(0, 120)}` : text.slice(0, 140), now, conversationId)
      .run(),
    env.DB.prepare(
      `INSERT INTO contact_activities (id, contact_id, user_id, activity_type, title, detail_json, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, '{}', ?6)`
    )
      .bind(
        `act_${randomHex(7)}`,
        contactId,
        user.id,
        direction === 'note' ? 'note' : channel === 'email' ? 'email_sent' : 'chat',
        direction === 'note'
          ? `Ghi chú nội bộ: ${text.slice(0, 80)}`
          : `Phản hồi qua ${channel.toUpperCase()}: ${text.slice(0, 80)}`,
        now
      )
      .run(),
  ]);

  return json(
    {
      message: {
        id: msgId,
        conversationId,
        contactId,
        channel,
        direction,
        senderName: user.name || 'Sales',
        body: text,
        meta: { deliveryNote },
        createdAt: now,
      },
      deliveryNote,
    },
    201
  );
};
