/* BABY VELOCIDADE — cognição e absorção rápidas (Sensei, 2026-12-21).
   Cache LRU com TTL + dedupe de pedidos iguais em voo, contexto em
   paralelo com timeout, streaming da resposta por requestAnimationFrame
   (primeira pintura imediata, teto curto) e prewarm em idle do backend
   e do espelho. Qualidade mínima: nada pesado roda ao abrir; economia
   de dados / movimento reduzido desligam prewarm e streaming.
   Honesto: acelera absorção/contexto/render no aparelho; o tempo do
   modelo no backend continua o dele — /velocidade mostra os tempos reais. */
(function () {
  'use strict';
  var API = 'https://crypy-baby-reserve.onrender.com';
  var stats = { hits: 0, misses: 0, deduped: 0, parallel: 0, streamed: 0 };
  var timings = {}; /* nome -> último ms medido */
  var cache = new Map(); /* chave -> {value, at, ttl} (ordem = LRU) */
  var inflight = new Map(); /* chave -> Promise */
  var MAX = 40;

  function now() { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); }
  function normKey(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 300); }

  function cacheGet(key) {
    var hit = cache.get(key);
    if (!hit) { stats.misses++; return undefined; }
    if (Date.now() - hit.at > hit.ttl) { cache.delete(key); stats.misses++; return undefined; }
    cache.delete(key); cache.set(key, hit); /* LRU: renova posição */
    stats.hits++;
    return hit.value;
  }
  function cacheSet(key, value, ttl) {
    if (value === undefined || value === null) return value;
    cache.delete(key);
    cache.set(key, { value: value, at: Date.now(), ttl: ttl || 300000 });
    while (cache.size > MAX) cache.delete(cache.keys().next().value);
    return value;
  }
  /* Mesma pergunta em voo = um pedido só; resposta repetida = cache. */
  function cached(key, ttl, producer) {
    var hit = cacheGet(key);
    if (hit !== undefined) return Promise.resolve(hit);
    if (inflight.has(key)) { stats.deduped++; return inflight.get(key); }
    var p = Promise.resolve().then(producer).then(function (v) {
      inflight.delete(key);
      return cacheSet(key, v, ttl);
    }, function (e) { inflight.delete(key); throw e; });
    inflight.set(key, p);
    return p;
  }
  function withTimeout(promise, ms, fallback) {
    return Promise.race([
      Promise.resolve(promise).catch(function () { return fallback; }),
      new Promise(function (res) { setTimeout(function () { res(fallback); }, ms); })
    ]);
  }
  /* Roda tarefas juntas; nenhuma trava as outras; erro vira fallback. */
  function parallel(tasks) {
    stats.parallel++;
    var t0 = now();
    return Promise.all(tasks.map(function (t) {
      return withTimeout(Promise.resolve().then(t.run), t.timeout || 8000, t.fallback);
    })).then(function (out) { timings.parallel = Math.round(now() - t0); return out; });
  }
  function mark(name, t0) { timings[name] = Math.round(now() - t0); return timings[name]; }

  /* Streaming visual: primeira pintura já, blocos por rAF, teto ~1,2s.
     Movimento reduzido/economia de dados/aba oculta = texto inteiro. */
  function streamInto(body, text, render) {
    return new Promise(function (resolve) {
      if (!body) { resolve(0); return; }
      var t0 = now();
      var finish = function () { body.innerHTML = render(text); resolve(mark('stream', t0)); };
      var reduced = false, saveData = false;
      try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
      try { saveData = !!(navigator.connection && navigator.connection.saveData); } catch (e) {}
      var tokens = String(text).split(/(\s+)/).filter(function (t) { return t !== ''; });
      var words = tokens.filter(function (t) { return /\S/.test(t); }).length;
      if (reduced || saveData || document.hidden || words < 3 || /!\[[^\]]*\]\(https?:\/\//.test(text)) { finish(); return; }
      stats.streamed++;
      var totalMs = Math.min(1200, Math.max(240, words * 14));
      var shown = 0, done = false, lastPaint = 0;
      var caret = document.createElement('span');
      caret.className = 'type-caret'; caret.setAttribute('aria-hidden', 'true');
      var end = function () { if (done) return; done = true; body.removeEventListener('click', end); finish(); };
      body.addEventListener('click', end); /* tocar mostra tudo na hora */
      var frame = function (ts) {
        if (done) return;
        if (ts - lastPaint < 32 && shown > 0) { requestAnimationFrame(frame); return; } /* qualidade mínima: no máx ~30 pinturas/s */
        lastPaint = ts;
        var frac = Math.min(1, (now() - t0) / totalMs);
        shown = Math.max(shown + 1, Math.ceil(words * frac));
        var count = 0, cut = tokens.length;
        for (var i = 0; i < tokens.length; i++) {
          if (/\S/.test(tokens[i])) count++;
          if (count >= shown) { cut = i + 1; break; }
        }
        body.innerHTML = render(tokens.slice(0, cut).join(''));
        body.appendChild(caret);
        var wrap = document.getElementById('threadWrap');
        if (wrap && wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight < 240) wrap.scrollTop = wrap.scrollHeight;
        if (frac >= 1 || shown >= words) { end(); return; }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  }

  function report() {
    var lines = ['**Velocidade do BABY** 👶💚⚡'];
    var names = Object.keys(timings);
    lines.push(names.length
      ? names.map(function (n) { return '- ' + n + ': ' + timings[n] + ' ms'; }).join('\n')
      : '- ainda sem medição nesta sessão — manda uma mensagem e chama /velocidade de novo');
    lines.push('- cache de contexto: ' + stats.hits + ' acertos · ' + stats.misses + ' buscas · ' +
      stats.deduped + ' pedidos iguais fundidos · ' + cache.size + '/' + MAX + ' guardados');
    lines.push('- contexto em paralelo: ' + stats.parallel + 'x · respostas em streaming: ' + stats.streamed + 'x');
    lines.push('Cache, paralelo e streaming aceleram absorção e leitura aqui no aparelho; o tempo do modelo no servidor é o dele, sem fingir. Conhecimento que Protege!');
    return lines.join('\n');
  }

  /* Liga cache no espelho (contexto da Colmeia) e no mercado (30s:
     preço continua vivo, pergunta repetida não refaz a rede). */
  function hook() {
    if (typeof window === 'undefined') return;
    if (window.BABY_ESPELHO && window.BABY_ESPELHO.messageFor && !window.BABY_ESPELHO._velocidade) {
      var orig = window.BABY_ESPELHO.messageFor;
      window.BABY_ESPELHO.messageFor = function (q) {
        var t0 = now();
        return cached('espelho:' + normKey(q), 600000, function () { return orig(q); })
          .then(function (v) { mark('contexto-espelho', t0); return v; });
      };
      window.BABY_ESPELHO._velocidade = true;
    }
    if (window.crypyMarketAnswer && !window.crypyMarketAnswer._velocidade) {
      var origM = window.crypyMarketAnswer;
      var wrapped = function (q) {
        var t0 = now();
        return cached('mercado:' + normKey(q), 30000, function () { return origM(q); })
          .then(function (v) { mark('mercado', t0); return v; });
      };
      wrapped._velocidade = true;
      window.crypyMarketAnswer = wrapped;
    }
  }

  /* Prewarm em idle: acorda o Render e deixa o espelho em cache HTTP
     antes da primeira pergunta. Sem economia de dados, sem travar a tela. */
  function prewarm() {
    if (typeof window === 'undefined' || typeof fetch === 'undefined') return;
    try { if (navigator.connection && navigator.connection.saveData) return; } catch (e) {}
    var run = function () {
      var t0 = now();
      parallel([
        { timeout: 15000, fallback: null, run: function () {
            return fetch(API + '/health', { cache: 'no-store' }).then(function (r) { return r.ok; });
          } },
        { timeout: 6000, fallback: null, run: function () {
            return fetch('espelho/personas.json', { credentials: 'same-origin', cache: 'force-cache' }).then(function (r) { return r.ok; });
          } },
        { timeout: 6000, fallback: null, run: function () {
            return fetch('espelho/baby-config.json', { credentials: 'same-origin', cache: 'force-cache' }).then(function (r) { return r.ok; });
          } },
        { timeout: 6000, fallback: null, run: function () {
            return fetch('espelho/arquivos-md/indice.json', { credentials: 'same-origin', cache: 'force-cache' }).then(function (r) { return r.ok; });
          } }
      ]).then(function () { mark('prewarm', t0); });
    };
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 4000 });
    else setTimeout(run, 1200);
  }

  var api = { cached: cached, parallel: parallel, withTimeout: withTimeout,
              streamInto: streamInto, report: report, mark: mark, now: now,
              stats: stats, timings: timings, _cache: cache, _normKey: normKey };
  if (typeof window !== 'undefined') {
    window.BABY_SPEED = api;
    hook();
    /* scripts defer vizinhos podem registrar depois: religa uma vez */
    setTimeout(hook, 0);
    prewarm();
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
