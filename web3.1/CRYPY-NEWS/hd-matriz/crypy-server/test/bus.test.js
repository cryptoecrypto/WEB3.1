import assert from 'node:assert/strict';
import http from 'node:http';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fixture } from './helpers.js';

const APPROVAL = { by: 'sensei', token: 'token-de-teste' };

describe('v2.0 / barramento: colaboração sem transferência de identidade', () => {
  it('mensagem assinada é registrada sem fingir entrega local', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const { bus } = f.baby;
    const m = await bus.send({ from: 'baby', key: bus.keyFor('baby'), to: 'sensei', intent: 'memory.index', payload: { raiz: 'corpus' } });
    assert.equal(m.status, 'aguardando-adaptador');
    assert.equal(m.seq, 1);
    assert.match(m.sig, /^[0-9a-f]{64}$/);
    assert.equal((await bus.verify()).ok, true);
    assert.equal((await bus.inbox('sensei'))[0].id, m.id);
    assert.equal((await bus.outbox('baby'))[0].id, m.id);
  });

  it('entrega pelo adaptador autenticado e exige resposta para confirmar ida-e-volta', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const previousNodeEnv = process.env.NODE_ENV;
    const previousToken = process.env.CRYPY_PARTICIPANT_TOKEN_ALICE;
    process.env.NODE_ENV = 'test';
    process.env.CRYPY_PARTICIPANT_TOKEN_ALICE = 'alice-test-token';
    t.after(() => {
      if (previousNodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previousNodeEnv;
      if (previousToken === undefined) delete process.env.CRYPY_PARTICIPANT_TOKEN_ALICE; else process.env.CRYPY_PARTICIPANT_TOKEN_ALICE = previousToken;
    });

    const srv = http.createServer((req, res) => {
      if (req.headers.authorization !== 'Bearer alice-test-token') {
        res.writeHead(401).end();
        return;
      }
      res.setHeader('content-type', 'application/json');
      if (req.method === 'GET' && req.url === '/health') {
        res.end(JSON.stringify({ protocol: 'CRYPY-COLMEIA/1', participantId: 'alice', ready: true }));
        return;
      }
      if (req.method === 'POST' && req.url === '/messages') {
        res.end(JSON.stringify({ accepted: true, receiptId: 'alice-receipt-1', reply: { text: 'ALICE respondeu' } }));
        return;
      }
      res.writeHead(404).end();
    });
    await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
    t.after(() => new Promise((resolve) => srv.close(resolve)));

    await f.baby.registry.grant('alice', { permissions: { tasks: ['pesquisar'] }, approval: APPROVAL });
    const endpoint = `http://127.0.0.1:${srv.address().port}`;
    const connected = await f.baby.registry.connect('alice', { integration: { kind: 'webhook', endpoint }, approval: APPROVAL });
    assert.equal(connected.ok, true);

    const message = await f.baby.bus.send({
      from: 'baby', key: f.baby.bus.keyFor('baby'), to: 'alice',
      intent: 'memory.index', payload: { test: true },
    });
    assert.equal(message.status, 'entregue-com-resposta');
    assert.equal(message.delivery.roundTripVerified, true);
    assert.equal(message.delivery.reply.text, 'ALICE respondeu');
    assert.equal((await f.baby.bus.verify()).ok, true);
  });

  it('Regra de Ouro: ninguém fala em nome de outra inteligência (impostor bloqueado)', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const { bus } = f.baby;
    await assert.rejects(
      () => bus.send({ from: 'baby', key: bus.keyFor('alice'), to: 'sensei', intent: 'memory.index' }),
      (e) => e.code === 'IMPERSONATION',
    );
    await assert.rejects(() => bus.send({ from: 'sensei', key: 'chave-chutada', to: 'baby', intent: 'definir-direcao' }), (e) => e.code === 'IMPERSONATION');
    const entries = await f.baby.audit.entries();
    assert.equal(entries.filter((e) => e.action === 'bus.impersonation').length, 2);
    assert.equal((await bus.messages()).length, 0, 'nada foi gravado');
  });

  it('identidade pendente não opera, mesmo com a própria chave', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const { bus } = f.baby;
    await assert.rejects(
      () => bus.send({ from: 'alice', key: bus.keyFor('alice'), to: 'baby', intent: 'pesquisar' }),
      (e) => e.code === 'NOT_CONNECTED',
    );
    const entries = await f.baby.audit.entries();
    assert.ok(entries.some((e) => e.action === 'bus.denied' && e.detail.code === 'NOT_CONNECTED'));
  });

  it('escalação de capacidade é negada (BABY não pesquisa como ALICE)', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const { bus } = f.baby;
    await assert.rejects(
      () => bus.send({ from: 'baby', key: bus.keyFor('baby'), to: 'sensei', intent: 'pesquisar' }),
      (e) => e.code === 'NO_CAPABILITY',
    );
  });

  it('mensagem para inteligência pendente fica em espera — não é executada', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const { bus } = f.baby;
    const m = await bus.send({ from: 'baby', key: bus.keyFor('baby'), to: 'nexus', intent: 'memory.index', payload: { pedido: 'coordenar' } });
    assert.equal(m.status, 'aguardando-integracao');
    assert.equal((await bus.inbox('nexus')).length, 1);
  });

  it('canal do Sensei usa token de aprovação, não chave de outra identidade', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const { bus } = f.baby;
    const m = await bus.send({ from: 'sensei', approval: APPROVAL, to: 'baby', intent: 'definir-direcao', payload: { ordem: 'indexar o corpus' } });
    assert.equal(m.status, 'aguardando-adaptador');
    await assert.rejects(() => bus.send({ from: 'sensei', approval: { by: 'sensei', token: 'errado' }, to: 'baby', intent: 'definir-direcao' }), (e) => e.code === 'APPROVAL_DENIED');
  });

  it('adulteração de mensagem é detectada pela assinatura', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const { bus } = f.baby;
    await bus.send({ from: 'baby', key: bus.keyFor('baby'), to: 'sensei', intent: 'memory.index', payload: { valor: 1 } });
    const file = path.join(f.dataDir, 'bus', 'messages.jsonl');
    const lines = (await fsp.readFile(file, 'utf8')).trim().split('\n');
    const m = JSON.parse(lines[0]);
    m.payload.valor = 999; // ataque sem a chave do autor
    m.from = 'sensei';      // tentativa de trocar a autoria
    lines[0] = JSON.stringify(m);
    await fsp.writeFile(file, lines.join('\n') + '\n', 'utf8');
    const v = await bus.verify();
    assert.equal(v.ok, false);
    assert.match(v.reason, /assinatura inválida/);
  });

  it('despacho escolhe por capacidade + permissão + estado, sem antecipar integração', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const d1 = await f.baby.bus.dispatch('memory.index');
    assert.equal(d1.executor, 'baby');
    const d2 = await f.baby.bus.dispatch('pesquisar');
    assert.equal(d2.executor, null);
    assert.deepEqual(d2.aguardandoIntegracao, ['alice']);
    assert.match(d2.coordenador, /slot reservado ao NEXUS/);
  });

  it('coordenação continua local mesmo com permissão concedida ao NEXUS pendente', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    await f.baby.registry.grant('nexus', { permissions: { tasks: ['coordenar'] }, approval: APPROVAL });
    const d = await f.baby.bus.dispatch('coordenar');
    assert.equal(d.executor, null, 'permissão não substitui integração');
    assert.deepEqual(d.aguardandoIntegracao, ['nexus']);
  });

  it('barramento e trilha permanecem íntegros após uma sessão de colaboração', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const { bus } = f.baby;
    await bus.send({ from: 'sensei', approval: APPROVAL, to: 'baby', intent: 'definir-direcao', payload: { ordem: 'proteger' } });
    await bus.send({ from: 'baby', key: bus.keyFor('baby'), to: 'sensei', intent: 'vault.snapshot', payload: {} });
    await f.baby.run('vault.snapshot', {});
    assert.equal((await bus.verify()).ok, true);
    assert.equal((await f.baby.audit.verify()).ok, true);
    const r = await f.baby.run('bus.verify', {});
    assert.equal(r.ok, true);
    assert.equal(r.data.count, 2);
  });
});
