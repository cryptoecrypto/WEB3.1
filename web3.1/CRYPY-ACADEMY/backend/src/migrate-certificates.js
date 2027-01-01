import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

// Execute only as a distinct, authorized pre-deploy step. No customer data is
// modified; a transaction lock prevents overlapping migrations.
export async function migrateCertificates(client, schema) {
  schema ??= await readFile(new URL('../awards.sql', import.meta.url), 'utf8');
  await client.query('BEGIN');
  try {
    await client.query('SELECT pg_advisory_xact_lock(29391, 12026)');
    await client.query(schema);
    // Detect legacy/incompatible tables instead of silently claiming readiness.
    await client.query('SELECT student, course, level, completed, score, state, id, pix_txid, cents, destination, bank_receipt, email, display_name, gmail_id, requested_at, paid_at, sent_at FROM academy_participation LIMIT 0');
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

async function run() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL_MISSING');
  const {default: pg}=await import('pg');
  const pool = new pg.Pool({connectionString, max: 1, connectionTimeoutMillis: 5000});
  try {
    const client = await pool.connect();
    try { await migrateCertificates(client); }
    finally { client.release(); }
    console.log('ACADEMY_CERTIFICATES_SCHEMA_READY');
  } finally { await pool.end(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch(() => {
    console.error('ACADEMY_CERTIFICATES_SCHEMA_FAILED');
    process.exitCode = 1;
  });
}
