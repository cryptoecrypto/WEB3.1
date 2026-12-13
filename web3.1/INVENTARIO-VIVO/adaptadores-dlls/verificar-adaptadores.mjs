// verificar-adaptadores.mjs — validador local, sem rede, dos adaptadores DLL.
// Confere o mapa item->adaptador e resolve cada família no registry.
// Uso: node verificar-adaptadores.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveAdapter, suggestFamilyForFilename } from "./registry.js";

const here = dirname(fileURLToPath(import.meta.url));
const mapa = JSON.parse(readFileSync(join(here, "mapa-ligacoes-dlls.json"), "utf8"));
const falhas = [];
const lig = mapa.ligacoes ?? [];
if (lig.length !== 88) falhas.push(`ligacoes=${lig.length}, esperado 88`);
const ids = new Set();
let dll = 0, exe = 0;
for (const item of lig) {
  if (ids.has(item.id)) falhas.push(`id duplicado ${item.id}`);
  ids.add(item.id);
  if (item.extension === ".dll") dll++;
  if (item.extension === ".exe") exe++;
  if (item.connection_state !== "conectado-pela-funcao") falhas.push(`${item.id} estado ${item.connection_state}`);
  if (item.native_executed !== false) falhas.push(`${item.id} native_executed nao e false`);
  if (item.original_preserved !== "quarentena-catalogada") falhas.push(`${item.id} original nao preservado`);
  const resolved = resolveAdapter(item.family);
  if (!resolved) falhas.push(`${item.id} familia sem adaptador: ${item.family}`);
  else if (resolved.family.id !== item.adapter) falhas.push(`${item.id} adaptador ${item.adapter} != ${resolved.family.id}`);
  const suggested = suggestFamilyForFilename(item.name);
  if (suggested !== item.adapter) falhas.push(`${item.id} heuristica ${suggested} != ${item.adapter}`);
}
if (dll !== 82 || exe !== 6) falhas.push(`extensoes dll=${dll} exe=${exe}, esperado 82/6`);
const c = mapa.contagens ?? {};
if (c.dllConectadasDepois !== 6734 || c.contaLargaConectadasDepois !== 6758) falhas.push("contagens finais divergentes");
if ((mapa.cabReconciliacao ?? []).length !== 7) falhas.push("cabReconciliacao != 7");
if (falhas.length) {
  console.error("FALHOU\n" + falhas.join("\n"));
  process.exit(1);
}
console.log(`OK adaptadores DLL: ${lig.length} ligados pela funcao (${dll} .dll + ${exe} .exe); .dll 6734/6734; conta larga 6758/6758; 7 .cab em quarentena catalogada; operacional vivo 0 (navegador pendente).`);
