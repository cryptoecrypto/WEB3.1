/* CRYPY WEB3.1 — ciclo de vida e barramento local da Colmeia.
 * Sincroniza eventos entre abas do mesmo navegador/origem.
 * Não declara sincronização remota, inferência independente ou processos físicos.
 * A revisão independente LUCY_REVIEW permanece pendente até existir evidência do serviço próprio.
 */
(function(root){
 "use strict";
 if(root.CRYPY_HIVE_LIFE)return;
 var cognition=root.CRYPY_NANOBEE_COGNITION;
 var swarm=root.CRYPY_NANOBEE_SWARM;
 var KEY="crypy.hive.bus.v1";
 var CHANNEL="crypy-hive-v1";
 var channel=null, listeners=[], started=false, sequence=0;
 var state={status:"WAITING_RUNTIME",scope:"SAME_ORIGIN_BROWSER_TABS",
  primaryBees:13,secondaryBees:169,nanobots:4394,totalUnits:4576,
  motorsPerUnit:13,totalMotorAssignments:59488,materializedUnits:0,
  remoteSync:"NOT_CONNECTED",lucyReview:"LUCY_REVIEW_PENDING"};
 function emit(message){
  var packet={schema:"crypy-hive-event-v1",id:"evt-"+Date.now().toString(36)+"-"+(++sequence),
   at:new Date().toISOString(),origin:root.location&&root.location.origin||"unknown",
   type:String(message.type||"COLONY_EVENT"),payload:message.payload||{}};
  listeners.slice().forEach(function(fn){try{fn(packet);}catch(_){}});
  if(channel){try{channel.postMessage(packet);}catch(_){}}
  try{root.localStorage.setItem(KEY,JSON.stringify(packet));}catch(_){}
  return packet;
 }
 function receive(packet){
  if(!packet||packet.schema!=="crypy-hive-event-v1")return;
  if(packet.origin!==(root.location&&root.location.origin||"unknown"))return;
  listeners.slice().forEach(function(fn){try{fn(packet);}catch(_){}});
 }
 function start(){
  if(started)return status();
  cognition=root.CRYPY_NANOBEE_COGNITION;swarm=root.CRYPY_NANOBEE_SWARM;
  if(!cognition||!swarm){state.status="WAITING_RUNTIME_DEPENDENCIES";return status();}
  if(typeof root.BroadcastChannel==="function"){
   try{channel=new root.BroadcastChannel(CHANNEL);channel.onmessage=function(e){receive(e.data);};}catch(_){channel=null;}
  }
  if(!channel)root.addEventListener("storage",function(e){
   if(e.key!==KEY||!e.newValue)return;try{receive(JSON.parse(e.newValue));}catch(_){}
  });
  state.status="ACTIVE_LOCAL_BUS";
  state.lastStartedAt=new Date().toISOString();
  started=true;
  emit({type:"HIVE_ONLINE",payload:{units:4576,motorsPerUnit:13,totalMotorAssignments:59488,
   transport:channel?"BroadcastChannel":"storage-event",remoteSync:"NOT_CONNECTED",lucyReview:"LUCY_REVIEW_PENDING"}});
  return status();
 }
 function status(){return Object.assign({},state,{started:started,transport:channel?"BroadcastChannel":(started?"storage-event":"none")});}
 function subscribe(fn){
  if(typeof fn!=="function")throw new Error("SUBSCRIBER_MUST_BE_FUNCTION");
  listeners.push(fn);return function(){listeners=listeners.filter(function(x){return x!==fn;});};
 }
 function addressUnit(index){
  if(!swarm||typeof swarm.resolveUnit!=="function")throw new Error("SWARM_RUNTIME_NOT_READY");
  return swarm.resolveUnit(index);
 }
 function dispatchMotor(index,motorId,input){
  if(!cognition||typeof cognition.runUnitMotor!=="function")return Promise.reject(new Error("UNIT_MOTOR_RUNTIME_NOT_READY"));
  var unit=addressUnit(index);
  emit({type:"UNIT_TASK_STARTED",payload:{unitId:unit.id,unitLevel:unit.level,motorId:motorId}});
  return cognition.runUnitMotor(index,motorId,input||{}).then(function(result){
   emit({type:"UNIT_TASK_COMPLETED",payload:{unitId:unit.id,motorId:motorId,ok:true}});
   return result;
  }).catch(function(error){
   emit({type:"UNIT_TASK_FAILED",payload:{unitId:unit.id,motorId:motorId,error:String(error&&error.message||error)}});
   throw error;
  });
 }
 function syncRoster(){
  if(!cognition||!swarm)return {ok:false,status:"RUNTIME_NOT_READY"};
  var motor=cognition.motorStatus(),colony=swarm.stats();
  var report={ok:true,status:"LOCAL_ROSTER_SYNCHRONIZED",bees:motor.beeCount,
   units:colony.totalUnits,motorsPerUnit:colony.motorsPerUnit,
   totalMotorAssignments:colony.totalMotorAssignments,
   remoteSync:"NOT_CONNECTED",lucyReview:"LUCY_REVIEW_PENDING"};
  emit({type:"ROSTER_SYNC_CHECK",payload:report});return report;
 }
 var api=Object.freeze({version:"1.1.0",start:start,status:status,subscribe:subscribe,
  emit:emit,addressUnit:addressUnit,dispatchMotor:dispatchMotor,syncRoster:syncRoster});
 Object.defineProperty(root,"CRYPY_HIVE_LIFE",{value:api,writable:false,configurable:false});
 function boot(attempt){
  if(root.CRYPY_HIVE_LIFE.start().status==="WAITING_RUNTIME_DEPENDENCIES"&&attempt<40)
   root.setTimeout(function(){boot(attempt+1);},250);
 }
 if(root.document&&root.document.readyState==="loading")root.document.addEventListener("DOMContentLoaded",function(){boot(0);},{once:true});
 else boot(0);
})(window);
