import { useEffect, useRef, useState } from "react";
import mel from "container:///mnt/data/src/assets/8d3e796274b13009-img-u7536133876149838167-2.png";
import viva from "container:///mnt/data/src/assets/71ea5438e9c1ed5e-img-u7536133369068082817-8.png";
import lua from "container:///mnt/data/src/assets/12a3d4fccd072ae7-img-u7536133369068082817-2.png";
import flor from "container:///mnt/data/src/assets/c478e43303d498d2-img-u7536133369068082817-1.png";
import faisca from "container:///mnt/data/src/assets/b8f36c06347f6497-img-u7536133369068082817-4.png";
import eco from "container:///mnt/data/src/assets/2621a3e968efeca0-img-u7536133369068082817-3.png";
import lia from "container:///mnt/data/src/assets/6f64b0b7c332dc39-img-u7536133369068082817-5.png";
import bit from "container:///mnt/data/src/assets/1aa1afddee3509b9-img-u7536133369068082817-6.png";
import prisma from "container:///mnt/data/src/assets/d3134cf9feb1acc5-img-u7536133369068082817-7.png";
import nova from "container:///mnt/data/src/assets/8e535780500c18ef-img-u7536133876149838167-1.png";
import aura from "container:///mnt/data/src/assets/c1733b8a246d10b2-img-u7536133369068082817-9.png";
import lucy from "container:///mnt/data/src/assets/07dd46525e70f728-img-u7536133876149838167-4.png";
import baby from "container:///mnt/data/src/assets/12e94dcebd70b62d-img-u7536133876149838167-3.png";

const BEES = [
  { src: mel, alt: "mel amarelo mel" },
  { src: viva, alt: "viva laranja vivo" },
  { src: lua, alt: "lua azul noite" },
  { src: flor, alt: "flor rosa" },
  { src: faisca, alt: "faísca vermelho" },
  { src: eco, alt: "eco verde" },
  { src: lia, alt: "lia lilás" },
  { src: bit, alt: "bit prata" },
  { src: prisma, alt: "prisma colorida" },
  { src: nova, alt: "nova branca" },
  { src: aura, alt: "aura dourado claro" },
  { src: lucy, alt: "lucy bee iridescente" },
  { src: baby, alt: "baby bee preto absoluto verde neon" },
] as const;

// Multiplicação: as 11 primeiras multiplicam 5x cada (55).
// Lucy (índice 11) e Baby (índice 12) continuam 1 cada, sem duplicar.
// Total: 55 + 1 + 1 = 57. A ordem intercala as cópias por rodada, para as
// cópias da mesma abelha não nascerem grudadas em fila.
type BeeInstance = { src: string; alt: string; source: number; copy: number };
const INSTANCES: BeeInstance[] = (() => {
  const list: BeeInstance[] = [];
  for (let round = 0; round < 5; round += 1) {
    BEES.forEach((bee, source) => {
      if (source >= 11 && round > 0) return; // lucy e baby: só na rodada 0
      list.push({ src: bee.src, alt: bee.alt, source, copy: round });
    });
  }
  return list;
})();

// Lucy e Baby do mesmo tamanho de antes; as outras 11 bem minúsculas.
const SIZES = INSTANCES.map((bee) => (bee.source >= 11 ? 10 : 4));
const TOTAL = INSTANCES.length;
const PARTICLES_PER_BEE = 4;

async function callRecords(action: string, args: Record<string, unknown>) {
  try {
    const response = await fetch("actions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, args }),
    });
    if (!response.ok) return null;
    const json = await response.json();
    if (json?.error) return null;
    return json.data ?? null;
  } catch {
    return null;
  }
}

type Pattern =
  | "spiral" | "circle" | "heart" | "star" | "infinity" | "honeycomb"
  | "wave" | "zigzag" | "flower" | "crown" | "letter-b" | "letter-l"
  | "butterfly" | "diamond" | "cloud" | "lightning";

