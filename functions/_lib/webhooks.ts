import { randomHex, type Env } from './env';

export interface WebhookConfig {
  enabled?: boolean;
  webhookUrl?: string;
  telegramBotToken?: string;
  telegramChatId?: string;
  zaloWebhookUrl?: string;
}

export interface DispatchResult {
  targetType: 'webhook' | 'telegram' | 'zalo';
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
    // non-fatal logging failure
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

export async function dispatchLeadWebhooks(
  env: Env,
  params: {
    pageId: string;
    userId: string;
    pageName: string;
    slug: string;
    webhooks?: WebhookConfig;
    leadData: Record<string, string>;
    force?: boolean;
  }
): Promise<DispatchResult[]> {
  const cfg = params.webhooks;
  if (!cfg || (!cfg.enabled && !params.force)) return [];

  const results: DispatchResult[] = [];
  const timestamp = new Date().toISOString();

  // 1. Custom Webhook / Google Sheets Apps Script / Make / n8n
  if (cfg.webhookUrl?.trim()) {
    const url = cfg.webhookUrl.trim();
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          event: 'lead.created',
          pageId: params.pageId,
          pageName: params.pageName,
          slug: params.slug,
          data: params.leadData,
          timestamp,
        }),
      });
      const r: DispatchResult = {
        targetType: 'webhook',
        ok: resp.ok,
        statusCode: resp.status,
        errorMessage: resp.ok ? undefined : `HTTP ${resp.status}`,
      };
      results.push(r);
      await logWebhook(env, params.pageId, params.userId, r);
    } catch (err) {
      const r: DispatchResult = {
        targetType: 'webhook',
        ok: false,
        statusCode: null,
        errorMessage: err instanceof Error ? err.message : 'Network error',
      };
      results.push(r);
      await logWebhook(env, params.pageId, params.userId, r);
    }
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
    const url = cfg.zaloWebhookUrl.trim();
    const text = formatLeadMessage(params.pageName, params.slug, params.leadData);
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          text,
          content: text,
          pageName: params.pageName,
          slug: params.slug,
          data: params.leadData,
          timestamp,
        }),
      });
      const r: DispatchResult = {
        targetType: 'zalo',
        ok: resp.ok,
        statusCode: resp.status,
        errorMessage: resp.ok ? undefined : `HTTP ${resp.status}`,
      };
      results.push(r);
      await logWebhook(env, params.pageId, params.userId, r);
    } catch (err) {
      const r: DispatchResult = {
        targetType: 'zalo',
        ok: false,
        statusCode: null,
        errorMessage: err instanceof Error ? err.message : 'Zalo/Chat webhook failed',
      };
      results.push(r);
      await logWebhook(env, params.pageId, params.userId, r);
    }
  }

  return results;
}
