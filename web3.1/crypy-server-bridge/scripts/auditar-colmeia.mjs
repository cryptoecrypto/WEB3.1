#!/usr/bin/env node
/**
 * CRYPY Colmeia — auditoria de arquivos e DLLs.
 * Audita sem carregar, executar, renomear ou modificar arquivos examinados.
 * Uso: node scripts/auditar-colmeia.mjs [raiz] [--out=relatorio-colmeia.json]
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DEFAULT_OUTPUT = 'relatorio-colmeia.json';
const SKIP_DIRS = new Set(['.git']);

export function classifyPe(buffer) {
  if (buffer.length < 64 || buffer.toString('ascii', 0, 2) !== 'MZ') {
    return { format: 'not-pe', reason: 'assinatura MZ ausente ou cabeçalho DOS incompleto' };
  }
  const peOffset = buffer.readUInt32LE(0x3c);
  if (peOffset + 24 > buffer.length || buffer.toString('ascii', peOffset, peOffset + 4) !== 'PE\0\0') {
    return { format: 'invalid-pe', reason: 'assinatura PE ausente ou cabeçalho truncado' };
  }
  const machine = buffer.readUInt16LE(peOffset + 4);
  const optionalSize = buffer.readUInt16LE(peOffset + 20);
  const characteristics = buffer.readUInt16LE(peOffset + 22);
  const optionalOffset = peOffset + 24;
  const magic = optionalSize >= 2 && optionalOffset + 2 <= buffer.length
    ? buffer.readUInt16LE(optionalOffset) : null;
  const architectures = { 0x014c: 'x86', 0x8664: 'x64', 0x01c0: 'ARM', 0x01c4: 'ARMv7', 0xaa64: 'ARM64' };
  return {
    format: 'PE',
    architecture: architectures[machine] || `unknown-0x${machine.toString(16)}`,
    optionalHeader: magic === 0x10b ? 'PE32' : magic === 0x20b ? 'PE32+' : 'unknown',
    isDll: (characteristics & 0x2000) !== 0,
    isExecutableImage: (characteristics & 0x0002) !== 0,
    reason: (characteristics & 0x2000) !== 0 ? 'imagem PE marcada como DLL' : 'imagem PE sem característica DLL'
  };
}

function looksLikeHtml(buffer) {
  const head = buffer.subarray(0, 8192).toString('utf8').replace(/^\uFEFF/, '').trimStart();
  return /^(?:<!doctype\s+html|<html\b|<head\b|<body\b)/i.test(head);
}

async function hashFile(file) {
  const hash = crypto.createHash('sha256');
  const stream = (await import('node:fs')).createReadStream(file);
  for await (const chunk of stream) hash.update(chunk);
  return hash.digest('hex');
}

async function walk(root, records, errors) {
  let entries;
  try { entries = await fs.readdir(root, { withFileTypes: true }); }
  catch (error) {
    errors.push({ path: root, code: error.code || 'READ_ERROR', message: error.message });
    return;
  }
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) await walk(full, records, errors);
      continue;
    }
    if (entry.isSymbolicLink()) {
      records.push({ path: full, type: 'symlink', note: 'link simbólico registrado; destino não seguido' });
      continue;
    }
    if (!entry.isFile()) {
      records.push({ path: full, type: 'special', note: 'entrada especial; não executada' });
      continue;
    }
    try {
      const stat = await fs.stat(full);
      const handle = await fs.open(full, 'r');
      const sample = Buffer.alloc(Math.min(8192, stat.size));
      const { bytesRead } = await handle.read(sample, 0, sample.length, 0);
      await handle.close();
      const head = sample.subarray(0, bytesRead);
      const ext = path.extname(entry.name).toLowerCase();
      let binary = { format: 'unclassified' };
      if (head.length >= 4 && head.toString('ascii', 0, 4) === '\x7fELF') binary = { format: 'ELF', note: 'binário ELF; não é DLL Windows' };
      else if (head.length >= 4 && [Buffer.from('FEEDFACE','hex'),Buffer.from('FEEDFACF','hex'),Buffer.from('CEFAEDFE','hex'),Buffer.from('CFFAEDFE','hex')].some(sig => head.subarray(0,4).equals(sig))) binary = { format: 'Mach-O', note: 'binário Mach-O; não é DLL Windows' };
      else if (head.toString('ascii',0,2) === 'MZ') binary = classifyPe(head);
      else if (looksLikeHtml(head)) binary = { format: 'HTML-text', note: 'conteúdo HTML, não biblioteca binária' };
      else if (head.length && !head.includes(0)) binary = { format: 'text-or-unknown', note: 'conteúdo textual ou formato não reconhecido' };
      else if (head.length) binary = { format: 'binary-unknown', note: 'binário não reconhecido; requer análise específica' };

      const record = {
        path: path.relative(path.dirname(root), full).split(path.sep).join('/'),
        extension: ext || '[sem extensão]',
        sizeBytes: stat.size,
        sha256: await hashFile(full),
        type: ext === '.dll' ? 'dll-candidate' : 'file',
        classification: binary
      };
      if (ext === '.dll' && binary.format === 'HTML-text') record.status = 'MISNAMED_HTML';
      else if (ext === '.dll' && binary.format !== 'PE') record.status = 'NOT_A_WINDOWS_PE_DLL';
      else if (ext === '.dll' && binary.format === 'PE' && !binary.isDll) record.status = 'PE_IMAGE_NOT_MARKED_DLL';
      else if (ext === '.dll' && binary.format === 'PE' && binary.isDll) record.status = 'PE_DLL_REQUIRES_ISOLATED_COMPATIBILITY_TEST';
      records.push(record);
    } catch (error) {
      errors.push({ path: full, code: error.code || 'FILE_ERROR', message: error.message });
    }
  }
}

export async function audit(root) {
  const absoluteRoot = path.resolve(root);
  const records = [];
  const errors = [];
  await walk(absoluteRoot, records, errors);
  const dlls = records.filter(item => item.type === 'dll-candidate');
  const counts = {};
  for (const item of records) {
    const key = item.classification?.format || item.type;
    counts[key] = (counts[key] || 0) + 1;
  }
  return {
    schema: 'crypy-colmeia-audit/v1',
    generatedAt: new Date().toISOString(),
    root: absoluteRoot,
    policy: 'read-only; no DLL or other file is loaded or executed',
    totals: {
      filesAndEntries: records.length,
      dllCandidates: dlls.length,
      htmlMasqueradingAsDll: dlls.filter(x => x.status === 'MISNAMED_HTML').length,
      validPeDllCandidates: dlls.filter(x => x.status === 'PE_DLL_REQUIRES_ISOLATED_COMPATIBILITY_TEST').length,
      errors: errors.length
    },
    byFormat: counts,
    records,
    errors
  };
}

async function main() {
  const args = process.argv.slice(2);
  const outputArg = args.find(x => x.startsWith('--out='));
  const rootArg = args.find(x => !x.startsWith('--')) || '.';
  const report = await audit(rootArg);
  const output = path.resolve(outputArg ? outputArg.slice(6) : DEFAULT_OUTPUT);
  await fs.writeFile(output, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify({ ...report.totals, report: output, policy: report.policy }, null, 2));
  if (report.errors.length) process.exitCode = 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error); process.exitCode = 1; });
}
