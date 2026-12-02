import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { createModelAdapter } from '../src/model-adapter.js';

const names = ['BABY_MODEL_API_URL', 'BABY_MODEL_NAME', 'BABY_MODEL_API_KEY'];
const saved = Object.fromEntries(names.map((name) => [name, process.env[name]]));

afterEach(() => {
  for (const name of names) {
    if (saved[name] === undefined) delete process.env[name];
    else process.env[name] = saved[name];
  }
});

describe('adaptador de modelo BABY — opt-in e sem segredos no código', () => {
  it('permanece desativado quando o provedor não foi configurado', async () => {
    for (const name of names) delete process.env[name];
    const adapter = createModelAdapter();
    assert.equal(adapter.status().enabled, false);
    await assert.rejects(adapter.chat({ message: 'teste' }), { code: 'MODEL_NOT_CONFIGURED' });
  });

  it('recusa endpoint externo sem HTTPS antes de enviar dados', async () => {
    process.env.BABY_MODEL_API_URL = 'http://example.com/v1/chat/completions';
    process.env.BABY_MODEL_NAME = 'test-model';
    process.env.BABY_MODEL_API_KEY = 'test-only-secret';
    const adapter = createModelAdapter();
    await assert.rejects(adapter.chat({ message: 'teste' }), { code: 'MODEL_TRANSPORT_INVALID' });
  });

  it('recusa mensagem vazia quando o adaptador está configurado', async () => {
    process.env.BABY_MODEL_API_URL = 'https://example.com/v1/chat/completions';
    process.env.BABY_MODEL_NAME = 'test-model';
    process.env.BABY_MODEL_API_KEY = 'test-only-secret';
    const adapter = createModelAdapter();
    await assert.rejects(adapter.chat({ message: '   ' }), { code: 'MODEL_EMPTY_MESSAGE' });
  });
});
