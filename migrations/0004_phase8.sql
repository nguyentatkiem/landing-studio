CREATE TABLE IF NOT EXISTS page_events (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  device TEXT NOT NULL DEFAULT 'desktop',
  referrer TEXT,
  country TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_page_events_user_date ON page_events(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_page_events_page_date ON page_events(page_id, created_at);

ALTER TABLE leads ADD COLUMN status TEXT NOT NULL DEFAULT 'new';
ALTER TABLE leads ADD COLUMN notes TEXT;
ALTER TABLE leads ADD COLUMN utm_source TEXT;
ALTER TABLE leads ADD COLUMN utm_campaign TEXT;
ALTER TABLE leads ADD COLUMN device TEXT;
ALTER TABLE leads ADD COLUMN updated_at TEXT;
