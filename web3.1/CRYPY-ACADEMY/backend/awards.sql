-- Estrutura da trilha por nível. A tabela da proposta anterior permanece intocada.
CREATE TABLE IF NOT EXISTS academy_participation (
  student char(64) NOT NULL,
  course text NOT NULL,
  level text NOT NULL CHECK (level IN ('iniciante','intermediario','avancado','senior')),
  completed integer NOT NULL DEFAULT 0 CHECK(completed BETWEEN 0 AND 31),
  score integer CHECK(score BETWEEN 0 AND 5),
  state text NOT NULL DEFAULT 'study' CHECK(state IN ('study','passed','pix','paid','pending','sent')),
  id uuid UNIQUE, pix_txid varchar(25) UNIQUE,
  cents integer,
  destination char(64),
  bank_receipt text UNIQUE,
  email text, display_name text, gmail_id text,
  requested_at timestamptz, paid_at timestamptz, sent_at timestamptz,
  PRIMARY KEY(student,course,level),
  CHECK(state='study' OR (completed=31 AND score IS NOT NULL AND score>=4)),
  CHECK(state IN ('study','passed') OR (id IS NOT NULL AND cents IS NOT NULL AND
    cents=CASE level WHEN 'avancado' THEN 4900 WHEN 'senior' THEN 9900 ELSE 0 END)),
  CHECK(state NOT IN ('paid','pending','sent') OR cents=0 OR bank_receipt IS NOT NULL)
);