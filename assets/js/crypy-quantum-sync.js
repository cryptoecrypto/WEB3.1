/* WEB3.1 · NÚCLEO DE SINCRONIZAÇÃO QUANTUM
 * Relógio central validado pelo cabeçalho Date da origem WEB3.1.
 * Calendário compartilhado e monitor de atualizações de mercado.
 * Não inventa cotações; não declara fonte sincronizada sem confirmação.
 */
(function () {
  "use strict";
  if (window.CRPY_QUANTUM_SYNC) return;

  var script = document.currentScript;
  var root = new URL("../../", script && script.src ? script.src : document.baseURI);
  var calendarUrl = new URL("assets/data/crypy-events-calendar.json", root);
  var state = {
    time: { status: "SINCRONIZANDO", source: null, offsetMs: null, checkedAt: null, receivedAt: null, ageMs: null, failures: 0 },
    calendar: { status: "SINCRONIZANDO", source: calendarUrl.href, version: null, checkedAt: null, receivedAt: null, failures: 0 },
    prices: { status: "SEM_FEED_NESTA_PAGINA", source: null, checkedAt: null, receivedAt: null, failures: 0, note: "Nenhuma cotação foi recebida por esta página." }
  };
  var listeners = [];
  var offsetMs = 0;
  var lastTimeOk = 0;
  var timeTimer = null;
  var calendarTimer = null;

  function emit() {
    var copy = JSON.parse(JSON.stringify(state));
    window.dispatchEvent(new CustomEvent("crypy:quantum:health", { detail: copy }));
    listeners.slice().forEach(function (fn) { try { fn(copy); } catch (_) {} });
  }
  function correctedNow() { return new Date(Date.now() + offsetMs); }
  function timeSnapshot() {
    var now = correctedNow();
    return {
      epochMs: now.getTime(),
      timestamp: now.toISOString(),
      utc: new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now),
      brasilia: new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now),
      timeZone: "America/Sao_Paulo",
      source: state.time.source,
      status: state.time.status
    };
  }
  function probeTime() {
    var started = Date.now();
    fetch(root.href, { method: "HEAD", cache: "no-store", credentials: "same-origin" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        var header = response.headers.get("Date");
        if (!header) throw new Error("Cabeçalho Date ausente");
        var serverMs = Date.parse(header);
        if (!Number.isFinite(serverMs)) throw new Error("Cabeçalho Date inválido");
        var received = Date.now();
        offsetMs = serverMs + ((received - started) / 2) - received;
        lastTimeOk = received;
        state.time.status = "SINCRONIZADO";
        state.time.source = "WEB3.1 · cabeçalho HTTP Date";
        state.time.offsetMs = Math.round(offsetMs);
        state.time.checkedAt = new Date(serverMs).toISOString();
        state.time.receivedAt = new Date(received).toISOString();
        state.time.ageMs = 0;
        emit();
      })
      .catch(function (error) {
        state.time.failures += 1;
        state.time.status = lastTimeOk ? "ATRASADO" : "DESCONECTADO";
        state.time.source = lastTimeOk ? state.time.source : null;
        state.time.ageMs = lastTimeOk ? Date.now() - lastTimeOk : null;
        state.time.error = String(error && error.message || error);
        emit();
      })
      .finally(function () {
        if (timeTimer) clearTimeout(timeTimer);
        timeTimer = setTimeout(probeTime, 300000);
      });
  }
  function loadCalendar() {
    fetch(calendarUrl.href, { cache: "no-store", credentials: "same-origin" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.fixedEvents) || !Array.isArray(data.movableEvents)) throw new Error("Estrutura de eventos inválida");
        var received = Date.now();
        state.calendar.status = "SINCRONIZADO";
        state.calendar.version = data.version || null;
        state.calendar.checkedAt = new Date(received).toISOString();
        state.calendar.receivedAt = new Date(received).toISOString();
        state.calendar.eventCount = data.fixedEvents.length + data.movableEvents.length;
        state.calendar.timezone = data.timezone || "não declarada";
        state.calendar.failures = 0;
        window.CRPY_QUANTUM_CALENDAR = data;
        window.dispatchEvent(new CustomEvent("crypy:quantum:calendar", { detail: data }));
        emit();
      })
      .catch(function (error) {
        state.calendar.failures += 1;
        state.calendar.status = "DESCONECTADO";
        state.calendar.error = String(error && error.message || error);
        emit();
      })
      .finally(function () {
        if (calendarTimer) clearTimeout(calendarTimer);
        calendarTimer = setTimeout(loadCalendar, 900000);
      });
  }
  function onMarket(event) {
    var data = event && event.detail;
    if (!data || typeof data !== "object") return;
    var received = Date.now();
    var valid = Object.keys(data).length > 0 && Object.keys(data).every(function (key) {
      var quote = data[key];
      return quote && typeof quote.usd === "number" && Number.isFinite(quote.usd);
    });
    if (!valid) {
      state.prices.failures += 1;
      state.prices.status = "DADO_INVALIDO";
    } else {
      state.prices.status = "SINCRONIZADO";
      state.prices.source = "CoinGecko · evento crypy:market-updated";
      state.prices.checkedAt = new Date(received).toISOString();
      state.prices.receivedAt = new Date(received).toISOString();
      state.prices.assetCount = Object.keys(data).length;
      state.prices.failures = 0;
      state.prices.note = "Feed validado nesta página; não representa automaticamente as demais páginas.";
    }
    emit();
  }
  window.CRPY_QUANTUM_SYNC = {
    version: "1.0.0",
    now: timeSnapshot,
    getHealth: function () { return JSON.parse(JSON.stringify(state)); },
    subscribe: function (fn) {
      if (typeof fn !== "function") return function () {};
      listeners.push(fn);
      fn(window.CRPY_QUANTUM_SYNC.getHealth());
      return function () { listeners = listeners.filter(function (item) { return item !== fn; }); };
    }
    ,
    refresh: function () { probeTime(); loadCalendar(); },
    destroy: function () {
      if (timeTimer) clearTimeout(timeTimer);
      if (calendarTimer) clearTimeout(calendarTimer);
      window.removeEventListener("crypy:market-updated", onMarket);
    }
  };
  window.addEventListener("crypy:market-updated", onMarket);
  window.setInterval(function () {
    state.time.ageMs = lastTimeOk ? Date.now() - lastTimeOk : null;
    if (lastTimeOk && state.time.ageMs > 600000 && state.time.status === "SINCRONIZADO") state.time.status = "ATRASADO";
    emit();
    window.dispatchEvent(new CustomEvent("crypy:quantum:tick", { detail: timeSnapshot() }));
  }, 1000);
  probeTime();
  loadCalendar();
})();