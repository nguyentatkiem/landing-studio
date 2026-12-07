-- Wave 3 (Phase 27 & 28): Reputation 5-Star Management, AI Social Content Planner, Agency Sub-Accounts, Snapshots & White-Label

-- Phase 27: Reputation Reviews & Settings
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  page_slug TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  rating INTEGER NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  routed_to TEXT NOT NULL DEFAULT 'google',
  status TEXT NOT NULL DEFAULT 'published',
  ai_reply_draft TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reviews_user ON reviews(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS reputation_settings (
  user_id TEXT PRIMARY KEY,
  settings_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Phase 27: AI Social Content Planner
CREATE TABLE IF NOT EXISTS social_posts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'facebook',
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  hashtags TEXT NOT NULL DEFAULT '',
  scheduled_date TEXT NOT NULL,
  scheduled_time TEXT NOT NULL DEFAULT '09:00',
  status TEXT NOT NULL DEFAULT 'scheduled',
  source_page_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_social_posts_user ON social_posts(user_id, scheduled_date ASC);

-- Phase 28: Agency Sub-Accounts, White-Label & Industry Snapshots
CREATE TABLE IF NOT EXISTS agency_subaccounts (
  id TEXT PRIMARY KEY,
  agency_user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  industry TEXT NOT NULL DEFAULT 'Đa ngành',
  owner_email TEXT NOT NULL,
  custom_domain TEXT,
  logo_url TEXT,
  primary_color TEXT NOT NULL DEFAULT '#4f46e5',
  status TEXT NOT NULL DEFAULT 'active',
  snapshot_applied TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_subaccounts_agency ON agency_subaccounts(agency_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS whitelabel_settings (
  user_id TEXT PRIMARY KEY,
  settings_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agency_snapshots (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  share_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  industry TEXT NOT NULL DEFAULT 'Đa ngành',
  bundle_summary TEXT NOT NULL DEFAULT '',
  installs_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_snapshots_user ON agency_snapshots(user_id, created_at DESC);
