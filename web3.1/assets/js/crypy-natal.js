/* CRYPY Natal (Sensei, 2026-12-21) — layout de Natal no site/chatbot.
   Qualidade mínima: neve em CSS (máx. 28 flocos), pisca-pisca no topo e selo
   "Feliz Natal". Sem biblioteca, sem rede. Respeita movimento reduzido e
   economia de dados; pausa com a aba oculta. Não mexe no conteúdo. */
(function () {
  'use strict';
  if (window.__CRYPY_NATAL__) return;
  window.__CRYPY_NATAL__ = true;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);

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
    + '.crypy-natal-selo{position:fixed;left:10px;bottom:10px;z-index:9999;pointer-events:none;'
    + 'background:rgba(8,26,14,.88);border:1px solid #d4af37;color:#ffe9a8;border-radius:999px;'
    + 'padding:5px 12px;font:700 13px system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.5)}'
    + 'body.crypy-natal-oculto .crypy-natal-neve i,body.crypy-natal-oculto .crypy-natal-luzes{animation-play-state:paused}'
    + '@media(prefers-reduced-motion:reduce){.crypy-natal-neve{display:none}.crypy-natal-luzes{animation:none}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function montar() {
    if (!document.body) return;
    var luzes = document.createElement('div');
    luzes.className = 'crypy-natal-luzes';
    luzes.setAttribute('aria-hidden', 'true');
    document.body.appendChild(luzes);

    var selo = document.createElement('div');
    selo.className = 'crypy-natal-selo';
    selo.textContent = '🎄 Feliz Natal · CRYPY 👶💚';
    document.body.appendChild(selo);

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
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
