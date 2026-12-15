// midia-captura-stream.js — família (2) mídia/captura/codec/stream.
// Representa a FUNÇÃO de MLProxy, QTSource, Stereo*, StreamControl, WMSource
// e afins via APIs do navegador. Nada é capturado sem chamada explícita e
// permissão do usuário no navegador; sem API/permissão, degrada com motivo.

import { globalEnv, isFn, ok, fail } from "./core.js";

export const FAMILY = Object.freeze({
  id: "midia-captura-stream",
  titulo: "Mídia/captura/codec/stream → APIs do navegador",
  exemplosOriginais: ["MLProxy", "QTSource", "Stereo*", "StreamControl", "WMSource"],
  capacidades: [
    "detectar mediaDevices/MediaSource/MediaRecorder/captureStream",
    "planejar fonte de captura conforme o que existe",
    "pedir câmera/microfone só sob chamada explícita (permissão do navegador)",
    "checar suporte de mime para stream quando MediaSource existe",
  ],
  limites: [
    "não decodifica codecs proprietários das DLLs originais",
    "captura exige contexto seguro e permissão; sem isso, falha honesta",
    "nenhum dado sai da página por este adaptador",
  ],
});

export function detectMedia(env = globalEnv()) {
  const nav = env.navigator || {};
  const mediaDevices = nav.mediaDevices || null;
  return {
    getUserMedia: Boolean(mediaDevices && isFn(mediaDevices.getUserMedia)),
    enumerateDevices: Boolean(mediaDevices && isFn(mediaDevices.enumerateDevices)),
    mediaSource: isFn(env.MediaSource),
    mediaRecorder: isFn(env.MediaRecorder),
    // captureStream é método do elemento canvas; só dá para afirmar com um canvas.
    canvasCaptureStream: Boolean(
      env.HTMLCanvasElement && env.HTMLCanvasElement.prototype &&
      isFn(env.HTMLCanvasElement.prototype.captureStream)
    ),
    secureContext: env.isSecureContext === true,
  };
}

// Lógica pura: decide a fonte viável sem tocar em nenhuma API.
export function planCapture(capabilities = {}, want = {}) {
  const wantsCamera = want.video !== false;
  const wantsMic = want.audio === true;
  if ((wantsCamera || wantsMic) && capabilities.getUserMedia && capabilities.secureContext) {
    return { source: "getUserMedia", video: wantsCamera, audio: wantsMic, needsPermission: true };
  }
  if (want.canvas === true && capabilities.canvasCaptureStream) {
    return { source: "canvas-captureStream", video: true, audio: false, needsPermission: false };
  }
  if ((wantsCamera || wantsMic) && capabilities.getUserMedia && !capabilities.secureContext) {
    return { source: "indisponivel", reason: "contexto-nao-seguro" };
  }
  return { source: "indisponivel", reason: "api-de-captura-ausente" };
}

// Lógica pura com verificador injetável (testável em Node).
export function supportedMimeTypes(candidates = [], isSupported = null) {
  if (!isFn(isSupported)) return { supported: [], checked: false, reason: "verificador-ausente" };
  const supported = candidates.filter((mime) => {
    try { return Boolean(isSupported(mime)); } catch { return false; }
  });
  return { supported, checked: true };
}

export function createMediaAdapter(env = globalEnv()) {
  const capabilities = detectMedia(env);
  return {
    family: FAMILY.id,
    capabilities: () => ({ ...capabilities }),
    planCapture: (want) => planCapture(capabilities, want),

    checkMimeTypes(candidates = []) {
      if (!capabilities.mediaSource) {
        return { supported: [], checked: false, reason: "mediasource-ausente" };
      }
      return supportedMimeTypes(candidates, (mime) => env.MediaSource.isTypeSupported(mime));
    },

    // Única porta de captura real: explícita, com permissão do navegador.
    async requestCapture(constraints = { video: true, audio: false }) {
      const plan = planCapture(capabilities, { video: constraints.video !== false, audio: constraints.audio === true });
      if (plan.source !== "getUserMedia") return fail(plan.reason || "captura-indisponivel", { plan });
      try {
        const stream = await env.navigator.mediaDevices.getUserMedia(constraints);
        return ok({ stream, plan });
      } catch (error) {
        return fail("permissao-negada-ou-dispositivo-ausente", {
          plan,
          errorName: error && error.name ? String(error.name) : "erro-desconhecido",
        });
      }
    },

    captureCanvas(canvas, fps) {
      if (!canvas || !isFn(canvas.captureStream)) return fail("capture-stream-ausente");
      try {
        return ok({ stream: canvas.captureStream(fps) });
      } catch (error) {
        return fail("capture-stream-falhou", { errorName: error && error.name ? String(error.name) : "erro-desconhecido" });
      }
    },

    stopStream(stream) {
      if (!stream || !isFn(stream.getTracks)) return fail("stream-invalido");
      let stopped = 0;
      for (const track of stream.getTracks()) {
        if (track && isFn(track.stop)) { track.stop(); stopped += 1; }
      }
      return ok({ stopped });
    },
  };
}

export default { FAMILY, detectMedia, planCapture, supportedMimeTypes, createMediaAdapter };
