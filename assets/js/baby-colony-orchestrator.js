/* BABY V13 · COLMEIA ORCHESTRATOR
 * Barramento de conhecimento e tarefas. Não cria agentes de IA nem concede
 * acesso a modelos/APIs ausentes. Escritas externas permanecem bloqueadas.
 */
(function (window) {
  "use strict";
  if (window.BabyColony) return;
  var AGENTS = [
    ["ALICE","pesquisa e descoberta"],["DOLA","criação e comunicação"],["CHAT","histórico e diálogo"],
    ["MINI","análise compacta"],["NEXUS","coordenação técnica"],["SVT","validação e suporte"],
    ["UNION","integração"],["HERA","organização e estratégia"],["COSMOS","conhecimento geral"],
    ["BNB","ecossistema BNB"],["CRYPYCOIN","economia CRYPY"],["ICP","Internet Computer"],["SHIBA INU","ecossistema Shiba Inu"]
  ];
  var registry = AGENTS.map(function (a) {
    return { id:a[0], role:a[1], kind:"agent", status:"DECLARADO_SEM_ENDPOINT_IA", connected:false, lastSeen:null, capabilities:["receive_knowledge","submit_report"], writeAccess:false };
  });
  registry.push({ id:"LUCY-DEFENDER", role:"auditoria independente e segurança", kind:"sentinel", status:"DECLARADA_SEM_ENDPOINT_IA", connected:false, lastSeen:null, capabilities:["review","veto_unsafe_proposal","submit_report"], writeAccess:false });
  var listeners = [];
  var tasks = [];
  var lessons = [];
  var sequence = 0;
  var health = { status:"BARRAMENTO_LOCAL_ATIVO", modelEndpoints:0, connectedAgents:0, declaredAgents:registry.length, externalWriteAccess:false, updatedAt:new Date().toISOString() };

  function emit(type, detail) {
    var packet = { type:type, detail:detail, emittedAt:new Date().toISOString(), sequence:++sequence };
    window.dispatchEvent(new CustomEvent("baby:colony:" + type, { detail:packet }));
    listeners.slice().forEach(function (fn) { try { fn(packet); } catch (_) {} });
    return packet;
  }
  function safeText(value, max) { return String(value == null ? "" : value).trim().slice(0,max || 4000); }
  function agent(id) { return registry.find(function (item) { return item.id === id; }) || null; }
  function publishLesson(input) {
    var lesson = {
      id:"lesson-" + sequence, topic:safeText(input && input.topic,160),
      summary:safeText(input && input.summary,3000), source:safeText(input && input.source,500),
      evidence:Array.isArray(input && input.evidence) ? input.evidence.slice(0,8).map(function(x){return safeText(x,500);}) : [],
      createdAt:new Date().toISOString(), status:"PUBLICADA_NO_BARRAMENTO_PARA_CONSUMO",
      taughtBy:"BABY V13", recipients:registry.map(function(x){return x.id;})
    };
    if (!lesson.topic || !lesson.summary || !lesson.source) throw new Error("Lição exige tópico, resumo e origem verificável.");
    lessons.unshift(lesson); lessons=lessons.slice(0,200);
    emit("lesson",lesson);
    return lesson;
  }
  function submitReport(agentId, report) {
    var who=agent(agentId);
    if(!who) throw new Error("Agente não registrado.");
    var item={agentId:who.id,topic:safeText(report&&report.topic,160),summary:safeText(report&&report.summary,3000),evidence:safeText(report&&report.evidence,1000),createdAt:new Date().toISOString(),status:"RECEBIDO_NAO_VERIFICADO"};
    emit("report",item); return item;
  }
  function proposeTask(input) {
    var task={id:"task-"+(sequence+1),title:safeText(input&&input.title,180),description:safeText(input&&input.description,3000),requestedBy:safeText(input&&input.requestedBy,80)||"BABY V13",target:safeText(input&&input.target,80)||"COLMEIA",risk:safeText(input&&input.risk,40)||"medium",status:"AGUARDANDO_REVISAO_LUCY",requiresHumanApproval:true,createdAt:new Date().toISOString()};
    if(!task.title||!task.description) throw new Error("Tarefa exige título e descrição.");
    tasks.unshift(task); tasks=tasks.slice(0,300); emit("task",task); return task;
  }
  function reviewTask(taskId, decision, rationale) {
    var task=tasks.find(function(x){return x.id===taskId;});
    if(!task) throw new Error("Tarefa não encontrada.");
    if(decision!=="approve"&&decision!=="reject") throw new Error("Decisão inválida.");
    task.lucyReview={decision:decision,rationale:safeText(rationale,1000),reviewedAt:new Date().toISOString()};
    task.status=decision==="approve"?"APROVADA_PARA_PLANO_NAO_EXECUCAO":"REJEITADA_PELA_LUCY";
    task.requiresHumanApproval=true;
    emit("review",task); return task;
  }
  function registerEndpoint(agentId, descriptor) {
    var who=agent(agentId);
    if(!who) throw new Error("Agente não registrado.");
    if(!descriptor||descriptor.verified!==true||typeof descriptor.invoke!=="function") throw new Error("Endpoint requer adaptador explicitamente verificado.");
    who.connected=true; who.status="ENDPOINT_VERIFICADO_NA_SESSAO"; who.lastSeen=new Date().toISOString();
    who.invoke=descriptor.invoke; who.endpointLabel=safeText(descriptor.label,120);
    health.connectedAgents=registry.filter(function(x){return x.connected;}).length;
    health.updatedAt=new Date().toISOString(); emit("agent-connected",{id:who.id,label:who.endpointLabel});
    return {id:who.id,status:who.status};
  }
  function getStatus() {
    return {version:"1.0.0",health:Object.assign({},health),agents:registry.map(function(x){return {id:x.id,role:x.role,kind:x.kind,status:x.status,connected:x.connected,lastSeen:x.lastSeen,writeAccess:false};}),lessons:lessons.length,tasks:tasks.length,updatedAt:new Date().toISOString()};
  }
  function subscribe(fn) { if(typeof fn!=="function") return function(){}; listeners.push(fn); return function(){listeners=listeners.filter(function(x){return x!==fn;});}; }
  window.BabyColony={version:"1.0.0",agents:registry.map(function(x){return Object.assign({},x);}),getStatus:getStatus,subscribe:subscribe,publishLesson:publishLesson,submitReport:submitReport,proposeTask:proposeTask,reviewTask:reviewTask,registerEndpoint:registerEndpoint,getLessons:function(){return lessons.slice();},getTasks:function(){return tasks.slice();}};
  emit("ready",getStatus());
})(window);
