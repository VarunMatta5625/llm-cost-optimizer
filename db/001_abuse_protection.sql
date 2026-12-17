-- Abuse protection for the plain-English intake route.
-- Money is stored as integer micro-dollars (1 USD = 1,000,000) so there is no float drift.

CREATE TABLE IF NOT EXISTS daily_spend (
  day    date PRIMARY KEY,                 -- UTC day
  micros bigint NOT NULL DEFAULT 0 CHECK (micros >= 0)
);

-- Fixed-window hit counter, keyed by "<route>:<hashed ip>".
CREATE TABLE IF NOT EXISTS rate_hits (
  key          text        NOT NULL,
  window_start timestamptz NOT NULL,
  hits         integer     NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);

-- Old windows are never read again; this index lets a cleanup delete them cheaply.
CREATE INDEX IF NOT EXISTS rate_hits_window_idx ON rate_hits (window_start);
