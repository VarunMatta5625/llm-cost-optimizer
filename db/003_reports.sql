-- Shared reports. Holds only the validated workload numbers: no email, company, line name or
-- description text. Savings are recomputed by the engine when the page is read.
-- The id is 128 random bits, so a report cannot be found by guessing.

CREATE TABLE IF NOT EXISTS reports (
  id              text        PRIMARY KEY CHECK (length(id) = 22),
  created_at      timestamptz NOT NULL DEFAULT now(),
  lines           jsonb       NOT NULL,
  pricing_checked text        NOT NULL
);

-- Lets a lead be matched to the report it was saved with. Deleting a report keeps the lead.
ALTER TABLE leads ADD COLUMN IF NOT EXISTS report_id text REFERENCES reports(id) ON DELETE SET NULL;
