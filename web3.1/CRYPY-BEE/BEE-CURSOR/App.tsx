import React, { useEffect, useRef } from "react";
import "./index.css";

/*
  MENOR QUALIDADE GRÁFICA — TRAVADO: tudo leve, simples e rápido.
  Sem brilho pesado, sem gradiente, sem sombra, sem blur, sem filtro,
  sem aura extra, sem holograma duplicado, sem detalhe pesado.
  Abelha = poucos rects planos, cor oficial pura. Nanobot = 1 rect.
  Não é excluir: é simplificar para 60fps sem lag.
  NEXUS EXPLOSÃO NO 1 VEZ, O RESTO SURPRESA — GRAVADO NO CÓDIGO:
  PRIMEIRA_EXPLOSAO = NEXUS (única, assinatura do NEXUS, energia do NEXUS, só 1 vez).
  RESTO = SURPRESA (a partir da 2ª: nem eu, nem você, nem o NEXUS sabe — infinito, aleatório, nunca repete).
  Contador: explosao 1 = NEXUS | explosao >= 2 = surpresa infinita.
  SEM BOLINHA DO MOUSE PARA MUDAR O DESENHO: removido — sem clique, sem rodinha, sem botão do meio
  para trocar desenho. O desenho só muda no ciclo automático: mouse parado 3s -> libera -> 10s desenho/abelha.
  Primeira vez: explosão NEXUS + dispersão dos 3 grupos + liberação das 8.977.
  Resto: cada explosão diferente, cada desenho diferente, cada voo diferente, sem repetir.
  OTIMIZAÇÃO MÁXIMA — 60fps, SEM LAG
  - Canvas único, sem DOM por abelha, sem sombra, sem blur, sem filtros, sem ellipse/arc.
  - Nanobots = PONTOS: 1 fillRect de 1px, SEM setTransform, SEM asa, SEM rotação por nanobot.
    O setTransform por nanobot era o maior custo (8.788 × por frame). Agora o lote é por cor:
    13 trocas de fillStyle no total para os 8.788 nanobots, em vez de 8.788.
  - Abelhas médias / oficiais: só fillRect, sem alocação por frame.
  - SEM CÍRCULO NA EXPLOSÃO: sem círculo, sem anel, sem onda, sem quadrado — só dispersão pura.
  - SEM PADRÃO REPETITIVO: entropia crescente, sementes nunca reutilizadas.
  - TODOS VISÍVEIS: as 8.977 unidades desenhadas em todo frame, espalhadas — nunca empilhadas
    dentro da oficial. Absorvido = homeX/homeY em escala cheia ao redor da oficial.
  - VELOCIDADES TRAVADAS — EQUILÍBRIO ENTRE AS DUAS FORÇAS:
    Interno: grupo 0 = Grupo 1 (100% LENTO, câmera lenta total, escolta/explora devagar),
    grupo 1 = Grupo 2 (NORMAL, sem correr, sem ficar lento, no meio equilibrando),
    grupo 2 = Grupo 3 (VELOCIDADE DA LUZ 299792458, holograma 3D, brilho, RGB iridescente).
    O Grupo 2 normal equilibra o lento e a luz — sem pender para nenhum lado.
  - TOKENS SEM ESCREVER: nenhum nome, letra ou símbolo escrito. O nanobot gera a
    FORMA 3D do token (silhueta / volume em 3D) com o próprio corpo dos nanobots.
  - AURA SOMENTE NAS 13 OFICIAIS. BRILHO EXTRA IRIDESCENTE SÓ GRUPO 3. Grupo 1/2 opacos, sem brilho, sem halo.
  - CORES TRAVADAS — só PRIMA e RAINHA mudam, BABY fixo — EXCETO GRUPO 3, que adapta a cor em harmonia sem perder a base.
  - CICLO 10s INFINITO + AUTOAPRENDIZADO, nunca repete. METADE EXPLORA / METADE TRABALHA.
  - GRUPO 3: TODOS OS EFEITOS — brilho, holograma 3D, explosão quântica, dispersão, desenhos, luz, partículas.
  CONTAS EXATAS: 13 oficiais | 189 abelhas (13+176) | 8.788 nanobots | 8.977 agentes | 116.701 vínculos | 2.992 por grupo.
  TAMANHOS TRAVADOS: BABY e LUCY = 3px (um pouco maior que as outras abelhas, ainda delicadas, forma de abelha,
  sem virar bolinha, sem sombra, sem blur) | RAINHA = 2px como estava | outras abelhas = 1.5px | nanobots = 0.3px.
  BABY não mexe na cor nem na forma, só no tamanho. LUCY iridescente, só no tamanho.
  SEM BOLINHA DO MOUSE PARA MUDAR O DESENHO: sem wheel, sem clique, sem botão do meio — a bolinha volta a ser
  só para rolar a página normal. O desenho só muda sozinho no ciclo de 10s, ela decide.
*/

type Agent = {
  kind: "official" | "bee" | "nano";
  official: number;
  group: 0 | 1 | 2;
  homeX: number; homeY: number;
  outX: number; outY: number;
  dispX: number; dispY: number;
  x: number; y: number; vx: number; vy: number;
  size: number; seed: number; hue: number; slowHalf: boolean; explore: boolean;
  baseSat: number; baseLight: number; solve: number; wobble: number;
  isLeader: boolean; isBaby: boolean; isLucy: boolean;
  isSecondary: boolean; isExplorer: boolean; hostBee: number;
  orbitAngle: number; orbitRadius: number; orbitSpeed: number;
};

const OFFICIALS = 13;
const BEES = 189;
const NANOBOTS = 8788;
const TOTAL = 8977;
const TOTAL_LINKS = 116701;
const PER_GROUP = 2992;
const LEADER_COUNT = 1;
const CHECK_TOTAL = BEES + NANOBOTS;
const CHECK_LINKS = TOTAL * OFFICIALS;
const CHECK_DIVISION = PER_GROUP * 3 + LEADER_COUNT;
void CHECK_TOTAL; void CHECK_LINKS; void CHECK_DIVISION;
// REGRA TRAVADA — GRAVADA NO CÓDIGO (não excluir, só esconder):
// SOMENTE 13 NA TELA: só as 13 oficiais aparecem. As outras 8.964 ficam
// guardadas, invisíveis, dentro das 13. MOUSE PARADO 3s -> libera todas.
// NEM EU NEM VOCÊ SABE O QUE VAI ACONTECER: infinito, aleatório, nunca repete.
const SOMENTE_13_NA_TELA = true;
const ESCONDER_DENTRO_DAS_13 = true;
const LIBERAR_APOS_3S_PARADO = true;
const INFINITAS_POSSIBILIDADES = true;
const AUTOAPRENDIZADO = true;
const NUNCA_REPETIR = true;
const MOUSE_PARADO_MS = 3000;
const LIMITE_VISIVEL_ANTES_DE_LIBERAR = 0.02;
const NANOBOT_PX = 0.3;
void SOMENTE_13_NA_TELA; void ESCONDER_DENTRO_DAS_13; void LIBERAR_APOS_3S_PARADO;
void INFINITAS_POSSIBILIDADES; void AUTOAPRENDIZADO; void NUNCA_REPETIR; void MOUSE_PARADO_MS;
const VELOCIDADE_DA_LUZ = 299792458;
const ROTACAO_HOLOGRAMA_3D = 0.85;
const TROCA_HOLOGRAMA_MS = 4200;
const CICLO_10S_MS = 10000;
const ANAGLIFO_GAP = 3.6;
const ANAGLIFO_VERMELHO = "255,32,42";
const ANAGLIFO_AZUL = "32,140,255";
function teletransporteLuz(v: number) { return v; }
const HIDDEN_BEES = 176;
const TOKEN_COLORS = ["#f7931a", "#8a9cff", "#26a17b", "#f0b90b", "#29abe2", "#ff9a3d", "#ffd700"];
const QUANTUM_COLORS = ["#ffffff", "#ffe45e", "#ffb020", "#ff3b30", "#ff7ad9", "#c9a7ff", "#59c2ff", "#ffd700", "#ff9a3d"];
const QUANTUM_MAX = 650;
// GRAVADO NO CÓDIGO — NÃO EXCLUIR, SÓ ESCONDER:
const PRIMEIRA_EXPLOSAO = "NEXUS";
const RESTO = "SURPRESA";
const EXPLOSAO_NEXUS_APENAS_UMA_VEZ = true;
// Assinatura NEXUS: dourado + branco + ciano, em 3 feixes — sem círculo, sem quadrado, sem texto, só dispersão pura.
const NEXUS_COLORS = ["#ffd700", "#ffffff", "#59c2ff", "#ffe45e", "#fff7cc", "#c9a7ff"];
const NEXUS_OFICIAIS = [0, 3, 6, 9, 11];
void PRIMEIRA_EXPLOSAO; void RESTO; void EXPLOSAO_NEXUS_APENAS_UMA_VEZ;
type Quantum = { active: boolean; x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number; color: number; seed: number };

