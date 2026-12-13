// graficos-directx.js — família (1) gráficos DirectX -> WebGL / canvas 2D.
// Representa a FUNÇÃO de d3dx9_*/D3DCompiler_* e afins. Não carrega nem
// executa nenhuma DLL; shaders são GLSL compilados pelo navegador.

import { globalEnv, isFn, ok, fail, clampText } from "./core.js";

export const FAMILY = Object.freeze({
  id: "graficos-directx",
  titulo: "Gráficos DirectX → WebGL/canvas 2D",
  exemplosOriginais: ["d3dx9_*", "D3DCompiler_*"],
  capacidades: [
    "detectar WebGL2/WebGL/canvas 2D",
    "compilar e linkar shaders GLSL com log",
    "desenho mínimo (triângulo / retângulo 2D)",
  ],
  limites: [
    "não executa DirectX nem HLSL; shader precisa ser GLSL",
    "sem WebGL, cai para canvas 2D sem shaders",
    "sem canvas, só a lógica pura (validação/plano) funciona",
  ],
});

export const DEFAULT_VERTEX_SHADER = [
  "attribute vec2 a_pos;",
  "void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }",
].join("\n");

export const DEFAULT_FRAGMENT_SHADER = [
  "precision mediump float;",
  "void main() { gl_FragColor = vec4(0.33, 0.85, 0.55, 1.0); }",
].join("\n");

const MAX_SHADER_CHARS = 65536;

// Lógica pura: valida o mínimo de uma fonte GLSL antes de tocar no GL.
export function validateShaderSource(source, type) {
  if (type !== "vertex" && type !== "fragment") {
    return fail("tipo-de-shader-invalido", { type: type ?? null });
  }
  if (typeof source !== "string" || source.trim() === "") {
    return fail("shader-vazio", { type });
  }
  if (source.length > MAX_SHADER_CHARS) {
    return fail("shader-grande-demais", { type, length: source.length });
  }
  if (!/void\s+main\s*\(/.test(source)) {
    return fail("shader-sem-main", { type });
  }
  return ok({ type, length: source.length });
}

// Lógica pura: escolhe o modo de render a partir das capacidades detectadas.
export function planRenderMode(capabilities = {}) {
  if (capabilities.webgl2) return "webgl2";
  if (capabilities.webgl) return "webgl";
  if (capabilities.canvas2d) return "canvas2d";
  return "indisponivel";
}

export function detectGraphics(env = globalEnv()) {
  const doc = env.document;
  const canCanvas = Boolean(doc && isFn(doc.createElement));
  // Sem canvas de teste não afirmamos suporte: reportamos false (honesto).
  let webgl2 = false;
  let webgl = false;
  let canvas2d = false;
  if (canCanvas) {
    try {
      const probe = doc.createElement("canvas");
      canvas2d = Boolean(probe.getContext && probe.getContext("2d"));
      webgl = Boolean(probe.getContext && (probe.getContext("webgl") || probe.getContext("experimental-webgl")));
      const probe2 = doc.createElement("canvas");
      webgl2 = Boolean(probe2.getContext && probe2.getContext("webgl2"));
    } catch {
      webgl2 = webgl = canvas2d = false;
    }
  }
  const capabilities = { webgl2, webgl, canvas2d };
  return { ...capabilities, mode: planRenderMode(capabilities) };
}

export function createGraphicsAdapter(canvas = null, env = globalEnv()) {
  let gl = null;
  let ctx2d = null;
  let mode = "indisponivel";

  if (canvas && isFn(canvas.getContext)) {
    try { gl = canvas.getContext("webgl2"); if (gl) mode = "webgl2"; } catch { gl = null; }
    if (!gl) {
      try { gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl"); if (gl) mode = "webgl"; } catch { gl = null; }
    }
    if (!gl) {
      try { ctx2d = canvas.getContext("2d"); if (ctx2d) mode = "canvas2d"; } catch { ctx2d = null; }
    }
  }

  function compileOne(type, source) {
    const check = validateShaderSource(source, type);
    if (!check.ok) return check;
    const shader = gl.createShader(type === "vertex" ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    const compiled = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
    const log = clampText(gl.getShaderInfoLog(shader) || "");
    if (!compiled) {
      gl.deleteShader(shader);
      return fail("shader-nao-compilou", { type, log });
    }
    return ok({ type, shader, log });
  }

  return {
    family: FAMILY.id,
    mode,
    capabilities: () => ({ webgl2: mode === "webgl2", webgl: mode === "webgl" || mode === "webgl2", canvas2d: Boolean(ctx2d) || mode !== "indisponivel", mode }),

    // Compila + linka; devolve log sempre. Sem WebGL: falha honesta.
    compileAndLink(vertexSource = DEFAULT_VERTEX_SHADER, fragmentSource = DEFAULT_FRAGMENT_SHADER) {
      if (!gl) return fail("webgl-indisponivel", { mode, log: "" });
      const vs = compileOne("vertex", vertexSource);
      if (!vs.ok) return vs;
      const fs = compileOne("fragment", fragmentSource);
      if (!fs.ok) { gl.deleteShader(vs.shader); return fs; }
      const program = gl.createProgram();
      gl.attachShader(program, vs.shader);
      gl.attachShader(program, fs.shader);
      gl.linkProgram(program);
      const linked = gl.getProgramParameter(program, gl.LINK_STATUS);
      const log = clampText(gl.getProgramInfoLog(program) || "");
      gl.deleteShader(vs.shader);
      gl.deleteShader(fs.shader);
      if (!linked) {
        gl.deleteProgram(program);
        return fail("programa-nao-linkou", { log });
      }
      return ok({ program, log });
    },

    // Desenho mínimo de prova: triângulo (WebGL) ou retângulo (2D).
    drawMinimal() {
      if (gl) {
        const built = this.compileAndLink();
        if (!built.ok) return built;
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0.6, -0.6, -0.6, 0.6, -0.6]), gl.STATIC_DRAW);
        gl.useProgram(built.program);
        const loc = gl.getAttribLocation(built.program, "a_pos");
        if (loc >= 0) {
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        }
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(built.program);
        return ok({ mode, drawn: "triangulo" });
      }
      if (ctx2d && canvas) {
        ctx2d.fillStyle = "#000000";
        ctx2d.fillRect(0, 0, canvas.width || 300, canvas.height || 150);
        ctx2d.fillStyle = "#55d98b";
        ctx2d.fillRect(10, 10, 60, 60);
        return ok({ mode, drawn: "retangulo-2d" });
      }
      return fail("sem-contexto-de-desenho", { mode });
    },
  };
}

export default { FAMILY, validateShaderSource, planRenderMode, detectGraphics, createGraphicsAdapter };
