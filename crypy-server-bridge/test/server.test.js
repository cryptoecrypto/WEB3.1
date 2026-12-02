import assert from 'node:assert/strict';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createServer } from '../src/server.js';
import { fixture, write } from './helpers.js';

describe('C2 / núcleo HTTP: o servidor responde de verdade', () => {
  let f, server, base, authCookie, previousPassword;

  before(async () => {
    f = await fixture();
    previousPassword = process.env.CRYPY_MEMORY_ACCESS_PASSWORD;
    process.env.CRYPY_MEMORY_ACCESS_PASSWORD = 'senha-de-teste-com-mais-de-24-caracteres';
    const created = await createServer({ baby: f.baby });
    server = created.server;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
    const login = await fetch(base + '/api/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: process.env.CRYPY_MEMORY_ACCESS_PASSWORD }) });
    assert.equal(login.status, 200);
    authCookie = (login.headers.get('set-cookie') || '').split(';')[0];
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await f.cleanup();
    if (previousPassword === undefined) delete process.env.CRYPY_MEMORY_ACCESS_PASSWORD;
    else process.env.CRYPY_MEMORY_ACCESS_PASSWORD = previousPassword;
  });

  const get = async (p, cookie = null) => {
    const res = await fetch(base + p, { headers: cookie ? { cookie } : {} });
    const type = res.headers.get('content-type') || '';
    return { status: res.status, body: type.includes('json') ? await res.json() : await res.text() };
  };
  const post = async (p, obj, cookie = null) => {
    const headers = { 'content-type': 'application/json' };
    if (cookie) headers.cookie = cookie;
    const res = await fetch(base + p, { method: 'POST', headers, body: JSON.stringify(obj) });
    return { status: res.status, body: await res.json() };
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

  it('protege status operacional e libera após autenticação', async () => {
    const denied = await get('/api/status');
    assert.equal(denied.status, 401);
    const r = await get('/api/status', authCookie);
    assert.equal(r.status, 200);
    assert.equal(r.body.capabilities.length, 5);
    assert.ok(r.body.principle.includes('trabalhar dentro do CRYPY'));
  });


  it('bloqueia leitura e gravação da memória operacional sem sessão', async () => {
    const status = await get('/api/memory/status');
    assert.equal(status.status, 401);
    const write = await post('/api/memory/records', { action: 'records.list', args: {} });
    assert.equal(write.status, 401);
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

  it('protege o chat do modelo antes de qualquer consulta externa', async () => {
    const denied = await post('/api/baby/chat', { message: 'Olá BABY' });
    assert.equal(denied.status, 401);
  });

  it('POST /api/tasks/memory.index executa e indexa', async () => {
    const r = await post('/api/tasks/memory.index', {}, authCookie);
    assert.equal(r.status, 200);
    assert.equal(r.body.ok, true);
    assert.equal(r.body.data.fileCount, 3);
  });

  it('GET /api/memory/search encontra conteúdo indexado', async () => {
    const r = await get('/api/memory/search?q=memoria', authCookie);
    assert.equal(r.status, 200);
    assert.ok(r.body.hits.length >= 1);
  });

  it('POST destrutivo sem token responde 403 e não altera nada', async () => {
    await write(path.join(f.sandboxDir, 'arquivo.md'), 'x');
    const r = await post('/api/tasks/files.organize', { dir: f.sandboxDir, dryRun: false }, authCookie);
    assert.equal(r.status, 403);
    assert.equal(r.body.denied, true);
  });

  it('POST /api/ledger/C1/advance pulando estados responde 409', async () => {
    const r = await post('/api/ledger/C1/advance', { to: 'aprovada', approval: { by: 'sensei', token: 'token-de-teste' } }, authCookie);
    assert.equal(r.status, 409);
    assert.equal(r.body.code, 'STATE_SKIP');
  });

  it('GET /api/audit devolve cadeia verificada', async () => {
    const r = await get('/api/audit?limit=5', authCookie);
    assert.equal(r.status, 200);
    assert.equal(r.body.verify.ok, true);
    assert.ok(r.body.total > 0);
    assert.ok(r.body.entries.length <= 5);
  });

  it('bloqueia travessia de caminho no leitor de evidências', async () => {
    const r = await get('/api/evidence/file?name=../../../etc/passwd', authCookie);
    assert.equal(r.status, 400);
  });

  it('rota inexistente responde 404 em JSON', async () => {
    const r = await get('/nao-existe');
    assert.equal(r.status, 404);
    assert.equal(r.body.ok, false);
  });
});
