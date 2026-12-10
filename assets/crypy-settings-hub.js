/* CRYPY WEB3.1 — ÁRVORE HIERÁRQUICA DA CENTRAL DE CONFIGURAÇÕES */
(function(){
 "use strict";
 if(window.__CRYPY_SETTINGS_HUB_V2__)return;
 window.__CRYPY_SETTINGS_HUB_V2__=true;
 var FONT_KEY="crypy-settings-fonts-v1";
 var fontDefaults={global:"Oxanium",menus:"Michroma"};
 var fontOptions=["Oxanium","Michroma","Arial","system-ui","Georgia","monospace"];
 function readFonts(){try{return Object.assign({},fontDefaults,JSON.parse(localStorage.getItem(FONT_KEY)||"{}"));}catch(e){return Object.assign({},fontDefaults);}}
 var fonts=readFonts();
 var style=document.createElement("style");style.id="crypy-settings-font-runtime";
 function applyFonts(){
  style.textContent=":root,body,body *,#root,#root *{font-family:"+JSON.stringify(fonts.global)+",system-ui,sans-serif!important}"+
  ":where(nav,[role=\"navigation\"],[class*=\"menu\" i],[id*=\"menu\" i],[class*=\"tree\" i],[id*=\"tree\" i],[class*=\"arvore\" i],[id*=\"arvore\" i],[class*=\"regedit\" i],[id*=\"regedit\" i],[class*=\"explorer\" i],[id*=\"explorer\" i]),:where(nav,[role=\"navigation\"],[class*=\"menu\" i],[id*=\"menu\" i],[class*=\"tree\" i],[id*=\"tree\" i],[class*=\"arvore\" i],[id*=\"arvore\" i],[class*=\"regedit\" i],[id*=\"regedit\" i],[class*=\"explorer\" i]) *{font-family:"+JSON.stringify(fonts.menus)+","+JSON.stringify(fonts.global)+",sans-serif!important}";
  if(!style.parentNode)(document.head||document.documentElement).appendChild(style);
 }
 function saveFonts(){try{localStorage.setItem(FONT_KEY,JSON.stringify(fonts));}catch(e){}applyFonts();var s=document.getElementById("crypy-font-status");if(s)s.textContent="Fontes salvas neste dispositivo.";}
 function el(tag,attrs,html){var n=document.createElement(tag);Object.keys(attrs||{}).forEach(function(k){if(k==="class")n.className=attrs[k];else n.setAttribute(k,attrs[k]);});if(html!==undefined)n.innerHTML=html;return n;}
 function boot(){
  if(!document.body||document.getElementById("crypy-settings-hub"))return;
  var hub=el("div",{id:"crypy-settings-hub","data-open":"false"});
  var open=el("button",{id:"crypy-settings-open","type":"button","aria-expanded":"false"},"⚙ CONFIGURAÇÕES");
  var panel=el("div",{id:"crypy-settings-panel"});
  var head=el("div",{id:"crypy-settings-head"});head.append(el("strong",{},"CENTRAL DE CONFIGURAÇÕES"));var close=el("button",{id:"crypy-settings-close","type":"button"},"FECHAR ×");head.append(close);
  var layout=el("div",{id:"crypy-settings-layout"});
  var tree=el("nav",{id:"crypy-settings-tree","aria-label":"Árvore de configurações"});
  var content=el("div",{id:"crypy-settings-content"});
  var definitions=[
   {group:"APARÊNCIA",icon:"◈",items:[{id:"themes",label:"Temas da Colmeia",title:"TEMAS DA COLMEIA",note:"Escolha a identidade visual global."},{id:"fonts",label:"Tipografia",title:"FONTES GLOBAIS",note:"Oxanium em todas as páginas e Michroma nos menus e árvores."}]},
   {group:"CORES E EFEITOS",icon:"✺",items:[{id:"rgb",label:"RGB Quantum",title:"PAINEL RGB QUANTUM",note:"Paletas, cores personalizadas, brilho e efeitos iridescentes."}]},
   {group:"INTERAÇÃO",icon:"⬡",items:[{id:"bees",label:"Abelhas e cursores",title:"ENXAME E CURSORES",note:"Ligue ou desligue as abelhas e escolha um dos 12 cursores personalizados."},{id:"swarm",label:"Enxames e desenhos",title:"CONTROLE DOS 169 ENXAMES",note:"Controle o movimento dos enxames e alterne os desenhos da Colmeia: espiral, círculo, coração, estrela, infinito, favo de mel, onda e zigue-zague."},{id:"evolution",label:"Comando da Colmeia",title:"BABY V13 · PAINEL DA COLMEIA",note:"Comando central, 169 enxames, memória individual, planejamento dos agentes e estado da LUCY."}]}
  ];
  var sections={};var first=true;
  function select(id){
   Object.keys(sections).forEach(function(key){sections[key].section.dataset.active=String(key===id);sections[key].leaf.setAttribute("aria-current",key===id?"page":"false");});
   var selected=sections[id];if(selected){selected.group.dataset.expanded="true";tree.querySelectorAll(".crypy-tree-parent").forEach(function(b){b.setAttribute("aria-expanded",String(b.parentNode===selected.group));});}
  }
  definitions.forEach(function(def){
   var group=el("div",{"class":"crypy-tree-group","data-expanded":"false"});
   var parent=el("button",{type:"button","class":"crypy-tree-parent","aria-expanded":"false"});parent.append(el("span",{"class":"crypy-tree-arrow"},"›"),el("span",{},def.icon+" "+def.group));
   var children=el("div",{"class":"crypy-tree-children"});
   parent.addEventListener("click",function(){var expanded=group.dataset.expanded!=="true";tree.querySelectorAll(".crypy-tree-group").forEach(function(g){g.dataset.expanded="false";g.querySelector(".crypy-tree-parent").setAttribute("aria-expanded","false");});group.dataset.expanded=String(expanded);parent.setAttribute("aria-expanded",String(expanded));});
   def.items.forEach(function(item){
    var leaf=el("button",{type:"button","class":"crypy-tree-leaf","data-settings-item":item.id},item.label);
    var section=el("section",{"class":"crypy-settings-section","data-active":"false","data-section":item.id});
    section.append(el("h3",{},item.title),el("p",{"class":"settings-note"},item.note));
    if(item.id==="themes"){
     var area=el("div",{id:"crypy-settings-theme-area"});area.append(el("div",{id:"crypy-settings-theme-mount","data-crypy-tema-seletor":""}));section.append(area);
    }
    if(item.id==="fonts"){
     var fontsBox=el("div",{id:"crypy-settings-fonts"});
     [["global","Fonte de todas as páginas"],["menus","Fonte dos menus e árvores"]].forEach(function(pair){var lab=el("label",{},pair[1]);var sel=el("select",{"data-font":pair[0]});fontOptions.forEach(function(name){sel.append(el("option",{value:name},name));});sel.value=fonts[pair[0]];sel.addEventListener("change",function(){fonts[pair[0]]=sel.value;});lab.append(sel);fontsBox.append(lab);});
     section.append(fontsBox);var save=el("button",{id:"crypy-settings-font-save",type:"button"},"SALVAR FONTES");save.addEventListener("click",saveFonts);section.append(save);section.append(el("p",{id:"crypy-font-status","class":"settings-note","aria-live":"polite"},"Oxanium global · Michroma menus e árvores"));
    }
    if(item.id==="rgb"){var areaRgb=el("div",{id:"crypy-settings-rgb-area"});areaRgb.append(el("div",{id:"crypy-settings-rgb-mount"}));section.append(areaRgb);}
    if(item.id==="bees"){var areaBee=el("div",{id:"crypy-settings-bee-area"});areaBee.append(el("div",{id:"crypy-settings-bee-mount"}));section.append(areaBee);}
    if(item.id==="swarm"){var areaSwarm=el("div",{id:"crypy-settings-swarm-area"});areaSwarm.append(el("div",{id:"crypy-settings-swarm-mount"}));section.append(areaSwarm);}
    if(item.id==="evolution"){section.append(el("div",{id:"crypy-hive-command-root"}));}
    leaf.addEventListener("click",function(){select(item.id);});
    children.append(leaf);content.append(section);sections[item.id]={section:section,leaf:leaf,group:group};
    if(first){first=false;section.dataset.active="true";leaf.setAttribute("aria-current","page");group.dataset.expanded="true";parent.setAttribute("aria-expanded","true");}
   });
   group.append(parent,children);tree.append(group);
  });
  layout.append(tree,content);panel.append(head,layout);hub.append(open,panel);document.body.append(hub);
  function setOpen(v){hub.dataset.open=String(v);open.setAttribute("aria-expanded",String(v));}
  open.addEventListener("click",function(){setOpen(hub.dataset.open!=="true");});
  close.addEventListener("click",function(){setOpen(false);});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")setOpen(false);});
  function move(id,mount,hideId){var node=document.getElementById(id);var target=document.getElementById(mount);if(node&&target&&node.parentNode!==target){target.appendChild(node);node.style.display="block";}if(hideId){var toggle=document.getElementById(hideId);if(toggle)toggle.classList.add("crypy-settings-hidden-toggle");}}
  function hideLegacy(){
   var ids=["crypy-rgb-quantum","crypy-rgb-quantum-toggle","crypy-rgb-quantum-panel","crypy-nanobot-toggle","crypy-nanobot-panel","crypy-tema-flutuante","crypy-tema-flutuante-botao","crypy-tema-flutuante-painel","crypy-global-theme-panel","crypy-theme-panel"];
   ids.forEach(function(id){
    document.querySelectorAll("[id]").forEach(function(node){
     if(node.id===id&&!hub.contains(node)){node.style.setProperty("display","none","important");node.style.setProperty("visibility","hidden","important");node.style.setProperty("pointer-events","none","important");}
    });
   });
   document.querySelectorAll("[data-crypy-settings-legacy]").forEach(function(node){
    if(!hub.contains(node)){node.style.setProperty("display","none","important");node.style.setProperty("visibility","hidden","important");}
   });
  }
  function organize(){
   var swarmHud=document.querySelector(".crypy-hud");var swarmMount=document.getElementById("crypy-settings-swarm-mount");
   if(swarmHud&&swarmMount&&swarmHud.parentNode!==swarmMount){swarmMount.appendChild(swarmHud);swarmHud.style.position="static";swarmHud.style.left="auto";swarmHud.style.top="auto";swarmHud.style.zIndex="auto";swarmHud.style.width="100%";swarmHud.style.boxSizing="border-box";var swarmCount=swarmHud.children[1];if(swarmCount)swarmCount.textContent="169 enxames · 2.197 nanobees · 13 × 13 × 13";}
   move("crypy-rgb-quantum-panel","crypy-settings-rgb-mount","crypy-rgb-quantum-toggle");
   move("crypy-nanobot-panel","crypy-settings-bee-mount","crypy-nanobot-toggle");
   var theme=document.getElementById("crypy-tema-flutuante-painel");var themeMount=document.getElementById("crypy-settings-theme-mount");
   if(theme&&themeMount&&theme.parentNode!==themeMount){themeMount.appendChild(theme);theme.style.display="grid";}
   var themeSelect=document.querySelector("select.crypy-tema-select");if(themeSelect&&themeMount&&themeSelect.parentNode!==themeMount)themeMount.appendChild(themeSelect);
   var oldTheme=document.getElementById("crypy-tema-flutuante");if(oldTheme)oldTheme.style.display="none";
   hideLegacy();
  }
  applyFonts();organize();var observer=new MutationObserver(organize);observer.observe(document.body,{childList:true,subtree:true});setTimeout(organize,250);setTimeout(organize,900);setTimeout(organize,1800);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();