import { randomHex, type Env } from './env';

export interface UserChannelIntegrations {
  userId: string;
  resendApiKey: string;
  emailFrom: string;
  telegramBotToken: string;
  telegramBotUsername: string;
  zaloOaAccessToken: string;
  zaloOaSecret: string;
  metaPageAccessToken: string;
  metaVerifyToken: string;
  sepayApiKey: string;
  vietqrBankId: string;
  vietqrAccountNo: string;
  vietqrAccountName: string;
  updatedAt: string;
}

export function maskSecret(value: string): string {
  const clean = String(value || '').trim();
  if (!clean) return '';
  if (clean.length <= 8) return '••••••••';
  return `${clean.slice(0, 4)}••••${clean.slice(-4)}`;
}

export async function getUserIntegrations(
  env: Env,
  userId: string
): Promise<UserChannelIntegrations> {
  const fallback: UserChannelIntegrations = {
    userId,
    resendApiKey: env.RESEND_API_KEY || '',
    emailFrom: env.EMAIL_FROM || 'LandingStudio <no-reply@takiuni.com>',
    telegramBotToken: '',
    telegramBotUsername: '',
    zaloOaAccessToken: '',
    zaloOaSecret: '',
    metaPageAccessToken: '',
    metaVerifyToken: 'landingstudio_verify_2026',
    sepayApiKey: env.SEPAY_API_KEY || '',
    vietqrBankId: env.VIETQR_BANK_ID || 'MB',
    vietqrAccountNo: env.VIETQR_ACCOUNT_NO || '',
    vietqrAccountName: env.VIETQR_ACCOUNT_NAME || '',
    updatedAt: '',
  };

  if (!env.DB || !userId) return fallback;

  try {
    const row = await env.DB.prepare(
      `SELECT user_id as userId, resend_api_key as resendApiKey, email_from as emailFrom,
              telegram_bot_token as telegramBotToken, telegram_bot_username as telegramBotUsername,
              zalo_oa_access_token as zaloOaAccessToken, zalo_oa_secret as zaloOaSecret,
              meta_page_access_token as metaPageAccessToken, meta_verify_token as metaVerifyToken,
              sepay_api_key as sepayApiKey, vietqr_bank_id as vietqrBankId,
              vietqr_account_no as vietqrAccountNo, vietqr_account_name as vietqrAccountName,
              updated_at as updatedAt
       FROM channel_integrations WHERE user_id = ?1`
    )
      .bind(userId)
      .first<Record<string, any>>();

    if (!row) return fallback;

    return {
      userId,
      resendApiKey: String(row.resendApiKey || env.RESEND_API_KEY || ''),
      emailFrom: String(row.emailFrom || env.EMAIL_FROM || 'LandingStudio <no-reply@takiuni.com>'),
      telegramBotToken: String(row.telegramBotToken || ''),
      telegramBotUsername: String(row.telegramBotUsername || ''),
      zaloOaAccessToken: String(row.zaloOaAccessToken || ''),
      zaloOaSecret: String(row.zaloOaSecret || ''),
      metaPageAccessToken: String(row.metaPageAccessToken || ''),
      metaVerifyToken: String(row.metaVerifyToken || 'landingstudio_verify_2026'),
      sepayApiKey: String(row.sepayApiKey || env.SEPAY_API_KEY || ''),
      vietqrBankId: String(row.vietqrBankId || env.VIETQR_BANK_ID || 'MB'),
      vietqrAccountNo: String(row.vietqrAccountNo || env.VIETQR_ACCOUNT_NO || ''),
      vietqrAccountName: String(row.vietqrAccountName || env.VIETQR_ACCOUNT_NAME || ''),
      updatedAt: String(row.updatedAt || ''),
    };
  } catch {
    return fallback;
  }
}

export async function dispatchEmail(
  env: Env,
  userId: string,
  payload: { to: string; subject: string; html: string }
): Promise<{ ok: boolean; mode: 'resend-live' | 'edge-preview'; note: string }> {
  const cfg = await getUserIntegrations(env, userId);
  if (!cfg.resendApiKey || !payload.to || !payload.to.includes('@')) {
    return {
      ok: false,
      mode: 'edge-preview',
      note: 'Chưa gắn Resend API Key (đã lưu bản ghi nội bộ)',
    };
  }
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${cfg.resendApiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: cfg.emailFrom || 'LandingStudio <no-reply@takiuni.com>',
        to: [payload.to],
        subject: payload.subject,
        html: payload.html,
      }),
    });
    if (resp.ok) {
      return { ok: true, mode: 'resend-live', note: `Đã gửi Email thật tới ${payload.to}` };
    }
    return { ok: false, mode: 'resend-live', note: `Resend HTTP ${resp.status}` };
  } catch {
    return { ok: false, mode: 'resend-live', note: 'Lỗi kết nối Resend API' };
  }
}

export async function dispatchTelegramMessage(
  botToken: string,
  chatId: string,
  text: string
): Promise<{ ok: boolean; note: string }> {
  if (!botToken || !chatId) {
    return { ok: false, note: 'Thiếu Telegram Bot Token hoặc chatId khách hàng' };
  }
  try {
    const resp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    return resp.ok
      ? { ok: true, note: `Đã gửi tin Telegram tới chat #${chatId}` }
      : { ok: false, note: `Telegram API HTTP ${resp.status}` };
  } catch {
    return { ok: false, note: 'Lỗi mạng khi gọi Telegram Bot API' };
  }
}

