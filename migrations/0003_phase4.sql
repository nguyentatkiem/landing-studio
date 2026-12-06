CREATE TABLE IF NOT EXISTS ab_tests (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'paused',
  split_ratio INTEGER NOT NULL DEFAULT 50,
  variant_b_json TEXT NOT NULL,
  views_a INTEGER NOT NULL DEFAULT 0,
  views_b INTEGER NOT NULL DEFAULT 0,
  leads_a INTEGER NOT NULL DEFAULT 0,
  leads_b INTEGER NOT NULL DEFAULT 0,
  winner TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ab_tests_user ON ab_tests(user_id);
CREATE INDEX IF NOT EXISTS idx_ab_tests_page ON ab_tests(page_id);
