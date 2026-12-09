/* CRYPY WEB3.1 — NÚCLEO EVOLUTIVO LOCAL DO ENXAME
 * Fase 1: registro local, clones-protótipo sob aprovação e fila demonstrativa.
 * Não executa IA, não lê páginas automaticamente e não se conecta aos agentes.
 */
(function(){
 "use strict";
 if(window.__CRYPY_BEE_EVOLUTION_V1__)return;
 window.__CRYPY_BEE_EVOLUTION_V1__=true;
 var KEY="crypy.web31.bee-evolution.v1";
 var agents=["BABY V13","ALICE","DOLA","CHAT","MINI","NEXUS","SVT","UNION","HERA","COSMOS","BNB","CRYPYCOIN","ICP","SHIBA INU","LUCY-DEFENDER"];
 var state={paused:false,clones:[],notes:[],events:[]};
 try{state=Object.assign(state,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
 function node(tag,attrs,text){var n=document.createElement(tag);Object.keys(attrs||{}).forEach(function(k){if(k==="class")n.className=attrs[k];else n.setAttribute(k,attrs[k]);});if(text!==undefined)n.textContent=text;return n;}
 function log(message){state.events.unshift({at:new Date().toISOString(),message:message});state.events=state.events.slice(0,12);save();render();}
 function render(){
  var root=document.getElementById("crypy-bee-evolution-root");if(!root)return;
  root.replaceChildren();
  var status=node("div",{class:"crypy-evo-status"},state.paused?"ENXAME PAUSADO":"NÚCLEO LOCAL ATIVO");
  var warning=node("p",{class:"crypy-evo-warning"},"FASE 1 · PROTÓTIPO LOCAL. Ainda não existe conexão com IA, memória externa ou APIs dos 15 agentes. Nenhuma abelha altera produção ou se replica sozinha.");
  var stats=node("div",{class:"crypy-evo-stats"});
  [["AGENTES MAPEADOS",String(agents.length)],["CLONES REGISTRADOS",String(state.clones.length)],["NOTAS LOCAIS",String(state.notes.length)]].forEach(function(x){var c=node("div",{class:"crypy-evo-stat"});c.append(node("small",{},x[0]),node("strong",{},x[1]));stats.append(c);});
  var controls=node("div",{class:"crypy-evo-controls"});
  var pause=node("button",{type:"button",class:"crypy-evo-button"},state.paused?"RETOMAR NÚCLEO":"PAUSAR NÚCLEO");
  pause.addEventListener("click",function(){state.paused=!state.paused;save();log(state.paused?"Núcleo pausado manualmente":"Núcleo retomado manualmente");});
  var clone=node("button",{type:"button",class:"crypy-evo-button primary"},"CRIAR CLONE-PROTÓTIPO");
  clone.addEventListener("click",function(){
   if(state.paused){alert("Retome o núcleo antes de solicitar um clone.");return;}
   var name=prompt("Nome da nova abelha especializada:");if(!name||!name.trim())return;
   var mission=prompt("Missão proposta (sem acesso automático a sistemas):");if(!mission||!mission.trim())return;
   var item={id:"bee-"+Date.now(),name:name.trim().slice(0,48),mission:mission.trim().slice(0,180),status:"AGUARDANDO APROVAÇÃO",createdAt:new Date().toISOString()};
   state.clones.unshift(item);save();log("Clone-protótipo criado para revisão: "+item.name);
  });
  controls.append(pause,clone);
  var roster=node("div",{class:"crypy-evo-roster"});
  roster.append(node("h4",{},"15 AGENTES · MAPA DE DESTINOS"));
  var list=node("div",{class:"crypy-evo-agent-list"});
  agents.forEach(function(a){list.append(node("span",{class:"crypy-evo-agent"},a));});
  roster.append(list);
  var cloneBox=node("div",{class:"crypy-evo-box"});cloneBox.append(node("h4",{},"CLONES-PROTÓTIPO"));
  if(!state.clones.length)cloneBox.append(node("p",{},"Nenhum clone criado. A criação exige solicitação manual; toda instância permanece aguardando aprovação."));
  state.clones.forEach(function(c){
   var row=node("div",{class:"crypy-evo-clone"});var info=node("div",{});info.append(node("strong",{},c.name),node("p",{},c.mission),node("small",{},c.status));row.append(info);
   var approve=node("button",{type:"button",class:"crypy-evo-button"},"APROVAR REGISTRO");approve.addEventListener("click",function(){c.status="APROVADO COMO PERFIL LOCAL · SEM EXECUÇÃO";save();log("Perfil local aprovado: "+c.name);});
   var del=node("button",{type:"button",class:"crypy-evo-button danger"},"EXCLUIR");del.addEventListener("click",function(){state.clones=state.clones.filter(function(x){return x.id!==c.id;});save();log("Registro removido: "+c.name);});
   row.append(approve,del);cloneBox.append(row);
  });
  var knowledge=node("div",{class:"crypy-evo-box"});knowledge.append(node("h4",{},"CADERNO DE CONHECIMENTO AUTORIZADO"));
  var input=node("textarea",{class:"crypy-evo-input",rows:"3",placeholder:"Registre manualmente uma informação não sensível para organizar no núcleo local..."});input.maxLength=1000;
  var add=node("button",{type:"button",class:"crypy-evo-button"},"REGISTRAR NOTA LOCAL");
  add.addEventListener("click",function(){var v=input.value.trim();if(!v)return;state.notes.unshift({text:v,at:new Date().toISOString()});state.notes=state.notes.slice(0,50);input.value="";save();log("Nota adicionada manualmente ao caderno local.");});
  knowledge.append(input,add);
  var notes=node("ul",{class:"crypy-evo-notes"});state.notes.slice(0,5).forEach(function(n){notes.append(node("li",{},n.text));});knowledge.append(notes);
  var events=node("div",{class:"crypy-evo-box"});events.append(node("h4",{},"REGISTRO DE ATIVIDADES"));
  if(!state.events.length)events.append(node("p",{},"Nenhuma atividade registrada."));
  state.events.slice(0,6).forEach(function(e){events.append(node("p",{class:"crypy-evo-event"},new Date(e.at).toLocaleString()+" · "+e.message));});
  root.append(status,warning,stats,controls,roster,cloneBox,knowledge,events);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render,{once:true});else render();
 var obs=new MutationObserver(function(){if(document.getElementById("crypy-bee-evolution-root")){obs.disconnect();render();}});
 if(document.getElementById("crypy-bee-evolution-root"))render();else obs.observe(document.documentElement,{childList:true,subtree:true});
})();
