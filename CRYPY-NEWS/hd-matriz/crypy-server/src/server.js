// CAPACIDADE 2 — o servidor é o núcleo operacional. BABY trabalha sobre ele.
// HTTP puro (node:http), sem dependências, sem allowlist de host: funciona atrás do proxy de preview.
import http from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { createBaby } from './baby.js';
import { LedgerError } from './ledger.js';
import { PolicyError } from './policy.js';
import { RegistryError } from './registry.js';
import { BusError } from './bus.js';
import { RepositoryMirror } from './repository-mirror.js';

const MAX_BODY = 1024 * 1024;

function json(res, code, obj) {
  const body = JSON.stringify(obj, null, 2);
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY) throw new Error('corpo da requisição excede 1 MB');
    chunks.push(c);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new Error('JSON inválido');
  }
}

export async function createServer({ baby = null, ...overrides } = {}) {
  const b = baby || (await createBaby(overrides));
  const indexFile = path.join(b.config.projectRoot, 'public', 'index.html');
  const repositoryMirror = new RepositoryMirror({ dataDir: b.config.dataDir });

  const allowedOrigins = new Set((process.env.CRYPY_ALLOWED_ORIGINS || 'https://cryptoecrypto.github.io')
    .split(',').map((origin) => origin.trim()).filter(Boolean));

  const server = http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('access-control-allow-origin', origin);
      res.setHeader('vary', 'Origin');
      res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
      res.setHeader('access-control-allow-headers', 'Content-Type');
      res.setHeader('access-control-max-age', '600');
    }
    if (req.method === 'OPTIONS') {
      if (origin && !allowedOrigins.has(origin)) return json(res, 403, { ok: false, reason: 'origem não autorizada para a ponte CRYPY' });
      res.writeHead(204);
      return res.end();
    }
    const url = new URL(req.url, 'http://nucleo.local');
    const p = url.pathname;
    // /health permanece público para health-check do host. Toda a API exige token.
    if (p.startsWith('/api/')) {
      const expected = process.env.CRYPY_API_TOKEN || '';
      if (!expected) return json(res, 503, { ok: false, code: 'API_TOKEN_NOT_CONFIGURED', reason: 'API bloqueada: configure CRYPY_API_TOKEN no ambiente do servidor.' });
      const supplied = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      const a = Buffer.from(supplied);
      const e = Buffer.from(expected);
      if (a.length !== e.length || !timingSafeEqual(a, e)) return json(res, 401, { ok: false, code: 'UNAUTHORIZED', reason: 'Token de acesso ausente ou inválido.' });
    }
    try {
      if (req.method === 'GET' && p === '/repositories') {
        const html = await fsp.readFile(path.join(b.config.projectRoot, 'public', 'repositories.html'), 'utf8');
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        return res.end(html);
      }
      if (req.method === 'GET' && (p === '/' || p === '/index.html')) {
        const html = await fsp.readFile(indexFile, 'utf8');
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        return res.end(html);
      }
      if (req.method === 'GET' && p === '/health') return json(res, 200, { ok: true, version: b.version, now: new Date().toISOString() });
      if (req.method === 'GET' && p === '/api/status') return json(res, 200, await b.status());
      if (req.method === 'GET' && p === '/api/repositories/status') return json(res, 200, await repositoryMirror.status());
      if (req.method === 'GET' && p === '/api/repositories/search') {
        return json(res, 200, await repositoryMirror.search(url.searchParams.get('q') || '', { limit: Number(url.searchParams.get('limit') || 30) }));
      }
      if (req.method === 'POST' && p === '/api/repositories/sync') {
        const result = await repositoryMirror.sync();
        await b.audit.append({ action: 'repositories.sync', target: 'colmeia', ok: true, detail: { repositoryCount: result.repositoryCount, complete: result.completeRepositories, partial: result.partialRepositories, inaccessible: result.inaccessibleRepositories } });
        return json(res, 200, result);
      }
      if (req.method === 'GET' && p === '/api/tasks') return json(res, 200, { tasks: b.taskList() });
      if (req.method === 'GET' && p === '/api/ledger') return json(res, 200, { capabilities: await b.ledger.status() });
      if (req.method === 'GET' && p === '/api/memory/search') {
        const q = url.searchParams.get('q') || '';
        const limit = Math.min(Number(url.searchParams.get('limit') || 10), 50);
        return json(res, 200, await b.memory.search(q, { limit }));
      }
      if (req.method === 'GET' && p === '/api/memory/relations') return json(res, 200, await b.memory.relations());
      if (req.method === 'GET' && p === '/api/memory/history') return json(res, 200, { history: await b.memory.history({ limit: 20 }) });
      if (req.method === 'GET' && p === '/api/registry') {
        const db = await b.registry.read();
        return json(res, 200, { goldenRule: db.goldenRule, version: db.version, agents: await b.registry.list() });
      }
      if (req.method === 'GET' && p === '/api/bus') {
        const limit = Math.min(Number(url.searchParams.get('limit') || 20), 200);
        const all = await b.bus.messages();
        return json(res, 200, { verify: await b.bus.verify(), total: all.length, messages: all.slice(-limit).reverse() });
      }
      if (req.method === 'GET' && p.startsWith('/api/bus/inbox/')) {
        const id = decodeURIComponent(p.slice('/api/bus/inbox/'.length));
        return json(res, 200, { id, messages: await b.bus.inbox(id) });
      }
      if (req.method === 'GET' && p === '/api/dispatch') {
        return json(res, 200, await b.bus.dispatch(url.searchParams.get('intent') || ''));
      }
      if (req.method === 'POST' && p === '/api/bus/send') {
        const body = await readBody(req);
        try {
          return json(res, 200, { ok: true, message: await b.bus.send(body) });
        } catch (err) {
          if (err instanceof BusError) return json(res, 403, { ok: false, code: err.code, reason: err.message });
          throw err;
        }
      }
      if (req.method === 'POST' && p.startsWith('/api/registry/')) {
        const rest = p.slice('/api/registry/'.length);
        const [id, action] = rest.split('/');
        const body = await readBody(req);
        try {
          if (action === 'connect') return json(res, 200, await b.registry.connect(decodeURIComponent(id), body));
          if (action === 'disconnect') return json(res, 200, await b.registry.disconnect(decodeURIComponent(id), body));
          if (action === 'grant') return json(res, 200, await b.registry.grant(decodeURIComponent(id), body));
          if (action === 'register') return json(res, 200, { ok: true, agent: await b.registry.register({ id: decodeURIComponent(id), ...body }, { approval: body.approval }) });
          return json(res, 404, { ok: false, reason: `ação de registro inexistente: ${action}` });
        } catch (err) {
          if (err instanceof RegistryError) return json(res, 403, { ok: false, code: err.code, reason: err.message });
          throw err;
        }
      }
      if (req.method === 'GET' && p === '/api/vault/manifests') return json(res, 200, { manifests: await b.vault.manifests() });
      if (req.method === 'GET' && p === '/api/audit') {
        const limit = Math.min(Number(url.searchParams.get('limit') || 40), 200);
        const entries = await b.audit.entries();
        return json(res, 200, { verify: await b.audit.verify(), total: entries.length, entries: entries.slice(-limit).reverse() });
      }
      if (req.method === 'GET' && p === '/api/evidence') {
        const names = (await fsp.readdir(b.config.evidenceDir)).filter((n) => !n.startsWith('.')).sort().reverse();
        const files = [];
        for (const n of names) {
          const st = await fsp.stat(path.join(b.config.evidenceDir, n));
          if (st.isFile()) files.push({ name: n, size: st.size, mtime: st.mtimeMs });
        }
        return json(res, 200, { files });
      }
      if (req.method === 'GET' && p === '/api/evidence/file') {
        const name = url.searchParams.get('name') || '';
        if (!/^[\w.-]+$/.test(name)) return json(res, 400, { ok: false, reason: 'nome inválido' });
        const { abs } = await b.policy.resolve(path.join(b.config.evidenceDir, name), 'read');
        const txt = await fsp.readFile(abs, 'utf8');
        res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
        return res.end(txt);
      }
      if (req.method === 'POST' && p.startsWith('/api/tasks/')) {
        const id = decodeURIComponent(p.slice('/api/tasks/'.length));
        const opts = await readBody(req);
        const result = await b.run(id, opts);
        return json(res, result.ok ? 200 : (result.denied ? 403 : 400), result);
      }
      if (req.method === 'POST' && p.startsWith('/api/ledger/') && p.endsWith('/advance')) {
        const id = decodeURIComponent(p.slice('/api/ledger/'.length, -'/advance'.length));
        const body = await readBody(req);
        try {
          const r = await b.ledger.advance(id, body);
          return json(res, 200, r);
        } catch (err) {
          if (err instanceof LedgerError) return json(res, 409, { ok: false, code: err.code, reason: err.message });
          throw err;
        }
      }
      return json(res, 404, { ok: false, reason: `rota inexistente: ${req.method} ${p}` });
    } catch (err) {
      const code = err instanceof PolicyError ? 403 : 500;
      return json(res, code, { ok: false, code: err.code || 'INTERNAL', reason: err.message });
    }
  });

  return { server, baby: b };
}

const isMain = process.argv[1] && import.meta.url === `file://${path.resolve(process.argv[1])}`;
if (isMain) {
  const { server, baby } = await createServer();
  const { host, port } = baby.config;
  server.listen(port, host, () => {
    console.log(`[BABY] núcleo operacional em http://${host}:${port}  (projeto: ${baby.config.projectRoot})`);
    console.log(`[BABY] MODO REAL ativo — nenhuma capacidade é declarada sem evidência.`);
  });
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
