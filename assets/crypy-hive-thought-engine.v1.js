/* CRYPY WEB3.1 — Motor de Pensamento e Comunicação da Colmeia.
 * Pensamento = inferência BABY + mensagem autenticada no barramento persistente.
 * Não é telepatia, não cria LLMs independentes nem executa comandos recebidos.
 */
(function(root){
 "use strict";
 if(root.CRYPY_HIVE_THOUGHT_ENGINE)return;
 var API="https://baby-site-auth-production.up.railway.app";
 var CLIENT="web3.1-thought-engine",REPO="WEB3.1",source=null,listeners=[],lastSeq=0,connected=false;
 var state={status:"STOPPED",transport:"authenticated-sse",received:0,sent:0,lastError:null};
 function emit(type,data){var e={type:type,at:new Date().toISOString(),data:data||{}};listeners.slice().forEach(function(fn){try{fn(e);}catch(_){}});return e;}
 function subscribe(fn){if(typeof fn!=="function")throw new Error("LISTENER_REQUIRED");listeners.push(fn);return function(){listeners=listeners.filter(function(x){return x!==fn;});};}
 function status(){return Object.assign({},state,{connected:connected,lastSeq:lastSeq});}
 function safeText(value,max){var s=String(value||"").trim().slice(0,max||6000);if(!s)throw new Error("THOUGHT_TEXT_REQUIRED");if(/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b|\bAKIA[0-9A-Z]{16}\b/i.test(s))throw new Error("POSSIBLE_SECRET_BLOCKED");return s;}
 function publishThought(content,options){
  var o=options||{};if(o.authorized!==true) return Promise.reject(new Error("EXPLICIT_AUTHORIZATION_REQUIRED"));
  var text;try{text=safeText(content,6000);}catch(e){return Promise.reject(e);}
  var recipients=Array.isArray(o.recipients)&&o.recipients.length?o.recipients.slice(0,13):["ALL"];
  var payload={messageId:"thought-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8),
   topic:String(o.topic||"colony.shared-thought").replace(/[^a-z0-9._:-]/gi,"-").slice(0,100),
   recipientIds:recipients,correlationId:String(o.correlationId||payloadId()).slice(0,100),
   senderId:String(o.senderId||"BABY-V13").replace(/[^a-z0-9._:-]/gi,"-").slice(0,80),content:text};
  return root.fetch(API+"/api/bridge/events",{method:"POST",credentials:"include",cache:"no-store",
   headers:{"content-type":"application/json"},body:JSON.stringify({repository:REPO,clientId:CLIENT,type:"thought.message",payload:payload})})
   .then(function(r){return r.json().catch(function(){return {};}).then(function(data){if(!r.ok)throw new Error(data.error||("THOUGHT_BUS_HTTP_"+r.status));state.sent++;emit("THOUGHT_SENT",{messageId:payload.messageId,recipients:recipients,receipt:data.event&&data.event.seq});return data;});})
   .catch(function(e){state.lastError=String(e.message||e);throw e;});
 }
 function payloadId(){return "corr-"+Date.now().toString(36);}
 function receive(event){
  if(!event||event.type!=="thought.message"||!event.payload)return;
  if(Number(event.seq)<=lastSeq)return;lastSeq=Number(event.seq)||lastSeq;
  var p=event.payload,targets=Array.isArray(p.recipientIds)?p.recipientIds:[];
  if(targets.indexOf("ALL")<0&&targets.indexOf("WEB3.1")<0&&targets.indexOf("BABY")<0)return;
  state.received++;
  emit("THOUGHT_RECEIVED",{seq:event.seq,from:p.senderId||event.repository,topic:p.topic,content:p.content,repository:event.repository,at:event.createdAt});
 }
 function start(){
  if(connected&&source)return Promise.resolve(status());
  var cognition=root.CRYPY_NANOBEE_COGNITION;
  if(!cognition||typeof cognition.connectBaby!=="function")return Promise.reject(new Error("BABY_COGNITION_RUNTIME_NOT_READY"));
  state.status="AUTHENTICATING";
  return cognition.connectBaby().then(function(check){
   if(!check.connected||check.sessionAuthenticated!==true)throw new Error("BABY_AUTHENTICATED_SESSION_REQUIRED");
   if(typeof root.EventSource!=="function")throw new Error("EVENTSOURCE_UNAVAILABLE");
   source=new root.EventSource(API+"/api/bridge/stream?since="+encodeURIComponent(lastSeq),{withCredentials:true});
   source.addEventListener("crypy",function(e){try{receive(JSON.parse(e.data));}catch(err){state.lastError=String(err.message||err);}});
   source.onopen=function(){connected=true;state.status="CONNECTED";state.lastError=null;emit("THOUGHT_CHANNEL_CONNECTED",status());};
   source.onerror=function(){connected=false;state.status="RECONNECTING";};
   return status();
  }).catch(function(e){state.status="ERROR";state.lastError=String(e.message||e);throw e;});
 }
 function stop(){if(source){source.close();source=null;}connected=false;state.status="STOPPED";emit("THOUGHT_CHANNEL_STOPPED",status());return status();}
 function thinkAndShare(question,options){
  var o=options||{};if(o.authorized!==true||o.confirmCost!==true)return Promise.reject(new Error("THINKING_REQUIRES_AUTHORIZATION_AND_COST_CONFIRMATION"));
  var cognition=root.CRYPY_NANOBEE_COGNITION;
  if(!cognition||typeof cognition.askBee!=="function")return Promise.reject(new Error("BABY_COGNITION_RUNTIME_NOT_READY"));
  var q;try{q=safeText(question,5000);}catch(e){return Promise.reject(e);}
  var beeId=o.beeId||"abe-07";
  return cognition.askBee(beeId,q).then(function(result){
   var thought=safeText(result.reply||"",6000);
   return publishThought(thought,{authorized:true,recipients:o.recipients||["ALL"],topic:o.topic||"colony.reasoning",senderId:result.identity&&result.identity.name||beeId})
    .then(function(receipt){return {ok:true,central:"BABY V13",thinker:beeId,reply:thought,receipt:receipt,transport:"PERSISTENT_GLOBAL_EVENT_BUS"};});
  });
 }
 var api=Object.freeze({version:"1.0.0",start:start,stop:stop,status:status,subscribe:subscribe,publishThought:publishThought,thinkAndShare:thinkAndShare});
 Object.defineProperty(root,"CRYPY_HIVE_THOUGHT_ENGINE",{value:api,writable:false,configurable:false});
})(window);
