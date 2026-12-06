/* CRYPY · Temas da Colmeia — 12 temas, escolha do usuário (2026-12-05).
 * Tema 1 (padrão inicial): Padrão — verde #55d98b + preto absoluto #000000.
 * A escolha persiste em localStorage ("crypy-tema"); sem escolha, vale o Padrão.
 * Carregar este arquivo no <head> (síncrono, pequeno): ele aplica o tema salvo
 * antes da primeira pintura, sem flash. Depois monta os seletores embutidos
 * ([data-crypy-tema-seletor]) e, se a página não tiver nenhum, injeta um botão
 * flutuante "TEMA" no canto inferior esquerdo (não cobre o chat global, que
 * fica à direita, nem o quadro limpo do Museu, que não é um elemento fixo).
 * Se o ponto de montagem aparecer depois (ex.: painel de temas da home, criado
 * após o carregamento da árvore), o seletor é montado nele e o botão flutuante sai.
 * Não depende do CSS: os estilos do botão flutuante são injetados aqui.
 */
(function(){
 "use strict";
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
  {id:"galaxy",nome:"Galaxy",accent:"#72a7ff",bg:"#080617"}
 ];
 var KEY="crypy-tema", DEFAULT="padrao";
 function find(id){for(var i=0;i<TEMAS.length;i++){if(TEMAS[i].id===id)return TEMAS[i];}return null;}
 function saved(){try{var v=window.localStorage.getItem(KEY);return find(v)?v:DEFAULT;}catch(e){return DEFAULT;}}
 function apply(id){
  var t=find(id)||find(DEFAULT);
  document.documentElement.setAttribute("data-crypy-tema",t.id);
  try{window.localStorage.setItem(KEY,t.id);}catch(e){}
  var meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute("content",t.bg);
  var sels=document.querySelectorAll("select.crypy-tema-select");
  for(var i=0;i<sels.length;i++){sels[i].value=t.id;sels[i].style.borderColor=t.accent;}
  var dot=document.getElementById("crypy-tema-flutuante-botao");
  if(dot)dot.style.borderColor=t.accent;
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
  var mounts=document.querySelectorAll("[data-crypy-tema-seletor]");
  var n=0;
  for(var i=0;i<mounts.length;i++){
   if(mounts[i].querySelector("select.crypy-tema-select"))continue;
   mounts[i].appendChild(buildSelect());
   n++;
  }
  return n;
 }
 function mountFloating(){
  if(document.getElementById("crypy-tema-flutuante"))return;
  var css=document.createElement("style");
  css.textContent="#crypy-tema-flutuante{position:fixed;left:12px;bottom:12px;z-index:2147482990;font:13px/1.45 system-ui,sans-serif}#crypy-tema-flutuante-botao{border:1px solid var(--accent,#55d98b);border-radius:999px;padding:9px 13px;background:rgba(0,0,0,.92);color:#fff;font-weight:900;cursor:pointer;box-shadow:0 0 18px rgba(0,0,0,.5)}#crypy-tema-flutuante-painel{display:none;position:absolute;left:0;bottom:48px;width:230px;max-height:min(60vh,420px);overflow:auto;padding:10px;border:1px solid var(--accent,#55d98b);border-radius:14px;background:rgba(0,0,0,.97);box-shadow:0 15px 45px #000b}#crypy-tema-flutuante[data-open=true] #crypy-tema-flutuante-painel{display:block}#crypy-tema-flutuante-painel button{display:flex;width:100%;align-items:center;gap:8px;margin:2px 0;padding:8px 10px;border:1px solid transparent;border-radius:9px;background:transparent;color:#fff;font:inherit;cursor:pointer;text-align:left}#crypy-tema-flutuante-painel button:hover{border-color:var(--accent,#55d98b)}#crypy-tema-flutuante-painel button[aria-pressed=true]{border-color:var(--accent,#55d98b);background:rgba(255,255,255,.08)}#crypy-tema-flutuante-painel .dot{width:14px;height:14px;flex:none;border-radius:50%;border:1px solid rgba(255,255,255,.4)}";
  var box=document.createElement("div");box.id="crypy-tema-flutuante";
  var btn=document.createElement("button");btn.id="crypy-tema-flutuante-botao";btn.type="button";btn.textContent="\uD83C\uDFA8 TEMA";
  var panel=document.createElement("div");panel.id="crypy-tema-flutuante-painel";
  for(var i=0;i<TEMAS.length;i++){
   (function(t){
    var b=document.createElement("button");b.type="button";b.setAttribute("aria-pressed",t.id===saved()?"true":"false");
    var d=document.createElement("span");d.className="dot";d.style.background=t.accent;
    b.appendChild(d);b.appendChild(document.createTextNode(t.nome));
    b.addEventListener("click",function(){apply(t.id);var bs=panel.querySelectorAll("button");for(var j=0;j<bs.length;j++)bs[j].setAttribute("aria-pressed",bs[j]===b?"true":"false");box.setAttribute("data-open","false");});
    panel.appendChild(b);
   })(TEMAS[i]);
  }
  btn.addEventListener("click",function(){box.setAttribute("data-open",box.getAttribute("data-open")==="true"?"false":"true");});
  box.appendChild(css);box.appendChild(btn);box.appendChild(panel);
  document.body.appendChild(box);
 }
 apply(saved());
 function boot(){
  if(mountInline()===0)mountFloating();
  if(window.MutationObserver&&document.body){
   var obs=new MutationObserver(function(muts){
    for(var i=0;i<muts.length;i++){
     if(muts[i].addedNodes&&muts[i].addedNodes.length){
      if(mountInline()>0){
       var f=document.getElementById("crypy-tema-flutuante");
       if(f)f.remove();
       try{obs.disconnect();}catch(e){}
      }
      return;
     }
    }
   });
   obs.observe(document.body,{childList:true,subtree:true});
  }
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
 window.CRYPY_TEMAS={list:TEMAS,apply:apply,current:saved,mount:mountInline};
})();
