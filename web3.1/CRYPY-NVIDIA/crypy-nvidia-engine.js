/* CRYPY-NVIDIA — motor grafico unico da colmeia (qualidade zero padrao).
   Mede de verdade no aparelho do visitante: FPS, frame ms, memoria (quando o
   navegador expoe), compatibilidade WebGPU/WebGL2/WebGL1, workers, WASM e
   offscreen canvas. CUDA/TensorRT/DLSS/Nsight NAO sao motores HTML: aqui so
   registramos compatibilidade real e o que exigiria backend nativo.
   Nenhum numero inventado: metrica indisponivel aparece nomeada. */
(function (global) {
  'use strict';
  var QUALIDADE_ZERO = { particulasIniciais: 1200, particulasMax: 5200, dprMax: 1.15, fpsAlvo: 55, fpsPiso: 30 };
  var MODULOS = ['CRYPY-GPU-ENGINE','WEBGPU','WEBGL-2','GPU-PARTICLES','GPU-INSTANCING','GPU-SHADERS','OFFSCREEN-CANVAS','WEB-WORKERS','WEBASSEMBLY','LOD-ADAPTATIVO','DYNAMIC-RESOLUTION','FRUSTUM-CULLING','BLOOM-HDR','NVIDIA-NSIGHT','NVIDIA-CUDA','NVIDIA-TENSORRT','NVIDIA-DLSS','GPU-BENCHMARK','PAINEL-NVIDIA'];
  var NATIVOS = { 'NVIDIA-CUDA': 'CUDA roda em GPU NVIDIA via backend nativo; no navegador o equivalente real e WebGPU compute.', 'NVIDIA-TENSORRT': 'TensorRT exige runtime NVIDIA nativo; no navegador, inferencia via WebGPU/WebNN quando disponivel.', 'NVIDIA-DLSS': 'DLSS e reconstrucao por IA em jogo nativo; no navegador, dynamic resolution + LOD adaptativo fazem o papel leve.', 'NVIDIA-NSIGHT': 'Nsight e ferramenta de perfil nativa; aqui o perfil real e FPS/frame/memoria medidos no painel.' };

  function lodPorFps(atual, fps) {
    if (fps >= QUALIDADE_ZERO.fpsAlvo) return Math.min(QUALIDADE_ZERO.particulasMax, Math.round(atual * 1.25) + 100);
    if (fps < QUALIDADE_ZERO.fpsPiso) return Math.max(300, Math.round(atual * 0.7));
    return atual;
  }
  function resolucaoDinamica(fps, dpr) {
    var teto = Math.min(dpr || 1, QUALIDADE_ZERO.dprMax);
    if (fps < QUALIDADE_ZERO.fpsPiso) return Math.max(0.6, teto * 0.75);
    if (fps >= QUALIDADE_ZERO.fpsAlvo) return teto;
    return Math.max(0.75, teto * 0.9);
  }
  function frustumCulling(total, dentroDaTela) { return { total: total, desenhados: dentroDaTela, cortados: Math.max(0, total - dentroDaTela) }; }

  function compatibilidade() {
    var c = { webgpu: !!(global.navigator && navigator.gpu), webgl2: false, webgl1: false, offscreenCanvas: typeof global.OffscreenCanvas !== 'undefined', workers: typeof global.Worker !== 'undefined', wasm: typeof global.WebAssembly !== 'undefined', nucleos: (global.navigator && navigator.hardwareConcurrency) || null, memoriaAparelhoGB: (global.navigator && navigator.deviceMemory) || null, dpr: global.devicePixelRatio || 1 };
    try { var cv = document.createElement('canvas'); c.webgl2 = !!cv.getContext('webgl2'); c.webgl1 = !!(cv.getContext('webgl') || cv.getContext('experimental-webgl')); } catch (e) { /* nomeado como falso */ }
    return c;
  }
  function memoria() {
    if (global.performance && performance.memory) return { usadaMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1), limiteMB: +(performance.memory.jsHeapSizeLimit / 1048576).toFixed(1), fonte: 'performance.memory' };
    return { usadaMB: null, limiteMB: null, fonte: 'indisponivel neste navegador' };
  }
  function medirFps(ms) {
    return new Promise(function (resolve) {
      var frames = 0, inicio = performance.now(), ultimo = inicio, pior = 0;
      function passo(t) { frames++; pior = Math.max(pior, t - ultimo); ultimo = t; if (t - inicio < (ms || 1000)) requestAnimationFrame(passo); else resolve({ fps: +(frames * 1000 / (t - inicio)).toFixed(1), frameMedioMs: +((t - inicio) / frames).toFixed(2), piorFrameMs: +pior.toFixed(2), frames: frames }); }
      requestAnimationFrame(passo);
    });
  }
  function testarWorker() {
    return new Promise(function (resolve) {
      if (typeof Worker === 'undefined') return resolve({ ok: false, motivo: 'Worker indisponivel' });
      try {
        var w = new Worker(URL.createObjectURL(new Blob(['onmessage=function(e){var s=0;for(var i=0;i<e.data;i++)s+=i;postMessage(s)}'], { type: 'text/javascript' })));
        var t0 = performance.now(); w.onmessage = function (e) { w.terminate(); resolve({ ok: e.data === 4999950000, ms: +(performance.now() - t0).toFixed(1) }); };
        w.onerror = function () { resolve({ ok: false, motivo: 'erro no worker' }); }; w.postMessage(100000);
      } catch (e) { resolve({ ok: false, motivo: String(e && e.message || e) }); }
    });
  }
  function testarWasm() {
    if (typeof WebAssembly === 'undefined') return Promise.resolve({ ok: false, motivo: 'WebAssembly indisponivel' });
    var bytes = new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,7,7,1,3,102,111,111,0,0,10,4,1,2,0,11]);
    var t0 = performance.now();
    return WebAssembly.instantiate(bytes, {}).then(function () { return { ok: true, ms: +(performance.now() - t0).toFixed(2) }; }).catch(function (e) { return { ok: false, motivo: String(e && e.message || e) }; });
  }
  function desenharParticulas(canvas, quantidade, bloom) {
    var ctx = canvas.getContext('2d'); if (!ctx) return frustumCulling(quantidade, 0);
    var w = canvas.width, h = canvas.height, dentro = 0;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < quantidade; i++) {
      var a = i * 2.399963, r = Math.sqrt(i / quantidade) * Math.min(w, h) * 0.46;
      var x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r;
      if (x < 0 || y < 0 || x > w || y > h) continue; dentro++;
      ctx.fillStyle = 'hsl(' + ((i * 137) % 360) + ',100%,' + (bloom ? 72 : 60) + '%)';
      ctx.fillRect(x, y, bloom ? 2.4 : 1.6, bloom ? 2.4 : 1.6);
    }
    return frustumCulling(quantidade, dentro);
  }
  function benchmark(canvas) {
    var t0 = performance.now();
    var culling = desenharParticulas(canvas, QUALIDADE_ZERO.particulasIniciais, false);
    var desenhoMs = +(performance.now() - t0).toFixed(2);
    return Promise.all([medirFps(1000), testarWorker(), testarWasm()]).then(function (r) {
      return { dataReal: new Date().toISOString(), compatibilidade: compatibilidade(), memoria: memoria(), fps: r[0], worker: r[1], wasm: r[2], particulas: culling, desenhoMs: desenhoMs, lodSugerido: lodPorFps(QUALIDADE_ZERO.particulasIniciais, r[0].fps), resolucaoSugerida: resolucaoDinamica(r[0].fps, global.devicePixelRatio || 1), qualidade: 'zero/minima padrao' };
    });
  }

  var api = { QUALIDADE_ZERO: QUALIDADE_ZERO, MODULOS: MODULOS, NATIVOS: NATIVOS, lodPorFps: lodPorFps, resolucaoDinamica: resolucaoDinamica, frustumCulling: frustumCulling, compatibilidade: compatibilidade, memoria: memoria, medirFps: medirFps, benchmark: benchmark };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.CRYPY_NVIDIA = api;

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      var modulo = document.body.getAttribute('data-modulo') || 'PAINEL-NVIDIA';
      var saida = document.getElementById('saida'), canvas = document.getElementById('tela');
      function mostrar(obj) { if (saida) saida.textContent = JSON.stringify(obj, null, 2); }
      var base = { modulo: modulo, compatibilidade: compatibilidade(), memoria: memoria() };
      if (NATIVOS[modulo]) base.estadoReal = NATIVOS[modulo];
      mostrar(base);
      if (canvas) desenharParticulas(canvas, QUALIDADE_ZERO.particulasIniciais, modulo === 'BLOOM-HDR');
      var botao = document.getElementById('rodar');
      if (botao) botao.addEventListener('click', function () { botao.disabled = true; benchmark(canvas || document.createElement('canvas')).then(function (r) { r.modulo = modulo; if (NATIVOS[modulo]) r.estadoReal = NATIVOS[modulo]; mostrar(r); botao.disabled = false; }); });
      var lista = document.getElementById('modulos');
      if (lista) MODULOS.forEach(function (m) { var a = document.createElement('a'); a.href = m + '.html'; a.textContent = m; lista.appendChild(a); });
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
