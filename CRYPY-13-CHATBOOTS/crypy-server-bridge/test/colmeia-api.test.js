import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createServer } from '../src/server.js';
import { fixture } from './helpers.js';

describe('Colmeia HTTP API — autenticação e distribuição', () => {
  let f;
  let server;
  let base;
  let cookie;
  const previousPassword = process.env.CRYPY_MEMORY_ACCESS_PASSWORD;

  before(async () => {
    process.env.CRYPY_MEMORY_ACCESS_PASSWORD = 'senha-de-teste-com-mais-de-24-caracteres';
    f = await fixture();
    const created = await createServer({ baby: f.baby });
    server = created.server;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
    const login = await fetch(base + '/api/auth/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: process.env.CRYPY_MEMORY_ACCESS_PASSWORD })
    });
    assert.equal(login.status, 200);
    cookie = (login.headers.get('set-cookie') || '').split(';')[0];
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (f) await f.cleanup();
    if (previousPassword === undefined) delete process.env.CRYPY_MEMORY_ACCESS_PASSWORD;
    else process.env.CRYPY_MEMORY_ACCESS_PASSWORD = previousPassword;
  });

  it('status informa os 13 perfis e deixa endpoints generativos desligados', async () => {
    const response = await fetch(base + '/api/colmeia/status');
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.colmeia.officialAgentCount, 13);
    assert.equal(body.colmeia.participants, 15);
    assert.equal(body.colmeia.bus.modelEndpointsConnected, 0);
    assert.equal(body.colmeia.defense.id, 'lucy');
  });

  it('recusa distribuição sem sessão autenticada', async () => {
    const response = await fetch(base + '/api/colmeia/dispatch', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'pesquisar arquitetura' })
    });
    assert.equal(response.status, 401);
  });

  it('distribui tarefa autenticada aos 13 perfis sem fingir execução de modelos', async () => {
    const response = await fetch(base + '/api/colmeia/dispatch', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ message: 'pesquisar arquitetura e documentar' })
    });
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.route.primary, 'alice');
    assert.equal(body.envelope.recipientCount, 13);
    assert.equal(body.modelInvocations, 0);
    assert.equal(body.executionAllowed, false);
  });
});
