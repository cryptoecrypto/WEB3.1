/* CRYPY WEB3.1 — ponte compartilhada dos INDEX 2–9.
 * Carrega a navegação global em páginas que já referenciam dev/micro-clock.js.
 * A HOME oficial index.html não usa esta ponte.
 */
(function () {
  "use strict";
  if (window.__CRYPY_ROOT_INDEX_NAV__) return;
  window.__CRYPY_ROOT_INDEX_NAV__ = true;
  if (document.querySelector('script[data-crypy-root-global-nav="true"]')) return;
  var script = document.createElement("script");
  script.src = "/web3.1/assets/js/crypy-global-nav.js?v=20261207-global-back-all-v3";
  script.defer = true;
  script.dataset.crypyRootGlobalNav = "true";
  (document.head || document.documentElement).appendChild(script);
})();
