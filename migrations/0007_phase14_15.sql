CREATE TABLE IF NOT EXISTS heatmap_points (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  x_pct REAL NOT NULL,
  y_pct REAL NOT NULL,
  scroll_depth INTEGER NOT NULL DEFAULT 0,
  device TEXT NOT NULL DEFAULT 'desktop',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_heatmap_page_date ON heatmap_points(page_id, created_at);

CREATE TABLE IF NOT EXISTS password_resets (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
