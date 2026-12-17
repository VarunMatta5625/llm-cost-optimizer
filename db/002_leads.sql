-- Visitors who ask for a call or for price-drop emails from the Results page.
-- Holds no workload text: only the model ids and the rounded saving, so a later price-change
-- run can tell whose estimate moved. One row per (email, intent); a repeat submission updates it.

CREATE TABLE IF NOT EXISTS leads (
  id                  bigserial   PRIMARY KEY,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  email               text        NOT NULL CHECK (length(email) <= 254),
  intent              text        NOT NULL CHECK (intent IN ('call', 'alerts')),
  company             text        CHECK (length(company) <= 100),
  role                text        CHECK (length(role) <= 100),
  spend_band          text        CHECK (length(spend_band) <= 20),
  monthly_savings_usd integer     CHECK (monthly_savings_usd >= 0),
  models              text[]      NOT NULL DEFAULT '{}',
  UNIQUE (email, intent)
);
