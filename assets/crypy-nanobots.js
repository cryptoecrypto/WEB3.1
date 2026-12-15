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
const layer=doc.createElement("div");layer.id="crypy-nanobee-layer";layer.setAttribute("aria-hidden","true");layer.hidden=true;
const beeProfiles=[
{name:"MEL",file:"bee1.jpeg"},{name:"VIVA",file:"bee2.jpeg"},{name:"LUA",file:"bee3.jpeg"},{name:"FLOR",file:"bee4.jpeg"},{name:"FAÍSCA",file:"bee5.jpeg"},{name:"ECO",file:"bee6.jpeg"},{name:"LIA",file:"bee7.jpeg"},{name:"BIT",file:"bee8.jpeg"},{name:"PRISMA",file:"bee9.jpeg"},{name:"NOVA",file:"bee10.jpeg"},{name:"AURA",file:"bee11.jpeg"},{name:"LUCY",file:"bee12.jpeg"},{name:"BABY",file:"bee13.jpeg"}
];
const bees=beeProfiles.map((p,i)=>{const el=doc.createElement("img");el.className="crypy-nanobee";el.alt="";el.title=p.name+" · LVL 0–∞";el.dataset.bee=p.name;el.src="https://raw.githubusercontent.com/cryptoecrypto/WEB3.1/main/assets-bee/"+p.file;el.decoding="async";el.draggable=false;el.onerror=function(){if(el.dataset.fallbackApplied==="true")return;el.dataset.fallbackApplied="true";const palette=["#FFC400","#FF6D00","#0D1B4C","#FF4FA3","#E60000","#00A651","#9B7ED9","#8A8A8A","#7B2FF7","#F4F0E8","#D4AF37","#C64BFF","#00E676"];const body=palette[i];const svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><ellipse cx='31' cy='34' rx='19' ry='13' fill='"+body+"' stroke='#151515' stroke-width='4'/><path d='M24 22v24M37 21v26' stroke='#151515' stroke-width='5'/><ellipse cx='22' cy='15' rx='11' ry='7' fill='#dffaff' fill-opacity='.82' stroke='#fff' stroke-width='2' transform='rotate(-25 22 15)'/><ellipse cx='43' cy='15' rx='11' ry='7' fill='#dffaff' fill-opacity='.82' stroke='#fff' stroke-width='2' transform='rotate(25 43 15)'/><circle cx='49' cy='31' r='2.5' fill='#111'/><path d='M14 33 5 28M14 39 5 44M30 46 27 57M39 45 44 55' stroke='#151515' stroke-width='3' stroke-linecap='round'/></svg>";el.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)};el.style.width=(i===12?8:i===11?7:6+(i%2))+"px";el.style.height="auto";el.style.maxWidth="8px";el.style.maxHeight="8px";layer.append(el);return{x:0,y:0,tx:0,ty:0,el,offset:i*1.13,speed:i===12?.11:i===11?.085:.035+(i%4)*.006,name:p.name}});
doc.body.append(layer);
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
function onMove(e){if(!e)return;pointer.x=e.clientX;pointer.y=e.clientY;pointer.seen=true;lastPointerAt=performance.now();cursorTarget.x=e.clientX;cursorTarget.y=e.clientY}
function onPress(e){onMove(e);pointer.down=true}
function onRelease(){pointer.down=false}
function chooseRoamTarget(b){const pad=24;b.roamX=pad+Math.random()*Math.max(1,innerWidth-pad*2);b.roamY=pad+Math.random()*Math.max(1,innerHeight-pad*2)}
const tokenNames=["BTC","ETH","USDT"];
const tokenColors={BTC:"#f7931a",ETH:"#8b9cff",USDT:"#26a17b"};
const originalBeeSources=bees.map(b=>b.el.src);
let cycleStartedAt=performance.now(),lastDesignAt=0,designIndex=-1;
const designs=["orbit","spiral","wave","diamond","star","infinity","heart","grid","flower","clover","lissajous","polygon","hexagon","rosette","vortex","concentric","sine","zigzag","double-orbit","butterfly","ribbon","radial","cross","fractal"];
function tokenSvg(symbol,color){const label=symbol==="USDT"?"₮":symbol==="BTC"?"₿":"◆";return "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><circle cx='32' cy='32' r='27' fill='#07120c' stroke='"+color+"' stroke-width='5'/><circle cx='32' cy='32' r='21' fill='"+color+"' opacity='.16'/><text x='32' y='41' text-anchor='middle' font-family='Arial,sans-serif' font-size='"+(symbol==="USDT"?30:36)+"' font-weight='900' fill='"+color+"'>"+label+"</text><text x='32' y='55' text-anchor='middle' font-family='Arial,sans-serif' font-size='7' font-weight='700' fill='#fff'>"+symbol+"</text></svg>"}
const tokenSources=bees.map((b,i)=>{const symbol=i<5?"BTC":i<9?"ETH":"USDT";const color=tokenColors[symbol];return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(tokenSvg(symbol,color))});
let showingTokens=false;
function setTokenMode(on){if(showingTokens===on)return;showingTokens=on;bees.forEach((b,i)=>{b.el.src=on?tokenSources[i]:originalBeeSources[i];b.el.style.objectFit="contain";b.el.style.width=on?"9px":"";b.el.style.height=on?"9px":"";b.el.style.maxWidth=on?"9px":"";b.el.style.maxHeight=on?"9px":"";b.el.dataset.token=on?(i<5?"BTC":i<9?"ETH":"USDT"):"";});layer.dataset.phase=on?"tokens":"bees"}
function shapePoint(shape,i,n,t){const a=(i/n)*Math.PI*2,u=i/(n-1||1),centerX=innerWidth*.5,centerY=innerHeight*.5,scale=Math.max(34,Math.min(innerWidth,innerHeight)*.22);let x=0,y=0;
if(shape==="orbit"){x=Math.cos(a+t*.0005)*scale;y=Math.sin(a+t*.0005)*scale*.62}
else if(shape==="spiral"){const r=scale*(.15+.85*i/Math.max(1,n-1));x=Math.cos(a*2+t*.0004)*r;y=Math.sin(a*2+t*.0004)*r*.7}
else if(shape==="wave"){x=(i/(n-1||1)-.5)*scale*2;y=Math.sin(i*.9+t*.002)*scale*.45}
else if(shape==="diamond"){const q=(i%4)/4,side=Math.floor(i/4);const p=side===0?[q,0]:side===1?[1,q]:side===2?[1-q,1]:[0,1-q];x=(p[0]-.5)*scale*2;y=(p[1]-.5)*scale*1.25}
else if(shape==="star"){const r=scale*(i%2?.48:1);x=Math.cos(a*2)*r;y=Math.sin(a*2)*r*.7}
else if(shape==="infinity"){const u=a;x=scale*.82*Math.cos(u)/(1+Math.sin(u)*Math.sin(u));y=scale*.48*Math.sin(u)*Math.cos(u)/(1+Math.sin(u)*Math.sin(u))}
else if(shape==="heart"){x=scale*.055*16*Math.pow(Math.sin(a),3);y=-scale*.055*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))}
else if(shape==="flower"){const r=scale*(.35+.65*Math.abs(Math.cos(a*6)));x=Math.cos(a)*r;y=Math.sin(a)*r*.7}
else if(shape==="clover"){const r=scale*.72*Math.cos(2*a);x=Math.cos(a)*r;y=Math.sin(a)*r*.7}
else if(shape==="lissajous"){x=scale*.9*Math.sin(a*3+t*.0003);y=scale*.62*Math.sin(a*4+t*.0002)}
else if(shape==="polygon"){const sides=5+Math.floor((t/1700)%5),q=(i/n)*sides,edge=Math.floor(q),f=q-edge;x=scale*(Math.cos((edge+f)*Math.PI*2/sides));y=scale*.68*Math.sin((edge+f)*Math.PI*2/sides)}
else if(shape==="hexagon"){const q=(i/n)*6,edge=Math.floor(q),f=q-edge,aa=(edge+f)*Math.PI/3;x=Math.cos(aa)*scale;y=Math.sin(aa)*scale*.72}
else if(shape==="rosette"){const r=scale*(.55+.4*Math.sin(a*7));x=Math.cos(a)*r;y=Math.sin(a)*r*.72}
else if(shape==="vortex"){const r=scale*(.12+.88*i/(n-1||1));x=Math.cos(a*3+t*.0005)*r;y=Math.sin(a*3+t*.0005)*r*.7}
else if(shape==="concentric"){const ring=i%4,r=scale*(.25+ring*.22),aa=Math.floor(i/4)*Math.PI*2/Math.ceil(n/4);x=Math.cos(aa)*r;y=Math.sin(aa)*r*.7}
else if(shape==="sine"){x=(u-.5)*scale*2;y=Math.sin(u*Math.PI*5+t*.001)*scale*.5}
else if(shape==="zigzag"){x=(u-.5)*scale*2;y=(i%2?1:-1)*scale*.42}
else if(shape==="double-orbit"){const r=i%2?scale*.85:scale*.42;x=Math.cos(a*2+t*.0004)*r;y=Math.sin(a*2+t*.0004)*r*.7}
else if(shape==="butterfly"){const r=scale*.55*(Math.exp(Math.cos(a))-2*Math.cos(4*a)-Math.pow(Math.sin(a/12),5));x=Math.sin(a)*r*.55;y=Math.cos(a)*r*.4}
else if(shape==="ribbon"){x=Math.cos(a*2+t*.0004)*scale*.9;y=Math.sin(a)*scale*.62}
else if(shape==="radial"){const r=i%2?scale:scale*.24;x=Math.cos(a)*r;y=Math.sin(a)*r*.7}
else if(shape==="cross"){const q=i%4;x=q<2?(i%2?scale:-scale)*.75:((i%2?1:-1)*scale*.75);y=q<2?((i%2?1:-1)*scale*.42):(i%2?scale*.42:-scale*.42)}
else if(shape==="fractal"){const r=scale*(.2+.8*((i*7)%n)/(n-1||1));x=Math.cos(a*5+t*.0002)*r;y=Math.sin(a*5+t*.0002)*r*.68}
else{x=((i%5)-2)*scale*.42;y=(Math.floor(i/5)-1)*scale*.55}
return{x:centerX+x,y:centerY+y}}
function tick(t){if(!state.enabled){raf=0;started=false;return}if(t-lastFrame<42){raf=requestAnimationFrame(tick);return}const dt=Math.min(2,(t-lastFrame)/42||1);lastFrame=t;
if(state.cursor!==0&&!cursor.hidden){const dx=cursorTarget.x-cursorPos.x,dy=cursorTarget.y-cursorPos.y;cursorVel.x=(cursorVel.x+dx*.16)*.72;cursorVel.y=(cursorVel.y+dy*.16)*.72;cursorPos.x+=cursorVel.x;cursorPos.y+=cursorVel.y;cursor.style.transform="translate3d("+(cursorPos.x-2)+"px,"+(cursorPos.y-2)+"px,0) rotate("+Math.max(-22,Math.min(22,cursorVel.x*.7))+"deg)"}
const elapsed=(t-cycleStartedAt)%40000;const phase=elapsed<5000?"flight":elapsed<35000?"design":"tokens";setTokenMode(phase==="tokens");if(!tick.lastRGB||t-tick.lastRGB>520){tick.lastRGB=t;bees.forEach(b=>{const r=Math.floor(Math.random()*256),g=Math.floor(Math.random()*256),bl=Math.floor(Math.random()*256);b.el.style.setProperty("--crypy-rgb-color","rgb("+r+" "+g+" "+bl+")")})}
if(phase==="design"&&t-lastDesignAt>3600){designIndex=(designIndex+1+Math.floor(Math.random()*designs.length))%designs.length;lastDesignAt=t}
if(phase==="flight"){bees.forEach((b,i)=>{if(!b.roamUntil||t>b.roamUntil){chooseRoamTarget(b);b.roamUntil=t+650+Math.random()*1450}const angle=t*.001*(.75+i*.055)+b.offset;b.tx=b.roamX+Math.cos(angle)*12;b.ty=b.roamY+Math.sin(angle*1.2)*10;b.x+=(b.tx-b.x)*Math.min(.22,b.speed*dt);b.y+=(b.ty-b.y)*Math.min(.22,b.speed*dt);b.el.style.transform="translate3d("+b.x+"px,"+b.y+"px,0) rotate("+(Math.sin(angle)*22)+"deg)"})}
else if(phase==="design"){const shape=designs[Math.max(0,designIndex)];bees.forEach((b,i)=>{const p=shapePoint(shape,i,bees.length,t);b.x+=(p.x-b.x)*Math.min(.18,.075*dt);b.y+=(p.y-b.y)*Math.min(.18,.075*dt);b.el.style.transform="translate3d("+b.x+"px,"+b.y+"px,0) rotate("+Math.sin(t*.001+i)*12+"deg)"})}
else{bees.forEach((b,i)=>{const angle=(i/bees.length)*Math.PI*2+t*.00035;const radius=26+(i%4)*5;const x=innerWidth*.5+Math.cos(angle)*radius,y=innerHeight*.5+Math.sin(angle)*radius*.7;b.x+=(x-b.x)*.12;b.y+=(y-b.y)*.12;b.el.style.transform="translate3d("+b.x+"px,"+b.y+"px,0) rotate(0deg)"})}
raf=requestAnimationFrame(tick)}
function start(){if(started||!state.enabled)return;started=true;lastFrame=0;cycleStartedAt=performance.now();lastDesignAt=0;designIndex=-1;setTokenMode(false);lastPointerAt=performance.now();if(!pointer.seen){pointer.x=innerWidth*.5;pointer.y=innerHeight*.5;pointer.seen=true}bees.forEach(b=>{b.x=pointer.x;b.y=pointer.y;b.tx=pointer.x;b.ty=pointer.y;b.roamX=NaN;b.roamY=NaN;b.roamUntil=0});raf=requestAnimationFrame(tick)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;started=false;setTokenMode(false)}
doc.addEventListener("pointermove",onMove,{passive:true});doc.addEventListener("pointerdown",onPress,{passive:true});doc.addEventListener("pointerup",onRelease,{passive:true});doc.addEventListener("pointercancel",onRelease,{passive:true});
doc.addEventListener("visibilitychange",()=>{if(doc.hidden)stop();else if(state.enabled)start()});
cursorCss();setEnabled(state.enabled);
if(reduced){toggle.title="Movimento reduzido: enxame visível com animação suave"}
})();