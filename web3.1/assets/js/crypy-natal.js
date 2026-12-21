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
    /* Sensei 2026-12-21: frase embaixo da foto do avatar, nunca sobre os
       botões de baixo. Sem avatar na página: topo, abaixo do pisca-pisca. */
    + '.crypy-natal-selo{z-index:9999;pointer-events:none;white-space:nowrap;'
    + 'background:rgba(8,26,14,.88);border:1px solid #d4af37;color:#ffe9a8;border-radius:999px;'
    + 'padding:5px 12px;font:700 13px system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.5)}'
    + '.crypy-natal-selo.sob-avatar{position:static;display:block;width:fit-content;max-width:100%;'
    + 'margin:6px auto 0;text-align:center}'
    + '.crypy-natal-selo.sob-icone{position:fixed;transform:translateX(-50%)}'
    + '.crypy-natal-selo.no-topo{position:fixed;top:20px;left:50%;transform:translateX(-50%)}'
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
    selo.className = 'crypy-natal-selo no-topo';
    selo.textContent = '🎄 Feliz Natal · CRYPY 👶💚';
    document.body.appendChild(selo);

    /* Prende a frase embaixo da foto do avatar:
       chatbot -> dentro de #babyDockAvatar, logo após a foto (fluxo normal,
       empurra o conteúdo, não sobrepõe botão nenhum);
       HOME -> embaixo do ícone flutuante do BABY, acompanhando o arrasto.
       O avatar/ícone pode nascer depois deste script: tenta por ~5s. */
    function seguirIcone(icone) {
      function pos() {
        if (!icone.isConnected) return;
        var r = icone.getBoundingClientRect();
        var h = selo.offsetHeight || 28;
        var topo = r.bottom + 6;
        if (topo + h > window.innerHeight - 4) topo = Math.max(4, window.innerHeight - h - 4);
        selo.style.left = Math.min(Math.max(r.left + r.width / 2, 90),
          Math.max(90, window.innerWidth - 90)) + 'px';
        selo.style.top = topo + 'px';
      }
      pos();
      window.addEventListener('resize', pos);
      window.addEventListener('scroll', pos, true);
      document.addEventListener('pointermove', pos, true);
      setInterval(function () { if (!document.hidden) pos(); }, 600);
    }
    var tentativas = 0;
    (function ancorar() {
      var avatar = document.getElementById('babyDockAvatar');
      if (avatar) {
        selo.className = 'crypy-natal-selo sob-avatar';
        selo.removeAttribute('style');
        avatar.appendChild(selo);
        return;
      }
      var icone = document.getElementById('babyFloatingIcon');
      if (icone) {
        selo.className = 'crypy-natal-selo sob-icone';
        document.body.appendChild(selo);
        seguirIcone(icone);
        return;
      }
      if (++tentativas <= 10) setTimeout(ancorar, 500);
    })();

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
