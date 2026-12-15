// core.js — helpers compartilhados dos adaptadores web das DLLs em quarentena.
// MODO REAL: nenhum binário nativo é executado aqui. Só detecção honesta de
// APIs do navegador e resultados explícitos de sucesso/falha.

export function globalEnv() {
  return typeof globalThis !== "undefined" ? globalThis : {};
}

export function isFn(value) {
  return typeof value === "function";
}

export function ok(extra = {}) {
  return { ok: true, ...extra };
}

export function fail(reason, extra = {}) {
  return { ok: false, reason, ...extra };
}

export function clampText(value, max = 2000) {
  const text = String(value ?? "");
  return text.length > max ? text.slice(0, max) : text;
}

// Extensão minúscula sem ponto; "" quando não há extensão utilizável.
export function fileExtension(name) {
  const base = String(name ?? "").split(/[\\/]/).pop() || "";
  const dot = base.lastIndexOf(".");
  if (dot <= 0 || dot === base.length - 1) return "";
  return base.slice(dot + 1).toLowerCase();
}

export function baseName(name) {
  return String(name ?? "").split(/[\\/]/).pop() || "";
}
