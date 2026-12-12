import test from 'node:test';
import assert from 'node:assert/strict';
import { extractDocument, InternetKnowledge, isPublicAddress } from '../src/internet-knowledge.js';

test('bloqueia endereços privados, loopback e link-local', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '172.16.0.1', '192.168.1.1', '169.254.10.2', '0.0.0.0', '224.0.0.1', '::1', 'fc00::1', 'fe80::1', '::ffff:127.0.0.1']) {
    assert.equal(isPublicAddress(ip), false, ip);
  }
  assert.equal(isPublicAddress('8.8.8.8'), true);
  assert.equal(isPublicAddress('2606:4700:4700::1111'), true);
});

test('extrai texto de HTML e remove scripts, estilos e elementos não informativos', () => {
  const html = '<html><head><title>Guia público</title><meta name="description" content="Resumo"></head><body><nav>menu secreto</nav><main><h1>Conhecimento</h1><p>Conteúdo público confiável para consulta e estudo.</p><script>fetch("/segredo")</script><style>.x{}</style></main></body></html>';
  const result = extractDocument(html, 'text/html; charset=utf-8');
  assert.equal(result.title, 'Guia público');
  assert.equal(result.description, 'Resumo');
  assert.match(result.content, /Conteúdo público/);
  assert.doesNotMatch(result.content, /fetch|menu secreto|segredo/);
});

test('valida JSON e rejeita conteúdo vazio', () => {
  assert.match(extractDocument('{"price":10}', 'application/json').content, /price/);
  assert.throws(() => extractDocument('<html><script>nothing</script></html>', 'text/html'), { code: 'EMPTY_SOURCE' });
  assert.throws(() => extractDocument('{bad', 'application/json'), { code: 'INVALID_SOURCE_DOCUMENT' });
});

test('prévia não persiste e a aprovação grava com fonte, data e hash', async () => {
  const rows = [];
  const memory = {
    async list() { return { total: rows.length, records: rows }; },
    async create(value) { const row = { id: 'memory-' + (rows.length + 1), value }; rows.push(row); return row; },
  };
  const service = new InternetKnowledge({
    memory,
    fetchDocument: async () => ({ url: 'https://example.org/guia', contentType: 'text/plain', lastModified: null, body: 'Informação pública para teste. '.repeat(8) }),
    clock: () => new Date('2026-12-12T12:00:00.000Z'),
  });
  const preview = await service.preview('https://example.org/guia');
  assert.equal(preview.persisted, false);
  assert.equal(rows.length, 0);
  assert.equal(preview.status, 'aguardando_aprovacao_humana');
  const approved = await service.approve(preview.pendingId);
  assert.equal(approved.approved, true);
  assert.equal(approved.reviewStatus, 'pendente_revisao_lucy');
  assert.equal(rows.length, 1);
  assert.match(rows[0].value.conteudo, /2026-12-12T12:00:00.000Z/);
  assert.ok(rows[0].value.tags.includes('internet'));
  assert.ok(rows[0].value.tags.includes('nao-confiavel'));
});

test('prévia expirada ou inexistente não pode ser aprovada', async () => {
  const memory = { async list() { return { total: 0, records: [] }; }, async create() { throw new Error('não deveria gravar'); } };
  const service = new InternetKnowledge({ memory, fetchDocument: async () => ({ url: 'https://example.org', contentType: 'text/plain', body: 'Conteúdo suficientemente longo. '.repeat(5) }) });
  await assert.rejects(() => service.approve('missing'), { code: 'PREVIEW_NOT_FOUND' });
});
