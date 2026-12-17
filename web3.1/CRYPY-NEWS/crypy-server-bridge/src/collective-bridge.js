// Ponte coletiva sob demanda: compartilha somente registros explicitamente públicos.
// Não transmite conversas pessoais, credenciais ou conteúdo privado dos repositórios.
const AGENTS = Object.freeze(['ALICE','DOLA','CHAT','MINI','NEXUS','SVT','UNION','HERA','COSMOS','BNB','CRYPYCOIN','ICP','SHIBA INU','BABY','LUCY','BEE','NANOBEE']);
const normalize = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const terms = (s) => [...new Set(normalize(s).split(/[^a-z0-9]+/).filter((x)=>x.length > 2))].slice(0,24);
const publicRecord = (r) => r?.value?.visibilidade === 'publico' || (Array.isArray(r?.value?.tags) && r.value.tags.includes('comeia-publico'));
const sensitive = /(api[_ -]?key|bearer\s+|password\s*[:=]|refresh_token|secret\s*[:=]|private[_ -]?key)/i;
export function createCollectiveBridge({ operationalMemory }) {
  const cache = new Map();
  let hits = 0, misses = 0;
  const MAX_CACHE = 32, TTL = 30000;
  function validateAgent(agent) {
    const id = String(agent || '').trim().toUpperCase();
    if (!AGENTS.includes(id)) throw Object.assign(new Error('integrante não autorizado'),{code:'UNKNOWN_COLLECTIVE_AGENT'});
    return id;
  }
  async function consult({ agent, query, limit = 5 } = {}) {
    const id = validateAgent(agent);
    const q = String(query || '').trim().slice(0,500);
    if (!q) throw Object.assign(new Error('consulta obrigatória'),{code:'INVALID_QUERY'});
    const words = terms(q);
    if (!words.length) return { agent:id, query:q, memories:[], source:'shared-public-memory', cacheHit:false };
    const capped = Math.max(1,Math.min(10,Number(limit)||5));
    const key = JSON.stringify([q.toLowerCase(),capped]);
    const item = cache.get(key);
    if (item && Date.now()-item.at<TTL) {
      hits++;
      return { ...item.result, agent:id, cacheHit:true };
    }
    misses++;
    const records = await operationalMemory.readRecords();
    const results=[];
    for (const r of records) {
      if (!publicRecord(r)) continue;
      const v=r.value;
      if (sensitive.test([v.titulo,v.conteudo,v.resumo].join(' '))) continue;
      const hay=new Set(terms([v.titulo,v.conteudo,...(v.tags||[])].join(' ')));
      const score=words.filter(x=>hay.has(x)).length/words.length;
      if (score>0) results.push({id:r.id,title:v.titulo,summary:String(v.resumo||v.conteudo).slice(0,500),score,source:v.fonte||'BABY'});
    }
    results.sort((a,b)=>b.score-a.score);
    const result={agent:id,query:q,memories:results.slice(0,capped),source:'shared-public-memory'};
    cache.set(key,{at:Date.now(),result});
    if(cache.size>MAX_CACHE)cache.delete(cache.keys().next().value);
    return {...result,cacheHit:false};
  }
  return {consult,status:()=>({ready:true,mode:'consulta-sob-demanda',agents:AGENTS.length,cacheEntries:cache.size,cacheHits:hits,cacheMisses:misses,privateConversationsShared:false}),agents:AGENTS};
}
