/* BABY V13 — integração dos 13 motores cognitivos Nanobee.
 * BABY usa a identidade oficial abe-13; não cria uma 14ª abelha.
 * O motor local é determinístico e complementa, não substitui, o backend/modelo BABY.
 */
(function(root){
  "use strict";
  if(root.BABY_NANOBEE_ENGINE) return;
  var CORE=root.CRYPY_NANOBEE_COGNITION;
  var SWARM=root.CRYPY_NANOBEE_SWARM;
  var BABY_BEE_ID="abe-13";
  function ready(){
    if(!CORE) throw new Error("Motor cognitivo Nanobee não carregado.");
    return CORE;
  }
  function runMotor(motorId,input){
    return Promise.resolve().then(function(){return ready().runMotor(BABY_BEE_ID,motorId,input||{});});
  }
  function runForBee(beeId,motorId,input){
    return Promise.resolve().then(function(){return ready().runMotor(beeId,motorId,input||{});});
  }
  async function prepareContext(question){
    var query=String(question||"").trim().slice(0,3000);
    if(!query) return {state:"EMPTY_INPUT",motorsRun:[],summary:"Nenhuma pergunta foi enviada aos motores locais."};
    var ids=["perception","reasoning","planning","creativity"];
    var results=await Promise.all(ids.map(async function(id){
      try{return {id:id,ok:true,value:await runMotor(id,{question:query,limit:5})};}
      catch(error){return {id:id,ok:false,error:String(error&&error.message||error)};}
    }));
    var byId={};results.forEach(function(r){byId[r.id]=r;});
    var perception=byId.perception&&byId.perception.value&&byId.perception.value.result||{};
    var planning=byId.planning&&byId.planning.value&&byId.planning.value.result||{};
    var summary="BABY consultou localmente "+results.filter(function(r){return r.ok;}).length+" motores auxiliares: Percepção, Raciocínio, Planejamento e Criatividade. "+
      "Sinais identificados: "+(perception.signals||[]).length+". Etapas estruturadas: "+(planning.steps||[]).length+". "+
      "Saída heurística baseada no contexto e na memória local; não é inferência generativa nem confirmação factual.";
    return {state:"LOCAL_CONTEXT_READY",identity:"BABY",beeId:BABY_BEE_ID,motorsRun:results.filter(function(r){return r.ok;}).map(function(r){return r.id;}),results:results,summary:summary};
  }
  var api=Object.freeze({
    state:CORE?"READY":"WAITING_FOR_CORE",
    identity:"BABY V13",
    beeId:BABY_BEE_ID,
    motorCatalog:function(){return CORE?CORE.motorCatalog():[];},
    motorMatrix:function(){return CORE?CORE.motorMatrix():[];},
    motorStatus:function(){return CORE?CORE.motorStatus():{state:api.state};},
    swarmStatus:function(){return SWARM?{status:SWARM.status,totalSwarms:SWARM.totalSwarms,totalVirtualUnits:SWARM.totalVirtualUnits,physicalProcessesSpawned:SWARM.physicalProcessesSpawned}:null;},
    runMotor:runMotor,
    runForBee:runForBee,
    prepareContext:prepareContext
  });
  root.BABY_NANOBEE_ENGINE=api;
})(window);
