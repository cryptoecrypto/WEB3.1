// CAPACIDADE 2 — Centralização: um único ponto de configuração do núcleo.
// Fontes (HDs, Dropbox, WEB3.1) entram como RAÍZES declaradas na política — nada implícito.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROJECT_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

export function loadConfig(overrides = {}) {
  const env = process.env;
  const projectRoot = path.resolve(overrides.projectRoot || env.CRYPY_PROJECT_ROOT || PROJECT_ROOT);
  const dataDir = path.resolve(overrides.dataDir || env.CRYPY_DATA_DIR || path.join(projectRoot, '.baby'));
  const targetRoot = path.resolve(overrides.targetRoot || env.CRYPY_TARGET_ROOT || projectRoot);
  const workspaceRoot = path.resolve(overrides.workspaceRoot || env.CRYPY_WORKSPACE_ROOT || path.join(projectRoot, '..'));
  const memoryDir = path.resolve(overrides.memoryDir || env.CRYPY_MEMORY_DIR || path.join(dataDir, 'memory-boost'));
  const legacyMemoryFile = path.resolve(overrides.legacyMemoryFile || env.CRYPY_MEMORY_LEGACY_FILE || path.join(workspaceRoot, 'Memorias.json'));
  const legacyManifestFile = path.resolve(overrides.legacyManifestFile || env.CRYPY_MEMORY_LEGACY_MANIFEST || path.join(workspaceRoot, 'Manifest.json'));
  const legacyQueueFile = path.resolve(overrides.legacyQueueFile || env.CRYPY_MEMORY_LEGACY_QUEUE || path.join(workspaceRoot, 'Fila-Sync.json'));
  const legacyTimelineFile = path.resolve(overrides.legacyTimelineFile || env.CRYPY_MEMORY_LEGACY_TIMELINE || path.join(workspaceRoot, 'memory-boost', 'backup-geral.txt'));
  const evidenceDir = path.resolve(overrides.evidenceDir || path.join(projectRoot, 'evidence'));
  const sandboxDir = path.resolve(overrides.sandboxDir || path.join(projectRoot, 'sandbox'));
  const approvalToken = overrides.approvalToken || env.CRYPY_SENSEI_TOKEN || null;

  const roots = overrides.roots || [
    { path: targetRoot, mode: 'read', label: 'corpus' },
    { path: dataDir, mode: 'readwrite', label: 'estado-do-baby' },
    { path: evidenceDir, mode: 'readwrite', label: 'evidencias' },
    { path: sandboxDir, mode: 'readwrite', label: 'sandbox' },
  ];

  return {
    projectRoot, workspaceRoot, dataDir, memoryDir, legacyMemoryFile, legacyManifestFile, legacyQueueFile, legacyTimelineFile, targetRoot, evidenceDir, sandboxDir, approvalToken, roots,
    host: overrides.host || env.CRYPY_HOST || '0.0.0.0',
    port: Number(overrides.port || env.CRYPY_PORT || env.PORT || 8787),
    // Adaptadores declarados como PLANEJADOS — não existem implementações fingindo existir.
    adapters: [
      { id: 'web3.1', kind: 'site', status: 'planejado', note: 'ingest via raiz de arquivos ou bridge HTTP' },
      { id: 'baby-core.js', kind: 'modulo', status: 'integrado', note: 'orquestração do núcleo BABY' },
      { id: 'baby-bridge.js', kind: 'modulo', status: 'integrado', note: 'API autenticada do núcleo operacional' },
      { id: 'memory-boost', kind: 'modulo', status: 'integrado', note: 'CRUD persistente, recuperação contextual, fila e backups locais' },
      { id: 'hds-locais', kind: 'storage', status: 'integrado', note: 'volume persistente do backend' },
      { id: 'dropbox', kind: 'storage', status: (env.DROPBOX_APP_KEY && env.DROPBOX_REDIRECT_URI && env.CRYPY_SECRET_ENCRYPTION_KEY) ? 'configuravel' : 'aguardando_credenciais', note: 'OAuth 2.0 PKCE; tokens criptografados no backend' },
    ],
  };
}
