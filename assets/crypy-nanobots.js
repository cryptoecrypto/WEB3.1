/* CRYPY WEB3.1 — Enxame visual de 13 nanobees com fotografias oficiais.
 * O movimento é visual/local; a cognição BABY permanece em módulo separado.
 */
(function(){
"use strict";
if(window.__CRYPY_NANOBOTS_V2__) return;
window.__CRYPY_NANOBOTS_V2__=true;
window.__CRYPY_NANOBOTS_V1__=true;

const KEY="crypy.web31.nanobots.v1";
const scriptUrl=(document.currentScript&&document.currentScript.src)||location.href;
const photoBase=new URL("../assets-bee/",scriptUrl);
const beeProfiles=[
 {name:"MEL",file:"bee1.jpeg",glow:"#f7bd52"},
 {name:"VIVA",file:"bee2.jpeg",glow:"#ff9b42"},
 {name:"LUA",file:"bee3.jpeg",glow:"#54aaff"},
 {name:"FLOR",file:"bee4.jpeg",glow:"#ff79c8"},
 {name:"FAÍSCA",file:"bee5.jpeg",glow:"#ff513e"},
 {name:"ECO",file:"bee6.jpeg",glow:"#8dff72"},
 {name:"LIA",file:"bee7.jpeg",glow:"#c5a1ff"},
 {name:"BIT",file:"bee8.jpeg",glow:"#9be8ff"},
 {name:"PRISMA",file:"bee9.jpeg",glow:"#f7a6ff"},
 {name:"NOVA",file:"bee10.jpeg",glow:"#dcecff"},
 {name:"AURA",file:"bee11.jpeg",glow:"#ffe08a"},
 {name:"LUCY",file:"bee12.jpeg",glow:"#ff8de1"},
 {name:"BABY",file:"bee13.jpeg",glow:"#83ff4d"}
];
const cursors=[
 {name:"Abelha nanobot",icon:"🐝",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L27 17 17 19 13 29Z' fill='#a8ff60' stroke='#07120c' stroke-width='2'/></svg>"},
 {name:"Seta Prismática",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 23L20 24L14 38Z' fill='#ff35d3' stroke='#00eaff' stroke-width='2'/></svg>"},
 {name:"Seta Plasma",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 22L20 24L14 38Z' fill='#00eaff' stroke='#8d5cff' stroke-width='2'/></svg>"},
 {name:"Seta Emerald",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 22L20 24L14 38Z' fill='#39ff14' stroke='#00ff88' stroke-width='2'/></svg>"},
 {name:"Seta Solar",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 22L20 24L14 38Z' fill='#ffd166' stroke='#ff7a18' stroke-width='2'/></svg>"},
 {name:"Seta Aurora",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 22L20 24L14 38Z' fill='#8be9fd' stroke='#b8f2e6' stroke-width='2'/></svg>"},
 {name:"Seta Violeta",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 22L20 24L14 38Z' fill='#c084fc' stroke='#fb71ff' stroke-width='2'/></svg>"},
 {name:"Seta Carbon",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 22L20 24L14 38Z' fill='#252b38' stroke='#ffffff' stroke-width='2'/></svg>"},
 {name:"Seta Gold",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 22L20 24L14 38Z' fill='#f4c45e' stroke='#fff0a6' stroke-width='2'/></svg>"},
 {name:"Seta Cyber",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 22L20 24L14 38Z' fill='#00f5ff' stroke='#ff35d3' stroke-width='2'/></svg>"},
 {name:"Seta Ghost",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 22L20 24L14 38Z' fill='#f4f7ff' stroke='#8be9fd' stroke-width='2'/></svg>"},
 {name:"Seta Inferno",icon:"➤",svg:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 40 40\"><path d='M4 2L35 22L20 24L14 38Z' fill='#ff173d' stroke='#ff7a18' stroke-width='2'/></svg>"}
];
let state={enabled:true,cursor:0,leader:12};
try{state=Object.assign(state,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
state.cursor=Math.max(0,Math.min(cursors.length-1,Number(state.cursor)||0));
state.leader=Math.max(0,Math.min(beeProfiles.length-1,Number(state.leader)||0));
const reduced=!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const touch=!!(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches);
const photoPromises=Object.create(null);
const objectUrls=[];

function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function photoUrl(file){
 if(!photoPromises[file]){
  const url=new URL(file,photoBase).href;
  photoPromises[file]=typeof fetch==="function"
   ?fetch(url,{credentials:"same-origin",cache:"force-cache"}).then(function(response){
      if(!response.ok) throw new Error("Foto indisponível: "+file);
      return response.arrayBuffer();
    }).then(function(bytes){
      // Os arquivos enviados têm assinatura WebP, embora a extensão histórica seja .jpeg.
      const objectUrl=URL.createObjectURL(new Blob([bytes],{type:"image/webp"}));
      objectUrls.push(objectUrl);return objectUrl;
    }).catch(function(){return url;})
   :Promise.resolve(url);
 }
 return photoPromises[file];
}
function node(tag,attrs,text){
 const el=document.createElement(tag);
 Object.keys(attrs||{}).forEach(function(key){
  if(key==="class")el.className=attrs[key];else el.setAttribute(key,attrs[key]);
 });
 if(text!==undefined)el.textContent=text;
 return el;
}
function boot(){
 const doc=document;
 if(!doc.body){doc.addEventListener("DOMContentLoaded",boot,{once:true});return;}
 // Desativa apenas o antigo enxame inline que apontava para baby.jpg/lucy.jpg inexistentes.
 const legacy=doc.getElementById("crypy-enxame");
 if(legacy){legacy.setAttribute("aria-hidden","true");legacy.replaceChildren();legacy.remove();}

 const cursor=node("div",{id:"crypy-custom-cursor","aria-hidden":"true"});
 cursor.style.cssText="position:fixed;left:0;top:0;width:40px;height:40px;z-index:2147483001;pointer-events:none;will-change:transform;filter:drop-shadow(0 0 5px #00eaff) drop-shadow(0 0 12px #ff35d388)";
 doc.body.append(cursor);

 const layer=node("div",{id:"crypy-nanobee-layer","aria-hidden":"true"});
 layer.hidden=true;doc.body.append(layer);
 const bees=beeProfiles.map(function(profile,index){
  const size=touch?28+(index%3)*3:(index===state.leader?46:34+(index%3)*4);
  const el=node("div",{class:"crypy-nanobee","data-bee-id":profile.name});
  el.style.width=size+"px";el.style.height=size+"px";el.style.setProperty("--bee-glow",profile.glow);
  const img=node("img",{alt:profile.name,title:profile.name,draggable:"false"});
  img.decoding="async";img.loading="eager";
  img.addEventListener("error",function(){el.classList.add("crypy-bee-image-fallback");img.remove();el.append(node("span",{}, "🐝"));},{once:true});
  photoUrl(profile.file).then(function(url){if(url&&!img.hasAttribute("src"))img.src=url;});
  el.append(img);layer.append(el);
  return{x:innerWidth/2,y:innerHeight/2,tx:innerWidth/2,ty:innerHeight/2,el,profile,offset:index*2.399,speed:.075+(index%4)*.012,size:size};
 });

 const toggle=node("button",{id:"crypy-nanobot-toggle",type:"button"},"🐝 NANOBOTS: ON");
 const panel=node("section",{id:"crypy-nanobot-panel","aria-label":"Controle das 13 nanobees e dos cursores"});
 panel.innerHTML='<h3>🐝 COLMEIA · 13 NANOBEES</h3><p>As 13 personagens acompanham o cursor no PC e o toque no celular. Escolha qual fica no centro do enxame.</p><div class="crypy-nanobot-row"><strong>Enxame fotográfico</strong><button id="crypy-bee-switch" type="button">LIGAR / DESLIGAR</button></div><div class="crypy-bee-gallery" id="crypy-bee-gallery" aria-label="Galeria das 13 nanobees"></div><div id="crypy-nanobot-status" role="status" aria-live="polite"></div><div class="crypy-nanobot-row"><strong>12 cursores personalizados</strong><span id="crypy-cursor-current"></span></div><div class="crypy-cursor-grid" id="crypy-cursor-grid"></div>';
 doc.body.append(toggle,panel);
 const status=panel.querySelector("#crypy-nanobot-status");
 const grid=panel.querySelector("#crypy-cursor-grid");
 const gallery=panel.querySelector("#crypy-bee-gallery");
 toggle.addEventListener("click",function(){panel.dataset.open=panel.dataset.open!=="true"?"true":"false";});
 panel.querySelector("#crypy-bee-switch").addEventListener("click",function(){setEnabled(!state.enabled);});

 function selectLeader(index){
  state.leader=index;persist();
  bees.forEach(function(bee,i){
   const isLeader=i===index;
   bee.el.classList.toggle("is-leader",isLeader);
   bee.size=touch?(isLeader?38:28+(i%3)*3):(isLeader?48:34+(i%3)*4);
   bee.el.style.width=bee.size+"px";bee.el.style.height=bee.size+"px";
  });
  gallery.querySelectorAll("button").forEach(function(button,i){button.setAttribute("aria-pressed",String(i===index));});
  status.textContent="ABELHA NO CENTRO: "+beeProfiles[index].name;
  if(reduced)placeBees(0);
 }
 beeProfiles.forEach(function(profile,index){
  const button=node("button",{type:"button",class:"crypy-bee-choice","aria-pressed":String(index===state.leader),"aria-label":"Colocar "+profile.name+" no centro do enxame"});
  const img=node("img",{alt:"",draggable:"false"});img.decoding="async";img.loading="lazy";
  photoUrl(profile.file).then(function(url){if(url&&!img.hasAttribute("src"))img.src=url;});
  const label=node("span",{},profile.name);button.append(img,label);
  button.addEventListener("click",function(){selectLeader(index);});
  gallery.append(button);
 });
 cursors.forEach(function(c,index){
  const button=node("button",{type:"button",class:"crypy-cursor-choice","aria-pressed":String(state.cursor===index)});
  const icon=node("span",{},c.icon),label=node("span",{},(index+1)+". "+c.name);
  button.append(icon,label);
  button.addEventListener("click",function(){
   state.cursor=index;persist();cursorCss();
   panel.querySelector("#crypy-cursor-current").textContent=c.name;
   grid.querySelectorAll("button").forEach(function(el,i){el.setAttribute("aria-pressed",String(i===index));});
   status.textContent="Cursor "+(index+1)+"/12 selecionado";
  });
  grid.append(button);
 });
 panel.querySelector("#crypy-cursor-current").textContent=cursors[state.cursor].name;

 let pointer={x:innerWidth/2,y:innerHeight/2,seen:true,down:false};
 let cursorTarget={x:pointer.x,y:pointer.y},cursorPos={x:pointer.x,y:pointer.y},cursorVel={x:0,y:0};
 let raf=0,started=false;
 function cursorCss(){
  if(touch||reduced){
   doc.documentElement.style.cursor="auto";
   doc.querySelectorAll("a,button,[role=button],input,select,textarea,label").forEach(function(el){el.style.cursor="auto";});
   cursor.hidden=true;return;
  }
  const c=cursors[state.cursor]||cursors[0];
  const uri="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(c.svg);
  if(state.cursor===0){
   doc.documentElement.style.cursor="url('"+uri+"') 3 3, auto";
   doc.querySelectorAll("a,button,[role=button],input,select,textarea,label").forEach(function(el){el.style.cursor="url('"+uri+"') 3 3, pointer";});
   cursor.hidden=true;
  }else{
   doc.documentElement.style.cursor="none";
   doc.querySelectorAll("a,button,[role=button],input,select,textarea,label").forEach(function(el){el.style.cursor="none";});
   cursor.hidden=false;cursor.innerHTML=c.svg;
  }
 }
 function placeBees(time){
  const margin=Math.min(82,Math.max(42,Math.min(innerWidth,innerHeight)*.12));
  const cx=Math.max(margin,Math.min(innerWidth-margin,pointer.x));
  const cy=Math.max(margin,Math.min(innerHeight-margin,pointer.y));
  bees.forEach(function(bee,index){
   const rank=(index-state.leader+bees.length)%bees.length;
   const angle=time*.00058+rank*2.399+bee.offset*.08;
   const base=rank===0?0:(touch?12+Math.sqrt(rank)*8:18+Math.sqrt(rank)*13);
   const radius=base*(pointer.down?1.55:1);
   bee.tx=cx+Math.cos(angle)*radius-bee.size/2;
   bee.ty=cy+Math.sin(angle*1.12)*radius*.68-bee.size/2;
   if(reduced){bee.x=bee.tx;bee.y=bee.ty;}
   else{bee.x+=(bee.tx-bee.x)*bee.speed;bee.y+=(bee.ty-bee.y)*bee.speed;}
   bee.el.style.transform="translate3d("+bee.x+"px,"+bee.y+"px,0) rotate("+(Math.sin(angle)*12)+"deg)";
  });
 }
 function tick(time){
  if(!state.enabled){raf=0;started=false;return;}
  if(state.cursor!==0&&!cursor.hidden){
   const dx=cursorTarget.x-cursorPos.x,dy=cursorTarget.y-cursorPos.y;
   cursorVel.x=(cursorVel.x+dx*.16)*.72;cursorVel.y=(cursorVel.y+dy*.16)*.72;
   cursorPos.x+=cursorVel.x;cursorPos.y+=cursorVel.y;
   cursor.style.transform="translate3d("+(cursorPos.x-2)+"px,"+(cursorPos.y-2)+"px,0) rotate("+Math.max(-22,Math.min(22,cursorVel.x*.7))+"deg)";
  }
  placeBees(time);raf=requestAnimationFrame(tick);
 }
 function start(){
  if(started||!state.enabled)return;
  started=true;
  if(!pointer.seen){pointer.x=innerWidth*.5;pointer.y=innerHeight*.5;pointer.seen=true;}
  bees.forEach(function(bee){bee.x=pointer.x;bee.y=pointer.y;bee.tx=pointer.x;bee.ty=pointer.y;});
  if(reduced){placeBees(0);started=false;return;}
  raf=requestAnimationFrame(tick);
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;started=false;}
 function onMove(event){
  if(!event)return;
  pointer.x=event.clientX;pointer.y=event.clientY;pointer.seen=true;
  cursorTarget.x=event.clientX;cursorTarget.y=event.clientY;
  if(reduced&&state.enabled)placeBees(0);
 }
 function onPress(event){onMove(event);pointer.down=true;}
 function onRelease(){pointer.down=false;}
 function onTouch(event){
  const point=event.touches&&event.touches[0];
  if(point){onMove(point);pointer.down=true;}
 }
 function onResize(){
  pointer.x=Math.max(0,Math.min(innerWidth,pointer.x));
  pointer.y=Math.max(0,Math.min(innerHeight,pointer.y));
  if(reduced&&state.enabled)placeBees(0);
 }
 function setEnabled(on){
  state.enabled=!!on;persist();layer.hidden=!state.enabled;
  toggle.textContent=state.enabled?"🐝 NANOBOTS: ON":"🐝 NANOBOTS: OFF";
  status.textContent=state.enabled?"13 nanobees ativas · mouse e toque":"Enxame desligado";
  if(state.enabled)start();else stop();
 }
 doc.addEventListener("pointermove",onMove,{passive:true});
 doc.addEventListener("mousemove",onMove,{passive:true});
 doc.addEventListener("pointerdown",onPress,{passive:true});
 doc.addEventListener("pointerup",onRelease,{passive:true});
 doc.addEventListener("pointercancel",onRelease,{passive:true});
 doc.addEventListener("touchstart",onTouch,{passive:true});
 doc.addEventListener("touchmove",onTouch,{passive:true});
 doc.addEventListener("touchend",onRelease,{passive:true});
 doc.addEventListener("touchcancel",onRelease,{passive:true});
 window.addEventListener("resize",onResize,{passive:true});
 doc.addEventListener("visibilitychange",function(){if(doc.hidden)stop();else if(state.enabled)start();});
 window.addEventListener("pagehide",function(){stop();objectUrls.forEach(function(url){URL.revokeObjectURL(url);});},{once:true});
 cursorCss();selectLeader(state.leader);setEnabled(state.enabled);
}
boot();
})();