/* CRYPY — ponte de compatibilidade das páginas raiz.
 * Os index legados apontam para ./dev/micro-clock.js. A HOME permanece intocada.
 */
(function(){
 "use strict";
 var current=document.currentScript;
 if(!current||window.__CRYPY_ROOT_GLOBAL_LOADER__)return;
 window.__CRYPY_ROOT_GLOBAL_LOADER__=true;
 var target=new URL("../web3.1/assets/js/crypy-global-nav.js",current.src);
 target.searchParams.set("v","20261207-bees-1");
 if(Array.prototype.some.call(document.scripts,function(s){return s.src===target.href;}))return;
 var loader=document.createElement("script");
 loader.src=target.href;loader.async=true;loader.dataset.crypyGlobalNav="true";
 loader.onerror=function(){window.__CRYPY_GLOBAL_UI_ERROR__="Falha ao carregar navegação global: "+target.href;};
 (document.head||document.documentElement).appendChild(loader);
})();