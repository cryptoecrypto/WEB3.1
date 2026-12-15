// jogo-executavel.js — família (5) jogo/executável.
// Representa a FUNÇÃO de um .exe de jogo (ex.: Crypy Legends.exe) como shell
// de lançamento WEB + registro de sessão. Não emula, não executa o .exe;
// só lança uma entrada web (.html) declarada e registra a sessão localmente.

import { ok, fail, fileExtension } from "./core.js";

export const FAMILY = Object.freeze({
  id: "jogo-executavel",
  titulo: "Jogo/executável → shell de lançamento web + registro de sessão",
  exemplosOriginais: ["Crypy Legends.exe"],
  capacidades: [
    "validar entrada de lançamento web (.html local/relativo)",
    "máquina de estados de sessão (idle→ready→running⇄paused→ended)",
    "registro de sessão com eventos e tempos (relógio injetável)",
  ],
  limites: [
    "não emula nem executa o .exe original; ele fica em quarentena catalogada",
    "sem uma versão web do jogo, o shell só registra — não inventa gameplay",
    "sessão é local em memória; nada é enviado para fora",
  ],
});

export const SESSION_STATES = Object.freeze(["idle", "ready", "running", "paused", "ended"]);

const TRANSITIONS = Object.freeze({
  idle: ["ready"],
  ready: ["running", "ended"],
  running: ["paused", "ended"],
  paused: ["running", "ended"],
  ended: [],
});

// Lógica pura.
export function canTransition(from, to) {
  return Boolean(TRANSITIONS[from] && TRANSITIONS[from].includes(to));
}

// Lógica pura: só entrada web é lançável; executável é recusado com motivo.
export function planLaunch(config = {}) {
  const entry = typeof config.entry === "string" ? config.entry.trim() : "";
  const title = typeof config.title === "string" && config.title.trim() !== "" ? config.title.trim() : "jogo sem título";
  if (entry === "") return fail("entrada-ausente", { title });
  const extension = fileExtension(entry.split(/[?#]/)[0]);
  if (["exe", "dll", "bat", "cmd", "msi", "com", "scr"].includes(extension)) {
    return fail("executavel-nativo-nao-lancavel", { title, entry, quarantine: true });
  }
  if (extension !== "html" && extension !== "htm" && !entry.endsWith("/")) {
    return fail("entrada-nao-web", { title, entry });
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(entry) && !/^https?:/i.test(entry)) {
    return fail("esquema-nao-permitido", { title, entry });
  }
  return ok({ title, entry, launchable: true, executesNative: false });
}

export function createGameShell(config = {}, now = () => Date.now()) {
  const plan = planLaunch(config);
  let state = "idle";
  const events = [];
  let startedAt = null;
  let endedAt = null;

  function record(type, detail = {}) {
    events.push({ type, at: now(), state, ...detail });
  }

  function transition(to) {
    if (!canTransition(state, to)) return fail("transicao-invalida", { from: state, to });
    state = to;
    if (to === "running" && startedAt === null) startedAt = now();
    if (to === "ended") endedAt = now();
    record("state", { to });
    return ok({ state });
  }

  return {
    family: FAMILY.id,
    plan,
    capabilities: () => ({ webShell: true, emulatesNative: false, executesNative: false, launchable: plan.ok }),
    state: () => state,
    prepare() {
      if (!plan.ok) return plan;
      return transition("ready");
    },
    start() { return transition("running"); },
    pause() { return transition("paused"); },
    resume() { return transition("running"); },
    end() { return transition("ended"); },
    logEvent(type, detail = {}) {
      if (typeof type !== "string" || type === "") return fail("evento-invalido");
      record(type, detail);
      return ok({ events: events.length });
    },
    session() {
      return {
        title: plan.title || null,
        entry: plan.entry || null,
        state,
        startedAt,
        endedAt,
        durationMs: startedAt !== null && endedAt !== null ? endedAt - startedAt : null,
        events: events.map((e) => ({ ...e })),
      };
    },
  };
}

export default { FAMILY, SESSION_STATES, canTransition, planLaunch, createGameShell };
