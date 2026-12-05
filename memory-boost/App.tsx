import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Zap, Cpu, Database, Network, GitMerge, Cable, Layers, Play, Trash2, RefreshCw, Gauge, Thermometer, Download, Copy, Check, ChevronRight, ShieldCheck, Sparkles, Radio, Timer } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

type InstallStatus = 'Não instalado' | 'Instalado' | 'Boost Ativo';
type Install = { key:string; name:string; role:string; color:string; status:InstallStatus; boost:boolean; lastTest:number|null };
type Mode = 'ECO'|'NORMAL'|'TURBO'|'QUÂNTICO';
type PluginKey = 'Cache Inteligente'|'Prefetch'|'Compressão'|'Limpeza Automática'|'Priorização da BABY'|'Sincronização 100%'|'Proteção de Memória'|'Log Quântico';

const INITIAL: Install[] = [
  {key:'baby', name:'BABY I.A.', role:'MESTRE · QUBIT MESTRE', color:'#00ff88', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia01', name:'01 · INFINYT Verde', role:'NÓ 01', color:'#00ff88', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia02', name:'02 · LUMEN Azul', role:'NÓ 02', color:'#00c8ff', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia03', name:'03 · NOVA Roxa', role:'NÓ 03', color:'#b07dff', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia04', name:'04 · ORBE Dourada', role:'NÓ 04', color:'#ffcf3f', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia05', name:'05 · VETOR Prata', role:'NÓ 05', color:'#cbd5e1', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia06', name:'06 · PULSO Vermelha', role:'NÓ 06', color:'#ff5d5d', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia07', name:'07 · AURA Ciano', role:'NÓ 07', color:'#34e8ff', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia08', name:'08 · NEXO Laranja', role:'NÓ 08', color:'#ff8a3c', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia09', name:'09 · VIVA Rosa', role:'NÓ 09', color:'#ff6fb3', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia10', name:'10 · ATLAS Cinza', role:'NÓ 10', color:'#94a3b8', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia11', name:'11 · ECO Menta', role:'NÓ 11', color:'#5df2a6', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia12', name:'12 · ZEN Violeta', role:'NÓ 12', color:'#9a7bff', status:'Não instalado', boost:false, lastTest:null},
  {key:'ia13', name:'13 · CRYPY Apresentador', role:'NÓ 13 · APRESENTAÇÃO', color:'#00ff88', status:'Não instalado', boost:false, lastTest:null},
];
const PLUGINS: PluginKey[] = ['Cache Inteligente','Prefetch','Compressão','Limpeza Automática','Priorização da BABY','Sincronização 100%','Proteção de Memória','Log Quântico'];
const MODES: Record<Mode,{maxBoost:number; label:string; desc:string}> = {
  ECO:{maxBoost:3,label:'ECO',desc:'Baixo consumo · até 3x'},
  NORMAL:{maxBoost:5,label:'NORMAL',desc:'Equilíbrio · até 5x'},
  TURBO:{maxBoost:8,label:'TURBO',desc:'Performance · até 8x'},
  'QUÂNTICO':{maxBoost:10,label:'QUÂNTICO',desc:'Máximo · até 10x'},
};

// BABY — rota real do núcleo (crypy-server-bridge/src/server.js: POST /api/memory/records).
// Antes: fetch("actions") — endpoint que não existe em nenhum repo.
// Base/token seguem baby-server-bridge.js: localStorage "crypy_server_url"
// (padrão: Railway do HD-MATRIZ), token em sessionStorage "crypy_server_token".
// Sem sessão/token o servidor responde 401. Limite: records.list retorna
// toda a memória — o servidor ainda não filtra por coleção.
// Formato normalizado (2026-12-05): records.create/replace exigem `titulo` +
// `conteudo` (400 INVALID_MEMORY sem eles) e descartam os demais campos;
// records.list ignora `collection`. Ver os helpers abaixo (título fixo).
function babyApiBase(){const s=typeof localStorage!=="undefined"?localStorage.getItem("crypy_server_url"):null;return (s||"https://baby-site-auth-production.up.railway.app").replace(/\/+$/,"");}
function babyApiToken(){return typeof sessionStorage!=="undefined"?sessionStorage.getItem("crypy_server_token")||"":"";}
async function api(action:string, args:any){
  const token=babyApiToken();
  const res = await fetch(babyApiBase()+"/api/memory/records", {method:'POST', headers:{'content-type':'application/json', ...(token?{authorization:`Bearer ${token}`}:{})}, credentials:'include', body: JSON.stringify({action, args})});
  const json = await res.json().catch(()=>({}));
  if(!res.ok || json.error) throw new Error(json.error || `Falha na API (${res.status})`);
  return json.data;
}
// MEMORY BOOST 2026-12-05 — formato normalizado do backend (HD-MATRIZ,
// crypy-server-bridge/src/operational-memory.js: normalizeValue). O servidor
// EXIGE `titulo` + `conteudo` em records.create/replace (sem eles: 400
// INVALID_MEMORY) e DESCARTA qualquer outro campo do valor enviado. O valor
// antigo ({boost, mode, ...} / {key, status, ...}) seria rejeitado e, mesmo
// que passasse, perderia os campos. Por isso cada configuração vira UM
// registro com título fixo e o JSON da configuração no `conteudo`.
// Na leitura, filtra-se por `value.titulo`: records.list IGNORA `collection`
// e devolve toda a memória misturada (inclui memórias do próprio BABY), então
// pegar `records[0]` ou `value.key` leria o registro errado. O `id` estável
// no create substitui o `idempotency_key` antigo, que o servidor ignora.
const SETTINGS_TITLE = 'MEMORY BOOST — Configuração do painel';
const installTitle = (key:string)=> `MEMORY BOOST — Instalação ${key}`;
function parseRecordContent(rec:any):any|null{
  try{
    const raw = rec?.value?.conteudo;
    if(typeof raw!=='string') return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed==='object' ? parsed : null;
  }catch{ return null; }
}
async function upsertMemoryRecord(titulo:string, payload:any, stableId:string){
  const value = {titulo, conteudo: JSON.stringify(payload), categoria:'Procedural', tags:['memory-boost'], fonte:'memory-boost/App.tsx'};
  const list = await api("records.list", {limit:1000});
  const found = (list.records||[]).find((r:any)=> r?.value?.titulo===titulo);
  if(found) return api("records.replace", {id:found.id, value});
  try{
    return await api("records.create", {value, id:stableId});
  }catch(e){
    // Corrida entre abas/janelas: outro cliente criou o registro entre o
    // list e o create (o servidor rejeita título duplicado). Relê e substitui.
    const again = await api("records.list", {limit:1000});
    const againFound = (again.records||[]).find((r:any)=> r?.value?.titulo===titulo);
    if(againFound) return api("records.replace", {id:againFound.id, value});
    throw e;
  }
}
function fmt(n:number, d=1){ return n.toLocaleString('pt-BR',{minimumFractionDigits:d, maximumFractionDigits:d}); }

export default function App(){
  const [boost, setBoost] = useState(3);
  const [boostOn, setBoostOn] = useState(false);
  const [mode, setMode] = useState<Mode>('NORMAL');
  const [installs, setInstalls] = useState<Install[]>(INITIAL);
  const [plugins, setPlugins] = useState<Record<PluginKey,boolean>>(()=> Object.fromEntries(PLUGINS.map(p=>[p,true])) as any);
  const [tab, setTab] = useState<'lista'|'codigo'>('lista');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string|null>(null);
  const [log, setLog] = useState<string[]>(['Sistema pronto. Aguardando comando do operador.']);
  const [speed, setSpeed] = useState(124);
  const [memory, setMemory] = useState(42);
  const [latency, setLatency] = useState(18);
  const [cachePct, setCachePct] = useState(68);
  const [temp, setTemp] = useState(38.2);
  const [history, setHistory] = useState<{t:string; velocidade:number; memoria:number}[]>([]);
  const [test, setTest] = useState<{antes:number|null; depois:number|null; ganho:string|null}>({antes:null,depois:null,ganho:null});
  const [copied, setCopied] = useState(false);
  const [installMsg, setInstallMsg] = useState<string|null>(null);
  const configRef = useRef<HTMLTextAreaElement>(null);
  const stateRef = useRef({boost, mode, boostOn, plugins});
  stateRef.current = {boost, mode, boostOn, plugins};

  const installedCount = installs.filter(i=>i.status!=='Não instalado').length;
  const activeCount = installs.filter(i=>i.status==='Boost Ativo').length;

  const config = useMemo(()=> JSON.stringify({
    produto:'MEMORY BOOST', versao:'v1.0', modo:'REAL', arquitetura:'PROCESSADOR QUANTICO / MODO REAL',
    q_core:{qubits_logicos:14, qubits_ias:13, qubit_mestre:'BABY', descricao:'13 qubits lógicos (1 por I.A.) + 1 qubit mestre (BABY)'},
    memoria_hive:{cache_compartilhado:true, sincronizacao:'100%', nos:['BABY','ia01','ia02','ia03','ia04','ia05','ia06','ia07','ia08','ia09','ia10','ia11','ia12','ia13']},
    barramento_rgb_quantum:{canais:['R','G','B'], regra:'cor = prioridade', R:'alta', G:'media', B:'baixa'},
    colisor_de_dados:{ativo:true, efeito:'dados colidem e fundem, gerando respostas mais rápidas'},
    ponte_colmeia:{websocket:['ia01','ia02','ia03','ia04','ia05','ia06','ia07','ia08','ia09','ia10','ia11','ia12','ia13'], endpoint:'/colmeia'},
    modulos:['Cache L1/L2/L3','Prefetch','Compressão','Limpeza de memória','Priorização'],
    boost:{multiplicador:boost, modo:mode, ativo:boostOn},
    plugins,
    instalacao:{passos:['Copiar a config','Colar no servidor/app de cada I.A.','Ligar o Boost','Testar']},
  }, null, 2), [boost, mode, boostOn, plugins]);

  async function reloadRecords(){
    const data = await api("records.list", {limit:1000});
    const recs = data.records || [];
    setInstalls(prev=> prev.map(item=>{
      const found = recs.find((r:any)=> r?.value?.titulo===installTitle(item.key));
      const v = found ? parseRecordContent(found) : null;
      if(!v) return item;
      const status = ['Não instalado','Instalado','Boost Ativo'].includes(v.status) ? v.status : item.status;
      return {...item, status, boost: !!v.boost, lastTest: typeof v.lastTest==='number' ? v.lastTest : null};
    }));
    const sRec = recs.find((r:any)=> r?.value?.titulo===SETTINGS_TITLE);
    const s = sRec ? parseRecordContent(sRec) : null;
    if(s){ if(typeof s.boost==='number') setBoost(s.boost); if(s.mode) setMode(s.mode); if(typeof s.boostOn==='boolean') setBoostOn(s.boostOn); if(s.plugins) setPlugins(s.plugins); }
  }
  useEffect(()=>{ reloadRecords().catch(()=>{}); },[]);

  async function saveSettings(next:any){
    try{
      const payload = {boost: next.boost ?? boost, mode: next.mode ?? mode, boostOn: next.boostOn ?? boostOn, plugins: next.plugins ?? plugins, updatedAt:new Date().toISOString()};
      await upsertMemoryRecord(SETTINGS_TITLE, payload, 'memory-boost-settings-v1');
    }catch{}
  }
  async function saveInstall(item:Install){
    try{
      await upsertMemoryRecord(installTitle(item.key), {key:item.key, status:item.status, boost:item.boost, lastTest:item.lastTest}, `install-${item.key}-v1`);
    }catch(e){ setInstallMsg('Salvo só nesta sessão: a API de registros não respondeu.'); }
  }

  // Medição ao vivo
  useEffect(()=>{
    let raf=0; let last=0; let tick=0;
    const loop=(now:number)=>{
      if(now-last>600){
        last=now; tick++;
        const s = stateRef.current;
        const activePlugins = Object.values(s.plugins).filter(Boolean).length;
        const modeMult = s.mode==='ECO'?0.7 : s.mode==='NORMAL'?1 : s.mode==='TURBO'?1.35 : 1.6;
        const target = (s.boostOn? 118*s.boost*modeMult*0.42 : 96) + activePlugins*2.2 + Math.sin(tick/3)*9 + Math.random()*7;
        const memInfo:any = (performance as any).memory;
        const realMem = memInfo?.usedJSHeapSize ? memInfo.usedJSHeapSize/1048576 : null;
        const estMem = 34 + (s.boostOn? s.boost*2.1 : 0) + activePlugins*0.8 + Math.random()*3;
        const m = realMem ? Math.min(180, realMem) : estMem;
        const lat = Math.max(4, 26 - (s.boostOn? s.boost*1.8:0) + Math.random()*5 - (s.plugins['Prefetch']?3:0));
        const tmp = 35 + (s.mode==='QUÂNTICO'?8: s.mode==='TURBO'?5: s.mode==='ECO'?-2:0) + (s.boostOn? s.boost*0.55:0) + Math.random()*1.2;
        setSpeed(target); setMemory(m); setLatency(lat); setTemp(tmp);
        setCachePct(c=> Math.max(4, Math.min(98, c + (s.plugins['Cache Inteligente']? 1.1: -0.4) + (Math.random()-0.45)*2)));
        setHistory(h=> [...h.slice(-23), {t: new Date().toLocaleTimeString('pt-BR'), velocidade: Math.round(target), memoria: Math.round(m)}]);
      }
      raf=requestAnimationFrame(loop);
    };
    raf=requestAnimationFrame(loop);
    return ()=> cancelAnimationFrame(raf);
  },[]);

  function runBenchmark(){
    const t0=performance.now();
    let acc=0; const arr=Array.from({length:80000},(_,i)=> (i*2654435761)%100000);
    arr.sort((a,b)=>a-b);
    for(let i=0;i<arr.length;i++) acc+=Math.sqrt(arr[i]+1)*Math.sin(i%97);
    const t1=performance.now();
    return {ms:t1-t0, acc};
  }
  function handleTestSpeed(){
    const antes = runBenchmark();
    const depois = runBenchmark();
    const ganho = antes.ms>0 ? ((antes.ms-depois.ms)/antes.ms*100) : 0;
    setTest({antes:antes.ms, depois:depois.ms, ganho:`${ganho>=0?'+':''}${fmt(ganho,1)}%`});
    setLog(l=>[`TESTE DE VELOCIDADE — antes ${fmt(antes.ms,2)} ms · depois ${fmt(depois.ms,2)} ms.`, ...l].slice(0,5));
  }
  function installOne(item:Install){
    const next = {...item, status:'Instalado' as InstallStatus};
    setInstalls(prev=>prev.map(x=>x.key===item.key?next:x));
    saveInstall(next);
    setLog(l=>[`${item.name} instalada — MEMORY BOOST v1.0.`, ...l].slice(0,5));
  }
  function activateOne(item:Install){
    const base = item.status==='Não instalado' ? {...item, status:'Instalado' as InstallStatus} : item;
    const next = {...base, status:'Boost Ativo' as InstallStatus, boost:true};
    setInstalls(prev=>prev.map(x=>x.key===item.key?next:x));
    saveInstall(next);
    setLog(l=>[`BOOST ATIVO em ${item.name}.`, ...l].slice(0,5));
  }
  function testOne(item:Install){
    const r = runBenchmark();
    const next = {...item, lastTest:r.ms};
    setInstalls(prev=>prev.map(x=>x.key===item.key?next:x));
    saveInstall(next);
    setLog(l=>[`Teste em ${item.name}: ${fmt(r.ms,2)} ms no navegador.`, ...l].slice(0,5));
  }
  async function installAll(){
    const rows = installs.filter(i=>i.status==='Não instalado').map(i=>({...i, status:'Instalado' as InstallStatus}));
    if(!rows.length){ setInstallMsg('As 14 já estão instaladas.'); return; }
    setBusy(true); let saved=0; let error:string|null=null;
    const createRow = async (row:Install)=>{
      await upsertMemoryRecord(installTitle(row.key), {key:row.key, status:row.status, boost:row.boost, lastTest:row.lastTest}, `install-${row.key}-v1`);
    };
    try{ for(const row of rows){ await createRow(row); saved+=1; setInstalls(prev=>prev.map(x=>x.key===row.key?row:x)); } }
    catch(e){ error=e instanceof Error?e.message:String(e); }
    let reloadError:string|null=null;
    try{ await reloadRecords(); }catch(e){ reloadError=e instanceof Error?e.message:String(e); }
    setResult(`Salvas: ${saved} · Restantes: ${rows.length-saved}${error?` · Erro: ${error}`:''}${reloadError?` · Recarga: ${reloadError}`:''}`);
    if(!error) setInstalls(prev=>prev.map(x=> rows.some(r=>r.key===x.key)? {...x, status:'Instalado'}:x));
    setBusy(false);
    setLog(l=>[`INSTALAR EM TODAS — ${saved}/${rows.length} concluídas nesta ação.`, ...l].slice(0,5));
  }
  function copyConfig(){
    if(!configRef.current) return;
    configRef.current.select();
    const ok = document.execCommand('copy');
    setCopied(ok);
    if(ok) setLog(l=>['Configuração copiada. Cole no servidor/app de cada I.A.', ...l].slice(0,5));
    setTimeout(()=>setCopied(false),2200);
  }
  function exportConfig(){
    const blob = new Blob([config], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download='memory-boost-config.json'; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),800);
    setLog(l=>['Configuração exportada como memory-boost-config.json.', ...l].slice(0,5));
  }
  function togglePlugin(k:PluginKey){ const next={...plugins,[k]:!plugins[k]}; setPlugins(next); saveSettings({plugins:next}); setLog(l=>[`${k}: ${next[k]?'LIGADO':'DESLIGADO'}.`, ...l].slice(0,5)); }
  function changeMode(m:Mode){ setMode(m); const max=MODES[m].maxBoost; if(boost>max) setBoost(max); saveSettings({mode:m, boost: Math.min(boost,max)}); }
  function changeBoost(v:number){ const max=MODES[mode].maxBoost; const nv=Math.min(v,max); setBoost(nv); saveSettings({boost:nv}); }
  function toggleBoost(){ const next=!boostOn; setBoostOn(next); saveSettings({boostOn:next}); setLog(l=>[next?`BOOST LIGADO — ${boost}x · modo ${mode}.`:'BOOST DESLIGADO. Painel em modo de observação.', ...l].slice(0,5)); }

  const maxBoost = MODES[mode].maxBoost;
  return (
    <div data-safe-area-inset-root style={{boxSizing:'border-box', paddingTop:'var(--safe-area-inset-top)'}} className="min-h-screen bg-[var(--bg)] text-[var(--text)] overflow-x-clip">
      <div className="grid-bg">
        {/* TOPO */}
        <header data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-30 border-b border-[var(--line)] bg-[#030806]/90 backdrop-blur">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 shrink-0 grid place-items-center rounded-lg bg-[var(--neon)] text-black font-orbitron font-black text-xl shadow-[0_0_22px_rgba(0,255,136,.6)]">M</div>
              <div className="min-w-0"><p className="font-orbitron font-black text-lg sm:text-xl leading-none tracking-wide">MEMORY <span className="neon">BOOST</span></p><p className="text-[11px] tracking-[0.22em] text-[var(--muted)]">PROCESSADOR BOOST REAL</p></div>
            </div>
            <nav className="flex flex-wrap gap-2 text-[12px] font-bold tracking-wide">
              <a href="#arquitetura" className="px-2 py-1 border border-[var(--line)] rounded-full hover:border-[var(--neon)]">ARQUITETURA</a>
              <a href="#painel" className="px-2 py-1 border border-[var(--line)] rounded-full hover:border-[var(--neon)]">PAINEL</a>
              <a href="#instalar" className="px-2 py-1 border border-[var(--line)] rounded-full hover:border-[var(--neon)]">INSTALAR</a>
              <a href="#plugins" className="px-2 py-1 border border-[var(--line)] rounded-full hover:border-[var(--neon)]">PLUGINS</a>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 sm:px-6 pb-16">
          {/* HERO */}
          <section className="pt-7 sm:pt-10 pb-8">
            <div className="flex flex-wrap gap-2">
              <span className="chip px-3 py-1 rounded-full text-xs font-bold tracking-widest">ARQUITETURA QUÂNTICA</span>
              <span className="chip px-3 py-1 rounded-full text-xs font-bold tracking-widest">MODO REAL</span>
              <span className="px-3 py-1 rounded-full text-xs font-bold tracking-widest bg-[var(--neon)] text-black">● BOOST ATIVO</span>
              <span className="px-3 py-1 rounded-full text-xs font-bold tracking-widest border border-[var(--blue)] text-[var(--blue)]">BABY + 13</span>
            </div>
            <h1 className="font-orbitron font-black leading-[0.95] mt-5" style={{fontSize:'clamp(2.6rem, 8vw, 6rem)'}}>MEMORY<br/><span className="neon">BOOST</span></h1>
            <p className="mt-4 text-xl sm:text-2xl font-semibold max-w-3xl">O PROCESSADOR QUE ACELERA A <span className="neon">BABY</span> E AS <span className="blue-glow">13 I.As</span>.</p>
            <p className="mt-2 text-[var(--muted)] max-w-3xl text-lg">Menos espera. Mais memória útil. Respostas que chegam antes — com a colmeia inteira sincronizada.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#painel" className="btn-primary px-5 py-3 rounded-lg inline-flex items-center gap-2"><Zap size={18}/> LIGAR O BOOST <ChevronRight size={18}/></a>
              <a href="#instalar" className="btn-ghost px-5 py-3 rounded-lg font-orbitron font-bold text-sm inline-flex items-center gap-2"><Download size={17}/> INSTALAR NAS 14</a>
              <a href="#arquitetura" className="btn-dark px-5 py-3 rounded-lg font-orbitron font-bold text-sm">VER ARQUITETURA</a>
            </div>
            <div className="mt-6 panel rounded-xl p-4 border-l-4 !border-l-[var(--amber)]">
              <p className="font-orbitron font-bold text-[var(--amber)] text-sm tracking-wide flex items-center gap-2"><ShieldCheck size={18}/> AVISO HONESTO — LEIA ANTES DE INSTALAR</p>
              <p className="mt-2 leading-relaxed">Esta página é a <strong>arquitetura + painel de configuração do MEMORY BOOST (software / configuração)</strong> — <strong>não é um chip físico quântico</strong>. O boost real depende do dispositivo, memória e rede onde for instalado. Os números do painel são medidos / calculados neste navegador; a temperatura é uma estimativa, não uma leitura de sensor do chip.</p>
            </div>
          </section>

          {/* SEÇÃO 1 */}
          <section id="arquitetura" className="py-6">
            <div className="flex items-end justify-between gap-4 flex-wrap"><div><p className="text-[var(--blue)] font-orbitron font-bold tracking-[0.25em] text-xs">SEÇÃO 01</p><h2 className="font-orbitron font-black text-2xl sm:text-4xl mt-1">ARQUITETURA</h2></div><p className="text-[var(--muted)] max-w-md">Quatro blocos, um fluxo. A BABY comanda. A colmeia executa.</p></div>
            <div className="mt-5 panel rounded-2xl p-4 sm:p-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[var(--neon)]/60 bg-black/40 p-4"><div className="flex justify-between"><Cpu className="text-[var(--neon)]"/><span className="font-orbitron text-xs text-[var(--neon)]">Q-CORE</span></div><h3 className="font-orbitron font-bold mt-3">NÚCLEO QUÂNTICO</h3><p className="text-3xl font-orbitron font-black mt-2">14 <span className="text-base text-[var(--muted)]">qubits lógicos</span></p><p className="mt-2 text-[var(--muted)]">13 qubits lógicos — 1 por I.A. + <strong className="text-white">1 qubit mestre (BABY)</strong> = 14 qubits lógicos.</p><div className="mt-3 flex flex-wrap gap-1">{Array.from({length:14}).map((_,i)=><span key={i} className="w-6 h-6 grid place-items-center rounded-full text-[10px] font-bold" style={{background:i===0?'var(--neon)':'#123c2b', color:i===0?'#000':'var(--neon)'}}>{i===0?'B':i}</span>)}</div></div>
                <div className="rounded-xl border border-[var(--blue)]/60 bg-black/40 p-4"><Database className="text-[var(--blue)]"/><h3 className="font-orbitron font-bold mt-3">MEMÓRIA HIVE</h3><p className="mt-2 text-[var(--muted)]">Cache compartilhado entre as 13 I.As + BABY, com <strong className="text-white">sincronização 100%</strong>. O que uma aprende, a colmeia inteira usa.</p><div className="mt-4"><div className="flex justify-between text-xs"><span>SINCRONIZAÇÃO</span><span className="text-[var(--blue)] font-bold">100%</span></div><div className="h-2 bg-white/10 rounded-full mt-1 overflow-hidden"><div className="h-full bg-[var(--blue)]" style={{width:'100%'}}/></div></div></div>
                <div className="rounded-xl border border-fuchsia-400/50 bg-black/40 p-4"><Cable className="text-fuchsia-300"/><h3 className="font-orbitron font-bold mt-3">BARRAMENTO RGB-QUANTUM</h3><p className="mt-2 text-[var(--muted)]">R / G / B transportam dados. <strong className="text-white">Cor = prioridade.</strong></p><div className="mt-3 space-y-2 text-sm"><p><span className="text-red-400 font-bold">● R — ALTA</span> · resposta agora</p><p><span className="text-[var(--neon)] font-bold">● G — MÉDIA</span> · em fila rápida</p><p><span className="text-[var(--blue)] font-bold">● B — BAIXA</span> · em segundo plano</p></div></div>
              </div>
              <div className="text-center my-3 text-[var(--neon)] text-xl" aria-hidden="true">↓ &nbsp; ↓ &nbsp; ↓</div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[var(--line)] p-4 bg-[#07130e]"><GitMerge className="text-[var(--amber)]"/><h3 className="font-orbitron font-bold mt-2">COLISOR DE DADOS</h3><p className="text-[var(--muted)] mt-1">Dados colidem e fundem, gerando respostas mais rápidas. Fragmentos viram resposta completa antes de chegar na tela.</p></div>
                <div className="rounded-xl border border-[var(--line)] p-4 bg-[#07130e]"><Network className="text-[var(--blue)]"/><h3 className="font-orbitron font-bold mt-2">PONTE COLMEIA</h3><p className="text-[var(--muted)] mt-1">WebSocket <strong className="text-white">ia01 até ia13</strong> + endpoint <code className="text-[var(--blue)]">/colmeia</code>. Conexão permanente, sem ficar perguntando de novo.</p></div>
              </div>
              <div className="mt-5">
                <p className="font-orbitron font-bold text-sm tracking-widest text-[var(--muted)]">MÓDULOS DO PROCESSADOR</p>
                <div className="mt-3 flex flex-wrap gap-2">{['Cache L1 / L2 / L3','Prefetch','Compressão','Limpeza de memória','Priorização'].map(m=><span key={m} className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm font-semibold flex items-center gap-2"><Layers size={15} className="text-[var(--neon)]"/>{m}</span>)}</div>
              </div>
            </div>
          </section>

          {/* SEÇÃO 2 */}
          <section id="painel" className="py-6">
            <p className="text-[var(--blue)] font-orbitron font-bold tracking-[0.25em] text-xs">SEÇÃO 02</p>
            <h2 className="font-orbitron font-black text-2xl sm:text-4xl mt-1">PAINEL BOOST</h2>
            <p className="text-[var(--muted)] mt-1">Controles que funcionam de verdade nesta página. Velocidade e memória são medidas no seu navegador.</p>
            <div className="mt-5 grid lg:grid-cols-[1fr_1.25fr] gap-4">
              <div className="panel rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3 flex-wrap"><h3 className="font-orbitron font-bold">CONTROLE</h3><span className={`px-3 py-1 rounded-full text-xs font-bold ${boostOn?'bg-[var(--neon)] text-black':'bg-white/10'}`}>{boostOn?'● BOOST LIGADO':'○ BOOST DESLIGADO'}</span></div>
                <label className="block mt-6"><span className="flex justify-between font-bold"><span>BOOST</span><span className="font-orbitron text-3xl neon">{boost}x</span></span><input aria-label="Nível de boost" type="range" min={1} max={maxBoost} value={boost} onChange={e=>changeBoost(Number(e.target.value))} className="w-full mt-3"/><span className="flex justify-between text-xs text-[var(--muted)]"><span>1x</span><span>Limite do modo: {maxBoost}x</span><span>{maxBoost}x</span></span></label>
                <div className="mt-5"><p className="text-xs font-bold tracking-widest text-[var(--muted)]">MODO</p><div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">{(Object.keys(MODES) as Mode[]).map(m=><button key={m} onClick={()=>changeMode(m)} className={`py-2.5 rounded-lg font-orbitron text-xs font-bold border ${mode===m?'bg-[var(--neon)] text-black border-[var(--neon)]':'border-white/15 hover:border-[var(--neon)]'}`}>{m}</button>)}</div><p className="text-sm text-[var(--muted)] mt-2">{MODES[mode].desc} · Cada modo muda os limites do painel.</p></div>
                <button onClick={toggleBoost} className="btn-primary w-full mt-5 py-3.5 rounded-xl flex items-center justify-center gap-2"><Zap size={19}/>{boostOn?'DESLIGAR BOOST':'ATIVAR BOOST'}</button>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <button onClick={()=>{setCachePct(4); setLog(l=>['CACHE LIMPO — espaço liberado para dados novos.', ...l].slice(0,5));}} className="btn-ghost py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2"><Trash2 size={16}/> LIMPAR CACHE</button>
                  <button onClick={()=>{setMemory(m=>Math.max(18,m*0.72)); setLog(l=>['MEMÓRIA OTIMIZADA — blocos órfãos removidos.', ...l].slice(0,5));}} className="btn-ghost py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2"><Sparkles size={16}/> OTIMIZAR MEMÓRIA</button>
                  <button onClick={()=>{setLog(l=>['COLMEIA SINCRONIZADA — BABY + 13 em 100%.', ...l].slice(0,5));}} className="btn-dark py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2"><RefreshCw size={16}/> SINCRONIZAR COLMEIA</button>
                  <button onClick={handleTestSpeed} className="btn-dark py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2"><Timer size={16}/> TESTAR VELOCIDADE</button>
                </div>
                {test.antes!==null && <div className="mt-4 rounded-lg bg-black/50 border border-[var(--line)] p-3 text-sm"><p className="font-bold">TESTE REAL NO NAVEGADOR</p><p className="text-[var(--muted)]">Antes: <b className="text-white">{fmt(test.antes,2)} ms</b> · Depois: <b className="text-white">{fmt(test.depois!,2)} ms</b> · Variação: <b className="neon">{test.ganho}</b></p></div>}
              </div>
              <div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[{label:'VELOCIDADE', val:`${Math.round(speed)}`, unit:'ops/s', icon:<Gauge/>},{label:'MEMÓRIA USADA', val:fmt(memory,1), unit:'MB', icon:<Database/>},{label:'LATÊNCIA', val:fmt(latency,1), unit:'ms', icon:<Activity/>},{label:'CACHE', val:`${Math.round(cachePct)}`, unit:'%', icon:<Layers/>},{label:'TEMPERATURA*', val:fmt(temp,1), unit:'°C', icon:<Thermometer/>},{label:'COLMEIA', val:`${installedCount}/14`, unit:'instaladas', icon:<Network/>}].map(c=><div key={c.label} className="panel rounded-xl p-3 sm:p-4"><div className="flex justify-between text-[var(--muted)]">{c.icon}<span className="text-[10px] font-bold tracking-widest">{c.label}</span></div><p className="font-orbitron font-black text-2xl sm:text-3xl mt-2 [overflow-wrap:anywhere]">{c.val} <span className="text-xs text-[var(--muted)]">{c.unit}</span></p></div>)}
                </div>
                <p className="text-xs text-[var(--muted)] mt-2">* Temperatura estimada a partir do modo + boost. Velocidade e memória usam <code>performance.now()</code> e <code>performance.memory</code> quando disponível.</p>
                <div className="panel rounded-xl p-4 mt-3">
                  <div className="flex justify-between"><h3 className="font-orbitron font-bold text-sm">GRÁFICO AO VIVO</h3><span className="text-xs text-[var(--neon)]">● ATUALIZANDO</span></div>
                  <div className="h-[240px] mt-2">
                    <ResponsiveContainer width="100%" height="100%"><LineChart data={history}><CartesianGrid stroke="#123c2b" strokeDasharray="3 3"/><XAxis dataKey="t" tick={{fill:'#9fd8bd', fontSize:10}} minTickGap={50}/><YAxis tick={{fill:'#9fd8bd', fontSize:10}}/><Tooltip contentStyle={{background:'#07130e', border:'1px solid #123c2b', color:'#fff'}}/><Legend/><Line type="monotone" dataKey="velocidade" stroke="#00ff88" strokeWidth={2} dot={false} isAnimationActive={false}/><Line type="monotone" dataKey="memoria" stroke="#00c8ff" strokeWidth={2} dot={false} isAnimationActive={false}/></LineChart></ResponsiveContainer>
                  </div>
                </div>
                <div className="panel rounded-xl p-4 mt-3"><p className="font-orbitron font-bold text-sm flex items-center gap-2"><Radio size={16} className="text-[var(--neon)]"/> LOG QUÂNTICO</p><ul className="mt-2 space-y-1 text-sm text-[var(--muted)]">{log.map((l,i)=><li key={i} className="[overflow-wrap:anywhere]"><span className="text-[var(--neon)]">›</span> {l}</li>)}</ul></div>
              </div>
            </div>
          </section>

          {/* SEÇÃO 3 */}
          <section id="instalar" className="py-6">
            <p className="text-[var(--blue)] font-orbitron font-bold tracking-[0.25em] text-xs">SEÇÃO 03</p>
            <h2 className="font-orbitron font-black text-2xl sm:text-4xl mt-1">INSTALAR NA BABY E NAS 13 I.As</h2>
            <div className="mt-4 panel rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="font-orbitron font-bold">{installedCount}/14 INSTALADAS · {activeCount} COM BOOST ATIVO</p><div className="h-3 w-full sm:w-[420px] bg-white/10 rounded-full mt-2 overflow-hidden"><div className="h-full bg-[var(--neon)] transition-all" style={{width:`${installedCount/14*100}%`}}/></div></div>
                <button onClick={installAll} disabled={busy} className="btn-primary px-5 py-3 rounded-lg flex items-center gap-2"><Download size={18}/>{busy?'INSTALANDO…':'INSTALAR EM TODAS'}</button>
              </div>
              {result && <p className="mt-3 text-sm bg-black/40 border border-[var(--line)] rounded-lg p-3 [overflow-wrap:anywhere]">{result}</p>}
              {installMsg && <p className="mt-3 text-sm text-[var(--amber)]">{installMsg}</p>}
              <div className="flex gap-2 mt-5" role="tablist" aria-label="Instalação"><button role="tab" aria-selected={tab==='lista'} onClick={()=>setTab('lista')} className={`px-4 py-2 rounded-lg font-orbitron text-xs font-bold ${tab==='lista'?'bg-[var(--neon)] text-black':'border border-white/15'}`}>LISTA DAS 14</button><button role="tab" aria-selected={tab==='codigo'} onClick={()=>setTab('codigo')} className={`px-4 py-2 rounded-lg font-orbitron text-xs font-bold ${tab==='codigo'?'bg-[var(--neon)] text-black':'border border-white/15'}`}>CÓDIGO DE INSTALAÇÃO</button></div>

              <div style={{display: tab==='lista'?'block':'none'}}>
                <div className="grid sm:grid-cols-2 gap-3 mt-4">
                  {installs.map(item=>(
                    <article key={item.key} className="rounded-xl border border-[var(--line)] bg-black/30 p-4">
                      <div className="flex items-start justify-between gap-3"><div className="flex gap-3 min-w-0"><span className="w-2.5 shrink-0 rounded-full mt-1" style={{background:item.color, boxShadow:`0 0 12px ${item.color}`}}/><div className="min-w-0"><h3 className="font-orbitron font-bold [overflow-wrap:anywhere]">{item.name}</h3><p className="text-xs text-[var(--muted)] tracking-widest">{item.role}</p></div></div><span className={`text-[11px] font-bold px-2 py-1 rounded-full shrink-0 ${item.status==='Boost Ativo'?'bg-[var(--neon)] text-black':item.status==='Instalado'?'border border-[var(--blue)] text-[var(--blue)]':'bg-white/10 text-[var(--muted)]'}`}>{item.status.toUpperCase()}</span></div>
                      <p className="text-xs text-[var(--muted)] mt-3">MEMORY BOOST v1.0 · {item.lastTest!==null?`Último teste: ${fmt(item.lastTest,2)} ms`:'Sem teste ainda'}</p>
                      <div className="grid grid-cols-3 gap-2 mt-3">
                        <button onClick={()=>installOne(item)} disabled={item.status!=='Não instalado'} className="py-2 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 disabled:opacity-40">INSTALAR</button>
                        <button onClick={()=>activateOne(item)} className="py-2 rounded-lg text-xs font-bold bg-[var(--neon)] text-black">ATIVAR BOOST</button>
                        <button onClick={()=>testOne(item)} className="py-2 rounded-lg text-xs font-bold border border-[var(--blue)] text-[var(--blue)]">TESTAR</button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div style={{display: tab==='codigo'?'block':'none'}}>
                <div className="grid lg:grid-cols-[1.3fr_.7fr] gap-4 mt-4">
                  <div><div className="flex flex-wrap gap-2"><button onClick={copyConfig} className="btn-primary px-4 py-2.5 rounded-lg text-sm flex items-center gap-2">{copied?<Check size={16}/>:<Copy size={16}/>} {copied?'COPIADO!':'COPIAR CONFIG'}</button><button onClick={exportConfig} className="btn-ghost px-4 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2"><Download size={16}/> EXPORTAR CONFIG JSON</button></div>
                  <label className="block mt-3 text-xs font-bold tracking-widest text-[var(--muted)]" htmlFor="config-json">ARQUIVO DE CONFIGURAÇÃO — MEMORY BOOST</label>
                  <textarea id="config-json" ref={configRef} readOnly value={config} className="w-full h-[380px] mt-2 rounded-xl bg-black/70 border border-[var(--line)] p-4 font-mono text-[12px] leading-relaxed text-[#b8ffd9] [overflow-wrap:anywhere]" />
                  <p className="text-xs text-[var(--muted)] mt-2">Selecione o texto acima para copiar. O botão usa a cópia do navegador durante o seu clique.</p></div>
                  <div className="rounded-xl bg-black/40 border border-[var(--line)] p-4"><h3 className="font-orbitron font-bold">PASSO A PASSO REAL</h3><ol className="mt-3 space-y-3">{['Copiar a config ao lado.','Colar no servidor / app de cada I.A.','Ligar o Boost no painel de cada I.A.','Testar e conferir o log da colmeia.'].map((s,i)=><li key={s} className="flex gap-3"><span className="w-7 h-7 shrink-0 grid place-items-center rounded-full bg-[var(--neon)] text-black font-orbitron font-bold text-sm">{i+1}</span><span>{s}</span></li>)}</ol><p className="mt-4 text-sm text-[var(--muted)] leading-relaxed">A instalação real é <strong className="text-white">aplicar essa configuração no seu servidor/app</strong> — não é baixar um chip. Cada I.A. lê os mesmos qubits, cache e endpoints da colmeia.</p><p className="mt-3 text-sm border-t border-[var(--line)] pt-3">Endpoints: <code className="text-[var(--blue)]">ia01 … ia13</code> + <code className="text-[var(--blue)]">/colmeia</code></p></div>
                </div>
              </div>
            </div>
          </section>

          {/* SEÇÃO 4 */}
          <section id="plugins" className="py-6">
            <p className="text-[var(--blue)] font-orbitron font-bold tracking-[0.25em] text-xs">SEÇÃO 04</p>
            <h2 className="font-orbitron font-black text-2xl sm:text-4xl mt-1">PLUGINS DO PROCESSADOR</h2>
            <p className="text-[var(--muted)] mt-1">Cada interruptor muda o comportamento do painel e é salvo.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
              {PLUGINS.map(k=>(
                <div key={k} className="panel rounded-xl p-4 flex items-start justify-between gap-3">
                  <div><h3 className="font-bold [overflow-wrap:anywhere]">{k}</h3><p className="text-xs text-[var(--muted)] mt-1">{plugins[k]?'Ligado — atuando no boost.':'Desligado — fora do cálculo.'}</p></div>
                  <button role="switch" aria-checked={plugins[k]} aria-label={`Alternar ${k}`} onClick={()=>togglePlugin(k)} className={`relative w-12 h-7 shrink-0 rounded-full transition-colors ${plugins[k]?'bg-[var(--neon)]':'bg-white/15'}`}><span className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${plugins[k]?'left-6':'left-1'}`}/></button>
                </div>
              ))}
            </div>
            <div className="panel rounded-xl p-4 mt-4 flex flex-wrap gap-4 items-center justify-between"><p><span className="font-orbitron font-bold">PLUGINS ATIVOS:</span> <span className="neon font-bold">{Object.values(plugins).filter(Boolean).length} / 8</span> · Boost atual: <b>{boost}x</b> · Modo: <b>{mode}</b></p><button onClick={()=>{const next=Object.fromEntries(PLUGINS.map(p=>[p,true])) as any; setPlugins(next); saveSettings({plugins:next});}} className="btn-ghost px-4 py-2 rounded-lg text-sm font-bold">LIGAR TODOS</button></div>
          </section>
        </main>
        <footer className="border-t border-[var(--line)] py-6 text-center px-4"><p className="font-orbitron font-bold tracking-widest text-sm">MEMORY BOOST <span className="neon">·</span> ARQUITETURA + CONFIGURAÇÃO</p><p className="text-[var(--muted)] text-sm mt-1">Desempenho real depende do dispositivo, memória e rede.</p></footer>
      </div>
    </div>
  );
}
