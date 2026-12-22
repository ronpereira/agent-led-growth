-- Results store. Briefs are immutable once registered; runs reference a brief by hash.
CREATE TABLE IF NOT EXISTS vendors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  aliases JSONB NOT NULL DEFAULT '[]',
  category TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS competitors JSONB NOT NULL DEFAULT '[]';
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS candidate_set TEXT;

CREATE TABLE IF NOT EXISTS briefs (
  hash TEXT PRIMARY KEY,
  vendor_id TEXT NOT NULL REFERENCES vendors(id),
  stage SMALLINT NOT NULL CHECK (stage IN (1, 2, 3)),
  content JSONB NOT NULL,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY,
  vendor_id TEXT NOT NULL REFERENCES vendors(id),
  brief_hash TEXT NOT NULL REFERENCES briefs(hash),
  stage SMALLINT NOT NULL,
  record JSONB NOT NULL,
  status TEXT NOT NULL,
  queued_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS runs_vendor_stage ON runs (vendor_id, stage);

CREATE TABLE IF NOT EXISTS scores (
  run_id TEXT PRIMARY KEY REFERENCES runs(id),
  scorer JSONB NOT NULL,
  score JSONB NOT NULL,
  scored_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- What each operator message to the console cost.
CREATE TABLE IF NOT EXISTS console_turns (
  id TEXT PRIMARY KEY,
  record JSONB NOT NULL,
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Batches with runs still to send. Rows are removed when a batch ends. Only batches listed here are
-- ever resumed, so batches cut off before this table existed stay as they are.
CREATE TABLE IF NOT EXISTS open_batches (
  id TEXT PRIMARY KEY,
  record JSONB NOT NULL,
  owner TEXT NOT NULL,
  opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
