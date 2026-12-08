import fs from 'node:fs';
import path from 'node:path';

const repo = String(process.env.GITHUB_REPOSITORY || '').split('/').at(-1) || path.basename(process.cwd());
const apply = process.argv.includes('--apply');
const check = process.argv.includes('--check');
const root = process.cwd();
const skipDirs = new Set(['.git', 'node_modules', '.cache', '.tmp', '.venv', '__pycache__', 'dist', 'build', 'coverage', 'out', 'target', '.next', '.vite']);
const CDN = 'https://cdn.jsdelivr.net/gh/cryptoecrypto/WEB3.1@e9d968d07336bf0a011d8817ba32823b7cd1f8e7/assets/';
const cssTag = '<link rel="stylesheet" href="' + CDN + 'crypy-nanobots.css" data-crypy-nanobee-style="true">';
const visualTag = '<script src="' + CDN + 'crypy-nanobots.js" defer data-crypy-nanobee-runtime="true"></script>';
const topologyTag = '<script src="' + CDN + 'crypy-nanobee-swarm-runtime.v1.js" defer data-crypy-nanobee-topology="true"></script>';

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name.toLowerCase())) walk(path.join(dir, entry.name), out);
    } else if (entry.isFile() && /\.html?$/i.test(entry.name)) {
      out.push(path.relative(root, path.join(dir, entry.name)).split(path.sep).join('/'));
    }
  }
  return out;
}

function isHomeProtected(file) {
  return repo.toUpperCase() === 'WEB3.1' && file.toLowerCase() === 'index.html';
}

function insertBeforeClosing(html, closingTag, value) {
  const re = new RegExp('</' + closingTag + '\\s*>', 'i');
  const newline = String.fromCharCode(10);
  if (re.test(html)) return html.replace(re, value + newline + '</' + closingTag + '>');
  return html + newline + value + newline;
}

const files = walk(root).sort();
let changed = 0;
let alreadyCovered = 0;
let protectedHome = 0;
let skippedBinary = 0;
const missing = [];

for (const file of files) {
  if (isHomeProtected(file)) {
    protectedHome += 1;
    continue;
  }
  const absolute = path.join(root, file);
  let html;
  try { html = fs.readFileSync(absolute, 'utf8'); }
  catch { skippedBinary += 1; continue; }
  if (html.includes(String.fromCharCode(0)) || html.startsWith('version https://git-lfs.github.com/spec/v1')) {
    skippedBinary += 1;
    continue;
  }

  const original = html;
  const isWeb31 = repo.toUpperCase() === 'WEB3.1';
  const globalLoaderCoversPage = isWeb31 && /crypy-global-nav\.js|micro-clock\.js|baby-chat-widget\.js/i.test(html);
  const newline = String.fromCharCode(10);

  if (!globalLoaderCoversPage && !/data-crypy-nanobee-style=["']true["']/i.test(html) && !/crypy-nanobots\.css/i.test(html)) {
    if (/<head\b[^>]*>/i.test(html)) {
      html = html.replace(/<head\b[^>]*>/i, match => match + newline + cssTag);
    } else {
      html = insertBeforeClosing(html, 'body', cssTag);
    }
  }

  if (!globalLoaderCoversPage && !/data-crypy-nanobee-runtime=["']true["']/i.test(html) && !/crypy-nanobots\.js/i.test(html)) {
    html = insertBeforeClosing(html, 'body', visualTag);
  }

  if (!globalLoaderCoversPage && !/data-crypy-nanobee-topology=["']true["']/i.test(html) && !/crypy-nanobee-swarm-runtime\.v1\.js/i.test(html)) {
    html = insertBeforeClosing(html, 'body', topologyTag);
  }

  const covered = globalLoaderCoversPage ||
    (/crypy-nanobots\.js/i.test(html) && /crypy-nanobee-swarm-runtime\.v1\.js/i.test(html));
  if (!covered) missing.push(file);

  if (html !== original) {
    changed += 1;
    if (apply) fs.writeFileSync(absolute, html, 'utf8');
  } else {
    alreadyCovered += 1;
  }
}

if (check && missing.length) {
  throw new Error('Cobertura Nanobee incompleta em ' + missing.length + ' HTMLs: ' + missing.slice(0, 20).join(', '));
}

console.log(JSON.stringify({
  repository: 'cryptoecrypto/' + repo,
  mode: apply ? 'APPLY' : check ? 'CHECK' : 'DRY_RUN',
  totalHtmlFiles: files.length,
  changedOrPlanned: changed,
  alreadyCovered: alreadyCovered,
  protectedImmutableHome: protectedHome,
  skippedBinaryOrLFS: skippedBinary,
  missingAfterCheck: missing.length,
  topology: { officialBees: 13, swarms: 169, virtualUnits: 16900 },
  runtime: 'CDN pinned to WEB3.1 commit e9d968d07336bf0a011d8817ba32823b7cd1f8e7'
}, null, 2));
