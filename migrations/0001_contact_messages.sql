-- The site's one write store: contact messages for the owner's Studio inbox.
-- Contract: backend-contract.md migration 0001_contact_messages.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  ip TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_contact_ip_created ON shipsite_contact_messages (ip, created_at);
