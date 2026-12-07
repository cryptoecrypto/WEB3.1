/* CRYPY Nanoboots Global Sync Adapter v1.0.0
 * Event bridge only. No network, credentials, polling, or agent activation.
 * A host may inject an authenticated transport after security review.
 */
(function (root) {
  "use strict";
  if (root.CRPYGlobalSync) return;
  const EVENTS = Object.freeze({
    HELLO: "crypy:sync:hello", STATE: "crypy:sync:state",
    REQUEST: "crypy:sync:request", ACK: "crypy:sync:ack",
    ERROR: "crypy:sync:error"
  });
  const ROSTER = Object.freeze([
    "BABY","LUCY","ALICE","DOLA","CHAT","MINI","NEXUS","SVT","UNION",
    "HERA","COSMOS","BNB","CRYPY COIN","ICP","SHIBA INU"
  ]);
  let transport = null;
  let active = false;
  const listeners = new Set();
  function emit(type, detail) {
    const payload = Object.freeze({ contract:"crypy.nanoboots.sync", version:"1.0.0",
      type, at:new Date().toISOString(), detail:detail || {} });
    if (typeof root.dispatchEvent === "function" && typeof root.CustomEvent === "function")
      root.dispatchEvent(new root.CustomEvent(type, { detail:payload }));
    listeners.forEach(fn => { try { fn(payload); } catch (_) {} });
    return payload;
  }
  function configure(adapter) {
    if (adapter !== null && (!adapter || typeof adapter.send !== "function"))
      throw new TypeError("Transport adapter must expose send(message).");
    transport = adapter;
    emit(EVENTS.STATE, { transportConfigured:!!transport, active });
    return !!transport;
  }
  async function send(type, detail) {
    if (!active) throw new Error("Global sync is not activated.");
    if (!transport) throw new Error("No authenticated transport adapter configured.");
    const message = emit(type, detail);
    return transport.send(message);
  }
  function activate(approval) {
    if (approval !== true) throw new Error("Explicit human approval is required.");
    if (!transport) throw new Error("Configure and authenticate transport before activation.");
    active = true;
    return emit(EVENTS.HELLO, { roster:ROSTER, nanoboots:true, transportConfigured:true });
  }
  function deactivate() { active = false; return emit(EVENTS.STATE, { active:false }); }
  function subscribe(fn) {
    if (typeof fn !== "function") throw new TypeError("Listener must be a function.");
    listeners.add(fn); return () => listeners.delete(fn);
  }
  root.CRPYGlobalSync = Object.freeze({
    version:"1.0.0", events:EVENTS, roster:ROSTER,
    configure, activate, deactivate, send, subscribe,
    status:() => Object.freeze({ active, transportConfigured:!!transport })
  });
})(typeof window !== "undefined" ? window : globalThis);
