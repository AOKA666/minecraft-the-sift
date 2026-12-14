-- The site's first-party event log for the SiteEvents kit (POST
-- /api/_site/events). Aggregate events keep sid empty; consented session
-- events carry it. Event names the Worker records itself are never accepted
-- from the page; the endpoint refuses them.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '/',
  props TEXT,
  sid TEXT NOT NULL DEFAULT '',
  occurred_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_events_name_time ON shipsite_events (name, occurred_at);
