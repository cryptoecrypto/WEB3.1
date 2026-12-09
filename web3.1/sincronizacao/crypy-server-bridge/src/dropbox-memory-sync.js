import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from 'node:crypto';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { ensureDir, readJson, writeJsonAtomic, nowIso } from './util.js';

export class DropboxMemorySync {
  constructor({ dir, env = process.env }) {
    this.dir = path.join(dir, 'dropbox');
    this.appKey = env.DROPBOX_APP_KEY || '';
    this.appSecret = env.DROPBOX_APP_SECRET || '';
    this.redirectUri = env.DROPBOX_REDIRECT_URI || '';
    this.encryptionSecret = env.CRYPY_SECRET_ENCRYPTION_KEY || '';
    this.tokenFile = path.join(this.dir, 'tokens.enc.json');
    this.stateFile = path.join(this.dir, 'oauth-state.json');
  }

  configured() {
    return !!(this.appKey && this.redirectUri && this.encryptionSecret);
  }

  encryptionKey() {
    if (!this.encryptionSecret) throw new Error('CRYPY_SECRET_ENCRYPTION_KEY não configurada');
    return createHash('sha256').update(this.encryptionSecret).digest();
  }

  encrypt(value) {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.encryptionKey(), iv);
    const data = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
    return { version: 1, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64') };
  }

  decrypt(box) {
    const decipher = createDecipheriv('aes-256-gcm', this.encryptionKey(), Buffer.from(box.iv, 'base64'));
    decipher.setAuthTag(Buffer.from(box.tag, 'base64'));
    return JSON.parse(Buffer.concat([decipher.update(Buffer.from(box.data, 'base64')), decipher.final()]).toString('utf8'));
  }

  async connectUrl() {
    if (!this.configured()) throw Object.assign(new Error('Configure DROPBOX_APP_KEY, DROPBOX_REDIRECT_URI e CRYPY_SECRET_ENCRYPTION_KEY no ambiente do servidor'), { code: 'DROPBOX_NOT_CONFIGURED' });
    await ensureDir(this.dir);
    const state = randomUUID();
    const verifier = randomBytes(48).toString('base64url');
    const challenge = createHash('sha256').update(verifier).digest('base64url');
    await writeJsonAtomic(this.stateFile, { state, verifier, createdAt: Date.now() });
    const url = new URL('https://www.dropbox.com/oauth2/authorize');
    url.searchParams.set('client_id', this.appKey);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('token_access_type', 'offline');
    url.searchParams.set('code_challenge', challenge);
    url.searchParams.set('code_challenge_method', 'S256');
    url.searchParams.set('redirect_uri', this.redirectUri);
    url.searchParams.set('state', state);
    return url.toString();
  }

