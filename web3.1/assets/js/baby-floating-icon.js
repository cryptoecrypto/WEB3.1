/* BABY — ícone flutuante SÓ da HOME (Sensei, 2026-12-21: dentro do chatbot não)
   Usa as próprias animações do BABY (baby-anim/*.js), qualidade mínima:
   um clipe por vez, preload none, pausa com a aba oculta e respeita
   movimento reduzido / economia de dados. O usuário arrasta o ícone
   para onde quiser (mouse ou dedo); a posição fica salva no aparelho.
   Clique abre/foca o chatbot; duplo clique volta ao canto padrão. */
(function () {
  'use strict';
  if (window.__BABY_FLOATING_ICON__) return;
  /* Só HOME (index/home/raiz): no chatbot e nas outras páginas não renderiza,
     mesmo se o script estiver incluído lá. */
  if (!/(^|\/)(index\.html|home\.html)?$/.test(location.pathname)) return;
  window.__BABY_FLOATING_ICON__ = true;

  var script = document.currentScript;
  var animBase = (script && script.dataset.animBase) || 'baby-anim/';
  var chatUrl = (script && script.dataset.chatUrl) || '';
  var POS_KEY = 'baby-floating-icon-pos-v1';
  var SIZE = 72, MARGIN = 8;

  /* Sensei 2026-12-21 20:57: sem câmera lenta — velocidade normal,
     só a transição fica. No desktop o ícone roda as 11 vivas em sequência
     (1x, ~4s por clipe, fade suave); no celular, foto oficial com
     neve/brilho em CSS leve (não congela). Sem doente e sem fome.
     Bee só na NANOBEE. */
  /* Sensei 2026-12-21 21:03: só animação VIVA no ícone — o BABY se
     mexe de verdade. Foto com zoom não entra. */
  var CLIPS = ["nova-1", "nova-2", "nova-3", "nova-4", "nova-5", "nova-6", "dancando", "tamagotchi-comendo", "tamagotchi-dormindo", "tamagotchi-evoluindo", "tamagotchi-feliz", "tamagotchi-triste", "avatar-idle", "avatar-working", "avatar-making", "avatar-milestone", "avatar-waking", "apresentador", "radio", "noticias", "enxame", "enxame-mecanico", "estudio", "guardiao", "natal-apresentador", "natal-guardiao", "natal-enxame", "natal-radio", "baby-mecanico", "baby-terra", "home-orbita", "home-pulso", "home-onda", "home-estrela", "home-luz", "home-zoom", "baby-6d-infinito", "infinito-idle", "infinito-working", "infinito-making", "infinito-milestone", "infinito-waking", "infinito-vr", "skin-expressao-idle", "skin-expressao-working", "skin-expressao-milestone", "skin-vr1-idle", "skin-vr1-working", "skin-vr1-milestone", "skin-vr2-idle", "skin-vr2-working", "skin-vr2-milestone", "skin-vr3-idle", "skin-vr3-working", "skin-vr3-milestone", "skin-vr4-idle", "skin-vr4-working", "skin-vr4-milestone", "skin-original-idle", "skin-original-working", "skin-original-milestone", "news-terno", "news-bancada", "news-guardiao", "news-oculos", "news-aponta", "bebe-idle", "bebe-working", "bebe-milestone", "bebe-opcao-idle", "bebe-opcao-working", "bebe-opcao-milestone", "oculos-idle", "oculos-working", "oculos-milestone", "oculos-falando", "oculos-orbe", "oculos-digitando", "oculos-pensando", "oculos-dancando", "oculos-realista-idle", "oculos-realista-working", "oculos-realista-milestone", "pixel-vr-idle", "pixel-vr-working", "pixel-vr-milestone", "pixel-rostinho-idle", "pixel-rostinho-working", "pixel-rostinho-milestone", "rostinho-realista-idle", "rostinho-realista-working", "rostinho-realista-milestone", "vr-desenho-idle", "vr-desenho-working", "vr-desenho-milestone"]; /* Sensei 2026-12-21 23:47: TODAS as animações rodando também no ícone da HOME */
  var LOOP_RATE = 1, LOOP_CLIP_MS = 4000;

  var style = document.createElement('style');
  style.textContent =
    '#babyFloatingIcon{position:fixed;right:16px;bottom:96px;width:' + SIZE + 'px;height:' + SIZE + 'px;' +
    'border-radius:50%;border:2px solid #55d98b;background:#000;padding:0;cursor:grab;z-index:9990;' +
    'overflow:hidden;box-shadow:0 0 18px rgba(85,217,139,.55);touch-action:none;-webkit-tap-highlight-color:transparent}' +
    '#babyFloatingIcon:active{cursor:grabbing}' +
    '#babyFloatingIcon:focus-visible{outline:3px solid #55d98b;outline-offset:2px}' +
    '#babyFloatingIcon video{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;transition:opacity .9s ease-in-out}' +
    '#babyFloatingIcon .baby-float-fallback{display:flex;align-items:center;justify-content:center;' +
    'width:100%;height:100%;font-size:34px;pointer-events:none}' +
    '#babyFloatingIcon img.baby-float-photo{width:100%;height:100%;object-fit:cover;display:block;' +
    'pointer-events:none;animation:babyFloatBob 2.6s ease-in-out infinite}' +
    '@keyframes babyFloatBob{0%,100%{transform:scale(1) translateY(0)}' +
    '50%{transform:scale(1.07) translateY(-2px)}}' +
    '#babyFloatingIcon{animation:babyFloatNatalGlow 1.8s ease-in-out infinite}' +
    '#babyFloatingIcon::before{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none;z-index:2;' +
    'background-image:radial-gradient(circle,#fff 1.2px,transparent 1.6px),radial-gradient(circle,#ffe9a8 1px,transparent 1.4px);' +
    'background-size:18px 18px,26px 26px;background-position:0 -18px,8px -26px;animation:babyFloatSnow 2.4s linear infinite}' +
    '@keyframes babyFloatSnow{to{background-position:0 18px,8px 26px}}' +
    '@keyframes babyFloatNatalGlow{0%,100%{box-shadow:0 0 14px rgba(85,217,139,.55)}' +
    '50%{box-shadow:0 0 24px rgba(255,210,90,.9),0 0 10px rgba(255,80,80,.65)}}' +
    '@media(prefers-reduced-motion:reduce){#babyFloatingIcon,#babyFloatingIcon::before,' +
    '#babyFloatingIcon img.baby-float-photo{animation:none}}' +
    '@media(max-width:760px){#babyFloatingIcon{width:56px;height:56px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom,0px))}}' +
    '#babyFloatingIcon .baby-float-badge{position:absolute;right:2px;bottom:2px;background:#55d98b;color:#000;' +
    'border-radius:999px;font:700 10px/1 system-ui,sans-serif;padding:3px 5px;pointer-events:none}';
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = 'babyFloatingIcon';
  btn.type = 'button';
  btn.title = 'BABY — arrasta pra onde quiser; clique abre o chat; duplo clique volta ao canto';
  btn.setAttribute('aria-label', 'Ícone flutuante do BABY. Clique para abrir o chatbot, arraste para mover, setas do teclado também movem.');
  /* Foto oficial do BABY (ícone do app) animada em CSS: leve no celular,
     sem emoji e sem decodificar vídeo. Emoji só se a foto falhar. */
  btn.innerHTML = '<img class="baby-float-photo" alt="" aria-hidden="true" ' +
    'src="/web3.1/CRYPY-13-CHATBOOTS/app/icon-192.svg?v=20261222-v75-oficial" ' +
    'onerror="this.outerHTML=\'<span class=&quot;baby-float-fallback&quot; aria-hidden=&quot;true&quot;>👶</span>\'">' +
    '<span class="baby-float-badge" aria-hidden="true">🎄 BABY</span>';
  document.body.appendChild(btn);

  /* ---------- posição: salva no aparelho, sempre dentro da tela ---------- */
  function clamp(x, y) {
    return {
      x: Math.min(Math.max(MARGIN, x), Math.max(MARGIN, window.innerWidth - SIZE - MARGIN)),
      y: Math.min(Math.max(MARGIN, y), Math.max(MARGIN, window.innerHeight - SIZE - MARGIN))
    };
  }
  function place(x, y) {
    var p = clamp(x, y);
    btn.style.left = p.x + 'px'; btn.style.top = p.y + 'px';
    btn.style.right = 'auto'; btn.style.bottom = 'auto';
    return p;
  }
  function savePos(p) {
    try { localStorage.setItem(POS_KEY, JSON.stringify(p)); } catch (e) { /* sem armazenamento: só nesta visita */ }
  }
  function restorePos() {
    try {
      var p = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
      if (p && isFinite(p.x) && isFinite(p.y)) place(p.x, p.y);
    } catch (e) { /* posição padrão do CSS */ }
  }
  restorePos();
  window.addEventListener('resize', function () {
    if (btn.style.left) place(parseFloat(btn.style.left), parseFloat(btn.style.top));
  });

  /* ---------- arrastar (mouse + dedo), clique continua clique ---------- */
  var drag = null, moved = false;
  btn.addEventListener('pointerdown', function (ev) {
    var r = btn.getBoundingClientRect();
    drag = { id: ev.pointerId, dx: ev.clientX - r.left, dy: ev.clientY - r.top, sx: ev.clientX, sy: ev.clientY };
    moved = false;
    try { btn.setPointerCapture(ev.pointerId); } catch (e) { /* segue sem captura */ }
  });
  btn.addEventListener('pointermove', function (ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    if (Math.abs(ev.clientX - drag.sx) + Math.abs(ev.clientY - drag.sy) > 6) moved = true;
    if (moved) place(ev.clientX - drag.dx, ev.clientY - drag.dy);
  });
  function endDrag(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    if (moved) {
      var r = btn.getBoundingClientRect();
      savePos({ x: Math.round(r.left), y: Math.round(r.top) });
    }
    drag = null;
  }
  btn.addEventListener('pointerup', endDrag);
  btn.addEventListener('pointercancel', endDrag);

  btn.addEventListener('keydown', function (ev) {
    var step = ev.shiftKey ? 40 : 10, r = btn.getBoundingClientRect(), p = null;
    if (ev.key === 'ArrowLeft') p = place(r.left - step, r.top);
    else if (ev.key === 'ArrowRight') p = place(r.left + step, r.top);
    else if (ev.key === 'ArrowUp') p = place(r.left, r.top - step);
    else if (ev.key === 'ArrowDown') p = place(r.left, r.top + step);
    if (p) { ev.preventDefault(); savePos({ x: Math.round(p.x), y: Math.round(p.y) }); }
  });

  btn.addEventListener('dblclick', function () {
    btn.style.left = btn.style.top = btn.style.right = btn.style.bottom = '';
    try { localStorage.removeItem(POS_KEY); } catch (e) { /* ok */ }
  });

  btn.addEventListener('click', function () {
    if (moved) { moved = false; return; } /* foi arrasto, não clique */
    if (chatUrl && !location.pathname.endsWith('chat-baby-muse.html')) {
      location.href = chatUrl;
      return;
    }
    var input = document.querySelector('textarea, input[type="text"]');
    if (input) { input.scrollIntoView({ block: 'center' }); input.focus(); }
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- animações do BABY, qualidade mínima ---------- */
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  // A HOME móvel já mantém os enxames e o painel; não some decodificação de vídeo.
  var mobile = !!(window.matchMedia && window.matchMedia('(pointer: coarse), (max-width: 760px)').matches);
  if (reduced || saveData || mobile) return; /* celular: foto oficial com Natal animado em CSS leve (neve/brilho), sem baixar clipe nem congelar */

  var video = document.createElement('video');
  video.muted = true; video.loop = true; video.autoplay = true;
  video.playsInline = true; video.preload = 'none';
  video.setAttribute('aria-hidden', 'true');
  var clipIndex = 0, timer = null; /* começa dançando — animação viva */

  function loadClip(slug) {
    var loaded = window.__BABY_ANIM__ && window.__BABY_ANIM__[slug];
    if (loaded) return Promise.resolve(loaded);
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = animBase + slug + '.js';
      s.onload = function () {
        s.remove();
        var src = window.__BABY_ANIM__ && window.__BABY_ANIM__[slug];
        if (typeof src === 'string' && src.indexOf('data:video/mp4;base64,') === 0) resolve(src);
        else reject(Error('Clipe inválido'));
      };
      s.onerror = function () { s.remove(); reject(Error('Clipe não carregou')); };
      document.head.appendChild(s);
    });
  }
  function showClip() {
    var slug = CLIPS[clipIndex % CLIPS.length];
    loadClip(slug).then(function (src) {
      if (document.hidden) return;
      video.style.opacity = '0.15'; /* transição suave entre animações */
      setTimeout(function () {
        video.dataset.slug = slug;
        if (!video.isConnected) btn.insertBefore(video, btn.firstChild);
        var fallback = btn.querySelector('.baby-float-fallback,.baby-float-photo');
        if (fallback) fallback.remove();
        video.src = src;
        video.playbackRate = LOOP_RATE; /* velocidade normal, transição fica */
        var play = video.play();
        if (play && play.catch) play.catch(function () { /* autoplay barrado: fica o quadro */ });
        video.style.opacity = '1';
        loadClip(CLIPS[(clipIndex + 1) % CLIPS.length]).catch(function () {});
      }, 450);
    }).catch(function () { /* sem clipe: foto oficial continua */ });
  }
  function clipMs() { /* Sensei 2026-12-22 01:20: TODAS no icone, cada clipe inteiro sem cortar */
    var d = video.duration;
    return (isFinite(d) && d > 0) ? Math.max(LOOP_CLIP_MS, Math.ceil(d * 1000 / LOOP_RATE)) : LOOP_CLIP_MS;
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      clipIndex = (clipIndex + 1) % CLIPS.length;
      showClip(); schedule();
    }, clipMs());
  }
  video.addEventListener('loadedmetadata', function () { if (timer) schedule(); });
  function start() {
    if (timer || document.hidden) return;
    showClip(); schedule();
  }
  function stop() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (video.isConnected) video.pause();
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });
  start();
})();
