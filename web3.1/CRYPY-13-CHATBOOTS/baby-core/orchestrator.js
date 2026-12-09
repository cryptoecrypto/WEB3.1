/* CRYPY 13 ChatBoots — roteador determinístico; execução generativa somente pela API autenticada do BABY. */
(function(root,factory){
  var api=factory();
  if(typeof module!=="undefined"&&module.exports) module.exports=api;
  if(root) root.CRPYColmeiaCore=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  var OFFICIAL_IDS=["alice","dola","chat","mini","nexus","svt","union","hera","cosmos","bnb","crypycoin","icp","shiba-inu"];
  function norm(v){return String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
  function validateRegistry(registry){
    if(!registry||!Array.isArray(registry.agents)||registry.agents.length!==13||registry.totalAgents!==13) throw new Error("O catálogo precisa conter exatamente 13 agentes oficiais.");
    var ids=registry.agents.map(function(a){return a.id;});
    if(new Set(ids).size!==13) throw new Error("IDs de agentes duplicados.");
    if(OFFICIAL_IDS.some(function(id){return !ids.includes(id);})||ids.includes("baby")) throw new Error("O catálogo deve conter os 13 agentes oficiais; BABY e LUCY ficam fora dessa contagem.");
    if(registry.systemParticipants!==15||!registry.participants||registry.participants.total!==15||registry.participants.core!=="baby"||registry.participants.defense!=="lucy") throw new Error("A governança deve declarar 13 agentes + BABY + LUCY = 15 participantes.");
    registry.agents.forEach(function(a){
      if(!a.id||!a.name||!a.role||!Array.isArray(a.triggers)) throw new Error("Perfil incompleto: "+(a.id||"sem id"));
    });
    if(!ids.includes("nexus")) throw new Error("NEXUS deve permanecer no Conselho oficial.");
    return true;
  }
  function createRouter(registry){
    validateRegistry(registry);
    var agents=registry.agents.slice();
    var baby={id:"baby",name:"BABY",role:"núcleo operacional e orquestrador central"};
    var lucy={id:"lucy",name:"LUCY",role:"defesa e auditoria independente"};
    var byId=function(id){return agents.find(function(a){return a.id===id;});};
    function route(message){
      var q=norm(message);
      var ranked=agents.map(function(agent){
        var score=(agent.triggers||[]).reduce(function(n,term){var t=norm(term);return n+(t&&q.includes(t)?Math.max(1,Math.min(4,t.split(" ").length)):0);},0);
        return {agent:agent,score:score};
      }).filter(function(x){return x.score>0;}).sort(function(a,b){return b.score-a.score||a.agent.id.localeCompare(b.agent.id);});
      var primary=(ranked[0]&&ranked[0].agent)||byId("nexus");
      var collaborators=ranked.slice(1,4).map(function(x){return x.agent;});
      var sensitive=/(apagar|excluir|sobrescrever|transferir|publicar|pagar|enviar|alterar permiss|chave privada|seed phrase|senha|token secreto)/.test(q);
      var highRisk=/(segurança|seguranca|auditoria|backup|integridade|carteira|financeiro|contrato inteligente)/.test(q);
      return {
        mode:"roteamento_e_plano_sem_execucao",
        orchestrator:baby,
        coordinator:byId("nexus"),
        primary:primary,
        collaborators:collaborators,
        reviewer:highRisk?byId("union"):baby,
        defenseAuthority:lucy,
        roleStatus:primary.roleStatus,
        requiresHumanApproval:sensitive||highRisk,
        executionAllowed:false,
        stages:["BABY recebe","NEXUS coordena","especialistas processam","ResilienceLayer verifica","BABY consolida"],
        frameworkPatterns:["crewai","microsoft-agent-framework","openai-agents-sdk","metagpt","g-memory"],
        note:"Roteamento local de planejamento. Inferência generativa só ocorre pela API autenticada do servidor BABY, com gate e confirmação de custo."
      };
    }
    return {route:route,list:function(){return agents.slice();},status:function(){return {ok:true,total:agents.length,systemParticipants:15,core:"baby",defense:"lucy",mode:"roteamento_local_sem_llm"};}};
  }
  return {validateRegistry:validateRegistry,createRouter:createRouter,officialIds:OFFICIAL_IDS.slice()};
});
