// CAPACIDADE 2 — o servidor é o núcleo operacional. BABY trabalha sobre ele.
// HTTP puro (node:http), sem dependências: funciona atrás do proxy de preview.
import http from 'node:http';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { createBaby } from './baby.js';
import { InternetKnowledge } from './internet-knowledge.js';
import { LedgerError } from './ledger.js';
import { PolicyError } from './policy.js';

const MAX_BODY = 1024 * 1024;
const SESSION_TTL = 8 * 60 * 60 * 1000;

function cookieValue(req, name) {
  const raw = req.headers.cookie || '';
  const part = raw.split(';').map((x) => x.trim()).find((x) => x.startsWith(name + '='));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : null;
}

function authorized(req, sessions) {
  const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const apiToken = process.env.CRYPY_MEMORY_API_TOKEN || process.env.CRYPY_API_TOKEN || '';
  if (apiToken && bearer && bearer.length === apiToken.length && timingSafeEqual(Buffer.from(bearer), Buffer.from(apiToken))) return true;
  const sid = cookieValue(req, 'baby_session');
  const expires = sid ? sessions.get(sid) : null;
  if (expires && expires > Date.now()) return true;
  if (sid) sessions.delete(sid);
  return false;
}

function requireSession(req, res, sessions) {
  if (authorized(req, sessions)) return true;
  json(res, 401, { ok: false, error: 'sessão BABY necessária' });
  return false;
}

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

