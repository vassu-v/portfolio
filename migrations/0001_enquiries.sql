-- Project briefs from /hire/brief/ (worker/enquiry.js). Applied once by hand; see docs/ENQUIRY.md.
CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,           -- made by the browser, one per brief
  created_at INTEGER NOT NULL,
  net TEXT,                      -- keyed hash of the network and the date, cleared after 2 days
  lane TEXT NOT NULL,            -- checked | unchecked: decides how it is announced, never whether it is kept
  solo INTEGER NOT NULL,         -- 1 = gets its own email at once, 0 = waits for the hourly digest
  notes TEXT NOT NULL,           -- why it looked odd, for the reader
  kind TEXT NOT NULL, need TEXT NOT NULL, timing TEXT NOT NULL,
  budget TEXT NOT NULL, currency TEXT NOT NULL, -- whole units, digits only, or empty
  name TEXT NOT NULL, company TEXT NOT NULL, email TEXT NOT NULL,
  sent_at INTEGER,               -- NULL until an email carrying it was accepted
  tries INTEGER NOT NULL DEFAULT 0 -- times it was refused on its own; high ones go to the back
);
CREATE INDEX IF NOT EXISTS enquiries_lane ON enquiries (lane, created_at);
CREATE INDEX IF NOT EXISTS enquiries_sent ON enquiries (sent_at);

-- One row: what the last hourly run saw. /api/health reads it.
CREATE TABLE IF NOT EXISTS health (
  id INTEGER PRIMARY KEY CHECK (id = 1), at INTEGER NOT NULL, problem TEXT NOT NULL,
  hello_at INTEGER NOT NULL,     -- last weekly "the form is alive" email
  cleaned_at INTEGER NOT NULL    -- last daily clean-up
);
