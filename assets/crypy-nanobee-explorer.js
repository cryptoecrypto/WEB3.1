/* CRYPY WEB3.1 · NANOBEE FLIGHT + READ-ONLY EXPLORER
 * Walks only uppercase-initial folders from the generated manifest.
 * Reads HTML metadata/headings/links; never executes fetched markup.
 * Findings are delivered to the local Colmeia inbox (no server upload).
 */
(()=>{"use strict";
if(window.__CRYPY_NANOBEE_EXPLORER_V1__)return;
window.__CRYPY_NANOBEE_EXPLORER_V1__=true;
const NAMES=["MEL","VIVA","LUA","FLOR","FAÍSCA","ECO","LIA","BIT","PRISMA","NOVA","AURA","LUCY","BABY"];
const MANIFEST="/assets/crypy-nanobee-exploration.v1.json";
const STORE="crypy.web31.hive.exploration.v1";
const MAX_FILE=180000,MAX_TOTAL=18000000,MAX_ITEMS=400;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse=matchMedia("(pointer: coarse)").matches;
const root=document.createElement("div");root.id="crypy-flight-mission";root.setAttribute("aria-label","Exploração da Colmeia");
const style=document.createElement("style");style.textContent=`
#crypy-nanobee-layer{display:none!important}\n#crypy-flight-mission{position:fixed;inset:0;z-index:2147482000;pointer-events:none;overflow:hidden}
.crypy-scout{position:absolute;left:0;top:0;width:36px;height:36px;display:grid;place-items:center;will-change:transform;filter:drop-shadow(0 0 8px #7dff9c);font-size:25px}
.crypy-scout:after{content:attr(data-name);position:absolute;top:29px;left:50%;transform:translateX(-50%);font:800 8px/1.2 system-ui;color:#caffd9;background:#06150de8;border:1px solid #35db78;border-radius:6px;padding:3px 5px;white-space:nowrap}
#crypy-scout-panel{position:fixed;right:12px;bottom:12px;z-index:2147482500;pointer-events:auto;width:min(310px,calc(100vw - 24px));max-height:42vh;overflow:auto;background:#06130df2;color:#d8ffe5;border:1px solid #2d9957;border-radius:13px;padding:10px;font:11px/1.45 system-ui;box-shadow:0 8px 32px #0009;backdrop-filter:blur(12px)}
#crypy-scout-panel strong{color:#7dff9c;letter-spacing:.06em}
#crypy-scout-panel button{background:#123a25;color:#d8ffe5;border:1px solid #36b86b;border-radius:7px;padding:6px 9px;font-weight:800}
#crypy-scout-panel .scout-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
#crypy-scout-progress{height:5px;background:#183324;border-radius:9px;overflow:hidden;margin:7px 0}
#crypy-scout-progress span{display:block;height:100%;width:0;background:#62ff9c;transition:width .2s}
#crypy-scout-log{max-height:88px;overflow:auto;color:#a8d8b7}
@media(prefers-reduced-motion:reduce){.crypy-scout{transition:none}}
`;document.head.append(style);document.body.append(root);
const panel=document.createElement("section");panel.id="crypy-scout-panel";panel.innerHTML='<div class="scout-head"><strong>COLMEIA · MISSÃO EXPLORADORA</strong><button type="button" id="scout-toggle">INICIAR</button></div><div id="crypy-scout-summary">Preparando mapa de pastas…</div><div id="crypy-scout-progress"><span></span></div><div id="crypy-scout-log" aria-live="polite">13 abelhas · leitura segura · sem alterações</div>';
document.body.append(panel);
const summary=panel.querySelector("#crypy-scout-summary"),log=panel.querySelector("#crypy-scout-log"),bar=panel.querySelector("#crypy-scout-progress span"),button=panel.querySelector("button");
let manifest=null,running=false,stopRequested=false,missionId=0,totalBytes=0,done=0,failed=0,queue=[],workers=[],pointer={x:innerWidth/2,y:innerHeight/2},lastPointer=0;
const sprites=NAMES.map((name,i)=>{const el=document.createElement("div");el.className="crypy-scout";el.textContent="🐝";el.dataset.name=name;root.append(el);return{name,el,x:innerWidth*(.12+(i%5)*.18),y:innerHeight*(.18+Math.floor(i/5)*.2),targetX:0,targetY:0,phase:i*.71,folder:""}});
function say(s){log.textContent=s;}
function update(){const total=manifest?manifest.folders.reduce((n,f)=>n+f.files.length,0):0;summary.textContent=running?"Varredura "+done+"/"+total+" · "+failed+" falhas · "+Math.round(totalBytes/1024)+" KB lidos":manifest?manifest.folders.length+" pastas · "+total+" HTML elegíveis · "+done+" analisados":"Mapa indisponível";bar.style.width=(total?Math.min(100,done/total*100):0)+"%";}
function store(item){let data=[];try{data=JSON.parse(localStorage.getItem(STORE)||"[]");data.push(item);localStorage.setItem(STORE,JSON.stringify(data.slice(-MAX_ITEMS)));}catch(e){say("Caixa local cheia ou indisponível; mantendo descoberta apenas nesta sessão.");}window.CRYPY_HIVE_INBOX=window.CRYPY_HIVE_INBOX||[];window.CRYPY_HIVE_INBOX.push(item);if(window.CRYPY_HIVE_INBOX.length>MAX_ITEMS)window.CRYPY_HIVE_INBOX.shift();window.dispatchEvent(new CustomEvent("crypy:hive:discovery",{detail:item}));}
function extract(html,path){const doc=new DOMParser().parseFromString(html,"text/html");const title=(doc.querySelector("title")?.textContent||"").trim().slice(0,180);const description=(doc.querySelector('meta[name="description"]')?.content||doc.querySelector('meta[property="og:description"]')?.content||"").trim().slice(0,360);const headings=[...doc.querySelectorAll("h1,h2,h3")].slice(0,12).map(x=>x.textContent.trim().replace(/\s+/g," ").slice(0,100)).filter(Boolean);const links=[...doc.querySelectorAll("a[href]")].slice(0,40).map(a=>({text:a.textContent.trim().replace(/\s+/g," ").slice(0,90),href:a.getAttribute("href")})).filter(x=>x.href);return{path,title,description,headings,links,scannedAt:new Date().toISOString(),bytes:html.length};}
async function scan(file,bee,folder){if(stopRequested)return;let response;try{response=await fetch("/"+file.path,{credentials:"same-origin",cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);const text=await response.text();if(text.length>MAX_FILE)throw Error("limite de tamanho");if(totalBytes+text.length>MAX_TOTAL)throw Error("orçamento total atingido");totalBytes+=text.length;const item={bee,folder:folder.path,...extract(text,file.path),sourceSha:file.sha};store(item);done++;say(bee+" encontrou "+file.path);}catch(e){failed++;done++;say(bee+" · "+file.path+" · "+String(e.message||e));}}
function assign(){const files=[];manifest.folders.forEach(folder=>folder.files.forEach(file=>files.push({folder,file})));files.sort((a,b)=>a.folder.path.localeCompare(b.folder.path)||a.file.path.localeCompare(b.file.path));return NAMES.map((name,i)=>({name,jobs:files.filter((_,n)=>n%NAMES.length===i)}));}
function animate(){if(!running)return;const now=performance.now();sprites.forEach((b,i)=>{const active=workers[i];const job=active?.jobs?.[active.index];if(job){const hash=job.folder.path.length*19+job.file.path.length*7;b.targetX=24+(hash*37)%Math.max(100,innerWidth-70);b.targetY=70+(hash*53)%Math.max(100,innerHeight-150);b.folder=job.folder.path;}else{b.targetX=innerWidth*.5+Math.cos(now*.0004+b.phase)*innerWidth*.28;b.targetY=innerHeight*.5+Math.sin(now*.0005+b.phase)*innerHeight*.25;}const dx=b.targetX-b.x,dy=b.targetY-b.y;b.x+=dx*(reduced?.035:.045);b.y+=dy*(reduced?.035:.045);if(now-lastPointer<1800){b.x+=(pointer.x-b.x)*.002;b.y+=(pointer.y-b.y)*.002;}b.el.style.transform="translate3d("+b.x+"px,"+b.y+"px,0) rotate("+Math.atan2(dy,dx)*18/Math.PI+"deg)";b.el.title=b.name+" · "+(b.folder||"retorno à Colmeia");});requestAnimationFrame(animate);}
async function work(worker,index,runId){for(let n=0;n<worker.jobs.length&&!stopRequested&&runId===missionId;n++){const job=worker.jobs[n];worker.index=n;sprites[index].folder=job.folder.path;await scan(job.file,worker.name,job.folder);if(runId!==missionId)return;update();await new Promise(r=>setTimeout(r,180));if(totalBytes>=MAX_TOTAL){stopRequested=true;break;}}}
async function start(){if(running)return;button.disabled=true;try{if(!manifest){const r=await fetch(MANIFEST,{cache:"no-store"});if(!r.ok)throw Error("manifesto HTTP "+r.status);manifest=await r.json();if(manifest.schema!=="crypy-nanobee-exploration-v1")throw Error("manifesto incompatível");}queue=assign();workers=queue.map(w=>({...w,index:-1}));running=true;stopRequested=false;const runId=++missionId;button.textContent="PAUSAR";update();animate();say("13 rotas distribuídas · iniciando leitura sequencial");await Promise.all(workers.map((w,i)=>work(w,i,runId)));if(runId!==missionId)return;running=false;button.disabled=false;button.textContent="REINICIAR";update();say("Missão encerrada · "+done+" itens processados · "+failed+" falhas · resultados enviados à caixa local da Colmeia");window.dispatchEvent(new CustomEvent("crypy:hive:mission-complete",{detail:{done,failed,totalBytes}}));}catch(e){running=false;button.disabled=false;button.textContent="TENTAR NOVAMENTE";say("Falha de preparação: "+String(e.message||e));}}
function pause(){stopRequested=true;missionId++;running=false;button.textContent="CONTINUAR";button.disabled=false;say("Missão pausada · resultados parciais preservados na caixa local");}
button.addEventListener("click",()=>{if(running)pause();else start();});
document.addEventListener("pointermove",e=>{pointer={x:e.clientX,y:e.clientY};lastPointer=performance.now();},{passive:true});
document.addEventListener("touchmove",e=>{const p=e.touches&&e.touches[0];if(p){pointer={x:p.clientX,y:p.clientY};lastPointer=performance.now();}},{passive:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&running)pause();});
update();
})();