/* WEB3.1 · NÚCLEO DE SINCRONIZAÇÃO QUANTUM
 * Saúde temporal aproximada, calendário validado e distribuição de cotações
 * entre abas da mesma origem. Não substitui NTP nem declara feed inexistente.
 */
(function () {
  "use strict";
  if (window.CRPY_QUANTUM_SYNC) return;

  var script = document.currentScript;
  var root = new URL("../../", script && script.src ? script.src : document.baseURI);
  var calendarUrl = new URL("assets/data/crypy-events-calendar.json", root);
  var MARKET_KEY = "crypy.quantum.market.v1";
  var MARKET_CHANNEL = "crypy-quantum-market-v1";
  var TIME_INTERVAL = 300000;
  var CALENDAR_INTERVAL = 900000;
  var MARKET_STALE_MS = 180000;
  var state = {
    time: { status: "AGUARDANDO_REFERENCIA", source: null, offsetMs: null, checkedAt: null, receivedAt: null, ageMs: null, failures: 0, precision: "aproximada; cabeçalho HTTP Date tem resolução de segundos" },
    calendar: { status: "AGUARDANDO_FONTE", source: calendarUrl.href, version: null, checkedAt: null, receivedAt: null, ageMs: null, eventCount: null, failures: 0 },
    prices: { status: "AGUARDANDO_FEED_COMPARTILHADO", source: null, checkedAt: null, receivedAt: null, ageMs: null, failures: 0, assetCount: 0 }
  };
  var listeners = [];
  var offsetMs = 0;
  var lastTimeOk = 0;
  var timeTimer = null;
  var calendarTimer = null;
  var timeBusy = false;
  var calendarBusy = false;
  var channel = null;

  function iso(ms) { return new Date(ms).toISOString(); }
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
      status: state.time.status,
      precision: state.time.precision
    };
  }
  function scheduleTime() {
    if (timeTimer) clearTimeout(timeTimer);
    timeTimer = setTimeout(probeTime, TIME_INTERVAL);
  }
  function probeTime() {
    if (timeBusy) return;
    timeBusy = true;
    var started = Date.now();
    fetch(root.href, { method: "HEAD", cache: "no-store", credentials: "same-origin" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        var header = response.headers.get("Date");
        if (!header) throw new Error("Cabeçalho Date ausente");
        var serverMs = Date.parse(header);
        if (!Number.isFinite(serverMs)) throw new Error("Cabeçalho Date inválido");
        var received = Date.now();
        // HTTP Date é arredondado para segundos; a estimativa não é sincronização NTP.
        offsetMs = serverMs + ((received - started) / 2) - received;
        lastTimeOk = received;
        state.time.status = "REFERENCIA_HTTP_APROXIMADA";
        state.time.source = "WEB3.1 · cabeçalho HTTP Date";
        state.time.offsetMs = Math.round(offsetMs);
        state.time.checkedAt = iso(serverMs);
        state.time.receivedAt = iso(received);
        state.time.ageMs = 0;
        state.time.error = null;
      })
      .catch(function (error) {
        state.time.failures += 1;
        state.time.status = lastTimeOk ? "REFERENCIA_ANTIGA" : "SEM_REFERENCIA";
        state.time.ageMs = lastTimeOk ? Date.now() - lastTimeOk : null;
        state.time.error = String(error && error.message || error);
      })
      .finally(function () {
        timeBusy = false;
        emit();
        scheduleTime();
      });
  }
  function scheduleCalendar() {
    if (calendarTimer) clearTimeout(calendarTimer);
    calendarTimer = setTimeout(loadCalendar, CALENDAR_INTERVAL);
  }
  function loadCalendar() {
    if (calendarBusy) return;
    calendarBusy = true;
    fetch(calendarUrl.href, { cache: "no-store", credentials: "same-origin" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        var modified = response.headers.get("Last-Modified");
        var etag = response.headers.get("ETag");
        return response.json().then(function (data) {
          return { data: data, modified: modified, etag: etag };
        });
      })
      .then(function (result) {
        var data = result.data;
        if (!data || !Array.isArray(data.fixedEvents) || !Array.isArray(data.movableEvents)) throw new Error("Estrutura de eventos inválida");
        var received = Date.now();
        state.calendar.status = "RECEBIDO_E_VALIDADO";
        state.calendar.version = data.version || null;
        state.calendar.checkedAt = iso(received);
        state.calendar.receivedAt = iso(received);
        state.calendar.ageMs = 0;
        state.calendar.eventCount = data.fixedEvents.length + data.movableEvents.length;
        state.calendar.timezone = data.timezone || "não declarada";
        state.calendar.lastModified = result.modified;
        state.calendar.etag = result.etag;
        state.calendar.failures = 0;
        state.calendar.error = null;
        window.CRPY_QUANTUM_CALENDAR = data;
        window.dispatchEvent(new CustomEvent("crypy:quantum:calendar", { detail: data }));
      })
      .catch(function (error) {
        state.calendar.failures += 1;
        state.calendar.status = "FONTE_INDISPONIVEL_OU_INVALIDA";
        state.calendar.error = String(error && error.message || error);
      })
      .finally(function () {
        calendarBusy = false;
        emit();
        scheduleCalendar();
      });
  }
  function validateMarket(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return false;
    var keys = Object.keys(data);
    return keys.length > 0 && keys.every(function (key) {
      var quote = data[key];
      return quote && typeof quote.usd === "number" && Number.isFinite(quote.usd) &&
        (quote.brl == null || (typeof quote.brl === "number" && Number.isFinite(quote.brl)));
    });
  }
  function acceptMarket(data, source, timestamp) {
    if (!validateMarket(data)) {
      state.prices.failures += 1;
      state.prices.status = "DADO_INVALIDO";
      emit();
      return;
    }
    var received = timestamp || Date.now();
    var providerTimes = Object.keys(data).map(function (key) {
      return Number(data[key].last_updated_at || 0) * 1000;
    }).filter(function (value) { return value > 0; });
    var oldest = providerTimes.length ? Math.min.apply(Math, providerTimes) : received;
    var age = Math.max(0, received - oldest);
    state.prices.status = age > MARKET_STALE_MS ? "DADO_ATRASADO" : "FEED_RECEBIDO_VALIDADO";
    state.prices.source = source || "CoinGecko · feed compartilhado pela HOME";
    state.prices.checkedAt = iso(oldest);
    state.prices.receivedAt = iso(received);
    state.prices.ageMs = age;
    state.prices.assetCount = Object.keys(data).length;
    state.prices.failures = 0;
    state.prices.error = null;
    emit();
  }
  function onMarket(event) {
    var data = event && event.detail;
    if (!validateMarket(data)) return;
    var packet = { data: data, receivedAt: Date.now(), source: "CoinGecko · HOME WEB3.1" };
    acceptMarket(packet.data, packet.source, packet.receivedAt);
    try { localStorage.setItem(MARKET_KEY, JSON.stringify(packet)); } catch (_) {}
    if (channel) {
      try { channel.postMessage(packet); } catch (_) {}
    }
  }
  function receivePacket(packet) {
    if (!packet || !validateMarket(packet.data)) return;
    acceptMarket(packet.data, packet.source || "Feed compartilhado entre abas WEB3.1", Number(packet.receivedAt) || Date.now());
  }
  function onStorage(event) {
    if (event.key !== MARKET_KEY || !event.newValue) return;
    try { receivePacket(JSON.parse(event.newValue)); } catch (_) {}
  }
  window.CRPY_QUANTUM_SYNC = {
    version: "1.1.0",
    now: timeSnapshot,
    getHealth: function () {
      var copy = JSON.parse(JSON.stringify(state));
      if (lastTimeOk) copy.time.ageMs = Date.now() - lastTimeOk;
      if (copy.prices.receivedAt) {
        copy.prices.ageMs = Math.max(0, Date.now() - Date.parse(copy.prices.receivedAt));
        if (copy.prices.ageMs > MARKET_STALE_MS && copy.prices.status === "FEED_RECEBIDO_VALIDADO") copy.prices.status = "DADO_ATRASADO";
      }
      return copy;
    },
    subscribe: function (fn) {
      if (typeof fn !== "function") return function () {};
      listeners.push(fn);
      fn(this.getHealth());
      return function () { listeners = listeners.filter(function (item) { return item !== fn; }); };
    },
    refresh: function () {
      if (!timeBusy) probeTime();
      if (!calendarBusy) loadCalendar();
    },
    destroy: function () {
      if (timeTimer) clearTimeout(timeTimer);
      if (calendarTimer) clearTimeout(calendarTimer);
      window.removeEventListener("crypy:market-updated", onMarket);
      window.removeEventListener("storage", onStorage);
      if (channel) channel.close();
    }
  };
  window.addEventListener("crypy:market-updated", onMarket);
  window.addEventListener("storage", onStorage);
  if (typeof BroadcastChannel === "function") {
    try {
      channel = new BroadcastChannel(MARKET_CHANNEL);
      channel.addEventListener("message", function (event) { receivePacket(event.data); });
    } catch (_) { channel = null; }
  }
  try {
    var cached = JSON.parse(localStorage.getItem(MARKET_KEY) || "null");
    if (cached) receivePacket(cached);
  } catch (_) {}
  window.setInterval(function () {
    if (lastTimeOk) {
      state.time.ageMs = Date.now() - lastTimeOk;
      if (state.time.ageMs > TIME_INTERVAL * 2 && state.time.status === "REFERENCIA_HTTP_APROXIMADA") state.time.status = "REFERENCIA_ANTIGA";
    }
    if (state.prices.receivedAt) {
      state.prices.ageMs = Math.max(0, Date.now() - Date.parse(state.prices.receivedAt));
      if (state.prices.ageMs > MARKET_STALE_MS && state.prices.status === "FEED_RECEBIDO_VALIDADO") state.prices.status = "DADO_ATRASADO";
    }
    emit();
    window.dispatchEvent(new CustomEvent("crypy:quantum:tick", { detail: timeSnapshot() }));
  }, 1000);
  probeTime();
  loadCalendar();
})();