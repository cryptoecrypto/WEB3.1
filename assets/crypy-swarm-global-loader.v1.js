/* CRYPY WEB3.1 — integração única do enxame global nas nove páginas INDEX.
 * Carrega apenas o motor visual e o motor cognitivo existentes.
 * Não substitui identidades/imagens; não duplica instâncias; sem execução autônoma.
 */
(function () {
  "use strict";
  if (window.__CRYPY_SWARM_GLOBAL_V1__) return;
  window.__CRYPY_SWARM_GLOBAL_V1__ = true;

  var head = document.head || document.documentElement;
  function addStyle(id, href) {
    if (document.getElementById(id)) return;
    var link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = href;
    head.appendChild(link);
  }
  function loadScript(id, src, done) {
    var existing = document.getElementById(id);
    if (existing) {
      if (existing.dataset.loaded === "true") done();
      else existing.addEventListener("load", done, { once: true });
      return;
    }
    var script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = false;
    script.onload = function () {
      script.dataset.loaded = "true";
      done();
    };
    script.onerror = function () {
      window.__CRYPY_SWARM_GLOBAL_ERROR__ = "Falha ao carregar " + src;
    };
    head.appendChild(script);
  }

  /* Remove only the already-rendered legacy sprites; keep each page source intact. */
  document.querySelectorAll(".crypy-bee").forEach(function (node) { node.remove(); });
  var legacyRoot = document.getElementById("crypy-enxame");
  if (legacyRoot) legacyRoot.remove();

  addStyle("crypy-nanobots-style-global-v1", "/assets/crypy-nanobots.css");
  loadScript("crypy-nanobots-runtime-global-v1", "/assets/crypy-nanobots.js", function () {
    loadScript("crypy-nanobee-cognition-runtime-global-v1", "/assets/crypy-nanobee-cognition.v1.js", function () {
      window.__CRYPY_SWARM_GLOBAL_READY__ = true;
      window.dispatchEvent(new CustomEvent("crypy:swarm-ready", {
        detail: { visual: "crypy-nanobots.js", cognition: "crypy-nanobee-cognition.v1.js" }
      }));
    });
  });
})();
