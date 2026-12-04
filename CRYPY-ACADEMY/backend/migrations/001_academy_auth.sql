-- CRYPY Academy student authentication schema
-- Apply only after a verified recoverable PostgreSQL backup.
BEGIN;

CREATE TABLE IF NOT EXISTS academy_users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academy_users_email_lowercase CHECK (email = lower(email)),
  CONSTRAINT academy_users_email_unique UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS academy_sessions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES academy_users(id) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS academy_sessions_user_id_idx ON academy_sessions(user_id);
CREATE INDEX IF NOT EXISTS academy_sessions_expiry_idx ON academy_sessions(expires_at);

COMMIT;
