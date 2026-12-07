/* CRYPY WEB3.1 — Registro consultivo das Abelhas Evolutivas.
 * Somente catálogo/leitura. Não ativa agentes, não cria instâncias,
 * não executa tarefas e não concede permissões.
 */
(function(root){
  "use strict";
  if(root.CRYPY_BEE_REGISTRY) return;
  var URL_REGISTRY="/assets/crypy-bee-registry.v1.json";
  var REQUIRED_STATES=["PROPOSED","LUCY_REVIEW","WAITING_SENSEI","APPROVED","ACTIVE","PAUSED","REJECTED","RETIRED"];
  function validate(data){
    if(!data || data.schema_version!=="1.0.0" || data.mode!=="UNBOUNDED_EVOLUTION") throw new Error("Manifesto CRYPY de abelhas inválido.");
    if(!Array.isArray(data.recipients) || data.recipients.length!==15) throw new Error("O registro deve conter exatamente 15 destinatários de apoio.");
    if(!data.swarm || data.swarm.fixed_count!==13 || data.swarm.own_intelligence!==true || data.swarm.runtime_implemented!=="LOCAL_DETERMINISTIC_ENGINE_V1" || !data.swarm.evolution_policy || data.swarm.evolution_policy.mode!=="INFINITE_UNBOUNDED" || data.swarm.evolution_policy.artificial_intelligence_capability_ceiling!==false || !Array.isArray(data.swarm.identities) || data.swarm.identities.length!==13) throw new Error("O enxame deve conter 13 IAs próprias com evolução infinita sem teto artificial.");
    if(!data.swarm.bridge || data.swarm.bridge.central!=="BABY V13" || data.swarm.bridge.connection_mode!=="BABY_SESSION_COOKIE" || data.swarm.bridge.recipient_count!==15) throw new Error("Ponte BABY/Colmeia ausente ou inválida.");
    if(!Array.isArray(data.bee_profiles) || data.bee_profiles.length<1) throw new Error("Perfis de abelhas ausentes.");
    if(!data.governance || data.governance.autonomous_execution!==false || data.governance.autonomous_replication!==false || data.governance.production_changes_require_sensei_approval!==true || data.governance.evolution_ceiling!=="NONE" || data.governance.intellectual_evolution!=="UNBOUNDED_CONTINUOUS") throw new Error("Política de governança/evolução inválida.");
    if(REQUIRED_STATES.some(function(state){return data.lifecycle_states.indexOf(state)<0;})) throw new Error("Estados de ciclo de vida incompletos.");
    var beeIds=Object.create(null);
    data.swarm.identities.forEach(function(bee){
      if(!bee.id || !bee.code || !bee.name || beeIds[bee.id] || bee.kind!=="native_hive_ai" || bee.owns_identity!==true || bee.evolution!=="UNBOUNDED_CONTINUOUS" || bee.can_execute_code!==false || bee.can_create_instances!==false) throw new Error("Identidade de IA nanobot inválida ou com política de evolução incorreta.");
      beeIds[bee.id]=true;
    });
    var ids=Object.create(null);
    data.recipients.forEach(function(item){
      if(!item.id || !item.name || ids[item.id]) throw new Error("Identidade de destinatário ausente ou duplicada.");
      ids[item.id]=true;
    });
    return data;
  }
  function deepFreeze(value){
    if(value && typeof value==="object" && !Object.isFrozen(value)){
      Object.keys(value).forEach(function(key){deepFreeze(value[key]);});
      Object.freeze(value);
    }
    return value;
  }
  var api={
    version:"1.0.0",
    status:"CATALOG_ONLY_NOT_ACTIVE",
    swarmSize:13,
    load:function(){
      if(typeof fetch!=="function") return Promise.reject(new Error("Este ambiente não oferece fetch."));
      return fetch(URL_REGISTRY,{credentials:"same-origin",cache:"no-cache"}).then(function(response){
        if(!response.ok) throw new Error("Não foi possível carregar o registro CRYPY ("+response.status+").");
        return response.json();
      }).then(function(data){return deepFreeze(validate(data));});
    },
    validate:validate,
    states:deepFreeze(REQUIRED_STATES.slice())
  };
  Object.freeze(api);
  Object.defineProperty(root,"CRYPY_BEE_REGISTRY",{value:api,writable:false,configurable:false,enumerable:false});
})(window);
