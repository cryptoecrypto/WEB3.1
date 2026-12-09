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

  function snapshot() {
    var online = navigator.onLine !== false;
    return {
      online: online,
      effectiveType: connection && connection.effectiveType || "unknown",
      downlinkMbps: connection && Number.isFinite(connection.downlink) ? connection.downlink : null,
      rttMs: connection && Number.isFinite(connection.rtt) ? connection.rtt : null,
      saveData: !!(connection && connection.saveData),
      transport: socket && socket.readyState === WebSocket.OPEN ? "edge-websocket" : "browser-network",
      observedAt: new Date().toISOString()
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

  global.addEventListener("online", publish);
  global.addEventListener("offline", publish);
  if (connection && connection.addEventListener) connection.addEventListener("change", publish);

  global.Crpy5G = Object.freeze({
    start: start,
    stop: stop,
    snapshot: snapshot,
    subscribe: subscribe,
    send: function (payload) {
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      socket.send(typeof payload === "string" ? payload : JSON.stringify(payload));
      return true;
    }
  });

  publish();
})(window);
