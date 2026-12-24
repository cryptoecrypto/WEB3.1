/* WEB COLMEIA: progresso de voo local + evolução global sincronizada.
   Delta real medido (movimentos/XP) sobe anônimo pro backend da colmeia;
   sem identidade, sem posição do cursor. Offline = fila local nomeada. */
(() => {
 if(window.CRYPY_BEE_PROGRESS)return;
 const KEY='crypy-bee-progresso-v1',QUEUE='crypy-bee-progresso-fila-v1',EVENT='crypy:bee-progress';
 const API='https://crypy-baby-reserve.onrender.com/api/hive/evolution'; /* backend principal; conversa do BABY soma XP na linha BABY */
 const bees=Object.freeze(['MEL','VIVA','LUA','FLOR','FAÍSCA','ECO','LIA','BIT','PRISMA','NOVA','AURA','LUCY','BABY']);
 const number=new Intl.NumberFormat('pt-BR');
 const blank=()=>bees.map(()=>({moves:0n,xp:0n}));
 const val=v=>typeof v==='string'&&/^\d+$/.test(v)?BigInt(v):0n;
 let active=blank(),saved=blank(),localOnly=false,listeners=new Set(),debounce,timer,pending=0,global=null,syncState='global: ainda não consultado',syncing=false,retryMs=5000,retryTimer=0,lastBeat=0;
 function read(){
  const r=JSON.parse(localStorage.getItem(KEY)||'[]');
  return bees.map((_,i)=>({moves:val(r?.[i]?.[0]),xp:val(r?.[i]?.[1])}));
 }
 function readQueue(){
  try{const r=JSON.parse(localStorage.getItem(QUEUE)||'[]');
   return bees.map((_,i)=>({moves:val(r?.[i]?.[0]),xp:val(r?.[i]?.[1])}))}catch{return blank()}
 }
 function writeQueue(q){try{localStorage.setItem(QUEUE,JSON.stringify(q.map(x=>[String(x.moves),String(x.xp)])))}catch{}}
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
  const q=readQueue();for(const [i,x] of active.entries()){q[i].moves+=x.moves;q[i].xp+=x.xp}writeQueue(q);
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
 async function syncGlobal(){
  if(syncing)return;syncing=true;
  try{
   const q=readQueue();
   if(q.some(x=>x.moves>0n)){
    const delta=q.map(x=>[Number(x.moves>10000n?10000n:x.moves),0]);
    for(const [i,x] of q.entries()){const m=BigInt(delta[i][0]);delta[i][1]=Number(x.xp*m/(x.moves||1n));if(delta[i][1]<delta[i][0])delta[i][1]=delta[i][0];if(delta[i][1]>delta[i][0]*3)delta[i][1]=delta[i][0]*3}
    const key=(crypto.randomUUID?crypto.randomUUID():'sync-'+Date.now()+'-'+Math.random());
    const r=await fetch(API+'/sync',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({source:'home-swarm',delta,syncKey:key})});
    if(!r.ok)throw new Error('HTTP '+r.status);
    global=await r.json();
    for(const [i,x] of q.entries()){x.moves-=BigInt(delta[i][0]);x.xp-=BigInt(delta[i][1]);if(x.moves<0n)x.moves=0n;if(x.xp<0n)x.xp=0n}
    writeQueue(q);syncState='global sincronizado · '+new Date().toLocaleTimeString('pt-BR');
   }else{
    const r=await fetch(API);if(!r.ok)throw new Error('HTTP '+r.status);
    global=await r.json();syncState='global consultado · '+new Date().toLocaleTimeString('pt-BR');
   }
  }catch(e){syncState='global offline ('+(e.message||'sem rede')+') — fila local preservada, reconectando';scheduleRetry()}
  syncing=false;renderLater();
 }
 function scheduleRetry(){if(retryTimer)return;retryTimer=setTimeout(()=>{retryTimer=0;retryMs=Math.min(retryMs*2,60000);heartbeat();syncGlobal()},retryMs)}
 async function heartbeat(){
  if(Date.now()-lastBeat<45000)return;lastBeat=Date.now();
  try{
   const r=await fetch(API+'/heartbeat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({source:'home-swarm'})});
   if(!r.ok)throw new Error('HTTP '+r.status);
   global=await r.json();retryMs=5000;
   if(!syncState.includes('sincronizado'))syncState='sinal vivo · '+new Date().toLocaleTimeString('pt-BR');
  }catch(e){lastBeat=0;syncState='sinal perdido ('+(e.message||'sem rede')+') — reconectando';scheduleRetry()}
  renderLater();
 }
 // Toque/mouse reais contam movimento medido (1 XP/movimento, mínimo da regra)
 // quando o enxame da página não chama sample(); sem inventar XP parado.
 let motionTimer=0,lastMotionAt=0;
 function realMotion(){
  const now=Date.now();if(now-lastMotionAt<120)return;lastMotionAt=now;pending++;
  if(motionTimer)return;
  motionTimer=setTimeout(()=>{motionTimer=0;
   if(!pending)return;const n=BigInt(pending);pending=0;
   for(let i=0;i<bees.length;i++){active[i].moves+=n;active[i].xp+=n}
   if(!timer)timer=setTimeout(flush,1000);renderLater();
  },2000);
 }
 window.addEventListener('pointermove',realMotion,{passive:true});
 window.addEventListener('touchmove',realMotion,{passive:true});
 window.addEventListener('online',()=>{lastBeat=0;heartbeat();syncGlobal()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastBeat=0;heartbeat();syncGlobal()}});
 setInterval(()=>{heartbeat()},60000);
 // Isolamento por usuário: dono do aparelho + mescla só com o servidor dele.
 function mergeRemote(rows,owner){
  try{
   const tag=localStorage.getItem(KEY+'-owner')||'';
   if(owner&&tag&&tag!==owner){saved=blank();active=blank();writeQueue(blank());localStorage.setItem(KEY,JSON.stringify(blank().map(()=>["0","0"])))}
   if(owner)localStorage.setItem(KEY+'-owner',owner);
  }catch{}
  if(Array.isArray(rows)){
   for(const [i,row] of rows.entries()){
    if(i>=bees.length)break;
    const m=val(String(row?.moves??'')),x=val(String(row?.xp??''));
    if(m>saved[i].moves)saved[i].moves=m;
    if(x>saved[i].xp)saved[i].xp=x;
   }
   try{localStorage.setItem(KEY,JSON.stringify(saved.map(x=>[String(x.moves),String(x.xp)])))}catch{}
  }
  renderLater();return snapshot();
 }
 function sourcesLine(){
  const cor=window.CRPY_CORACAO||window.CRYPY_CORACAO;const heart=cor?('coração '+number.format(cor.total)+' declarado'):'coração: módulo não carregado nesta página';
  const tele=window.CRYPY_NANO_TELEMETRY?.snapshot?'telemetria NANO ligada':'telemetria NANO: módulo não carregado nesta página';
  const src=global?('enxames ativos '+global.activeSources+' · sincronizações '+number.format(global.syncs)):'enxames: aguardando global';
  return src+' · '+heart+' · '+tele+' · NANOBEE conhecimento: via backend, sessão Google';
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
  const note=node('p');const globalNote=node('p');
  const table=node('table');table.style.cssText='width:100%;max-width:100%;border-collapse:collapse;font:inherit;font-size:.85em';table.setAttribute('aria-label','Níveis de voo das 13 abelhas');
  const body=table.createTBody(),head=table.createTHead().insertRow();
  for(const label of ['Abelha','Nível','XP','Movimentos','Nível global','XP global']){const cell=node('th',label);cell.scope='col';cell.style.cssText='text-align:left;padding:4px';head.append(cell);}
  const rows=bees.map(name=>{
   const row=body.insertRow();for(const item of [name,'0','0','0','—','—']){const cell=row.insertCell();cell.style.cssText='text-align:left;padding:4px;border-bottom:1px solid #71717155;overflow-wrap:anywhere';cell.textContent=item}
   return row
  });
  target.append(note,globalNote,table);lastBeat=0;heartbeat();syncGlobal();setInterval(syncGlobal,30000);
  const refresh=()=>{
   note.textContent=(localOnly?'Memória desta sessão.':'Memória deste navegador + evolução global da colmeia. Sem identidade.')+' A cada 100 XP, +1 nível.';
   globalNote.textContent=syncState+' · '+sourcesLine();
   for(const [i,bee] of snapshot().entries()){
    for(const [j,amount] of [bee.level,bee.xp,bee.moves].entries())rows[i].cells[j+1].textContent=number.format(amount);
    const g=global?.bees?.[i];
    rows[i].cells[4].textContent=g?number.format(BigInt(g.level)):'—';
    rows[i].cells[5].textContent=g?number.format(BigInt(g.xp)):'—';
   }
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
 window.CRYPY_BEE_PROGRESS=Object.freeze({snapshot,recordMotion,sample,mount,syncGlobal,heartbeat,mergeRemote,global:()=>global,format:v=>number.format(v)});
 if(document.currentScript?.hasAttribute('data-dock')){
   if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dock,{once:true});else dock();
 }
})();

