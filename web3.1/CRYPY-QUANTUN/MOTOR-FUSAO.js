export const LIMIT=8*1024*1024, SHARDS=13;
export async function fuseBytes(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length>LIMIT)throw Error('Arquivo inválido ou superior a 8 MiB');
 const start=performance.now(), histogram=Array(256).fill(0), shards=[];
 for(let i=0;i<SHARDS;i++){
  const from=Math.floor(i*bytes.length/SHARDS), to=Math.floor((i+1)*bytes.length/SHARDS), local=new Uint32Array(256);
  for(let j=from;j<to;j++)local[bytes[j]]++;
  for(let j=0;j<256;j++)histogram[j]+=local[j];
  shards.push({unit:i+1,from,to,bytes:to-from,distinct:local.reduce((n,x)=>n+(x>0),0)});
  if(i%4===3)await new Promise(r=>setTimeout(r,0));
 }
 const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 const ms=performance.now()-start, valid=histogram.reduce((a,b)=>a+b,0)===bytes.length&&shards.reduce((a,b)=>a+b.bytes,0)===bytes.length;
 return {bytes:bytes.length,sha256,shards,histogram,verified:valid,elapsedMs:ms,MiBps:ms>0?bytes.length/1048576/(ms/1000):null,mode:'13 partições lógicas, execução local sequencial com pausas'};
}
export function analyzeCMS(csv){
 const [header,...rows]=csv.trim().split(/\r?\n/);
 if(header!=='Run,Event,pt1,eta1,phi1,Q1,dxy1,iso1,pt2,eta2,phi2,Q2,dxy2,iso2')throw Error('CSV CMS incompatível');
 const bins=Array.from({length:12},(_,i)=>({from:60+i*5,to:65+i*5,count:0})), seen=new Set(), masses=[];
 for(const row of rows){
  const cols=row.split(','), x=cols.map(Number);
  if(cols.length!==14||cols.some(v=>!v.trim())||x.some(v=>!Number.isFinite(v))||x[2]<=0||x[8]<=0||Math.abs(x[3])>10||Math.abs(x[9])>10||Math.abs(x[5])!==1||Math.abs(x[11])!==1)throw Error('Evento inválido');
  const id=cols[0]+':'+cols[1];if(seen.has(id))throw Error('Evento duplicado');seen.add(id);
  const m=Math.sqrt(2*x[2]*x[8]*(Math.cosh(x[3]-x[9])-Math.cos(x[4]-x[10])));
  if(!Number.isFinite(m))throw Error('Massa inválida');masses.push(m);
  const b=Math.floor((m-60)/5);if(b>=0&&b<bins.length)bins[b].count++;
 }
 if(!masses.length)throw Error('CSV vazio');
 return {events:masses.length,meanGeV:masses.reduce((a,b)=>a+b,0)/masses.length,minGeV:Math.min(...masses),maxGeV:Math.max(...masses),bins,outside:masses.length-bins.reduce((a,b)=>a+b.count,0),mode:'dados registrados; aproximação de massa invariante de dois múons sem massa de repouso'};
}
export function mapInventory(inv){
 if(inv.schema!=='crypy.quantum.inventory.v1'||!Array.isArray(inv.repositories))throw Error('Inventário incompatível');
 const names=new Set();
 for(const r of inv.repositories){
  if(names.has(r.repository)||! /^[a-f0-9]{40}$/.test(r.commit)||[r.files,r.uniqueBlobs,r.duplicatePaths].some(n=>!Number.isSafeInteger(n)||n<0)||r.uniqueBlobs+r.duplicatePaths!==r.files||Object.values(r.extensions).reduce((a,b)=>a+b,0)!==r.files)throw Error('Inventário inconsistente');
  names.add(r.repository);
 }
 return {repositories:names.size,paths:inv.repositories.reduce((n,r)=>n+r.files,0),duplicatePathsWithinRepos:inv.repositories.reduce((n,r)=>n+r.duplicatePaths,0),note:'Metadados Git, não leitura de todos os conteúdos; duplicidade entre repositórios não eliminada.'};
}
export function circuit(n,gates){
 if(![1,2].includes(n))throw Error('1 ou 2 qubits simulados');
 const v=Array(2**n).fill(0);v[0]=1;
 for(const [gate,q,c] of gates){
  if(!Number.isInteger(q)||q<0||q>=n)throw Error('Qubit inválido');
  const bit=1<<q;
  if(gate==='Z'){for(let i=0;i<v.length;i++)if(i&bit)v[i]*=-1;continue;}
  if(!['H','X','CX'].includes(gate)||gate==='CX'&&(!Number.isInteger(c)||c<0||c>=n||q===c))throw Error('Porta inválida');
  for(let i=0;i<v.length;i++)if(!(i&bit)&&(gate!=='CX'||i&(1<<c))){
   const j=i|bit,a=v[i],b=v[j];[v[i],v[j]]=gate==='H'?[(a+b)/Math.SQRT2,(a-b)/Math.SQRT2]:[b,a];
  }
 }
 return v.map(x=>x*x);
}
// Confronto de hipóteses: uma conclusão só converge quando as verificações concordam.
export function paperTrade({entry,exit,quantity,feeRate,slippageRate}){
 if([entry,exit,quantity,feeRate,slippageRate].some(n=>typeof n!=='number'||!Number.isFinite(n)||n<0)||entry<=0||exit<=0||quantity<=0||feeRate>=1||slippageRate>=1)throw Error('Cenário inválido');
 const buy=entry*(1+slippageRate)*quantity,sell=exit*(1-slippageRate)*quantity;
 const costs=(buy+sell)*feeRate,net=sell-buy-costs;
 return {gross:(exit-entry)*quantity,fees:costs,net,returnPct:net/buy*100,mode:'simulação longa, sem ordens reais'};
}
