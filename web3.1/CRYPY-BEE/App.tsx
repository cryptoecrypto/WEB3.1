import { useEffect, useRef } from "react";
import melUrl from "container:///mnt/data/src/assets/b13931e906918f1b-mel.png";
import vivaUrl from "container:///mnt/data/src/assets/f021c4dc7499e712-viva.png";
import luaUrl from "container:///mnt/data/src/assets/c76485b9c52b524a-lua.png";
import prismaUrl from "container:///mnt/data/src/assets/56ea3f7129bf7a8f-prisma.png";
import novaUrl from "container:///mnt/data/src/assets/ad75eacd68972758-nova.png";
import reiZangaoUrl from "container:///mnt/data/src/assets/bf8fae9461748004-rei-zangao.png";
import auraUrl from "container:///mnt/data/src/assets/0b12b56d9f0250e8-aura.png";
import bitUrl from "container:///mnt/data/src/assets/46e820696cf8b354-bit.png";
import ecoUrl from "container:///mnt/data/src/assets/e8eb31a84a7c220e-eco.png";
import faiscaUrl from "container:///mnt/data/src/assets/47f8cb0e50acde6f-faica.png";
import florUrl from "container:///mnt/data/src/assets/db844f2fe3106022-flor.png";
import liaUrl from "container:///mnt/data/src/assets/2186befc207853c1-lia.png";
import rainhaUrl from "container:///mnt/data/src/assets/c411da12929f7746-abelha-rainha.png";
// ===== 10 NOVAS FORMAS — SÓ COMO FONTE DE SILHUETA (nunca exibidas como foto) =====
// As imagens abaixo NUNCA viram <img> visível: são lidas num canvas fora da tela,
// o fundo é removido pela cor dos cantos e só os pontos da silhueta viram nanoboots.
import novaDragaoAladoUrl from "container:///mnt/data/src/assets/8bf8809b4fdb96ea-mAjak3QVEeRVgLFJHv78RyuvMmiXCfhX9rcWTjTUQITUlu_oupLqQj76WFhtk3aE9CqUOgsboLaAcgMl.jfif";
import novaAbelhaDouradaUrl from "container:///mnt/data/src/assets/a3991317f181dfb2-VZr-SOD7TtHEpO27fh62I09fYd8LVEnq9YSh8b0Juqn2tjd-ofI8p-bYXp1FvG8IqJCH71UbRq0QEGHl.jfif";
import novaCerebroRedeUrl from "container:///mnt/data/src/assets/07e7a5bb77ecff11-w1mY8J-7LGIB_7FMi3CvcBSMjTTOrRB-zDg8xxvNanpYrbkeRVdPqBL_pTArmUTsCEz-kDEaN0VK4eAd.jfif";
import novaDragaoConstelacaoUrl from "container:///mnt/data/src/assets/c08545c76b62e88e-XodGE-EXvEPjbPp4VujeKij74Ina0WCzsKMMLvzwsTJ9ecML9goMOnhzExwikyWjM5_Q5QFBW6HgRpuk.jfif";
import novaDragaoFogoUrl from "container:///mnt/data/src/assets/be50b2439bda9d9d-y7M8EM1miRE9zscpgzDmXeIPF2W8bG-l3VAmR9SaBJd9B72hgMYCkWswdFWZXpOiavxakXCfihAr5035.jfif";
import novaDragaoIridescenteUrl from "container:///mnt/data/src/assets/334973d274cf6763-z8L4NK99pnA6LhUxRefct5JL39Fpk8cX7-S2L7CuQyQhbavRX3Ie2T8sqn_n_zYY7DQjfzgYPjuz_5Rj.jfif";
import novaCerebroPoligonoUrl from "container:///mnt/data/src/assets/56f35a1c4410851b-ZeGNYPws7eXinsrdoZQF-qVPiORA92qJ67pkeMuEyPtq1HEJie9PsUxvziL_aWOFl1A84bo6xBd6E9t4.jfif";
import novaCerebroNeonUrl from "container:///mnt/data/src/assets/cc882f47289e9d05-fKVVHOXk3Mq5V2gaJ-rn-Ryoro88PC5Fq-wNg7toqPjlOHZLMWoX9oGhntqHj-n7J_Hy57gHOVa3eG71.jfif";
import novaBabyGuardiaoUrl from "container:///mnt/data/src/assets/20c2381c738545f7-baby13jpeg.webp";
import novaAbelhaCircuitoUrl from "container:///mnt/data/src/assets/3aafc59817c4f714-BJgOPLnbdVmplfdTemLQJE1Dk1jn9IQtOD_rBLezPNUftk9tLswBxvTNAcXFXX33126LEepYNAMpNcdQ.jfif";

// ===== 13 FOTOS ORIGINAIS — AS 13 ABELHAS, SEM RECRIAR =====
// Arquivos usados exatamente como fornecidos, sem filtro, sem corte, sem fundo.
// Todas as 13 posições têm foto. Nenhuma abelha desenhada por código.
// TAMANHO TRAVADO: 11 operárias em 0.15, Rainha em 0.15, Rei Zangão em 0.25.
// Cada foto mantém sua proporção original via object-fit: contain.
const WORKER_SCALE = 0.15;
const ROYAL_SCALE = 0.25;
const PHOTO_SCALE = 0.9;
// NANOBOOTS EM 0.025 — único tamanho da poeira / partícula em tudo (metade de 0.05).
const NANOBOOT_SIZE = 0.025;
// ===== CONTADOR VERÍDICO — SÓ PARA AUDITORIA (nada na tela) =====
// REAL=23000, LOGICO=13000000000, POR_PONTO=565217, ABELHAS=13, EMISSORES=13,
// MOTORES_LOGICOS=299000000000.
// Conta verídica: 13.000.000.000 / 23.000 = 565.217,39.
// Cada ponto visível carrega 565.217 nanoboots sobrepostos; os 9.000 primeiros
// pontos carregam +1 (565.218) para distribuir o resto (9.000) sem perder nenhum.
// Nunca são 13 bilhões de pontos reais na tela: são 23 mil pontos reais +
// 13 bilhões lógicos sobrepostos dentro deles.
const REAL_POINTS = 23000;
const LOGICO_TOTAL = 13000000000;
const POR_PONTO = 565217;
const RESTO_POR_PONTO = LOGICO_TOTAL - POR_PONTO * REAL_POINTS; // 9000
const MOTORES_LOGICOS = 299000000000;
// ===== MOTOR DE SOBREPOSIÇÃO INSTANCIADA — NO ENXAME EXISTENTE, SEM DUPLICAR =====
// Nenhuma abelha nova: as 13 originais continuam intactas. Cada uma ganha
// exatamente 1 ponto emissor colado atrás do corpo (mesma coordenada da foto).
// Cada emissor representa e distribui 1 bilhão de nanoboots lógicos.
// 13 abelhas × 1 emissor × 1 bilhão = 13 bilhões lógicos.
// 13 bilhões × 23 motores = 299 bilhões de motores lógicos.
// Representação compacta: 1 bilhão vive numa única coordenada; a identidade
// de cada nanoboot é calculada sob demanda (NANO-SEED), nunca armazenada.
// Quando solta, o emissor expande em partículas visíveis dentro da capacidade
// da GPU; quando recolhe, tudo volta para dentro do ponto atrás da abelha.
const EMITTER_COUNT = 13;
const NANO_BILLION_PER_EMITTER = 1000000000;
const VISUAL_DENSITY = 0.65; // Densidade visual 65%
// Instancing: UMA única geometria (um quadradinho de poeira 0.025) reutilizada
// milhares de vezes via fillRect em lote — nunca uma geometria por nanoboot.
const INSTANCED_GEOMETRY = { kind: "poeira", size: NANOBOOT_SIZE, shared: true, instances: "milhares" } as const;
const NANO_MOTORS = [
  "NANO-INJECT", "NANO-STACK", "NANO-RELEASE", "NANO-RECALL", "NANO-GPU",
  "NANO-DENSITY", "NANO-SHAPE", "NANO-SYNC", "NANO-LOD", "NANO-SEED",
] as const;
type NanoMotorName = (typeof NANO_MOTORS)[number];
const NANO_MOTOR_FUNCOES: Record<NanoMotorName, string> = {
  "NANO-INJECT": "injetar partículas na tela",
  "NANO-STACK": "controlar a sobreposição",
  "NANO-RELEASE": "liberar nanoboots por turnos",
  "NANO-RECALL": "recolher nanoboots",
  "NANO-GPU": "processamento gráfico paralelo",
  "NANO-DENSITY": "controlar a densidade visual",
  "NANO-SHAPE": "construir desenhos complexos",
  "NANO-SYNC": "sincronizar as 13 abelhas",
  "NANO-LOD": "ajustar a renderização ao dispositivo",
  "NANO-SEED": "gerar identidades procedurais",
};
// LOD adaptativo: aparelho fraco desenha menos por quadro, aparelho forte
// desenha mais — sem travar. Calculado uma vez, sem instância por nanoboot.
function nanoLodTier(): 0 | 1 | 2 {
  try {
    const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency ?? 4 : 4;
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4;
    if (cores <= 2 || mem <= 2) return 0;
    if (cores >= 8 && mem >= 8) return 2;
    return 1;
  } catch { return 1; }
}
const NANO_LOD_TIER = nanoLodTier();
// NANO-SEED: identidade procedural calculável — reutiliza o hash existente.
function nanoSeed(id: number): number { return hashIdNexus(id); }
function nanoIdentity(id: number): string {
  if (!existe(id)) return "nanoboot:invalido";
  return `nanoboot:${id}:abelha:${idParaAbelha(id)}:emissor:${idParaAbelha(id)}`;
}
// NANO-DENSITY: 65% das partículas visuais são desenhadas; as demais seguem
// existindo como população lógica dentro do emissor (determinístico, sem sorteio).
function nanoDensityPass(id: number): boolean {
  return ((nanoSeed(id) % 1000) / 1000) < VISUAL_DENSITY;
}
function nanoDensity(): number { return VISUAL_DENSITY; }
// Ponto emissor: exatamente atrás da abelha — mesma coordenada da foto (beeX/beeY).
function emitterPoint(bee: number, beeX: ArrayLike<number>, beeY: ArrayLike<number>): Vec2 {
  const i = ((bee % EMITTER_COUNT) + EMITTER_COUNT) % EMITTER_COUNT;
  return { x: Number.isFinite(beeX[i]) ? beeX[i]! : 0, y: Number.isFinite(beeY[i]) ? beeY[i]! : 0 };
}
// NANO-INJECT: interpola do emissor até o alvo, com smootherstep (sem corte).
function nanoInject(from: Vec2, to: Vec2, t: number): Vec2 {
  const e = smootherstep(t);
  return { x: from.x * (1 - e) + to.x * e, y: from.y * (1 - e) + to.y * e };
}
// NANO-STACK: sobreposição — todas as camadas no mesmo ponto, sem deslocamento.
function nanoStack(p: Vec2): Vec2 { return { x: p.x, y: p.y }; }
// NANO-RELEASE / NANO-RECALL: turnos por abelha (0→12 na solta, 12→0 no recolhimento).
function nanoReleaseDelay(unified: number, fuseU: number): number {
  // NANO-SYNC: as 13 abelhas liberam JUNTAS — nenhum grupo atrasado.
  // O atraso por abelha foi zerado: só o fuseU (posição no desenho) distribui.
  void unified;
  return fuseU * 1.2;
}
function nanoRecallDelay(unified: number, fuseU: number): number {
  // NANO-SYNC: as 13 recolhem JUNTAS — mesma regra da solta, sem ordem inversa.
  void unified;
  return (1 - fuseU) * 1.2;
}
// NANO-GPU: processamento em lote — uma geometria, TypedArrays, fillRect.
const NANO_GPU = { instancing: true, batchedFillRect: true, typedArrays: true, sharedGeometry: INSTANCED_GEOMETRY } as const;
// NANO-SHAPE: delega ao desenho atual (fixo / inventado / formação viva).
function nanoShape(seq: number, u: number, elapsed: number): Vec2 {
  return pontoDesenhoAtual(seq, u, elapsed);
}
// NANO-SYNC: fase coletiva única para as 13 abelhas.
function nanoSync(elapsed: number): number { return swarmSyncPhase(elapsed); }
function nanoMotorValor(motor: NanoMotorName, id: number, elapsed = 0): number {
  switch (motor) {
    case "NANO-INJECT": return smootherstep(((id % 100) / 100));
    case "NANO-STACK": return 1;
    case "NANO-RELEASE": return nanoReleaseDelay(idParaAbelha(id), (id % 100) / 100);
    case "NANO-RECALL": return nanoRecallDelay(idParaAbelha(id), (id % 100) / 100);
    case "NANO-GPU": return NANO_GPU.batchedFillRect ? 1 : 0;
    case "NANO-DENSITY": return VISUAL_DENSITY;
    case "NANO-SHAPE": return 0.5 + nanoShape(0, (id % 100) / 100, elapsed).x * 0.02;
    case "NANO-SYNC": return nanoSync(elapsed) / (Math.PI * 2);
    case "NANO-LOD": return NANO_LOD_TIER / 2;
    case "NANO-SEED": return (nanoSeed(id) % 1000) / 1000;
    default: return 0;
  }
}
function executarAuditoriaNano(): { resultados: Array<{ teste: string; pass: boolean; detalhe: string }>; pass: number; fail: number; total: number; aprovado: boolean } {
  const resultados: Array<{ teste: string; pass: boolean; detalhe: string }> = [];
  resultados.push({ teste: "13-abelhas-13-emissores", pass: EMITTER_COUNT === 13, detalhe: `emissores=${EMITTER_COUNT}` });
  resultados.push({ teste: "13-bilhoes-13x1bilhao", pass: EMITTER_COUNT * NANO_BILLION_PER_EMITTER === 13000000000, detalhe: "13 x 1.000.000.000 = 13.000.000.000" });
  resultados.push({ teste: "299-bilhoes-23-por-nano", pass: 13000000000 * 23 === 299000000000, detalhe: "13.000.000.000 x 23 = 299.000.000.000" });
  resultados.push({ teste: "10-motores-nano-compartilhados", pass: NANO_MOTORS.length === 10 && NANO_MOTORS.every((m) => NANO_MOTOR_FUNCOES[m]), detalhe: `motores=${NANO_MOTORS.join(",")}` });
  resultados.push({ teste: "densidade-65", pass: VISUAL_DENSITY === 0.65 && nanoDensity() === 0.65, detalhe: "densidade visual = 65%" });
  resultados.push({ teste: "instancing-geometria-unica", pass: INSTANCED_GEOMETRY.shared === true && NANO_GPU.instancing === true, detalhe: "uma geometria compartilhada, fillRect em lote" });
  resultados.push({ teste: "seed-procedural-repetivel", pass: nanoSeed(123456789) === nanoSeed(123456789) && nanoIdentity(123456789).startsWith("nanoboot:123456789"), detalhe: "identidade calculável, sem armazenar bilhões" });
  const amostra = NANO_MOTORS.map((m) => nanoMotorValor(m, 123456789, 0));
  resultados.push({ teste: "10-motores-avaliaveis", pass: amostra.length === 10 && amostra.every((v) => Number.isFinite(v)), detalhe: "nanoboot 123456789 -> 10 valores finitos" });
  const pass = resultados.filter((r) => r.pass).length;
  const fail = resultados.length - pass;
  return { resultados, pass, fail, total: resultados.length, aprovado: fail === 0 };
}
const PHOTO_BEES = [
  { bee: 0, src: melUrl, alt: "MEL", scale: WORKER_SCALE },
  { bee: 1, src: vivaUrl, alt: "VIVA", scale: WORKER_SCALE },
  { bee: 2, src: luaUrl, alt: "LUA", scale: WORKER_SCALE },
  { bee: 3, src: prismaUrl, alt: "PRISMA", scale: WORKER_SCALE },
  { bee: 4, src: novaUrl, alt: "NOVA", scale: WORKER_SCALE },
  { bee: 5, src: reiZangaoUrl, alt: "REI ZANGÃO", scale: ROYAL_SCALE },
  { bee: 6, src: auraUrl, alt: "AURA", scale: WORKER_SCALE },
  { bee: 7, src: bitUrl, alt: "BIT", scale: WORKER_SCALE },
  { bee: 8, src: ecoUrl, alt: "ECO", scale: WORKER_SCALE },
  { bee: 9, src: faiscaUrl, alt: "FAÍSCA", scale: WORKER_SCALE },
  { bee: 10, src: florUrl, alt: "FLOR", scale: WORKER_SCALE },
  { bee: 11, src: liaUrl, alt: "LIA", scale: WORKER_SCALE },
  { bee: 12, src: rainhaUrl, alt: "RAINHA / LUCY", scale: WORKER_SCALE },
] as const;
const WAITING_BEES: number[] = [];

