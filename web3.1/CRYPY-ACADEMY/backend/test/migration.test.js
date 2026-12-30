import {test} from 'node:test';
import assert from 'node:assert/strict';
import {migrateCertificates} from '../src/migrate-certificates.js';

test('migration locks, checks schema and commits', async()=>{
  const calls=[];
  await migrateCertificates({query:async sql=>{calls.push(sql)}}, 'CREATE TABLE IF NOT EXISTS academy_participation (...)');
  assert.equal(calls[0],'BEGIN');
  assert.match(calls[1],/pg_advisory_xact_lock/);
  assert.match(calls[2],/CREATE TABLE IF NOT EXISTS/);
  assert.match(calls[3],/FROM academy_participation LIMIT 0/);
  assert.equal(calls[4],'COMMIT');
});

test('migration failure rolls back, never commits', async()=>{
  const calls=[];
  await assert.rejects(migrateCertificates({query:async sql=>{
    calls.push(sql); if(sql.includes('LIMIT 0')) throw Error('incompatible_schema');
  }},'CREATE TABLE IF NOT EXISTS academy_participation (...)'),/incompatible_schema/);
  assert.equal(calls.at(-1),'ROLLBACK');
  assert.ok(!calls.includes('COMMIT'));
});
