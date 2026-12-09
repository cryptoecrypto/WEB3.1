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

const SIZES = [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 12, 12];
const EXTRA_COUNT = 169;
const NANO_COUNT = 2197;
const EXTRA_SIZE = 4;
const PARTICLE_MAX = 240;

type Pattern =
  | "galaxy" | "blackHole" | "bigBang" | "nebula" | "constellation" | "milkyWay"
  | "supernova" | "ringedPlanet" | "crescentMoon" | "sun" | "shootingStar" | "portal"
  | "hypercube" | "hypersphere" | "torus5d" | "spiral5d" | "star5d" | "flower5d"
  | "honeycomb5d" | "infinity5d" | "wave5d" | "pyramid5d" | "vortex5d" | "mandala5d"
  | "tokenCCG" | "tokenBTC" | "tokenETH"
  | "collider" | "particleCrash" | "collisionRing" | "quantumSpiral" | "quantumExplosion"
  | "shockWave" | "fission" | "fusion" | "atom" | "proton" | "electron" | "quark" | "quantumWormhole";

const PATTERNS: Pattern[] = [
  "galaxy", "blackHole", "bigBang", "nebula", "constellation", "milkyWay",
  "supernova", "ringedPlanet", "crescentMoon", "sun", "shootingStar", "portal",
  "hypercube", "hypersphere", "torus5d", "spiral5d", "star5d", "flower5d",
  "honeycomb5d", "infinity5d", "wave5d", "pyramid5d", "vortex5d", "mandala5d",
  "tokenCCG", "tokenBTC", "tokenETH",
  "collider", "particleCrash", "collisionRing", "quantumSpiral", "quantumExplosion",
  "shockWave", "fission", "fusion", "atom", "proton", "electron", "quark", "quantumWormhole",
];

const FIVE_D: ReadonlySet<Pattern> = new Set([
  "hypercube", "hypersphere", "torus5d", "spiral5d", "star5d", "flower5d",
  "honeycomb5d", "infinity5d", "wave5d", "pyramid5d", "vortex5d", "mandala5d",
]);

const QUANTUM: ReadonlySet<Pattern> = new Set([
  "collider", "particleCrash", "collisionRing", "quantumSpiral", "quantumExplosion",
  "shockWave", "fission", "fusion", "atom", "proton", "electron", "quark", "quantumWormhole",
]);

type Pt = [number, number];
function trace(points: Pt[], progress: number, radius: number) {
  const p = ((progress % 1) + 1) % 1;
  const total = points.length - 1;
  const f = p * total;
  const idx = Math.min(total - 1, Math.floor(f));
  const frac = f - idx;
  const a = points[idx];
  const b = points[idx + 1];
  return { x: (a[0] + (b[0] - a[0]) * frac) * radius, y: (a[1] + (b[1] - a[1]) * frac) * radius };
}

const SHAPES: Record<string, Pt[]> = {
  constellation: [[-0.95, -0.45], [-0.48, -0.12], [-0.08, 0.08], [0.32, -0.22], [0.78, 0.28], [0.58, 0.62], [-0.18, 0.58], [-0.48, -0.12]],
  hypercube: [[-0.92, -0.92], [0.92, -0.92], [0.92, 0.92], [-0.92, 0.92], [-0.92, -0.92], [-0.44, -0.44], [0.44, -0.44], [0.44, 0.44], [-0.44, 0.44], [-0.44, -0.44], [0.92, -0.92], [0.44, -0.44], [0.92, 0.92], [0.44, 0.44], [-0.92, 0.92], [-0.44, 0.44]],
  pyramid5d: [[-0.88, 0.88], [0.88, 0.88], [0, -0.92], [-0.88, 0.88], [0, 0.28], [0.88, 0.88], [0, 0.28], [0, -0.92]],
  tokenCCG: [[0.82, 0], [0.82, -0.62], [0, -1], [-0.82, -0.62], [-0.82, 0.62], [0, 1], [0.82, 0.62]],
  tokenBTC: [[-0.6, -0.92], [-0.6, 0.92], [-0.6, -0.92], [0.32, -0.92], [0.62, -0.5], [0.32, -0.08], [-0.6, -0.08], [0.46, -0.08], [0.72, 0.34], [0.42, 0.92], [-0.6, 0.92]],
  tokenETH: [[0, -1], [0.72, 0], [0, 1], [-0.72, 0], [0, -1], [0, 0.42], [0.72, 0], [0, 0.42], [-0.72, 0]],
};

