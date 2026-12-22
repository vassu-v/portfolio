-- Project briefs from /hire/ (worker/enquiry.js). Applied once by hand; see docs/ENQUIRY.md.
CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,           -- made by the browser, one per brief
  created_at INTEGER NOT NULL,
  net TEXT,                      -- keyed hash of the network, new key every day, cleared after 2 days
  lane TEXT NOT NULL,            -- checked | unchecked: decides how it is announced, never whether it is kept
  solo INTEGER NOT NULL,         -- 1 = gets its own email at once, 0 = waits for the hourly digest
  notes TEXT NOT NULL,           -- why it looked odd, for the reader
  kind TEXT NOT NULL, need TEXT NOT NULL, timing TEXT NOT NULL, budget TEXT NOT NULL,
  name TEXT NOT NULL, email TEXT NOT NULL,
  sent_at INTEGER                -- NULL until an email carrying it was accepted
);
CREATE INDEX IF NOT EXISTS enquiries_created ON enquiries (created_at);
CREATE INDEX IF NOT EXISTS enquiries_unsent ON enquiries (created_at) WHERE sent_at IS NULL;

-- One row: what the last hourly run saw. /api/health reads it.
CREATE TABLE IF NOT EXISTS health (id INTEGER PRIMARY KEY CHECK (id = 1), at INTEGER NOT NULL, problem TEXT NOT NULL);
