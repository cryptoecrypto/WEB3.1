/* CRYPY — compatibilidade do caminho legado do chat global na HOME.
 * Mantém index.html intacto e carrega o enxame/tema global mais o widget oficial.
 */
(function(){
 "use strict";
 var current=document.currentScript;
 if(!current||window.__CRYPY_HOME_COMPAT_LOADER__)return;
 window.__CRYPY_HOME_COMPAT_LOADER__=true;
 var base=current.src;
 function load(id,path){
  var target=new URL(path,base);
  if(Array.prototype.some.call(document.scripts,function(s){return s.src===target.href;}))return;
  var script=document.createElement("script");
  script.id=id;script.src=target.href;script.async=true;
  script.onerror=function(){window.__CRYPY_HOME_COMPAT_ERROR__="Falha ao carregar "+target.href;};
  (document.head||document.documentElement).appendChild(script);
 }
 load("crypy-home-global-nav","../web3.1/assets/js/crypy-global-nav.js?v=20261207-bees-1");
 load("crypy-home-chat-widget","../web3.1/dev/baby-chat-widget.js");
})();