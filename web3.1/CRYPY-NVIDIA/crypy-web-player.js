/* CRYPY WEB PLAYER + JAVA — qualidade zero padrao.
   Player real do navegador: HTML5 video/audio, arquivo local ou URL direta
   escolhida pelo visitante, preload desligado e sem autoplay.
   Java: navegadores modernos nao executam applet/NPAPI. Esta pagina detecta
   sinais legados sem fingir que Java esta instalado; Java de verdade roda no
   desktop/backend com JDK/JRE, e o equivalente web e este player HTML5/WASM.
   StereoPlayer.exe e DLLs DirectX/NVIDIA seguem preservados em quarentena
   catalogada: binario nativo nao roda no navegador. */
(function (global) {
  'use strict';
  var QUALIDADE_ZERO = { preload: 'none', autoplay: false, playsInline: true, alturaMaxSugerida: 480, velocidadePadrao: 1 };
  var CODECS = [
    ['MP4 H.264/AAC', 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"'],
    ['WebM VP9/Opus', 'video/webm; codecs="vp9, opus"'],
    ['WebM VP8/Vorbis', 'video/webm; codecs="vp8, vorbis"'],
    ['Ogg Theora/Vorbis', 'video/ogg; codecs="theora, vorbis"'],
    ['MP3', 'audio/mpeg'],
    ['WAV', 'audio/wav'],
    ['FLAC', 'audio/flac']
  ];

  function formatarTempo(segundos) {
    if (!isFinite(segundos) || segundos < 0) return '--:--';
    var s = Math.floor(segundos), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    var mm = (h && m < 10 ? '0' : '') + m, rr = (r < 10 ? '0' : '') + r;
    return (h ? h + ':' : '') + mm + ':' + rr;
  }

  function validarFonte(url) {
    var u = String(url || '').trim();
    if (!u) return { ok: false, motivo: 'fonte vazia' };
    if (/^(javascript|vbscript|data:text\/html)/i.test(u)) return { ok: false, motivo: 'fonte recusada por seguranca' };
    if (/^(blob:|https?:\/\/|\/|\.\/|\.\.\/)/i.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u)) return { ok: true, url: u };
    return { ok: false, motivo: 'protocolo nao suportado pelo player web' };
  }

  function detectarJava(nav) {
    nav = nav || global.navigator || {};
    var javaEnabled = null;
    try { if (typeof nav.javaEnabled === 'function') javaEnabled = !!nav.javaEnabled(); } catch (e) { javaEnabled = null; }
    var plugins = [];
    try {
      var lista = nav.plugins || [];
      for (var i = 0; i < lista.length; i++) if (/java/i.test(lista[i].name || '')) plugins.push(lista[i].name);
    } catch (e) { /* nomeado abaixo */ }
    var mimeApplet = false;
    try { mimeApplet = !!(nav.mimeTypes && nav.mimeTypes['application/x-java-applet']); } catch (e) { mimeApplet = false; }
    var appletPossivel = plugins.length > 0 || mimeApplet;
    return {
      javaEnabledLegado: javaEnabled,
      pluginsJava: plugins,
      mimeApplet: mimeApplet,
      appletNoNavegador: appletPossivel ? 'sinal legado detectado; testar no aparelho' : 'nao suportado neste navegador',
      javaInstaladoComprovado: false,
      equivalenteWeb: 'HTML5 video/audio + WebAssembly quando disponivel',
      javaReal: 'desktop/backend com JDK/JRE instalado fora do navegador'
    };
  }

  function compatibilidade() {
    var video = null, codecs = {};
    try {
      video = document.createElement('video');
      CODECS.forEach(function (c) { codecs[c[0]] = video.canPlayType(c[1]) || 'nao'; });
    } catch (e) { codecs = {}; }
    return {
      html5Video: !!video,
      codecs: codecs,
      mediaSource: typeof global.MediaSource !== 'undefined',
      webCodecs: typeof global.VideoDecoder !== 'undefined',
      pictureInPicture: !!(document && document.pictureInPictureEnabled),
      telaCheia: !!(document && document.fullscreenEnabled),
      webAssembly: typeof global.WebAssembly !== 'undefined',
      webgpu: !!(global.navigator && navigator.gpu),
      java: detectarJava()
    };
  }

  var api = { QUALIDADE_ZERO: QUALIDADE_ZERO, CODECS: CODECS, formatarTempo: formatarTempo, validarFonte: validarFonte, detectarJava: detectarJava, compatibilidade: compatibilidade };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.CRYPY_WEB_PLAYER = api;

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      var saida = document.getElementById('saida');
      function mostrar(obj) { if (saida) saida.textContent = JSON.stringify(obj, null, 2); }
      mostrar({ dataReal: new Date().toISOString(), qualidade: 'zero/minima padrao', compatibilidade: compatibilidade() });

      var video = document.getElementById('player');
      if (!video) return;
      video.preload = QUALIDADE_ZERO.preload;
      video.autoplay = QUALIDADE_ZERO.autoplay;
      video.playsInline = QUALIDADE_ZERO.playsInline;
      var status = document.getElementById('status');
      var objetoUrl = null;
      function dizer(t) { if (status) status.textContent = t; }
      function carregar(url, nome) {
        var v = validarFonte(url);
        if (!v.ok) { dizer('Nao carregou: ' + v.motivo); return; }
        video.src = v.url;
        video.load();
        dizer('Pronto para tocar: ' + (nome || v.url) + ' (sem autoplay, qualidade zero)');
      }
      var arquivo = document.getElementById('arquivo');
      if (arquivo) arquivo.addEventListener('change', function () {
        var f = arquivo.files && arquivo.files[0];
        if (!f) return;
        if (objetoUrl) URL.revokeObjectURL(objetoUrl);
        objetoUrl = URL.createObjectURL(f);
        carregar(objetoUrl, f.name);
      });
      var botaoUrl = document.getElementById('carregar-url');
      var campoUrl = document.getElementById('url');
      if (botaoUrl && campoUrl) botaoUrl.addEventListener('click', function () { carregar(campoUrl.value); });
      var velocidade = document.getElementById('velocidade');
      if (velocidade) velocidade.addEventListener('change', function () { video.playbackRate = Number(velocidade.value) || 1; });
      var pip = document.getElementById('pip');
      if (pip) pip.addEventListener('click', function () {
        if (document.pictureInPictureElement) document.exitPictureInPicture();
        else if (video.requestPictureInPicture) video.requestPictureInPicture().catch(function (e) { dizer('PiP indisponivel: ' + e.message); });
        else dizer('PiP indisponivel neste navegador');
      });
      var tela = document.getElementById('tela-cheia');
      if (tela) tela.addEventListener('click', function () {
        if (video.requestFullscreen) video.requestFullscreen().catch(function (e) { dizer('Tela cheia indisponivel: ' + e.message); });
      });
      video.addEventListener('loadedmetadata', function () {
        dizer('Midia carregada: ' + video.videoWidth + 'x' + video.videoHeight + ', duracao ' + formatarTempo(video.duration));
      });
      video.addEventListener('error', function () { dizer('Erro ao tocar esta midia neste navegador (codec ou fonte).'); });
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
