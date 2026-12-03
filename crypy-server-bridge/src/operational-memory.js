import fsp from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { appendLine, ensureDir, hashObject, nowIso, readJson, writeJsonAtomic } from './util.js';

const cleanText = (value, max) => String(value ?? '').trim().slice(0, max);
const normalize = (value) => cleanText(value, 20000).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const terms = (value) => normalize(value).split(/[^a-z0-9]+/).filter((x) => x.length > 1);

function normalizeValue(input = {}) {
  const titulo = cleanText(input.titulo || input.title, 240);
  const conteudo = cleanText(input.conteudo || input.content, 20000);
  if (!titulo || !conteudo) throw Object.assign(new Error('título e conteúdo são obrigatórios'), { code: 'INVALID_MEMORY' });
  const categoria = ['Episódica', 'Semântica', 'Procedural'].includes(input.categoria) ? input.categoria : 'Semântica';
  const tags = Array.isArray(input.tags) ? [...new Set(input.tags.map((x) => cleanText(x, 60)).filter(Boolean))].slice(0, 30) : [];
  return {
    titulo, conteudo, categoria, tags,
    importancia: Math.max(1, Math.min(5, Number(input.importancia) || 3)),
    entidades: Array.isArray(input.entidades) ? input.entidades.map((x) => cleanText(x, 120)).filter(Boolean).slice(0, 30) : [],
    resumo: cleanText(input.resumo || conteudo, 700),
    acessos: Math.max(0, Number(input.acessos) || 0),
    revisoes: Math.max(0, Number(input.revisoes) || 0),
    ultimaRevisao: input.ultimaRevisao || nowIso(),
    proximaRevisao: input.proximaRevisao || nowIso(),
    fonte: cleanText(input.fonte || 'MEMORY BOOST / BABY', 240),
  };
}

export class OperationalMemory {
  constructor({ dir, legacyFile = null, legacyManifestFile = null, legacyQueueFile = null, legacyTimelineFile = null, audit = null }) {
    this.dir = dir;
    this.legacyFile = legacyFile;
    this.legacyManifestFile = legacyManifestFile;
    this.legacyQueueFile = legacyQueueFile;
    this.legacyTimelineFile = legacyTimelineFile;
    this.audit = audit;
    this.recordsFile = path.join(dir, 'records.json');
    this.conversationsFile = path.join(dir, 'conversations.jsonl');
    this.eventsFile = path.join(dir, 'events.jsonl');
    this.queueFile = path.join(dir, 'sync-queue.json');
    this.manifestFile = path.join(dir, 'manifest.json');
    this.timelineFile = path.join(dir, 'backup-timeline.jsonl');
    this.backupDir = path.join(dir, 'backups');
    this.serial = Promise.resolve();
  }

  locked(fn) {
    const next = this.serial.then(fn, fn);
    this.serial = next.catch(() => {});
    return next;
  }

  async init() {
    await Promise.all([ensureDir(this.dir), ensureDir(this.backupDir)]);
    let records = await readJson(this.recordsFile, null);
    let imported = false;
    if (!records && this.legacyFile) {
      const legacy = await readJson(this.legacyFile, null);
      const rows = Array.isArray(legacy) ? legacy : (legacy?.memorias || legacy?.records || []);
      const now = nowIso();
      const normalized = rows.map((row) => {
        const value = normalizeValue(row.value || row);
        return { id: cleanText(row.id, 160) || randomUUID(), value, created_at: row.created_at || row.criadoEm || now, updated_at: row.updated_at || row.criadoEm || now };
      });
      records = { schemaVersion: 1, updatedAt: now, records: normalized };
      await writeJsonAtomic(this.recordsFile, records);
      imported = true;
    }
    if (!records) records = { schemaVersion: 1, updatedAt: nowIso(), records: [] };
    const queue = await readJson(this.queueFile, null);
    if (!queue) await writeJsonAtomic(this.queueFile, { schemaVersion: 1, pending: [] });
    const manifest = await readJson(this.manifestFile, null);
    if (!manifest) {
      const legacyManifest = this.legacyManifestFile ? await readJson(this.legacyManifestFile, null) : null;
      const legacyQueue = this.legacyQueueFile ? await readJson(this.legacyQueueFile, null) : null;
      let legacyTimeline = null;
      if (this.legacyTimelineFile) {
        try {
          const st = await fsp.stat(this.legacyTimelineFile);
          const legacyText = await fsp.readFile(this.legacyTimelineFile, 'utf8');
          legacyTimeline = { path: this.legacyTimelineFile, size: st.size, modifiedAt: st.mtime.toISOString(), hash: hashObject(legacyText) };
          const existingTimeline = await fsp.readFile(this.timelineFile, 'utf8').catch((e) => e.code === 'ENOENT' ? '' : Promise.reject(e));
          if (!existingTimeline.trim()) await appendLine(this.timelineFile, JSON.stringify({ id: 'legacy-timeline', createdAt: st.mtime.toISOString(), sourceFile: this.legacyTimelineFile, bytes: st.size, hash: legacyTimeline.hash, status: 'legacy-timeline-imported' }));
        } catch { /* arquivo histórico opcional */ }
      }
      await this.writeManifest(records, {
        importedLegacy: imported,
        legacyManifest: legacyManifest ? { system: legacyManifest.sistema, total: legacyManifest.total_registros, synced: legacyManifest.sincronizados, pending: legacyManifest.pendentes_sync } : null,
        legacyQueue: legacyQueue ? { status: legacyQueue.status, total: legacyQueue.total, pending: legacyQueue.pendentes } : null,
        legacyTimeline,
      });
    }
    if (imported) await this.event('legacy.import', { count: records.records.length, source: this.legacyFile });
    return this;
  }

