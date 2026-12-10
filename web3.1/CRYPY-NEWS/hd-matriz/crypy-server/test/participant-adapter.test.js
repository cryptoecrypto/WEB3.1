import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { after, describe, it } from 'node:test';
import { ParticipantAdapter } from '../src/participant-adapter.js';

describe('ParticipantAdapter / CRYPY-COLMEIA/1', () => {
  let server;
  let base;
  let received = [];
  let replyEnabled = true;

  after(() => new Promise((resolve) => server ? server.close(resolve) : resolve()));

  it('exige handshake de identidade e protocolo', async () => {
    server = http.createServer((req, res) => {
      if (req.headers.authorization !== 'Bearer test-token') {
        res.writeHead(401).end();
        return;
      }
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ protocol: 'CRYPY-COLMEIA/1', participantId: 'alice', ready: true }));
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = `http://127.0.0.1:${server.address().port}`;
    const adapter = new ParticipantAdapter({
      env: { NODE_ENV: 'test', CRYPY_PARTICIPANT_TOKEN_ALICE: 'test-token' },
    });
    const result = await adapter.probe('alice', base);
    assert.equal(result.ok, true);
    assert.equal(result.kind, 'webhook');
  });

  it('marca ida-e-volta somente com recibo e resposta do participante', async () => {
    server.removeAllListeners('request');
    server.on('request', (req, res) => {
      if (req.headers.authorization !== 'Bearer test-token') {
        res.writeHead(401).end();
        return;
      }
      const chunks = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        received.push(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        res.setHeader('content-type', 'application/json');
        res.end(JSON.stringify(replyEnabled
          ? { accepted: true, receiptId: 'receipt-001', reply: { text: 'resposta confirmada' } }
          : { accepted: true, receiptId: 'receipt-002' }));
      });
    });
    const adapter = new ParticipantAdapter({
      env: { NODE_ENV: 'test', CRYPY_PARTICIPANT_TOKEN_ALICE: 'test-token' },
    });
    const message = { id: 'msg-1', from: 'baby', to: 'alice', intent: 'pesquisar', payload: { query: 'teste' } };
    const delivered = await adapter.deliver('alice', message, base);
    assert.equal(delivered.delivered, true);
    assert.equal(delivered.roundTripVerified, true);
    assert.equal(received[0].protocol, 'CRYPY-COLMEIA/1');
    assert.equal(received[0].message.id, 'msg-1');

    replyEnabled = false;
    const acceptedOnly = await adapter.deliver('alice', message, base);
    assert.equal(acceptedOnly.delivered, true);
    assert.equal(acceptedOnly.roundTripVerified, false);
  });

  it('recusa endpoint HTTP público e credencial ausente', async () => {
    const adapter = new ParticipantAdapter({ env: {} });
    assert.equal(adapter.endpointFor('alice', 'http://example.com'), null);
    const result = await adapter.probe('alice', 'https://agent.example');
    assert.equal(result.ok, false);
    assert.match(result.reason, /credencial ausente/);
  });
});
