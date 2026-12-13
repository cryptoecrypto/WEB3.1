// instalador-pacote.js — família (4) instalador/setup/.cab conceitual.
// Representa a FUNÇÃO de DSETUP/DXSETUP e pacotes .cab como manifesto +
// verificação + plano de instalação WEB. Nunca executa instalador, nunca
// extrai .cab, nunca roda .exe/.dll: itens nativos ficam em quarentena.

import { globalEnv, isFn, ok, fail, fileExtension } from "./core.js";

export const FAMILY = Object.freeze({
  id: "instalador-pacote",
  titulo: "Instalador/setup/.cab → manifesto, verificação e plano web",
  exemplosOriginais: ["DSETUP", "DXSETUP", "*.cab"],
  capacidades: [
    "validar manifesto de pacote (nome, versão, arquivos, tamanhos, sha256 opcional)",
    "rejeitar caminhos absolutos e travessia de diretório",
    "verificar pacote contra lista real de arquivos (tamanho/hash informados)",
    "gerar plano de instalação web passo a passo, sem executar nada",
    "calcular sha256 via SubtleCrypto quando disponível",
  ],
  limites: [
    "não executa setup, não extrai .cab, não instala nada no sistema",
    "arquivo nativo (.exe/.dll) no manifesto é marcado quarentena, nunca executável",
    "hash só é conferido se informado/computável; ausência é declarada",
  ],
});

export const QUARANTINE_EXTENSIONS = Object.freeze(["exe", "dll", "cab", "msi", "bat", "cmd", "ps1", "scr", "com"]);

export function isUnsafePath(path) {
  const p = String(path ?? "");
  if (p === "") return true;
  if (/^[a-zA-Z]:[\\/]/.test(p)) return true; // C:\...
  if (p.startsWith("/") || p.startsWith("\\")) return true;
  const parts = p.split(/[\\/]+/);
  return parts.some((part) => part === ".." || part === "");
}

const SHA256_RE = /^[0-9a-f]{64}$/i;

// Lógica pura. Manifesto: {name, version, files:[{path,sizeBytes?,sha256?}]}
export function validateManifest(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== "object") {
    return fail("manifesto-invalido", { errors: ["manifesto ausente ou não é objeto"] });
  }
  if (typeof manifest.name !== "string" || manifest.name.trim() === "") errors.push("name ausente");
  if (typeof manifest.version !== "string" || manifest.version.trim() === "") errors.push("version ausente");
  if (!Array.isArray(manifest.files) || manifest.files.length === 0) {
    errors.push("files ausente ou vazio");
    return fail("manifesto-invalido", { errors });
  }
  const seen = new Set();
  const files = manifest.files.map((entry, index) => {
    const path = entry && typeof entry.path === "string" ? entry.path : "";
    if (isUnsafePath(path)) errors.push(`files[${index}].path inseguro: ${path || "(vazio)"}`);
    if (seen.has(path)) errors.push(`files[${index}].path duplicado: ${path}`);
    seen.add(path);
    if (entry && entry.sizeBytes !== undefined && (!Number.isFinite(entry.sizeBytes) || entry.sizeBytes < 0)) {
      errors.push(`files[${index}].sizeBytes inválido`);
    }
    if (entry && entry.sha256 !== undefined && !SHA256_RE.test(String(entry.sha256))) {
      errors.push(`files[${index}].sha256 inválido (esperado 64 hex)`);
    }
    const extension = fileExtension(path);
    return {
      path,
      extension,
      sizeBytes: entry && Number.isFinite(entry.sizeBytes) ? entry.sizeBytes : null,
      sha256: entry && entry.sha256 ? String(entry.sha256).toLowerCase() : null,
      quarantine: QUARANTINE_EXTENSIONS.includes(extension),
    };
  });
  if (errors.length > 0) return fail("manifesto-invalido", { errors, files });
  return ok({
    name: manifest.name,
    version: manifest.version,
    files,
    quarantineCount: files.filter((f) => f.quarantine).length,
  });
}

// Lógica pura: plano web. Item em quarentena nunca vira passo executável.
export function planWebInstall(manifest) {
  const validated = validateManifest(manifest);
  if (!validated.ok) return validated;
  const steps = [
    { step: "verificar-manifesto", detail: `${validated.name} ${validated.version}: ${validated.files.length} arquivo(s)` },
  ];
  for (const file of validated.files) {
    steps.push(file.quarantine
      ? { step: "quarentena", path: file.path, detail: "binário nativo preservado e catalogado; função recriada em código web, original nunca executado" }
      : { step: "publicar-web", path: file.path, detail: "servir como arquivo estático web após verificação" });
  }
  steps.push({ step: "validar-no-navegador", detail: "abrir a página, conferir console e registrar resultado" });
  return ok({ name: validated.name, version: validated.version, steps, executesInstaller: false });
}

// Lógica pura: compara manifesto com arquivos reais informados
// actual: [{path,sizeBytes?,sha256?}] — o que não foi informado não é afirmado.
export function verifyPackage(manifest, actual = []) {
  const validated = validateManifest(manifest);
  if (!validated.ok) return validated;
  const byPath = new Map((actual || []).map((a) => [a && a.path, a]));
  const results = validated.files.map((file) => {
    const found = byPath.get(file.path);
    if (!found) return { path: file.path, status: "ausente" };
    if (file.sizeBytes !== null && Number.isFinite(found.sizeBytes) && found.sizeBytes !== file.sizeBytes) {
      return { path: file.path, status: "tamanho-diverge", expected: file.sizeBytes, actual: found.sizeBytes };
    }
    if (file.sha256 && found.sha256 && String(found.sha256).toLowerCase() !== file.sha256) {
      return { path: file.path, status: "hash-diverge" };
    }
    const checked = [];
    if (file.sizeBytes !== null && Number.isFinite(found.sizeBytes)) checked.push("tamanho");
    if (file.sha256 && found.sha256) checked.push("sha256");
    return { path: file.path, status: "presente", checked };
  });
  const problems = results.filter((r) => r.status !== "presente");
  return { ok: problems.length === 0, results, problems: problems.length };
}

export function createInstallerAdapter(env = globalEnv()) {
  return {
    family: FAMILY.id,
    capabilities: () => ({
      subtleCrypto: Boolean(env.crypto && env.crypto.subtle && isFn(env.crypto.subtle.digest)),
      executesInstaller: false,
      extractsCab: false,
    }),
    validateManifest,
    planWebInstall,
    verifyPackage,

    async sha256Hex(buffer) {
      const subtle = env.crypto && env.crypto.subtle;
      if (!subtle || !isFn(subtle.digest)) return fail("subtlecrypto-ausente");
      try {
        const digest = await subtle.digest("SHA-256", buffer);
        const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
        return ok({ sha256: hex });
      } catch {
        return fail("hash-falhou");
      }
    },
  };
}

export default { FAMILY, QUARANTINE_EXTENSIONS, isUnsafePath, validateManifest, planWebInstall, verifyPackage, createInstallerAdapter };
