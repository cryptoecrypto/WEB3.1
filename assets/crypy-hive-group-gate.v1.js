/* CRYPY WEB3.1 — fail-closed gate for the 13 hive group pages. */
(function(){
  "use strict";
  var tag=document.currentScript;
  var id=Number(tag&&tag.getAttribute("data-group-id"));
  var boot=window.CRYPY_HIVE_GROUP_GATE_BOOT;
  if(!boot||!Number.isInteger(id)||id<1||id>13){if(boot)boot.block("Identificação do grupo ausente ou inválida.");return;}
  fetch("/assets/crypy-hive-group-gate.v1.json",{cache:"no-store",credentials:"same-origin"})
    .then(function(r){if(!r.ok)throw new Error("Manifesto de validação indisponível ("+r.status+").");return r.json();})
    .then(function(m){
      var s=m&&m.standard,g=m&&Array.isArray(m.groups)&&m.groups.find(function(x){return x.id===id;});
      var valid=s&&s.groups===13&&s.agentsPerGroup===23013&&s.totalAgents===299169&&s.mainBees===13&&s.motorsPerBee===13&&s.plannedMotorInstances===169&&s.totalIncludesExtraLeaders===false;
      if(!valid||!g){boot.block("Padrão global inválido ou registro do grupo ausente.");return;}
      var o=g.observed||{};
      var countsMatch=(o.groups===undefined||o.groups===13)&&(o.agentsPerGroup===undefined||o.agentsPerGroup===23013)&&(o.totalAgents===undefined||o.totalAgents===299169)&&o.displayedTotal===undefined;
      if(g.status==="APPROVED_TO_RESPOND"&&countsMatch){boot.allow({groupId:id,standard:s});return;}
      boot.block(g.reason||"Grupo não aprovado para responder. Estado: "+g.status);
    })
    .catch(function(e){boot.block("Falha na validação central. BLOQUEADO por segurança. "+(e&&e.message?e.message:""));});
})();