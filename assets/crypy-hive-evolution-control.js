/* CRYPY · Painel Global de Evolução e Controle da Colmeia
 * Painel de observabilidade: mostra dados reais disponíveis no registro e no motor local.
 * Não declara agentes ativos quando só há cadastro; não cria clones nem altera produção.
 */
(function(){
 "use strict";
 var slot=document.getElementById("crypy-blue-hive-controls");
 if(!slot||window.__CRYPY_HIVE_EVOLUTION_CONTROL_V1__)return;
 window.__CRYPY_HIVE_EVOLUTION_CONTROL_V1__=true;
 var root=document.documentElement,launcher,overlay,panel,selected=null,registry=null,cognition=null,latestStats=null,babyState=null;
 var GLOBAL_VARIABLE_NAME="CRYPY_NANOBOTS_GLOBAL",globalState=null,globalByBee=Object.create(null);
 var byId=function(id){return document.getElementById(id);};
 function node(tag,attrs,text){var n=document.createElement(tag);Object.keys(attrs||{}).forEach(function(k){if(k==="class")n.className=attrs[k];else n.setAttribute(k,attrs[k]);});if(text!==undefined)n.textContent=text;return n;}
 function safe(value,fallback){return value===undefined||value===null||value===""?fallback:String(value);}
 function showPanel(open){overlay.setAttribute("data-open",String(!!open));launcher.setAttribute("aria-expanded",String(!!open));if(open){refresh();panel.focus();}else{if(memberEvolutionPane)memberEvolutionPane.clear();if(launcher.isConnected)launcher.focus();}}
 function log(message){var feed=byId("crypy-hive-evolution-log");if(!feed)return;var line=new Date().toLocaleString("pt-BR")+" · "+message;feed.textContent=(line+"\n"+feed.textContent).slice(0,5000);}
 function metric(label,value){var box=node("div",{class:"crypy-hive-metric"});box.append(node("small",{},label),node("strong",{},String(value)));return box;}
 function dataItem(label,value){var box=node("div",{class:"crypy-hive-data"});box.append(node("small",{},label),node("strong",{},safe(value,"—")));return box;}
 function identities(){return registry&&registry.swarm&&registry.swarm.identities?registry.swarm.identities:(cognition&&typeof cognition.identities==="function"?cognition.identities().map(function(p){return Object.assign({id:p.id,code:p.id,name:p.name,kind:"native_hive_ai",permissions:["read_approved_metadata"],ai_runtime_status:p.intelligenceMode||"LOCAL_ENGINE"},p);}):[]);}
 function selectedBee(){var list=identities();return list.filter(function(b){return b.id===selected;})[0]||list[0]||null;}
 function renderColony(){var area=byId("crypy-hive-evolution-colony");if(!area)return;area.replaceChildren();identities().forEach(function(bee){var card=node("button",{type:"button",class:"crypy-hive-bee-card","aria-pressed":String(bee.id===selected)});var img=node("img",{src:bee.visual_asset||"/assets-bee/bee1.jpeg",alt:"",loading:"lazy"});var name=node("strong",{},bee.name);var mem=latestStats&&latestStats.byBee?latestStats.byBee.filter(function(x){return x.id===bee.id;})[0]:null;var serverBee=globalByBee[bee.id];card.append(img,name,node("small",{},serverBee?serverBee.memoryRecords+" NO BABY":(mem?mem.count+" LOCAIS":"DADOS LOCAIS")));card.addEventListener("click",function(){selected=bee.id;renderColony();renderDetail();});area.append(card);});}
 function renderDetail(){var area=byId("crypy-hive-evolution-detail");if(!area)return;area.replaceChildren();var b=selectedBee();if(!b){area.append(node("p",{},"Registro das 13 abelhas indisponível."));return;}
  var left=node("section",{class:"crypy-hive-detail-card"});left.append(node("h4",{},b.name+" · "+safe(b.code,b.id)),node("p",{},safe(b.purpose,"Sem descrição registrada.")),node("p",{}, "PAPEL: "+safe(b.role,"—")),node("p",{}, "IDENTIDADE: "+safe(b.kind,"—")),node("p",{}, "ESTADO CADASTRADO: "+safe(b.initial_status,"—")));
  var right=node("section",{class:"crypy-hive-detail-card"});right.append(node("h4",{},"DADOS TÉCNICOS DA ABELHA"));var grid=node("div",{class:"crypy-hive-data-grid"});
  var mem=latestStats&&latestStats.byBee?latestStats.byBee.filter(function(x){return x.id===b.id;})[0]:null;
  [["MEMÓRIAS LOCAIS",mem?mem.count:0],["MEMÓRIAS NO BABY",globalByBee[b.id]?globalByBee[b.id].memoryRecords:0],["ÚLTIMA ATIVIDADE NO BABY",globalByBee[b.id]?safe(globalByBee[b.id].lastActivityAt,"—"):"—"],["MOTOR",safe(b.ai_runtime_status,"não informado")],["ESCOPO DE MEMÓRIA",safe(b.own_memory_scope||b.memory_scope,"não informado")],["PERMISSÕES",Array.isArray(b.permissions)?b.permissions.join(", "):"não informado"],["EVOLUÇÃO",safe(b.evolution,"não informado")],["CRESCIMENTO",safe(b.knowledge_growth,"não informado")],["COR",safe(b.color,"não informado")],["PODER",safe(b.power,"não informado")],["ESPECIAL",safe(b.special,"não informado")],["FRAQUEZA",safe(b.weakness,"não informado")],["LIMITE",safe(b.limit,"não informado")],["ATIVO VISUAL",safe(b.visual_asset,"não informado")]];
  grid.replaceChildren();[["MEMÓRIAS LOCAIS",mem?mem.count:0],["MEMÓRIAS NO BABY",globalByBee[b.id]?globalByBee[b.id].memoryRecords:0],["MOTOR",safe(b.ai_runtime_status,"não informado")],["ESCOPO DE MEMÓRIA",safe(b.own_memory_scope||b.memory_scope,"não informado")],["PERMISSÕES",Array.isArray(b.permissions)?b.permissions.join(", "):"não informado"],["EVOLUÇÃO",safe(b.evolution,"não informado")],["CRESCIMENTO",safe(b.knowledge_growth,"não informado")],["COR",safe(b.color,"não informado")],["PODER",safe(b.power,"não informado")],["ESPECIAL",safe(b.special,"não informado")],["FRAQUEZA",safe(b.weakness,"não informado")],["LIMITE",safe(b.limit,"não informado")],["ATIVO VISUAL",safe(b.visual_asset,"não informado")]].forEach(function(x){grid.append(dataItem(x[0],x[1]));});
  right.append(grid);
  var motorSection=node("section",{class:"crypy-hive-detail-card crypy-hive-motor-section"});motorSection.append(node("h4",{},"MOTORES INDIVIDUAIS · "+b.name));var motorGrid=node("div",{class:"crypy-hive-data-grid"});var motorRows=cognition&&typeof cognition.motorMatrix==="function"?cognition.motorMatrix():[];var beeMotors=motorRows.filter(function(row){return row.beeId===b.id;})[0];if(beeMotors&&Array.isArray(beeMotors.motors)){beeMotors.motors.forEach(function(m){motorGrid.append(dataItem(m.name,m.status+" · "+m.id));});}else{motorGrid.append(dataItem("MATRIZ DE MOTORES","Não disponível neste runtime."));}motorSection.append(motorGrid);
  var history=node("section",{class:"crypy-hive-detail-card"}),historyTitle=node("h4",{},"HISTÓRICO INDIVIDUAL NO BABY"),historyBody=node("div",{class:"crypy-hive-history"},"Histórico do servidor ainda não consultado."),historyButton=node("button",{type:"button",class:"crypy-hive-action",disabled:"disabled"},"HISTÓRICO BABY · API PENDENTE");
  historyBody.textContent="A rota autenticada de histórico individual ainda não existe no backend BABY; nenhum dado é presumido.";
  history.append(historyTitle,historyButton,historyBody);area.append(left,right,motorSection,history);
 }
 function setStatus(message){var s=byId("crypy-hive-evolution-live");if(s)s.textContent=message;}
 function renderMetrics(){var box=byId("crypy-hive-evolution-metrics");if(!box)return;box.replaceChildren();var list=identities(),total=latestStats?latestStats.totalMemories:"—",calls=latestStats?latestStats.networkCalls:"—",serverTotal=globalState?globalState.totalMemoryRecords:"—";var motorStatus=cognition&&typeof cognition.motorStatus==="function"?cognition.motorStatus():null;var creativeStatus=cognition&&typeof cognition.creativityResilienceStatus==="function"?cognition.creativityResilienceStatus():null;box.append(metric("ABELHAS CADASTRADAS",list.length+"/13"),metric("MOTORES POR ABELHA",motorStatus?motorStatus.motorsPerBee+"/13":"—"),metric("INSTÂNCIAS REGISTRADAS",motorStatus?motorStatus.registeredInstances:"—"),metric("CRIATIVIDADE LOCAL",creativeStatus&&creativeStatus.creativity.active?"DISPONÍVEL":"—"),metric("RESILIÊNCIA",creativeStatus&&creativeStatus.resilience.active?"COM AUTORIZAÇÃO":"—"),metric("MEMÓRIAS LOCAIS",total),metric("MEMÓRIAS NO BABY",serverTotal),metric("CHAMADAS AO BABY",calls),metric("MOTOR COGNITIVO",cognition?"CARREGADO":"INDISPONÍVEL"),metric("SESSÃO BABY",babyState?(babyState.connected?"AUTENTICADA":babyState.serverReachable?"SERVIDOR ONLINE":"INDISPONÍVEL"):"NÃO VERIFICADA"));}
 function renderConfig(){var e=byId("crypy-hive-global-variable");if(!e)return;if(globalState&&globalState.configured&&globalState.configValid&&globalState.enabled)e.textContent=GLOBAL_VARIABLE_NAME+" · ATIVA E VALIDADA NO BABY";else if(globalState&&globalState.configured)e.textContent=GLOBAL_VARIABLE_NAME+" · PRESENTE, MAS INVÁLIDA OU DESATIVADA";else e.textContent=GLOBAL_VARIABLE_NAME+" · AGUARDANDO VARIÁVEL NO BACKEND";}
 function renderAll(){renderMetrics();renderColony();renderDetail();renderConfig();}
 function loadGlobalStatus(){globalState=null;globalByBee=Object.create(null);renderAll();return Promise.resolve(null);}
 function syncLocalMemory(){setStatus("Sincronização persistente bloqueada: a API autenticada de memória global ainda não está implementada no backend BABY. Nenhum dado foi enviado.");log("Sincronização não executada: endpoint BABY pendente.");}
 function refresh(){cognition=window.CRYPY_NANOBEE_COGNITION||null;var tasks=[];if(window.CRYPY_BEE_REGISTRY&&typeof window.CRYPY_BEE_REGISTRY.load==="function"){tasks.push(window.CRYPY_BEE_REGISTRY.load().then(function(data){registry=data;}).catch(function(e){log("Registro remoto não carregado: "+e.message);}));}
  if(cognition&&typeof cognition.stats==="function")tasks.push(cognition.stats().then(function(s){latestStats=s;}).catch(function(e){log("Estatísticas locais indisponíveis: "+e.message);}));
  Promise.all(tasks).then(function(){renderAll();setStatus(cognition?"Motor cognitivo local detectado. Dados atualizados.":"Aguardando carregamento do motor cognitivo.");if(babyState&&babyState.connected)loadGlobalStatus();});
 }
 function exportMemory(){if(!cognition||typeof cognition.exportHiveMemory!=="function"){setStatus("Motor cognitivo ainda não está disponível.");return;}cognition.exportHiveMemory().then(function(bundle){var blob=new Blob([JSON.stringify(bundle,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=node("a",{href:url,download:"crypy-hive-memory-"+new Date().toISOString().slice(0,10)+".json"});document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);log("Exportação de memória local concluída: "+bundle.records.length+" registros.");setStatus("Pacote local exportado. Ainda não representa sincronização no servidor.");}).catch(function(e){setStatus("Falha ao exportar memória: "+e.message);});}
 function connectBaby(){if(!cognition||typeof cognition.connectBaby!=="function"){setStatus("Motor cognitivo ainda não está disponível.");return;}setStatus("Verificando saúde e sessão autenticada do BABY…");cognition.connectBaby().then(function(result){babyState=result;renderMetrics();setStatus(result.connected?"BABY confirmou sessão autenticada.":result.serverReachable?"Servidor BABY online; sessão deste navegador não autenticada.":"BABY indisponível.");log("Verificação BABY: "+(result.connected?"sessão autenticada":result.serverReachable?"servidor acessível, sem sessão":"indisponível"));}).catch(function(e){babyState={connected:false,serverReachable:false,error:e.message};renderMetrics();setStatus("Falha na conexão BABY: "+e.message);log("Falha de conexão BABY: "+e.message);});}
 var evolutionBands=[
  {min:0n,label:"0 · Semente",resource:"Uma abelha inicial e assistência básica."},
  {min:1n,label:"1–4 · Aprendiz",resource:"Escolher a especialidade da primeira abelha."},
  {min:5n,label:"5–9 · Explorador",resource:"Ativar uma segunda abelha de apoio."},
  {min:10n,label:"10–24 · Guardião",resource:"Combinar duas especialidades em uma tarefa."},
  {min:25n,label:"25–49 · Coordenador",resource:"Configurar um grupo de assistência."},
  {min:50n,label:"50+ · Mestre da Colmeia",resource:"Evolução contínua e expansão de grupos dentro da cota da conta."}
 ];
 function evolutionBand(level){
  var current=BigInt(level);
  return evolutionBands.reduce(function(previous,band){return current>=band.min?band:previous;},evolutionBands[0]);
 }
 function buildNetworkPane(){
  var pane=node("section",{id:"crypy-hive-network",class:"crypy-hive-section",hidden:""});
  var officialBeeNames="MEL VIVA LUA FLOR FAÍSCA ECO LIA BIT PRISMA NOVA AURA LUCY BABY".split(" ");
  var officialAgents=[
   ["ALICE","alice"],["DOLA","dola"],["CHAT","chat"],["MINI","mini"],["NEXUS","nexus"],["SVT","svt"],
   ["UNION","union"],["HERA","hera"],["COSMOS","cosmos"],["BNB","bnb"],["CRYPYCOIN","crypycoin"],
   ["ICP","icp"],["SHIBA INU","shiba-inu"]
  ];
  var systems=[["BABY","Núcleo de inteligência"],["LUCY","Defesa e aprovação"],["BEE","Coordenação"],["NEXUS","Integração e automação"]];
  var categories=["Abelhas","Agentes","Grupos","Sistemas"];
  var category=categories[0], selectedCard=null, started=false, pending=false, rateLimited=false, measuredAt=null, evidence=new Map();
  var metrics=node("div",{class:"crypy-hive-status-grid"});
  var grid=node("div",{class:"crypy-hive-colony"});
  var details=node("div",{class:"crypy-hive-detail"});
  var strip=node("div",{class:"crypy-hive-actions"});
  var status=node("div",{class:"crypy-hive-feed",role:"status"},"Nenhuma medição consultada.");
  var refreshBtn=node("button",{type:"button",class:"crypy-hive-action"},"ATUALIZAR MEDIÇÕES");
  var groups=new Map();
  groups.set("Abelhas",officialBeeNames.map(function(name,i){return {id:"abe-"+(i+1),name:name,role:"Abelha oficial",portrait:"/assets-bee/bee"+(i+1)+".jpeg"};}));
  groups.set("Agentes",officialAgents.map(function(row){return {id:row[1],name:row[0],role:"Conselho dos 13 · cadastro oficial"};}));
  groups.set("Grupos",Array.from({length:13},function(_,i){var id="G"+String(i+1).padStart(2,"0");return {id:id,name:id,role:"Grupo de nanoboots · identidade lógica"};}));
  groups.set("Sistemas",systems.map(function(row){return {id:row[0],name:row[0],role:row[1]};}));
  function amount(raw){return new Intl.NumberFormat("pt-BR").format(BigInt(raw));}
  function observed(item,list){return list==="Abelhas"?evidence.get(item.name):null;}
  function view(){
   var rows=groups.get(category);
   if(!selectedCard || !rows.some(function(item){return item.id===selectedCard;}))selectedCard=rows[0].id;
   metrics.replaceChildren(metric("ESCALA","0 → ♾️"),metric("ABELHAS NO REGISTRO","13"),
    metric("AGENTES NO REGISTRO","13"),metric("GRUPOS NO REGISTRO","13"),
    metric("ABELHAS COM ATIVIDADE MEDIDA",evidence.size||"—"));
   strip.querySelectorAll("[data-network-category]").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-network-category")===category));});
   grid.replaceChildren();
   rows.forEach(function(item){
    var readings=observed(item,category);
    var card=node("button",{type:"button",class:"crypy-hive-bee-card","aria-pressed":String(item.id===selectedCard),"data-network-id":item.id});
    if(item.portrait)card.append(node("img",{src:item.portrait,alt:"",loading:"lazy"}));
    card.append(node("strong",{},item.name),node("small",{},readings?"Nível "+amount(readings.level):"Sem medição"));
    card.addEventListener("click",function(){selectedCard=item.id;view();var current=Array.from(grid.children).find(function(el){return el.getAttribute("data-network-id")===item.id;});if(current)current.focus();});
    grid.append(card);
   });
   var selected=rows.find(function(item){return item.id===selectedCard;});
   var data=observed(selected,category);
   var identity=node("section",{class:"crypy-hive-detail-card"});
   identity.append(node("h4",{},selected.name+" · "+category),node("p",{},selected.role),
    node("p",{},data?"Medição anônima do painel de voo. Não comprova trabalho autônomo.":"O registro da identidade não confirma execução nem evolução medida."));
   var stats=node("section",{class:"crypy-hive-detail-card"});
   stats.append(node("h4",{},"EVOLUÇÃO · 0 → ♾️"));
   var statsGrid=node("div",{class:"crypy-hive-data-grid"});
   statsGrid.append(dataItem("NÍVEL",data?amount(data.level):"Sem medição"),dataItem("FAIXA DE VOO",data?evolutionBand(data.level).label:"Sem medição"),dataItem("XP",data?amount(data.xp):"Sem medição"),
    dataItem("MOVIMENTOS",data?amount(data.moves):"Sem medição"),dataItem("EXECUÇÃO AUTÔNOMA","Não verificada"));
   stats.append(statsGrid);details.replaceChildren(identity,stats);
  }
  categories.forEach(function(key){
   var button=node("button",{type:"button",class:"crypy-hive-action","data-network-category":key,"aria-pressed":"false"},key);
   button.addEventListener("click",function(){category=key;selectedCard=null;view();});strip.append(button);
  });
  strip.append(refreshBtn);
  async function load(){
   if(pending||rateLimited)return;
   started=true;pending=true;refreshBtn.disabled=true;
   status.textContent="Consultando as medições públicas do BABY…";
   var abort=new AbortController(), timeout=setTimeout(function(){abort.abort();},6500);
   try {
    var res=await fetch("https://baby-site-auth-production.up.railway.app/api/hive/evolution",
     {method:"GET",credentials:"omit",cache:"no-store",signal:abort.signal});
    if(res.status===429){rateLimited=true;throw Error("rate");}
    if(!res.ok)throw Error("unavailable");
    var body=await res.json();
    if(body.ok!==true||body.schema!=="crypy.hive.evolution.v1"||!Array.isArray(body.bees))throw Error("bad-source");
    var time=new Date(body.lastSyncAt||"");
    var next=new Map();
    if(!Number.isNaN(time.getTime()))officialBeeNames.forEach(function(name){
     var matches=body.bees.filter(function(row){return row&&row.name===name;});
     if(matches.length!==1)return;
     var row=matches[0];
     if(["level","xp","moves"].every(function(key){return typeof row[key]==="string"&&/^\d{1,128}$/.test(row[key]);})
      && BigInt(row.moves)>0n && BigInt(row.level)===BigInt(row.xp)/100n){
      next.set(name,{level:row.level,xp:row.xp,moves:row.moves});
     }
    });
    evidence=next;measuredAt=next.size?time:null;view();
    status.textContent=measuredAt
     ?"Última sincronização do painel de voo: "+new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short",timeZone:"America/Sao_Paulo"}).format(measuredAt)+" (Brasília)."
     :"Fonte respondeu, mas ainda não há atividade de voo medida.";
   }catch(e){
    status.textContent=rateLimited?"Limite da fonte atingido. Novas consultas pausadas nesta sessão."
     :"Fonte de medições indisponível agora.";
    if(measuredAt)status.textContent+=" Os valores anteriores são históricos; não foram atualizados.";
   }finally{clearTimeout(timeout);pending=false;refreshBtn.disabled=rateLimited;}
  }
  refreshBtn.addEventListener("click",load);
  pane.append(node("h3",{},"EVOLUÇÃO · TODA A COLMEIA"),node("div",{class:"crypy-hive-banner"},
   "Escala sem teto visual. Cada categoria separa cadastro, medição e execução. Apenas o voo das abelhas tem medidas verificadas por esta tela."),
   metrics,strip,grid,details,status);
  view();
  return {pane:pane,loadOnce:function(){if(!started)void load();}};
 }
 function buildMemberEvolutionPane(){
  var pane=node("section",{id:"crypy-hive-member-view",class:"crypy-hive-section",hidden:""});
  var state=node("div",{class:"crypy-hive-feed",role:"status"},"Consulte se a sua conta tem progresso salvo.");
  var button=node("button",{type:"button",class:"crypy-hive-action"},"VER PROGRESSO DA MINHA CONTA");
  var abort=null, version=0, rateLimited=false;
  function clear(){
   version++;if(abort)abort.abort();abort=null;
   button.disabled=rateLimited;
   state.textContent=rateLimited?"Limite da fonte atingido nesta sessão.":"Consulte se a sua conta tem progresso salvo.";
  }
  button.addEventListener("click",async function(){
   if(abort||rateLimited)return;
   var request=++version;
   var controller=new AbortController();abort=controller;button.disabled=true;
   var timer=setTimeout(function(){controller.abort();},6500);
   state.textContent="Consultando apenas a sessão deste navegador…";
   try {
    var response=await fetch("https://baby-site-auth-production.up.railway.app/api/member/progress",{
     method:"POST",headers:{"Content-Type":"application/json"},body:'{"action":"get"}',credentials:"include",
     cache:"no-store",signal:controller.signal
    });
    if(request!==version)return;
    if(response.status===429){rateLimited=true;clear();return;}
    if(response.status===401){state.textContent="Entre com Google na Colmeia para consultar o seu progresso.";return;}
    if(!response.ok)throw Error("unavailable");
    var result=await response.json();
    if(request!==version)return;
    if(result.ok!==true)throw Error("invalid");
    var time=new Date(result.updatedAt||"");
    state.textContent=result.progress!=null&&!Number.isNaN(time.getTime())
     ?"Há progresso salvo nesta conta. Último registro: "+new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short",timeZone:"America/Sao_Paulo"}).format(time)+" (Brasília)."
     :"Nenhum progresso salvo confirmado nesta conta.";
   }catch {
    if(request===version)state.textContent="Não foi possível confirmar seu progresso agora.";
   }finally{clearTimeout(timer);if(request===version){abort=null;button.disabled=rateLimited;}}
  });
  pane.append(node("h3",{},"MINHA COLMEIA · 0 → ♾️"),
   node("div",{class:"crypy-hive-banner"},"Progresso individual e evolução global são separados. Os níveis por abelha e os novos recursos de assistência ainda não são concedidos por este painel."),
   button,state);
  var bandSection=node("section",{class:"crypy-hive-section"});
  bandSection.append(node("h3",{},"FAIXAS DA EVOLUÇÃO INDIVIDUAL"),
   node("p",{class:"crypy-hive-foot"},"Benefícios propostos, ainda não ativados. Nenhuma faixa libera gastos, permissões de segurança ou ações na main."));
  var bandGrid=node("div",{class:"crypy-hive-status-grid"});
  evolutionBands.forEach(function(band){bandGrid.append(dataItem(band.label,band.resource));});
  bandSection.append(bandGrid);pane.append(bandSection);
  document.addEventListener("visibilitychange",function(){if(document.hidden)clear();});
  window.addEventListener("pagehide",clear);
  return {pane:pane,clear:clear};
 }
 var memberEvolutionPane;
 function build(){if(byId("crypy-hive-evolution-overlay"))return;
  launcher=node("button",{id:"crypy-hive-evolution-launcher",type:"button","aria-controls":"crypy-hive-evolution-overlay","aria-expanded":"false"},"🐝 EVOLUÇÃO DA COLMEIA");launcher.addEventListener("click",function(){showPanel(true);});
  overlay=node("div",{id:"crypy-hive-evolution-overlay","data-open":"false"});overlay.addEventListener("click",function(e){if(e.target===overlay)showPanel(false);});
  panel=node("main",{id:"crypy-hive-evolution-panel",tabindex:"-1","aria-label":"Painel Global de Evolução e Controle da Colmeia"});
  var head=node("header",{class:"crypy-hive-head"}),brand=node("div",{class:"crypy-hive-brand"});brand.append(node("strong",{},"COLMEIA · EVOLUÇÃO & CONTROLE"),node("small",{},"13 NANOBOTS · IDENTIDADES INDIVIDUAIS · CONFIGURAÇÃO GLOBAL"));var headActions=node("div",{class:"crypy-hive-head-actions"}),close=node("button",{type:"button",class:"crypy-hive-close"},"FECHAR");close.addEventListener("click",function(){showPanel(false);});headActions.append(close);head.append(brand,headActions);
  var banner=node("div",{class:"crypy-hive-banner"},"MODO REAL · O painel mostra o que o registro e o navegador conseguem comprovar. O motor atual é local/determinístico com inferência central BABY sob sessão; não é correto apresentar as 13 como 13 modelos independentes. Replicação de instâncias, execução autônoma e sincronização persistente no backend continuam sujeitas a integração e aprovação.");
  var metrics=node("div",{id:"crypy-hive-evolution-metrics",class:"crypy-hive-status-grid"});
  var actions=node("div",{class:"crypy-hive-actions"});
  var refreshBtn=node("button",{type:"button",class:"crypy-hive-action"},"ATUALIZAR DADOS");refreshBtn.addEventListener("click",refresh);
  var connectBtn=node("button",{type:"button",class:"crypy-hive-action primary"},"VERIFICAR BABY");connectBtn.addEventListener("click",connectBaby);
  var exportBtn=node("button",{type:"button",class:"crypy-hive-action"},"EXPORTAR MEMÓRIAS");exportBtn.addEventListener("click",exportMemory);
  var syncBtn=node("button",{type:"button",class:"crypy-hive-action primary"},"SINCRONIZAR COM BABY");syncBtn.addEventListener("click",syncLocalMemory);
  actions.append(refreshBtn,connectBtn,exportBtn,syncBtn);
  var colonySection=node("section",{class:"crypy-hive-section"});colonySection.append(node("h3",{},"COLMEIA VIRTUAL · 13 IDENTIDADES"),node("div",{id:"crypy-hive-evolution-colony",class:"crypy-hive-colony"}));
  var detailSection=node("section",{class:"crypy-hive-section"});detailSection.append(node("h3",{},"FICHA TÉCNICA INDIVIDUAL"),node("div",{id:"crypy-hive-evolution-detail",class:"crypy-hive-detail"}));
  var config=node("section",{class:"crypy-hive-section"});config.append(node("h3",{},"CONFIGURAÇÃO GLOBAL DAS 13"),node("div",{id:"crypy-hive-global-variable",class:"crypy-hive-feed"}),node("p",{class:"crypy-hive-foot"},"Variável prevista no backend (não validada): "+GLOBAL_VARIABLE_NAME+". Uma configuração comum para as 13 identidades; credenciais e tokens nunca são publicados no navegador."));
  var live=node("div",{id:"crypy-hive-evolution-live",class:"crypy-hive-feed","aria-live":"polite"},"Aguardando leitura dos módulos…");
  var footer=node("footer",{class:"crypy-hive-foot"},"Evolução intelectual e crescimento de conhecimento podem ser contínuos, sem prometer armazenamento infinito ou execução sem limites. Os controles de segurança, permissões e aprovação de Sensei continuam válidos.");
  var statusSection=node("section",{class:"crypy-hive-section"});statusSection.append(node("h3",{},"STATUS E EVENTOS"),live);
  var tabs=node("nav",{class:"crypy-hive-actions","aria-label":"Visões da evolução"});
  var original=node("section",{id:"crypy-hive-bees-view","aria-label":"Evolução das abelhas"});
  var network=buildNetworkPane();
  memberEvolutionPane=buildMemberEvolutionPane();
  var pages=[original,network.pane,memberEvolutionPane.pane], buttons=[];
  ["ABELHAS","TODA A COLMEIA","MINHA COLMEIA"].forEach(function(label,i){
   var tab=node("button",{type:"button",class:"crypy-hive-action","aria-pressed":"false","aria-controls":pages[i].id},label);
   tab.addEventListener("click",function(){selectView(i);});buttons.push(tab);tabs.append(tab);
  });
  function selectView(index){
   pages.forEach(function(page,i){page.hidden=i!==index;buttons[i].setAttribute("aria-pressed",String(i===index));buttons[i].classList.toggle("primary",i===index);});
   if(index===1)network.loadOnce();
   if(index!==2)memberEvolutionPane.clear();
  }
  original.append(banner,metrics,actions,colonySection,detailSection,config,statusSection,footer);
  panel.append(head,tabs,original,network.pane,memberEvolutionPane.pane);
  selectView(0);
  overlay.append(panel);slot.append(launcher);document.body.append(overlay);
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&overlay.getAttribute("data-open")==="true")showPanel(false);});
  renderAll();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build,{once:true});else build();
})();
