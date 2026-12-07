/* CRYPY WEB3.1 — carregador global de tipografia e enxame */
(function () {
  "use strict";
  if (window.__CRYPY_GLOBAL_UI_V3__) return;
  window.__CRYPY_GLOBAL_UI_V3__ = true;

  var current = document.currentScript;
  var head = document.head || document.documentElement;
  var sharedAssets = new URL("../../../assets/", current && current.src ? current.src : location.href);
  var siteAssets = new URL("../", current && current.src ? current.src : location.href);

  function addStyle(id, href) {
    if (document.getElementById(id)) return;
    var link = document.createElement("link");
    link.id = id; link.rel = "stylesheet"; link.href = href;
    head.appendChild(link);
  }
  function addScript(id, src) {
    if (document.getElementById(id)) return;
    var script = document.createElement("script");
    script.id = id; script.src = src; script.async = true;
    script.onerror = function () { window.__CRYPY_GLOBAL_UI_ERROR__ = "Falha ao carregar " + src; };
    head.appendChild(script);
  }

  addStyle("crypy-global-fonts-v3", new URL("crypy-global-fonts.css?v=20261207-bees-1", sharedAssets).href);
  addStyle("crypy-nanobots-style-v3", new URL("crypy-nanobots.css?v=20261207-bees-1", sharedAssets).href);
  addScript("crypy-nanobots-runtime-v3", new URL("crypy-nanobots.js?v=20261207-bees-1", sharedAssets).href);
  addStyle("crypy-bee-evolution-style-v1", new URL("crypy-bee-evolution.css?v=20261207-1", sharedAssets).href);
  addScript("crypy-bee-evolution-runtime-v1", new URL("crypy-bee-evolution.js?v=20261207-1", sharedAssets).href);
  addScript("crypy-nanobee-cognition-runtime-v1", new URL("crypy-nanobee-cognition.v1.js?v=20261207-3", sharedAssets).href);
  addStyle("crypy-hive-command-panel-style-v1", new URL("crypy-hive-command-panel.css?v=20261207-1", sharedAssets).href);
  addScript("crypy-hive-command-panel-runtime-v1", new URL("crypy-hive-command-panel.js?v=20261207-1", sharedAssets).href);
  addStyle("crypy-rgb-quantum-style-v1", new URL("crypy-rgb-quantum.css?v=20261207-1", sharedAssets).href);
  addScript("crypy-rgb-quantum-runtime-v1", new URL("crypy-rgb-quantum.js?v=20261207-1", sharedAssets).href);
  addStyle("crypy-global-themes-style-v1", new URL("css/crypy-temas.css?v=20261207-settings", siteAssets).href);
  addScript("crypy-global-themes-runtime-v1", new URL("js/crypy-temas.js?v=20261207-settings", siteAssets).href);
  addStyle("crypy-settings-hub-style-v1", new URL("crypy-settings-hub.css?v=20261207-6", sharedAssets).href);
  addScript("crypy-settings-hub-runtime-v1", new URL("crypy-settings-hub.js?v=20261207-6", sharedAssets).href);
  addScript("crypy-mobile-menu-runtime-v1", new URL("crypy-mobile-menu.js?v=20261207-4", sharedAssets).href);
})();