function patternOffset(pattern: Pattern, t: number, radius: number, phase: number) {
  const progress = ((t / (Math.PI * 2)) % 1 + 1) % 1;
  const a = t + phase;
  switch (pattern) {
    case "galaxy": {
      const ang = t * 2.1 + phase;
      const r = radius * (0.08 + 0.92 * progress);
      return { x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.85 + Math.sin(3 * ang) * radius * 0.06 };
    }
    case "blackHole": {
      const ang = t * 2 + phase;
      const r = radius * (0.52 + 0.18 * Math.sin(8 * ang) + 0.08 * Math.sin(3 * ang));
      return { x: Math.cos(ang) * r * 1.32, y: Math.sin(ang) * r * 0.42 };
    }
    case "bigBang": {
      const r = radius * (0.12 + 0.88 * Math.pow(progress, 0.72));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.92 + Math.sin(7 * a) * radius * 0.07 };
    }
    case "nebula": {
      const r = radius * (0.56 + 0.34 * Math.sin(3 * a) + 0.14 * Math.sin(7 * a + 1));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.88 };
    }
    case "constellation": return trace(SHAPES.constellation, progress, radius);
    case "milkyWay": {
      return { x: Math.cos(a) * radius * 1.32, y: Math.sin(a) * radius * 0.32 + Math.sin(3 * a) * radius * 0.13 };
    }
    case "supernova": {
      const r = radius * (0.26 + 0.74 * Math.pow(Math.abs(Math.cos(5 * a)), 0.55)) * (0.55 + 0.45 * progress);
      return { x: Math.cos(a) * r, y: Math.sin(a) * r };
    }
    case "ringedPlanet": {
      if (progress < 0.55) {
        const ang = (progress / 0.55) * Math.PI * 2;
        return { x: Math.cos(ang) * radius * 0.58, y: Math.sin(ang) * radius * 0.58 };
      }
      const ang = ((progress - 0.55) / 0.45) * Math.PI * 2;
      return { x: Math.cos(ang) * radius * 1.08, y: Math.sin(ang) * radius * 0.28 };
    }
    case "crescentMoon": {
      const ang = progress * Math.PI * 2;
      const r = radius * (0.76 + 0.24 * Math.cos(ang));
      return { x: Math.cos(ang) * r - radius * 0.22, y: Math.sin(ang) * r };
    }
    case "sun": {
      const r = radius * (0.6 + 0.4 * Math.abs(Math.cos(9 * a)));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r };
    }
    case "shootingStar": {
      if (progress < 0.68) {
        const p = progress / 0.68;
        return { x: -radius + p * radius * 1.55, y: radius * 0.52 - p * radius * 0.86 };
      }
      const p = (progress - 0.68) / 0.32;
      const ang = p * Math.PI * 2;
      const r = radius * 0.22 * (0.5 + p);
      return { x: radius * 0.58 + Math.cos(ang) * r, y: -radius * 0.34 + Math.sin(ang) * r };
    }
    case "portal": {
      const ang = t * 2 + phase;
      const r = radius * (1 - 0.72 * progress);
      return { x: Math.cos(ang + progress * 2.2) * r, y: Math.sin(ang + progress * 2.2) * r * 0.92 };
    }
    case "hypercube": return trace(SHAPES.hypercube, progress, radius);
    case "hypersphere": {
      const r = radius * (0.86 + 0.14 * Math.sin(2 * a));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.92 + Math.sin(3 * a) * radius * 0.18 };
    }
    case "torus5d": {
      const R = radius * 0.64;
      const tube = radius * 0.34;
      const cx = (R + tube * Math.cos(3 * a)) * Math.cos(a);
      const cy = (R + tube * Math.cos(3 * a)) * Math.sin(a) * 0.85 + tube * Math.sin(3 * a) * 0.42;
      return { x: cx, y: cy };
    }
    case "spiral5d": {
      const ang = t * 1.55 + phase;
      const r = radius * (0.1 + 0.9 * progress);
      return { x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.9 + Math.cos(5 * ang) * radius * 0.12 };
    }
    case "star5d": {
      const r = radius * (0.55 + 0.45 * Math.cos(5 * a)) * (0.72 + 0.28 * Math.sin(2 * a));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.92 };
    }
    case "flower5d": {
      const r = radius * (0.44 + 0.56 * Math.cos(5 * a)) * (0.85 + 0.15 * Math.cos(2 * a));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.9 };
    }
    case "honeycomb5d": {
      const seg = Math.PI / 3;
      const local = (((a % seg) + seg) % seg) - seg / 2;
      const base = (radius * Math.cos(Math.PI / 6)) / Math.cos(local);
      const r = base * (0.82 + 0.18 * Math.cos(3 * a));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.9 };
    }
    case "infinity5d": {
      const d = 1 + Math.pow(Math.sin(a), 2);
      return { x: (radius * 1.15 * Math.cos(a)) / d, y: (radius * Math.sin(a) * Math.cos(a)) / d + Math.sin(2 * a) * radius * 0.12 };
    }
    case "wave5d": {
      const x = (progress - 0.5) * radius * 2.6;
      const y = Math.sin(progress * Math.PI * 4 + phase) * radius * 0.44 + Math.sin(progress * Math.PI * 8) * radius * 0.16;
      return { x, y };
    }
    case "pyramid5d": return trace(SHAPES.pyramid5d, progress, radius);
    case "vortex5d": {
      const ang = progress * Math.PI * 6 + phase;
      const r = radius * (0.12 + 0.88 * progress);
      return { x: Math.cos(ang) * r, y: (progress - 0.5) * radius * 1.6 + Math.sin(ang) * radius * 0.08 };
    }
    case "mandala5d": {
      const r = radius * (0.46 + 0.34 * Math.cos(8 * a) + 0.12 * Math.cos(16 * a));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.92 };
    }
    case "tokenCCG": return trace(SHAPES.tokenCCG, progress, radius);
    case "tokenBTC": return trace(SHAPES.tokenBTC, progress, radius);
    case "tokenETH": return trace(SHAPES.tokenETH, progress, radius);
    case "collider": {
      if (progress < 0.5) {
        const ang = (progress / 0.5) * Math.PI * 2;
        return { x: -radius * 0.52 + Math.cos(ang) * radius * 0.46, y: Math.sin(ang) * radius * 0.46 };
      }
      const ang = ((progress - 0.5) / 0.5) * Math.PI * 2;
      return { x: radius * 0.52 + Math.cos(ang) * radius * 0.46, y: Math.sin(ang) * radius * 0.46 };
    }
    case "particleCrash": {
      if (progress < 0.5) {
        const p = progress / 0.5;
        return { x: (p - 0.5) * radius * 2, y: (p - 0.5) * radius * 1.7 };
      }
      const p = (progress - 0.5) / 0.5;
      return { x: (p - 0.5) * radius * 2, y: -(p - 0.5) * radius * 1.7 };
    }
    case "collisionRing": {
      const r = radius * (0.72 + 0.28 * Math.abs(Math.sin(6 * a)));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.92 + Math.sin(12 * a) * radius * 0.06 };
    }
    case "quantumSpiral": {
      const ang = t * 3.2 + phase;
      const raw = radius * (0.08 + 0.92 * progress);
      const step = radius * 0.13;
      const r = Math.round(raw / step) * step;
      return { x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.9 + Math.sin(5 * ang) * radius * 0.05 };
    }
    case "quantumExplosion": {
      const r = radius * (0.1 + 0.9 * Math.pow(Math.abs(Math.cos(6 * a)), 0.5)) * (0.22 + 0.78 * progress);
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.94 };
    }
    case "shockWave": {
      const x = (progress - 0.5) * radius * 2.5;
      const env = 0.35 + 0.65 * Math.abs(Math.sin(progress * Math.PI));
      const y = Math.sin(progress * Math.PI * 7 + phase) * radius * 0.52 * env + Math.sin(progress * Math.PI * 14) * radius * 0.1;
      return { x, y };
    }
    case "fission": {
      if (progress < 0.5) {
        const ang = (progress / 0.5) * Math.PI * 2;
        return { x: Math.cos(ang) * radius * 0.78, y: Math.sin(ang) * radius * 0.78 };
      }
      const p = (progress - 0.5) / 0.5;
      const side = p < 0.5 ? -1 : 1;
      const local = ((p % 0.5) / 0.5) * Math.PI * 2;
      return { x: side * radius * 0.52 + Math.cos(local) * radius * 0.42, y: Math.sin(local) * radius * 0.42 };
    }
    case "fusion": {
      if (progress < 0.5) {
        const p = progress / 0.5;
        const side = p < 0.5 ? -1 : 1;
        const local = ((p % 0.5) / 0.5) * Math.PI * 2;
        return { x: side * radius * 0.52 + Math.cos(local) * radius * 0.42, y: Math.sin(local) * radius * 0.42 };
      }
      const ang = ((progress - 0.5) / 0.5) * Math.PI * 2;
      return { x: Math.cos(ang) * radius * 0.78, y: Math.sin(ang) * radius * 0.78 };
    }
    case "atom": {
      const seg = Math.floor(progress * 3);
      const local = (progress * 3 - seg) * Math.PI * 2;
      const rot = (seg * Math.PI) / 3;
      const ex = Math.cos(local) * radius;
      const ey = Math.sin(local) * radius * 0.36;
      const cos = Math.cos(rot); const sin = Math.sin(rot);
      return { x: ex * cos - ey * sin, y: ex * sin + ey * cos };
    }
    case "proton": {
      const r = radius * (0.68 + 0.32 * Math.cos(3 * a)) * (0.82 + 0.18 * Math.sin(2 * a));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.92 };
    }
    case "electron": {
      const ang = t * 2.4 + phase;
      const r = radius * (0.78 + 0.14 * Math.sin(3 * ang));
      return { x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.42 + Math.sin(11 * ang) * radius * 0.07 };
    }
    case "quark": {
      const seg = Math.PI / 1.5;
      const local = (((a % seg) + seg) % seg) - seg / 2;
      const base = (radius * Math.cos(Math.PI / 3)) / Math.max(0.32, Math.cos(local));
      const r = base * (0.88 + 0.12 * Math.cos(3 * a));
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.9 };
    }
    case "quantumWormhole": {
      const pinch = 0.28 + 0.72 * Math.abs(Math.sin(a));
      return { x: Math.cos(a) * radius * pinch, y: Math.sin(a) * radius * 0.86 + Math.sin(3 * a) * radius * 0.08 };
    }
  }
}

