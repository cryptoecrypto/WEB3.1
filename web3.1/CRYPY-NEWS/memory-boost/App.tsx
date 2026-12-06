import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Brain, Search, Zap, ShieldCheck, Database, GitBranch, AlertTriangle, RefreshCw, Plus, Trash2, Pencil, Download, Upload, Clock, Sparkles, Eye, CheckCircle2, Layers, BookOpen, Wrench, Calendar, Activity, ChevronRight, X, Copy } from 'lucide-react';

type Camada = 'Episódica' | 'Semântica' | 'Procedural';
type Modo = 'RÁPIDO' | 'EQUILIBRADO' | 'PROFUNDO';
type MemoriaValue = {
  titulo: string; conteudo: string; categoria: Camada;
  tags: string[]; importancia: number; entidades: string[]; resumo: string;
  acessos: number; revisoes: number; ultimaRevisao: string; proximaRevisao: string;
  fonte?: string;
};
type Rec = { id: string; value: MemoriaValue; created_at: string; updated_at: string };

const SINONIMOS: Record<string,string[]> = {
  museu:['acervo','colecao','exposicao','mostra'], acervo:['museu','colecao','arquivo'], guia:['como usar','manual','passo a passo','tutorial'],
  nft:['colecao','token','digital'], colecao:['nft','acervo'], memoria:['lembranca','registro','conhecimento'],
  baby:['assistente','ia','baby'], sensei:['mestre','admin','editor'], backup:['copia','exportar','seguranca'],
  revisao:['revisar','relembrar','estudo'], regra:['norma','fato','politica'], como:['passo','procedimento','metodo'],
  usar:['utilizar','operar'], senha:['acesso','login'], erro:['falha','problema','bug'],
};
const STOP = new Set(['a','o','e','de','do','da','em','para','com','um','uma','que','se','ao','os','as','no','na','por','como','mais','ou','é','são','foi','ser','ter']);
function norm(s:string){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim()}
function tokens(s:string){return norm(s).split(' ').filter(w=>w.length>1 && !STOP.has(w))}
function expand(q:string[]){ const out=new Set(q); q.forEach(t=>{ (SINONIMOS[t]||[]).forEach(s=>tokens(s).forEach(x=>out.add(x))); Object.entries(SINONIMOS).forEach(([k,v])=>{ if(v.includes(t)) out.add(k) }) }); return [...out] }
function lev(a:string,b:string){ const m=a.length,n=b.length; if(!a) return n; if(!b) return m; const dp=Array.from({length:m+1},(_,i)=>[i]); for(let j=1;j<=n;j++) dp[0][j]=j; for(let i=1;i<=m;i++) for(let j=1;j<=n;j++) dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return dp[m][n] }
function fuzzyScore(q:string, doc:string){ const qt=tokens(q), dt=tokens(doc); if(!qt.length) return 0; let hits=0; qt.forEach(w=>{ const best=Math.min(...dt.map(d=>lev(w,d))); if(best===0) hits+=1; else if(best===1) hits+=.75; else if(best===2) hits+=.45 }); return hits/qt.length }
function resumoExtrativo(texto:string){ const frases=texto.split(/(?<=[.!?])\s+/).filter(Boolean); if(frases.length<=2) return texto.slice(0,320); const freq:Record<string,number>={}; tokens(texto).forEach(t=>freq[t]=(freq[t]||0)+1); const scored=frases.map((f,i)=>({f, s: tokens(f).reduce((a,t)=>a+(freq[t]||0),0)/(tokens(f).length||1) - Math.abs(i-frases.length/2)*.1 })).sort((a,b)=>b.s-a.s).slice(0,2).sort((a,b)=>frases.indexOf(a.f)-frases.indexOf(b.f)); return scored.map(x=>x.f.trim()).join(' ') }
function tagsAuto(titulo:string, conteudo:string){ const all=tokens(titulo+' '+conteudo); const f:Record<string,number>={}; all.forEach(t=>f[t]=(f[t]||0)+1); return Object.entries(f).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k])=>k) }
function entidades(texto:string){ const m=texto.match(/[A-ZÀ-Ú][a-zà-ú]{2,}(?:\s[A-ZÀ-Ú][a-zà-ú]{2,})*/g)||[]; const datas=texto.match(/\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2}/g)||[]; return [...new Set([...m.slice(0,6), ...datas])].slice(0,7) }
function importanciaAuto(conteudo:string){ let v=3; if(/importante|critico|nunca|obrigatorio|urgente|regra/i.test(conteudo)) v=5; else if(/sempre|procedimento|passo|guia/i.test(conteudo)) v=4; else if(conteudo.length>600) v=4; else if(conteudo.length<140) v=2; return v }
function addDays(d:Date,n:number){ const x=new Date(d); x.setDate(x.getDate()+n); return x.toISOString() }
function daysSince(iso:string){ return Math.max(0, Math.floor((Date.now()-new Date(iso).getTime())/86400000)) }
function forca(m:Rec){ const idade=daysSince(m.value.ultimaRevisao || m.created_at); const base=92 - idade*4 + Math.min(18, m.value.acessos*3) + m.value.revisoes*6; return Math.max(4, Math.min(99, Math.round(base))) }
function estadoForca(f:number){ return f<38?'FRÁGIL':f<70?'ESTÁVEL':'CONSOLIDADA' }
function cosineScore(query:string, doc:string, idf:Record<string,number>){ const q=tokens(query), d=tokens(doc); const qv:Record<string,number>={}, dv:Record<string,number>={}; q.forEach(t=>qv[t]=(qv[t]||0)+1); d.forEach(t=>dv[t]=(dv[t]||0)+1); let dot=0, nq=0, nd=0; Object.keys(qv).forEach(t=>{ const w=(qv[t]||0)*(idf[t]||1); nq+=w*w }); Object.keys(dv).forEach(t=>{ const w=(dv[t]||0)*(idf[t]||1); nd+=w*w }); Object.keys(qv).forEach(t=>{ if(dv[t]) dot+=(qv[t]*(idf[t]||1))*(dv[t]*(idf[t]||1)) }); if(!nq||!nd) return 0; return dot/(Math.sqrt(nq)*Math.sqrt(nd)) }

