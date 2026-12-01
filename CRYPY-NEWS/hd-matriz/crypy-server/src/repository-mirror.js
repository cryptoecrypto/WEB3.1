import fs from 'node:fs/promises';
import path from 'node:path';
import { ensureDir, readJson, writeJsonAtomic, nowIso } from './util.js';

export const COLMEIA_REPOSITORIES = [
  'WEB3.1', 'HD-MATRIZ', 'CRYPY-SECURITY', 'LOGO-OFICIAL',
  'CRYPY-LAND', 'CRYPYKUT', 'LUCY-DEFENDER', 'CRYPY-SHOTS',
];

const TEXT_EXTENSIONS = new Set([
  '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.json', '.md', '.txt',
  '.html', '.htm', '.css', '.scss', '.yml', '.yaml', '.toml', '.xml',
  '.svg', '.csv', '.sh', '.py', '.sql', '.ps1', '.bat', '.cmd',
  '.properties', '.ini', '.conf', '.config',
]);
const SKIP_DIRS = new Set([
  '.git', 'node_modules', '.baby', '.cache', '.tmp', '.venv', '__pycache__',
  'dist', 'build', 'coverage', 'vendor', 'target', '.next', '.vite',
]);
const SECRET_PATH = new RegExp('(^|/)(\\.env(?:\\..*)?|secrets?|credentials?|private|vault|backups?|backup|wallets?|seeds?|memory|memoria|memories|profile|profiles|evidence|evidences|runtime|hd-oculto)(/|$)|(^|/)(Memorias|Manifest)\\.json$|\\.(pem|key|p12|pfx|keystore|sqlite|db)$', 'i');
const SECRET_CONTENT = new RegExp('-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16}|(?:client_secret|app_secret|access_token|refresh_token|api_key|api_token|password|secret_key)\\s*[:=]\\s*["\\x27][^"\\x27]{8,}', 'i');

function classify(entry) {
  if (entry.type !== 'blob') return { indexed: false, reason: 'not-a-file' };
  if (SECRET_PATH.test(entry.path)) return { indexed: false, reason: 'sensitive-path' };
  const parts = entry.path.split('/');
  if (parts.some((part) => SKIP_DIRS.has(part))) return { indexed: false, reason: 'generated-or-runtime' };
  const ext = path.posix.extname(entry.path).toLowerCase();
  if (!TEXT_EXTENSIONS.has(ext)) return { indexed: false, reason: 'binary-or-unsupported' };
  if (Number(entry.size || 0) > 2_000_000) return { indexed: false, reason: 'file-too-large' };
  return { indexed: true, reason: null };
}

export class RepositoryMirror {
  constructor({ dataDir, token = process.env.CRYPY_GITHUB_READ_TOKEN || '', fetchImpl = globalThis.fetch, repositories = COLMEIA_REPOSITORIES } = {}) {
    if (!dataDir) throw new Error('dataDir obrigatório');
    if (typeof fetchImpl !== 'function') throw new Error('fetch indisponível');
    this.dataDir = path.resolve(dataDir);
    this.root = path.join(this.dataDir, 'repository-mirror');
    this.objects = path.join(this.root, 'objects');
    this.token = token;
    this.fetch = fetchImpl;
    this.repositories = [...repositories];
    this.manifestPath = path.join(this.root, 'manifest.json');
  }

  headers(extra = {}) {
    return {
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      ...(this.token ? { authorization: 'Bearer ' + this.token } : {}),
      ...extra,
    };
  }

  async github(url) {
    const response = await this.fetch(url, { headers: this.headers() });
    if (!response.ok) {
      const error = new Error('GitHub API ' + response.status + ' em ' + url);
      error.status = response.status;
      throw error;
    }
    return response;
  }

  async status() {
    return await readJson(this.manifestPath, {
      schema: 'crypy-colmeia-repository-mirror/1.0',
      updatedAt: null,
      mode: 'read-only',
      repositoryCount: this.repositories.length,
      completeRepositories: 0,
      partialRepositories: 0,
      inaccessibleRepositories: 0,
      policy: {
        remoteWrites: false,
        secretsAndPrivateKeys: 'excluded',
        binaries: 'metadata-only',
        contentIsUntrusted: true,
      },
      repositories: this.repositories.map((name) => ({
        name, state: 'not-synced', totalFiles: 0, indexedFiles: 0, files: [],
      })),
    });
  }

