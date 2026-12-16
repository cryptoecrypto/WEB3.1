/* CRYPY: temas da Colmeia. O seletor geral fica no menu vermelho. */
(function(){
 "use strict";
 if(window.__CRYPY_TEMAS_V1__)return;
 window.__CRYPY_TEMAS_V1__=true;
 var TEMAS=[
  {id:"padrao",nome:"Padrão",accent:"#55d98b",bg:"#000000"},
  {id:"mulheres",nome:"Mulheres",accent:"#ff4fa3",bg:"#ffffff"},
  {id:"roxo-preto",nome:"Roxo e Preto",accent:"#a855f7",bg:"#000000"},
  {id:"gato-amarelo",nome:"Gato Amarelo \uD83D\uDC31",accent:"#ffd60a",bg:"#000000"},
  {id:"aurora",nome:"Aurora",accent:"#55f5c7",bg:"#050b16"},
  {id:"cyber",nome:"Cyber",accent:"#00ffc8",bg:"#030b0b"},
  {id:"ocean",nome:"Ocean",accent:"#39d8ff",bg:"#03101b"},
  {id:"solar",nome:"Solar",accent:"#ffca55",bg:"#130d03"},
  {id:"quantum",nome:"Quantum",accent:"#80ff70",bg:"#050914"},
  {id:"matrix",nome:"Matrix",accent:"#00ff88",bg:"#020a06"},
  {id:"ember",nome:"Ember",accent:"#ff7147",bg:"#120704"},
  {id:"galaxy",nome:"Galaxy",accent:"#72a7ff",bg:"#080617"},
  {id:"nexus",nome:"NEXUS",accent:"#00e5ff",bg:"#050811"}
 ];
 var KEY="crypy-tema", DEFAULT="padrao";
 function find(id){for(var i=0;i<TEMAS.length;i++){if(TEMAS[i].id===id)return TEMAS[i];}return null;}
 function saved(){try{var v=window.localStorage.getItem(KEY);return find(v)?v:DEFAULT;}catch(e){return DEFAULT;}}
 function paint(id){
  var t=find(id)||find(DEFAULT);
  document.documentElement.setAttribute("data-crypy-tema",t.id);
  var meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute("content",t.bg);
  var sels=document.querySelectorAll("select.crypy-tema-select");
  for(var i=0;i<sels.length;i++){sels[i].value=t.id;sels[i].style.borderColor=t.accent;}
 }
 function apply(id){
  var t=find(id)||find(DEFAULT);
  try{window.localStorage.setItem(KEY,t.id);}catch(e){}
  paint(t.id);
 }
 function buildSelect(){
  var sel=document.createElement("select");
  sel.className="crypy-tema-select";
  sel.setAttribute("aria-label","Escolher tema da Colmeia");
  for(var i=0;i<TEMAS.length;i++){
   var o=document.createElement("option");
   o.value=TEMAS[i].id;o.textContent="\u25CF "+TEMAS[i].nome;
   sel.appendChild(o);
  }
  sel.value=saved();
  sel.addEventListener("change",function(){apply(sel.value);});
  return sel;
 }
 function mountInline(){
  var mounts=document.querySelectorAll("[data-crypy-tema-seletor],#crypy-settings-theme-mount");
  for(var i=0;i<mounts.length;i++){
   if(mounts[i].querySelector("select.crypy-tema-select"))continue;
   mounts[i].appendChild(buildSelect());
  }
  return mounts.length;
 }
 paint(saved());
 window.addEventListener("storage",function(e){if(e.key===KEY || e.key===null)paint(saved());});
 function hasCentralSelector(){
  try{return window.parent!==window && window.parent.CRYPY_CONFIG_PORTAL?.owns(window.frameElement);}
  catch(e){return false;}
 }
 function paintRgbHud(){
  if(window.top!==window || !document.getElementById("green-menu-header") || !document.querySelector("body > .layout > aside.mirror-right") || document.getElementById("crypy-rgb-hud"))return;
  var hud=document.createElement("style");
  hud.id="crypy-rgb-hud";
  hud.textContent="/* RGB HUD: acabamento visual das caixas, sem alterar a navegação. */\n#green-folder-tree{--hud-edge:rgba(99,255,105,.55);--hud-tint:rgba(73,220,87,.18);--hud-focus:#adff9d}\nbody>.layout>aside:not(.mirror-right){--hud-edge:rgba(255,92,92,.56);--hud-tint:rgba(246,63,70,.2);--hud-focus:#ffb2b2}\nbody>.layout>aside.mirror-right{--hud-edge:rgba(71,172,255,.56);--hud-tint:rgba(43,150,255,.2);--hud-focus:#a9dcff}\n\n#green-folder-tree :is(summary,.green-folder-branch,button,a),\nbody>.layout>aside:not(.mirror-right) :is(.box-head,.box-body button,.box-body a,#red-configuration summary,#red-configuration select,.mobile-menu-toggle),\nbody>.layout>aside.mirror-right :is(.blue-tree summary,.blue-tree button,.blue-tree a,.mobile-menu-toggle){\n  background-image:linear-gradient(var(--hud-edge),var(--hud-edge)),linear-gradient(125deg,var(--hud-tint),transparent 66%) !important;\n  background-repeat:no-repeat;\n  background-size:18px 1px,100% 100%;\n  background-position:7px 0,0 0;\n}\nbody>.layout>aside:not(.mirror-right)>.box,\nbody>.layout>aside.mirror-right .blue-tree>details{\n  box-shadow:inset 0 0 0 1px rgba(0,0,0,.5);\n}\n#green-folder-tree :is(summary,button,a):focus-visible,\nbody>.layout>aside :is(.box-head,.box-body button,.box-body a,#red-configuration summary,#red-configuration select,.blue-tree summary,.mobile-menu-toggle):focus-visible{\n  outline:2px solid var(--hud-focus) !important;\n  outline-offset:-3px !important;\n}\n@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){\n  #green-folder-tree :is(summary,button,a),\n  body>.layout>aside :is(.box-head,.box-body button,.box-body a,.blue-tree summary,#red-configuration summary){\n    transition:box-shadow 120ms ease-out;\n  }\n}\n@media (hover:hover) and (pointer:fine){\n  #green-folder-tree :is(summary,button,a):hover,\n  body>.layout>aside :is(.box-head,.box-body button,.box-body a,.blue-tree summary,#red-configuration summary):hover{\n    box-shadow:inset 0 0 0 1px var(--hud-edge),inset 0 0 9px var(--hud-tint);\n  }\n}\n\n";
  document.head.appendChild(hud);
 }
 function boot(){
  paintRgbHud();
  // A HOME tem o seletor geral; não injete mais caixas flutuantes.
  if(!hasCentralSelector())mountInline();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
 window.CRYPY_TEMAS={list:TEMAS,apply:apply,current:saved};
})();
