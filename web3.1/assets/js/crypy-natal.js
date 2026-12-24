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
   v73: skins SO dentro do menu organizado (chatbot #babyChatMenu / HOME
   paineis do menu), nunca na tela do chat; escolher mostra AMOSTRA grande
   primeiro e so aplica no botao Aplicar (Sensei 23:50).
   v83: escolha do personagem refeita (Sensei 2026-12-23 21:00, pagina
   skin estranha): amostra FIXA no topo da secao, sempre visivel ao
   tocar nas miniaturas de baixo; personagem inteiro sem corte
   circular; selo EM USO/AMOSTRA; Aplicar sempre a vista e desligado
   quando ja e a skin em uso; CSS com chave fechada. */

(function () {
  'use strict';
  if (window.__CRYPY_NATAL__) return;
  window.__CRYPY_NATAL__ = true;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var APP = '/web3.1/CRYPY-13-CHATBOOTS/app/';
  var SKINS = [
    { id: 'oculos', nome: 'Óculos sem máscara (oficial)', src: APP + 'baby-avatar-oculos.svg?v=20261222-v75' },
    { id: 'oculos-realista', nome: 'Óculos realista', src: APP + 'baby-avatar-oculos-realista.svg?v=20261222-v77' },
    { id: 'pixel-vr', nome: 'Pixel VR', src: APP + 'baby-avatar-pixel-vr.svg?v=20261222-v77' },
    { id: 'pixel-rostinho', nome: 'Pixel rostinho', src: APP + 'baby-avatar-pixel-rostinho.svg?v=20261222-v77' },
    { id: 'rostinho-realista', nome: 'Rostinho realista', src: APP + 'baby-avatar-rostinho-realista.svg?v=20261222-v77' },
    { id: 'vr-desenho', nome: 'VR desenho', src: APP + 'baby-avatar-vr-desenho.svg?v=20261222-v77' },
    { id: 'infinito', nome: 'Infinito iridescente', src: APP + 'baby-avatar-infinito.svg?v=20261221-v61' },
    { id: 'expressao', nome: 'Olhos expressão', src: APP + 'baby-avatar-expressao.svg?v=20261221-v66' },
    { id: 'update', nome: 'Update completo', src: APP + 'baby-avatar-update.svg?v=20261221-v70' },
    { id: 'bebe', nome: 'Bebê infinito', src: APP + 'baby-avatar-bebe.svg?v=20261221-v69' },
    { id: 'news-bancada', nome: 'Apresentador bancada', src: APP + 'baby-avatar-news-bancada.svg?v=20261221-v68' },
    { id: 'news-terno', nome: 'Apresentador terno', src: APP + 'baby-avatar-news-terno.svg?v=20261221-v68' },
    { id: 'news-guardiao', nome: 'Guardião infinito', src: APP + 'baby-avatar-news-guardiao.svg?v=20261221-v68' },
    { id: 'news-oculos', nome: 'Óculos neon bancada', src: APP + 'baby-avatar-news-oculos.svg?v=20261221-v68' },
    { id: 'news-aponta', nome: 'Apontando notícias', src: APP + 'baby-avatar-news-aponta.svg?v=20261221-v68' },
    { id: 'vr1', nome: 'VR pontinhos', src: APP + 'baby-avatar-vr-1.svg?v=20261221-v60' },
    { id: 'vr2', nome: 'VR LEDs', src: APP + 'baby-avatar-vr-2.svg?v=20261221-v60' },
    { id: 'vr3', nome: 'VR pixel', src: APP + 'baby-avatar-vr-3.svg?v=20261221-v60' },
    { id: 'vr4', nome: 'VR anime', src: APP + 'baby-avatar-vr-4.svg?v=20261221-v60' },
    { id: 'original', nome: 'Original', src: APP + 'baby-avatar-muse-natal.svg?v=20261221-v59-preto-verde' }
  ];
  function skinAtual() {
    var id = null;
    try { id = window.localStorage.getItem('crypy-baby-skin-v77'); } catch (e) {}
    for (var i = 0; i < SKINS.length; i++) if (SKINS[i].id === id) return SKINS[i];
    return SKINS[0]; /* oculos sem mascara: OFICIAL e padrao da colmeia, Sensei 2026-12-22 01:18 */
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
    + '.crypy-natal-avatar-menu{display:block;margin:10px}'
    + '.crypy-natal-avatar-menu:not([open])>*:not(summary){display:none!important}'
    + '.crypy-natal-avatar-menu[open]{display:flex;flex-direction:column;gap:8px}'
    + 'body>#baby-install-btn{display:none!important}'
    + '.crypy-natal-avatar-menu{padding:8px 10px;'
    + 'border:1px solid rgba(85,217,139,.65);border-radius:16px;background:rgba(0,0,0,.55);'
    + 'box-shadow:0 0 14px rgba(85,217,139,.35),inset 0 0 12px rgba(255,70,70,.18)}'
    + '.crypy-natal-avatar-menu img{width:64px;height:64px;border-radius:50%;object-fit:cover;display:block;'
    + 'border:2px solid #55d98b;box-shadow:0 0 12px rgba(255,205,60,.75);animation:crypyAvatarBob 2.6s ease-in-out infinite}'
    + '.crypy-natal-avatar-menu span{font:800 15px/1 system-ui,sans-serif;letter-spacing:.08em;color:#55d98b}'
    + '.crypy-natal-avatar-head{display:flex;align-items:center;gap:10px}'
    + '.crypy-natal-skin-nome{font:700 11px/1 system-ui,sans-serif;color:#bfe9ff;letter-spacing:.04em}'
    + '.crypy-natal-avatar-menu summary{cursor:pointer;font:800 14px/1.3 system-ui,sans-serif;color:#55d98b;letter-spacing:.04em;padding:4px 2px}'
    + '.crypy-baby-skins{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}'
    + '.crypy-baby-skins button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:5px;min-height:112px;padding:8px 4px;border-radius:14px;border:2px solid rgba(85,217,139,.35);background:#000;cursor:pointer;color:#eafff2;font:600 11px/1.3 system-ui,sans-serif;text-align:center}'
    + '.crypy-baby-skins button.ativa::after{content:"EM USO";position:absolute;top:5px;right:5px;padding:2px 6px;border-radius:999px;background:#55d98b;color:#00150a;font:800 9px/1.4 system-ui,sans-serif}'
    + '.crypy-baby-skins button.previa::after{content:"AMOSTRA";position:absolute;top:5px;right:5px;padding:2px 6px;border-radius:999px;background:#ffcd3c;color:#241a00;font:800 9px/1.4 system-ui,sans-serif}'
    + '.crypy-baby-skins button img{width:66px;height:66px;border-radius:14px;object-fit:contain;background:#050805;display:block;animation:none;border:0;box-shadow:none}'
    + '.crypy-baby-skins button.ativa{border-color:#55d98b;box-shadow:0 0 10px rgba(85,217,139,.8)}'
    + '.crypy-baby-skins button.previa{border-color:#ffcd3c;box-shadow:0 0 10px rgba(255,205,60,.8)}'
    + '.crypy-skin-amostra{position:sticky;top:0;z-index:4;display:flex;align-items:center;gap:10px;padding:10px;border:2px solid rgba(255,205,60,.75);border-radius:16px;background:#07130c;box-shadow:0 8px 22px rgba(0,0,0,.65)}'
    + '.crypy-skin-amostra-texto{display:flex;flex:1;flex-direction:column;align-items:stretch;gap:6px;min-width:0}'
    + '.crypy-skin-amostra img{flex:none;width:104px;height:104px;border-radius:18px;object-fit:contain;background:#050805;border:3px solid #ffcd3c;box-shadow:0 0 18px rgba(255,205,60,.55)}'
    + '.crypy-skin-amostra .crypy-skin-amostra-nome{font:800 14px/1.3 system-ui,sans-serif;color:#ffcd3c;text-align:left}'
    + '.crypy-skin-amostra .crypy-skin-amostra-nota{font:600 11px/1.4 system-ui,sans-serif;color:#bfe9ff;text-align:left}'
    + '.crypy-skin-aplicar{width:100%;min-height:48px;padding:10px 14px;border-radius:12px;border:2px solid #55d98b;background:#06351f;color:#eafff2;font:800 15px/1 system-ui,sans-serif;cursor:pointer}'
    + '.crypy-skin-aplicar:disabled{opacity:.65;cursor:default;background:#0a2417}'
    + '@media(max-width:380px){.crypy-skin-amostra img{width:84px;height:84px}}'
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
    mostrarAmostra(skin, true);
  }

  var amostraId = null;
  function mostrarAmostra(skin, aplicada) {
    amostraId = skin.id;
    var img = document.querySelector('.crypy-skin-amostra img');
    if (img && img.getAttribute('src') !== skin.src) img.src = skin.src;
    var nomeAmostra = document.querySelector('.crypy-skin-amostra-nome');
    if (nomeAmostra) nomeAmostra.textContent = 'Amostra: ' + skin.nome;
    var nota = document.querySelector('.crypy-skin-amostra-nota');
    if (nota) nota.textContent = aplicada
      ? 'Esta é a skin em uso. Toque em outra para ver a amostra antes de aplicar.'
      : 'Você está só vendo a amostra. Toque em Aplicar para usar esta skin.';
    var aplicar = document.querySelector('[data-baby-skin-apply]');
    if (aplicar) {
      aplicar.setAttribute('data-baby-skin-apply', skin.id);
      aplicar.disabled = !!aplicada;
      aplicar.textContent = aplicada ? '✓ Skin em uso' : 'Aplicar esta skin';
    }
    var botoes = document.querySelectorAll('[data-baby-skin]');
    for (var i = 0; i < botoes.length; i++) {
      botoes[i].classList.toggle('previa', !aplicada && botoes[i].getAttribute('data-baby-skin') === skin.id);
      botoes[i].setAttribute('aria-pressed', String(botoes[i].getAttribute('data-baby-skin') === skin.id));
    }
  }

  function espelharAvatar() {
    aplicarSkin();
    if (document.querySelector('.crypy-natal-avatar-menu')) return true;

    /* Sensei 23:50: skins SO dentro do menu organizado, nunca na tela do
       chat. Chatbot: dentro do MENU (#babyChatMenu). HOME: dentro do painel
       do menu. Sem menu real, nao insere em lugar nenhum. */
    var target = document.querySelector('#babyChatMenu > nav')
      || document.querySelector('#crypy-main-menu-panel-v2')
      || document.querySelector('#crypy-regedit-panel-v2');
    if (!target) return false;

    var box = document.createElement('details');
    box.className = 'crypy-natal-avatar-menu';
    var botoes = SKINS.map(function (skin) {
      return '<button type="button" data-baby-skin="' + skin.id + '" title="Ver amostra: ' + skin.nome +
        '" aria-label="Ver amostra da skin ' + skin.nome + '"><img src="' + skin.src + '" alt="">' +
        '<span>' + skin.nome + '</span></button>';
    }).join('');
    box.innerHTML = '<summary>🎨 Skins do BABY — escolher personagem</summary>' +
      '<div class="crypy-natal-avatar-head"><span>Em uso:</span><span class="crypy-natal-skin-nome"></span></div>' +
      '<p class="crypy-skin-amostra-nota">1) Toque num personagem abaixo. 2) Veja a amostra aqui em cima. 3) Toque em Aplicar.</p>' +
      '<div class="crypy-skin-amostra" aria-live="polite"><img src="' + AVATAR_SRC + '" alt="Amostra da skin">' +
      '<div class="crypy-skin-amostra-texto"><span class="crypy-skin-amostra-nome"></span>' +
      '<span class="crypy-skin-amostra-nota"></span>' +
      '<button type="button" class="crypy-skin-aplicar" data-baby-skin-apply="">Aplicar esta skin</button></div></div>' +
      '<div class="crypy-baby-skins" role="group" aria-label="Skins do BABY — toque para ver a amostra">' + botoes + '</div>';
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
    if (!ev.target || !ev.target.closest) return;
    var aplicar = ev.target.closest('[data-baby-skin-apply]');
    if (aplicar) {
      var idAplicar = aplicar.getAttribute('data-baby-skin-apply') || amostraId;
      if (!idAplicar) return;
      try { window.localStorage.setItem('crypy-baby-skin-v77', idAplicar); } catch (e) {}
      aplicarSkin();
      return;
    }
    var b = ev.target.closest('[data-baby-skin]');
    if (!b) return;
    /* Toque na miniatura so mostra a amostra; aplicar e no botao. */
    for (var i = 0; i < SKINS.length; i++) {
      if (SKINS[i].id === b.getAttribute('data-baby-skin')) {
        mostrarAmostra(SKINS[i], SKINS[i].id === skinAtual().id);
        var amostra = document.querySelector('.crypy-skin-amostra');
        if (amostra) {
          var r = amostra.getBoundingClientRect();
          if (r.bottom < 0 || r.top > window.innerHeight) {
            amostra.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
          }
        }
        break;
      }
    }
  }, true);

  /* Menu criado/aberto depois: tenta de novo no clique, sem observar a página. */
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest && ev.target.closest('button,a,[role="button"]');
    if (t && /MENU|^[RGB]$/.test((t.textContent || '').trim())) {
      window.setTimeout(espelharAvatar, 350);
    }
  }, true);


  /* Sensei 2026-12-22 01:13: instalar aparece so a primeira vez, um aviso
     unico na entrada/HOME, fica ate instalar; instalou/standalone some e
     nao volta neste aparelho. Chat limpo: opcao fica dentro do MENU. */
  function montarInstaladorHome() {
    if (!/(^|\/)(index\.html|home\.html)?$/.test(location.pathname)) return;
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    var instalado = false;
    try { instalado = window.localStorage.getItem('crypy-baby-app-installed-v1') === '1'; } catch (e) {}
    if (standalone) { try { window.localStorage.setItem('crypy-baby-app-installed-v1', '1'); } catch (e) {} return; }
    if (instalado || document.getElementById('baby-install-home')) return;
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); deferred = ev; });
    window.addEventListener('appinstalled', function () {
      try { window.localStorage.setItem('crypy-baby-app-installed-v1', '1'); } catch (e) {}
      var el = document.getElementById('baby-install-home'); if (el) el.remove();
    });
    var btn = document.createElement('button');
    btn.id = 'baby-install-home'; btn.type = 'button';
    btn.textContent = '📱 Instalar o app do BABY';
    btn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9991;background:#55d98b;color:#00150a;border:0;border-radius:999px;padding:12px 20px;font:700 15px system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.5);cursor:pointer';
    btn.onclick = function () {
      if (deferred) {
        deferred.prompt();
        deferred.userChoice.then(function (choice) {
          if (choice && choice.outcome === 'accepted') {
            try { window.localStorage.setItem('crypy-baby-app-installed-v1', '1'); } catch (e) {}
            btn.remove();
          }
          deferred = null;
        });
      } else {
        location.href = '/web3.1/CRYPY-13-CHATBOOTS/chat-baby-muse.html';
      }
    };
    document.body.appendChild(btn);
  }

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
    montarInstaladorHome();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
