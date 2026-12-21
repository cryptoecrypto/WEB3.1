/* BABY — instalador do app dentro do MENU (chatbot e HOME).
   Android/Chrome: usa beforeinstallprompt quando o navegador libera.
   iPhone/Safari: mostra o passo a passo (Compartilhar -> Tela de Inicio).
   Na HOME, abre a pagina do app do BABY para instalar com o manifest certo. */
(function () {
  'use strict';
  if (window.__BABY_APP_INSTALLER__) return;
  window.__BABY_APP_INSTALLER__ = true;

  var APP_URL = '/web3.1/CRYPY-13-CHATBOOTS/chat-baby-muse.html?app=1&instalar=1';
  var deferredPrompt = null;
  var installed = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    refresh();
  });
  window.addEventListener('appinstalled', function () {
    installed = true;
    deferredPrompt = null;
    refresh();
    setStatus('App do BABY instalado. Procura o icone BABY na tela inicial. 👶💚');
  });

  var style = document.createElement('style');
  style.textContent =
    '.baby-install-menu-btn{display:flex!important;align-items:center;gap:8px;width:100%;min-height:44px;' +
    'padding:8px 12px;border-radius:10px;border:1px solid #55d98b!important;background:#06351f!important;' +
    'color:#eafff2!important;font:inherit;font-weight:900;text-align:left;cursor:pointer}' +
    '#babyInstallDialog{border:1px solid #55d98b;border-radius:18px;background:#0b1226;color:#eef7f0;' +
    'max-width:min(440px,calc(100vw - 28px));padding:20px;box-shadow:0 18px 60px #000c}' +
    '#babyInstallDialog::backdrop{background:#000a}' +
    '#babyInstallDialog h2{margin:0 0 8px;font-size:21px}' +
    '#babyInstallDialog p{margin:8px 0;color:#cfe8d8}' +
    '#babyInstallDialog ol{margin:8px 0 12px;padding-left:22px}' +
    '#babyInstallDialog li{margin:5px 0}' +
    '#babyInstallDialog .baby-install-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}' +
    '#babyInstallDialog button{min-height:44px;border-radius:11px;padding:8px 14px;font:inherit;cursor:pointer}' +
    '#babyInstallNow{border:1px solid #55d98b;background:#55d98b;color:#04140a;font-weight:900}' +
    '#babyInstallClose{border:1px solid #355044;background:transparent;color:#eef7f0}' +
    '#babyInstallStatus{font-weight:700;color:#55d98b!important}';
  document.head.appendChild(style);

  var dialog = document.createElement('dialog');
  dialog.id = 'babyInstallDialog';
  dialog.setAttribute('aria-labelledby', 'babyInstallTitle');
  dialog.innerHTML =
    '<h2 id="babyInstallTitle">📱 Instalar o app do BABY</h2>' +
    '<p>Um toque e o BABY fica na tela inicial, igual aplicativo. 👶💚</p>' +
    '<p><strong>Android (Chrome):</strong></p>' +
    '<ol><li>Toque em <strong>Instalar agora</strong>.</li><li>Confirme em <strong>Instalar</strong>.</li></ol>' +
    '<p><strong>iPhone (Safari):</strong></p>' +
    '<ol><li>Toque em <strong>Compartilhar</strong> (quadrado com seta).</li>' +
    '<li>Escolha <strong>Adicionar à Tela de Início</strong>.</li><li>Toque em <strong>Adicionar</strong>.</li></ol>' +
    '<p id="babyInstallStatus" role="status"></p>' +
    '<div class="baby-install-actions">' +
    '<button id="babyInstallNow" type="button">Instalar agora</button>' +
    '<button id="babyInstallClose" type="button">Fechar</button></div>';
  document.body.appendChild(dialog);

  function setStatus(text) {
    var el = document.getElementById('babyInstallStatus');
    if (el) el.textContent = text || '';
  }
  function isChatPage() {
    return /chat-baby-muse\.html$/.test(location.pathname);
  }
  function openInstaller() {
    refresh();
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }
  function setText(el, text) {
    /* Só escreve se mudou: escrever igual gera mutação e realimenta o
       observador — era o loop que congelava a HOME (tela preta). */
    if (el && el.textContent !== text) el.textContent = text;
  }
  function refresh() {
    var label = installed ? '📱 App do BABY instalado' : '📱 Instalar o app do BABY';
    document.querySelectorAll('.baby-install-menu-btn').forEach(function (button) {
      setText(button, label);
    });
    setText(document.getElementById('babyInstallNow'),
      installed ? 'App já instalado' : 'Instalar agora');
  }

  document.getElementById('babyInstallClose').addEventListener('click', function () {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  });
  document.getElementById('babyInstallNow').addEventListener('click', async function () {
    if (installed) {
      setStatus('O app já está instalado neste aparelho. 👶💚');
      return;
    }
    if (!isChatPage()) {
      location.href = APP_URL;
      return;
    }
    if (!deferredPrompt) {
      setStatus('Se o botão do navegador não abrir, usa o menu do Chrome: ⋮ → Instalar app. No iPhone: Compartilhar → Adicionar à Tela de Início.');
      return;
    }
    var promptEvent = deferredPrompt;
    deferredPrompt = null;
    promptEvent.prompt();
    try {
      var choice = await promptEvent.userChoice;
      setStatus(choice && choice.outcome === 'accepted'
        ? 'Instalando o app do BABY… 👶💚'
        : 'Instalação cancelada. Dá pra tentar de novo pelo MENU.');
    } catch (error) {
      setStatus('Não consegui abrir a instalação agora. Usa o menu do navegador: Instalar app.');
    }
    refresh();
  });

  function makeButton() {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'baby-install-menu-btn';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', 'babyInstallDialog');
    button.textContent = installed ? '📱 App do BABY instalado' : '📱 Instalar o app do BABY';
    button.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      openInstaller();
    });
    return button;
  }
  function insertInto(container) {
    if (!container || container.querySelector(':scope > .baby-install-menu-btn')) return false;
    container.insertBefore(makeButton(), container.firstChild);
    return true;
  }
  function looksLikeMenuPanel(el) {
    if (!el || el === document.body || el.closest('#babyInstallDialog')) return false;
    var label = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '')).toLowerCase();
    if (!/(menu|drawer|sidebar|nav)/.test(label) && el.tagName !== 'NAV' && el.getAttribute('role') !== 'menu') return false;
    var controls = el.querySelectorAll('button,a');
    if (controls.length < 3) return false;
    var rect = el.getBoundingClientRect();
    return rect.width >= 150 && rect.width <= 560 && rect.height >= 120;
  }
  function scan() {
    var chatNav = document.querySelector('#babyChatMenu > nav');
    if (chatNav) insertInto(chatNav);
    document.querySelectorAll('nav,[role="menu"],[id*="menu" i],[class*="menu" i],[class*="drawer" i],[class*="sidebar" i]')
      .forEach(function (el) {
        if (looksLikeMenuPanel(el)) insertInto(el);
      });
    refresh();
  }

  scan();
  /* Observador leve: a HOME muta o tempo todo (enxames/painéis). Nada de
     varrer a página inteira a cada mutação — só agenda uma varredura
     quando entra nó que pode ser menu, no máximo 1x por segundo, e
     ignora as próprias inserções do instalador. */
  var scanTimer = null;
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = window.setTimeout(function () { scanTimer = null; scan(); }, 1000);
  }
  function mayContainMenu(node) {
    if (!node || node.nodeType !== 1) return false;
    if (node.classList && (node.classList.contains('baby-install-menu-btn') ||
        node.id === 'babyInstallDialog')) return false;
    var label = ((node.id || '') + ' ' +
      (typeof node.className === 'string' ? node.className : '')).toLowerCase();
    if (/(menu|drawer|sidebar|nav)/.test(label) || node.tagName === 'NAV') return true;
    return !!(node.querySelector &&
      node.querySelector('nav,[role="menu"],[id*="menu" i],[class*="menu" i]'));
  }
  var observer = new MutationObserver(function (records) {
    for (var i = 0; i < records.length; i++) {
      var added = records[i].addedNodes;
      for (var j = 0; j < added.length; j++) {
        if (mayContainMenu(added[j])) { scheduleScan(); return; }
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });

  if (/[?&]instalar=1(?:&|$)/.test(location.search) && isChatPage()) {
    window.setTimeout(openInstaller, 350);
  }
})();