const PATTERNS: Pattern[] = [
  "spiral", "circle", "heart", "star", "infinity", "honeycomb",
  "wave", "zigzag", "flower", "crown", "letter-b", "letter-l",
  "butterfly", "diamond", "cloud", "lightning",
];

function patternOffset(pattern: Pattern, t: number, radius: number, phase: number) {
  switch (pattern) {
    case "circle": { const a = t * 0.62 + phase; return { x: Math.cos(a) * radius, y: Math.sin(a) * radius * 0.86 }; }
    case "spiral": { const a = t * 1.35 + phase; const cycle = (t % 7) / 7; const r = 10 + cycle * radius * 1.15; return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.9 }; }
    case "heart": { const a = t * 0.72 + phase; const s = radius / 16; const x = 16 * Math.pow(Math.sin(a), 3) * s; const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s; return { x, y }; }
    case "star": { const a = t * 0.58 + phase; const r = radius * (0.62 + 0.38 * Math.cos(5 * a)); return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.92 }; }
    case "infinity": { const a = t * 0.6 + phase; const d = 1 + Math.pow(Math.sin(a), 2); return { x: (radius * 1.18 * Math.cos(a)) / d, y: (radius * 1.05 * Math.sin(a) * Math.cos(a)) / d }; }
    case "honeycomb": { const a = t * 0.62 + phase; const seg = Math.PI / 3; const local = (((a % seg) + seg) % seg) - seg / 2; const r = (radius * Math.cos(Math.PI / 6)) / Math.cos(local); return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.9 }; }
    case "wave": { const span = radius * 2.5; const x = ((t * 28) % span) - span / 2; const y = Math.sin(t * 2.1 + phase) * radius * 0.48; return { x, y }; }
    case "zigzag": { const span = radius * 2.4; const progress = (((t * 0.55 + phase / (Math.PI * 2)) % 1) + 1) % 1; const x = progress * span - span / 2; const tri = progress < 0.5 ? progress * 2 : 2 - progress * 2; const y = (tri - 0.5) * radius * 1.1 + Math.sin(t * 2 + phase) * 3; return { x, y }; }
    case "flower": { const a = t * 0.58 + phase; const r = radius * (0.42 + 0.58 * Math.pow(Math.abs(Math.cos(2.5 * a)), 0.75)); return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.9 }; }
    case "crown": { const a = t * 0.6 + phase; const x = Math.cos(a) * radius * 1.18; const peaks = Math.max(0, Math.cos(3 * a)) * radius * 0.52; const y = Math.sin(a) * radius * 0.42 - peaks + radius * 0.18; return { x, y }; }
    case "letter-b": { const u = ((((t * 0.22 + phase / (Math.PI * 2)) % 1) + 1) % 1); if (u < 0.34) { const p = u / 0.34; return { x: -radius * 0.55, y: radius * 0.95 - p * radius * 1.9 }; } const a = ((u - 0.34) / 0.66) * Math.PI * 2; return { x: -radius * 0.55 + Math.cos(a) * radius * 0.58 + radius * 0.12, y: radius * 0.18 + Math.sin(a) * radius * 0.62 }; }
    case "letter-l": { const u = ((((t * 0.22 + phase / (Math.PI * 2)) % 1) + 1) % 1); if (u < 0.78) { const p = u / 0.78; return { x: -radius * 0.45, y: radius * 0.95 - p * radius * 1.9 }; } const p = (u - 0.78) / 0.22; return { x: -radius * 0.45 + p * radius * 0.9, y: radius * 0.95 }; }
    case "butterfly": { const a = t * 0.62 + phase; const e = Math.exp(Math.cos(a)) - 2 * Math.cos(4 * a) - Math.pow(Math.sin(a / 12), 5); const s = radius / 3.1; return { x: Math.sin(a) * e * s, y: -Math.cos(a) * e * s * 0.82 }; }
    case "diamond": { const a = t * 0.62 + phase; const x = radius * 1.22 * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.62); const y = radius * 0.98 * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.62); return { x, y }; }
    case "cloud": { const a = t * 0.55 + phase; const bump = Math.max(0, Math.cos(3 * a)) * radius * 0.38; return { x: Math.cos(a) * radius * 1.35, y: Math.sin(a) * radius * 0.5 - bump + radius * 0.12 }; }
    case "lightning": { const u = ((((t * 0.28 + phase / (Math.PI * 2)) % 1) + 1) % 1); const y = (u - 0.5) * radius * 2.1; const zig = u < 0.33 ? (u / 0.33) * radius * 0.42 : u < 0.66 ? radius * 0.42 - ((u - 0.33) / 0.33) * radius * 0.84 : -radius * 0.42 + ((u - 0.66) / 0.34) * radius * 0.42; return { x: zig, y }; }
  }
}

