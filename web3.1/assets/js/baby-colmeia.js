/* BABY • Uma consulta ao modelo por mensagem. Apenas resultados locais
   agregados entram no contexto. O barramento nunca recebe o texto do chat. */
(function(w){
 'use strict';
 if(w.BABY_COLMEIA)return;
 const life=w.CRYPY_HIVE_LIFE, swarm=w.CRYPY_NANOBEE_SWARM;
 const core=w.CRYPY_NANOBEE_COGNITION, mix=w.BABY_13_MIX;
 if(!life||!swarm||!core||!mix)return;
 const agentIds=new Set(core.recipients().filter(x=>x.group==='AGENT').map(x=>x.id));
 const agents=mix.agents.filter(a=>agentIds.has(a.id==='shiba'?'shiba-inu':a.id));
 const bees=swarm.identities, topology=swarm.stats(), motors=core.motorStatus();
 let turn=0, graphics=null, last='Aguardando conversa', server='Sem resposta confirmada';
 function status(){
  return {agents:agents.length,bees:bees.length,units:topology.totalUnits,
   motors:motors.motorsPerUnit,bus:life.status().started,
   groups:graphics&&Date.now()-graphics.time<90000?graphics.count:null,
   last,server,lucy:'LUCY-DEFENDER independente • sem confirmação'};
 }
 function paint(){
  const el=document.getElementById('babyColmeiaStatus');if(!el)return;
  const s=status();
  el.textContent='BABY · '+s.agents+' perfis · '+s.bees+' abelhas · '+s.units+' unidades lógicas · '+s.motors+' motores por unidade\n'+
   (s.bus?'Barramento local ativo':'Barramento aguardando')+' · '+(s.groups?s.groups+' grupos visuais detectados':'Grupos visuais não detectados')+'\n'+last+'\n'+server+'\n'+s.lucy;
 }
 life.subscribe(packet=>{
  if(packet.type!=='HIVE_GRAPHICS_PRESENT')return;
  const n=packet.payload?.groups;
  if(Number.isInteger(n)&&n>0&&n<=100){graphics={count:n,time:Date.now()};paint()}
 });
 function refresh(){
  life.start();
  life.emit({type:'BABY_GRAPHICS_QUERY'});
  paint();
 }
 function mount(){
  const host=document.getElementById('baby13Mix');
  if(!host||document.getElementById('babyColmeiaStatus'))return;
  const box=document.createElement('p');box.id='babyColmeiaStatus';
  box.style.cssText='white-space:pre-line;font-size:13px;line-height:1.55';
  host.insertBefore(box,host.children[1]||null);
  host.addEventListener('toggle',()=>{if(host.open)refresh()});paint();
 }
 async function prepare(text){
  const agent=mix.route(text);
  if(!agents.includes(agent)||!life.status().started)return '';
  const index=++turn;
  const results=await Promise.all(bees.map((bee,i)=>{
   const unit=183+i*169+((index-1)%169);
   return core.runUnitMotor(unit,'perception',{question:text});
  }));
  const matched=results.filter(r=>r.result.matchedDomains.length);
  const chosen=matched[0]||results[agents.indexOf(agent)%results.length];
  const motor=agent.id==='dola'||/\bmuse\b/i.test(text)?'creativity':
   agent.id==='chat'?'communication':'planning';
  const secondary=14+results.indexOf(chosen)*13+(index-1)%13;
  const work=await core.runUnitMotor(secondary,motor,{question:text});
  const guidance=work.result.steps?.[1]?.action||work.result.summary||work.result.ideas?.[2]||'';
  last=agent.name+' · '+chosen.bee+' · '+work.motor+' · '+results.length+' enxames consultados';
  paint();
  const s=status();
  return '[BABY • apoio local: '+agent.name+' — '+agent.role+'. '+chosen.bee+' (abelha) — '+chosen.result.beeSpecialty+
   ' '+guidance+' '+s.agents+' perfis, '+s.bees+' abelhas, '+s.units+' unidades lógicas, '+s.motors+' motores por unidade.'+
   (s.groups?' Grupos visuais detectados: '+s.groups+'.':'')+
   ' Sem inferências independentes ou aprovação da LUCY. Use apenas se pertinente.]\n';
 }
 function answered(){
  server='Resposta do servidor do chat recebida nesta página';paint();
 }
 w.BABY_COLMEIA=Object.freeze({status,prepare,answered,refresh});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
 refresh();
})(window);
