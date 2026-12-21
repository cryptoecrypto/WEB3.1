/* BABY RACIOCÍNIO — Sensei, 2026-12-21.
   Evolução da resposta do chat: classificar a intenção, montar contexto
   (conversa recente + data real), protocolo de raciocínio verificável,
   fontes/ferramentas reais e checagem pós-resposta. Sem inventar fato,
   preço, URL ou fonte: sem evidência, diz que não confirmou. */
(function () {
  'use strict';
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  var INTENTS = [
    { id: 'atual', label: 'fato atual/notícia/preço', keys: ['hoje', 'agora', 'atual', 'noticia', 'preco', 'cotacao', 'quanto esta', 'ultimas', 'ontem', 'amanha'],
      tool: 'CRYPY NEWS/preços vivos ou BABY BROWSER (pesquisa pública); cite fonte e horário',
      rule: 'Pesquisa só quando o usuário solicitar explicitamente (Sensei, 2026-12-21): menção a hoje/notícia/preço conversando é conversa, não pedido de busca. Sem fonte nesta conversa, diga que não confirmou e ofereça pesquisar se ele pedir — nunca estime preço, data ou notícia.' },
    { id: 'calculo', label: 'cálculo/dados', keys: ['calcul', 'quanto e', 'soma', 'porcent', '%', 'media', 'tabela', 'dados', 'grafico'],
      tool: 'raciocínio passo a passo com conferência do resultado',
      rule: 'Mostre a conta em passos curtos, confira unidade e ordem de grandeza, e repita o resultado final. Se faltar dado, peça o dado — não chute.' },
    { id: 'codigo', label: 'código/bug', keys: ['codigo', 'bug', 'erro', 'program', 'funcao', 'script', 'html', 'javascript', 'python'],
      tool: 'análise do código/erro colado pelo usuário',
      rule: 'Diagnostique pela evidência (mensagem de erro/código mostrado), proponha correção mínima testável e diga como testar. Não afirme que testou o que não testou.' },
    { id: 'comparacao', label: 'comparação/decisão', keys: ['compara', 'melhor', 'versus', ' vs ', 'diferenca', 'vale a pena', 'decidir', 'escolher'],
      tool: 'critérios explícitos + prós/contras',
      rule: 'Defina critérios antes do veredito, compare nos mesmos critérios, separe fato de preferência e termine com recomendação condicionada ao objetivo do usuário.' },
    { id: 'colmeia', label: 'Colmeia CRYPY', keys: ['colmeia', 'crypy', 'baby', 'nanoboot', 'enxame', 'agente', 'nexus', 'lucy', 'home', 'menu'],
      tool: 'espelho da Colmeia (arquivos-fonte) + estado real das ferramentas',
      rule: 'Use só o contexto do espelho/ferramentas desta conversa e cite o arquivo-fonte. Camadas: documentado ≠ implementado ≠ testado ≠ operacional. Conta oficial só muda com aprovação do Sensei.' },
    { id: 'criativo', label: 'criativo/conteúdo', keys: ['cria', 'ideia', 'roteiro', 'post', 'historia', 'texto', 'legenda', 'meme'],
      tool: 'criação livre + imagem/vídeo Agnes quando pedido',
      rule: 'Crie sem apresentar invenção como fato. Conteúdo gerado por IA leva aviso quando for publicar. Identidade oficial do BABY preservada.' },
    { id: 'risco', label: 'risco/segurança/financeiro', keys: ['senha', 'token', 'chave', 'segur', 'invest', 'comprar', 'vender', 'dinheiro', 'apagar', 'deletar'],
      tool: 'HERA/LUCY: permissão e confirmação antes de agir',
      rule: 'Segredo nunca no chat/código — só no cofre. Sem recomendação de investimento. Nada apagado sem consentimento específico. Ação irreversível exige confirmação explícita.' }
  ];
  function classify(text) {
    var t = ' ' + norm(text) + ' ', best = null, score = 0;
    INTENTS.forEach(function (it) {
      var s = it.keys.reduce(function (n, k) { return n + (t.indexOf(k) >= 0 ? 1 : 0); }, 0);
      if (s > score) { score = s; best = it; }
    });
    return best || { id: 'geral', label: 'conversa/explicação', tool: 'conhecimento + contexto da conversa',
      rule: 'Responda direto primeiro, explique depois. Separe fato, inferência e opinião. Incerteza se declara, não se disfarça.' };
  }

  function recentContext(conv) {
    var msgs = conv && Array.isArray(conv.messages) ? conv.messages : [];
    var picked = msgs.slice(-8).filter(function (m) { return m && m.content; })
      .map(function (m) { return (m.role === 'user' ? 'Usuário' : 'BABY') + ': ' + String(m.content).replace(/\s+/g, ' ').slice(0, 240); });
    return picked.length ? 'Conversa recente (contexto, não repita sem necessidade):\n' + picked.join('\n') + '\n' : '';
  }
  function nowLine() {
    try {
      var f = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'full', timeStyle: 'short' });
      return 'Agora (relógio do aparelho, America/Sao_Paulo): ' + f.format(new Date()) + '.\n';
    } catch (e) { return ''; }
  }

  function contextFor(text, conv) {
    var it = classify(text);
    return '[BABY RACIOCÍNIO v34 — pensar antes de responder, sem inventar]\n' +
      nowLine() +
      'Intenção detectada: ' + it.label + '. Ferramenta/caminho real: ' + it.tool + '.\n' +
      'Regra desta intenção: ' + it.rule + '\n' +
      'Protocolo: 1) entenda o pedido e o que falta; 2) confira premissas, números, datas e nomes contra o contexto/fontes; ' +
      '3) separe fato confirmado, inferência e opinião; 4) responda direto primeiro, depois o porquê em passos curtos verificáveis ' +
      '(sem despejar cadeia de pensamento longa); 5) termine com próximo passo concreto quando houver.\n' +
      'Fontes: cite fonte/link/horário quando usar pesquisa, notícia, preço ou arquivo do espelho. URL só a que veio de ferramenta/contexto — nunca monte URL de memória. ' +
      'Sem evidência: diga "não confirmei" e ofereça pesquisar/tentar de novo. Erro/fila/sessão/deploy é bloqueio exato temporário, nunca falta de habilidade.\n' +
      'Verificação final antes de enviar: a resposta responde o que foi pedido? Algum número/data/nome sem fonte? Alguma certeza maior que a evidência? Corrija antes de responder.\n' +
      recentContext(conv);
  }

  /* Checagem pós-resposta determinística: não reescreve o BABY, só anexa
     nota honesta quando a resposta traz número/preço/data em tema atual
     sem nenhuma fonte citada, ou certeza absoluta sem evidência. */
  function verify(reply, question) {
    var r = String(reply || ''), q = norm(question);
    if (!r.trim()) return r;
    var hasSource = /fonte\s*:|https?:\/\/|segundo\s+(a|o)\s|de acordo com/i.test(r);
    var hasNumber = /(R\$|US\$|\$\s?\d|\d+[.,]\d+\s?%|\d{1,2}\/\d{1,2}\/\d{2,4})/.test(r);
    var currentTopic = /hoje|agora|atual|preco|cotacao|noticia|quanto esta/.test(q) || classify(question).id === 'atual';
    var absolute = /\b(com certeza absoluta|garantido|sem nenhuma duvida|100% certo)\b/i.test(norm(r));
    var notes = [];
    if (currentTopic && hasNumber && !hasSource) notes.push('número/preço acima sem fonte citada nesta resposta — trata como não confirmado até eu pesquisar a fonte');
    if (absolute && !hasSource) notes.push('certeza forte sem evidência citada — vale conferir a fonte antes de decidir');
    if (!notes.length) return r;
    return r + '\n\n🔎 Verificação do BABY: ' + notes.join('; ') + '. Se quiser, pede \"pesquise\" que eu busco e cito a fonte. 👶💚';
  }

  function say(text) {
    if (typeof window !== 'undefined' && typeof window.add === 'function') { window.add('assistant', text); return; }
    if (typeof document === 'undefined') return;
    var thread = document.getElementById('thread');
    if (thread) { var d = document.createElement('div'); d.className = 'msg assistant'; d.textContent = text; thread.appendChild(d); }
  }
  function command(text) {
    var t = norm(text).trim();
    if (!/^\/raciocinio(?:\s|$)/.test(t)) return false;
    say('**BABY RACIOCÍNIO v34** 👶💚🧠\n' +
      'Penso assim antes de responder: classifico a intenção (atual, cálculo, código, comparação, Colmeia, criativo, risco), ' +
      'uso o contexto recente da conversa e a data real, confiro premissas/números/datas, separo fato de inferência e opinião, ' +
      'cito fonte quando é fato atual/preço/notícia e digo **não confirmei** quando não tenho evidência — sem inventar URL, preço ou notícia.\n' +
      'Ferramentas reais: BABY BROWSER, CRYPY NEWS/preços, imagem/vídeo Agnes, memória, arquivos, voz e Academy. ' +
      'Depois da resposta, uma verificação confere número sem fonte e certeza sem evidência.\n' +
      'Testa aí: pergunta um preço de hoje, uma conta, ou pede pra comparar duas coisas. Um bloco de cada vez!');
    return true;
  }

  var api = { classify: classify, contextFor: contextFor, verify: verify, command: command, intents: INTENTS };
  if (typeof window !== 'undefined') window.BABY_RACIOCINIO = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
