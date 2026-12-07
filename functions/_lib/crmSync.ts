import { randomHex, type Env } from './env';

export interface InboundCrmPayload {
  userId: string;
  pageName: string;
  channel: 'webchat' | 'form' | 'booking' | 'email' | 'zalo' | 'telegram';
  fullName?: string;
  phone?: string;
  email?: string;
  source?: string;
  tags?: string[];
  messageBody: string;
  activityType: 'form_submit' | 'booking' | 'chat';
  activityTitle: string;
  dealValueVnd?: number;
  createOpportunity?: boolean;
  meta?: Record<string, unknown>;
}

const DEFAULT_STAGES = [
  { id: 'stg_new', name: 'Lead Mới Vào', color: '#0ea5e9', winProbability: 15 },
  { id: 'stg_contacted', name: 'Đã Tư Vấn', color: '#6366f1', winProbability: 35 },
  { id: 'stg_proposal', name: 'Đã Gửi Báo Giá', color: '#f59e0b', winProbability: 65 },
  { id: 'stg_negotiation', name: 'Chốt Đơn / Chờ CK', color: '#ec4899', winProbability: 85 },
  { id: 'stg_won', name: 'Đã Thu Tiền (Won)', color: '#10b981', winProbability: 100 },
];

const BOOKING_STAGES = [
  { id: 'stg_bk_new', name: 'Đặt Lịch Mới', color: '#0ea5e9', winProbability: 25 },
  { id: 'stg_bk_confirmed', name: 'Đã Xác Nhận Hẹn', color: '#8b5cf6', winProbability: 50 },
  { id: 'stg_bk_arrived', name: 'Đã Đến Showroom', color: '#f59e0b', winProbability: 75 },
  { id: 'stg_bk_closed', name: 'Chốt Liệu Trình VIP', color: '#10b981', winProbability: 100 },
];

export async function ensureDefaultPipelines(env: Env, userId: string): Promise<{ id: string; firstStageId: string }> {
  const existing = await env.DB.prepare(
    `SELECT id, stages_json as stagesJson FROM pipelines WHERE user_id = ?1 ORDER BY is_default DESC, created_at ASC LIMIT 1`
  )
    .bind(userId)
    .first<{ id: string; stagesJson: string }>();

  if (existing) {
    const stages = JSON.parse(existing.stagesJson || '[]');
    return { id: existing.id, firstStageId: stages[0]?.id || 'stg_new' };
  }

  const now = new Date().toISOString();
  const mainId = `pipe_${randomHex(6)}`;
  const bookingId = `pipe_${randomHex(6)}`;

  await Promise.all([
    env.DB.prepare(
      `INSERT INTO pipelines (id, user_id, name, description, stages_json, is_default, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?6)`
    )
      .bind(
        mainId,
        userId,
        'Pipeline Bán Hàng Chính (TMĐT & B2B)',
        'Theo dõi cơ hội từ lúc vào phễu tới khi chốt hợp đồng / thanh toán VietQR',
        JSON.stringify(DEFAULT_STAGES),
        now
      )
      .run(),
    env.DB.prepare(
      `INSERT INTO pipelines (id, user_id, name, description, stages_json, is_default, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 0, ?6, ?6)`
    )
      .bind(
        bookingId,
        userId,
        'Pipeline Tư Vấn Dịch Vụ / Spa / Clinic',
        'Chăm sóc khách đặt lịch hẹn Booking Calendar tới khi chốt liệu trình VIP',
        JSON.stringify(BOOKING_STAGES),
        now
      )
      .run(),
  ]);

  return { id: mainId, firstStageId: 'stg_new' };
}

export function extractContactFields(data: Record<string, string>): {
  fullName: string;
  phone: string;
  email: string;
  estimatedValueVnd: number;
} {
  let fullName = '';
  let phone = '';
  let email = '';
  let estimatedValueVnd = 0;

  for (const [k, raw] of Object.entries(data || {})) {
    const key = k.toLowerCase();
    const val = String(raw ?? '').trim();
    if (!val) continue;
    if (!fullName && /(fullname|name|họ|tên|khách)/i.test(key)) fullName = val;
    if (!phone && /(phone|sdt|tel|điện thoại|zalo)/i.test(key)) {
      phone = val.replace(/[\s.-]/g, '').replace(/^\+84/, '0');
    }
    if (!email && /(email|mail)/i.test(key) && val.includes('@')) email = val.toLowerCase();
    if (!estimatedValueVnd && /(total|price|amount|giá|tong)/i.test(key)) {
      const digits = Number(val.replace(/[^\d]/g, ''));
      if (digits >= 10000 && digits <= 5000000000) estimatedValueVnd = digits;
    }
  }

  return {
    fullName: fullName || phone || email || 'Khách hàng mới',
    phone,
    email,
    estimatedValueVnd,
  };
}