  async sync() {
    await ensureDir(this.objects);
    const previous = await this.status();
    const results = [];
    for (const name of this.repositories) {
      const prior = previous.repositories.find((item) => item.name === name);
      try {
        const base = 'https://api.github.com/repos/cryptoecrypto/' + encodeURIComponent(name);
        const repo = await (await this.github(base)).json();
        const branch = repo.default_branch || 'main';
        const tree = await (await this.github(base + '/git/trees/' + encodeURIComponent(branch) + '?recursive=1')).json();
        const previousFiles = new Map((prior && prior.files || []).map((file) => [file.sha, file]));
        const entries = (tree.tree || []).filter((entry) => entry.type === 'blob').map((entry) => {
          const policy = classify(entry);
          const old = previousFiles.get(entry.sha);
          return {
            path: entry.path, sha: entry.sha, size: Number(entry.size || 0),
            indexed: policy.indexed, reason: policy.reason,
            contentStored: !!(old && old.contentStored),
          };
        });
        const pending = entries.filter((entry) => entry.indexed && !entry.contentStored);
        const failures = [];
        let cursor = 0;
        const worker = async () => {
          while (cursor < pending.length) {
            const item = pending[cursor++];
            try {
              const blob = await (await this.github(base + '/git/blobs/' + item.sha)).json();
              const buffer = Buffer.from(blob.content || '', 'base64');
              if (buffer.includes(0)) {
                item.indexed = false;
                item.reason = 'binary-content';
                continue;
              }
              const text = buffer.toString('utf8');
              if (SECRET_CONTENT.test(text)) {
                item.indexed = false;
                item.reason = 'sensitive-content';
                continue;
              }
              await fs.writeFile(path.join(this.objects, item.sha), text, { encoding: 'utf8', flag: 'wx' }).catch((err) => {
                if (err.code !== 'EEXIST') throw err;
              });
              item.contentStored = true;
            } catch (error) {
              item.contentStored = false;
              item.error = error.message;
              failures.push({ path: item.path, status: error.status || null, message: error.message });
            }
          }
        };
        await Promise.all(Array.from({ length: 3 }, worker));
        const excluded = entries.filter((entry) => !entry.indexed);
        const state = tree.truncated || failures.length ? 'partial' : 'synced';
        results.push({
          name,
          fullName: repo.full_name,
          visibility: repo.visibility,
          branch,
          commitSha: tree.sha || null,
          state,
          treeTruncated: !!tree.truncated,
          totalFiles: entries.length,
          indexedFiles: entries.filter((entry) => entry.contentStored).length,
          metadataOnly: entries.length - entries.filter((entry) => entry.contentStored).length,
          excluded: excluded.length,
          failures,
          syncedAt: nowIso(),
          files: entries,
        });
      } catch (error) {
        results.push({
          name,
          state: error.status === 404 ? 'inaccessible' : 'error',
          reason: error.status === 404 ? 'repository-private-or-not-authorized' : error.message,
          previousSnapshotPreserved: !!prior,
          files: prior && prior.files || [],
          totalFiles: prior && prior.totalFiles || 0,
          indexedFiles: prior && prior.indexedFiles || 0,
          syncedAt: prior && prior.syncedAt || null,
        });
      }
    }
    const manifest = {
      schema: 'crypy-colmeia-repository-mirror/1.0',
      updatedAt: nowIso(),
      mode: 'read-only',
      source: 'GitHub API',
      repositoryCount: results.length,
      completeRepositories: results.filter((item) => item.state === 'synced').length,
      partialRepositories: results.filter((item) => item.state === 'partial').length,
      inaccessibleRepositories: results.filter((item) => item.state === 'inaccessible').length,
      repositories: results,
      policy: {
        remoteWrites: false,
        secretsAndPrivateKeys: 'excluded',
        privateMemoryProfilesEvidenceRuntimeAndBackups: 'excluded',
        binaries: 'metadata-only',
        generatedRuntimeAndDependencies: 'metadata-only-or-excluded',
        contentIsUntrusted: true,
      },
    };
    await writeJsonAtomic(this.manifestPath, manifest);
    return manifest;
  }

  async search(query, { limit = 30 } = {}) {
    const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return { query, hits: [], reason: 'query-required' };
    const manifest = await this.status();
    const hits = [];
    for (const repo of manifest.repositories || []) {
      for (const file of repo.files || []) {
        if (!file.contentStored) continue;
        let content;
        try {
          content = await fs.readFile(path.join(this.objects, file.sha), 'utf8');
        } catch {
          continue;
        }
        const lower = content.toLowerCase();
        const haystack = (file.path + '\n' + content).toLowerCase();
        const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
        if (!score) continue;
        const match = terms.find((term) => lower.includes(term));
        const at = match ? lower.indexOf(match) : -1;
        const start = Math.max(0, at - 100);
        hits.push({
          repository: repo.name,
          path: file.path,
          sha: file.sha,
          score,
          snippet: content.slice(start, start + 260),
        });
      }
    }
    hits.sort((a, b) => b.score - a.score || a.repository.localeCompare(b.repository) || a.path.localeCompare(b.path));
    return { query, total: hits.length, hits: hits.slice(0, Math.max(1, Math.min(Number(limit) || 30, 100))) };
  }
}