export async function dispatchZaloMessage(
  accessToken: string,
  zaloUserId: string,
  text: string
): Promise<{ ok: boolean; note: string }> {
  if (!accessToken || !zaloUserId) {
    return { ok: false, note: 'Thiếu Zalo OA Access Token hoặc zaloUserId' };
  }
  try {
    const resp = await fetch('https://openapi.zalo.me/v3.0/oa/message/cs', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        access_token: accessToken,
      },
      body: JSON.stringify({
        recipient: { user_id: zaloUserId },
        message: { text },
      }),
    });
    return resp.ok
      ? { ok: true, note: `Đã gửi tin Zalo OA tới ${zaloUserId}` }
      : { ok: false, note: `Zalo OA HTTP ${resp.status}` };
  } catch {
    return { ok: false, note: 'Lỗi mạng khi gọi Zalo OA API' };
  }
}

export async function dispatchMetaMessenger(
  pageAccessToken: string,
  psid: string,
  text: string
): Promise<{ ok: boolean; note: string }> {
  if (!pageAccessToken || !psid) {
    return { ok: false, note: 'Thiếu Meta Page Access Token hoặc PSID khách' };
  }
  try {
    const resp = await fetch(
      `https://graph.facebook.com/v20.0/me/messages?access_token=${encodeURIComponent(pageAccessToken)}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          messaging_type: 'RESPONSE',
          recipient: { id: psid },
          message: { text },
        }),
      }
    );
    return resp.ok
      ? { ok: true, note: `Đã gửi tin Facebook Messenger tới ${psid}` }
      : { ok: false, note: `Meta Graph HTTP ${resp.status}` };
  } catch {
    return { ok: false, note: 'Lỗi mạng khi gọi Meta Messenger API' };
  }
}

export async function ingestInboundMessage(
  env: Env,
  params: {
    userId: string;
    channel: 'telegram' | 'zalo' | 'messenger' | 'email' | 'webchat' | 'form' | 'booking';
    externalId: string;
    senderName: string;
    senderPhone?: string;
    senderEmail?: string;
    text: string;
    subject?: string;
    meta?: Record<string, unknown>;
  }
): Promise<{ contactId: string; conversationId: string; messageId: string }> {
  const now = new Date().toISOString();
  const extKey = `${params.channel}:${params.externalId}`;

  // 1. Find or create contact
  let contact = await env.DB.prepare(
    `SELECT id FROM contacts
     WHERE user_id = ?1 AND (
       (email != '' AND email = ?2) OR
       (phone != '' AND phone = ?3) OR
       source = ?4
     )
     LIMIT 1`
  )
    .bind(
      params.userId,
      params.senderEmail || '__none__',
      params.senderPhone || '__none__',
      extKey
    )
    .first<{ id: string }>();

  let contactId = contact?.id || '';
  if (!contactId) {
    contactId = `ct_${randomHex(7)}`;
    await env.DB.prepare(
      `INSERT INTO contacts (id, user_id, full_name, phone, email, company, tags_json, source, lead_score, total_value_vnd, notes, last_activity_at, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, '', ?6, ?7, 65, 0, '', ?8, ?8, ?8)`
    )
      .bind(
        contactId,
        params.userId,
        params.senderName || `Khách ${params.channel}`,
        params.senderPhone || '',
        params.senderEmail || '',
        JSON.stringify([`#${params.channel}`]),
        extKey,
        now
      )
      .run();
  } else {
    await env.DB.prepare(
      `UPDATE contacts SET last_activity_at = ?1, updated_at = ?1 WHERE id = ?2`
    )
      .bind(now, contactId)
      .run();
  }

  // 2. Find or create open conversation for this contact + channel
  let conv = await env.DB.prepare(
    `SELECT id FROM conversations
     WHERE user_id = ?1 AND contact_id = ?2 AND channel = ?3
     ORDER BY last_message_at DESC LIMIT 1`
  )
    .bind(params.userId, contactId, params.channel)
    .first<{ id: string }>();

  let conversationId = conv?.id || '';
  if (!conversationId) {
    conversationId = `cnv_${randomHex(7)}`;
    await env.DB.prepare(
      `INSERT INTO conversations (id, user_id, contact_id, channel, subject, status, unread_count, last_message_preview, last_message_at, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 'open', 1, ?6, ?7, ?7, ?7)`
    )
      .bind(
        conversationId,
        params.userId,
        contactId,
        params.channel,
        params.subject || `Tin nhắn ${params.channel.toUpperCase()}`,
        params.text.slice(0, 140),
        now
      )
      .run();
  } else {
    await env.DB.prepare(
      `UPDATE conversations
       SET status = 'open', unread_count = unread_count + 1, last_message_preview = ?1, last_message_at = ?2, updated_at = ?2
       WHERE id = ?3`
    )
      .bind(params.text.slice(0, 140), now, conversationId)
      .run();
  }

  // 3. Insert inbound message with externalId in meta_json so outbound reply routes back!
  const messageId = `msg_${randomHex(7)}`;
  const metaJson = JSON.stringify({
    externalId: params.externalId,
    ...(params.meta || {}),
  });
  await env.DB.prepare(
    `INSERT INTO messages (id, conversation_id, user_id, contact_id, channel, direction, sender_name, body, meta_json, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, 'inbound', ?6, ?7, ?8, ?9)`
  )
    .bind(
      messageId,
      conversationId,
      params.userId,
      contactId,
      params.channel,
      params.senderName || 'Khách hàng',
      params.text,
      metaJson,
      now
    )
    .run();

  return { contactId, conversationId, messageId };
}
