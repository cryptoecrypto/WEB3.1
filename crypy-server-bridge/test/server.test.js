import assert from 'node:assert/strict';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createServer } from '../src/server.js';
import { fixture, write } from './helpers.js';

describe('C2 / núcleo HTTP: o servidor responde de verdade', () => {
  let f, server, base, cookie;

  before(async () => {
    f = await fixture();
    const created = await createServer({ baby: f.baby });
    server = created.server;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await f.cleanup();
  });

  const get = async (p) => {
    const res = await fetch(base + p);
    const type = res.headers.get('content-type') || '';
    return { status: res.status, body: type.includes('json') ? await res.json() : await res.text() };
  };
  const post = async (p, obj) => {
    const res = await fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) }, body: JSON.stringify(obj) });
    return { status: res.status, body: await res.json() };
  };

  const login = async () => {
    const previous = process.env.CRYPY_MEMORY_ACCESS_PASSWORD;
    const password = 'senha-de-teste-com-mais-de-24-caracteres';
    process.env.CRYPY_MEMORY_ACCESS_PASSWORD = password;
    try {
      const res = await fetch(base + '/api/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password }) });
      assert.equal(res.status, 200);
      cookie = (res.headers.get('set-cookie') || '').split(';')[0];
      return cookie;
    } finally {
      if (previous === undefined) delete process.env.CRYPY_MEMORY_ACCESS_PASSWORD;
      else process.env.CRYPY_MEMORY_ACCESS_PASSWORD = previous;
    }
  };

  it('GET /health responde ok', async () => {
    const r = await get('/health');
    assert.equal(r.status, 200);
    assert.equal(r.body.ok, true);
  });

  it('GET / entrega o painel', async () => {
    const r = await get('/');
    assert.equal(r.status, 200);
    assert.match(r.body, /<html|<!doctype/i);
  });

  it('GET /api/status traz as cinco capacidades e a saúde ao vivo', async () => {
    const r = await get('/api/status');
    assert.equal(r.status, 200);
    assert.equal(r.body.capabilities.length, 5);
    assert.ok(r.body.principle.includes('trabalhar dentro do CRYPY'));
  });


  it('bloqueia leitura e gravação da memória operacional sem sessão', async () => {
    const status = await get('/api/memory/status');
    assert.equal(status.status, 401);
    const write = await fetch(base + '/api/memory/records', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.list', args: {} }) });
    assert.equal(write.status, 401);
  });

  it('trata cookie de sessão malformado como não autenticado, sem erro 500', async () => {
    const res = await fetch(base + '/api/memory/status', { headers: { cookie: 'baby_session=%E0%A4%A' } });
    assert.equal(res.status, 401);
  });

  it('autentica Sensei e permite CRUD persistente pela API', async () => {
    const previous = process.env.CRYPY_MEMORY_ACCESS_PASSWORD;
    process.env.CRYPY_MEMORY_ACCESS_PASSWORD = 'senha-de-teste-com-mais-de-24-caracteres';
    try {
      const login = await fetch(base + '/api/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: process.env.CRYPY_MEMORY_ACCESS_PASSWORD }) });
      assert.equal(login.status, 200);
      const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
      assert.ok(cookie.startsWith('baby_session='));
      const create = await fetch(base + '/api/memory/records', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ action: 'records.create', args: { value: { titulo: 'Memória API', conteudo: 'Gravação persistente autenticada.', categoria: 'Semântica' } } }) });
      assert.equal(create.status, 200);
      const payload = await create.json();
      assert.equal(payload.data.value.titulo, 'Memória API');
      const list = await fetch(base + '/api/memory/records', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ action: 'records.list', args: {} }) });
      assert.equal(list.status, 200);
      assert.ok((await list.json()).data.total >= 1);
      const prepared = await fetch(base + '/api/baby/prepare-response', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ query: 'Memória API' }) });
      assert.equal(prepared.status, 200);
      assert.ok((await prepared.json()).context);
      const captured = await fetch(base + '/api/baby/capture', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ user: 'O que é o MEMORY BOOST?', assistant: 'É a memória persistente integrada ao BABY.' }) });
      assert.equal(captured.status, 200);
      assert.equal((await captured.json()).captured.captured, true);
    } finally {
      if (previous === undefined) delete process.env.CRYPY_MEMORY_ACCESS_PASSWORD;
      else process.env.CRYPY_MEMORY_ACCESS_PASSWORD = previous;
    }
  });

  it('POST /api/tasks/memory.index executa e indexa', async () => {
    await login();
    const r = await post('/api/tasks/memory.index', {});
    assert.equal(r.status, 200);
    assert.equal(r.body.ok, true);
    assert.equal(r.body.data.fileCount, 3);
  });

  it('GET /api/memory/search exige sessão e encontra conteúdo indexado após login', async () => {
    const unauth = await fetch(base + '/api/memory/search?q=memoria');
    assert.equal(unauth.status, 401);
    const cookie = await login();
    const res = await fetch(base + '/api/memory/search?q=memoria', { headers: { cookie } });
    assert.equal(res.status, 200);
    assert.ok((await res.json()).hits.length >= 1);
  });

  it('POST de tarefa exige sessão e continua bloqueando ação destrutiva sem aprovação', async () => {
    await write(path.join(f.sandboxDir, 'arquivo.md'), 'x');
    const unauth = await fetch(base + '/api/tasks/files.organize', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ dir: f.sandboxDir, dryRun: false }) });
    assert.equal(unauth.status, 401);
    const cookie = await login();
    const res = await fetch(base + '/api/tasks/files.organize', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ dir: f.sandboxDir, dryRun: false }) });
    assert.equal(res.status, 403);
    assert.equal((await res.json()).denied, true);
  });

  it('POST /api/ledger/C1/advance exige sessão e rejeita salto de estado', async () => {
    const unauth = await fetch(base + '/api/ledger/C1/advance', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ to: 'aprovada' }) });
    assert.equal(unauth.status, 401);
    const cookie = await login();
    const res = await fetch(base + '/api/ledger/C1/advance', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ to: 'aprovada', approval: { by: 'sensei', token: 'token-de-teste' } }) });
    assert.equal(res.status, 409);
    assert.equal((await res.json()).code, 'STATE_SKIP');
  });

  it('GET /api/audit exige sessão e devolve cadeia verificada', async () => {
    const unauth = await fetch(base + '/api/audit?limit=5');
    assert.equal(unauth.status, 401);
    const cookie = await login();
    const res = await fetch(base + '/api/audit?limit=5', { headers: { cookie } });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.verify.ok, true);
    assert.ok(body.total > 0);
    assert.ok(body.entries.length <= 5);
  });

  it('protege o leitor de evidências e bloqueia travessia de caminho após login', async () => {
    const unauth = await fetch(base + '/api/evidence/file?name=../../../etc/passwd');
    assert.equal(unauth.status, 401);
    const cookie = await login();
    const res = await fetch(base + '/api/evidence/file?name=../../../etc/passwd', { headers: { cookie } });
    assert.equal(res.status, 400);
  });

  it('rota inexistente responde 404 em JSON', async () => {
    const r = await get('/nao-existe');
    assert.equal(r.status, 404);
    assert.equal(r.body.ok, false);
  });
});
