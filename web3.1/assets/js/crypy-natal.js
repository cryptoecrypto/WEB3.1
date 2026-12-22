/* CRYPY Natal (Sensei, 2026-12-21) — layout de Natal no site/chatbot.
   Qualidade mínima: neve em CSS (máx. 28 flocos) e pisca-pisca no topo.
   Sem frase (Sensei retirou em 2026-12-21: não gostou). Sem biblioteca,
   sem rede. Respeita movimento reduzido e economia de dados; pausa com a
   aba oculta. Não mexe no conteúdo. Animações de Natal do avatar ficam.
   v51: o mesmo avatar de Natal daqui espelhado no menu do chatbot, no
   menu da HOME e no ícone flutuante. Sem MutationObserver (não congela).
   v59: avatar de máscara ativado aqui espelhado no mesmo asset (Sensei
   aprovou "Ativa máscara avatar" em 2026-12-21 21:03 -03). */

(function () {
  'use strict';
  if (window.__CRYPY_NATAL__) return;
  window.__CRYPY_NATAL__ = true;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var AVATAR_SRC = '/web3.1/CRYPY-13-CHATBOOTS/app/baby-avatar-muse-natal.svg?v=20261221-v59-avatar-mascara';

  var css = ''
    + '.crypy-natal-neve{position:fixed;inset:0;pointer-events:none;z-index:9998;overflow:hidden}'
    + '.crypy-natal-neve i{position:absolute;top:-4vh;color:#fff;opacity:.85;animation:crypyNeve linear infinite;text-shadow:0 0 6px #bfe9ff}'
    + '@keyframes crypyNeve{to{transform:translateY(112vh) translateX(4vw) rotate(320deg)}}'
    + '.crypy-natal-luzes{position:fixed;top:0;left:0;right:0;height:14px;pointer-events:none;z-index:9999;'
    + 'background:radial-gradient(circle at 10px 7px,#ff4646 4px,transparent 5px) 0 0/56px 14px repeat-x,'
    + 'radial-gradient(circle at 24px 7px,#ffcd3c 4px,transparent 5px) 0 0/56px 14px repeat-x,'
    + 'radial-gradient(circle at 38px 7px,#55ffaa 4px,transparent 5px) 0 0/56px 14px repeat-x,'
    + 'radial-gradient(circle at 52px 7px,#78c8ff 4px,transparent 5px) 0 0/56px 14px repeat-x;'
    + 'filter:drop-shadow(0 0 6px rgba(255,205,60,.8));animation:crypyPisca 1.6s ease-in-out infinite}'
    + '@keyframes crypyPisca{0%,100%{opacity:1}50%{opacity:.45}}'
    + 'body.crypy-natal-oculto .crypy-natal-neve i,body.crypy-natal-oculto .crypy-natal-luzes{animation-play-state:paused}'
    + '.crypy-natal-avatar-menu{display:flex;align-items:center;gap:10px;margin:10px;padding:8px 10px;'
    + 'border:1px solid rgba(85,217,139,.65);border-radius:16px;background:rgba(0,0,0,.55);'
    + 'box-shadow:0 0 14px rgba(85,217,139,.35),inset 0 0 12px rgba(255,70,70,.18)}'
    + '.crypy-natal-avatar-menu img{width:64px;height:64px;border-radius:50%;object-fit:cover;display:block;'
    + 'border:2px solid #55d98b;box-shadow:0 0 12px rgba(255,205,60,.75);animation:crypyAvatarBob 2.6s ease-in-out infinite}'
    + '.crypy-natal-avatar-menu span{font:800 15px/1 system-ui,sans-serif;letter-spacing:.08em;color:#55d98b}'
    + '@keyframes crypyAvatarBob{0%,100%{transform:scale(1) translateY(0)}50%{transform:scale(1.05) translateY(-2px)}}'
    + '@media(prefers-reduced-motion:reduce){.crypy-natal-neve{display:none}.crypy-natal-luzes{animation:none}'
    + '.crypy-natal-avatar-menu img{animation:none}}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function espelharAvatar() {
    /* Ícone flutuante da HOME: mesma foto; desktop segue com as animações. */
    var iconImg = document.querySelector('#babyFloatingIcon img.baby-float-photo');
    if (iconImg && iconImg.getAttribute('src') !== AVATAR_SRC) {
      iconImg.src = AVATAR_SRC;
      iconImg.alt = 'BABY de Natal de máscara';
    }
    var iconVideo = document.querySelector('#babyFloatingIcon video');
    if (iconVideo && iconVideo.poster !== AVATAR_SRC) iconVideo.poster = AVATAR_SRC;

    if (document.querySelector('.crypy-natal-avatar-menu')) return true;

    /* Menu do chatbot e menu da HOME: um selo só, no primeiro menu real. */
    var candidates = document.querySelectorAll(
      '#menuPanel,#menu,.menu-panel,.menu-drawer,.drawer,aside,nav,' +
      '[id*="menu" i],[class*="menu" i]'
    );
    var target = null;
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (!el || el.id === 'babyFloatingIcon') continue;
      if (el.classList && el.classList.contains('crypy-natal-avatar-menu')) continue;
      var txt = (el.textContent || '').slice(0, 400);
      if (/MENU|CRYPY|BABY|CONFIG/i.test(txt)) { target = el; break; }
    }
    if (!target) return false;

    var box = document.createElement('div');
    box.className = 'crypy-natal-avatar-menu';
    box.innerHTML = '<img src="' + AVATAR_SRC + '" alt="BABY de Natal de máscara"><span>BABY</span>';
    target.insertBefore(box, target.firstChild);
    return true;
  }

  function tentarEspelhar() {
    if (espelharAvatar()) return;
    [400, 1200, 3000, 7000].forEach(function (ms) {
      window.setTimeout(espelharAvatar, ms);
    });
  }

  /* Menu criado/aberto depois: tenta de novo no clique, sem observar a página. */
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest && ev.target.closest('button,a,[role="button"]');
    if (t && /MENU|^[RGB]$/.test((t.textContent || '').trim())) {
      window.setTimeout(espelharAvatar, 350);
    }
  }, true);

  function montar() {
    if (!document.body) return;
    var luzes = document.createElement('div');
    luzes.className = 'crypy-natal-luzes';
    luzes.setAttribute('aria-hidden', 'true');
    document.body.appendChild(luzes);

    if (!reduced && !saveData) {
      var neve = document.createElement('div');
      neve.className = 'crypy-natal-neve';
      neve.setAttribute('aria-hidden', 'true');
      var total = Math.min(28, Math.max(12, Math.round(window.innerWidth / 48)));
      for (var i = 0; i < total; i++) {
        var f = document.createElement('i');
        f.textContent = i % 5 === 0 ? '❄' : '•';
        f.style.left = (Math.random() * 100) + 'vw';
        f.style.fontSize = (8 + Math.random() * 12) + 'px';
        f.style.animationDuration = (7 + Math.random() * 8) + 's';
        f.style.animationDelay = (-Math.random() * 12) + 's';
        neve.appendChild(f);
      }
      document.body.appendChild(neve);
    }

    document.addEventListener('visibilitychange', function () {
      document.body.classList.toggle('crypy-natal-oculto', document.hidden);
    });

    tentarEspelhar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
