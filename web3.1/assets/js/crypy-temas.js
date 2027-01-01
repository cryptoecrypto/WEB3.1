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
 function mountHiveControls(){
  if(window.top!==window || document.getElementById("crypy-blue-hive-controls"))return;
  var nav=document.querySelector("body>.layout>.mirror-right .blue-tree");
  if(!nav)return;
  var bee=Array.from(nav.querySelectorAll(":scope > details")).find(function(d){return d.querySelector(":scope > summary")?.textContent.trim().toUpperCase()==="BEE";});
  if(!bee)return;
  var section=Array.from(bee.querySelectorAll("details")).find(function(d){return d.querySelector(":scope > summary")?.textContent.trim().toUpperCase()==="COLMEIA E ENXAME";});
  var wrap=section?.querySelector(":scope > .blue-branch");
  if(!wrap)return;
  var slot=document.createElement("div");
  slot.id="crypy-blue-hive-controls";
  wrap.prepend(slot);
  var css=document.createElement("style");
  css.textContent=`
#crypy-blue-hive-controls{min-width:0;margin-bottom:6px}
#crypy-blue-hive-controls #crypy-nanobot-groups-status{position:static;width:auto;padding:8px 7px;margin:0 0 5px;color:#dceeff;background:#091d33;border:1px solid #2e6294;border-radius:7px;font:500 11px/1.4 system-ui,sans-serif;overflow-wrap:anywhere}
#crypy-blue-hive-controls #crypy-nanobot-groups-status :is(strong,span){display:block}
#crypy-blue-hive-controls #crypy-hive-evolution-launcher{position:static;width:100%;border-radius:7px;border-color:#2e6294;background:#102946;color:#e3f1ff;box-shadow:none;padding:8px 7px;letter-spacing:0;font:650 11px/1.4 system-ui,sans-serif}
#crypy-hive-evolution-panel>.crypy-hive-head{position:static;background:transparent;text-align:start}
  `;
  document.head.append(css);
  function loadScript(url,done){
   var script=document.createElement("script");
   script.src=url;if(done)script.onload=done;
   document.head.append(script);
  }
  var panelCss=document.createElement("link");panelCss.rel="stylesheet";panelCss.href="/assets/crypy-hive-evolution-control.css?v=20261208-panel-v1";document.head.append(panelCss);
  loadScript("/assets/crypy-nanobot-groups.v1.js?v=menu-azul-v1");
  loadScript("/assets/crypy-hive-evolution-control.js?v=menu-azul-v1",function(){
   var btn=slot.querySelector("#crypy-hive-evolution-launcher");
   if(!btn)return;
   btn.addEventListener("click",function(){
    var complete=function(){var panel=document.getElementById("crypy-hive-evolution-overlay");if(panel?.dataset.open==="true")panel.querySelector(".crypy-hive-actions button")?.click();};
    loadScript("/assets/crypy-bee-registry.js?v=20261208-registry-v1",complete);
    loadScript("/assets/crypy-nanobee-cognition.v1.js?v=20261208-motors-per-unit-v2",complete);
   },{once:true});
  });
 }

 // RGB-TREE-CATALOG-20261216: navigacao em arvore alimentada pelo catalogo HTML local.
 function mountRgbTrees(){
  if(window.top!==window || !document.getElementById("green-folder-tree"))return;
  var green=document.getElementById("green-folder-tree");
  var blue=document.querySelector("body>.layout>.mirror-right .blue-tree");
  var red=document.getElementById("menuSite"),social=document.getElementById("social");
  if(!blue||!red||!social||typeof window.openInside!=="function")return;
  var redNews=red.closest(".box")?.nextElementSibling;
  if(redNews?.querySelector(".box-head h3")?.textContent.trim().toLowerCase()==="crypy news live")redNews.remove();
  var indexButtons=Array.from(red.querySelectorAll(":scope > button[data-src]"));
  if(indexButtons.length===9){
   var indexFolder=document.createElement("details"),indexTitle=document.createElement("summary"),indexBody=document.createElement("div");
   indexFolder.open=false;indexTitle.textContent="9 INDEX";indexBody.className="rgb-red-index";
   indexButtons.forEach(function(button){indexBody.append(button);});
   indexFolder.append(indexTitle,indexBody);red.append(indexFolder);
  }
  var generalConfig=document.getElementById("red-general-settings");
  if(generalConfig&&!blue.querySelector('[data-blue-configuration]')&&!generalConfig.querySelector('[data-rgb-group-config]')){
   var groupConfig=document.createElement("button");
   groupConfig.type="button";groupConfig.dataset.rgbGroupConfig="1";
   groupConfig.dataset.src="GRUPO-CONFIG.html";groupConfig.textContent="Configuração dos 13 grupos BEE";
   groupConfig.addEventListener("click",function(){window.openInside("GRUPO-CONFIG.html");});
   generalConfig.prepend(groupConfig);
  }
  // The red SOCIAL tree is compiled with the HTML destinations by GitHub Pages.
  var rules=document.createElement("style");
  rules.id="crypy-rgb-tree-rules";
  rules.textContent=[
   "#menuSite details>summary{cursor:pointer;background:#31131a;border:1px solid #8d4046;border-radius:7px;color:#ffe4e4;padding:7px;font-weight:700}",
   "#menuSite .rgb-red-index{display:grid;gap:5px;padding:7px 0}",
   ".rgb-social-status{font:500 12px/1.5 system-ui,sans-serif;padding:8px;color:#ffd1d1}",
   "#social>details{margin:6px 0}",
   "#social details>summary{cursor:pointer;color:#ffe3e6;background:#3b1019;border:1px solid #9b3f4e;border-radius:6px;font:700 11px/1.4 system-ui,sans-serif;padding:7px;overflow-wrap:anywhere}",
   "#social .rgb-social-branch{padding:5px 0 5px 8px;margin-left:7px;border-left:1px solid #994653;display:grid;gap:4px}",

   "#green-folder-tree .green-folder-branch details{position:relative;min-width:0}",
   "#green-folder-tree .green-folder-branch details>summary{cursor:pointer;background:#152915;color:#bbffb4;padding:7px;border:1px solid #386b35;border-radius:6px;font:600 11px/1.3 system-ui,sans-serif;overflow-wrap:anywhere}",
   "#green-folder-tree .green-folder-branch .rgb-child{display:grid;gap:4px;margin-left:9px;padding:5px 0 5px 8px;border-left:1px solid #3c8a3c;max-height:49vh;overflow:auto}",
   ".mirror-right .blue-tree .rgb-child{display:grid;gap:4px;margin-left:8px;padding:4px 0 4px 7px;border-left:1px solid #316ba3}",
   ".mirror-right .blue-tree .rgb-child button{min-width:0;white-space:normal;overflow-wrap:anywhere}",
   ".mirror-right .blue-tree .rgb-child details{min-width:0}",
   "#green-folder-tree details>summary,#green-folder-tree .green-folder-branch button{overflow-wrap:anywhere}"
  ].join("\n");
  document.head.append(rules);
  // No GitHub Pages o build ja embute a arvore validada, sem fetch nem remonte duplo.
  if(typeof rgbCatalogue!=="undefined" && rgbCatalogue?.items?.green && rgbCatalogue?.items?.blue)return;
  var catURL=new URL("web3.1/MENU-HTML.html",location.href),catDir=new URL(".",catURL).pathname,promise;
  function catalogue(){
   if(!promise)promise=fetch(catURL,{credentials:"same-origin",cache:"no-store"}).then(function(response){
    if(!response.ok)throw Error("Catalogo RGB HTTP "+response.status);
    return response.text();
   }).then(function(html){return new DOMParser().parseFromString(html,"text/html");}).catch(function(error){promise=null;throw error;});
   return promise;
  }
  function renderSection(section,mount,isBlue){
   var roots={infinyt:"CRYPY-INFINYT",nft:"NFT-COLLECTION",cores:"ESQUADRÃO-DAS-CORES",
    academy:"CRYPY-ACADEMY",biografia:"BIOGRAFIA",news:"CRYPY-NEWS",museu:"MUSEU-DIGITAL",
    market:"ART-FIGURE-MARKETPLACE",games:"CRYPY-GAMES-ARCADE",baby:"BABY-IA",contato:"CONTATO"};
   var nodes=new Map(),seen=new Set(),fragment=document.createDocumentFragment(),count=0;
   for(var link of section.querySelectorAll("ul.files a[href]")){
    try{
     var target=new URL(link.getAttribute("href"),catURL);
     if(target.origin!==location.origin||!target.pathname.startsWith(catDir)||!/\.html?$/i.test(target.pathname))continue;
     var path=decodeURI(target.pathname.slice(catDir.length));
     if(/(^|\/)SSD[^/]*\.html?$/i.test(path))continue;
     var route="web3.1/"+path+target.search+target.hash;
     var label=link.textContent.trim()||path.split("/").at(-1);
     if(/^ALBUM-CRYPY-ARVORE-DA-VIDA\/(?:.*\/)?13[-_ ]ia[-_ ]sentinela\.html?$/i.test(path))continue;
     if(section.id==="baby"){
      if(path==="CRYPY-13-CHATBOOTS/baby-ia-agente.html")label="BABY IA AGENTE";
      else if(path==="CRYPY-13-CHATBOOTS/chat-baby-muse.html")label="BABY CHAT";
      else continue;
     }else label=label.replace(/\bmuse(?:chat)?\b/gi,"BABY");
     if(seen.has(route))continue;seen.add(route);
     var parts=path.split("/");
     if(roots[section.id]===parts[0])parts.shift();
     var parent=fragment,key="";
     for(var part of section.id==="baby"?[]:parts.slice(0,-1)){
      key+="/"+part;
      if(!nodes.has(key)){
       var folder=document.createElement("details"),summary=document.createElement("summary"),body=document.createElement("div");
       summary.textContent=part.replace(/[-_]/g," ");
       body.className=(isBlue?"blue-branch ":"")+"rgb-child";
       folder.append(summary,body);parent.append(folder);
       nodes.set(key,body);
      }
      parent=nodes.get(key);
     }
     var button=document.createElement("button");
     button.type="button";button.dataset.src=route;
     button.textContent=label;
     button.title=section.id==="baby"?label:path;
     button.addEventListener("click",function(destination){return function(){window.openInside(destination);};}(route));
     parent.append(button);count++;
    }catch(error){/* ignora apenas caminho sem HTML local valido */ }
   }
   mount.append(fragment);return count;
  }
  function makeFolder(label,mode){
   var folder=document.createElement("details"),title=document.createElement("summary"),body=document.createElement("div");
   title.textContent=label;
   body.className=mode==="blue"?"box-body blue-branch":"green-folder-branch";
   folder.append(title,body);
   return {folder:folder,body:body};
  }
  var catalogApplied=false;
  function applyCatalog(doc){
   if(catalogApplied)return;
   catalogApplied=true;
   var ids=["infinyt","nft","cores","academy","biografia","news","museu","market","games","social","baby","whitepaper","contato"];
   var names=["CRYPY INFINYT","NFT-COLLECTION","ESQUADRÃO DAS CORES","CRYPY ACADEMY","BIOGRAFIA","CRYPY NEWS","MUSEU DIGITAL","ART-FIGURE / MARKETPLACE","CRYPY GAMES-ARCADE","CRYPY-SOCIAL","BABY I.A.","WHITE PAPER / CRYPY COIN","CONTATO"];
   var newGreen=document.createElement("nav");newGreen.id="green-folder-tree";newGreen.setAttribute("aria-label","13 pastas do menu");
   for(var i=0;i<ids.length;i++){
    (function(id,name){
     var source=doc.getElementById(id),item=makeFolder(name,"green"),loaded=false;
     item.folder.setAttribute("name","crypy-green-folders");
     item.folder.addEventListener("toggle",function(){
      if(!item.folder.open||loaded)return;
      if(source){
       var count=renderSection(source,item.body,false);
       if(!count){var p=document.createElement("p");p.textContent="Nenhum HTML público encontrado nesta pasta do WEB3.1.";item.body.append(p);}
      }
      loaded=true;
     });
     newGreen.append(item.folder);
    })(ids[i],names[i]);
   }
   var freshBlue=document.createDocumentFragment();
   var previousSlot=document.getElementById("crypy-blue-hive-controls");
   var beeContext=document.getElementById("blue-bee-page-settings");
   var quantumContext=document.getElementById("blue-quantum-page-settings");
   for(var spec of [["quantum","QUANTUM"],["bee","BEE"]]){
    (function(id,label){
     var source=doc.getElementById(id),item=makeFolder(label,"blue"),loaded=false;
     if(id==="bee"){
      if(previousSlot)item.body.append(previousSlot);
      if(beeContext)item.body.append(beeContext);
     }else if(quantumContext)item.body.append(quantumContext);
     item.folder.addEventListener("toggle",function(){
      if(!item.folder.open||loaded)return;
      if(source)renderSection(source,item.body,true);
      loaded=true;
     });
     freshBlue.append(item.folder);
    })(spec[0],spec[1]);
   }
   green.replaceWith(newGreen);
   blue.replaceChildren(freshBlue);
   console.info("[RGB] Arvores oficiais carregadas: 13 verdes, QUANTUM e BEE.");
  }
  function update(){catalogue().then(applyCatalog).catch(function(error){console.warn("[RGB] Catalogo indisponivel; menus originais mantidos.",error);});}
  green.addEventListener("pointerenter",update,{once:true});
  blue.addEventListener("pointerenter",update,{once:true});
  green.addEventListener("focusin",update,{once:true});
  blue.addEventListener("focusin",update,{once:true});
  setTimeout(update,1800);
 }

 function hideBee13BlueMenu(){
  // Sensei 2026-12-21: menu azul só com BEE GRUPOS; "Grupos (13)" oculto
  // neste menu, sem apagar arquivos/rotas (seguem na pasta BEE GRUPOS).
  var blue=document.querySelector("body>.layout>.mirror-right .blue-tree");
  if(!blue)return;
  blue.querySelectorAll("details").forEach(function(folder){
   var title=folder.querySelector(":scope > summary")?.textContent.trim().toUpperCase();
   if(title==="GRUPOS (13)"){folder.hidden=true;folder.style.setProperty("display","none","important");}
  });
 }
 function boot(){
  hideBee13BlueMenu();
  paintRgbHud();
  mountHiveControls();
  mountRgbTrees();
  // A HOME tem o seletor geral; não injete mais caixas flutuantes.
  if(!hasCentralSelector())mountInline();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
 window.CRYPY_TEMAS={list:TEMAS,apply:apply,current:saved};
})();