function removeWhiteBackground(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) { resolve(src); return; }
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) { resolve(src); return; }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const visited = new Uint8Array(w * h);
        const queue: number[] = [];
        const isBackgroundWhite = (idx: number) => {
          const i = idx * 4; const r = data[i]; const g = data[i + 1]; const b = data[i + 2]; const a = data[i + 3];
          if (a === 0) return false;
          const max = Math.max(r, g, b); const min = Math.min(r, g, b);
          return max >= 232 && max - min <= 28;
        };
        const push = (idx: number) => { if (idx < 0 || idx >= w * h || visited[idx]) return; if (!isBackgroundWhite(idx)) return; visited[idx] = 1; queue.push(idx); };
        for (let x = 0; x < w; x += 1) { push(x); push((h - 1) * w + x); }
        for (let y = 0; y < h; y += 1) { push(y * w); push(y * w + (w - 1)); }
        let head = 0;
        while (head < queue.length) { const idx = queue[head]; head += 1; const x = idx % w; const y = Math.floor(idx / w); if (x > 0) push(idx - 1); if (x < w - 1) push(idx + 1); if (y > 0) push(idx - w); if (y < h - 1) push(idx + w); }
        for (let idx = 0; idx < w * h; idx += 1) { if (visited[idx]) data[idx * 4 + 3] = 0; }
        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } catch { resolve(src); }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

// SÓ DOIS ESTADOS, SEM MISTURA:
// - mouse mexendo  -> seguir o mouse (as 57, juntas, rápidas, zigue-zague leve)
// - mouse parado 1,8s -> solta do mouse e faz os movimentos livres (desenhos,
//   voar livre, inteligente, rápido / lento / partículas — tudo aleatório)
type SwarmMode = "explore" | "gather" | "scatter" | "draw" | "particle" | "drift";
type Micro = "swarm" | "wander" | "corner" | "solo";

