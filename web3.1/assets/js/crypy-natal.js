/* CRYPY Natal (Sensei, 2026-12-21) — layout de Natal no site/chatbot.
   Qualidade mínima: neve em CSS (máx. 28 flocos) e pisca-pisca no topo.
   Sem frase (Sensei retirou em 2026-12-21: não gostou). Sem biblioteca,
   sem rede. Respeita movimento reduzido e economia de dados; pausa com a
   aba oculta. Não mexe no conteúdo. Animações de Natal do avatar ficam.
   v59: o mesmo avatar daqui (roupa preto/verde neon + máscara, Natal) espelhado no menu do chatbot, no
   menu da HOME e no ícone flutuante. Sem MutationObserver (não congela).
   v60: 4 skins de óculos VR (Sensei enjoou dos óculos e mandou colocar as 4):
   alternar pelas miniaturas no menu, escolha salva no aparelho; o original
   preto/verde continua como opção. Vale menu chatbot, menu HOME e ícone.
   v61: avatar ativo aqui espelhado — sem globo escondendo, capacete+roupa
   preto/verde neon, visor VR LEDs e infinito iridescente no peito.
   v66: avatar ativo aqui espelhado — dois olhos verdes com expressao dentro
   do visor VR, infinito iridescente no peito.
   v68: 5 skins novas das fotos do Sensei (apresentador CRYPY NEWS).
   v69: UPDATE COMPLETO foto do bebe (Sensei 23:42) skin padrao.
   v70: avatar ativo aqui (Option 2 escolhida pelo Sensei) espelhado padrao.
   v71: animacoes proprias do bebe da opcao (parado/trabalhando/comemorando). */

