/* CRYPY WEB3.1 — ciclo de vida e barramento local da Colmeia.
 * Sincroniza eventos entre abas do mesmo navegador/origem.
 * Não declara sincronização remota, inferência independente ou processos físicos.
 */
(function(root){
 "use strict";
 if(root.CRYPY_HIVE_LIFE)return;
 var cognition=root.CRYPY_NANOBEE_COGNITION;
 var swarm=root.CRYPY_NANOBEE_SWARM;
 var KEY="crypy.hive.bus.v1";
 var CHANNEL="crypy-hive-v1";
 var channel=null, listeners=[], started=false, sequence=0;
 var taskQueue=[],activeTasks=0,inFlight=Object.create(null),MAX_ACTIVE_TASKS=2,MAX_QUEUED_TASKS=64;
 var state={status:"WAITING_RUNTIME",scope:"SAME_ORIGIN_BROWSER_TABS",
  primaryBees:13,secondaryBees:169,nanobots:2197,totalUnits:2379,
  motorsPerUnit:13,totalMotorAssignments:30927,materializedUnits:0,
  remoteSync:"NOT_CONNECTED",lucyReview:"INDEPENDENT_GATE_PENDING"};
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
  subscribe(function(packet){
   var visual=root.CRYPY_NANOBOT_GROUPS;
   if(packet.type==="BABY_GRAPHICS_QUERY"&&visual&&Array.isArray(visual.groups)){
    emit({type:"HIVE_GRAPHICS_PRESENT",payload:{groups:visual.groups.length}});
   }
  });
  state.status="ACTIVE_LOCAL_BUS";
  state.lastStartedAt=new Date().toISOString();
  started=true;
  emit({type:"HIVE_ONLINE",payload:{units:2379,motorsPerUnit:13,transport:channel?"BroadcastChannel":"storage-event"}});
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
 function pumpTasks(){
  while(activeTasks<MAX_ACTIVE_TASKS&&taskQueue.length){
   (function(task){
    activeTasks++;
    emit({type:"UNIT_TASK_STARTED",payload:{unitId:task.unit.id,unitLevel:task.unit.level,motorId:task.motorId,active:activeTasks,queued:taskQueue.length}});
    Promise.resolve().then(function(){return cognition.runUnitMotor(task.index,task.motorId,task.input);})
     .then(function(result){task.resolve(result);emit({type:"UNIT_TASK_COMPLETED",payload:{unitId:task.unit.id,motorId:task.motorId,ok:true}});})
     .catch(function(error){task.reject(error);emit({type:"UNIT_TASK_FAILED",payload:{unitId:task.unit.id,motorId:task.motorId,error:String(error&&error.message||error)}});})
     .then(function(){activeTasks--;if(task.dedupeKey)delete inFlight[task.dedupeKey];pumpTasks();});
   })(taskQueue.shift());
  }
 }
 function dispatchMotor(index,motorId,input){
  if(!cognition||typeof cognition.runUnitMotor!=="function")return Promise.reject(new Error("UNIT_MOTOR_RUNTIME_NOT_READY"));
  var unit;
  try{unit=addressUnit(index);}catch(error){return Promise.reject(error);}
  var payload=input||{},dedupeKey=payload.taskId?String(index)+":"+String(motorId)+":"+String(payload.taskId):"";
  if(dedupeKey&&inFlight[dedupeKey])return inFlight[dedupeKey];
  if(taskQueue.length>=MAX_QUEUED_TASKS)return Promise.resolve({ok:false,status:"QUEUE_FULL",retryable:true});
  var resolveTask,rejectTask;
  var promise=new Promise(function(resolve,reject){resolveTask=resolve;rejectTask=reject;});
  var task={index:index,motorId:motorId,input:payload,unit:unit,dedupeKey:dedupeKey,resolve:resolveTask,reject:rejectTask};
  if(dedupeKey)inFlight[dedupeKey]=promise;
  taskQueue.push(task);
  emit({type:"UNIT_TASK_QUEUED",payload:{unitId:unit.id,motorId:motorId,active:activeTasks,queued:taskQueue.length,deduplicated:!!dedupeKey}});
  pumpTasks();
  return promise;
 }
 function queueStats(){return {active:activeTasks,queued:taskQueue.length,maxActive:MAX_ACTIVE_TASKS,maxQueued:MAX_QUEUED_TASKS,deduplicatedInFlight:Object.keys(inFlight).length};}
 function syncRoster(){
  if(!cognition||!swarm)return {ok:false,status:"RUNTIME_NOT_READY"};
  var motor=cognition.motorStatus(),colony=swarm.stats();
  var report={ok:true,status:"LOCAL_ROSTER_SYNCHRONIZED",bees:motor.beeCount,
   units:colony.totalUnits,motorsPerUnit:colony.motorsPerUnit,
   totalMotorAssignments:colony.totalMotorAssignments,
   remoteSync:"NOT_CONNECTED",lucyReview:"INDEPENDENT_GATE_PENDING"};
  emit({type:"ROSTER_SYNC_CHECK",payload:report});return report;
 }
 var api=Object.freeze({version:"1.0.0",start:start,status:status,subscribe:subscribe,
  emit:emit,addressUnit:addressUnit,dispatchMotor:dispatchMotor,queueStats:queueStats,syncRoster:syncRoster});
 Object.defineProperty(root,"CRYPY_HIVE_LIFE",{value:api,writable:false,configurable:false});
 function boot(attempt){
  if(root.CRYPY_HIVE_LIFE.start().status==="WAITING_RUNTIME_DEPENDENCIES"&&attempt<40)
   root.setTimeout(function(){boot(attempt+1);},250);
 }
 if(root.document&&root.document.readyState==="loading")root.document.addEventListener("DOMContentLoaded",function(){boot(0);},{once:true});
 else boot(0);
})(window);
