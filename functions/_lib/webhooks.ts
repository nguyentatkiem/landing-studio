import { randomHex, type Env } from './env';

export interface WebhookConfig {
  enabled?: boolean;
  webhookUrl?: string;
  telegramBotToken?: string;
  telegramChatId?: string;
  zaloWebhookUrl?: string;
}

export interface PosConnectorsConfig {
  pancakeWebhookUrl?: string;
  pancakeApiKey?: string;
  haravanSapoWebhookUrl?: string;
  kiotVietWebhookUrl?: string;
  zaloZnsWebhookUrl?: string;
  zaloZnsTemplateId?: string;
}

export interface DispatchResult {
  targetType:
    | 'webhook'
    | 'telegram'
    | 'zalo'
    | 'pancake'
    | 'haravan-sapo'
    | 'kiotviet'
    | 'zalo-zns';
  ok: boolean;
  statusCode: number | null;
  errorMessage?: string;
}

async function logWebhook(
  env: Env,
  pageId: string,
  userId: string,
  res: DispatchResult
): Promise<void> {
  if (!env.DB) return;
  try {
    await env.DB.prepare(
      `INSERT INTO webhook_logs (id, page_id, user_id, target_type, status_code, ok, error_message, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
    )
      .bind(
        `whl_${randomHex(8)}`,
        pageId,
        userId,
        res.targetType,
        res.statusCode,
        res.ok ? 1 : 0,
        res.errorMessage ?? null,
        new Date().toISOString()
      )
      .run();
  } catch {
    // non-fatal
  }
}

function formatLeadMessage(pageName: string, slug: string, data: Record<string, string>): string {
  const lines = Object.entries(data).map(([k, v]) => `• ${k}: ${v}`);
  return [
    `🔔 LEAD MỚI TỪ LANDINGSTUDIO`,
    `📄 Trang: ${pageName} (/p/${slug})`,
    `⏰ Thời gian: ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`,
    `──────────────`,
    ...(lines.length > 0 ? lines : ['(Không có dữ liệu trường)']),
  ].join('\n');
}

async function postJsonTarget(
  env: Env,
  pageId: string,
  userId: string,
  targetType: DispatchResult['targetType'],
  url: string,
  payload: Record<string, unknown>,
  extraHeaders?: Record<string, string>
): Promise<DispatchResult> {
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(extraHeaders || {}) },
      body: JSON.stringify(payload),
    });
    const r: DispatchResult = {
      targetType,
      ok: resp.ok,
      statusCode: resp.status,
      errorMessage: resp.ok ? undefined : `HTTP ${resp.status}`,
    };
    await logWebhook(env, pageId, userId, r);
    return r;
  } catch (err) {
    const r: DispatchResult = {
      targetType,
      ok: false,
      statusCode: null,
      errorMessage: err instanceof Error ? err.message : 'Network error',
    };
    await logWebhook(env, pageId, userId, r);
    return r;
  }
}

export async function dispatchLeadWebhooks(
  env: Env,
  params: {
    pageId: string;
    userId: string;
    pageName: string;
    slug: string;
    webhooks?: WebhookConfig;
    posConnectors?: PosConnectorsConfig;
    leadData: Record<string, string>;
    force?: boolean;
  }
): Promise<DispatchResult[]> {
  const results: DispatchResult[] = [];
  const timestamp = new Date().toISOString();
  const cfg = params.webhooks;

  if (cfg && (cfg.enabled || params.force)) {
    // 1. Custom Webhook / Google Sheets / Make / n8n
    if (cfg.webhookUrl?.trim()) {
      results.push(
        await postJsonTarget(env, params.pageId, params.userId, 'webhook', cfg.webhookUrl.trim(), {
          event: 'lead.created',
          pageId: params.pageId,
          pageName: params.pageName,
          slug: params.slug,
          data: params.leadData,
          timestamp,
        })
      );
    }

    // 2. Telegram Bot API
    if (cfg.telegramBotToken?.trim() && cfg.telegramChatId?.trim()) {
      const token = cfg.telegramBotToken.trim();
      const chatId = cfg.telegramChatId.trim();
      const text = formatLeadMessage(params.pageName, params.slug, params.leadData);
      try {
        const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text }),
        });
        const body = (await resp.json().catch(() => ({}))) as { ok?: boolean; description?: string };
        const r: DispatchResult = {
          targetType: 'telegram',
          ok: resp.ok && body.ok !== false,
          statusCode: resp.status,
          errorMessage: body.ok === false ? body.description : resp.ok ? undefined : `HTTP ${resp.status}`,
        };
        results.push(r);
        await logWebhook(env, params.pageId, params.userId, r);
      } catch (err) {
        const r: DispatchResult = {
          targetType: 'telegram',
          ok: false,
          statusCode: null,
          errorMessage: err instanceof Error ? err.message : 'Telegram request failed',
        };
        results.push(r);
        await logWebhook(env, params.pageId, params.userId, r);
      }
    }

    // 3. Zalo / Slack / Discord / Lark Webhook
    if (cfg.zaloWebhookUrl?.trim()) {
      const text = formatLeadMessage(params.pageName, params.slug, params.leadData);
      results.push(
        await postJsonTarget(env, params.pageId, params.userId, 'zalo', cfg.zaloWebhookUrl.trim(), {
          text,
          content: text,
          pageName: params.pageName,
          slug: params.slug,
          data: params.leadData,
          timestamp,
        })
      );
    }
  }

  // Phase 15: Vietnamese POS & ZNS Ecosystem Connectors
  const pos = params.posConnectors;
  if (pos) {
    const customerName = params.leadData.fullName || params.leadData.name || 'Khách Landing Page';
    const customerPhone = params.leadData.phone || params.leadData.sdt || '';
    const customerAddress = params.leadData.address || '';

    if (pos.pancakeWebhookUrl?.trim()) {
      results.push(
        await postJsonTarget(
          env,
          params.pageId,
          params.userId,
          'pancake',
          pos.pancakeWebhookUrl.trim(),
          {
            source: 'LandingStudio',
            bill_full_name: customerName,
            bill_phone_number: customerPhone,
            shipping_address: { full_address: customerAddress },
            note: `${params.pageName} | ${params.leadData.product || ''}`,
            custom_fields: params.leadData,
            created_at: timestamp,
          },
          pos.pancakeApiKey ? { 'x-api-key': pos.pancakeApiKey.trim() } : undefined
        )
      );
    }

    if (pos.haravanSapoWebhookUrl?.trim()) {
      results.push(
        await postJsonTarget(
          env,
          params.pageId,
          params.userId,
          'haravan-sapo',
          pos.haravanSapoWebhookUrl.trim(),
          {
            order: {
              source_name: 'LandingStudio',
              note: params.pageName,
              customer: { first_name: customerName, phone: customerPhone },
              shipping_address: { address1: customerAddress, phone: customerPhone, name: customerName },
              attributes: params.leadData,
            },
          }
        )
      );
    }

    if (pos.kiotVietWebhookUrl?.trim()) {
      results.push(
        await postJsonTarget(
          env,
          params.pageId,
          params.userId,
          'kiotviet',
          pos.kiotVietWebhookUrl.trim(),
          {
            code: params.leadData.orderCode || `LS${Date.now().toString().slice(-6)}`,
            customerName,
            customerPhone,
            deliveryAddress: customerAddress,
            description: `${params.pageName}: ${JSON.stringify(params.leadData)}`,
            purchaseDate: timestamp,
          }
        )
      );
    }

    if (pos.zaloZnsWebhookUrl?.trim()) {
      results.push(
        await postJsonTarget(
          env,
          params.pageId,
          params.userId,
          'zalo-zns',
          pos.zaloZnsWebhookUrl.trim(),
          {
            phone: customerPhone,
            template_id: pos.zaloZnsTemplateId || 'order_confirm',
            template_data: {
              customer_name: customerName,
              order_code: params.leadData.orderCode || params.slug,
              product_name: params.leadData.product || params.pageName,
              total_price: params.leadData.total || '',
            },
          }
        )
      );
    }
  }

  return results;
}