type BeeState = {
  x: number; y: number; vx: number; vy: number;
  phase: number; radius: number;
  micro: Micro; nextDecision: number;
  microX: number; microY: number;
  bold: number; social: number; curious: number;
  particleAngle: number[]; particleDist: number[];
  seed: number;
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export default function App() {
  const refs = useRef<Array<HTMLElement | null>>([]);
  const imgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const particleRefs = useRef<Array<Array<HTMLImageElement | null>>>(INSTANCES.map(() => Array(PARTICLES_PER_BEE).fill(null)));
  const pointer = useRef({ x: 0, y: 0, has: false });
  const sessionKey = useRef(`swarm-${Math.random().toString(36).slice(2)}`);
  const recorded = useRef(false);

  useEffect(() => {
    const root = document.documentElement; const body = document.body;
    root.style.background = "transparent"; root.style.backgroundColor = "transparent"; root.style.backgroundImage = "none";
    body.style.background = "transparent"; body.style.backgroundColor = "transparent"; body.style.backgroundImage = "none";
  }, []);

  useEffect(() => { callRecords("records.list", { collection: "swarm" }).catch(() => null); }, []);
  // Uma imagem transparente por abelha original (13) — as cópias reutilizam
  // a mesma imagem da sua abelha, sem recarregar nem duplicar o processamento.
  const [transparent, setTransparent] = useState<Array<string | null>>(() => BEES.map(() => null));

  useEffect(() => {
    let cancelled = false;
    Promise.all(BEES.map((bee) => removeWhiteBackground(bee.src))).then((urls) => { if (!cancelled) setTransparent(urls); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const W = () => window.innerWidth; const H = () => window.innerHeight;
    const cx = W() / 2; const cy = H() / 2;
    const start = performance.now() / 1000;
    pointer.current = { x: cx, y: cy, has: true };

    // REGRA CLARA — um único interruptor:
    // following = true  -> mouse mexendo (ou < 1,8s parado): SÓ seguir.
    // following = false -> mouse parado >= 1,8s: SÓ movimentos livres.
    // Nenhum movimento livre roda enquanto following = true.
    let following = true;
    let lastMove = start;

    // Movimentos livres — só usados quando following = false.
    const FREE_MODES: SwarmMode[] = ["explore", "gather", "scatter", "draw", "particle", "drift"];
    let mode: SwarmMode = pick(FREE_MODES);
    let modeUntil = start + rand(2.5, 4.5);
    let speedFactor = rand(0.75, 1.25);
    let lastMode: SwarmMode | null = null;

    const swarmCenter = { x: W() * rand(0.25, 0.75), y: H() * rand(0.25, 0.75) };
    let swarmWaypoint = { x: W() * rand(0.1, 0.9), y: H() * rand(0.1, 0.9) };
    let waypointUntil = start + rand(1, 3);

    let drawing = { pattern: "circle" as Pattern, cx, cy, scale: 1, rotation: 0, direction: 1, started: start, radius: 70 };
    let lastPattern: Pattern | null = null;
    let lastDrawingKey = "";

    // Seguir: órbita, velocidade alta e zigue-zague leve sorteados a cada
    // vez que o mouse volta a mexer — nunca o mesmo seguir duas vezes.
    let followOrbit = rand(16, 38);
    let followZig = rand(4, 9);
    const reshuffleFollow = () => {
      followOrbit = rand(14, 36);
      followZig = rand(4.5, 9.5);
    };

    // Cada cópia nasce com estado próprio: fase, seed, traços e ponto de
    // partida diferentes, para nunca voar em fila robótica com as outras.
    const bees: BeeState[] = INSTANCES.map((_, i) => {
      const angle = (i / TOTAL) * Math.PI * 2;
      return {
        x: swarmCenter.x + Math.cos(angle) * rand(10, 90), y: swarmCenter.y + Math.sin(angle) * rand(10, 90),
        vx: 0, vy: 0,
        phase: (i / TOTAL) * Math.PI * 2 + Math.random() * 0.8,
        radius: 56 + (i % 3) * 8,
        micro: "swarm", nextDecision: start + rand(0.3, 1.2),
        microX: cx, microY: cy,
        bold: Math.random(), social: Math.random(), curious: Math.random(),
        particleAngle: Array.from({ length: PARTICLES_PER_BEE }, () => Math.random() * Math.PI * 2),
        particleDist: Array.from({ length: PARTICLES_PER_BEE }, () => rand(6, 18)),
        seed: Math.random() * 100,
      };
    });

    const setParticlesVisible = (visible: boolean) => {
      bees.forEach((_, i) => {
        const img = imgRefs.current[i];
        if (img) img.style.opacity = visible ? "0" : "1";
        particleRefs.current[i]?.forEach((el) => { if (el) el.style.opacity = visible ? "1" : "0"; });
      });
    };

    const startDrawing = (now: number) => {
      let pattern = pick(PATTERNS);
      let guard = 0;
      while (pattern === lastPattern && guard < 8) { pattern = pick(PATTERNS); guard += 1; }
      lastPattern = pattern;
      const base = Math.min(W(), H());
      const scale = rand(0.55, 1.45);
      const radius = base * rand(0.16, 0.3) * scale;
      const dCx = W() * rand(0.28, 0.72);
      const dCy = H() * rand(0.26, 0.74);
      const rotation = rand(0, Math.PI * 2);
      const direction = Math.random() < 0.5 ? 1 : -1;
      const key = `${pattern}|${Math.round(dCx / 20)}|${Math.round(dCy / 20)}|${Math.round(rotation * 4)}|${direction}|${Math.round(scale * 10)}`;
      if (key === lastDrawingKey) {
        drawing = { pattern, cx: dCx, cy: dCy, scale, rotation: rotation + 0.7, direction: -direction, started: now, radius };
      } else {
        drawing = { pattern, cx: dCx, cy: dCy, scale, rotation, direction, started: now, radius };
      }
      lastDrawingKey = key;
      bees.forEach((bee, i) => { bee.phase = (i / TOTAL) * Math.PI * 2 + rand(0, 0.9); });
    };

    const pickSpeed = () => {
      const r = Math.random();
      if (r < 1 / 3) return rand(1.9, 2.7);
      if (r < 2 / 3) return rand(0.22, 0.45);
      return rand(0.75, 1.25);
    };

    const pickNextMode = (now: number) => {
      let next = pick(FREE_MODES);
      let guard = 0;
      while (next === mode && guard < 8) { next = pick(FREE_MODES); guard += 1; }
      lastMode = mode;
      mode = next;
      speedFactor = pickSpeed();
      const durations: Record<SwarmMode, [number, number]> = {
        explore: [3, 6], gather: [2.5, 4.5], scatter: [2.5, 4.5],
        draw: [5, 8], particle: [2.6, 4.2], drift: [2.5, 4.5],
      };
      const [lo, hi] = durations[next];
      modeUntil = now + rand(lo, hi) * rand(0.7, 1.5);
      if (next === "draw") startDrawing(now);
      if (next === "particle") setParticlesVisible(true);
      else if (lastMode === "particle") setParticlesVisible(false);
      if (lastMode === "particle" && next !== "draw") { bees.forEach((b) => { b.micro = "swarm"; }); }
    };

    const randomCorner = () => {
      const pad = 34;
      const corners = [
        { x: pad, y: pad }, { x: W() - pad, y: pad },
        { x: pad, y: H() - pad }, { x: W() - pad, y: H() - pad },
        { x: W() / 2, y: pad }, { x: W() / 2, y: H() - pad },
        { x: pad, y: H() / 2 }, { x: W() - pad, y: H() / 2 },
      ];
      return pick(corners);
    };

    const decideMicro = (bee: BeeState, now: number) => {
      bee.nextDecision = now + rand(0.4, 3.2);
      let options: Micro[];
      if (mode === "explore") options = ["corner", "wander", "solo", "swarm"];
      else if (mode === "scatter") options = ["wander", "corner", "swarm"];
      else if (mode === "gather") options = ["swarm", "wander"];
      else if (mode === "draw" || mode === "particle") options = ["swarm"];
      else options = ["wander", "corner", "solo", "swarm"];
      bee.micro = pick(options);
      if (bee.micro === "corner") { const c = randomCorner(); bee.microX = c.x + rand(-14, 14); bee.microY = c.y + rand(-14, 14); }
      else if (bee.micro === "wander" || bee.micro === "solo") { bee.microX = rand(30, Math.max(31, W() - 30)); bee.microY = rand(30, Math.max(31, H() - 30)); }
      if (bee.curious > 0.75 && Math.random() < 0.4) { const c = randomCorner(); bee.micro = "corner"; bee.microX = c.x; bee.microY = c.y; }
      if (bee.bold < 0.25 && Math.random() < 0.3) bee.micro = "solo";
    };

    // Entrar em seguir: para NA HORA qualquer movimento livre.
    const enterFollow = (now: number) => {
      if (following) return;
      following = true;
      reshuffleFollow();
      // Desmonta partícula na hora e devolve o corpo das abelhas.
      setParticlesVisible(false);
      // Solta desenho / voo livre / microdecisão: todas voltam a voar juntas.
      bees.forEach((b) => { b.micro = "swarm"; b.nextDecision = now + rand(0.6, 1.6); });
      // O centro do enxame passa a ser o cursor, para a transição ser suave.
      swarmCenter.x = pointer.current.x;
      swarmCenter.y = pointer.current.y;
      swarmWaypoint = { x: pointer.current.x, y: pointer.current.y };
    };

    // Entrar nos movimentos livres: solta do mouse de verdade.
    const enterFree = (now: number) => {
      if (!following) return;
      following = false;
      setParticlesVisible(false);
      // Começa a partir de onde o enxame largou o cursor.
      swarmCenter.x = pointer.current.x;
      swarmCenter.y = pointer.current.y;
      swarmWaypoint = { x: rand(W() * 0.1, W() * 0.9), y: rand(H() * 0.1, H() * 0.9) };
      waypointUntil = now + rand(1, 3);
      bees.forEach((b) => { b.micro = "swarm"; b.nextDecision = now + rand(0.2, 0.8); });
      pickNextMode(now);
    };

    const onPointer = (e: PointerEvent) => {
      pointer.current = { x: e.clientX, y: e.clientY, has: true };
      lastMove = performance.now() / 1000;
      // Mexeu de novo -> para os movimentos na hora e volta a seguir.
      enterFollow(performance.now() / 1000);
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) {
        pointer.current = { x: t.clientX, y: t.clientY, has: true };
        lastMove = performance.now() / 1000;
        enterFollow(performance.now() / 1000);
      }
    };
    const onFirstDown = () => {
      if (recorded.current) return;
      recorded.current = true;
      callRecords("records.create", { collection: "swarm", value: { kind: "swarm-opened" }, idempotency_key: sessionKey.current }).catch(() => null);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("pointerdown", onFirstDown, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });

    let raf = 0;
    let lastTick = performance.now();
    const tick = () => {
      const nowMs = performance.now();
      const now = nowMs / 1000;
      const dt = Math.min(0.05, Math.max(0.008, (nowMs - lastTick) / 1000));
      const step = dt * 60;
      lastTick = nowMs;
      const p = pointer.current;

      // O relógio decide, sozinho: parado há 1,8s -> solta do mouse.
      // Mexendo -> só seguir. Nenhum outro gatilho troca de estado.
      if (following && now - lastMove >= 1.8) {
        enterFree(now);
      } else if (!following && now - lastMove < 1.8) {
        enterFollow(now);
      }

      if (!following) {
        // MOVIMENTOS LIVRES — só aqui, só com o mouse parado.
        if (now >= modeUntil) {
          pickNextMode(now);
        } else if (Math.random() < 0.0012) {
          pickNextMode(now);
        }
        if (now >= waypointUntil) {
          waypointUntil = now + rand(1, 4);
          swarmWaypoint = { x: rand(W() * 0.1, W() * 0.9), y: rand(H() * 0.1, H() * 0.9) };
        }
        swarmCenter.x += (swarmWaypoint.x - swarmCenter.x) * 0.008 * step;
        swarmCenter.y += (swarmWaypoint.y - swarmCenter.y) * 0.008 * step;
      } else {
        // SEGUIR — o centro acompanha o cursor, sem desenho, sem voo livre.
        swarmCenter.x += (p.x - swarmCenter.x) * 0.22 * step;
        swarmCenter.y += (p.y - swarmCenter.y) * 0.22 * step;
      }

      const isParticle = !following && mode === "particle";
      const particleProgress = isParticle ? Math.min(1, (now - (modeUntil - 3.4)) / 3.4) : 0;
      const expand = isParticle ? (particleProgress < 0.5 ? particleProgress * 2 : 2 - particleProgress * 2) : 0;

      bees.forEach((bee, i) => {
        if (!following) {
          if (now >= bee.nextDecision) decideMicro(bee, now);
          if ((bee.micro === "wander" || bee.micro === "solo" || bee.micro === "corner") && Math.hypot(bee.microX - bee.x, bee.microY - bee.y) < 26) {
            decideMicro(bee, now);
          }
        }

        let tx: number; let ty: number; let maxSpeed: number;
        let isFollowingBee = false;

        if (following) {
          // AS 57 JUNTAS, RÁPIDAS, GRUDADAS NO CURSOR, COM ZIGUE-ZAGUE LEVE.
          // Cada cópia orbita com ângulo e distância próprios (seed), para o
          // grupo ficar junto mas nunca em fila.
          isFollowingBee = true;
          const followAngle = (i / TOTAL) * Math.PI * 2 + Math.sin(now * 0.6 + bee.seed) * 0.5 + (bee.seed % 1) * 0.6;
          const orbitR = followOrbit + ((bee.seed * 13) % 18);
          const zigT = now * followZig + bee.seed * 2.1 + i * 1.3;
          // Zigue-zague leve de abelha de verdade: quebra para os lados,
          // nunca em linha reta, em duas frequências sobrepostas.
          const zigX = Math.sin(zigT) * 8 + Math.sin(zigT * 0.53 + 1.2) * 3;
          const zigY = Math.cos(zigT * 0.82) * 6 + Math.sin(zigT * 1.31) * 3;
          tx = p.x + Math.cos(followAngle) * orbitR + zigX;
          ty = p.y + Math.sin(followAngle) * orbitR + zigY;
          // Perseguição rápida e fixa no seguir: gruda no mouse, sem ficar para trás.
          maxSpeed = 3.6;
        } else if (mode === "draw") {
          const elapsed = now - drawing.started;
          const off = patternOffset(drawing.pattern, elapsed, drawing.radius, bee.phase);
          const ox = off.x * drawing.direction;
          const oy = off.y;
          const cos = Math.cos(drawing.rotation); const sin = Math.sin(drawing.rotation);
          tx = drawing.cx + ox * cos - oy * sin + Math.sin(now * 0.7 + i * 1.7) * 4;
          ty = drawing.cy + ox * sin + oy * cos + Math.cos(now * 0.55 + i * 2.3) * 4;
          maxSpeed = 2.6;
        } else {
          const spread = mode === "gather" ? 34 : mode === "scatter" ? 175 : mode === "explore" ? 165 : mode === "drift" ? 85 : mode === "particle" ? 120 : 55;
          const angle = (i / TOTAL) * Math.PI * 2 + Math.sin(now * 0.11 + bee.seed) * 0.9;
          const ring = (mode === "scatter" || mode === "explore") ? rand(0.4, 1) : 0.65 + 0.35 * Math.sin(now * 0.4 + i);
          const baseX = swarmCenter.x + Math.cos(angle) * spread * ring;
          const baseY = swarmCenter.y + Math.sin(angle) * spread * ring * 0.85;
          if (bee.micro === "wander" || bee.micro === "solo" || bee.micro === "corner") { tx = bee.microX; ty = bee.microY; }
          else { tx = baseX; ty = baseY; }
          if (bee.micro === "swarm" && bee.social < 0.3) { tx += Math.sin(now * 0.5 + bee.seed) * 42; ty += Math.cos(now * 0.43 + bee.seed) * 42; }
          maxSpeed = mode === "explore" ? 2.4 : mode === "gather" ? 1.8 : 2.2;
        }

        // Desvio: não bate uma na outra — repulsão entre vizinhas.
        let avoidX = 0; let avoidY = 0;
        for (let j = 0; j < bees.length; j += 1) {
          if (j === i) continue;
          const dx = bee.x - bees[j].x; const dy = bee.y - bees[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 26 * 26 && d2 > 0.01) { const d = Math.sqrt(d2); const f = (26 - d) / 26; avoidX += (dx / d) * f * 3.2; avoidY += (dy / d) * f * 3.2; }
        }

        const wantX = tx - bee.x + avoidX * 8;
        const wantY = ty - bee.y + avoidY * 8;
        const wantD = Math.max(1, Math.hypot(wantX, wantY));
        const targetSpeed = isFollowingBee ? maxSpeed : maxSpeed * speedFactor;
        const desiredVx = (wantX / wantD) * targetSpeed;
        const desiredVy = (wantY / wantD) * targetSpeed;
        // Seguir acelera rápido, para responder na hora, sem atraso.
        const accel = isFollowingBee ? 0.24 : 0.09 + speedFactor * 0.035;
        bee.vx += (desiredVx - bee.vx) * Math.min(1, accel * step);
        bee.vy += (desiredVy - bee.vy) * Math.min(1, accel * step);
        bee.x += bee.vx * step;
        bee.y += bee.vy * step;

        const m = 10;
        if (bee.x < m) { bee.x = m; bee.vx = Math.abs(bee.vx) * 0.6; }
        if (bee.x > W() - m) { bee.x = W() - m; bee.vx = -Math.abs(bee.vx) * 0.6; }
        if (bee.y < m) { bee.y = m; bee.vy = Math.abs(bee.vy) * 0.6; }
        if (bee.y > H() - m) { bee.y = H() - m; bee.vy = -Math.abs(bee.vy) * 0.6; }

        const el = refs.current[i];
        if (el) {
          // Mouse em movimento: só a líder (copy 0) fica visível. No repouso, libera o enxame completo.
          el.style.visibility = following && INSTANCES[i].copy > 0 ? "hidden" : "visible";
          const tilt = Math.max(-22, Math.min(22, bee.vx * 3.2));
          const bob = Math.sin(now * 2.4 + i * 1.4) * 1.4;
          const half = SIZES[i] / 2;
          el.style.transform = `translate3d(${bee.x - half}px, ${bee.y - half + bob}px, 0) rotate(${tilt}deg)`;
        }
        if (isParticle) {
          particleRefs.current[i]?.forEach((pel, k) => {
            if (!pel) return;
            const a = bee.particleAngle[k] + now * 0.9;
            const dist = bee.particleDist[k] * (0.4 + expand * 1.6);
            pel.style.transform = `translate3d(${Math.cos(a) * dist}px, ${Math.sin(a) * dist}px, 0)`;
          });
        }
      });

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("pointerdown", onFirstDown);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchstart", onTouch);
    };
  }, []);

  return (
    <div
      data-safe-area-inset-root
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100dvh", width: "100%", background: "transparent", backgroundColor: "transparent", backgroundImage: "none", position: "relative" }}
    >
      <h1 className="sr-only">Enxame</h1>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0" style={{ background: "transparent", backgroundColor: "transparent", backgroundImage: "none", overflow: "visible" }}>
        {INSTANCES.map((bee, i) =>
          transparent[bee.source] ? (
            <span
              key={`${bee.source}-${bee.copy}`}
              ref={(el) => { refs.current[i] = el; }}
              style={{ position: "absolute", left: 0, top: 0, width: SIZES[i], height: SIZES[i], background: "transparent", backgroundColor: "transparent", backgroundImage: "none", willChange: "transform", pointerEvents: "none" }}
            >
              <img
                ref={(el) => { imgRefs.current[i] = el; }}
                src={transparent[bee.source] as string} alt={bee.alt} draggable={false}
                style={{ display: "block", width: SIZES[i], height: SIZES[i], objectFit: "contain", background: "transparent", backgroundColor: "transparent", backgroundImage: "none", willChange: "transform", pointerEvents: "none" }}
              />
              {Array.from({ length: PARTICLES_PER_BEE }).map((_, k) => (
                <img
                  key={k}
                  ref={(el) => { if (!particleRefs.current[i]) particleRefs.current[i] = Array(PARTICLES_PER_BEE).fill(null); particleRefs.current[i][k] = el; }}
                  src={transparent[bee.source] as string} alt="" draggable={false}
                  style={{ position: "absolute", left: SIZES[i] / 2 - 1, top: SIZES[i] / 2 - 1, width: 2, height: 2, objectFit: "contain", background: "transparent", backgroundColor: "transparent", backgroundImage: "none", willChange: "transform", pointerEvents: "none", opacity: 0 }}
                />
              ))}
            </span>
          ) : null,
        )}
      </div>
    </div>
  );
}
