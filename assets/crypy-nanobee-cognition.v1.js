/* CRYPY WEB3.1 — Motor cognitivo local das 13 IAs nanobots.
 * Sem APIs, sem rede, sem execução de código recebido.
 * Motor determinístico de memória, recuperação, reflexão baseada em evidências
 * e aprendizagem incremental. Não é um LLM nem gera raciocínio aberto.
 */
(function(root){
  "use strict";
  if(root.CRYPY_NANOBEE_COGNITION) return;

  var VERSION="1.2.0";
  var DB_NAME="crypy-nanobee-cognition";
  var DB_VERSION=1;
  var STORE="records";
  var PREFIX="crypy.nanobee.memory.v1.";
  var identities=[
    ["abe-01","MEL","Produção de mel e cura simbólica; organiza energia e registra regras de gotas/CCG.",["mel","cura","energia","ccg"],"Produtora de Mel / Cura","Âmbar dourado + preto","Mel cura energia","1 gota = 10 CCG","Lenta se o mel acabar","100 gotas por dia","/assets-bee/bee1.jpeg"],
    ["abe-02","VIVA","Energia e velocidade; controla janelas de turbo e pausas do perfil.",["energia","velocidade","turbo","mineração"],"Energia / Velocidade","Amarelo choque + preto","Turbo, voa mais rápido","Mineração 2x mais rápida","Gasta energia rápido","10s turbo, 5s pausa","/assets-bee/bee2.jpeg"],
    ["abe-03","LUA","Guardiã noturna; aplica regras de visibilidade e bônus noturno no modo de simulação.",["noite","visão","calma","ccg"],"Guardiã da Noite","Branco cera + amarelo pálido","Vê no escuro, acalma","+50% CCG à noite","Fraca no sol do meio-dia","Poder total só à noite","/assets-bee/bee3.jpeg"],
    ["abe-04","FLOR","Jardinagem; acompanha flores plantadas e seus limites no modo de simulação.",["flores","jardim","sol","água"],"Jardineira","Amarelo ouro + rosa suave","Faz flor nascer onde pousa","Cada flor = +5 CCG por dia","Precisa de sol e água","13 flores por vez","/assets-bee/bee4.jpeg"],
    ["abe-05","FAÍSCA","Fogo e cristal vermelho; identifica erros e sinaliza ameaças sem executar ações destrutivas.",["fogo","cristal","segurança","erros"],"Fogo / Cristal Vermelho","Cristal vermelho + preto + ouro","Faísca queima vírus e erro","Queima taxa, economiza CCG","Molhou, apaga 3s","3 faíscas por vez","/assets-bee/bee5.jpeg"],
    ["abe-06","ECO","Som e mensagens; organiza alertas e avisos de eventos do ecossistema.",["som","mensagens","alertas","ccg"],"Som / Mensageira","Preto + amarelo ouro","Ouve tudo a 100 metros","Avisa quando CCG vai subir","Grita muito, fica rouca","Eco dura 3s","/assets-bee/bee6.jpeg"],
    ["abe-07","LIA","Inteligência e ideias; propõe estratégias e encaminha decisões ao BABY.",["inteligência","ideias","estratégia"],"Inteligência / Ideias","Branco cera + ouro","100 ideias por segundo","Cria estratégia que rende CCG","Pensa tanto que esquece de voar","Precisa do BABY pra decidir","/assets-bee/bee7.jpeg"],
    ["abe-08","BIT","Tecnologia e código; analisa um sistema por vez e prepara propostas de correção.",["tecnologia","código","sistemas","internet"],"Tecnologia / Código","Preto + âmbar digital","Entra e conserta sistema","Minera CCG sozinha 24h","Sem internet, fica lenta","1 sistema por vez","/assets-bee/bee8.jpeg"],
    ["abe-09","PRISMA","Cores e cristal; gerencia sete variações visuais e bônus configuráveis.",["cores","cristal","luz","temas"],"Cores / Cristal","Todas as cores + ouro","1 luz vira 7 cores","Cada cor = um bônus","Quebra se cair de alto","7 cores por vez","/assets-bee/bee9.jpeg"],
    ["abe-10","NOVA","Estrela e explosão de luz; representa limpeza visual com cooldown configurável.",["estrela","luz","limpeza","ccg"],"Estrela / Explosão","Amarelo ouro brilhante + branco","Explosão de luz que limpa tudo","Explosão rende 100 CCG","Depois dorme 10s","1 explosão por hora","/assets-bee/bee10.jpeg"],
    ["abe-11","AURA","Proteção da Colmeia; acompanha integridade e estados de proteção, sem prometer segurança financeira.",["proteção","aura","segurança","ccg"],"Proteção / Aura","Branco cera translúcido + ouro","Aura protege toda a Colmeia","Protege CCG — ninguém rouba","Se quebrar, precisa do BABY","Aura dura 1h, depois renova","/assets-bee/bee11.jpeg"],
    ["abe-12","LUCY BEE","Vice-líder iridescente; acompanha o BABY e revisa sinais defensivos, sem substituir a LUCY-DEFENDER independente.",["vice-liderança","iridescente","defesa","coordenação"],"Vice-líder / Iridescente","Iridescente — muda com a luz","Reflete ataque e vira luz","Aumenta valor de tudo que toca","Brilha demais, chama atenção","Só brilha se o BABY deixar","/assets-bee/bee12.jpeg"],
    ["abe-13","BABY BEE","Líder central; coordena as doze identidades, mantém contexto e encaminha decisões.",["liderança","memória","coordenação","decisão","colmeia"],"Líder da Colmeia / Cérebro Central","Amarelo ouro + preto + branco cera","Memória total, conecta todas","Multiplica CCG em todas as ações","Não pode ser copiado, não pode ser modificado","Nenhum — infinito","/assets-bee/bee13.jpeg"]
  ].map(function(x){return {id:x[0],name:x[1],purpose:x[2],domains:x[3],role:x[4],color:x[5],power:x[6],special:x[7],weakness:x[8],limit:x[9],visualAsset:x[10],lvl:"0–∞"};});

  var memoryFallback=Object.create(null);
  var BABY_API="https://baby-site-auth-production.up.railway.app";
  var babyNetworkCalls=0;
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

  function babyPost(path,payload){
    babyNetworkCalls+=1;
    return root.fetch(BABY_API+path,{
      method:"POST",credentials:"include",cache:"no-store",
      headers:{"content-type":"application/json"},
      body:JSON.stringify(payload||{})
    }).then(function(response){
      return response.json().catch(function(){return {};}).then(function(data){
        if(!response.ok) throw new Error("BABY "+path+" respondeu HTTP "+response.status+": "+(data.error||data.reason||"falha na ponte"));
        return data;
      });
    });
  }
  function babyGet(path){
    babyNetworkCalls+=1;
    return root.fetch(BABY_API+path,{method:"GET",credentials:"include",cache:"no-store"})
      .then(function(response){return response.json().catch(function(){return {};}).then(function(data){
        if(!response.ok) throw new Error("BABY "+path+" respondeu HTTP "+response.status);
        return data;
      });});
  }
  function connectBaby(){
    return Promise.all([babyGet("/health"),babyGet("/api/auth/session")]).then(function(results){
      var health=results[0],session=results[1];
      if(health.ok!==true) throw new Error("BABY não confirmou o health-check.");
      if(session.authenticated!==true){
        return {connected:false,serverReachable:true,sessionAuthenticated:false,central:"BABY V13",endpoint:BABY_API,version:health.version||null,reason:"Servidor BABY online, mas este navegador ainda não possui sessão autenticada."};
      }
      return Promise.all([babyGet("/api/agents/status"),babyGet("/api/nvidia/status")]).then(function(status){
        return {
          connected:true,serverReachable:true,sessionAuthenticated:true,central:"BABY V13",
          endpoint:BABY_API,version:health.version||null,
          agentOrchestrator:status[0],
          nvidia:status[1],
          executionGate:status[0].executionGate===true,
          network:"BABY_BACKEND_ONLY"
        };
      });
    });
  }
  function askIdentity(identity,question,options){
    var q=cleanText(question,6000);
    if(!q) return Promise.reject(new Error("Informe a pergunta para BABY."));
    var profile=identity;
    var system=[
      "Você é BABY V13, cérebro central conectado da Colmeia CRYPY.",
      "Responda à solicitação abaixo adotando a perspectiva especializada identificada, sem fingir que existe um modelo independente se a resposta é produzida pelo núcleo BABY.",
      "Identidade solicitada: "+profile.name+" ("+profile.id+").",
      "Grupo: "+profile.group+". Especialidade: "+profile.purpose+".",
      "Papel operacional: "+(profile.role||profile.name)+". Domínios prioritários: "+(profile.domains||[]).join(", ")+".",
      "Regra de especialização: raciocine primeiro dentro dos domínios desta identidade, indique evidências, lacunas e próximos passos verificáveis. Não assuma competências de outra abelha.",
      "Limites e cautelas desta identidade: "+[profile.weakness,profile.limit].filter(Boolean).join("; ")+".",
      "Preserve a identidade dos demais componentes. Não invente consultas, ações, conexões ou aprovações realizadas.",
      "A evolução intelectual é sem teto artificial. Segurança operacional, privacidade e autorização para ações externas permanecem aplicáveis.",
      "Responda em português brasileiro, com evidências e incertezas explícitas."
    ].join("\n");
    return babyPost("/api/baby/prepare-response",{query:q+" "+profile.name,limit:12}).then(function(prepared){
      var context=prepared.context||prepared;
      return babyPost("/api/nvidia/chat",{
        messages:[
          {role:"system",content:system},
          {role:"system",content:"Contexto recuperado da memória BABY. Pode estar incompleto; não invente o que não estiver aqui:\n"+JSON.stringify(context).slice(0,18000)},
          {role:"user",content:q}
        ],
        maxTokens:900,
        confirmFreeEndpoint:true
      }).then(function(result){
        var reply=cleanText(result.reply||"",12000);
        if(!reply) throw new Error("BABY não retornou resposta textual para "+profile.name+".");
        return {identity:{id:profile.id,name:profile.name,group:profile.group},question:q,reply:reply,central:"BABY V13",modelInvocation:"BABY_CENTRAL_MODEL",independentModel:false,contextRetrieved:true,createdAt:Date.now()};
      });
    });
  }
  var recipientIdentities=[
    {id:"lucy-defender",name:"LUCY-DEFENDER",group:"SECURITY_SENTINEL",purpose:"Revisão independente de segurança, ameaças, integridade e riscos; não concede aprovação em nome da LUCY."},
    {id:"alice",name:"ALICE",group:"AGENT",purpose:"Pesquisa, evidências e comparação de fontes."},
    {id:"dola",name:"DOLA",group:"AGENT",purpose:"Criatividade e direção visual."},
    {id:"chat",name:"CHAT",group:"AGENT",purpose:"Comunicação e organização de contexto."},
    {id:"mini",name:"MINI",group:"AGENT",purpose:"Análise objetiva e síntese."},
    {id:"nexus",name:"NEXUS",group:"AGENT",purpose:"Integração técnica e coordenação."},
    {id:"svt",name:"SVT",group:"AGENT",purpose:"Validação e consistência."},
    {id:"union",name:"UNION",group:"AGENT",purpose:"Colaboração entre módulos."},
    {id:"hera",name:"HERA",group:"AGENT",purpose:"Continuidade histórica e versões."},
    {id:"cosmos",name:"COSMOS",group:"AGENT",purpose:"Visão sistêmica e arquitetura."},
    {id:"bnb",name:"BNB",group:"AGENT",purpose:"Contexto do ecossistema BNB."},
    {id:"crypycoin",name:"CRYPYCOIN",group:"AGENT",purpose:"Contexto CRYPY COIN e utilidade."},
    {id:"icp",name:"ICP",group:"AGENT",purpose:"Ecossistema Internet Computer."},
    {id:"shiba-inu",name:"SHIBA INU",group:"AGENT",purpose:"Contexto do ecossistema Shiba Inu."}
  ];
  var OFFICIAL_AGENT_IDS=["alice","dola","chat","mini","nexus","svt","union","hera","cosmos","bnb","crypycoin","icp","shiba-inu"];
  function planAgents(question,agentIds){
    var q=cleanText(question,6000);
    if(!q) return Promise.reject(new Error("Informe a solicitação para os agentes."));
    var ids=agentIds==null?null:agentIds;
    if(ids!==null&&(!Array.isArray(ids)||!ids.length||ids.length>13||ids.some(function(id){return OFFICIAL_AGENT_IDS.indexOf(id)<0;}))) return Promise.reject(new Error("Lista de agentes inválida."));
    return babyPost("/api/agents/plan",{request:q,agentIds:ids}).then(function(result){
      return {central:"BABY V13",kind:"AGENT_ROUTING_PLAN",executionStarted:false,plan:result};
    });
  }
  function runAgents(question,agentIds,options){
    var q=cleanText(question,6000),opts=options||{};
    if(opts.confirmCost!==true) return Promise.reject(new Error("Execução de modelos exige confirmação explícita de custo por solicitação."));
    if(!Array.isArray(agentIds)||agentIds.length<1||agentIds.length>3||agentIds.some(function(id){return OFFICIAL_AGENT_IDS.indexOf(id)<0;})) return Promise.reject(new Error("Cada execução aceita de 1 a 3 agentes oficiais."));
    return babyPost("/api/agents/run",{request:q,agentIds:agentIds,confirmCost:true}).then(function(result){
      return {central:"BABY V13",kind:"REAL_AGENT_ORCHESTRATION",result:result};
    });
  }
  function consultRecipient(recipientId,question,options){
    var target=recipientIdentities.filter(function(x){return x.id===recipientId;})[0];
    if(!target) return Promise.reject(new Error("Destinatário não reconhecido."));
    if(target.group==="AGENT"){
      if(options&&options.confirmCost===true) return runAgents(question,[target.id],options);
      return planAgents(question,[target.id]);
    }
    if(target.group==="SECURITY_SENTINEL"){
      return Promise.resolve({
        identity:{id:target.id,name:target.name,group:target.group},
        connected:false,
        requestSent:false,
        reason:"O backend registra LUCY como defesa independente, mas não foi localizado um endpoint de inferência próprio da LUCY. Não vou simular resposta nem aprovação da sentinela.",
        nextStep:"Disponibilizar endpoint autenticado da LUCY ou consumidor de fila próprio."
      });
    }
    return Promise.reject(new Error("Grupo de destinatário sem rota de integração."));
  }
  function askBee(beeId,question){
    var p=bee(beeId);
    return recall(beeId,question,5).then(function(localEvidence){
      var enrichedQuestion=cleanText(question,5000);
      if(localEvidence.length){
        enrichedQuestion += "\\n\\nMEMÓRIA LOCAL RECUPERADA DESTA ABELHA (use como evidência contextual, não como verdade absoluta):\\n"+
          localEvidence.map(function(item,i){return (i+1)+". "+(item.title||"Registro") +": "+item.text+" [fonte: "+item.source+"]";}).join("\\n").slice(0,9000);
      }
      return askIdentity({id:p.id,name:p.name,group:"NATIVE_NANOBEE_AI",purpose:p.purpose,role:p.role,domains:p.domains,color:p.color,weakness:p.weakness,limit:p.limit},enrichedQuestion).then(function(result){
        result.localMemoriesRecalled=localEvidence.length;
        result.localEvidence=localEvidence;
        return remember(beeId,{authorized:true,title:"Resposta BABY V13 · "+cleanText(question,120),text:result.reply,tags:["baby-v13","resposta-central",p.name.toLowerCase()],source:"BABY V13 / "+result.createdAt,kind:"baby_response",confidence:0.7}).then(function(memory){
          result.memoryId=memory.id;
          result.memoryStored=true;
          return result;
        });
      });
    });
  }
  function askAllBees(question){
    var results=[],index=0;
    function next(){
      if(index>=identities.length) return Promise.resolve({central:"BABY V13",total:results.length,results:results,completedAt:Date.now()});
      var profile=identities[index++];
      return askBee(profile.id,question).then(function(result){results.push(result);return next();});
    }
    return next();
  }
  /* Ponte bidirecional: BABY entrega contexto por prepare-response; a lição
   * especializada retorna à memória operacional por captureConversation.
   * A gravação remota exige autorização explícita e sessão BABY autenticada.
   */
  function shareLessonWithBaby(beeId,lesson,options){
    var opts=options||{},profile=bee(beeId),data=lesson||{};
    if(opts.authorized!==true)return Promise.reject(new Error("O envio de conhecimento ao BABY exige autorização explícita."));
    var text=cleanText(data.text||data.lesson,12000);
    var title=cleanText(data.title||("Lição especializada · "+profile.name),180);
    if(!text)return Promise.reject(new Error("A lição para o BABY está vazia."));
    if(looksLikeSecret(title+" "+text))return Promise.reject(new Error("Possível credencial/segredo detectado; envio ao BABY bloqueado."));
    return connectBaby().then(function(status){
      if(!status.connected||status.sessionAuthenticated!==true)throw new Error("BABY_REQUIRES_AUTHENTICATED_SESSION");
      return babyPost("/api/baby/capture",{
        user:"Conhecimento compartilhado pela "+profile.name+" ("+profile.id+"). Título: "+title+".",
        assistant:text,
        source:"WEB3.1-COLMEIA/"+profile.id
      }).then(function(result){
        return {ok:true,status:"KNOWLEDGE_RETURNED_TO_BABY",bee:{id:profile.id,name:profile.name},
          captured:result.captured||null,central:"BABY V13",destination:"BABY_OPERATIONAL_MEMORY",
          createdAt:Date.now()};
      });
    });
  }
  function exchangeBeeKnowledge(beeId,question,options){
    var opts=options||{};
    if(opts.authorized!==true)return Promise.reject(new Error("A troca BABY ↔ abelha exige autorização explícita para devolver a lição ao BABY."));
    return askBee(beeId,question).then(function(answer){
      return shareLessonWithBaby(beeId,{title:"Síntese · "+cleanText(question,100),text:answer.reply},{authorized:true})
        .then(function(receipt){answer.knowledgeReturnedToBaby=true;answer.babyCapture=receipt;return answer;});
    });
  }
  function exchangeAllBees(question,options){
    var opts=options||{};
    if(opts.confirmBeeInference!==true)return Promise.reject(new Error("Confirme explicitamente a execução sequencial de até 13 inferências no BABY."));
    if(opts.authorized!==true)return Promise.reject(new Error("Confirme explicitamente o retorno das 13 lições à memória BABY."));
    var results=[],index=0;
    function next(){
      if(index>=identities.length)return Promise.resolve({ok:true,status:"BIDIRECTIONAL_HIVE_EXCHANGE_COMPLETED",
        central:"BABY V13",total:results.length,results:results,completedAt:Date.now()});
      var profile=identities[index++];
      return exchangeBeeKnowledge(profile.id,question,{authorized:true}).then(function(result){
        results.push({bee:profile.name,ok:true,memoryStored:result.memoryStored===true,knowledgeReturnedToBaby:result.knowledgeReturnedToBaby===true,
          babyCapture:result.babyCapture||null});
        return next();
      }).catch(function(error){
        results.push({bee:profile.name,ok:false,error:String(error&&error.message||error)});
        return next();
      });
    }
    return connectBaby().then(function(status){
      if(!status.connected||status.sessionAuthenticated!==true)throw new Error("BABY_REQUIRES_AUTHENTICATED_SESSION");
      return next();
    });
  }

  /* Ciclo completo sob demanda: 13 abelhas + 13 agentes oficiais.
   * LUCY-DEFENDER permanece independente e só entra quando seu endpoint próprio existir.
   * Não é streaming contínuo; é uma rodada coordenada, autenticada e autorizada.
   */
  function shareAgentBatchWithBaby(agentIds,result){
    var title="Resultados dos agentes oficiais · "+agentIds.join(", ");
    var text=cleanText(JSON.stringify(result),12000);
    if(!text) return Promise.reject(new Error("O lote de agentes não retornou conteúdo para a memória BABY."));
    if(looksLikeSecret(title+" "+text)) return Promise.reject(new Error("Possível segredo detectado no resultado dos agentes; captura bloqueada."));
    return connectBaby().then(function(status){
      if(!status.connected||status.sessionAuthenticated!==true) throw new Error("BABY_REQUIRES_AUTHENTICATED_SESSION");
      return babyPost("/api/baby/capture",{
        user:"Conhecimento compartilhado pelos agentes oficiais: "+agentIds.join(", ")+".",
        assistant:text,
        source:"WEB3.1-COLMEIA/AGENTS/"+agentIds.join(",")
      }).then(function(receipt){
        return {ok:true,agents:agentIds.slice(),destination:"BABY_OPERATIONAL_MEMORY",captured:receipt.captured||null};
      });
    });
  }
  function exchangeWholeColony(question,options){
    var opts=options||{},q=cleanText(question,6000);
    if(!q) return Promise.reject(new Error("Informe a solicitação para a Colmeia."));
    if(opts.confirmWholeColony!==true) return Promise.reject(new Error("Confirme explicitamente o ciclo completo da Colmeia."));
    if(opts.authorized!==true) return Promise.reject(new Error("O compartilhamento de conhecimento exige autorização explícita."));
    if(opts.confirmCost!==true) return Promise.reject(new Error("O ciclo pode executar até 13 consultas das abelhas e os 13 agentes oficiais; confirme o custo/cota."));
    var agentBatches=[OFFICIAL_AGENT_IDS.slice(0,3),OFFICIAL_AGENT_IDS.slice(3,6),OFFICIAL_AGENT_IDS.slice(6,9),OFFICIAL_AGENT_IDS.slice(9,12),OFFICIAL_AGENT_IDS.slice(12,13)];
    var agentResults=[],index=0;
    return connectBaby().then(function(status){
      if(!status.connected||status.sessionAuthenticated!==true) throw new Error("BABY_REQUIRES_AUTHENTICATED_SESSION");
      return exchangeAllBees(q,{authorized:true,confirmBeeInference:true});
    }).then(function(bees){
      function nextBatch(){
        if(index>=agentBatches.length) return Promise.resolve();
        var ids=agentBatches[index++];
        return runAgents(q,ids,{confirmCost:true}).then(function(result){
          return shareAgentBatchWithBaby(ids,result).then(function(receipt){
            agentResults.push({agents:ids,ok:true,result:result,knowledgeReturnedToBaby:receipt});
            return nextBatch();
          });
        }).catch(function(error){
          agentResults.push({agents:ids,ok:false,error:String(error&&error.message||error)});
          return nextBatch();
        });
      }
      return nextBatch().then(function(){
        return {
          central:"BABY V13",
          status:"COORDINATED_EXCHANGE_WITH_PENDING_INTEGRATIONS",
          workflow:"13_BEES_PLUS_13_OFFICIAL_AGENTS",
          bees:bees,
          agents:{total:OFFICIAL_AGENT_IDS.length,batches:agentResults},
          lucy:{id:"lucy-defender",name:"LUCY-DEFENDER",connected:false,requestSent:false,reviewed:false,
            status:"INDEPENDENT_ENDPOINT_REQUIRED",
            reason:"A integração própria da LUCY-DEFENDER não foi localizada. Ela não foi simulada nem substituída por uma resposta do BABY."},
          nanobotTopology:{units:2379,logicalMotorAssignments:30927,independentModelProcesses:0,dispatch:"SHARED_ON_DEMAND_RUNTIME"},
          continuousStreaming:false,
          note:"Esta execução é uma rodada coordenada sob demanda. Sincronização contínua ao vivo requer um canal persistente no backend.",
          completedAt:Date.now()
        };
      });
    });
  }

  function consultAllRecipients(question){
    return planAgents(question,OFFICIAL_AGENT_IDS).then(function(plan){
      return {
        central:"BABY V13",
        agents:plan,
        security:{id:"lucy-defender",name:"LUCY-DEFENDER",connected:false,reason:"Endpoint próprio de inferência da LUCY ainda não identificado."},
        executionStarted:false
      };
    });
  }
  function analyzeHive(question,options){
    var opts=options||{};
    if(opts.confirmBeeInference!==true) return Promise.reject(new Error("A análise das 13 abelhas exige confirmação explícita: serão feitas até 13 consultas sequenciais ao modelo central BABY."));
    var q=cleanText(question,6000);
    if(!q) return Promise.reject(new Error("Informe a solicitação para a Colmeia."));
    return askAllBees(q).then(function(bees){
      return planAgents(q,OFFICIAL_AGENT_IDS).then(function(agentPlan){
        return {
          central:"BABY V13",
          question:q,
          workflow:"HIVE_MULTI_SPECIALIST_ANALYSIS",
          bees:bees,
          agentPlanning:agentPlan,
          lucy:{id:"lucy-defender",name:"LUCY-DEFENDER",connected:false,requestSent:false,reviewed:false,reason:"A ponte própria da LUCY ainda precisa ser implementada; nenhuma revisão foi simulada."},
          execution:{officialAgentsStarted:false,reason:"Esta etapa apenas planeja os agentes; execução requer confirmação separada e respeita o limite do backend."},
          completedAt:Date.now()
        };
      });
    });
  }
  function shareValidatedLesson(fromBeeId,toBeeId,lesson,options){
    var opts=options||{};
    if(opts.authorized!==true) return Promise.reject(new Error("A partilha entre memórias exige autorização explícita."));
    return collaborate(fromBeeId,toBeeId,lesson,{authorized:true});
  }
  function profiles(){return identities.map(function(p){return {id:p.id,name:p.name,purpose:p.purpose,domains:p.domains.slice(),role:p.role,color:p.color,power:p.power,special:p.special,weakness:p.weakness,limit:p.limit,visualAsset:p.visualAsset,lvl:p.lvl,memory:"LOCAL_BROWSER_STORAGE",intelligenceMode:"BABY_CENTRAL_MODEL_WITH_INDIVIDUAL_BEE_IDENTITY"};});}
  function stats(beeId){
    if(beeId) bee(beeId);
    return allRecords().then(function(records){
      var selected=records.filter(function(r){return !beeId||r.beeId===beeId;});
      return {version:VERSION,engine:"BABY_CENTRAL_MODEL_PLUS_LOCAL_MEMORY",storage:root.indexedDB?"INDEXEDDB_WITH_FALLBACK":"LOCAL_MEMORY_FALLBACK",totalMemories:selected.length,byBee:identities.map(function(p){return {id:p.id,name:p.name,count:selected.filter(function(r){return r.beeId===p.id;}).length};}).filter(function(x){return !beeId||x.id===beeId;}),networkCalls:babyNetworkCalls,modelInference:"VIA_BABY_BACKEND",babyBridge:"AVAILABLE_IF_SESSION_AND_CORS_VALID"};
    });
  }
  /* Aprendizagem offline-first: conhecimento validado pode ser replicado entre as 13 identidades.
   * Não treina pesos de modelo; amplia a base local de conhecimento com proveniência. */
  function learnHive(input){
    var data=input||{};
    if(data.authorized!==true) return Promise.reject(new Error("A expansão compartilhada exige autorização explícita."));
    var text=cleanText(data.text,12000),title=cleanText(data.title||"Lição compartilhada da Colmeia",180);
    if(!text) return Promise.reject(new Error("A lição está vazia."));
    if(looksLikeSecret(text+" "+title)) return Promise.reject(new Error("Possível segredo detectado; lição bloqueada."));
    var tags=unique((Array.isArray(data.tags)?data.tags:[]).map(function(t){return cleanText(t,48).toLowerCase();}).filter(Boolean)).slice(0,20);
    var source=cleanText(data.source||"lição validada e autorizada por Sensei",180);
    var confidence=Math.max(0,Math.min(1,Number(data.confidence==null?0.8:data.confidence)||0));
    return identities.reduce(function(chain,profile){
      return chain.then(function(saved){
        return remember(profile.id,{authorized:true,title:title,text:text,tags:tags.concat(["colmeia-compartilhada"]),source:source,confidence:confidence,kind:"shared_validated_lesson"})
          .then(function(record){saved.push({beeId:profile.id,memoryId:record.id});return saved;});
      });
    },Promise.resolve([])).then(function(saved){
      return {status:"SHARED_LESSON_STORED_OFFLINE",replicas:saved.length,bees:saved,modelWeightsChanged:false,networkUsed:false};
    });
  }
  function exportHiveMemory(){
    return exportMemory().then(function(records){
      return {format:"CRYPY_HIVE_MEMORY_V1",engineVersion:VERSION,exportedAt:Date.now(),records:records};
    });
  }
  function importHiveMemory(bundle,options){
    var opts=options||{};
    if(opts.authorized!==true) return Promise.reject(new Error("Importação de conhecimento exige autorização explícita."));
    if(!bundle||bundle.format!=="CRYPY_HIVE_MEMORY_V1"||!Array.isArray(bundle.records)) return Promise.reject(new Error("Pacote de memória CRYPY inválido."));
    var imported=0,skipped=0;
    return allRecords().then(function(existing){
      var known=Object.create(null);existing.forEach(function(r){known[r.id]=true;});
      return bundle.records.reduce(function(chain,r){
        return chain.then(function(){
          if(!r||!r.id||known[r.id]||!identities.some(function(p){return p.id===r.beeId;})||
             r.approvedByUser!==true||!cleanText(r.text,12000)||looksLikeSecret(String(r.text)+" "+String(r.title||""))){skipped++;return;}
          var safe={id:cleanText(r.id,100),beeId:r.beeId,beeName:bee(r.beeId).name,title:cleanText(r.title,180),
            text:cleanText(r.text,12000),tags:unique((Array.isArray(r.tags)?r.tags:[]).map(function(t){return cleanText(t,48).toLowerCase();}).filter(Boolean)).slice(0,20),
            source:cleanText(r.source||"importação de memória",180),confidence:Math.max(0,Math.min(1,Number(r.confidence)||0)),
            kind:cleanText(r.kind||"imported_memory",40),createdAt:Number(r.createdAt)||Date.now(),version:1,approvedByUser:true};
          return putRecord(safe).then(function(){known[safe.id]=true;imported++;});
        });
      },Promise.resolve()).then(function(){return {status:"OFFLINE_MEMORY_IMPORT_COMPLETE",imported:imported,skipped:skipped,networkUsed:false};});
    });
  }
  function offlineThink(beeId,question,options){
    return think(beeId,question,options).then(function(result){
      result.offlineCapable=true;
      result.modelInference=false;
      result.mode="LOCAL_EVIDENCE_ONLY";
      result.note="Resposta baseada somente nas memórias locais; nenhum modelo externo foi chamado.";
      return result;
    });
  }
  function evolutionStatus(){
    return stats().then(function(s){
      return {engine:VERSION,mode:"OFFLINE_FIRST_KNOWLEDGE_GROWTH",bees:identities.length,
        totalMemories:s.totalMemories,byBee:s.byBee,offlineRecall:true,offlineLearning:true,
        sharedLearning:true,automaticModelTraining:false,continuousWhenDeviceOff:false,
        storageLimit:"Limitado ao espaço disponível no navegador/dispositivo; não é infinito físico.",
        crossDeviceSync:"Exportar/importar pacote de memória até existir sincronização autenticada no servidor."};
    });
  }
  /* 13 motores funcionais por identidade: 13 x 13 = 169 instâncias registradas.
   * Motores locais e determinísticos; ações persistentes exigem autorização explícita.
   * Não representam 169 modelos neurais independentes nem treinam pesos automaticamente. */
  var motorDefinitions=[
    {id:"creativity",name:"Criatividade",description:"Gera alternativas e combinações de ideias a partir da especialidade da abelha.",capability:"IDEATION"},
    {id:"resilience",name:"Resiliência",description:"Classifica falhas e propõe recuperação com até três tentativas seguras.",capability:"BOUNDED_RECOVERY"},
    {id:"memory",name:"Memória",description:"Consulta ou registra memórias individuais com autorização.",capability:"INDIVIDUAL_MEMORY"},
    {id:"learning",name:"Aprendizagem",description:"Registra lições validadas sem alterar pesos de modelos.",capability:"VALIDATED_LEARNING"},
    {id:"reasoning",name:"Raciocínio",description:"Relaciona a pergunta às evidências locais e explicita lacunas.",capability:"EVIDENCE_REASONING"},
    {id:"planning",name:"Planejamento",description:"Divide objetivos em etapas, dependências e critérios de conclusão.",capability:"TASK_PLANNING"},
    {id:"perception",name:"Percepção",description:"Extrai sinais, termos e domínios relevantes da solicitação.",capability:"SIGNAL_EXTRACTION"},
    {id:"communication",name:"Comunicação",description:"Organiza mensagens e relatórios claros para a Colmeia.",capability:"MESSAGE_COMPOSITION"},
    {id:"collaboration",name:"Colaboração",description:"Prepara cooperação entre abelhas e compartilha lições somente autorizadas.",capability:"AUTHORIZED_COLLABORATION"},
    {id:"adaptation",name:"Adaptação",description:"Propõe ajustes com base em resultados e condições observadas.",capability:"ADAPTIVE_PROPOSALS"},
    {id:"verification",name:"Verificação",description:"Confere origem, aprovação e confiança das evidências recebidas.",capability:"EVIDENCE_VALIDATION"},
    {id:"security",name:"Defesa e Segurança",description:"Bloqueia sinais comuns de segredo e exige autorização para ações persistentes.",capability:"LOCAL_SAFETY_GUARDS"},
    {id:"evolution",name:"Evolução",description:"Acompanha memória, crescimento e estado evolutivo sem prometer auto-treinamento.",capability:"GROWTH_TELEMETRY"}
  ];
  function motorCatalog(){return motorDefinitions.map(function(m){return Object.assign({},m);});}
  function motorMatrix(){
    return identities.map(function(profile){
      return {beeId:profile.id,beeName:profile.name,specialty:profile.purpose,motorCount:motorDefinitions.length,
        motors:motorDefinitions.map(function(m){return {id:m.id,instanceId:profile.id+"::"+m.id,name:m.name,
          description:m.description,capability:m.capability,status:"REGISTERED_LOCAL",specialty:profile.role,domains:profile.domains.slice()};})};
    });
  }
  var TOPOLOGY_COUNTS=Object.freeze({primary:13,secondary:169,nanobot:2197,total:2379});
  function resolveNanobotUnit(index){
    var n=Number(index);
    if(!Number.isSafeInteger(n)||n<1||n>TOPOLOGY_COUNTS.total) throw new Error("NANOBOT_UNIT_INDEX_INVALID");
    var level,parentIndex,localIndex,id;
    if(n<=13){level="PRIMARY";parentIndex=n;localIndex=1;id="bee-"+String(n).padStart(2,"0");}
    else if(n<=182){var s=n-14;level="SECONDARY";parentIndex=Math.floor(s/13)+1;localIndex=(s%13)+1;id="secondary-"+String(s+1).padStart(3,"0");}
    else{var z=n-183;level="NANOBOT";parentIndex=Math.floor(z/169)+1;localIndex=(z%169)+1;id="nanobot-"+String(z+1).padStart(4,"0");}
    var beeId="abe-"+String(((parentIndex-1)%13)+1).padStart(2,"0");
    return {index:n,id:id,level:level,parentBeeId:beeId,parentIndex:parentIndex,localIndex:localIndex,
      motorCount:motorDefinitions.length,motorIds:motorDefinitions.map(function(m){return m.id;}),
      motorInstanceIds:motorDefinitions.map(function(m){return id+"::"+m.id;}),execution:"VIRTUAL_ON_DEMAND"};
  }
  function nanobotMotorMatrix(index){
    if(index!==undefined&&index!==null) return resolveNanobotUnit(index);
    return {unitCount:TOPOLOGY_COUNTS.total,motorsPerUnit:motorDefinitions.length,
      totalMotorAssignments:TOPOLOGY_COUNTS.total*motorDefinitions.length,
      materializedUnitObjects:0,mode:"SHARED_CATALOG_LAZY_RESOLUTION"};
  }
  function runUnitMotor(unitIndex,motorId,input){
    var unit=resolveNanobotUnit(unitIndex);
    return runMotor(unit.parentBeeId,motorId,input).then(function(result){
      return Object.assign({unitId:unit.id,unitLevel:unit.level,unitMotorInstanceId:unit.id+"::"+motorId},result);
    });
  }
  function motorStatus(){
    var matrix=motorMatrix(),totalUnits=TOPOLOGY_COUNTS.total;
    return {version:"1.1.0",beeCount:matrix.length,motorsPerBee:motorDefinitions.length,
      baseBeeMotorInstances:matrix.length*motorDefinitions.length,
      totalUnits:totalUnits,motorsPerUnit:motorDefinitions.length,
      totalInstances:totalUnits*motorDefinitions.length,
      registeredInstances:totalUnits*motorDefinitions.length,
      materializedMotorObjects:0,mode:"SHARED_DETERMINISTIC_MOTOR_CATALOG_LAZY_PER_UNIT",
      automaticWeightTraining:false,externalActionsAutomatic:false,
      topology:TOPOLOGY_COUNTS,
      byBee:matrix.map(function(row){return {beeId:row.beeId,beeName:row.beeName,motorCount:row.motorCount,
        assignedUnits:Math.floor((totalUnits+12)/13)};})};
  }
  function runMotor(beeId,motorId,input){
    var profile=bee(beeId),data=input||{},question=cleanText(data.question||data.goal||data.text||"Objetivo não informado.",3000);
    var motor=motorDefinitions.filter(function(m){return m.id===motorId;})[0];
    if(!motor) return Promise.reject(new Error("Motor não reconhecido: "+motorId));
    var result;
    switch(motorId){
      case "creativity":{
        var terms=unique(tokens(question)).slice(0,8),domain=profile.domains.slice(0,4);
        result={ideas:["Aplicar "+profile.role+" para resolver: "+question,
          "Combinar "+(domain[0]||profile.name)+" com "+(terms[0]||"o objetivo")+" e validar em pequena escala.",
          "Criar uma alternativa de baixo risco usando "+(domain[1]||"a especialidade da abelha")+".",
          "Transformar o resultado observado em uma lição reutilizável pela Colmeia."],
          method:"SPECIALTY_COMBINATION_HEURISTIC",generatedByModel:false};break;
      }
      case "resilience":{
        var retryLimit=Math.max(0,Math.min(3,Number(data.maxRetries==null?2:data.maxRetries)||0)),idempotent=data.idempotent===true;
        result={failure:cleanText(data.error||question,500),failureDetected:!!cleanText(data.error||"",500),
          recoveryPlan:["Preservar o estado atual e registrar a falha.","Verificar dependências e a causa provável."],
          retryPolicy:{maxRetries:retryLimit,allowed:idempotent&&retryLimit>0,requiresIdempotency:idempotent,
            note:"O motor propõe a política; não repete chamadas externas nem altera sistemas automaticamente."},
          fallback:"Usar somente rota alternativa previamente autorizada; caso contrário, pausar e solicitar revisão."};break;
      }
      case "memory":{
        if(data.action==="remember") return remember(beeId,{authorized:data.authorized===true,title:data.title||"Registro do motor de memória",
          text:data.text||question,tags:data.tags||["motor-memoria"],source:data.source||"motor local da "+profile.name})
          .then(function(record){return {motor:motor.name,bee:profile.name,action:"MEMORY_SAVED",recordId:record.id,networkUsed:false};});
        return recall(beeId,question,data.limit||5).then(function(records){return {motor:motor.name,bee:profile.name,action:"MEMORY_RECALL",records:records,matched:records.length};});
      }
      case "learning":
        return learn(beeId,{authorized:data.authorized===true,title:data.title||"Lição validada · "+profile.name,
          text:data.text||question,tags:(data.tags||[]).concat(["motor-aprendizagem"]),source:data.source||"motor local; validação solicitada"})
          .then(function(lesson){return {motor:motor.name,bee:profile.name,lesson:lesson,modelWeightsChanged:false};});
      case "reasoning":
        return offlineThink(beeId,question,{limit:data.limit||5}).then(function(thought){return {motor:motor.name,bee:profile.name,result:thought};});
      case "planning":
        result={goal:question,steps:[
          {step:1,action:"Definir resultado esperado e limites de autorização.",done:false},
          {step:2,action:"Reunir contexto e evidências da especialidade "+profile.role+".",done:false},
          {step:3,action:"Executar apenas a etapa local ou previamente aprovada.",done:false},
          {step:4,action:"Verificar resultado, registrar falhas e documentar a conclusão.",done:false}
        ],dependencies:profile.domains.slice(),executionStarted:false};break;
      case "perception":{
        var words=unique(tokens(question));
        result={signals:words,matchedDomains:profile.domains.filter(function(d){return words.indexOf(tokens(d)[0])>=0;}),
          beeSpecialty:profile.purpose,unknowns:words.length?[]:["Nenhum termo útil foi identificado."],source:"USER_INPUT",networkUsed:false};break;
      }
      case "communication":
        result={draft:"A "+profile.name+" ("+profile.role+") informa: "+question,
          summary:"Objetivo recebido e organizado para a Colmeia.",recipient:data.recipient||"COLMEIA CRYPY",
          requiresHumanReview:true,sent:false};break;
      case "collaboration":
        if(!data.toBeeId) return Promise.resolve({motor:motor.name,bee:profile.name,status:"COLLABORATION_PROPOSAL",
          proposal:"Compartilhar uma lição validada de "+profile.name+" com uma abelha destinatária.",
          requiresRecipient:true,requiresAuthorization:true,shared:false});
        return shareValidatedLesson(beeId,data.toBeeId,data.text||question,{authorized:data.authorized===true})
          .then(function(shared){return {motor:motor.name,bee:profile.name,result:shared};});
      case "adaptation":
        result={observedOutcome:cleanText(data.outcome||"Resultado ainda não informado.",500),
          proposedAdjustments:["Reordenar as etapas conforme a evidência observada.","Reduzir o escopo quando houver falha ou incerteza.","Manter a especialidade "+profile.role+" como critério de decisão."],
          applied:false,requiresReview:true};break;
      case "verification":{
        var evidence=Array.isArray(data.evidence)?data.evidence:[];
        var checked=evidence.map(function(item){var e=item||{};return {source:cleanText(e.source||"",180),
          hasSource:!!cleanText(e.source||"",180),approved:e.approved===true,
          confidence:Math.max(0,Math.min(1,Number(e.confidence)||0)),
          valid:!!cleanText(e.source||"",180)&&e.approved===true&&Number(e.confidence)>=0.5};});
        result={checked:checked,total:checked.length,valid:checked.filter(function(e){return e.valid;}).length,
          verdict:checked.length&&checked.every(function(e){return e.valid;})?"EVIDENCE_CHECK_PASSED":"MORE_EVIDENCE_OR_APPROVAL_REQUIRED",
          noEvidence:checked.length===0};break;
      }
      case "security":{
        var inspected=cleanText(data.text||question,12000),secret=looksLikeSecret(inspected);
        result={scan:"LOCAL_PATTERN_CHECK",possibleSecretDetected:secret,
          status:secret?"BLOCKED_POSSIBLE_SECRET":"NO_COMMON_SECRET_PATTERN_DETECTED",
          authorized:data.authorized===true,externalActionAllowed:false,
          rules:["Não guardar senhas, tokens ou chaves privadas.","Ações persistentes exigem autorização explícita.","Nenhuma permissão externa é concedida por este motor."]};break;
      }
      case "evolution":
        return Promise.all([stats(beeId),evolutionStatus()]).then(function(values){return {
          motor:motor.name,bee:profile.name,individual:{memories:values[0].totalMemories,storage:values[0].storage},
          hive:{bees:values[1].bees,totalMemories:values[1].totalMemories,offlineRecall:values[1].offlineRecall},
          modelWeightsChanged:false,automaticEvolution:false,
          note:"A evolução registrada é crescimento de conhecimento e métricas; não é auto-treinamento de pesos."};});
      default:return Promise.reject(new Error("Motor sem implementação: "+motorId));
    }
    return Promise.resolve({motor:motor.name,bee:profile.name,instanceId:profile.id+"::"+motor.id,result:result});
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
  /* MOTOR CRIATIVIDADE + RESILIÊNCIA — camada aditiva sobre o núcleo único. */
  var RUNTIME_EVENTS_KEY="crypy.nanobee.runtime.events.v1";
  var runtimeEvents=[];
  var runtimeFailures=Object.create(null);
  try{runtimeEvents=JSON.parse(root.localStorage.getItem(RUNTIME_EVENTS_KEY)||"[]");if(!Array.isArray(runtimeEvents))runtimeEvents=[];}catch(_){runtimeEvents=[];}
  function runtimeLog(type,message,meta){
    runtimeEvents.unshift({at:new Date().toISOString(),type:type,message:String(message).slice(0,240),meta:meta||null});
    runtimeEvents=runtimeEvents.slice(0,100);
    try{root.localStorage.setItem(RUNTIME_EVENTS_KEY,JSON.stringify(runtimeEvents));}catch(_){}
  }
  function creativePlan(question,options){
    var q=cleanText(question,3000),opts=options||{};
    if(!q)return Promise.reject(new Error("Informe o objetivo para gerar alternativas."));
    var specialists=(opts.beeIds||["abe-07","abe-01","abe-05","abe-08","abe-13"]).filter(function(id){return identities.some(function(p){return p.id===id;});}).slice(0,5);
    return Promise.all(specialists.map(function(id){return think(id,q,{limit:3});})).then(function(reflections){
      var ideas=[
        {id:"idea-01",title:"Combinação de especialidades",approach:"Cruzar as perspectivas de "+reflections.map(function(r){return r.bee.name;}).join(", ")+".",steps:["Separar o objetivo em partes","Combinar evidências complementares","Conferir conflitos antes de escolher"],risk:"Baixo; depende da qualidade das evidências locais"},
        {id:"idea-02",title:"Rota alternativa",approach:"Criar uma segunda solução com dependências diferentes da rota principal.",steps:["Identificar a dependência mais frágil","Definir substituto autorizado","Testar a alternativa isoladamente"],risk:"Médio; validar compatibilidade antes de aplicar"},
        {id:"idea-03",title:"Protótipo mínimo verificável",approach:"Entregar primeiro a menor versão que prove o resultado esperado.",steps:["Definir critério de sucesso","Executar em ambiente isolado","Registrar evidências e limitações"],risk:"Baixo; não publicar sem aprovação"},
        {id:"idea-04",title:"Aprendizado documentado",approach:"Transformar resultado validado em conhecimento reutilizável, sem treinar pesos do modelo.",steps:["Guardar fonte e contexto autorizados","Registrar o que funcionou e falhou","Revisar antes de compartilhar"],risk:"Baixo; requer autorização para persistir memória"}
      ];
      var result={mode:"LOCAL_CREATIVE_SYNTHESIS",generatedByModel:false,question:q,specialists:reflections.map(function(r){return {id:r.bee.id,name:r.bee.name,evidence:r.evidence||[],gaps:r.gaps||[]};}),ideas:ideas,decisionRequired:true,limitations:"Síntese estruturada baseada em regras e memórias locais. Não é geração livre de um LLM; para inferência BABY, use askBee com autorização/custo tratados pelo fluxo existente."};
      runtimeLog("creativity","Alternativas criativas estruturadas.",{specialists:result.specialists.map(function(x){return x.name;})});
      return result;
    });
  }
  function runResilient(operation,options){
    var opts=options||{};
    if(typeof operation!=="function")return Promise.reject(new Error("A operação precisa ser uma função registrada pela aplicação."));
    if(opts.authorized!==true){
      runtimeLog("blocked","Operação resiliente bloqueada: autorização ausente.",{taskId:opts.taskId||"unspecified"});
      return Promise.resolve({ok:false,status:"WAITING_AUTHORIZATION"});
    }
    var taskId=cleanText(opts.taskId||"task",80),maxRetries=Math.max(0,Math.min(2,Number(opts.maxRetries==null?2:opts.maxRetries)||0));
    var timeoutMs=Math.max(500,Math.min(15000,Number(opts.timeoutMs)||8000));
    var breaker=runtimeFailures[taskId]||{count:0,openUntil:0};
    if(breaker.openUntil>Date.now()){
      runtimeLog("circuit-open","Circuit breaker aberto; tarefa suspensa.",{taskId:taskId});
      return Promise.resolve({ok:false,status:"CIRCUIT_OPEN",retryAfterMs:breaker.openUntil-Date.now()});
    }
    function bounded(fn){
      return Promise.race([Promise.resolve().then(fn),new Promise(function(_,reject){root.setTimeout(function(){reject(new Error("TIMEOUT"));},timeoutMs);})]);
    }
    var attempt=0,lastError=null;
    function tryPrimary(){
      return bounded(function(){return operation({attempt:attempt+1,taskId:taskId});}).then(function(value){
        runtimeFailures[taskId]={count:0,openUntil:0};
        runtimeLog("recovered-or-completed","Operação concluída.",{taskId:taskId,attempts:attempt+1});
        return {ok:true,status:"COMPLETED",attempts:attempt+1,result:value};
      }).catch(function(error){
        lastError=error;attempt++;
        var current=runtimeFailures[taskId]||{count:0,openUntil:0};current.count++;
        if(current.count>=3)current.openUntil=Date.now()+60000;
        runtimeFailures[taskId]=current;
        runtimeLog("retry","Falha detectada; tentativa limitada.",{taskId:taskId,attempt:attempt,error:String(error&&error.message||error)});
        if(attempt<=maxRetries&&current.openUntil<=Date.now())return new Promise(function(resolve){root.setTimeout(resolve,Math.min(1000,200*attempt));}).then(tryPrimary);
        return tryFallback();
      });
    }
    function tryFallback(){
      var routes=opts.fallbackRoutes;
      if(opts.fallbackAuthorized!==true||!Array.isArray(routes)||!routes.length){
        runtimeLog("failed-safe","Sem rota alternativa autorizada; estado preservado.",{taskId:taskId});
        return {ok:false,status:"FAILED_SAFELY",attempts:attempt,error:String(lastError&&lastError.message||lastError||"UNKNOWN")};
      }
      var index=0;
      function next(){
        if(index>=routes.length)return {ok:false,status:"ALL_AUTHORIZED_FALLBACKS_FAILED",attempts:attempt,error:String(lastError&&lastError.message||lastError||"UNKNOWN")};
        var route=routes[index++];
        if(typeof route!=="function")return next();
        return bounded(function(){return route({taskId:taskId,failedOperationError:String(lastError&&lastError.message||lastError)});}).then(function(value){
          runtimeLog("fallback-success","Rota alternativa autorizada recuperou a tarefa.",{taskId:taskId,route:index});
          runtimeFailures[taskId]={count:0,openUntil:0};
          return {ok:true,status:"RECOVERED_BY_AUTHORIZED_FALLBACK",attempts:attempt,fallbackIndex:index,result:value};
        }).catch(function(error){
          lastError=error;runtimeLog("fallback-failed","Rota alternativa falhou; próxima rota limitada.",{taskId:taskId,route:index,error:String(error&&error.message||error)});
          return next();
        });
      }
      return next();
    }
    return tryPrimary();
  }
  function creativityResilienceStatus(){
    return {creativity:{active:true,mode:"LOCAL_STRUCTURED_SYNTHESIS",generativeModel:false},resilience:{active:true,maxRetries:2,timeoutMs:8000,circuitBreaker:"3 failures / 60 seconds",fallbackRequiresExplicitAuthorization:true},sharedCore:"SINGLETON",eventCount:runtimeEvents.length,lastEvents:runtimeEvents.slice(0,10),profiles:identities.length,nanobees:identities.map(function(p){return p.name;})};
  }


  var api=Object.freeze({
    version:VERSION,mode:"BABY_BRIDGED_LOCAL_MEMORY",networkCalls:"BABY_ONLY",modelInference:"CENTRAL_BABY_MODEL",
    identities:profiles,remember:remember,recall:recall,think:think,learn:learn,
    collaborate:collaborate,stats:stats,forget:forget,exportMemory:exportMemory,
    learnHive:learnHive,exportHiveMemory:exportHiveMemory,importHiveMemory:importHiveMemory,
    offlineThink:offlineThink,evolutionStatus:evolutionStatus,
    motorCatalog:motorCatalog,motorMatrix:motorMatrix,motorStatus:motorStatus,nanobotMotorMatrix:nanobotMotorMatrix,resolveNanobotUnit:resolveNanobotUnit,runUnitMotor:runUnitMotor,runMotor:runMotor,
    connectBaby:connectBaby,askBee:askBee,askAllBees:askAllBees,analyzeHive:analyzeHive,shareValidatedLesson:shareValidatedLesson,shareLessonWithBaby:shareLessonWithBaby,exchangeBeeKnowledge:exchangeBeeKnowledge,exchangeAllBees:exchangeAllBees,exchangeWholeColony:exchangeWholeColony,planAgents:planAgents,runAgents:runAgents,consultRecipient:consultRecipient,consultAllRecipients:consultAllRecipients,recipients: function(){return recipientIdentities.map(function(x){return Object.assign({},x);});},
    creativePlan:creativePlan,runResilient:runResilient,creativityResilienceStatus:creativityResilienceStatus
  });
  Object.defineProperty(root,"CRYPY_NANOBEE_COGNITION",{value:api,writable:false,configurable:false});
})(window);
