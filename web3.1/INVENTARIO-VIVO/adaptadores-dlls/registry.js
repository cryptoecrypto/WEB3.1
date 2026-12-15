// registry.js — índice dos adaptadores web das DLLs em quarentena.
// Expõe famílias, capacidades, limites e resolveAdapter(family).
// MODO REAL: adaptador representa a FUNÇÃO em código web; o binário nativo
// original permanece preservado em quarentena catalogada, nunca executado.

import { baseName } from "./core.js";
import * as graficos from "./graficos-directx.js";
import * as midia from "./midia-captura-stream.js";
import * as foto from "./foto-visualizacao.js";
import * as instalador from "./instalador-pacote.js";
import * as jogo from "./jogo-executavel.js";

const ENTRIES = [
  { module: graficos, create: graficos.createGraphicsAdapter, aliases: ["directx", "d3d", "graficos", "gráficos", "shader", "webgl"] },
  { module: midia, create: midia.createMediaAdapter, aliases: ["media", "midia", "mídia", "captura", "codec", "stream", "camera", "câmera", "midia-captura-codec"] },
  { module: foto, create: foto.createPhotoAdapter, aliases: ["photo", "foto", "imagem", "visualizacao", "visualização", "photo-viewer", "foto-visualizacao-aquisicao"] },
  { module: instalador, create: instalador.createInstallerAdapter, aliases: ["setup", "installer", "instalador", "cab", "pacote", "instalador-setup"] },
  { module: jogo, create: jogo.createGameShell, aliases: ["game", "jogo", "exe", "executavel", "executável"] },
];

export const FAMILIES = Object.freeze(ENTRIES.map((entry) => entry.module.FAMILY));

export function listFamilies() {
  return FAMILIES.map((family) => ({
    id: family.id,
    titulo: family.titulo,
    exemplosOriginais: [...family.exemplosOriginais],
    capacidades: [...family.capacidades],
    limites: [...family.limites],
  }));
}

// Resolve por id da família ou alias. Desconhecido -> null (nunca inventa).
export function resolveAdapter(family) {
  const wanted = String(family ?? "").trim().toLowerCase();
  if (wanted === "") return null;
  const entry = ENTRIES.find(
    (e) => e.module.FAMILY.id === wanted || e.aliases.includes(wanted)
  );
  if (!entry) return null;
  return {
    family: entry.module.FAMILY,
    create: entry.create,
    module: entry.module,
  };
}

// Sugestão de família a partir do nome do arquivo original, para a
// consolidação item->adaptador. É heurística declarada: nome fora dos
// padrões conhecidos devolve null e fica para classificação manual.
const NAME_RULES = [
  // Instalador antes de jogo: DXSETUP.exe é setup, não jogo.
  { family: "instalador-pacote", test: (n) => /^(dsetup|dxsetup)/.test(n) || n.endsWith(".cab") || n.endsWith(".msi") },
  { family: "graficos-directx", test: (n) => /^d3d/.test(n) || n.includes("directx") },
  { family: "foto-visualizacao", test: (n) => /^(photo|imaging)/.test(n) },
  { family: "midia-captura-stream", test: (n) => /^(mlproxy|qtsource|stereo|streamcontrol|wmsource)/.test(n) },
  { family: "jogo-executavel", test: (n) => n.endsWith(".exe") },
];

export function suggestFamilyForFilename(filename) {
  const name = baseName(filename).toLowerCase();
  if (name === "") return null;
  for (const rule of NAME_RULES) {
    if (rule.test(name)) return rule.family;
  }
  return null;
}

export default { FAMILIES, listFamilies, resolveAdapter, suggestFamilyForFilename };