  async readRecords() {
    const data = await readJson(this.recordsFile, { schemaVersion: 1, records: [] });
    return Array.isArray(data.records) ? data.records : [];
  }

  async writeRecords(records, action, detail = {}) {
    const data = { schemaVersion: 1, updatedAt: nowIso(), records };
    await writeJsonAtomic(this.recordsFile, data);
    await this.writeManifest(data, { lastAction: action, ...detail });
    await this.enqueue({ type: 'records.changed', action, at: data.updatedAt });
    await this.event(action, { count: records.length, ...detail });
    if (this.audit) await this.audit.append({ action: 'memory.' + action, target: 'MEMORY BOOST', detail: { count: records.length, ...detail } });
    return data;
  }

  async writeManifest(data, extra = {}) {
    const previous = await readJson(this.manifestFile, {});
    const manifest = {
      ...previous,
      schemaVersion: 1, system: 'CRYPY MEMORY BOOST / BABY',
      updatedAt: nowIso(), recordCount: data.records?.length || 0,
      conversationCount: (await fsp.readFile(this.conversationsFile, 'utf8').catch((e) => e.code === 'ENOENT' ? '' : Promise.reject(e))).split('\n').filter(Boolean).length,
      contentHash: hashObject({ records: data.records || [], conversations: (await fsp.readFile(this.conversationsFile, 'utf8').catch((e) => e.code === 'ENOENT' ? '' : Promise.reject(e))).split('\n').filter(Boolean).map((line) => JSON.parse(line)) }),
      storage: 'persistent-server-volume', legacyImported: previous.legacyImported || !!extra.importedLegacy,
      lastAction: extra.lastAction || 'initialize', ...extra,
    };
    await writeJsonAtomic(this.manifestFile, manifest);
    return manifest;
  }

  async enqueue(item) {
    const queue = await readJson(this.queueFile, { schemaVersion: 1, pending: [] });
    queue.pending.push({ id: randomUUID(), ...item, status: 'pending' });
    await writeJsonAtomic(this.queueFile, queue);
  }

  async event(type, detail = {}) {
    await appendLine(this.eventsFile, JSON.stringify({ id: randomUUID(), at: nowIso(), type, detail }));
  }

  async list({ limit = 1000, offset = 0 } = {}) {
    const rows = await this.readRecords();
    return { total: rows.length, records: rows.slice(Math.max(0, offset), Math.max(0, offset) + Math.min(1000, Math.max(1, limit))) };
  }

  async create(input, id = null) {
    return this.locked(async () => {
      const records = await this.readRecords();
      const value = normalizeValue(input);
      const titleKey = normalize(value.titulo);
      if (records.some((r) => normalize(r.value?.titulo) === titleKey)) {
        throw Object.assign(new Error('já existe uma memória com esse título'), { code: 'DUPLICATE_MEMORY' });
      }
      const now = nowIso();
      const row = { id: cleanText(id, 160) || randomUUID(), value, created_at: now, updated_at: now };
      records.push(row);
      await this.writeRecords(records, 'record.create', { id: row.id });
      return row;
    });
  }

  async replace(id, input) {
    return this.locked(async () => {
      const records = await this.readRecords();
      const index = records.findIndex((r) => r.id === id);
      if (index < 0) throw Object.assign(new Error('memória não encontrada'), { code: 'MEMORY_NOT_FOUND' });
      const row = { ...records[index], value: normalizeValue(input), updated_at: nowIso() };
      records[index] = row;
      await this.writeRecords(records, 'record.replace', { id });
      return row;
    });
  }