/* Menu vermelho: widgets CRYPY NEWS + radio livre (Sensei, 2026-12-21). */
(function(){try{if(document.getElementById('crypy-red-news-radio-loader'))return;var s=document.createElement('script');s.id='crypy-red-news-radio-loader';s.src='web3.1/assets/js/crypy-red-news-radio.js?v=vermelho-news-radio-1';s.defer=true;document.head.appendChild(s);}catch(e){}})();

/* Menu de palavras-chave da Colmeia (Sensei, 2026-12-21).
 * O menu roxo (HOME/INFINYT/NFT/ESQUADRÃO/ACADEMY/BIOGRAFIA/MUSEU/
 * ART-FIGURE/GAMES/CRYPYKUT/BABY/COIN/NEWS/PORTAL) não tinha conexão.
 * Cada palavra-chave abre o recurso real já publicado/servido da Colmeia;
 * nenhum destino é inventado. Só age dentro de um menu que reúne pelo
 * menos 8 dessas palavras, para não sequestrar botões soltos de outras
 * páginas. Dentro da HOME abre no painel (openInside); fora, navega. */
(function(){
 "use strict";
 if(window.__CRYPY_KEYWORD_MENU_V1__)return;
 window.__CRYPY_KEYWORD_MENU_V1__=true;
 var ROUTES={
  "home onde a alice te recebe":"index.html",
  "home":"index.html",
  "crypy infinyt":"web3.1/CRYPY-INFINYT/INFINIT.html",
  "infinyt":"web3.1/CRYPY-INFINYT/INFINIT.html",
  "nft collection":"web3.1/NFT-COLLECTION/nft-hub.html",
  "esquadrao quarteto":"web3.1/ESQUADRÃO-DAS-CORES/hq-collection/esquadrao-das-cores.html",
  "esquadrao das cores":"web3.1/ESQUADRÃO-DAS-CORES/hq-collection/esquadrao-das-cores.html",
  "esquadrao":"web3.1/ESQUADRÃO-DAS-CORES/hq-collection/esquadrao-das-cores.html",
  "academy":"web3.1/CRYPY-ACADEMY/academia.html",
  "crypy academy":"web3.1/CRYPY-ACADEMY/academia.html",
  "biografia":"web3.1/BIOGRAFIA/BIOGRAFIA.html",
  "museu":"web3.1/MUSEU-DIGITAL/museu-digital-live.html",
  "museu digital":"web3.1/MUSEU-DIGITAL/museu-digital-live.html",
  "art figure voce esta aqui":"web3.1/ART-FIGURE-MARKETPLACE/ESQUADRÃO.html",
  "art figure":"web3.1/ART-FIGURE-MARKETPLACE/ESQUADRÃO.html",
  "art figure marketplace":"web3.1/ART-FIGURE-MARKETPLACE/ESQUADRÃO.html",
  "games":"web3.1/CRYPY-GAMES-ARCADE/crypy-games-desafios.html",
  "crypy games":"web3.1/CRYPY-GAMES-ARCADE/crypy-games-desafios.html",
  "crypy games arcade":"web3.1/CRYPY-GAMES-ARCADE/crypy-games-desafios.html",
  "crypykut":"web3.1/SOCIAL/01-CRYPYKUT/SOCIAL-CRYPYKUT/CRYPYKUT.1-INICIO.html",
  "baby i a":"web3.1/CRYPY-13-CHATBOOTS/chat-baby-muse.html",
  "baby ia":"web3.1/CRYPY-13-CHATBOOTS/chat-baby-muse.html",
  "coin":"web3.1/CRYPY-COIN/Crypy-Coin.html",
  "crypy coin":"web3.1/CRYPY-COIN/Crypy-Coin.html",
  "crypy news":"web3.1/CRYPY-NEWS/BINANCE-SQUARE.html",
  "news":"web3.1/CRYPY-NEWS/BINANCE-SQUARE.html",
  "portal crypy":"web3.1/MENU-HTML.html",
  "portal":"web3.1/MENU-HTML.html"
 };
 function norm(text){
  return String(text||"").toLowerCase()
   .replace(/λ/g,"a")
   .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
   .replace(/[^a-z0-9]+/g," ").trim();
 }
 function routeOf(el){
  if(!el||el.nodeType!==1)return null;
  var text=norm(el.textContent);
  if(!text||text.length>60)return null;
  return ROUTES[text]||null;
 }
 function distinctRoutes(container){
  var seen={},count=0;
  var nodes=container.querySelectorAll("a,button,[role='button'],li,div,span,p");
  for(var i=0;i<nodes.length;i++){
   var route=routeOf(nodes[i]);
   if(route&&!seen[route]){seen[route]=true;count++;}
  }
  return count;
 }
 function inKeywordMenu(el){
  var node=el;
  for(var depth=0;node&&depth<8;depth++,node=node.parentElement){
   if(node===document.body||node===document.documentElement)break;
   var text=norm(node.textContent);
   if(text.length>2000)continue;
   if(distinctRoutes(node)>=8)return true;
  }
  return false;
 }
 function findItem(target){
  var node=target;
  for(var depth=0;node&&depth<6;depth++,node=node.parentElement){
   var route=routeOf(node);
   if(route&&inKeywordMenu(node))return {el:node,route:route};
  }
  return null;
 }
 function navigate(route){
  try{
   if(window.parent!==window&&typeof window.parent.openInside==="function"){
    window.parent.openInside(route);return;
   }
  }catch(e){}
  if(typeof window.openInside==="function"&&document.getElementById("view")){
   window.openInside(route);return;
  }
  window.location.assign(route==="index.html"?"/home.html":"/"+encodeURI(route));
 }
 function onActivate(event){
  var found=findItem(event.target);
  if(!found)return;
  event.preventDefault();
  event.stopPropagation();
  navigate(found.route);
 }
 function mark(doc){
  if(!doc||!doc.body)return;
  var nodes=doc.body.querySelectorAll("a,button,[role='button'],li,div,span,p");
  for(var i=0;i<nodes.length;i++){
   var el=nodes[i],route=routeOf(el);
   if(!route||el.dataset.crypyKeywordRoute)continue;
   /* Só a folha: se um filho já carrega o mesmo texto, ele é o item. */
   var childHas=false;
   for(var j=0;j<el.children.length;j++){
    if(routeOf(el.children[j])===route){childHas=true;break;}
   }
   if(childHas)continue;
   if(!inKeywordMenu(el))continue;
   el.dataset.crypyKeywordRoute=route;
   el.style.cursor="pointer";
   if(el.tagName!=="A"&&el.tagName!=="BUTTON"){
    el.setAttribute("role","button");
    if(!el.hasAttribute("tabindex"))el.setAttribute("tabindex","0");
   }
  }
 }
 function bind(doc){
  if(!doc||doc.__crypyKeywordMenuBound)return;
  doc.__crypyKeywordMenuBound=true;
  doc.addEventListener("click",onActivate,true);
  doc.addEventListener("keydown",function(event){
   if(event.key!=="Enter"&&event.key!==" ")return;
   if(findItem(event.target))onActivate(event);
  },true);
  mark(doc);
  try{
   var queued=false;
   new MutationObserver(function(){
    if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;mark(doc);});
   }).observe(doc.body,{childList:true,subtree:true});
  }catch(e){}
 }
 /* O menu roxo vive dentro do iframe da pagina aberta (ART-FIGURE).
  * Liga em TODOS os iframes, inclusive aninhados, e reanexa quando o
  * documento do iframe troca (srcdoc da HOME -> pagina, e vice-versa),
  * sem depender so do evento load, que pode passar antes do boot. */
 function bindAllFrames(doc,depth){
  if(!doc||depth>3||!doc.querySelectorAll)return;
  var frames;
  try{frames=doc.querySelectorAll("iframe");}catch(e){return;}
  for(var i=0;i<frames.length;i++){
   (function(frame){
    if(!frame.__crypyKeywordLoadBound){
     frame.__crypyKeywordLoadBound=true;
     frame.addEventListener("load",function(){bindAllFrames(document,0);});
    }
    try{
     var inner=frame.contentDocument;
     if(inner){bind(inner);bindAllFrames(inner,depth+1);}
    }catch(e){}
   })(frames[i]);
  }
 }
 function boot(){
  bind(document);
  bindAllFrames(document,0);
  setInterval(function(){bindAllFrames(document,0);},1500);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});
 else boot();
 window.CRYPY_KEYWORD_MENU={routes:ROUTES,navigate:navigate};
})();