  async callback({ code, state }) {
    const pending = await readJson(this.stateFile, null);
    if (!pending || !state || state !== pending.state || Date.now() - pending.createdAt > 10 * 60 * 1000) {
      throw Object.assign(new Error('estado OAuth inválido ou expirado'), { code: 'DROPBOX_OAUTH_STATE' });
    }
    const body = new URLSearchParams({
      code, grant_type: 'authorization_code', client_id: this.appKey,
      redirect_uri: this.redirectUri, code_verifier: pending.verifier,
    });
    if (this.appSecret) body.set('client_secret', this.appSecret);
    const response = await fetch('https://api.dropboxapi.com/oauth2/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
    const payload = await response.json();
    if (!response.ok) throw Object.assign(new Error(payload.error_description || payload.error || 'falha ao autorizar Dropbox'), { code: 'DROPBOX_TOKEN_EXCHANGE' });
    const token = { access_token: payload.access_token, refresh_token: payload.refresh_token, expires_at: Date.now() + (payload.expires_in || 14400) * 1000, account_id: payload.account_id || null, savedAt: nowIso() };
    await writeJsonAtomic(this.tokenFile, this.encrypt(token));
    await fsp.rm(this.stateFile, { force: true });
    return { connected: true, account_id: token.account_id, savedAt: token.savedAt };
  }

  async loadToken() {
    const box = await readJson(this.tokenFile, null);
    return box ? this.decrypt(box) : null;
  }

  async saveToken(token) {
    await writeJsonAtomic(this.tokenFile, this.encrypt(token));
  }

  async accessToken() {
    let token = await this.loadToken();
    if (!token?.refresh_token) throw Object.assign(new Error('Dropbox ainda não autorizado'), { code: 'DROPBOX_NOT_CONNECTED' });
    if (token.expires_at > Date.now() + 60000) return token.access_token;
    const body = new URLSearchParams({ grant_type: 'refresh_token', refresh_token: token.refresh_token, client_id: this.appKey });
    if (this.appSecret) body.set('client_secret', this.appSecret);
    const response = await fetch('https://api.dropboxapi.com/oauth2/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
    const payload = await response.json();
    if (!response.ok) throw Object.assign(new Error(payload.error_description || payload.error || 'falha ao renovar token Dropbox'), { code: 'DROPBOX_REFRESH_FAILED' });
    token = { ...token, access_token: payload.access_token, expires_at: Date.now() + (payload.expires_in || 14400) * 1000, savedAt: nowIso() };
    await this.saveToken(token);
    return token.access_token;
  }

  async api(endpoint, args, binary = false, body = null) {
    const accessToken = await this.accessToken();
    const headers = { authorization: 'Bearer ' + accessToken };
    if (binary) { headers['Dropbox-API-Arg'] = JSON.stringify(args); headers['content-type'] = 'application/octet-stream'; }
    else headers['content-type'] = 'application/json';
    const host = binary ? 'https://content.dropboxapi.com/2/' : 'https://api.dropboxapi.com/2/';
    const response = await fetch(host + endpoint, { method: 'POST', headers, body: binary ? body : JSON.stringify(args) });
    if (!response.ok) {
      const errorText = await response.text();
      throw Object.assign(new Error('Dropbox API ' + endpoint + ': ' + errorText.slice(0, 500)), { code: 'DROPBOX_API_ERROR' });
    }
    if (endpoint.endsWith('/download')) return Buffer.from(await response.arrayBuffer());
    return response.json();
  }

  async status() {
    const token = await this.loadToken();
    return { configured: this.configured(), connected: !!token?.refresh_token, accountId: token?.account_id || null, encryptedTokenStorage: true };
  }

  async sync(memory) {
    const status = await this.status();
    if (!status.connected) throw Object.assign(new Error('Conecte o Dropbox antes de sincronizar'), { code: 'DROPBOX_NOT_CONNECTED' });
    let restored = { restored: false, reason: 'backup remoto ainda não existe' };
    try { restored = await this.restoreLatest(memory); }
    catch (error) {
      if (!String(error.message).includes('path/not_found')) throw error;
    }
    const localBackup = await memory.backup();
    const queueIds = await memory.pendingIds();
    const bundle = await memory.exportBundle();
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const folder = '/MEMORY-BOOST/BACKUP-' + stamp;
    const file = folder + '/memory-bundle.json';
    const content = Buffer.from(JSON.stringify(bundle, null, 2), 'utf8');
    const result = await this.api('files/upload', { path: file, mode: 'add', autorename: true, mute: true }, true, content);
    const queue = await memory.markSynced(queueIds);
    return { uploaded: true, path: result.path_display || file, rev: result.rev, bytes: content.length, records: bundle.records.length, conversations: bundle.conversations.length, createdAt: bundle.exportedAt, restored, localBackup, queue };
  }

  async restoreLatest(memory) {
    let page = await this.api('files/list_folder', { path: '/MEMORY-BOOST', recursive: true, include_deleted: false });
    let entries = page.entries || [];
    while (page.has_more) {
      page = await this.api('files/list_folder/continue', { cursor: page.cursor });
      entries = entries.concat(page.entries || []);
    }
    const candidates = entries.filter((x) => x['.tag'] === 'file' && /\/memory-bundle\.json$/i.test(x.path_lower || x.path_display || '')).sort((a, b) => String(b.server_modified).localeCompare(String(a.server_modified)));
    if (!candidates.length) return { restored: false, reason: 'nenhum backup encontrado no Dropbox' };
    const file = candidates[0];
    const buffer = await this.api('files/download', { path: file.path_lower || file.path_display }, true, null);
    const bundle = JSON.parse(buffer.toString('utf8'));
    const merged = await memory.mergeBundle(bundle);
    return { restored: true, path: file.path_display, serverModified: file.server_modified, ...merged };
  }
}