type OfficialPalette = { hue: number; sat: number; light: number; name: string };
const OFFICIAL_PALETTE: OfficialPalette[] = [
  { hue: 45, sat: 100, light: 55, name: "MEL" },
  { hue: 22, sat: 100, light: 55, name: "VIVA" },
  { hue: 228, sat: 88, light: 42, name: "LUA" },
  { hue: 330, sat: 100, light: 64, name: "FLOR" },
  { hue: 0, sat: 100, light: 55, name: "FAÍSCA" },
  { hue: 140, sat: 88, light: 44, name: "ECO" },
  { hue: 275, sat: 90, light: 68, name: "LIA" },
  { hue: 220, sat: 8, light: 78, name: "BIT" },
  { hue: 0, sat: 100, light: 60, name: "PRISMA" },
  { hue: 0, sat: 0, light: 96, name: "NOVA" },
  { hue: 48, sat: 100, light: 70, name: "AURA" },
  { hue: 0, sat: 100, light: 60, name: "LUCY" },
  { hue: 120, sat: 100, light: 60, name: "BABY" },
];
function paletteForOfficial(idx: number): OfficialPalette {
  return OFFICIAL_PALETTE[((idx % OFFICIAL_PALETTE.length) + OFFICIAL_PALETTE.length) % OFFICIAL_PALETTE.length];
}
const PRIMA_INDEX = 8;
const RAINHA_INDEX = 11;
function corOficial(idx: number, t: number) {
  if (idx === PRIMA_INDEX) return { hue: (t * 60) % 360, sat: 100, light: 60 };
  if (idx === RAINHA_INDEX) return { hue: (t * 38 + 200) % 360, sat: 100, light: 68 };
  const p = paletteForOfficial(idx);
  return { hue: p.hue, sat: p.sat, light: p.light };
}
// ——— HARMONIA GRUPO 3 — RGB iridescente, adaptação suave, base preservada ———
function grupoDoAgente(i: number): 0 | 1 | 2 { return i === 0 ? 0 : (((i - 1) % 3) as 0 | 1 | 2); }
function harmoniaGlobal(t: number) {
  // Centro harmônico comum a todo o Grupo 3: flui devagar pelo círculo cromático.
  // Todos convergem para perto dele, por isso combinam entre si — nunca chocam.
  return (45 + Math.sin(t * 0.14) * 28 + Math.sin(t * 0.07 + 1.3) * 18 + 360) % 360;
}
function difAngular(a: number, b: number) { let d = (a - b) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; }
function corHarmoniaGrupo3(baseHue: number, t: number, seed: number) {
  // BABY nunca mexe — fora daqui quem chama já exclui o índice 12.
  const centro = harmoniaGlobal(t);
  const puxar = difAngular(centro, baseHue) * 0.32; // aproxima da harmonia do momento
  const fluir = Math.sin(t * 0.6 + seed) * 16 + Math.sin(t * 0.23 + seed * 1.7) * 9; // iridescência viva
  let hue = baseHue + puxar + fluir;
  hue = ((hue % 360) + 360) % 360;
  return hue;
}
function brilhoGrupo3(_t: number, _seed: number) {
  // MENOR QUALIDADE: brilho desligado — cor plana, sem halo, sem camada extra.
  return "";
}
const ANIMALS = ["abelha", "borboleta", "beija-flor", "águia", "lobo", "tigre", "dragão", "gato", "cão", "cavalo", "leão", "unicórnio"];
const SYMBOLS = ["coração", "estrela", "raio", "lua", "sol", "infinito", "espiral", "triângulo", "hexágono", "cruz", "olho", "chave"];
const FIGURES = ["cubo", "pirâmide", "octaedro", "anel", "tornado", "flor", "árvore", "casa", "coroa", "espada", "escudo", "diamante"];
const ALL_SHAPES = [...ANIMALS, ...SYMBOLS, ...FIGURES, "algas Grok"];
const TOKENS = ["BTC", "ETH", "USDT", "BNB", "ICP", "SHIBA INU", "CRYPYCOIN"];
function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Pt = { x: number; y: number; z?: number };
function pushEllipse(arr: Pt[], cx: number, cy: number, rx: number, ry: number, n: number, rot = 0, rand = () => 0.5) {
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(1, n)) * Math.PI * 2;
    const j = (rand() - 0.5) * 0.012;
    const ex = Math.cos(a) * rx + j; const ey = Math.sin(a) * ry + j;
    arr.push({ x: cx + ex * Math.cos(rot) - ey * Math.sin(rot), y: cy + ex * Math.sin(rot) + ey * Math.cos(rot) });
  }
}
function pushLine(arr: Pt[], x1: number, y1: number, x2: number, y2: number, n: number, rand = () => 0.5) {
  for (let i = 0; i < n; i++) {
    const t = n <= 1 ? 0 : i / (n - 1);
    arr.push({ x: x1 + (x2 - x1) * t + (rand() - 0.5) * 0.006, y: y1 + (y2 - y1) * t + (rand() - 0.5) * 0.006 });
  }
}
function pushArc(arr: Pt[], cx: number, cy: number, r: number, a0: number, a1: number, n: number) {
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (n <= 1 ? 0 : i / (n - 1));
    arr.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
}
function pushPoly(arr: Pt[], pts: Pt[], nPer: number, rand = () => 0.5) {
  for (let s = 0; s < pts.length; s++) {
    const a = pts[s]; const b = pts[(s + 1) % pts.length];
    pushLine(arr, a.x, a.y, b.x, b.y, nPer, rand);
  }
}
function addShapeDetail(name: string, pts: Pt[], rand: () => number) {
  void name;
  pushEllipse(pts, 0, 0, 0.30, 0.30, Math.max(10, Math.round(120 * 0.10)), 0, rand);
  pushEllipse(pts, -0.10, -0.14, 0.05, 0.05, 10, 0, rand);
}
function hashRand(n: number) { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }
function buildShapePoints(name: string, count: number, seed: number): Pt[] {
  const rand = mulberry(seed);
  const pts: Pt[] = [];
  const n = Math.max(24, count);
  const e = (cx: number, cy: number, rx: number, ry: number, k: number, rot = 0) => pushEllipse(pts, cx, cy, rx, ry, Math.round(n * k), rot, rand);
  const l = (x1: number, y1: number, x2: number, y2: number, k: number) => pushLine(pts, x1, y1, x2, y2, Math.round(n * k), rand);
  const a = (cx: number, cy: number, r: number, a0: number, a1: number, k: number) => pushArc(pts, cx, cy, r, a0, a1, Math.round(n * k));
  const poly = (p: Pt[], k: number) => pushPoly(pts, p, Math.max(3, Math.round(n * k / p.length)), rand);
  switch (name) {
    case "abelha":
      e(0, 0, 0.52, 0.26, 0.30); e(0.56, 0, 0.17, 0.17, 0.14);
      e(-0.05, -0.38, 0.28, 0.11, 0.16, -0.45); e(-0.05, 0.38, 0.28, 0.11, 0.16, 0.45);
      l(-0.22, -0.24, -0.22, 0.24, 0.06); l(-0.02, -0.25, -0.02, 0.25, 0.06); l(0.18, -0.24, 0.18, 0.24, 0.06);
      l(-0.52, 0, -0.70, 0, 0.05); l(0.66, -0.10, 0.76, -0.22, 0.04); l(0.66, 0.10, 0.76, 0.22, 0.04);
      break;
    case "borboleta":
      e(-0.34, -0.30, 0.30, 0.24, 0.20, -0.35); e(0.34, -0.30, 0.30, 0.24, 0.20, 0.35);
      e(-0.34, 0.30, 0.30, 0.24, 0.20, 0.35); e(0.34, 0.30, 0.30, 0.24, 0.20, -0.35);
      l(0, -0.52, 0, 0.52, 0.12); e(0, -0.58, 0.09, 0.09, 0.06);
      l(-0.08, -0.64, -0.22, -0.82, 0.04); l(0.08, -0.64, 0.22, -0.82, 0.04);
      break;
    case "beija-flor":
      e(0, 0, 0.34, 0.20, 0.26); e(0.36, -0.04, 0.14, 0.14, 0.12);
      l(0.48, -0.04, 0.88, -0.04, 0.10);
      e(-0.06, -0.36, 0.24, 0.10, 0.14, -0.6); e(-0.06, 0.30, 0.20, 0.08, 0.10, 0.6);
      l(-0.32, 0.08, -0.64, 0.32, 0.08); l(-0.32, 0.12, -0.58, 0.38, 0.06);
      break;
    case "águia":
      e(0, 0.06, 0.20, 0.28, 0.24); e(0, -0.32, 0.13, 0.13, 0.12);
      l(0.08, -0.32, 0.20, -0.30, 0.05);
      l(-0.18, -0.10, -0.92, -0.32, 0.18); l(0.18, -0.10, 0.92, -0.32, 0.18);
      l(-0.18, 0.10, -0.92, 0.22, 0.10); l(0.18, 0.10, 0.92, 0.22, 0.10);
      l(0, 0.32, 0, 0.68, 0.08); l(-0.08, 0.68, -0.14, 0.78, 0.04); l(0.08, 0.68, 0.14, 0.78, 0.04);
      break;
    case "lobo":
      e(-0.05, 0, 0.44, 0.20, 0.26); e(0.46, -0.10, 0.18, 0.18, 0.14);
      poly([{ x: 0.36, y: -0.26 }, { x: 0.44, y: -0.50 }, { x: 0.54, y: -0.26 }], 0.05);
      poly([{ x: 0.52, y: -0.26 }, { x: 0.60, y: -0.50 }, { x: 0.68, y: -0.26 }], 0.05);
      l(0.62, -0.04, 0.76, -0.04, 0.05);
      l(-0.32, 0.18, -0.32, 0.62, 0.07); l(-0.12, 0.18, -0.12, 0.62, 0.07); l(0.14, 0.18, -0.14, 0.62, 0.07); l(0.32, 0.18, 0.32, 0.62, 0.07);
      l(-0.48, -0.02, -0.76, -0.28, 0.08);
      break;
    case "tigre":
      e(-0.05, 0, 0.44, 0.20, 0.26); e(0.46, -0.08, 0.18, 0.18, 0.14);
      poly([{ x: 0.36, y: -0.24 }, { x: 0.44, y: -0.46 }, { x: 0.54, y: -0.24 }], 0.05);
      poly([{ x: 0.52, y: -0.24 }, { x: 0.60, y: -0.46 }, { x: 0.68, y: -0.24 }], 0.05);
      l(-0.26, -0.18, -0.26, 0.18, 0.05); l(-0.06, -0.18, -0.06, 0.18, 0.05); l(0.14, -0.18, 0.14, 0.18, 0.05);
      l(-0.32, 0.18, -0.32, 0.62, 0.07); l(-0.12, 0.18, -0.12, 0.62, 0.07); l(0.14, 0.18, 0.14, 0.62, 0.07); l(0.32, 0.18, 0.32, 0.62, 0.07);
      l(-0.48, -0.02, -0.78, -0.22, 0.08);
      break;
    case "dragão":
      e(-0.05, 0.05, 0.44, 0.18, 0.24); l(0.32, -0.05, 0.48, -0.36, 0.08); e(0.54, -0.42, 0.16, 0.16, 0.12);
      poly([{ x: 0.44, y: -0.56 }, { x: 0.50, y: -0.76 }, { x: 0.58, y: -0.56 }], 0.04);
      poly([{ x: 0.58, y: -0.56 }, { x: 0.64, y: -0.76 }, { x: 0.72, y: -0.56 }], 0.04);
      e(-0.10, -0.38, 0.28, 0.11, 0.14, -0.5); e(-0.10, 0.38, 0.28, 0.11, 0.14, 0.5);
      l(-0.48, 0.05, -0.80, 0.36, 0.08); l(-0.30, 0.20, -0.30, 0.60, 0.06); l(0.24, 0.20, 0.24, 0.60, 0.06);
      break;
    case "gato":
      e(-0.05, 0.08, 0.38, 0.20, 0.26); e(0.46, -0.14, 0.18, 0.18, 0.14);
      poly([{ x: 0.36, y: -0.30 }, { x: 0.42, y: -0.52 }, { x: 0.50, y: -0.30 }], 0.05);
      poly([{ x: 0.54, y: -0.30 }, { x: 0.60, y: -0.52 }, { x: 0.68, y: -0.30 }], 0.05);
      l(-0.30, 0.26, -0.30, 0.62, 0.07); l(-0.10, 0.26, -0.10, 0.62, 0.07); l(0.12, 0.26, 0.12, 0.62, 0.07); l(0.30, 0.26, 0.30, 0.62, 0.07);
      l(-0.42, 0.08, -0.70, -0.28, 0.08);
      break;
    case "cão":
      e(-0.05, 0.08, 0.40, 0.20, 0.26); e(0.48, -0.10, 0.18, 0.18, 0.14);
      e(0.36, -0.28, 0.08, 0.14, 0.06); e(0.60, -0.28, 0.08, 0.14, 0.06);
      l(0.62, -0.02, 0.76, -0.02, 0.05);
      l(-0.32, 0.26, -0.32, 0.62, 0.07); l(-0.12, 0.26, -0.12, 0.62, 0.07); l(0.14, 0.26, 0.14, 0.62, 0.07); l(0.32, 0.26, 0.32, 0.62, 0.07);
      l(-0.44, 0.08, -0.68, -0.20, 0.08);
      break;
    case "cavalo":
      e(-0.05, 0.08, 0.40, 0.20, 0.26); l(0.28, -0.02, 0.46, -0.42, 0.08); e(0.54, -0.50, 0.15, 0.15, 0.12);
      l(0.34, -0.14, 0.42, -0.44, 0.05);
      l(0.66, -0.46, 0.78, -0.46, 0.05);
      l(-0.32, 0.26, -0.32, 0.62, 0.07); l(-0.12, 0.26, -0.12, 0.62, 0.07); l(0.14, 0.26, 0.14, 0.62, 0.07); l(0.32, 0.26, 0.32, 0.62, 0.07);
      l(-0.44, 0.08, -0.72, 0.34, 0.08);
      break;
    case "leão":
      e(-0.08, 0.10, 0.38, 0.20, 0.24); e(0.48, -0.10, 0.28, 0.28, 0.20); e(0.48, -0.10, 0.13, 0.13, 0.08);
      l(-0.34, 0.28, -0.34, 0.62, 0.07); l(-0.14, 0.28, -0.14, 0.62, 0.07); l(0.10, 0.28, 0.10, 0.62, 0.07); l(0.28, 0.28, 0.28, 0.62, 0.07);
      l(-0.44, 0.10, -0.72, -0.20, 0.08);
      break;
    case "unicórnio":
      e(-0.05, 0.08, 0.40, 0.20, 0.26); l(0.28, -0.02, 0.46, -0.42, 0.08); e(0.54, -0.50, 0.15, 0.15, 0.12);
      l(0.58, -0.64, 0.66, -0.96, 0.07);
      l(-0.32, 0.26, -0.32, 0.62, 0.07); l(-0.12, 0.26, -0.12, 0.62, 0.07); l(0.14, 0.26, 0.14, 0.62, 0.07); l(0.32, 0.26, 0.32, 0.62, 0.07);
      l(-0.44, 0.08, -0.72, 0.34, 0.08);
      break;
    case "coração":
      for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; const x = 16 * Math.pow(Math.sin(t), 3) / 16; const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; pts.push({ x: x * 0.95, y: y * 0.95 }); }
      break;
    case "estrela": { const p: Pt[] = []; for (let i = 0; i < 10; i++) { const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2; const r = i % 2 === 0 ? 0.92 : 0.38; p.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r }); } poly(p, 1); break; }
    case "raio": poly([{ x: 0.26, y: -0.92 }, { x: -0.30, y: 0.06 }, { x: -0.02, y: 0.06 }, { x: -0.26, y: 0.92 }, { x: 0.30, y: -0.06 }, { x: 0.02, y: -0.06 }], 0.17); break;
    case "lua": a(0.10, 0, 0.72, -1.05, 4.15, 0.55); a(0.48, -0.10, 0.62, 0.95, 3.85, 0.45); break;
    case "sol":
      e(0, 0, 0.42, 0.42, 0.36);
      for (let i = 0; i < 12; i++) { const ang = (i / 12) * Math.PI * 2; l(Math.cos(ang) * 0.58, Math.sin(ang) * 0.58, Math.cos(ang) * 0.92, Math.sin(ang) * 0.92, 0.05); }
      break;
    case "infinito": for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; const d = 1 + Math.pow(Math.sin(t), 2); pts.push({ x: Math.cos(t) / d * 1.0, y: Math.sin(t) * Math.cos(t) / d * 1.0 }); } break;
    case "espiral": for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 5; const r = 0.10 + (t / (Math.PI * 5)) * 0.82; pts.push({ x: Math.cos(t) * r, y: Math.sin(t) * r }); } break;
    case "triângulo": poly([{ x: 0, y: -0.88 }, { x: 0.76, y: 0.44 }, { x: -0.76, y: 0.44 }], 0.34); break;
    case "hexágono": { const p: Pt[] = []; for (let i = 0; i < 6; i++) { const ang = (i / 6) * Math.PI * 2 - Math.PI / 2; p.push({ x: Math.cos(ang) * 0.88, y: Math.sin(ang) * 0.88 }); } poly(p, 0.17); break; }
    case "cruz": l(0, -0.88, 0, 0.88, 0.5); l(-0.56, -0.28, 0.56, -0.28, 0.5); break;
    case "olho": e(0, 0, 0.88, 0.44, 0.55); e(0, 0, 0.26, 0.26, 0.28); e(0, 0, 0.09, 0.09, 0.17); break;
    case "chave": e(-0.40, -0.40, 0.30, 0.30, 0.32); e(-0.40, -0.40, 0.12, 0.12, 0.14); l(-0.18, -0.18, 0.62, 0.62, 0.34); l(0.38, 0.38, 0.58, 0.18, 0.09); l(0.54, 0.54, 0.74, 0.34, 0.09); break;
    case "cubo":
      poly([{ x: 0, y: -0.84 }, { x: 0.72, y: -0.42 }, { x: 0.72, y: 0.42 }, { x: 0, y: 0.84 }, { x: -0.72, y: 0.42 }, { x: -0.72, y: -0.42 }], 0.14);
      l(0, -0.84, 0, 0, 0.10); l(0, 0, 0.72, -0.42, 0.08); l(0, 0, -0.72, -0.42, 0.08); l(0, 0, 0, 0.84, 0.10); break;
    case "pirâmide": poly([{ x: 0, y: -0.88 }, { x: 0.84, y: 0.58 }, { x: -0.84, y: 0.58 }], 0.28); l(0, -0.88, 0, 0.58, 0.12); l(0, -0.88, -0.84, 0.58, 0.08); l(0, -0.88, 0.84, 0.58, 0.08); break;
    case "octaedro": poly([{ x: 0, y: -0.88 }, { x: 0.62, y: 0 }, { x: 0, y: 0.88 }, { x: -0.62, y: 0 }], 0.24); l(-0.62, 0, 0.62, 0, 0.16); l(0, -0.88, 0, 0.88, 0.16); break;
    case "anel": e(0, 0, 0.84, 0.84, 0.5); e(0, 0, 0.54, 0.54, 0.5); break;
    case "tornado": for (let i = 0; i < n; i++) { const t = i / n; const y = -0.88 + t * 1.76; const r = 0.82 * (1 - t) + 0.08; const ang = t * Math.PI * 6; pts.push({ x: Math.cos(ang) * r, y }); } break;
    case "flor":
      e(0, 0, 0.16, 0.16, 0.12);
      for (let i = 0; i < 8; i++) { const ang = (i / 8) * Math.PI * 2; e(Math.cos(ang) * 0.46, Math.sin(ang) * 0.46, 0.32, 0.14, 0.10, ang); }
      l(0, 0.16, 0, 0.88, 0.06); break;
    case "árvore": poly([{ x: 0, y: -0.88 }, { x: 0.68, y: 0.10 }, { x: -0.68, y: 0.10 }], 0.30); poly([{ x: 0, y: -0.42 }, { x: 0.48, y: 0.40 }, { x: -0.48, y: 0.40 }], 0.22); l(0, 0.40, 0, 0.88, 0.14); break;
    case "casa": poly([{ x: -0.68, y: 0.88 }, { x: -0.68, y: -0.10 }, { x: 0.68, y: -0.10 }, { x: 0.68, y: 0.88 }], 0.18); poly([{ x: -0.88, y: -0.10 }, { x: 0, y: -0.88 }, { x: 0.88, y: -0.10 }], 0.16); l(-0.26, 0.36, 0.26, 0.36, 0.06); break;
    case "coroa": poly([{ x: -0.84, y: 0.58 }, { x: -0.84, y: -0.40 }, { x: -0.42, y: 0.16 }, { x: 0, y: -0.84 }, { x: 0.42, y: 0.16 }, { x: 0.84, y: -0.40 }, { x: 0.84, y: 0.58 }], 0.14); l(-0.84, 0.58, 0.84, 0.58, 0.16); break;
    case "espada": l(0, -0.92, 0, 0.40, 0.40); l(-0.40, 0.26, 0.40, 0.26, 0.18); l(0, 0.40, 0, 0.88, 0.22); e(0, 0.94, 0.11, 0.09, 0.10); break;
    case "escudo": a(0, -0.32, 0.74, 0.15, Math.PI - 0.15, 0.42); l(-0.72, -0.20, -0.52, 0.58, 0.18); l(0.72, -0.20, 0.52, 0.58, 0.18); l(-0.52, 0.58, 0, 0.92, 0.12); l(0.52, 0.58, 0, 0.92, 0.12); break;
    case "diamante": poly([{ x: 0, y: -0.88 }, { x: 0.68, y: -0.20 }, { x: 0, y: 0.88 }, { x: -0.68, y: -0.20 }], 0.18); l(-0.68, -0.20, 0.68, -0.20, 0.14); l(0, -0.88, 0, 0.88, 0.10); break;
    case "algas Grok":
      for (let strand = 0; strand < 5; strand++) {
        const bx = -0.64 + strand * 0.32;
        const amp = 0.10 + (strand % 3) * 0.04;
        const steps = Math.max(8, Math.round(n * 0.16));
        for (let i = 0; i < steps; i++) {
          const tt = i / (steps - 1);
          pts.push({ x: bx + Math.sin(tt * Math.PI * 3 + strand * 1.7) * amp, y: -0.82 + tt * 1.64 });
        }
      }
      e(0, 0.82, 0.42, 0.10, 0.08);
      break;
    default: e(0, 0, 0.68, 0.68, 1); break;
  }
  addShapeDetail(name, pts, rand);
  while (pts.length < 8) pts.push({ x: 0, y: 0 });
  return pts;
}
function buildNeverRepeatShapePoints(count: number, seed: number): Pt[] {
  const rand = mulberry(seed);
  const harmonics = 2 + Math.floor(rand() * 4);
  const amps: number[] = []; const phases: number[] = [];
  for (let h = 0; h < harmonics; h++) { amps.push(0.12 + rand() * 0.38); phases.push(rand() * Math.PI * 2); }
  const twist = (rand() - 0.5) * 1.6; const pinch = 0.55 + rand() * 0.8; const lobes = 3 + Math.floor(rand() * 5);
  const pts: Pt[] = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    let r = 0.62;
    for (let h = 0; h < harmonics; h++) { r += amps[h] * Math.sin(t * (h + 2) + phases[h]); }
    r *= 1 + 0.18 * Math.sin(t * lobes + seed * 0.01);
    const ang = t + Math.sin(t * 2 + seed) * 0.12 + twist * 0.12;
    pts.push({ x: Math.cos(ang) * r * pinch, y: Math.sin(ang) * r, z: Math.sin(i * 0.7 + seed) * 0.38 });
  }
  const innerN = Math.floor(count * 0.12);
  const ia = rand() * Math.PI * 2; const il = 0.25 + rand() * 0.55;
  for (let i = 0; i < innerN; i++) { const tt = i / Math.max(1, innerN - 1); pts.push({ x: Math.cos(ia) * il * tt + (rand() - 0.5) * 0.02, y: Math.sin(ia) * il * tt + (rand() - 0.5) * 0.02 }); }
  return pts;
}
function buildTokenPoints(token: string, count: number, seed: number): Pt[] {
  const rand = mulberry(seed);
  const pts: Pt[] = [];
  const n = Math.max(48, count);
  const l = (x1: number, y1: number, x2: number, y2: number, k: number) => pushLine(pts, x1, y1, x2, y2, Math.round(n * k), rand);
  const a = (cx: number, cy: number, r: number, a0: number, a1: number, k: number) => pushArc(pts, cx, cy, r, a0, a1, Math.round(n * k));
  const poly = (p: Pt[], k: number) => pushPoly(pts, p, Math.max(3, Math.round(n * k / Math.max(1, p.length))), rand);
  if (token === "BTC") {
    // Moeda 3D: anel externo + anel interno + núcleo — silhueta, nunca letra.
    a(0, 0, 0.82, 0, Math.PI * 2, 0.42); a(0, 0, 0.58, 0, Math.PI * 2, 0.30);
    poly([{ x: 0, y: -0.34 }, { x: 0.20, y: 0 }, { x: 0, y: 0.34 }, { x: -0.20, y: 0 }], 0.14);
    l(-0.82, -0.30, -0.82, 0.30, 0.06); l(0.82, -0.30, 0.82, 0.30, 0.06);
  } else if (token === "ETH") {
    poly([{ x: 0, y: -0.78 }, { x: 0.52, y: 0 }, { x: 0, y: 0.26 }, { x: -0.52, y: 0 }], 0.30);
    poly([{ x: 0, y: 0.26 }, { x: 0.52, y: 0 }, { x: 0, y: 0.78 }, { x: -0.52, y: 0 }], 0.30);
    l(0, -0.78, 0, 0.78, 0.10);
  } else if (token === "USDT") {
    // Moeda 3D: anel + onda interna — silhueta, nunca letra.
    a(0, 0, 0.82, 0, Math.PI * 2, 0.42); a(0, 0, 0.52, 0, Math.PI * 2, 0.26);
    poly([{ x: -0.52, y: 0.12 }, { x: -0.26, y: -0.12 }, { x: 0, y: 0.12 }, { x: 0.26, y: -0.12 }, { x: 0.52, y: 0.12 }], 0.16);
  } else if (token === "BNB") {
    poly([{ x: 0, y: -0.80 }, { x: 0.58, y: -0.12 }, { x: 0, y: 0.56 }, { x: -0.58, y: -0.12 }], 0.38);
    poly([{ x: 0, y: -0.42 }, { x: 0.30, y: -0.12 }, { x: 0, y: 0.18 }, { x: -0.30, y: -0.12 }], 0.24);
    poly([{ x: 0, y: -0.24 }, { x: 0.12, y: -0.12 }, { x: 0, y: 0 }, { x: -0.12, y: -0.12 }], 0.12);
  } else if (token === "ICP") {
    // Orbe 3D: círculo + losangos empilhados — silhueta, nunca letra.
    a(0, 0, 0.82, 0, Math.PI * 2, 0.40);
    poly([{ x: 0, y: -0.52 }, { x: 0.30, y: -0.18 }, { x: 0, y: 0.16 }, { x: -0.30, y: -0.18 }], 0.18);
    poly([{ x: 0, y: 0.16 }, { x: 0.30, y: 0.50 }, { x: 0, y: 0.84 }, { x: -0.30, y: 0.50 }], 0.18);
    a(0, -0.18, 0.10, 0, Math.PI * 2, 0.10);
  } else if (token === "SHIBA INU") {
    poly([{ x: -0.68, y: -0.18 }, { x: -0.58, y: -0.82 }, { x: -0.22, y: -0.34 }, { x: 0.22, y: -0.34 }, { x: 0.58, y: -0.82 }, { x: 0.68, y: -0.18 }, { x: 0.40, y: 0.56 }, { x: -0.40, y: 0.56 }], 0.60);
    l(-0.28, 0.20, 0.28, 0.20, 0.08); l(0, 0.20, 0, 0.56, 0.06);
    poly([{ x: -0.28, y: -0.10 }, { x: -0.15, y: -0.20 }, { x: -0.28, y: -0.30 }, { x: -0.41, y: -0.20 }], 0.08);
    poly([{ x: 0.28, y: -0.10 }, { x: 0.41, y: -0.20 }, { x: 0.28, y: -0.30 }, { x: 0.15, y: -0.20 }], 0.08);
  } else {
    a(-0.48, 0, 0.36, 0.85, Math.PI * 2 - 0.85, 0.28);
    a(0.02, 0, 0.36, 0.85, Math.PI * 2 - 0.85, 0.28);
    a(0.50, 0, 0.30, 0.55, Math.PI * 2 - 0.55, 0.22);
    l(0.50, 0, 0.80, 0, 0.06);
  }
  return pts;
}
type OfficialMeta = {
  orbitR: number; orbitAngle: number; orbitSpeed: number; orbitDir: number;
  phase: number; zigFreq: number; zigAmp: number; baseMax: number;
  response: number; trail: number; hoverR: number; dartSeed: number;
};
type BeePalette = { body: string; head: string; wing: string; stripe: string; cube: string };
const BATER_ASA_VELOCIDADE_DA_LUZ = 299792458;
function wingFlap(t: number, seed: number, group: number) {
  void group;
  return Math.sin(t * BATER_ASA_VELOCIDADE_DA_LUZ + seed * 7.3);
}
function beeHeading(vx: number, vy: number, t: number, seed: number, group: number) {
  const sp2 = vx * vx + vy * vy;
  if (sp2 > 196) return Math.atan2(vy, vx);
  // Grupo 1 (0): giro 100% lento. Grupo 2 (1): giro normal. Grupo 3 (2): giro da luz.
  const spin = group === 2 ? 2.4 : group === 1 ? 0.9 : 0.12;
  return t * spin + seed;
}
// Projeção 3D real para os desenhos: rotação 360° reta nos eixos X/Y + perspectiva.
// O ponto 3D (x, y, z) vira um ponto 2D com escala de profundidade — volume, não letra.
function project3D(pt: Pt, t: number) {
  // MENOR QUALIDADE: rotação 360° reta em um único eixo, sem perspectiva, sem 2ª rotação.
  const z = pt.z ?? 0;
  const rotY = t * 0.7;
  const cosY = Math.cos(rotY); const sinY = Math.sin(rotY);
  return { x: pt.x * cosY + z * sinY, y: pt.y, depth: 1 };
}
function setBeeTransform(ctx: CanvasRenderingContext2D, dpr: number, px: number, py: number, angle: number) {
  const c = Math.cos(angle); const s = Math.sin(angle);
  ctx.setTransform(dpr * c, dpr * s, -dpr * s, dpr * c, dpr * px, dpr * py);
}
// MÉDIA — MENOR QUALIDADE: só 3 rects planos. Forma de abelha, cor oficial, sem detalhe.
function drawBeeMedium(ctx: CanvasRenderingContext2D, dpr: number, px: number, py: number, size: number, angle: number, flap: number, pal: BeePalette, _isBaby: boolean, _glow?: string | null) {
  const s = size;
  setBeeTransform(ctx, dpr, px, py, angle);
  ctx.fillStyle = pal.wing;
  ctx.fillRect(-s * 0.72, -s * 0.88 - flap * s * 0.18, s * 1.24, s * 0.26);
  ctx.fillStyle = pal.body;
  ctx.fillRect(-s * 1.22, -s * 0.44, s * 2.06, s * 0.88);
  ctx.fillStyle = pal.head;
  ctx.fillRect(s * 0.58, -s * 0.32, s * 0.76, s * 0.64);
}
// CHEIA — 13 oficiais. MENOR QUALIDADE: só 3 rects planos, sem aura extra, sem brilho, sem detalhe.
function drawBeeFull(ctx: CanvasRenderingContext2D, dpr: number, px: number, py: number, size: number, angle: number, flap: number, pal: BeePalette, _isBaby: boolean, _glow?: string | null) {
  const s = size;
  setBeeTransform(ctx, dpr, px, py, angle);
  ctx.fillStyle = pal.wing;
  ctx.fillRect(-s * 0.82, -s * 0.96 - flap * s * 0.22, s * 1.44, s * 0.30);
  ctx.fillStyle = pal.body;
  ctx.fillRect(-s * 1.30, -s * 0.46, s * 2.16, s * 0.92);
  ctx.fillStyle = pal.head;
  ctx.fillRect(s * 0.56, -s * 0.34, s * 0.80, s * 0.68);
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    let performanceMode = "MINIMO";
    try { performanceMode = window.localStorage.getItem("crypy-bee-performance") || "MINIMO"; } catch (_) {}
    const isMobilePerformance = window.matchMedia("(pointer: coarse)").matches;
    let isReducedEffects = performanceMode === "MINIMO" || performanceMode === "MEDIO";
    let MOBILE_FRAME_INTERVAL_MS = performanceMode === "MINIMO" ? 1000 / 30 : performanceMode === "MEDIO" ? 1000 / 45 : performanceMode === "ALTO" ? 1000 / 60 : 0;
    let MOBILE_NANOBOT_STRIDE = performanceMode === "MINIMO" ? 15 : performanceMode === "MEDIO" ? 5 : 1;
    const applyPerformanceMode = (mode: string) => {
      const valid = ["MINIMO", "MEDIO", "ALTO", "NVIDIA TOP"];
      if (!valid.includes(mode)) return;
      performanceMode = mode;
      isReducedEffects = mode === "MINIMO" || mode === "MEDIO";
      MOBILE_FRAME_INTERVAL_MS = mode === "MINIMO" ? 1000 / 30 : mode === "MEDIO" ? 1000 / 45 : mode === "ALTO" ? 1000 / 60 : 0;
      MOBILE_NANOBOT_STRIDE = mode === "MINIMO" ? 15 : mode === "MEDIO" ? 5 : 1;
      quantumActiveCount = 0;
      if (mode === "MINIMO" || mode === "MEDIO") {
        for (let q = 0; q < QUANTUM_MAX; q++) quantum[q].active = false;
        explosionBurst = 0;
      }
    };
    const onPerformanceModeChange = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      applyPerformanceMode(detail && detail.mode ? detail.mode : performanceMode);
    };
    const onPerformanceStorage = (event: StorageEvent) => {
      if (event.key === "crypy-bee-performance" && event.newValue) applyPerformanceMode(event.newValue);
    };
    window.addEventListener("crypy:bee-performance-change", onPerformanceModeChange);
    window.addEventListener("storage", onPerformanceStorage);
    let lastRenderedFrame = 0;
    let raf = 0; let width = 0; let height = 0; let dpr = 1; let cx = 0; let cy = 0; let maxR = 0;
    let officials: { x: number; y: number; vx: number; vy: number; px: number; py: number }[] = [];
    let officialsMeta: OfficialMeta[] = [];
    let agents: Agent[] = [];
    let initialized = false;
    let mouseX = 0; let mouseY = 0; let mouseVX = 0; let mouseVY = 0; let prevMouseX = 0; let prevMouseY = 0; let hasMouse = false;
    let shapeDeck: string[] = []; let shapeDeckIdx = 0; let shapePts: Pt[] = [];
    let shapeCX = 0; let shapeCY = 0; let shapeScale = 120; let shapeSeed = 1; let shapeCounter = 0;
    let globalTick = 0; let nextGlobalTickAt = 0; let globalWindX = 0; let globalWindY = 0; let globalSwirl = 0;
    let nextShapeAt = 0; let tokenIdx = 0; let tokenPts: Pt[] = []; let nextTokenAt = 0;
    let wasIdle = false;
    let leaderDecisionX = 0; let leaderDecisionY = 0; let nextDecisionAt = 0;
    let cyclePhase: "bee" | "drawing" = "bee";
    let cycleEndsAt = 0; let cycleStarted = false; let drawingBlend = 0;
    let cycleCount = 0; let cycleBehavior = "desenho-novo"; let learnedFlight = 0;
    // SEM BOLINHA DO MOUSE PARA MUDAR O DESENHO: nenhum gatilho manual — só o ciclo automático.
    let drawingKind: "shape" | "token" = "shape"; let drawingCount = 0;
    let frameCount = 0;
    const quantum: Quantum[] = [];
    for (let q = 0; q < QUANTUM_MAX; q++) quantum.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 1, color: 0, seed: q * 0.731 });
    let quantumCursor = 0;
    let dispersalBlend = 0;
    let explosionBurst = 0;
    // Contador da regra NEXUS: 0 = ainda não explodiu | 1 = explosão NEXUS feita | >=2 = surpresa.
    let explosionCount = 0;
    let nexusExplosionDone = false;
    let nexusEnergy = 0;
    let surprisePattern = 0;
    let surpriseSeed = 1;
    let quantumActiveCount = 0;
    const palettes: BeePalette[] = [];
    const nanoPalettes: BeePalette[] = [];
    // Paleta adaptada do Grupo 3: mesma base de cada oficial, deslocada para a harmonia do momento.
    const g3Palettes: BeePalette[] = [];
    const redPal: BeePalette = { body: `rgba(${ANAGLIFO_VERMELHO},1)`, head: `rgba(${ANAGLIFO_VERMELHO},1)`, wing: "rgba(255,255,255,0.85)", stripe: `rgba(${ANAGLIFO_VERMELHO},1)`, cube: `rgba(${ANAGLIFO_VERMELHO},1)` };
    const bluePal: BeePalette = { body: `rgba(${ANAGLIFO_AZUL},1)`, head: `rgba(${ANAGLIFO_AZUL},1)`, wing: "rgba(255,255,255,0.85)", stripe: `rgba(${ANAGLIFO_AZUL},1)`, cube: `rgba(${ANAGLIFO_AZUL},1)` };
    for (let i = 0; i < OFFICIALS; i++) {
      palettes.push({ body: "", head: "", wing: "", stripe: "", cube: "" });
      nanoPalettes.push({ body: "", head: "", wing: "", stripe: "", cube: "" });
      g3Palettes.push({ body: "", head: "", wing: "", stripe: "", cube: "" });
    }
    const shuffleDeck = () => {
      const r = mulberry((Date.now() % 100000) + 7 + shapeDeckIdx * 13);
      shapeDeck = [...ALL_SHAPES];
      for (let i = shapeDeck.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [shapeDeck[i], shapeDeck[j]] = [shapeDeck[j], shapeDeck[i]]; }
      shapeDeckIdx = 0;
    };
    shuffleDeck();
    const usedShapeSeeds = new Set<number>();
    const usedBehaviors: string[] = [];
    let entropyCounter = 0;
    const learnedMemory: string[] = [];
    const pickShape = (now: number) => {
      shapeCounter += 1;
      entropyCounter += 1;
      let candidate = Math.floor(now) + entropyCounter * 7919 + shapeCounter * 104729 + Math.floor(Math.random() * 100000);
      while (usedShapeSeeds.has(candidate)) { candidate += 7919; entropyCounter += 1; }
      usedShapeSeeds.add(candidate);
      shapeSeed = candidate;
      learnedMemory.push(`forma:${candidate}`);
      if (learnedMemory.length > 400) learnedMemory.splice(0, learnedMemory.length - 400);
      shapePts = buildNeverRepeatShapePoints(360, shapeSeed);
      const r = mulberry(shapeSeed + 5);
      shapeCX = (r() - 0.5) * width * 0.52;
      shapeCY = (r() - 0.5) * height * 0.52;
      shapeScale = Math.min(width, height) * (0.30 + r() * 0.20);
      nextShapeAt = now + TROCA_HOLOGRAMA_MS;
    };
    const pickLearnedBehavior = (now: number): string => {
      entropyCounter += 1;
      const pool = ["desenho-novo", "dispersao-3-grupos", "explosao-quantica", "exploracao-lenta", "espiral-livre", "onda-nova", "voo-zigue-zague", "holograma-3d", "token-novo", "perseguicao-leve"];
      const recent = usedBehaviors.slice(-4);
      const fresh = pool.filter((b) => !recent.includes(b));
      const list = fresh.length > 0 ? fresh : pool;
      const chosen = list[Math.floor(Math.random() * list.length)];
      usedBehaviors.push(chosen);
      learnedMemory.push(`comportamento:${chosen}:${Math.floor(now)}:${entropyCounter}`);
      if (usedBehaviors.length > 60) usedBehaviors.splice(0, usedBehaviors.length - 60);
      return chosen;
    };
    const pickToken = (now: number) => {
      // FORMA 3D DO TOKEN, SEM ESCREVER: a silhueta ganha profundidade (z) e vira volume.
      // Nenhum nome é desenhado — só os corpos dos nanobots formando a forma 3D.
      tokenPts = buildTokenPoints(TOKENS[tokenIdx], 120, (now % 80000) + tokenIdx * 331).map((pt, idx) => ({ ...pt, z: ((idx % 7) - 3) * 0.32 }));
      nextTokenAt = now + 7000;
    };
    const startDrawing = (now: number) => {
      drawingCount += 1;
      drawingKind = drawingCount % 2 === 1 ? "shape" : "token";
      const r = mulberry((Math.floor(now / 1000) % 100000) + drawingCount * 7919 + 11);
      const ccx = mouseX + (r() - 0.5) * 64; const ccy = mouseY + (r() - 0.5) * 64;
      const sc = Math.min(width, height) * (0.30 + r() * 0.16);
      shapeCX = ccx; shapeCY = ccy; shapeScale = sc; leaderDecisionX = ccx; leaderDecisionY = ccy;
      if (drawingKind === "shape") { pickShape(now); shapeCX = ccx; shapeCY = ccy; shapeScale = sc; }
      else { tokenIdx = Math.max(0, Math.floor(drawingCount / 2) - 1) % TOKENS.length; pickToken(now); }
    };
    pickToken(performance.now());
    const spawnQuantum = (x: number, y: number, vx: number, vy: number, life: number, size: number, color: number) => {
      for (let k = 0; k < QUANTUM_MAX; k++) {
        quantumCursor = (quantumCursor + 1) % QUANTUM_MAX;
        const q = quantum[quantumCursor];
        if (!q.active) { q.active = true; q.x = x; q.y = y; q.vx = vx; q.vy = vy; q.life = life; q.maxLife = life; q.size = size; q.color = color; quantumActiveCount += 1; return; }
      }
    };
    const triggerQuantumExplosion = (now: number) => {
      explosionCount += 1;
      const isNexus = explosionCount === 1 && !nexusExplosionDone && PRIMEIRA_EXPLOSAO === "NEXUS";
      if (isNexus) nexusExplosionDone = true;
      // SURPRESA: a cada explosão depois da 1ª, um padrão novo, sorteado na hora, nunca repetido em sequência.
      surpriseSeed = Math.floor(now) + explosionCount * 7919 + Math.floor(Math.random() * 100000);
      const sr = mulberry(surpriseSeed);
      surprisePattern = isNexus ? -1 : Math.floor(sr() * 6);
      explosionBurst = 1;
      nexusEnergy = isNexus ? 1 : 0;
      const r = mulberry((Math.floor(now / 1000) % 100000) + 424243 + explosionCount * 331 + surpriseSeed);
      if (isNexus) {
        // 1ª VEZ — EXPLOSÃO NEXUS: assinatura única. 3 feixes (3 grupos) a partir do centro do enxame,
        // dispersão dos 3 grupos, liberação das 8.977. Grupo 1 lento, Grupo 2 normal, Grupo 3 luz.
        // Sem círculo, sem quadrado, sem anel, sem texto — só dispersão pura em rects.
        const burstN = 620;
        for (let k = 0; k < burstN; k++) {
          const feixe = k % 3;
          const oi = NEXUS_OFICIAIS[k % NEXUS_OFICIAIS.length];
          const host = officials[oi];
          const hx = host ? host.x : mouseX; const hy = host ? host.y : mouseY;
          const bx = mouseX * 0.35 + hx * 0.65 + (r() - 0.5) * 30;
          const by = mouseY * 0.35 + hy * 0.65 + (r() - 0.5) * 30;
          const baseAng = feixe * (Math.PI * 2 / 3) + (r() - 0.5) * 0.9;
          const spread = (r() - 0.5) * 0.55;
          const ang = baseAng + spread;
          const tier = r();
          const speed = feixe === 0 ? 26 + r() * 62 : feixe === 1 ? 110 + r() * 190 : 320 + r() * 520;
          const vx = Math.cos(ang) * speed; const vy = Math.sin(ang) * speed;
          const nexusColor = k % NEXUS_COLORS.length;
          // Mapeia a assinatura NEXUS para a paleta quântica sem criar círculo/quadrado: dourado/branco/ciano.
          const colorIdx = nexusColor === 0 ? 7 : nexusColor === 1 ? 0 : nexusColor === 2 ? 6 : nexusColor === 3 ? 1 : nexusColor === 4 ? 0 : 5;
          spawnQuantum(bx, by, vx, vy, 0.7 + r() * 1.4, 0.7 + r() * 1.9, colorIdx);
        }
        for (let k = 0; k < 30; k++) {
          const ang = r() * Math.PI * 2; const sp = 10 + r() * 40;
          spawnQuantum(mouseX + (r() - 0.5) * 12, mouseY + (r() - 0.5) * 12, Math.cos(ang) * sp, Math.sin(ang) * sp, 0.4 + r() * 0.4, 1.8 + r() * 1.6, 7);
        }
        return;
      }
      // RESTO = SURPRESA: cada explosão sorteia origem, padrão, velocidade e vida — nunca igual à anterior.
      const GRUPO3_OFICIAIS = [3, 6, 9];
      const harmoniaAgora = harmoniaGlobal(now / 1000);
      const burstN = 240 + Math.floor(sr() * 260);
      const origemX = mouseX * (0.25 + sr() * 0.5) + (sr() - 0.5) * 90;
      const origemY = mouseY * (0.25 + sr() * 0.5) + (sr() - 0.5) * 90;
      const espiral = surprisePattern === 1;
      const onda = surprisePattern === 2;
      const cruz = surprisePattern === 3;
      for (let k = 0; k < burstN; k++) {
        const oi = GRUPO3_OFICIAIS[k % GRUPO3_OFICIAIS.length];
        const host = officials[oi];
        const hx = host ? host.x : 0; const hy = host ? host.y : 0;
        const bx = origemX * 0.45 + hx * 0.55 + (r() - 0.5) * (24 + sr() * 60);
        const by = origemY * 0.45 + hy * 0.55 + (r() - 0.5) * (24 + sr() * 60);
        let ang = r() * Math.PI * 2;
        if (espiral) ang = (k / Math.max(1, burstN)) * Math.PI * 4 + r() * 0.7;
        if (onda) ang = Math.sin(k * 0.35 + surpriseSeed) * 1.1 + (k % 2 === 0 ? 0 : Math.PI);
        if (cruz) ang = Math.floor(r() * 4) * (Math.PI / 2) + (r() - 0.5) * 0.5;
        const tier = r();
        const mult = surprisePattern === 4 ? 1.7 : surprisePattern === 5 ? 0.55 : 1;
        const speed = (tier < 0.34 ? 30 + r() * 70 : tier < 0.78 ? 110 + r() * 190 : 320 + r() * 420) * mult;
        const vx = Math.cos(ang) * speed; const vy = Math.sin(ang) * speed;
        const corHarmonica = Math.floor(((harmoniaAgora + (k % 5) * 22 + r() * 14 + surprisePattern * 37) % 360) / 360 * QUANTUM_COLORS.length) % QUANTUM_COLORS.length;
        spawnQuantum(bx, by, vx, vy, 0.45 + r() * (0.9 + sr() * 0.7), 0.7 + r() * 1.9, corHarmonica);
      }
      for (let k = 0; k < 50; k++) {
        const ang = r() * Math.PI * 2; const sp = (12 + r() * 55) * (surprisePattern === 4 ? 1.6 : 1);
        spawnQuantum(origemX + (r() - 0.5) * 14, origemY + (r() - 0.5) * 14, Math.cos(ang) * sp, Math.sin(ang) * sp, 0.35 + r() * 0.4, 1.6 + r() * 1.6, 0);
      }
    };
    const buildOfficials = () => {
      officials = []; officialsMeta = [];
      const rand = mulberry(1313);
      for (let i = 0; i < OFFICIALS; i++) {
        if (i === 0) officials.push({ x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0 });
        else { const a = ((i - 1) / 12) * Math.PI * 2 - Math.PI / 2; const r = Math.min(180, maxR * 0.22); officials.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, vx: 0, vy: 0, px: Math.cos(a) * r, py: Math.sin(a) * r }); }
        const isLeader = i === 0;
        officialsMeta.push({ orbitR: isLeader ? 4 + rand() * 5 : 10 + rand() * 18, orbitAngle: rand() * Math.PI * 2, orbitSpeed: (0.55 + rand() * 0.95) * (rand() > 0.5 ? 1 : -1), orbitDir: rand() > 0.5 ? 1 : -1, phase: rand() * Math.PI * 2, zigFreq: 2.2 + rand() * 2.2, zigAmp: isLeader ? 2.5 + rand() * 3 : 3.5 + rand() * 4.5, baseMax: isLeader ? 155 + rand() * 30 : 125 + rand() * 65, response: 4.2 + rand() * 2.4, trail: 3 + rand() * 5, hoverR: isLeader ? 3 : 8 + rand() * 10, dartSeed: rand() * 1000 });
      }
    };
    const buildAgents = () => {
      const rand = mulberry(8977); agents = [];
      for (let i = 0; i < TOTAL; i++) {
        const isLeader = i === 0;
        const group = (isLeader ? 0 : ((i - 1) % 3)) as 0 | 1 | 2;
        const isOfficial = i < OFFICIALS; const isBee = i < BEES;
        const kind: Agent["kind"] = isOfficial ? "official" : isBee ? "bee" : "nano";
        let officialIndex = 0; let hostBee = -1; let homeX = 0; let homeY = 0;
        if (isOfficial) { officialIndex = i; const ha = rand() * Math.PI * 2; const hr = Math.sqrt(rand()) * 7; homeX = Math.cos(ha) * hr; homeY = Math.sin(ha) * hr; }
        else if (isBee) { officialIndex = (i - OFFICIALS) % OFFICIALS; const ha = rand() * Math.PI * 2; const hr = (0.18 + Math.sqrt(rand()) * 0.62) * maxR; homeX = Math.cos(ha) * hr; homeY = Math.sin(ha) * hr * 0.92; }
        else { const nanoIndex = i - BEES; officialIndex = nanoIndex % OFFICIALS; hostBee = OFFICIALS + (nanoIndex % HIDDEN_BEES); const ha = rand() * Math.PI * 2; const hr = (0.15 + Math.sqrt(rand()) * 0.70) * maxR; homeX = Math.cos(ha) * hr; homeY = Math.sin(ha) * hr * 0.92; }
        const outAngle = rand() * Math.PI * 2; const outR = (0.22 + Math.pow(rand(), 0.72) * 0.78) * maxR * (0.82 + rand() * 0.28);
        const outX = Math.cos(outAngle) * outR; const outY = Math.sin(outAngle) * outR * 0.94;
        const dAngle = rand() * Math.PI * 2; const dR = (0.25 + Math.pow(rand(), 0.6) * 0.95) * maxR * 1.55;
        const dispX = Math.cos(dAngle) * dR; const dispY = Math.sin(dAngle) * dR * 0.92;
        const isBaby = i === 12; const isLucy = i === 11;
        const isSecondary = isBee && !isOfficial && i >= OFFICIALS && i < OFFICIALS + 169;
        const isExplorer = false;
        const pal = paletteForOfficial(officialIndex);
        const hue = pal.hue;
        const baseSat = officialIndex === 8 ? 100 : pal.sat; const baseLight = officialIndex === 8 ? 60 : pal.light;
        const absX = officials[officialIndex] ? officials[officialIndex].x + homeX : homeX;
        const absY = officials[officialIndex] ? officials[officialIndex].y + homeY : homeY;
        const size = (isBaby || isLucy) ? 3 : i === RAINHA_INDEX ? 2 : 1.5;
        const explore = !isLeader && i % 2 === 0;
        const slowHalf = explore;
        agents.push({ kind, official: officialIndex, group, homeX, homeY, outX, outY, dispX, dispY, x: absX, y: absY, vx: 0, vy: 0, size, seed: rand() * 1000, hue, baseSat, baseLight, solve: rand(), wobble: 0.4 + rand() * 1.1, isLeader, isBaby, isLucy, isSecondary, isExplorer, hostBee, orbitAngle: rand() * Math.PI * 2, orbitRadius: 2 + rand() * 9, orbitSpeed: 0.008 + rand() * 0.03, slowHalf, explore });
      }
      if (agents.length > TOTAL) agents.length = TOTAL;
      let countGroup0 = 0; let countGroup1 = 0; let countGroup2 = 0; let countLeader = 0;
      for (const ag of agents) {
        if (ag.isLeader) countLeader += 1;
        else if (ag.group === 0) countGroup0 += 1;
        else if (ag.group === 1) countGroup1 += 1;
        else countGroup2 += 1;
      }
      void countGroup0; void countGroup1; void countGroup2; void countLeader; void TOTAL_LINKS;
    };
    const resize = () => {
      const prevMaxR = maxR; dpr = 1;
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); cx = width / 2; cy = height / 2; maxR = Math.min(width, height) * 0.46;
      if (!initialized) { buildOfficials(); buildAgents(); initialized = true; pickShape(performance.now()); }
      else if (prevMaxR > 0 && Math.abs(maxR - prevMaxR) > 0.5) { const s = maxR / prevMaxR; for (const o of officials) { o.x *= s; o.y *= s; o.vx *= s; o.vy *= s; } for (const m of officialsMeta) { m.orbitR *= s; m.zigAmp *= s; m.trail *= s; m.hoverR *= s; } for (const a of agents) { a.homeX *= s; a.homeY *= s; a.outX *= s; a.outY *= s; a.dispX *= s; a.dispY *= s; a.x *= s; a.y *= s; } }
    };
    resize(); window.addEventListener("resize", resize);
    let mode: "absorbed" | "ejecting" | "ejected" | "absorbing" = "absorbed";
    let progress = 0; let explorerProgress = 0; let lastMove = performance.now(); let lastToken = performance.now(); let tokenIndex = 0; let lastTime = performance.now();
    const setMouse = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect(); const mx = clientX - rect.left - cx; const my = clientY - rect.top - cy;
      const now = performance.now(); const dtMs = Math.max(8, now - lastMove);
      if (hasMouse) { const ivx = ((mx - prevMouseX) / dtMs) * 1000; const ivy = ((my - prevMouseY) / dtMs) * 1000; mouseVX = mouseVX * 0.55 + ivx * 0.45; mouseVY = mouseVY * 0.55 + ivy * 0.45; }
      prevMouseX = mx; prevMouseY = my; mouseX = mx; mouseY = my; hasMouse = true; lastMove = now;
      if (mode === "ejected" || mode === "ejecting") mode = "absorbing";
    };
    const onMove = (e: PointerEvent) => {
      // Toque não é cursor: em telas touch, mover o dedo nunca libera nem guia o enxame.
      if (isMobilePerformance || e.pointerType === "touch") return;
      setMouse(e.clientX, e.clientY);
      for (let i = 0; i < OFFICIALS; i++) { const a = agents[i]; if (!a) continue; const dx = a.x - mouseX, dy = a.y - mouseY; const d2 = dx * dx + dy * dy; if (d2 < 9000) { const inv = 0.35 / (Math.sqrt(d2) + 1); a.vx += dx * inv; a.vy += dy * inv; officials[i].vx += dx * inv; officials[i].vy += dy * inv; } }
    };
    // REMOVIDO: bolinha do mouse para mudar o desenho — sem wheel, sem mousedown, sem click.
    // O mouse só move/posiciona o enxame (pointermove/touch); o desenho troca sozinho no ciclo de 10s.
    // Toque apenas calibra o estado ativo: mantém os nanobots recolhidos enquanto o dedo se move,
    // mas nunca reposiciona o enxame nem transforma o dedo em cursor.
    const onTouchActivity = () => { if (isMobilePerformance) lastMove = performance.now(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchstart", onTouchActivity, { passive: true });
    window.addEventListener("touchmove", onTouchActivity, { passive: true });
    const exploreTarget = (a: Agent, tt: number) => {
      const bucket = Math.floor(tt / 5 + a.seed * 0.17);
      const rx = hashRand(bucket * 131 + a.seed * 17.3 + 3);
      const ry = hashRand(bucket * 197 + a.seed * 29.7 + 11);
      const rangeX = Math.max(maxR * 1.7, width * 0.44);
      const rangeY = Math.max(maxR * 1.7, height * 0.44);
      return { x: (rx * 2 - 1) * rangeX, y: (ry * 2 - 1) * rangeY };
    };
    const ease = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    // EQUILÍBRIO: Grupo 1 = 0.08 (100% lento) | Grupo 2 = 1 (normal) | Grupo 3 = 2.8 (luz).
    // O fator do Grupo 2 é exatamente 1 — nem rápido, nem lento — e fica no meio.
    const groupSlow = (g: number) => (g === 2 ? 2.8 : g === 1 ? 1 : 0.08);
    const frame = (now: number) => {
      // Mobile em modo desempenho: limitar a 30 FPS sem acumular frames atrasados.
      if (MOBILE_FRAME_INTERVAL_MS > 0 && now - lastRenderedFrame < MOBILE_FRAME_INTERVAL_MS) {
        raf = requestAnimationFrame(frame);
        return;
      }
      lastRenderedFrame = now;
      const dt = Math.min(32, now - lastTime); lastTime = now; const dtSec = Math.max(0.001, dt / 1000); const t = now / 1000;
      frameCount += 1;
      const idle = LIBERAR_APOS_3S_PARADO && now - lastMove > MOUSE_PARADO_MS;
      const idleForCycle = idle;
      if (!idleForCycle) { wasIdle = false; nextDecisionAt = 0; cycleStarted = false; cyclePhase = "bee"; }
      else {
        wasIdle = true;
        if (!cycleStarted) {
          cycleStarted = true; cyclePhase = "bee"; cycleEndsAt = now + CICLO_10S_MS;
          cycleCount += 1; cycleBehavior = pickLearnedBehavior(now); learnedFlight += 1;
          if (!isReducedEffects) triggerQuantumExplosion(now);
        } else if (now >= cycleEndsAt) {
          cycleEndsAt = now + CICLO_10S_MS;
          cycleCount += 1; cycleBehavior = pickLearnedBehavior(now); learnedFlight += 1;
          if (cyclePhase === "drawing") { cyclePhase = "bee"; if (!isReducedEffects) triggerQuantumExplosion(now); }
          else { cyclePhase = "drawing"; startDrawing(now); }
          void cycleBehavior; void learnedFlight;
        }
      }
      const dispersalTarget = cyclePhase === "bee" && idleForCycle ? 1 : 0;
      dispersalBlend += (dispersalTarget - dispersalBlend) * (1 - Math.exp(-dtSec * 2.6));
      if (Math.abs(dispersalTarget - dispersalBlend) < 0.001) dispersalBlend = dispersalTarget;
      explosionBurst = Math.max(0, explosionBurst - dtSec * 1.8);
      nexusEnergy = Math.max(0, nexusEnergy - dtSec * 0.9);
      void nexusEnergy;
      const drawingTarget = cyclePhase === "drawing" && idleForCycle ? 1 : 0;
      drawingBlend += (drawingTarget - drawingBlend) * (1 - Math.exp(-dtSec * 3.5));
      if (Math.abs(drawingTarget - drawingBlend) < 0.001) drawingBlend = drawingTarget;
      if (now >= nextGlobalTickAt) { globalTick += 1; entropyCounter += 1; const gr = mulberry(Math.floor(now) + globalTick * 104729 + entropyCounter * 7919 + cycleCount * 331 + 7); globalWindX = (gr() - 0.5) * 46; globalWindY = (gr() - 0.5) * 46; globalSwirl = (gr() - 0.5) * 2.2; nextGlobalTickAt = now + 1800 + gr() * 2400 + Math.floor(gr() * 997); }
      if (now - lastMove > 1200) explorerProgress = Math.min(1, explorerProgress + dt / 5500); else explorerProgress = Math.max(0, explorerProgress - dt / 650);
      const ep = ease(explorerProgress);
      if (idleForCycle) { progress += dt / 850; if (progress >= 1) { progress = 1; mode = "ejected"; } else mode = "ejecting"; }
      else { progress -= dt / 620; if (progress <= 0) { progress = 0; mode = "absorbed"; } else mode = "absorbing"; }
      if (now - lastToken > 7000) { lastToken = now; tokenIndex = (tokenIndex + 1) % TOKEN_COLORS.length; }
      void tokenIndex; void wasIdle; void nextDecisionAt;
      const p = ease(progress); const ejected = progress > 0.001;
      void ejected;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      // EXPLOSÃO QUÂNTICA — só dispersão pura em rects, sem círculo, sem anel, sem quadrado de contorno.
      // Otimizado: sem fissão por par (era O(n²) implícito), só movimento + arrasto + 1 rect por partícula.
      if (!isReducedEffects && (quantumActiveCount > 0 || explosionBurst > 0.01)) {
        ctx.globalAlpha = 1;
        for (let qi = 0; qi < QUANTUM_MAX; qi++) {
          const q = quantum[qi]; if (!q.active) continue;
          q.life -= dtSec;
          if (q.life <= 0) { q.active = false; quantumActiveCount = Math.max(0, quantumActiveCount - 1); continue; }
          q.x += q.vx * dtSec; q.y += q.vy * dtSec;
          const drag = Math.exp(-dtSec * 1.6);
          q.vx *= drag; q.vy *= drag;
          const qpx = cx + q.x; const qpy = cy + q.y;
          if (qpx < -12 || qpx > width + 12 || qpy < -12 || qpy > height + 12) { q.active = false; quantumActiveCount = Math.max(0, quantumActiveCount - 1); continue; }
          const fade = Math.min(1, q.life / (q.maxLife * 0.4));
          ctx.globalAlpha = Math.min(1, 0.35 + fade * 0.65);
          ctx.fillStyle = QUANTUM_COLORS[q.color];
          ctx.fillRect(qpx - q.size * 0.5, qpy - q.size * 0.5, Math.max(1, q.size), Math.max(1, q.size));
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
      }
      const decay = Math.exp(-dtSec * 3.2); mouseVX *= decay; mouseVY *= decay;
      const mouseSpeed = Math.sqrt(mouseVX * mouseVX + mouseVY * mouseVY); const chase = Math.min(1, mouseSpeed / 520); const hovering = 1 - chase;
      const mouseDirX = mouseSpeed > 12 ? mouseVX / mouseSpeed : 0; const mouseDirY = mouseSpeed > 12 ? mouseVY / mouseSpeed : 0;
      for (let i = 0; i < OFFICIALS; i++) {
        let cor = corOficial(i, t);
        // GRUPO 3, oficiais: adaptação iridescente em harmonia, sem perder a cor base.
        // BABY (12) nunca mexe. PRIMA/RAINHA já mudam por regra própria e não são Grupo 3.
        if (grupoDoAgente(i) === 2 && i !== 12) {
          cor = { hue: corHarmoniaGrupo3(cor.hue, t, i * 1.7 + 0.4), sat: cor.sat, light: cor.light };
        }
        const pal = palettes[i]; const npal = nanoPalettes[i];
        if (i === 12) {
          pal.body = "#000000"; pal.head = "#111111"; pal.wing = "rgba(120,255,140,0.9)"; pal.stripe = "rgba(120,255,140,1)"; pal.cube = "rgba(120,255,140,1)";
          npal.body = "#000000"; npal.head = "#0a0a0a"; npal.wing = "rgba(120,255,140,0.85)"; npal.stripe = "rgba(120,255,140,1)"; npal.cube = "rgba(120,255,140,1)";
        } else {
          const body = `hsl(${cor.hue},${cor.sat}%,${cor.light}%)`;
          const head = `hsl(${cor.hue},${cor.sat}%,${Math.min(98, cor.light + 20)}%)`;
          pal.body = body; pal.head = head; pal.wing = "rgba(255,255,255,0.92)"; pal.stripe = "rgba(0,0,0,0.82)"; pal.cube = `hsla(${(cor.hue + 180) % 360},100%,74%,1)`;
          npal.body = body; npal.head = head; npal.wing = "rgba(255,255,255,0.85)"; npal.stripe = "rgba(0,0,0,0.85)"; npal.cube = body;
        }
        // Paleta Grupo 3 para as abelhas médias: base da oficial preservada + harmonia.
        const g3 = g3Palettes[i];
        if (i === 12 || i === PRIMA_INDEX || i === RAINHA_INDEX || grupoDoAgente(i) === 2) {
          g3.body = pal.body; g3.head = pal.head; g3.wing = pal.wing; g3.stripe = pal.stripe; g3.cube = pal.cube;
        } else {
          const h3 = corHarmoniaGrupo3(cor.hue, t, i * 1.7 + 0.4);
          g3.body = `hsl(${h3},${cor.sat}%,${cor.light}%)`;
          g3.head = `hsl(${h3},${cor.sat}%,${Math.min(98, cor.light + 20)}%)`;
          g3.wing = pal.wing; g3.stripe = pal.stripe; g3.cube = `hsla(${(h3 + 180) % 360},100%,74%,1)`;
        }
      }
      const rotZ = t * ROTACAO_HOLOGRAMA_3D; const rotCos = Math.cos(rotZ); const rotSin = Math.sin(rotZ);
      const boundX = width / 2 - 4; const boundY = height / 2 - 4;
      for (let i = 0; i < OFFICIALS; i++) {
        const o = officials[i]; const m = officialsMeta[i]; if (!o || !m) continue;
        o.px = o.x; o.py = o.y;
        const ag = agents[i];
        const slowF = ag ? groupSlow(ag.group) * (ag.slowHalf ? 0.62 : 1) : 1;
        const offMoveX = Math.sin(t * 1.1 * slowF + i * 7.3 + globalTick) * 4;
        const offMoveY = Math.cos(t * 0.9 * slowF + i * 3.1) * 3;
        const personalAngle = t * (0.55 + (i % 5) * 0.12) * slowF + i * 2.17 + m.phase;
        const personalR = 10 + ((i * 37) % 10) * 1.8;
        const anchorX = idleForCycle ? leaderDecisionX : mouseX; const anchorY = idleForCycle ? leaderDecisionY : mouseY;
        const ox = anchorX + Math.cos(personalAngle) * personalR + Math.sin(t * 0.23 * slowF + i * 1.31) * 6;
        const oy = anchorY + Math.sin(personalAngle) * personalR + Math.cos(t * 0.19 * slowF + i * 0.97) * 6;
        const trailX = -mouseDirX * m.trail * chase; const trailY = -mouseDirY * m.trail * chase;
        const dx = ox - o.x, dy = oy - o.y; const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const swayX = Math.sin(t * m.zigFreq * slowF + m.phase) * m.zigAmp * 0.35 * (0.55 + chase * 0.9);
        const swayY = Math.cos(t * m.zigFreq * 1.13 * slowF + m.phase * 1.7) * m.zigAmp * 0.28;
        let desiredX = ox + trailX + swayX + offMoveX; let desiredY = oy + trailY + swayY + offMoveY;
        if (dispersalBlend > 0.001) {
          const dispAng = i * 2.399 + 0.7;
          const dispR = (0.32 + (i % 4) * 0.13) * maxR;
          let ddx = Math.cos(dispAng) * dispR; let ddy = Math.sin(dispAng) * dispR * 0.92;
          const g = ag ? ag.group : 0;
          if (g === 0) { ddx += Math.sin(t * 0.55 * slowF + i) * 16; ddy += Math.cos(t * 0.45 * slowF + i) * 16; }
          if (g === 2) { const rx = ddx * rotCos - ddy * rotSin; const ry = ddx * rotSin + ddy * rotCos; ddx = rx; ddy = ry; }
          desiredX = desiredX * (1 - dispersalBlend) + ddx * dispersalBlend;
          desiredY = desiredY * (1 - dispersalBlend) + ddy * dispersalBlend;
        }
        if (drawingBlend > 0.001) {
          const pts = drawingKind === "shape" ? shapePts : tokenPts;
          const sc = drawingKind === "shape" ? shapeScale : shapeScale * 0.85;
          if (pts.length > 0) {
            const pt = pts[Math.floor((i * pts.length) / OFFICIALS) % pts.length];
            const proj = project3D(pt, t);
            const sx = shapeCX + proj.x * sc; const sy = shapeCY + proj.y * sc;
            desiredX = desiredX * (1 - drawingBlend) + sx * drawingBlend;
            desiredY = desiredY * (1 - drawingBlend) + sy * drawingBlend;
          }
        }
        if (ag?.explore) { const et = exploreTarget(ag, t); desiredX = et.x + Math.sin(t * 0.7 + ag.seed) * 7; desiredY = et.y + Math.cos(t * 0.6 + ag.seed * 1.3) * 7; }
        const gain = (5.2 + chase * 1.6) * (slowF < 1 ? 0.62 : 1); let dvx = (desiredX - o.x) * gain; let dvy = (desiredY - o.y) * gain;
        const maxSpeed = (m.baseMax * (1 + chase * 1.9)) + (dist > 140 ? 90 : 0); const dvLen = Math.sqrt(dvx * dvx + dvy * dvy);
        if (dvLen > maxSpeed) { dvx = (dvx / dvLen) * maxSpeed; dvy = (dvy / dvLen) * maxSpeed; }
        const brake = hovering > 0.6 && dist < 14 ? 0.45 : 1; const k = 1 - Math.exp(-dtSec * m.response * brake);
        o.vx += (dvx - o.vx) * k; o.vy += (dvy - o.vy) * k;
        o.vx += Math.sin(t * 11 + m.phase + i * 1.7) * 2.2 * hovering * dtSec * 12; o.vy += Math.cos(t * 9.5 + m.phase * 1.3) * 2.2 * hovering * dtSec * 12;
        o.x += o.vx * dtSec; o.y += o.vy * dtSec;
        // Só o Grupo 3 teleporta — é a velocidade da luz. Grupo 1 nunca teleporta (100% lento).
        if (ag && ag.group === 2 && !ag.slowHalf) { o.x = teletransporteLuz(desiredX); o.y = teletransporteLuz(desiredY); o.vx = 0; o.vy = 0; }
        if (o.x > boundX) { o.x = boundX; o.vx = 0; } if (o.x < -boundX) { o.x = -boundX; o.vx = 0; }
        if (o.y > boundY) { o.y = boundY; o.vy = 0; } if (o.y < -boundY) { o.y = -boundY; o.vy = 0; }
        if (ag) { ag.x = o.x; ag.y = o.y; ag.vx = o.vx; ag.vy = o.vy; }
      }
      // NANOBOTS COMO PONTOS, EM LOTE POR COR (13 fillStyle).
      // ESCONDIDO DENTRO DAS 13 (p=0): home em escala 0.14, colado na oficial.
      // DEPOIS LIBERA TUDO (p=1): dispersão / desenho / perto do mouse, solto na tela.
      // Sem transform, sem asa, sem rotação, sem aura, sem halo. 1 sin por nanobot.
      ctx.globalAlpha = 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const shapePtsRef = drawingKind === "shape" ? shapePts : tokenPts;
      const shapeSc = drawingKind === "shape" ? shapeScale : shapeScale * 0.85;
      const useDrawing = drawingBlend > 0.001 && shapePtsRef.length > 0;
      const useDispersal = dispersalBlend > 0.001;
      for (let off = 0; off < OFFICIALS; off++) {
        const host = officials[off];
        const hx = host ? host.x : mouseX; const hy = host ? host.y : mouseY;
        // MENOR QUALIDADE: 1 cor plana por lote, sem brilho, sem camada extra.
        ctx.fillStyle = nanoPalettes[off].body;
        for (let n = off; n < NANOBOTS; n += OFFICIALS) {
          // No celular, desenhar 1 de cada 15 nanobots mantém a colmeia visível com custo menor.
          if (MOBILE_NANOBOT_STRIDE > 1 && n % MOBILE_NANOBOT_STRIDE !== 0) continue;
          const idx = BEES + n;
          const b = agents[idx];
          // SOMENTE_13_NA_TELA: antes de liberar, nanobot nem é desenhado — fica guardado dentro da oficial.
          if (ESCONDER_DENTRO_DAS_13 && p <= LIMITE_VISIVEL_ANTES_DE_LIBERAR) continue;
          const slowF = groupSlow(b.group) * (b.slowHalf ? 0.62 : 1);
          const wob = Math.sin(t * 0.6 * slowF + b.seed) * 4;
          const hiddenX = hx + b.homeX * 0.14 + wob;
          const hiddenY = hy + b.homeY * 0.14 + wob * 0.6;
          const nearR = 18 + ((idx * 13) % 48);
          const ownAngle = b.seed * 0.37 + t * (0.45 + (idx % 7) * 0.07) * slowF;
          let relX = mouseX + Math.cos(ownAngle) * nearR;
          let relY = mouseY + Math.sin(ownAngle) * nearR * 0.92;
          if (useDispersal) {
            let ddx = b.dispX; let ddy = b.dispY;
            if (b.group === 0) { ddx += Math.sin(t * 0.6 * slowF + b.seed) * 18; ddy += Math.cos(t * 0.5 * slowF + b.seed) * 18; }
            else if (b.group === 2) { const rx = ddx * rotCos - ddy * rotSin; const ry = ddx * rotSin + ddy * rotCos; ddx = rx; ddy = ry; }
            relX = relX * (1 - dispersalBlend) + ddx * dispersalBlend;
            relY = relY * (1 - dispersalBlend) + ddy * dispersalBlend;
          }
          if (useDrawing) {
            const pt = shapePtsRef[n % shapePtsRef.length];
            const proj = project3D(pt, t);
            const sx = shapeCX + proj.x * shapeSc;
            const sy = shapeCY + proj.y * shapeSc;
            relX = relX * (1 - drawingBlend) + sx * drawingBlend;
            relY = relY * (1 - drawingBlend) + sy * drawingBlend;
          }
          let tx = hiddenX * (1 - p) + relX * p;
          let ty = hiddenY * (1 - p) + relY * p;
          if (b.explore && p > 0.01) { const et = exploreTarget(b, t); tx = et.x; ty = et.y; b.x += (tx - b.x) * 0.014; b.y += (ty - b.y) * 0.014; }
          else if (b.group === 2 && !b.slowHalf && ejected) { b.x = teletransporteLuz(tx); b.y = teletransporteLuz(ty); }
          else { const nl = b.group === 0 ? 0.02 : b.group === 1 ? 0.10 : b.slowHalf ? 0.06 : 0.16; b.x += (tx - b.x) * nl; b.y += (ty - b.y) * nl; }
          if (b.x > boundX) b.x = boundX; if (b.x < -boundX) b.x = -boundX;
          if (b.y > boundY) b.y = boundY; if (b.y < -boundY) b.y = -boundY;
          const px = cx + b.x; const py = cy + b.y;
          if (px < -2 || px > width + 2 || py < -2 || py > height + 2) continue;
          // Ponto puro: 1 fillRect, sem aura, sem brilho, sem holograma duplicado.
          ctx.fillRect(px, py, NANOBOT_PX, NANOBOT_PX);
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
      // 176 ESCONDIDAS — escondidas dentro das 13 quando absorvidas (home 0.14), depois liberadas.
      ctx.globalAlpha = 1;
      for (let i = OFFICIALS; i < BEES; i++) {
        const a = agents[i]; if (a.isExplorer) continue;
        // SOMENTE_13_NA_TELA: antes de liberar, as 176 abelhas nem são desenhadas — ficam guardadas dentro das 13.
        if (ESCONDER_DENTRO_DAS_13 && p <= LIMITE_VISIVEL_ANTES_DE_LIBERAR) continue;
        a.solve += dt / 2100; if (a.solve > 1) a.solve = 0;
        const slowF = groupSlow(a.group) * (a.slowHalf ? 0.62 : 1);
        let tx: number; let ty: number;
        if (!ejected) {
          const host = officials[a.official]; const hx = host ? host.x : mouseX; const hy = host ? host.y : mouseY;
          tx = hx + a.homeX * 0.14 + Math.sin(t * 0.6 * slowF + a.seed) * 4;
          ty = hy + a.homeY * 0.14 + Math.cos(t * 0.5 * slowF + a.seed * 1.3) * 4;
        } else {
          const nearR = 14 + ((i * 29) % 42);
          const nearAng = a.seed * 0.9 + t * (0.5 + (i % 5) * 0.08) * slowF;
          tx = mouseX + Math.cos(nearAng) * nearR; ty = mouseY + Math.sin(nearAng) * nearR * 0.92;
          // Perto do mouse: Grupo 1 (0) 100% lento, Grupo 2 (1) normal, Grupo 3 (2) luz.
          const speed = a.group === 0 ? 0.06 : a.group === 1 ? 1 : 2.2; const zigA = (a.group === 0 ? 2 : a.group === 1 ? 3 : 6) * a.wobble * p;
          tx += Math.cos(t * speed * 3.1 * slowF + a.seed) * zigA + Math.sin(t * 1.1 * slowF + a.seed) * 4; ty += Math.cos(t * 0.9 * slowF + a.seed) * 3;
          const dart = Math.sin(t * 0.9 * slowF + a.seed * 3.1); if (dart > 0.965) { tx += Math.cos(a.seed * 2 + t * 2.2 * slowF) * 8 * p; ty += Math.sin(a.seed * 2 + t * 2.2 * slowF) * 8 * p; }
          if (dispersalBlend > 0.001) {
            let ddx = a.dispX; let ddy = a.dispY;
            if (a.group === 0) { ddx += Math.sin(t * 0.6 * slowF + a.seed) * 18; ddy += Math.cos(t * 0.5 * slowF + a.seed) * 18; }
            else if (a.group === 2) { const rx = ddx * rotCos - ddy * rotSin; const ry = ddx * rotSin + ddy * rotCos; ddx = rx; ddy = ry; }
            else if (a.group === 1) { const f = agents[i + 1]; if (f && f.group === 2) { ddx = ddx * 0.35 + f.dispX * 0.65; ddy = ddy * 0.35 + f.dispY * 0.65; } }
            tx = tx * (1 - dispersalBlend) + ddx * dispersalBlend;
            ty = ty * (1 - dispersalBlend) + ddy * dispersalBlend;
          }
          // Grupo 2 acompanha o Grupo 3 solto — o meio equilibra as duas forças.
          if (a.group === 1 && i + 1 < BEES) {
            const follow = agents[i + 1];
            if (follow) {
              const followAngle = a.seed * 1.7 + t * 0.21 * slowF;
              const followGap = 12 + ((i * 29) % 18);
              tx = tx * 0.42 + (follow.x + Math.cos(followAngle) * followGap) * 0.58;
              ty = ty * 0.42 + (follow.y + Math.sin(followAngle) * followGap) * 0.58;
            }
          }
          if (drawingBlend > 0.001) {
            const pts = drawingKind === "shape" ? shapePts : tokenPts;
            const sc = drawingKind === "shape" ? shapeScale : shapeScale * 0.85;
            if (pts.length > 0) {
              const pt = pts[Math.floor(((i - OFFICIALS) * pts.length) / (BEES - OFFICIALS)) % pts.length];
              const proj = project3D(pt, t);
              const sx = shapeCX + proj.x * sc; const sy = shapeCY + proj.y * sc;
              tx = tx * (1 - drawingBlend) + sx * drawingBlend;
              ty = ty * (1 - drawingBlend) + sy * drawingBlend;
            }
          }
        }
        if (a.explore && p > 0.01) { const et = exploreTarget(a, t); tx = et.x + Math.sin(t * 0.7 + a.seed) * 7; ty = et.y + Math.cos(t * 0.6 + a.seed * 1.3) * 7; }
        if (a.explore) { a.x += (tx - a.x) * 0.014; a.y += (ty - a.y) * 0.014; }
        else if (a.isSecondary) {
          const freeWobble = 1 - drawingBlend;
          tx += Math.sin(t * (0.4 + (i % 5) * 0.09) * slowF + a.seed) * 6 * freeWobble;
          ty += Math.cos(t * (0.33 + (i % 4) * 0.08) * slowF + a.seed * 1.7) * 6 * freeWobble;
          a.x += (tx - a.x) * (a.group === 0 ? 0.012 : a.group === 1 ? 0.08 : 0.035); a.y += (ty - a.y) * (a.group === 0 ? 0.012 : a.group === 1 ? 0.08 : 0.035);
        } else if (a.group === 2 && !a.slowHalf && ejected) {
          a.x = teletransporteLuz(tx); a.y = teletransporteLuz(ty);
        } else { const lerp = a.group === 0 ? 0.012 : a.group === 1 ? (mode === "absorbed" ? 0.16 : 0.08) : 0.18; a.x += (tx - a.x) * lerp + a.vx * p; a.y += (ty - a.y) * lerp + a.vy * p; }
        a.vx *= 0.88; a.vy *= 0.88;
        if (a.x > boundX) a.x = boundX; if (a.x < -boundX) a.x = -boundX;
        if (a.y > boundY) a.y = boundY; if (a.y < -boundY) a.y = -boundY;
        const s = a.size; if (s < 0.15) continue;
        const px = cx + a.x; const py = cy + a.y; if (px < -8 || px > width + 8 || py < -8 || py > height + 8) continue;
        const angle = beeHeading(a.vx, a.vy, t, a.seed, a.group);
        const flap = wingFlap(t, a.seed, a.group);
        drawBeeMedium(ctx, dpr, px, py, s, angle, flap, !isReducedEffects && a.group === 2 ? g3Palettes[a.official] : palettes[a.official], a.isBaby, !isReducedEffects && a.group === 2 && !a.isBaby ? brilhoGrupo3(t, a.seed) : null);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
      // Exploradoras do Grupo 1 — câmera lenta.
      ctx.globalAlpha = 1;
      for (let i = OFFICIALS; i < BEES; i++) {
        const a = agents[i]; if (!a.isExplorer) continue;
        if (ESCONDER_DENTRO_DAS_13 && p <= LIMITE_VISIVEL_ANTES_DE_LIBERAR) continue;
        const homeX = mouseX + Math.cos(a.seed) * 12; const homeY = mouseY + Math.sin(a.seed) * 12;
        const spanX = 38; const spanY = 32;
        const fx = 0.05 + (Math.sin(a.seed) * 0.5 + 0.5) * 0.07;
        const ex = mouseX + Math.sin(t * fx + a.seed) * spanX; const ey = mouseY + (((a.seed % 7) - 3) / 3) * spanY * 0.5;
        let tx = homeX + (ex - homeX) * ep + Math.sin(t * 1.1 + a.seed) * 4 * ep + globalWindX * 0.05 * ep;
        let ty = homeY + (ey - homeY) * ep + Math.cos(t * 0.9 + a.seed) * 3 * ep + globalWindY * 0.05 * ep;
        if (dispersalBlend > 0.001) {
          const ddx = a.dispX + Math.sin(t * 0.5 + a.seed) * 20;
          const ddy = a.dispY + Math.cos(t * 0.4 + a.seed) * 20;
          tx = tx * (1 - dispersalBlend) + ddx * dispersalBlend;
          ty = ty * (1 - dispersalBlend) + ddy * dispersalBlend;
        }
        if (drawingBlend > 0.001) {
          const pts = drawingKind === "shape" ? shapePts : tokenPts;
          const sc = drawingKind === "shape" ? shapeScale : shapeScale * 0.85;
          if (pts.length > 0) {
            const pt = pts[Math.floor(((i - OFFICIALS) * pts.length) / (BEES - OFFICIALS)) % pts.length];
            const proj = project3D(pt, t);
            tx = tx * (1 - drawingBlend) + (shapeCX + proj.x * sc) * drawingBlend;
            ty = ty * (1 - drawingBlend) + (shapeCY + proj.y * sc) * drawingBlend;
          }
        }
        a.x += (tx - a.x) * 0.028; a.y += (ty - a.y) * 0.028;
        if (ep < 0.001 && Math.sqrt((a.x - homeX) * (a.x - homeX) + (a.y - homeY) * (a.y - homeY)) < 0.6) continue;
        const s = a.size * Math.max(ep, 0.001); const px = cx + a.x; const py = cy + a.y; if (px < -8 || px > width + 8 || py < -8 || py > height + 8) continue;
        const angle = beeHeading(a.vx, a.vy, t, a.seed, a.group);
        const flap = wingFlap(t, a.seed, a.group);
        ctx.globalAlpha = Math.min(1, ep);
        drawBeeMedium(ctx, dpr, px, py, s, angle, flap, !isReducedEffects && a.group === 2 ? g3Palettes[a.official] : palettes[a.official], a.isBaby, !isReducedEffects && a.group === 2 && !a.isBaby ? brilhoGrupo3(t, a.seed) : null);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
      // 13 OFICIAIS — sempre prioridade máxima, sem espelho, sem sombra. AURA SOMENTE AQUI.
      for (let i = 0; i < OFFICIALS; i++) {
        const a = agents[i]; a.solve += dt / 2100; if (a.solve > 1) a.solve = 0;
        const tx = a.x + Math.sin(t * 1.4 + a.seed) * 1.2; const ty = a.y + Math.cos(t * 1.2 + a.seed) * 1.2;
        const s = a.size; const px = cx + tx; const py = cy + ty; if (px < -8 || px > width + 8 || py < -8 || py > height + 8) continue;
        const angle = beeHeading(officials[i].vx, officials[i].vy, t, a.seed, a.group);
        const flap = wingFlap(t, a.seed, a.group);
        if (isReducedEffects) drawBeeMedium(ctx, dpr, px, py, s, angle, flap, palettes[i], a.isBaby, null);
        else drawBeeFull(ctx, dpr, px, py, s, angle, flap, palettes[i], a.isBaby, a.group === 2 && !a.isBaby ? brilhoGrupo3(t, a.seed) : null);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("crypy:bee-performance-change", onPerformanceModeChange); window.removeEventListener("storage", onPerformanceStorage); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); window.removeEventListener("touchstart", onTouchActivity); window.removeEventListener("touchmove", onTouchActivity); };
  }, []);
  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", width: "100%", height: "100dvh", background: "transparent", overflow: "hidden" }}>
      <h1 className="sr-only">Enxame</h1>
      <canvas ref={canvasRef} aria-label="Enxame de abelhas em canvas. As 13 oficiais em forma de abelha seguem o mouse. Grupo 1 e Grupo 3 em câmera lenta, Grupo 2 na velocidade da luz. Todas as unidades aparecem na tela. Com o cursor parado, a cada 10 segundos as abelhas aprendem algo novo e formam um desenho novo que nunca se repete, voltam a voar soltas como abelhas e formam o próximo desenho novo, em ciclo infinito; a LUCY escolhe o centro do desenho. Mova o cursor para voltar a seguir o mouse." />
    </div>
  );
}
