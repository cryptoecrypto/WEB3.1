/* BABY CHAT GLOBAL — abre o serviço público oficial do BABY
 * Interface responsiva em modal/iframe, compartilhada pela HOME e páginas autorizadas.
 * A autenticação administrativa permanece no painel e nas APIs privadas.
 */
(function () {
  "use strict";
  if (window.__BABY_GLOBAL_CHAT_INSTALLED__) return;
  window.__BABY_GLOBAL_CHAT_INSTALLED__ = true;

  const script = document.currentScript;
  const scriptUrl = script && script.src
    ? script.src
    : new URL("dev/baby-chat-widget.js", location.href).href;
  const chatUrl = "https://baby-site-auth-production.up.railway.app/chat";
  // A HOME oficial permanece intacta; o widget liga a navegação e o enxame compartilhado.
  if (!document.querySelector('script[data-crypy-global-nav="true"]')) {
    const globalNav = document.createElement("script");
    const globalNavUrl = new URL("../assets/js/crypy-global-nav.js", scriptUrl);
    globalNavUrl.searchParams.set("v", "20261207-theme-sync-v2");
    globalNav.src = globalNavUrl.href;
    globalNav.async = true;
    globalNav.dataset.crypyGlobalNav = "true";
    (document.head || document.documentElement).appendChild(globalNav);
  }
  // HOME oficial preservada: o widget existente também aciona o fundo QUANTUM.
  if (!document.querySelector('script[data-crypy-quantum-collider="true"]')) {
    const collider = document.createElement("script");
    collider.src = new URL("../assets/js/crypy-quantum-data-collider.js", scriptUrl).href;
    collider.dataset.crypyQuantumCollider = "true";
    collider.async = true;
    (document.head || document.documentElement).appendChild(collider);
  }
  const existingHomeButton = 'button[aria-label*="chat grande com BABY"]';

  const style = document.createElement("style");
  style.id = "baby-global-chat-style";
  style.textContent = `
    #baby-global-chat-fab {
      position: fixed; right: 18px; bottom: calc(18px + env(safe-area-inset-bottom));
      z-index: 2147483000; display: inline-flex; align-items: center; gap: 9px;
      border: 1px solid #00ff88; border-radius: 999px; padding: 12px 17px;
      background: #06140d; color: #00ff88; font: 800 13px/1.1 system-ui, sans-serif;
      letter-spacing: .04em; cursor: pointer; box-shadow: 0 8px 28px #000a, 0 0 20px #00ff8844;
      -webkit-tap-highlight-color: transparent;
    }
    #baby-global-chat-fab:focus-visible,#baby-global-chat-close:focus-visible {
      outline: 3px solid #eafff3; outline-offset: 3px;
    }
    #baby-global-chat-shell {
      position: fixed; inset: 0; z-index: 2147483001; display: none;
      align-items: center; justify-content: center; padding: 14px;
      background: rgba(0, 0, 0, .84); backdrop-filter: blur(7px);
    }
    #baby-global-chat-shell[data-open="true"] { display: flex; }
    #baby-global-chat-window {
      width: min(1040px, 100%); height: min(900px, 100%);
      display: flex; flex-direction: column; overflow: hidden;
      border: 1px solid #00ff88; border-radius: 18px; background: #020503;
      box-shadow: 0 20px 80px #000c, 0 0 30px #00ff8833;
    }
    #baby-global-chat-head {
      min-height: 48px; display: flex; align-items: center; justify-content: space-between;
      gap: 12px; padding: 8px 12px 8px 16px; color: #00ff88;
      background: #06140d; border-bottom: 1px solid #174b31;
      font: 800 12px/1.2 system-ui, sans-serif; letter-spacing: .12em;
    }
    #baby-global-chat-close {
      border: 1px solid #00ff88; border-radius: 999px; background: #092417;
      color: #eafff3; min-width: 36px; min-height: 34px; cursor: pointer;
      font: 700 18px/1 system-ui, sans-serif;
    }
    #baby-global-chat-frame { flex: 1; width: 100%; min-height: 0; border: 0; background: #020503; }
    @media (max-width: 640px) {
      #baby-global-chat-shell { padding: 0; }
      #baby-global-chat-window { width: 100%; height: 100%; border-radius: 0; border: 0; }
      #baby-global-chat-head { min-height: 44px; padding-top: max(8px, env(safe-area-inset-top)); }
      #baby-global-chat-fab { right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); padding: 11px 14px; }
    }
    @media (prefers-reduced-motion: reduce) {
      #baby-global-chat-fab { transition: none !important; }
    }
  `;
  document.head.appendChild(style);

  const shell = document.createElement("div");
  shell.id = "baby-global-chat-shell";
  shell.setAttribute("role", "dialog");
  shell.setAttribute("aria-modal", "true");
  shell.setAttribute("aria-label", "BABY I.A — Chat global");
  shell.dataset.open = "false";

  const panel = document.createElement("section");
  panel.id = "baby-global-chat-window";

  const head = document.createElement("header");
  head.id = "baby-global-chat-head";
  const title = document.createElement("span");
  title.textContent = "BABY I.A · CHAT GLOBAL";
  const close = document.createElement("button");
  close.id = "baby-global-chat-close";
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Fechar chat BABY");
  head.append(title, close);

  const frame = document.createElement("iframe");
  frame.id = "baby-global-chat-frame";
  frame.title = "Chat Global do BABY";
  frame.loading = "lazy";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.src = chatUrl;
  panel.append(head, frame);
  shell.appendChild(panel);
  document.body.appendChild(shell);

  let previousFocus = null;
  let previousOverflow = "";

  function openChat() {
    previousFocus = document.activeElement;
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    shell.dataset.open = "true";
    shell.style.display = "flex";
    close.focus();
  }

  function closeChat() {
    shell.dataset.open = "false";
    shell.style.display = "none";
    document.documentElement.style.overflow = previousOverflow;
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  }

  close.addEventListener("click", closeChat);
  shell.addEventListener("click", function (event) {
    if (event.target === shell) closeChat();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && shell.dataset.open === "true") closeChat();
  });

  // Na HOME, reaproveita o botão BABY que já existe; nas outras páginas cria um FAB.
  let fab = null;
  if (!document.querySelector(existingHomeButton)) {
    fab = document.createElement("button");
    fab.id = "baby-global-chat-fab";
    fab.type = "button";
    fab.textContent = "🟢 BABY · CHAT GLOBAL";
    fab.setAttribute("aria-label", "Abrir chat global BABY");
    fab.addEventListener("click", openChat);
    document.body.appendChild(fab);
  }

  // Delegação para o botão React já existente na HOME, sem duplicá-lo ou alterar seu HTML.
  document.addEventListener("click", function (event) {
    const trigger = event.target && event.target.closest
      ? event.target.closest(existingHomeButton)
      : null;
    if (!trigger) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
    if (shell.dataset.open === "true") closeChat();
    else openChat();
  }, true);

  window.BABY_GLOBAL_CHAT = Object.freeze({
    open: openChat,
    close: closeChat,
    url: chatUrl,
    source: "baby-public-chat",
    originalFileModified: false
  });
})();