export async function syncInboundToCrm(env: Env, payload: InboundCrmPayload): Promise<{ contactId: string; conversationId: string } | null> {
  if (!env.DB) return null;
  try {
    const now = new Date().toISOString();
    const cleanPhone = (payload.phone || '').replace(/[\s.-]/g, '').replace(/^\+84/, '0').trim();
    const cleanEmail = (payload.email || '').trim().toLowerCase();
    const fullName = (payload.fullName || cleanPhone || cleanEmail || 'Khách hàng mới').slice(0, 120);
    const incomingTags = Array.from(new Set((payload.tags || []).filter(Boolean)));

    // 1. Find or upsert Contact 360° (dedup by phone or email)
    let contact: Record<string, any> | null = null;
    if (cleanPhone) {
      contact = await env.DB.prepare(
        `SELECT * FROM contacts WHERE user_id = ?1 AND phone = ?2 LIMIT 1`
      )
        .bind(payload.userId, cleanPhone)
        .first<Record<string, any>>();
    }
    if (!contact && cleanEmail) {
      contact = await env.DB.prepare(
        `SELECT * FROM contacts WHERE user_id = ?1 AND email = ?2 LIMIT 1`
      )
        .bind(payload.userId, cleanEmail)
        .first<Record<string, any>>();
    }

    let contactId = '';
    if (contact) {
      contactId = contact.id;
      const mergedTags = Array.from(
        new Set([...(JSON.parse(contact.tags_json || '[]') as string[]), ...incomingTags])
      );
      const nextLtv = Number(contact.ltv_vnd || 0) + Math.max(0, Number(payload.dealValueVnd || 0));
      await env.DB.prepare(
        `UPDATE contacts
         SET full_name = ?1, phone = COALESCE(NULLIF(?2, ''), phone), email = COALESCE(NULLIF(?3, ''), email),
             tags_json = ?4, ltv_vnd = ?5, last_activity_at = ?6, updated_at = ?6
         WHERE id = ?7`
      )
        .bind(
          contact.full_name && contact.full_name !== 'Khách hàng mới' ? contact.full_name : fullName,
          cleanPhone,
          cleanEmail,
          JSON.stringify(mergedTags),
          nextLtv,
          now,
          contactId
        )
        .run();
    } else {
      contactId = `cnt_${randomHex(7)}`;
      await env.DB.prepare(
        `INSERT INTO contacts (id, user_id, full_name, phone, email, tags_json, ltv_vnd, source, lifecycle, notes, last_activity_at, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'lead', '', ?9, ?9, ?9)`
      )
        .bind(
          contactId,
          payload.userId,
          fullName,
          cleanPhone || null,
          cleanEmail || null,
          JSON.stringify(incomingTags),
          Math.max(0, Number(payload.dealValueVnd || 0)),
          payload.source || payload.pageName,
          now
        )
        .run();
    }

    // 2. Append Activity Timeline item
    await env.DB.prepare(
      `INSERT INTO contact_activities (id, contact_id, user_id, activity_type, title, detail_json, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
    )
      .bind(
        `act_${randomHex(7)}`,
        contactId,
        payload.userId,
        payload.activityType,
        payload.activityTitle.slice(0, 220),
        JSON.stringify(payload.meta || {}),
        now
      )
      .run();

    // 3. Upsert Conversation & insert Inbound Message
    const existingConv = await env.DB.prepare(
      `SELECT id FROM conversations WHERE user_id = ?1 AND contact_id = ?2 AND status = 'open' ORDER BY last_message_at DESC LIMIT 1`
    )
      .bind(payload.userId, contactId)
      .first<{ id: string }>();

    const preview = payload.messageBody.slice(0, 140);
    let conversationId = existingConv?.id || '';

    if (conversationId) {
      await env.DB.prepare(
        `UPDATE conversations
         SET channel = ?1, unread_count = unread_count + 1, last_message_preview = ?2, last_message_at = ?3, updated_at = ?3
         WHERE id = ?4`
      )
        .bind(payload.channel, preview, now, conversationId)
        .run();
    } else {
      conversationId = `cnv_${randomHex(7)}`;
      await env.DB.prepare(
        `INSERT INTO conversations (id, user_id, contact_id, channel, subject, status, unread_count, last_message_preview, last_message_at, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, 'open', 1, ?6, ?7, ?7, ?7)`
      )
        .bind(
          conversationId,
          payload.userId,
          contactId,
          payload.channel,
          `[${payload.pageName}] ${fullName}`,
          preview,
          now
        )
        .run();
    }

    await env.DB.prepare(
      `INSERT INTO messages (id, conversation_id, user_id, contact_id, channel, direction, sender_name, body, meta_json, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 'inbound', ?6, ?7, ?8, ?9)`
    )
      .bind(
        `msg_${randomHex(7)}`,
        conversationId,
        payload.userId,
        contactId,
        payload.channel,
        fullName,
        payload.messageBody.slice(0, 2000),
        JSON.stringify(payload.meta || {}),
        now
      )
      .run();

    // 4. Auto-create Opportunity in default Pipeline if requested & no open deal exists
    if (payload.createOpportunity) {
      const openOpp = await env.DB.prepare(
        `SELECT id FROM opportunities WHERE user_id = ?1 AND contact_id = ?2 AND status = 'open' LIMIT 1`
      )
        .bind(payload.userId, contactId)
        .first();

      if (!openOpp) {
        const defPipe = await ensureDefaultPipelines(env, payload.userId);
        const oppId = `opp_${randomHex(7)}`;
        const val = Math.max(0, Number(payload.dealValueVnd || 0)) || 1500000;
        await env.DB.prepare(
          `INSERT INTO opportunities (id, user_id, pipeline_id, stage_id, contact_id, title, value_vnd, status, owner_name, source, notes, created_at, updated_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'open', 'Admin', ?8, ?9, ?10, ?10)`
        )
          .bind(
            oppId,
            payload.userId,
            defPipe.id,
            defPipe.firstStageId,
            contactId,
            `${fullName} — ${payload.pageName}`,
            val,
            payload.source || 'direct',
            preview,
            now
          )
          .run();
      }
    }

    return { contactId, conversationId };
  } catch {
    return null;
  }
}
