-- Wave 5 (Phase 34–38): Channel Integrations & Production Hardening

CREATE TABLE IF NOT EXISTS channel_integrations (
  user_id TEXT PRIMARY KEY,
  resend_api_key TEXT NOT NULL DEFAULT '',
  email_from TEXT NOT NULL DEFAULT '',
  telegram_bot_token TEXT NOT NULL DEFAULT '',
  telegram_bot_username TEXT NOT NULL DEFAULT '',
  zalo_oa_access_token TEXT NOT NULL DEFAULT '',
  zalo_oa_secret TEXT NOT NULL DEFAULT '',
  meta_page_access_token TEXT NOT NULL DEFAULT '',
  meta_verify_token TEXT NOT NULL DEFAULT '',
  sepay_api_key TEXT NOT NULL DEFAULT '',
  vietqr_bank_id TEXT NOT NULL DEFAULT 'MB',
  vietqr_account_no TEXT NOT NULL DEFAULT '',
  vietqr_account_name TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);
