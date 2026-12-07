/* CRYPY WEB3.1 — centraliza os controles visuais em uma única caixa */
(function(){
 "use strict";
 if(window.__CRYPY_SETTINGS_HUB_V1__)return;
 window.__CRYPY_SETTINGS_HUB_V1__=true;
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
  var head=el("div",{id:"crypy-settings-head"});
  head.append(el("strong",{},"CENTRAL DE CONFIGURAÇÕES"));
  var close=el("button",{id:"crypy-settings-close","type":"button"},"FECHAR ×");head.append(close);
  var tabs=el("div",{id:"crypy-settings-tabs","role":"tablist"});
  var content=el("div",{id:"crypy-settings-content"});
  var sections=[
   {id:"visual",label:"VISUAL",title:"TEMAS E FONTES"},
   {id:"rgb",label:"RGB / CORES",title:"PAINEL RGB QUANTUM"},
   {id:"bees",label:"ABELHAS",title:"ENXAME E CURSORES"}
  ];
  sections.forEach(function(s,i){
   var tab=el("button",{type:"button","data-tab":s.id,role:"tab","aria-selected":i===0?"true":"false"},s.label);
   tabs.append(tab);
   var sec=el("section",{class:"crypy-settings-section","data-section":s.id,"data-active":i===0?"true":"false"});
   sec.append(el("h3",{},s.title));
   sec.append(el("p",{class:"settings-note"},i===0?"Escolha o tema da Colmeia e ajuste as fontes globais.":i===1?"Personalize paletas, brilho, fundo e efeitos iridescentes.":"Controle as abelhas Nanobots e escolha um dos cursores."));
   if(s.id==="visual"){
    var fontsBox=el("div",{id:"crypy-settings-fonts"});
    [["global","Fonte de todas as páginas"],["menus","Fonte dos menus e árvores"]].forEach(function(pair){
     var lab=el("label",{},pair[1]);var sel=el("select",{"data-font":pair[0]});
     fontOptions.forEach(function(name){var op=el("option",{value:name},name);sel.append(op);});
     sel.value=fonts[pair[0]];sel.addEventListener("change",function(){fonts[pair[0]]=sel.value;});
     lab.append(sel);fontsBox.append(lab);
    });
    sec.append(fontsBox);
    var save=el("button",{id:"crypy-settings-font-save",type:"button"},"SALVAR FONTES");save.addEventListener("click",saveFonts);sec.append(save);
    sec.append(el("p",{id:"crypy-font-status",class:"settings-note","aria-live":"polite"},"Oxanium global · Michroma menus e árvores"));
    var themeArea=el("div",{id:"crypy-settings-theme-area"});themeArea.append(el("h3",{},"TEMAS DA COLMEIA"));themeArea.append(el("div",{id:"crypy-settings-theme-mount"}));sec.append(themeArea);
   }
   if(s.id==="rgb"){var rgb=el("div",{id:"crypy-settings-rgb-area"});rgb.append(el("div",{id:"crypy-settings-rgb-mount"}));sec.append(rgb);}
   if(s.id==="bees"){var bee=el("div",{id:"crypy-settings-bee-area"});bee.append(el("div",{id:"crypy-settings-bee-mount"}));sec.append(bee);}
   content.append(sec);
  });
  panel.append(head,tabs,content);hub.append(open,panel);document.body.append(hub);
  function selectTab(id){tabs.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-selected",String(b.dataset.tab===id));});content.querySelectorAll("[data-section]").forEach(function(s){s.dataset.active=String(s.dataset.section===id);});}
  tabs.querySelectorAll("button").forEach(function(b){b.addEventListener("click",function(){selectTab(b.dataset.tab);});});
  function setOpen(v){hub.dataset.open=String(v);open.setAttribute("aria-expanded",String(v));}
  open.addEventListener("click",function(){setOpen(hub.dataset.open!=="true");});
  close.addEventListener("click",function(){setOpen(false);});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")setOpen(false);});
  function move(id,mount,hideId){
   var node=document.getElementById(id);var target=document.getElementById(mount);
   if(node&&target&&node.parentNode!==target){target.appendChild(node);node.style.display="block";}
   if(hideId){var toggle=document.getElementById(hideId);if(toggle){toggle.classList.add("crypy-settings-hidden-toggle");}}
  }
  function organize(){
   move("crypy-rgb-quantum-panel","crypy-settings-rgb-mount","crypy-rgb-quantum-toggle");
   move("crypy-nanobot-panel","crypy-settings-bee-mount","crypy-nanobot-toggle");
   var theme=document.getElementById("crypy-tema-flutuante-painel");
   var themeMount=document.getElementById("crypy-settings-theme-mount");
   if(theme&&themeMount&&theme.parentNode!==themeMount){themeMount.appendChild(theme);theme.style.display="grid";}
   var themeSelect=document.querySelector("select.crypy-tema-select");
   if(themeSelect&&themeMount&&themeSelect.parentNode!==themeMount)themeMount.appendChild(themeSelect);
   var oldTheme=document.getElementById("crypy-tema-flutuante");
   if(oldTheme)oldTheme.style.display="none";
  }
  applyFonts();
  organize();
  var observer=new MutationObserver(organize);observer.observe(document.body,{childList:true,subtree:true});
  setTimeout(organize,250);setTimeout(organize,900);setTimeout(organize,1800);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();