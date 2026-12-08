/* CRYPY WEB3.1 — PAINEL DE COMANDO BABY / COLMEIA */
(function(){
 "use strict";
 if(window.__CRYPY_HIVE_COMMAND_PANEL_V1__)return;
 window.__CRYPY_HIVE_COMMAND_PANEL_V1__=true;
 function el(tag,attrs,text){var n=document.createElement(tag);Object.keys(attrs||{}).forEach(function(k){if(k==="class")n.className=attrs[k];else n.setAttribute(k,attrs[k]);});if(text!==undefined)n.textContent=text;return n;}
 function boot(){
  var root=document.getElementById("crypy-hive-command-root");if(!root)return;
  if(!window.CRYPY_NANOBEE_COGNITION){setTimeout(boot,250);return;}
  var hive=window.CRYPY_NANOBEE_COGNITION;
  root.replaceChildren();
  var motorRoot=el("section",{id:"crypy-nanobee-motors-root"});
  motorRoot.append(el("p",{class:"crypy-motors-loading"},"Carregando os 169 motores locais…"));
  var status=el("div",{class:"crypy-hive-status","aria-live":"polite"},"BABY: aguardando verificação");
  var stats=el("div",{class:"crypy-hive-stats"});
  var question=el("textarea",{class:"crypy-hive-question",rows:"3",maxlength:"6000",placeholder:"Digite a solicitação que será analisada pela Colmeia..."});
  var actions=el("div",{class:"crypy-hive-actions"});
  var connect=el("button",{type:"button",class:"crypy-hive-btn"},"VERIFICAR BABY V13");
  var plan=el("button",{type:"button",class:"crypy-hive-btn"},"PLANEJAR 13 AGENTES");
  var analyze=el("button",{type:"button",class:"crypy-hive-btn primary"},"ANALISAR COM 13 ABELHAS");
  var output=el("pre",{class:"crypy-hive-output","aria-live":"polite"},"Os resultados e estados reais aparecerão aqui.");
  var roster=el("div",{class:"crypy-hive-roster"});
  var recipients=el("div",{class:"crypy-hive-recipients"});
  var note=el("p",{class:"crypy-hive-note"},"As 13 identidades possuem fichas e imagens próprias. As consultas cognitivas usam o modelo central BABY com memória local individual; não são 13 modelos independentes. Poderes de CCG estão cadastrados como regras de simulação, não movimentam saldo real. A análise completa pode realizar até 13 consultas e exige confirmação. LUCY vice-líder não substitui LUCY-DEFENDER, sentinela independente.");
  function show(message,data){status.textContent=message;if(data)output.textContent=JSON.stringify(data,function(k,v){if(k==="reply"&&typeof v==="string"&&v.length>1800)return v.slice(0,1800)+"…";return v;},2);}
  function busy(btn,value){[connect,plan,analyze].forEach(function(b){b.disabled=value;});if(btn)btn.textContent=value?"PROCESSANDO…":btn.dataset.label;}
  [connect,plan,analyze].forEach(function(b){b.dataset.label=b.textContent;});
  connect.addEventListener("click",function(){
   busy(connect,true);show("Verificando servidor e sessão BABY…");
   hive.connectBaby().then(function(r){show(r.connected?"BABY conectado com sessão autenticada.":r.serverReachable?"Servidor BABY alcançável; sessão não autenticada.":"BABY indisponível.",r);})
   .catch(function(e){show("Falha ao verificar BABY: "+e.message);}).finally(function(){busy(null,false);});
  });
  plan.addEventListener("click",function(){
   var q=question.value.trim();if(!q){show("Digite uma solicitação antes de planejar.");return;}
   busy(plan,true);show("Solicitando planejamento dos 13 agentes ao BABY…");
   hive.planAgents(q).then(function(r){show("Planejamento recebido. Nenhuma execução de agente foi iniciada.",r);})
   .catch(function(e){show("Não foi possível planejar: "+e.message);}).finally(function(){busy(null,false);});
  });
  analyze.addEventListener("click",function(){
   var q=question.value.trim();if(!q){show("Digite uma solicitação antes de iniciar.");return;}
   if(!window.confirm("A análise completa fará até 13 consultas sequenciais ao modelo central BABY e poderá consumir a cota gratuita disponível. Deseja continuar?"))return;
   busy(analyze,true);show("Colmeia em análise: 13 consultas sequenciais ao BABY…");
   hive.analyzeHive(q,{confirmBeeInference:true}).then(function(r){show("Análise das 13 abelhas concluída. Planejamento dos agentes incluído; LUCY não foi consultada.",r);})
   .catch(function(e){show("Análise não concluída: "+e.message);}).finally(function(){busy(null,false);});
  });
  hive.identities().forEach(function(b){
   var card=el("article",{class:"crypy-hive-bee"});
   card.append(el("strong",{},b.name+" · "+(b.role||"Abelha da Colmeia")),el("small",{},b.id.toUpperCase()+" · LVL 0–∞"),el("p",{},b.purpose),el("p",{}, "PODER: "+(b.power||"—")),el("p",{}, "ESPECIAL: "+(b.special||"—")),el("p",{}, "COR: "+(b.color||"—")),el("small",{}, "FRAQUEZA: "+(b.weakness||"—")+" · LIMITE: "+(b.limit||"—")));
   var ask=el("button",{type:"button",class:"crypy-hive-btn"},"CONSULTAR ESTA ABELHA");
   ask.addEventListener("click",function(){
    var q=question.value.trim();if(!q){show("Digite uma solicitação antes de consultar.");return;}
    if(!window.confirm("Consultar "+b.name+" pelo modelo central BABY? Esta ação realiza uma consulta ao modelo."))return;
    ask.disabled=true;ask.textContent="CONSULTANDO…";
    hive.askBee(b.id,q).then(function(r){show("Resposta recebida de "+b.name+" e memória individual atualizada.",r);})
    .catch(function(e){show("Consulta falhou: "+e.message);}).finally(function(){ask.disabled=false;ask.textContent="CONSULTAR ESTA ABELHA";});
   });
   card.append(ask);roster.append(card);
  });
  var lucy=el("article",{class:"crypy-hive-bee lucy"});lucy.append(el("strong",{},"LUCY-DEFENDER"),el("small",{},"SENTINELA INDEPENDENTE"),el("p",{},"Integração própria pendente. Nenhuma revisão ou aprovação será simulada."));recipients.append(lucy);
  var agents=["ALICE","DOLA","CHAT","MINI","NEXUS","SVT","UNION","HERA","COSMOS","BNB","CRYPYCOIN","ICP","SHIBA INU"];
  agents.forEach(function(a){recipients.append(el("span",{class:"crypy-hive-agent"},a));});
  hive.stats().then(function(s){
   [["ABELHAS",13],["MEMÓRIAS LOCAIS",s.totalMemories],["CHAMADAS BABY",s.networkCalls]].forEach(function(x){var item=el("div",{class:"crypy-hive-stat"});item.append(el("small",{},x[0]),el("strong",{},String(x[1])));stats.append(item);});
  }).catch(function(){});
  root.append(status,stats,el("h4",{},"SOLICITAÇÃO"),question,actions,note,el("h4",{},"13 INTELIGÊNCIAS NANOBOT"),roster,el("h4",{},"LEGION-CONECT · 13 MOTORES POR ABELHA"),motorRoot,el("h4",{},"LUCY · DEFESA INDEPENDENTE"),recipients,el("h4",{},"RETORNO E EVIDÊNCIAS"),output);
  actions.append(connect,plan,analyze);
  function activateMotors(){if(window.CRYPY_NANOBEE_MOTORS_V1){motorRoot.replaceChildren();window.CRYPY_NANOBEE_MOTORS_V1.mount(motorRoot,hive);return;}var script=document.createElement("script");script.src="/assets/crypy-nanobee-motors.v1.js?v=20261207-legion-13x13";script.onload=activateMotors;script.onerror=function(){motorRoot.textContent="Falha ao carregar o motor LEGION-CONECT. Os motores não foram ativados.";};document.head.appendChild(script);}
  activateMotors();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
 var observer=new MutationObserver(function(){if(document.getElementById("crypy-hive-command-root")){observer.disconnect();boot();}});
 observer.observe(document.documentElement,{childList:true,subtree:true});
})();
