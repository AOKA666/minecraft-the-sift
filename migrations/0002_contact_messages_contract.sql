-- The platform contract for shipsite_contact_messages (backend-contract.md
-- migration 0001): id TEXT "msg_" + 16 lowercase hex, path TEXT (the page the
-- message was sent from), payload TEXT (JSON with name, email, message and any
-- other field the form has), created_at TEXT (ISO). The 0001 shape (integer id,
-- one column per field, sqlite datetime) is not readable by the inbox probe,
-- so it is folded into the contract shape, keeping any rows already stored.
CREATE TABLE shipsite_contact_messages_contract (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);
INSERT INTO shipsite_contact_messages_contract (id, path, payload, created_at)
SELECT
  'msg_' || lower(hex(randomblob(8))),
  '/contact/',
  json_object('name', name, 'email', email, 'message', message, 'ip', ip),
  strftime('%Y-%m-%dT%H:%M:%fZ', created_at)
  FROM shipsite_contact_messages;
DROP TABLE shipsite_contact_messages;
ALTER TABLE shipsite_contact_messages_contract RENAME TO shipsite_contact_messages;
CREATE INDEX IF NOT EXISTS idx_contact_ip_created
  ON shipsite_contact_messages (json_extract(payload, '$.ip'), created_at);
