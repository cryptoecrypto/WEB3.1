(function(){
"use strict";
if(window.__CRYPY_NANOBOTS_V1__)return;window.__CRYPY_NANOBOTS_V1__=true;
const KEY="crypy.web31.nanobots.v2";
const cursors=[
{name:"Abelha nanobot",icon:"🐝",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M4 2L27 17 17 19 13 29Z' fill='#a8ff60' stroke='#07120c' stroke-width='2'/><ellipse cx='22' cy='10' rx='5' ry='3' fill='#d9fff0' stroke='#07120c'/></svg>"},
{name:"Seta Prismática",icon:"◢",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M3 2L36 22L21 24L14 38Z' fill='#ff35d3' stroke='#00eaff' stroke-width='2.2' stroke-linejoin='round'/><path d='M8 7L27 21' stroke='#fff' stroke-width='1.4'/></svg>"},
{name:"Mira Laser",icon:"⌖",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M5 3L34 20L22 23L15 36Z' fill='#ff3030' stroke='#fff' stroke-width='1.8'/><circle cx='24' cy='8' r='5' fill='none' stroke='#ff3030' stroke-width='2'/><path d='M24 0V4M24 12V16M16 8H20M28 8H32' stroke='#ff3030' stroke-width='1.5'/></svg>"},
{name:"Crypto Diamond",icon:"◆",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M4 2L35 19L22 24L15 38Z' fill='#55e6ff' stroke='#06324a' stroke-width='2'/><path d='M4 2L19 20L35 19L15 38Z' fill='#9ef7ff' opacity='.55'/><path d='M19 20L22 24L15 38' fill='none' stroke='#fff' stroke-width='1.4'/></svg>"},
{name:"Matriz Pixel",icon:"▰",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M4 2H12V10H20V18H34V24H23V31H16V38H10V24H4Z' fill='#39ff14' stroke='#071b08' stroke-width='2'/><path d='M7 5H12V10H7ZM15 13H20V18H15Z' fill='#d9ffd0'/></svg>"},
{name:"Espada Neon",icon:"⚔",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M5 3L34 6L18 22L13 17Z' fill='#e9f2ff' stroke='#8d5cff' stroke-width='2'/><path d='M18 22L9 33L5 29L13 17Z' fill='#8d5cff' stroke='#30165e' stroke-width='1.5'/><path d='M8 28L17 34M6 32L12 38' stroke='#ffd166' stroke-width='2.5'/></svg>"},
{name:"Fogo",icon:"♨",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M4 2L35 19L22 23L15 38Z' fill='#ff4b18' stroke='#7b1700' stroke-width='2'/><path d='M13 22Q9 13 18 9Q17 17 25 17Q30 22 22 28Z' fill='#ffd166' stroke='#fff0a6' stroke-width='1.3'/></svg>"},
{name:"Gelo Cristal",icon:"❄",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M4 2L35 20L21 24L14 38Z' fill='#dffaff' stroke='#38bdf8' stroke-width='2'/><path d='M20 5V17M14 11L26 11M17 14L23 8' stroke='#38bdf8' stroke-width='1.5'/></svg>"},
{name:"Ouro Real",icon:"✦",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M4 2L36 21L21 24L14 38Z' fill='#f4c45e' stroke='#76500b' stroke-width='2'/><path d='M4 2L17 20L36 21L14 38Z' fill='#fff0a6' opacity='.35'/><path d='M19 7L21 12L26 14L21 16L19 21L17 16L12 14L17 12Z' fill='#fff5c2'/></svg>"},
{name:"Alvo Tático",icon:"◎",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M4 2L34 20L21 24L14 38Z' fill='#252b38' stroke='#fff' stroke-width='1.8'/><circle cx='27' cy='8' r='6' fill='none' stroke='#ff365e' stroke-width='2'/><circle cx='27' cy='8' r='2' fill='#ff365e'/></svg>"},
{name:"Portal RGB",icon:"◈",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M4 2L35 20L22 24L14 38Z' fill='#8b5cff' stroke='#00f5ff' stroke-width='2.2'/><path d='M20 5Q32 8 29 17Q26 24 17 20Q11 16 16 9Q19 6 24 10' fill='none' stroke='#ff35d3' stroke-width='2'/></svg>"},
{name:"Sombra Phantom",icon:"◥",svg:"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M7 5L37 24L23 27L17 39Z' fill='#000' opacity='.45'/><path d='M3 1L32 19L19 23L12 36Z' fill='#f4f7ff' stroke='#68758a' stroke-width='2'/><path d='M7 6L24 18' stroke='#fff' stroke-width='1.5'/></svg>"},

];
let state={enabled:true,cursor:0};
try{state={...state,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){}
state.cursor=Math.max(0,Math.min(11,Number(state.cursor)||0));
const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch=window.matchMedia&&window.matchMedia("(pointer: coarse)").matches;
const doc=document;
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
const cursor=doc.createElement("div");cursor.id="crypy-custom-cursor";cursor.setAttribute("aria-hidden","true");doc.body.append(cursor);cursor.style.cssText="position:fixed;left:0;top:0;width:40px;height:40px;z-index:2147483001;pointer-events:none;will-change:transform;filter:drop-shadow(0 0 5px #00eaff) drop-shadow(0 0 12px #ff35d388)";doc.body.append(cursor);
function cursorCss(){if(touch||reduced){doc.documentElement.style.cursor="auto";doc.querySelectorAll("a,button,[role=button],input,select,textarea,label").forEach(el=>el.style.cursor="auto");cursor.hidden=true;return}const c=cursors[state.cursor]||cursors[0];const uri="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(c.svg);if(state.cursor===0){doc.documentElement.style.cursor="url('"+uri+"') 3 3, auto";doc.querySelectorAll("a,button,[role=button],input,select,textarea,label").forEach(el=>el.style.cursor="url('"+uri+"') 3 3, pointer");cursor.hidden=true}else{doc.documentElement.style.cursor="none";doc.querySelectorAll("a,button,[role=button],input,select,textarea,label").forEach(el=>el.style.cursor="none");cursor.hidden=false;cursor.innerHTML=c.svg}}
function setEnabled(on){state.enabled=!!on;persist();if(layer)layer.hidden=!state.enabled;toggle.textContent=state.enabled?"🐝 NANOBOTS: ON":"🐝 NANOBOTS: OFF";status.textContent=state.enabled?"Enxame ativo · mouse e touch":"Abelhas desligadas";if(state.enabled)start();else stop()}
doc.querySelectorAll("#crypy-enxame,.crypy-bee").forEach(function(legacy){legacy.setAttribute("aria-hidden","true");legacy.style.setProperty("display","none","important");});
const layer=doc.createElement("iframe");
layer.id="crypy-nanobee-layer";
layer.title="Enxame oficial BEE-IMUTAVEL";
layer.setAttribute("aria-hidden","true");
layer.tabIndex=-1;
layer.hidden=true;
layer.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;border:0;background:transparent;pointer-events:none;z-index:2147482500";
layer.addEventListener("load",function(){
 try{
  const frameDoc=layer.contentDocument;
  if(!frameDoc)throw new Error("documento oficial indisponível");
  const style=frameDoc.createElement("style");
  style.id="crypy-immutable-bee-embed-style";
  style.textContent="html,body{margin:0!important;padding:0!important;width:100%!important;height:100%!important;overflow:hidden!important;background:transparent!important}body>*{display:none!important}body>div[class*='pointer-events-none'][class*='fixed'][class*='inset-0'][class*='overflow-visible']{display:block!important;position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;overflow:visible!important;pointer-events:none!important;z-index:2147482500!important}";
  frameDoc.head.appendChild(style);
 }catch(error){
  window.__CRYPY_IMMUTABLE_BEE_ERROR__=String(error&&error.message||error);
  if(typeof status!=="undefined")status.textContent="Não foi possível iniciar a referência BEE-IMUTAVEL.";
 }
});
doc.body.append(layer);
layer.src="/web3.1/CRYPY-BEE/BEE-IMUTAVEL.html?embed=home";
const toggle=doc.createElement("button");toggle.id="crypy-nanobot-toggle";toggle.type="button";
const panel=doc.createElement("section");panel.id="crypy-nanobot-panel";panel.setAttribute("aria-label","Controle dos nanobots e cursores");
panel.innerHTML='<h3>🐝 ENXAME NANOBOT · COLMEIA</h3><p>Abelhas digitais acompanham o cursor. Desligue quando quiser.</p><div class="crypy-nanobot-row"><strong>Enxame de abelhas</strong><button id="crypy-bee-switch" type="button">LIGAR / DESLIGAR</button></div><div class="crypy-nanobot-row"><strong>12 cursores personalizados</strong><span id="crypy-cursor-current"></span></div><div class="crypy-cursor-grid" id="crypy-cursor-grid"></div><div id="crypy-nanobot-status" role="status"></div>';
doc.body.append(toggle,panel);
const status=panel.querySelector("#crypy-nanobot-status");
toggle.addEventListener("click",()=>panel.dataset.open=panel.dataset.open!=="true"?"true":"false");
panel.querySelector("#crypy-bee-switch").addEventListener("click",()=>setEnabled(!state.enabled));
const grid=panel.querySelector("#crypy-cursor-grid");
cursors.forEach((c,i)=>{const b=doc.createElement("button");b.type="button";b.className="crypy-cursor-choice";b.setAttribute("aria-pressed",String(state.cursor===i));b.setAttribute("aria-label","Selecionar cursor "+(i+1)+": "+c.name);const icon=doc.createElement("span");icon.className="crypy-cursor-preview";icon.innerHTML=c.svg;const label=doc.createElement("span");label.textContent=(i+1)+". "+c.name;b.append(icon,label);b.addEventListener("click",()=>{state.cursor=i;persist();cursorCss();panel.querySelector("#crypy-cursor-current").textContent=c.name;grid.querySelectorAll("button").forEach((el,j)=>el.setAttribute("aria-pressed",String(j===i)));status.textContent="Cursor "+(i+1)+"/12 selecionado"});grid.append(b)});
panel.querySelector("#crypy-cursor-current").textContent=cursors[state.cursor].name;
let pointer={x:innerWidth/2,y:innerHeight/2,seen:true,down:false},cursorTarget={x:innerWidth/2,y:innerHeight/2},cursorPos={x:innerWidth/2,y:innerHeight/2},cursorVel={x:0,y:0},raf=0,started=false,lastFrame=0,lastPointerAt=performance.now();
function forwardImmutablePointer(type,e){
 try{
  const w=layer.contentWindow;
  if(!w)return;
  const EventCtor=w.PointerEvent||w.MouseEvent;
  w.dispatchEvent(new EventCtor(type,{bubbles:true,cancelable:false,clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId||1,pointerType:e.pointerType||"mouse",buttons:e.buttons||0}));
 }catch(error){}
}
function onMove(e){if(!e)return;pointer.x=e.clientX;pointer.y=e.clientY;pointer.seen=true;lastPointerAt=performance.now();cursorTarget.x=e.clientX;cursorTarget.y=e.clientY;forwardImmutablePointer("pointermove",e)}
function onPress(e){onMove(e);pointer.down=true}
function onRelease(){pointer.down=false}
function tick(t){
 if(!state.enabled){raf=0;started=false;return}
 if(t-lastFrame<33){raf=requestAnimationFrame(tick);return}
 const dt=Math.min(2,(t-lastFrame)/33||1);lastFrame=t;
 if(state.cursor!==0&&!cursor.hidden){
  const dx=cursorTarget.x-cursorPos.x,dy=cursorTarget.y-cursorPos.y;
  cursorVel.x=(cursorVel.x+dx*.16)*.72;cursorVel.y=(cursorVel.y+dy*.16)*.72;
  cursorPos.x+=cursorVel.x;cursorPos.y+=cursorVel.y;
  cursor.style.transform="translate3d("+(cursorPos.x-2)+"px,"+(cursorPos.y-2)+"px,0) rotate("+Math.max(-22,Math.min(22,cursorVel.x*.7))+"deg)"
 }
 raf=requestAnimationFrame(tick)
}
function start(){if(started||!state.enabled)return;started=true;lastFrame=0;lastPointerAt=performance.now();raf=requestAnimationFrame(tick)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;started=false}
doc.addEventListener("pointermove",onMove,{passive:true});doc.addEventListener("pointerdown",onPress,{passive:true});doc.addEventListener("pointerup",onRelease,{passive:true});doc.addEventListener("pointercancel",onRelease,{passive:true});
doc.addEventListener("visibilitychange",()=>{if(doc.hidden)stop();else if(state.enabled)start()});
cursorCss();setEnabled(state.enabled);
if(reduced){toggle.title="Movimento reduzido: enxame visível com animação suave"}
})();