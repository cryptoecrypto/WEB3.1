/* CRYPY WEB3.1 — carregador global de tipografia, navegação pública e enxame. */
(function () {
  "use strict";
  if (window.__CRYPY_GLOBAL_UI_V2__) return;
  window.__CRYPY_GLOBAL_UI_V2__ = true;

  var head = document.head || document.documentElement;
  function addStyle(id, href) {
    if (document.getElementById(id)) return;
    var link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = href;
    head.appendChild(link);
  }
  // PERFORMANCE V13: deduplicação por recurso e recuperação limitada de rede.
  var resources = new Map();
  function resourceKey(src) {
    var url = new URL(src, document.baseURI);
    return url.origin + url.pathname;
  }
  function addScript(id, src) {
    if (document.getElementById(id)) return;
    var key = resourceKey(src);
    if (resources.has(key)) return;
    // Os temas já podem estar presentes no HTML com outra versão de cache.
    var existing = Array.from(document.querySelectorAll("script[src]")).some(function (node) {
      return resourceKey(node.src) === key;
    });
    if (existing) return;
    var state = { attempts: 0, status: "pending" };
    resources.set(key, state);
    function attempt() {
      if (state.status === "loaded" || document.getElementById(id)) return;
      if (navigator.onLine === false) {
        state.status = "offline";
        window.addEventListener("online", attempt, { once: true });
        return;
      }
      state.attempts++;
      state.status = "loading";
      var script = document.createElement("script");
      script.id = id;
      script.src = src;
      script.async = true;
      script.onload = function () { state.status = "loaded"; };
      script.onerror = function () {
        script.remove();
        if (state.attempts < 3) {
          state.status = "retry";
          setTimeout(attempt, 700 * Math.pow(2, state.attempts - 1));
        } else {
          state.status = "failed";
          window.__CRYPY_GLOBAL_UI_ERROR__ = "Falha ao carregar " + src;
        }
      };
      head.appendChild(script);
    }
    attempt();
  }
  window.CRYPY_PERFORMANCE_V13 = Object.freeze({
    status: function () {
      return Array.from(resources, function (entry) {
        return { resource: entry[0], attempts: entry[1].attempts, status: entry[1].status };
      });
    }
  });

  addStyle("crypy-global-layouts-style-v1", "/assets/crypy-global-layouts.css?v=20261207-theme-sync-v2");
  addStyle("crypy-global-fonts-v2", "/assets/crypy-global-fonts.css?v=20261207-theme-sync-v2");
  // Cursor antigo desativado: as nove páginas usam o enxame inline oficial de 57 abelhas.
  addStyle("crypy-bee-evolution-style-v1", "/assets/crypy-bee-evolution.css?v=20261207-theme-sync-v2");
  addScript("crypy-bee-evolution-runtime-v1", "/assets/crypy-bee-evolution.js?v=20261207-theme-sync-v2");
  addScript("crypy-bee-registry-runtime-v1", "/assets/crypy-bee-registry.js?v=20261208-registry-v1");
  addScript("crypy-nanobee-cognition-runtime-v1", "/assets/crypy-nanobee-cognition.v1.js?v=20261208-motors-per-unit-v2");
  addScript("crypy-nanobee-swarm-topology-runtime-v1", "/assets/crypy-nanobee-swarm-runtime.v1.js?v=20261208-topology-2379x13-v2");
  addStyle("crypy-nanobot-groups-style-v1", "/assets/crypy-nanobot-groups.v1.css?v=20261209-groups-v1");
  addScript("crypy-nanobot-groups-runtime-v1", "/assets/crypy-nanobot-groups.v1.js?v=20261209-adaptive-performance-v3");
  addScript("crypy-hive-life-runtime-v1", "/assets/crypy-hive-life.v1.js?v=20261209-queued-dedupe-v2");
  addStyle("crypy-hive-command-panel-style-v1", "/assets/crypy-hive-command-panel.css?v=20261207-motors169-v1");
  addScript("crypy-hive-command-panel-runtime-v1", "/assets/crypy-hive-command-panel.js?v=20261207-motors169-v1");
  addStyle("crypy-hive-evolution-control-style-v1", "/assets/crypy-hive-evolution-control.css?v=20261208-panel-v1");
  addScript("crypy-hive-evolution-control-runtime-v1", "/assets/crypy-hive-evolution-control.js?v=20261208-panel-v1");
  addStyle("crypy-rgb-quantum-style-v1", "/assets/crypy-rgb-quantum.css?v=20261207-theme-sync-v2");
  addScript("crypy-rgb-quantum-runtime-v1", "/assets/crypy-rgb-quantum.js?v=20261207-theme-sync-v2");
  addStyle("crypy-global-themes-style-v1", "/web3.1/assets/css/crypy-temas.css?v=20261209-absolute-black-neon-lock-v1");
  addScript("crypy-global-themes-runtime-v1", "/web3.1/assets/js/crypy-temas.js?v=20261207-theme-sync-v2");
  addStyle("crypy-settings-hub-style-v1", "/assets/crypy-settings-hub.css?v=20261207-layout-organized-v1");
  addScript("crypy-settings-hub-runtime-v1", "/assets/crypy-settings-hub.js?v=20261207-6");
  var homePath = window.location.pathname.replace(/\/+$/, "") || "/";
  if (homePath !== "/" && homePath.toLowerCase() !== "/index.html") {
    addScript("crypy-global-back-runtime-v1", "/assets/crypy-back-button.js?v=20261207-back-all-except-home-v2");
  }
  addScript("crypy-mobile-menu-runtime-v1", "/assets/crypy-mobile-menu.js?v=20261207-connected-links-v5");
  addScript("crypy-regedit-menu-runtime-v2", "/assets/crypy-regedit-menu-runtime.js?v=20261209-tree-menu-dedup-v1");
  addScript("crypy-portal-shell-runtime-v1", "/assets/crypy-portal-shell.js?v=20261211-portal-v1");
})();