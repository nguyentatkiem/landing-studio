import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';
import { dispatchEmail, getUserIntegrations, maskSecret } from '../../_lib/integrations';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const origin = new URL(request.url).origin;
  const cfg = await getUserIntegrations(env, user.id);

  // Also check raw user-level row so UI knows what's configured at workspace vs global level
  const row = env.DB
    ? await env.DB.prepare('SELECT * FROM channel_integrations WHERE user_id = ?1')
        .bind(user.id)
        .first<Record<string, any>>()
        .catch(() => null)
    : null;

  return json({
    integrations: {
      resendConfigured: Boolean(cfg.resendApiKey),
      resendMasked: maskSecret(row?.resend_api_key || ''),
      emailFrom: cfg.emailFrom,
      telegramConfigured: Boolean(cfg.telegramBotToken),
      telegramMasked: maskSecret(cfg.telegramBotToken),
      telegramBotUsername: cfg.telegramBotUsername,
      zaloConfigured: Boolean(cfg.zaloOaAccessToken),
      zaloMasked: maskSecret(cfg.zaloOaAccessToken),
      metaConfigured: Boolean(cfg.metaPageAccessToken),
      metaMasked: maskSecret(cfg.metaPageAccessToken),
      metaVerifyToken: cfg.metaVerifyToken,
      sepayConfigured: Boolean(cfg.sepayApiKey),
      sepayMasked: maskSecret(row?.sepay_api_key || ''),
      vietqrBankId: cfg.vietqrBankId,
      vietqrAccountNo: cfg.vietqrAccountNo,
      vietqrAccountName: cfg.vietqrAccountName,
      updatedAt: cfg.updatedAt,
    },
    webhooks: {
      sepay: `${origin}/api/billing/webhook`,
      telegram: `${origin}/api/webhooks/telegram/${user.id}`,
      zalo: `${origin}/api/webhooks/zalo/${user.id}`,
      meta: `${origin}/api/webhooks/meta/${user.id}`,
      cron: `${origin}/api/automation/run-scheduled`,
    },
    platformStatus: {
      db: Boolean(env.DB),
      ai: Boolean(env.AI),
      r2: Boolean(env.ASSETS_BUCKET),
      globalResend: Boolean(env.RESEND_API_KEY),
      cronSecret: Boolean(env.CRON_SECRET),
    },
  });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const origin = new URL(request.url).origin;
  const body = (await request.json().catch(() => ({}))) as Record<string, any>;

  // Action: Test Email via Resend
  if (body.action === 'testEmail') {
    const to = String(body.to || user.email).trim();
    const res = await dispatchEmail(env, user.id, {
      to,
      subject: '✅ Kiểm tra kết nối Email Resend — LandingStudio',
      html: `<div style="font-family:sans-serif;line-height:1.6"><h2>Kết nối Email thành công!</h2><p>Email này được gửi trực tiếp từ tài khoản <strong>${user.name}</strong> trên <strong>LandingStudio</strong> (${origin}).</p></div>`,
    });
    return json({ ok: res.ok, mode: res.mode, note: res.note });
  }

  // Action: 1-Click Register Telegram Bot Webhook
  if (body.action === 'registerTelegramWebhook') {
    const cfg = await getUserIntegrations(env, user.id);
    const token = String(body.telegramBotToken || cfg.telegramBotToken || '').trim();
    if (!token) return errorJson('Vui lòng nhập Telegram Bot Token trước', 400);

    const webhookUrl = `${origin}/api/webhooks/telegram/${user.id}`;
    try {
      const [meResp, setResp] = await Promise.all([
        fetch(`https://api.telegram.org/bot${token}/getMe`),
        fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ url: webhookUrl }),
        }),
      ]);
      const meJson = (await meResp.json().catch(() => ({}))) as any;
      const setJson = (await setResp.json().catch(() => ({}))) as any;
      if (!setResp.ok || !setJson?.ok) {
        return errorJson(`Telegram setWebhook thất bại: ${setJson?.description || setResp.status}`, 400);
      }
      const botUsername = String(meJson?.result?.username || '');
      const now = new Date().toISOString();
      await env.DB.prepare(
        `INSERT INTO channel_integrations (user_id, telegram_bot_token, telegram_bot_username, updated_at)
         VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(user_id) DO UPDATE SET
           telegram_bot_token = excluded.telegram_bot_token,
           telegram_bot_username = excluded.telegram_bot_username,
           updated_at = excluded.updated_at`
      )
        .bind(user.id, token, botUsername, now)
        .run();

      return json({
        ok: true,
        botUsername,
        webhookUrl,
        note: `Đã gắn Webhook 2 chiều thành công cho @${botUsername || 'TelegramBot'}!`,
      });
    } catch {
      return errorJson('Không thể kết nối tới api.telegram.org', 502);
    }
  }

  // Save / Upsert channel_integrations (preserve existing secrets if field omitted/empty)
  const existing = await env.DB.prepare('SELECT * FROM channel_integrations WHERE user_id = ?1')
    .bind(user.id)
    .first<Record<string, any>>()
    .catch(() => null);

  const keepOrSet = (incoming: unknown, current: unknown, fallback = '') => {
    if (incoming === undefined || incoming === null) return String(current ?? fallback);
    const s = String(incoming).trim();
    if (s === '') return String(current ?? fallback);
    if (s === '__CLEAR__') return '';
    return s;
  };

  const now = new Date().toISOString();
  const next = {
    resendApiKey: keepOrSet(body.resendApiKey, existing?.resend_api_key),
    emailFrom: keepOrSet(body.emailFrom, existing?.email_from, 'LandingStudio <no-reply@takiuni.com>'),
    telegramBotToken: keepOrSet(body.telegramBotToken, existing?.telegram_bot_token),
    telegramBotUsername: keepOrSet(body.telegramBotUsername, existing?.telegram_bot_username),
    zaloOaAccessToken: keepOrSet(body.zaloOaAccessToken, existing?.zalo_oa_access_token),
    zaloOaSecret: keepOrSet(body.zaloOaSecret, existing?.zalo_oa_secret),
    metaPageAccessToken: keepOrSet(body.metaPageAccessToken, existing?.meta_page_access_token),
    metaVerifyToken: keepOrSet(body.metaVerifyToken, existing?.meta_verify_token, 'landingstudio_verify_2026'),
    sepayApiKey: keepOrSet(body.sepayApiKey, existing?.sepay_api_key),
    vietqrBankId: keepOrSet(body.vietqrBankId, existing?.vietqr_bank_id, 'MB'),
    vietqrAccountNo: keepOrSet(body.vietqrAccountNo, existing?.vietqr_account_no),
    vietqrAccountName: keepOrSet(body.vietqrAccountName, existing?.vietqr_account_name),
  };

  await env.DB.prepare(
    `INSERT INTO channel_integrations (
       user_id, resend_api_key, email_from, telegram_bot_token, telegram_bot_username,
       zalo_oa_access_token, zalo_oa_secret, meta_page_access_token, meta_verify_token,
       sepay_api_key, vietqr_bank_id, vietqr_account_no, vietqr_account_name, updated_at
     ) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14)
     ON CONFLICT(user_id) DO UPDATE SET
       resend_api_key = excluded.resend_api_key,
       email_from = excluded.email_from,
       telegram_bot_token = excluded.telegram_bot_token,
       telegram_bot_username = excluded.telegram_bot_username,
       zalo_oa_access_token = excluded.zalo_oa_access_token,
       zalo_oa_secret = excluded.zalo_oa_secret,
       meta_page_access_token = excluded.meta_page_access_token,
       meta_verify_token = excluded.meta_verify_token,
       sepay_api_key = excluded.sepay_api_key,
       vietqr_bank_id = excluded.vietqr_bank_id,
       vietqr_account_no = excluded.vietqr_account_no,
       vietqr_account_name = excluded.vietqr_account_name,
       updated_at = excluded.updated_at`
  )
    .bind(
      user.id,
      next.resendApiKey,
      next.emailFrom,
      next.telegramBotToken,
      next.telegramBotUsername,
      next.zaloOaAccessToken,
      next.zaloOaSecret,
      next.metaPageAccessToken,
      next.metaVerifyToken,
      next.sepayApiKey,
      next.vietqrBankId,
      next.vietqrAccountNo,
      next.vietqrAccountName,
      now
    )
    .run();

  return json({ ok: true, updatedAt: now });
};
