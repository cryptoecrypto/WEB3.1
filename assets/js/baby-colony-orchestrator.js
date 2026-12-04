/* BABY V13 · COLMEIA ORCHESTRATOR
 * Barramento local persistente e sincronização entre abas.
 * Não representa conexão com modelos/agentes externos: endpoints reais ainda
 * dependem de autenticação no servidor e adaptadores autorizados.
 */
(function (window) {
  "use strict";
  if (window.BabyColony) return;
  var STORAGE_KEY = "crypy.baby.colony.v1";
  var CHANNEL_NAME = "crypy.baby.colony.v1";
  var AGENTS = [
    ["ALICE","pesquisa e descoberta"],["DOLA","criação e comunicação"],["CHAT","histórico e diálogo"],
    ["MINI","análise compacta"],["NEXUS","coordenação técnica"],["SVT","validação e suporte"],
    ["UNION","integração"],["HERA","organização e estratégia"],["COSMOS","conhecimento geral"],
    ["BNB","ecossistema BNB"],["CRYPYCOIN","economia CRYPY"],["ICP","Internet Computer"],["SHIBA INU","ecossistema Shiba Inu"]
  ];
  var registry = AGENTS.map(function (a) {
    return { id:a[0], role:a[1], kind:"agent", status:"AGUARDANDO_ENDPOINT_AUTENTICADO", connected:false, lastSeen:null, capabilities:["receive_knowledge","submit_report"], writeAccess:false };
  });
  registry.push({ id:"LUCY-DEFENDER", role:"auditoria independente e segurança", kind:"sentinel", status:"AGUARDANDO_ENDPOINT_INDEPENDENTE", connected:false, lastSeen:null, capabilities:["review","veto_unsafe_proposal","submit_report"], writeAccess:false });
  var listeners = [];
  var tasks = [];
  var lessons = [];
  var reports = [];
  var sequence = 0;
  var channel = null;
  var health = { status:"BARRAMENTO_LOCAL_ATIVO", modelEndpoints:0, connectedAgents:0, declaredAgents:registry.length, externalWriteAccess:false, persistence:"LOCAL_STORAGE", crossTab:"INICIALIZANDO", updatedAt:new Date().toISOString() };

  function safeText(value, max) { return String(value == null ? "" : value).trim().slice(0,max || 4000); }
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function agent(id) { return registry.find(function (item) { return item.id === id; }) || null; }
  function emit(type, detail, remote) {
    var packet = { type:type, detail:detail, emittedAt:new Date().toISOString(), sequence:++sequence, origin:remote?"REMOTE_TAB":"LOCAL_TAB" };
    window.dispatchEvent(new CustomEvent("baby:colony:" + type, { detail:packet }));
    listeners.slice().forEach(function (fn) { try { fn(packet); } catch (_) {} });
    if (!remote && channel) { try { channel.postMessage(packet); } catch (_) {} }
    return packet;
  }
  function persist() {
    var payload = { schemaVersion:1, lessons:lessons.slice(0,200), tasks:tasks.slice(0,300), reports:reports.slice(0,300), updatedAt:new Date().toISOString() };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      health.persistence = "LOCAL_STORAGE_OK";
    } catch (_) { health.persistence = "MEMORIA_DA_ABA_SEM_PERSISTENCIA"; }
    health.updatedAt = new Date().toISOString();
  }
  function restore() {
    try {
      var data = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
      if (!data || data.schemaVersion !== 1) return;
      lessons = Array.isArray(data.lessons) ? data.lessons.slice(0,200) : [];
      tasks = Array.isArray(data.tasks) ? data.tasks.slice(0,300) : [];
      reports = Array.isArray(data.reports) ? data.reports.slice(0,300) : [];
      health.persistence = "LOCAL_STORAGE_OK";
    } catch (_) { health.persistence = "MEMORIA_DA_ABA_SEM_PERSISTENCIA"; }
  }
  function receive(packet) {
    if (!packet || !packet.type || !packet.detail) return;
    var item = packet.detail;
    if (packet.type === "lesson" && item.id && !lessons.some(function(x){return x.id===item.id;})) lessons.unshift(item);
    if (packet.type === "task" && item.id && !tasks.some(function(x){return x.id===item.id;})) tasks.unshift(item);
    if (packet.type === "report" && item.createdAt) reports.unshift(item);
    lessons=lessons.slice(0,200); tasks=tasks.slice(0,300); reports=reports.slice(0,300);
    persist();
    emit(packet.type,item,true);
  }
  function publishLesson(input) {
    var lesson = {
      id:"lesson-" + Date.now().toString(36) + "-" + (sequence+1),
      topic:safeText(input && input.topic,160),
      summary:safeText(input && input.summary,3000),
      source:safeText(input && input.source,500),
      evidence:Array.isArray(input && input.evidence) ? input.evidence.slice(0,8).map(function(x){return safeText(x,500);}) : [],
      createdAt:new Date().toISOString(),
      status:"COMPARTILHADA_NO_BARRAMENTO_LOCAL; AGUARDANDO_CONSUMO_POR_ENDPOINTS",
      taughtBy:"BABY V13",
      recipients:registry.map(function(x){return {id:x.id,status:"AGUARDANDO_ENDPOINT_AUTENTICADO"};})
    };
    if (!lesson.topic || !lesson.summary || !lesson.source) throw new Error("Lição exige tópico, resumo e origem verificável.");
    lessons.unshift(lesson); lessons=lessons.slice(0,200); persist(); emit("lesson",lesson); return clone(lesson);
  }
  function submitReport(agentId, report) {
    var who=agent(agentId);
    if(!who) throw new Error("Agente não registrado.");
    var item={agentId:who.id,topic:safeText(report&&report.topic,160),summary:safeText(report&&report.summary,3000),evidence:safeText(report&&report.evidence,1000),createdAt:new Date().toISOString(),status:"RECEBIDO_NAO_VERIFICADO"};
    reports.unshift(item); reports=reports.slice(0,300); persist(); emit("report",item); return clone(item);
  }
  function proposeTask(input) {
    var task={id:"task-"+Date.now().toString(36)+"-"+(sequence+1),title:safeText(input&&input.title,180),description:safeText(input&&input.description,3000),requestedBy:safeText(input&&input.requestedBy,80)||"BABY V13",target:safeText(input&&input.target,80)||"COLMEIA",risk:safeText(input&&input.risk,40)||"medium",status:"AGUARDANDO_REVISAO_LUCY_REAL",requiresHumanApproval:true,createdAt:new Date().toISOString()};
    if(!task.title||!task.description) throw new Error("Tarefa exige título e descrição.");
    tasks.unshift(task); tasks=tasks.slice(0,300); persist(); emit("task",task); return clone(task);
  }
  function reviewTask(taskId, decision, rationale) {
    var who=agent("LUCY-DEFENDER");
    if(!who || !who.connected || typeof who.invoke!=="function") {
      throw new Error("LUCY não possui endpoint independente autenticado. Revisão simulada bloqueada.");
    }
    if(decision!=="approve"&&decision!=="reject") throw new Error("Decisão inválida.");
    throw new Error("A revisão precisa ser emitida pelo serviço autenticado da LUCY, não pelo navegador.");
  }
  function registerEndpoint() {
    throw new Error("Registro de endpoints pelo navegador está bloqueado. A conexão deve ser autenticada pelo BABY Server.");
  }
  function getStatus() {
    return {version:"1.1.0",health:Object.assign({},health),agents:registry.map(function(x){return {id:x.id,role:x.role,kind:x.kind,status:x.status,connected:x.connected,lastSeen:x.lastSeen,writeAccess:false};}),lessons:lessons.length,tasks:tasks.length,reports:reports.length,updatedAt:new Date().toISOString()};
  }
  function subscribe(fn) { if(typeof fn!=="function") return function(){}; listeners.push(fn); return function(){listeners=listeners.filter(function(x){return x!==fn;});}; }
  restore();
  try {
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = function(event){ receive(event.data); };
      health.crossTab = "BROADCAST_CHANNEL_ATIVO";
    } else health.crossTab = "STORAGE_EVENT_FALLBACK";
  } catch (_) { health.crossTab = "STORAGE_EVENT_FALLBACK"; }
  window.addEventListener("storage",function(event){
    if(event.key!==STORAGE_KEY || !event.newValue) return;
    try {
      var data=JSON.parse(event.newValue);
      if(data.schemaVersion!==1) return;
      lessons=Array.isArray(data.lessons)?data.lessons.slice(0,200):lessons;
      tasks=Array.isArray(data.tasks)?data.tasks.slice(0,300):tasks;
      reports=Array.isArray(data.reports)?data.reports.slice(0,300):reports;
      emit("state-restored",{lessons:lessons.length,tasks:tasks.length,reports:reports.length},true);
    } catch (_) {}
  });
  window.BabyColony={
    version:"1.1.0",
    get agents(){return registry.map(function(x){return clone(x);});},
    getStatus:getStatus,subscribe:subscribe,publishLesson:publishLesson,submitReport:submitReport,
    proposeTask:proposeTask,reviewTask:reviewTask,registerEndpoint:registerEndpoint,
    getLessons:function(){return clone(lessons);},
    getTasks:function(){return clone(tasks);},
    getReports:function(){return clone(reports);}
  };
  emit("ready",getStatus());
})(window);