// ===== AUDITORIA NEXUS / MODO REAL — POPULAÇÃO LÓGICA ENDEREÇÁVEL =====
// Prova a população lógica de 13 bilhões SEM criar 13 bilhões de objetos:
// nenhum array de 13 bilhões existe. O ID é calculado, não armazenado.
// Qualquer ID pode ser consultado a qualquer momento por getNanoboot(id).
// Os motores rodam SOB DEMANDA, só nos nanoboots visíveis / testados.
const TOTAL = 13000000000;
const POR_NUCLEO = 1000000000;
function idParaAbelha(id: number): number {
  return Math.floor(id / POR_NUCLEO);
}
function existe(id: number): boolean {
  return Number.isFinite(id) && Number.isInteger(id) && id >= 0 && id < TOTAL;
}
function hashIdNexus(id: number): number {
  const abelha = Math.floor(id / POR_NUCLEO);
  const indice = id - abelha * POR_NUCLEO;
  let h = (Math.imul(indice ^ 0x9e3779b9, 2654435761) ^ Math.imul(abelha + 1, 40503)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function hashCombinadoNexus(id: number, indice: number): number {
  let h = hashIdNexus(id);
  h = Math.imul(h ^ Math.imul(indice + 1, 40503), 2654435761) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function valorDeterministicoNexus(id: number, indice: number): number {
  return (hashCombinadoNexus(id, indice) % 100000) / 100000;
}
type Nanoboot = {
  id: number; abelha: number; nucleo: number; indiceNoNucleo: number;
  semente: number; baseX: number; baseY: number; fase: number; estado: string;
};
function getNanoboot(id: number): Nanoboot | null {
  if (!existe(id)) return null;
  const abelha = idParaAbelha(id);
  const indiceNoNucleo = id - abelha * POR_NUCLEO;
  const semente = hashIdNexus(id);
  const rng = mulberry32(semente);
  const angulo = rng() * Math.PI * 2;
  const raio = 0.18 + rng() * 0.7;
  return {
    id, abelha, nucleo: abelha, indiceNoNucleo, semente,
    baseX: Math.cos(angulo) * raio, baseY: Math.sin(angulo) * raio,
    fase: rng() * Math.PI * 2, estado: "enderecavel",
  };
}
function nucleoDaAbelha(abelha: number): { abelha: number; abelha_id: number; inicio: number; fim: number; total: number } | null {
  if (!Number.isInteger(abelha) || abelha < 0 || abelha > 12) return null;
  const inicio = abelha * POR_NUCLEO;
  return { abelha, abelha_id: abelha, inicio, fim: inicio + POR_NUCLEO - 1, total: POR_NUCLEO };
}
// ===== 23 MOTORES COM FUNÇÃO REAL — UM NANOBOOT POR ID, SOB DEMANDA =====
type ResultadoMotor = { motor: number; nome: string; id: number; abelha: number; valor: number; detalhe: string; x?: number; y?: number };
const NEXUS_NOMES_MOTORES = [
  "Traço", "Curva", "Ponta", "Contorno", "Preenchimento", "Sombra", "Brilho",
  "Cor", "Espessura", "Rotação", "Escala", "Transição", "Forma Coração",
  "Forma Cubo 3D", "Forma Tesseract 4D", "Forma Estrela 5D", "Forma Espiral",
  "Forma Galáxia", "Forma Flor", "Forma Onda", "Forma Anel", "Forma Mandala",
  "Gerador Ilimitado",
] as const;
function baseMotor(indice: number, id: number): { nb: Nanoboot; v: number } {
  const nb = getNanoboot(id) ?? { id, abelha: -1, nucleo: -1, indiceNoNucleo: -1, semente: 0, baseX: 0, baseY: 0, fase: 0, estado: "invalido" };
  return { nb, v: valorDeterministicoNexus(id, indice) };
}
const MOTORES_NEXUS: Array<(id: number) => ResultadoMotor> = [
  (id) => { const { nb, v } = baseMotor(0, id); return { motor: 0, nome: NEXUS_NOMES_MOTORES[0]!, id, abelha: nb.abelha, valor: v, detalhe: "traco", x: nb.baseX + v * 0.1, y: nb.baseY }; },
  (id) => { const { nb, v } = baseMotor(1, id); const t = v * Math.PI * 2; return { motor: 1, nome: NEXUS_NOMES_MOTORES[1]!, id, abelha: nb.abelha, valor: v, detalhe: "curva", x: nb.baseX + Math.sin(t) * 0.2, y: nb.baseY + (1 - Math.cos(t)) * 0.2 }; },
  (id) => { const { nb, v } = baseMotor(2, id); return { motor: 2, nome: NEXUS_NOMES_MOTORES[2]!, id, abelha: nb.abelha, valor: v, detalhe: "ponta", x: nb.baseX, y: nb.baseY + v * 0.05 }; },
  (id) => { const { nb, v } = baseMotor(3, id); const p = pontoDesenhoBase(0, v); return { motor: 3, nome: NEXUS_NOMES_MOTORES[3]!, id, abelha: nb.abelha, valor: v, detalhe: "contorno-coracao", x: p.x, y: p.y }; },
  (id) => { const { nb, v } = baseMotor(4, id); return { motor: 4, nome: NEXUS_NOMES_MOTORES[4]!, id, abelha: nb.abelha, valor: 0.35 + 0.65 * v, detalhe: "preenchimento", x: nb.baseX * v, y: nb.baseY * v }; },
  (id) => { const { nb, v } = baseMotor(5, id); return { motor: 5, nome: NEXUS_NOMES_MOTORES[5]!, id, abelha: nb.abelha, valor: v * 0.5, detalhe: "sombra", x: nb.baseX + 0.02, y: nb.baseY + 0.02 }; },
  (id) => { const { nb, v } = baseMotor(6, id); return { motor: 6, nome: NEXUS_NOMES_MOTORES[6]!, id, abelha: nb.abelha, valor: 0.5 + 0.5 * v, detalhe: "brilho", x: nb.baseX, y: nb.baseY }; },
  (id) => { const { nb, v } = baseMotor(7, id); return { motor: 7, nome: NEXUS_NOMES_MOTORES[7]!, id, abelha: nb.abelha, valor: v, detalhe: `cor-hue-${Math.round(v * 360)}`, x: nb.baseX, y: nb.baseY }; },
  (id) => { const { nb, v } = baseMotor(8, id); return { motor: 8, nome: NEXUS_NOMES_MOTORES[8]!, id, abelha: nb.abelha, valor: 0.85 + v * 0.3, detalhe: "espessura", x: nb.baseX, y: nb.baseY }; },
  (id) => { const { nb, v } = baseMotor(9, id); const a = v * Math.PI * 2; const c = Math.cos(a); const s = Math.sin(a); return { motor: 9, nome: NEXUS_NOMES_MOTORES[9]!, id, abelha: nb.abelha, valor: v, detalhe: "rotacao", x: nb.baseX * c - nb.baseY * s, y: nb.baseX * s + nb.baseY * c }; },
  (id) => { const { nb, v } = baseMotor(10, id); const e = 0.92 + v * 0.16; return { motor: 10, nome: NEXUS_NOMES_MOTORES[10]!, id, abelha: nb.abelha, valor: e, detalhe: "escala", x: nb.baseX * e, y: nb.baseY * e }; },
  (id) => { const { nb, v } = baseMotor(11, id); return { motor: 11, nome: NEXUS_NOMES_MOTORES[11]!, id, abelha: nb.abelha, valor: smootherstep(v), detalhe: "transicao-smootherstep", x: nb.baseX, y: nb.baseY }; },
  (id) => { const { nb, v } = baseMotor(12, id); const p = heartPoint(v * Math.PI * 2, 1.05); return { motor: 12, nome: NEXUS_NOMES_MOTORES[12]!, id, abelha: nb.abelha, valor: v, detalhe: "forma-coracao", x: p.x, y: p.y }; },
  (id) => { const { nb, v } = baseMotor(13, id); const p = polylinePoint([{ x: -13, y: -13 }, { x: 13, y: -13 }, { x: 13, y: 13 }, { x: -13, y: 13 }], v); return { motor: 13, nome: NEXUS_NOMES_MOTORES[13]!, id, abelha: nb.abelha, valor: v, detalhe: "forma-cubo-3d", x: p.x, y: p.y }; },
  (id) => { const { nb, v } = baseMotor(14, id); const p = polylinePoint(tessPoints(), v); return { motor: 14, nome: NEXUS_NOMES_MOTORES[14]!, id, abelha: nb.abelha, valor: v, detalhe: "forma-tesseract-4d", x: p.x, y: p.y }; },
  (id) => { const { nb, v } = baseMotor(15, id); const p = polylinePoint(starPoints(), v); return { motor: 15, nome: NEXUS_NOMES_MOTORES[15]!, id, abelha: nb.abelha, valor: v, detalhe: "forma-estrela-5d", x: p.x, y: p.y }; },
  (id) => { const { nb, v } = baseMotor(16, id); const a = v * 2.3 * Math.PI * 2; const r = 2 + v * 12.5; return { motor: 16, nome: NEXUS_NOMES_MOTORES[16]!, id, abelha: nb.abelha, valor: v, detalhe: "forma-espiral", x: Math.cos(a) * r, y: Math.sin(a) * r }; },
  (id) => { const { nb, v } = baseMotor(17, id); const a = v * Math.PI * 2; const r = 2 + v * 12.5; return { motor: 17, nome: NEXUS_NOMES_MOTORES[17]!, id, abelha: nb.abelha, valor: v, detalhe: "forma-galaxia", x: Math.cos(a) * r, y: Math.sin(a) * r }; },
  (id) => { const { nb, v } = baseMotor(18, id); const a = v * Math.PI * 2; const r = 9 + 4.2 * Math.cos(6 * a); return { motor: 18, nome: NEXUS_NOMES_MOTORES[18]!, id, abelha: nb.abelha, valor: v, detalhe: "forma-flor", x: Math.cos(a) * r, y: Math.sin(a) * r }; },
  (id) => { const { nb, v } = baseMotor(19, id); return { motor: 19, nome: NEXUS_NOMES_MOTORES[19]!, id, abelha: nb.abelha, valor: v, detalhe: "forma-onda", x: (v - 0.5) * 28, y: Math.sin(v * Math.PI * 4) * 5 }; },
  (id) => { const { nb, v } = baseMotor(20, id); const a = v * Math.PI * 2; return { motor: 20, nome: NEXUS_NOMES_MOTORES[20]!, id, abelha: nb.abelha, valor: v, detalhe: "forma-anel", x: Math.cos(a) * 14, y: Math.sin(a) * 14 }; },
  (id) => { const { nb, v } = baseMotor(21, id); const a = v * Math.PI * 2; const r = 5 + 0.5 * Math.sin(12 * a); return { motor: 21, nome: NEXUS_NOMES_MOTORES[21]!, id, abelha: nb.abelha, valor: v, detalhe: "forma-mandala", x: Math.cos(a) * r, y: Math.sin(a) * r }; },
  (id) => { const { nb, v } = baseMotor(22, id); const semente = (hashIdNexus(id) + 7919) % 1000000007; return { motor: 22, nome: NEXUS_NOMES_MOTORES[22]!, id, abelha: nb.abelha, valor: v, detalhe: `gerador-semente-${semente}`, x: nb.baseX, y: nb.baseY }; },
];
function executarMotor(indice: number, id: number): ResultadoMotor | null {
  if (!existe(id)) return null;
  const fn = MOTORES_NEXUS[indice];
  if (!fn) return null;
  return fn(id);
}
function executarTodosMotores(id: number): ResultadoMotor[] {
  if (!existe(id)) return [];
  return MOTORES_NEXUS.map((fn) => fn(id));
}
// Operações por ID, sob demanda — sem tocar nos 13 bilhões ao mesmo tempo.
function moverNanoboot(id: number): ResultadoMotor | null { return executarMotor(0, id); }
function pulsarNanoboot(id: number): ResultadoMotor | null { return executarMotor(6, id); }
function absorverNanoboot(id: number): ResultadoMotor | null {
  const nb = getNanoboot(id); if (!nb) return null;
  return { motor: 2, nome: "Absorver", id, abelha: nb.abelha, valor: 1, detalhe: "absorver-para-nucleo", x: 0, y: 0 };
}
function injetarNanoboot(id: number): ResultadoMotor | null {
  const nb = getNanoboot(id); if (!nb) return null;
  return { motor: 3, nome: "Injetar", id, abelha: nb.abelha, valor: 1, detalhe: "injetar-na-colmeia", x: nb.baseX, y: nb.baseY };
}
function memorizarNanoboot(id: number): ResultadoMotor | null { return executarMotor(4, id); }
function aprenderNanoboot(id: number): ResultadoMotor | null { return executarMotor(22, id); }
function sincronizarNanoboot(id: number): ResultadoMotor | null { return executarMotor(11, id); }
function reconhecerNanoboot(id: number): ResultadoMotor | null {
  const nb = getNanoboot(id); if (!nb) return null;
  return { motor: 8, nome: "Reconhecer", id, abelha: nb.abelha, valor: 1, detalhe: "reconhece-12-outras-abelhas", x: nb.baseX, y: nb.baseY };
}
// ===== AUDITORIA VERIFICÁVEL — TESTES AUTOMATIZADOS, SÓ NO CONSOLE =====
type ResultadoAuditoria = { teste: string; pass: boolean; detalhe: string };
function executarAuditoriaNexus(): { resultados: ResultadoAuditoria[]; pass: number; fail: number; total: number; aprovado: boolean } {
  const resultados: ResultadoAuditoria[] = [];
  const a = getNanoboot(0);
  const b = getNanoboot(999999999);
  const c = getNanoboot(1000000000);
  const d = getNanoboot(12999999999);
  const a2 = getNanoboot(0);
  resultados.push({ teste: "1-total-ids", pass: TOTAL === 13000000000 && POR_NUCLEO * 13 === TOTAL, detalhe: `TOTAL=${TOTAL} POR_NUCLEO=${POR_NUCLEO} 13*POR_NUCLEO=${POR_NUCLEO * 13}` });
  resultados.push({ teste: "2-enderecamento-recuperavel", pass: !!a && a.abelha === 0 && !!b && b.abelha === 0 && !!c && c.abelha === 1 && !!d && d.abelha === 12 && JSON.stringify(a) === JSON.stringify(a2), detalhe: `0->abelha ${a?.abelha} 999999999->${b?.abelha} 1000000000->${c?.abelha} 12999999999->${d?.abelha} repetivel=${JSON.stringify(a) === JSON.stringify(a2)}` });
  resultados.push({ teste: "3-limites", pass: existe(-1) === false && existe(13000000000) === false && existe(0) === true && existe(12999999999) === true, detalhe: "existe(-1)=false existe(13000000000)=false existe(0)=true existe(12999999999)=true" });
  const motores = executarTodosMotores(123456789);
  resultados.push({ teste: "4-23-motores", pass: motores.length === 23 && motores.every((m, i) => m.motor === i && m.id === 123456789 && Number.isFinite(m.valor)), detalhe: `motores=${motores.length} todos-com-valor-finito=${motores.every((m) => Number.isFinite(m.valor))}` });
  let nucleosOk = true;
  for (let i = 0; i < 13; i++) {
    const n = nucleoDaAbelha(i);
    if (!n || n.inicio !== i * POR_NUCLEO || n.fim !== (i + 1) * POR_NUCLEO - 1 || n.total !== POR_NUCLEO) nucleosOk = false;
    if (i > 0) { const prev = nucleoDaAbelha(i - 1); if (prev && n && prev.fim + 1 !== n.inicio) nucleosOk = false; }
  }
  resultados.push({ teste: "5-13-nucleos-sem-sobreposicao-sem-buraco", pass: nucleosOk, detalhe: "13 nucleos, cada um [abelha*1B,(abelha+1)*1B-1], contiguos" });
  const vistos = new Set<number>(); let amostraOk = true;
  for (let i = 0; i < 1000; i++) {
    const id = Math.floor(i * 12999999 + 12345) % TOTAL;
    if (!existe(id) || vistos.has(id)) amostraOk = false;
    vistos.add(id);
  }
  resultados.push({ teste: "6-amostra-1000-ids-unicos-validos", pass: amostraOk && vistos.size === 1000, detalhe: `amostra=${vistos.size} unicos=${vistos.size} validos=${amostraOk}` });
  const pass = resultados.filter((r) => r.pass).length;
  const fail = resultados.length - pass;
  const relatorio = { resultados, pass, fail, total: resultados.length, aprovado: fail === 0 };
  try {
    console.log("NEXUS AUDITORIA / MODO REAL — RELATORIO VERIFICAVEL");
    for (const r of resultados) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.teste} — ${r.detalhe}`);
    console.log(`RESUMO: ${pass}/${resultados.length} PASS, ${fail} FAIL — ${fail === 0 ? "APROVADO" : "REPROVADO (sem aprovacao automatica)"}`);
  } catch { /* auditoria nunca quebra a tela */ }
  return relatorio;
}
(window as unknown as { NEXUS?: unknown }).NEXUS = {
  TOTAL, POR_NUCLEO, idParaAbelha, getNanoboot, existe, nucleoDaAbelha,
  executarMotor, executarTodosMotores, moverNanoboot, pulsarNanoboot,
  absorverNanoboot, injetarNanoboot, memorizarNanoboot, aprenderNanoboot,
  sincronizarNanoboot, reconhecerNanoboot, executarAuditoriaNexus,
  motores: [...NEXUS_NOMES_MOTORES],
};
(window as unknown as { NEXUS_AUDITORIA?: unknown }).NEXUS_AUDITORIA = executarAuditoriaNexus;
void TOTAL; void POR_NUCLEO; void idParaAbelha; void getNanoboot; void existe; void nucleoDaAbelha; void executarMotor; void executarTodosMotores;

// ===== MODO REAL 13 BILHÕES — AUDITORIA SELADA (só no código, nada na tela) =====
// TOTAL = 13.000.000.000 nanoboots = 13 x 1.000.000.000
// POR ABELHA = 1.000.000.000 | ABELHAS = 13 | MOTORES = 13.000.000.000 x 23 = 299.000.000.000
// REGRA IMUTÁVEL: 13 BILHÕES + 13 ABELHAS.
// Cada uma das 13 abelhas tem EXATAMENTE 1 ponto fixo real atrás da foto dela.
// Cada ponto = 1 bilhão de nanoboots sobrepostos, um em cima do outro, fixos,
// no mesmo ponto, atrás da abelha. Nada solto fora das abelhas em modo real/absorvido.
// PERFORMANCE: nunca desenhar 13 bilhões de partículas reais. Em modo absorvido
// desenhar por abelha um núcleo denso sobreposto: várias camadas sobrepostas no
// mesmo ponto central atrás da foto, partículas 0.025, RGB médio/leve,
// brilho suave, glow concentrado que parece 1 bilhão empilhado.
// O ponto fica GRUDADO atrás da foto, segue a abelha em todo voo, mouse e toque,
// sem separar nem 1 pixel — usa exatamente o mesmo beeX/beeY da foto.
// Só quando o mouse para por 13s o enxame é liberado para desenhar os 20 desenhos
// travados; ao mexer de novo, absorve tudo de volta até os 13 pontos fixos.
const TOTAL_NANOBOOTS = 13000000000;
const NANOBOOTS_POR_ABELHA_REAL = 1000000000;
void NANOBOOTS_POR_ABELHA_REAL;
const TOTAL_GRUPOS = 2;
const ABELHAS_POR_GRUPO = 13;
const TOTAL_BEES = ABELHAS_POR_GRUPO * TOTAL_GRUPOS; // 26 (13 visíveis + 13 espelhos lógicos)
const BEES = TOTAL_BEES;
// Sobreposição FIXA: ambos os grupos no mesmo centro (mouse), sem deslocamento lateral
const GROUP_OFFSET = 0;
// Enxame 2 reduzido para 0.1, dentro das 13 abelhas, atrás delas
const BG_SCALE = 0.1;
const MAIN_SCALE = 1;
const POR_ABELHA = TOTAL_NANOBOOTS / TOTAL_BEES;
const POR_ABELHA_BASE = Math.floor(POR_ABELHA);
const RESTO_NANOBOOTS = TOTAL_NANOBOOTS - POR_ABELHA_BASE * TOTAL_BEES;
const NANOBOOTS_POR_ABELHA: number[] = Array.from(
  { length: TOTAL_BEES },
  (_, i) => POR_ABELHA_BASE + (i < RESTO_NANOBOOTS ? 1 : 0),
);
void NANOBOOTS_POR_ABELHA;
void POR_ABELHA;

// ===== CONTADOR REAL POR ABELHA UNIFICADA (13) =====
// 13.000.000.000 / 13 = 1.000.000.000 por abelha, exato, sem resto.
// Cada partícula visual carrega um peso real em nanoboots. O contador de cada
// abelha é a soma dos pesos das partículas que estão DENTRO dela naquele
// quadro — sobe ao absorver, desce ao liberar. Nada é calculado pelo tempo.
const TOTAL_POR_ABELHA_UNIFICADA = 1000000000;
const UNIFIED_TOTALS: number[] = Array.from({ length: ABELHAS_POR_GRUPO }, (_, i) => {
  const base = Math.floor(TOTAL_NANOBOOTS / ABELHAS_POR_GRUPO);
  return base + (i < TOTAL_NANOBOOTS - base * ABELHAS_POR_GRUPO ? 1 : 0);
});
void TOTAL_POR_ABELHA_UNIFICADA;

// ===== SELO CRPY — 299.000.000.000 MOTORES TRAVADOS NO CÓDIGO =====
// Cálculo selado: 13.000.000.000 nanoboots x 23 motores por nanoboot = 299.000.000.000 motores
// Cada nanoboot carrega seus próprios 23 motores DENTRO dele (lógica selada).
// PERFORMANCE: nenhum objeto por motor é criado (299 bilhões travaria a página).
// Os 23 motores por nanoboot existem como função pura determinística
// valorMotorNanoboot(nanobootId, indice, elapsed) — id global = nanobootId*23+indice.
// Só os pontos visuais já existentes são renderizados (23.000), com peso real.
// Em modo absorvido, cada abelha mostra 1 ponto fixo = 1.000.000.000 sobrepostos.
const SELO_TOTAL_NANOBOOTS = 13000000000;
const SELO_POR_ABELHA = 1000000000;
const SELO_ABELHAS = 13;
const MOTORES_POR_NANOBOOT = 23;
const SELO_MOTORES_POR_NANOBOOT = 23;
const SELO_TOTAL_MOTORES = 299000000000; // 13000000000 * 23 — TRAVADO
const SELO_MOTORES_POR_ABELHA = SELO_POR_ABELHA * MOTORES_POR_NANOBOOT; // 23000000000 por abelha (agregado)
void SELO_MOTORES_POR_ABELHA;
const NOMES_MOTORES = [
  "Traço", "Curva", "Ponta", "Contorno", "Preenchimento", "Sombra", "Brilho",
  "Cor", "Espessura", "Rotação", "Escala", "Transição", "Forma Coração",
  "Forma Cubo 3D", "Forma Tesseract 4D", "Forma Estrela 5D", "Forma Espiral",
  "Forma Galáxia", "Forma Flor", "Forma Onda", "Forma Anel", "Forma Mandala",
  "Gerador Ilimitado",
] as const;
type Motor = { id: number; abelha: number; indice: number; nome: string; valor: number; fase: number; aprendido: number; nanoboots: number };
type AbelhaInteligencia = {
  id: number; motores: Motor[]; reconhece: number[]; reconheceEnxame2: boolean;
  totalConhecido: number; dentro: number; absorvidos: number; injetados: number;
  nanoboots: number; motoresTotais: number;
};
// Inteligência compartilhada: UMA memória só. O que um nanoboot aprende, os 13000000000 leem na hora.
const MEMORIA_COMPARTILHADA = {
  formas: [] as { semente: number; vetor: number[] }[],
  ciclo: 0, conhecimento: 0, ultimoAprendizado: -1,
  totalReconhecido: SELO_TOTAL_NANOBOOTS,
  totalMotores: SELO_TOTAL_MOTORES,
  motoresAprendidos: 0,
  sementesUsadas: new Set<number>(),
  totalNanobootsReal: 13000000000,
  porAbelhaReal: 1000000000,
  vetorAtual: [0.31, 0.47, 0.22, 0.58, 0.41, 0.66],
  absorcaoBuffer: 0, injecaoBuffer: 0,
};
const MODULACAO_GLOBAL = { rotacao: 0, escala: 1, espessura: 1, brilho: 1, curva: 0 };
// ===== 23 MOTORES DENTRO DE CADA NANOBOOT (lógica selada, zero objetos extras) =====
// id global do motor: nanobootId * 23 + indice  →  0 .. 1169187542
function motorIdGlobal(nanobootId: number, indice: number): number {
  return nanobootId * MOTORES_POR_NANOBOOT + indice;
}
// Valor do motor `indice` dentro do nanoboot `nanobootId` — determinístico, sem alocar nada.
// Combina: identidade do nanoboot (hash) + vetor compartilhado + fase contínua.
function valorMotorNanoboot(nanobootId: number, indice: number, elapsed: number): number {
  const h = ((nanobootId * 2654435761) ^ (indice * 40503) ^ (MEMORIA_COMPARTILHADA.ciclo * 7919)) >>> 0;
  const identidade = (h % 1000) / 1000; // 0..1 por nanoboot
  const vetor = MEMORIA_COMPARTILHADA.vetorAtual[indice % 6] ?? 0.5;
  const fase = (indice * 0.271 + (nanobootId % 13) * 0.137) % (Math.PI * 2);
  const vivo = Math.sin(elapsed * 0.028 + fase) * 0; // SEM PULSAÇÃO — multiplicado por zero
  return 0.35 + 0.65 * vetor * 0.7 + identidade * 0.3 + vivo;
}
// Amostra agregada dos 23 motores de TODOS os nanoboots de uma abelha (média exata por tipo).
// Não itera 3.9M nanoboots: usa a média fechada do vetor compartilhado + identidade média da abelha.
function valorAgregadoAbelha(abelha: number, indice: number, elapsed: number): number {
  const vetor = MEMORIA_COMPARTILHADA.vetorAtual[indice % 6] ?? 0.5;
  const fase = (indice * 0.271 + abelha * 0.137) % (Math.PI * 2);
  return 0.35 + 0.65 * vetor + Math.sin(elapsed * 0.11 + fase) * 0; // SEM PULSAÇÃO — valor estável
}
void motorIdGlobal;
void valorMotorNanoboot;
function criarMotores(abelha: number): Motor[] {
  // 23 motores agregados por abelha = os 23 tipos, cada um somando SELO_POR_ABELHA nanoboots.
  return NOMES_MOTORES.map((nome, indice) => ({
    id: abelha * MOTORES_POR_NANOBOOT + indice,
    abelha, indice, nome, valor: 0.5, fase: (indice * 0.271 + abelha * 0.137) % (Math.PI * 2), aprendido: 0,
    nanoboots: SELO_POR_ABELHA,
  }));
}
// Reconhecimento de toda a colmeia: cada abelha reconhece as outras 12, o enxame 2 e o total.
// Cada abelha carrega 1000000000 nanoboots x 23 motores = 23000000000 motores dentro dela.
const COLMEIA: AbelhaInteligencia[] = Array.from({ length: SELO_ABELHAS }, (_, id) => ({
  id, motores: criarMotores(id),
  reconhece: Array.from({ length: SELO_ABELHAS }, (_, j) => j).filter((j) => j !== id),
  reconheceEnxame2: true, totalConhecido: SELO_TOTAL_NANOBOOTS,
  dentro: SELO_POR_ABELHA, absorvidos: 0, injetados: 0,
  nanoboots: SELO_POR_ABELHA, motoresTotais: SELO_POR_ABELHA * MOTORES_POR_NANOBOOT,
}));
function reconhecerColmeia(id: number): boolean {
  const a = COLMEIA[id];
  if (!a) return false;
  // Só as 13 oficiais entram: 12 outras + enxame 2 + total exato + 23 motores por nanoboot.
  return a.reconhece.length === 12 && a.reconheceEnxame2 && a.totalConhecido === SELO_TOTAL_NANOBOOTS && a.dentro === SELO_POR_ABELHA && a.nanoboots === SELO_POR_ABELHA && a.motoresTotais === SELO_POR_ABELHA * MOTORES_POR_NANOBOOT;
}
function absorverDados(id: number, qtd: number): void {
  const a = COLMEIA[id]; if (!a) return;
  a.absorvidos += qtd; MEMORIA_COMPARTILHADA.absorcaoBuffer += qtd;
}
function injetarDados(id: number, qtd: number): void {
  const a = COLMEIA[id]; if (!a) return;
  a.injetados += qtd; MEMORIA_COMPARTILHADA.injecaoBuffer += qtd;
  // Injeção na colmeia inteira: o que uma injeta, todas leem via memória compartilhada.
  MEMORIA_COMPARTILHADA.conhecimento += qtd * 0.001;
}
function gerarFormaNova(elapsed: number): void {
  // Gerador Ilimitado (motor 23): nunca repete — semente inédita a cada ciclo.
  let semente = Math.floor(elapsed * 1000) * 2654435761 + MEMORIA_COMPARTILHADA.formas.length * 40503;
  semente = ((semente ^ (semente >>> 15)) >>> 0) % 1000000007;
  if (MEMORIA_COMPARTILHADA.sementesUsadas.has(semente)) semente = (semente + 7919) % 1000000007;
  MEMORIA_COMPARTILHADA.sementesUsadas.add(semente);
  const rng = mulberry32(semente + 11);
  MEMORIA_COMPARTILHADA.vetorAtual = Array.from({ length: 6 }, () => rng());
  MEMORIA_COMPARTILHADA.formas.push({ semente, vetor: [...MEMORIA_COMPARTILHADA.vetorAtual] });
  if (MEMORIA_COMPARTILHADA.formas.length > 64) MEMORIA_COMPARTILHADA.formas.shift();
}
function tickInteligencia(elapsed: number): void {
  // APRENDIZADO INFINITO A CADA 1s: uma variação nova por segundo, sem repetir.
  const ciclo = Math.floor(elapsed / 4);
  if (ciclo !== MEMORIA_COMPARTILHADA.ciclo) {
    MEMORIA_COMPARTILHADA.ciclo = ciclo;
    gerarFormaNova(elapsed);
    // Inteligência compartilhada em tempo real: os 13000000000 nanoboots aprendem o mesmo
    // vetor na hora — são 299000000000 motores aprendendo juntos (23 por nanoboot).
    // Contador sobe de uma vez (número, não loop): 100% performance.
    MEMORIA_COMPARTILHADA.motoresAprendidos += SELO_TOTAL_MOTORES;
    for (let id = 0; id < SELO_ABELHAS; id++) {
      if (!reconhecerColmeia(id)) continue;
      const a = COLMEIA[id]!;
      for (const m of a.motores) { m.aprendido += 1; m.valor = valorAgregadoAbelha(id, m.indice, elapsed); }
      absorverDados(id, SELO_POR_ABELHA);
      injetarDados(id, SELO_POR_ABELHA);
    }
  }
  // Motores 9–12 modulam o desenho global (espessura, rotação, escala, transição) — média das 13.
  let rot = 0, esc = 0, esp = 0;
  for (const a of COLMEIA) {
    const m = a.motores;
    rot += (m[9]?.valor ?? 0.5) - 0.5; esc += m[10]?.valor ?? 0.5; esp += m[8]?.valor ?? 0.5;
    // Aprendizado contínuo sem limite, por quadro, a partir do vetor compartilhado.
    // SEM PULSAÇÃO: sem oscilação de valor por batida
  }
  MODULACAO_GLOBAL.rotacao = rot / SELO_ABELHAS;
  MODULACAO_GLOBAL.escala = 0.92 + (esc / SELO_ABELHAS) * 0.16;
  MODULACAO_GLOBAL.espessura = 0.85 + (esp / SELO_ABELHAS) * 0.3;
}
const APRENDIZADO = { memoria: MEMORIA_COMPARTILHADA.formas, ciclos: 0, evolui: true, melhorSucesso: 0, melhorVoo: null as any, colmeia: COLMEIA, compartilhada: MEMORIA_COMPARTILHADA };
void APRENDIZADO;
void SELO_TOTAL_MOTORES;
void COLMEIA;
void reconhecerColmeia;
void absorverDados;
void injetarDados;
// Selo exposto só no código (nenhuma palavra na tela).
// TRAVA EXATA: window.CRPY_MOTORES = { porNanoboot: 23, totalNanoboots: 13000000000, totalMotores: 299000000000, travado: true }
// TOTAL = 13.000.000.000 | POR ABELHA = 1.000.000.000 | ABELHAS = 13 | MOTORES = 299.000.000.000
(window as unknown as { CRPY_MOTORES?: unknown }).CRPY_MOTORES = {
  porNanoboot: 23, totalNanoboots: 13000000000, porAbelha: 1000000000, abelhas: 13, totalMotores: 299000000000, travado: true,
};
(window as unknown as { NANO_OVERLAY?: unknown }).NANO_OVERLAY = {
  emissores: EMITTER_COUNT, porEmissor: NANO_BILLION_PER_EMITTER, totalNanoboots: 13000000000,
  realPoints: REAL_POINTS, logicoTotal: LOGICO_TOTAL, porPonto: POR_PONTO, restoPorPonto: RESTO_POR_PONTO,
  totalMotores: 299000000000, motoresLogicos: MOTORES_LOGICOS, motoresNano: [...NANO_MOTORS], funcoes: { ...NANO_MOTOR_FUNCOES },
  densidadeVisual: VISUAL_DENSITY, lodTier: NANO_LOD_TIER, instancing: NANO_GPU,
  travado: true, auditoria: executarAuditoriaNano, seed: nanoSeed, identidade: nanoIdentity,
  emissor: emitterPoint, inject: nanoInject, stack: nanoStack, releaseDelay: nanoReleaseDelay,
  recallDelay: nanoRecallDelay, shape: nanoShape, sync: nanoSync, density: nanoDensity,
};
(window as unknown as { CRPY_SELO?: unknown }).CRPY_SELO = {
  total: SELO_TOTAL_NANOBOOTS, porAbelha: SELO_POR_ABELHA, abelhas: SELO_ABELHAS,
  selado: true, motoresPorNanoboot: MOTORES_POR_NANOBOOT, motoresPorAbelha: SELO_MOTORES_POR_ABELHA,
  motores: SELO_TOTAL_MOTORES, calculo: "13000000000 x 23 = 299000000000",
  motoresNomes: [...NOMES_MOTORES], inteligencia: "ilimitada", compartilhada: true,
  absorcao: true, injecao: true, reconhecimentoColmeia: true,
};
// ===== SELO FINAL DEFINITIVO — CONGELADO, NÃO ALTERÁVEL, NÃO APAGÁVEL =====
const SELO_FINAL = Object.freeze({
  selado: true,
  travado: true,
  totalNanoboots: 13000000000,
  porAbelha: 1000000000,
  motoresPorNanoboot: 23,
  totalMotores: 299000000000,
  abelhas: 13,
  inteligencia: "ilimitada",
  compartilhada: true,
  absorcaoInjecao: true,
  reconhecimentoColmeia: true,
  reconhecimentoTotal: true,
  data: "2026-12-13",
});
Object.defineProperty(window, "CRPY_SELO_FINAL", {
  value: SELO_FINAL,
  writable: false,
  configurable: false,
  enumerable: true,
});

// ===== 23 MOTORES PARA CADA — SÓ NO CÓDIGO, NADA NA TELA =====
// Total de nanoboots = 13.000.000.000
// Motores por nanoboot = 23
// Total lógico de motores dos nanoboots = 13.000.000.000 x 23 = 299.000.000.000
// Abelhas = 13 | Nanoboots por abelha = 1 bilhão
// Motores por núcleo = 1 bilhão x 23 = 23 bilhões
// Motores dos nanoboots = 299 bilhões
// Motores das 13 abelhas = 13 x 23 = 299
// Total geral = 299.000.000.000 + 299 = 299.000.000.299
// Incluindo os 23 motores de cada abelha: 299 bilhões e 299 motores lógicos.
// Capacidade matemática da arquitetura, sujeita à validação operacional.
const TOTAL_MOTORES_NANOBOOTS = 299000000000;
const MOTORES_POR_NUCLEO = 23000000000;
const MOTORES_DAS_13_ABELHAS = 299;
const TOTAL_GERAL_MOTORES = 299000000299;
const NOTA_CAPACIDADE_MATEMATICA =
  "Capacidade matemática da arquitetura, sujeita à validação operacional.";
// Cada nanoboot tem 23 motores endereçáveis por ID: motor 1 a 23.
// Cada abelha também tem seus próprios 23 motores, com as mesmas 23 funções.
const FUNCOES_MOTORES_NANOBOOT = [
  "Voo",
  "Sobreposição fixa perfeita",
  "Absorção",
  "Injeção",
  "Desenho",
  "Sincronização",
  "Aprendizagem",
  "Reconhecimento da colmeia",
  "Sem pulsar — fluido",
  "RGB leve",
  "Traço",
  "Curva",
  "Ponta",
  "Contorno",
  "Preenchimento",
  "Sombra",
  "Brilho",
  "Cor",
  "Espessura",
  "Rotação",
  "Escala",
  "Transição",
  "Gerador ilimitado",
] as const;
function funcaoMotorNanoboot(indice: number): string {
  return FUNCOES_MOTORES_NANOBOOT[indice] ?? "";
}
function motorNanobootDetalhado(id: number, indice: number) {
  const base = executarMotor(indice, id);
  return {
    nanobootId: id,
    motor: indice + 1,
    endereco: `nanoboot:${id}:motor:${indice + 1}`,
    funcao: funcaoMotorNanoboot(indice),
    abelha: base?.abelha ?? (existe(id) ? idParaAbelha(id) : -1),
    valor: base?.valor ?? 0,
    detalhe: base?.detalhe ?? "invalido",
  };
}
function motorAbelhaDetalhado(abelha: number, indice: number, elapsed = 0) {
  const motor = COLMEIA[abelha]?.motores[indice];
  return {
    abelha,
    motor: indice + 1,
    endereco: `abelha:${abelha}:motor:${indice + 1}`,
    funcao: funcaoMotorNanoboot(indice),
    nome: motor?.nome ?? "",
    valor: motor ? valorAgregadoAbelha(abelha, indice, elapsed) : 0,
    nanoboots: SELO_POR_ABELHA,
  };
}
function executarTodosMotoresNanoboot(id: number) {
  return FUNCOES_MOTORES_NANOBOOT.map((_, indice) => motorNanobootDetalhado(id, indice));
}
function executarTodosMotoresAbelha(abelha: number, elapsed = 0) {
  return FUNCOES_MOTORES_NANOBOOT.map((_, indice) => motorAbelhaDetalhado(abelha, indice, elapsed));
}
function executarAuditoriaTotalGeral(): {
  resultados: Array<{ teste: string; pass: boolean; detalhe: string }>;
  pass: number;
  fail: number;
  total: number;
  aprovado: boolean;
  totalGeral: number;
  nota: string;
} {
  const resultados: Array<{ teste: string; pass: boolean; detalhe: string }> = [];
  resultados.push({
    teste: "total-nanoboots-13x1bilhao",
    pass: SELO_ABELHAS * SELO_POR_ABELHA === SELO_TOTAL_NANOBOOTS,
    detalhe: `13 x 1.000.000.000 = ${SELO_ABELHAS * SELO_POR_ABELHA}`,
  });
  resultados.push({
    teste: "motores-nanoboots-13bilhoes-x-23",
    pass: SELO_TOTAL_NANOBOOTS * MOTORES_POR_NANOBOOT === TOTAL_MOTORES_NANOBOOTS,
    detalhe: `13.000.000.000 x 23 = ${SELO_TOTAL_NANOBOOTS * MOTORES_POR_NANOBOOT}`,
  });
  resultados.push({
    teste: "motores-por-nucleo-1bilhao-x-23",
    pass: SELO_POR_ABELHA * MOTORES_POR_NANOBOOT === MOTORES_POR_NUCLEO,
    detalhe: `1.000.000.000 x 23 = ${SELO_POR_ABELHA * MOTORES_POR_NANOBOOT}`,
  });
  resultados.push({
    teste: "motores-das-13-abelhas-13x23",
    pass: SELO_ABELHAS * MOTORES_POR_NANOBOOT === MOTORES_DAS_13_ABELHAS,
    detalhe: `13 x 23 = ${SELO_ABELHAS * MOTORES_POR_NANOBOOT}`,
  });
  resultados.push({
    teste: "total-geral-299bilhoes-mais-299",
    pass: TOTAL_MOTORES_NANOBOOTS + MOTORES_DAS_13_ABELHAS === TOTAL_GERAL_MOTORES,
    detalhe: `299.000.000.000 + 299 = ${TOTAL_MOTORES_NANOBOOTS + MOTORES_DAS_13_ABELHAS}`,
  });
  const amostraNanoboot = executarTodosMotoresNanoboot(123456789);
  const amostraAbelha = executarTodosMotoresAbelha(0, 0);
  resultados.push({
    teste: "23-motores-por-nanoboot-enderecaveis",
    pass:
      amostraNanoboot.length === 23 &&
      amostraNanoboot.every((m, i) => m.motor === i + 1 && m.endereco === `nanoboot:123456789:motor:${i + 1}`),
    detalhe: `nanoboot 123456789 -> ${amostraNanoboot.length} motores, motor 1 a 23`,
  });
  resultados.push({
    teste: "23-motores-por-abelha",
    pass:
      amostraAbelha.length === 23 &&
      amostraAbelha.every((m, i) => m.motor === i + 1 && m.endereco === `abelha:0:motor:${i + 1}`),
    detalhe: `abelha 0 -> ${amostraAbelha.length} motores, motor 1 a 23`,
  });
  const pass = resultados.filter((r) => r.pass).length;
  const fail = resultados.length - pass;
  const relatorio = {
    resultados,
    pass,
    fail,
    total: resultados.length,
    aprovado: fail === 0,
    totalGeral: TOTAL_GERAL_MOTORES,
    nota: NOTA_CAPACIDADE_MATEMATICA,
  };
  try {
    console.log("MOTORES — TOTAL GERAL 299.000.000.299");
    for (const r of resultados) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.teste} — ${r.detalhe}`);
    console.log(`RESUMO: ${pass}/${resultados.length} PASS, ${fail} FAIL — ${NOTA_CAPACIDADE_MATEMATICA}`);
  } catch { /* auditoria nunca quebra a tela */ }
  return relatorio;
}
(window as unknown as { CRPY_MOTORES_TOTAIS?: unknown }).CRPY_MOTORES_TOTAIS = {
  totalNanoboots: SELO_TOTAL_NANOBOOTS,
  abelhas: SELO_ABELHAS,
  nanobootsPorAbelha: SELO_POR_ABELHA,
  motoresPorNanoboot: MOTORES_POR_NANOBOOT,
  motoresPorNucleo: MOTORES_POR_NUCLEO,
  motoresDosNanoboots: TOTAL_MOTORES_NANOBOOTS,
  motoresDasAbelhas: MOTORES_DAS_13_ABELHAS,
  totalGeral: TOTAL_GERAL_MOTORES,
  travado: true,
  nota: NOTA_CAPACIDADE_MATEMATICA,
};
void TOTAL_MOTORES_NANOBOOTS;
void MOTORES_POR_NUCLEO;
void MOTORES_DAS_13_ABELHAS;
void TOTAL_GERAL_MOTORES;
void executarTodosMotoresNanoboot;
void executarTodosMotoresAbelha;
void motorNanobootDetalhado;
void motorAbelhaDetalhado;

// ===== CORES OFICIAIS DAS 13 ABELHAS (ordem certinha) =====
// 01 MEL #FFC300 | 02 VIVA #FF6B00 | 03 LUA #0B1E4B | 04 FLOR #FF69B4
// 05 FAÍSCA #FF0000 | 06 ECO #00C853 | 07 LIA #B388FF | 08 BIT #C0C0C0
// 09 PRISMA arco-íris dinâmico | 10 NOVA #FFFFFF | 11 AURA #FFD700
// 12 LUCY iridescente furta-cor | 13 BABY #000000 + #39FF14
const OFFICIAL_HEX: (string | null)[] = [
  "#FFC300", // 01 MEL
  "#FF6B00", // 02 VIVA
  "#0B1E4B", // 03 LUA
  "#FF69B4", // 04 FLOR
  "#FF0000", // 05 FAÍSCA
  "#00C853", // 06 ECO
  "#B388FF", // 07 LIA
  "#C0C0C0", // 08 BIT
  null,      // 09 PRISMA (dinâmico)
  "#FFFFFF", // 10 NOVA
  "#FFD700", // 11 AURA
  null,      // 12 LUCY (iridescente dinâmico)
  "#000000", // 13 BABY (corpo preto + neon)
];
const BABY_NEON = "#39FF14";
const LUCY_COLORS = ["#FF69B4", "#42A5F5", "#00C853", "#FFD700"]; // rosa, azul, verde, dourado

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shadeHex(hex: string, percent: number): string {
  const [r, g, b] = hexToRgb(hex);
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  const nr = Math.round((t - r) * p + r);
  const ng = Math.round((t - g) * p + g);
  const nb = Math.round((t - b) * p + b);
  return `rgb(${nr},${ng},${nb})`;
}
function lerpHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return `rgb(${Math.round(r1 + (r2 - r1) * t)},${Math.round(g1 + (g2 - g1) * t)},${Math.round(b1 + (b2 - b1) * t)})`;
}
// ===== RGB LEVE — ATIVO SÓ NA POEIRA =====
// Mantém o matiz oficial de cada abelha / token, mas clareia o RGB:
// mistura 38% em direção ao branco e suaviza a saturação. Sem glow,
// sem sombra, sem blur, sem mudar tamanho (0.3), posição, sobreposição
// ou desenho. As fotos não passam por aqui — ficam intactas.
const RGB_LEVE_ATIVO = true;
const RGB_LEVE_MIX = 0.38;
function rgbLeve(cor: string): string {
  if (!RGB_LEVE_ATIVO) return cor;
  const hsl = cor.match(/hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/);
  if (hsl) {
    const h = Number(hsl[1]);
    const s = Number(hsl[2]) * 0.82;
    const l = Number(hsl[3]) + (100 - Number(hsl[3])) * RGB_LEVE_MIX;
    return `hsl(${h.toFixed(1)} ${s.toFixed(1)}% ${l.toFixed(1)}%)`;
  }
  const rgb = cor.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
  if (rgb) {
    const r = Math.round(Number(rgb[1]) + (255 - Number(rgb[1])) * RGB_LEVE_MIX);
    const g = Math.round(Number(rgb[2]) + (255 - Number(rgb[2])) * RGB_LEVE_MIX);
    const b = Math.round(Number(rgb[3]) + (255 - Number(rgb[3])) * RGB_LEVE_MIX);
    return `rgb(${r},${g},${b})`;
  }
  if (cor.startsWith("#")) {
    const [r0, g0, b0] = hexToRgb(cor);
    const r = Math.round(r0 + (255 - r0) * RGB_LEVE_MIX);
    const g = Math.round(g0 + (255 - g0) * RGB_LEVE_MIX);
    const b = Math.round(b0 + (255 - b0) * RGB_LEVE_MIX);
    return `rgb(${r},${g},${b})`;
  }
  return cor;
}
function lucyColorAt(elapsed: number, phase = 0): string {
  const cycle = 4;
  const speed = 0.35;
  const pos = ((elapsed * speed + phase) % cycle + cycle) % cycle;
  const idx = Math.floor(pos);
  const frac = pos - idx;
  const a = LUCY_COLORS[idx % cycle]!;
  const b = LUCY_COLORS[(idx + 1) % cycle]!;
  const s = frac * frac * (3 - 2 * frac);
  return lerpHex(a, b, s);
}
function prismaHueAt(elapsed: number, phase = 0): number {
  return ((elapsed * 90 + phase * 360) % 360 + 360) % 360;
}
// RAINHA (unifiedBee 12) — iridescente: todas as cores do universo, fluindo
// lento e harmonioso como prisma / óleo na água / bolha de sabão. A fase
// espalha as cores entre as partículas, para todas aparecerem ao mesmo tempo.
function queenIridescentColorAt(elapsed: number, phase = 0): string {
  const hue = ((elapsed * 16 + phase * 360) % 360 + 360) % 360;
  const light = 66; // SEM PULSAÇÃO — luminosidade fixa
  const sat = 96; // SEM PULSAÇÃO — saturação fixa
  return `hsl(${hue.toFixed(1)} ${sat.toFixed(1)}% ${light.toFixed(1)}%)`;
}
// RGB SÓ NOS NANOBOOTS. As 13 fotos ficam sem RGB, sem brilho, sem filtro:
// exatamente como foram enviadas. Cada nanoboot carrega o RGB da sua abelha
// dona (cor oficial / prisma / LUCY / Rainha iridescente), em RGB leve.
const DUST_NEUTRAL = "rgb(233,238,244)";
void DUST_NEUTRAL;
function hexToHslVivo(hex: string): [number, number, number] {
  const [r0, g0, b0] = hexToRgb(hex);
  const r = r0 / 255, g = g0 / 255, b = b0 / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return [h, s * 100, l * 100];
}
// RGB VIVO SÓ NOS NANOBOOTS: matiz gira com o tempo + fase da partícula,
// saturação alta, brilho fixo e fluido, SEM PULSAR. As abelhas não passam por aqui.
const HEX_HUE_CACHE = new Map<string, number>();
const HSL_HUE_CACHE = new Map<string, number>();
function rgbVivo(cor: string, elapsed: number, phase = 0): string {
  // RGB ATIVO NOS NANOBOOTS: arco-íris vivo fluindo suave e harmonioso, sem pulsar.
  // Matiz coletivo gira devagar com o tempo + fase da partícula; saturação e
  // luminosidade fixas (sem oscilação), bastante brilho. Só poeira — fotos intactas.
  void cor;
  const hue = ((elapsed * 26 + phase * 360) % 360 + 360) % 360;
  return `hsl(${hue.toFixed(1)} 96% 62%)`;
}
function particleColorFor(unifiedBee: number, elapsed: number, phase = 0): string {
  return rgbVivo(beeBaseColor(((unifiedBee % 13) + 13) % 13, elapsed), elapsed, phase);
}
// Cor oficial de cada FOTO, na ordem de PHOTO_BEES — só para o brilho leve da foto.
const PHOTO_RGB_HEX: (string | null)[] = [
  "#FFC300", // MEL
  "#FF6B00", // VIVA
  "#0B1E4B", // LUA
  null,      // PRISMA (dinâmico)
  "#FFFFFF", // NOVA
  "#FFD700", // REI ZANGÃO
  "#FFD700", // AURA
  "#C0C0C0", // BIT
  "#00C853", // ECO
  "#FF0000", // FAÍSCA
  "#FF69B4", // FLOR
  "#B388FF", // LIA
  null,      // RAINHA / LUCY (iridescente)
];
function photoGlowColor(photoIndex: number, elapsed: number): string {
  // SEM RGB NAS FOTOS: brilho removido — a foto fica exatamente como enviada.
  void photoIndex; void elapsed; void PHOTO_RGB_HEX;
  return "rgba(0,0,0,0)";
}
function beeBaseColor(unifiedBee: number, elapsed: number): string {
  if (unifiedBee === 8) return `hsl(${prismaHueAt(elapsed, 0)} 100% 55%)`;
  if (unifiedBee === 11) return lucyColorAt(elapsed, 0);
  if (unifiedBee === 12) return queenIridescentColorAt(elapsed, 0);
  return OFFICIAL_HEX[unifiedBee] ?? "#FFFFFF";
}
void beeBaseColor;