  async remove(id) {
    return this.locked(async () => {
      const records = await this.readRecords();
      const next = records.filter((r) => r.id !== id);
      if (next.length === records.length) throw Object.assign(new Error('memória não encontrada'), { code: 'MEMORY_NOT_FOUND' });
      await this.writeRecords(next, 'record.delete', { id });
      return { id, deleted: true };
    });
  }

  async context(query, { limit = 8 } = {}) {
    const rows = await this.readRecords();
    const q = terms(query);
    const scored = rows.map((r) => {
      const haystack = terms([r.value.titulo, r.value.conteudo, ...(r.value.tags || []), ...(r.value.entidades || [])].join(' '));
      const set = new Set(haystack);
      const matches = q.filter((t) => set.has(t));
      const score = q.length ? matches.length / q.length : 0;
      return { id: r.id, title: r.value.titulo, category: r.value.categoria, score, snippet: r.value.resumo || r.value.conteudo.slice(0, 300), source: r.value.fonte || 'MEMORY BOOST', updated_at: r.updated_at };
    }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score || b.updated_at.localeCompare(a.updated_at)).slice(0, Math.min(20, limit));
    const history = [];
    const lines = (await fsp.readFile(this.conversationsFile, 'utf8').catch((e) => e.code === 'ENOENT' ? '' : Promise.reject(e))).split('\n').filter(Boolean);
    for (const line of lines.slice(-100).reverse()) {
      const item = JSON.parse(line);
      const text = normalize([item.user, item.assistant].join(' '));
      const overlap = q.filter((t) => text.includes(t)).length;
      if (overlap) history.push({ id: item.id, at: item.at, user: item.user, assistant: item.assistant, score: q.length ? overlap / q.length : 0 });
      if (history.length >= 5) break;
    }
    return { query, memories: scored, conversations: history, generatedAt: nowIso() };
  }

  async captureConversation({ user, assistant, source = 'baby-chat' }) {
    const userText = cleanText(user, 8000);
    const assistantText = cleanText(assistant, 12000);
    if (!userText || !assistantText) throw Object.assign(new Error('mensagem do usuário e resposta do BABY são obrigatórias'), { code: 'INVALID_CONVERSATION' });
    if (/(bearer\s+[a-z0-9._-]{16,}|api[_ -]?key\s*[:=]|password\s*[:=]|refresh_token\s*[:=])/i.test(userText + ' ' + assistantText)) {
      throw Object.assign(new Error('conteúdo com aparência de credencial não foi armazenado'), { code: 'SENSITIVE_CONTENT_BLOCKED' });
    }
    const item = { id: randomUUID(), at: nowIso(), source: cleanText(source, 80), user: userText, assistant: assistantText };
    await this.locked(async () => {
      await appendLine(this.conversationsFile, JSON.stringify(item));
      await this.enqueue({ type: 'conversation.captured', id: item.id, at: item.at });
      await this.event('conversation.capture', { id: item.id, source: item.source });
      await this.writeManifest({ records: await this.readRecords() }, { lastAction: 'conversation.capture', lastConversationId: item.id });
      if (this.audit) await this.audit.append({ action: 'memory.conversation.capture', target: item.id, detail: { source: item.source } });
    });
    return { id: item.id, at: item.at, captured: true };
  }

  async backup() {
    return this.locked(async () => {
      const records = await this.readRecords();
      const conversations = (await fsp.readFile(this.conversationsFile, 'utf8').catch((e) => e.code === 'ENOENT' ? '' : Promise.reject(e))).split('\n').filter(Boolean).map((x) => JSON.parse(x));
      const createdAt = nowIso();
      const id = createdAt.replace(/[:.]/g, '-');
      const contentHash = hashObject({ records, conversations });
      const bundle = { schemaVersion: 1, system: 'CRYPY MEMORY BOOST / BABY', createdAt, records, conversations, contentHash };
      const file = path.join(this.backupDir, id + '.json');
      await writeJsonAtomic(file, bundle);
      await appendLine(this.timelineFile, JSON.stringify({ id, createdAt, file: path.basename(file), records: records.length, conversations: conversations.length, hash: hashObject(bundle), status: 'local-backup-created' }));
      await this.enqueue({ type: 'backup.created', id, file: path.basename(file), at: createdAt });
      await this.writeManifest({ records }, { lastAction: 'backup.create', latestBackup: id });
      return { id, file, createdAt, records: records.length, conversations: conversations.length, hash: hashObject(bundle) };
    });
  }

