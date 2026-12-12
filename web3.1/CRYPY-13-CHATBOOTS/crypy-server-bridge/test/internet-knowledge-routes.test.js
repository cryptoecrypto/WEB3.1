import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createServer } from '../src/server.js';
import { fixture } from './helpers.js';

describe('Knowledge Engine HTTP: ingestão pública com aprovação humana', () => {
  let f, server, base, previousPassword;
  const calls = [];
  const knowledge = {
    status() { return { pendingReviews: 1, automaticCrawling: false, modelTraining: false }; },
    async preview(url) { calls.push(['preview', url]); return { pendingId: 'pending-1', sourceUrl: url, persisted: false, status: 'aguardando_aprovacao_humana' }; },
    async approve(pendingId) { calls.push(['approve', pendingId]); return { approved: true, reviewStatus: 'pendente_revisao_lucy', memoryId: 'memory-1' }; },
  };

  before(async () => {
    f = await fixture();
    previousPassword = process.env.CRYPY_MEMORY_ACCESS_PASSWORD;
    process.env.CRYPY_MEMORY_ACCESS_PASSWORD = 'senha-de-teste-com-mais-de-24-caracteres';
    const created = await createServer({ baby: f.baby, knowledge });
    server = created.server;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = 'http://127.0.0.1:' + server.address().port;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await f.cleanup();
    if (previousPassword === undefined) delete process.env.CRYPY_MEMORY_ACCESS_PASSWORD;
    else process.env.CRYPY_MEMORY_ACCESS_PASSWORD = previousPassword;
  });

  it('bloqueia prévia, aprovação e status sem sessão BABY', async () => {
    const status = await fetch(base + '/api/knowledge/status');
    assert.equal(status.status, 401);
    const preview = await fetch(base + '/api/knowledge/preview', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: 'https://example.org' }) });
    assert.equal(preview.status, 401);
    const approve = await fetch(base + '/api/knowledge/approve', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pendingId: 'pending-1' }) });
    assert.equal(approve.status, 401);
  });

  it('permite prévia e aprovação somente após autenticação', async () => {
    const login = await fetch(base + '/api/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: process.env.CRYPY_MEMORY_ACCESS_PASSWORD }) });
    assert.equal(login.status, 200);
    const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
    const preview = await fetch(base + '/api/knowledge/preview', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ url: 'https://example.org/guia' }) });
    assert.equal(preview.status, 200);
    assert.equal((await preview.json()).preview.persisted, false);
    const approved = await fetch(base + '/api/knowledge/approve', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ pendingId: 'pending-1' }) });
    assert.equal(approved.status, 200);
    assert.equal((await approved.json()).approved.reviewStatus, 'pendente_revisao_lucy');
    assert.deepEqual(calls, [['preview', 'https://example.org/guia'], ['approve', 'pending-1']]);
  });
});