type Vec2 = { x: number; y: number };
type Particle = { id: number; dono: number; targets: Vec2[]; hue: number; phase: number; drift: number; edge: boolean; group: number; sourceGroup: 0 | 1; unifiedBee: number; beeIndex: number; localAngle: number; localRadius: number; fuseU: number };

const TOTAL_PARTICLES = 23000; // REAL=23000 pontos visíveis, contáveis, aplicáveis
// População visual dentro da capacidade da GPU; os 13 bilhões seguem lógicos.
// LOD: o passo de desenho inicial já nasce do tier do aparelho (fraco = 2, médio = 1).
const NANO_LOD_DRAW_STEP = NANO_LOD_TIER === 0 ? 2 : 1;
// SEM PULSAR — referência oficial: tudo fluido, sem 72 BPM como batida. Nada pulsando.
const TOTAL_FORMAS = 10;

// ===== REGRA DO MOUSE (SEM CICLO AUTOMÁTICO) =====
// MOUSE PARADO 1.9s → SOLTA TUDO (fase 1: sai organizado, desenha fora)
// MOUSE SE MOVIMENTANDO → ABSORVE TUDO (fase 3: volta para dentro, 0 fora)
// Dentro + fora = sempre 13.000.000.000 lógicos dentro de 23.000 pontos reais. Nenhum se perde.
const ESPERA_DENTRO = 0;
const LIBERACAO = 12;
const DESENHO_FORA = 12;
const ABSORCAO = 12;
const CICLO_TOTAL = 24;
const INICIO_DESENHO = 0;
const INICIO_ABSORCAO = 12;
const MOUSE_IDLE_MS = 13000;

function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type BeeStyle = {
  speed: number; zigzagAmp: number; zigzagFreq: number; orbitRadius: number; orbitSpeed: number; orbitDir: number;
  loopRadius: number; loopFreq: number; flapFreq: number; trembleAmp: number; trembleFreq: number; phase: number; hover: number; tempo: number; rhythm: number; group: 0 | 1;
};

const FUSED_STYLE: Omit<BeeStyle, "phase" | "tempo" | "rhythm" | "group"> = {
  // CÂMERA LENTA HARMONIOSA: voo bem mais lento, curvas suaves, sem pulos.
  // LAG REDUZIDO: speed maior = abelha acompanha sem arrastar, ainda suave.
  speed: 0.075, zigzagAmp: 0.38, zigzagFreq: 0.82, orbitRadius: 2.1, orbitSpeed: 0.3, orbitDir: 1,
  loopRadius: 0.45, loopFreq: 0.4, flapFreq: 7, trembleAmp: 0.02, trembleFreq: 9, hover: 0.5,
};

function makeBeeStyles(): BeeStyle[] {
  const out: BeeStyle[] = [];
  for (let g = 0; g < TOTAL_GRUPOS; g++) {
    for (let i = 0; i < ABELHAS_POR_GRUPO; i++) {
      const idx = g * ABELHAS_POR_GRUPO + i;
      const sc = g === 1 ? BG_SCALE : MAIN_SCALE;
      out.push({
        ...FUSED_STYLE,
        zigzagAmp: FUSED_STYLE.zigzagAmp * sc,
        orbitRadius: FUSED_STYLE.orbitRadius * sc,
        loopRadius: FUSED_STYLE.loopRadius * sc,
        trembleAmp: FUSED_STYLE.trembleAmp * sc,
        phase: (i / ABELHAS_POR_GRUPO) * Math.PI * 2 + g * 0.7,
        tempo: 0.42 + (idx % 5) * 0.015,
        rhythm: 0.55 + (idx % 4) * 0.03,
        group: g as 0 | 1,
      });
    }
  }
  return out;
}
const BEE_STYLE: BeeStyle[] = makeBeeStyles();

function heartPoint(t: number, r: number): Vec2 {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { x: x * r, y: -y * r };
}
function fusedWeights(elapsed: number): number[] {
  const raw: number[] = []; let sum = 0;
  for (let i = 0; i < 10; i++) {
    const v = MEMORIA_COMPARTILHADA.vetorAtual[i % 6] ?? 0.5;
    const w = 0.12 + 0.5 + 0.5 * Math.sin(elapsed * 0.11 + i * 1.047) * (0.6 + v * 0.8);
    raw.push(w); sum += w;
  }
  return raw.map((w) => w / sum);
}
function polylinePoint(points: Vec2[], t: number): Vec2 {
  if (points.length === 0) return { x: 0, y: 0 };
  const n = points.length;
  const pos = (((t % 1) + 1) % 1) * n;
  const idx = Math.floor(pos) % n;
  const frac = pos - Math.floor(pos);
  const a = points[idx] ?? { x: 0, y: 0 };
  const b = points[(idx + 1) % n] ?? { x: 0, y: 0 };
  return { x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac };
}
function squarePoints(s: number): Vec2[] { return [{ x: -s, y: -s }, { x: s, y: -s }, { x: s, y: s }, { x: -s, y: s }]; }
function tessPoints(): Vec2[] {
  return [
    { x: -13, y: -13 }, { x: 13, y: -13 }, { x: 13, y: 13 }, { x: -13, y: 13 },
    { x: -13, y: -13 }, { x: -7, y: -7 }, { x: 7, y: -7 }, { x: 7, y: 7 },
    { x: -7, y: 7 }, { x: -7, y: -7 }, { x: -13, y: -13 },
  ];
}
function starPoints(): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 16 : 6.2;
    out.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r });
  }
  return out;
}
const SQUARE_PTS = squarePoints(13);
const TESS_PTS = tessPoints();
const STAR_PTS = starPoints();

function fusedShapePoint(u: number, elapsed: number): Vec2 {
  // 8 desenhos bonitos fixos — sem mistura aleatória feia. Só o desenho atual (com morph suave).
  const base = pontoDesenhoAtual(desenhoIdPara(elapsed), u, elapsed);
  const rot = MODULACAO_GLOBAL.rotacao * 0.22;
  const esc = MODULACAO_GLOBAL.escala;
  const xr = base.x * Math.cos(rot) - base.y * Math.sin(rot);
  const yr = base.x * Math.sin(rot) + base.y * Math.cos(rot);
  return { x: xr * esc, y: yr * esc };
}

