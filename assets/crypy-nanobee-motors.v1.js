/* CRYPY WEB3.1 — LEGION-CONECT / 13 motores × 13 Nanoboots
 * Motor local determinístico. Não cria modelos independentes, não executa ações externas
 * e não altera memória sem confirmação explícita.
 */
(function(root){
 "use strict";
 if(root.CRYPY_NANOBEE_MOTORS_V1)return;
 var KEY="crypy.web31.nanobee-motors.v1";
 var motors=[
  ["CRIATIVIDADE","Gerar alternativas e combinações a partir do objetivo informado."],
  ["RESILIÊNCIA","Planejar tentativas limitadas e rotas alternativas seguras."],
  ["MEMÓRIA","Recuperar registros locais da identidade selecionada."],
  ["APRENDIZAGEM","Registrar lições somente após validação explícita."],
  ["RACIOCÍNIO","Organizar evidências locais e lacunas; sem inferência de LLM."],
  ["PLANEJAMENTO","Converter objetivo em etapas, dependências e critérios."],
  ["PERCEPÇÃO","Classificar o tipo de entrada e identificar dados ausentes."],
  ["COMUNICAÇÃO","Preparar mensagens claras sem enviá-las automaticamente."],
  ["COLABORAÇÃO","Preparar transferência entre abelhas com autorização."],
  ["ADAPTAÇÃO","Comparar estratégias alternativas para o mesmo objetivo."],
  ["VERIFICAÇÃO","Gerar checklist de validação antes de concluir."],
  ["DEFESA E SEGURANÇA","Bloquear sinais comuns de credenciais e ações não autorizadas."],
  ["EVOLUÇÃO","Resumir resultados validados e propor próximo ciclo."]
 ];
 var state={runs:0,byBee:{}};
 try{state=Object.assign(state,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
 function clean(v){return String(v==null?"":v).replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,3000);}
 function secret(s){return /-----BEGIN .*PRIVATE KEY-----|\bBearer\s+\S{16,}|(?:api[_-]?key|client[_-]?secret|password|senha|access[_-]?token)\s*[:=]\s*\S{8,}/i.test(s);}
 function makeResult(motor,text,bee){var objective=clean(text);if(!objective)throw new Error("Informe um objetivo para executar o motor.");if(secret(objective))throw new Error("Entrada bloqueada: possível credencial ou segredo.");var lines=[];
  switch(motor){
   case 0: lines=["Alternativa A: dividir o objetivo em uma entrega mínima verificável.","Alternativa B: reutilizar um módulo existente antes de criar outro.","Alternativa C: executar um protótipo isolado e comparar resultados."];break;
   case 1: lines=["Tentativa 1: repetir apenas após verificar a causa da falha.","Tentativa 2: usar uma rota alternativa já autorizada.","Interromper após 2 tentativas sem evidência de progresso.","Preservar o estado anterior e registrar o erro."];break;
   case 2: lines=["A recuperação será feita somente na memória local da identidade "+bee.name+".","Use a função de memória do núcleo cognitivo para consultar registros existentes."];break;
   case 3: lines=["Lição proposta: "+objective,"Estado: aguardando confirmação humana e evidência de resultado.","Nenhuma memória será gravada por este motor sem autorização explícita."];break;
   case 4: lines=["Fato conhecido: objetivo recebido.","Hipótese: precisa ser validada antes de orientar execução.","Lacuna: fonte, critério de sucesso ou restrição ainda não informados.","Conclusão: não declarar concluído sem teste observável."];break;
   case 5: lines=["1. Definir resultado e critério de aceite.","2. Identificar arquivos, dependências e permissões.","3. Implementar em branch isolada.","4. Executar testes e scanner.","5. Solicitar aprovação antes de produção."];break;
   case 6: lines=["Entrada: "+objective,"Tipo: solicitação textual.","Verificar: escopo, recursos necessários, permissões e critério de sucesso."];break;
   case 7: lines=["Mensagem preparada para "+bee.name+": "+objective,"Estado: rascunho local; nenhum envio foi realizado."];break;
   case 8: lines=["Origem: "+bee.name,"Destino: escolha explícita de outra identidade.","Conteúdo: "+objective,"Estado: transferência não executada; exige autorização."];break;
   case 9: lines=["Estratégia conservadora: reduzir escopo e validar uma etapa.","Estratégia incremental: entregar um protótipo e medir.","Estratégia alternativa: reverter ao último estado estável."];break;
   case 10: lines=["Escopo corresponde ao pedido?","Permissões e dados estão protegidos?","Há teste reproduzível?","Resultado foi observado, não presumido?","Produção recebeu aprovação explícita?"];break;
   case 11: lines=["Bloquear credenciais, tokens, chaves privadas e segredos.","Não executar código recebido como dado.","Não realizar chamadas externas nem alterar produção.","Escalar qualquer ação privilegiada para aprovação humana."];break;
   case 12: lines=["Registrar apenas resultado observado e validado.","Comparar resultado com o critério de aceite.","Propor próximo ciclo sem alterar código ou pesos de modelo."];break;
  }
  state.runs++;state.byBee[bee.id]=(state.byBee[bee.id]||0)+1;save();
  return {bee:bee.name,motor:motors[motor][0],mode:"LOCAL_DETERMINISTIC",generatedByModel:false,externalAction:false,lines:lines,run:state.runs};
 }
 function mount(rootEl,hive){
  if(!rootEl||rootEl.dataset.mounted==="true")return;rootEl.dataset.mounted="true";
  var bees=hive.identities();var head=document.createElement("div");head.className="crypy-motors-head";head.textContent="LEGION-CONECT · 169 instâncias de capacidade local";rootEl.append(head);
  var summary=document.createElement("p");summary.className="crypy-motors-summary";summary.textContent="13 motores × 13 abelhas. Cada instância tem estado e contador próprios; a inferência de IA continua centralizada no BABY. Os motores locais organizam tarefas e não agem autonomamente.";rootEl.append(summary);
  var totals=document.createElement("div");totals.className="crypy-motors-total";totals.textContent="169 / 169 instâncias registradas · "+state.runs+" execuções locais";rootEl.append(totals);
  var list=document.createElement("div");list.className="crypy-motors-bees";
  bees.forEach(function(bee){var card=document.createElement("details");card.className="crypy-motor-bee";var summary=document.createElement("summary");summary.textContent=bee.name+" · 13 motores · "+(state.byBee[bee.id]||0)+" execuções";card.append(summary);
   var grid=document.createElement("div");grid.className="crypy-motor-grid";
   motors.forEach(function(m,i){var item=document.createElement("article");item.className="crypy-motor-item";var name=document.createElement("strong");name.textContent=String(i+1).padStart(2,"0")+" · "+m[0];var desc=document.createElement("small");desc.textContent=m[1];var btn=document.createElement("button");btn.type="button";btn.textContent="EXECUTAR MOTOR";var out=document.createElement("pre");out.hidden=true;btn.addEventListener("click",function(){var input=prompt("Objetivo para "+m[0]+" · "+bee.name+":");if(input===null)return;try{var result=makeResult(i,input,bee);out.hidden=false;out.textContent=result.lines.join("\n");btn.textContent="EXECUTADO · LOCAL";totals.textContent="169 / 169 instâncias registradas · "+state.runs+" execuções locais";summary.textContent=bee.name+" · 13 motores · "+(state.byBee[bee.id]||0)+" execuções";}catch(e){out.hidden=false;out.textContent=e.message;}});item.append(name,desc,btn,out);grid.append(item);});
   card.append(grid);list.append(card);
  });
  rootEl.append(list);
 }
 root.CRYPY_NANOBEE_MOTORS_V1={version:"1.0.0",motors:motors.map(function(m,i){return{id:i+1,name:m[0],description:m[1]};}),instanceCount:169,runCount:function(){return state.runs;},mount:mount,run:function(beeId,motorId,input){var hive=root.CRYPY_NANOBEE_COGNITION;if(!hive)throw new Error("Núcleo cognitivo não carregado.");var bee=hive.identities().filter(function(x){return x.id===beeId;})[0];if(!bee)throw new Error("Identidade de abelha inválida.");return makeResult(motorId-1,input,bee);}};
})(window);
