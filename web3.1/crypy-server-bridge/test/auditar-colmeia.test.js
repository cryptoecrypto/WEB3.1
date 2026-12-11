import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyPe } from '../scripts/auditar-colmeia.mjs';

test('rejeita conteúdo que não tem cabeçalho MZ', () => {
  assert.equal(classifyPe(Buffer.from('<html>')).format, 'not-pe');
});

test('identifica cabeçalho PE x64 marcado como DLL', () => {
  const b = Buffer.alloc(0x100);
  b.write('MZ', 0, 'ascii');
  b.writeUInt32LE(0x80, 0x3c);
  b.write('PE\0\0', 0x80, 'binary');
  b.writeUInt16LE(0x8664, 0x84);
  b.writeUInt16LE(0x70, 0x94);
  b.writeUInt16LE(0x2000 | 0x0002, 0x96);
  b.writeUInt16LE(0x20b, 0x98);
  const result = classifyPe(b);
  assert.equal(result.format, 'PE');
  assert.equal(result.architecture, 'x64');
  assert.equal(result.optionalHeader, 'PE32+');
  assert.equal(result.isDll, true);
});