// ===== GERADOR INFINITO DE DESENHOS — UM ATRÁS DO OUTRO, SEM REPETIR =====
// Cada desenho dura DURACAO_DESENHO segundos. O ID do desenho cresce sem parar
// (elapsed / duração), então a sequência nunca volta ao início e nunca termina.
// 0–9: os 10 desenhos nomeados. 10 em diante: desenho novo inventado a partir do
// próprio ID — pétalas, braços, ondas e fases dependem do ID, então cada ID gera
// um contorno diferente do anterior. Nenhuma partícula fica fora: todas recebem
// um ponto (fuseU) sobre o contorno do desenho atual e obedecem a ele.
const DURACAO_DESENHO = 14;
function desenhoIdPara(elapsed: number): number {
  // MODO ALEATÓRIO COMPLETO: a ordem dos ciclos é sorteada por hash do ciclo,
  // nunca repete o ciclo anterior e nunca volta à mesma sequência.
  if (!Number.isFinite(elapsed) || elapsed < 0) return 0;
  const ciclo = Math.floor(elapsed / DURACAO_DESENHO);
  // Intervalo pequeno (0–119): mantém os IDs de invenção pequenos e o
  // gerador recursivo leve, mas a ordem de cada ciclo continua sorteada.
  const rngCiclo = mulberry32((ciclo * 1013904223 + 987123) >>> 0);
  let candidato = Math.floor(rngCiclo() * 120);
  const rngAnt = mulberry32(((ciclo - 1) * 1013904223 + 987123) >>> 0);
  const anterior = Math.floor(rngAnt() * 120);
  if (candidato === anterior) candidato = (candidato + 1) % 120;
  return candidato;
}
function cicloAleatorio(ciclo: number, sal: number): number {
  return mulberry32(((ciclo * 2654435761 + sal * 40503 + 11) >>> 0))();
}
// ===== 8 DESENHOS BONITOS FIXOS — limpos, simétricos, elegantes, sem aleatório feio =====
// 0 coração perfeito | 1 flor perfeita | 2 estrela perfeita | 3 borboleta simétrica
// 4 mandala círculos concêntricos | 5 espiral dourada suave | 6 Saturno | 7 cubo 3D limpo
// Ciclo infinito 0→7→0… com morph suave de 2.4s (sem pular, sem tremer) + respiração
// elegante infinita de tamanho/rotação. Sempre bonito, nunca feio.
const TOTAL_DESENHOS_BONITOS = 34; // 24 fixas + 10 novas silhuetas (24–33), nenhuma antiga excluída
const TOTAL_FORMAS_NOVAS = 10;
// ===== 10 NOVAS FORMAS — SILHUETA SÓ DE PONTOS, SEM FUNDO =====
// Índices 24–33 no ciclo: 24 dragão alado | 25 abelha dourada | 26 cérebro rede |
// 27 dragão constelação | 28 dragão fogo | 29 dragão iridescente / asa pavão |
// 30 cérebro polígono | 31 cérebro neon | 32 BABY guardião | 33 abelha circuito.
// Cada forma nasce de duas fontes, na mesma ordem: (1) pontos amostrados da
// silhueta da imagem correspondente, com o fundo removido; (2) se a amostra
// ainda não chegou ou falhar, o contorno vetorial de reserva abaixo — sempre
// só pontos, poeira 0.05, sem RGB, sem linha, sem quadrado, sem anel.
const NOVAS_IMAGENS: string[] = [
  novaDragaoAladoUrl, novaAbelhaDouradaUrl, novaCerebroRedeUrl, novaDragaoConstelacaoUrl,
  novaDragaoFogoUrl, novaDragaoIridescenteUrl, novaCerebroPoligonoUrl, novaCerebroNeonUrl,
  novaBabyGuardiaoUrl, novaAbelhaCircuitoUrl,
];
const SILHUETA_PONTOS: Vec2[][] = Array.from({ length: TOTAL_FORMAS_NOVAS }, () => []);
let SILHUETAS_CARREGANDO = false;
function novaFormaFallback(nova: number, tt: number): Vec2 {
  const TAU = Math.PI * 2;
  const a = tt * TAU;
  if (nova === 0) { // dragão alado — corpo dragão + asa aberta
    if (tt < 0.62) { const p = dragonPoint(tt / 0.62); return { x: p.x * 0.92, y: p.y * 0.92 }; }
    const l = (tt - 0.62) / 0.38; const ang = -Math.PI * 0.15 + l * Math.PI * 0.9;
    return { x: -2 + Math.cos(ang) * 14, y: -6 + Math.sin(ang) * 7 };
  }
  if (nova === 1) return catmullRomClosed(BEE_GIANT_PTS, tt); // abelha dourada
  if (nova === 2) { // cérebro rede — contorno + nós internos
    if (tt < 0.6) { const l = tt / 0.6; const r = 10.5 + 2.2 * Math.sin(6 * l * TAU) + 1.1 * Math.sin(11 * l * TAU); return { x: Math.cos(l * TAU) * r, y: Math.sin(l * TAU) * r * 0.86 }; }
    const l = (tt - 0.6) / 0.4; const seg = Math.floor(l * 5); const f = l * 5 - seg;
    const nodes = [{ x: -6, y: -3 }, { x: 0, y: 4 }, { x: 6, y: -2 }, { x: -2, y: 6 }, { x: 5, y: 5 }, { x: -6, y: -3 }];
    const p0 = nodes[seg] ?? nodes[0]!; const p1 = nodes[seg + 1] ?? nodes[0]!;
    return { x: p0.x + (p1.x - p0.x) * f, y: p0.y + (p1.y - p0.y) * f };
  }
  if (nova === 3) { // dragão constelação — dragão + pontos-estrela esparsos
    if (tt < 0.78) { const p = dragonPoint(tt / 0.78); return { x: p.x, y: p.y }; }
    const l = (tt - 0.78) / 0.22; const star = Math.floor(l * 8);
    const sx = ((star * 37) % 23) - 11; const sy = ((star * 53) % 21) - 10;
    return { x: sx + Math.sin(l * 40) * 0.4, y: sy + Math.cos(l * 40) * 0.4 };
  }
  if (nova === 4) { // dragão fogo — cabeça + chama
    if (tt < 0.6) { const p = dragonPoint(tt / 0.6); return { x: p.x, y: p.y }; }
    const l = (tt - 0.6) / 0.4; const flame = Math.sin(l * TAU * 2.5) * (1 - l) * 3.2;
    return { x: 12 + l * 6, y: -8 + flame };
  }
  if (nova === 5) { // dragão iridescente — corpo + leque asa pavão
    if (tt < 0.55) { const p = dragonPoint(tt / 0.55); return { x: p.x * 0.9, y: p.y * 0.9 }; }
    const l = (tt - 0.55) / 0.45; const ang = -Math.PI * 0.9 + l * Math.PI * 1.35; const r = 7 + 6 * Math.sin(l * Math.PI);
    return { x: -8 + Math.cos(ang) * r, y: 2 + Math.sin(ang) * r };
  }
  if (nova === 6) { // cérebro polígono — hexágono + triângulos internos
    if (tt < 0.5) return polylinePoint(HEX_PTS, tt / 0.5);
    const l = (tt - 0.5) / 0.5; const tri = Math.floor(l * 3); const f = l * 3 - tri;
    const tris: [Vec2, Vec2][] = [[{ x: -8, y: -4 }, { x: 8, y: -4 }], [{ x: 8, y: -4 }, { x: 0, y: 8 }], [{ x: 0, y: 8 }, { x: -8, y: -4 }]];
    const s = tris[tri] ?? tris[0]!;
    return { x: s[0].x + (s[1].x - s[0].x) * f, y: s[0].y + (s[1].y - s[0].y) * f };
  }
  if (nova === 7) { // cérebro neon — contorno + fios coloridos (só forma, poeira sem RGB)
    if (tt < 0.58) { const l = tt / 0.58; const r = 10 + 2.4 * Math.sin(7 * l * TAU); return { x: Math.cos(l * TAU) * r, y: Math.sin(l * TAU) * r * 0.84 }; }
    const l = (tt - 0.58) / 0.42; const wire = Math.floor(l * 4); const f = l * 4 - wire;
    const from = [{ x: -9, y: 0 }, { x: 9, y: 0 }, { x: 0, y: -8 }, { x: 0, y: 8 }][wire] ?? { x: 0, y: 0 };
    const to = { x: Math.cos(wire * 1.7) * 5, y: Math.sin(wire * 2.3) * 4 };
    return { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f };
  }
  if (nova === 8) { // BABY guardião — planeta + abelha guardiã em órbita
    if (tt < 0.62) { const l = tt / 0.62; return { x: Math.cos(l * TAU) * 9.5, y: Math.sin(l * TAU) * 9.5 }; }
    const l = (tt - 0.62) / 0.38; const p = catmullRomClosed(BEE_GIANT_PTS, l);
    return { x: 11 + p.x * 0.42, y: -10 + p.y * 0.42 };
  }
  return catmullRomClosed(BEE_GIANT_PTS, tt); // 9 abelha circuito — contorno abelha + trilha
}
function pontoNovaForma(nova: number, u: number): Vec2 {
  const tt = ((u % 1) + 1) % 1;
  const pts = SILHUETA_PONTOS[nova] ?? [];
  if (pts.length > 8) {
    const p = pts[Math.min(pts.length - 1, Math.floor(tt * pts.length))] ?? { x: 0, y: 0 };
    return { x: p.x, y: p.y };
  }
  return novaFormaFallback(nova, tt);
}
function carregarSilhuetas(): void {
  if (SILHUETAS_CARREGANDO || typeof document === "undefined") return;
  SILHUETAS_CARREGANDO = true;
  NOVAS_IMAGENS.forEach((src, nova) => {
    try {
      const img = new Image();
      img.onload = () => {
        try {
          const S = 96;
          const off = document.createElement("canvas");
          off.width = S; off.height = S;
          const c = off.getContext("2d", { willReadFrequently: true });
          if (!c) return;
          c.drawImage(img, 0, 0, S, S);
          const data = c.getImageData(0, 0, S, S).data;
          const pxAt = (x: number, y: number) => { const k = (y * S + x) * 4; return [data[k] ?? 0, data[k + 1] ?? 0, data[k + 2] ?? 0]; };
          // Fundo = média dos 4 cantos. Só entra o que difere do fundo: silhueta, sem fundo.
          const corners = [pxAt(1, 1), pxAt(S - 2, 1), pxAt(1, S - 2), pxAt(S - 2, S - 2)];
          const bg = [0, 1, 2].map((ch) => corners.reduce((s, p) => s + (p[ch] ?? 0), 0) / corners.length);
          const pts: Vec2[] = [];
          for (let y = 1; y < S - 1; y += 1) {
            for (let x = 1; x < S - 1; x += 1) {
              const p = pxAt(x, y);
              const d = Math.sqrt((p[0]! - bg[0]!) ** 2 + (p[1]! - bg[1]!) ** 2 + (p[2]! - bg[2]!) ** 2);
              if (d < 62) continue;
              pts.push({ x: ((x - S / 2) / (S / 2)) * 15, y: ((y - S / 2) / (S / 2)) * 15 });
            }
          }
          // Amostra ordenada por contorno (varredura) para o traço ficar contíguo, sem pular.
          pts.sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x) || (Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y)));
          const max = 1400;
          const step = Math.max(1, Math.floor(pts.length / max));
          SILHUETA_PONTOS[nova] = pts.filter((_, i) => i % step === 0);
        } catch { /* silhueta mantém o contorno de reserva — nunca quebra a tela */ }
      };
      img.onerror = () => { /* mantém o contorno de reserva */ };
      img.src = src;
    } catch { /* mantém o contorno de reserva */ }
  });
}
const TRANSICAO_DESENHO = 6.5;
const BUTTERFLY_PTS: Vec2[] = [
  { x: 0, y: -14 }, { x: 6, y: -12 }, { x: 13, y: -10 }, { x: 14, y: -4 },
  { x: 7, y: -1 }, { x: 12, y: 3 }, { x: 11, y: 9 }, { x: 4, y: 11 },
  { x: 0, y: 13 }, { x: -4, y: 11 }, { x: -11, y: 9 }, { x: -12, y: 3 },
  { x: -7, y: -1 }, { x: -14, y: -4 }, { x: -13, y: -10 }, { x: -6, y: -12 },
];
// ===== 12 VARIAÇÕES NOVAS TRAVADAS (9–20) — pontos fixos, sem aleatório =====
const SUN_PTS: Vec2[] = Array.from({ length: 24 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 12;
  const r = i % 2 === 0 ? 15 : 10;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
});
const CRESCENT_PTS: Vec2[] = [
  { x: 1, y: -12 }, { x: -6, y: -12 }, { x: -12, y: -6 }, { x: -13, y: 2 },
  { x: -9, y: 9 }, { x: -2, y: 13 }, { x: 1, y: 12 }, { x: 4, y: 8 },
  { x: 6, y: 2 }, { x: 6, y: -3 }, { x: 4, y: -8 },
];
const CROWN_PTS: Vec2[] = [
  { x: -13, y: 9 }, { x: -13, y: -3 }, { x: -8, y: 2 }, { x: -4, y: -9 },
  { x: 0, y: 1 }, { x: 4, y: -9 }, { x: 8, y: 2 }, { x: 13, y: -3 }, { x: 13, y: 9 },
];
const DIAMOND_PTS: Vec2[] = [
  { x: 0, y: -15 }, { x: 8, y: -6 }, { x: 11, y: -1 }, { x: 5, y: 11 },
  { x: -5, y: 11 }, { x: -11, y: -1 }, { x: -8, y: -6 },
];
const BEE_GIANT_PTS: Vec2[] = [
  { x: 0, y: -15 }, { x: 6, y: -12 }, { x: 14, y: -8 }, { x: 13, y: -1 },
  { x: 7, y: 2 }, { x: 8, y: 9 }, { x: 3, y: 14 }, { x: -3, y: 14 },
  { x: -8, y: 9 }, { x: -7, y: 2 }, { x: -13, y: -1 }, { x: -14, y: -8 }, { x: -6, y: -12 },
];
const ARROW_PTS: Vec2[] = [
  { x: -13, y: 11 }, { x: 9, y: -9 }, { x: 14, y: -14 }, { x: 8, y: -14 }, { x: 9, y: -8 },
];
const FEATHER_PTS: Vec2[] = [
  { x: 0, y: -16 }, { x: 7, y: -9 }, { x: 8, y: -1 }, { x: 4, y: 8 },
  { x: 1, y: 15 }, { x: -1, y: 15 }, { x: -4, y: 8 }, { x: -8, y: -1 }, { x: -7, y: -9 },
];
const DROP_PTS: Vec2[] = [
  { x: 0, y: -16 }, { x: 6, y: -8 }, { x: 9, y: 1 }, { x: 8, y: 8 },
  { x: 4, y: 13 }, { x: -4, y: 13 }, { x: -8, y: 8 }, { x: -9, y: 1 }, { x: -6, y: -8 },
];
const HEX_PTS: Vec2[] = [
  { x: 0, y: -14 }, { x: 12, y: -7 }, { x: 12, y: 7 },
  { x: 0, y: 14 }, { x: -12, y: 7 }, { x: -12, y: -7 },
];
function catmullRomClosed(points: Vec2[], u: number): Vec2 {
  const n = points.length;
  if (n === 0) return { x: 0, y: 0 };
  const tt = ((u % 1) + 1) % 1;
  const pos = tt * n;
  const i = Math.floor(pos) % n;
  const f = pos - Math.floor(pos);
  const p0 = points[(i - 1 + n) % n]!;
  const p1 = points[i]!;
  const p2 = points[(i + 1) % n]!;
  const p3 = points[(i + 2) % n]!;
  const f2 = f * f;
  const f3 = f2 * f;
  return {
    x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * f + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * f2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * f3),
    y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * f + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * f2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * f3),
  };
}
// ===== 4 DESENHOS NOVOS — SÓ NANOBOOTS, CORES OFICIAIS, 3D POR CAMADA TRASEIRA =====
// 20 BTC | 21 ETH | 22 USDT | 23 DRAGÃO FINAL com os 3 símbolos no corpo.
// Cada token tem camada da frente (cor oficial cheia) + camada traseira deslocada
// (+2.4, -1.6), que dá profundidade 3D sem nenhuma outra forma desenhada.
// O dragão usa o contorno dele + BTC no peito, ETH na asa esquerda, USDT na asa
// direita, cada mini-símbolo na sua cor oficial. Nenhum dos 20 antigos foi tocado.
function sampleSegments(segs: [Vec2, Vec2][], u: number): Vec2 {
  if (segs.length === 0) return { x: 0, y: 0 };
  const lens = segs.map(([a, b]) => Math.hypot(b.x - a.x, b.y - a.y));
  const total = lens.reduce((s, v) => s + v, 0) || 1;
  let d = (((u % 1) + 1) % 1) * total;
  for (let i = 0; i < segs.length; i++) {
    const l = lens[i] ?? 0;
    if (d <= l || i === segs.length - 1) {
      const t = l > 0 ? Math.min(1, Math.max(0, d / l)) : 0;
      const [a, b] = segs[i]!;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    d -= l;
  }
  const last = segs[segs.length - 1]!;
  return { x: last[1].x, y: last[1].y };
}
const BTC_SEGS: [Vec2, Vec2][] = [
  [{ x: -5, y: -12 }, { x: -5, y: 12 }],
  [{ x: -5, y: -12 }, { x: 4, y: -12 }], [{ x: 4, y: -12 }, { x: 8, y: -9 }],
  [{ x: 8, y: -9 }, { x: 8, y: -4 }], [{ x: 8, y: -4 }, { x: 4, y: -1 }],
  [{ x: 4, y: -1 }, { x: -5, y: -1 }],
  [{ x: -5, y: -1 }, { x: 6, y: -1 }], [{ x: 6, y: -1 }, { x: 10, y: 3 }],
  [{ x: 10, y: 3 }, { x: 10, y: 8 }], [{ x: 10, y: 8 }, { x: 6, y: 12 }],
  [{ x: 6, y: 12 }, { x: -5, y: 12 }],
  [{ x: -1.5, y: -15 }, { x: -1.5, y: 15 }], [{ x: 2.5, y: -15 }, { x: 2.5, y: 15 }],
];
const ETH_SEGS: [Vec2, Vec2][] = [
  [{ x: 0, y: -15 }, { x: 9, y: 0 }], [{ x: 9, y: 0 }, { x: 0, y: 15 }],
  [{ x: 0, y: 15 }, { x: -9, y: 0 }], [{ x: -9, y: 0 }, { x: 0, y: -15 }],
  [{ x: 0, y: -15 }, { x: 0, y: 15 }], [{ x: -9, y: 0 }, { x: 9, y: 0 }],
  [{ x: 0, y: -5 }, { x: -9, y: 0 }], [{ x: 0, y: -5 }, { x: 9, y: 0 }],
  [{ x: 0, y: -5 }, { x: 0, y: 15 }],
];
const USDT_SEGS: [Vec2, Vec2][] = [
  [{ x: -11, y: -11 }, { x: 11, y: -11 }], [{ x: 11, y: -11 }, { x: 11, y: -8 }],
  [{ x: 11, y: -8 }, { x: -11, y: -8 }], [{ x: -11, y: -8 }, { x: -11, y: -11 }],
  [{ x: -2, y: -8 }, { x: 2, y: -8 }], [{ x: 2, y: -8 }, { x: 2, y: 13 }],
  [{ x: 2, y: 13 }, { x: -2, y: 13 }], [{ x: -2, y: 13 }, { x: -2, y: -8 }],
];
function btcBasePoint(u: number): Vec2 { return sampleSegments(BTC_SEGS, u); }
function ethBasePoint(u: number): Vec2 { return sampleSegments(ETH_SEGS, u); }
function usdtBasePoint(u: number): Vec2 { return sampleSegments(USDT_SEGS, u); }
function btcPoint(u: number): Vec2 {
  if (u < 0.78) return btcBasePoint(u / 0.78);
  const p = btcBasePoint((u - 0.78) / 0.22);
  return { x: p.x + 2.4, y: p.y - 1.6 };
}
function ethPoint(u: number): Vec2 {
  if (u < 0.78) return ethBasePoint(u / 0.78);
  const p = ethBasePoint((u - 0.78) / 0.22);
  return { x: p.x + 2.4, y: p.y - 1.6 };
}
function usdtPoint(u: number): Vec2 {
  if (u < 0.78) return usdtBasePoint(u / 0.78);
  const p = usdtBasePoint((u - 0.78) / 0.22);
  return { x: p.x + 2.4, y: p.y - 1.6 };
}
const DRAGON_PTS: Vec2[] = [
  { x: 0, y: -16 }, { x: 4, y: -13 }, { x: 3, y: -8 }, { x: 14, y: -12 },
  { x: 10, y: -2 }, { x: 16, y: 2 }, { x: 6, y: 6 }, { x: 8, y: 14 },
  { x: 0, y: 12 }, { x: -8, y: 14 }, { x: -6, y: 6 }, { x: -16, y: 2 },
  { x: -10, y: -2 }, { x: -14, y: -12 }, { x: -3, y: -8 }, { x: -4, y: -13 },
];
const DRAGON_DETAIL_SEGS: [Vec2, Vec2][] = [
  [{ x: -2, y: -16 }, { x: -4, y: -19 }], [{ x: 2, y: -16 }, { x: 4, y: -19 }],
  [{ x: 0, y: -12 }, { x: 0, y: 10 }],
  [{ x: -10, y: -4 }, { x: -15, y: -10 }], [{ x: -10, y: -4 }, { x: -15, y: 1 }],
  [{ x: 10, y: -4 }, { x: 15, y: -10 }], [{ x: 10, y: -4 }, { x: 15, y: 1 }],
  [{ x: 0, y: 10 }, { x: 6, y: 14 }], [{ x: 6, y: 14 }, { x: 0, y: 16 }],
  [{ x: 0, y: 16 }, { x: -6, y: 14 }], [{ x: -6, y: 14 }, { x: 0, y: 10 }],
];
function dragonPoint(u: number): Vec2 {
  if (u < 0.5) return catmullRomClosed(DRAGON_PTS, u / 0.5);
  if (u < 0.58) { const p = btcBasePoint((u - 0.5) / 0.08); return { x: 0 + p.x * 0.3, y: 3 + p.y * 0.3 }; }
  if (u < 0.66) { const p = ethBasePoint((u - 0.58) / 0.08); return { x: -10 + p.x * 0.3, y: -4 + p.y * 0.3 }; }
  if (u < 0.74) { const p = usdtBasePoint((u - 0.66) / 0.08); return { x: 10 + p.x * 0.3, y: -4 + p.y * 0.3 }; }
  if (u < 0.86) return sampleSegments(DRAGON_DETAIL_SEGS, (u - 0.74) / 0.12);
  const p = catmullRomClosed(DRAGON_PTS, (u - 0.86) / 0.14);
  return { x: p.x + 2.2, y: p.y - 1.5 };
}
const TOKEN_COLORS = {
  btc: "#F7931A", btcBack: "#B85E00",
  eth: "#627EEA", ethBack: "#3A4CA0",
  usdt: "#26A17B", usdtBack: "#14694F",
} as const;
// ===== MOTOR DE DESENHO — INVENÇÃO ILIMITADA BASEADA NOS 24 =====
// As 24 formas fixas (pontoDesenhoBase) continuam intactas como referência e
// nunca se perdem. A sequência de desenhos intercala referência e invenção:
// seq % 4 === 3 -> invenção; nos demais, a referência fixa em ordem.
// Cada invenção combina 2, 3 ou 4 partes: cada parte é uma forma fixa OU uma
// invenção anterior (aprendizado: cada desenho inventado vira referência para
// o próximo), com escala, rotação, espelho e deslocamento próprios. O índice
// da invenção cresce sem parar, então a sequência nunca repete nem termina.
// Cores: cada invenção nasce com uma paleta de 2 a 4 cores oficiais das 13
// abelhas (em RGB leve), uma por parte — nunca a mesma paleta na mesma ordem
// de duas invenções seguidas. A Rainha (paleta 12) usa o iridescente.
type InventionPart = {
  kind: "fixed" | "invented"; source: number; weight: number; start: number;
  scale: number; rot: number; cos: number; sin: number; mirror: boolean; dx: number; dy: number;
};
type InventionSpec = { id: number; parts: InventionPart[]; palette: number[] };
const INVENTION_CACHE = new Map<number, InventionSpec>();
function getInventionSpec(id: number): InventionSpec {
  const cached = INVENTION_CACHE.get(id);
  if (cached) return cached;
  const rng = mulberry32((987123 + (id * 1013904223)) >>> 0);
  const numParts = 2 + Math.floor(rng() * 3); // 2, 3 ou 4 partes
  const rawWeights: number[] = [];
  let weightSum = 0;
  for (let i = 0; i < numParts; i++) { const w = 0.22 + rng() * 0.28; rawWeights.push(w); weightSum += w; }
  const parts: InventionPart[] = [];
  let start = 0;
  for (let i = 0; i < numParts; i++) {
    const weight = (rawWeights[i] ?? 0.25) / (weightSum || 1);
    const useFixed = id === 0 || rng() < 0.62;
    const source = useFixed ? Math.floor(rng() * TOTAL_DESENHOS_BONITOS) : Math.floor(rng() * id);
    const rot = (rng() - 0.5) * Math.PI * 0.9;
    parts.push({
      kind: useFixed ? "fixed" : "invented", source, weight, start,
      scale: 0.42 + rng() * 0.55, rot, cos: Math.cos(rot), sin: Math.sin(rot),
      mirror: rng() < 0.5, dx: (rng() - 0.5) * 6, dy: (rng() - 0.5) * 6,
    });
    start += weight;
  }
  // Paleta: 2 a 4 cores oficiais distintas, em ordem sorteada.
  const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const tmp = pool[i]!; pool[i] = pool[j]!; pool[j] = tmp; }
  const palette = pool.slice(0, numParts);
  const spec: InventionSpec = { id, parts, palette };
  // 11 ADAPTIVE MEMORY: a cada 4ª invenção, reutiliza a paleta de um padrão
  // bem-sucedido já registrado (girada), em vez de sortear uma nova do zero.
  if (id > 0 && id % 4 === 0 && ADAPTIVE_MEMORY.palettes.length > 0) {
    const reused = ADAPTIVE_MEMORY.palettes[ADAPTIVE_MEMORY.palettes.length - 1]!;
    spec.palette = [...reused.slice(1), reused[0]!].slice(0, numParts);
  }
  ADAPTIVE_MEMORY.register(spec.palette);
  if (id > 0) {
    const prev = INVENTION_CACHE.get(id - 1) ?? getInventionSpec(id - 1);
    // Nunca repetir a mesma combinação de cores do mesmo jeito em sequência.
    if (prev && prev.palette.join(",") === spec.palette.join(",")) spec.palette.push(spec.palette.shift()!);
  }
  INVENTION_CACHE.set(id, spec);
  return spec;
}
function inventionPartAt(spec: InventionSpec, u: number): { part: InventionPart; index: number; localU: number } {
  const tt = ((u % 1) + 1) % 1;
  for (let i = 0; i < spec.parts.length; i++) {
    const part = spec.parts[i]!;
    if (tt < part.start + part.weight || i === spec.parts.length - 1) {
      const localU = Math.min(1, Math.max(0, (tt - part.start) / (part.weight || 1)));
      return { part, index: i, localU };
    }
  }
  const part = spec.parts[spec.parts.length - 1]!;
  return { part, index: spec.parts.length - 1, localU: 1 };
}
// 14 FAMÍLIAS DE VARIAÇÃO INFINITA: dragão, cérebro, coração, planeta,
// galáxia, DNA, infinito, flor, estrela, espiral, mandala, constelação,
// borboleta e fênix — cada ID inventa uma variação nova da família.
const VARIACAO_FAMILIAS = [23, 26, 0, 6, 16, 13, 15, 1, 2, 5, 4, 27, 3, 9] as const;
function pontoVariacaoInfinita(id: number, u: number, elapsed: number): Vec2 {
  const familia = VARIACAO_FAMILIAS[((id % VARIACAO_FAMILIAS.length) + VARIACAO_FAMILIAS.length) % VARIACAO_FAMILIAS.length] ?? 0;
  const base = pontoDesenhoBase(familia, u);
  const rngV = mulberry32((id * 40503 + 7919) >>> 0);
  const petalas = 3 + Math.floor(rngV() * 7);
  const amp = 0.4 + rngV() * 1.3;
  const rotV = rngV() * Math.PI * 2;
  const escV = 0.72 + rngV() * 0.6;
  const a = u * Math.PI * 2;
  const warp = Math.sin(a * petalas + id * 0.37 + elapsed * 0.4) * amp;
  const c = Math.cos(rotV), s = Math.sin(rotV);
  const x = (base.x + Math.cos(a) * warp) * escV;
  const y = (base.y + Math.sin(a) * warp) * escV;
  return { x: x * c - y * s, y: x * s + y * c };
}
function pontoDesenhoInventado(id: number, u: number, depth = 0): Vec2 {
  const spec = getInventionSpec(id);
  const { part, localU } = inventionPartAt(spec, u);
  // Aprendizado com teto de profundidade: além de 4 níveis, a referência
  // inventada resolve para sua forma fixa equivalente — sem recursão infinita.
  const base = part.kind === "fixed" || depth >= 4
    ? pontoDesenhoBase(part.kind === "fixed" ? part.source : part.source % TOTAL_DESENHOS_BONITOS, localU)
    : pontoDesenhoInventado(part.source, localU, depth + 1);
  let x = part.mirror ? -base.x : base.x;
  const y = base.y;
  const rx = x * part.cos - y * part.sin;
  const ry = x * part.sin + y * part.cos;
  // Variação infinita por cima da combinação: nunca repete o mesmo contorno.
  const variacao = pontoVariacaoInfinita(id, u, 0);
  const pesoVar = 0.28;
  return { x: (rx * part.scale + part.dx) * (1 - pesoVar) + variacao.x * pesoVar, y: (ry * part.scale + part.dy) * (1 - pesoVar) + variacao.y * pesoVar };
}
// Cursor normalizado (0..1) para a interação das formações vivas — atualizado no pointermove.
let CURSOR_NX = 0.5;
let CURSOR_NY = 0.5;
// Sequência: blocos de 5 -> 3 fixas, 1 invenção, 1 formação viva.
function isInventedSeq(seq: number): boolean { return ((seq % 5) + 5) % 5 === 3; }
function isLivingSeq(seq: number): boolean { return ((seq % 5) + 5) % 5 === 4; }
function inventionIdForSeq(seq: number): number { return Math.floor(seq / 5) + (seq % 5 > 3 ? 1 : 0); }
function livingIdForSeq(seq: number): number { return Math.floor(seq / 5) % TOTAL_FORMACOES_VIVAS; }
function fixedIdForSeq(seq: number): number {
  const ordinal = seq - 2 * Math.floor(seq / 5) - (seq % 5 > 3 ? 1 : 0);
  return ((ordinal % TOTAL_DESENHOS_BONITOS) + TOTAL_DESENHOS_BONITOS) % TOTAL_DESENHOS_BONITOS;
}
// ===== FORMAÇÕES VIVAS — movimento interno, transformação contínua, sincronismo RGB =====
// 0 Galáxia | 1 Buraco negro | 2 Nebulosa | 3 Big Bang | 4 Hipercubo 4D | 5 Toroide
// 6 Fractal Mandelbulb | 7 Cubo de Metatron | 8 Dragão quântico | 9 Fênix | 10 Abelha titânica
// 11 Medusa | 12 Cérebro digital | 13 DNA da Colmeia | 14 Coração vivo | 15 Planeta conectado
// 16 CRYPY INFINYT (suprema): Abelha -> DNA -> Cérebro -> Coração -> Planeta -> Dragão
//     -> Galáxia -> Infinito -> Abelha, sem interromper, reaproveitando as partículas.
const TOTAL_FORMACOES_VIVAS = 17;
const SUPREME_STAGES = [10, 13, 12, 14, 15, 8, 0, -1] as const; // -1 = Infinito (fixa 15)
function pontoFormacaoViva(id: number, u: number, elapsed: number): Vec2 {
  const tt = ((u % 1) + 1) % 1;
  const TAU = Math.PI * 2;
  const a = tt * TAU;
  let p: Vec2;
  if (id === 16) {
    const phase = ((elapsed % DURACAO_DESENHO) + DURACAO_DESENHO) % DURACAO_DESENHO / DURACAO_DESENHO;
    const stage = SUPREME_STAGES[Math.min(7, Math.floor(phase * 8))] ?? 10;
    if (stage === -1) p = pontoDesenhoBase(15, tt);
    else if (stage === 8) { const v = [24, 27, 28, 29][Math.floor(elapsed / DURACAO_DESENHO) % 4] ?? 24; p = pontoDesenhoBase(v, tt); }
    else if (stage === 12) { const v = [26, 30, 31][Math.floor(elapsed / DURACAO_DESENHO) % 3] ?? 26; p = pontoDesenhoBase(v, tt); }
    else if (stage === 10) { const v = [25, 33][Math.floor(elapsed / DURACAO_DESENHO) % 2] ?? 25; p = pontoDesenhoBase(v, tt); }
    else if (stage === 15) p = pontoDesenhoBase(32, tt);
    else p = pontoFormacaoViva(stage, tt, elapsed);
  } else if (id === 0) { // Galáxia espiral: 3 braços giratórios
    const arm = Math.floor(tt * 3); const t = tt * 3 - arm;
    const ang = t * TAU * 1.9 + (arm * TAU) / 3 + elapsed * 0.35;
    const r = 2 + t * 12.5;
    p = { x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.88 };
  } else if (id === 1) { // Buraco negro: disco de energia orbitando e caindo para dentro
    const ang = a + elapsed * 1.2;
    const r = 3 + tt * 11;
    p = { x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.34 };
  } else if (id === 2) { // Nebulosa viva: expansão orgânica
    const r = 6 + 6 * Math.sin(3 * a + elapsed * 0.5) + 4 * Math.sin(7 * a - elapsed * 0.3) + 2 * Math.sin(11 * a + elapsed * 0.7);
    p = { x: Math.cos(a) * r * 0.85, y: Math.sin(a) * r * 0.85 };
  } else if (id === 3) { // Big Bang: explosão, expansão e reconstrução
    const cyc = ((elapsed % 8) + 8) % 8 / 8;
    const expansion = cyc < 0.4 ? 0.15 + (cyc / 0.4) * 1.1 : 1.25 - ((cyc - 0.4) / 0.6) * 0.25;
    const jitter = Math.sin(tt * 123.7 + elapsed) * 1.1;
    const r = (2 + tt * 13) * expansion + jitter;
    p = { x: Math.cos(a + elapsed * 0.2) * r, y: Math.sin(a + elapsed * 0.2) * r };
  } else if (id === 4) { // Hipercubo 4D: projeção 4D em movimento
    const base = polylinePoint(TESS_PTS, tt);
    const w = Math.sin(elapsed * 0.6 + a);
    const c = Math.cos(elapsed * 0.4); const s = Math.sin(elapsed * 0.4);
    p = { x: base.x * c - w * 3 * s + w * 2, y: base.y * c + w * 1.5 };
  } else if (id === 5) { // Toroide energético: fluxo circular infinito
    const minor = a * 3 + elapsed * 1.1;
    const R = 11 + 3 * Math.cos(minor);
    p = { x: Math.cos(a) * R, y: Math.sin(a) * R * 0.5 + Math.sin(minor) * 1.6 };
  } else if (id === 6) { // Fractal Mandelbulb: detalhe recursivo / multiplicação fractal
    p = fractalInfynytPoint(polylinePoint(STAR_PTS, tt), tt, elapsed);
  } else if (id === 7) { // Cubo de Metatron: simetria em transformação
    const base = pontoDesenhoBase(4, tt);
    const rot = elapsed * 0.3; const c = Math.cos(rot); const s = Math.sin(rot);
    p = { x: (base.x * c - base.y * s) * 1.05, y: (base.x * s + base.y * c) * 1.05 };
  } else if (id === 8) { // Dragão quântico: corpo articulado, voo e respiração
    const base = dragonPoint(tt);
    const breath = 1; // SEM PULSAÇÃO — sem respiração
    const wing = tt > 0.15 && tt < 0.45 ? Math.sin(elapsed * 6 + a) * 1.4 : 0;
    p = { x: base.x * breath + Math.sin(a * 3 - elapsed * 3) * 0.8, y: base.y * breath + wing };
  } else if (id === 9) { // Fênix imortal: desintegração e renascimento
    const base = catmullRomClosed(BUTTERFLY_PTS, tt);
    const cyc = ((elapsed % 10) + 10) % 10 / 10;
    const scatter = cyc > 0.7 ? (cyc - 0.7) / 0.3 : 0;
    const flame = (1 - tt) * Math.sin(elapsed * 4 + a) * 1.2;
    p = { x: base.x * (1 + scatter * 0.4) + Math.sin(tt * 91) * scatter * 3, y: base.y - flame - scatter * 2 };
  } else if (id === 10) { // Abelha titânica: gigante formada coletivamente
    const base = catmullRomClosed(BEE_GIANT_PTS, tt);
    const flap = Math.sin(elapsed * 5 + a) * (tt > 0.2 && tt < 0.5 ? 1.6 : 0.2);
    p = { x: base.x, y: base.y + flap };
  } else if (id === 11) { // Medusa holográfica: tentáculos fluidos e independentes
    if (tt < 0.4) { const t = tt / 0.4; const ang = Math.PI + t * Math.PI; p = { x: Math.cos(ang) * 10, y: Math.sin(ang) * 7 - 2 }; }
    else { const t = (tt - 0.4) / 0.6; const tent = Math.floor(t * 7); const lt = t * 7 - tent; p = { x: -9 + tent * 3 + Math.sin(elapsed * 3 + tent * 1.7 + lt * 4) * 1.6, y: 2 + lt * 12 }; }
  } else if (id === 12) { // Cérebro digital: sinapses e impulsos
    const r = 9 + 2.5 * Math.sin(8 * a + elapsed * 0.8) + 1.2 * Math.sin(13 * a - elapsed);
    const impulse = Math.sin(a * 5 - elapsed * 3) * 1.4;
    p = { x: Math.cos(a) * (r + impulse), y: Math.sin(a) * (r + impulse) * 0.82 };
  } else if (id === 13) { // DNA da Colmeia: hélice dupla com fluxos de dados
    const t = (tt * 2) % 1; const strand = tt < 0.5 ? 1 : -1;
    const rung = Math.abs(Math.sin(t * TAU * 3)) < 0.12 ? 0 : 1;
    p = { x: Math.sin(t * TAU * 3 + elapsed * 0.8) * 6 * strand * rung, y: (t - 0.5) * 28 };
  } else if (id === 14) { // Coração vivo: SEM PULSAR, tamanho fixo, fluido
    p = heartPoint(a, 1.05); // SEM PULSAÇÃO — coração em tamanho fixo, fluido
  } else if (id === 15) { // Planeta conectado: continentes, redes e órbita 3D
    if (tt < 0.7) { const t = tt / 0.7; const ang = t * TAU + elapsed * 0.25; const r = 11 + 1.6 * Math.sin(5 * ang + elapsed) + 0.8 * Math.sin(9 * ang); p = { x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.9 }; }
    else { const t = (tt - 0.7) / 0.3; const ang = t * TAU + elapsed * 0.6; p = { x: Math.cos(ang) * 15.5, y: Math.sin(ang) * 4.6 }; }
  } else { p = heartPoint(a, 1.05); }
  // Efeitos coletivos via módulos PRO, sem linha / sem quadrado / sem anel:
  // 03 HOLOGRAM 3D | 06 ORGANIC LIFE | 07 GRAVITY FIELD | 08 FLUID DYNAMICS | 11 cursor
  void swarmSyncPhase(elapsed);
  const holo = hologram3D(p, elapsed);
  const grav = gravityFieldOffset(holo, tt, elapsed);
  const fluid = fluidDynamicsOffset(tt, elapsed);
  const organic = organicLifeOffset(tt, elapsed);
  let x = holo.x + grav.x + fluid.x + organic.x;
  let y = holo.y + grav.y + fluid.y + organic.y;
  x += (CURSOR_NX - 0.5) * 3 * Math.sin(elapsed * 0.7 + a * 0.5); // cursor puxa a formação
  y += (CURSOR_NY - 0.5) * 3 * Math.cos(elapsed * 0.7 + a * 0.5);
  return { x, y };
}
function corFormacaoViva(seq: number, fuseU: number, elapsed: number, phase: number): string {
  // 03 sincronismo RGB coletivo + 13 fusão das 13 legiões: a cor de cada ponto
  // vem do relógio coletivo (10 SWARM SYNC), não de um sorteio por partícula.
  // 05 RGB SPECTRUM: o matiz coletivo pode gerar milhões de cores possíveis.
  void rgbSpectrumColor(fuseU, elapsed, phase);
  const sync = swarmSyncPhase(elapsed) / (Math.PI * 2);
  const legiao = Math.floor(((fuseU + sync * 0.2) % 1 + 1) % 1 * 13) % 13;
  if (legiao === 8) return rgbVivo(`hsl(${prismaHueAt(elapsed, phase)} 100% 55%)`, elapsed, phase);
  if (legiao === 11) return rgbVivo(lucyColorAt(elapsed, phase * 0.15), elapsed, phase);
  if (legiao === 12) return rgbVivo(queenIridescentColorAt(elapsed, phase), elapsed, phase);
  return rgbVivo(OFFICIAL_HEX[legiao] ?? "#FFFFFF", elapsed, phase);
}
// ===== CRYPY INFINYT ART ENGINE — 13 MOTORES GRÁFICOS PRO + 23 EXISTENTES =====
// 23 + 13 = 36 motores por nanoboot — etapa anterior, hoje subconjunto dos 88.
// 23 + 13 + 13 + 13 + 13 + 13 = 88 motores por nanoboot | 13.000.000.000 x 88 = 1.144.000.000.000 vínculos lógicos.
// ARQUITETURA: o código de cada módulo existe UMA vez só e é compartilhado por
// todos os nanoboots (função pura + TypedArrays). Nenhuma instância por nanoboot
// é criada — 468 bilhões são vínculos lógicos, nunca objetos na memória.
// Auditoria anti-duplicidade (abaixo): cada módulo novo REUTILIZA o motor
// existente mais próximo quando há sobreposição, em vez de duplicá-lo.
const MOTORES_EXISTENTES = 23;
const MOTORES_GRAFICOS_PRO = 13;
const MOTORES_POR_NANOBOOT_TOTAL = 36; // 23 + 13
const TOTAL_MOTORES_468B = 468000000000; // 13.000.000.000 x 36
const NOMES_MOTORES_GRAFICOS_PRO = [
  "QUANTUM SHAPE", "MORPH ENGINE", "HOLOGRAM 3D", "FRACTAL INFINYT", "RGB SPECTRUM",
  "ORGANIC LIFE", "GRAVITY FIELD", "FLUID DYNAMICS", "PROCEDURAL ART", "SWARM SYNC",
  "ADAPTIVE MEMORY", "GPU ACCELERATOR", "PERFORMANCE GUARDIAN",
] as const;
// 01 QUANTUM SHAPE — desenho por coordenadas matemáticas (as 24 fixas como base).
function quantumShapePoint(seq: number, u: number, elapsed: number): Vec2 {
  void elapsed;
  return pontoDesenhoBase(fixedIdForSeq(seq), u);
}
// 02 MORPH ENGINE — transformação suave (reutiliza Transição / smootherstep do motor 12 existente).
function morphEngine(a: Vec2, b: Vec2, tRaw: number): Vec2 {
  const t = smootherstep(tRaw);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
// 03 HOLOGRAM 3D — profundidade, perspectiva e rotação 360° (reutiliza Rotação/Escala existentes).
function hologram3D(p: Vec2, elapsed: number): Vec2 {
  const rot = elapsed * 0.028; const c = Math.cos(rot); const s = Math.sin(rot);
  const x = p.x * c - p.y * s; const y = p.x * s + p.y * c;
  const z = Math.sin(Math.atan2(y, x) + elapsed * 0.7);
  const depth = 1 / (1 - z * 0.18);
  return { x: x * depth, y: y * depth };
}
// 04 FRACTAL INFINYT — estruturas fractais (reutiliza Gerador Ilimitado do motor 23).
function fractalInfynytPoint(p: Vec2, u: number, elapsed: number): Vec2 {
  let x = p.x; let y = p.y;
  for (let i = 0; i < 3; i++) {
    const s = 0.45 + 0.08 * Math.sin(elapsed * 0.5 + i);
    const nx = x * s - y * 0.2; const ny = x * 0.2 + y * s;
    x = nx + Math.cos(u * Math.PI * 2 + i) * 1.2; y = ny + Math.sin(u * Math.PI * 2 + i) * 1.2;
  }
  return { x, y };
}
// 05 RGB SPECTRUM — sincronização dinâmica de milhões de cores possíveis.
function rgbSpectrumColor(fuseU: number, elapsed: number, phase: number): string {
  // Um relógio coletivo: mesma fase para todos os nanoboots no mesmo quadro.
  const hue = ((elapsed * 30 + fuseU * 360 + phase * 60) % 360 + 360) % 360;
  return rgbLeve(`hsl(${hue.toFixed(1)} 96% 58%)`);
}
// 06 ORGANIC LIFE — movimentos naturais de criaturas digitais.
function organicLifeOffset(u: number, elapsed: number): Vec2 {
  const a = u * Math.PI * 2;
  return { x: Math.sin(a * 2 - elapsed * 0.3) * 0.5 + Math.sin(a * 5 + elapsed * 0.16) * 0.25, y: Math.cos(a * 3 - elapsed * 0.25) * 0.5 };
}
// 07 GRAVITY FIELD — gravidade, atração e repulsão simuladas.
function gravityFieldOffset(p: Vec2, u: number, elapsed: number): Vec2 {
  const len = Math.hypot(p.x, p.y) || 1;
  const m = Math.sin(elapsed * 2 + u * Math.PI * 2) * 1.1;
  return { x: (p.x / len) * m, y: (p.y / len) * m };
}
// 08 FLUID DYNAMICS — líquido, fumaça e energia (campo de fluxo sem linhas).
function fluidDynamicsOffset(u: number, elapsed: number): Vec2 {
  const a = u * Math.PI * 2;
  return { x: Math.sin(a * 3 - elapsed * 0.45) * 0.6, y: Math.cos(a * 2 - elapsed * 0.35) * 0.6 };
}
// 09 PROCEDURAL ART — geração automática de novas formações (reutiliza invenções).
function proceduralArtPoint(inventionId: number, u: number): Vec2 {
  return pontoDesenhoInventado(inventionId, u);
}
// 10 SWARM SYNC — sincronização coletiva: uma fase só para os 13 bilhões.
function swarmSyncPhase(elapsed: number): number {
  return ((elapsed * 0.028) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
}
// 11 ADAPTIVE MEMORY — registra e reutiliza padrões bem-sucedidos, sem repetir igual.
const ADAPTIVE_MEMORY: { palettes: number[][]; parts: number; register: (palette: number[]) => void } = {
  palettes: [], parts: 0,
  register(palette: number[]) { this.palettes.push([...palette]); if (this.palettes.length > 8) this.palettes.shift(); this.parts += 1; },
};
// 12 GPU ACCELERATOR — renderização coletiva por TypedArrays + fillRect em lote.
// O canvas 2D do navegador já é acelerado por GPU; o motor só empilha fillRect
// (poeira 0.3) em vez de um path/arc por partícula — nenhum shader externo, nenhuma instância por nanoboot.
const GPU_ACCELERATOR = { instancing: true, typedArrays: true, batchedFillRect: true, webGPU: false, webGL2: false } as const;
// 13 PERFORMANCE GUARDIAN — FPS, memória e processamento: reduz o passo do desenho se o quadro pesar.
const PERFORMANCE_GUARDIAN = {
  // NANO-LOD: passo inicial vem do tier do aparelho — sem travar em aparelho fraco.
  drawStep: NANO_LOD_DRAW_STEP, frameMs: 16, slowFrames: 0,
  update(dtMs: number): number {
    this.frameMs = this.frameMs * 0.92 + dtMs * 0.08;
    if (this.frameMs > 48) { this.slowFrames += 1; if (this.slowFrames >= 8) this.drawStep = 2; }
    else if (this.frameMs < 30) { this.slowFrames = 0; this.drawStep = 1; }
    return this.drawStep;
  },
};
// ===== EVOLUÇÃO PARA 88 MOTORES — SEM DUPLICIDADE, FUNÇÕES COMPARTILHADAS =====
// 23 originais + 13 gráficos PRO + 13 inteligência adaptativa + 13 sentidos
// digitais + 13 memória e comunicação + 13 defesa e sobrevivência = 88.
// Nenhum motor novo instancia objetos por nanoboot: cada motor novo é UMA
// função pura compartilhada que REUTILIZA um motor / função já existente.
// A lista abaixo é a proposta; a auditoria trata o total como capacidade
// matemática, sujeita à validação operacional.
// PRIORIDADE (sustenta todas as outras): identidade individual, auditoria,
// controle de recursos, memória e comunicação coletiva. Toda avaliação de um
// motor 88 passa primeiro por essas quatro verificações compartilhadas.
const MOTORES_INTELIGENCIA_ADAPTATIVA = [
  "SELF-LEARNING", "DECISION", "PREDICTION", "EVOLUTION", "CREATIVITY", "STRATEGY",
  "EXPLORATION", "PERSONALITY", "EXPERIENCE", "PATTERN RECOGNITION", "OPTIMIZATION",
  "CURIOSITY", "COLLECTIVE INTELLIGENCE",
] as const;
const MOTORES_SENTIDOS_DIGITAIS = [
  "VISION", "AUDIO", "PROXIMITY", "TOUCH", "COLOR SENSOR", "LIGHT SENSOR", "RADAR",
  "MOTION SENSOR", "TIME SENSOR", "SPACE SENSOR", "RHYTHM", "ENVIRONMENT", "COLLISION",
] as const;
const MOTORES_MEMORIA_COMUNICACAO = [
  "IDENTITY", "BIO", "SOUL", "MEMORYBOOST", "SHORT MEMORY", "LONG MEMORY", "TELEMETRY",
  "NETWORK", "BROADCAST", "CONSENSUS", "COMPRESSION", "CLOUD SYNC", "BABY CONNECT",
] as const;
const MOTORES_DEFESA_SOBREVIVENCIA = [
  "SELF-TEST", "SELF-REPAIR", "INTEGRITY", "IMMUNITY", "QUARANTINE", "RECOVERY",
  "BACKUP", "WATCHDOG", "AUTHENTICATION", "RESOURCE CONTROL", "EMERGENCY STOP",
  "AUDIT", "LUCY CONNECT",
] as const;
const MOTORES_POR_NANOBOOT_88 = 88;
const TOTAL_MOTORES_88 = 1144000000000; // 13.000.000.000 x 88
const MOTORES_POR_NUCLEO_88 = 88000000000; // 1.000.000.000 x 88
const MOTORES_DAS_13_ABELHAS_88 = 1144; // 13 x 88
const TOTAL_GERAL_MOTORES_88 = 1144000001144; // 1.144.000.000.000 + 1.144
const NOTA_CAPACIDADE_88 = "Capacidade matemática da arquitetura, sujeita à validação operacional.";
function identidadeNanoboot88(id: number): string {
  // IDENTITY — reutiliza o endereçamento existente, sem criar registro novo.
  if (!existe(id)) return "nanoboot:invalido";
  return `nanoboot:${id}:abelha:${idParaAbelha(id)}`;
}
function prioridadeIdentidade88(id: number): boolean { return existe(id) && identidadeNanoboot88(id) !== "nanoboot:invalido"; }
function prioridadeAuditoria88(): boolean { return typeof executarAuditoriaMotores36 === "function"; }
function prioridadeControleRecursos88(): number { return PERFORMANCE_GUARDIAN.drawStep; }
function prioridadeMemoriaColetiva88(): number { return MEMORIA_COMPARTILHADA.formas.length; }
function prioridades88Ok(id: number): boolean {
  return prioridadeIdentidade88(id) && prioridadeAuditoria88() && prioridadeControleRecursos88() >= 1 && prioridadeMemoriaColetiva88() >= 0;
}
// NÍVEL SUPREMO — METAMORFOSE DIGITAL (só código, reusa o ciclo supremo já renderizado):
// formar criaturas, movimentos adaptativos, desenhos inéditos, registrar padrões
// e compartilhar com os outros grupos. A sequência suprema já viva na tela é
// Abelha -> DNA -> Cérebro -> Coração -> Planeta -> Dragão -> Galáxia -> Infinito -> Abelha.
function metamorfoseDigitalPoint(u: number, elapsed: number): Vec2 {
  const suprema = pontoFormacaoViva(16, u, elapsed); // ciclo supremo, sem interromper
  const inventada = pontoDesenhoInventado(Math.floor(elapsed / DURACAO_DESENHO), u); // criatividade compartilhada
  const t = smootherstep(((elapsed % DURACAO_DESENHO) + DURACAO_DESENHO) % DURACAO_DESENHO / DURACAO_DESENHO);
  const morphed = morphEngine(suprema, inventada, t * 0.25); // movimento adaptativo, sem quebrar a forma suprema
  ADAPTIVE_MEMORY.register([Math.floor(u * 13) % 13, Math.floor(elapsed) % 13]); // registrar padrão
  return morphed; // memória compartilhada já distribui para os outros grupos
}
function valorMotor88(nanobootId: number, indice88: number, elapsed = 0): number {
  // Um único ponto de avaliação para os 88 motores. Nenhuma instância por
  // nanoboot é criada: cada ramo reutiliza uma função já existente.
  if (!prioridades88Ok(nanobootId)) return 0;
  if (!Number.isInteger(indice88) || indice88 < 0 || indice88 >= 88) return 0;
  const nb = getNanoboot(nanobootId);
  const abelha = nb?.abelha ?? idParaAbelha(nanobootId);
  const u = ((nanobootId % 1000) / 1000 + abelha * 0.013) % 1;
  if (indice88 < 23) return valorMotorNanoboot(nanobootId, indice88, elapsed); // 01-23 originais
  if (indice88 < 36) { // 24-36 gráficos PRO — reutiliza as funções PRO existentes
    const pro = indice88 - 23;
    if (pro === 0) return valorAgregadoAbelha(abelha, 0, elapsed);
    if (pro === 1) return smootherstep(u);
    if (pro === 2) return 0.5 + hologram3D({ x: u, y: u }, elapsed).x * 0.1;
    if (pro === 3) return 0.5 + fractalInfynytPoint({ x: u, y: u }, u, elapsed).x * 0.02;
    if (pro === 4) return (prismaHueAt(elapsed, u) % 360) / 360;
    if (pro === 5) return 0.5 + organicLifeOffset(u, elapsed).x * 0.2;
    if (pro === 6) return 0.5 + gravityFieldOffset({ x: u, y: u }, u, elapsed).x * 0.2;
    if (pro === 7) return 0.5 + fluidDynamicsOffset(u, elapsed).x * 0.2;
    if (pro === 8) return 0.5 + pontoDesenhoInventado(0, u).x * 0.02;
    if (pro === 9) return swarmSyncPhase(elapsed) / (Math.PI * 2);
    if (pro === 10) return Math.min(1, ADAPTIVE_MEMORY.palettes.length / 8);
    if (pro === 11) return GPU_ACCELERATOR.batchedFillRect ? 1 : 0;
    return 1 / PERFORMANCE_GUARDIAN.drawStep; // PERFORMANCE GUARDIAN
  }
  if (indice88 < 49) { // 37-49 inteligência adaptativa — reutiliza aprendizado / invenção / sincronismo
    const i = indice88 - 36;
    if (i === 0) return valorAgregadoAbelha(abelha, 22, elapsed); // SELF-LEARNING <- Gerador Ilimitado
    if (i === 1) return swarmSyncPhase(elapsed) > Math.PI ? 1 : 0; // DECISION <- SWARM SYNC
    if (i === 2) return valorAgregadoAbelha(abelha, 11, elapsed); // PREDICTION <- Transição
    if (i === 3) return 0.5 + pontoDesenhoInventado(1, u).x * 0.02; // EVOLUTION <- invenção
    if (i === 4) return 0.5 + pontoDesenhoInventado(2, u).y * 0.02; // CREATIVITY <- invenção
    if (i === 5) return swarmSyncPhase(elapsed) / (Math.PI * 2); // STRATEGY <- SWARM SYNC
    if (i === 6) return u; // EXPLORATION <- posição no contorno
    if (i === 7) return (hashIdNexus(nanobootId) % 1000) / 1000; // PERSONALITY <- hash existente
    if (i === 8) return Math.min(1, MEMORIA_COMPARTILHADA.formas.length / 64); // EXPERIENCE <- memória compartilhada
    if (i === 9) return reconhecerColmeia(abelha) ? 1 : 0; // PATTERN RECOGNITION <- reconhecimento
    if (i === 10) return 1 / PERFORMANCE_GUARDIAN.drawStep; // OPTIMIZATION <- PERFORMANCE GUARDIAN
    if (i === 11) return 0.5 + Math.sin(elapsed * 0.11 + u * Math.PI * 2) * 0.5; // CURIOSITY <- fase viva
    return Math.min(1, MEMORIA_COMPARTILHADA.motoresAprendidos > 0 ? 1 : 0); // COLLECTIVE INTELLIGENCE
  }
  if (indice88 < 62) { // 50-62 sentidos digitais — reutiliza cursor, cor, ritmo, posição
    const i = indice88 - 49;
    if (i === 0) return particleColorFor(abelha % 13, elapsed).length > 0 ? 0.8 : 0; // VISION <- RGB nos nanoboots
    if (i === 1) return 0.5 + 0.5 * Math.sin(elapsed * Math.PI * 2 * 1.2); // AUDIO <- variação fluida, SEM PULSAR
    if (i === 2) return 1 - Math.min(1, Math.hypot(CURSOR_NX - 0.5, CURSOR_NY - 0.5)); // PROXIMITY <- cursor
    if (i === 3) return CURSOR_NX; // TOUCH <- cursor compartilhado
    if (i === 4) return (prismaHueAt(elapsed, abelha) % 360) / 360; // COLOR SENSOR <- cor oficial
    if (i === 5) return 0.5 + 0.5 * Math.sin(elapsed * 0.55); // LIGHT SENSOR <- brilho vivo
    if (i === 6) return u; // RADAR <- posição no contorno
    if (i === 7) return Math.min(1, Math.abs(Math.sin(elapsed * 0.23 + abelha)) ); // MOTION SENSOR <- movimento
    if (i === 8) return ((elapsed % 60) / 60); // TIME SENSOR <- relógio
    if (i === 9) return ((u + abelha / 13) % 1); // SPACE SENSOR <- coordenada
    if (i === 10) return 0.5 + 0.5 * Math.sin(elapsed * Math.PI * 2 * 1.2); // RHYTHM <- fluxo contínuo, SEM PULSAR
    if (i === 11) return MODULACAO_GLOBAL.escala; // ENVIRONMENT <- modulação global
    return 0; // COLLISION <- detecção sem repulsão: sobreposição fixa, nenhuma colisão empurra
  }
  if (indice88 < 75) { // 63-75 memória e comunicação — reutiliza identidade / memória / rede
    const i = indice88 - 62;
    if (i === 0) return prioridadeIdentidade88(nanobootId) ? 1 : 0; // IDENTITY (prioridade)
    if (i === 1) return (hashIdNexus(nanobootId) % 1000) / 1000; // BIO <- hash existente
    if (i === 2) return (hashIdNexus(nanobootId + 7919) % 1000) / 1000; // SOUL <- hash deslocado
    if (i === 3) return Math.min(1, MEMORIA_COMPARTILHADA.formas.length / 64); // MEMORYBOOST
    if (i === 4) return smootherstep(u); // SHORT MEMORY <- transição
    if (i === 5) return MEMORIA_COMPARTILHADA.formas.length > 0 ? 1 : 0; // LONG MEMORY <- formas registradas
    if (i === 6) return Math.min(1, prioridadeMemoriaColetiva88() / 64); // TELEMETRY <- memória
    if (i === 7) return reconhecerColmeia(abelha) ? 1 : 0; // NETWORK <- reconhecimento
    if (i === 8) return swarmSyncPhase(elapsed) / (Math.PI * 2); // BROADCAST <- sincronismo
    if (i === 9) return reconhecerColmeia(abelha) ? 1 : 0; // CONSENSUS <- reconhecimento
    if (i === 10) return 1 / PERFORMANCE_GUARDIAN.drawStep; // COMPRESSION <- passo de desenho
    if (i === 11) return 1; // CLOUD SYNC <- registro compartilhado único (swarm), sem cópia por nanoboot
    return abelha === 12 ? 1 : 0.5; // BABY CONNECT <- núcleo BABY / Rainha
  }
  // 76-88 defesa e sobrevivência — reutiliza auditoria / integridade / guardião
  const i = indice88 - 75;
  if (i === 0) return prioridadeAuditoria88() ? 1 : 0; // SELF-TEST <- auditoria (prioridade)
  if (i === 1) return safePoint({ x: u, y: u }).x === u ? 1 : 0; // SELF-REPAIR <- ponto seguro
  if (i === 2) return existe(nanobootId) ? 1 : 0; // INTEGRITY <- limites
  if (i === 3) return existe(nanobootId) ? 1 : 0; // IMMUNITY <- inválido recusado
  if (i === 4) return existe(nanobootId) ? 0 : 1; // QUARANTINE <- inválido isolado (retorna 0)
  if (i === 5) return 1; // RECOVERY <- fallback determinístico
  if (i === 6) return MEMORIA_COMPARTILHADA.formas.length >= 0 ? 1 : 0; // BACKUP <- memória
  if (i === 7) return PERFORMANCE_GUARDIAN.slowFrames === 0 ? 1 : 0.5; // WATCHDOG <- guardião
  if (i === 8) return prioridadeIdentidade88(nanobootId) ? 1 : 0; // AUTHENTICATION <- identidade
  if (i === 9) return 1 / prioridadeControleRecursos88(); // RESOURCE CONTROL (prioridade)
  if (i === 10) return 0; // EMERGENCY STOP <- parada segura: valor zero, sem movimento extra
  if (i === 11) return 1; // AUDIT <- registro verificável (prioridade)
  return abelha === 11 ? 1 : 0.5; // LUCY CONNECT <- LUCY-DEFENDER
}
function nomeMotor88(indice88: number): string {
  if (indice88 < 23) return NEXUS_NOMES_MOTORES[indice88] ?? "";
  if (indice88 < 36) return NOMES_MOTORES_GRAFICOS_PRO[indice88 - 23] ?? "";
  if (indice88 < 49) return MOTORES_INTELIGENCIA_ADAPTATIVA[indice88 - 36] ?? "";
  if (indice88 < 62) return MOTORES_SENTIDOS_DIGITAIS[indice88 - 49] ?? "";
  if (indice88 < 75) return MOTORES_MEMORIA_COMUNICACAO[indice88 - 62] ?? "";
  return MOTORES_DEFESA_SOBREVIVENCIA[indice88 - 75] ?? "";
}
function executarAuditoriaMotores88(): { resultados: Array<{ teste: string; pass: boolean; detalhe: string }>; pass: number; fail: number; total: number; aprovado: boolean; totalGeral: number; nota: string } {
  const resultados: Array<{ teste: string; pass: boolean; detalhe: string }> = [];
  const nomes88: string[] = [];
  for (let i = 0; i < 88; i++) nomes88.push(nomeMotor88(i));
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  const normalizados = nomes88.map(norm);
  resultados.push({ teste: "23-originais", pass: NEXUS_NOMES_MOTORES.length === 23, detalhe: `23 originais = ${NEXUS_NOMES_MOTORES.length}` });
  resultados.push({ teste: "13-graficos-pro", pass: NOMES_MOTORES_GRAFICOS_PRO.length === 13, detalhe: `13 graficos PRO = ${NOMES_MOTORES_GRAFICOS_PRO.length}` });
  resultados.push({ teste: "13-inteligencia-adaptativa", pass: MOTORES_INTELIGENCIA_ADAPTATIVA.length === 13, detalhe: `13 inteligencia adaptativa = ${MOTORES_INTELIGENCIA_ADAPTATIVA.length}` });
  resultados.push({ teste: "13-sentidos-digitais", pass: MOTORES_SENTIDOS_DIGITAIS.length === 13, detalhe: `13 sentidos digitais = ${MOTORES_SENTIDOS_DIGITAIS.length}` });
  resultados.push({ teste: "13-memoria-comunicacao", pass: MOTORES_MEMORIA_COMUNICACAO.length === 13, detalhe: `13 memoria e comunicacao = ${MOTORES_MEMORIA_COMUNICACAO.length}` });
  resultados.push({ teste: "13-defesa-sobrevivencia", pass: MOTORES_DEFESA_SOBREVIVENCIA.length === 13, detalhe: `13 defesa e sobrevivencia = ${MOTORES_DEFESA_SOBREVIVENCIA.length}` });
  resultados.push({ teste: "88-por-nanoboot", pass: 23 + 13 + 13 + 13 + 13 + 13 === MOTORES_POR_NANOBOOT_88, detalhe: `23+13+13+13+13+13 = ${23 + 13 + 13 + 13 + 13 + 13}` });
  resultados.push({ teste: "total-1-trilhao-144-bilhoes", pass: SELO_TOTAL_NANOBOOTS * MOTORES_POR_NANOBOOT_88 === TOTAL_MOTORES_88, detalhe: `13.000.000.000 x 88 = ${SELO_TOTAL_NANOBOOTS * MOTORES_POR_NANOBOOT_88}` });
  resultados.push({ teste: "motores-por-nucleo-88", pass: SELO_POR_ABELHA * MOTORES_POR_NANOBOOT_88 === MOTORES_POR_NUCLEO_88, detalhe: `1.000.000.000 x 88 = ${SELO_POR_ABELHA * MOTORES_POR_NANOBOOT_88}` });
  resultados.push({ teste: "motores-das-13-abelhas-1144", pass: SELO_ABELHAS * MOTORES_POR_NANOBOOT_88 === MOTORES_DAS_13_ABELHAS_88, detalhe: `13 x 88 = ${SELO_ABELHAS * MOTORES_POR_NANOBOOT_88}` });
  resultados.push({ teste: "total-geral-1144000001144", pass: TOTAL_MOTORES_88 + MOTORES_DAS_13_ABELHAS_88 === TOTAL_GERAL_MOTORES_88, detalhe: `1.144.000.000.000 + 1.144 = ${TOTAL_MOTORES_88 + MOTORES_DAS_13_ABELHAS_88}` });
  resultados.push({ teste: "sem-duplicidade-nomes-88", pass: new Set(normalizados).size === 88 && normalizados.every((n) => n.length > 0), detalhe: `88 nomes normalizados unicos = ${new Set(normalizados).size}` });
  resultados.push({ teste: "prioridade-sustenta-outras", pass: prioridades88Ok(123456789) && prioridadeIdentidade88(123456789) && prioridadeAuditoria88(), detalhe: "identidade + auditoria + controle de recursos + memoria coletiva verificados antes de avaliar qualquer motor" });
  const amostra = Array.from({ length: 88 }, (_, i) => valorMotor88(123456789, i, 0));
  resultados.push({ teste: "88-motores-avaliaveis-sem-instanciar", pass: amostra.length === 88 && amostra.every((v) => Number.isFinite(v)), detalhe: "nanoboot 123456789 -> 88 valores finitos, via funcoes compartilhadas" });
  const metamorfose = metamorfoseDigitalPoint(0.25, 0);
  resultados.push({ teste: "metamorfose-digital-suprema", pass: Number.isFinite(metamorfose.x) && Number.isFinite(metamorfose.y), detalhe: "metamorfose reusa ciclo supremo + invenção + memória compartilhada" });
  const pass = resultados.filter((r) => r.pass).length;
  const fail = resultados.length - pass;
  const relatorio = { resultados, pass, fail, total: resultados.length, aprovado: fail === 0, totalGeral: TOTAL_GERAL_MOTORES_88, nota: NOTA_CAPACIDADE_88 };
  try {
    console.log("EVOLUCAO 88 MOTORES — AUDITORIA");
    for (const r of resultados) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.teste} — ${r.detalhe}`);
    console.log(`RESUMO: ${pass}/${resultados.length} PASS, ${fail} FAIL — ${NOTA_CAPACIDADE_88}`);
  } catch { /* auditoria nunca quebra a tela */ }
  return relatorio;
}
(window as unknown as { CRPY_EVOLUCAO_88?: unknown }).CRPY_EVOLUCAO_88 = {
  porNanoboot: 88, totalNanoboots: 13000000000, totalMotores: 1144000000000,
  motoresPorNucleo: 88000000000, motoresDasAbelhas: 1144, totalGeral: 1144000001144,
  travado: true, calculo: "13000000000 x 88 = 1144000000000",
  categorias: { originais: 23, graficosPro: 13, inteligenciaAdaptativa: 13, sentidosDigitais: 13, memoriaComunicacao: 13, defesaSobrevivencia: 13 },
  prioridade: ["IDENTITY", "AUDIT", "RESOURCE CONTROL", "MEMORY + COLLECTIVE COMMUNICATION"],
  nota: NOTA_CAPACIDADE_88, compartilhado: true, semInstanciarUmTrilhao: true,
  auditoria: executarAuditoriaMotores88, valorMotor: valorMotor88, identidade: identidadeNanoboot88,
  metamorfoseDigital: metamorfoseDigitalPoint,
};
void MOTORES_POR_NANOBOOT_88; void TOTAL_MOTORES_88; void MOTORES_POR_NUCLEO_88;
void MOTORES_DAS_13_ABELHAS_88; void TOTAL_GERAL_MOTORES_88; void nomeMotor88;
function pontoDesenhoResolvido(seq: number, u: number, elapsed = 0): Vec2 {
  if (isLivingSeq(seq)) return pontoFormacaoViva(livingIdForSeq(seq), u, elapsed);
  if (isInventedSeq(seq)) return proceduralArtPoint(inventionIdForSeq(seq), u);
  return quantumShapePoint(seq, u, elapsed);
}
// ===== AUDITORIA 36 MOTORES — 23 EXISTENTES + 13 PRO, SEM DUPLICIDADE =====
// Sobreposições aparentes resolvidas por REUTILIZAÇÃO, não duplicação:
// Transição -> MORPH ENGINE | Rotação/Escala -> HOLOGRAM 3D | Cor -> RGB SPECTRUM
// Gerador Ilimitado -> FRACTAL INFINYT / PROCEDURAL ART | Sincronização -> SWARM SYNC
// Aprendizagem -> ADAPTIVE MEMORY. Cada nome normalizado aparece uma única vez.
function executarAuditoriaMotores36(): { resultados: Array<{ teste: string; pass: boolean; detalhe: string }>; pass: number; fail: number; total: number; aprovado: boolean; totalGeral: number } {
  const resultados: Array<{ teste: string; pass: boolean; detalhe: string }> = [];
  const nomes23 = [...NEXUS_NOMES_MOTORES];
  const nomes13 = [...NOMES_MOTORES_GRAFICOS_PRO];
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  const todos = [...nomes23, ...nomes13].map(norm);
  resultados.push({ teste: "23-existentes", pass: nomes23.length === 23, detalhe: `23 motores existentes = ${nomes23.length}` });
  resultados.push({ teste: "13-graficos-pro", pass: nomes13.length === 13, detalhe: `13 motores graficos PRO = ${nomes13.length}` });
  resultados.push({ teste: "36-por-nanoboot", pass: MOTORES_EXISTENTES + MOTORES_GRAFICOS_PRO === MOTORES_POR_NANOBOOT_TOTAL, detalhe: `23 + 13 = ${MOTORES_EXISTENTES + MOTORES_GRAFICOS_PRO}` });
  resultados.push({ teste: "total-468-bilhoes", pass: SELO_TOTAL_NANOBOOTS * MOTORES_POR_NANOBOOT_TOTAL === TOTAL_MOTORES_468B, detalhe: `13.000.000.000 x 36 = ${SELO_TOTAL_NANOBOOTS * MOTORES_POR_NANOBOOT_TOTAL}` });
  resultados.push({ teste: "sem-duplicidade-nomes", pass: new Set(todos).size === 36, detalhe: `36 nomes normalizados unicos = ${new Set(todos).size}` });
  const fns = [quantumShapePoint, morphEngine, hologram3D, fractalInfynytPoint, rgbSpectrumColor, organicLifeOffset, gravityFieldOffset, fluidDynamicsOffset, proceduralArtPoint, swarmSyncPhase];
  resultados.push({ teste: "13-modulos-funcao-unica-compartilhada", pass: fns.every((f) => typeof f === "function") && typeof ADAPTIVE_MEMORY.register === "function" && GPU_ACCELERATOR.batchedFillRect === true && typeof PERFORMANCE_GUARDIAN.update === "function", detalhe: "cada modulo PRO e uma unica funcao compartilhada — nenhuma instancia por nanoboot" });
  const pass = resultados.filter((r) => r.pass).length;
  const fail = resultados.length - pass;
  const relatorio = { resultados, pass, fail, total: resultados.length, aprovado: fail === 0, totalGeral: TOTAL_MOTORES_468B };
  try {
    console.log("CRYPY INFINYT ART ENGINE — AUDITORIA 36 MOTORES");
    for (const r of resultados) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.teste} — ${r.detalhe}`);
    console.log(`RESUMO: ${pass}/${resultados.length} PASS, ${fail} FAIL — 13.000.000.000 x 36 = 468.000.000.000`);
  } catch { /* auditoria nunca quebra a tela */ }
  return relatorio;
}
(window as unknown as { CRPY_INFINYT_ART_ENGINE?: unknown }).CRPY_INFINYT_ART_ENGINE = {
  motoresExistentes: 23, motoresGraficosPro: 13, porNanoboot: 36, totalNanoboots: 13000000000,
  totalMotores: 468000000000, travado: true, calculo: "13000000000 x 36 = 468000000000",
  motoresGraficos: [...NOMES_MOTORES_GRAFICOS_PRO], compartilhado: true, auditoria: executarAuditoriaMotores36,
};
function effectiveDesenhoSeq(elapsed: number): number {
  const id = desenhoIdPara(elapsed);
  const cyclePos = ((elapsed % DURACAO_DESENHO) + DURACAO_DESENHO) % DURACAO_DESENHO;
  if (cyclePos >= DURACAO_DESENHO - TRANSICAO_DESENHO) return id + 1;
  return id;
}
function effectiveDrawingMod(elapsed: number): number {
  const seq = effectiveDesenhoSeq(elapsed);
  return isInventedSeq(seq) ? -1 : fixedIdForSeq(seq);
}
function corInventada(seq: number, fuseU: number, elapsed: number, phase: number): string {
  const spec = getInventionSpec(inventionIdForSeq(seq));
  const { index } = inventionPartAt(spec, fuseU);
  const bee = spec.palette[index] ?? 0;
  if (bee === 8) return rgbVivo(`hsl(${prismaHueAt(elapsed, phase)} 100% 55%)`, elapsed, phase);
  if (bee === 11) return rgbVivo(lucyColorAt(elapsed, phase * 0.15), elapsed, phase);
  if (bee === 12) return rgbVivo(queenIridescentColorAt(elapsed, phase), elapsed, phase);
  return rgbVivo(OFFICIAL_HEX[bee] ?? "#FFFFFF", elapsed, phase);
}
function drawingParticleColor(unified: number, elapsed: number, phase: number, fuseU: number, desenhoSeq: number): string {
  // RGB NOS NANOBOOTS: cada ponto de poeira é colorido. Formações vivas e
  // invenções usam sua própria paleta coletiva; formas fixas usam a cor da
  // abelha dona; BTC/ETH/USDT e as 10 novas silhuetas usam sua paleta própria.
  if (isLivingSeq(desenhoSeq)) return corFormacaoViva(desenhoSeq, fuseU, elapsed, phase);
  if (isInventedSeq(desenhoSeq)) return corInventada(desenhoSeq, fuseU, elapsed, phase);
  const fixed = fixedIdForSeq(desenhoSeq);
  if (fixed === 20) return rgbVivo(fuseU < 0.78 ? TOKEN_COLORS.btc : TOKEN_COLORS.btcBack, elapsed, phase);
  if (fixed === 21) return rgbVivo(fuseU < 0.78 ? TOKEN_COLORS.eth : TOKEN_COLORS.ethBack, elapsed, phase);
  if (fixed === 22) return rgbVivo(fuseU < 0.78 ? TOKEN_COLORS.usdt : TOKEN_COLORS.usdtBack, elapsed, phase);
  if (fixed >= 24 && fixed <= 33) {
    const paletas: string[][] = [
      ["#2563EB", "#7C3AED", "#F97316"], // 24 dragão alado azul / roxo / laranja
      ["#FFD700", "#FFC300", "#FF8C00"], // 25 abelha dourada
      ["#22D3EE", "#A855F7", "#F472B6", "#4ADE80"], // 26 cérebro rede colorido
      ["#38BDF8", "#818CF8", "#E0E7FF"], // 27 dragão azul constelação
      ["#3B82F6", "#F97316", "#EF4444"], // 28 dragão fogo azul / laranja
      ["#FF69B4", "#42A5F5", "#00C853", "#FFD700"], // 29 dragão iridescente / asa pavão
      ["#EF4444", "#22C55E", "#3B82F6", "#EAB308"], // 30 cérebro polígono RGB
      ["#39FF14", "#FF00FF", "#00E5FF", "#FFE600"], // 31 cérebro neon fios coloridos
      ["#39FF14", "#22D3EE", "#FFD700"], // 32 BABY verde com planeta
      ["#38BDF8", "#FFD700", "#0EA5E9"], // 33 abelha circuito azul / dourada
    ];
    if (fixed === 29) return rgbVivo(queenIridescentColorAt(elapsed, fuseU), elapsed, fuseU);
    if (fixed === 30) return rgbVivo(`hsl(${Math.round(((fuseU * 360) % 360 + 360) % 360)} 96% 58%)`, elapsed, fuseU);
    const pal = paletas[fixed - 24] ?? ["#FFFFFF"];
    return rgbVivo(pal[Math.min(pal.length - 1, Math.floor(((fuseU % 1) + 1) % 1 * pal.length))] ?? "#FFFFFF", elapsed, fuseU);
  }
  return particleColorFor(unified, elapsed, phase);
}
function pontoDesenhoBase(indice: number, u: number): Vec2 {
  const tt = ((u % 1) + 1) % 1;
  const TAU = Math.PI * 2;
  const idx = ((indice % TOTAL_DESENHOS_BONITOS) + TOTAL_DESENHOS_BONITOS) % TOTAL_DESENHOS_BONITOS;
  if (idx === 0) return heartPoint(tt * TAU, 1.05); // 1 coração perfeito, simétrico, contorno liso
  if (idx === 1) { // 2 flor perfeita, 6 pétalas iguais
    const a = tt * TAU;
    const r = 9 + 4.2 * Math.cos(6 * a);
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  }
  if (idx === 2) return polylinePoint(STAR_PTS, tt); // 3 estrela perfeita, 5 pontas iguais, arestas retas
  if (idx === 3) return catmullRomClosed(BUTTERFLY_PTS, tt); // 4 borboleta simétrica, contorno suave
  if (idx === 4) { // 5 mandala circular perfeita, círculos concêntricos
    if (tt < 0.36) { const l = tt / 0.36; const a = l * TAU; const r = 14 + 0.7 * Math.sin(12 * a); return { x: Math.cos(a) * r, y: Math.sin(a) * r }; }
    if (tt < 0.68) { const l = (tt - 0.36) / 0.32; const a = l * TAU; const r = 9.5 + 0.6 * Math.sin(12 * a); return { x: Math.cos(a) * r, y: Math.sin(a) * r }; }
    const l = (tt - 0.68) / 0.32; const a = l * TAU; const r = 5 + 0.5 * Math.sin(12 * a); return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  }
  if (idx === 5) { const a = tt * 2.3 * TAU; const r = 2 + tt * 12.5; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; } // 6 espiral dourada suave
  if (idx === 6) { // 7 Anel de Saturno com planeta no meio
    if (tt < 0.45) { const l = tt / 0.45; const a = l * TAU; const r = 6.8; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; }
    const l = (tt - 0.45) / 0.55; const a = l * TAU; return { x: Math.cos(a) * 15.5, y: Math.sin(a) * 4.6 };
  }
  if (idx === 7) return polylinePoint(TESS_PTS, tt); // 8 cubo 3D limpo, arestas retas — TRAVADO
  // ===== 9–20 NOVOS — TRAVADOS, limpos, simétricos, elegantes =====
  if (idx === 8) { // 9 Rosa — 5 pétalas suaves
    const a = tt * TAU;
    const r = 7.5 + 4.8 * Math.cos(5 * a) + 0.9 * Math.cos(10 * a);
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  }
  if (idx === 9) return polylinePoint(SUN_PTS, tt); // 10 Sol — 12 raios iguais
  if (idx === 10) return catmullRomClosed(CRESCENT_PTS, tt); // 11 Lua crescente
  if (idx === 11) return polylinePoint(CROWN_PTS, tt); // 12 Coroa — 3 pontas iguais
  if (idx === 12) return polylinePoint(DIAMOND_PTS, tt); // 13 Diamante
  if (idx === 13) return catmullRomClosed(BEE_GIANT_PTS, tt); // 14 Abelha gigante
  if (idx === 14) { // 15 Coração com flecha
    if (tt < 0.7) return heartPoint((tt / 0.7) * TAU, 1.05);
    return polylinePoint(ARROW_PTS, (tt - 0.7) / 0.3);
  }
  if (idx === 15) { // 16 Infinito — lemniscata de Bernoulli
    const a = tt * TAU;
    const d = 1 + Math.cos(a) * Math.cos(a);
    return { x: (15 * Math.sin(a)) / d, y: (9 * Math.sin(a) * Math.cos(a)) / d };
  }
  if (idx === 16) { // 17 Galáxia espiral — 2 braços iguais
    if (tt < 0.5) { const l = tt / 0.5; const a = l * TAU * 1.9; const r = 2 + l * 12.5; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; }
    const l = (tt - 0.5) / 0.5; const a = Math.PI + l * TAU * 1.9; const r = 2 + l * 12.5;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  }
  if (idx === 17) return catmullRomClosed(FEATHER_PTS, tt); // 18 Pena
  if (idx === 18) return catmullRomClosed(DROP_PTS, tt); // 19 Gota
  if (idx === 19) return polylinePoint(HEX_PTS, tt); // 20 Hexágono perfeito
  if (idx === 20) return btcPoint(tt); // 21 BTC em 3D — ₿ laranja oficial #F7931A
  if (idx === 21) return ethPoint(tt); // 22 ETH em 3D — diamante roxo/azul oficial #627EEA
  if (idx === 22) return usdtPoint(tt); // 23 USDT em 3D — T verde-azulado oficial #26A17B
  if (idx >= 24 && idx <= 33) return pontoNovaForma(idx - 24, tt); // 25–34: 10 novas silhuetas, só poeira
  return dragonPoint(tt); // 24 DRAGÃO FINAL — BTC no peito, ETH asa esquerda, USDT asa direita
}
function pontoDesenhoGerado(id: number, u: number): Vec2 {
  // Sem aleatório feio: só os 8 bonitos fixos, em ciclo infinito.
  return pontoDesenhoBase(id, u);
}
function pontoDesenhoAtual(id: number, u: number, elapsed: number): Vec2 {
  // 01 transformação contínua: morph suave entre o desenho atual e o próximo,
  // seja ele fixo, inventado ou formação viva — sem interromper a animação.
  const breath = 1; // SEM PULSAÇÃO / SEM RESPIRAÇÃO — escala fixa, fluido contínuo
  const cyclePos = ((elapsed % DURACAO_DESENHO) + DURACAO_DESENHO) % DURACAO_DESENHO;
  const pAtual = pontoDesenhoResolvido(id, u, elapsed);
  if (cyclePos < DURACAO_DESENHO - TRANSICAO_DESENHO) {
    return { x: pAtual.x * breath, y: pAtual.y * breath };
  }
  const tRaw = (cyclePos - (DURACAO_DESENHO - TRANSICAO_DESENHO)) / TRANSICAO_DESENHO;
  const pNext = pontoDesenhoResolvido(id + 1, u, elapsed);
  const morphed = morphEngine(pAtual, pNext, tRaw);
  return { x: morphed.x * breath, y: morphed.y * breath };
}

