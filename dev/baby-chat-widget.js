/* CRYPY WEB3.1 — ponto de entrada oficial da HOME.
 * index.html permanece intocado; este arquivo ativa os runtimes compartilhados.
 */
(function () {
  "use strict";
  if (window.__CRYPY_HOME_ENTRY_V1__) return;
  window.__CRYPY_HOME_ENTRY_V1__ = true;

  function load(id, src) {
    if (document.getElementById(id)) return;
    var script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = true;
    script.onerror = function () {
      window.__CRYPY_HOME_ENTRY_ERROR__ = "Falha ao carregar " + src;
    };
    (document.head || document.documentElement).appendChild(script);
  }

  function start() {
    load("crypy-global-nav-entry-v1", "/web3.1/assets/js/crypy-global-nav.js?v=20261207-global-back-all-v3");
    load("crypy-baby-global-chat-entry-v1", "/web3.1/assets/js/baby-global-chat.js?v=20261207-home-tree-v1");
    load("crypy-windows-menu-entry-v1", "/assets/crypy-mobile-menu.js?v=20261211-bee-performance-win11-v1");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
