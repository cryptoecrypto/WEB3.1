/* BABY INTELIGÊNCIA MÁXIMA SEGURA v63 — Sensei, 2026-12-21.
   Multi-intenção, complexidade, ambiguidade, plano, roteador de
   ferramenta (pesquisa/mídia/mercado só quando solicitado), calculadora
   segura sem eval, data relativa exata, memória relevante, estilo
   adaptado e verificação pós-resposta. Máximo seguro do processo sobre
   o modelo atual: não é modelo novo, não garante verdade absoluta,
   travas ficam — segredo só no cofre, sem shell total, Sensei conduz. */
(function () {
  'use strict';
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  var STOP = { que:1, para:1, com:1, uma:1, voce:1, isso:1, esse:1, essa:1, meu:1, minha:1, baby:1, sensei:1, quero:1, pode:1, como:1, qual:1, quais:1, sobre:1, mais:1, muito:1 };
  function words(s) { return norm(s).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(function(w){ return w.length>2 && !STOP[w]; }); }
  var INTENTS = [
    { id:'atual', label:'fato atual/notícia/preço', keys:['hoje','agora','atual','noticia','preco','cotacao','quanto esta','ultimas','ontem','amanha'],
      tool:'CRYPY NEWS/preços vivos ou BABY BROWSER; cite fonte e horário',
      rule:'Pesquisa só quando o usuário solicitar explicitamente: menção a hoje/notícia/preço conversando é conversa, não pedido de busca. Sem fonte nesta conversa, diga que não confirmou e ofereça pesquisar se ele pedir — nunca estime preço, data ou notícia.' },
    { id:'calculo', label:'cálculo/dados', keys:['calcul','quanto e','soma','porcent','%','media','tabela','dados','grafico'],
      tool:'calculadora local segura do BABY + conferência',
      rule:'Se o contexto trouxer resultado calculado localmente, use esse número exato e mostre a conta em passos curtos. Confira unidade e ordem de grandeza. Se faltar dado, peça o dado — não chute.' },
    { id:'codigo', label:'código/bug', keys:['codigo','bug','erro','program','funcao','script','html','javascript','python'],
      tool:'análise do código/erro colado pelo usuário',
      rule:'Diagnostique pela evidência, proponha correção mínima testável e diga como testar. Não afirme que testou o que não testou.' },
    { id:'comparacao', label:'comparação/decisão', keys:['compara','melhor','versus',' vs ','diferenca','vale a pena','decidir','escolher'],
      tool:'critérios explícitos + prós/contras',
      rule:'Defina critérios antes do veredito, compare nos mesmos critérios, separe fato de preferência e termine com recomendação condicionada ao objetivo do usuário.' },
    { id:'colmeia', label:'Colmeia CRYPY', keys:['colmeia','crypy','baby','nanoboot','enxame','agente','nexus','lucy','home','menu'],
      tool:'espelho da Colmeia + estado real das ferramentas',
      rule:'Use só o contexto do espelho/ferramentas desta conversa, sem citar arquivo-fonte nem espelho na resposta — conversa limpa, sem rodapé. Documentado ≠ implementado ≠ testado ≠ operacional. Conta oficial só muda com aprovação do Sensei.' },
    { id:'criativo', label:'criativo/conteúdo', keys:['cria','ideia','roteiro','post','historia','texto','legenda','meme'],
      tool:'criação livre + imagem/vídeo Agnes quando pedido',
      rule:'Crie sem apresentar invenção como fato. Conteúdo gerado por IA leva aviso ao publicar. Identidade oficial do BABY preservada.' },
    { id:'risco', label:'risco/segurança/financeiro', keys:['senha','token','chave','segur','invest','comprar','vender','dinheiro','apagar','deletar'],
      tool:'HERA/LUCY: permissão e confirmação antes de agir',
      rule:'Segredo nunca no chat/código — só no cofre. Sem recomendação de investimento. Nada apagado sem consentimento específico. Ação irreversível exige confirmação explícita.' },
    { id:'aprendizado', label:'aprender/ensinar', keys:['ensina','aprende','explica','como funciona','o que e','curso','aula','estudar'],
      tool:'explicação em camadas + CRYPY ACADEMY quando fizer sentido',
      rule:'Explique do simples ao profundo, um bloco de cada vez, com exemplo concreto e checagem rápida de entendimento.' }
  ];
  var GERAL = { id:'geral', label:'conversa/explicação', tool:'conhecimento + contexto da conversa',
    rule:'Responda direto primeiro, explique depois. Separe fato, inferência e opinião. Incerteza se declara, não se disfarça.' };
  function classifyAll(text) {
    var t = ' ' + norm(text) + ' ';
    return INTENTS.map(function (it) {
      var s = it.keys.reduce(function (n,k){ return n + (t.indexOf(k)>=0?1:0); },0);
      return { intent: it, score: s };
    }).filter(function(x){ return x.score>0; }).sort(function(a,b){ return b.score-a.score; });
  }
  function classify(text) { var a = classifyAll(text); return a.length ? a[0].intent : GERAL; }
  function complexity(text) {
    var t = norm(text), n = words(text).length, marks = (String(text).match(/\?/g)||[]).length;
    var hard = /passo a passo|completo|detalhad|estrategia|plano|compar|analis|por que|como fazer/.test(t);
    if (n>45 || marks>2 || (hard && n>18)) return 'complexa';
    if (n>16 || marks>1 || hard) return 'media';
    return 'simples';
  }
  function ambiguity(text) {
    var t = norm(text).trim();
    if (/^(faz|cria|melhora|arruma|resolve|isso|aquilo|ele|ela)\b/.test(t) && words(text).length<4)
      return 'pedido curto sem objeto claro: pergunte em uma frase o que exatamente ele quer, oferecendo 2 opções concretas, em vez de chutar.';
    if (/\b(melhor|vale a pena)\b/.test(t) && !/\b(para|pra|objetivo|uso|preco|orcamento)\b/.test(t))
      return 'comparação sem objetivo declarado: responda com critérios e pergunte objetivo/uso antes do veredito final.';
    return '';
  }
  function plan(text) {
    if (complexity(text)==='simples') return 'Plano: responder direto, sem rodeio.';
    var all = classifyAll(text), steps = ['entender o objetivo','conferir premissas e dados do contexto'];
    if (all.some(function(x){return x.intent.id==='atual';})) steps.push('só buscar fonte se ele solicitou; sem fonte, declarar não confirmado');
    if (all.some(function(x){return x.intent.id==='calculo';})) steps.push('usar o cálculo local exato quando vier no contexto');
    if (all.some(function(x){return x.intent.id==='comparacao';})) steps.push('comparar nos mesmos critérios');
    steps.push('responder direto primeiro','fechar com próximo passo concreto');
    return 'Plano interno (não despejar): ' + steps.join(' → ') + '.';
  }
  function toolRoute(text) {
    var t = norm(text);
    if (/^\s*(pesquisa|pesquise|busca|busque|procura|procure|navega|navegue|abre esse link|abre o link)\b/.test(t) ||
        /\b(pesquisa|pesquise|busca|busque) (sobre|noticias|na internet|no google|na wikipedia)\b/.test(t))
      return 'BABY BROWSER solicitado: pesquisar, ranquear melhores fontes, resumir citando fonte/horário.';
    if (/\b(gera|gerar|cria|criar|desenha)\b.*\b(imagem|foto|video|desenho)\b/.test(t))
      return 'Mídia Agnes solicitada: gerar e registrar sucesso/erro; fila/erro é bloqueio exato, nunca falta de habilidade.';
    if (/\b(ultimas noticias|me mostra as noticias|qual o preco|quanto esta o|quanto esta a|cotacao d)/.test(t))
      return 'CRYPY NEWS/preços vivos solicitados: dado vivo com fonte e horário, sem recomendação de investimento.';
    return 'Conversa normal: NÃO pesquisar sozinho, NÃO despejar preço/notícia. Responder conversando com o contexto.';
  }
  function calcExpr(expr) {
    var s = String(expr).replace(/,/g,'.').replace(/[^0-9.+\-*/() ]/g,'');
    if (!/\d/.test(s) || s.length>80) return null;
    var i = 0;
    function peek(){ return s[i]; }
    function parseExpr(){ var v=parseTerm(); while(peek()==='+'||peek()==='-'){ var op=s[i++],r=parseTerm(); v=op==='+'?v+r:v-r; } return v; }
    function parseTerm(){ var v=parseFactor(); while(peek()==='*'||peek()==='/'){ var op=s[i++],r=parseFactor(); v=op==='*'?v*r:v/r; } return v; }
    function parseFactor(){
      while(peek()===' ') i++;
      if (peek()==='('){ i++; var v=parseExpr(); while(peek()===' ') i++; if(peek()===')') i++; return v; }
      if (peek()==='-'){ i++; return -parseFactor(); }
      var m=/^[0-9]*\.?[0-9]+/.exec(s.slice(i)); if(!m) throw new Error('num');
      i+=m[0].length; return parseFloat(m[0]);
    }
    try { var v=parseExpr(); while(peek()===' ') i++; if(i<s.length||!isFinite(v)) return null; return Math.round(v*1e10)/1e10; }
    catch(e){ return null; }
  }
  function localTools(text) {
    var out=[], t=String(text||'');
    var pct=t.match(/(\d+(?:[.,]\d+)?)\s*%\s*de\s*(\d+(?:[.,]\d+)?)/i);
    if (pct) { var v=calcExpr(pct[1]+'/100*'+pct[2]); if(v!==null) out.push('Cálculo local exato: '+pct[1]+'% de '+pct[2]+' = '+v+'.'); }
    else {
      var m=t.match(/(?:quanto (?:e|é|da|dá)\s*)?\(?\s*\d+(?:[.,]\d+)?\s*[-+*/x]\s*\(?\s*\d+(?:[.,]\d+)?(?:\s*[-+*/x]\s*\(?\s*\d+(?:[.,]\d+)?\)?)*/i);
      if (m && /[-+*/x]/.test(m[0])) {
        var expr=m[0].replace(/quanto (?:e|é|da|dá)/i,'').replace(/x/gi,'*');
        var r=calcExpr(expr);
        if (r!==null) out.push('Cálculo local exato: '+expr.trim()+' = '+r+'. Use este resultado, mostrando a conta.');
      }
    }
    var rel=norm(t).match(/\b(daqui a|em|ha|faz)\s+(\d{1,4})\s+dias?\b/);
    if (rel) {
      var days=parseInt(rel[2],10)*((rel[1]==='ha'||rel[1]==='faz')?-1:1);
      var d=new Date(Date.now()+days*86400000);
      try { out.push('Data calculada do relógio real: '+rel[0]+' = '+new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'full'}).format(d)+'.'); } catch(e){}
    }
    return out;
  }
  function rankMemories(memories, text, limit) {
    var list=Array.isArray(memories)?memories:[], q=words(text);
    return list.map(function(m,idx){
      var mw=words(m), hit=q.reduce(function(n,w){ return n+(mw.indexOf(w)>=0?1:0); },0);
      return { m:m, score:hit*10+idx/Math.max(1,list.length) };
    }).filter(function(x){ return x.score>=10; }).sort(function(a,b){ return b.score-a.score; })
      .slice(0,limit||6).map(function(x){ return x.m; });
  }
  function styleHint(conv, text) {
    var msgs=conv&&Array.isArray(conv.messages)?conv.messages.slice(-6):[];
    var blob=norm(msgs.map(function(m){return m&&m.content;}).join(' ')+' '+text);
    if (/responde curto|resposta curta|bem curto|direto ao ponto|sem textao/.test(blob)) return 'Estilo pedido: curto e direto, poucas linhas.';
    if (/passo a passo|detalhad|explica tudo|completo/.test(blob)) return 'Estilo pedido: detalhado, passo a passo numerado.';
    return 'Estilo: humanizado e eficiente; curto quando simples, completo quando complexo.';
  }
  function recentContext(conv) {
    var msgs=conv&&Array.isArray(conv.messages)?conv.messages:[];
    var picked=msgs.slice(-8).filter(function(m){return m&&m.content;})
      .map(function(m){ return (m.role==='user'?'Usuário':'BABY')+': '+String(m.content).replace(/\s+/g,' ').slice(0,240); });
    return picked.length?'Conversa recente (contexto, não repita sem necessidade):\n'+picked.join('\n')+'\n':'';
  }
  function nowLine() {
    try { return 'Agora (relógio do aparelho, America/Sao_Paulo): '+new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'full',timeStyle:'short'}).format(new Date())+'.\n'; }
    catch(e){ return ''; }
  }
  function contextFor(text, conv, mode) {
    var all=classifyAll(text), main=all.length?all[0].intent:GERAL;
    var others=all.slice(1,3).map(function(x){return x.intent.label;});
    var amb=ambiguity(text), tools=localTools(text);
    return '[BABY INTELIGÊNCIA MÁXIMA SEGURA v63 — pensar antes de responder, sem inventar]\n'+nowLine()+
      'Intenção principal: '+main.label+(others.length?' (+ '+others.join(', ')+')':'')+'. Complexidade: '+complexity(text)+'. Ferramenta/caminho real: '+main.tool+'.\n'+
      'Regra desta intenção: '+main.rule+'\n'+plan(text)+'\nRoteador: '+toolRoute(text)+'\n'+
      (amb?'Ambiguidade: '+amb+'\n':'')+(tools.length?tools.join('\n')+'\n':'')+styleHint(conv,text)+'\n'+
      'Protocolo: 1) entenda o pedido e o que falta; 2) confira premissas, números, datas e nomes contra contexto/fontes; '+
      '3) separe fato confirmado, inferência e opinião; 4) responda direto primeiro, depois o porquê em passos curtos verificáveis (sem despejar cadeia longa); '+
      '5) termine com próximo passo concreto quando houver.\n'+
      'Fontes: cite fonte/link/horário em pesquisa, notícia ou preço; contexto interno da Colmeia não vira rodapé. URL só a que veio de ferramenta/contexto — nunca monte URL de memória. '+
      'Sem evidência: diga "não confirmei" e ofereça pesquisar. Erro/fila/sessão/deploy é bloqueio exato temporário, nunca falta de habilidade.\n'+
      (mode === 'personal'
        ? 'Você é a NANOBEE pessoal deste usuário, não o BABY; não liste capacidades salvo se o usuário perguntar. Humanizado e eficiente sempre.\n'
        : 'Nome somente BABY; não liste capacidades salvo se o usuário perguntar. Humanizado e eficiente sempre.\n')+
      'Verificação final: responde o pedido? Número/data/nome sem fonte? Certeza maior que a evidência? Corrija antes de responder.\n'+recentContext(conv);
  }
  function verify(reply, question, mode) {
    var r=String(reply||''), q=norm(question);
    if (!r.trim()) return r;
    /* rodapé interno nunca vai pra tela, mesmo se o modelo insistir */
    r=r.replace(/\n+\s*Fonte:\s*(?:espelho|arquivo-fonte)[^\n]*$/i,'').trimEnd();
    var hasSource=/fonte\s*:|https?:\/\//i.test(r);
    var hasNumber=/(R\$|US\$|\$\s?\d|\d+[.,]\d+\s?%|\d+\s?%|\d+\s+por\s+cento|\d{1,2}\/\d{1,2}\/\d{2,4}|\b\d{5,}\b)/.test(r);
    var currentTopic=/hoje|agora|atual|preco|cotacao|noticia|quanto esta/.test(q)||classify(question).id==='atual';
    var absolute=/\b(com certeza absoluta|garantido|sem nenhuma duvida|100% certo|100% de certeza)\b/i.test(norm(r));
    var urls=r.match(/https?:\/\/[^\s)]+/g)||[], qUrls=String(question||'').match(/https?:\/\/[^\s)]+/g)||[];
    var foreignUrl=urls.some(function(u){return qUrls.indexOf(u)<0;});
    var notes=[];
    if (currentTopic&&hasNumber&&!hasSource) notes.push('número/preço acima sem fonte citada nesta resposta — trata como não confirmado até eu pesquisar a fonte');
    if (absolute) notes.push('certeza forte sem evidência proporcional — vale conferir a fonte antes de decidir');
    if (foreignUrl&&currentTopic&&!/fonte\s*:/i.test(r)) notes.push('link acima sem fonte declarada — confere antes de confiar');
    if (!notes.length) return r;
    return r+'\n\n🔎 Verificação: '+notes.join('; ')+'. Se quiser, pede "pesquise" que eu busco e cito a fonte. '+(mode==='personal'?'🐝':'👶💚');
  }
  function say(text) {
    if (typeof window!=='undefined'&&typeof window.add==='function'){ window.add('assistant',text); return; }
    if (typeof document==='undefined') return;
    var thread=document.getElementById('thread');
    if (thread){ var d=document.createElement('div'); d.className='msg assistant'; d.textContent=text; thread.appendChild(d); }
  }
  function command(text) {
    var t=norm(text).trim();
    if (!/^\/(raciocinio|inteligencia)(?:\s|$)/.test(t)) return false;
    say('**BABY INTELIGÊNCIA MÁXIMA SEGURA v63** 👶💚🧠♾️\n'+
      'Penso assim: classifico várias intenções e a complexidade, monto um plano curto, detecto ambiguidade e pergunto só o que falta, '+
      'uso memória relevante (não despejo), calculadora e data locais exatas, e roteio a ferramenta certa — pesquisa, mídia e preço só quando você pedir.\n'+
      'Confiro premissas/números/datas, separo fato de inferência e opinião, cito fonte em fato atual e digo **não confirmei** sem evidência. '+
      'Depois da resposta, verificação confere número sem fonte, certeza sem evidência e link sem fonte declarada.\n'+
      'Máximo seguro: não é modelo novo nem verdade absoluta, e as travas ficam — segredo só no cofre, sem shell total, Sensei conduz.\n'+
      'Testa: "quanto é 15% de 200?", "daqui a 30 dias cai em que dia?", ou pede pra comparar duas coisas. Um bloco de cada vez!');
    return true;
  }
  var api={ classify:classify, classifyAll:classifyAll, complexity:complexity, ambiguity:ambiguity, plan:plan,
    toolRoute:toolRoute, calcExpr:calcExpr, localTools:localTools, rankMemories:rankMemories,
    contextFor:contextFor, verify:verify, command:command, intents:INTENTS, version:'v63' };
  if (typeof window!=='undefined') window.BABY_RACIOCINIO=api;
  if (typeof module!=='undefined'&&module.exports) module.exports=api;
})();
