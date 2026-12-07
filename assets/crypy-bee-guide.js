/* CRYPY WEB3.1 — Guia interativo das 13 abelhas.
 * Lê somente metadados/texto visível da página atual; não lê campos, cookies,
 * arquivos locais ou conteúdo de outras origens. Ações externas exigem clique.
 */
(function(){
 "use strict";
 if(window.__CRYPY_BEE_GUIDE_V1__) return;
 window.__CRYPY_BEE_GUIDE_V1__=true;
 var names=["MEL","VIVA","LUA","FLOR","FAÍSCA","ECO","LIA","BIT","PRISMA","NOVA","AURA","LUCY","BABY"];
 var recipients=[
  ["BABY V13","baby-v13"],["ALICE","alice"],["DOLA","dola"],["CHAT","chat"],["MINI","mini"],["NEXUS","nexus"],["SVT","svt"],["UNION","union"],["HERA","hera"],["COSMOS","cosmos"],["BNB","bnb"],["CRYPYCOIN","crypycoin"],["ICP","icp"],["SHIBA INU","shiba-inu"],["LUCY-DEFENDER","lucy-defender"]
 ];
 var root=document.createElement("aside");root.id="crypy-bee-guide";root.setAttribute("aria-label","Central de ajuda das abelhas");
 var toggle=document.createElement("button");toggle.type="button";toggle.id="crypy-bee-guide-toggle";toggle.textContent="🐝 AJUDA DAS ABELHAS";
 var panel=document.createElement("section");panel.id="crypy-bee-guide-panel";panel.hidden=true;
 var heading=document.createElement("h2");heading.textContent="CENTRAL DE AJUDA · COLMEIA";
 var intro=document.createElement("p");intro.textContent="Diga o que procura. As abelhas examinam esta página e ajudam a encontrar caminhos autorizados.";
 var query=document.createElement("input");query.type="search";query.placeholder="Ex.: pasta BABY, CRYPY-NEWS, arquivo...";
 query.setAttribute("aria-label","O que você está procurando?");
 var find=document.createElement("button");find.type="button";find.textContent="LOCALIZAR NA PÁGINA";
 var collect=document.createElement("button");collect.type="button";collect.textContent="LER DADOS VISÍVEIS DESTA PÁGINA";
 var searchRow=document.createElement("div");searchRow.className="crypy-bee-guide-actions";
 function searchButton(label,base){var b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",function(){var q=query.value.trim();if(!q){status.textContent="Digite o que deseja pesquisar.";return;}window.open(base+encodeURIComponent(q),"_blank","noopener,noreferrer");});return b;}
 var google=searchButton("PESQUISAR NO GOOGLE","https://www.google.com/search?q=");
 var wiki=searchButton("PESQUISAR NA WIKIPÉDIA","https://pt.wikipedia.org/w/index.php?search=");
 var repos=searchButton("PESQUISAR REPOSITÓRIOS CRYPY","https://github.com/search?q=org%3Acryptoecrypto+");
 var recipient=document.createElement("select");recipient.setAttribute("aria-label","Destino da consulta");recipients.forEach(function(r){var o=document.createElement("option");o.value=r[1];o.textContent=r[0];recipient.append(o);});
 var consult=document.createElement("button");consult.type="button";consult.textContent="CONSULTAR DESTINO";
 var result=document.createElement("pre");result.id="crypy-bee-guide-result";result.setAttribute("aria-live","polite");
 var status=document.createElement("p");status.id="crypy-bee-guide-status";status.setAttribute("role","status");status.textContent="Aguardando sua orientação.";
 var evidence={page:null,links:[],capturedAt:null};
 function safeText(s,max){return String(s||"").replace(/\s+/g," ").trim().slice(0,max||240);}
 function capture(){
  var title=safeText(document.title,180);
  var headings=Array.prototype.slice.call(document.querySelectorAll("h1,h2,h3")).slice(0,35).map(function(n){return safeText(n.innerText||n.textContent,160);}).filter(Boolean);
  var links=Array.prototype.slice.call(document.querySelectorAll("a[href]")).filter(function(a){try{return new URL(a.href,location.href).origin===location.origin;}catch(e){return false;}}).slice(0,250).map(function(a){return {label:safeText(a.innerText||a.textContent,100),href:a.href};}).filter(function(a){return a.label||a.href;});
  var description=document.querySelector('meta[name="description"]');
  var body=safeText(document.body?document.body.innerText:"",6000);
  evidence={page:{title:title,url:location.href,description:safeText(description&&description.content,300),headings:headings,visibleText:body},links:links,capturedAt:new Date().toISOString()};
  return evidence;
 }
 function renderEvidence(){
  var e=capture(),lines=["PÁGINA: "+e.page.title,"URL: "+e.page.url,"DESCRIÇÃO: "+(e.page.description||"não informada"),"TÍTULOS: "+(e.page.headings.join(" | ")||"nenhum identificado"),"LINKS INTERNOS IDENTIFICADOS: "+e.links.length,"TEXTO VISÍVEL (amostra): "+e.page.visibleText.slice(0,1600)];
  result.textContent=lines.join("\n");status.textContent="Leitura concluída. Fonte: página atual; "+e.links.length+" links internos.";
  return e;
 }
 function locate(){
  var q=query.value.trim().toLocaleLowerCase("pt-BR");if(!q){status.textContent="Digite o nome da pasta, página ou arquivo.";return;}
  var e=capture(),matches=e.links.filter(function(a){return (a.label+" "+a.href).toLocaleLowerCase("pt-BR").indexOf(q)>=0;}).slice(0,12);
  var headings=Array.prototype.slice.call(document.querySelectorAll("h1,h2,h3,[id]")).filter(function(n){return safeText(n.innerText||n.textContent,180).toLocaleLowerCase("pt-BR").indexOf(q)>=0||String(n.id||"").toLowerCase().indexOf(q)>=0;}).slice(0,10);
  result.textContent=matches.length?matches.map(function(a,i){return (i+1)+". "+a.label+"\n"+a.href;}).join("\n\n"):"Nenhum link interno correspondente nesta página.";
  headings.forEach(function(n){n.scrollIntoView({behavior:"smooth",block:"center"});n.style.outline="2px solid #ffd34f";setTimeout(function(){n.style.outline="";},2400);});
  if(matches.length){var open=document.createElement("button");open.type="button";open.textContent="ABRIR PRIMEIRO CAMINHO ENCONTRADO";open.addEventListener("click",function(){window.location.assign(matches[0].href);});result.after(open);}
  status.textContent=matches.length+" caminho(s) encontrado(s) na página atual. A abertura depende do seu clique.";
 }
 function beeIdForRecipient(id){return id==="baby-v13"?"abe-13":id==="lucy-defender"?"abe-12":"abe-08";}
 function consultTarget(){
  var question=query.value.trim();if(!question){status.textContent="Escreva sua dúvida antes de consultar.";return;}
  var hive=window.CRYPY_NANOBEE_COGNITION;if(!hive){status.textContent="Motor cognitivo ainda não carregou nesta página.";return;}
  consult.disabled=true;status.textContent="Consultando com as permissões disponíveis…";
  var id=recipient.value;
  var operation;
  if(id==="baby-v13"){operation=hive.connectBaby().then(function(connection){if(!connection.connected)throw new Error(connection.reason||"BABY sem sessão autenticada.");return hive.askBee("abe-13",question);});}
  else {operation=Promise.resolve().then(function(){return hive.consultRecipient(id,question);});}
  operation.then(function(answer){result.textContent=JSON.stringify(answer,null,2).slice(0,9000);status.textContent="Resposta recebida de "+recipient.options[recipient.selectedIndex].text+"; verifique as evidências e o estado da conexão.";})
   .catch(function(error){result.textContent="CONSULTA NÃO CONCLUÍDA\n"+safeText(error&&error.message,900);status.textContent="Não foi possível confirmar a conexão ou a permissão. Nenhuma resposta foi simulada."})
   .finally(function(){consult.disabled=false;});
 }
 find.addEventListener("click",locate);collect.addEventListener("click",renderEvidence);consult.addEventListener("click",consultTarget);
 query.addEventListener("keydown",function(e){if(e.key==="Enter")locate();});
 toggle.addEventListener("click",function(){panel.hidden=!panel.hidden;if(!panel.hidden){capture();query.focus();}});
 searchRow.append(google,wiki,repos);
 panel.append(heading,intro,query,find,collect,searchRow,recipient,consult,status,result);
 root.append(toggle,panel);document.body.append(root);
 // A inspeção periódica é restrita à página atual e não envia dados para fora.
 capture();var timer=setInterval(function(){if(document.hidden)return;capture();},15000);
 window.addEventListener("pagehide",function(){clearInterval(timer);},{once:true});
 window.CRYPY_BEE_GUIDE={capture:capture,find:locate,version:"1.0.0"};
})();
