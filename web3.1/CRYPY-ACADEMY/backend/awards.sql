CREATE TABLE IF NOT EXISTS academy_awards (
  id uuid PRIMARY KEY,
  student char(64) NOT NULL,
  course text NOT NULL,
  state text NOT NULL CHECK (state IN ('pending','sent')),
  gmail_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student,course),
  CHECK ((state='sent') = (gmail_id IS NOT NULL))
);
