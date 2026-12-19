/* CRYPY 5G readiness client — browser-side transport awareness.
 * Does not create 5G coverage or claim that a 5G radio link is active.
 * Uses the device's current network transparently; optional WebSocket edge
 * transport is enabled only when an operator supplies a same-origin/approved URL.
 */
(function (global) {
  "use strict";
  if (global.Crpy5G) return;

  var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
  var socket = null;
  var retryTimer = null;
  var retryDelay = 1000;
  var stopped = false;
  var listeners = [];

  // A small real HTTPS round trip to the existing central clock. No credentials,
  // no user data, no AI inference and no background probes.
  var BABY_PULSE = 'https://baby-site-auth-production.up.railway.app/api/neural/v1/pulse';
  var PROBE_TTL = 60000;
  var lastProbe = null, activeProbe = null, sharedChannel = null;
  try { if (typeof global.BroadcastChannel === 'function') sharedChannel = new global.BroadcastChannel('crypy-connectivity-v1'); } catch (_) {}
  function recentProbe() {
    return lastProbe && Date.now() - lastProbe.checkedAt <= PROBE_TTL && navigator.onLine !== false ? Object.assign({}, lastProbe) : null;
  }
  function nonce16() {
    var bytes = new Uint8Array(16);
    global.crypto.getRandomValues(bytes);
    return Array.from(bytes, function (byte) { return byte.toString(16).padStart(2, '0'); }).join('');
  }
  function publishProbe(result) {
    lastProbe = result;
    publish();
    if (result.ok && sharedChannel) {
      try { sharedChannel.postMessage({ type: 'receipt', result: result }); } catch (_) {}
    }
    return result;
  }
  if (sharedChannel) {
    sharedChannel.onmessage = function (event) {
      var message = event.data, r = message && message.result;
      if (message && message.type === 'request') {
        var current = recentProbe();
        if (current && current.ok && current.source === 'direct') {
          try { sharedChannel.postMessage({ type: 'receipt', result: current }); } catch (_) {}
        }
        return;
      }
      if (!message || message.type !== 'receipt' || !r || r.ok !== true || r.source !== 'direct' ||
          !/^[0-9a-f]{32}$/.test(r.nonce) || r.payloadBytes !== 16 || !Number.isFinite(r.roundTripMs) ||
          r.roundTripMs < 0 || r.roundTripMs > 30000 || !Number.isFinite(r.serverTimeMs) ||
          !Number.isFinite(r.checkedAt) || Math.abs(Date.now() - r.checkedAt) > PROBE_TTL ||
          (lastProbe && lastProbe.checkedAt >= r.checkedAt) || navigator.onLine === false) return;
      lastProbe = { ok:true, source:'shared-tab', nonce:r.nonce, payloadBytes:16,
        responseBytes:Number.isSafeInteger(r.responseBytes) && r.responseBytes >= 0 ? Math.min(r.responseBytes,4096) : null,
        roundTripMs:r.roundTripMs, serverTimeMs:r.serverTimeMs, checkedAt:r.checkedAt, radioVerified:false };
      publish();
    };
    try { sharedChannel.postMessage({ type:'request' }); } catch (_) {}
  }
  function testBaby() {
    if (activeProbe) return activeProbe;
    activeProbe = (async function () {
      var abort = null, timer = null;
      try {
        if (navigator.onLine === false) throw new Error('OFFLINE');
        if (!global.crypto || !global.crypto.getRandomValues) throw new Error('SECURE_CONTEXT_REQUIRED');
        var nonce = nonce16();
        var started = global.performance.now();
        abort = new AbortController();
        timer = setTimeout(function () { abort.abort(); }, 10000);
        var response = await global.fetch(BABY_PULSE + '?probe=' + nonce, {
          method:'GET', credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer', signal:abort.signal
        });
        if (!response.ok) throw new Error('HTTP_' + response.status);
        var raw = await response.text();
        var data = JSON.parse(raw), receipt = data && data.probe;
        if (data.schema !== 'crypy.neural.pulse.v1' || !Number.isFinite(data.serverTimeMs) || data.bpm !== 72 ||
            !receipt || receipt.schema !== 'crypy.connectivity.v1' || receipt.nonce !== nonce ||
            receipt.received !== true || receipt.payloadBytes !== 16 || receipt.transport !== 'https' || receipt.radioVerified !== false) throw new Error('INVALID_RECEIPT');
        if (navigator.onLine === false) throw new Error('OFFLINE');
        return publishProbe({ ok:true, source:'direct', nonce:nonce, payloadBytes:16,
          responseBytes:new TextEncoder().encode(raw).length, roundTripMs:Math.round(global.performance.now()-started),
          serverTimeMs:data.serverTimeMs, checkedAt:Date.now(), radioVerified:false });
      } catch (error) {
        var code = error && error.message;
        if (!/^(OFFLINE|SECURE_CONTEXT_REQUIRED|HTTP_\d{3}|INVALID_RECEIPT)$/.test(code || '')) code = abort && abort.signal.aborted ? 'TIMEOUT' : 'NETWORK_ERROR';
        return publishProbe({ ok:false, source:'direct', code:code, checkedAt:Date.now(), radioVerified:false });
      } finally { clearTimeout(timer); }
    })();
    activeProbe.finally(function () { activeProbe = null; });
    return activeProbe;
  }

  function snapshot() {
    var online = navigator.onLine !== false;
    return {
      online: online,
      effectiveType: connection && connection.effectiveType || "unknown",
      downlinkMbps: connection && Number.isFinite(connection.downlink) ? connection.downlink : null,
      rttMs: connection && Number.isFinite(connection.rtt) ? connection.rtt : null,
      saveData: !!(connection && connection.saveData),
      transport: socket && socket.readyState === WebSocket.OPEN ? "edge-websocket" : "browser-network",
      observedAt: new Date().toISOString(),
      probe: recentProbe(),
      radioVerified: false
    };
  }

  function publish() {
    var state = snapshot();
    global.dispatchEvent(new CustomEvent("crypy:connectivity", { detail: state }));
    listeners.slice().forEach(function (fn) { try { fn(state); } catch (error) { console.warn("[CRYPY-5G] listener:", error); } });
    return state;
  }

  function scheduleReconnect(url) {
    if (stopped || retryTimer || !navigator.onLine) return;
    retryTimer = setTimeout(function () {
      retryTimer = null;
      connectEdge(url);
    }, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 30000);
  }

  function connectEdge(url) {
    if (!url || stopped || !/^wss:\/\//i.test(url)) return false;
    try {
      if (socket) { socket.onclose = null; socket.close(); }
      socket = new WebSocket(url);
      socket.onopen = function () { retryDelay = 1000; publish(); };
      socket.onmessage = function (event) {
        global.dispatchEvent(new CustomEvent("crypy:edge-message", { detail: { data: event.data } }));
      };
      socket.onerror = function () { publish(); };
      socket.onclose = function () { publish(); scheduleReconnect(url); };
      publish();
      return true;
    } catch (error) {
      console.warn("[CRYPY-5G] edge transport unavailable:", error);
      scheduleReconnect(url);
      return false;
    }
  }

  function start(options) {
    options = options || {};
    stopped = false;
    var url = options.edgeUrl || "";
    if (url) connectEdge(url);
    publish();
    return snapshot();
  }

  function stop() {
    stopped = true;
    if (retryTimer) clearTimeout(retryTimer);
    retryTimer = null;
    if (socket) { socket.onclose = null; socket.close(); socket = null; }
    publish();
  }

  function subscribe(fn) {
    if (typeof fn !== "function") return function () {};
    listeners.push(fn);
    fn(snapshot());
    return function () { listeners = listeners.filter(function (item) { return item !== fn; }); };
  }

  function networkChanged() { lastProbe = null; publish(); }
  global.addEventListener("online", networkChanged);
  global.addEventListener("offline", networkChanged);
  if (connection && connection.addEventListener) connection.addEventListener("change", networkChanged);

  global.Crpy5G = Object.freeze({
    start: start,
    stop: stop,
    snapshot: snapshot,
    testBaby: testBaby,
    subscribe: subscribe,
    send: function (payload) {
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      socket.send(typeof payload === "string" ? payload : JSON.stringify(payload));
      return true;
    }
  });

  publish();
})(window);