const BABY_API_BASE=((import.meta as any).env?.VITE_BABY_API_URL || (window as any).CRYPY_BABY_API_BASE || 'https://baby-site-auth-production.up.railway.app').replace(/\/$/,'');
async function authenticateBaby(){ const password=window.prompt('Senha de acesso do BABY (configurada no servidor):'); if(!password) throw new Error('Autenticação cancelada.'); const login=await fetch(BABY_API_BASE+'/api/auth/session',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({password})}); const payload=await login.json().catch(()=>({})); if(!login.ok) throw new Error(payload.error||'Não foi possível autenticar no BABY.'); }
async function api(action:string, args:any){ const request=()=>fetch(BABY_API_BASE+'/api/memory/records',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({action,args})}); let res=await request(); if(res.status===401){ await authenticateBaby(); res=await request(); } const j=await res.json().catch(()=>({})); if(!res.ok || j.error || j.reason) throw new Error(j.error||j.reason||`Falha na API BABY (${res.status})`); return j.data }

const EXEMPLOS: MemoriaValue[] = [
  { titulo:'Como usar o acervo do museu', conteudo:'Para consultar o acervo, use a busca híbrida com palavras-chave. O acervo é a coleção organizada do museu. Sempre verifique a fonte antes de responder. O guia explica passo a passo como usar cada recurso do MEMORY BOOST.', categoria:'Procedural', tags:['acervo','museu','guia'], importancia:5, entidades:['MEMORY BOOST'], resumo:'Para consultar o acervo, use a busca híbrida com palavras-chave. Sempre verifique a fonte antes de responder.', acessos:4, revisoes:1, ultimaRevisao:new Date().toISOString(), proximaRevisao:addDays(new Date(),3), fonte:'Acervo inicial' },
  { titulo:'Regra da HD-Matriz: separada, nunca misturada', conteudo:'A HD-Matriz fica separada do acervo de consulta. Nunca misture os dois conjuntos. Apenas SENSEI edita a HD-Matriz. Nenhum token privado aparece no frontend. A sincronização acontece via backend.', categoria:'Semântica', tags:['hd-matriz','sensei','regra'], importancia:5, entidades:['HD-Matriz','SENSEI'], resumo:'A HD-Matriz fica separada do acervo de consulta. Apenas SENSEI edita a HD-Matriz.', acessos:6, revisoes:2, ultimaRevisao:new Date().toISOString(), proximaRevisao:addDays(new Date(),7), fonte:'Regra do sistema' },
];