(function () {
  'use strict';
  if (window.__CRYPY_NATAL__) return;
  window.__CRYPY_NATAL__ = true;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var APP = '/web3.1/CRYPY-13-CHATBOOTS/app/';
  var SKINS = [
    { id: 'update', nome: 'Update completo', src: APP + 'baby-avatar-update.svg?v=20261221-v70' },
    { id: 'bebe', nome: 'Bebe infinito', src: APP + 'baby-avatar-bebe.svg?v=20261221-v69' },
    { id: 'expressao', nome: 'Olhos expressao', src: APP + 'baby-avatar-expressao.svg?v=20261221-v66' },
    { id: 'news-bancada', nome: 'Apresentador bancada', src: APP + 'baby-avatar-news-bancada.svg?v=20261221-v68' },
    { id: 'news-terno', nome: 'Apresentador terno', src: APP + 'baby-avatar-news-terno.svg?v=20261221-v68' },
    { id: 'news-guardiao', nome: 'Guardiao infinito', src: APP + 'baby-avatar-news-guardiao.svg?v=20261221-v68' },
    { id: 'news-oculos', nome: 'Oculos neon bancada', src: APP + 'baby-avatar-news-oculos.svg?v=20261221-v68' },
    { id: 'news-aponta', nome: 'Apontando noticias', src: APP + 'baby-avatar-news-aponta.svg?v=20261221-v68' },
    { id: 'infinito', nome: 'Infinito iridescente', src: APP + 'baby-avatar-infinito.svg?v=20261221-v61' },
    { id: 'vr1', nome: 'VR pontinhos', src: APP + 'baby-avatar-vr-1.svg?v=20261221-v60' },
    { id: 'vr2', nome: 'VR LEDs', src: APP + 'baby-avatar-vr-2.svg?v=20261221-v60' },
    { id: 'vr3', nome: 'VR pixel', src: APP + 'baby-avatar-vr-3.svg?v=20261221-v60' },
    { id: 'vr4', nome: 'VR anime', src: APP + 'baby-avatar-vr-4.svg?v=20261221-v60' },
    { id: 'original', nome: 'Original', src: APP + 'baby-avatar-muse-natal.svg?v=20261221-v59-preto-verde' }
  ];
  function skinAtual() {
    var id = null;
    try { id = window.localStorage.getItem('crypy-baby-skin-v71'); } catch (e) {}
    for (var i = 0; i < SKINS.length; i++) if (SKINS[i].id === id) return SKINS[i];
    return SKINS[0]; /* update: avatar ativo aqui, espelhado v70, animado v71 */
  }
  var AVATAR_SRC = skinAtual().src;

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
    + '.crypy-natal-avatar-menu{display:flex;flex-direction:column;gap:8px;margin:10px;padding:8px 10px;'
    + 'border:1px solid rgba(85,217,139,.65);border-radius:16px;background:rgba(0,0,0,.55);'
    + 'box-shadow:0 0 14px rgba(85,217,139,.35),inset 0 0 12px rgba(255,70,70,.18)}'
    + '.crypy-natal-avatar-menu img{width:64px;height:64px;border-radius:50%;object-fit:cover;display:block;'
    + 'border:2px solid #55d98b;box-shadow:0 0 12px rgba(255,205,60,.75);animation:crypyAvatarBob 2.6s ease-in-out infinite}'
    + '.crypy-natal-avatar-menu span{font:800 15px/1 system-ui,sans-serif;letter-spacing:.08em;color:#55d98b}'
    + '.crypy-natal-avatar-head{display:flex;align-items:center;gap:10px}'
    + '.crypy-natal-skin-nome{font:700 11px/1 system-ui,sans-serif;color:#bfe9ff;letter-spacing:.04em}'
    + '.crypy-baby-skins{display:flex;gap:6px;flex-wrap:wrap}'
    + '.crypy-baby-skins button{padding:2px;border-radius:50%;border:2px solid rgba(85,217,139,.35);background:#000;cursor:pointer;line-height:0}'
    + '.crypy-baby-skins button img{width:34px;height:34px;border-radius:50%;object-fit:cover;display:block;animation:none;border:0;box-shadow:none}'
    + '.crypy-baby-skins button.ativa{border-color:#55d98b;box-shadow:0 0 10px rgba(85,217,139,.8)}'
    + '@keyframes crypyAvatarBob{0%,100%{transform:scale(1) translateY(0)}50%{transform:scale(1.05) translateY(-2px)}}'
    + '@media(prefers-reduced-motion:reduce){.crypy-natal-neve{display:none}.crypy-natal-luzes{animation:none}'
    + '.crypy-natal-avatar-menu img{animation:none}}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function aplicarSkin() {
    var skin = skinAtual();
    AVATAR_SRC = skin.src;
    var iconImg = document.querySelector('#babyFloatingIcon img.baby-float-photo');
    if (iconImg && iconImg.getAttribute('src') !== AVATAR_SRC) iconImg.src = AVATAR_SRC;
    var iconVideo = document.querySelector('#babyFloatingIcon video');
    if (iconVideo && iconVideo.poster !== AVATAR_SRC) iconVideo.poster = AVATAR_SRC;
    var menuImg = document.querySelector('.crypy-natal-avatar-menu > .crypy-natal-avatar-head img');
    if (menuImg && menuImg.getAttribute('src') !== AVATAR_SRC) menuImg.src = AVATAR_SRC;
    var nome = document.querySelector('.crypy-natal-skin-nome');
    if (nome) nome.textContent = '🥽 ' + skin.nome;
    var botoes = document.querySelectorAll('[data-baby-skin]');
    for (var i = 0; i < botoes.length; i++) {
      botoes[i].classList.toggle('ativa', botoes[i].getAttribute('data-baby-skin') === skin.id);
    }
  }

  function espelharAvatar() {
    aplicarSkin();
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
    var botoes = SKINS.map(function (skin) {
      return '<button type="button" data-baby-skin="' + skin.id + '" title="' + skin.nome +
        '" aria-label="Skin ' + skin.nome + '"><img src="' + skin.src + '" alt=""></button>';
    }).join('');
    box.innerHTML = '<div class="crypy-natal-avatar-head"><img src="' + AVATAR_SRC +
      '" alt="BABY"><span>BABY</span><span class="crypy-natal-skin-nome"></span></div>' +
      '<div class="crypy-baby-skins" role="group" aria-label="Óculos VR do BABY">' + botoes + '</div>';
    target.insertBefore(box, target.firstChild);
    aplicarSkin();
    return true;
  }

  function tentarEspelhar() {
    if (espelharAvatar()) return;
    [400, 1200, 3000, 7000].forEach(function (ms) {
      window.setTimeout(espelharAvatar, ms);
    });
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest('[data-baby-skin]');
    if (!b) return;
    try { window.localStorage.setItem('crypy-baby-skin-v71', b.getAttribute('data-baby-skin')); } catch (e) {}
    aplicarSkin();
  }, true);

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