/* Menus R/B/G alimentados, menores e animados leve (Sensei, 01/01/2027).
   R = CRYPY NEWS vivo + rádio/social já existentes; B = BEE/QUANTUM +
   fotos/notícias do menu azul; G = 13 grupos contados no DOM real.
   Só compacta e anima: nenhum destino removido, movimento reduzido respeitado. */
(function(){
 "use strict";
 if(window.__CRYPY_RGB_MENUS_MENOR__)return;window.__CRYPY_RGB_MENUS_MENOR__=true;
 var API="https://crypy-baby-reserve.onrender.com";
 function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
 function strip(id,cls,html){var d=document.createElement("div");d.id=id;d.className="rgb-feed "+cls;d.innerHTML=html;return d;}
 function mount(){
  if(window.top!==window||document.getElementById("crypy-rgb-menor"))return false;
  var green=document.getElementById("green-folder-tree");
  var red=document.querySelector("body>.layout>aside:not(.mirror-right)");
  var blue=document.querySelector("body>.layout>aside.mirror-right");
  if(!green||!red||!blue)return false;
  var st=document.createElement("style");st.id="crypy-rgb-menor";
  st.textContent=[
   /* menor: padding/fonte/gap compactos nos 3 menus, destinos intactos */
   "#green-folder-tree summary,#green-folder-tree button,#green-folder-tree a{padding:4px 6px!important;font-size:10.5px!important;line-height:1.25!important}",
   "body>.layout>aside .box-head{padding:5px 7px!important;font-size:11px!important}",
   "body>.layout>aside .box-body{padding:5px 6px!important}",
   "body>.layout>aside .box-body button,body>.layout>aside .box-body a,body>.layout>aside .blue-tree summary,body>.layout>aside .blue-tree button{padding:4px 6px!important;font-size:10.5px!important;line-height:1.25!important}",
   "body>.layout>aside>.box,body>.layout>aside.mirror-right .blue-tree>details{margin-bottom:5px!important}",
   "#green-folder-tree .rgb-child,.mirror-right .blue-tree .rgb-child{gap:3px!important;padding-top:3px!important;padding-bottom:3px!important}",
   ".rgb-feed{font:500 10.5px/1.35 system-ui,sans-serif;border-radius:7px;padding:5px 7px;margin:0 0 5px;overflow-wrap:anywhere}",
   ".rgb-feed a{color:inherit;font-weight:700}",
   ".rgb-feed-r{background:#2a0d12;border:1px solid #8d4046;color:#ffe4e4}",
   ".rgb-feed-b{background:#091d33;border:1px solid #2e6294;color:#dceeff}",
   ".rgb-feed-g{background:#10240f;border:1px solid #386b35;color:#d8ffd2}",
   ".rgb-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:currentColor;margin-right:4px;vertical-align:1px}",
   /* animação leve, só sem movimento reduzido */
   "@media (prefers-reduced-motion:no-preference){",
   "@keyframes rgbIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}",
   "@keyframes rgbPulse{0%,100%{opacity:1}50%{opacity:.35}}",
   ".rgb-feed{animation:rgbIn .35s ease-out both}",
   ".rgb-feed-b{animation-delay:.06s}.rgb-feed-g{animation-delay:.12s}",
   ".rgb-dot{animation:rgbPulse 1.8s ease-in-out infinite}",
   "#green-folder-tree :is(summary,button,a),body>.layout>aside :is(.box-body button,.box-body a,.blue-tree summary){transition:transform .12s ease-out,box-shadow .12s ease-out}",
   "#green-folder-tree :is(summary,button,a):hover,body>.layout>aside :is(.box-body button,.box-body a,.blue-tree summary):hover{transform:translateX(2px)}",
   "}",
   "@media (prefers-reduced-motion:reduce){.rgb-feed,.rgb-dot{animation:none!important;transition:none!important}}"
  ].join("\n");
  document.head.appendChild(st);
  /* G alimentado: contagem real dos grupos/itens no DOM */
  var groups=green.querySelectorAll(":scope > details,:scope > nav > details").length;
  var items=green.querySelectorAll("button,a").length;
  green.prepend(strip("rgb-feed-g","rgb-feed-g",
   '<span class="rgb-dot"></span>🟢 <b>13 grupos da Colmeia</b> · '+(groups||13)+' pastas · '+items+' atalhos · <a href="web3.1/CRYPY-ACADEMY/academia.html">🎓 Academy</a>'));
  /* B alimentado: BEE/QUANTUM + espelho fotos/notícias do menu azul */
  var blueTree=blue.querySelector(".blue-tree")||blue;
  blueTree.prepend(strip("rgb-feed-b","rgb-feed-b",
   '<span class="rgb-dot"></span>🔵 <a href="CORE-BEE.html">🐝 BEE</a> · <a href="web3.1/quantum-binarie.html">⚛️ QUANTUM</a> · <a href="web3.1/CRYPY-13-CHATBOOTS/chat-baby-muse.html">📸 Fotos + 📰 notícias</a>'));
  /* R alimentado: manchete viva da mesma fonte do CRYPY NEWS */
  var rStrip=strip("rgb-feed-r","rgb-feed-r",
   '<span class="rgb-dot"></span>🔴 <b>CRYPY NEWS vivo</b> · carregando manchete…');
  red.prepend(rStrip);
  function loadNews(){
   fetch(API+"/api/crypy-news").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
    var it=(d.items||[])[0];
    if(!it){rStrip.innerHTML='<span class="rgb-dot"></span>🔴 <b>CRYPY NEWS</b> · sem manchete agora';return;}
    var url=null;try{var u=new URL(it.link);if(u.protocol==="https:")url=u.href;}catch(e){}
    rStrip.innerHTML='<span class="rgb-dot"></span>🔴 '+(url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(it.title)+'</a>':'<b>'+esc(it.title)+'</b>')
     +'<br><span style="opacity:.8">'+esc(it.source||"")+' · '+esc(new Date(it.publishedAt).toLocaleTimeString("pt-BR"))+'</span>';
   }).catch(function(){rStrip.innerHTML='<span class="rgb-dot"></span>🔴 <b>CRYPY NEWS</b> · fonte indisponível agora, sem inventar';});
  }
  loadNews();
  setInterval(function(){if(!document.hidden)loadNews();},300000);
  return true;
 }
 if(!mount()){var t=setInterval(function(){if(mount())clearInterval(t);},800);setTimeout(function(){clearInterval(t);},20000);}
})();
