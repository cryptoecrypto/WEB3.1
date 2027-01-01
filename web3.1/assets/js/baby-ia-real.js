/* BABY IA REAL (2026-12-21) — memória permanente no aparelho (IndexedDB +
   exportar/importar), conversa por voz contínua, arquivos, ferramentas com
   estado real e backend acordado enquanto a página está aberta.
   Tudo gratuito, no navegador; nenhum segredo aqui. O backend gratuito
   dorme quando ninguém está online: acordamos ao abrir e mantemos acordado
   com a aba visível — sem fingir 24/7. */
(function () {
  'use strict';
  if (window.__babyIaReal) return; window.__babyIaReal = true;
  var API = 'https://crypy-baby-reserve.onrender.com';
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- IndexedDB: memória permanente segura no aparelho ---------- */
  var dbP = new Promise(function (res) {
    try {
      var rq = indexedDB.open('baby-ia-real', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { res(null); };
    } catch (e) { res(null); }
  });
  function idb(op, key, val) {
    return dbP.then(function (db) {
      if (!db) { /* fallback localStorage */
        if (op === 'get') { try { return JSON.parse(localStorage.getItem('bia:' + key)); } catch (e) { return null; } }
        try { localStorage.setItem('bia:' + key, JSON.stringify(val)); return true; } catch (e) { return false; }
      }
      return new Promise(function (res) {
        var tx = db.transaction('kv', op === 'get' ? 'readonly' : 'readwrite');
        var st = tx.objectStore('kv');
        var rq = op === 'get' ? st.get(key) : st.put(val, key);
        rq.onsuccess = function () { res(op === 'get' ? rq.result : true); };
        rq.onerror = function () { res(op === 'get' ? null : false); };
        tx.onerror = function () { res(op === 'get' ? null : false); };
      });
    });
  }
  var memories = [];
  var memOn = true;
  idb('get', 'memories').then(function (m) { if (Array.isArray(m)) memories = m; renderMem(); });
  idb('get', 'memOn').then(function (v) { if (v === false) memOn = false; var c = $('biaMemOn'); if (c) c.checked = memOn; });
  function saveMem() { renderMem(); return idb('set', 'memories', memories); }

  /* ---------- Painel no MENU ---------- */
  var nav = document.querySelector('#babyChatMenu nav');
  if (!nav) return;
  var box = document.createElement('details');
  box.id = 'babyIaReal';
  box.innerHTML =
    '<summary style="cursor:pointer;font-weight:900;color:#55d98b">🧠 IA REAL — memória · voz · arquivos · ferramentas</summary>' +
    '<div style="display:grid;gap:8px;padding:8px 0;font-size:14px">' +
    '<div id="biaBackend" role="status">Backend: acordando…</div>' +
    '<label><input type="checkbox" id="biaMemOn" checked> Usar minha memória permanente nas respostas</label>' +
    '<div id="biaMemList" style="opacity:.9"></div>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
    '<button type="button" id="biaVoice">🎙 Conversa por voz</button>' +
    '<button type="button" id="biaFiles">📎 Arquivos</button>' +
    '<button type="button" id="biaTools">🛠 Ferramentas</button>' +
    '<button type="button" id="biaExport">⬇ Exportar memória</button>' +
    '<button type="button" id="biaImport">⬆ Importar</button>' +
    '</div><div id="biaOut" role="status" style="white-space:pre-wrap"></div>' +
    '<input type="file" id="biaFileIn" multiple hidden accept=".txt,.md,.csv,.json,.pdf,image/*,text/plain,text/markdown,text/csv,application/json,application/pdf">' +
    '<input type="file" id="biaImportIn" hidden accept=".json,application/json">' +
    '<small>Memória fica neste aparelho (IndexedDB), sem segredos. Backend gratuito dorme sem ninguém online; com esta página aberta eu mantenho acordado.</small>' +
    '</div>';
  nav.appendChild(box);
  function out(t) { var o = $('biaOut'); if (o) o.textContent = t; }
  function renderMem() {
    var el = $('biaMemList'); if (!el) return;
    el.textContent = memories.length
      ? '🧠 ' + memories.length + ' memória(s): ' + memories.slice(-3).join(' · ')
      : '🧠 Nenhuma memória ainda. Escreve /memoria-permanente texto no chat.';
  }
  renderMem();
  $('biaMemOn').onchange = function (e) { memOn = e.target.checked; idb('set', 'memOn', memOn); };

  /* ---------- Backend acordado (grátis, honesto) ---------- */
  var awake = false, waking = false;
  function setBackend(t) { var el = $('biaBackend'); if (el) el.textContent = t; }
  function wake() {
    if (waking) return; waking = true;
    var t0 = Date.now();
    fetch(API + '/health', { cache: 'no-store' }).then(function (r) {
      awake = r.ok; waking = false;
      setBackend(awake ? 'Backend: acordado ✅ (' + Math.round((Date.now() - t0) / 100) / 10 + 's)'
                       : 'Backend: respondeu ' + r.status + ' ⚠️');
    }).catch(function () {
      waking = false; awake = false;
      setBackend('Backend: dormindo/acordando… tento de novo já já 👶💚');
      setTimeout(wake, 8000);
    });
  }
  wake();
  setInterval(function () { if (!document.hidden) wake(); }, 4 * 60 * 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
  window.addEventListener('focus', wake);

  /* ---------- Memória: comando + contexto nas respostas ---------- */
  function addMsg(text) {
    if (typeof window.add === 'function') { window.add('assistant', text); return; }
    var thread = $('thread'); if (!thread) { out(text); return; }
    var d = document.createElement('div');
    d.className = 'message assistant'; d.textContent = text;
    thread.appendChild(d); d.scrollIntoView({ block: 'end' });
  }
  var form = $('chatForm'), input = $('message');
  if (form && input) {
    form.addEventListener('submit', function (e) {
      var text = input.value.trim();
      var m = text.match(/^\/memoria-permanente\s+([\s\S]+)/i);
      if (m) {
        e.preventDefault(); e.stopImmediatePropagation();
        var note = m[1].trim().slice(0, 500);
        input.value = '';
        if (!window.BABY_LOGGED_IN) { addMsg('Entra com Google primeiro 👶💚 Memória só no espaço logado.'); return; }
        if (/senha|password|token|secret|chave\s*(privada|api)|api[_-]?key/i.test(note)) {
          addMsg('Isso parece segredo — não guardo na memória 👶💚 Segredo só no cofre.');
          return;
        }
        var normNote = note.toLowerCase().replace(/\s+/g, ' ');
        var exists = memories.some(function (x) { return String(x).toLowerCase().replace(/\s+/g, ' ') === normNote; });
        if (exists) { addMsg('Isso eu já tinha guardado 👶💚: ' + note); return; }
        if (!note) return;
        memories.push(note); memories = memories.slice(-100);
        /* recibo só depois que o aparelho confirma a gravação */
        saveMem().then(function (ok) {
          addMsg(ok ? 'Guardei na memória permanente deste aparelho 👶💚: ' + note
                    : 'Não consegui confirmar a gravação neste aparelho ⚠️ Tenta de novo.');
        });
        return;
      }
      if (/^\/memorias$/i.test(text)) {
        e.preventDefault(); e.stopImmediatePropagation(); input.value = '';
        addMsg(memories.length ? '🧠 Memórias permanentes:\n- ' + memories.join('\n- ') : 'Nenhuma memória permanente ainda. Usa /memoria-permanente texto.');
        return;
      }
      if (/^\/ia$/i.test(text)) {
        e.preventDefault(); e.stopImmediatePropagation(); input.value = '';
        box.open = true; box.scrollIntoView();
        addMsg('🧠 IA REAL no MENU: memória permanente, conversa por voz, arquivos e ferramentas. Backend ' + (awake ? 'acordado ✅' : 'acordando…') + ' 👶💚');
        return;
      }
      /* Memória é contexto interno oculto: NÃO colar no campo do usuário.
         O chat busca BABY_IA_REAL.contextPrefix() só pro backend. */
    }, true);
  }

  /* ---------- Exportar / importar memória ---------- */
  $('biaExport').onclick = function () {
    var blob = new Blob([JSON.stringify({ baby: 'memoria-permanente', exportedAt: new Date().toISOString(), memories: memories }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'baby-memoria.json'; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    out('Memória exportada 👶💚 Guarda o arquivo: é o backup permanente.');
  };
  $('biaImport').onclick = function () { $('biaImportIn').click(); };
  $('biaImportIn').onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (t) {
      var data = JSON.parse(t);
      var list = Array.isArray(data) ? data : data.memories;
      if (!Array.isArray(list)) throw new Error('formato');
      var imported = 0, refused = 0;
      list.forEach(function (x) {
        if (typeof x !== 'string') return;
        if (/senha|password|token|secret|chave\s*(privada|api)|api[_-]?key/i.test(x)) { refused++; return; }
        if (memories.indexOf(x) < 0) { memories.push(x.slice(0, 500)); imported++; }
      });
      memories = memories.slice(-100);
      saveMem().then(function (ok) {
        out(ok ? 'Memória importada: ' + imported + ' novo(s), total ' + memories.length + (refused ? ', ' + refused + ' recusado(s) por parecer segredo' : '') + ' 👶💚'
               : 'Não consegui confirmar a gravação neste aparelho ⚠️');
      });
    }).catch(function () { out('Não consegui importar esse arquivo ⚠️'); });
  };

  /* ---------- Arquivos: ler e mandar pro chat ---------- */
  $('biaFiles').onclick = function () { $('biaFileIn').click(); };
  function pdfText(buf) {
    var s = new TextDecoder('latin1').decode(buf), parts = [], m;
    var re = /\((?:\\.|[^()\\]){2,}\)\s*Tj/g;
    while ((m = re.exec(s)) && parts.join(' ').length < 6000)
      parts.push(m[0].replace(/\)\s*Tj$/, '').slice(1).replace(/\\([()\\])/g, '$1'));
    return parts.join(' ');
  }
  $('biaFileIn').onchange = function (e) {
    var files = Array.prototype.slice.call(e.target.files, 0, 5);
    if (!files.length) return;
    out('Lendo ' + files.length + ' arquivo(s)…');
    Promise.all(files.map(function (f) {
      if (f.size > 2 * 1024 * 1024) return Promise.resolve('📎 ' + f.name + ': maior que 2 MB, não li (limite gratuito).');
      if (/^image\//.test(f.type)) return Promise.resolve('📎 Imagem ' + f.name + ' (' + Math.round(f.size / 1024) + ' KB) anexada: descreve o que quer saber dela; análise visual depende do provedor ligado.');
      if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name))
        return f.arrayBuffer().then(function (b) {
          var t = pdfText(b);
          return '📎 PDF ' + f.name + ':\n' + (t ? t.slice(0, 6000) : '(não achei texto extraível neste PDF)');
        });
      return f.text().then(function (t) { return '📎 ' + f.name + ':\n' + t.slice(0, 6000); });
    })).then(function (blocks) {
      idb('set', 'lastFiles', blocks);
      if (input) {
        input.value = blocks.join('\n\n') + '\n\nResume e explica isso pra mim.';
        input.focus();
      }
      out('Arquivo(s) no campo do chat: aperta enviar 👶💚');
    }).catch(function () { out('Não consegui ler o arquivo ⚠️'); });
  };

  /* ---------- Ferramentas com estado real ---------- */
  $('biaTools').onclick = function () {
    out('Conferindo ferramentas…');
    var checks = [
      ['Backend', API + '/health'],
      ['IA (NVIDIA)', API + '/api/ai/status'],
      ['Notícias', API + '/api/crypy-news'],
      ['Imagem/vídeo (Agnes)', API + '/api/media/agnes/status']
    ];
    Promise.all(checks.map(function (c) {
      return fetch(c[1], { cache: 'no-store' }).then(function (r) {
        return (r.ok ? '✅ ' : '⚠️ ' + r.status + ' ') + c[0];
      }).catch(function () { return '⚠️ ' + c[0] + ' (sem resposta)'; });
    })).then(function (lines) {
      out('🛠 Ferramentas agora:\n' + lines.join('\n') +
        '\n✅ Memória permanente (aparelho)\n✅ Voz do aparelho\n✅ Arquivos (txt/md/csv/json/pdf/imagem)' +
        '\nUsa: /ajuda · /apis · /lembrar · /memoria-permanente · MENU → BABY BROWSER / NOTÍCIA');
    });
  };

  /* ---------- Conversa por voz contínua ---------- */
  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var voiceOn = false, recog = null, speaking = false;
  function speak(text, done) {
    if (!window.speechSynthesis) { done && done(); return; }
    var clean = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/[*#`>]/g, '').slice(0, 600);
    var u = new SpeechSynthesisUtterance(clean);
    u.lang = 'pt-BR'; speaking = true;
    u.onend = u.onerror = function () { speaking = false; done && done(); };
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function listen() {
    if (!voiceOn || speaking) return;
    recog = new Recognition();
    recog.lang = 'pt-BR'; recog.interimResults = false;
    recog.onresult = function (e) {
      var said = e.results[0][0].transcript.trim();
      if (!said) { listen(); return; }
      out('🎙 Você: ' + said);
      if (input && form) { input.value = said; form.requestSubmit(); }
    };
    recog.onerror = function () { if (voiceOn) setTimeout(listen, 1200); };
    recog.onend = function () { if (voiceOn && !speaking) setTimeout(listen, 600); };
    try { recog.start(); } catch (e) {}
  }
  var thread = $('thread'), lastSpoken = '';
  if (thread && window.MutationObserver) {
    new MutationObserver(function () {
      if (!voiceOn) return;
      var msgs = thread.querySelectorAll('.msg.assistant, [class*="assistant"]');
      var last = msgs[msgs.length - 1];
      if (!last) return;
      var t = last.textContent.trim();
      if (t && t !== lastSpoken && t.length > 2) {
        lastSpoken = t;
        if (recog) try { recog.stop(); } catch (e) {}
        speak(t, listen);
      }
    }).observe(thread, { childList: true, subtree: true });
  }
  window.BABY_IA_REAL = { contextPrefix: function (text) {
    if (!window.BABY_LOGGED_IN || !memOn || !memories.length) return '';
    /* Memória relevante primeiro (inteligência v63): ranqueia pelo pedido
       atual em vez de despejar as últimas 10; sem relação, manda as recentes. */
    var picked = (window.BABY_RACIOCINIO && window.BABY_RACIOCINIO.rankMemories)
      ? window.BABY_RACIOCINIO.rankMemories(memories, text || '', 6)
      : memories.slice(-6);
    if (!picked.length) picked = memories.slice(-3);
    return '[Memória permanente relevante deste usuário (só dele, não compartilhar): ' + picked.join('; ').slice(0, 1200) + ']\n';
  }, memories: function () { return memories.slice(); } };
  $('biaVoice').onclick = function () {
    if (!Recognition) { out('Este navegador não tem reconhecimento de voz ⚠️ Usa o Chrome.'); return; }
    voiceOn = !voiceOn;
    this.textContent = voiceOn ? '⏹ Parar conversa por voz' : '🎙 Conversa por voz';
    if (voiceOn) { out('🎙 Conversa por voz ligada: fala comigo 👶💚'); listen(); }
    else { if (recog) try { recog.stop(); } catch (e) {} if (window.speechSynthesis) speechSynthesis.cancel(); out('Voz desligada.'); }
  };
})();
