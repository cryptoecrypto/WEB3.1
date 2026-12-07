/* CRYPY · Painel Global de Evolução e Controle da Colmeia
 * Painel de observabilidade: mostra dados reais disponíveis no registro e no motor local.
 * Não declara agentes ativos quando só há cadastro; não cria clones nem altera produção.
 */
(function(){
 "use strict";
 if(window.__CRYPY_HIVE_EVOLUTION_CONTROL_V1__)return;
 window.__CRYPY_HIVE_EVOLUTION_CONTROL_V1__=true;
 var root=document.documentElement,launcher,overlay,panel,selected=null,registry=null,cognition=null,latestStats=null,babyState=null;
 var GLOBAL_VARIABLE_NAME="CRYPY_NANOBOTS_GLOBAL";
 var byId=function(id){return document.getElementById(id);};
 function node(tag,attrs,text){var n=document.createElement(tag);Object.keys(attrs||{}).forEach(function(k){if(k==="class")n.className=attrs[k];else n.setAttribute(k,attrs[k]);});if(text!==undefined)n.textContent=text;return n;}
 function safe(value,fallback){return value===undefined||value===null||value===""?fallback:String(value);}
 function showPanel(open){overlay.setAttribute("data-open",String(!!open));launcher.setAttribute("aria-expanded",String(!!open));if(open){refresh();panel.focus();}}
 function log(message){var feed=byId("crypy-hive-evolution-log");if(!feed)return;var line=new Date().toLocaleString("pt-BR")+" · "+message;feed.textContent=(line+"\n"+feed.textContent).slice(0,5000);}
 function metric(label,value){var box=node("div",{class:"crypy-hive-metric"});box.append(node("small",{},label),node("strong",{},String(value)));return box;}
 function dataItem(label,value){var box=node("div",{class:"crypy-hive-data"});box.append(node("small",{},label),node("strong",{},safe(value,"—")));return box;}
 function identities(){return registry&&registry.swarm&&registry.swarm.identities?registry.swarm.identities:(cognition&&typeof cognition.identities==="function"?cognition.identities().map(function(p){return Object.assign({id:p.id,code:p.id,name:p.name,kind:"native_hive_ai",permissions:["read_approved_metadata"],ai_runtime_status:p.intelligenceMode||"LOCAL_ENGINE"},p);}):[]);}
 function selectedBee(){var list=identities();return list.filter(function(b){return b.id===selected;})[0]||list[0]||null;}
 function renderColony(){var area=byId("crypy-hive-evolution-colony");if(!area)return;area.replaceChildren();identities().forEach(function(bee){var card=node("button",{type:"button",class:"crypy-hive-bee-card","aria-pressed":String(bee.id===selected)});var img=node("img",{src:bee.visual_asset||"/assets-bee/bee1.jpeg",alt:"",loading:"lazy"});var name=node("strong",{},bee.name);var mem=latestStats&&latestStats.byBee?latestStats.byBee.filter(function(x){return x.id===bee.id;})[0]:null;card.append(img,name,node("small",{},mem?mem.count+" MEMÓRIAS":"DADOS LOCAIS"));card.addEventListener("click",function(){selected=bee.id;renderColony();renderDetail();});area.append(card);});}
 function renderDetail(){var area=byId("crypy-hive-evolution-detail");if(!area)return;area.replaceChildren();var b=selectedBee();if(!b){area.append(node("p",{},"Registro das 13 abelhas indisponível."));return;}
  var left=node("section",{class:"crypy-hive-detail-card"});left.append(node("h4",{},b.name+" · "+safe(b.code,b.id)),node("p",{},safe(b.purpose,"Sem descrição registrada.")),node("p",{}, "PAPEL: "+safe(b.role,"—")),node("p",{}, "IDENTIDADE: "+safe(b.kind,"—")),node("p",{}, "ESTADO CADASTRADO: "+safe(b.initial_status,"—")));
  var right=node("section",{class:"crypy-hive-detail-card"});right.append(node("h4",{},"DADOS TÉCNICOS DA ABELHA"));var grid=node("div",{class:"crypy-hive-data-grid"});
  var mem=latestStats&&latestStats.byBee?latestStats.byBee.filter(function(x){return x.id===b.id;})[0]:null;
  [["MEMÓRIAS LOCAIS",mem?mem.count:0],["MOTOR",safe(b.ai_runtime_status,"não informado")],["ESCOPO DE MEMÓRIA",safe(b.own_memory_scope||b.memory_scope,"não informado")],["PERMISSÕES",Array.isArray(b.permissions)?b.permissions.join(", "):"não informado"],["EVOLUÇÃO",safe(b.evolution,"não informado")],["CRESCIMENTO",safe(b.knowledge_growth,"não informado")],["COR",safe(b.color,"não informado")],["PODER",safe(b.power,"não informado")],["ESPECIAL",safe(b.special,"não informado")],["FRAQUEZA",safe(b.weakness,"não informado")],["LIMITE",safe(b.limit,"não informado")],["ATIVO VISUAL",safe(b.visual_asset,"não informado")]];
  grid.replaceChildren();[["MEMÓRIAS LOCAIS",mem?mem.count:0],["MOTOR",safe(b.ai_runtime_status,"não informado")],["ESCOPO DE MEMÓRIA",safe(b.own_memory_scope||b.memory_scope,"não informado")],["PERMISSÕES",Array.isArray(b.permissions)?b.permissions.join(", "):"não informado"],["EVOLUÇÃO",safe(b.evolution,"não informado")],["CRESCIMENTO",safe(b.knowledge_growth,"não informado")],["COR",safe(b.color,"não informado")],["PODER",safe(b.power,"não informado")],["ESPECIAL",safe(b.special,"não informado")],["FRAQUEZA",safe(b.weakness,"não informado")],["LIMITE",safe(b.limit,"não informado")],["ATIVO VISUAL",safe(b.visual_asset,"não informado")]].forEach(function(x){grid.append(dataItem(x[0],x[1]));});
  right.append(grid);area.append(left,right);
 }
 function setStatus(message){var s=byId("crypy-hive-evolution-live");if(s)s.textContent=message;}
 function renderMetrics(){var box=byId("crypy-hive-evolution-metrics");if(!box)return;box.replaceChildren();var list=identities(),total=latestStats?latestStats.totalMemories:"—",calls=latestStats?latestStats.networkCalls:"—";box.append(metric("ABELHAS CADASTRADAS",list.length+"/13"),metric("MEMÓRIAS LOCAIS",total),metric("CHAMADAS AO BABY",calls),metric("MOTOR COGNITIVO",cognition?"CARREGADO":"INDISPONÍVEL"),metric("SESSÃO BABY",babyState?(babyState.connected?"AUTENTICADA":babyState.serverReachable?"SERVIDOR ONLINE":"INDISPONÍVEL"):"NÃO VERIFICADA"));}
 function renderConfig(){var e=byId("crypy-hive-global-variable");if(!e)return;var state=window.CRYPY_NANOBOTS_GLOBAL_STATUS;if(state&&state.configured===true)e.textContent=GLOBAL_VARIABLE_NAME+" · CONFIGURADA NO BACKEND";else e.textContent=GLOBAL_VARIABLE_NAME+" · AGUARDANDO VARIÁVEL NO BACKEND";}
 function renderAll(){renderMetrics();renderColony();renderDetail();renderConfig();}
 function refresh(){cognition=window.CRYPY_NANOBEE_COGNITION||null;var tasks=[];if(window.CRYPY_BEE_REGISTRY&&typeof window.CRYPY_BEE_REGISTRY.load==="function"){tasks.push(window.CRYPY_BEE_REGISTRY.load().then(function(data){registry=data;}).catch(function(e){log("Registro remoto não carregado: "+e.message);}));}
  if(cognition&&typeof cognition.stats==="function")tasks.push(cognition.stats().then(function(s){latestStats=s;}).catch(function(e){log("Estatísticas locais indisponíveis: "+e.message);}));
  Promise.all(tasks).then(function(){renderAll();setStatus(cognition?"Motor cognitivo local detectado. Dados atualizados.":"Aguardando carregamento do motor cognitivo.");});
 }
 function exportMemory(){if(!cognition||typeof cognition.exportHiveMemory!=="function"){setStatus("Motor cognitivo ainda não está disponível.");return;}cognition.exportHiveMemory().then(function(bundle){var blob=new Blob([JSON.stringify(bundle,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=node("a",{href:url,download:"crypy-hive-memory-"+new Date().toISOString().slice(0,10)+".json"});document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);log("Exportação de memória local concluída: "+bundle.records.length+" registros.");setStatus("Pacote local exportado. Ainda não representa sincronização no servidor.");}).catch(function(e){setStatus("Falha ao exportar memória: "+e.message);});}
 function connectBaby(){if(!cognition||typeof cognition.connectBaby!=="function"){setStatus("Motor cognitivo ainda não está disponível.");return;}setStatus("Verificando saúde e sessão autenticada do BABY…");cognition.connectBaby().then(function(result){babyState=result;renderMetrics();setStatus(result.connected?"BABY confirmou sessão autenticada.":result.serverReachable?"Servidor BABY online; sessão deste navegador não autenticada.":"BABY indisponível.");log("Verificação BABY: "+(result.connected?"sessão autenticada":result.serverReachable?"servidor acessível, sem sessão":"indisponível"));}).catch(function(e){babyState={connected:false,serverReachable:false,error:e.message};renderMetrics();setStatus("Falha na conexão BABY: "+e.message);log("Falha de conexão BABY: "+e.message);});}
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
  actions.append(refreshBtn,connectBtn,exportBtn);
  var colonySection=node("section",{class:"crypy-hive-section"});colonySection.append(node("h3",{},"COLMEIA VIRTUAL · 13 IDENTIDADES"),node("div",{id:"crypy-hive-evolution-colony",class:"crypy-hive-colony"}));
  var detailSection=node("section",{class:"crypy-hive-section"});detailSection.append(node("h3",{},"FICHA TÉCNICA INDIVIDUAL"),node("div",{id:"crypy-hive-evolution-detail",class:"crypy-hive-detail"}));
  var config=node("section",{class:"crypy-hive-section"});config.append(node("h3",{},"CONFIGURAÇÃO GLOBAL DAS 13"),node("div",{id:"crypy-hive-global-variable",class:"crypy-hive-feed"}),node("p",{class:"crypy-hive-foot"},"Variável planejada no backend: "+GLOBAL_VARIABLE_NAME+". Uma configuração comum para as 13 identidades; credenciais e tokens nunca são publicados no navegador."));
  var live=node("div",{id:"crypy-hive-evolution-live",class:"crypy-hive-feed","aria-live":"polite"},"Aguardando leitura dos módulos…");
  var footer=node("footer",{class:"crypy-hive-foot"},"Evolução intelectual e crescimento de conhecimento podem ser contínuos, sem prometer armazenamento infinito ou execução sem limites. Os controles de segurança, permissões e aprovação de Sensei continuam válidos.");
  var statusSection=node("section",{class:"crypy-hive-section"});statusSection.append(node("h3",{},"STATUS E EVENTOS"),live);
  panel.append(head,banner,metrics,actions,colonySection,detailSection,config,statusSection,footer);
  overlay.append(panel);document.body.append(launcher,overlay);
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&overlay.getAttribute("data-open")==="true")showPanel(false);});
  renderAll();refresh();
  var attempts=0;function waitForModules(){if(window.CRYPY_NANOBEE_COGNITION||attempts>=24){refresh();return;}attempts++;setTimeout(waitForModules,250);}waitForModules();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build,{once:true});else build();
 var observer=new MutationObserver(function(){if(document.body&&!byId("crypy-hive-evolution-overlay"))build();});observer.observe(document.documentElement,{childList:true,subtree:true});
})();