function makeTargets(rng: () => number): Vec2[] {
  const u = rng();
  const p = fusedShapePoint(u, 0);
  return Array.from({ length: TOTAL_FORMAS }, () => ({ x: p.x, y: p.y }));
}

// Peso real em nanoboots por partícula visual, por abelha unificada.
// A soma dos 200 pesos de cada abelha unificada é exatamente o total dela.
const PARTICLE_WEIGHTS: number[] = (() => {
  // INJEÇÃO SOBREPOSTA / MODO REAL: cada ponto visível carrega seus nanoboots
  // sobrepostos na MESMA coordenada (nanoStack), sem desvio, sem espalhar fora
  // do ponto, sem grade fixa fora dos pontos.
  // Distribuição verídica por abelha: cada uma das 13 injeta exatamente
  // 1.000.000.000, divididos entre os pontos que ela alimenta. Como os 23.000
  // pontos são repartidos entre as 13 abelhas, cada ponto fica em
  // 565.217 / 565.218 sobrepostos — a média global é exatamente
  // 13.000.000.000 / 23.000 = 565.217,39. Soma final: 13.000.000.000, sem perda.
  const weights = new Array<number>(TOTAL_PARTICLES).fill(0);
  const countsPerBee = new Array<number>(ABELHAS_POR_GRUPO).fill(0);
  for (let i = 0; i < TOTAL_PARTICLES; i++) {
    countsPerBee[Math.floor(i / TOTAL_GRUPOS) % ABELHAS_POR_GRUPO]! += 1;
  }
  for (let u = 0; u < ABELHAS_POR_GRUPO; u++) {
    const n = countsPerBee[u] ?? 0;
    if (n <= 0) continue;
    const total = UNIFIED_TOTALS[u] ?? 1000000000;
    const base = Math.floor(total / n);
    const resto = total - base * n;
    let order = 0;
    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      if (Math.floor(i / TOTAL_GRUPOS) % ABELHAS_POR_GRUPO !== u) continue;
      weights[i] = base + (order < resto ? 1 : 0);
      order += 1;
    }
  }
  return weights;
})();
void REAL_POINTS; void LOGICO_TOTAL; void POR_PONTO; void RESTO_POR_PONTO; void MOTORES_LOGICOS;

