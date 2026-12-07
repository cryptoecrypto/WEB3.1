(function(){
"use strict";
if(window.__CRYPY_NANOBOTS_V1__)return;window.__CRYPY_NANOBOTS_V1__=true;
const KEY="crypy.web31.nanobots.v1";
const cursors=[
{name:"Nanobot",icon:"🐝",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M4 2L27 17 17 19 13 29Z" fill="#a8ff60" stroke="#07120c" stroke-width="2"/></svg>'},
{name:"Mira laser",icon:"✛",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M16 1V31M1 16H31" stroke="#00f5ff" stroke-width="3"/><circle cx="16" cy="16" r="5" fill="#ff35d3" stroke="#fff" stroke-width="1.5"/></svg>'},
{name:"Crypto",icon:"₿",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#f7931a" stroke="#fff" stroke-width="1.5"/><text x="16" y="22" text-anchor="middle" font-size="18" font-weight="bold" fill="#fff">₿</text></svg>'},
{name:"Diamante",icon:"◆",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M16 2L29 12 16 30 3 12Z" fill="#65eaff" stroke="#07516a" stroke-width="2"/><path d="M3 12H29M10 12L16 30 22 12" fill="none" stroke="#fff" stroke-width="1.5"/></svg>'},
{name:"Matriz",icon:"▣",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M4 4H28V28H4Z" fill="#031006" stroke="#39ff14" stroke-width="2"/><path d="M10 8V24M16 8V24M22 8V24" stroke="#39ff14" stroke-width="2"/><circle cx="16" cy="16" r="3" fill="#d8ffe1"/></svg>'},
{name:"Espada",icon:"⚔",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M27 3L19 24 15 20Z" fill="#e8f5ff" stroke="#3974a4" stroke-width="1.5"/><path d="M7 25L20 12M5 21L11 27" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/></svg>'},
{name:"Fogo",icon:"🔥",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M17 2C19 10 9 12 12 20 7 18 8 13 8 13 1 25 10 31 17 29 29 26 29 14 20 6 21 13 17 14 17 2Z" fill="#ff7a18" stroke="#ffd166" stroke-width="1.5"/><path d="M17 18C22 23 17 28 14 27 10 25 14 20 17 18Z" fill="#fff2a6"/></svg>'},
{name:"Gelo",icon:"❄",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g stroke="#8be9fd" stroke-width="2.4" stroke-linecap="round"><path d="M16 2V30M4 9L28 23M4 23L28 9"/><path d="M11 5L16 10 21 5M11 27L16 22 21 27M4 16L10 16M22 16H28"/></g></svg>'},
{name:"Ouro",icon:"★",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M16 2L20 12 30 13 22 20 24 30 16 25 8 30 10 20 2 13 12 12Z" fill="#f4c45e" stroke="#fff0a6" stroke-width="1.5"/></svg>'},
{name:"Alvo",icon:"◎",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#07121b" stroke="#22d3ee" stroke-width="2"/><circle cx="16" cy="16" r="7" fill="none" stroke="#22d3ee" stroke-width="2"/><circle cx="16" cy="16" r="2.5" fill="#ff35d3"/></svg>'},
{name:"Pixel",icon:"▦",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M3 3H13V13H3ZM16 3H26V13H16ZM3 16H13V26H3ZM16 16H26V26H16Z" fill="#b8ff3b" stroke="#07120c" stroke-width="1.5"/><path d="M26 26H30V30H26Z" fill="#ff35d3"/></svg>'},
{name:"Portal",icon:"◉",svg:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#29104a" stroke="#c084fc" stroke-width="2"/><ellipse cx="16" cy="16" rx="6" ry="13" fill="none" stroke="#fb71ff" stroke-width="2"/><circle cx="16" cy="16" r="3" fill="#fff"/></svg>'}
];
let state={enabled:true,cursor:0};
try{state={...state,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){}
const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch=window.matchMedia&&window.matchMedia("(pointer: coarse)").matches;
const doc=document;
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function cursorCss(){const c=cursors[state.cursor]||cursors[0];const uri="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(c.svg);doc.documentElement.style.cursor="url('"+uri+"') 3 3, auto";doc.querySelectorAll("a,button,[role=button],input,select,textarea,label").forEach(el=>el.style.cursor="url('"+uri+"') 3 3, pointer")}
function setEnabled(on){state.enabled=!!on;persist();if(layer)layer.hidden=!state.enabled||touch||reduced;toggle.textContent=state.enabled?"🐝 NANOBOTS: ON":"🐝 NANOBOTS: OFF";status.textContent=state.enabled?"Enxame ativo · movimento suave":"Abelhas desligadas";if(state.enabled&&!touch&&!reduced)start();else stop()}
const layer=doc.createElement("div");layer.id="crypy-nanobee-layer";layer.setAttribute("aria-hidden","true");layer.hidden=true;
const beeSvg='<svg viewBox="0 0 40 40" aria-hidden="true"><g class="wing w1"><ellipse cx="12" cy="12" rx="6" ry="9" fill="#b9f9ff" fill-opacity=".8" stroke="#eaffff" stroke-width="1"/></g><g class="wing w2"><ellipse cx="26" cy="12" rx="6" ry="9" fill="#b9f9ff" fill-opacity=".8" stroke="#eaffff" stroke-width="1"/></g><g class="bee-core"><ellipse cx="20" cy="22" rx="12" ry="8" fill="#ffd83d" stroke="#382b08" stroke-width="1.5"/><path d="M15 15L15 29M21 14L21 30M27 16L27 28" stroke="#30270a" stroke-width="3"/><circle cx="31" cy="20" r="1.5" fill="#111"/><path d="M8 21L3 18M8 24L3 27" stroke="#d9ff9a" stroke-width="1.5" stroke-linecap="round"/></g><path d="M17 29L15 34M24 29L26 34" stroke="#f4c45e" stroke-width="1.4" stroke-linecap="round"/></svg>';
const bees=Array.from({length:5},(_,i)=>{const el=doc.createElement("div");el.className="crypy-nanobee";el.style.width=(i===0?40:26+(i%3)*3)+"px";el.innerHTML=beeSvg;layer.append(el);return{x:0,y:0,tx:0,ty:0,el,offset:i*1.25,speed:.035+i*.008}});
doc.body.append(layer);
const toggle=doc.createElement("button");toggle.id="crypy-nanobot-toggle";toggle.type="button";
const panel=doc.createElement("section");panel.id="crypy-nanobot-panel";panel.setAttribute("aria-label","Controle dos nanobots e cursores");
panel.innerHTML='<h3>🐝 ENXAME NANOBOT · COLMEIA</h3><p>Abelhas digitais acompanham o cursor. Desligue quando quiser.</p><div class="crypy-nanobot-row"><strong>Enxame de abelhas</strong><button id="crypy-bee-switch" type="button">LIGAR / DESLIGAR</button></div><div class="crypy-nanobot-row"><strong>12 cursores personalizados</strong><span id="crypy-cursor-current"></span></div><div class="crypy-cursor-grid" id="crypy-cursor-grid"></div><div id="crypy-nanobot-status" role="status"></div>';
doc.body.append(toggle,panel);
const status=panel.querySelector("#crypy-nanobot-status");
toggle.addEventListener("click",()=>panel.dataset.open=panel.dataset.open!=="true"?"true":"false");
panel.querySelector("#crypy-bee-switch").addEventListener("click",()=>setEnabled(!state.enabled));
const grid=panel.querySelector("#crypy-cursor-grid");
cursors.forEach((c,i)=>{const b=doc.createElement("button");b.type="button";b.className="crypy-cursor-choice";b.setAttribute("aria-pressed",String(state.cursor===i));const icon=doc.createElement("span");icon.textContent=c.icon;const label=doc.createElement("span");label.textContent=(i+1)+". "+c.name;b.append(icon,label);b.addEventListener("click",()=>{state.cursor=i;persist();cursorCss();panel.querySelector("#crypy-cursor-current").textContent=c.name;grid.querySelectorAll("button").forEach((el,j)=>el.setAttribute("aria-pressed",String(j===i)));status.textContent="Cursor "+(i+1)+"/12 selecionado"});grid.append(b)});
panel.querySelector("#crypy-cursor-current").textContent=cursors[state.cursor].name;
let pointer={x:innerWidth/2,y:innerHeight/2,seen:false},raf=0,started=false;
function onMove(e){pointer.x=e.clientX;pointer.y=e.clientY;pointer.seen=true}
function tick(t){if(!state.enabled||touch||reduced){raf=0;started=false;return}if(pointer.seen){bees.forEach((b,i)=>{const angle=t*.001*(.7+i*.09)+b.offset;const radius=i===0?0:20+i*9;b.tx=pointer.x+Math.cos(angle)*radius-(i===0?0:12);b.ty=pointer.y+Math.sin(angle*1.17)*radius*.62-(i===0?0:12);b.x+=(b.tx-b.x)*b.speed;b.y+=(b.ty-b.y)*b.speed;b.el.style.transform="translate3d("+b.x+"px,"+b.y+"px,0) rotate("+(Math.sin(angle)*16)+"deg)"})}raf=requestAnimationFrame(tick)}
function start(){if(started||touch||reduced||!state.enabled)return;started=true;if(!pointer.seen){pointer.x=innerWidth*.5;pointer.y=innerHeight*.5;pointer.seen=true}bees.forEach(b=>{b.x=pointer.x;b.y=pointer.y;b.tx=pointer.x;b.ty=pointer.y});raf=requestAnimationFrame(tick)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;started=false}
doc.addEventListener("pointermove",onMove,{passive:true});doc.addEventListener("pointerdown",onMove,{passive:true});
doc.addEventListener("visibilitychange",()=>{if(doc.hidden)stop();else if(state.enabled)start()});
cursorCss();setEnabled(state.enabled);
if(touch||reduced){layer.hidden=true;toggle.title="Efeitos de abelhas pausados neste dispositivo para preservar acessibilidade e desempenho"}
})();