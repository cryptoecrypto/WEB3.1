/* WEB COLMEIA: progresso de voo no mesmo navegador, sem dados identificáveis. */
(() => {
 if(window.CRYPY_BEE_PROGRESS)return;
 const KEY='crypy-bee-progresso-v1',EVENT='crypy:bee-progress';
 const bees=Object.freeze(['MEL','VIVA','LUA','FLOR','FAÍSCA','ECO','LIA','BIT','PRISMA','NOVA','AURA','LUCY','BABY']);
 const number=new Intl.NumberFormat('pt-BR');
 const blank=()=>bees.map(()=>({moves:0n,xp:0n}));
 const val=v=>typeof v==='string'&&/^\d+$/.test(v)?BigInt(v):0n;
 let active=blank(),saved=blank(),localOnly=false,listeners=new Set(),debounce,timer,pending=0;
 function read(){
  const r=JSON.parse(localStorage.getItem(KEY)||'[]');
  return bees.map((_,i)=>({moves:val(r?.[i]?.[0]),xp:val(r?.[i]?.[1])}));
 }
 try{saved=read()}catch{localOnly=true}
 function snapshot(){
  return bees.map((name,i)=>{
   const xp=saved[i].xp+active[i].xp,moves=saved[i].moves+active[i].moves; 
   return {name,moves,xp,level:xp/100n,toNext:100n-xp%100n}
  });
 }
 function notify(){
  for(const listener of listeners)listener();
  window.dispatchEvent(new CustomEvent(EVENT));
 }
 function renderLater(){
  if(debounce)return;
  debounce=setTimeout(()=>{debounce=0;notify()},250)
 }
 function persist(){
  if(!active.some(x=>x.moves>0n))return;
  if(localOnly){for(const [i,x] of active.entries()){saved[i].moves+=x.moves;saved[i].xp+=x.xp}active=blank();renderLater();return}
  try{
   const r=read();
   for(const [i,x] of active.entries()){r[i].moves+=x.moves;r[i].xp+=x.xp}
   localStorage.setItem(KEY,JSON.stringify(r.map(x=>[String(x.moves),String(x.xp)])));saved=r;active=blank();
  }catch{localOnly=true;persist();return}
  renderLater()
 }
 function flush(){
  clearTimeout(timer);timer=0;
  if(!localOnly&&navigator.locks?.request){
   navigator.locks.request(KEY,persist).catch(()=>persist());
  }else persist()
 }
 function recordMotion(){pending++}
 function sample(px,py,xs,ys){
  if(!pending||!Number.isFinite(px+py)||!bees.every((_,i)=>Number.isFinite(xs[i]+ys[i])))return;
  const n=BigInt(pending);pending=0;
  for(let i=0;i<bees.length;i++){
   const distance=Math.hypot(px-xs[i],py-ys[i]);
   active[i].moves+=n;
   active[i].xp+=n*BigInt(distance<=3?3:distance<=8?2:1)
  }
  if(!timer)timer=setTimeout(flush,1000);
  renderLater()
 }
 window.addEventListener('storage',e=>{
  if(!localOnly&&(e.key===KEY||e.key===null)){try{saved=read();renderLater()}catch{}}
 });
 window.addEventListener('pagehide',persist);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()});
 function node(tag,text){
  const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x
 }
 function mount(target){
  if(!target||target.dataset.beeProgressMounted)return;
  target.dataset.beeProgressMounted='1';
  const note=node('p');
  const table=node('table');table.style.cssText='width:100%;max-width:100%;border-collapse:collapse;font:inherit;font-size:.85em';table.setAttribute('aria-label','Níveis de voo das 13 abelhas');
  const body=table.createTBody(),head=table.createTHead().insertRow();
  for(const label of ['Abelha','Nível','XP','Movimentos']){const cell=node('th',label);cell.scope='col';cell.style.cssText='text-align:left;padding:4px';head.append(cell);}
  const rows=bees.map(name=>{
   const row=body.insertRow();for(const item of [name,'0','0','0']){const cell=row.insertCell();cell.style.cssText='text-align:left;padding:4px;border-bottom:1px solid #71717155;overflow-wrap:anywhere';cell.textContent=item}
   return row
  });
  target.append(note,table);
  const refresh=()=>{
   note.textContent=(localOnly?'Memória desta sessão.':'Memória deste navegador. Seleção e pontuação não usam identidade.')+' A cada 100 XP, +1 nível.';
   for(const [i,bee] of snapshot().entries())for(const [j,amount] of [bee.level,bee.xp,bee.moves].entries())rows[i].cells[j+1].textContent=number.format(amount)
  };
  listeners.add(refresh);refresh()
 }
 function dock(){
  const x=node('details');
  x.id='crypy-voo-niveis';x.style.cssText='position:fixed;right:12px;bottom:12px;max-height:70dvh;width:min(28rem,calc(100% - 24px));overflow:auto;box-sizing:border-box;z-index:99999;background:#0c1930;color:#f5fbff;border:1px solid #48a9ff;border-radius:9px;padding:8px;font:14px/1.45 system-ui,sans-serif';
  const label=node('summary','BEE · NÍVEIS DE VOO');
  label.style.cssText='font-weight:700;cursor:pointer';x.append(label);
  const panel=node('div');x.append(panel);document.body.append(x);
  x.addEventListener('toggle',()=>{if(x.open)mount(panel)});
 }
 window.CRYPY_BEE_PROGRESS=Object.freeze({snapshot,recordMotion,sample,mount,format:v=>number.format(v)});
 if(document.currentScript?.hasAttribute('data-dock')){
   if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dock,{once:true});else dock();
 }
})();
