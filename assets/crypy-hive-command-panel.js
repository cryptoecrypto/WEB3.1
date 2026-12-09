/* CRYPY WEB3.1 — PAINEL DE COMANDO BABY / COLMEIA */
(function(){
 "use strict";
 if(window.__CRYPY_HIVE_COMMAND_PANEL_V1__)return;
 window.__CRYPY_HIVE_COMMAND_PANEL_V1__=true;
 function el(tag,attrs,text){var n=document.createElement(tag);Object.keys(attrs||{}).forEach(function(k){if(k==="class")n.className=attrs[k];else n.setAttribute(k,attrs[k]);});if(text!==undefined)n.textContent=text;return n;}
 function boot(){
  var root=document.getElementById("crypy-hive-command-root");if(!root)return;
  if(!window.CRYPY_NANOBEE_COGNITION||!window.CRYPY_HIVE_THOUGHT_ENGINE){setTimeout(boot,250);return;}
  var hive=window.CRYPY_NANOBEE_COGNITION;
  if(typeof hive.motorMatrix!=="function"||typeof hive.runMotor!=="function"){setTimeout(boot,250);return;}
  var motorMatrix=hive.motorMatrix();
  root.replaceChildren();
  var status=el("div",{class:"crypy-hive-status","aria-live":"polite"},"BABY: aguardando verificação");
  var stats=el("div",{class:"crypy-hive-stats"});
  var question=el("textarea",{class:"crypy-hive-question",rows:"3",maxlength:"6000",placeholder:"Digite a solicitação que será analisada pela Colmeia..."});
  var actions=el("div",{class:"crypy-hive-actions"});
  var connect=el("button",{type:"button",class:"crypy-hive-btn"},"VERIFICAR BABY V13");
  var plan=el("button",{type:"button",class:"crypy-hive-btn"},"PLANEJAR 13 AGENTES");
  var analyze=el("button",{type:"button",class:"crypy-hive-btn primary"},"ANALISAR COM 13 ABELHAS");
  var whole=el("button",{type:"button",class:"crypy-hive-btn primary"},"CICLO COMPLETO · BABY + 13 AGENTES + 13 ABELHAS");
  var thoughtConnect=el("button",{type:"button",class:"crypy-hive-btn"},"LIGAR CANAL DE PENSAMENTO");
  var thoughtSend=el("button",{type:"button",class:"crypy-hive-btn primary"},"PENSAR E COMPARTILHAR");
  var output=el("pre",{class:"crypy-hive-output","aria-live":"polite"},"Os resultados e estados reais aparecerão aqui.");
  var roster=el("div",{class:"crypy-hive-roster"});
  var recipients=el("div",{class:"crypy-hive-recipients"});
  var note=el("p",{class:"crypy-hive-note"},"Cada uma das 2.379 unidades da Colmeia recebe 13 motores lógicos (30.927 atribuições): criatividade, resiliência, memória, aprendizagem, raciocínio, planejamento, percepção, comunicação, colaboração, adaptação, verificação, defesa/segurança e evolução. Os motores locais são determinísticos; consultas generativas usam o modelo central BABY, não 13 LLMs independentes. Aprendizagem persistente exige confirmação. LUCY vice-líder não substitui LUCY-DEFENDER, sentinela independente.");
  function show(message,data){status.textContent=message;if(data)output.textContent=JSON.stringify(data,function(k,v){if(k==="reply"&&typeof v==="string"&&v.length>1800)return v.slice(0,1800)+"…";return v;},2);}
  function busy(btn,value){[connect,plan,analyze,whole,thoughtConnect,thoughtSend].forEach(function(b){b.disabled=value;});if(btn)btn.textContent=value?"PROCESSANDO…":btn.dataset.label;}
  [connect,plan,analyze,whole,thoughtConnect,thoughtSend].forEach(function(b){b.dataset.label=b.textContent;});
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
  var thoughtEngine=window.CRYPY_HIVE_THOUGHT_ENGINE;
  thoughtEngine.subscribe(function(event){
   if(event.type==="THOUGHT_RECEIVED"){
    show("Pensamento recebido de "+(event.data.from||"participante")+" · "+(event.data.topic||"Colmeia"),{message:event.data.content,repository:event.data.repository,sequence:event.data.seq});
   }
  });
  thoughtConnect.addEventListener("click",function(){
   busy(thoughtConnect,true);show("Autenticando BABY e abrindo canal persistente de pensamento…");
   thoughtEngine.start().then(function(r){show("Canal de pensamento conectado. O navegador receberá mensagens dirigidas a WEB3.1/BABY/ALL.",r);})
    .catch(function(e){show("Canal não conectado: "+e.message);}).finally(function(){busy(null,false);});
  });
  thoughtSend.addEventListener("click",function(){
   var q=question.value.trim();if(!q){show("Digite um pensamento ou pergunta para o BABY.");return;}
   if(!window.confirm("O BABY fará uma consulta ao modelo central e publicará a resposta no barramento global para os destinatários ALL. Isso pode consumir cota. Confirma?"))return;
   busy(thoughtSend,true);show("BABY está raciocinando e preparando uma mensagem compartilhada…");
   thoughtEngine.thinkAndShare(q,{authorized:true,confirmCost:true,beeId:"abe-07",recipients:["ALL"]})
    .then(function(r){show("Pensamento do BABY publicado no barramento persistente.",r);})
    .catch(function(e){show("Pensamento não publicado: "+e.message);}).finally(function(){busy(null,false);});
  });
  whole.addEventListener("click",function(){
   var q=question.value.trim();if(!q){show("Digite uma solicitação antes de iniciar o ciclo completo.");return;}
   var ok=window.confirm("CICLO COMPLETO: até 13 consultas das abelhas + execução dos 13 agentes oficiais em lotes + gravação de conhecimento na memória BABY. Pode consumir cota do modelo. A LUCY-DEFENDER continuará pendente até existir endpoint independente. Confirma?");
   if(!ok)return;
   busy(whole,true);show("Iniciando ciclo coordenado BABY + 13 agentes + 13 abelhas. LUCY será reportada sem simulação…");
   hive.exchangeWholeColony(q,{confirmWholeColony:true,authorized:true,confirmCost:true}).then(function(r){
    show("Ciclo coordenado finalizado. Confira os estados individuais, falhas e a integração pendente da LUCY.",r);
   }).catch(function(e){show("Ciclo completo não iniciado/concluído: "+e.message);})
    .finally(function(){busy(null,false);});
  });
  hive.identities().forEach(function(b){
   var card=el("article",{class:"crypy-hive-bee"});
   card.append(el("strong",{},b.name+" · "+(b.role||"Abelha da Colmeia")),el("small",{},b.id.toUpperCase()+" · LVL 0–∞"),el("p",{},b.purpose),el("p",{}, "PODER: "+(b.power||"—")),el("p",{}, "ESPECIAL: "+(b.special||"—")),el("p",{}, "COR: "+(b.color||"—")),el("small",{}, "FRAQUEZA: "+(b.weakness||"—")+" · LIMITE: "+(b.limit||"—")));
   var beeMotorRow=motorMatrix.filter(function(row){return row.beeId===b.id;})[0];
   var motorDetails=el("details",{class:"crypy-hive-motor-details"});
   var motorSummary=el("summary",{}, "13 MOTORES · "+(beeMotorRow?beeMotorRow.motors.length:0)+"/13 REGISTRADOS");
   var motorList=el("div",{class:"crypy-hive-motor-list"});
   if(beeMotorRow) beeMotorRow.motors.forEach(function(m){
    var motorRow=el("div",{class:"crypy-hive-motor-row"});
    var motorInfo=el("div",{class:"crypy-hive-motor-info"});
    motorInfo.append(el("strong",{},m.name),el("small",{},m.description));
    var test=el("button",{type:"button",class:"crypy-hive-btn"}, "TESTAR");
    test.addEventListener("click",function(){
     var q=question.value.trim()||("Teste funcional do motor "+m.name+" para "+b.name+".");
     var payload={question:q,goal:q,text:q,error:q,outcome:q,maxRetries:1,idempotent:false,evidence:[]};
     if(m.id==="learning"){
      if(!window.confirm("Autoriza registrar uma lição de teste na memória local de "+b.name+"?"))return;
      payload.authorized=true;payload.source="teste autorizado pelo usuário no painel da Colmeia";
     }
     test.disabled=true;test.textContent="TESTANDO…";
     hive.runMotor(b.id,m.id,payload).then(function(result){
      show("Motor "+m.name+" de "+b.name+" respondeu.",result);
     }).catch(function(error){show("Motor "+m.name+" de "+b.name+": "+error.message);})
       .finally(function(){test.disabled=false;test.textContent="TESTAR";});
    });
    motorRow.append(motorInfo,test);motorList.append(motorRow);
   });
   motorDetails.append(motorSummary,motorList);card.append(motorDetails);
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
   [["ABELHAS PRINCIPAIS",13],["UNIDADES TOTAIS",hive.motorStatus().totalUnits],["MOTORES LÓGICOS",hive.motorStatus().totalInstances],["MEMÓRIAS LOCAIS",s.totalMemories],["CHAMADAS BABY",s.networkCalls]].forEach(function(x){var item=el("div",{class:"crypy-hive-stat"});item.append(el("small",{},x[0]),el("strong",{},String(x[1])));stats.append(item);});
  }).catch(function(){});
  root.append(status,stats,el("h4",{},"SOLICITAÇÃO"),question,actions,note,el("h4",{},"2.379 UNIDADES · 30.927 ATRIBUIÇÕES DE MOTORES (13 POR UNIDADE)"),roster,el("h4",{},"LUCY · DEFESA INDEPENDENTE"),recipients,el("h4",{},"RETORNO E EVIDÊNCIAS"),output);
  actions.append(connect,plan,analyze,whole,thoughtConnect,thoughtSend);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
 var observer=new MutationObserver(function(){if(document.getElementById("crypy-hive-command-root")){observer.disconnect();boot();}});
 observer.observe(document.documentElement,{childList:true,subtree:true});
})();
