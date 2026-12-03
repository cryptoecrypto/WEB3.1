import assert from 'node:assert/strict';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { OperationalMemory } from '../src/operational-memory.js';
import { hashObject } from '../src/util.js';

describe('MEMORY BOOST operacional persistente', () => {
  it('importa o legado sem apagar as fontes e mantém CRUD, contexto, fila e timeline', async (t) => {
    const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'crypy-memory-'));
    t.after(() => fsp.rm(root, { recursive: true, force: true }));
    const legacyFile = path.join(root, 'Memorias.json');
    const legacyManifestFile = path.join(root, 'Manifest.json');
    const legacyQueueFile = path.join(root, 'Fila-Sync.json');
    const legacyTimelineFile = path.join(root, 'backup-geral.txt');
    await fsp.writeFile(legacyFile, JSON.stringify({ memorias: [
      { id: 'legacy-1', titulo: 'Regra Colmeia', conteudo: 'A Colmeia preserva o HD-MATRIZ e mantém o BABY separado.', categoria: 'Semântica', tags: ['colmeia','baby'], criadoEm: '2026-11-16T00:00:00Z' },
      { id: 'legacy-2', titulo: 'Guia MEMORY BOOST', conteudo: 'O Memory Boost mantém a memória persistente do BABY.', categoria: 'Procedural', tags: ['memory','baby'] },
    ] }));
    await fsp.writeFile(legacyManifestFile, JSON.stringify({ sistema: 'MEMORY BOOST v0.2', total_registros: 2, sincronizados: 2, pendentes_sync: 0 }));
    await fsp.writeFile(legacyQueueFile, JSON.stringify({ status: 'PRONTO_PARA_SINCRONIZACAO_REAL', total: 2, pendentes: 0 }));
    await fsp.writeFile(legacyTimelineFile, 'Backup local original\n');
    const memory = await new OperationalMemory({
      dir: path.join(root, 'persistent'),
      legacyFile, legacyManifestFile, legacyQueueFile, legacyTimelineFile,
    }).init();

    const first = await memory.list();
    assert.equal(first.total, 2);
    assert.equal(first.records[0].id, 'legacy-1');
    const created = await memory.create({ titulo: 'Nova regra', conteudo: 'O BABY recupera contexto persistente antes da resposta.', categoria: 'Procedural', tags: ['baby','contexto'] });
    assert.ok(created.id);
    const replaced = await memory.replace(created.id, { ...created.value, conteudo: 'O BABY recupera histórico persistente antes de responder.' });
    assert.match(replaced.value.conteudo, /histórico persistente/);

    await memory.captureConversation({ user: 'Como o BABY consulta a Colmeia?', assistant: 'Ele recupera memórias e conversas anteriores antes de compor a resposta.' });
    await memory.captureConversation({ user: 'Como o BABY mantém o histórico?', assistant: 'O histórico é guardado em linhas JSON independentes.' });
    const context = await memory.context('BABY consulta Colmeia');
    assert.ok(context.memories.length >= 1);
    assert.equal(context.conversations.length, 2);

    const backup = await memory.backup();
    assert.equal((await fsp.stat(backup.file)).isFile(), true);
    const statusBeforeSync = await memory.status();
    assert.equal(statusBeforeSync.latestBackup.id, backup.id);
    assert.ok(statusBeforeSync.pendingSync > 0);
    await memory.markSynced();
    assert.equal((await memory.status()).pendingSync, 0);

    const merged = await memory.mergeBundle({
      records: [{ id: 'remote-1', value: { titulo: 'Memória remota', conteudo: 'Conteúdo vindo do backup Dropbox.', categoria: 'Semântica' }, created_at: '2026-11-28T00:00:00Z', updated_at: '2026-11-28T00:00:00Z' }],
      conversations: [{ id: 'remote-conv-1', at: '2026-11-28T00:00:00Z', user: 'histórico remoto', assistant: 'resposta remota' }],
    });
    assert.equal(merged.total, 4);
    assert.equal(merged.conversationsImported, 1);
    assert.equal((await memory.list()).total, 4);

    const manifest = JSON.parse(await fsp.readFile(path.join(root, 'persistent', 'manifest.json'), 'utf8'));
    assert.equal(manifest.legacyManifest.total, 2);
    assert.equal(manifest.legacyQueue.status, 'PRONTO_PARA_SINCRONIZACAO_REAL');
    assert.equal(await fsp.readFile(legacyFile, 'utf8').then((x) => JSON.parse(x).memorias.length), 2);
    const conversations = (await fsp.readFile(path.join(root, 'persistent', 'conversations.jsonl'), 'utf8')).split('\\n').filter(Boolean).map((line) => JSON.parse(line));
    const records = JSON.parse(await fsp.readFile(path.join(root, 'persistent', 'records.json'), 'utf8')).records;
    assert.equal(manifest.conversationCount, 3);
    assert.equal(manifest.contentHash, hashObject({ records, conversations }));
  });

  it('recusa armazenar conteúdo com aparência de credencial', async (t) => {
    const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'crypy-memory-secrets-'));
    t.after(() => fsp.rm(root, { recursive: true, force: true }));
    const memory = await new OperationalMemory({ dir: root }).init();
    await assert.rejects(
      memory.captureConversation({ user: 'api_key=supersecret', assistant: 'não armazenar' }),
      (err) => err.code === 'SENSITIVE_CONTENT_BLOCKED',
    );
  });
});