const PATTERN_POINTS = 240;
const patternCache = new Map<string, Array<{ x: number; y: number }>>();
function buildPatternPoints(pattern: Pattern, radius: number) {
  const key = `${pattern}|${Math.round(radius / 10) * 10}`;
  const hit = patternCache.get(key);
  if (hit) return hit;
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < PATTERN_POINTS; i += 1) {
    const t = (i / PATTERN_POINTS) * Math.PI * 2;
    pts.push(patternOffset(pattern, t, radius, 0));
  }
  if (patternCache.size > 128) patternCache.clear();
  patternCache.set(key, pts);
  return pts;
}

// Tabela seno/cosseno pré-calculada: evita milhares de Math.sin/cos por frame.
const TRIG_SIZE = 1024;
const SIN_TABLE = new Float32Array(TRIG_SIZE);
const COS_TABLE = new Float32Array(TRIG_SIZE);
for (let i = 0; i < TRIG_SIZE; i += 1) {
  const a = (i / TRIG_SIZE) * Math.PI * 2;
  SIN_TABLE[i] = Math.sin(a);
  COS_TABLE[i] = Math.cos(a);
}
const sinFast = (a: number) => SIN_TABLE[((a * 163.84) | 0) & 1023];
const cosFast = (a: number) => COS_TABLE[((a * 163.84) | 0) & 1023];

