/* CRYPY WEB3.1 — Motor cognitivo local das 13 IAs nanobots.
 * Sem APIs, sem rede, sem execução de código recebido.
 * Motor determinístico de memória, recuperação, reflexão baseada em evidências
 * e aprendizagem incremental. Não é um LLM nem gera raciocínio aberto.
 */
(function(root){
  "use strict";
  if(root.CRYPY_NANOBEE_COGNITION) return;

  var VERSION="1.0.0";
  var DB_NAME="crypy-nanobee-cognition";
  var DB_VERSION=1;
  var STORE="records";
  var PREFIX="crypy.nanobee.memory.v1.";
  var identities=[
    ["abe-01","SENTINELA","Validação de integridade, riscos e escopo",["segurança","integridade","risco","escopo","política"]],
    ["abe-02","EXPLORADORA","Descoberta de lacunas, relações e inconsistências",["exploração","lacuna","relação","inconsistência","pesquisa"]],
    ["abe-03","INDEXADORA","Organização, extração e indexação de conhecimento",["índice","fonte","documento","metadados","catalogação"]],
    ["abe-04","ANALISTA","Classificação, comparação e síntese de evidências",["análise","comparação","evidência","classificação","síntese"]],
    ["abe-05","MEMÓRIA","Consolidação de lembranças, contexto e proveniência",["memória","contexto","histórico","proveniência","recuperação"]],
    ["abe-06","CONECTORA","Modelagem de relações e propostas de integração",["integração","interface","conexão","módulo","mensagem"]],
    ["abe-07","TESTADORA","Casos de teste, validação e diagnóstico",["teste","validação","erro","diagnóstico","qualidade"]],
    ["abe-08","DOCUMENTADORA","Registro técnico, explicações e documentação",["documentação","registro","manual","explicação","relatório"]],
    ["abe-09","OTIMIZADORA","Identificação de oportunidades de melhoria",["otimização","desempenho","melhoria","eficiência","refatoração"]],
    ["abe-10","MONITORA","Observação de sinais, métricas e mudanças",["monitoramento","métrica","sinal","mudança","tendência"]],
    ["abe-11","SINCRONIZADORA","Coerência e sincronização entre componentes",["sincronização","coerência","consistência","versão","estado"]],
    ["abe-12","APRENDIZ","Extração de lições e atualização de competências",["aprendizagem","lição","experiência","competência","padrão"]],
    ["abe-13","COORDENADORA","Orquestração local de análises e consolidação",["coordenação","prioridade","síntese","planejamento","distribuição"]]
  ].map(function(x){return {id:x[0],name:x[1],purpose:x[2],domains:x[3]};});

  var memoryFallback=Object.create(null);
  var dbPromise=null;
  function openDb(){
    if(dbPromise) return dbPromise;
    if(!root.indexedDB){dbPromise=Promise.resolve(null);return dbPromise;}
    dbPromise=new Promise(function(resolve){
      try{
        var req=root.indexedDB.open(DB_NAME,DB_VERSION);
        req.onupgradeneeded=function(){
          var db=req.result;
          if(!db.objectStoreNames.contains(STORE)){
            var store=db.createObjectStore(STORE,{keyPath:"id"});
            store.createIndex("beeId","beeId",{unique:false});
          }
        };
        req.onsuccess=function(){resolve(req.result);};
        req.onerror=function(){resolve(null);};
        req.onblocked=function(){resolve(null);};
      }catch(e){resolve(null);}
    });
    return dbPromise;
  }
  function allRecords(){
    return openDb().then(function(db){
      if(!db) return Object.keys(memoryFallback).map(function(k){return memoryFallback[k];});
      return new Promise(function(resolve){
        try{
          var tx=db.transaction(STORE,"readonly"),req=tx.objectStore(STORE).getAll();
          req.onsuccess=function(){resolve(req.result||[]);};
          req.onerror=function(){resolve([]);};
        }catch(e){resolve([]);}
      });
    });
  }
  function putRecord(record){
    return openDb().then(function(db){
      if(!db){memoryFallback[record.id]=record;return record;}
      return new Promise(function(resolve,reject){
        try{
          var tx=db.transaction(STORE,"readwrite");
          tx.objectStore(STORE).put(record);
          tx.oncomplete=function(){resolve(record);};
          tx.onerror=function(){reject(tx.error||new Error("Falha ao gravar memória local."));};
          tx.onabort=function(){reject(tx.error||new Error("Gravação local cancelada."));};
        }catch(e){reject(e);}
      });
    });
  }
  function deleteRecord(id){
    return openDb().then(function(db){
      if(!db){delete memoryFallback[id];return true;}
      return new Promise(function(resolve){
        try{var tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).delete(id);tx.oncomplete=function(){resolve(true);};tx.onerror=function(){resolve(false);};}
        catch(e){resolve(false);}
      });
    });
  }
  function bee(id){
    for(var i=0;i<identities.length;i++) if(identities[i].id===id) return identities[i];
    throw new Error("Identidade de nanobee desconhecida: "+id);
  }
  function cleanText(value,max){
    return String(value==null?"":value).replace(/<[^>]*>/g," ").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g," ").replace(/\s+/g," ").trim().slice(0,max||12000);
  }
  function looksLikeSecret(value){
    return /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bBearer\s+[A-Za-z0-9._~+\/-]{16,}|(?:api[_-]?key|client[_-]?secret|password|senha|access[_-]?token)\s*[:=]\s*[^\s]{8,}/i.test(value);
  }
  function tokens(text){
    return cleanText(text,12000).toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").match(/[a-z0-9_]{2,}/g)||[];
  }
  function unique(arr){var seen=Object.create(null);return arr.filter(function(x){if(seen[x])return false;seen[x]=true;return true;});}
  function scoreRecord(record,queryTokens,domains){
    var words=tokens(record.text+" "+(record.tags||[]).join(" ")+" "+(record.title||""));
    if(!words.length) return 0;
    var counts=Object.create(null);words.forEach(function(w){counts[w]=(counts[w]||0)+1;});
    var score=0;
    queryTokens.forEach(function(q){if(counts[q]) score+=1+Math.log(1+counts[q]);});
    if(domains&&domains.length&&(record.tags||[]).some(function(t){return domains.indexOf(String(t).toLowerCase())>=0;})) score+=1.5;
    var age=Math.max(0,Date.now()-(record.createdAt||Date.now()));
    score*=1/(1+age/(1000*60*60*24*365*3));
    return score;
  }
  function makeId(){return "mem-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10);}
  function remember(beeId,input){
    var profile=bee(beeId),data=input||{};
    if(data.authorized!==true) return Promise.reject(new Error("Confirme que este conteúdo pode ser guardado nesta memória local."));
    var text=cleanText(data.text,12000),title=cleanText(data.title,180);
    if(!text) return Promise.reject(new Error("A memória não pode ficar vazia."));
    if(looksLikeSecret(text+" "+title)) return Promise.reject(new Error("Conteúdo parece conter credencial/segredo; não será armazenado."));
    var record={
      id:makeId(),beeId:profile.id,beeName:profile.name,title:title,text:text,
      tags:unique((Array.isArray(data.tags)?data.tags:[]).map(function(t){return cleanText(t,48).toLowerCase();}).filter(Boolean)).slice(0,20),
      source:cleanText(data.source||"entrada autorizada pelo usuário",180),
      confidence:Math.max(0,Math.min(1,Number(data.confidence==null?0.7:data.confidence)||0)),
      kind:cleanText(data.kind||"experience",40),
      createdAt:Date.now(),version:1,approvedByUser:true
    };
    return putRecord(record).then(function(){return record;});
  }
  function recall(beeId,query,limit){
    bee(beeId);
    var q=tokens(query);
    if(!q.length) return Promise.resolve([]);
    return allRecords().then(function(records){
      return records.filter(function(r){return r.beeId===beeId;}).map(function(r){return {record:r,score:scoreRecord(r,q,[])};})
        .filter(function(x){return x.score>0;}).sort(function(a,b){return b.score-a.score;})
        .slice(0,Math.max(1,Math.min(20,limit||5))).map(function(x){return {id:x.record.id,title:x.record.title,text:x.record.text,tags:x.record.tags,source:x.record.source,confidence:x.record.confidence,score:Number(x.score.toFixed(4)),createdAt:x.record.createdAt};});
    });
  }
  function think(beeId,question,options){
    var profile=bee(beeId),q=cleanText(question,1000);
    if(!q) return Promise.reject(new Error("Informe uma pergunta ou objetivo."));
    return recall(beeId,q,(options&&options.limit)||5).then(function(evidence){
      var matched=evidence.length>0;
      var terms=tokens(q);
      return {
        bee:{id:profile.id,name:profile.name,specialty:profile.purpose},
        question:q,
        mode:"LOCAL_EVIDENCE_REASONER",
        generatedByModel:false,
        answer:matched
          ?"Encontrei "+evidence.length+" memória(s) relacionada(s). A síntese abaixo usa somente os registros locais recuperados; confirme se as fontes continuam corretas."
          :"Ainda não há memória local suficiente para responder com evidência. Registre uma experiência ou conhecimento autorizado para ampliar a base desta abelha.",
        evidence:evidence,
        matchedTerms:terms,
        gaps:matched?[]:["Conhecimento local relacionado à pergunta ainda não registrado."],
        nextStep:matched?"Revisar as evidências e registrar uma conclusão validada.":"Adicionar uma fonte autorizada ou uma experiência confirmada.",
        createdAt:Date.now()
      };
    });
  }
  function learn(beeId,input){
    var data=Object.assign({},input||{});
    data.kind="validated_lesson";
    data.tags=(data.tags||[]).concat(["aprendizagem_incremental"]);
    return remember(beeId,data).then(function(record){
      return {beeId:beeId,memoryId:record.id,learning:"LESSON_ADDED_TO_LOCAL_MEMORY",evolution:"KNOWLEDGE_BASE_EXPANDED",modelWeightsChanged:false,codeChanged:false};
    });
  }
  function collaborate(fromId,toId,message,options){
    var from=bee(fromId),to=bee(toId),body=cleanText(message,4000);
    if(!body) return Promise.reject(new Error("Mensagem entre abelhas vazia."));
    return remember(toId,{authorized:!!(options&&options.authorized),title:"Mensagem de colaboração de "+from.name,text:body,tags:["colaboração",from.name.toLowerCase()],source:"mensagem local de "+from.id,kind:"collaboration",confidence:0.6})
      .then(function(record){return {from:from.id,to:to.id,memoryId:record.id,status:"STORED_IN_RECIPIENT_LOCAL_MEMORY",networkUsed:false};});
  }
  function profiles(){return identities.map(function(p){return {id:p.id,name:p.name,purpose:p.purpose,domains:p.domains.slice(),memory:"LOCAL_BROWSER_STORAGE",intelligenceMode:"DETERMINISTIC_EVIDENCE_ENGINE"};});}
  function stats(beeId){
    if(beeId) bee(beeId);
    return allRecords().then(function(records){
      var selected=records.filter(function(r){return !beeId||r.beeId===beeId;});
      return {version:VERSION,engine:"LOCAL_NO_API",storage:root.indexedDB?"INDEXEDDB_WITH_FALLBACK":"LOCAL_MEMORY_FALLBACK",totalMemories:selected.length,byBee:identities.map(function(p){return {id:p.id,name:p.name,count:selected.filter(function(r){return r.beeId===p.id;}).length};}).filter(function(x){return !beeId||x.id===beeId;}),networkCalls:0,modelInference:false};
    });
  }
  function forget(beeId,memoryId){
    bee(beeId);
    return allRecords().then(function(records){
      var record=records.filter(function(r){return r.id===memoryId&&r.beeId===beeId;})[0];
      if(!record) return false;
      return deleteRecord(memoryId);
    });
  }
  function exportMemory(beeId){
    if(beeId) bee(beeId);
    return allRecords().then(function(records){return records.filter(function(r){return !beeId||r.beeId===beeId;}).map(function(r){return Object.assign({},r);});});
  }
  var api=Object.freeze({
    version:VERSION,mode:"LOCAL_NO_API",networkCalls:0,modelInference:false,
    identities:profiles,remember:remember,recall:recall,think:think,learn:learn,
    collaborate:collaborate,stats:stats,forget:forget,exportMemory:exportMemory
  });
  Object.defineProperty(root,"CRYPY_NANOBEE_COGNITION",{value:api,writable:false,configurable:false});
})(window);
