-- Wave 1 (Phase 21, 22, 23): Unified Inbox, Contacts 360°, Multi-Pipeline Opportunities & Email Marketing

-- Phase 21: Smart Contacts 360° & Activity Timeline
CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  tags_json TEXT NOT NULL DEFAULT '[]',
  ltv_vnd INTEGER NOT NULL DEFAULT 0,
  source TEXT,
  lifecycle TEXT NOT NULL DEFAULT 'lead',
  notes TEXT,
  last_activity_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contacts_user ON contacts(user_id, last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_contacts_phone ON contacts(user_id, phone);
CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(user_id, email);

CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  contact_id TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'form',
  subject TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  unread_count INTEGER NOT NULL DEFAULT 0,
  last_message_preview TEXT NOT NULL DEFAULT '',
  last_message_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations(user_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_contact ON conversations(contact_id);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  contact_id TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'form',
  direction TEXT NOT NULL DEFAULT 'inbound',
  sender_name TEXT NOT NULL,
  body TEXT NOT NULL,
  meta_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id, created_at ASC);

CREATE TABLE IF NOT EXISTS contact_activities (
  id TEXT PRIMARY KEY,
  contact_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  activity_type TEXT NOT NULL,
  title TEXT NOT NULL,
  detail_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contact_activities_contact ON contact_activities(contact_id, created_at DESC);

-- Phase 22: Multi-Pipeline Opportunities & Revenue Forecast
CREATE TABLE IF NOT EXISTS pipelines (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  stages_json TEXT NOT NULL DEFAULT '[]',
  is_default INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pipelines_user ON pipelines(user_id);

CREATE TABLE IF NOT EXISTS opportunities (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  pipeline_id TEXT NOT NULL,
  stage_id TEXT NOT NULL,
  contact_id TEXT,
  title TEXT NOT NULL,
  value_vnd INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open',
  owner_name TEXT NOT NULL DEFAULT 'Admin',
  source TEXT,
  lost_reason TEXT,
  expected_close_date TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_opportunities_pipeline ON opportunities(user_id, pipeline_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_opportunities_contact ON opportunities(contact_id);

-- Phase 23: Visual Email Marketing Campaigns, Drip Sequences & Edge Tracking
CREATE TABLE IF NOT EXISTS email_campaigns (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'broadcast',
  status TEXT NOT NULL DEFAULT 'draft',
  subject TEXT NOT NULL,
  preheader TEXT,
  target_tag TEXT,
  blocks_json TEXT NOT NULL DEFAULT '[]',
  steps_json TEXT NOT NULL DEFAULT '[]',
  sent_count INTEGER NOT NULL DEFAULT 0,
  open_count INTEGER NOT NULL DEFAULT 0,
  click_count INTEGER NOT NULL DEFAULT 0,
  unsub_count INTEGER NOT NULL DEFAULT 0,
  last_sent_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_email_campaigns_user ON email_campaigns(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS email_events (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL,
  user_id TEXT,
  contact_id TEXT,
  recipient_email TEXT,
  event_type TEXT NOT NULL,
  target_url TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_email_events_campaign ON email_events(campaign_id, event_type);