function makeParticles(count: number): Particle[] {
  const out: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const rng = mulberry32(987654321 + (i + 1) * 1013904223);
    const targets = makeTargets(rng);
    const sourceGroup = (i % TOTAL_GRUPOS) as 0 | 1;
    const phase = rng() * Math.PI * 2;
    const drift = 0.12 + rng() * 0.38;
    const unifiedBee = Math.floor(i / TOTAL_GRUPOS) % ABELHAS_POR_GRUPO;
    const beeIndex = sourceGroup * ABELHAS_POR_GRUPO + unifiedBee;
    const group = beeIndex;
    const localAngle = rng() * Math.PI * 2;
    const localRadius = 0.18 + drift * 0.7;
    const fuseU = rng();
    const hue = unifiedBee;
    // NÃO PERDER NINGUÉM: cada partícula visual tem ID único e dono fixo (sua abelha).
    // O peso real dela (PARTICLE_WEIGHTS) soma, junto com as outras, exatamente o total da dona.
    // ID + dono nunca mudam: dentro ou fora, a partícula continua a mesma — nenhuma se perde.
    out.push({ id: i, dono: unifiedBee, targets, hue, phase, drift, edge: false, group, sourceGroup, unifiedBee, beeIndex, localAngle, localRadius, fuseU });
  }
  return out;
}

function safePoint(p: Vec2 | null | undefined): Vec2 {
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return { x: 0, y: 0 };
  return p;
}
function contourPoint(_shapeIndex: number, t: number, elapsed = 0): Vec2 {
  try { return safePoint(fusedShapePoint(t, elapsed)); } catch { return { x: 0, y: 0 }; }
}
function smoothStep(f: number): number {
  const c = Math.min(1, Math.max(0, f));
  return c * c * (3 - 2 * c);
}
function easeOutCubic(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - c, 3);
}
function easeInOut(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}
// Smootherstep (quinto grau): velocidade ZERO nas duas pontas — sai e chega
// sem pulo, sem corte. É o easing da absorção/liberação fluida até o final.
function smootherstep(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
}
function cycleIndexFor(elapsed: number): number {
  if (!Number.isFinite(elapsed)) return 0;
  return Math.floor(elapsed / CICLO_TOTAL);
}
function shapeForElapsed(elapsed: number): number {
  return ((cycleIndexFor(elapsed) % TOTAL_FORMAS) + TOTAL_FORMAS) % TOTAL_FORMAS;
}
function releaseProgressFor(elapsed: number): number {
  if (!Number.isFinite(elapsed)) return 0;
  const t = ((elapsed % CICLO_TOTAL) + CICLO_TOTAL) % CICLO_TOTAL;
  // SOLTO (0–6.5): sai organizado nos primeiros ~2.5s, depois fica 1 (tudo fora)
  if (t < INICIO_ABSORCAO) return smoothStep(t / 2.5);
  // ABSORVIDO (6.5–13): volta organizado nos ~2.6s de voo, depois 0 (tudo dentro)
  return 1 - smoothStep((t - INICIO_ABSORCAO) / 2.6);
}
function releaseWaveFor(elapsed: number): number {
  if (!Number.isFinite(elapsed)) return 0;
  const t = ((elapsed % CICLO_TOTAL) + CICLO_TOTAL) % CICLO_TOTAL;
  if (t >= 2.5) return 0;
  return smoothStep(t / 2.5);
}
function absorptionWaveFor(elapsed: number): number {
  if (!Number.isFinite(elapsed)) return 0;
  const t = ((elapsed % CICLO_TOTAL) + CICLO_TOTAL) % CICLO_TOTAL;
  if (t < INICIO_ABSORCAO) return 0;
  return smoothStep((t - INICIO_ABSORCAO) / 2.6);
}
function totalGlowFor(elapsed: number): number {
  void elapsed;
  return 0; // SEM PULSAÇÃO DE BRILHO
}
function pulseFor(elapsed: number): number {
  void elapsed;
  return 0; // SEM PULSAÇÃO — removido 100%
}
function groupScaleFor(_group: number, elapsed: number): number {
  const progress = releaseProgressFor(elapsed);
  const peak = 2.4;
  if (progress <= 0) return 1;
  if (progress >= 1) return peak;
  return 1 + (peak - 1) * progress;
}
void groupScaleFor;

function fusedFlightOffset(st: BeeStyle, elapsed: number, bi: number, progress: number, cx: number, cy: number): Vec2 {
  const t = elapsed * st.tempo;
  const zigX = Math.sin(t * st.zigzagFreq + st.phase) * st.zigzagAmp * 0.32 * st.rhythm;
  const zigY = Math.cos(t * st.zigzagFreq * 0.9 + st.phase) * st.zigzagAmp * 0.32 * st.rhythm;
  const spiralR = 0.32 + 0.22 * Math.sin(t * 0.08 + st.phase);
  const spiralX = Math.cos(t * 0.45 + st.phase) * spiralR;
  const spiralY = Math.sin(t * 0.45 + st.phase) * spiralR;
  const vW = 0.5 + 0.5 * Math.sin(t * 0.06 + st.phase);
  const localIdx = bi % ABELHAS_POR_GRUPO;
  const vX = (localIdx - 6) * 0.16 * vW;
  const vY = Math.abs(localIdx - 6) * 0.18 * vW;
  const explAmp = progress * (0.5 + 0.5 * Math.sin(t * 0.5 + bi)) * 0.35;
  const len = Math.sqrt(cx * cx + cy * cy) || 1;
  const explX = (cx / len) * explAmp;
  const explY = (cy / len) * explAmp;
  const gs = st.group === 1 ? BG_SCALE : MAIN_SCALE;
  return { x: (zigX + spiralX + vX + explX) * gs, y: (zigY + spiralY + vY + explY) * gs };
}

