/* BABY — frente da tela do motor de voz clonada oficial (Sensei, 2026-12-21:
   "Quero ele respondendo com esta voz. Não a do aparelho.").
   Arquivo novo e separado para empilhar DEPOIS da v63 sem conflito: o HTML
   só ganha um gancho mínimo em speakBaby/stopBabyVoice/speakBabyTTS.
   Contrato do backend (HD-MATRIZ, baby-voice.js):
     POST /api/voice/baby {text} (sessão logada, credentials include)
       200 ready  -> banco oficial (slug) ou cache (audioPath MP3 logado)
       202 queued -> frase nova na fila do worker; reserva NOMEADA =
                     voz do aparelho, nunca fingindo clone ao vivo.
   Regras: máx. 280 caracteres por frase (resposta longa é quebrada em
   frases), emoji/link/markdown/código não são falados, texto com cara de
   segredo é recusado no cliente antes de qualquer fetch, áudio nunca em
   loop, mesma fala não dispara duas vezes enquanto está falando, e nada
   toca sem o caminho existente chamar speak() (resposta após o Sensei
   enviar, ou toque em Ouvir) — autoplay bloqueado vira aviso, sem repetir. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) {
    root.BABY_VOZ_MOTOR = api.createBrowserMotor(root);
    root.BABY_VOZ_MOTOR_LIB = api;
  }
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var MAX_TEXT = 280;          /* mesmo limite do backend */
  var MAX_CLONE_CHUNKS = 8;    /* teto de pedidos ao motor por resposta */
  var FETCH_TIMEOUT_MS = 15000;
  var DUPLICATE_WINDOW_MS = 800;
  /* Mesma recusa do backend: segredo nunca entra na fila nem é falado. */
  var SECRET_LIKE = /(senha|password|token|api[\s_-]?key|chave\s+(privada|secreta|de\s+api)|secret|seed\s*phrase|mnemonic|bearer\s+\S+)/i;
  var LONG_SECRET_TOKEN = /\b[A-Za-z0-9+/=_-]{40,}\b/;
  var AUDIO_PATH = /^\/api\/voice\/baby\/audio\/[a-f0-9]{32}\.mp3$/;
  var SLUG = /^[a-z][a-z-]{1,40}$/;

  var LABEL_CLONE = 'Voz clonada oficial do BABY.';
  var LABEL_QUEUED = 'Voz do aparelho (reserva nomeada): frase nova entrou na fila do clone oficial; da próxima vez ela sai na voz do BABY.';
  var LABEL_OFFLINE = 'Voz do aparelho (reserva nomeada): motor de voz indisponível agora, sem fingir clone.';
  var LABEL_LOGIN = 'Voz do aparelho (reserva nomeada): o clone pede sessão logada.';
  var LABEL_SECRET = 'Não falo nem enfileiro texto com cara de segredo. Segredo só no cofre.';
  var LABEL_BLOCKED = 'Toque em Ouvir para liberar o áudio da voz clonada.';

  function cleanVoiceText(text) {
    return String(text || '')
      .replace(/^Fonte:.*$/gim, ' ') /* rodapé de fonte não é falado */
      .replace(/Informativo e educativo[^.]*\./gi, ' ')
      .replace(/(\d)\.(\d{3})\b/g, '$1$2') /* milhar não vira fim de frase na voz */
      .replace(/```[\s\S]*?```/g, ' código ')
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/https?:\/\/\S+/gi, ' ')
      .replace(/[\p{Extended_Pictographic}\p{So}\p{Sk}\uFE0F\u200D\u20E3\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}]/gu, ' ')
      .replace(/[*_`#>|]/g, ' ')
      .replace(/\s+([,.!?;:])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isSecretLike(clean) {
    return SECRET_LIKE.test(clean) || LONG_SECRET_TOKEN.test(clean);
  }

  /* Quebra em frases de até 280: primeiro por pontuação, depois por palavra. */
  function chunkVoiceText(text, max) {
    var limit = max || MAX_TEXT;
    var clean = cleanVoiceText(text);
    if (!clean) return [];
    var sentences = clean.match(/[^.!?…]+[.!?…]*\s*/g) || [clean];
    var chunks = [], current = '';
    function push(piece) {
      piece = piece.trim();
      if (!piece) return;
      if (current && current.length + 1 + piece.length > limit) { chunks.push(current); current = ''; }
      current = current ? current + ' ' + piece : piece;
    }
    sentences.forEach(function (sentence) {
      sentence = sentence.trim();
      if (!sentence) return;
      if (sentence.length <= limit) { push(sentence); return; }
      var words = sentence.split(/\s+/), part = '';
      words.forEach(function (word) {
        if (word.length > limit) {
          if (part) { push(part); part = ''; }
          for (var i = 0; i < word.length; i += limit) push(word.slice(i, i + limit));
          return;
        }
        if (part && part.length + 1 + word.length > limit) { push(part); part = ''; }
        part = part ? part + ' ' + word : word;
      });
      if (part) push(part);
    });
    if (current) chunks.push(current);
    return chunks;
  }

  function createBabyVoiceMotor(deps) {
    deps = deps || {};
    var apiBase = String(deps.apiBase || 'https://crypy-baby-reserve.onrender.com').replace(/\/+$/, '');
    var fetchFn = deps.fetchFn;
    var AudioCtor = deps.AudioCtor;
    var fallbackSpeak = deps.fallbackSpeak;   /* (text,row,onEnded,label) -> bool: voz do aparelho */
    var officialSpeak = deps.officialSpeak;   /* (slug,row) -> bool: banco oficial no site */
    var status = deps.status || function () {};
    var animate = deps.animate || function () {};
    var now = deps.now || function () { return Date.now(); };
    var sessionToken = deps.sessionToken || function () { return ''; };
    var createObjectURL = deps.createObjectURL || function (blob) { return URL.createObjectURL(blob); };
    var revokeObjectURL = deps.revokeObjectURL || function (url) { try { URL.revokeObjectURL(url); } catch (e) {} };

    var run = 0;                 /* token da fala atual: parar/trocar invalida o resto */
    var activeKey = null;        /* texto normalizado falando agora (anti-duplicado) */
    var lastKey = null, lastAt = 0;
    var currentAudio = null;
    var suppressStop = false;    /* janela síncrona em que o fallback chama stopBabyVoice */

    function stop() {
      if (suppressStop) return false;
      run++;
      activeKey = null;
      if (currentAudio) {
        currentAudio.onended = currentAudio.onerror = null;
        try { currentAudio.pause(); } catch (e) {}
        try { currentAudio.currentTime = 0; } catch (e) {}
        currentAudio = null;
      }
      animate(false);
      return true;
    }

    function withSuppressedStop(fn) {
      suppressStop = true;
      try { return fn(); } finally { suppressStop = false; }
    }

    function speakFallback(chunk, row, myRun, label) {
      return new Promise(function (resolve) {
        if (myRun !== run) return resolve('cancelled');
        var done = false;
        var finish = function (result) { if (!done) { done = true; resolve(result); } };
        var started = false;
        try {
          started = withSuppressedStop(function () {
            return fallbackSpeak(chunk, row, function () { finish('fallback'); }, label);
          });
        } catch (e) { started = false; }
        if (!started) { status(label); return finish('fallback-unavailable'); }
        status(label); /* reserva nomeada na tela, sem fingir clone */
      });
    }

    function sessionHeaders(extra) {
      var headers = extra || {};
      try { var sid = sessionToken(); if (sid) headers['X-Portal-Session'] = sid; } catch (e) {}
      return headers;
    }

    function playCloneAudio(audioPath, row, myRun) {
      return fetchFn(apiBase + audioPath, { credentials: 'include', cache: 'no-store', headers: sessionHeaders() })
        .then(function (res) {
          if (!res || !res.ok) throw new Error('audio-' + (res && res.status));
          return res.blob();
        })
        .then(function (blob) {
          if (myRun !== run) return 'cancelled';
          return new Promise(function (resolve) {
            var url = createObjectURL(blob);
            var audio = new AudioCtor();
            currentAudio = audio;
            audio.loop = false; /* uma vez, nunca em loop (correção v62) */
            audio.preload = 'auto';
            var settled = false;
            var finish = function (result) {
              if (settled) return; settled = true;
              if (currentAudio === audio) currentAudio = null;
              revokeObjectURL(url);
              if (myRun === run) animate(false);
              resolve(result);
            };
            audio.onplaying = function () { if (myRun === run) { animate(true, row); status(LABEL_CLONE); } };
            audio.onended = function () { finish('clone'); };
            audio.onerror = function () { finish('audio-error'); };
            audio.src = url;
            var playing;
            try { playing = audio.play(); } catch (e) { return finish('audio-error'); }
            if (playing && typeof playing.catch === 'function') {
              playing.catch(function (err) {
                finish(err && err.name === 'NotAllowedError' ? 'blocked' : 'audio-error');
              });
            }
          });
        });
    }

    function requestChunk(chunk, row, myRun, index) {
      if (index >= MAX_CLONE_CHUNKS || !fetchFn) {
        return speakFallback(chunk, row, myRun, LABEL_OFFLINE);
      }
      var signal;
      try { signal = AbortSignal.timeout(FETCH_TIMEOUT_MS); } catch (e) { signal = undefined; }
      return fetchFn(apiBase + '/api/voice/baby', {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
        headers: sessionHeaders({ 'content-type': 'application/json' }),
        body: JSON.stringify({ text: chunk }),
        signal: signal
      }).then(function (res) {
        return Promise.resolve(res && res.json ? res.json().catch(function () { return null; }) : null)
          .then(function (data) { return { res: res, data: data }; });
      }).then(function (out) {
        if (myRun !== run) return 'cancelled';
        var res = out.res, data = out.data || {};
        if (res && (res.status === 401 || res.status === 403)) {
          return speakFallback(chunk, row, myRun, LABEL_LOGIN);
        }
        if (data.status === 'ready' && data.source === 'banco-oficial' && SLUG.test(data.slug || '') && officialSpeak) {
          var ok = false;
          try { ok = withSuppressedStop(function () { return officialSpeak(data.slug, row); }); } catch (e) { ok = false; }
          return ok ? 'official' : speakFallback(chunk, row, myRun, LABEL_OFFLINE);
        }
        if (data.status === 'ready' && AUDIO_PATH.test(data.audioPath || '') && AudioCtor) {
          return playCloneAudio(data.audioPath, row, myRun).then(function (result) {
            if (result === 'blocked') return speakFallback(chunk, row, myRun, LABEL_OFFLINE); /* autoplay barrou o clone: aparelho fala, sem silêncio */
            if (result === 'audio-error') return speakFallback(chunk, row, myRun, LABEL_OFFLINE);
            return result;
          });
        }
        if (data.status === 'queued') {
          return speakFallback(chunk, row, myRun, LABEL_QUEUED);
        }
        return speakFallback(chunk, row, myRun, LABEL_OFFLINE);
      }).catch(function () {
        if (myRun !== run) return 'cancelled';
        return speakFallback(chunk, row, myRun, LABEL_OFFLINE);
      });
    }

    /* speak(text,row): chamado pelo gancho do HTML no lugar da voz do
       aparelho para texto livre. Frase oficial continua no caminho de
       sempre (playOfficialVoice) antes de chegar aqui. */
    function speak(text, row) {
      var chunks = chunkVoiceText(text);
      if (!chunks.length) return Promise.resolve('empty');
      var key = chunks.join(' ').toLowerCase();
      var at = now();
      if (activeKey === key) return Promise.resolve('duplicate-active');
      if (lastKey === key && at - lastAt < DUPLICATE_WINDOW_MS) return Promise.resolve('duplicate-window');
      stop(); /* fala nova substitui a anterior, sem sobrepor nem repetir */
      var myRun = run;
      activeKey = key; lastKey = key; lastAt = at;
      var results = [];
      var sequence = Promise.resolve();
      chunks.forEach(function (chunk, index) {
        sequence = sequence.then(function () {
          if (myRun !== run) { results.push('cancelled'); return; }
          if (isSecretLike(chunk)) {
            status(LABEL_SECRET);
            results.push('secret-refused');
            return;
          }
          return requestChunk(chunk, row || null, myRun, index).then(function (result) {
            results.push(result);
            if (result === 'blocked') run++; /* sem interação: para, não insiste em loop */
          });
        });
      });
      return sequence.then(function () {
        if (myRun === run) { activeKey = null; animate(false); }
        return results;
      });
    }

    return {
      speak: speak,
      stop: stop,
      isSpeaking: function () { return activeKey !== null; }
    };
  }

  /* Ligação no chatbot: usa só as funções que o HTML já expõe como globais
     (speakBabyTTS/voiceStatus/animateVoice/playOfficialVoice). O mute e o
     "Falar respostas" continuam mandando: desligar chama stopBabyVoice,
     que pelo gancho chama motor.stop(); o caminho automático já só chama
     speakBaby com a configuração ligada. */
  function createBrowserMotor(root) {
    if (!root || !root.document) return null;
    return createBabyVoiceMotor({
      apiBase: root.BABY_VOZ_MOTOR_API || 'https://crypy-baby-reserve.onrender.com',
      /* v82: sessão mora no aparelho (cookie cross-site cai); sem este
         header o motor tomava 401 e o BABY calava no clone. */
      sessionToken: function () {
        try { return root.localStorage.getItem('crypy-baby-session-v1') || ''; } catch (e) { return ''; }
      },
      fetchFn: typeof root.fetch === 'function' ? root.fetch.bind(root) : null,
      AudioCtor: typeof root.Audio === 'function' ? root.Audio : null,
      fallbackSpeak: function (text, row, onEnded, label) {
        return typeof root.speakBabyTTS === 'function' ? root.speakBabyTTS(text, row, onEnded, label) : false;
      },
      officialSpeak: function (slug, row) {
        return typeof root.playOfficialVoice === 'function' ? root.playOfficialVoice(slug, row) : false;
      },
      status: function (text) { if (typeof root.voiceStatus === 'function') root.voiceStatus(text); },
      animate: function (on, row) { if (typeof root.animateVoice === 'function') root.animateVoice(on, row); }
    });
  }

  return {
    createBabyVoiceMotor: createBabyVoiceMotor,
    createBrowserMotor: createBrowserMotor,
    cleanVoiceText: cleanVoiceText,
    chunkVoiceText: chunkVoiceText,
    isSecretLike: isSecretLike,
    MAX_TEXT: MAX_TEXT,
    LABELS: { clone: LABEL_CLONE, queued: LABEL_QUEUED, offline: LABEL_OFFLINE, login: LABEL_LOGIN, secret: LABEL_SECRET, blocked: LABEL_BLOCKED }
  };
});