function removeWhiteBackground(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    // Assets locais permitem leitura do canvas; crossOrigin também cobre CDN autorizada.
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) { resolve(src); return; }
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) { resolve(src); return; }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let tail = 0;
        const isBackgroundWhite = (idx: number) => {
          const i = idx * 4;
          const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
          if (a === 0) return false;
          const max = Math.max(r, g, b), min = Math.min(r, g, b);
          // Tolera variações de JPEG e fundos branco/cinza claro nas bordas.
          return min >= 165 && max - min <= 85;
        };
        const push = (idx: number) => {
          if (idx < 0 || idx >= w * h || visited[idx] || !isBackgroundWhite(idx)) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };
        for (let x = 0; x < w; x += 1) { push(x); push((h - 1) * w + x); }
        for (let y = 0; y < h; y += 1) { push(y * w); push(y * w + (w - 1)); }
        let head = 0;
        while (head < tail) {
          const idx = queue[head++], x = idx % w, y = Math.floor(idx / w);
          // Conectividade em 8 direções alcança o fundo mesmo com ruído JPEG diagonal.
          if (x > 0) push(idx - 1);
          if (x + 1 < w) push(idx + 1);
          if (y > 0) push(idx - w);
          if (y + 1 < h) push(idx + w);
          if (x > 0 && y > 0) push(idx - w - 1);
          if (x + 1 < w && y > 0) push(idx - w + 1);
          if (x > 0 && y + 1 < h) push(idx + w - 1);
          if (x + 1 < w && y + 1 < h) push(idx + w + 1);
        }
        // Suaviza somente a franja clara adjacente ao fundo removido.
        for (let idx = 0; idx < w * h; idx += 1) {
          if (visited[idx]) { data[idx * 4 + 3] = 0; continue; }
          const i = idx * 4;
          if (data[i + 3] === 0) continue;
          const x = idx % w, y = Math.floor(idx / w);
          let edge = false;
          if (x > 0 && visited[idx - 1]) edge = true;
          else if (x + 1 < w && visited[idx + 1]) edge = true;
          else if (y > 0 && visited[idx - w]) edge = true;
          else if (y + 1 < h && visited[idx + w]) edge = true;
          if (edge && data[i] >= 180 && data[i + 1] >= 180 && data[i + 2] >= 180) {
            const whiteness = Math.min(data[i], data[i + 1], data[i + 2]);
            data[i + 3] = Math.round(data[i + 3] * (255 - whiteness) / 75);
          }
        }
        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } catch (error) {
        console.warn("[BEE-CURSOR] Não foi possível processar transparência da imagem:", error);
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

type BeeState = { x: number; y: number; vx: number; vy: number; phase: number; seed: number; mode: "follow" | "hover" | "loop" | "land" | "sniff" | "explore"; modeUntil: number; hx: number; hy: number; loopA: number; loopR: number; sniffA: number; sniffR: number; scatterX: number; scatterY: number };
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

const VIVID_HUES = [0, 28, 52, 88, 125, 158, 186, 214, 246, 276, 305, 325, 348];
function shuffledVividHues(previous: number[] | null): number[] {
  const pool = Array.from({ length: 13 }, (_, i) => (Math.floor(Math.random() * 360) + i * 27.7) % 360);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  if (previous) {
    let tries = 0;
    while (tries < 12 && pool.some((h, i) => h === previous[i])) {
      for (let i = pool.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      tries += 1;
    }
    for (let i = 0; i < pool.length; i += 1) {
      if (pool[i] === previous[i]) {
        const swap = (i + 1) % pool.length;
        [pool[i], pool[swap]] = [pool[swap], pool[i]];
      }
    }
  }
  return pool;
}

export default function App() {
  const principalRefs = useRef<Array<SVGSVGElement | null>>([]);
  const extraRefs = useRef<Array<SVGImageElement | null>>([]);
  const extraGroupRefs = useRef<Array<SVGGElement | null>>([]);
  const extraSvgRef = useRef<SVGSVGElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [transparent, setTransparent] = useState<Array<string | null>>(() => BEES.map(() => null));

  useEffect(() => {
    const root = document.documentElement; const body = document.body;
    root.style.background = "#000000"; root.style.backgroundColor = "#000000"; root.style.backgroundImage = "none"; root.style.colorScheme = "dark";
    body.style.background = "#000000"; body.style.backgroundColor = "#000000"; body.style.backgroundImage = "none"; body.style.color = "#39ff14";
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all(BEES.map((bee) => removeWhiteBackground(bee.src))).then((urls) => { if (!cancelled) setTransparent(urls); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let cx = vw / 2; let cy = vh / 2;
    const start = performance.now() / 1000;
    const pointer = { x: cx, y: cy };
    let lastMove = start;
    let scatterUntil = 0;
    let lastPX = cx; let lastPY = cy; let lastPT = start;

    type Phase = "follow" | "draw";
    let phase: Phase = "follow";
    let lastPattern: Pattern | null = null;
    let patternDeck: Pattern[] = [];
    let currentHues: number[] = shuffledVividHues(null);
    let nanobotsOn = false;
    let absorbUntil = 0;

    // Sprites / estilos pré-renderizados: 13 cores, calculados só quando a cor muda.
    // Canvas: 13 strokes por frame (um por cor), nunca um stroke por nanobot.
    // Partículas / flash: strings pré-calculadas por cor.
    const nanoStrokeStyles: string[] = new Array(13);
    const particleStyles: string[] = VIVID_HUES.map((h) => `hsl(${h}, 100%, 65%)`);
    const flashStyles: string[] = new Array(14);
    for (let k = 0; k < 14; k += 1) flashStyles[k] = `hsl(${(k * 27) % 360}, 100%, 70%)`;
    const rebuildStrokeStyles = () => {
      for (let h = 0; h < 13; h += 1) nanoStrokeStyles[h] = `hsl(${(VIVID_HUES[h] + currentHues[h]) % 360}, 100%, 62%)`;
    };
    rebuildStrokeStyles();

    // RGB em lote: 13 principais + 13 grupos do SVG das 169 (cada grupo = 1 cor).
    // Antes: 182 filtros por troca. Agora: 26, e só quando a cor muda.
    const applyHues = () => {
      rebuildStrokeStyles();
      for (let i = 0; i < 13; i += 1) {
        const el = principalRefs.current[i];
        if (el) el.style.filter = `hue-rotate(${currentHues[i]}deg) saturate(1.5)`;
      }
      for (let h = 0; h < 13; h += 1) {
        const g = extraGroupRefs.current[h];
        if (g) g.style.filter = `hue-rotate(${currentHues[h]}deg) saturate(1.5)`;
      }
    };
    // Troca em lote a cada 480ms (antes 220ms) — menos repaints, mesma cor viva.
    let hueTimer = window.setInterval(() => { if (!document.hidden) applyHues(); }, 480);
    applyHues();

    let drawing = {
      pattern: "galaxy" as Pattern,
      cx, cy,
      rotation: 0,
      direction: 1,
      started: start,
      duration: 13,
      motionRate: 26,
      radius: 70,
      points: buildPatternPoints("galaxy", 70),
    };

    const bees: BeeState[] = BEES.map((_, i) => {
      const angle = (i / 13) * Math.PI * 2;
      return {
        x: cx + Math.cos(angle) * rand(10, 60),
        y: cy + Math.sin(angle) * rand(10, 60),
        vx: 0, vy: 0,
        phase: (i / 13) * Math.PI * 2,
        seed: Math.random() * 100,
        mode: "follow" as const, modeUntil: start + 3,
        hx: cx, hy: cy, loopA: Math.random() * Math.PI * 2, loopR: rand(9, 17),
        sniffA: Math.random() * Math.PI * 2, sniffR: rand(18, 30),
        scatterX: cx, scatterY: cy,
      };
    });
    const extras = Array.from({ length: EXTRA_COUNT }, (_, i) => ({
      x: cx + rand(-40, 40), y: cy + rand(-40, 40), vx: 0, vy: 0,
      phase: (i / EXTRA_COUNT) * Math.PI * 2, seed: Math.random() * 100,
    }));
    const nanos: Array<{ x: number; y: number; vx: number; vy: number; phase: number; seed: number; hue: number }> = Array.from({ length: NANO_COUNT }, (_, i) => ({
      x: cx + rand(-30, 30), y: cy + rand(-30, 30), vx: 0, vy: 0,
      phase: (i / NANO_COUNT) * Math.PI * 2, seed: Math.random() * 100, hue: i % 13,
    }));

    type Particle = { active: boolean; x: number; y: number; vx: number; vy: number; born: number; life: number; hue: number; bee: number; cx: number; cy: number; seed: number };
    const particles: Particle[] = Array.from({ length: PARTICLE_MAX }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, born: 0, life: 1, hue: 0, bee: 0, cx: 0, cy: 0, seed: 0 }));
    let particleCursor = 0;
    let flash: { x: number; y: number; started: number } | null = null;
    // Sprites pré-renderizados para as faíscas: 13 mini-canvas 5x3, um por cor.
    const particleSprites: HTMLCanvasElement[] = VIVID_HUES.map((h) => {
      const c = document.createElement("canvas");
      c.width = 5; c.height = 3;
      const g = c.getContext("2d");
      if (g) { g.fillStyle = `hsl(${h}, 100%, 65%)`; g.fillRect(0, 1, 5, 1); g.fillRect(2, 0, 1, 3); }
      return c;
    });

    const spawnParticles = (x: number, y: number, beeIndices: number[], now: number) => {
      const count = 16 + Math.floor(Math.random() * 11);
      for (let k = 0; k < count; k += 1) {
        const p = particles[particleCursor];
        particleCursor = (particleCursor + 1) % PARTICLE_MAX;
        const ang = Math.random() * Math.PI * 2;
        const sp = rand(1.6, 4.6);
        p.active = true; p.x = x; p.y = y;
        p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp;
        p.born = now; p.life = rand(1.1, 1.9);
        p.hue = pick(VIVID_HUES);
        p.bee = beeIndices[Math.floor(Math.random() * beeIndices.length)];
        p.cx = x; p.cy = y; p.seed = Math.random() * 100;
      }
      flash = { x, y, started: now };
    };

    type Collision = { indices: number[]; cx: number; cy: number; started: number; impacted: boolean; startPos: Array<{ x: number; y: number }> };
    let collision: Collision | null = null;
    let nextCollisionAt = start + rand(2.8, 5.2);
    // Reutilizados: sem alocação por frame.
    const collisionPool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const collisionIndices = [0, 0, 0];
    const collisionStartPos = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
    const inCollision = new Int8Array(13);
    const collisionSlot = new Int8Array(13);
    const avoidX = new Float32Array(13);
    const avoidY = new Float32Array(13);

    const startDrawing = (now: number) => {
      if (patternDeck.length === 0) {
        patternDeck = [...PATTERNS];
        for (let i = patternDeck.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [patternDeck[i], patternDeck[j]] = [patternDeck[j], patternDeck[i]];
        }
        if (lastPattern && patternDeck[patternDeck.length - 1] === lastPattern) {
          const swap = Math.floor(Math.random() * (patternDeck.length - 1));
          [patternDeck[swap], patternDeck[patternDeck.length - 1]] = [patternDeck[patternDeck.length - 1], patternDeck[swap]];
        }
      }
      const pattern = patternDeck.pop() as Pattern;
      lastPattern = pattern;
      const base = Math.min(vw, vh);
      const radius = base * rand(0.17, 0.31);
      const dCx = vw * rand(0.28, 0.72);
      const dCy = vh * rand(0.26, 0.74);
      drawing = {
        pattern,
        cx: dCx, cy: dCy,
        rotation: rand(0, Math.PI * 2),
        direction: Math.random() < 0.5 ? 1 : -1,
        started: now,
        duration: 13,
        motionRate: rand(13, 43),
        radius,
        points: buildPatternPoints(pattern, radius),
      };
      currentHues = shuffledVividHues(currentHues);
      applyHues();
      bees.forEach((bee, i) => { bee.phase = (i / 13) * Math.PI * 2 + rand(0, Math.PI * 2); bee.seed = rand(0, 10000); });
      extras.forEach((e, i) => { e.phase = (i / EXTRA_COUNT) * Math.PI * 2 + rand(0, Math.PI * 2); e.seed = rand(0, 10000); });
      nanos.forEach((n, i) => { n.phase = (i / NANO_COUNT) * Math.PI * 2 + rand(0, Math.PI * 2); n.seed = rand(0, 10000); });
      phase = "draw";
      nextCollisionAt = now + rand(0.9, 1.9);
    };

    const enterFollow = (now: number) => {
      phase = "follow";
      nanobotsOn = false;
      absorbUntil = now + 0.55;
      collision = null;
      inCollision.fill(0);
      nextCollisionAt = now + rand(2.8, 5.2);
    };

    const onPointer = (e: PointerEvent) => {
      const nowP = performance.now() / 1000;
      const pdx = e.clientX - lastPX; const pdy = e.clientY - lastPY;
      const pDist = Math.sqrt(pdx * pdx + pdy * pdy);
      const pDt = Math.max(0.012, nowP - lastPT);
      // Susto: movimento brusco do cursor espalha o enxame rápido; depois ele reagrupa.
      if (phase === "follow" && nowP >= start + 3 && pDist / pDt > 950 && nowP >= scatterUntil) {
        scatterUntil = nowP + 0.55;
        bees.forEach((b, bi) => {
          const a = (bi / 13) * Math.PI * 2 + rand(-0.5, 0.5);
          const r = rand(55, 95);
          b.scatterX = Math.max(12, Math.min(vw - 12, e.clientX + Math.cos(a) * r));
          b.scatterY = Math.max(12, Math.min(vh - 12, e.clientY + Math.sin(a) * r));
        });
      }
      lastPX = e.clientX; lastPY = e.clientY; lastPT = nowP;
      pointer.x = e.clientX; pointer.y = e.clientY;
      lastMove = nowP;
      if (phase === "draw") enterFollow(lastMove);
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) {
        pointer.x = t.clientX; pointer.y = t.clientY;
        lastMove = performance.now() / 1000;
        if (phase === "draw") enterFollow(lastMove);
      }
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });

    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext("2d") : null;
    const resizeCanvas = () => {
      vw = window.innerWidth; vh = window.innerHeight;
      if (!canvas) return;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let raf = 0;
    let lastTick = performance.now();
    let lastRender = 0;
    let hidden = document.hidden;
    let stopped = false;
    let frameCount = 0;
    let avgFrameMs = 16;
    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && !stopped) {
        lastTick = performance.now(); lastRender = 0;
        window.clearInterval(hueTimer);
        hueTimer = window.setInterval(() => { if (!document.hidden) applyHues(); }, 480);
        raf = requestAnimationFrame(tick);
      }
      if (hidden) { cancelAnimationFrame(raf); window.clearInterval(hueTimer); }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const drawTarget = (phaseValue: number, elapsed: number, out: { x: number; y: number }) => {
      const pts = drawing.points;
      const base = Math.floor(elapsed * drawing.motionRate) % pts.length;
      const offset = Math.floor((phaseValue / (Math.PI * 2)) * pts.length) % pts.length;
      const p = pts[(base + offset + pts.length) % pts.length];
      const ox = p.x * drawing.direction; const oy = p.y;
      const cos = Math.cos(drawing.rotation); const sin = Math.sin(drawing.rotation);
      out.x = drawing.cx + ox * cos - oy * sin;
      out.y = drawing.cy + ox * sin + oy * cos;
    };

    const tmp = { x: 0, y: 0 };
    const tmp2 = { x: 0, y: 0 };

    const layeredTarget = (i: number, elapsed: number, now: number, out: { x: number; y: number }) => {
      drawTarget(bees[i].phase, elapsed, out);
      if (FIVE_D.has(drawing.pattern) || QUANTUM.has(drawing.pattern)) {
        const layer = i % 3;
        const depthScale = 0.68 + layer * 0.22;
        const dx = out.x - drawing.cx; const dy = out.y - drawing.cy;
        const rot = layer * 0.38;
        const cos = Math.cos(rot); const sin = Math.sin(rot);
        const rx = dx * cos - dy * sin; const ry = dx * sin + dy * cos;
        out.x = drawing.cx + rx * depthScale + sinFast(now * 0.8 + layer * 2.1) * 6;
        out.y = drawing.cy + ry * depthScale + (layer - 1) * 8;
      } else {
        out.x += sinFast(now * 0.7 + i * 1.7) * 3;
        out.y += cosFast(now * 0.55 + i * 2.3) * 3;
      }
    };

    const tick = () => {
      if (hidden || stopped) return;
      const nowMs = performance.now();
      // FPS adaptativo: 60 só com as 13, 30 com 2379. Se o PC estiver lento, cai para 24.
      const heavy = phase === "draw" || nanobotsOn || nowMs / 1000 < absorbUntil;
      let interval = heavy ? 1000 / 30 : 1000 / 60;
      if (heavy && avgFrameMs > 40) interval = 1000 / 24;
      // Pular frames: não calcula nem desenha se ainda não chegou a hora.
      if (nowMs - lastRender < interval) { raf = requestAnimationFrame(tick); return; }
      const frameMs = nowMs - lastRender;
      if (lastRender > 0) avgFrameMs = avgFrameMs * 0.85 + frameMs * 0.15;
      const now = nowMs / 1000;
      const dt = Math.min(0.05, Math.max(0.008, (nowMs - lastTick) / 1000));
      const step = dt * 60;
      lastTick = nowMs;
      lastRender = nowMs;
      frameCount += 1;

      if (phase === "follow" && now - lastMove >= 3) startDrawing(now);
      else if (phase === "draw" && now - drawing.started >= drawing.duration && now - lastMove >= 3) startDrawing(now);
      if (phase === "draw" && !nanobotsOn && now - drawing.started >= 0.45) {
        nanobotsOn = true;
        for (let i = 0; i < NANO_COUNT; i += 1) { nanos[i].x = pointer.x + rand(-30, 30); nanos[i].y = pointer.y + rand(-30, 30); nanos[i].vx = 0; nanos[i].vy = 0; }
      }
      const absorbing = phase === "follow" && now < absorbUntil;
      const extrasVisible = phase === "draw" || absorbing;

      if (!collision && phase === "draw" && nanobotsOn && now >= nextCollisionAt) {
        for (let i = collisionPool.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); const t = collisionPool[i]; collisionPool[i] = collisionPool[j]; collisionPool[j] = t; }
        const count = Math.random() < 0.45 ? 3 : 2;
        for (let k = 0; k < count; k += 1) collisionIndices[k] = collisionPool[k];
        let mx = 0; let my = 0;
        for (let k = 0; k < count; k += 1) { mx += bees[collisionIndices[k]].x; my += bees[collisionIndices[k]].y; }
        mx /= count; my /= count;
        inCollision.fill(0);
        for (let k = 0; k < count; k += 1) { inCollision[collisionIndices[k]] = 1; collisionSlot[collisionIndices[k]] = k; }
        for (let k = 0; k < count; k += 1) { collisionStartPos[k].x = bees[collisionIndices[k]].x; collisionStartPos[k].y = bees[collisionIndices[k]].y; }
        collision = {
          indices: collisionIndices.slice(0, count),
          cx: mx + rand(-28, 28), cy: my + rand(-28, 28),
          started: now, impacted: false,
          startPos: collisionStartPos.slice(0, count),
        };
      }
      if (collision && now - collision.started > 1.45) {
        collision = null;
        inCollision.fill(0);
        nextCollisionAt = now + rand(3, 6.5);
      }

      // 13 principais — colisão de afastamento em lotes: 1/3 das abelhas por frame.
      const avoidBatch = frameCount % 3;
      for (let i = 0; i < 13; i += 1) {
        const bee = bees[i];
        let tx: number; let ty: number; let maxSpeed: number;
        const cIdx = inCollision[i] ? collisionSlot[i] : -1;
        if (cIdx >= 0 && collision) {
          const elapsedC = now - collision.started;
          const slot = (cIdx / collision.indices.length) * Math.PI * 2;
          const meetX = collision.cx + Math.cos(slot) * 7;
          const meetY = collision.cy + Math.sin(slot) * 7;
          if (!collision.impacted && elapsedC < 0.62) {
            const p = elapsedC / 0.62;
            const eased = p * p * (3 - 2 * p);
            const sx = collision.startPos[cIdx].x; const sy = collision.startPos[cIdx].y;
            tx = sx + (meetX - sx) * eased;
            ty = sy + (meetY - sy) * eased;
            maxSpeed = 1.15;
          } else {
            if (!collision.impacted) {
              collision.impacted = true;
              spawnParticles(collision.cx, collision.cy, collision.indices, now);
            }
            const away = Math.atan2(bee.y - collision.cy, bee.x - collision.cx) || slot;
            const rebound = 52 + ((bee.seed * 7) % 22);
            tx = collision.cx + Math.cos(away) * rebound + sinFast(now * 3 + i) * 5;
            ty = collision.cy + Math.sin(away) * rebound + cosFast(now * 2.6 + i) * 5;
            maxSpeed = 2.4;
          }
        } else if (phase === "follow") {
          if (now < scatterUntil) {
            // Assustada: dispara para longe e depois reagrupa.
            tx = bee.scatterX; ty = bee.scatterY; maxSpeed = 7.5;
          } else {
            if (now >= bee.modeUntil) {
              const r = Math.random();
              bee.mode = r < 0.18 ? "hover" : r < 0.38 ? "loop" : r < 0.55 ? "sniff" : r < 0.67 ? "land" : r < 0.88 ? "explore" : "follow";
              bee.modeUntil = now + (bee.mode === "land" ? rand(0.45, 0.9) : bee.mode === "hover" ? rand(0.6, 1.4) : bee.mode === "loop" ? rand(0.7, 1.3) : bee.mode === "sniff" ? rand(0.8, 1.5) : bee.mode === "explore" ? rand(1.8, 3.6) : rand(0.5, 1));
              if (bee.mode === "land") { bee.hx = bee.x; bee.hy = bee.y; }
              else { const a = Math.random() * Math.PI * 2; bee.hx = pointer.x + Math.cos(a) * rand(4, 12); bee.hy = pointer.y + Math.sin(a) * rand(4, 12); }
              bee.loopA = Math.random() * Math.PI * 2; bee.loopR = rand(9, 17);
              bee.sniffA = Math.random() * Math.PI * 2; bee.sniffR = rand(18, 30); bee.scatterX = rand(18, Math.max(19, vw - 18)); bee.scatterY = rand(18, Math.max(19, vh - 18));
            }
            if (bee.mode === "hover") {
              // Pairar: quase parada, só tremidinha de asa no lugar.
              tx = bee.hx + sinFast(now * 2.1 + bee.seed) * 1.6;
              ty = bee.hy + cosFast(now * 1.8 + bee.seed) * 1.6;
              const d = Math.sqrt((tx - bee.x) * (tx - bee.x) + (ty - bee.y) * (ty - bee.y));
              maxSpeed = Math.min(1.1, Math.max(0.05, d * 0.3));
            } else if (bee.mode === "loop") {
              // Voltinha rápida em volta do cursor, como abelha curiosa.
              bee.loopA += dt * 5.2 * (i % 2 ? 1 : -1);
              tx = pointer.x + Math.cos(bee.loopA) * bee.loopR;
              ty = pointer.y + Math.sin(bee.loopA) * bee.loopR * 0.85;
              maxSpeed = 3.4;
            } else if (bee.mode === "sniff") {
              // Ir e voltar, cheirando / explorando.
              const s = (Math.sin(now * 2.6 + bee.seed) + 1) / 2;
              tx = pointer.x + Math.cos(bee.sniffA) * bee.sniffR * s;
              ty = pointer.y + Math.sin(bee.sniffA) * bee.sniffR * s;
              maxSpeed = 2.8;
            } else if (bee.mode === "explore") {
              // Voo livre: cada abelha escolhe pontos independentes pelo espaço visível.
              tx = bee.scatterX + sinFast(now * 1.7 + bee.seed) * 18;
              ty = bee.scatterY + cosFast(now * 1.4 + bee.seed) * 18;
              maxSpeed = 2.4 + (i % 4) * 0.35;
            } else if (bee.mode === "land") {
              // Pousar: fica parada um pouquinho, depois sai voando de novo.
              tx = bee.hx; ty = bee.hy; maxSpeed = 0.1;
            } else {
              // Bando grudado, se seguindo em volta do cursor.
              let ox = 0; let oy = 0;
              if (i > 0 && i <= 6) { const a = ((i - 1) / 6) * Math.PI * 2; ox = Math.cos(a) * 6; oy = Math.sin(a) * 6; }
              else if (i > 6) { const a = ((i - 7) / 6) * Math.PI * 2 + 0.52; ox = Math.cos(a) * 11; oy = Math.sin(a) * 11; }
              tx = pointer.x + ox; ty = pointer.y + oy;
              const followDist = Math.sqrt((tx - bee.x) * (tx - bee.x) + (ty - bee.y) * (ty - bee.y));
              maxSpeed = Math.min(6.2, Math.max(0.12, followDist * 0.32));
            }
          }
        } else {
          const elapsed = now - drawing.started;
          layeredTarget(i, elapsed, now, tmp);
          tx = tmp.x; ty = tmp.y;
          maxSpeed = 2.8;
        }
        if (phase === "follow") { avoidX[i] = 0; avoidY[i] = 0; }
        else if (i % 3 === avoidBatch) {
          let ax = 0; let ay = 0;
          for (let j = 0; j < 13; j += 1) {
            if (j === i) continue;
            const dx = bee.x - bees[j].x; const dy = bee.y - bees[j].y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 400 && d2 > 0.01 && !(collision && inCollision[i] && inCollision[j] && !collision.impacted)) {
              const d = Math.sqrt(d2); const f = (20 - d) / 20; ax += (dx / d) * f * 3.2; ay += (dy / d) * f * 3.2;
            }
          }
          avoidX[i] = ax; avoidY[i] = ay;
        } else { avoidX[i] *= 0.7; avoidY[i] *= 0.7; }
        let wantX = tx - bee.x + avoidX[i] * 8;
        let wantY = ty - bee.y + avoidY[i] * 8;
        // Zigue-zague: nunca em linha reta — desvio perpendicular oscilante.
        // Só depois dos 3s iniciais agrupadas sem efeito; todas entram juntas.
        if (now >= start + 3) {
          const wd = Math.sqrt(wantX * wantX + wantY * wantY) || 1;
          const zig = sinFast(now * 9 + bee.seed * 7 + i * 1.3) * 2.6 + sinFast(now * 17 + bee.seed) * 1.1;
          const px = -wantY / wd; const py = wantX / wd;
          wantX += px * zig;
          wantY += py * zig;
        }
        const wantD = Math.max(1, Math.sqrt(wantX * wantX + wantY * wantY));
        const desiredVx = (wantX / wantD) * maxSpeed;
        const desiredVy = (wantY / wantD) * maxSpeed;
        const accel = cIdx >= 0 && collision && !collision.impacted ? 0.08 : phase === "follow" ? 0.38 : 0.12;
        bee.vx += (desiredVx - bee.vx) * Math.min(1, accel * step);
        bee.vy += (desiredVy - bee.vy) * Math.min(1, accel * step);
        bee.x += bee.vx * step; bee.y += bee.vy * step;
        const m = 10;
        if (bee.x < m) { bee.x = m; bee.vx = Math.abs(bee.vx) * 0.6; }
        if (bee.x > vw - m) { bee.x = vw - m; bee.vx = -Math.abs(bee.vx) * 0.6; }
        if (bee.y < m) { bee.y = m; bee.vy = Math.abs(bee.vy) * 0.6; }
        if (bee.y > vh - m) { bee.y = vh - m; bee.vy = -Math.abs(bee.vy) * 0.6; }
        const tilt = Math.max(-22, Math.min(22, bee.vx * 3.2));
        // Zumbido / tremidinha de asa: balanço rápido e pequeno, só depois dos 3s iniciais.
        const beeActive = now >= start + 3;
        const wingX = beeActive ? sinFast(now * 28 + bee.seed * 11) * 0.45 : 0;
        const wingY = beeActive ? cosFast(now * 33 + bee.seed * 7) * 0.45 : 0;
        const wingRot = beeActive ? sinFast(now * 30 + bee.seed * 5) * 2.5 : 0;
        const bob = !beeActive ? 0 : phase === "follow"
          ? sinFast(now * 22 + i * 1.7) * 0.5 + sinFast(now * 31 + bee.seed) * 0.3
          : sinFast(now * 2.4 + i * 1.4) * 1.4 + sinFast(now * 26 + bee.seed) * 0.4;
        const half = SIZES[i] / 2;
        const el = principalRefs.current[i];
        if (el) {
          // Só transform — nunca top/left/width/height por frame.
          el.style.transform = `translate3d(${Math.round((bee.x - half + wingX) * 10) / 10}px, ${Math.round((bee.y - half + bob + wingY) * 10) / 10}px, 0) rotate(${Math.round((tilt + wingRot) * 10) / 10}deg)`;
          if (collision && collision.impacted && inCollision[i] && now - collision.started < 0.9) {
            const hue = Math.floor((now * 1400 + i * 47) % 360);
            el.style.filter = `hue-rotate(${hue}deg) saturate(2.4) brightness(1.9)`;
          } else if (el.style.filter.indexOf("brightness") !== -1) {
            el.style.filter = `hue-rotate(${currentHues[i]}deg) saturate(1.5)`;
          }
        }
      }

      // 169 agrupados — atualização em lote, uma vez por frame, coordenadas inteiras.
      const extraSvg = extraSvgRef.current;
      if (extraSvg) extraSvg.style.display = extrasVisible ? "block" : "none";
      if (extrasVisible) {
        const elapsed = now - drawing.started;
        const is5d = FIVE_D.has(drawing.pattern) || QUANTUM.has(drawing.pattern);
        for (let i = 0; i < EXTRA_COUNT; i += 1) {
          const e = extras[i];
          const parent = bees[i % 13];
          let tx: number; let ty: number; const sp = 2.8;
          if (absorbing) {
            tx = parent.x; ty = parent.y;
            const k = Math.min(1, 0.34 * step);
            e.vx = (tx - e.x) * 0.55; e.vy = (ty - e.y) * 0.55;
            e.x += (tx - e.x) * k; e.y += (ty - e.y) * k;
            if (Math.abs(tx - e.x) < 1.2 && Math.abs(ty - e.y) < 1.2) { e.x = tx; e.y = ty; }
            const dist = Math.sqrt((tx - e.x) * (tx - e.x) + (ty - e.y) * (ty - e.y));
            const scale = Math.max(0.08, Math.min(1, dist / 22));
            const el = extraRefs.current[i];
            if (el) el.setAttribute("transform", `translate(${(e.x | 0)} ${(e.y | 0)}) scale(${Math.round(scale * 100) / 100})`);
            continue;
          }
          drawTarget(e.phase, elapsed, tmp2);
          if (is5d) {
            const layer = i % 3;
            const depthScale = 0.68 + layer * 0.22;
            const dx = tmp2.x - drawing.cx; const dy = tmp2.y - drawing.cy;
            const rot = layer * 0.38;
            const cos = Math.cos(rot); const sin = Math.sin(rot);
            tx = drawing.cx + (dx * cos - dy * sin) * depthScale;
            ty = drawing.cy + (dx * sin + dy * cos) * depthScale + (layer - 1) * 8;
          } else { tx = tmp2.x; ty = tmp2.y; }
          tx += sinFast(now * 0.9 + i * 0.7) * 2;
          ty += cosFast(now * 0.8 + i * 0.9) * 2;
          const wantX = tx - e.x; const wantY = ty - e.y;
          const wantD = Math.max(1, Math.sqrt(wantX * wantX + wantY * wantY));
          e.vx += ((wantX / wantD) * sp - e.vx) * Math.min(1, 0.14 * step);
          e.vy += ((wantY / wantD) * sp - e.vy) * Math.min(1, 0.14 * step);
          e.x += e.vx * step; e.y += e.vy * step;
          const el = extraRefs.current[i];
          if (el) el.setAttribute("transform", `translate(${(e.x | 0)} ${(e.y | 0)}) rotate(${(Math.max(-22, Math.min(22, e.vx * 3)) | 0)})`);
        }
      } else {
        for (let i = 0; i < EXTRA_COUNT; i += 1) {
          extras[i].x = bees[i % 13].x; extras[i].y = bees[i % 13].y;
          extras[i].vx = 0; extras[i].vy = 0;
        }
      }

      // Partículas reutilizadas — nunca cria elemento novo.
      for (let i = 0; i < PARTICLE_MAX; i += 1) {
        const p = particles[i];
        if (!p.active) continue;
        const age = now - p.born;
        if (age >= p.life) { p.active = false; continue; }
        if (age < 0.34) {
          p.vx *= 0.965; p.vy *= 0.965;
          p.x += p.vx * step; p.y += p.vy * step;
        } else if (age < 0.88) {
          const da = age * 7 + p.seed;
          const rr = 14 + 18 * sinFast(age * 4 + p.seed);
          const dx = p.cx + cosFast(da) * rr - p.x;
          const dy = p.cy + sinFast(da) * rr * 0.8 - p.y;
          p.vx += dx * 0.06; p.vy += dy * 0.06;
          p.vx *= 0.92; p.vy *= 0.92;
          p.x += p.vx * step; p.y += p.vy * step;
        } else {
          const bee = bees[p.bee];
          const dx = bee.x - p.x; const dy = bee.y - p.y;
          const d = Math.max(1, Math.sqrt(dx * dx + dy * dy));
          p.vx += (dx / d) * 0.55; p.vy += (dy / d) * 0.55;
          p.vx *= 0.94; p.vy *= 0.94;
          p.x += p.vx * step; p.y += p.vy * step;
          if (d < 7) p.active = false;
        }
      }

      // Canvas 2197: 13 strokes por frame, estilos pré-calculados, sem sombra/blur/gradiente/filtro.
      if (ctx && canvas) {
        ctx.clearRect(0, 0, vw, vh);
        const showNanos = nanobotsOn || absorbing;
        if (showNanos) {
          const elapsed = now - drawing.started;
          for (let h = 0; h < 13; h += 1) {
            ctx.beginPath();
            ctx.strokeStyle = nanoStrokeStyles[h];
            ctx.lineWidth = 0.6;
            ctx.globalAlpha = 0.85;
            for (let i = h; i < NANO_COUNT; i += 13) {
              const n = nanos[i];
              const parent = bees[i % 13];
              let tx: number; let ty: number;
              if (absorbing) {
                tx = parent.x; ty = parent.y;
                const k = Math.min(1, 0.34 * step);
                const px = n.x; const py = n.y;
                n.vx = (tx - n.x) * 0.55; n.vy = (ty - n.y) * 0.55;
                n.x += (tx - n.x) * k; n.y += (ty - n.y) * k;
                if (Math.abs(tx - n.x) < 1.2 && Math.abs(ty - n.y) < 1.2) { n.x = tx; n.y = ty; }
                const dist = Math.sqrt((tx - n.x) * (tx - n.x) + (ty - n.y) * (ty - n.y));
                const shrink = Math.max(0.05, Math.min(1, dist / 22));
                ctx.moveTo(px, py);
                ctx.lineTo(px + n.vx * 0.35 * shrink, py + n.vy * 0.35 * shrink);
                continue;
              }
              drawTarget(n.phase, elapsed, tmp2);
              tx = tmp2.x + sinFast(now * 1.1 + n.seed) * 3;
              ty = tmp2.y + cosFast(now * 0.9 + n.seed) * 3;
              const wantX = tx - n.x; const wantY = ty - n.y;
              const wantD = Math.max(1, Math.sqrt(wantX * wantX + wantY * wantY));
              const sp = 2.6;
              n.vx += ((wantX / wantD) * sp - n.vx) * Math.min(1, 0.12 * step);
              n.vy += ((wantY / wantD) * sp - n.vy) * Math.min(1, 0.12 * step);
              const px = n.x; const py = n.y;
              n.x += n.vx * step; n.y += n.vy * step;
              ctx.moveTo(px, py);
              ctx.lineTo(px + n.vx * 0.35, py + n.vy * 0.35);
            }
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        } else {
          for (let i = 0; i < NANO_COUNT; i += 1) {
            nanos[i].x = bees[i % 13].x; nanos[i].y = bees[i % 13].y;
            nanos[i].vx = 0; nanos[i].vy = 0;
          }
        }
        // Faíscas: sprite pré-renderizado, sem path por partícula.
        for (let i = 0; i < PARTICLE_MAX; i += 1) {
          const p = particles[i];
          if (!p.active) continue;
          const age = now - p.born;
          const fade = age > p.life - 0.35 ? Math.max(0, (p.life - age) / 0.35) : 1;
          ctx.globalAlpha = 0.9 * fade;
          const hueIdx = VIVID_HUES.indexOf(p.hue);
          ctx.drawImage(particleSprites[hueIdx >= 0 ? hueIdx : 0], p.x - 2, p.y - 1);
        }
        ctx.globalAlpha = 1;
        if (flash && now - flash.started < 0.18) {
          const fAge = now - flash.started;
          const a = 1 - fAge / 0.18;
          ctx.globalAlpha = a;
          ctx.lineWidth = 1;
          for (let k = 0; k < 14; k += 1) {
            const ang = (k / 14) * Math.PI * 2 + now * 6;
            const len = 6 + fAge * 260;
            ctx.beginPath();
            ctx.strokeStyle = flashStyles[k];
            ctx.moveTo(flash.x + cosFast(ang) * 4, flash.y + sinFast(ang) * 4);
            ctx.lineTo(flash.x + cosFast(ang) * len, flash.y + sinFast(ang) * len);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        } else if (flash && now - flash.started >= 0.18) {
          flash = null;
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      window.clearInterval(hueTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchstart", onTouch);
    };
  }, []);

  return (
    <div
      data-safe-area-inset-root
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100dvh", width: "100%", background: "#000000", backgroundColor: "#000000", backgroundImage: "none", color: "#39ff14", position: "relative", isolation: "isolate" }}
    >
      <h1 className="sr-only">Enxame</h1>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{ width: "100%", height: "100%", background: "transparent" }}
      />
      <svg
        ref={extraSvgRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{ width: "100%", height: "100%", background: "transparent", overflow: "visible", display: "none" }}
      >
        {Array.from({ length: 13 }, (_, h) => (
          <g key={`group-${h}`} ref={(el) => { extraGroupRefs.current[h] = el; }}>
            {Array.from({ length: EXTRA_COUNT }, (_, i) => i % 13 === h && transparent[i % 13] ? (
              <image
                key={`extra-${i}`}
                ref={(el) => { extraRefs.current[i] = el; }}
                href={transparent[i % 13] as string}
                x={-EXTRA_SIZE / 2} y={-EXTRA_SIZE / 2}
                width={EXTRA_SIZE} height={EXTRA_SIZE}
                preserveAspectRatio="xMidYMid meet"
              />
            ) : null)}
          </g>
        ))}
      </svg>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0" style={{ background: "transparent", overflow: "visible" }}>
        {BEES.map((bee, i) => transparent[i] ? (
          <svg
            key={`main-${i}`}
            ref={(el) => { principalRefs.current[i] = el; }}
            width={SIZES[i]} height={SIZES[i]}
            viewBox={`0 0 ${SIZES[i]} ${SIZES[i]}`}
            style={{ position: "absolute", left: 0, top: 0, width: SIZES[i], height: SIZES[i], background: "transparent", willChange: "transform", pointerEvents: "none", overflow: "visible" }}
          >
            <image href={transparent[i] as string} width={SIZES[i]} height={SIZES[i]} preserveAspectRatio="xMidYMid meet" />
          </svg>
        ) : null)}
      </div>
    </div>
  );
}
