CREATE TABLE swarm_intel (
id BIGSERIAL PRIMARY KEY,
created_at TIMESTAMP DEFAULT NOW(),
scam_type TEXT,
key_phrases TEXT[],
payment_ask TEXT,
tactics TEXT[]
);

CREATE TABLE forensic_dossier (
id BIGSERIAL PRIMARY KEY,
swarm_intel_id BIGINT,
upi_handles TEXT[],
phone_numbers TEXT[],
authority TEXT,
region TEXT
);

CREATE TABLE call_sessions (
id TEXT PRIMARY KEY,
created_at TIMESTAMP DEFAULT NOW(),
updated_at TIMESTAMP DEFAULT NOW(),
surface TEXT,
status TEXT,
score INTEGER DEFAULT 0,
scam_type TEXT,
transcript TEXT
);

CREATE TABLE call_events (
id TEXT PRIMARY KEY,
session_id TEXT REFERENCES call_sessions(id) ON DELETE CASCADE,
created_at TIMESTAMP DEFAULT NOW(),
kind TEXT,
surface TEXT,
score INTEGER,
text TEXT,
scam_type TEXT,
payload JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX call_events_session_created_idx
ON call_events(session_id, created_at DESC);

CREATE INDEX call_sessions_updated_idx
ON call_sessions(updated_at DESC);
