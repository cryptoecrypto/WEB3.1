/* CRYPY Nanoboots Global Sync Adapter v1.1.0
 * Uses the existing BABY GlobalHiveBridge. No token is embedded.
 * A BABY browser session (or GitHub OIDC in CI) is required by the server.
 */
(function (g) {
 "use strict";
 if (g.CRPYGlobalSync) return;
 const BASE = "https://baby-site-auth-production.up.railway.app";
 const EVENTS = ["hello","state","request","ack","error"];
 const RECIPIENTS = ["ALICE","DOLA","CHAT","MINI","NEXUS","SVT","UNION","HERA","COSMOS","BNB","CRYPY COIN","ICP","SHIBA INU"];
 let cfg = { baseUrl:BASE, repository:"WEB3.1", clientId:"nanoboots-browser", version:"1.1.0" };
 let active = false, stream = null;
 const listeners = new Set();
 const url = p => cfg.baseUrl.replace(/\/$/,"") + p;
 async function request(path, body) {
   const response = await fetch(url(path), {
     method: body ? "POST" : "GET",
     credentials:"include",
     headers: body ? {"content-type":"application/json"} : {},
     body: body ? JSON.stringify(body) : undefined
   });
   const data = await response.json().catch(() => ({}));
   if (!response.ok) throw Object.assign(new Error(data.error || ("HTTP " + response.status)), {status:response.status, data});
   return data;
 }
 function notify(event) { listeners.forEach(fn => { try { fn(event); } catch (_) {} }); }
 async function connect() {
   await request("/api/bridge/heartbeat", {repository:cfg.repository,clientId:cfg.clientId,version:cfg.version});
   const status = await request("/api/bridge/status");
   if (typeof g.EventSource !== "function") throw new Error("EventSource indisponível neste navegador.");
   if (stream) stream.close();
   stream = new g.EventSource(url("/api/bridge/stream?since=0"), {withCredentials:true});
   stream.addEventListener("crypy", event => {
     try { const parsed=JSON.parse(event.data); if(String(parsed.topic || parsed.payload?.topic || "").startsWith("nanoboots.sync.")) notify(parsed); }
     catch (_) {}
   });
   stream.onerror = () => notify({type:"transport.error",status:"stream-disconnected"});
   active = true;
   return {ok:true,status,active:true,repository:cfg.repository};
 }
 async function send(kind, detail) {
   if (!active) throw new Error("Sincronização não conectada; execute activate(true) após autenticar BABY.");
   if (!EVENTS.includes(kind)) throw new Error("Tipo de evento desconhecido.");
   const messageId = (g.crypto && g.crypto.randomUUID) ? g.crypto.randomUUID() : String(Date.now()) + "-" + Math.random().toString(16).slice(2);
   const correlationId = detail && detail.correlationId ? String(detail.correlationId) : messageId;
   const payload = {messageId,topic:"nanoboots.sync."+kind,recipientIds:RECIPIENTS,correlationId};
   return request("/api/bridge/events", {repository:cfg.repository,clientId:cfg.clientId,type:"module.message",payload});
 }
 function stop() { if(stream) stream.close(); stream=null; active=false; return {active:false}; }
 g.CRPYGlobalSync = Object.freeze({
   version:"1.1.0", participants:Object.freeze(["BABY","LUCY",...RECIPIENTS]),
   configure(options) {
     if(active) throw new Error("Desconecte antes de reconfigurar.");
     const next=options || {};
     if(next.baseUrl) cfg.baseUrl=String(next.baseUrl);
     if(next.repository) cfg.repository=String(next.repository).toUpperCase();
     if(next.clientId) cfg.clientId=String(next.clientId);
     if(next.version) cfg.version=String(next.version);
     return Object.freeze({...cfg});
   },
   activate(approved) { if(approved!==true) throw new Error("Aprovação humana explícita necessária."); return connect(); },
   deactivate:stop, send,
   subscribe(fn) { if(typeof fn!=="function") throw new TypeError("Listener inválido."); listeners.add(fn); return ()=>listeners.delete(fn); },
   status() { return {active,connected:!!stream,repository:cfg.repository,baseUrl:cfg.baseUrl}; }
 });
})(typeof window!=="undefined"?window:globalThis);