/* CRYPY — login que salva + espaço de armazenamento do usuário (2026-12-16).
   Antes: a página só conferia a sessão ao clicar em "Entrar" e nunca chamava
   o salvamento — recarregar parecia deslogar e nenhum dado era gravado.
   Agora: confere a sessão ao abrir (cookie HttpOnly), mostra o nome, expõe
   window.CRYPY_MEMBER_STORAGE (get/set/delete/list) e sincroniza o progresso
   das abelhas para o espaço privado do usuário logado. Sem login, nada é
   enviado e nada é inventado. */
(() => {
  const API = 'https://baby-site-auth-production.up.railway.app/api/member/';
  let member = null;
  async function api(path, data = {}) {
    const res = await fetch(API + path, {
      method: 'POST', credentials: 'include', cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data), signal: AbortSignal.timeout(15000),
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(result.error || 'Serviço indisponível.');
    return result;
  }
  const storage = {
    get member() { return member; },
    async list() { return api('storage', { action: 'list' }); },
    async get(key) { return (await api('storage', { action: 'get', key })).item; },
    async set(key, value) { return api('storage', { action: 'set', key, value }); },
    async delete(key) { return api('storage', { action: 'delete', key }); },
    async progress() { return api('progress', { action: 'get' }); },
    async saveProgress(progress) { return api('progress', { action: 'save', progress }); },
  };
  window.CRYPY_MEMBER_STORAGE = Object.freeze(storage);
  let lastSent = '';
  async function syncBeeProgress() {
    if (!member || !window.CRYPY_BEE_PROGRESS) return;
    try {
      const snapshot = window.CRYPY_BEE_PROGRESS.snapshot()
        .map(b => ({ name: b.name, level: String(b.level), xp: String(b.xp), moves: String(b.moves) }));
      const text = JSON.stringify(snapshot);
      if (text === lastSent) return;
      await storage.set('bee-progresso', snapshot);
      lastSent = text;
    } catch { /* sem rede/sessão: tenta no próximo ciclo, sem inventar */ }
  }
  async function checkSession() {
    try {
      const info = await api('session');
      member = info.member || null;
      const open = document.getElementById('member-open');
      if (open && member) open.textContent = member.name;
      if (member) {
        document.dispatchEvent(new CustomEvent('crypy:member', { detail: { member, storage: info.storage || null } }));
        // Abelhas e leveis são de cada usuário: carrega só os dele do servidor,
        // mescla com o aparelho dele e nunca mistura com outro dono.
        try {
          const own = await storage.get('bee-progresso').catch(() => null);
          const owner = String(member.id || member.email || member.name || 'membro');
          let tag = owner; try { tag = btoa(unescape(encodeURIComponent(owner))).slice(0, 24); } catch {}
          window.CRYPY_BEE_PROGRESS?.mergeRemote(Array.isArray(own) ? own : own?.value || [], tag);
        } catch {}
        lastSent = ''; syncBeeProgress();
      }
    } catch { /* visitante sem login: segue anônimo */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkSession, { once: true });
  else checkSession();
  setInterval(syncBeeProgress, 60000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) syncBeeProgress(); });
})();