export async function createServer({ baby = null, knowledge = null, ...overrides } = {}) {
  const b = baby || (await createBaby(overrides));
  const knowledgeEngine = knowledge || new InternetKnowledge({ memory: b.operationalMemory, audit: b.audit });
  const indexFile = path.join(b.config.projectRoot, 'public', 'index.html');
  const sessions = new Map();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://nucleo.local');
    const p = url.pathname;
    const origin = req.headers.origin || '';
    const allowedOrigins = (process.env.CRYPY_MEMORY_CORS_ORIGIN || process.env.BABY_SITE_ORIGIN || process.env.CRYPY_ALLOWED_ORIGINS || '').split(',').map((x) => x.trim()).filter(Boolean);
    const allowedOrigin = allowedOrigins.includes(origin) ? origin : '';
    if (origin && allowedOrigin && origin === allowedOrigin) {
      res.setHeader('access-control-allow-origin', allowedOrigin);
      res.setHeader('access-control-allow-credentials', 'true');
      res.setHeader('access-control-allow-headers', 'content-type, authorization');
      res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
      res.setHeader('vary', 'Origin');
    }
    if (req.method === 'OPTIONS' && origin && allowedOrigin && origin === allowedOrigin) {
      res.writeHead(204);
      return res.end();
    }
    try {
      if (req.method === 'POST' && p === '/api/auth/session') {
        const body = await readBody(req);
        const expected = process.env.CRYPY_MEMORY_ACCESS_PASSWORD || process.env.CRYPY_ADMIN_PASSWORD || '';
        if (expected.length < 24) return json(res, 503, { ok: false, error: 'CRYPY_MEMORY_ACCESS_PASSWORD deve ter pelo menos 24 caracteres' });
        const supplied = String(body.password || '');
        const a = Buffer.from(supplied);
        const z = Buffer.from(expected);
        if (a.length !== z.length || !timingSafeEqual(a, z)) return json(res, 401, { ok: false, error: 'senha BABY inválida' });
        const sid = randomBytes(32).toString('hex');
        sessions.set(sid, Date.now() + SESSION_TTL);
        const crossOrigin = !!(origin && allowedOrigin && origin === allowedOrigin);
        const secure = crossOrigin || req.socket.encrypted || req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
        const sameSite = crossOrigin ? 'None' : 'Lax';
        res.setHeader('set-cookie', 'baby_session=' + encodeURIComponent(sid) + '; HttpOnly; SameSite=' + sameSite + '; Path=/; Max-Age=28800' + secure);
        return json(res, 200, { ok: true, expiresIn: SESSION_TTL / 1000 });
      }
      if (req.method === 'GET' && p === '/api/dropbox/callback') {
        await b.dropbox.callback({ code: url.searchParams.get('code'), state: url.searchParams.get('state') });
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        return res.end('<!doctype html><meta charset="utf-8"><title>Dropbox conectado</title><p>Dropbox autorizado para a memória BABY. Você pode fechar esta janela.</p>');
      }
      if (req.method === 'GET' && p === '/api/dropbox/connect') {
        if (!requireSession(req, res, sessions)) return;
        const target = await b.dropbox.connectUrl();
        res.writeHead(302, { location: target, 'cache-control': 'no-store' });
        return res.end();
      }
      if (req.method === 'GET' && (p === '/' || p === '/index.html')) {
        const html = await fsp.readFile(indexFile, 'utf8');
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        return res.end(html);
      }
      if (req.method === 'GET' && p === '/health') return json(res, 200, { ok: true, version: b.version, now: new Date().toISOString() });
      if (req.method === 'GET' && p === '/api/status') return json(res, 200, await b.status());
      if (req.method === 'GET' && p === '/api/tasks') return json(res, 200, { tasks: b.taskList() });
      if (req.method === 'GET' && p === '/api/ledger') return json(res, 200, { capabilities: await b.ledger.status() });
      if (req.method === 'POST' && p === '/api/baby/prepare-response') {
        if (!requireSession(req, res, sessions)) return;
        const body = await readBody(req);
        const context = await b.prepareContext(body.query || '', { limit: Math.min(Number(body.limit || 8), 20) });
        return json(res, 200, { ok: true, context });
      }
      if (req.method === 'POST' && p === '/api/baby/capture') {
        if (!requireSession(req, res, sessions)) return;
        const body = await readBody(req);
        const captured = await b.operationalMemory.captureConversation(body);
        return json(res, 200, { ok: true, captured });
      }
      if (req.method === 'GET' && p === '/api/memory/status') {
        if (!requireSession(req, res, sessions)) return;
        return json(res, 200, { memory: await b.operationalMemory.status(), dropbox: await b.dropbox.status(), timeline: await b.operationalMemory.timeline({ limit: 20 }) });
      }
      if (req.method === 'GET' && p === '/api/memory/context') {
        if (!requireSession(req, res, sessions)) return;
        return json(res, 200, await b.prepareContext(url.searchParams.get('q') || '', { limit: Math.min(Number(url.searchParams.get('limit') || 8), 20) }));
      }
      if (req.method === 'POST' && p === '/api/memory/records') {
        if (!requireSession(req, res, sessions)) return;
        const body = await readBody(req);
        const args = body.args || {};
        let data;
        switch (body.action) {
          case 'records.list': data = await b.operationalMemory.list({ limit: args.limit || 1000, offset: args.offset || 0 }); break;
          case 'records.create': data = await b.operationalMemory.create(args.value, args.id); break;
          case 'records.replace': data = await b.operationalMemory.replace(args.id, args.value); break;
          case 'records.delete': data = await b.operationalMemory.remove(args.id); break;
          case 'memory.context': data = await b.prepareContext(args.query || '', { limit: args.limit || 8 }); break;
          case 'memory.capture': data = await b.operationalMemory.captureConversation(args); break;
          case 'memory.backup': data = await b.operationalMemory.backup(); break;
          case 'memory.sync': data = await b.dropbox.sync(b.operationalMemory); break;
          case 'memory.restore': data = await b.dropbox.restoreLatest(b.operationalMemory); break;
          case 'dropbox.status': data = await b.dropbox.status(); break;
          case 'memory.timeline': data = await b.operationalMemory.timeline({ limit: args.limit || 50 }); break;
          default: return json(res, 400, { ok: false, error: 'ação de memória desconhecida' });
        }
        return json(res, 200, { ok: true, data });
      }
      if (req.method === 'GET' && p === '/api/knowledge/status') {
        if (!requireSession(req, res, sessions)) return;
        return json(res, 200, { ok: true, knowledge: knowledgeEngine.status() });
      }
      if (req.method === 'POST' && p === '/api/knowledge/preview') {
        if (!requireSession(req, res, sessions)) return;
        const body = await readBody(req);
        const preview = await knowledgeEngine.preview(body.url);
        return json(res, 200, { ok: true, preview });
      }
      if (req.method === 'POST' && p === '/api/knowledge/approve') {
        if (!requireSession(req, res, sessions)) return;
        const body = await readBody(req);
        const approved = await knowledgeEngine.approve(body.pendingId);
        return json(res, 200, { ok: true, approved });
      }
      if (req.method === 'GET' && p === '/api/memory/search') {
        const q = url.searchParams.get('q') || '';
        const limit = Math.min(Number(url.searchParams.get('limit') || 10), 50);
        return json(res, 200, await b.memory.search(q, { limit }));
      }
      if (req.method === 'GET' && p === '/api/memory/relations') return json(res, 200, await b.memory.relations());
      if (req.method === 'GET' && p === '/api/memory/history') return json(res, 200, { history: await b.memory.history({ limit: 20 }) });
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
      return json(res, 404, { ok: false, reason: \`rota inexistente: \${req.method} \${p}\` });
    } catch (err) {
      const statusByCode = {
        INVALID_URL: 400, INVALID_SOURCE_DOCUMENT: 422, EMPTY_SOURCE: 422,
        URL_HOST_BLOCKED: 403, UNSUPPORTED_CONTENT_TYPE: 415,
        SOURCE_TOO_LARGE: 413, SOURCE_TIMEOUT: 504, SOURCE_HTTP_ERROR: 502,
        TOO_MANY_REDIRECTS: 502, RATE_LIMITED: 429,
        PREVIEW_NOT_FOUND: 404, DUPLICATE_SOURCE_CONTENT: 409,
      };
      const code = err instanceof PolicyError ? 403 : (statusByCode[err.code] || 500);
      return json(res, code, { ok: false, code: err.code || 'INTERNAL', reason: err.message });
    }
  });

  return { server, baby: b, knowledge: knowledgeEngine };
}

const isMain = process.argv[1] && import.meta.url === \`file://\${path.resolve(process.argv[1])}\`;
if (isMain) {
  const { server, baby } = await createServer();
  const { host, port } = baby.config;
  server.listen(port, host, () => {
    console.log(\`[BABY] núcleo operacional em http://\${host}:\${port}  (projeto: \${baby.config.projectRoot})\`);
    console.log('[BABY] MODO REAL ativo — nenhuma capacidade é declarada sem evidência.');
  });
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
