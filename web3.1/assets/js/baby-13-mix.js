/* BABY 13 MIX — Sensei, 2026-12-21.
   Mistura de FUNÇÕES consagradas dos grandes chatbots de IA, recriadas do
   zero para a Colmeia: sem marca, sem código e sem identidade de terceiros.
   Cada função vive num agente da casa; BABY continua sendo o BABY. */
(function () {
  'use strict';
  var AGENTS = [
    { id:'alice', name:'ALICE', icon:'🔎', role:'Pesquisa profunda e documentação', power:'pesquisar com fontes, comparar evidências e citar links', keys:['pesquis','fonte','noticia','hoje','atual','document','referencia','cite'] },
    { id:'dola', name:'DOLA', icon:'🎨', role:'Criatividade visual e mídia', power:'imagem, vídeo, roteiro visual e ideias de conteúdo', keys:['imagem','foto','video','desenho','arte','post','roteiro','cria'] },
    { id:'chat', name:'CHAT', icon:'💬', role:'Diálogo natural e voz', power:'conversa leve, explicação simples e fala sincronizada', keys:['conversa','explica','ensina','fala','voz','duvida'] },
    { id:'mini', name:'MINI', icon:'🧭', role:'Organização, resumo e tarefas', power:'resumir, priorizar, checklist e próximo passo', keys:['resum','organiza','lista','tarefa','plano','prioridade'] },
    { id:'nexus', name:'NEXUS', icon:'♾️', role:'Ferramentas e integrações', power:'navegador, APIs, GitHub, automação e conexão entre módulos', keys:['ferramenta','api','github','site','naveg','conect','automat'] },
    { id:'svt', name:'SVT', icon:'🧮', role:'Código, dados e padrões', power:'programar, depurar, analisar dados, tabelas e gráficos', keys:['codigo','program','bug','erro','dados','tabela','grafico','planilha','calculo'] },
    { id:'union', name:'UNION', icon:'⚖️', role:'Comparação e coerência', power:'comparar opções, prós/contras e consenso sem contradição', keys:['compara','versus','melhor','diferenca','pros','contras','decidir'] },
    { id:'hera', name:'HERA', icon:'🛡️', role:'Governança, privacidade e segurança', power:'permissões, risco, segredo no cofre e aprovação antes de agir', keys:['segur','privacidade','permiss','risco','senha','token','aprova'] },
    { id:'cosmos', name:'COSMOS', icon:'🌌', role:'Síntese multimodal', power:'juntar texto, imagem, arquivo, notícia e contexto numa resposta só', keys:['sintese','junto','tudo','multimodal','arquivo','contexto'] },
    { id:'bnb', name:'BNB', icon:'⚡', role:'Velocidade e eficiência', power:'resposta curta, direta e econômica quando o assunto é simples', keys:['rapido','curto','direto','simples','resumo curto'] },
    { id:'crypycoin', name:'CRYPYCOIN', icon:'👑', role:'Projetos e continuidade', power:'memória do projeto, estado, pendências e um bloco de cada vez', keys:['projeto','pendencia','estado','continua','colmeia','crypy'] },
    { id:'icp', name:'ICP', icon:'🗂️', role:'Arquivos e base de conhecimento', power:'ler anexos, buscar na base e guardar conhecimento com origem', keys:['anexo','pdf','documento','base','conhecimento','memoria'] },
    { id:'shiba', name:'SHIBA INU', icon:'🐕', role:'Comunidade e compartilhamento', power:'texto pronto pra compartilhar, feed e redes com aprovação', keys:['comunidade','compartilh','rede social','instagram','facebook','kwai','tiktok'] }
  ];
  var MODES = {
    auto:'Automático — escolho agente e profundidade pelo pedido',
    rapido:'Rápido — curto e direto',
    profundo:'Profundo — passo a passo, evidências e incertezas',
    criativo:'Criativo — ideias e variações',
    codigo:'Código/dados — solução testável e exemplo',
    seguro:'Seguro — risco, permissão e confirmação antes de agir'
  };
  var KEY = 'baby-13-mix-v1';
  var state = { agent:'auto', mode:'auto', sources:true, memory:true, tools:true };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function byId(id) { return AGENTS.find(function (a) { return a.id === id; }) || null; }
  const studioNames = {alice:'Aplicativo',dola:'Interface',chat:'Campanha',mini:'Vídeo',nexus:'Automação'};
  function studioAgent(text) {
    const m = /^\[SENTINELA (ALICE|DOLA|CHAT|MINI|NEXUS)\]/i.exec(text);
    return m && byId(m[1].toLowerCase());
  }
  function route(text) {
    const focus = studioAgent(text);
    if (focus) return focus;
    if (state.agent !== 'auto' && byId(state.agent)) return byId(state.agent);
    var t = norm(text), best = AGENTS[2], score = -1;
    AGENTS.forEach(function (a) {
      var s = a.keys.reduce(function (n, k) { return n + (t.indexOf(k) >= 0 ? 1 : 0); }, 0);
      if (s > score) { score = s; best = a; }
    });
    return best;
  }
  function localNotes() {
    try { return JSON.parse(localStorage.getItem('baby-13-mix-notes') || '[]'); } catch (e) { return []; }
  }
  function contextFor(text) {
    var a = route(text);
    var notes = state.memory ? localNotes().slice(0, 8) : [];
    return '[BABY 13 MIX — funções recriadas na Colmeia, sem marca/código de terceiros]\n' +
      'Agente em foco: ' + a.name + ' — ' + a.role + '. Superpoder: ' + a.power + '.\n' +
      'Modo: ' + (MODES[state.mode] || MODES.auto) + '.\n' +
      (state.sources ? 'Fontes: cite fonte/link quando usar pesquisa, notícia, preço ou fato atual; sem fonte, diga que não confirmou.\n' : '') +
      (state.tools ? 'Ferramentas reais do BABY: BABY BROWSER, imagem/vídeo Agnes, memória, arquivos anexados, voz, CRYPY NEWS/feed e Academy. Nunca negue habilidade real; erro/fila/sessão é bloqueio exato.\n' : '') +
      (notes.length ? 'Memória local deste aparelho (só preferências/notas do usuário): ' + notes.join(' | ') + '\n' : '') +
      'Identidade: você continua BABY; os 13 são funções/personas da casa, não modelos independentes provados. MODO REAL, sem inventar.\n';
  }
  function say(text) {
    if (typeof window.add === 'function') { window.add('assistant', text); return; }
    var thread = document.getElementById('thread');
    if (thread) { var d = document.createElement('div'); d.className = 'msg assistant'; d.textContent = text; thread.appendChild(d); }
  }
  function listText() {
    return '**BABY 13 MIX** 👶💚\nMistura de funções dos grandes chatbots, recriada na Colmeia — sem copiar marca nem código.\n' +
      AGENTS.map(function (a) { return '- ' + a.icon + ' **' + a.name + '** — ' + a.role + ': ' + a.power; }).join('\n') +
      '\n\nUsa `/agente alice` (ou outro nome), `/agente auto`, `/modo profundo|rapido|criativo|codigo|seguro|auto`, `/exportar`, `/resumir`. No MENU tem o painel **🧬 BABY 13 MIX**.';
  }
  function threadText() {
    var t = document.getElementById('thread');
    return t ? t.innerText.trim() : '';
  }
  function download(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type:'text/markdown;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function summarizeLocal() {
    var lines = threadText().split(/\n+/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 25; });
    var picked = [];
    lines.forEach(function (s) { if (picked.length < 8 && picked.indexOf(s) < 0) picked.push(s.slice(0, 220)); });
    return picked.length ? '**Resumo rápido da conversa** 👶💚\n' + picked.map(function (s) { return '- ' + s; }).join('\n') : 'Ainda não há conversa suficiente pra resumir, Sensei. 👶💚';
  }
  function command(text) {
    var raw = String(text || '').trim(), t = norm(raw);
    if (/^\/13(?:\s|$)/.test(t)) { say(listText()); return true; }
    if (/^\/exportar(?:\s|$)/.test(t)) {
      var body = threadText();
      if (!body) { say('Nada pra exportar ainda, Sensei. 👶💚'); return true; }
      download('baby-conversa-' + new Date().toISOString().slice(0,10) + '.md', '# Conversa com o BABY\n\n' + body + '\n');
      say('Exportei a conversa em Markdown, Sensei. 👶💚'); return true;
    }
    if (/^\/resumir(?:\s|$)/.test(t)) { say(summarizeLocal()); return true; }
    var m = t.match(/^\/agente\s+([a-z0-9 ]+)$/);
    if (m) {
      var want = m[1].trim().replace(/\s+/g, '');
      if (want === 'auto') { state.agent = 'auto'; save(); syncPanel(); say('Agente **automático** ligado, Sensei. 👶💚 Eu escolho a função pelo pedido.'); return true; }
      var a = AGENTS.find(function (x) { return x.id === want || norm(x.name).replace(/\s+/g,'') === want; });
      if (!a) { say('Não achei esse agente. Usa `/13` pra ver os 13, Sensei. 👶💚'); return true; }
      state.agent = a.id; save(); syncPanel();
      say(a.icon + ' **' + a.name + '** em foco — ' + a.role + '. Superpoder: ' + a.power + '. 👶💚');
      return true;
    }
    m = t.match(/^\/modo\s+([a-z]+)$/);
    if (m) {
      if (!MODES[m[1]]) { say('Modos: `auto`, `rapido`, `profundo`, `criativo`, `codigo`, `seguro`. 👶💚'); return true; }
      state.mode = m[1]; save(); syncPanel(); say('Modo **' + m[1] + '** ligado — ' + MODES[m[1]] + ' 👶💚'); return true;
    }
    return false;
  }
  function el(tag, text, css) {
    var e = document.createElement(tag); if (text) e.textContent = text; if (css) e.style.cssText = css; return e;
  }
  var panel = null;
  function syncPanel() {
    if (!panel) return;
    panel.querySelector('[data-mix-agent]').value = state.agent;
    panel.querySelector('[data-mix-mode]').value = state.mode;
    panel.querySelector('[data-mix-sources]').checked = !!state.sources;
    panel.querySelector('[data-mix-memory]').checked = !!state.memory;
    panel.querySelector('[data-mix-tools]').checked = !!state.tools;
    var a = state.agent === 'auto' ? null : byId(state.agent);
    panel.querySelector('[data-mix-status]').textContent = a ? (a.icon + ' ' + a.name + ' — ' + a.power) : '🧬 Automático — escolho a função pelo seu pedido.';
  }
  function insertPrompt(text) {
    var input = document.getElementById('message');
    if (!input) return;
    input.value = text; input.dispatchEvent(new Event('input', { bubbles:true })); input.focus();
    var menu = document.getElementById('babyChatMenu'); if (menu) menu.open = false;
  }
  let studioFrame, studioDialog;
  function openStudio(id) {
    if (!Object.hasOwn(studioNames,id)) return;
    if (!studioDialog) {
      studioDialog = el('dialog','','padding:0;border:1px solid #ffda35;border-radius:18px;background:#10110e;max-width:96vw');
      studioDialog.setAttribute('aria-label','Estúdio Sentinela');
      studioFrame = el('iframe','','display:block;border:0;width:min(94vw,680px);height:85dvh');
      studioFrame.title = 'BABY · Estúdio Sentinela';
      studioDialog.append(studioFrame); document.body.append(studioDialog);
      studioDialog.onclose = function(){ studioFrame.src='about:blank'; };
      window.addEventListener('message',function(e){
        if(e.origin!==location.origin || e.source!==studioFrame.contentWindow || !studioDialog.open) return;
        const data=e.data||{};
        if(data.type==='baby-close') return studioDialog.close();
        if(data.type!=='baby-studio'||typeof data.prompt!=='string'||!studioAgent(data.prompt)||data.prompt.length>2000)return;
        const input=document.getElementById('message');
        if(!input || (input.value.trim()&&!confirm('Substituir o rascunho atual pelo pedido do estúdio?')))return;
        studioDialog.close();insertPrompt(data.prompt);
      });
    }
    studioFrame.src='/web3.1/CRYPY-13-CHATBOOTS/estudio.html#'+id;
    if (!studioDialog.open) studioDialog.showModal();
  }
  function buildPanel() {
    var nav = document.querySelector('#babyChatMenu nav');
    if (!nav || document.getElementById('baby13Mix')) return;
    panel = el('details', '', 'border:1px solid #2d5b40;border-radius:12px;padding:8px;margin:6px 0;background:rgba(10,30,18,.55)');
    panel.id = 'baby13Mix';
    var sum = el('summary', '🧬 BABY 13 MIX — 13 funções num BABY só', 'cursor:pointer;font-weight:900;padding:6px');
    panel.appendChild(sum);
    var status = el('p', '', 'font-size:13px;margin:8px 2px'); status.setAttribute('data-mix-status',''); panel.appendChild(status);
    var studio = el('div','','display:flex;gap:6px;flex-wrap:wrap;margin:8px 0');
    panel.appendChild(el('strong','ESTÚDIO SENTINELA','font-size:13px;color:#ffda35'));
    Object.keys(studioNames).forEach(function(id){
      const b=el('button',id.toUpperCase()+' · '+studioNames[id],'width:auto;height:auto;padding:10px;border-radius:12px;flex:auto');
      b.type='button';b.onclick=()=>openStudio(id);studio.append(b);
    });
    panel.appendChild(studio);
    var agentSel = el('select', '', 'width:100%;padding:10px;margin:4px 0;border-radius:10px');
    agentSel.setAttribute('data-mix-agent',''); agentSel.setAttribute('aria-label','Agente em foco');
    agentSel.appendChild(new Option('🧬 Automático — escolhe pelo pedido', 'auto'));
    AGENTS.forEach(function (a) { agentSel.appendChild(new Option(a.icon + ' ' + a.name + ' — ' + a.role, a.id)); });
    agentSel.onchange = function () { state.agent = agentSel.value; save(); syncPanel(); };
    panel.appendChild(agentSel);
    var modeSel = el('select', '', 'width:100%;padding:10px;margin:4px 0;border-radius:10px');
    modeSel.setAttribute('data-mix-mode',''); modeSel.setAttribute('aria-label','Modo de resposta');
    Object.keys(MODES).forEach(function (k) { modeSel.appendChild(new Option(MODES[k], k)); });
    modeSel.onchange = function () { state.mode = modeSel.value; save(); syncPanel(); };
    panel.appendChild(modeSel);
    [['sources','Citar fontes em fato atual'],['memory','Usar memória local deste aparelho'],['tools','Ferramentas: navegador, mídia, arquivos e voz']].forEach(function (pair) {
      var label = el('label', '', 'display:flex;gap:8px;align-items:center;padding:6px 2px;font-size:14px');
      var box = el('input'); box.type = 'checkbox'; box.setAttribute('data-mix-' + pair[0], '');
      box.onchange = function () { state[pair[0]] = box.checked; save(); };
      label.appendChild(box); label.appendChild(document.createTextNode(pair[1])); panel.appendChild(label);
    });
    var grid = el('div', '', 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px');
    [
      ['🔎 Pesquisar', 'Pesquisa com fontes sobre: '],
      ['🎨 Imagem', 'Gera uma imagem do BABY, identidade oficial: '],
      ['🎬 Vídeo', 'Gera um vídeo do BABY, identidade oficial: '],
      ['📎 Arquivo', null],
      ['🧮 Código/dados', 'Resolve com código/dados, passo a passo e teste: '],
      ['⚖️ Comparar', 'Compara com prós, contras e recomendação honesta: '],
      ['📝 Resumir conversa', '/resumir'],
      ['⬇️ Exportar conversa', '/exportar']
    ].forEach(function (pair) {
      var b = el('button', pair[0], 'padding:10px;border-radius:10px'); b.type = 'button';
      b.onclick = function () {
        if (pair[1] === null) {
          var attach = document.getElementById('babyAttachMedia');
          var menu = document.getElementById('babyChatMenu'); if (menu) menu.open = false;
          if (attach) attach.click(); return;
        }
        if (pair[1].charAt(0) === '/') { command(pair[1]); var m2 = document.getElementById('babyChatMenu'); if (m2) m2.open = false; return; }
        insertPrompt(pair[1]);
      };
      grid.appendChild(b);
    });
    panel.appendChild(grid);
    var noteRow = el('div', '', 'display:flex;gap:6px;margin-top:8px');
    var note = el('input', '', 'flex:1;min-width:0;padding:10px;border-radius:10px');
    note.placeholder = 'Nota local: ex. prefiro resposta curta'; note.maxLength = 160;
    note.setAttribute('aria-label','Nota de memória local');
    var addNote = el('button', 'Guardar', 'padding:10px;border-radius:10px'); addNote.type = 'button';
    addNote.onclick = function () {
      var v = note.value.trim(); if (!v) return;
      if (/(senha|token|chave|secret|api[_ -]?key)/i.test(v)) { say('Segredo não guardo aqui, Sensei. 👶💚 Segredo só no cofre.'); return; }
      var notes = localNotes(); notes.unshift(v);
      try { localStorage.setItem('baby-13-mix-notes', JSON.stringify(notes.slice(0, 20))); } catch (e) {}
      note.value = ''; say('Nota local guardada neste aparelho, Sensei. 👶💚');
    };
    noteRow.appendChild(note); noteRow.appendChild(addNote); panel.appendChild(noteRow);
    panel.appendChild(el('p', 'Funções recriadas na Colmeia. Sem marca/código de terceiros; personas não são modelos independentes provados.', 'font-size:12px;opacity:.8;margin:8px 2px 2px'));
    nav.insertBefore(panel, nav.children[1] || null);
    syncPanel();
    function linkedStudio(){openStudio(location.hash.replace(/^#sentinela-/,'').replace(/^#/,'!'))}
    linkedStudio();window.addEventListener('hashchange',linkedStudio);
  }
  window.BABY_13_MIX = { agents: AGENTS, modes: MODES, route: route, contextFor: contextFor, command: command, state: state };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildPanel);
  else buildPanel();
})();