  async pendingIds() {
    const queue = await readJson(this.queueFile, { schemaVersion: 1, pending: [] });
    return queue.pending.filter((x) => x.status === 'pending').map((x) => x.id);
  }

  async markSynced(ids = null) {
    return this.locked(async () => {
      const queue = await readJson(this.queueFile, { schemaVersion: 1, pending: [] });
      const selected = ids ? new Set(ids) : null;
      const syncedAt = nowIso();
      for (const item of queue.pending) if (item.status === 'pending' && (!selected || selected.has(item.id))) { item.status = 'synced'; item.syncedAt = syncedAt; }
      await writeJsonAtomic(this.queueFile, queue);
      await this.writeManifest({ records: await this.readRecords() }, { lastAction: 'dropbox.sync', lastSyncedAt: syncedAt });
      const syncedCount = queue.pending.filter((x) => x.status === 'synced' && (!selected || selected.has(x.id))).length;
      await this.event('dropbox.sync', { synced: syncedCount });
      return { syncedAt, synced: syncedCount, pending: queue.pending.filter((x) => x.status === 'pending').length };
    });
  }

  async timeline({ limit = 50 } = {}) {
    const raw = await fsp.readFile(this.timelineFile, 'utf8').catch((e) => e.code === 'ENOENT' ? '' : Promise.reject(e));
    return raw.split('\n').filter(Boolean).slice(-Math.min(200, limit)).reverse().map((x) => JSON.parse(x));
  }

  async status() {
    const records = await this.readRecords();
    const queue = await readJson(this.queueFile, { pending: [] });
    const manifest = await readJson(this.manifestFile, null);
    const timeline = await this.timeline({ limit: 1 });
    return { records: records.length, pendingSync: queue.pending.filter((x) => x.status === 'pending').length, manifest, latestBackup: timeline[0] || null, persistent: true };
  }

  async exportBundle() {
    const records = await this.readRecords();
    const conversations = (await fsp.readFile(this.conversationsFile, 'utf8').catch((e) => e.code === 'ENOENT' ? '' : Promise.reject(e))).split('\n').filter(Boolean).map((x) => JSON.parse(x));
    return { schemaVersion: 1, system: 'CRYPY MEMORY BOOST / BABY', exportedAt: nowIso(), records, conversations, contentHash: hashObject({ records, conversations }) };
  }

  async mergeBundle(bundle) {
    if (bundle?.contentHash) {
      const expectedHash = hashObject({ records: bundle.records || [], conversations: bundle.conversations || [] });
      if (bundle.contentHash !== expectedHash) throw Object.assign(new Error('hash do backup não confere; restauração bloqueada'), { code: 'BACKUP_INTEGRITY_FAILED' });
    }
    const incoming = Array.isArray(bundle?.records) ? bundle.records : (Array.isArray(bundle?.memorias) ? bundle.memorias.map((x) => ({ id: x.id || randomUUID(), value: x.value || x, created_at: x.criadoEm || nowIso(), updated_at: x.criadoEm || nowIso() })) : []);
    return this.locked(async () => {
      const current = await this.readRecords();
      const map = new Map(current.map((r) => [r.id, r]));
      for (const raw of incoming) {
        const id = cleanText(raw.id, 160) || randomUUID();
        const value = normalizeValue(raw.value || raw);
        const existing = map.get(id);
        if (!existing || String(raw.updated_at || '').localeCompare(String(existing.updated_at || '')) > 0) {
          map.set(id, { id, value, created_at: raw.created_at || nowIso(), updated_at: raw.updated_at || nowIso() });
        }
      }
      const merged = [...map.values()];
      const existingConversationIds = new Set();
      const currentLines = (await fsp.readFile(this.conversationsFile, 'utf8').catch((e) => e.code === 'ENOENT' ? '' : Promise.reject(e))).split('\n').filter(Boolean);
      for (const line of currentLines) { try { existingConversationIds.add(JSON.parse(line).id); } catch { /* linha inválida preservada */ } }
      let conversationsImported = 0;
      for (const conversation of (Array.isArray(bundle.conversations) ? bundle.conversations : [])) {
        if (!conversation?.id || existingConversationIds.has(conversation.id)) continue;
        await appendLine(this.conversationsFile, JSON.stringify(conversation));
        existingConversationIds.add(conversation.id);
        conversationsImported++;
      }
      await this.writeRecords(merged, 'records.merge', { imported: incoming.length, conversationsImported });
      return { imported: incoming.length, conversationsImported, total: merged.length };
    });
  }
}