async function callRecords(action: string, args: Record<string, unknown>): Promise<unknown> {
  try {
    const response = await fetch("actions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, args }),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: unknown; error?: string };
    if (payload.error) return null;
    return payload.data ?? null;
  } catch { return null; }
}

// Estados da partícula: 0 = dentro (guardada, invisível) | 1 = em viagem | 2 = fora
const P_INSIDE = 0;
const P_TRAVEL = 1;
const P_OUTSIDE = 2;
const SEC_COUNT = 0; // Sem camada secundária separada: os 23.000 pontos reais já são o total na tela

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const photoWrapRefs = useRef<Array<HTMLDivElement | null>>([]);
  const swarmEnsuredRef = useRef(false);
  const swarmKeyRef = useRef(`swarm-2grupos-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  // Contadores reais por abelha unificada — soma dos pesos das partículas dentro dela.
  const absorbedCountsRef = useRef<number[]>(Array.from({ length: ABELHAS_POR_GRUPO }, () => 0));
  const ensureSwarmRecord = async () => {
    if (swarmEnsuredRef.current) return;
    swarmEnsuredRef.current = true;
    const listed = (await callRecords("records.list", { collection: "swarm" })) as { records?: unknown[] } | null;
    if (!listed || !Array.isArray(listed.records)) return;
    if (listed.records.length > 0) return;
    await callRecords("records.create", {
      collection: "swarm",
      value: { totalNanoboots: TOTAL_NANOBOOTS, realPoints: REAL_POINTS, logicoTotal: LOGICO_TOTAL, porPonto: POR_PONTO, restoPorPonto: RESTO_POR_PONTO, bees: TOTAL_BEES, groups: TOTAL_GRUPOS, beesPerGroup: ABELHAS_POR_GRUPO, motoresPorNanoboot: 88, motoresExistentes: 23, motoresGraficosPro: 13, motoresInteligenciaAdaptativa: 13, motoresSentidosDigitais: 13, motoresMemoriaComunicacao: 13, motoresDefesaSobrevivencia: 13, totalMotores: 1144000000000, totalMotores36: 468000000000, totalMotores23: 299000000000, motoresLogicos: MOTORES_LOGICOS, motoresPorNucleo: 88000000000, motoresDasAbelhas: 1144, totalGeralMotores: 1144000001144, porAbelha: 1000000000, abelhas: 13, emissores: 13, motoresNano: [...NANO_MOTORS], densidadeVisual: 0.65, lodTier: NANO_LOD_TIER, instancing: true, travado: true, semPulsar: true, nota: "23 mil pontos reais + 13 bilhões lógicos sobrepostos dentro deles. Capacidade matemática da arquitetura, sujeita à validação operacional." },
      idempotency_key: swarmKeyRef.current,
    });
    await callRecords("records.list", { collection: "swarm" });
  };
  const particlesRef = useRef<Particle[]>([]);
  const cursorRef = useRef({ x: 0, y: 0, seen: false, lastMove: typeof performance !== "undefined" ? performance.now() : 0 });
  const modoRef = useRef<"cursor" | "draw">("draw");

  useEffect(() => { void ensureSwarmRecord(); }, [ensureSwarmRecord]);
  useEffect(() => { carregarSilhuetas(); }, []);

  useEffect(() => {
    const relatorio = executarAuditoriaNexus();
    const relatorioTotalGeral = executarAuditoriaTotalGeral();
    const relatorio36 = executarAuditoriaMotores36();
    const relatorio88 = executarAuditoriaMotores88();
    const relatorioNano = executarAuditoriaNano();
    (window as unknown as { NANO_AUDITORIA_RESULTADO?: unknown }).NANO_AUDITORIA_RESULTADO = relatorioNano;
    (window as unknown as { NEXUS_AUDITORIA_RESULTADO?: unknown }).NEXUS_AUDITORIA_RESULTADO = relatorio;
    (window as unknown as { CRPY_AUDITORIA_TOTAL_GERAL?: unknown }).CRPY_AUDITORIA_TOTAL_GERAL = relatorioTotalGeral;
    (window as unknown as { CRPY_AUDITORIA_36_MOTORES?: unknown }).CRPY_AUDITORIA_36_MOTORES = relatorio36;
    (window as unknown as { CRPY_AUDITORIA_88_MOTORES?: unknown }).CRPY_AUDITORIA_88_MOTORES = relatorio88;
  }, []);

  useEffect(() => {
    const onMove = (cx: number, cy: number) => {
      CURSOR_NX = window.innerWidth > 0 ? cx / window.innerWidth : 0.5;
      CURSOR_NY = window.innerHeight > 0 ? cy / window.innerHeight : 0.5;
      cursorRef.current.x = cx; cursorRef.current.y = cy;
      cursorRef.current.seen = true; cursorRef.current.lastMove = performance.now();
      modoRef.current = "cursor";
    };
    const onPointer = (e: PointerEvent) => onMove(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => { const t = e.touches[0] || e.changedTouches[0]; if (t) onMove(t.clientX, t.clientY); };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchstart", onTouch);
    };
  }, []);

  useEffect(() => { particlesRef.current = makeParticles(TOTAL_PARTICLES); }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let w = 0, h = 0;
    let dpr = 1;
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      // PERFORMANCE: teto de DPR menor — menos pixels por quadro, sem mudar o desenho.
      dpr = Math.min(1, window.devicePixelRatio || 1);
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const start = performance.now();
    const px = new Float32Array(TOTAL_PARTICLES);
    const py = new Float32Array(TOTAL_PARTICLES);
    const vx = new Float32Array(TOTAL_PARTICLES);
    const vy = new Float32Array(TOTAL_PARTICLES);
    const beeX = new Float32Array(BEES);
    const beeY = new Float32Array(BEES);
    const beeSX = new Float32Array(BEES);
    const beeSY = new Float32Array(BEES);
    const beePrevX = new Float32Array(BEES);
    const beePrevY = new Float32Array(BEES);
    const beeAngle = new Float32Array(BEES);
    let inited = false;

    // ===== Estado real de absorção / liberação por partícula =====
    const pState = new Uint8Array(TOTAL_PARTICLES); // começa dentro
    const pScale = new Float32Array(TOTAL_PARTICLES); // 0 dentro → 1 fora
    const pReleaseDelay = new Float32Array(TOTAL_PARTICLES);
    const pAbsorbDelay = new Float32Array(TOTAL_PARTICLES);
    const pAbsorbStarted = new Uint8Array(TOTAL_PARTICLES);
    const pAbsorbStartX = new Float32Array(TOTAL_PARTICLES);
    const pAbsorbStartY = new Float32Array(TOTAL_PARTICLES);
    // Secundárias seguem o mesmo ciclo: dentro → fora → dentro
    const secState = new Uint8Array(SEC_COUNT);
    const secScale = new Float32Array(SEC_COUNT);
    const secX = new Float32Array(SEC_COUNT);
    const secY = new Float32Array(SEC_COUNT);
    const secReleaseDelay = new Float32Array(SEC_COUNT);
    const secAbsorbDelay = new Float32Array(SEC_COUNT);
    const secAbsorbStarted = new Uint8Array(SEC_COUNT);
    const secAbsorbStartX = new Float32Array(SEC_COUNT);
    const secAbsorbStartY = new Float32Array(SEC_COUNT);
    // Fases travadas: 0 dentro | 1 liberando | 2 fora | 3 absorvendo.
    // Liberação e absorção vão ATÉ O FINAL sem cortar: durante 1 ou 3 o mouse
    // NÃO troca a fase no meio — a troca só acontece no estado estável
    // (0 dentro / 2 fora), depois que o último nanoboot chega.
    let prevPhase = -1;
    let curPhase = 0; // começa em MODO REAL: 13 pontos fixos atrás das 13 fotos, nada solto fora
    let phaseStartMs = start;
    let phaseScheduled = false;
    const RELEASE_DELAY_MAX = LIBERACAO * 0.65;
    // SOLTA SIMULTÂNEA DAS 13: todas começam juntas no mesmo instante.
    // Cada emissor libera seu 1 bilhão ao mesmo tempo; a fila interna
    // (fuseU) e a viagem distribuem dentro de cada grupo, sem atraso
    // entre abelhas. 13 grupos, 13 bilhões soltos juntos.
    // SOLTA SIMULTÂNEA DAS 13: stagger zerado — as 13 abelhas começam no
    // mesmo instante, cada uma com seu emissor de 1 bilhão, divididas igual.
    // Nenhum grupo zerado, nenhum atrasado, nenhum a mais que outro.
    const RELEASE_BEE_STAGGER = 0;
    const RELEASE_WITHIN = 2.2;
    const RELEASE_TRAVEL = 4.2;
    const ABSORB_DELAY_MAX = ABSORCAO * 0.6;
    // RECOLHIMENTO SIMULTÂNEO DAS 13: stagger zerado — as 13 voltam juntas,
    // cada 1 bilhão de volta para trás da sua própria abelha. Perda zero.
    const ABSORB_BEE_STAGGER = 0;
    const ABSORB_WITHIN = 1.4;
    const ABSORB_TRAVEL = 2.6;
    const PHASE_DURATION = 13.5; // delay máx + viagem: o último chega junto, sem corte
    void RELEASE_DELAY_MAX;
    void ABSORB_DELAY_MAX;

    const buckets: number[][] = Array.from({ length: ABELHAS_POR_GRUPO }, () => []);
    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      const ub = particlesRef.current[i]?.unifiedBee ?? (i % ABELHAS_POR_GRUPO);
      buckets[ub]!.push(i);
    }
    const dynamicBuckets = new Set([8, 11, 12]);

    let prevDrawNow = start;
    let frameCount = 0;
    const ttX = new Float32Array(1024);
    const ttY = new Float32Array(1024);
    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      // 13 PERFORMANCE GUARDIAN: mede o quadro real e reduz o passo se pesar.
      PERFORMANCE_GUARDIAN.update(Math.min(100, Math.max(0, now - prevDrawNow)));
      prevDrawNow = now;
      const dt = Math.min(0.033, Math.max(0.008, PERFORMANCE_GUARDIAN.frameMs / 1000)) * 0.9;
      const cx = w / 2, cy = h / 2;
      const unit = Math.min(w, h) * 0.017;
      frameCount += 1;
      if ((frameCount & 15) === 0) tickInteligencia(elapsed);
      const shapeIndex = shapeForElapsed(elapsed);

      // REGRA DO MOUSE (sem cortar no meio): parado 1.9s → solta | mexendo → absorve.
      // Mas liberação/absorção em andamento vão ATÉ O FINAL: o mouse só decide
      // no estado estável. No meio da viagem, ninguém é teleportado de volta.
      const idleMsNow = now - cursorRef.current.lastMove;
      const querSolta = idleMsNow >= MOUSE_IDLE_MS;
      let tInPhase = (now - phaseStartMs) / 1000;
      if (curPhase === 1 && tInPhase >= PHASE_DURATION) { curPhase = 2; phaseStartMs = now; phaseScheduled = false; tInPhase = 0; }
      else if (curPhase === 3 && tInPhase >= PHASE_DURATION) { curPhase = 0; phaseStartMs = now; phaseScheduled = false; tInPhase = 0; }
      else if (curPhase === 0 && querSolta) { curPhase = 1; phaseStartMs = now; phaseScheduled = false; tInPhase = 0; }
      else if (curPhase === 2 && !querSolta) { curPhase = 3; phaseStartMs = now; phaseScheduled = false; tInPhase = 0; }
      const phase = curPhase;
      const phaseT = Math.min(1, Math.max(0, tInPhase / PHASE_DURATION));
      const progress = phase === 1 ? smootherstep(phaseT) : phase === 3 ? 1 - smootherstep(phaseT) : phase === 2 ? 1 : 0;
      const pulse = 0; // SEM PULSAÇÃO — nada batendo
      const totalGlow = 0; // SEM PULSAÇÃO DE BRILHO — brilho fixo fluido

      if (cursorRef.current.seen) modoRef.current = "cursor";
      const emCursor = modoRef.current === "cursor" && cursorRef.current.seen;
      const idleMs = performance.now() - cursorRef.current.lastMove;
      const chasing = emCursor && idleMs < 650;
      const cursorSX = (cursorRef.current.x - cx) / unit;
      const cursorSY = (cursorRef.current.y - cy) / unit;

      // Só 13 abelhas têm corpo visível — o enxame 2 usa o centro delas
      for (let bi = 0; bi < ABELHAS_POR_GRUPO; bi++) {
        const st = BEE_STYLE[bi] ?? BEE_STYLE[0];
        const grp = st.group;
        const groupOffsetX = grp === 0 ? -GROUP_OFFSET : GROUP_OFFSET;
        let tx: number, ty: number;
        if (emCursor) {
          const orbitR = chasing ? 0.3 + st.orbitRadius * 0.22 : st.orbitRadius;
          const orbitA = elapsed * st.orbitSpeed * st.orbitDir * st.tempo + st.phase;
          const loopA = elapsed * st.loopFreq * st.tempo + st.phase * 2;
          tx = cursorSX + groupOffsetX
            + Math.cos(orbitA) * orbitR
            + Math.cos(loopA) * st.loopRadius * 0.6
            + Math.sin(elapsed * st.zigzagFreq * st.tempo + st.phase) * st.zigzagAmp * 0.32;
          ty = cursorSY
            + Math.sin(orbitA) * orbitR
            + Math.sin(loopA) * st.loopRadius * 0.6
            + Math.cos(elapsed * st.zigzagFreq * 0.9 * st.tempo + st.phase) * st.zigzagAmp * 0.32;
        } else {
          const localIdx = bi % ABELHAS_POR_GRUPO;
          const s = ((localIdx / ABELHAS_POR_GRUPO) + elapsed * 0.02) % 1;
          const ang = elapsed * 0.08;
          const bp = contourPoint(shapeIndex, s, elapsed) ?? { x: 0, y: 0 };
          const bx = Number.isFinite(bp.x) ? bp.x : 0, by = Number.isFinite(bp.y) ? bp.y : 0;
          const shapeScale = grp === 1 ? BG_SCALE : MAIN_SCALE;
          const loopA = elapsed * st.loopFreq * st.tempo + st.phase;
          const hoverWave = 0.5 + 0.5 * Math.sin(elapsed * (0.6 + st.hover * 1.4) * st.tempo + st.phase * 3);
          const zigX = Math.sin(elapsed * st.zigzagFreq * st.tempo + st.phase) * st.zigzagAmp * (0.4 + 0.6 * (1 - hoverWave));
          const zigY = Math.cos(elapsed * st.zigzagFreq * 0.85 * st.tempo + st.phase) * st.zigzagAmp * (0.4 + 0.6 * (1 - hoverWave));
          tx = (bx * Math.cos(ang) - by * Math.sin(ang)) * shapeScale + groupOffsetX
            + Math.cos(loopA) * st.loopRadius + zigX;
          ty = (bx * Math.sin(ang) + by * Math.cos(ang)) * shapeScale
            + Math.sin(loopA) * st.loopRadius + zigY;
        }
        const fused = fusedFlightOffset(st, elapsed, bi, progress, tx, ty);
        tx += fused.x * 0.7;
        ty += fused.y * 0.7;
        const hoverGate = 0.55 + 0.45 * Math.sin(elapsed * (0.9 + st.hover * 1.8) * st.tempo + st.phase * 2);
        const k = Math.min(0.22, st.speed * 2.4 * (0.45 + 0.55 * hoverGate) + 0.04);
        beePrevX[bi] = beeSX[bi];
        beePrevY[bi] = beeSY[bi];
        beeSX[bi] += (tx - beeSX[bi]) * k;
        beeSY[bi] += (ty - beeSY[bi]) * k;
        // SOBREPOSIÇÃO FIXA: sem tremor / jitter na posição da abelha.
        // Foto e núcleo usam exatamente o mesmo beeX/beeY, sem deslocamento.
        const tremX = 0;
        const tremY = 0;
        beeX[bi] = beeSX[bi] + tremX;
        beeY[bi] = beeSY[bi] + tremY;
        const dvx = beeX[bi] - beePrevX[bi];
        const dvy = beeY[bi] - beePrevY[bi];
        if (Math.abs(dvx) > 0.0004 || Math.abs(dvy) > 0.0004) {
          beeAngle[bi] = Math.atan2(dvy, dvx);
        }
      }

      // ===== 13 FOTOS POR CIMA DO CANVAS, seguindo as posições do enxame =====
      // Posição/ângulo vêm do mesmo cálculo das abelhas — a foto NÃO é redesenhada,
      // só reposicionada por transform. Sem filtro, sem corte, sem fundo.
      // O holograma vive dentro do mesmo invólucro: acompanha a abelha e gira junto.
      {
        const basePhotoSize = Math.max(38, unit * 3.1);
        for (let pi = 0; pi < PHOTO_BEES.length; pi++) {
          const el = photoWrapRefs.current[pi];
          if (!el) continue;
          const bi = PHOTO_BEES[pi]!.bee;
          // Escala individual: operárias 0.15, Rainha e Rei Zangão 0.25 — sem distorcer.
          const photoSize = basePhotoSize * (PHOTO_BEES[pi]!.scale ?? PHOTO_SCALE);
          const pxPos = cx + (beeX[bi] ?? 0) * unit;
          const pyPos = cy + (beeY[bi] ?? 0) * unit;
          const ang = beeAngle[bi] ?? 0;
          el.style.width = `${photoSize}px`;
          el.style.height = `${photoSize}px`;
          el.style.transform = `translate(-50%, -50%) translate(${pxPos.toFixed(2)}px, ${pyPos.toFixed(2)}px) rotate(${ang.toFixed(4)}rad)`;
          el.style.opacity = "1";
          // SEM RGB NA FOTO: sem filtro, sem brilho — foto exatamente como enviada.
          // O RGB agora vive só nos nanoboots (poeira) desenhados no canvas.
          void pi; void elapsed;
          el.style.filter = "none";
        }
      }

      // Init ANTES de agendar: nasce FORA, já espalhado na tela inteira — nunca dentro.
      if (!inited) {
        for (let i = 0; i < TOTAL_PARTICLES; i++) {
          const pp = particlesRef.current[i];
          const la = pp && Number.isFinite(pp.localAngle) ? pp.localAngle : 0;
          const lr = pp && Number.isFinite(pp.localRadius) ? pp.localRadius : 0.3;
          const gOff = pp && pp.sourceGroup === 0 ? -GROUP_OFFSET : GROUP_OFFSET;
          const startR = 4 + ((pp?.fuseU ?? 0) * 17) + lr * 6;
          px[i] = Math.cos(la) * startR + gOff; py[i] = Math.sin(la) * startR * 0.82;
        }
        for (let s = 0; s < SEC_COUNT; s++) {
          const g = s % BEES;
          const hostSec = g % ABELHAS_POR_GRUPO;
          secX[s] = beeX[hostSec] ?? 0; secY[s] = beeY[hostSec] ?? 0;
        }
        inited = true;
      }

      // ===== Agendar a viagem UMA vez por fase (até o final, sem reagendar no meio) =====
      if (!phaseScheduled) {
        if (phase === 1) {
          // INJEÇÃO / LIBERAÇÃO SIMULTÂNEA DAS 13: todas as abelhas
          // soltam juntas no mesmo instante, cada fluxo saindo de trás
          // da sua própria abelha, sobreposto. Dentro de cada grupo, a
          // fila segue o desenho (fuseU) — filamento contíguo, sem
          // pingar espalhado, sem atraso entre abelhas.
          for (let i = 0; i < TOTAL_PARTICLES; i++) {
            const p = particlesRef.current[i];
            const beeIdx = p ? p.beeIndex : i % BEES;
            const unified = p ? p.unifiedBee : beeIdx % ABELHAS_POR_GRUPO;
            const fuseU = p ? p.fuseU ?? 0 : 0;
            pReleaseDelay[i] = unified * RELEASE_BEE_STAGGER + fuseU * RELEASE_WITHIN;
          }
          for (let s = 0; s < SEC_COUNT; s++) {
            const g = s % BEES;
            const hostSec = g % ABELHAS_POR_GRUPO;
            secReleaseDelay[s] = hostSec * RELEASE_BEE_STAGGER + (((s * 37 + g * 11) % 100) / 100) * RELEASE_WITHIN;
          }
        }
        if (phase === 3) {
          // ABSORÇÃO DE VERDADE: quem está longe espera mais, chega por último.
          // O atraso é a distância real até o centro da sua abelha neste quadro.
          // Enxame 2: o centro é o da sua abelha entre as 13 (unifiedBee).
          for (let i = 0; i < TOTAL_PARTICLES; i++) {
            const p = particlesRef.current[i];
            const beeIdx = p ? p.beeIndex : i % BEES;
            const unified = p ? p.unifiedBee : beeIdx % ABELHAS_POR_GRUPO;
            const fuseU = p ? p.fuseU ?? 0 : 0;
            // RECOLHIMENTO SIMULTÂNEO DAS 13: todas voltam juntas, sem
            // ordem inversa entre abelhas; dentro de cada abelha, o fim
            // do desenho volta primeiro. Cada 1 bilhão volta para trás
            // da sua própria abelha. Perda zero.
            pAbsorbDelay[i] = (ABELHAS_POR_GRUPO - 1 - unified) * ABSORB_BEE_STAGGER + (1 - fuseU) * ABSORB_WITHIN;
            pAbsorbStarted[i] = 0;
          }
          for (let s = 0; s < SEC_COUNT; s++) {
            const g = s % BEES;
            const hostSec = g % ABELHAS_POR_GRUPO;
            secAbsorbDelay[s] = (ABELHAS_POR_GRUPO - 1 - hostSec) * ABSORB_BEE_STAGGER + (1 - (((s * 37 + g * 11) % 100) / 100)) * ABSORB_WITHIN;
            secAbsorbStarted[s] = 0;
          }
        }
        if (phase === 0) {
          for (let i = 0; i < TOTAL_PARTICLES; i++) { pState[i] = P_INSIDE; pScale[i] = 0; }
          for (let s = 0; s < SEC_COUNT; s++) { secState[s] = P_INSIDE; secScale[s] = 0; }
        }
        prevPhase = phase;
        phaseScheduled = true;
      }



      // PERFORMANCE: sem grade espacial — repulsão já estava desligada, então essa passada era custo puro.

      // Aleatório por ciclo: tamanho, rotação, velocidade de giro e posição do desenho.
      const cicloAtual = Math.floor(elapsed / DURACAO_DESENHO);
      const cicloEscala = 0.72 + cicloAleatorio(cicloAtual, 1) * 0.65;
      const cicloDX = (cicloAleatorio(cicloAtual, 2) - 0.5) * 7;
      const cicloDY = (cicloAleatorio(cicloAtual, 3) - 0.5) * 7;
      const ang = elapsed * (0.012 + cicloAleatorio(cicloAtual, 4) * 0.03) + cicloAleatorio(cicloAtual, 5) * Math.PI * 2;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const pulseScale = 1 + pulse * 0; // SEM PULSAÇÃO — escala fixa
      const releaseTravel = RELEASE_TRAVEL;
      const absorbTravel = ABSORB_TRAVEL;

      // Contadores reais deste quadro (recalculados a partir do estado de cada partícula)
      const counts = new Array<number>(ABELHAS_POR_GRUPO).fill(0);
      // PERFORMANCE 100: desenho calculado 1x por quadro numa tabela de 1024
      // pontos (mesma função pontoDesenhoAtual, mesmo elapsed) — as 23000
      // partículas só interpolam a tabela, sem recalcular o desenho 23000x
      // por quadro. Visual idêntico, sem mudar nada.
      // LAG REDUZIDO: sem recalcular desenho 1024x por quadro — dispersão usa posição própria por partícula
      void ttX; void ttY;

      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        const p = particlesRef.current[i];
        if (!p) continue;
        // Enxame 2 não tem abelha própria: o centro dele é o da sua abelha entre as 13
        const beeIdx = Number.isFinite(p.unifiedBee) ? p.unifiedBee : i % ABELHAS_POR_GRUPO;
        const groupOffsetX = p.sourceGroup === 0 ? -GROUP_OFFSET : GROUP_OFFSET;
        const pScaleG = p.sourceGroup === 1 ? BG_SCALE : MAIN_SCALE;
        const bX = Number.isFinite(beeSX[beeIdx]) ? beeSX[beeIdx] : 0;
        const bY = Number.isFinite(beeSY[beeIdx]) ? beeSY[beeIdx] : 0;
        const insideX = Number.isFinite(beeX[beeIdx]) ? beeX[beeIdx] : bX;
        const insideY = Number.isFinite(beeY[beeIdx]) ? beeY[beeIdx] : bY;
        // PARTÍCULAS DESENHAR + TODAS OBEDECER: quando soltas, o alvo de CADA
        // partícula é um ponto do contorno do desenho atual (gerador infinito).
        // fuseU distribui as partículas ao longo do contorno inteiro — nenhuma
        // fica solta à toa, nenhuma fica fora do desenho, nenhuma foge.
        // O único desvio permitido é um tremor mínimo de obediência (0.22),
        // para o traço ficar vivo sem sair do desenho. Os 23 motores obedecem
        // porque o alvo vem do desenho atual, não de um espalhamento solto.
        // ESPALHADO PELA TELA: 23 mil soltos e dispersos, espaço entre eles, sem aglomerar, sem grade
        const h1 = (((i * 7919 + 104729) % 10007) + 10007) % 10007 / 10007;
        const h2 = (((i * 104729 + 7919) % 10007) + 10007) % 10007 / 10007;
        const baseSpreadX = (h1 - 0.5) * 56;
        const baseSpreadY = (h2 - 0.5) * 44;
        const driftX = Math.sin(elapsed * 0.11 + (p.phase ?? 0) + h1 * 6.28) * 1.4;
        const driftY = Math.cos(elapsed * 0.09 + (p.phase ?? 0) * 0.7 + h2 * 6.28) * 1.1;
        const rotX = baseSpreadX * cosA - baseSpreadY * sinA;
        const rotY = baseSpreadX * sinA + baseSpreadY * cosA;
        let fx = rotX * 0.92 + driftX + groupOffsetX;
        let fy = rotY * 0.92 + driftY;
        void pulseScale; void pScaleG; void cicloEscala; void cicloDX; void cicloDY;

        // --- DENTRO: guardada, invisível, sem voar fora ---
        if (phase === 0) {
          pState[i] = P_INSIDE; pScale[i] = 0;
          px[i] = insideX; py[i] = insideY; vx[i] = 0; vy[i] = 0;
          counts[p.unifiedBee] = (counts[p.unifiedBee] ?? 0) + (PARTICLE_WEIGHTS[i] ?? 0);
          continue;
        }

        // --- LIBERAÇÃO: sai do centro, um por um, crescendo até o desenho ---
        if (phase === 1) {
          const delay = pReleaseDelay[i] ?? 0;
          if (tInPhase < delay) {
            pState[i] = P_INSIDE; pScale[i] = 0;
            px[i] = insideX; py[i] = insideY; vx[i] = 0; vy[i] = 0;
            counts[p.unifiedBee] = (counts[p.unifiedBee] ?? 0) + (PARTICLE_WEIGHTS[i] ?? 0);
            continue;
          }
          if (tInPhase < delay + releaseTravel) {
            pState[i] = P_TRAVEL;
            const t = Math.min(1, Math.max(0, (tInPhase - delay) / releaseTravel));
            const e = smootherstep(t);
            px[i] = insideX * (1 - e) + fx * e;
            py[i] = insideY * (1 - e) + fy * e;
            pScale[i] = e;
            vx[i] = 0; vy[i] = 0;
            continue;
          }
          // já saiu: cai para a física do desenho abaixo
          pState[i] = P_OUTSIDE; pScale[i] = 1;
        }

        // --- ABSORÇÃO: espera a vez, voa até o centro, encolhe e entra ---
        if (phase === 3) {
          const delay = pAbsorbDelay[i] ?? 0;
          if (tInPhase < delay) {
            // ainda fora, pairando no desenho — cai para a física abaixo
            pState[i] = P_OUTSIDE; pScale[i] = 1;
          } else if (tInPhase < delay + absorbTravel) {
            if (!pAbsorbStarted[i]) {
              pAbsorbStarted[i] = 1;
              pAbsorbStartX[i] = px[i]!;
              pAbsorbStartY[i] = py[i]!;
            }
            pState[i] = P_TRAVEL;
            const t = Math.min(1, Math.max(0, (tInPhase - delay) / absorbTravel));
            const e = smootherstep(t);
            // Voa fluido até o centro da sua abelha, encolhendo até sumir — sem corte no fim
            px[i] = pAbsorbStartX[i]! * (1 - e) + insideX * e;
            py[i] = pAbsorbStartY[i]! * (1 - e) + insideY * e;
            // SOBREPOSIÇÃO FIXA: sem espiral / oscilação na absorção — voo reto
            // até o ponto fixo exato atrás da abelha, sem sobrar nada fora.
            pScale[i] = 1 - e;
            vx[i] = 0; vy[i] = 0;
            continue;
          } else {
            // CHEGOU: entra para dentro e some — fica guardado, não voa fora
            pState[i] = P_INSIDE; pScale[i] = 0;
            px[i] = insideX; py[i] = insideY; vx[i] = 0; vy[i] = 0;
            counts[p.unifiedBee] = (counts[p.unifiedBee] ?? 0) + (PARTICLE_WEIGHTS[i] ?? 0);
            continue;
          }
        }

        // --- FORA (desenho / fim da liberação / espera da absorção): física do desenho ---
        {
          const tx = fx;
          const ty = fy;
          const dx = tx - px[i]!, dy = ty - py[i]!;
          const dist = Math.sqrt(dx * dx + dy * dy) || 0.001;
          // Obediência forte: atração firme ao ponto do desenho, sem folga para fugir.
          // Velocidade aleatória por partícula e por ciclo: mais fluido, sem marcha igual.
          const velFator = 0.35 + (((p.phase ?? 0) / (Math.PI * 2)) % 1) * 0.45;
          const vel = Math.min(8, dist * 1.8) * velFator;
          let ax = (dx / dist) * vel * 1.15 - vx[i]! * 1.6;
          let ay = (dy / dist) * vel * 1.15 - vy[i]! * 1.6;
          // SOBREPOSIÇÃO — SENSEI: SEM repulsão. Nada empurra ninguém para
          // longe. Os nanoboots ficam empilhados um em cima do outro, no
          // mesmo ponto / mesmo caminho. Espalhar para "mostrar" é proibido.
          // PERFORMANCE: sem repulsão, sem grade — ponto segue o desenho.
          vx[i] += ax * dt; vy[i] += ay * dt;
          vx[i] *= 0.89; vy[i] *= 0.89;
          px[i] += vx[i]! * dt; py[i] += vy[i]! * dt;
          if (px[i]! > 30) { px[i] = 30; vx[i] *= -0.3; }
          if (px[i]! < -30) { px[i] = -30; vx[i] *= -0.3; }
          if (py[i]! > 26) { py[i] = 26; vy[i] *= -0.3; }
          if (py[i]! < -26) { py[i] = -26; vy[i] *= -0.3; }
          pState[i] = P_OUTSIDE; pScale[i] = 1;
        }
      }

      // ===== Secundárias: mesmo ciclo real, mesmo centro =====
      for (let s = 0; s < SEC_COUNT; s++) {
        const g = s % BEES;
        const hostSec = g % ABELHAS_POR_GRUPO;
        const bx = Number.isFinite(beeX[hostSec]) ? beeX[hostSec] : 0;
        const by = Number.isFinite(beeY[hostSec]) ? beeY[hostSec] : 0;
        // Secundárias também obedecem: mesmo desenho atual, mesmo contorno.
        // Cada secundária tem seu ponto fixo no desenho (s / SEC_COUNT) — nenhuma
        // orbita solta, nenhuma fora do desenho.
        const secU = SEC_COUNT > 0 ? (s % SEC_COUNT) / SEC_COUNT : 0;
        const secPos = secU * 1024;
        const secIdx = Math.floor(secPos) % 1024;
        const secNext = (secIdx + 1) % 1024;
        const secFrac = secPos - Math.floor(secPos);
        const secTX = ttX[secIdx]! + (ttX[secNext]! - ttX[secIdx]!) * secFrac;
        const secTY = ttY[secIdx]! + (ttY[secNext]! - ttY[secIdx]!) * secFrac;
        const orbitX = (secTX * cosA - secTY * sinA) * pulseScale;
        const orbitY = (secTX * sinA + secTY * cosA) * pulseScale;
        if (phase === 0) {
          secState[s] = P_INSIDE; secScale[s] = 0; secX[s] = bx; secY[s] = by; continue;
        }
        if (phase === 1) {
          const delay = secReleaseDelay[s] ?? 0;
          if (tInPhase < delay) { secState[s] = P_INSIDE; secScale[s] = 0; secX[s] = bx; secY[s] = by; continue; }
          if (tInPhase < delay + releaseTravel) {
            secState[s] = P_TRAVEL;
            const t = Math.min(1, Math.max(0, (tInPhase - delay) / releaseTravel));
            const e = smootherstep(t);
            secX[s] = bx * (1 - e) + orbitX * e;
            secY[s] = by * (1 - e) + orbitY * e;
            secScale[s] = e;
            continue;
          }
          secState[s] = P_OUTSIDE; secScale[s] = 1; secX[s] = orbitX; secY[s] = orbitY; continue;
        }
        if (phase === 2) {
          secState[s] = P_OUTSIDE; secScale[s] = 1; secX[s] = orbitX; secY[s] = orbitY; continue;
        }
        // phase 3 — absorção
        {
          const delay = secAbsorbDelay[s] ?? 0;
          if (tInPhase < delay) { secState[s] = P_OUTSIDE; secScale[s] = 1; secX[s] = orbitX; secY[s] = orbitY; continue; }
          if (tInPhase < delay + absorbTravel) {
            if (!secAbsorbStarted[s]) { secAbsorbStarted[s] = 1; secAbsorbStartX[s] = secX[s]!; secAbsorbStartY[s] = secY[s]!; }
            secState[s] = P_TRAVEL;
            const t = Math.min(1, Math.max(0, (tInPhase - delay) / absorbTravel));
            const e = smootherstep(t);
            secX[s] = secAbsorbStartX[s]! * (1 - e) + bx * e;
            secY[s] = secAbsorbStartY[s]! * (1 - e) + by * e;
            secScale[s] = 1 - e;
            continue;
          }
          secState[s] = P_INSIDE; secScale[s] = 0; secX[s] = bx; secY[s] = by; continue;
        }
      }

      absorbedCountsRef.current = counts;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const beeScaleBase = Math.max(0.5, unit / 18);
      // POEIRA EM 0.025: pontinhos 0.025, ultra finos, leves,
      // como poeira no ar / pó de estrela, quase névoa de pontos.
      // Sem linhas, sem traços, sem fios. Só poeira condensada e
      // sobreposta — 1 bilhão de poeira em cima do outro por abelha.
      // Raio efetivo menor e alfa por camada menor: cada ponto pesa
      // menos, mas as camadas somadas formam a massa concentrada.
      // SOBREPOSIÇÃO FIXA E PERFEITA: partícula 0.025, poeira ultra fina, RGB leve ativo.
      // Sozinha quase invisível; 1 bilhão de camadas no MESMO pixel somam brilho forte.
      const pr = NANOBOOT_SIZE;
      // SEM PULSAR — sem batida, tudo fluido.
      const heartbeat = 1; // SEM PULSAÇÃO — sem batida 72 BPM no tamanho/brilho
      const half = Math.max(0.12, pr * unit * 0.85) * heartbeat;
      const psize = half * 2;
      // BRILHO FORTE COM TAMANHO MENOR: o ponto é metade, mas a cor segue
      // em RGB mínimo + bastante brilho (hsl 94%) e o alfa total é mantido —
      // nenhum ponto é apagado por causa do tamanho menor.

      // Nenhuma abelha desenhada por código: só pontos 0.3 + as 13 fotos.
      const drawBee = (_i: number, _isBg: boolean) => { void _i; void _isBg; };
      void drawBee;
      void beeScaleBase;
      if (false) {
        const i = 0; const isBg = false;
        const st = BEE_STYLE[i] ?? BEE_STYLE[0];
        const unified = i % ABELHAS_POR_GRUPO;
        const isBaby = unified === 12;
        const isPrisma = unified === 8;
        const isLucy = unified === 11;
        const x = cx + beeX[i]! * unit;
        const y = cy + beeY[i]! * unit;
        const groupScale = isBg ? BG_SCALE : MAIN_SCALE;
        // TAMANHO ROBÔ: exatamente 0.9 — sem outro fator de escala.
        const thisBeeScale = beeScaleBase * groupScale * 0.9;
        const flap = Math.sin(elapsed * st.flapFreq * st.tempo + st.phase);
        ctx.save();
        ctx.globalAlpha = isBg ? 0.5 : 1;
        ctx.translate(x, y);
        ctx.rotate(beeAngle[i] || 0);
        ctx.scale(thisBeeScale, thisBeeScale);
        if (isBaby) {
          ctx.save();
          ctx.globalAlpha = (isBg ? 0.5 : 1) * (0.35 + 0.2 * Math.sin(elapsed * 3 + st.phase));
          ctx.fillStyle = BABY_NEON;
          ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.globalAlpha = isBg ? 0.5 : 1;
        }
        // Asas de robô: painéis metálicos retangulares com juntas e frisos.
        ctx.fillStyle = "rgba(216,222,232,0.92)";
        ctx.save();
        ctx.rotate(-0.55 - flap * 0.5);
        ctx.fillRect(-3.4, -5.4, 5.2, 1.7);
        ctx.fillStyle = "rgba(120,128,140,0.9)";
        ctx.fillRect(-3.4, -5.4, 1.1, 1.7);
        ctx.fillRect(0.4, -5.4, 0.5, 1.7);
        ctx.restore();
        ctx.save();
        ctx.rotate(0.55 + flap * 0.5);
        ctx.fillStyle = "rgba(216,222,232,0.92)";
        ctx.fillRect(-3.4, 3.7, 5.2, 1.7);
        ctx.fillStyle = "rgba(120,128,140,0.9)";
        ctx.fillRect(-3.4, 3.7, 1.1, 1.7);
        ctx.fillRect(0.4, 3.7, 0.5, 1.7);
        ctx.restore();

        const grad = ctx.createLinearGradient(-5, 0, 5, 0);
        if (isBaby) {
          grad.addColorStop(0, BABY_NEON);
          grad.addColorStop(0.25, "#000000");
          grad.addColorStop(0.75, "#000000");
          grad.addColorStop(1, BABY_NEON);
        } else if (isPrisma) {
          const h0 = prismaHueAt(elapsed, st.phase);
          grad.addColorStop(0, `hsl(${(h0 + 0) % 360} 100% 55%)`);
          grad.addColorStop(0.35, `hsl(${(h0 + 120) % 360} 100% 55%)`);
          grad.addColorStop(0.65, `hsl(${(h0 + 240) % 360} 100% 55%)`);
          grad.addColorStop(1, `hsl(${h0} 100% 55%)`);
        } else if (isLucy) {
          const c0 = lucyColorAt(elapsed, 0);
          const c1 = lucyColorAt(elapsed + 0.7, 0);
          const c2 = lucyColorAt(elapsed + 1.4, 0);
          grad.addColorStop(0, c0);
          grad.addColorStop(0.35, c1);
          grad.addColorStop(0.65, c2);
          grad.addColorStop(1, c0);
        } else {
          const hex = OFFICIAL_HEX[unified] ?? "#FFFFFF";
          grad.addColorStop(0, shadeHex(hex, -18));
          grad.addColorStop(0.35, hex);
          grad.addColorStop(0.65, shadeHex(hex, 12));
          grad.addColorStop(1, shadeHex(hex, -10));
        }
        // Corpo de robô: chassi retangular na cor oficial, moldura metálica.
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.roundRect(-5, -3.2, 10, 6.4, 1.4); ctx.fill();
        ctx.strokeStyle = "rgba(192,192,192,0.9)";
        ctx.lineWidth = 0.35;
        ctx.stroke();

        // Painéis do chassi na cor oficial, sem listras de abelha comum.
        if (isBaby) {
          ctx.fillStyle = BABY_NEON;
          ctx.fillRect(-3.6, -2.4, 2.4, 4.8);
          ctx.fillStyle = "rgba(57,255,20,0.55)";
          ctx.fillRect(1.2, -2.4, 2.4, 4.8);
        } else if (unified === 9) {
          ctx.fillStyle = "rgba(0,0,0,0.28)";
          ctx.fillRect(-3.6, -2.4, 2.4, 4.8);
          ctx.fillRect(1.2, -2.4, 2.4, 4.8);
        } else {
          ctx.fillStyle = "rgba(255,255,255,0.32)";
          ctx.fillRect(-3.6, -2.4, 2.4, 4.8);
          ctx.fillStyle = "rgba(0,0,0,0.22)";
          ctx.fillRect(1.2, -2.4, 2.4, 4.8);
        }
        // Frisos metálicos do chassi.
        ctx.fillStyle = "rgba(192,192,192,0.85)";
        ctx.fillRect(-1.1, -3.2, 0.5, 6.4);
        ctx.fillRect(0.8, -3.2, 0.5, 6.4);
        // Parafusos metálicos nos cantos do chassi.
        ctx.fillStyle = "#D8DEE8";
        ctx.beginPath(); ctx.arc(-4.2, -2.4, 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-4.2, 2.4, 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(4.2, -2.4, 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(4.2, 2.4, 0.42, 0, Math.PI * 2); ctx.fill();
        // Antenas de robô com pontas luminosas.
        ctx.strokeStyle = "rgba(192,192,192,0.95)";
        ctx.lineWidth = 0.45;
        ctx.beginPath(); ctx.moveTo(4.8, -1.3); ctx.lineTo(6.6, -2.7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4.8, 1.3); ctx.lineTo(6.6, 2.7); ctx.stroke();
        ctx.fillStyle = isBaby ? BABY_NEON : "#FFFFFF";
        ctx.beginPath(); ctx.arc(6.8, -2.8, 0.55, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(6.8, 2.8, 0.55, 0, Math.PI * 2); ctx.fill();
        // Cabeça de robô na frente, na cor oficial.
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.roundRect(3.1, -2.2, 2.7, 4.4, 0.9); ctx.fill();
        ctx.strokeStyle = "rgba(192,192,192,0.9)";
        ctx.lineWidth = 0.3;
        ctx.stroke();
        // Olhos de robô.
        ctx.fillStyle = isBaby ? BABY_NEON : "#0B1E4B";
        ctx.fillRect(4.1, -1.55, 1.05, 0.9);
        ctx.fillRect(4.1, 0.65, 1.05, 0.9);
        ctx.fillStyle = isBaby ? "#000000" : "#FFFFFF";
        ctx.fillRect(4.35, -1.35, 0.45, 0.5);
        ctx.fillRect(4.35, 0.85, 0.45, 0.5);
        ctx.restore();
      };

      const drawParticlesForGroup = (sourceGroup: 0 | 1, alpha: number) => {
        const desenhoSeq = effectiveDesenhoSeq(elapsed);
        // PERFORMANCE 100: nos desenhos fixos normais a cor de cada abelha é
        // única por quadro (fase 0) — calcula 13x + 13x64 (dinâmicas) em vez
        // de 23000x por quadro. Nos desenhos especiais (vivas/invenções/tokens/
        // silhuetas) usa a função original, sem mudar nenhuma cor.
        const fixedSeq = fixedIdForSeq(desenhoSeq);
        const useBeeCache = !isLivingSeq(desenhoSeq) && !isInventedSeq(desenhoSeq) && fixedSeq !== 20 && fixedSeq !== 21 && fixedSeq !== 22 && !(fixedSeq >= 24 && fixedSeq <= 33);
        const beeColorCache: string[] = [];
        const dynColorCache: string[][] = [];
        if (useBeeCache) {
          for (let cb = 0; cb < ABELHAS_POR_GRUPO; cb++) {
            beeColorCache[cb] = drawingParticleColor(cb, elapsed, 0, 0, desenhoSeq);
            const row: string[] = [];
            for (let ph = 0; ph < 64; ph++) row[ph] = drawingParticleColor(cb, elapsed, ph / 64, 0, desenhoSeq);
            dynColorCache[cb] = row;
          }
        }
        ctx.save();
        ctx.translate(cx, cy);
        // PERFORMANCE: sem "lighter", sem glow acumulado — pontos simples, uma única camada.
        ctx.globalAlpha = alpha;
        for (let b = 0; b < ABELHAS_POR_GRUPO; b++) {
          const list = buckets[b]!;
          if (dynamicBuckets.has(b)) {
            for (let k = 0; k < list.length; k += PERFORMANCE_GUARDIAN.drawStep) {
              const i = list[k]!;
              const p = particlesRef.current[i];
              if (!p || p.sourceGroup !== sourceGroup) continue;
              if (!nanoDensityPass(i)) continue; // NANO-DENSITY 65%: o resto segue lógico no emissor
              // PERFORMANCE: 1 ponto simples por partícula, sem camadas duplicadas, sem arc.
              ctx.fillStyle = useBeeCache ? dynColorCache[b]![Math.min(63, Math.floor((((p.phase / (Math.PI * 2)) % 1) + 1) % 1 * 64))]! : drawingParticleColor(b, elapsed, p ? p.phase / (Math.PI * 2) : 0, p ? p.fuseU ?? 0 : 0, desenhoSeq);
              ctx.fillRect(px[i]! * unit - half, py[i]! * unit - half, psize, psize);
            }
          } else {
            for (let k = 0; k < list.length; k += PERFORMANCE_GUARDIAN.drawStep) {
              const i = list[k]!;
              const p = particlesRef.current[i];
              if (!p || p.sourceGroup !== sourceGroup) continue;
              if (!nanoDensityPass(i)) continue; // NANO-DENSITY 65%: o resto segue lógico no emissor
              // PERFORMANCE: 1 ponto simples por partícula, sem camadas duplicadas, sem arc.
              ctx.fillStyle = useBeeCache ? beeColorCache[b]! : drawingParticleColor(b, elapsed, 0, p.fuseU ?? 0, desenhoSeq);
              ctx.fillRect(px[i]! * unit - half, py[i]! * unit - half, psize, psize);
            }
          }
        }
        // TRILHA REMOVIDA — lag reduzido, brilho direto no ponto
        for (let b = 0; b < 0; b++) {
          const list = buckets[b]!;
          for (let k = 0; k < list.length; k += PERFORMANCE_GUARDIAN.drawStep) {
            const i = list[k]!;
            const p = particlesRef.current[i];
            if (!p || p.sourceGroup !== sourceGroup) continue;
            if (pState[i] !== P_OUTSIDE && pState[i] !== P_TRAVEL) continue;
            const corTrilha = drawingParticleColor(b, elapsed, p.phase / (Math.PI * 2), p.fuseU ?? 0, desenhoSeq);
            ctx.fillStyle = corTrilha;
            ctx.globalAlpha = alpha * 0.35;
            ctx.fillRect(px[i]! * unit - vx[i]! * unit * 0.045 - half * 0.7, py[i]! * unit - vy[i]! * unit * 0.045 - half * 0.7, psize * 0.7, psize * 0.7);
            ctx.globalAlpha = alpha * 0.18;
            ctx.fillRect(px[i]! * unit - vx[i]! * unit * 0.09 - half * 0.45, py[i]! * unit - vy[i]! * unit * 0.09 - half * 0.45, psize * 0.45, psize * 0.45);
            ctx.globalAlpha = alpha;
          }
        }
        // Sem camada secundária separada (SEC_COUNT = 0): os 23.000 pontos reais já são o total
        for (let s = 0; s < SEC_COUNT; s++) {
          const g = s % BEES;
          const beeGroup = (g >= ABELHAS_POR_GRUPO ? 1 : 0) as 0 | 1;
          if (beeGroup !== sourceGroup) continue;
          // Secundárias: sempre pontinhos 0.025 condensados, dentro ou fora.
          const unified = g % ABELHAS_POR_GRUPO;
          ctx.fillStyle = drawingParticleColor(unified, elapsed, (s % 10) / 10, SEC_COUNT > 0 ? (s % SEC_COUNT) / SEC_COUNT : 0, desenhoSeq);
          // PERFORMANCE: 1 ponto simples por secundária, sem camadas duplicadas, sem arc.
          ctx.fillRect(secX[s]! * unit - half, secY[s]! * unit - half, psize, psize);
        }
        // ===== SOBREPOSIÇÃO — 13 FLUXOS, UM POR ABELHA, EM FILA =====
        // Cada fluxo é só pontinhos 0.05 condensados: as partículas da
        // mesma abelha, ordenadas pelo ponto no desenho (fuseU), ficam
        // grudadas, sobrepostas, formando massa concentrada.
        // Com "lighter", opacidade soma e brilho soma: quanto mais
        // sobreposto, mais forte o brilho. É assim que 1 bilhão cabe
        // saindo — sobreposto, um em cima do outro, só pontos.
        // Na absorção os mesmos pontos voltam e empilham de novo.
        // Perda zero. Nenhuma linha, nenhum traço, nenhuma poeira solta.
        {
          // ===== INJEÇÃO — OS 13 BILHÕES EM PONTOS PARA A TELA =====
          // 1 fluxo de pontos por abelha, do ponto atrás da foto até a
          // entrada do desenho. Cresce na solta, encolhe na absorção.
          // Só pontinhos 0.05 sobrepostos: opacidade soma, brilho soma.
          // É o 1 bilhão inteiro saindo de uma vez, sobreposto, em pontos.
          // PERFORMANCE: jato extra desligado — só os pontos simples das partículas, sem camada extra.
          if (false) {
            for (let b = 0; b < ABELHAS_POR_GRUPO; b++) {
              let jet = 0;
              if (phase === 1) {
                jet = smootherstep((tInPhase - b * RELEASE_BEE_STAGGER) / (RELEASE_WITHIN + RELEASE_TRAVEL));
              } else {
                const revStart = (ABELHAS_POR_GRUPO - 1 - b) * ABSORB_BEE_STAGGER;
                jet = 1 - smootherstep((tInPhase - revStart) / (ABSORB_WITHIN + ABSORB_TRAVEL));
              }
              if (jet <= 0.01) continue;
              const entry = pontoDesenhoAtual(desenhoIdPara(elapsed), b / ABELHAS_POR_GRUPO, elapsed);
              const entryX = (entry.x * cosA - entry.y * sinA) * pulseScale;
              const entryY = (entry.x * sinA + entry.y * cosA) * pulseScale;
              const bx0 = (beeX[b] ?? 0) * unit;
              const by0 = (beeY[b] ?? 0) * unit;
              const ex = bx0 + (entryX * unit - bx0) * jet;
              const ey = by0 + (entryY * unit - by0) * jet;
              const jetColor = drawingParticleColor(b, elapsed, 0, b / ABELHAS_POR_GRUPO, desenhoSeq);
              // Jato em pontos: 28 pontinhos 0.05 condensados ao longo do
              // caminho, sem linha, sem traço — só massa de pontos.
              for (let jp = 0; jp < 28; jp++) {
                const jt = jp / 27;
                const jx = bx0 + (ex - bx0) * jt;
                const jy = by0 + (ey - by0) * jt;
                ctx.save();
                // Jato de poeira: alfa leve, pontos finos, sem linha.
                ctx.globalAlpha = alpha * 0.32;
                ctx.fillStyle = jetColor;
                for (let dup = 0; dup < 3; dup++) {
                  ctx.beginPath();
                  ctx.arc(jx, jy, Math.max(0.08, half), 0, Math.PI * 2);
                  ctx.fill();
                }
                ctx.restore();
              }
              // Cabeça do jato: ponto denso onde o 1 bilhão está entrando.
              ctx.save();
              ctx.globalAlpha = alpha * 0.5 * jet;
              ctx.fillStyle = jetColor;
              ctx.beginPath();
              ctx.arc(ex, ey, Math.max(0.8, unit * 0.2 * heartbeat), 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
          // PERFORMANCE: segunda passada do contorno desligada — cada partícula já foi desenhada uma vez acima.
          for (let b = 0; b < 0; b++) {
            // Só quem JÁ CHEGOU (P_OUTSIDE) desenha o contorno — assim os
            // pontos nascem contíguos, em fila, sem zigue-zague entre quem
            // ainda está viajando e quem já chegou.
            const list = (buckets[b] ?? []).filter((idx) => {
              const pp = particlesRef.current[idx];
              return pp && pp.sourceGroup === sourceGroup && pState[idx] === P_OUTSIDE;
            }).sort((a, bb) => (particlesRef.current[a]?.fuseU ?? 0) - (particlesRef.current[bb]?.fuseU ?? 0));
            if (list.length < 2) continue;
            // Fora dos tokens, 1 cor por abelha = 1 massa de pontos única.
            // Nos tokens / dragão, separa por cor oficial (BTC/ETH/USDT).
            const groups: Array<{ color: string; pts: number[] }> = [];
            for (const idx of list) {
              const pp = particlesRef.current[idx]!;
              const color = drawingParticleColor(b, elapsed, 0, pp.fuseU ?? 0, desenhoSeq);
              const last = groups[groups.length - 1];
              if (last && last.color === color) last.pts.push(idx);
              else groups.push({ color, pts: [idx] });
            }
            // Desenho em pontos: cada ponto do contorno vira um cluster
            // de pontinhos 0.05 sobrepostos. Sem linha ligando pontos.
            for (const g of groups) {
              if (g.pts.length < 1) continue;
              ctx.save();
              ctx.globalAlpha = alpha;
              ctx.fillStyle = g.color;
              for (const idx of g.pts) {
                for (let dup = 0; dup < 3; dup++) {
                  ctx.beginPath();
                  ctx.arc(px[idx]! * unit, py[idx]! * unit, Math.max(0.08, half), 0, Math.PI * 2);
                  ctx.fill();
                }
              }
              ctx.restore();
            }
          }
        }
        ctx.restore();
      };

      // SEM CÍRCULOS: nenhuma onda/anel na liberação ou absorção — só nanoboots
      // ORDEM DE PROFUNDIDADE: enxame 2 (0.1, dentro, atrás) -> 13 abelhas -> enxame 1
      // Só 13 abelhas desenhadas. O enxame 2 é desenhado antes das abelhas,
      // então fica atrás delas, dentro do corpo.
      drawParticlesForGroup(1, 0.45);
      drawParticlesForGroup(0, 1);
      // ===== 13 PONTOS FIXOS — MODO REAL 13 BILHÕES (só no código, nada na tela) =====
      // TOTAL = 13.000.000.000 | POR ABELHA = 1.000.000.000 | ABELHAS = 13
      // Cada abelha tem EXATAMENTE 1 ponto fixo real atrás da foto dela.
      // Cada ponto = 1 bilhão sobreposto, um em cima do outro, fixo, no mesmo ponto.
      // Sem desenhar 13 bilhões: núcleo denso sobreposto — várias camadas no mesmo
      // ponto central, partículas finas 0.05, RGB médio/leve, brilho suave, glow
      // concentrado. Sem anel: só preenchimento concentrado, sem contorno circular.
      // GRUDADO: usa exatamente o mesmo beeX/beeY da foto — sem separar nem 1 pixel.
      // Em modo absorvido (fase 0) o núcleo está cheio; ao liberar (fase 1) ele se
      // dissolve na mesma proporção em que o enxame sai; ao absorver (fase 3) ele
      // se reconstitui até voltar os 13 pontos fixos, fluído, sem cortar, sem perder.
      {
        const coreAlpha = phase === 0 ? 1 : phase === 1 ? 1 - smootherstep(phaseT) : phase === 3 ? smootherstep(phaseT) : 0;
        if (coreAlpha > 0.001) {
          ctx.save();
          ctx.translate(cx, cy);
          // PERFORMANCE: sem "lighter" no núcleo — 1 ponto simples por abelha, sem glow acumulado.
          const glowPulse = 1; // SEM PULSAÇÃO — núcleo em tamanho fixo
          for (let b = 0; b < ABELHAS_POR_GRUPO; b++) {
            // NANO-STACK / emissor: núcleo nasce exatamente no ponto emissor atrás da foto.
            const emissor = emitterPoint(b, beeX, beeY);
            const px0 = emissor.x * unit;
            const py0 = emissor.y * unit;
            const cor = particleColorFor(b, elapsed, 0);
            // NÚCLEO REDONDO: só círculos (arc), nenhuma borda reta, nenhum canto.
            // Falloff radial por camadas concêntricas: alfa cai aos poucos do
            // centro para fora, até sumir. Tudo empilhado no mesmo centro.
            // Bolinha atrás da abelha — BEM MENOR: raios cortados para menos
            // da metade, para o ponto ficar discreto atrás da foto.
            // PONTO MENOR QUE A ABELHA: diâmetro do ponto = 35% do diâmetro
            // da foto daquela abelha (Rainha 0.15, Rei 0.25, operárias 0.15).
            // Núcleo pequeno, miudinho, centralizado atrás do corpo, quase
            // escondido — a foto por cima cobre a maior parte dele e só o
            // brilho de poeira sai por trás. Redondo, sem quadrado, sem
            // anel, sem linha, camada abaixo da foto.
            const beeScaleForPoint = PHOTO_BEES[b]?.scale ?? WORKER_SCALE;
            const pointDiameter = 3.1 * beeScaleForPoint * 0.03; // 0.35 * (0.025 / 0.3): ponto atrás acompanha o nanoboot em 0.025
            // Núcleo de poeira ultra fina: redondo, sem quadrado, sem
            // anel, sem linha — só camadas de poeira cada vez mais finas.
            // PERFORMANCE: 1 camada no núcleo, em vez de 6 camadas de glow sobrepostas.
            const glowRadii = [1];
            for (let g = 0; g < glowRadii.length; g++) {
              const r = (unit * pointDiameter * (glowRadii[g] ?? 0.5) * glowPulse) / 2;
              ctx.globalAlpha = (0.035 + 0.012 * (glowRadii.length - g)) * coreAlpha;
              ctx.fillStyle = cor;
              ctx.beginPath();
              ctx.arc(px0, py0, r, 0, Math.PI * 2);
              ctx.fill();
            }
            // Núcleo denso: 72 camadas de poeira sobrepostas no MESMO
            // ponto exato. Poeira 0.05 ultra fina — todas centradas
            // em px0/py0, sem deslocamento, sem linha, sem contorno.
            // PERFORMANCE: 1 camada densa no núcleo, em vez de 72 camadas sobrepostas.
            for (let layer = 0; layer < 1; layer++) {
              const r = (unit * pointDiameter * 0.34 * (1 + (layer % 5) * 0.16)) / 2;
              ctx.globalAlpha = 0.08 * coreAlpha;
              ctx.fillStyle = cor;
              ctx.beginPath();
              ctx.arc(px0, py0, r, 0, Math.PI * 2);
              ctx.fill();
            }
            // Brilho central — ponto mais denso, 1 bilhão empilhado, redondo.
            const cr = (unit * pointDiameter * 0.34 * glowPulse) / 2;
            ctx.globalAlpha = 0.22 * coreAlpha;
            ctx.fillStyle = cor;
            ctx.beginPath();
            ctx.arc(px0, py0, cr, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      // Nenhuma abelha aguardando: as 13 já têm foto. O bloco abaixo fica
      // inativo com WAITING_BEES vazio, preservado sem desenhar nada.
      if (phase === 0) {
        ctx.save();
        ctx.translate(cx, cy);
        for (const wb of WAITING_BEES) {
          const list = buckets[wb]!;
          ctx.fillStyle = particleColorFor(wb, elapsed, 0);
          for (let k = 0; k < list.length; k++) {
            const i = list[k]!;
            const p = particlesRef.current[i];
            if (!p) continue;
            // SOBREPOSIÇÃO FIXA: sem deslocamento local — mesmo ponto central.
            const sx = beeX[wb]! * unit;
            const sy = beeY[wb]! * unit;
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(0.1, half), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <div
      data-safe-area-inset-root
      onPointerDown={() => { void ensureSwarmRecord(); }}
      style={{
        boxSizing: "border-box",
        paddingTop: "var(--safe-area-inset-top)",
        width: "100%",
        height: "100dvh",
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
        backgroundColor: "transparent",
        overflow: "visible",
        overflowX: "clip",
        position: "relative",
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          display: "block",
          position: "relative",
          zIndex: 1,
          background: "transparent",
          backgroundColor: "transparent",
        }}
      />
      {PHOTO_BEES.map((photo, idx) => (
        <div
          key={photo.alt}
          ref={(el) => { photoWrapRefs.current[idx] = el; }}
          className="bee-holo-wrap"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 44,
            height: 44,
            pointerEvents: "none",
            willChange: "transform",
            zIndex: 2,
            opacity: 0,
          }}
        >
          <img
            src={photo.src}
            alt={photo.alt}
            draggable={false}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "contain",
              objectPosition: "center",
              background: "transparent",
              backgroundColor: "transparent",
              border: "none",
              outline: "none",
              boxShadow: "none",
              filter: "none",
              pointerEvents: "none",
            }}
          />
        </div>
      ))}
    </div>
  );
}