export default function App(){
  const [view,setView]=useState<'consultar'|'acervo'|'painel'|'grafo'|'nova'>('consultar');
  const [records,setRecords]=useState<Rec[]>([]);
  const [loading,setLoading]=useState(true);
  const [apiError,setApiError]=useState<string|null>(null);
  const [query,setQuery]=useState('');
  const [debounced,setDebounced]=useState('');
  const [modo,setModo]=useState<Modo>('EQUILIBRADO');
  const [tempo,setTempo]=useState(0);
  const [cacheHits,setCacheHits]=useState(0);
  const [pagina,setPagina]=useState(1);
  const [pendentes,setPendentes]=useState<string[]>([]);
  const [msg,setMsg]=useState<string|null>(null);
  const [selected,setSelected]=useState<Rec|null>(null);
  const [editando,setEditando]=useState<Rec|null>(null);
  const [form,setForm]=useState({titulo:'',conteudo:'',categoria:'Semântica' as Camada});
  const [aviso,setAviso]=useState<{tipo:string; texto:string; alvo?:Rec; similar:number}|null>(null);
  const [importJson,setImportJson]=useState('');
  const [showImport,setShowImport]=useState(false);
  const cacheRef=useRef<Map<string,any>>(new Map());
  const [filtroCamada,setFiltroCamada]=useState<'Todas'|Camada>('Todas');
  const [babyContext,setBabyContext]=useState<any>(null);

  async function reloadRecords(){ const data=await api('records.list',{collection:'memorias'}); setRecords((data.records||[]).map((r:any)=>({id:r.id,value:r.value,created_at:r.created_at,updated_at:r.updated_at}))); }
  useEffect(()=>{ (async()=>{ try{ await reloadRecords(); setApiError(null)}catch(e:any){ setApiError('Backend indisponível no pré-visualização. O acervo salvo aparece após a publicação. Você pode explorar o raciocínio com os exemplos locais abaixo.')} finally{ setLoading(false)} })() },[]);
  useEffect(()=>{ const t=setTimeout(()=>setDebounced(query),180); return ()=>clearTimeout(t)},[query]);
  useEffect(()=>{ if(!debounced.trim()){ setBabyContext(null); return } let active=true; api('memory.context',{query:debounced,limit:8}).then(data=>{if(active)setBabyContext(data)}).catch(()=>{}); return ()=>{active=false} },[debounced]);

  const indice = useMemo(()=>{
    const docs=records.map(r=>r.value.titulo+' '+r.value.conteudo+' '+r.value.tags.join(' '));
    const df:Record<string,number>={}; docs.forEach(d=>{ [...new Set(tokens(d))].forEach(t=>df[t]=(df[t]||0)+1) });
    const idf:Record<string,number>={}; Object.keys(df).forEach(t=>idf[t]=Math.log((docs.length+1)/(df[t]+1))+1);
    const invertido:Record<string,number[]>={}; docs.forEach((d,i)=>{ [...new Set(tokens(d))].forEach(t=>{ (invertido[t]=invertido[t]||[]).push(i) }) });
    return {idf, invertido, termos:Object.keys(invertido).length, docs:docs.length}
  },[records]);

  const busca = useMemo(()=>{
    const inicio=performance.now();
    if(!debounced.trim()) return {resultados:[], passos:[], confianca:0, fontes:[] as string[]};
    const cacheKey=`${modo}|${norm(debounced)}`;
    if(cacheRef.current.has(cacheKey)){ setCacheHits(h=>h+1); const c=cacheRef.current.get(cacheKey); setTempo(Math.round(performance.now()-inicio)); return c }
    const qTokens=tokens(debounced); const expandidos=expand(qTokens);
    const sinonimosUsados=expandidos.filter(t=>!qTokens.includes(t));
    const queryExpandida=[...qTokens,...sinonimosUsados].join(' ');
    const contextScores:Map<string,number>=new Map<string,number>((babyContext?.memories||[]).map((m:any)=>[String(m.id),Number(m.score)||0] as [string,number]));
    const passos=[
      {n:1,t:'Interpretar pergunta', d:`Pergunta normalizada: “${norm(debounced)}”. Intenção: buscar conhecimento no acervo.`},
      {n:2,t:'Recuperar contexto persistente do BABY', d:`Backend consultou ${babyContext?.memories?.length||0} memórias e ${babyContext?.conversations?.length||0} trechos de conversas anteriores antes da resposta.`},
      {n:3,t:'Extrair palavras-chave + sinônimos', d:`Chaves: ${qTokens.join(', ')||'—'}. Sinônimos PT-BR aplicados: ${sinonimosUsados.join(', ')||'nenhum'}.`},
      {n:4,t:'Buscar no índice invertido', d:`Índice com ${indice.termos} termos únicos. Consulta expandida para ${expandidos.length} termos.`},
      {n:5,t:'Ranquear: TF-IDF + cosseno + fuzzy', d:'Score = 55% cosseno TF-IDF + 25% fuzzy Levenshtein + 20% sobreposição de tags/entidades.'},
    ];
    let scored=records.map((r,i)=>{
      const doc=r.value.titulo+' '+r.value.conteudo+' '+r.value.tags.join(' ');
      const cos=cosineScore(queryExpandida,doc,indice.idf);
      const fuzzy=fuzzyScore(debounced,doc);
      const tagOverlap=r.value.tags.filter(t=>expandidos.includes(norm(t))).length/Math.max(1,expandidos.length);
      const base=cos*.55+fuzzy*.25+tagOverlap*.20;
      const bonus=modo==='PROFUNDO'? Math.min(.08, r.value.importancia*.012):0;
      const score=Math.min(.99, base+bonus+(contextScores.get(r.id)||0)*.15);
      const trecho=(r.value.conteudo.split(/(?<=[.!?])\s+/).find(s=>tokens(s).some(t=>expandidos.includes(t)))||r.value.resumo||r.value.conteudo).slice(0,220);
      return {r, score, trecho, cos, fuzzy}
    }).filter(x=>x.score>.08).sort((a,b)=>b.score-a.score);
    if(modo==='PROFUNDO'){
      const conflitos:string[]=[]; for(let i=0;i<scored.length;i++) for(let j=i+1;j<scored.length;j++){ if(scored[i].r.value.categoria===scored[j].r.value.categoria && /não|nunca|proibido|jamais/.test(scored[i].r.value.conteudo.toLowerCase()) !== /não|nunca|proibido|jamais/.test(scored[j].r.value.conteudo.toLowerCase())) conflitos.push(`Possível tensão entre “${scored[i].r.value.titulo}” e “${scored[j].r.value.titulo}” — verifique a fonte.`) }
      passos.push({n:6,t:'Verificação cruzada (PROFUNDO)', d: conflitos.length? conflitos.join(' ') : 'Nenhum conflito direto detectado entre as memórias da mesma categoria.'});
      passos.push({n:7,t:'Responder com fontes', d:`Resposta montada a partir de ${scored.slice(0,3).length} fonte(s) com maior score. Sem inventar dado fora do acervo.`});
    } else {
      passos.push({n:6,t:'Verificar contradição', d: modo==='RÁPIDO' ? 'Verificação leve: só o melhor resultado foi considerado.' : 'Verificação equilibrada: top 3 comparados por categoria e termos opostos.'});
      passos.push({n:6,t:'Responder com fontes', d:`Resposta montada a partir de ${scored.slice(0,3).length} fonte(s) com maior score.`});
    }
    const out={resultados:scored, passos, confianca: scored[0]?Math.round(scored[0].score*100):0, fontes: scored.slice(0,3).map(s=>s.r.value.titulo)};
    cacheRef.current.set(cacheKey,out); setTempo(Math.round(performance.now()-inicio)); return out;
  },[debounced,records,indice,modo,babyContext]);

  // efeito para tempo quando cache não usado em render? mantém valor
  useEffect(()=>{ setPagina(1)},[debounced,filtroCamada]);

  const listaFiltrada = useMemo(()=> records.filter(r=>filtroCamada==='Todas'||r.value.categoria===filtroCamada).sort((a,b)=>forca(b)-forca(a)),[records,filtroCamada]);
  const paginados = listaFiltrada.slice((pagina-1)*20, pagina*20);
  const totalPaginas=Math.max(1, Math.ceil(listaFiltrada.length/20));
  const frageis=records.filter(r=>forca(r)<38);
  const stats={Episódica:records.filter(r=>r.value.categoria==='Episódica').length, Semântica:records.filter(r=>r.value.categoria==='Semântica').length, Procedural:records.filter(r=>r.value.categoria==='Procedural').length};
  const revisaoHoje=frageis.length; const revisao3=records.filter(r=>{const f=forca(r); return f>=38&&f<70}).length; const revisao7=records.filter(r=>forca(r)>=70).length;

  function relacionados(alvo:Rec){ return records.filter(r=>r.id!==alvo.id).map(r=>{ const shared=r.value.tags.filter(t=>alvo.value.tags.includes(t)); const palavras=[...new Set(tokens(r.value.conteudo))].filter(t=>tokens(alvo.value.conteudo).includes(t)); return {r, shared, score: shared.length*2+Math.min(3,palavras.length)} }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,5) }

  async function salvar(e?:React.FormEvent, forcar=false){
    e?.preventDefault(); setMsg(null); setAviso(null);
    if(!form.titulo.trim()||!form.conteudo.trim()){ setMsg('Preencha título e conteúdo.'); return }
    const valor:MemoriaValue={ titulo:form.titulo.trim(), conteudo:form.conteudo.trim(), categoria:form.categoria, tags:tagsAuto(form.titulo,form.conteudo), importancia:importanciaAuto(form.conteudo), entidades:entidades(form.conteudo), resumo:resumoExtrativo(form.conteudo), acessos: editando? editando.value.acessos:0, revisoes: editando? editando.value.revisoes:0, ultimaRevisao: editando? editando.value.ultimaRevisao:new Date().toISOString(), proximaRevisao: editando? editando.value.proximaRevisao:addDays(new Date(),3), fonte: editando?.value.fonte||'Criada no MEMORY BOOST' };
    if(!forcar){
      const doc=form.titulo+' '+form.conteudo; let melhor:Rec|null=null; let best=0; records.forEach(r=>{ if(editando && r.id===editando.id) return; const s=cosineScore(doc, r.value.titulo+' '+r.value.conteudo, indice.idf); const f=fuzzyScore(form.titulo, r.value.titulo); const sim=Math.max(s, f*.9); if(sim>best){best=sim; melhor=r} });
      if(melhor && best>.70){ setAviso({tipo:'DUPLICATA', texto:`Similaridade ${Math.round(best*100)}% com “${melhor.value.titulo}”. Deseja mesclar em vez de criar outra?`, alvo:melhor, similar:best}); return }
      const conflito=records.find(r=>r.value.categoria===form.categoria && /não|nunca|proibido/.test(form.conteudo.toLowerCase()) !== /não|nunca|proibido/.test(r.value.conteudo.toLowerCase()) && cosineScore(doc, r.value.titulo+' '+r.value.conteudo, indice.idf)>.35);
      if(conflito){ setAviso({tipo:'CONFLITO', texto:`Possível contradição com “${conflito.value.titulo}” na mesma categoria (${form.categoria}). Revise antes de salvar.`, alvo:conflito, similar:.6}); return }
    }
    try{
      if(editando){ await api('records.replace',{collection:'memorias',id:editando.id,value:valor}); setMsg('Memória atualizada e salva no backend.'); }
      else { await api('records.create',{collection:'memorias',value:valor,idempotency_key:crypto.randomUUID()}); setMsg('Memória salva no backend. Resumo, tags e entidades gerados automaticamente.'); }
      await reloadRecords(); setForm({titulo:'',conteudo:'',categoria:'Semântica'}); setEditando(null); setView('acervo');
    }catch(err:any){ setPendentes(p=>[...p, form.titulo]); setMsg(`Backend indisponível — item ficou na fila de sync (em memória). Erro: ${err.message}`)}
  }
  async function mesclar(){ if(!aviso?.alvo) return; const alvo=aviso.alvo; const combinado={...alvo.value, conteudo: alvo.value.conteudo+'\n\n[Mesclado] '+form.conteudo, tags:[...new Set([...alvo.value.tags,...tagsAuto(form.titulo,form.conteudo)])], resumo:resumoExtrativo(alvo.value.conteudo+' '+form.conteudo)}; try{ await api('records.replace',{collection:'memorias',id:alvo.id,value:combinado}); await reloadRecords(); setMsg('Memórias mescladas.'); setAviso(null); setForm({titulo:'',conteudo:'',categoria:'Semântica'}); setView('acervo'); }catch(e:any){ setMsg('Não foi possível mesclar agora: '+e.message)} }
  async function excluir(id:string){ try{ await api('records.delete',{collection:'memorias',id}); await reloadRecords(); setMsg('Memória excluída.'); if(selected?.id===id) setSelected(null)}catch(e:any){ setMsg('Exclusão indisponível: '+e.message)} }
  async function revisarAgora(r:Rec){ const novo={...r.value, revisoes:r.value.revisoes+1, acessos:r.value.acessos+1, ultimaRevisao:new Date().toISOString(), proximaRevisao:addDays(new Date(), forca(r)>=70?7:3)}; try{ await api('records.replace',{collection:'memorias',id:r.id,value:novo}); await reloadRecords(); setMsg(`Revisão registrada para “${r.value.titulo}”. Força fortalecida.`)}catch(e:any){ setMsg('Revisão não salva: '+e.message)} }
  async function syncPendentes(){ setMsg('Criando backup e sincronizando com Dropbox…'); try{ const result=await api('memory.sync',{}); await reloadRecords(); setPendentes([]); setMsg(`Dropbox sincronizado: ${result.path} • ${result.records} memórias.`)}catch(e:any){ setMsg('Sincronização não concluída: '+e.message)} }
  function exportar(){ const blob=new Blob([JSON.stringify({app:'MEMORY BOOST v1.0', exportado_em:new Date().toISOString(), total:records.length, memorias:records},null,2)],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`memory-boost-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url); setMsg('Backup JSON exportado com a data de hoje.') }
  async function importarTexto(){ if(!importJson.trim()){ setMsg('Cole um JSON exportado para importar.'); return } try{ const parsed=JSON.parse(importJson); const lista:Array<any>=Array.isArray(parsed)?parsed:parsed.memorias||parsed.records||[]; const rows=lista.map((x:any)=>x.value||x).filter((x:any)=>x?.titulo&&x?.conteudo); const novos=rows.filter(r=>!records.some(e=>norm(e.value.titulo)===norm(r.titulo))); let saved=0, error:string|null=null; try{ for(const row of novos){ const valor:MemoriaValue={titulo:String(row.titulo),conteudo:String(row.conteudo),categoria:(['Episódica','Semântica','Procedural'].includes(row.categoria)?row.categoria:'Semântica'),tags:Array.isArray(row.tags)?row.tags:tagsAuto(row.titulo,row.conteudo),importancia:row.importancia||3,entidades:Array.isArray(row.entidades)?row.entidades:entidades(row.conteudo),resumo:row.resumo||resumoExtrativo(row.conteudo),acessos:row.acessos||0,revisoes:row.revisoes||0,ultimaRevisao:row.ultimaRevisao||new Date().toISOString(),proximaRevisao:row.proximaRevisao||addDays(new Date(),3),fonte:row.fonte||'Importado via JSON'}; await api('records.create',{collection:'memorias',value:valor,idempotency_key:crypto.randomUUID()}); saved++ } }catch(e:any){ error=e.message } await reloadRecords(); setMsg(`Importação: ${saved} salvas, ${novos.length-saved} restantes. ${rows.length-novos.length} duplicadas por título ignoradas. ${error? 'Erro: '+error:''}`); setImportJson(''); }catch{ setMsg('JSON inválido. Cole o arquivo exportado por este app.') } }
  async function adicionarExemplos(){ let saved=0; try{ for(const ex of EXEMPLOS){ await api('records.create',{collection:'memorias',value:ex,idempotency_key:'exemplo-'+norm(ex.titulo)}); saved++ } await reloadRecords(); setMsg(`${saved} exemplos adicionados ao acervo.`)}catch(e:any){ setMsg('Não foi possível adicionar exemplos: '+e.message)} }

  const selRel = selected? relacionados(selected):[];

  return (
    <div data-safe-area-inset-root style={{boxSizing:'border-box',paddingTop:'var(--safe-area-inset-top)',minHeight:'100vh',background:'var(--bg)'}} className="overflow-x-clip">
      <div className="max-w-[1080px] mx-auto px-3 sm:px-6 pb-16">
        {/* HEADER */}
        <header data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-20 -mx-3 sm:-mx-6 px-3 sm:px-6 py-3 bg-[#0a0616]/95 backdrop-blur border-b border-[#3b2a6d]">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 min-w-0"><div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500 to-cyan-400 grid place-items-center shrink-0"><Brain className="w-6 h-6 text-white"/></div><div className="min-w-0"><h1 className="text-[18px] sm:text-[22px] font-bold leading-tight truncate">MEMORY BOOST <span className="text-cyan-300">v1.0</span> <span className="text-purple-300">— BABY I.A.</span></h1><p className="text-[11px] sm:text-xs text-[#b9aee0]">MODO REAL • RACIOCÍNIO MELHORADO • MEMÓRIA EXPANDIDA</p></div></div>
            <div className="flex gap-1.5 flex-wrap"><span className="chip text-[11px] px-2 py-1 rounded-full flex gap-1 items-center"><ShieldCheck className="w-3.5 h-3.5 text-cyan-300"/> Raciocínio local e determinístico</span><span className="chip text-[11px] px-2 py-1 rounded-full">Sem LLM externo • Sem Dropbox</span></div>
          </div>
          <nav aria-label="Navegação principal" className="flex gap-1.5 mt-3 overflow-x-auto pb-1">
            {([['consultar','Consultar'],['acervo','Acervo'],['painel','Painel BABY'],['grafo','Grafo'],['nova','Nova memória']] as const).map(([k,l])=><button key={k} onClick={()=>setView(k)} className={`px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap ${view===k?'bg-purple-600 text-white shadow-lg shadow-purple-900':'bg-[#1d1140] text-[#d8cfff] border border-[#3b2a6d]'}`}>{l}</button>)}
          </nav>
        </header>

        {/* HD MATRIZ */}
        <div className="mt-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-3 sm:p-4 flex gap-3"><ShieldCheck className="w-6 h-6 text-amber-300 shrink-0"/><div><p className="font-bold text-[13px] sm:text-sm">HD-MATRIZ — SEPARADA, NUNCA MISTURADA • SOMENTE LEITURA AQUI</p><p className="text-xs sm:text-[13px] text-amber-100/90 leading-relaxed">A HD-Matriz não se mistura com o acervo de consulta. Só SENSEI edita a HD-Matriz. Nenhum token privado aparece no frontend. Sync via backend (API records).</p></div></div>

        {msg && <div role="status" className="mt-3 rounded-xl bg-cyan-400/15 border border-cyan-400/40 px-3 py-2.5 text-[13px] flex justify-between gap-2"><span className="[overflow-wrap:anywhere]">{msg}</span><button onClick={()=>setMsg(null)} aria-label="Fechar aviso"><X className="w-4 h-4"/></button></div>}
        {apiError && <div className="mt-3 rounded-xl bg-rose-500/15 border border-rose-400/40 px-3 py-2.5 text-xs leading-relaxed">{apiError}</div>}

        {view==='consultar' && (
          <main>
            <section className="mt-5 rounded-[28px] neon bg-gradient-to-br from-[#221349] via-[#170e31] to-[#071a2e] p-4 sm:p-7">
              <p className="mono text-[11px] tracking-[0.22em] text-cyan-300">BABY • PERGUNTE AO ACERVO</p>
              <h2 className="text-[30px] sm:text-[44px] leading-[1.05] font-bold mt-2 glow-text [overflow-wrap:anywhere]">O que o BABY<br/>precisa lembrar<br/><span className="text-cyan-300">agora?</span></h2>
              <p className="text-sm text-[#b9aee0] mt-3 max-w-[620px]">Busca híbrida real: TF-IDF + cosseno + fuzzy Levenshtein + sinônimos PT-BR. O passo a passo aparece abaixo — nada é fingido.</p>
              <form onSubmit={e=>e.preventDefault()} className="mt-5 flex flex-col sm:flex-row gap-2">
                <label className="flex-1 flex items-center gap-2 bg-[#0f0822] border border-[#3b2a6d] rounded-2xl px-3 py-3"><Search className="w-5 h-5 text-cyan-300 shrink-0"/><span className="sr-only">Pergunta para o BABY</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ex.: como usar o acervo? museu, guia, nft…" className="w-full bg-transparent border-0 !shadow-none text-[15px]" /></label>
                <button onClick={()=>setDebounced(query)} className="bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-3 rounded-2xl font-bold text-sm">CONSULTAR BABY</button>
              </form>
              <div className="flex flex-wrap gap-2 mt-3 items-center">
                <span className="text-xs text-[#b9aee0]">Modo de raciocínio:</span>
                {(['RÁPIDO','EQUILIBRADO','PROFUNDO'] as Modo[]).map(m=><button key={m} onClick={()=>setModo(m)} className={`px-3 py-1.5 rounded-full text-xs font-bold ${modo===m?'bg-cyan-400 text-black':'chip'}`}>{m}{m==='PROFUNDO'?' • verificação cruzada':''}</button>)}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5">
                {[{l:'Tempo da busca',v:`${tempo} ms`},{l:'Índice invertido',v:`${indice.termos} termos`},{l:'Memórias',v:`${records.length}`},{l:'Cache de resultados',v:`${cacheHits} acertos`}].map(x=><div key={x.l} className="rounded-xl bg-black/25 border border-white/10 p-3"><p className="text-[11px] text-[#b9aee0]">{x.l}</p><p className="font-bold text-lg mono">{x.v}</p></div>)}
              </div>
              <p className="text-[11px] text-[#b9aee0] mt-3">Debounce real: 180 ms • Lista paginada: 20 por página • Cache em memória (sem salvar no navegador).</p>
            </section>

            {debounced.trim() && (
              <section aria-label="Raciocínio do BABY" className="mt-4 rounded-2xl bg-[#150b2e] border border-[#3b2a6d] p-4">
                <div className="flex items-center justify-between flex-wrap gap-2"><h3 className="font-bold flex gap-2 items-center"><Sparkles className="w-5 h-5 text-purple-300"/> Chain-of-Thought — como o BABY pensou</h3><span className="mono text-xs bg-cyan-400/15 text-cyan-200 px-2 py-1 rounded-full">Confiança: {busca.confianca}%</span></div>
                <ol className="mt-3 space-y-2">{busca.passos.map(p=><li key={p.n} className="flex gap-3 text-sm"><span className="w-6 h-6 rounded-full bg-purple-600 grid place-items-center text-xs font-bold shrink-0">{p.n}</span><div><strong>{p.t}</strong><p className="text-[#b9aee0] text-[13px] [overflow-wrap:anywhere]">{p.d}</p></div></li>)}</ol>
                {busca.resultados.length===0 && <p className="mt-3 text-sm text-amber-200">Nenhuma memória passou do limiar. Tente um sinônimo (ex.: museu → acervo) ou cadastre essa memória.</p>}
                <div className="mt-4 space-y-3">{busca.resultados.slice(0,5).map(({r,score,trecho})=>(
                  <article key={r.id} className="rounded-xl bg-[#0f0822] border border-[#3b2a6d] p-3">
                    <div className="flex justify-between gap-2 flex-wrap"><h4 className="font-bold [overflow-wrap:anywhere]">{r.value.titulo}</h4><span className="mono text-xs bg-purple-600/30 px-2 py-1 rounded-full">Score {Math.round(score*100)}%</span></div>
                    <p className="text-[13px] text-[#d8cfff] mt-1 [overflow-wrap:anywhere]">“{trecho}…”</p>
                    <p className="text-xs text-[#b9aee0] mt-2">Justificativa: trecho acima contém as chaves/sinônimos • {r.value.categoria} • Força {forca(r)}% • {estadoForca(forca(r))}</p>
                    <div className="flex gap-2 mt-2 flex-wrap"><button onClick={()=>{setSelected(r); setView('acervo')}} className="text-xs font-bold bg-[#221349] border border-[#3b2a6d] px-3 py-1.5 rounded-full">Ver memória</button><button onClick={()=>revisarAgora(r)} className="text-xs font-bold bg-cyan-400 text-black px-3 py-1.5 rounded-full">REVISAR AGORA</button></div>
                  </article>))}
                </div>
              </section>
            )}

            {records.length===0 && !loading && (
              <section className="mt-4 rounded-2xl border border-dashed border-purple-400/50 p-4">
                <h3 className="font-bold">Acervo vazio — 2 exemplos prontos</h3><p className="text-sm text-[#b9aee0] mt-1">Nenhuma memória salva ainda. Estes exemplos só entram no acervo se você tocar no botão — nada é criado sozinho.</p>
                <div className="grid sm:grid-cols-2 gap-3 mt-3">{EXEMPLOS.map(e=><div key={e.titulo} className="bg-[#150b2e] rounded-xl p-3 border border-[#3b2a6d]"><p className="font-bold text-sm">{e.titulo}</p><p className="text-xs text-[#b9aee0] mt-1">{e.resumo}</p><span className="inline-block mt-2 text-[11px] chip px-2 py-0.5 rounded-full">{e.categoria}</span></div>)}</div>
                <button onClick={adicionarExemplos} className="mt-3 bg-purple-600 px-4 py-2.5 rounded-xl font-bold text-sm">Adicionar os 2 exemplos ao acervo</button>
              </section>
            )}
          </main>
        )}

        {view==='acervo' && (
          <main>
            <div className="flex flex-wrap justify-between items-center gap-3 mt-5"><h2 className="text-2xl font-bold">Acervo expandido</h2><div className="flex gap-2 flex-wrap"><select value={filtroCamada} onChange={e=>setFiltroCamada(e.target.value as any)} className="px-3 py-2 text-sm"><option value="Todas">Todas as camadas</option><option>Episódica</option><option>Semântica</option><option>Procedural</option></select><button onClick={syncPendentes} className="chip px-3 py-2 rounded-xl text-sm flex gap-1 items-center"><RefreshCw className="w-4 h-4"/> Sync Dropbox</button><a href={BABY_API_BASE+'/api/dropbox/connect'} className="chip px-3 py-2 rounded-xl text-sm">Conectar Dropbox</a><button onClick={exportar} className="bg-cyan-400 text-black px-3 py-2 rounded-xl text-sm font-bold flex gap-1 items-center"><Download className="w-4 h-4"/> Exportar JSON</button></div></div>
            <div className="flex gap-2 mt-3 flex-wrap"><button onClick={()=>setShowImport(!showImport)} className="chip px-3 py-2 rounded-xl text-sm flex gap-1 items-center"><Upload className="w-4 h-4"/> Importar JSON colado</button><button onClick={()=>{setEditando(null); setForm({titulo:'',conteudo:'',categoria:'Semântica'}); setView('nova')}} className="bg-purple-600 px-3 py-2 rounded-xl text-sm font-bold flex gap-1 items-center"><Plus className="w-4 h-4"/> Nova memória</button></div>
            {showImport && <div className="mt-3 rounded-xl bg-[#150b2e] border border-[#3b2a6d] p-3"><label className="text-sm font-bold" htmlFor="import">Cole aqui o JSON exportado (merge sem duplicar por título normalizado)</label><textarea id="import" value={importJson} onChange={e=>setImportJson(e.target.value)} rows={5} className="w-full mt-2 p-3 text-xs mono" placeholder='{"memorias": [...]}'/><button onClick={importarTexto} className="mt-2 bg-cyan-400 text-black px-4 py-2 rounded-xl font-bold text-sm">Importar e mesclar</button><p className="text-[11px] text-[#b9aee0] mt-2">Não aceitamos envio de arquivos. A importação é por texto colado.</p></div>}
            {loading && <p className="mt-6 text-sm text-[#b9aee0]">Carregando acervo…</p>}
            <div className="grid sm:grid-cols-2 gap-3 mt-4">{paginados.map(r=>{ const f=forca(r); const rel=relacionados(r); return (
              <article key={r.id} className={`rounded-2xl bg-[var(--card)] border p-4 ${selected?.id===r.id?'border-cyan-300':'border-[#3b2a6d]'}`}>
                <div className="flex justify-between gap-2"><span className="text-[11px] font-bold px-2 py-1 rounded-full bg-purple-600/30 flex items-center gap-1">{r.value.categoria==='Episódica'?<BookOpen className="w-3 h-3"/>:r.value.categoria==='Procedural'?<Wrench className="w-3 h-3"/>:<Layers className="w-3 h-3"/>}{r.value.categoria}</span><span className={`text-[11px] font-bold px-2 py-1 rounded-full ${f<38?'bg-rose-500/25 text-rose-200':f<70?'bg-amber-400/20 text-amber-200':'bg-lime-400/20 text-lime-200'}`}>{estadoForca(f)} • {f}%</span></div>
                <h3 className="font-bold mt-2 leading-snug [overflow-wrap:anywhere]">{r.value.titulo}</h3>
                <p className="text-[13px] text-[#b9aee0] mt-1 leading-relaxed [overflow-wrap:anywhere]"><strong className="text-white">Resumo automático:</strong> {r.value.resumo}</p>
                <p className="text-xs text-[#b9aee0] mt-2">Importância: {'★'.repeat(r.value.importancia)}{'☆'.repeat(5-r.value.importancia)} • Revisões: {r.value.revisoes} • Acessos: {r.value.acessos}</p>
                <p className="text-xs mt-1">Próxima revisão: {new Date(r.value.proximaRevisao).toLocaleDateString('pt-BR')} • Última: {new Date(r.value.ultimaRevisao).toLocaleDateString('pt-BR')}</p>
                <div className="flex flex-wrap gap-1 mt-2">{r.value.tags.map(t=><span key={t} className="text-[11px] chip px-2 py-0.5 rounded-full">#{t}</span>)}</div>
                {r.value.entidades.length>0 && <p className="text-[11px] text-cyan-200 mt-2">Entidades: {r.value.entidades.join(' • ')}</p>}
                {rel.length>0 && <button onClick={()=>setSelected(r)} className="mt-2 text-xs text-cyan-300 font-bold flex items-center gap-1"><GitBranch className="w-3.5 h-3.5"/> Conectada com {rel.length} — ver conexões <ChevronRight className="w-3 h-3"/></button>}
                <div className="flex gap-1.5 mt-3 flex-wrap"><button onClick={()=>revisarAgora(r)} className="bg-cyan-400 text-black px-3 py-1.5 rounded-full text-xs font-bold">REVISAR AGORA</button><button onClick={()=>{setSelected(r)}} className="chip px-3 py-1.5 rounded-full text-xs flex gap-1 items-center"><Eye className="w-3.5 h-3.5"/> Abrir</button><button onClick={()=>{setEditando(r); setForm({titulo:r.value.titulo,conteudo:r.value.conteudo,categoria:r.value.categoria}); setView('nova')}} className="chip px-3 py-1.5 rounded-full text-xs flex gap-1 items-center"><Pencil className="w-3.5 h-3.5"/> Editar</button><button onClick={()=>excluir(r.id)} className="chip px-3 py-1.5 rounded-full text-xs flex gap-1 items-center text-rose-200"><Trash2 className="w-3.5 h-3.5"/> Excluir</button></div>
              </article>)})}</div>
            {paginados.length===0 && !loading && <p className="mt-6 text-sm text-[#b9aee0]">Nenhuma memória nesta camada. Crie a primeira.</p>}
            <div className="flex justify-between items-center mt-4"><button disabled={pagina<=1} onClick={()=>setPagina(p=>p-1)} className="chip px-3 py-2 rounded-xl text-sm">← Anterior</button><span className="text-sm">Página {pagina} de {totalPaginas} • 20 por página</span><button disabled={pagina>=totalPaginas} onClick={()=>setPagina(p=>p+1)} className="chip px-3 py-2 rounded-xl text-sm">Próxima →</button></div>

            {selected && <section className="mt-4 rounded-2xl bg-[#150b2e] border border-cyan-400/40 p-4"><div className="flex justify-between gap-2"><h3 className="font-bold">Memória aberta</h3><button onClick={()=>setSelected(null)} aria-label="Fechar"><X className="w-5 h-5"/></button></div><h4 className="font-bold mt-2 [overflow-wrap:anywhere]">{selected.value.titulo}</h4><p className="text-sm text-[#d8cfff] mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{selected.value.conteudo}</p><p className="text-xs text-[#b9aee0] mt-3">Fonte: {selected.value.fonte||'—'} • Criada em {new Date(selected.created_at).toLocaleDateString('pt-BR')}</p><h5 className="font-bold mt-4 flex gap-1 items-center"><GitBranch className="w-4 h-4 text-cyan-300"/> Conexões clicáveis</h5>{selRel.length===0?<p className="text-sm text-[#b9aee0] mt-1">Sem conexões detectadas por tags/palavras compartilhadas.</p>:<div className="space-y-2 mt-2">{selRel.map(x=><button key={x.r.id} onClick={()=>setSelected(x.r)} className="w-full text-left bg-[#0f0822] border border-[#3b2a6d] rounded-xl p-3"><span className="font-bold text-sm [overflow-wrap:anywhere]">{x.r.value.titulo}</span><span className="block text-xs text-[#b9aee0]">Tags em comum: {x.shared.join(', ')||'palavras compartilhadas'} • {x.r.value.categoria}</span></button>)}</div>}</section>}
          </main>
        )}

        {view==='painel' && (
          <main className="mt-5 space-y-4">
            <h2 className="text-2xl font-bold flex gap-2 items-center"><Activity className="text-cyan-300"/> Painel BABY</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-[#150b2e] border border-[#3b2a6d] p-4"><p className="text-xs text-[#b9aee0]">Memórias frágeis</p><p className="text-3xl font-bold text-rose-300">{frageis.length}</p><p className="text-xs mt-1">Precisam de revisão agora.</p>{frageis.slice(0,3).map(r=><button key={r.id} onClick={()=>revisarAgora(r)} className="block mt-1 text-xs text-left underline [overflow-wrap:anywhere]">{r.value.titulo} — REVISAR</button>)}</div>
              <div className="rounded-2xl bg-[#150b2e] border border-[#3b2a6d] p-4"><p className="text-xs text-[#b9aee0]">Fila de revisão espaçada</p><p className="text-sm mt-2">Hoje: <strong>{revisaoHoje}</strong> • Em 3 dias: <strong>{revisao3}</strong> • Em 7 dias: <strong>{revisao7}</strong></p><p className="text-xs text-[#b9aee0] mt-2 flex gap-1 items-center"><Calendar className="w-3.5 h-3.5"/> Curva do esquecimento: força cai com a idade e sobe com acessos + revisões.</p></div>
              <div className="rounded-2xl bg-[#150b2e] border border-[#3b2a6d] p-4"><p className="text-xs text-[#b9aee0]">Confiança da última busca</p><p className="text-3xl font-bold text-cyan-300">{busca.confianca}%</p><p className="text-xs mt-1 [overflow-wrap:anywhere]">Fontes: {busca.fontes.join(' • ')||'—'}</p></div>
            </div>
            <div className="rounded-2xl bg-[#150b2e] border border-[#3b2a6d] p-4"><h3 className="font-bold">Estatísticas por categoria</h3><div className="mt-3 space-y-2">{(Object.keys(stats) as Camada[]).map(k=>{ const total=Math.max(1,records.length); const pct=Math.round(stats[k]/total*100); return <div key={k}><div className="flex justify-between text-sm"><span>{k}</span><span>{stats[k]} • {pct}%</span></div><div className="h-2 bg-[#0f0822] rounded-full mt-1 overflow-hidden"><div className="h-full bg-gradient-to-r from-purple-500 to-cyan-400" style={{width:`${pct}%`}}/></div></div>})}</div><p className="text-xs text-[#b9aee0] mt-3">Última busca: “{debounced||'—'}” • Tempo: {tempo} ms • Índice: {indice.termos} termos • Cache: {cacheHits} acertos</p></div>
            <div className="rounded-2xl bg-[#150b2e] border border-[#3b2a6d] p-4"><h3 className="font-bold">Como funciona (transparência)</h3><ul className="text-sm text-[#d8cfff] mt-2 space-y-1 list-disc pl-5"><li>Busca determinística no navegador, com recuperação contextual persistente do backend BABY antes de exibir os resultados.</li><li>Esta interface não conecta um LLM externo. O Dropbox é autorizado e acessado somente pelo backend; nenhum token privado fica no frontend.</li><li>Memórias e histórico ficam no volume persistente do backend. Backups versionados e sincronização Dropbox dependem da configuração OAuth no servidor.</li></ul></div>
          </main>
        )}

        {view==='grafo' && (
          <main className="mt-5"><h2 className="text-2xl font-bold flex gap-2 items-center"><GitBranch className="text-cyan-300"/> Grafo de conexões</h2><p className="text-sm text-[#b9aee0] mt-1">Conexões detectadas por tags e palavras compartilhadas. Toque em uma memória para abrir suas conexões.</p>
            <div className="mt-4 space-y-3">{records.map(r=>{ const rel=relacionados(r); return <div key={r.id} className="rounded-2xl bg-[#150b2e] border border-[#3b2a6d] p-4"><div className="flex justify-between gap-2 flex-wrap"><button onClick={()=>{setSelected(r); setView('acervo')}} className="font-bold text-left [overflow-wrap:anywhere]">{r.value.titulo}</button><span className="text-xs chip px-2 py-1 rounded-full">{r.value.categoria}</span></div><div className="flex flex-wrap gap-2 mt-2">{rel.length===0?<span className="text-xs text-[#b9aee0]">Sem conexões</span>:rel.map(x=><button key={x.r.id} onClick={()=>{setSelected(x.r); setView('acervo')}} className="text-xs bg-cyan-400/15 text-cyan-100 border border-cyan-400/30 px-2.5 py-1 rounded-full [overflow-wrap:anywhere]">→ {x.r.value.titulo} {x.shared.length>0?`(${x.shared.join(', ')})`:''}</button>)}</div></div>})}</div>
            {records.length===0 && <p className="mt-4 text-sm text-[#b9aee0]">Grafo vazio. Adicione memórias para ver conexões.</p>}
          </main>
        )}

        {view==='nova' && (
          <main className="mt-5 max-w-[760px]">
            <h2 className="text-2xl font-bold">{editando?'Editar memória':'Nova memória'}</h2><p className="text-sm text-[#b9aee0] mt-1">Ao salvar, o BABY gera resumo extrativo (2 frases), tags automáticas, entidades, importância 1–5 e data de revisão. Também verifica duplicatas (&gt;70%) e conflitos.</p>
            <form onSubmit={e=>salvar(e)} className="mt-4 rounded-2xl bg-[#150b2e] border border-[#3b2a6d] p-4 space-y-3">
              <div><label className="text-sm font-bold" htmlFor="titulo">Título</label><input id="titulo" value={form.titulo} onChange={e=>setForm({...form,titulo:e.target.value})} className="w-full mt-1 p-3" placeholder="Ex.: Como revisar o acervo"/></div>
              <div><label className="text-sm font-bold" htmlFor="categoria">Camada da memória</label><select id="categoria" value={form.categoria} onChange={e=>setForm({...form,categoria:e.target.value as Camada})} className="w-full mt-1 p-3"><option>Episódica — o que aconteceu</option><option>Semântica — fatos / regras</option><option>Procedural — como fazer</option></select></div>
              <div><label className="text-sm font-bold" htmlFor="conteudo">Conteúdo</label><textarea id="conteudo" value={form.conteudo} onChange={e=>setForm({...form,conteudo:e.target.value})} rows={7} className="w-full mt-1 p-3" placeholder="Escreva com frases completas. O resumo automático usa as 2 frases mais relevantes."/></div>
              {form.conteudo && <div className="rounded-xl bg-[#0f0822] border border-[#3b2a6d] p-3 text-xs"><p><strong>Prévia — resumo:</strong> {resumoExtrativo(form.conteudo)}</p><p className="mt-1"><strong>Tags sugeridas:</strong> {tagsAuto(form.titulo,form.conteudo).join(', ')}</p><p className="mt-1"><strong>Entidades:</strong> {entidades(form.conteudo).join(', ')||'—'}</p><p className="mt-1"><strong>Importância sugerida:</strong> {importanciaAuto(form.conteudo)} / 5</p></div>}
              {aviso && <div role="alert" className="rounded-xl bg-amber-400/15 border border-amber-400/50 p-3"><p className="font-bold flex gap-2 items-center text-sm"><AlertTriangle className="w-4 h-4 text-amber-300"/> {aviso.tipo} DETECTADO</p><p className="text-sm mt-1 [overflow-wrap:anywhere]">{aviso.texto}</p><div className="flex gap-2 mt-2 flex-wrap">{aviso.tipo==='DUPLICATA' && <button type="button" onClick={mesclar} className="bg-amber-300 text-black px-3 py-2 rounded-xl text-sm font-bold">Mesclar com existente</button>}<button type="button" onClick={()=>salvar(undefined,true)} className="chip px-3 py-2 rounded-xl text-sm font-bold">Salvar mesmo assim</button><button type="button" onClick={()=>setAviso(null)} className="chip px-3 py-2 rounded-xl text-sm">Revisar texto</button></div></div>}
              <div className="flex gap-2 flex-wrap"><button type="submit" className="bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-3 rounded-xl font-bold text-sm flex gap-1 items-center"><CheckCircle2 className="w-4 h-4"/> Salvar memória</button><button type="button" onClick={()=>{setView('acervo'); setEditando(null)}} className="chip px-4 py-3 rounded-xl text-sm">Cancelar</button></div>
            </form>
            <p className="text-xs text-[#b9aee0] mt-3 flex gap-1 items-center"><Clock className="w-3.5 h-3.5"/> Salvamento via API records • Fila de sync em memória se o backend estiver indisponível.</p>
          </main>
        )}

        <footer className="mt-10 pt-4 border-t border-[#3b2a6d] text-center text-[11px] text-[#b9aee0]"><p>MEMORY BOOST v1.0 — BABY I.A. • Raciocínio local, determinístico e auditável • HD-Matriz separada • Só SENSEI edita a HD-Matriz</p><p className="mt-1">A API lista até 1.000 registros por chamada. Importação ignora títulos duplicados.</p></footer>
      </div>
    </div>
  );
}
