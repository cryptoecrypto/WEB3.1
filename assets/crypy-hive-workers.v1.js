/* CRYPY WEB3.1 — fila local de tarefas e memória individual por unidade.
 * Escopo: navegador/origem atual. Não oferece sincronização remota nem autonomia externa.
 * Cada tarefa chama um dos motores compartilhados sob demanda; não cria processos por nanobot.
 */
(function(root){
 "use strict";
 if(root.CRYPY_HIVE_WORKERS)return;
 var DB_NAME="crypy-hive-unit-memory-v1",DB_VERSION=1,STORE="unit_records";
 var dbPromise=null,volatile=Object.create(null),queue=[],tasks=Object.create(null),listeners=[];
 var running=false,sequence=0,completed=0,failed=0;
 var MAX_PENDING=500;
 var MOTOR_IDS=["creativity","resilience","memory","learning","reasoning","planning","perception","communication","collaboration","adaptation","verification","security","evolution"];
 function now(){return new Date().toISOString();}
 function emit(type,payload){var e={schema:"crypy-hive-worker-event-v1",type:type,at:now(),payload:payload||{}};
  listeners.slice().forEach(function(fn){try{fn(e);}catch(_){}});
  try{if(root.CRYPY_HIVE_LIFE)root.CRYPY_HIVE_LIFE.emit({type:"WORKER_"+type,payload:e.payload});}catch(_){}
  return e;
 }
 function openDb(){
  if(dbPromise)return dbPromise;
  if(!root.indexedDB){dbPromise=Promise.resolve(null);return dbPromise;}
  dbPromise=new Promise(function(resolve){try{
   var req=root.indexedDB.open(DB_NAME,DB_VERSION);
   req.onupgradeneeded=function(){var db=req.result;if(!db.objectStoreNames.contains(STORE)){
    var st=db.createObjectStore(STORE,{keyPath:"id"});st.createIndex("unitId","unitId",{unique:false});}};
   req.onsuccess=function(){resolve(req.result);};req.onerror=function(){resolve(null);};req.onblocked=function(){resolve(null);};
  }catch(_){resolve(null);}});
  return dbPromise;
 }
 function validUnit(n){n=Number(n);if(!Number.isSafeInteger(n)||n<1||n>2379)throw new Error("UNIT_INDEX_OUT_OF_RANGE");return n;}
 function unitId(n){var cognition=root.CRYPY_NANOBEE_COGNITION;if(!cognition||!cognition.resolveNanobotUnit)throw new Error("COGNITION_NOT_READY");return cognition.resolveNanobotUnit(validUnit(n)).id;}
 function put(record){return openDb().then(function(db){if(!db){volatile[record.id]=record;return record;}
  return new Promise(function(resolve,reject){try{var tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(record);tx.oncomplete=function(){resolve(record);};tx.onerror=function(){reject(tx.error||new Error("MEMORY_WRITE_FAILED"));};}catch(e){reject(e);}});
 });}
 function readAll(id){return openDb().then(function(db){if(!db)return Object.keys(volatile).map(function(k){return volatile[k];}).filter(function(x){return x.unitId===id;});
  return new Promise(function(resolve){try{var tx=db.transaction(STORE,"readonly"),idx=tx.objectStore(STORE).index("unitId"),req=idx.getAll(id);
   req.onsuccess=function(){resolve(req.result||[]);};req.onerror=function(){resolve([]);};}catch(_){resolve([]);}});
 });}
 function remember(index,data){
  var id=unitId(index),d=data||{},body=String(d.text||"").trim();
  if(!body) return Promise.reject(new Error("MEMORY_TEXT_REQUIRED"));
  if(d.authorized!==true)return Promise.reject(new Error("EXPLICIT_AUTHORIZATION_REQUIRED"));
  var record={id:id+"::"+Date.now().toString(36)+"::"+(++sequence),unitId:id,unitIndex:Number(index),
   title:String(d.title||"Registro do nanobot").slice(0,180),text:body.slice(0,12000),
   source:String(d.source||"WEB3.1 local").slice(0,240),tags:Array.isArray(d.tags)?d.tags.slice(0,20).map(String):[],
   createdAt:now(),scope:"LOCAL_BROWSER_ORIGIN"};
  return put(record).then(function(saved){emit("MEMORY_SAVED",{unitId:id,recordId:saved.id});return saved;});
 }
 function recall(index,limit){var id=unitId(index),n=Math.max(1,Math.min(100,Number(limit)||20));
  return readAll(id).then(function(rows){return rows.sort(function(a,b){return b.createdAt.localeCompare(a.createdAt);}).slice(0,n);});
 }
 function enqueue(spec){
  var s=spec||{},index=validUnit(s.unitIndex),motor=String(s.motorId||"");
  if(MOTOR_IDS.indexOf(motor)<0)throw new Error("UNKNOWN_MOTOR");
  if(queue.length>=MAX_PENDING)throw new Error("TASK_QUEUE_FULL");
  var uid=unitId(index),id="hive-task-"+Date.now().toString(36)+"-"+(++sequence);
  var task={id:id,unitIndex:index,unitId:uid,motorId:motor,input:s.input||{},status:"QUEUED",createdAt:now(),startedAt:null,finishedAt:null,result:null,error:null};
  tasks[id]=task;queue.push(task);emit("TASK_QUEUED",{taskId:id,unitId:uid,motorId:motor,queueLength:queue.length});
  pump();return Object.assign({},task);
 }
 function pump(){
  if(running)return;running=true;
  Promise.resolve().then(async function(){
   while(queue.length){
    var task=queue.shift();task.status="RUNNING";task.startedAt=now();emit("TASK_STARTED",{taskId:task.id,unitId:task.unitId,motorId:task.motorId});
    try{
     var cognition=root.CRYPY_NANOBEE_COGNITION;
     if(!cognition||typeof cognition.runUnitMotor!=="function")throw new Error("COGNITION_RUNTIME_NOT_READY");
     task.result=await cognition.runUnitMotor(task.unitIndex,task.motorId,task.input);
     task.status="COMPLETED";completed++;emit("TASK_COMPLETED",{taskId:task.id,unitId:task.unitId,motorId:task.motorId,result:task.result});
    }catch(e){task.status="FAILED";task.error=String(e&&e.message||e);failed++;emit("TASK_FAILED",{taskId:task.id,unitId:task.unitId,error:task.error});}
    task.finishedAt=now();
   }
  }).catch(function(e){emit("QUEUE_ERROR",{error:String(e&&e.message||e)});}).then(function(){running=false;if(queue.length)pump();});
 }
 function getTask(id){var t=tasks[String(id)];return t?JSON.parse(JSON.stringify(t)):null;}
 function status(){return {status:"LOCAL_TASK_QUEUE_READY",scope:"SAME_BROWSER_ORIGIN",pending:queue.length,running:running,
  completed:completed,failed:failed,maxPending:MAX_PENDING,motors:MOTOR_IDS.slice(),remoteSync:"NOT_CONNECTED",lucyDefender:"NOT_CONNECTED"};}
 function subscribe(fn){if(typeof fn!=="function")throw new Error("SUBSCRIBER_MUST_BE_FUNCTION");listeners.push(fn);return function(){listeners=listeners.filter(function(x){return x!==fn;});};}
 var api=Object.freeze({version:"1.0.0",status:status,enqueue:enqueue,getTask:getTask,subscribe:subscribe,
  remember:remember,recall:recall,resolveUnit:function(n){return root.CRYPY_NANOBEE_COGNITION.resolveNanobotUnit(validUnit(n));}});
 Object.defineProperty(root,"CRYPY_HIVE_WORKERS",{value:api,writable:false,configurable:false});
})(window);
