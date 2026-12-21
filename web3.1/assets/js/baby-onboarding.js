/* BABY ONBOARDING — novo usuário (2026-12-21)
   Sensei: "Configurar ele para cada novo usuário".
   Primeira visita neste aparelho: apresenta identidade (nome somente BABY), atendimento humanizado e eficiente
   sempre, tratamento neutro (nunca chamar o usuário de Sensei por
   padrão) e limites
   honestos e memória privada. Nome é opcional e declarado não autentica
   nem concede acesso. Preferência fica neste aparelho; memória de verdade
   é privada por conta logada (/lembrar). Sem segredo no chat/código. */
(function () {
  'use strict';
  if (window.__babyOnboarding) return; window.__babyOnboarding = true;
  var KEY = 'crypy-baby-onboarding-v1';
  var SNOOZE = 'crypy-baby-onboarding-depois';
  var state = { done: false, name: '', treatment: 'neutro', privateMemory: true, at: '' };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cleanName(raw) {
    var n = String(raw || '').replace(/[\[\]\n\r<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (/(api[_ -]?key|token|senha|password|secret|credencial)/i.test(n)) return '';
    return n;
  }

  var CONFIG = {
    identidade: 'BABY, bebê guardião da Colmeia CRYPY (nome somente BABY; nome declarado não autentica nem concede acesso)',
    atendimento: 'humanizado e eficiente, sempre: acolher, entender o pedido, responder direto e ajudar até resolver, sem enrolar',
    tratamento: 'neutro por padrão: não chamo você de Sensei; uso seu nome só se você disser',
    ferramentas: [
      '🌐 BABY BROWSER — pesquisar/abrir site público com fontes, só quando você pedir',
      '📰 CRYPY NEWS — preços e manchetes vivos, no botão CRYPY NEWS',
      '🖼️ Imagem Agnes e 🎬 vídeo Agnes 30s em fila (3×10s), pedindo no chat',
      '🧠 Memória privada /lembrar e progresso, na sua conta logada',
      '🐝 Minha NANOBEE — 1 bot pessoal por usuário, nome opcional',
      '🎓 CRYPY ACADEMY — webdesign, informática e cursos',
      '📈 BABY TRADER — só estudo/simulação/testnet, sem dinheiro real',
      '🔊 Voz oficial das animações, sem falar nome de emoji'
    ],
    limites: [
      'Pesquisa, notícia e preço: só quando você solicitar — conversa normal é conversa',
      'BABY BROWSER lê/busca público: não loga, não preenche formulário, não compra',
      'Vídeo pode esperar fila; certificado da Academy é interno, não oficial',
      'Nunca invento fato, preço, URL ou acesso: sem fonte, digo que não confirmei',
      'Segredo nunca entra no chat: chave só no cofre do painel'
    ],
    memoria: 'Sua memória é privada, na sua conta: não mistura com a de outro usuário e não propaga da NANOBEE pro BABY nem pras 13. Sem login, conversa e preferências ficam neste aparelho.'
  };

  function isNew() { return !state.done; }
  function contextPrefix() {
    var p = '[Atendimento: seu nome é somente BABY, apresente-se só como BABY; atendimento humanizado e eficiente sempre — acolher, entender, responder direto e ajudar até resolver, sem enrolar; não fale o que você sabe fazer nem liste capacidades/ferramentas, a menos que o usuário pergunte; tratamento neutro, nunca chamar o usuário de Sensei por padrão';
    if (state.done && state.treatment === 'nome' && state.name) p += '; chamar o usuário de ' + state.name + ' (nome declarado, não autentica)';
    if (!state.done) p += '; usuário novo ainda não configurado, apresentar-se curto se ele perguntar quem você é';
    p += '; memória privada ' + (state.privateMemory ? 'ligada' : 'desligada') +
      ' (só da conta dele, nunca inventar lembrança); pesquisa/notícia/preço só quando solicitar.]\n';
    return p;
  }
  function summary() {
    return '**👋 Boas-vindas ao BABY** 👶💚\n' +
      CONFIG.identidade + '.\nAtendimento: ' + CONFIG.atendimento + '.\nTratamento: ' + CONFIG.tratamento + '.\n' +
      '**Limites honestos:**\n- ' + CONFIG.limites.join('\n- ') + '\n' +
      '**Memória:** ' + CONFIG.memoria + '\n' +
      'Configurado neste aparelho: ' + (state.done ? 'sim' : 'ainda não') +
      (state.name ? ' · nome: ' + state.name : '') +
      ' · memória privada: ' + (state.privateMemory ? 'ligada' : 'desligada') +
      '\nRefazer: MENU → 👋 Boas-vindas, ou `/boas-vindas refazer`.';
  }
  function addMsg(text) {
    if (typeof window.add === 'function') { window.add('assistant', text); return; }
    var thread = $('thread'); if (!thread) return;
    var d = document.createElement('div'); d.className = 'msg assistant'; d.textContent = text;
    thread.appendChild(d); d.scrollIntoView({ block: 'end' });
  }

  var dialog = null;
  function buildDialog() {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.id = 'babyOnboardingDialog';
    dialog.setAttribute('aria-labelledby', 'babyOnboardingTitle');
    dialog.style.cssText = 'width:min(94vw,560px);max-height:88vh;border:1px solid #55d98b;border-radius:18px;background:#06130c;color:#eafff2;padding:18px';
    dialog.innerHTML =
      '<h2 id="babyOnboardingTitle" style="margin:0 0 6px">👋 Oi! Eu sou o BABY 👶💚</h2>' +
      '<p style="margin:0 0 10px">' + esc(CONFIG.identidade) + '. Lema: <b>Conhecimento que Protege</b>.</p>' +
      '<p style="margin:0 0 10px">Atendimento humanizado e eficiente, sempre. 💚</p>' +
      '<label style="display:block;margin:8px 0">Como quer ser chamado? <small>(opcional)</small>' +
      '<input id="babyOnbName" type="text" maxlength="40" autocomplete="nickname" placeholder="Seu nome ou apelido" style="width:100%;padding:12px;margin:6px 0;box-sizing:border-box"></label>' +
      '<label style="display:block;margin:8px 0"><input id="babyOnbMemory" type="checkbox" checked> Memória privada ligada <small>(/lembrar na sua conta; nunca mistura com outro usuário)</small></label>' +
      '<details><summary style="cursor:pointer;font-weight:900;color:#55d98b">🛡️ Limites honestos</summary><ul style="margin:8px 0;padding-left:20px">' +
      CONFIG.limites.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      '<p>' + esc(CONFIG.memoria) + '</p></details>' +
      '<p style="opacity:.92">Tratamento neutro: não vou te chamar de Sensei. Pesquisa e notícia só quando você pedir.</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">' +
      '<button id="babyOnbStart" type="button" style="background:#06351f;border:1px solid #55d98b;color:#eafff2;font-weight:900;padding:12px 16px;border-radius:12px;cursor:pointer">Começar a conversar 👶💚</button>' +
      '<button id="babyOnbGoogle" type="button" style="padding:12px 16px;border-radius:12px;cursor:pointer">Entrar com Google</button>' +
      '<button id="babyOnbOld" type="button" style="padding:12px 16px;border-radius:12px;cursor:pointer">Já uso o BABY</button>' +
      '<button id="babyOnbLater" type="button" style="padding:12px 16px;border-radius:12px;cursor:pointer">Ver depois</button>' +
      '</div>';
    document.body.appendChild(dialog);
    function finish(withName) {
      if (withName) {
        state.name = cleanName(($('babyOnbName') || {}).value);
        state.treatment = state.name ? 'nome' : 'neutro';
        var m = $('babyOnbMemory'); state.privateMemory = !m || m.checked;
      }
      state.done = true; state.at = new Date().toISOString(); save(); close();
      addMsg('Pronto' + (state.name ? ', ' + state.name : '') + '! 👶💚 Como posso te ajudar?');
    }
    function close() { try { dialog.close(); } catch (e) { dialog.removeAttribute('open'); } }
    $('babyOnbStart').onclick = function () { finish(true); };
    $('babyOnbOld').onclick = function () { finish(false); };
    $('babyOnbLater').onclick = function () {
      try { sessionStorage.setItem(SNOOZE, '1'); } catch (e) {}
      close();
    };
    $('babyOnbGoogle').onclick = function () {
      finish(true);
      var b = $('memberBtn'); if (b) b.click();
    };
    return dialog;
  }
  function open() {
    var d = buildDialog();
    var n = $('babyOnbName'); if (n) n.value = state.name || '';
    var m = $('babyOnbMemory'); if (m) m.checked = !!state.privateMemory;
    try { if (!d.open) d.showModal(); } catch (e) { d.setAttribute('open', ''); }
  }

  /* Entrada no MENU pra refazer quando quiser */
  var nav = document.querySelector('#babyChatMenu nav');
  if (nav && !$('babyOnboardingMenu')) {
    var btn = document.createElement('button');
    btn.id = 'babyOnboardingMenu'; btn.type = 'button';
    btn.textContent = '👋 Boas-vindas — configurar novo usuário';
    btn.onclick = open;
    nav.insertBefore(btn, nav.firstChild);
  }

  function command(raw) {
    var text = String(raw || '').trim();
    if (!/^\/(boas-vindas|novo-usuario|onboarding)\b/i.test(text)) return false;
    var rest = text.replace(/^\/(boas-vindas|novo-usuario|onboarding)\s*/i, '').trim();
    var low = rest.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (!rest || low === 'mostrar') { addMsg(summary()); return true; }
    if (low === 'refazer' || low === 'abrir') { open(); return true; }
    if (low === 'neutro') {
      state.treatment = 'neutro'; state.done = true; save();
      addMsg('Tratamento neutro ligado: não te chamo de Sensei nem pelo nome. 👶💚'); return true;
    }
    if (/^nome\s+/i.test(low)) {
      state.name = cleanName(rest.replace(/^nome\s+/i, ''));
      state.treatment = state.name ? 'nome' : 'neutro'; state.done = true; save();
      addMsg(state.name ? 'Beleza, te chamo de ' + state.name + '. 👶💚' : 'Nome não aceito aqui. Segue tratamento neutro. 👶💚');
      return true;
    }
    addMsg('Usa `/boas-vindas`, `/boas-vindas refazer`, `/boas-vindas nome SeuNome` ou `/boas-vindas neutro`. 👶💚');
    return true;
  }
  var form = $('chatForm'), input = $('message');
  if (form && input) {
    form.addEventListener('submit', function (e) {
      if (command(input.value.trim())) { e.preventDefault(); e.stopImmediatePropagation(); input.value = ''; }
    }, true);
  }

  /* Novo usuário neste aparelho: apresenta uma vez, sem bloquear pra sempre */
  var snoozed = false;
  try { snoozed = sessionStorage.getItem(SNOOZE) === '1'; } catch (e) {}
  if (isNew() && !snoozed && !/[?&](instalar|nanobee)=1/.test(location.search)) {
    function maybeOpen() { if (isNew() && window.BABY_LOGGED_IN) open(); }
  setTimeout(maybeOpen, 700);
  document.addEventListener('baby:logged-in', function () { setTimeout(maybeOpen, 400); });
  }

  window.BABY_ONBOARDING = { config: CONFIG, state: state, isNew: isNew, open: open, command: command, summary: summary, contextPrefix: contextPrefix };
})();
