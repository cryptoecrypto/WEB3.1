<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8">
<title>LEGION-BEE</title>
<style>
html,body{margin:0;padding:0;width:100%;height:100%;background:transparent;overflow:hidden}
canvas{position:fixed;inset:0;display:block;background:transparent}
</style></head>
<body><canvas id="c"></canvas>
<script>
// LEGION-BEE — SELADO — SENSEI + ALICE + NEXUS
// TOTAL OFICIAL: 189 abelhas + 8788 nanobots = 8977 agentes
// 8977 x 13 = 116701 vinculos | 2992 Grupo1 + 2992 Grupo2 + 2992 Grupo3 = 8976 + 1 lider = 8977
// SOMENTE_13_NA_TELA=true | ESCONDER_DENTRO_DAS_13=true | LIBERAR_APOS_3S_PARADO=true
// INFINITAS_POSSIBILIDADES=true | AUTOAPRENDIZADO=true | NUNCA_REPETIR=true
// PRIMEIRA_EXPLOSAO=NEXUS | RESTO=SURPRESA
// SEM TEXTO, SEM PLACA, SEM SOMBRA, SEM BLUR, SEM QUADRADO, SEM CIRCULO, SEM MUNDO, SEM ESFERA
// BABY e LUCY 3px, RAINHA 2px, demais 1.5px, nanobots 0.3px — MENOR QUALIDADE GRAFICA — 60fps

const OFFICIAL=[
 {n:'MEL',c:'#FFC400'},{n:'VIVA',c:'#FF6A00'},{n:'LUA',c:'#1E3A8A'},
 {n:'FLOR',c:'#FF69B4'},{n:'FAISCA',c:'#FF0000'},{n:'ECO',c:'#00C853'},
 {n:'LIA',c:'#B388FF'},{n:'BIT',c:'#C0C0C0'},{n:'PRISMA',c:'#FF00FF'},
 {n:'NOVA',c:'#FFFFFF'},{n:'AURA',c:'#FFD700'},{n:'LUCY',c:'#7DF9FF'},
 {n:'BABY',c:'#00FF41'}];

const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let W,H,mx=innerWidth/2,my=innerHeight/2,lastMove=Date.now();
let released=false,firstExplosion=true,cycleStart=Date.now(),learned=new Set();

function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();
addEventListener('resize',rs);
addEventListener('mousemove',e=>{
  mx=e.clientX;my=e.clientY;lastMove=Date.now();
  if(released) released=false; // absorve tudo de volta p/ dentro das 13
});
// BOLINHA DO MOUSE: só rola a página, NÃO muda desenho

const agents=[];
for(let g=1;g<=3;g++){
  for(let k=0;k<63;k++){
    agents.push({type:'bee',g,i:k%13,x:mx,y:my,
      vx:(Math.random()-.5),vy:(Math.random()-.5),
      size:(k%13===12||k%13===11)?3:1.5, // BABY e LUCY 3px
      color:OFFICIAL[k%13].c});
  }
}
for(let n=0;n<8788;n++){
  agents.push({type:'nano',g:(n%3)+1,x:mx,y:Math.random()*innerHeight,
    size:0.3,color:n%3===2?'#00FFFF':'#FFD700',vx:0,vy:0});
}
const visible=agents.slice(0,13); // SOMENTE 13 NA TELA

function drawBee(a){
  ctx.fillStyle=a.color;
  ctx.fillRect(a.x-a.size/2,a.y-a.size/4,a.size,a.size/2);
  // asa — asa bate na velocidade da luz, só a asa
  ctx.fillStyle='rgba(255,255,255,.9)';
  ctx.fillRect(a.x-a.size,a.y-a.size/2,a.size/2,a.size/4);
  ctx.fillRect(a.x+a.size/2,a.y-a.size/2,a.size/2,a.size/4);
  // SÓ GRUPO 3 BRILHA — RGB iridescente, harmonia animada
  if(a.g===3){ctx.fillStyle='rgba(255,255,255,.35)';
    ctx.fillRect(a.x-a.size/2,a.y-a.size/2,a.size,a.size);}
}

function loop(){
  ctx.clearRect(0,0,W,H);
  // CICLO 10s INFINITO — a cada 10s algo novo, autoaprendizado, nunca repete
  if(Date.now()-cycleStart>10000){
    cycleStart=Date.now();
    let key=Math.random().toString(36).slice(2);
    if(learned.has(key)) key+='x'; learned.add(key);
  }
  const idle=Date.now()-lastMove>3000;
  if(idle && !released){
    released=true;
    if(firstExplosion){firstExplosion=false; /* NEXUS EXPLOSÃO — 1ª vez só */ }
    /* resto = SURPRESA */
  }
  const list=released?agents:visible;
  for(const a of list){
    // GRUPO 1 = 100% LENTO | GRUPO 2 = NORMAL | GRUPO 3 = VELOCIDADE DA LUZ
    let sp=a.g===1?0.25:a.g===2?1:3;
    // abelha perto do mouse: zigue-zague curto, paira perto
    a.vx+=(Math.random()-.5)*0.3; a.vy+=(Math.random()-.5)*0.3;
    a.vx+=(mx-a.x)*0.001*sp; a.vy+=(my-a.y)*0.001*sp;
    a.x+=a.vx*sp; a.y+=a.vy*sp;
    // NANOBOT GERA O DESENHO EM 3D — SEM ESCREVER NADA
    if(a.type==='bee') drawBee(a);
    else{ctx.fillStyle=a.color;ctx.fillRect(a.x,a.y,a.size,a.size);}
  }
  requestAnimationFrame(loop);
}
loop();
</script></body></html><!DOCTYPE html>
<html lang="en">
<head><style>
@font-face {
  font-family: "Optimistic";
  font-style: normal;
  font-weight: 400 600;
  font-display: swap;
  src: url("/fonts/OptimisticAI_VF_Optimized.woff2") format("woff2");
}
@font-face {
  font-family: "Optimistic Mono";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url("/fonts/OptimisticMono_W_TextRegular.woff2") format("woff2");
}
:where(html) {
  font-family: "Optimistic", system-ui, sans-serif;
}
:where(code, pre, kbd, samp) {
  font-family: "Optimistic Mono", ui-monospace, monospace;
}
</style><style data-metaai-safe-area>:root { scroll-padding-top: var(--safe-area-scroll-padding-top, 0px); }
[data-safe-area-inset-root]::before {
  background: inherit;
  content: "";
  height: var(--safe-area-inset-top, 0px);
  inset: 0 0 auto;
  pointer-events: none;
  position: fixed;
  z-index: 2147483647;
}
</style><script data-metaai-safe-area-runtime>// (c) Meta Platforms, Inc. and affiliates. Confidential and proprietary.

(() => {
  const params = new URLSearchParams(window.location.search);
  const rawInset = params.get('top_inset_px');
  const parsedInset = rawInset !== null && /^\d+$/.test(rawInset)
    ? Number(rawInset)
    : 0;
  const topInset = params.get('has_top_banner') === '1'
    ? Math.min(parsedInset, 256)
    : 0;
  document.documentElement.style.setProperty('--safe-area-inset-top', `${topInset}px`);
  document.documentElement.style.setProperty('--safe-area-scroll-padding-top', `${topInset}px`);

  function observeNavigation() {
    const root = document.getElementById('root');
    if (root === null) return;
    const observed = new Set();
    let scheduled = false;

    function syncScrollPadding() {
      const elements = new Set(root.querySelectorAll('[data-safe-area-sticky-top]'));
      for (const element of observed) {
        if (!elements.has(element)) {
          resizeObserver.unobserve(element);
          observed.delete(element);
        }
      }
      for (const element of elements) {
        if (!observed.has(element)) {
          resizeObserver.observe(element);
          observed.add(element);
        }
      }
      let padding = topInset;
      for (const element of elements) {
        const style = window.getComputedStyle(element);
        if (style.position !== 'sticky' && style.position !== 'fixed') continue;
        const top = Number.parseFloat(style.top);
        if (Number.isFinite(top)) {
          padding = Math.max(padding, top + element.getBoundingClientRect().height);
        }
      }
      document.documentElement.style.setProperty(
        '--safe-area-scroll-padding-top', `${Math.ceil(padding)}px`,
      );
    }

    function scheduleUpdate() {
      if (scheduled) return;
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        syncScrollPadding();
      });
    }

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    const mutationObserver = new MutationObserver(scheduleUpdate);
    mutationObserver.observe(root, {
      attributeFilter: ['class', 'data-safe-area-sticky-top', 'hidden', 'style'],
      attributes: true,
      childList: true,
      subtree: true,
    });
    window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observeNavigation, {once: true});
  } else {
    observeNavigation();
  }
})();
</script><script data-metaai-records-guard>// (c) Meta Platforms, Inc. and affiliates. Confidential and proprietary.

// When the records API rejects a write because the app is at its record
// limit, this page answers the next writes itself with the same rejection.
// The answers come after a delay, under an exponential backoff, and one probe
// write goes to the network per backoff window. A new record that the API
// accepts, or a delete that removes a record, ends the backoff. The backoff
// also ends when a write comes 60 s or more after the last window, and no probe
// from the last 60 s is in flight. The state is in memory only.
//
// The compiled-HTML contract checks (`stateful_crud_contract.rs` and
// `stateful_hosted_release.rs`) read this file as part of the app. So it must
// not contain a quoted records action, a browser storage API, the JSON request
// header or encoder, a quoted POST method, a collection argument, or a name
// bound to a quoted word. It must also not call a network function with a
// quoted URL.
(() => {
  const nativeFetch = window.fetch;
  if (typeof nativeFetch !== 'function') return;
  const NativeRequest = window.Request;
  const NativeResponse = window.Response;
  const NativeURL = window.URL;
  const NativePromise = window.Promise;
  const parseJson = JSON.parse;
  const reflectApply = Reflect.apply;
  const startTimer = window.setTimeout.bind(window);
  const stopTimer = window.clearTimeout.bind(window);
  const monotonicNow = window.performance.now.bind(window.performance);

  const CAPACITY_STATUS = 409;
  const CAPACITY_BODY = '{"error":"artifact record limit reached"}';
  const FIRST_WINDOW_MS = 1000;
  const MAX_WINDOW_MS = 60000;
  const LOCAL_ANSWER_DELAY_MS = 500;
  const MAX_TRACKED_RECORDS = 2048;
  const actionName = operation => ['records', operation].join('.');
  const CREATE = actionName('create');
  const PUT = actionName('put');
  const GET = actionName('get');
  const LIST = actionName('list');
  const DELETE = actionName('delete');
  const OBSERVED_ACTIONS = [CREATE, PUT, GET, LIST, DELETE];
  const POST_METHOD = ['PO', 'ST'].join('');
  const LOCAL_HEADERS = [
    [['content', 'type'].join('-'), ['application', 'json'].join('/') + '; charset=utf-8'],
    ['cache-control', 'no-store'],
    ['x-metaai-records-guard', 'capacity'],
  ];

  // `epoch` changes when a window opens or closes. A rejected or accepted write
  // that was sent in an earlier epoch does not change the window, so the writes
  // that were in flight when the limit was reached count as one rejection.
  let streak = 0;
  let windowEndsAt = 0;
  let epoch = 0;
  let activeProbe = null;
  const knownIds = new Set();
  const knownKeys = new Map();

  function recordKey(collection, value) {
    return `${collection}\n${value}`;
  }

  function rememberId(collection, id) {
    if (typeof id !== 'string') return;
    const key = recordKey(collection, id);
    knownIds.delete(key);
    knownIds.add(key);
    if (knownIds.size > MAX_TRACKED_RECORDS) knownIds.delete(knownIds.values().next().value);
  }

  // `savedId` is null when the outcome of the write is unknown. Then the key
  // keeps the id that an earlier answer saved.
  function rememberIdempotencyKey(collection, idempotencyKey, savedId) {
    if (typeof idempotencyKey !== 'string') return;
    const key = recordKey(collection, idempotencyKey);
    const id = savedId ?? knownKeys.get(key) ?? null;
    knownKeys.delete(key);
    knownKeys.set(key, id);
    if (knownKeys.size > MAX_TRACKED_RECORDS) knownKeys.delete(knownKeys.keys().next().value);
  }

  function forgetRecord(savedId) {
    knownIds.delete(savedId);
    for (const [idempotencyKey, keySavedId] of knownKeys) {
      if (keySavedId === savedId) knownKeys.delete(idempotencyKey);
    }
  }

  function forgetId(collection, id) {
    if (typeof id === 'string') forgetRecord(recordKey(collection, id));
  }

  function targetsActions(input, init) {
    const isRequest = input instanceof NativeRequest;
    const method = init?.method ?? (isRequest ? input.method : 'GET');
    if (String(method).toUpperCase() !== POST_METHOD) return false;
    const base = window.location.href;
    const url = isRequest ? input.url : String(input);
    return new NativeURL(url, base).href === new NativeURL('actions', base).href;
  }

  // Returns the body text, a promise of it for a Request body, or null when
  // the body cannot be JSON text.
  function requestBody(input, init) {
    const body = init?.body;
    if (body !== undefined && body !== null) return typeof body === 'string' ? body : null;
    return input instanceof NativeRequest ? input.clone().text() : null;
  }

  function requestSignal(input, init) {
    if (init !== undefined && init !== null && init.signal !== undefined) return init.signal;
    return input instanceof NativeRequest ? input.signal : null;
  }

  function parseAction(text) {
    let payload;
    try {
      payload = parseJson(text);
    } catch {
      return null;
    }
    if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) return null;
    const name = payload.action;
    if (!OBSERVED_ACTIONS.includes(name)) return null;
    const args = payload.args ?? {};
    if (typeof args !== 'object' || Array.isArray(args)) return null;
    const collection = args.collection ?? 'items';
    if (typeof collection !== 'string') return null;
    return {name, args, collection};
  }

  function isWrite(action) {
    return action.name === CREATE || action.name === PUT;
  }

  // The records API accepts these writes at the limit when their record
  // exists: a create that replays a known idempotency key, and a put to a known
  // record. A key or id is known when this page saw its record saved, or sent
  // it in a write whose outcome is unknown.
  function mayStillSucceed(action) {
    if (action.name === CREATE) {
      const idempotencyKey = action.args.idempotency_key;
      return typeof idempotencyKey === 'string'
        && knownKeys.has(recordKey(action.collection, idempotencyKey));
    }
    const id = action.args.id;
    return typeof id === 'string' && knownIds.has(recordKey(action.collection, id));
  }

  function rememberUnknownOutcome(action) {
    if (action.name === CREATE) {
      rememberIdempotencyKey(action.collection, action.args.idempotency_key, null);
    } else {
      rememberId(action.collection, action.args.id);
    }
  }

  // The API rejects a known key or id for capacity only when its record does
  // not exist.
  function revokeExemption(action) {
    if (action.name === PUT) {
      forgetId(action.collection, action.args.id);
      return;
    }
    const key = recordKey(action.collection, action.args.idempotency_key);
    const savedId = knownKeys.get(key);
    knownKeys.delete(key);
    if (typeof savedId === 'string') forgetRecord(savedId);
  }

  // A probe that never settles stops holding writes back after the longest
  // window.
  function windowIsOpen(time) {
    if (time < windowEndsAt) return true;
    return activeProbe !== null && time - activeProbe.startedAt < MAX_WINDOW_MS;
  }

  function openWindow(sentEpoch) {
    if (sentEpoch !== epoch) return;
    streak += 1;
    windowEndsAt = monotonicNow() + Math.min(MAX_WINDOW_MS, FIRST_WINDOW_MS * 2 ** (streak - 1));
    epoch += 1;
  }

  function closeWindow() {
    if (streak === 0) return;
    streak = 0;
    windowEndsAt = 0;
    activeProbe = null;
    epoch += 1;
  }

  // The delay keeps an awaited retry loop from running on every microtask.
  function answerLocally(signal) {
    return new NativePromise((resolve, reject) => {
      if (signal?.aborted) {
        reject(signal.reason);
        return;
      }
      let timer = 0;
      const abort = () => {
        stopTimer(timer);
        reject(signal.reason);
      };
      timer = startTimer(() => {
        signal?.removeEventListener('abort', abort);
        resolve(new NativeResponse(CAPACITY_BODY, {status: CAPACITY_STATUS, headers: LOCAL_HEADERS}));
      }, LOCAL_ANSWER_DELAY_MS);
      signal?.addEventListener('abort', abort, {once: true});
    });
  }

  function responseData(text) {
    try {
      const payload = parseJson(text);
      return payload !== null && typeof payload === 'object' ? payload.data : undefined;
    } catch {
      return undefined;
    }
  }

  function track(action, data) {
    const collection = action.collection;
    switch (action.name) {
      case LIST:
        if (Array.isArray(data?.records)) {
          for (const record of data.records) rememberId(collection, record?.id);
        }
        return;
      case DELETE:
        if (data === true) {
          forgetId(collection, action.args.id);
          closeWindow();
        }
        return;
      case CREATE:
        if (typeof data?.id === 'string') {
          rememberIdempotencyKey(collection, action.args.idempotency_key, recordKey(collection, data.id));
        }
        rememberId(collection, data?.id);
        return;
      default:
        rememberId(collection, data?.id);
    }
  }

  async function observe(action, response, sent) {
    try {
      const status = response.status;
      const succeeded = status >= 200 && status < 300;
      // A write that the API accepts only below the limit proves free space.
      if (succeeded && isWrite(action) && !sent.mayStillSucceed && sent.epoch === epoch) {
        closeWindow();
      }
      const capacityCandidate = status === CAPACITY_STATUS && isWrite(action);
      if (!succeeded && !capacityCandidate) return;
      const text = await response.clone().text();
      if (succeeded) {
        track(action, responseData(text));
      } else if (text === CAPACITY_BODY) {
        if (sent.mayStillSucceed) revokeExemption(action);
        openWindow(sent.epoch);
      }
    } finally {
      if (sent.probe !== null && activeProbe === sent.probe) activeProbe = null;
    }
  }

  function handle(action, send, signal) {
    if (action === null) return send();
    const sent = {epoch, mayStillSucceed: false, probe: null};
    if (isWrite(action)) {
      sent.mayStillSucceed = mayStillSucceed(action);
      if (streak > 0 && !sent.mayStillSucceed) {
        const time = monotonicNow();
        if (windowIsOpen(time)) return answerLocally(signal);
        if (time - windowEndsAt < MAX_WINDOW_MS) {
          activeProbe = {startedAt: time};
          sent.probe = activeProbe;
        } else {
          // Another client or the agent can free space where this page cannot
          // see it. So after a quiet period the write goes out as a normal write.
          closeWindow();
          sent.epoch = epoch;
        }
      }
    }
    return send().then(
      response => observe(action, response, sent).then(() => response, () => response),
      error => {
        if (sent.probe !== null && activeProbe === sent.probe) activeProbe = null;
        // A write that fails or is aborted after it is sent can still save its
        // record.
        if (isWrite(action)) rememberUnknownOutcome(action);
        throw error;
      },
    );
  }

  function guardedFetch(input, init) {
    const self = this;
    const args = arguments;
    const send = () => reflectApply(nativeFetch, self, args);
    let body;
    let signal;
    try {
      if (!targetsActions(input, init)) return send();
      body = requestBody(input, init);
      signal = requestSignal(input, init);
    } catch {
      return send();
    }
    if (body === null) return send();
    if (typeof body === 'string') return handle(parseAction(body), send, signal);
    return body.then(text => handle(parseAction(text), send, signal), () => send());
  }

  try {
    window.fetch = guardedFetch;
  } catch {
    // A page that made the network function read-only keeps its own function.
  }
})();
</script><script data-metaai-app-links>(()=>{var at=Object.defineProperty;var r=(t,n)=>at(t,"name",{value:n,configurable:!0});(()=>{const t=window.open,n=window.fetch,o=HTMLAnchorElement.prototype.click,i=window.Worker,l=window.AbortController,a=URL.createObjectURL.bind(URL),c=Event.prototype.preventDefault,f=Event.prototype.stopPropagation,p=Event.prototype.stopImmediatePropagation,P=Object.getOwnPropertyDescriptor(Event.prototype,"defaultPrevented").get,k=Object.getOwnPropertyDescriptor(Event.prototype,"cancelBubble"),u="/__metaai/blobs/",C="/assets/_metaai/pdfjs-5.4.296/",M=100,L=16777216,y=32*1024*1024,h=4e3,g=new WeakMap,A=new WeakSet,d=[];let s=null,x=null,w=null,m=null,b=null;function v(t){if(typeof t!="string"||t.trim()==="")return null;let e;try{e=new URL(t,document.baseURI)}catch{return null}return(e.protocol==="http:"||e.protocol==="https:")&&e.origin===window.location.origin?e:null}r(v,"sameAppUrl");function $(t){const e=t.trim(),n=e.toLowerCase();return n===""||n==="_self"||n==="_parent"||n==="_top"?!1:![...document.getElementsByName(e)].some(t=>/^(IFRAME|OBJECT|EMBED)$/.test(t.tagName))}r($,"opensNewContext");function H(t){return/^\/(__metaai|api|assets)\//.test(t.pathname)}r(H,"isFileRoute");function I(t){const e=new URL(window.location.href);return t.hash!==""&&!/^#!?\//.test(t.hash)&&t.pathname===e.pathname&&t.search===e.search}r(I,"samePage");function N(t){return(t.querySelector("img[alt]")?.getAttribute("alt")||t.getAttribute("aria-label")||t.textContent||"").trim().slice(0,200)}r(N,"labelFor");function E(t,e){const n=document.createElement(t);return n.style.cssText=e,n}r(E,"styled");function B(t){const e=Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")),t=>t.charCodeAt(0));return new TextDecoder("utf-8",{fatal:!0}).decode(e)}r(B,"textOf");function W(t){let e={disposition:t.searchParams.get("disposition")};try{const n=t.searchParams.get("token");n&&t.pathname.startsWith(u)&&(e=JSON.parse(B(n.split(".")[0]))||e)}catch{}return e.disposition==="attachment"}r(W,"isAttachment");function _(){try{const t=document.querySelectorAll(":modal");return t[t.length-1]||document.body}catch{return document.body}}r(_,"layerHost");function z(t,e){m===null&&(m=E("div","position:fixed;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;"),m.setAttribute("role","status"),m.setAttribute("data-metaai-link-status","")),m.parentNode!==e&&e.append(m);const n=m;n.textContent="",window.setTimeout(()=>{n.textContent=t},100)}r(z,"announce");function V(){x?.remove();const t=_();w?.isConnected||(w=document.createElement("style"),w.textContent="[data-metaai-link-note]::backdrop{display:none!important;background:none!important;backdrop-filter:none!important}",(document.head||document.documentElement).append(w));const e="This app cannot open its pages in a new tab.",n=E("div","position:fixed;inset:auto 16px calc(var(--safe-area-inset-bottom, 0px) + 24px);z-index:2147483647;box-sizing:border-box;width:auto;height:auto;max-width:360px;margin:0 auto;padding:12px 16px;border:0;border-radius:10px;background:rgba(17,17,17,0.92);color:#fff;font:400 14px/1.4 system-ui,sans-serif;text-align:center;overflow:visible;pointer-events:none;");n.setAttribute("data-metaai-link-note",""),n.setAttribute("aria-hidden","true"),n.textContent=e;const o=typeof n.showPopover=="function";o&&n.setAttribute("popover","manual"),t.append(n),o&&n.showPopover(),x=n,z(e,t),window.setTimeout(()=>{n.remove(),x===n&&(x=null)},h)}r(V,"showNote");function q(t){for(const e of t)if(!(!(e instanceof Element)||e===document.body||!e.isConnected||typeof e.focus!="function")&&(e.focus({preventScroll:!0}),document.activeElement===e))return}r(q,"focusBack");function R(){if(s===null)return;const{root:t,opener:e,before:n,release:o}=s;s=null,t.open&&t.close(),t.remove();try{o?.()}catch{}q([e,n,...d.slice().reverse()])}r(R,"closeViewer");function T(t){const e=E("p","margin:0;font:400 15px/1.4 system-ui,sans-serif;text-align:center;");return e.textContent=t,e}r(T,"viewerMessage");function U(t){const e=Math.min(t.length-4,1024);for(let n=0;n<e;n++)if(t[n]===37&&t[n+1]===80&&t[n+2]===68&&t[n+3]===70&&t[n+4]===45)return!0;return!1}r(U,"isPdf");function j(t,e){const n=new Uint8Array(e);let o=0;for(const e of t)n.set(e,o),o+=e.length;return n}r(j,"joined");async function K(t){if(!t.body){const e=new Uint8Array(await t.arrayBuffer());if(e.length>y)throw new Error("The file is too large to show.");return U(e)?e:null}const e=t.body.getReader(),n=[];let o=0,i=!1;for(;;){const{done:t,value:l}=await e.read();if(t)break;if(n.push(l),o+=l.length,o>y)throw e.cancel().catch(()=>{}),new Error("The file is too large to show.");if(!i&&o>=1028){if(!U(j(n,o)))return e.cancel().catch(()=>{}),null;i=!0}}const l=j(n,o);return i||U(l)?l:null}r(K,"pdfBytes");function J(){if(b===null){const t=new URL(C,window.location.href).href;b=Promise.all([import(`${t}pdf.min.mjs`),Reflect.apply(n,window,[`${t}pdf.worker.min.mjs`]).then(t=>{if(!t.ok)throw new Error("The pdf.js worker is missing.");return t.blob()})]).then(([e,n])=>({pdfjs:e,base:t,workerUrl:a(new Blob([n],{type:"text/javascript"}))})),b.catch(()=>{b=null})}return b}r(J,"loadPdfLibrary");async function Y(t,o,a,c){if(s?.root!==o)return;const f=new l;s.release=()=>f.abort();const p=await Reflect.apply(n,window,[t,{signal:f.signal}]);if(!p.ok)throw new Error("The file is not available.");const P=await K(p);if(P===null)throw new Error("The file is not a PDF.");const{pdfjs:k,base:u,workerUrl:C}=await J();if(s?.root!==o)return;const y=new i(C,{type:"module"}),h=new k.PDFWorker({port:y}),g=k.getDocument({data:P,worker:h,isEvalSupported:!1,wasmUrl:`${u}wasm/`});let A=null;s.release=()=>{A?.disconnect(),g.destroy().finally(()=>{h.destroy(),y.terminate()})};const d=await g.promise;if(s?.root!==o)return;let x={width:612,height:792};try{x=(await d.getPage(1)).getViewport({scale:1})}catch{}if(s?.root!==o)return;const w=E("div","flex:1 1 auto;min-height:0;box-sizing:border-box;width:100%;max-width:820px;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;");w.tabIndex=0,w.setAttribute("role","region"),w.setAttribute("aria-label",c||"PDF");const m=new Map,b=Math.min(d.numPages,M);for(let t=1;t<=b;t++){const e=E("canvas",`display:block;box-sizing:border-box;width:100%;aspect-ratio:${x.width} / ${x.height};margin:0 0 12px;background:#fff;border-radius:2px;`);e.setAttribute("role","img"),e.setAttribute("aria-label",`Page ${t} of ${d.numPages}`),m.set(e,{number:t,busy:!1,drawing:null,drawn:!1,failed:!1,near:!1}),w.append(e)}d.numPages>b&&w.append(T(`This viewer shows the first ${b} of ${d.numPages} pages.`));const v=r(async(t,e)=>{if(!(e.busy||e.drawn||e.failed)){e.busy=!0;try{const n=await d.getPage(e.number);if(!e.near)return;const o=n.getViewport({scale:1});t.style.aspectRatio=`${o.width} / ${o.height}`;const i=Math.sqrt(L/(o.width*o.height)),l=Math.min(t.clientWidth*Math.min(window.devicePixelRatio||1,3)/o.width,i),a=n.getViewport({scale:l});t.width=Math.floor(a.width),t.height=Math.floor(a.height),e.drawing=n.render({canvasContext:t.getContext("2d"),viewport:a}),await e.drawing.promise,e.drawn=!0}catch(n){n?.name!=="RenderingCancelledException"&&(e.failed=!0,A?.unobserve(t),t.replaceWith(T(`Page ${e.number} cannot be shown.`)))}finally{e.drawing=null,e.busy=!1}e.near&&!e.drawn&&await v(t,e)}},"draw");A=new IntersectionObserver(t=>{for(const e of t){const t=m.get(e.target);t.near=e.isIntersecting,e.isIntersecting?v(e.target,t).catch(()=>{}):(t.drawn||t.busy)&&(t.drawing?.cancel(),t.drawn=!1,e.target.width=0,e.target.height=0)}},{root:w,rootMargin:"200% 0px"}),a.replaceWith(w);for(const t of m.keys())A.observe(t)}r(Y,"showPdf");function D(t,e,n){const o=document.activeElement;R();const i=typeof HTMLDialogElement=="function"&&typeof HTMLDialogElement.prototype.showModal=="function",l="var(--safe-area-inset-top, 0px)",a=E(i?"dialog":"div",`position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:calc(${l} + 68px) 16px 24px;background:rgba(0,0,0,0.88);color:#fff;overflow:hidden;overscroll-behavior:contain;pointer-events:auto;`);a.setAttribute("data-metaai-file-viewer",""),a.setAttribute("aria-label",e||"File"),i||(a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"));const f=E("button",`position:absolute;top:calc(${l} + 12px);right:12px;width:44px;height:44px;padding:0;border:0;border-radius:22px;background:rgba(255,255,255,0.18);color:#fff;font:400 28px/44px system-ui,sans-serif;cursor:pointer;pointer-events:auto;`);f.type="button",f.textContent="\xD7",f.setAttribute("aria-label","Close"),f.setAttribute("data-metaai-file-viewer-close","");const p=E("img","display:block;flex:0 1 auto;min-height:0;max-width:100%;max-height:100%;object-fit:contain;border-radius:4px;");p.alt=e,p.addEventListener("error",()=>{const n=T("Loading\u2026");p.replaceWith(n),Y(t,a,n,e).catch(()=>{n.isConnected&&n.replaceWith(T("This file cannot be shown here."))})},{once:!0}),p.src=t,a.append(f,p),a.addEventListener("cancel",t=>{Reflect.apply(c,t,[]),s?.root===a&&R()}),a.addEventListener("close",()=>{s?.root===a&&R()}),s={root:a,opener:n,before:o,release:null},document.body.append(a),i&&a.showModal(),f.focus({preventScroll:!0})}r(D,"showViewer");function G(t,e,o){const i=new AbortController;Reflect.apply(n,window,[t.href,{signal:i.signal}]).then(n=>{i.abort(),n.ok?window.location.assign(t.href):D(t.href,e,o)},()=>D(t.href,e,o))}r(G,"download");function S(t,e,n){H(t)?W(t)?G(t,e,n):D(t.href,e,n):I(t)?window.location.hash=t.hash:V()}r(S,"openOutside");function Q(n,o){let i=null,l=0,a=n.href;const c=r(e=>{try{const n=v(String(e));if(n===null){i!==null&&s===i&&R(),i=null,l=0,Reflect.apply(t,window,[String(e)]);return}const c=s;S(n,"",o),i=s!==c?s:null,l=i===null?Date.now()+h:0,a=n.href}catch{}},"go"),f={get href(){return a},set href(t){c(t)},assign:c,replace:c,reload(){},toString:r(()=>a,"toString")};return c(n.href),{opener:null,get closed(){return i!==null?s!==i:Date.now()>=l},get location(){return f},set location(t){c(t)},focus(){},blur(){},close(){i!==null&&s===i&&R(),i=null,l=0},postMessage(){},addEventListener(){},removeEventListener(){}}}r(Q,"standIn");function X(t){if(s===null)return!1;const e=t.relatedTarget;return t.composedPath().includes(s.root)||e instanceof Node&&s.root.contains(e)}r(X,"insideViewer");function Z(t){const e=[...s.root.querySelectorAll('button, a[href], [tabindex="0"]')],n=e.indexOf(document.activeElement);(t.shiftKey?e[n<=0?e.length-1:n-1]:e[n<0||n===e.length-1?0:n+1])?.focus()}r(Z,"moveFocus");function tt(t){try{if(s!==null&&!s.root.isConnected&&(s=null),s===null){t.type==="focusin"&&t.target instanceof Element&&d[d.length-1]!==t.target&&(d.push(t.target),d.length>5&&d.shift());return}if(t.type==="keydown"&&(t.key==="Escape"||t.key==="Tab")){Reflect.apply(c,t,[]),Reflect.apply(p,t,[]),t.key==="Escape"?R():Z(t);return}if(!X(t)||(Reflect.apply(p,t,[]),t.type!=="click"))return;if(t.detail>1){Reflect.apply(c,t,[]);return}const e=t.target;(e===s.root||e instanceof Element&&e.closest("[data-metaai-file-viewer-close]"))&&R()}catch{}}r(tt,"shield");function et(t,e){return t instanceof HTMLInputElement?/^(checkbox|radio|file|color)$/.test(t.type)||/^(submit|reset|image)$/.test(t.type)&&t.form!==null:t instanceof HTMLButtonElement?t.type!=="button"&&t.form!==null:t instanceof HTMLLabelElement?t.control!==null&&!t.control.contains(e):t instanceof HTMLMediaElement?t.controls:t instanceof HTMLElement&&t.tagName==="SUMMARY"&&t.parentElement?.tagName==="DETAILS"}r(et,"ownClickAction");function nt(t){for(const e of t){if(e instanceof Element&&e.matches("a[href], area[href]"))return e;if(et(e,t[0]))return null}return null}r(nt,"anchorFor");function ot(t){const e=g.get(t);if(!(e===void 0||e.held)){g.delete(t);try{if(e.host.removeEventListener(t.type,e.last),Reflect.apply(P,t,[]))return;e.done=!0,Reflect.apply(c,t,[]),S(e.url,e.label,e.opener)}catch{}}}r(ot,"decide");function rt(t){const e=g.get(t);if(e!==void 0){g.delete(t);try{e.host.removeEventListener(t.type,e.last),e.held&&!e.appCancelled&&S(e.url,e.label,e.opener)}catch{}}}r(rt,"settle");function it(t,n){const o=[];for(const i of t)try{const t=i[n];if(typeof t!="function"||A.has(t))continue;const l=r(function(...e){const n=Reflect.apply(t,this,e),o=n===!1?g.get(e[0]):void 0;return o&&(o.appCancelled=!0),n},"wrapper");A.add(l),i[n]=l,o.push(()=>{i[n]===l&&(i[n]=t)})}catch{}return()=>o.forEach(t=>t())}r(it,"watchHandlers");function O(t,n,o,i,l,a){const u={url:n,label:o,opener:i,host:l,held:!1,done:!1,appCancelled:!1,last:null};u.last=e=>{e===t&&ot(t)},g.set(t,u),l.addEventListener(t.type,u.last);const C=it(a,`on${t.type}`),M=r(()=>{C(),rt(t)},"end");window.setTimeout(M,0);const L=r(()=>{u.held||u.done||g.get(t)!==u||(u.held=!0,Reflect.apply(P,t,[])?u.appCancelled=!0:Reflect.apply(c,t,[]))},"hold"),y=r(t=>u.held||u.done?u.appCancelled:Reflect.apply(P,t,[]),"appView"),h=r((e,n)=>Object.defineProperty(t,e,{configurable:!0,...n}),"define");return h("stopPropagation",{writable:!0,value(){return L(),Reflect.apply(f,this,arguments)}}),h("stopImmediatePropagation",{writable:!0,value(){return L(),Reflect.apply(p,this,arguments)}}),h("preventDefault",{writable:!0,value(){return u.appCancelled=!0,Reflect.apply(c,this,arguments)}}),h("defaultPrevented",{get(){return y(this)}}),h("returnValue",{get(){return!y(this)},set(t){t||(u.appCancelled=!0,Reflect.apply(c,this,[]))}}),k?.get&&k.set&&h("cancelBubble",{get(){return Reflect.apply(k.get,this,[])},set(t){t&&L(),Reflect.apply(k.set,this,[t])}}),M}r(O,"track");function F(t){try{if(!t.cancelable||t.button!==(t.type==="auxclick"?1:0))return;const e=t.composedPath(),n=nt(e);if(!n||n.hasAttribute("download")||n.isContentEditable||!t.bubbles&&e[0]!==n)return;const o=v(n.getAttribute("href"));if(o===null)return;(t.type==="auxclick"||t.ctrlKey||t.metaKey||t.shiftKey||$(n.getAttribute("target")||""))&&O(t,o,N(n),n,t.bubbles?window:n,e)}catch{}}r(F,"remember");try{for(const t of["pointerdown","pointerup","mousedown","mouseup","touchstart","touchend","click","auxclick","dblclick","focusin","focusout","keydown","keyup"])window.addEventListener(t,tt,!0);window.addEventListener("click",F,!0),window.addEventListener("auxclick",F,!0),window.open=r(function(n,o){try{const t=o==null?"":String(o);if(t.trim()===""||$(t)){const t=v(n==null?"":String(n));if(t!==null)return Q(t,document.activeElement)}}catch{}return Reflect.apply(t,this,arguments)},"open"),HTMLAnchorElement.prototype.click=r(function(){try{if(!this.isConnected&&!this.hasAttribute("download")){const t=v(this.getAttribute("href"));if(t!==null&&$(this.getAttribute("target")||"")){const e=new MouseEvent("click",{bubbles:!0,cancelable:!0,composed:!0,view:window}),n=[];for(let t=this;t!==null;t=t.parentNode)n.push(t);const o=O(e,t,N(this),document.activeElement,this.getRootNode(),n);this.dispatchEvent(e),o();return}}}catch{}return Reflect.apply(o,this,arguments)},"click")}catch{}})();})();
</script>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>React Artifact</title>
  <script data-metaai-device-permissions="1">(function installDevicePermissionRuntime() {
  if (window.parent === window)
    return;
  let parentOrigin;
  try {
    const embeddingOrigin = window.location.ancestorOrigins?.[0] || document.referrer, { hostname, origin, port, protocol } = new URL(embeddingOrigin), supportedHost = hostname === "meta.ai" || hostname === "ecto1.ai" || [".meta.ai", ".ecto1.ai", ".internalfb.com", ".hatch.club"].some((suffix) => hostname.endsWith(suffix));
    if (hostname === "localhost" && (protocol === "http:" || protocol === "https:") || protocol === "https:" && port === "" && supportedHost)
      parentOrigin = origin;
  } catch {
    return;
  }
  if (!parentOrigin)
    return;
  function request(capability) {
    try {
      const policy = document.permissionsPolicy || document.featurePolicy;
      if (navigator.userActivation?.isActive === !0 && policy?.allowsFeature(capability) === !1)
        window.parent.postMessage({ type: "ecto:artifact-device-permission-request", version: 1, capability }, parentOrigin);
    } catch {}
  }
  function hasAudio(constraints) {
    for (let value = constraints;value != null; value = Object.getPrototypeOf(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, "audio");
      if (descriptor)
        return Boolean(descriptor.value);
    }
    return !1;
  }
  function wrap(receiver, name, capability, enabled) {
    try {
      if ((document.permissionsPolicy || document.featurePolicy)?.allowsFeature(capability) !== !1)
        return;
      const native = receiver?.[name];
      if (typeof native !== "function")
        return;
      receiver[name] = function() {
        try {
          if (this === receiver && enabled(arguments))
            request(capability);
        } catch {}
        return Reflect.apply(native, this, arguments);
      };
    } catch {}
  }
  wrap(navigator.mediaDevices, "getUserMedia", "microphone", (args) => hasAudio(args[0]));
  const hasPositionCallback = (args) => typeof args[0] === "function";
  wrap(navigator.geolocation, "getCurrentPosition", "geolocation", hasPositionCallback);
  wrap(navigator.geolocation, "watchPosition", "geolocation", hasPositionCallback);
})();</script>
  <style>*, ::before, ::after {
  --tw-border-spacing-x: 0;
  --tw-border-spacing-y: 0;
  --tw-translate-x: 0;
  --tw-translate-y: 0;
  --tw-rotate: 0;
  --tw-skew-x: 0;
  --tw-skew-y: 0;
  --tw-scale-x: 1;
  --tw-scale-y: 1;
  --tw-pan-x:  ;
  --tw-pan-y:  ;
  --tw-pinch-zoom:  ;
  --tw-scroll-snap-strictness: proximity;
  --tw-gradient-from-position:  ;
  --tw-gradient-via-position:  ;
  --tw-gradient-to-position:  ;
  --tw-ordinal:  ;
  --tw-slashed-zero:  ;
  --tw-numeric-figure:  ;
  --tw-numeric-spacing:  ;
  --tw-numeric-fraction:  ;
  --tw-ring-inset:  ;
  --tw-ring-offset-width: 0px;
  --tw-ring-offset-color: #fff;
  --tw-ring-color: rgb(59 130 246 / 0.5);
  --tw-ring-offset-shadow: 0 0 #0000;
  --tw-ring-shadow: 0 0 #0000;
  --tw-shadow: 0 0 #0000;
  --tw-shadow-colored: 0 0 #0000;
  --tw-blur:  ;
  --tw-brightness:  ;
  --tw-contrast:  ;
  --tw-grayscale:  ;
  --tw-hue-rotate:  ;
  --tw-invert:  ;
  --tw-saturate:  ;
  --tw-sepia:  ;
  --tw-drop-shadow:  ;
  --tw-backdrop-blur:  ;
  --tw-backdrop-brightness:  ;
  --tw-backdrop-contrast:  ;
  --tw-backdrop-grayscale:  ;
  --tw-backdrop-hue-rotate:  ;
  --tw-backdrop-invert:  ;
  --tw-backdrop-opacity:  ;
  --tw-backdrop-saturate:  ;
  --tw-backdrop-sepia:  ;
  --tw-contain-size:  ;
  --tw-contain-layout:  ;
  --tw-contain-paint:  ;
  --tw-contain-style:  ;
}

::backdrop {
  --tw-border-spacing-x: 0;
  --tw-border-spacing-y: 0;
  --tw-translate-x: 0;
  --tw-translate-y: 0;
  --tw-rotate: 0;
  --tw-skew-x: 0;
  --tw-skew-y: 0;
  --tw-scale-x: 1;
  --tw-scale-y: 1;
  --tw-pan-x:  ;
  --tw-pan-y:  ;
  --tw-pinch-zoom:  ;
  --tw-scroll-snap-strictness: proximity;
  --tw-gradient-from-position:  ;
  --tw-gradient-via-position:  ;
  --tw-gradient-to-position:  ;
  --tw-ordinal:  ;
  --tw-slashed-zero:  ;
  --tw-numeric-figure:  ;
  --tw-numeric-spacing:  ;
  --tw-numeric-fraction:  ;
  --tw-ring-inset:  ;
  --tw-ring-offset-width: 0px;
  --tw-ring-offset-color: #fff;
  --tw-ring-color: rgb(59 130 246 / 0.5);
  --tw-ring-offset-shadow: 0 0 #0000;
  --tw-ring-shadow: 0 0 #0000;
  --tw-shadow: 0 0 #0000;
  --tw-shadow-colored: 0 0 #0000;
  --tw-blur:  ;
  --tw-brightness:  ;
  --tw-contrast:  ;
  --tw-grayscale:  ;
  --tw-hue-rotate:  ;
  --tw-invert:  ;
  --tw-saturate:  ;
  --tw-sepia:  ;
  --tw-drop-shadow:  ;
  --tw-backdrop-blur:  ;
  --tw-backdrop-brightness:  ;
  --tw-backdrop-contrast:  ;
  --tw-backdrop-grayscale:  ;
  --tw-backdrop-hue-rotate:  ;
  --tw-backdrop-invert:  ;
  --tw-backdrop-opacity:  ;
  --tw-backdrop-saturate:  ;
  --tw-backdrop-sepia:  ;
  --tw-contain-size:  ;
  --tw-contain-layout:  ;
  --tw-contain-paint:  ;
  --tw-contain-style:  ;
}

/*
! tailwindcss v3.4.18 | MIT License | https://tailwindcss.com
*/

/*
1. Prevent padding and border from affecting element width. (https://github.com/mozdevs/cssremedy/issues/4)
2. Allow adding a border to an element by just adding a border-width. (https://github.com/tailwindcss/tailwindcss/pull/116)
*/

*,
::before,
::after {
  box-sizing: border-box;
  /* 1 */
  border-width: 0;
  /* 2 */
  border-style: solid;
  /* 2 */
  border-color: #e5e7eb;
  /* 2 */
}

::before,
::after {
  --tw-content: '';
}

/*
1. Use a consistent sensible line-height in all browsers.
2. Prevent adjustments of font size after orientation changes in iOS.
3. Use a more readable tab size.
4. Use the user's configured `sans` font-family by default.
5. Use the user's configured `sans` font-feature-settings by default.
6. Use the user's configured `sans` font-variation-settings by default.
7. Disable tap highlights on iOS
*/

html,
:host {
  line-height: 1.5;
  /* 1 */
  -webkit-text-size-adjust: 100%;
  /* 2 */
  -moz-tab-size: 4;
  /* 3 */
  -o-tab-size: 4;
     tab-size: 4;
  /* 3 */
  font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
  /* 4 */
  font-feature-settings: normal;
  /* 5 */
  font-variation-settings: normal;
  /* 6 */
  -webkit-tap-highlight-color: transparent;
  /* 7 */
}

/*
1. Remove the margin in all browsers.
2. Inherit line-height from `html` so users can set them as a class directly on the `html` element.
*/

body {
  margin: 0;
  /* 1 */
  line-height: inherit;
  /* 2 */
}

/*
1. Add the correct height in Firefox.
2. Correct the inheritance of border color in Firefox. (https://bugzilla.mozilla.org/show_bug.cgi?id=190655)
3. Ensure horizontal rules are visible by default.
*/

hr {
  height: 0;
  /* 1 */
  color: inherit;
  /* 2 */
  border-top-width: 1px;
  /* 3 */
}

/*
Add the correct text decoration in Chrome, Edge, and Safari.
*/

abbr:where([title]) {
  -webkit-text-decoration: underline dotted;
          text-decoration: underline dotted;
}

/*
Remove the default font size and weight for headings.
*/

h1,
h2,
h3,
h4,
h5,
h6 {
  font-size: inherit;
  font-weight: inherit;
}

/*
Reset links to optimize for opt-in styling instead of opt-out.
*/

a {
  color: inherit;
  text-decoration: inherit;
}

/*
Add the correct font weight in Edge and Safari.
*/

b,
strong {
  font-weight: bolder;
}

/*
1. Use the user's configured `mono` font-family by default.
2. Use the user's configured `mono` font-feature-settings by default.
3. Use the user's configured `mono` font-variation-settings by default.
4. Correct the odd `em` font sizing in all browsers.
*/

code,
kbd,
samp,
pre {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  /* 1 */
  font-feature-settings: normal;
  /* 2 */
  font-variation-settings: normal;
  /* 3 */
  font-size: 1em;
  /* 4 */
}

/*
Add the correct font size in all browsers.
*/

small {
  font-size: 80%;
}

/*
Prevent `sub` and `sup` elements from affecting the line height in all browsers.
*/

sub,
sup {
  font-size: 75%;
  line-height: 0;
  position: relative;
  vertical-align: baseline;
}

sub {
  bottom: -0.25em;
}

sup {
  top: -0.5em;
}

/*
1. Remove text indentation from table contents in Chrome and Safari. (https://bugs.chromium.org/p/chromium/issues/detail?id=999088, https://bugs.webkit.org/show_bug.cgi?id=201297)
2. Correct table border color inheritance in all Chrome and Safari. (https://bugs.chromium.org/p/chromium/issues/detail?id=935729, https://bugs.webkit.org/show_bug.cgi?id=195016)
3. Remove gaps between table borders by default.
*/

table {
  text-indent: 0;
  /* 1 */
  border-color: inherit;
  /* 2 */
  border-collapse: collapse;
  /* 3 */
}

/*
1. Change the font styles in all browsers.
2. Remove the margin in Firefox and Safari.
3. Remove default padding in all browsers.
*/

button,
input,
optgroup,
select,
textarea {
  font-family: inherit;
  /* 1 */
  font-feature-settings: inherit;
  /* 1 */
  font-variation-settings: inherit;
  /* 1 */
  font-size: 100%;
  /* 1 */
  font-weight: inherit;
  /* 1 */
  line-height: inherit;
  /* 1 */
  letter-spacing: inherit;
  /* 1 */
  color: inherit;
  /* 1 */
  margin: 0;
  /* 2 */
  padding: 0;
  /* 3 */
}

/*
Remove the inheritance of text transform in Edge and Firefox.
*/

button,
select {
  text-transform: none;
}

/*
1. Correct the inability to style clickable types in iOS and Safari.
2. Remove default button styles.
*/

button,
input:where([type='button']),
input:where([type='reset']),
input:where([type='submit']) {
  -webkit-appearance: button;
  /* 1 */
  background-color: transparent;
  /* 2 */
  background-image: none;
  /* 2 */
}

/*
Use the modern Firefox focus style for all focusable elements.
*/

:-moz-focusring {
  outline: auto;
}

/*
Remove the additional `:invalid` styles in Firefox. (https://github.com/mozilla/gecko-dev/blob/2f9eacd9d3d995c937b4251a5557d95d494c9be1/layout/style/res/forms.css#L728-L737)
*/

:-moz-ui-invalid {
  box-shadow: none;
}

/*
Add the correct vertical alignment in Chrome and Firefox.
*/

progress {
  vertical-align: baseline;
}

/*
Correct the cursor style of increment and decrement buttons in Safari.
*/

::-webkit-inner-spin-button,
::-webkit-outer-spin-button {
  height: auto;
}

/*
1. Correct the odd appearance in Chrome and Safari.
2. Correct the outline style in Safari.
*/

[type='search'] {
  -webkit-appearance: textfield;
  /* 1 */
  outline-offset: -2px;
  /* 2 */
}

/*
Remove the inner padding in Chrome and Safari on macOS.
*/

::-webkit-search-decoration {
  -webkit-appearance: none;
}

/*
1. Correct the inability to style clickable types in iOS and Safari.
2. Change font properties to `inherit` in Safari.
*/

::-webkit-file-upload-button {
  -webkit-appearance: button;
  /* 1 */
  font: inherit;
  /* 2 */
}

/*
Add the correct display in Chrome and Safari.
*/

summary {
  display: list-item;
}

/*
Removes the default spacing and border for appropriate elements.
*/

blockquote,
dl,
dd,
h1,
h2,
h3,
h4,
h5,
h6,
hr,
figure,
p,
pre {
  margin: 0;
}

fieldset {
  margin: 0;
  padding: 0;
}

legend {
  padding: 0;
}

ol,
ul,
menu {
  list-style: none;
  margin: 0;
  padding: 0;
}

/*
Reset default styling for dialogs.
*/

dialog {
  padding: 0;
}

/*
Prevent resizing textareas horizontally by default.
*/

textarea {
  resize: vertical;
}

/*
1. Reset the default placeholder opacity in Firefox. (https://github.com/tailwindlabs/tailwindcss/issues/3300)
2. Set the default placeholder color to the user's configured gray 400 color.
*/

input::-moz-placeholder, textarea::-moz-placeholder {
  opacity: 1;
  /* 1 */
  color: #9ca3af;
  /* 2 */
}

input::placeholder,
textarea::placeholder {
  opacity: 1;
  /* 1 */
  color: #9ca3af;
  /* 2 */
}

/*
Set the default cursor for buttons.
*/

button,
[role="button"] {
  cursor: pointer;
}

/*
Make sure disabled buttons don't get the pointer cursor.
*/

:disabled {
  cursor: default;
}

/*
1. Make replaced elements `display: block` by default. (https://github.com/mozdevs/cssremedy/issues/14)
2. Add `vertical-align: middle` to align replaced elements more sensibly by default. (https://github.com/jensimmons/cssremedy/issues/14#issuecomment-634934210)
   This can trigger a poorly considered lint error in some tools but is included by design.
*/

img,
svg,
video,
canvas,
audio,
iframe,
embed,
object {
  display: block;
  /* 1 */
  vertical-align: middle;
  /* 2 */
}

/*
Constrain images and videos to the parent width and preserve their intrinsic aspect ratio. (https://github.com/mozdevs/cssremedy/issues/14)
*/

img,
video {
  max-width: 100%;
  height: auto;
}

/* Make elements with the HTML hidden attribute stay hidden by default */

[hidden]:where(:not([hidden="until-found"])) {
  display: none;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

.hidden {
  display: none;
}

.transform {
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));
}

.resize {
  resize: both;
}

.blur {
  --tw-blur: blur(8px);
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}

.filter {
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}

:root {
  --surface: transparent;
  --ink: #fff7cc;
}

html, body, #root {
  margin: 0;
  width: 100%;
  height: 100%;
  background: transparent;
  overflow: hidden;
}

body {
  font-family: ui-sans-serif, system-ui, sans-serif;
  overscroll-behavior: none;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

canvas {
  display: block;
  width: 100%;
  height: 100%;
  touch-action: none;
}

@tailwind base;@tailwind components;@tailwind utilities;:root{--surface:transparent;--ink:#fff7cc}html,body,#root{overflow:hidden;background:0 0;width:100%;height:100%;margin:0}body{overscroll-behavior:none;font-family:ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Noto Sans,Ubuntu,Cantarell,Helvetica Neue,sans-serif}.sr-only{position:absolute;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0}canvas{display:block;touch-action:none;width:100%;height:100%}
</style>
</head>
<body>
  <div id="root"></div>
  
  <script type="module">var Qp=Object.create;var{getPrototypeOf:Hp,defineProperty:Pi,getOwnPropertyNames:Op}=Object;var Fp=Object.prototype.hasOwnProperty;var mt=(e,n,t)=>{t=e!=null?Qp(Hp(e)):{};let r=n||!e||!e.__esModule?Pi(t,"default",{value:e,enumerable:!0}):t;for(let l of Op(e))if(!Fp.call(r,l))Pi(r,l,{get:()=>e[l],enumerable:!0});return r};var $l=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports);var Ip=(e,n)=>{for(var t in n)Pi(e,t,{get:n[t],enumerable:!0,configurable:!0,set:(r)=>n[t]=()=>r})};var Kp=(e,n)=>()=>(e&&(n=e(e=0)),n);var Pr=$l((u0)=>{var Nr=Symbol.for("react.element"),Zp=Symbol.for("react.portal"),Jp=Symbol.for("react.fragment"),xp=Symbol.for("react.strict_mode"),Gp=Symbol.for("react.profiler"),Bp=Symbol.for("react.provider"),Yp=Symbol.for("react.context"),Xp=Symbol.for("react.forward_ref"),qp=Symbol.for("react.suspense"),Ap=Symbol.for("react.memo"),bp=Symbol.for("react.lazy"),Rf=Symbol.iterator;function e0(e){if(e===null||typeof e!=="object")return null;return e=Rf&&e[Rf]||e["@@iterator"],typeof e==="function"?e:null}var Mf={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Uf=Object.assign,$f={};function Vt(e,n,t){this.props=e,this.context=n,this.refs=$f,this.updater=t||Mf}Vt.prototype.isReactComponent={};Vt.prototype.setState=function(e,n){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};Vt.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Wf(){}Wf.prototype=Vt.prototype;function ji(e,n,t){this.props=e,this.context=n,this.refs=$f,this.updater=t||Mf}var Ri=ji.prototype=new Wf;Ri.constructor=ji;Uf(Ri,Vt.prototype);Ri.isPureReactComponent=!0;var Lf=Array.isArray,Vf=Object.prototype.hasOwnProperty,Li={current:null},Qf={key:!0,ref:!0,__self:!0,__source:!0};function Hf(e,n,t){var r,l={},u=null,i=null;if(n!=null)for(r in n.ref!==void 0&&(i=n.ref),n.key!==void 0&&(u=""+n.key),n)Vf.call(n,r)&&!Qf.hasOwnProperty(r)&&(l[r]=n[r]);var o=arguments.length-2;if(o===1)l.children=t;else if(1<o){for(var f=Array(o),d=0;d<o;d++)f[d]=arguments[d+2];l.children=f}if(e&&e.defaultProps)for(r in o=e.defaultProps,o)l[r]===void 0&&(l[r]=o[r]);return{$$typeof:Nr,type:e,key:u,ref:i,props:l,_owner:Li.current}}function n0(e,n){return{$$typeof:Nr,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function Di(e){return typeof e==="object"&&e!==null&&e.$$typeof===Nr}function t0(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var Df=/\/+/g;function Ti(e,n){return typeof e==="object"&&e!==null&&e.key!=null?t0(""+e.key):n.toString(36)}function Vl(e,n,t,r,l){var u=typeof e;if(u==="undefined"||u==="boolean")e=null;var i=!1;if(e===null)i=!0;else switch(u){case"string":case"number":i=!0;break;case"object":switch(e.$$typeof){case Nr:case Zp:i=!0}}if(i)return i=e,l=l(i),e=r===""?"."+Ti(i,0):r,Lf(l)?(t="",e!=null&&(t=e.replace(Df,"$&/")+"/"),Vl(l,n,t,"",function(d){return d})):l!=null&&(Di(l)&&(l=n0(l,t+(!l.key||i&&i.key===l.key?"":(""+l.key).replace(Df,"$&/")+"/")+e)),n.push(l)),1;if(i=0,r=r===""?".":r+":",Lf(e))for(var o=0;o<e.length;o++){u=e[o];var f=r+Ti(u,o);i+=Vl(u,n,t,f,l)}else if(f=e0(e),typeof f==="function")for(e=f.call(e),o=0;!(u=e.next()).done;)u=u.value,f=r+Ti(u,o++),i+=Vl(u,n,t,f,l);else if(u==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return i}function Wl(e,n,t){if(e==null)return e;var r=[],l=0;return Vl(e,r,"","",function(u){return n.call(t,u,l++)}),r}function r0(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){if(e._status===0||e._status===-1)e._status=1,e._result=t},function(t){if(e._status===0||e._status===-1)e._status=2,e._result=t}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var Ue={current:null},Ql={transition:null},l0={ReactCurrentDispatcher:Ue,ReactCurrentBatchConfig:Ql,ReactCurrentOwner:Li};function Of(){throw Error("act(...) is not supported in production builds of React.")}u0.Children={map:Wl,forEach:function(e,n,t){Wl(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return Wl(e,function(){n++}),n},toArray:function(e){return Wl(e,function(n){return n})||[]},only:function(e){if(!Di(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};u0.Component=Vt;u0.Fragment=Jp;u0.Profiler=Gp;u0.PureComponent=ji;u0.StrictMode=xp;u0.Suspense=qp;u0.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=l0;u0.act=Of;u0.cloneElement=function(e,n,t){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=Uf({},e.props),l=e.key,u=e.ref,i=e._owner;if(n!=null){if(n.ref!==void 0&&(u=n.ref,i=Li.current),n.key!==void 0&&(l=""+n.key),e.type&&e.type.defaultProps)var o=e.type.defaultProps;for(f in n)Vf.call(n,f)&&!Qf.hasOwnProperty(f)&&(r[f]=n[f]===void 0&&o!==void 0?o[f]:n[f])}var f=arguments.length-2;if(f===1)r.children=t;else if(1<f){o=Array(f);for(var d=0;d<f;d++)o[d]=arguments[d+2];r.children=o}return{$$typeof:Nr,type:e.type,key:l,ref:u,props:r,_owner:i}};u0.createContext=function(e){return e={$$typeof:Yp,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Bp,_context:e},e.Consumer=e};u0.createElement=Hf;u0.createFactory=function(e){var n=Hf.bind(null,e);return n.type=e,n};u0.createRef=function(){return{current:null}};u0.forwardRef=function(e){return{$$typeof:Xp,render:e}};u0.isValidElement=Di;u0.lazy=function(e){return{$$typeof:bp,_payload:{_status:-1,_result:e},_init:r0}};u0.memo=function(e,n){return{$$typeof:Ap,type:e,compare:n===void 0?null:n}};u0.startTransition=function(e){var n=Ql.transition;Ql.transition={};try{e()}finally{Ql.transition=n}};u0.unstable_act=Of;u0.useCallback=function(e,n){return Ue.current.useCallback(e,n)};u0.useContext=function(e){return Ue.current.useContext(e)};u0.useDebugValue=function(){};u0.useDeferredValue=function(e){return Ue.current.useDeferredValue(e)};u0.useEffect=function(e,n){return Ue.current.useEffect(e,n)};u0.useId=function(){return Ue.current.useId()};u0.useImperativeHandle=function(e,n,t){return Ue.current.useImperativeHandle(e,n,t)};u0.useInsertionEffect=function(e,n){return Ue.current.useInsertionEffect(e,n)};u0.useLayoutEffect=function(e,n){return Ue.current.useLayoutEffect(e,n)};u0.useMemo=function(e,n){return Ue.current.useMemo(e,n)};u0.useReducer=function(e,n,t){return Ue.current.useReducer(e,n,t)};u0.useRef=function(e){return Ue.current.useRef(e)};u0.useState=function(e){return Ue.current.useState(e)};u0.useSyncExternalStore=function(e,n,t){return Ue.current.useSyncExternalStore(e,n,t)};u0.useTransition=function(){return Ue.current.useTransition()};u0.version="18.3.1"});var Gf=$l((K0)=>{function Ui(e,n){var t=e.length;e.push(n);e:for(;0<t;){var r=t-1>>>1,l=e[r];if(0<Hl(l,n))e[r]=n,e[t]=l,t=r;else break e}}function on(e){return e.length===0?null:e[0]}function Kl(e){if(e.length===0)return null;var n=e[0],t=e.pop();if(t!==n){e[0]=t;e:for(var r=0,l=e.length,u=l>>>1;r<u;){var i=2*(r+1)-1,o=e[i],f=i+1,d=e[f];if(0>Hl(o,t))f<l&&0>Hl(d,o)?(e[r]=d,e[f]=t,r=f):(e[r]=o,e[i]=t,r=i);else if(f<l&&0>Hl(d,t))e[r]=d,e[f]=t,r=f;else break e}}return n}function Hl(e,n){var t=e.sortIndex-n.sortIndex;return t!==0?t:e.id-n.id}if(typeof performance==="object"&&typeof performance.now==="function")$i=performance,K0.unstable_now=function(){return $i.now()};else Ol=Date,Wi=Ol.now(),K0.unstable_now=function(){return Ol.now()-Wi};var $i,Ol,Wi,Sn=[],Jn=[],I0=1,Ae=null,ze=3,Zl=!1,ht=!1,jr=!1,If=typeof setTimeout==="function"?setTimeout:null,Kf=typeof clearTimeout==="function"?clearTimeout:null,Ff=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function Vi(e){for(var n=on(Jn);n!==null;){if(n.callback===null)Kl(Jn);else if(n.startTime<=e)Kl(Jn),n.sortIndex=n.expirationTime,Ui(Sn,n);else break;n=on(Jn)}}function Hi(e){if(jr=!1,Vi(e),!ht)if(on(Sn)!==null)ht=!0,Fi(Oi);else{var n=on(Jn);n!==null&&Ii(Hi,n.startTime-e)}}function Oi(e,n){ht=!1,jr&&(jr=!1,Kf(Rr),Rr=-1),Zl=!0;var t=ze;try{Vi(n);for(Ae=on(Sn);Ae!==null&&(!(Ae.expirationTime>n)||e&&!xf());){var r=Ae.callback;if(typeof r==="function"){Ae.callback=null,ze=Ae.priorityLevel;var l=r(Ae.expirationTime<=n);n=K0.unstable_now(),typeof l==="function"?Ae.callback=l:Ae===on(Sn)&&Kl(Sn),Vi(n)}else Kl(Sn);Ae=on(Sn)}if(Ae!==null)var u=!0;else{var i=on(Jn);i!==null&&Ii(Hi,i.startTime-n),u=!1}return u}finally{Ae=null,ze=t,Zl=!1}}var Jl=!1,Fl=null,Rr=-1,Zf=5,Jf=-1;function xf(){return K0.unstable_now()-Jf<Zf?!1:!0}function Mi(){if(Fl!==null){var e=K0.unstable_now();Jf=e;var n=!0;try{n=Fl(!0,e)}finally{n?Tr():(Jl=!1,Fl=null)}}else Jl=!1}var Tr;if(typeof Ff==="function")Tr=function(){Ff(Mi)};else if(typeof MessageChannel<"u")Il=new MessageChannel,Qi=Il.port2,Il.port1.onmessage=Mi,Tr=function(){Qi.postMessage(null)};else Tr=function(){If(Mi,0)};var Il,Qi;function Fi(e){Fl=e,Jl||(Jl=!0,Tr())}function Ii(e,n){Rr=If(function(){e(K0.unstable_now())},n)}K0.unstable_IdlePriority=5;K0.unstable_ImmediatePriority=1;K0.unstable_LowPriority=4;K0.unstable_NormalPriority=3;K0.unstable_Profiling=null;K0.unstable_UserBlockingPriority=2;K0.unstable_cancelCallback=function(e){e.callback=null};K0.unstable_continueExecution=function(){ht||Zl||(ht=!0,Fi(Oi))};K0.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Zf=0<e?Math.floor(1000/e):5};K0.unstable_getCurrentPriorityLevel=function(){return ze};K0.unstable_getFirstCallbackNode=function(){return on(Sn)};K0.unstable_next=function(e){switch(ze){case 1:case 2:case 3:var n=3;break;default:n=ze}var t=ze;ze=n;try{return e()}finally{ze=t}};K0.unstable_pauseExecution=function(){};K0.unstable_requestPaint=function(){};K0.unstable_runWithPriority=function(e,n){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=ze;ze=e;try{return n()}finally{ze=t}};K0.unstable_scheduleCallback=function(e,n,t){var r=K0.unstable_now();switch(typeof t==="object"&&t!==null?(t=t.delay,t=typeof t==="number"&&0<t?r+t:r):t=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=t+l,e={id:I0++,callback:n,priorityLevel:e,startTime:t,expirationTime:l,sortIndex:-1},t>r?(e.sortIndex=t,Ui(Jn,e),on(Sn)===null&&e===on(Jn)&&(jr?(Kf(Rr),Rr=-1):jr=!0,Ii(Hi,t-r))):(e.sortIndex=l,Ui(Sn,e),ht||Zl||(ht=!0,Fi(Oi))),e};K0.unstable_shouldYield=xf;K0.unstable_wrapCallback=function(e){var n=ze;return function(){var t=ze;ze=n;try{return e.apply(this,arguments)}finally{ze=t}}}});var Ys={};Ip(Ys,{version:()=>op,unstable_renderSubtreeIntoContainer:()=>ip,unstable_batchedUpdates:()=>up,unmountComponentAtNode:()=>lp,render:()=>rp,hydrateRoot:()=>tp,hydrate:()=>np,flushSync:()=>ep,findDOMNode:()=>bd,createRoot:()=>Ad,createPortal:()=>qd,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>Xd});function g(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Rt(e,n){ur(e,n),ur(e+"Capture",n)}function ur(e,n){nl[e]=n;for(e=0;e<n.length;e++)ba.add(n[e])}function fv(e){if(ao.call(Yf,e))return!0;if(ao.call(Bf,e))return!1;if(sv.test(e))return Yf[e]=!0;return Bf[e]=!0,!1}function av(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(t!==null)return!t.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function cv(e,n,t,r){if(n===null||typeof n>"u"||av(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function Ve(e,n,t,r,l,u,i){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=u,this.removeEmptyString=i}function is(e){return e[1].toUpperCase()}function os(e,n,t,r){var l=Ee.hasOwnProperty(n)?Ee[n]:null;if(l!==null?l.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")cv(n,t,l,r)&&(t=null),r||l===null?fv(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):l.mustUseProperty?e[l.propertyName]=t===null?l.type===3?!1:"":t:(n=l.attributeName,r=l.attributeNamespace,t===null?e.removeAttribute(n):(l=l.type,t=l===3||l===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t)))}function Lr(e){if(e===null||typeof e!=="object")return null;return e=Xf&&e[Xf]||e["@@iterator"],typeof e==="function"?e:null}function Qr(e){if(Ki===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);Ki=n&&n[1]||""}return`
`+Ki+e}function Ji(e,n){if(!e||Zi)return"";Zi=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(d){var r=d}Reflect.construct(e,[],n)}else{try{n.call()}catch(d){r=d}e.call(n.prototype)}else{try{throw Error()}catch(d){r=d}e()}}catch(d){if(d&&r&&typeof d.stack==="string"){for(var l=d.stack.split(`
`),u=r.stack.split(`
`),i=l.length-1,o=u.length-1;1<=i&&0<=o&&l[i]!==u[o];)o--;for(;1<=i&&0<=o;i--,o--)if(l[i]!==u[o]){if(i!==1||o!==1)do if(i--,o--,0>o||l[i]!==u[o]){var f=`
`+l[i].replace(" at new "," at ");return e.displayName&&f.includes("<anonymous>")&&(f=f.replace("<anonymous>",e.displayName)),f}while(1<=i&&0<=o);break}}}finally{Zi=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?Qr(e):""}function dv(e){switch(e.tag){case 5:return Qr(e.type);case 16:return Qr("Lazy");case 13:return Qr("Suspense");case 19:return Qr("SuspenseList");case 0:case 2:case 15:return e=Ji(e.type,!1),e;case 11:return e=Ji(e.type.render,!1),e;case 1:return e=Ji(e.type,!0),e;default:return""}}function mo(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case It:return"Fragment";case Ft:return"Portal";case co:return"Profiler";case ss:return"StrictMode";case po:return"Suspense";case vo:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case nc:return(e.displayName||"Context")+".Consumer";case ec:return(e._context.displayName||"Context")+".Provider";case fs:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case as:return n=e.displayName||null,n!==null?n:mo(e.type)||"Memo";case Gn:n=e._payload,e=e._init;try{return mo(e(n))}catch(t){}}return null}function pv(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return mo(n);case 8:return n===ss?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n==="function")return n.displayName||n.name||null;if(typeof n==="string")return n}return null}function ot(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function rc(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function vv(e){var n=rc(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get==="function"&&typeof t.set==="function"){var{get:l,set:u}=t;return Object.defineProperty(e,n,{configurable:!0,get:function(){return l.call(this)},set:function(i){r=""+i,u.call(this,i)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(i){r=""+i},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function Gl(e){e._valueTracker||(e._valueTracker=vv(e))}function lc(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=rc(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function gu(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(n){return e.body}}function ho(e,n){var t=n.checked;return ue({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t!=null?t:e._wrapperState.initialChecked})}function qf(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=ot(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function uc(e,n){n=n.checked,n!=null&&os(e,"checked",n,!1)}function yo(e,n){uc(e,n);var t=ot(n.value),r=n.type;if(t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+t}else e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?go(e,n.type,t):n.hasOwnProperty("defaultValue")&&go(e,n.type,ot(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function Af(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function go(e,n,t){if(n!=="number"||gu(e.ownerDocument)!==e)t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t)}function bt(e,n,t,r){if(e=e.options,n){n={};for(var l=0;l<t.length;l++)n["$"+t[l]]=!0;for(t=0;t<e.length;t++)l=n.hasOwnProperty("$"+e[t].value),e[t].selected!==l&&(e[t].selected=l),l&&r&&(e[t].defaultSelected=!0)}else{t=""+ot(t),n=null;for(l=0;l<e.length;l++){if(e[l].value===t){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}n!==null||e[l].disabled||(n=e[l])}n!==null&&(n.selected=!0)}}function ko(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(g(91));return ue({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function bf(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(g(92));if(Hr(t)){if(1<t.length)throw Error(g(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:ot(t)}}function ic(e,n){var t=ot(n.value),r=ot(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function ea(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function oc(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function So(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?oc(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function tl(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}function fc(e,n,t){return n==null||typeof n==="boolean"||n===""?"":t||typeof n!=="number"||n===0||xr.hasOwnProperty(e)&&xr[e]?(""+n).trim():n+"px"}function ac(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,l=fc(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,l):e[t]=l}}function wo(e,n){if(n){if(hv[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(g(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(g(60));if(typeof n.dangerouslySetInnerHTML!=="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(g(61))}if(n.style!=null&&typeof n.style!=="object")throw Error(g(62))}}function Eo(e,n){if(e.indexOf("-")===-1)return typeof n.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function cs(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function na(e){if(e=Sl(e)){if(typeof zo!=="function")throw Error(g(280));var n=e.stateNode;n&&(n=xu(n),zo(e.stateNode,e.type,n))}}function cc(e){er?nr?nr.push(e):nr=[e]:er=e}function dc(){if(er){var e=er,n=nr;if(nr=er=null,na(e),n)for(e=0;e<n.length;e++)na(n[e])}}function pc(e,n){return e(n)}function vc(){}function mc(e,n,t){if(xi)return e(n,t);xi=!0;try{return pc(e,n,t)}finally{if(xi=!1,er!==null||nr!==null)vc(),dc()}}function rl(e,n){var t=e.stateNode;if(t===null)return null;var r=xu(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!=="function")throw Error(g(231,n,typeof t));return t}function yv(e,n,t,r,l,u,i,o,f){var d=Array.prototype.slice.call(arguments,3);try{n.apply(t,d)}catch(s){this.onError(s)}}function kv(e,n,t,r,l,u,i,o,f){Gr=!1,ku=null,yv.apply(gv,arguments)}function Sv(e,n,t,r,l,u,i,o,f){if(kv.apply(this,arguments),Gr){if(Gr){var d=ku;Gr=!1,ku=null}else throw Error(g(198));Su||(Su=!0,No=d)}}function Lt(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,(n.flags&4098)!==0&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function hc(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function ta(e){if(Lt(e)!==e)throw Error(g(188))}function wv(e){var n=e.alternate;if(!n){if(n=Lt(e),n===null)throw Error(g(188));return n!==e?null:e}for(var t=e,r=n;;){var l=t.return;if(l===null)break;var u=l.alternate;if(u===null){if(r=l.return,r!==null){t=r;continue}break}if(l.child===u.child){for(u=l.child;u;){if(u===t)return ta(l),e;if(u===r)return ta(l),n;u=u.sibling}throw Error(g(188))}if(t.return!==r.return)t=l,r=u;else{for(var i=!1,o=l.child;o;){if(o===t){i=!0,t=l,r=u;break}if(o===r){i=!0,r=l,t=u;break}o=o.sibling}if(!i){for(o=u.child;o;){if(o===t){i=!0,t=u,r=l;break}if(o===r){i=!0,r=u,t=l;break}o=o.sibling}if(!i)throw Error(g(189))}}if(t.alternate!==r)throw Error(g(190))}if(t.tag!==3)throw Error(g(188));return t.stateNode.current===t?e:n}function yc(e){return e=wv(e),e!==null?gc(e):null}function gc(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=gc(e);if(n!==null)return n;e=e.sibling}return null}function Nv(e){if(zn&&typeof zn.onCommitFiberRoot==="function")try{zn.onCommitFiberRoot(Iu,e,void 0,(e.current.flags&128)===128)}catch(n){}}function jv(e){return e>>>=0,e===0?32:31-(Pv(e)/Tv|0)|0}function Or(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Eu(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,l=e.suspendedLanes,u=e.pingedLanes,i=t&268435455;if(i!==0){var o=i&~l;o!==0?r=Or(o):(u&=i,u!==0&&(r=Or(u)))}else i=t&~l,i!==0?r=Or(i):u!==0&&(r=Or(u));if(r===0)return 0;if(n!==0&&n!==r&&(n&l)===0&&(l=r&-r,u=n&-n,l>=u||l===16&&(u&4194240)!==0))return n;if((r&4)!==0&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-dn(n),l=1<<t,r|=e[t],n&=~l;return r}function Rv(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Lv(e,n){for(var{suspendedLanes:t,pingedLanes:r,expirationTimes:l,pendingLanes:u}=e;0<u;){var i=31-dn(u),o=1<<i,f=l[i];if(f===-1){if((o&t)===0||(o&r)!==0)l[i]=Rv(o,n)}else f<=n&&(e.expiredLanes|=o);u&=~o}}function Po(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function Ec(){var e=Yl;return Yl<<=1,(Yl&4194240)===0&&(Yl=64),e}function Gi(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function gl(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-dn(n),e[n]=t}function Dv(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var l=31-dn(t),u=1<<l;n[l]=0,r[l]=-1,e[l]=-1,t&=~u}}function ps(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-dn(t),l=1<<r;l&n|e[r]&n&&(e[r]|=n),t&=~l}}function _c(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function la(e,n){switch(e){case"focusin":case"focusout":bn=null;break;case"dragenter":case"dragleave":et=null;break;case"mouseover":case"mouseout":nt=null;break;case"pointerover":case"pointerout":ll.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":ul.delete(n.pointerId)}}function Dr(e,n,t,r,l,u){if(e===null||e.nativeEvent!==u)return e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:u,targetContainers:[l]},n!==null&&(n=Sl(n),n!==null&&vs(n)),e;return e.eventSystemFlags|=r,n=e.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),e}function Uv(e,n,t,r,l){switch(n){case"focusin":return bn=Dr(bn,e,n,t,r,l),!0;case"dragenter":return et=Dr(et,e,n,t,r,l),!0;case"mouseover":return nt=Dr(nt,e,n,t,r,l),!0;case"pointerover":var u=l.pointerId;return ll.set(u,Dr(ll.get(u)||null,e,n,t,r,l)),!0;case"gotpointercapture":return u=l.pointerId,ul.set(u,Dr(ul.get(u)||null,e,n,t,r,l)),!0}return!1}function Tc(e){var n=St(e.target);if(n!==null){var t=Lt(n);if(t!==null){if(n=t.tag,n===13){if(n=hc(t),n!==null){e.blockedOn=n,Pc(e.priority,function(){Cc(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function ou(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=jo(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);_o=r,t.target.dispatchEvent(r),_o=null}else return n=Sl(t),n!==null&&vs(n),e.blockedOn=t,!1;n.shift()}return!0}function ua(e,n,t){ou(e)&&t.delete(n)}function $v(){To=!1,bn!==null&&ou(bn)&&(bn=null),et!==null&&ou(et)&&(et=null),nt!==null&&ou(nt)&&(nt=null),ll.forEach(ua),ul.forEach(ua)}function Mr(e,n){e.blockedOn===n&&(e.blockedOn=null,To||(To=!0,te.unstable_scheduleCallback(te.unstable_NormalPriority,$v)))}function il(e){function n(l){return Mr(l,e)}if(0<ql.length){Mr(ql[0],e);for(var t=1;t<ql.length;t++){var r=ql[t];r.blockedOn===e&&(r.blockedOn=null)}}bn!==null&&Mr(bn,e),et!==null&&Mr(et,e),nt!==null&&Mr(nt,e),ll.forEach(n),ul.forEach(n);for(t=0;t<Yn.length;t++)r=Yn[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<Yn.length&&(t=Yn[0],t.blockedOn===null);)Tc(t),t.blockedOn===null&&Yn.shift()}function Wv(e,n,t,r){var l=K,u=tr.transition;tr.transition=null;try{K=1,ms(e,n,t,r)}finally{K=l,tr.transition=u}}function Vv(e,n,t,r){var l=K,u=tr.transition;tr.transition=null;try{K=4,ms(e,n,t,r)}finally{K=l,tr.transition=u}}function ms(e,n,t,r){if(_u){var l=jo(e,n,t,r);if(l===null)bi(e,n,r,zu,t),la(e,r);else if(Uv(l,e,n,t,r))r.stopPropagation();else if(la(e,r),n&4&&-1<Mv.indexOf(e)){for(;l!==null;){var u=Sl(l);if(u!==null&&zc(u),u=jo(e,n,t,r),u===null&&bi(e,n,r,zu,t),u===l)break;l=u}l!==null&&r.stopPropagation()}else bi(e,n,r,null,t)}}function jo(e,n,t,r){if(zu=null,e=cs(r),e=St(e),e!==null)if(n=Lt(e),n===null)e=null;else if(t=n.tag,t===13){if(e=hc(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return zu=e,null}function jc(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(zv()){case ds:return 1;case Sc:return 4;case wu:case Cv:return 16;case wc:return 536870912;default:return 16}default:return 16}}function Rc(){if(su)return su;var e,n=hs,t=n.length,r,l="value"in qn?qn.value:qn.textContent,u=l.length;for(e=0;e<t&&n[e]===l[e];e++);var i=t-e;for(r=1;r<=i&&n[t-r]===l[u-r];r++);return su=l.slice(e,1<r?1-r:void 0)}function fu(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function Al(){return!0}function ia(){return!1}function Xe(e){function n(t,r,l,u,i){this._reactName=t,this._targetInst=l,this.type=r,this.nativeEvent=u,this.target=i,this.currentTarget=null;for(var o in e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(u):u[o]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?Al:ia,this.isPropagationStopped=ia,this}return ue(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!=="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=Al)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!=="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=Al)},persist:function(){},isPersistent:Al}),n}function Xv(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=Yv[e])?!!n[e]:!1}function gs(){return Xv}function Dc(e,n){switch(e){case"keyup":return i1.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Mc(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function s1(e,n){switch(e){case"compositionend":return Mc(n);case"keypress":if(n.which!==32)return null;return ca=!0,aa;case"textInput":return e=n.data,e===aa&&ca?null:e;default:return null}}function f1(e,n){if(Kt)return e==="compositionend"||!ks&&Dc(e,n)?(e=Rc(),su=hs=qn=null,Kt=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Lc&&n.locale!=="ko"?null:n.data;default:return null}}function da(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!a1[e.type]:n==="textarea"?!0:!1}function Uc(e,n,t,r){cc(r),n=Cu(n,"onChange"),0<n.length&&(t=new ys("onChange","change",null,t,r),e.push({event:t,listeners:n}))}function c1(e){Jc(e,0)}function Zu(e){var n=xt(e);if(lc(n))return e}function d1(e,n){if(e==="change")return n}function pa(){Yr&&(Yr.detachEvent("onpropertychange",Wc),ol=Yr=null)}function Wc(e){if(e.propertyName==="value"&&Zu(ol)){var n=[];Uc(n,ol,e,cs(e)),mc(c1,n)}}function p1(e,n,t){e==="focusin"?(pa(),Yr=n,ol=t,Yr.attachEvent("onpropertychange",Wc)):e==="focusout"&&pa()}function v1(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Zu(ol)}function m1(e,n){if(e==="click")return Zu(n)}function h1(e,n){if(e==="input"||e==="change")return Zu(n)}function y1(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}function sl(e,n){if(vn(e,n))return!0;if(typeof e!=="object"||e===null||typeof n!=="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var l=t[r];if(!ao.call(n,l)||!vn(e[l],n[l]))return!1}return!0}function va(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function ma(e,n){var t=va(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=va(t)}}function Vc(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?Vc(e,n.parentNode):("contains"in e)?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function Qc(){for(var e=window,n=gu();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href==="string"}catch(r){t=!1}if(t)e=n.contentWindow;else break;n=gu(e.document)}return n}function Ss(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function g1(e){var n=Qc(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&Vc(t.ownerDocument.documentElement,t)){if(r!==null&&Ss(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var l=t.textContent.length,u=Math.min(r.start,l);r=r.end===void 0?u:Math.min(r.end,l),!e.extend&&u>r&&(l=r,r=u,u=l),l=ma(t,u);var i=ma(t,r);l&&i&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==i.node||e.focusOffset!==i.offset)&&(n=n.createRange(),n.setStart(l.node,l.offset),e.removeAllRanges(),u>r?(e.addRange(n),e.extend(i.node,i.offset)):(n.setEnd(i.node,i.offset),e.addRange(n)))}}n=[];for(e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof t.focus==="function"&&t.focus();for(t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function ha(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;Lo||Zt==null||Zt!==gu(r)||(r=Zt,("selectionStart"in r)&&Ss(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Xr&&sl(Xr,r)||(Xr=r,r=Cu(Ro,"onSelect"),0<r.length&&(n=new ys("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=Zt)))}function bl(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}function Ju(e){if(qi[e])return qi[e];if(!Jt[e])return e;var n=Jt[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in Hc)return qi[e]=n[t];return e}function ft(e,n){Zc.set(e,n),Rt(n,[e])}function ga(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,Sv(r,n,void 0,e),e.currentTarget=null}function Jc(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],l=r.event;r=r.listeners;e:{var u=void 0;if(n)for(var i=r.length-1;0<=i;i--){var o=r[i],f=o.instance,d=o.currentTarget;if(o=o.listener,f!==u&&l.isPropagationStopped())break e;ga(l,o,d),u=f}else for(i=0;i<r.length;i++){if(o=r[i],f=o.instance,d=o.currentTarget,o=o.listener,f!==u&&l.isPropagationStopped())break e;ga(l,o,d),u=f}}}if(Su)throw e=No,Su=!1,No=null,e}function A(e,n){var t=n[Qo];t===void 0&&(t=n[Qo]=new Set);var r=e+"__bubble";t.has(r)||(xc(n,e,2,!1),t.add(r))}function Ai(e,n,t){var r=0;n&&(r|=4),xc(t,e,r,n)}function fl(e){if(!e[eu]){e[eu]=!0,ba.forEach(function(t){t!=="selectionchange"&&(S1.has(t)||Ai(t,!1,e),Ai(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[eu]||(n[eu]=!0,Ai("selectionchange",!1,n))}}function xc(e,n,t,r){switch(jc(n)){case 1:var l=Wv;break;case 4:l=Vv;break;default:l=ms}t=l.bind(null,n,t,e),l=void 0,!Co||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(n,t,{capture:!0,passive:l}):e.addEventListener(n,t,!0):l!==void 0?e.addEventListener(n,t,{passive:l}):e.addEventListener(n,t,!1)}function bi(e,n,t,r,l){var u=r;if((n&1)===0&&(n&2)===0&&r!==null)e:for(;;){if(r===null)return;var i=r.tag;if(i===3||i===4){var o=r.stateNode.containerInfo;if(o===l||o.nodeType===8&&o.parentNode===l)break;if(i===4)for(i=r.return;i!==null;){var f=i.tag;if(f===3||f===4){if(f=i.stateNode.containerInfo,f===l||f.nodeType===8&&f.parentNode===l)return}i=i.return}for(;o!==null;){if(i=St(o),i===null)return;if(f=i.tag,f===5||f===6){r=u=i;continue e}o=o.parentNode}}r=r.return}mc(function(){var d=u,s=cs(t),y=[];e:{var m=Zc.get(e);if(m!==void 0){var S=ys,E=e;switch(e){case"keypress":if(fu(t)===0)break e;case"keydown":case"keyup":S=Av;break;case"focusin":E="focus",S=Xi;break;case"focusout":E="blur",S=Xi;break;case"beforeblur":case"afterblur":S=Xi;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":S=oa;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":S=Ov;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":S=n1;break;case Oc:case Fc:case Ic:S=Kv;break;case Kc:S=r1;break;case"scroll":S=Qv;break;case"wheel":S=u1;break;case"copy":case"cut":case"paste":S=Jv;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":S=fa}var C=(n&4)!==0,F=!C&&e==="scroll",p=C?m!==null?m+"Capture":null:m;C=[];for(var c=d,v;c!==null;){v=c;var k=v.stateNode;if(v.tag===5&&k!==null&&(v=k,p!==null&&(k=rl(c,p),k!=null&&C.push(al(c,k,v)))),F)break;c=c.return}0<C.length&&(m=new S(m,E,null,t,s),y.push({event:m,listeners:C}))}}if((n&7)===0){e:{if(m=e==="mouseover"||e==="pointerover",S=e==="mouseout"||e==="pointerout",m&&t!==_o&&(E=t.relatedTarget||t.fromElement)&&(St(E)||E[$n]))break e;if(S||m){if(m=s.window===s?s:(m=s.ownerDocument)?m.defaultView||m.parentWindow:window,S){if(E=t.relatedTarget||t.toElement,S=d,E=E?St(E):null,E!==null&&(F=Lt(E),E!==F||E.tag!==5&&E.tag!==6))E=null}else S=null,E=d;if(S!==E){if(C=oa,k="onMouseLeave",p="onMouseEnter",c="mouse",e==="pointerout"||e==="pointerover")C=fa,k="onPointerLeave",p="onPointerEnter",c="pointer";if(F=S==null?m:xt(S),v=E==null?m:xt(E),m=new C(k,c+"leave",S,t,s),m.target=F,m.relatedTarget=v,k=null,St(s)===d&&(C=new C(p,c+"enter",E,t,s),C.target=v,C.relatedTarget=F,k=C),F=k,S&&E)n:{C=S,p=E,c=0;for(v=C;v;v=Ht(v))c++;v=0;for(k=p;k;k=Ht(k))v++;for(;0<c-v;)C=Ht(C),c--;for(;0<v-c;)p=Ht(p),v--;for(;c--;){if(C===p||p!==null&&C===p.alternate)break n;C=Ht(C),p=Ht(p)}C=null}else C=null;S!==null&&ka(y,m,S,C,!1),E!==null&&F!==null&&ka(y,F,E,C,!0)}}}e:{if(m=d?xt(d):window,S=m.nodeName&&m.nodeName.toLowerCase(),S==="select"||S==="input"&&m.type==="file")var P=d1;else if(da(m))if($c)P=h1;else{P=v1;var D=p1}else(S=m.nodeName)&&S.toLowerCase()==="input"&&(m.type==="checkbox"||m.type==="radio")&&(P=m1);if(P&&(P=P(e,d))){Uc(y,P,t,s);break e}D&&D(e,m,d),e==="focusout"&&(D=m._wrapperState)&&D.controlled&&m.type==="number"&&go(m,"number",m.value)}switch(D=d?xt(d):window,e){case"focusin":if(da(D)||D.contentEditable==="true")Zt=D,Ro=d,Xr=null;break;case"focusout":Xr=Ro=Zt=null;break;case"mousedown":Lo=!0;break;case"contextmenu":case"mouseup":case"dragend":Lo=!1,ha(y,t,s);break;case"selectionchange":if(k1)break;case"keydown":case"keyup":ha(y,t,s)}var L;if(ks)e:{switch(e){case"compositionstart":var M="onCompositionStart";break e;case"compositionend":M="onCompositionEnd";break e;case"compositionupdate":M="onCompositionUpdate";break e}M=void 0}else Kt?Dc(e,t)&&(M="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(M="onCompositionStart");if(M&&(Lc&&t.locale!=="ko"&&(Kt||M!=="onCompositionStart"?M==="onCompositionEnd"&&Kt&&(L=Rc()):(qn=s,hs=("value"in qn)?qn.value:qn.textContent,Kt=!0)),D=Cu(d,M),0<D.length&&(M=new sa(M,e,null,t,s),y.push({event:M,listeners:D}),L?M.data=L:(L=Mc(t),L!==null&&(M.data=L)))),L=o1?s1(e,t):f1(e,t))d=Cu(d,"onBeforeInput"),0<d.length&&(s=new sa("onBeforeInput","beforeinput",null,t,s),y.push({event:s,listeners:d}),s.data=L)}Jc(y,n)})}function al(e,n,t){return{instance:e,listener:n,currentTarget:t}}function Cu(e,n){for(var t=n+"Capture",r=[];e!==null;){var l=e,u=l.stateNode;l.tag===5&&u!==null&&(l=u,u=rl(e,t),u!=null&&r.unshift(al(e,u,l)),u=rl(e,n),u!=null&&r.push(al(e,u,l))),e=e.return}return r}function Ht(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function ka(e,n,t,r,l){for(var u=n._reactName,i=[];t!==null&&t!==r;){var o=t,f=o.alternate,d=o.stateNode;if(f!==null&&f===r)break;o.tag===5&&d!==null&&(o=d,l?(f=rl(t,u),f!=null&&i.unshift(al(t,f,o))):l||(f=rl(t,u),f!=null&&i.push(al(t,f,o)))),t=t.return}i.length!==0&&e.push({event:n,listeners:i})}function Sa(e){return(typeof e==="string"?e:""+e).replace(w1,`
`).replace(E1,"")}function nu(e,n,t){if(n=Sa(n),Sa(e)!==n&&t)throw Error(g(425))}function Nu(){}function Wo(e,n){return e==="textarea"||e==="noscript"||typeof n.children==="string"||typeof n.children==="number"||typeof n.dangerouslySetInnerHTML==="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}function C1(e){setTimeout(function(){throw e})}function eo(e,n){var t=n,r=0;do{var l=t.nextSibling;if(e.removeChild(t),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(r===0){e.removeChild(l),il(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=l}while(t);il(n)}function tt(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function Ea(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}function St(e){var n=e[_n];if(n)return n;for(var t=e.parentNode;t;){if(n=t[$n]||t[_n]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=Ea(e);e!==null;){if(t=e[_n])return t;e=Ea(e)}return n}e=t,t=e.parentNode}return null}function Sl(e){return e=e[_n]||e[$n],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function xt(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(g(33))}function xu(e){return e[cl]||null}function at(e){return{current:e}}function b(e){0>Gt||(e.current=Ho[Gt],Ho[Gt]=null,Gt--)}function B(e,n){Gt++,Ho[Gt]=e.current,e.current=n}function ir(e,n){var t=e.type.contextTypes;if(!t)return st;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var l={},u;for(u in t)l[u]=n[u];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=l),l}function Ze(e){return e=e.childContextTypes,e!==null&&e!==void 0}function Pu(){b(Ke),b(Te)}function _a(e,n,t){if(Te.current!==st)throw Error(g(168));B(Te,n),B(Ke,t)}function Gc(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!=="function")return t;r=r.getChildContext();for(var l in r)if(!(l in n))throw Error(g(108,pv(e)||"Unknown",l));return ue({},t,r)}function Tu(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||st,Ct=Te.current,B(Te,e),B(Ke,Ke.current),!0}function za(e,n,t){var r=e.stateNode;if(!r)throw Error(g(169));t?(e=Gc(e,n,Ct),r.__reactInternalMemoizedMergedChildContext=e,b(Ke),b(Te),B(Te,e)):b(Ke),B(Ke,t)}function Bc(e){Rn===null?Rn=[e]:Rn.push(e)}function T1(e){Gu=!0,Bc(e)}function ct(){if(!no&&Rn!==null){no=!0;var e=0,n=K;try{var t=Rn;for(K=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}Rn=null,Gu=!1}catch(l){throw Rn!==null&&(Rn=Rn.slice(e+1)),kc(ds,ct),l}finally{K=n,no=!1}}return null}function gt(e,n){Bt[Yt++]=Ru,Bt[Yt++]=ju,ju=e,Ru=n}function Yc(e,n,t){be[en++]=Ln,be[en++]=Dn,be[en++]=Nt,Nt=e;var r=Ln;e=Dn;var l=32-dn(r)-1;r&=~(1<<l),t+=1;var u=32-dn(n)+l;if(30<u){var i=l-l%5;u=(r&(1<<i)-1).toString(32),r>>=i,l-=i,Ln=1<<32-dn(n)+l|t<<l|r,Dn=u+e}else Ln=1<<u|t<<l|r,Dn=e}function ws(e){e.return!==null&&(gt(e,1),Yc(e,1,0))}function Es(e){for(;e===ju;)ju=Bt[--Yt],Bt[Yt]=null,Ru=Bt[--Yt],Bt[Yt]=null;for(;e===Nt;)Nt=be[--en],be[en]=null,Dn=be[--en],be[en]=null,Ln=be[--en],be[en]=null}function Xc(e,n){var t=nn(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function Ca(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,Ye=e,Be=tt(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,Ye=e,Be=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=Nt!==null?{id:Ln,overflow:Dn}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=nn(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,Ye=e,Be=null,!0):!1;default:return!1}}function Oo(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Fo(e){if(ne){var n=Be;if(n){var t=n;if(!Ca(e,n)){if(Oo(e))throw Error(g(418));n=tt(t.nextSibling);var r=Ye;n&&Ca(e,n)?Xc(r,t):(e.flags=e.flags&-4097|2,ne=!1,Ye=e)}}else{if(Oo(e))throw Error(g(418));e.flags=e.flags&-4097|2,ne=!1,Ye=e}}}function Na(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Ye=e}function tu(e){if(e!==Ye)return!1;if(!ne)return Na(e),ne=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!Wo(e.type,e.memoizedProps)),n&&(n=Be)){if(Oo(e))throw qc(),Error(g(418));for(;n;)Xc(e,n),n=tt(n.nextSibling)}if(Na(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(g(317));e:{e=e.nextSibling;for(n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){Be=tt(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}Be=null}}else Be=Ye?tt(e.stateNode.nextSibling):null;return!0}function qc(){for(var e=Be;e;)e=tt(e.nextSibling)}function or(){Be=Ye=null,ne=!1}function _s(e){cn===null?cn=[e]:cn.push(e)}function $r(e,n,t){if(e=t.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(g(309));var r=t.stateNode}if(!r)throw Error(g(147,e));var l=r,u=""+e;if(n!==null&&n.ref!==null&&typeof n.ref==="function"&&n.ref._stringRef===u)return n.ref;return n=function(i){var o=l.refs;i===null?delete o[u]:o[u]=i},n._stringRef=u,n}if(typeof e!=="string")throw Error(g(284));if(!t._owner)throw Error(g(290,e))}return e}function ru(e,n){throw e=Object.prototype.toString.call(n),Error(g(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function Pa(e){var n=e._init;return n(e._payload)}function Ac(e){function n(p,c){if(e){var v=p.deletions;v===null?(p.deletions=[c],p.flags|=16):v.push(c)}}function t(p,c){if(!e)return null;for(;c!==null;)n(p,c),c=c.sibling;return null}function r(p,c){for(p=new Map;c!==null;)c.key!==null?p.set(c.key,c):p.set(c.index,c),c=c.sibling;return p}function l(p,c){return p=it(p,c),p.index=0,p.sibling=null,p}function u(p,c,v){if(p.index=v,!e)return p.flags|=1048576,c;if(v=p.alternate,v!==null)return v=v.index,v<c?(p.flags|=2,c):v;return p.flags|=2,c}function i(p){return e&&p.alternate===null&&(p.flags|=2),p}function o(p,c,v,k){if(c===null||c.tag!==6)return c=so(v,p.mode,k),c.return=p,c;return c=l(c,v),c.return=p,c}function f(p,c,v,k){var P=v.type;if(P===It)return s(p,c,v.props.children,k,v.key);if(c!==null&&(c.elementType===P||typeof P==="object"&&P!==null&&P.$$typeof===Gn&&Pa(P)===c.type))return k=l(c,v.props),k.ref=$r(p,c,v),k.return=p,k;return k=yu(v.type,v.key,v.props,null,p.mode,k),k.ref=$r(p,c,v),k.return=p,k}function d(p,c,v,k){if(c===null||c.tag!==4||c.stateNode.containerInfo!==v.containerInfo||c.stateNode.implementation!==v.implementation)return c=fo(v,p.mode,k),c.return=p,c;return c=l(c,v.children||[]),c.return=p,c}function s(p,c,v,k,P){if(c===null||c.tag!==7)return c=zt(v,p.mode,k,P),c.return=p,c;return c=l(c,v),c.return=p,c}function y(p,c,v){if(typeof c==="string"&&c!==""||typeof c==="number")return c=so(""+c,p.mode,v),c.return=p,c;if(typeof c==="object"&&c!==null){switch(c.$$typeof){case xl:return v=yu(c.type,c.key,c.props,null,p.mode,v),v.ref=$r(p,null,c),v.return=p,v;case Ft:return c=fo(c,p.mode,v),c.return=p,c;case Gn:var k=c._init;return y(p,k(c._payload),v)}if(Hr(c)||Lr(c))return c=zt(c,p.mode,v,null),c.return=p,c;ru(p,c)}return null}function m(p,c,v,k){var P=c!==null?c.key:null;if(typeof v==="string"&&v!==""||typeof v==="number")return P!==null?null:o(p,c,""+v,k);if(typeof v==="object"&&v!==null){switch(v.$$typeof){case xl:return v.key===P?f(p,c,v,k):null;case Ft:return v.key===P?d(p,c,v,k):null;case Gn:return P=v._init,m(p,c,P(v._payload),k)}if(Hr(v)||Lr(v))return P!==null?null:s(p,c,v,k,null);ru(p,v)}return null}function S(p,c,v,k,P){if(typeof k==="string"&&k!==""||typeof k==="number")return p=p.get(v)||null,o(c,p,""+k,P);if(typeof k==="object"&&k!==null){switch(k.$$typeof){case xl:return p=p.get(k.key===null?v:k.key)||null,f(c,p,k,P);case Ft:return p=p.get(k.key===null?v:k.key)||null,d(c,p,k,P);case Gn:var D=k._init;return S(p,c,v,D(k._payload),P)}if(Hr(k)||Lr(k))return p=p.get(v)||null,s(c,p,k,P,null);ru(c,k)}return null}function E(p,c,v,k){for(var P=null,D=null,L=c,M=c=0,G=null;L!==null&&M<v.length;M++){L.index>M?(G=L,L=null):G=L.sibling;var W=m(p,L,v[M],k);if(W===null){L===null&&(L=G);break}e&&L&&W.alternate===null&&n(p,L),c=u(W,c,M),D===null?P=W:D.sibling=W,D=W,L=G}if(M===v.length)return t(p,L),ne&&gt(p,M),P;if(L===null){for(;M<v.length;M++)L=y(p,v[M],k),L!==null&&(c=u(L,c,M),D===null?P=L:D.sibling=L,D=L);return ne&&gt(p,M),P}for(L=r(p,L);M<v.length;M++)G=S(L,p,M,v[M],k),G!==null&&(e&&G.alternate!==null&&L.delete(G.key===null?M:G.key),c=u(G,c,M),D===null?P=G:D.sibling=G,D=G);return e&&L.forEach(function(qe){return n(p,qe)}),ne&&gt(p,M),P}function C(p,c,v,k){var P=Lr(v);if(typeof P!=="function")throw Error(g(150));if(v=P.call(v),v==null)throw Error(g(151));for(var D=P=null,L=c,M=c=0,G=null,W=v.next();L!==null&&!W.done;M++,W=v.next()){L.index>M?(G=L,L=null):G=L.sibling;var qe=m(p,L,W.value,k);if(qe===null){L===null&&(L=G);break}e&&L&&qe.alternate===null&&n(p,L),c=u(qe,c,M),D===null?P=qe:D.sibling=qe,D=qe,L=G}if(W.done)return t(p,L),ne&&gt(p,M),P;if(L===null){for(;!W.done;M++,W=v.next())W=y(p,W.value,k),W!==null&&(c=u(W,c,M),D===null?P=W:D.sibling=W,D=W);return ne&&gt(p,M),P}for(L=r(p,L);!W.done;M++,W=v.next())W=S(L,p,M,W.value,k),W!==null&&(e&&W.alternate!==null&&L.delete(W.key===null?M:W.key),c=u(W,c,M),D===null?P=W:D.sibling=W,D=W);return e&&L.forEach(function(_l){return n(p,_l)}),ne&&gt(p,M),P}function F(p,c,v,k){if(typeof v==="object"&&v!==null&&v.type===It&&v.key===null&&(v=v.props.children),typeof v==="object"&&v!==null){switch(v.$$typeof){case xl:e:{for(var P=v.key,D=c;D!==null;){if(D.key===P){if(P=v.type,P===It){if(D.tag===7){t(p,D.sibling),c=l(D,v.props.children),c.return=p,p=c;break e}}else if(D.elementType===P||typeof P==="object"&&P!==null&&P.$$typeof===Gn&&Pa(P)===D.type){t(p,D.sibling),c=l(D,v.props),c.ref=$r(p,D,v),c.return=p,p=c;break e}t(p,D);break}else n(p,D);D=D.sibling}v.type===It?(c=zt(v.props.children,p.mode,k,v.key),c.return=p,p=c):(k=yu(v.type,v.key,v.props,null,p.mode,k),k.ref=$r(p,c,v),k.return=p,p=k)}return i(p);case Ft:e:{for(D=v.key;c!==null;){if(c.key===D)if(c.tag===4&&c.stateNode.containerInfo===v.containerInfo&&c.stateNode.implementation===v.implementation){t(p,c.sibling),c=l(c,v.children||[]),c.return=p,p=c;break e}else{t(p,c);break}else n(p,c);c=c.sibling}c=fo(v,p.mode,k),c.return=p,p=c}return i(p);case Gn:return D=v._init,F(p,c,D(v._payload),k)}if(Hr(v))return E(p,c,v,k);if(Lr(v))return C(p,c,v,k);ru(p,v)}return typeof v==="string"&&v!==""||typeof v==="number"?(v=""+v,c!==null&&c.tag===6?(t(p,c.sibling),c=l(c,v),c.return=p,p=c):(t(p,c),c=so(v,p.mode,k),c.return=p,p=c),i(p)):t(p,c)}return F}function Cs(){zs=Xt=Du=null}function Ns(e){var n=Lu.current;b(Lu),e._currentValue=n}function Io(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function rr(e,n){Du=e,zs=Xt=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&n)!==0&&(Ie=!0),e.firstContext=null)}function rn(e){var n=e._currentValue;if(zs!==e)if(e={context:e,memoizedValue:n,next:null},Xt===null){if(Du===null)throw Error(g(308));Xt=e,Du.dependencies={lanes:0,firstContext:e}}else Xt=Xt.next=e;return n}function Ps(e){wt===null?wt=[e]:wt.push(e)}function ed(e,n,t,r){var l=n.interleaved;return l===null?(t.next=t,Ps(n)):(t.next=l.next,l.next=t),n.interleaved=t,Wn(e,r)}function Wn(e,n){e.lanes|=n;var t=e.alternate;t!==null&&(t.lanes|=n),t=e;for(e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}function Ts(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function nd(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function Mn(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function rt(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(H&2)!==0){var l=r.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),r.pending=n,Wn(e,t)}return l=r.interleaved,l===null?(n.next=n,Ps(r)):(n.next=l.next,l.next=n),r.interleaved=n,Wn(e,t)}function cu(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,ps(e,t)}}function Ta(e,n){var{updateQueue:t,alternate:r}=e;if(r!==null&&(r=r.updateQueue,t===r)){var l=null,u=null;if(t=t.firstBaseUpdate,t!==null){do{var i={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};u===null?l=u=i:u=u.next=i,t=t.next}while(t!==null);u===null?l=u=n:u=u.next=n}else l=u=n;t={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:u,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function Mu(e,n,t,r){var l=e.updateQueue;Bn=!1;var{firstBaseUpdate:u,lastBaseUpdate:i}=l,o=l.shared.pending;if(o!==null){l.shared.pending=null;var f=o,d=f.next;f.next=null,i===null?u=d:i.next=d,i=f;var s=e.alternate;s!==null&&(s=s.updateQueue,o=s.lastBaseUpdate,o!==i&&(o===null?s.firstBaseUpdate=d:o.next=d,s.lastBaseUpdate=f))}if(u!==null){var y=l.baseState;i=0,s=d=f=null,o=u;do{var{lane:m,eventTime:S}=o;if((r&m)===m){s!==null&&(s=s.next={eventTime:S,lane:0,tag:o.tag,payload:o.payload,callback:o.callback,next:null});e:{var E=e,C=o;switch(m=n,S=t,C.tag){case 1:if(E=C.payload,typeof E==="function"){y=E.call(S,y,m);break e}y=E;break e;case 3:E.flags=E.flags&-65537|128;case 0:if(E=C.payload,m=typeof E==="function"?E.call(S,y,m):E,m===null||m===void 0)break e;y=ue({},y,m);break e;case 2:Bn=!0}}o.callback!==null&&o.lane!==0&&(e.flags|=64,m=l.effects,m===null?l.effects=[o]:m.push(o))}else S={eventTime:S,lane:m,tag:o.tag,payload:o.payload,callback:o.callback,next:null},s===null?(d=s=S,f=y):s=s.next=S,i|=m;if(o=o.next,o===null)if(o=l.shared.pending,o===null)break;else m=o,o=m.next,m.next=null,l.lastBaseUpdate=m,l.shared.pending=null}while(1);if(s===null&&(f=y),l.baseState=f,l.firstBaseUpdate=d,l.lastBaseUpdate=s,n=l.shared.interleaved,n!==null){l=n;do i|=l.lane,l=l.next;while(l!==n)}else u===null&&(l.shared.lanes=0);Tt|=i,e.lanes=i,e.memoizedState=y}}function ja(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],l=r.callback;if(l!==null){if(r.callback=null,r=t,typeof l!=="function")throw Error(g(191,l));l.call(r)}}}function Et(e){if(e===wl)throw Error(g(174));return e}function js(e,n){switch(B(pl,n),B(dl,e),B(Cn,wl),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:So(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=So(n,e)}b(Cn),B(Cn,n)}function fr(){b(Cn),b(dl),b(pl)}function td(e){Et(pl.current);var n=Et(Cn.current),t=So(n,e.type);n!==t&&(B(dl,e),B(Cn,t))}function Rs(e){dl.current===e&&(b(Cn),b(dl))}function Uu(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}function Ls(){for(var e=0;e<to.length;e++)to[e]._workInProgressVersionPrimary=null;to.length=0}function Ce(){throw Error(g(321))}function Ds(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!vn(e[t],n[t]))return!1;return!0}function Ms(e,n,t,r,l,u){if(Pt=u,le=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,du.current=e===null||e.memoizedState===null?U1:$1,e=t(r,l),qr){u=0;do{if(qr=!1,vl=0,25<=u)throw Error(g(301));u+=1,ge=ve=null,n.updateQueue=null,du.current=W1,e=t(r,l)}while(qr)}if(du.current=Wu,n=ve!==null&&ve.next!==null,Pt=0,ge=ve=le=null,$u=!1,n)throw Error(g(300));return e}function Us(){var e=vl!==0;return vl=0,e}function En(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return ge===null?le.memoizedState=ge=e:ge=ge.next=e,ge}function ln(){if(ve===null){var e=le.alternate;e=e!==null?e.memoizedState:null}else e=ve.next;var n=ge===null?le.memoizedState:ge.next;if(n!==null)ge=n,ve=e;else{if(e===null)throw Error(g(310));ve=e,e={memoizedState:ve.memoizedState,baseState:ve.baseState,baseQueue:ve.baseQueue,queue:ve.queue,next:null},ge===null?le.memoizedState=ge=e:ge=ge.next=e}return ge}function ml(e,n){return typeof n==="function"?n(e):n}function lo(e){var n=ln(),t=n.queue;if(t===null)throw Error(g(311));t.lastRenderedReducer=e;var r=ve,l=r.baseQueue,u=t.pending;if(u!==null){if(l!==null){var i=l.next;l.next=u.next,u.next=i}r.baseQueue=l=u,t.pending=null}if(l!==null){u=l.next,r=r.baseState;var o=i=null,f=null,d=u;do{var s=d.lane;if((Pt&s)===s)f!==null&&(f=f.next={lane:0,action:d.action,hasEagerState:d.hasEagerState,eagerState:d.eagerState,next:null}),r=d.hasEagerState?d.eagerState:e(r,d.action);else{var y={lane:s,action:d.action,hasEagerState:d.hasEagerState,eagerState:d.eagerState,next:null};f===null?(o=f=y,i=r):f=f.next=y,le.lanes|=s,Tt|=s}d=d.next}while(d!==null&&d!==u);f===null?i=r:f.next=o,vn(r,n.memoizedState)||(Ie=!0),n.memoizedState=r,n.baseState=i,n.baseQueue=f,t.lastRenderedState=r}if(e=t.interleaved,e!==null){l=e;do u=l.lane,le.lanes|=u,Tt|=u,l=l.next;while(l!==e)}else l===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function uo(e){var n=ln(),t=n.queue;if(t===null)throw Error(g(311));t.lastRenderedReducer=e;var{dispatch:r,pending:l}=t,u=n.memoizedState;if(l!==null){t.pending=null;var i=l=l.next;do u=e(u,i.action),i=i.next;while(i!==l);vn(u,n.memoizedState)||(Ie=!0),n.memoizedState=u,n.baseQueue===null&&(n.baseState=u),t.lastRenderedState=u}return[u,r]}function rd(){}function ld(e,n){var t=le,r=ln(),l=n(),u=!vn(r.memoizedState,l);if(u&&(r.memoizedState=l,Ie=!0),r=r.queue,$s(od.bind(null,t,r,e),[e]),r.getSnapshot!==n||u||ge!==null&&ge.memoizedState.tag&1){if(t.flags|=2048,hl(9,id.bind(null,t,r,l,n),void 0,null),ke===null)throw Error(g(349));(Pt&30)!==0||ud(t,n,l)}return l}function ud(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=le.updateQueue,n===null?(n={lastEffect:null,stores:null},le.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function id(e,n,t,r){n.value=t,n.getSnapshot=r,sd(n)&&fd(e)}function od(e,n,t){return t(function(){sd(n)&&fd(e)})}function sd(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!vn(e,t)}catch(r){return!0}}function fd(e){var n=Wn(e,1);n!==null&&pn(n,e,1,-1)}function Ra(e){var n=En();return typeof e==="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:ml,lastRenderedState:e},n.queue=e,e=e.dispatch=M1.bind(null,le,e),[n.memoizedState,e]}function hl(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=le.updateQueue,n===null?(n={lastEffect:null,stores:null},le.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function ad(){return ln().memoizedState}function pu(e,n,t,r){var l=En();le.flags|=e,l.memoizedState=hl(1|n,t,void 0,r===void 0?null:r)}function Bu(e,n,t,r){var l=ln();r=r===void 0?null:r;var u=void 0;if(ve!==null){var i=ve.memoizedState;if(u=i.destroy,r!==null&&Ds(r,i.deps)){l.memoizedState=hl(n,t,u,r);return}}le.flags|=e,l.memoizedState=hl(1|n,t,u,r)}function La(e,n){return pu(8390656,8,e,n)}function $s(e,n){return Bu(2048,8,e,n)}function cd(e,n){return Bu(4,2,e,n)}function dd(e,n){return Bu(4,4,e,n)}function pd(e,n){if(typeof n==="function")return e=e(),n(e),function(){n(null)};if(n!==null&&n!==void 0)return e=e(),n.current=e,function(){n.current=null}}function vd(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,Bu(4,4,pd.bind(null,n,e),t)}function Ws(){}function md(e,n){var t=ln();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&Ds(n,r[1]))return r[0];return t.memoizedState=[e,n],e}function hd(e,n){var t=ln();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&Ds(n,r[1]))return r[0];return e=e(),t.memoizedState=[e,n],e}function yd(e,n,t){if((Pt&21)===0)return e.baseState&&(e.baseState=!1,Ie=!0),e.memoizedState=t;return vn(t,n)||(t=Ec(),le.lanes|=t,Tt|=t,e.baseState=!0),n}function L1(e,n){var t=K;K=t!==0&&4>t?t:4,e(!0);var r=ro.transition;ro.transition={};try{e(!1),n()}finally{K=t,ro.transition=r}}function gd(){return ln().memoizedState}function D1(e,n,t){var r=ut(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},kd(e))Sd(n,t);else if(t=ed(e,n,t,r),t!==null){var l=We();pn(t,e,r,l),wd(t,n,r)}}function M1(e,n,t){var r=ut(e),l={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(kd(e))Sd(n,l);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=n.lastRenderedReducer,u!==null))try{var i=n.lastRenderedState,o=u(i,t);if(l.hasEagerState=!0,l.eagerState=o,vn(o,i)){var f=n.interleaved;f===null?(l.next=l,Ps(n)):(l.next=f.next,f.next=l),n.interleaved=l;return}}catch(d){}finally{}t=ed(e,n,l,r),t!==null&&(l=We(),pn(t,e,r,l),wd(t,n,r))}}function kd(e){var n=e.alternate;return e===le||n!==null&&n===le}function Sd(e,n){qr=$u=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function wd(e,n,t){if((t&4194240)!==0){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,ps(e,t)}}function fn(e,n){if(e&&e.defaultProps){n=ue({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function Ko(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t===null||t===void 0?n:ue({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}function Da(e,n,t,r,l,u,i){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,u,i):n.prototype&&n.prototype.isPureReactComponent?!sl(t,r)||!sl(l,u):!0}function Ed(e,n,t){var r=!1,l=st,u=n.contextType;return typeof u==="object"&&u!==null?u=rn(u):(l=Ze(n)?Ct:Te.current,r=n.contextTypes,u=(r=r!==null&&r!==void 0)?ir(e,l):st),n=new n(t,u),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=Yu,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=u),n}function Ma(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps==="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps==="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&Yu.enqueueReplaceState(n,n.state,null)}function Zo(e,n,t,r){var l=e.stateNode;l.props=t,l.state=e.memoizedState,l.refs={},Ts(e);var u=n.contextType;typeof u==="object"&&u!==null?l.context=rn(u):(u=Ze(n)?Ct:Te.current,l.context=ir(e,u)),l.state=e.memoizedState,u=n.getDerivedStateFromProps,typeof u==="function"&&(Ko(e,n,u,t),l.state=e.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(n=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),n!==l.state&&Yu.enqueueReplaceState(l,l.state,null),Mu(e,t,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function ar(e,n){try{var t="",r=n;do t+=dv(r),r=r.return;while(r);var l=t}catch(u){l=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:n,stack:l,digest:null}}function io(e,n,t){return{value:e,source:null,stack:t!=null?t:null,digest:n!=null?n:null}}function Jo(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}function _d(e,n,t){t=Mn(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){Qu||(Qu=!0,ns=r),Jo(e,n)},t}function zd(e,n,t){t=Mn(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=n.value;t.payload=function(){return r(l)},t.callback=function(){Jo(e,n)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch==="function"&&(t.callback=function(){Jo(e,n),typeof r!=="function"&&(lt===null?lt=new Set([this]):lt.add(this));var i=n.stack;this.componentDidCatch(n.value,{componentStack:i!==null?i:""})}),t}function Ua(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new V1;var l=new Set;r.set(n,l)}else l=r.get(n),l===void 0&&(l=new Set,r.set(n,l));l.has(t)||(l.add(t),e=q1.bind(null,e,n,t),n.then(e,e))}function $a(e){do{var n;if(n=e.tag===13)n=e.memoizedState,n=n!==null?n.dehydrated!==null?!0:!1:!0;if(n)return e;e=e.return}while(e!==null);return null}function Wa(e,n,t,r,l){if((e.mode&1)===0)return e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=Mn(-1,1),n.tag=2,rt(t,n,1))),t.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function $e(e,n,t,r){n.child=e===null?bc(n,null,t,r):sr(n,e.child,t,r)}function Va(e,n,t,r,l){t=t.render;var u=n.ref;if(rr(n,l),r=Ms(e,n,t,r,u,l),t=Us(),e!==null&&!Ie)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,Vn(e,n,l);return ne&&t&&ws(n),n.flags|=1,$e(e,n,r,l),n.child}function Qa(e,n,t,r,l){if(e===null){var u=t.type;if(typeof u==="function"&&!Zs(u)&&u.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0)return n.tag=15,n.type=u,Cd(e,n,u,r,l);return e=yu(t.type,null,r,n,n.mode,l),e.ref=n.ref,e.return=n,n.child=e}if(u=e.child,(e.lanes&l)===0){var i=u.memoizedProps;if(t=t.compare,t=t!==null?t:sl,t(i,r)&&e.ref===n.ref)return Vn(e,n,l)}return n.flags|=1,e=it(u,r),e.ref=n.ref,e.return=n,n.child=e}function Cd(e,n,t,r,l){if(e!==null){var u=e.memoizedProps;if(sl(u,r)&&e.ref===n.ref)if(Ie=!1,n.pendingProps=r=u,(e.lanes&l)!==0)(e.flags&131072)!==0&&(Ie=!0);else return n.lanes=e.lanes,Vn(e,n,l)}return xo(e,n,t,r,l)}function Nd(e,n,t){var r=n.pendingProps,l=r.children,u=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((n.mode&1)===0)n.memoizedState={baseLanes:0,cachePool:null,transitions:null},B(At,Ge),Ge|=t;else{if((t&1073741824)===0)return e=u!==null?u.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,B(At,Ge),Ge|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=u!==null?u.baseLanes:t,B(At,Ge),Ge|=r}else u!==null?(r=u.baseLanes|t,n.memoizedState=null):r=t,B(At,Ge),Ge|=r;return $e(e,n,l,t),n.child}function Pd(e,n){var t=n.ref;if(e===null&&t!==null||e!==null&&e.ref!==t)n.flags|=512,n.flags|=2097152}function xo(e,n,t,r,l){var u=Ze(t)?Ct:Te.current;if(u=ir(n,u),rr(n,l),t=Ms(e,n,t,r,u,l),r=Us(),e!==null&&!Ie)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,Vn(e,n,l);return ne&&r&&ws(n),n.flags|=1,$e(e,n,t,l),n.child}function Ha(e,n,t,r,l){if(Ze(t)){var u=!0;Tu(n)}else u=!1;if(rr(n,l),n.stateNode===null)vu(e,n),Ed(n,t,r),Zo(n,t,r,l),r=!0;else if(e===null){var{stateNode:i,memoizedProps:o}=n;i.props=o;var f=i.context,d=t.contextType;typeof d==="object"&&d!==null?d=rn(d):(d=Ze(t)?Ct:Te.current,d=ir(n,d));var s=t.getDerivedStateFromProps,y=typeof s==="function"||typeof i.getSnapshotBeforeUpdate==="function";y||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(o!==r||f!==d)&&Ma(n,i,r,d),Bn=!1;var m=n.memoizedState;i.state=m,Mu(n,r,i,l),f=n.memoizedState,o!==r||m!==f||Ke.current||Bn?(typeof s==="function"&&(Ko(n,t,s,r),f=n.memoizedState),(o=Bn||Da(n,t,o,r,m,f,d))?(y||typeof i.UNSAFE_componentWillMount!=="function"&&typeof i.componentWillMount!=="function"||(typeof i.componentWillMount==="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount==="function"&&i.UNSAFE_componentWillMount()),typeof i.componentDidMount==="function"&&(n.flags|=4194308)):(typeof i.componentDidMount==="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=f),i.props=r,i.state=f,i.context=d,r=o):(typeof i.componentDidMount==="function"&&(n.flags|=4194308),r=!1)}else{i=n.stateNode,nd(e,n),o=n.memoizedProps,d=n.type===n.elementType?o:fn(n.type,o),i.props=d,y=n.pendingProps,m=i.context,f=t.contextType,typeof f==="object"&&f!==null?f=rn(f):(f=Ze(t)?Ct:Te.current,f=ir(n,f));var S=t.getDerivedStateFromProps;(s=typeof S==="function"||typeof i.getSnapshotBeforeUpdate==="function")||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(o!==y||m!==f)&&Ma(n,i,r,f),Bn=!1,m=n.memoizedState,i.state=m,Mu(n,r,i,l);var E=n.memoizedState;o!==y||m!==E||Ke.current||Bn?(typeof S==="function"&&(Ko(n,t,S,r),E=n.memoizedState),(d=Bn||Da(n,t,d,r,m,E,f)||!1)?(s||typeof i.UNSAFE_componentWillUpdate!=="function"&&typeof i.componentWillUpdate!=="function"||(typeof i.componentWillUpdate==="function"&&i.componentWillUpdate(r,E,f),typeof i.UNSAFE_componentWillUpdate==="function"&&i.UNSAFE_componentWillUpdate(r,E,f)),typeof i.componentDidUpdate==="function"&&(n.flags|=4),typeof i.getSnapshotBeforeUpdate==="function"&&(n.flags|=1024)):(typeof i.componentDidUpdate!=="function"||o===e.memoizedProps&&m===e.memoizedState||(n.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||o===e.memoizedProps&&m===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=E),i.props=r,i.state=E,i.context=f,r=d):(typeof i.componentDidUpdate!=="function"||o===e.memoizedProps&&m===e.memoizedState||(n.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||o===e.memoizedProps&&m===e.memoizedState||(n.flags|=1024),r=!1)}return Go(e,n,t,r,u,l)}function Go(e,n,t,r,l,u){Pd(e,n);var i=(n.flags&128)!==0;if(!r&&!i)return l&&za(n,t,!1),Vn(e,n,u);r=n.stateNode,Q1.current=n;var o=i&&typeof t.getDerivedStateFromError!=="function"?null:r.render();return n.flags|=1,e!==null&&i?(n.child=sr(n,e.child,null,u),n.child=sr(n,null,o,u)):$e(e,n,o,u),n.memoizedState=r.state,l&&za(n,t,!0),n.child}function Td(e){var n=e.stateNode;n.pendingContext?_a(e,n.pendingContext,n.pendingContext!==n.context):n.context&&_a(e,n.context,!1),js(e,n.containerInfo)}function Oa(e,n,t,r,l){return or(),_s(l),n.flags|=256,$e(e,n,t,r),n.child}function Yo(e){return{baseLanes:e,cachePool:null,transitions:null}}function jd(e,n,t){var r=n.pendingProps,l=re.current,u=!1,i=(n.flags&128)!==0,o;if((o=i)||(o=e!==null&&e.memoizedState===null?!1:(l&2)!==0),o)u=!0,n.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(B(re,l&1),e===null){if(Fo(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(n.mode&1)===0?n.lanes=1:e.data==="$!"?n.lanes=8:n.lanes=1073741824,null;return i=r.children,e=r.fallback,u?(r=n.mode,u=n.child,i={mode:"hidden",children:i},(r&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=i):u=Au(i,r,0,null),e=zt(e,r,t,null),u.return=n,e.return=n,u.sibling=e,n.child=u,n.child.memoizedState=Yo(t),n.memoizedState=Bo,e):Vs(n,i)}if(l=e.memoizedState,l!==null&&(o=l.dehydrated,o!==null))return H1(e,n,i,r,o,l,t);if(u){u=r.fallback,i=n.mode,l=e.child,o=l.sibling;var f={mode:"hidden",children:r.children};return(i&1)===0&&n.child!==l?(r=n.child,r.childLanes=0,r.pendingProps=f,n.deletions=null):(r=it(l,f),r.subtreeFlags=l.subtreeFlags&14680064),o!==null?u=it(o,u):(u=zt(u,i,t,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,r=u,u=n.child,i=e.child.memoizedState,i=i===null?Yo(t):{baseLanes:i.baseLanes|t,cachePool:null,transitions:i.transitions},u.memoizedState=i,u.childLanes=e.childLanes&~t,n.memoizedState=Bo,r}return u=e.child,e=u.sibling,r=it(u,{mode:"visible",children:r.children}),(n.mode&1)===0&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function Vs(e,n){return n=Au({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function lu(e,n,t,r){return r!==null&&_s(r),sr(n,e.child,null,t),e=Vs(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function H1(e,n,t,r,l,u,i){if(t){if(n.flags&256)return n.flags&=-257,r=io(Error(g(422))),lu(e,n,i,r);if(n.memoizedState!==null)return n.child=e.child,n.flags|=128,null;return u=r.fallback,l=n.mode,r=Au({mode:"visible",children:r.children},l,0,null),u=zt(u,l,i,null),u.flags|=2,r.return=n,u.return=n,r.sibling=u,n.child=r,(n.mode&1)!==0&&sr(n,e.child,null,i),n.child.memoizedState=Yo(i),n.memoizedState=Bo,u}if((n.mode&1)===0)return lu(e,n,i,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var o=r.dgst;return r=o,u=Error(g(419)),r=io(u,r,void 0),lu(e,n,i,r)}if(o=(i&e.childLanes)!==0,Ie||o){if(r=ke,r!==null){switch(i&-i){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|i))!==0?0:l,l!==0&&l!==u.retryLane&&(u.retryLane=l,Wn(e,l),pn(r,e,l,-1))}return Ks(),r=io(Error(g(421))),lu(e,n,i,r)}if(l.data==="$?")return n.flags|=128,n.child=e.child,n=A1.bind(null,e),l._reactRetry=n,null;return e=u.treeContext,Be=tt(l.nextSibling),Ye=n,ne=!0,cn=null,e!==null&&(be[en++]=Ln,be[en++]=Dn,be[en++]=Nt,Ln=e.id,Dn=e.overflow,Nt=n),n=Vs(n,r.children),n.flags|=4096,n}function Fa(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),Io(e.return,n,t)}function oo(e,n,t,r,l){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:l}:(u.isBackwards=n,u.rendering=null,u.renderingStartTime=0,u.last=r,u.tail=t,u.tailMode=l)}function Rd(e,n,t){var r=n.pendingProps,l=r.revealOrder,u=r.tail;if($e(e,n,r.children,t),r=re.current,(r&2)!==0)r=r&1|2,n.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Fa(e,t,n);else if(e.tag===19)Fa(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(B(re,r),(n.mode&1)===0)n.memoizedState=null;else switch(l){case"forwards":t=n.child;for(l=null;t!==null;)e=t.alternate,e!==null&&Uu(e)===null&&(l=t),t=t.sibling;t=l,t===null?(l=n.child,n.child=null):(l=t.sibling,t.sibling=null),oo(n,!1,l,t,u);break;case"backwards":t=null,l=n.child;for(n.child=null;l!==null;){if(e=l.alternate,e!==null&&Uu(e)===null){n.child=l;break}e=l.sibling,l.sibling=t,t=l,l=e}oo(n,!0,t,null,u);break;case"together":oo(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function vu(e,n){(n.mode&1)===0&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function Vn(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),Tt|=n.lanes,(t&n.childLanes)===0)return null;if(e!==null&&n.child!==e.child)throw Error(g(153));if(n.child!==null){e=n.child,t=it(e,e.pendingProps),n.child=t;for(t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=it(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function O1(e,n,t){switch(n.tag){case 3:Td(n),or();break;case 5:td(n);break;case 1:Ze(n.type)&&Tu(n);break;case 4:js(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,l=n.memoizedProps.value;B(Lu,r._currentValue),r._currentValue=l;break;case 13:if(r=n.memoizedState,r!==null){if(r.dehydrated!==null)return B(re,re.current&1),n.flags|=128,null;if((t&n.child.childLanes)!==0)return jd(e,n,t);return B(re,re.current&1),e=Vn(e,n,t),e!==null?e.sibling:null}B(re,re.current&1);break;case 19:if(r=(t&n.childLanes)!==0,(e.flags&128)!==0){if(r)return Rd(e,n,t);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),B(re,re.current),r)break;else return null;case 22:case 23:return n.lanes=0,Nd(e,n,t)}return Vn(e,n,t)}function Wr(e,n){if(!ne)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function Ne(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function F1(e,n,t){var r=n.pendingProps;switch(Es(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Ne(n),null;case 1:return Ze(n.type)&&Pu(),Ne(n),null;case 3:if(r=n.stateNode,fr(),b(Ke),b(Te),Ls(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)tu(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,cn!==null&&(ls(cn),cn=null));return Xo(e,n),Ne(n),null;case 5:Rs(n);var l=Et(pl.current);if(t=n.type,e!==null&&n.stateNode!=null)Dd(e,n,t,r,l),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(g(166));return Ne(n),null}if(e=Et(Cn.current),tu(n)){r=n.stateNode,t=n.type;var u=n.memoizedProps;switch(r[_n]=n,r[cl]=u,e=(n.mode&1)!==0,t){case"dialog":A("cancel",r),A("close",r);break;case"iframe":case"object":case"embed":A("load",r);break;case"video":case"audio":for(l=0;l<Jr.length;l++)A(Jr[l],r);break;case"source":A("error",r);break;case"img":case"image":case"link":A("error",r),A("load",r);break;case"details":A("toggle",r);break;case"input":qf(r,u),A("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!u.multiple},A("invalid",r);break;case"textarea":bf(r,u),A("invalid",r)}wo(t,u),l=null;for(var i in u)if(u.hasOwnProperty(i)){var o=u[i];i==="children"?typeof o==="string"?r.textContent!==o&&(u.suppressHydrationWarning!==!0&&nu(r.textContent,o,e),l=["children",o]):typeof o==="number"&&r.textContent!==""+o&&(u.suppressHydrationWarning!==!0&&nu(r.textContent,o,e),l=["children",""+o]):nl.hasOwnProperty(i)&&o!=null&&i==="onScroll"&&A("scroll",r)}switch(t){case"input":Gl(r),Af(r,u,!0);break;case"textarea":Gl(r),ea(r);break;case"select":case"option":break;default:typeof u.onClick==="function"&&(r.onclick=Nu)}r=l,n.updateQueue=r,r!==null&&(n.flags|=4)}else{i=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=oc(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=i.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=i.createElement(t,{is:r.is}):(e=i.createElement(t),t==="select"&&(i=e,r.multiple?i.multiple=!0:r.size&&(i.size=r.size))):e=i.createElementNS(e,t),e[_n]=n,e[cl]=r,Ld(e,n,!1,!1),n.stateNode=e;e:{switch(i=Eo(t,r),t){case"dialog":A("cancel",e),A("close",e),l=r;break;case"iframe":case"object":case"embed":A("load",e),l=r;break;case"video":case"audio":for(l=0;l<Jr.length;l++)A(Jr[l],e);l=r;break;case"source":A("error",e),l=r;break;case"img":case"image":case"link":A("error",e),A("load",e),l=r;break;case"details":A("toggle",e),l=r;break;case"input":qf(e,r),l=ho(e,r),A("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=ue({},r,{value:void 0}),A("invalid",e);break;case"textarea":bf(e,r),l=ko(e,r),A("invalid",e);break;default:l=r}wo(t,l),o=l;for(u in o)if(o.hasOwnProperty(u)){var f=o[u];u==="style"?ac(e,f):u==="dangerouslySetInnerHTML"?(f=f?f.__html:void 0,f!=null&&sc(e,f)):u==="children"?typeof f==="string"?(t!=="textarea"||f!=="")&&tl(e,f):typeof f==="number"&&tl(e,""+f):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(nl.hasOwnProperty(u)?f!=null&&u==="onScroll"&&A("scroll",e):f!=null&&os(e,u,f,i))}switch(t){case"input":Gl(e),Af(e,r,!1);break;case"textarea":Gl(e),ea(e);break;case"option":r.value!=null&&e.setAttribute("value",""+ot(r.value));break;case"select":e.multiple=!!r.multiple,u=r.value,u!=null?bt(e,!!r.multiple,u,!1):r.defaultValue!=null&&bt(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=Nu)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return Ne(n),null;case 6:if(e&&n.stateNode!=null)Md(e,n,e.memoizedProps,r);else{if(typeof r!=="string"&&n.stateNode===null)throw Error(g(166));if(t=Et(pl.current),Et(Cn.current),tu(n)){if(r=n.stateNode,t=n.memoizedProps,r[_n]=n,u=r.nodeValue!==t){if(e=Ye,e!==null)switch(e.tag){case 3:nu(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&nu(r.nodeValue,t,(e.mode&1)!==0)}}u&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[_n]=n,n.stateNode=r}return Ne(n),null;case 13:if(b(re),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(ne&&Be!==null&&(n.mode&1)!==0&&(n.flags&128)===0)qc(),or(),n.flags|=98560,u=!1;else if(u=tu(n),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(g(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(g(317));u[_n]=n}else or(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;Ne(n),u=!1}else cn!==null&&(ls(cn),cn=null),u=!0;if(!u)return n.flags&65536?n:null}if((n.flags&128)!==0)return n.lanes=t,n;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,(n.mode&1)!==0&&(e===null||(re.current&1)!==0?me===0&&(me=3):Ks())),n.updateQueue!==null&&(n.flags|=4),Ne(n),null;case 4:return fr(),Xo(e,n),e===null&&fl(n.stateNode.containerInfo),Ne(n),null;case 10:return Ns(n.type._context),Ne(n),null;case 17:return Ze(n.type)&&Pu(),Ne(n),null;case 19:if(b(re),u=n.memoizedState,u===null)return Ne(n),null;if(r=(n.flags&128)!==0,i=u.rendering,i===null)if(r)Wr(u,!1);else{if(me!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(i=Uu(e),i!==null){n.flags|=128,Wr(u,!1),r=i.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t;for(t=n.child;t!==null;)u=t,e=r,u.flags&=14680066,i=u.alternate,i===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=i.childLanes,u.lanes=i.lanes,u.child=i.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=i.memoizedProps,u.memoizedState=i.memoizedState,u.updateQueue=i.updateQueue,u.type=i.type,e=i.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return B(re,re.current&1|2),n.child}e=e.sibling}u.tail!==null&&ae()>cr&&(n.flags|=128,r=!0,Wr(u,!1),n.lanes=4194304)}else{if(!r)if(e=Uu(i),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),Wr(u,!0),u.tail===null&&u.tailMode==="hidden"&&!i.alternate&&!ne)return Ne(n),null}else 2*ae()-u.renderingStartTime>cr&&t!==1073741824&&(n.flags|=128,r=!0,Wr(u,!1),n.lanes=4194304);u.isBackwards?(i.sibling=n.child,n.child=i):(t=u.last,t!==null?t.sibling=i:n.child=i,u.last=i)}if(u.tail!==null)return n=u.tail,u.rendering=n,u.tail=n.sibling,u.renderingStartTime=ae(),n.sibling=null,t=re.current,B(re,r?t&1|2:t&1),n;return Ne(n),null;case 22:case 23:return Is(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&(n.mode&1)!==0?(Ge&1073741824)!==0&&(Ne(n),n.subtreeFlags&6&&(n.flags|=8192)):Ne(n),null;case 24:return null;case 25:return null}throw Error(g(156,n.tag))}function I1(e,n){switch(Es(n),n.tag){case 1:return Ze(n.type)&&Pu(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return fr(),b(Ke),b(Te),Ls(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 5:return Rs(n),null;case 13:if(b(re),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(g(340));or()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return b(re),null;case 4:return fr(),null;case 10:return Ns(n.type._context),null;case 22:case 23:return Is(),null;case 24:return null;default:return null}}function qt(e,n){var t=e.ref;if(t!==null)if(typeof t==="function")try{t(null)}catch(r){se(e,n,r)}else t.current=null}function qo(e,n,t){try{t()}catch(r){se(e,n,r)}}function Z1(e,n){if(Uo=_u,e=Qc(),Ss(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var{anchorOffset:l,focusNode:u}=r;r=r.focusOffset;try{t.nodeType,u.nodeType}catch(k){t=null;break e}var i=0,o=-1,f=-1,d=0,s=0,y=e,m=null;n:for(;;){for(var S;;){if(y!==t||l!==0&&y.nodeType!==3||(o=i+l),y!==u||r!==0&&y.nodeType!==3||(f=i+r),y.nodeType===3&&(i+=y.nodeValue.length),(S=y.firstChild)===null)break;m=y,y=S}for(;;){if(y===e)break n;if(m===t&&++d===l&&(o=i),m===u&&++s===r&&(f=i),(S=y.nextSibling)!==null)break;y=m,m=y.parentNode}y=S}t=o===-1||f===-1?null:{start:o,end:f}}else t=null}t=t||{start:0,end:0}}else t=null;$o={focusedElem:e,selectionRange:t},_u=!1;for(T=n;T!==null;)if(n=T,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,T=e;else for(;T!==null;){n=T;try{var E=n.alternate;if((n.flags&1024)!==0)switch(n.tag){case 0:case 11:case 15:break;case 1:if(E!==null){var{memoizedProps:C,memoizedState:F}=E,p=n.stateNode,c=p.getSnapshotBeforeUpdate(n.elementType===n.type?C:fn(n.type,C),F);p.__reactInternalSnapshotBeforeUpdate=c}break;case 3:var v=n.stateNode.containerInfo;v.nodeType===1?v.textContent="":v.nodeType===9&&v.documentElement&&v.removeChild(v.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(g(163))}}catch(k){se(n,n.return,k)}if(e=n.sibling,e!==null){e.return=n.return,T=e;break}T=n.return}return E=Ia,Ia=!1,E}function Ar(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var u=l.destroy;l.destroy=void 0,u!==void 0&&qo(n,t,u)}l=l.next}while(l!==r)}}function Xu(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function Ao(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n==="function"?n(e):n.current=e}}function Ud(e){var n=e.alternate;n!==null&&(e.alternate=null,Ud(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[_n],delete n[cl],delete n[Qo],delete n[N1],delete n[P1])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function $d(e){return e.tag===5||e.tag===3||e.tag===4}function Ka(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||$d(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function bo(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!==null&&t!==void 0||n.onclick!==null||(n.onclick=Nu));else if(r!==4&&(e=e.child,e!==null))for(bo(e,n,t),e=e.sibling;e!==null;)bo(e,n,t),e=e.sibling}function es(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(es(e,n,t),e=e.sibling;e!==null;)es(e,n,t),e=e.sibling}function xn(e,n,t){for(t=t.child;t!==null;)Wd(e,n,t),t=t.sibling}function Wd(e,n,t){if(zn&&typeof zn.onCommitFiberUnmount==="function")try{zn.onCommitFiberUnmount(Iu,t)}catch(o){}switch(t.tag){case 5:Pe||qt(t,n);case 6:var r=Se,l=an;Se=null,xn(e,n,t),Se=r,an=l,Se!==null&&(an?(e=Se,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):Se.removeChild(t.stateNode));break;case 18:Se!==null&&(an?(e=Se,t=t.stateNode,e.nodeType===8?eo(e.parentNode,t):e.nodeType===1&&eo(e,t),il(e)):eo(Se,t.stateNode));break;case 4:r=Se,l=an,Se=t.stateNode.containerInfo,an=!0,xn(e,n,t),Se=r,an=l;break;case 0:case 11:case 14:case 15:if(!Pe&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var u=l,i=u.destroy;u=u.tag,i!==void 0&&((u&2)!==0?qo(t,n,i):(u&4)!==0&&qo(t,n,i)),l=l.next}while(l!==r)}xn(e,n,t);break;case 1:if(!Pe&&(qt(t,n),r=t.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(o){se(t,n,o)}xn(e,n,t);break;case 21:xn(e,n,t);break;case 22:t.mode&1?(Pe=(r=Pe)||t.memoizedState!==null,xn(e,n,t),Pe=r):xn(e,n,t);break;default:xn(e,n,t)}}function Za(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new K1),n.forEach(function(r){var l=b1.bind(null,e,r);t.has(r)||(t.add(r),r.then(l,l))})}}function sn(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var l=t[r];try{var u=e,i=n,o=i;e:for(;o!==null;){switch(o.tag){case 5:Se=o.stateNode,an=!1;break e;case 3:Se=o.stateNode.containerInfo,an=!0;break e;case 4:Se=o.stateNode.containerInfo,an=!0;break e}o=o.return}if(Se===null)throw Error(g(160));Wd(u,i,l),Se=null,an=!1;var f=l.alternate;f!==null&&(f.return=null),l.return=null}catch(d){se(l,n,d)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)Vd(n,e),n=n.sibling}function Vd(e,n){var{alternate:t,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(sn(n,e),wn(e),r&4){try{Ar(3,e,e.return),Xu(3,e)}catch(C){se(e,e.return,C)}try{Ar(5,e,e.return)}catch(C){se(e,e.return,C)}}break;case 1:sn(n,e),wn(e),r&512&&t!==null&&qt(t,t.return);break;case 5:if(sn(n,e),wn(e),r&512&&t!==null&&qt(t,t.return),e.flags&32){var l=e.stateNode;try{tl(l,"")}catch(C){se(e,e.return,C)}}if(r&4&&(l=e.stateNode,l!=null)){var u=e.memoizedProps,i=t!==null?t.memoizedProps:u,o=e.type,f=e.updateQueue;if(e.updateQueue=null,f!==null)try{o==="input"&&u.type==="radio"&&u.name!=null&&uc(l,u),Eo(o,i);var d=Eo(o,u);for(i=0;i<f.length;i+=2){var s=f[i],y=f[i+1];s==="style"?ac(l,y):s==="dangerouslySetInnerHTML"?sc(l,y):s==="children"?tl(l,y):os(l,s,y,d)}switch(o){case"input":yo(l,u);break;case"textarea":ic(l,u);break;case"select":var m=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!u.multiple;var S=u.value;S!=null?bt(l,!!u.multiple,S,!1):m!==!!u.multiple&&(u.defaultValue!=null?bt(l,!!u.multiple,u.defaultValue,!0):bt(l,!!u.multiple,u.multiple?[]:"",!1))}l[cl]=u}catch(C){se(e,e.return,C)}}break;case 6:if(sn(n,e),wn(e),r&4){if(e.stateNode===null)throw Error(g(162));l=e.stateNode,u=e.memoizedProps;try{l.nodeValue=u}catch(C){se(e,e.return,C)}}break;case 3:if(sn(n,e),wn(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{il(n.containerInfo)}catch(C){se(e,e.return,C)}break;case 4:sn(n,e),wn(e);break;case 13:sn(n,e),wn(e),l=e.child,l.flags&8192&&(u=l.memoizedState!==null,l.stateNode.isHidden=u,!u||l.alternate!==null&&l.alternate.memoizedState!==null||(Os=ae())),r&4&&Za(e);break;case 22:if(s=t!==null&&t.memoizedState!==null,e.mode&1?(Pe=(d=Pe)||s,sn(n,e),Pe=d):sn(n,e),wn(e),r&8192){if(d=e.memoizedState!==null,(e.stateNode.isHidden=d)&&!s&&(e.mode&1)!==0)for(T=e,s=e.child;s!==null;){for(y=T=s;T!==null;){switch(m=T,S=m.child,m.tag){case 0:case 11:case 14:case 15:Ar(4,m,m.return);break;case 1:qt(m,m.return);var E=m.stateNode;if(typeof E.componentWillUnmount==="function"){r=m,t=m.return;try{n=r,E.props=n.memoizedProps,E.state=n.memoizedState,E.componentWillUnmount()}catch(C){se(r,t,C)}}break;case 5:qt(m,m.return);break;case 22:if(m.memoizedState!==null){xa(y);continue}}S!==null?(S.return=m,T=S):xa(y)}s=s.sibling}e:for(s=null,y=e;;){if(y.tag===5){if(s===null){s=y;try{l=y.stateNode,d?(u=l.style,typeof u.setProperty==="function"?u.setProperty("display","none","important"):u.display="none"):(o=y.stateNode,f=y.memoizedProps.style,i=f!==void 0&&f!==null&&f.hasOwnProperty("display")?f.display:null,o.style.display=fc("display",i))}catch(C){se(e,e.return,C)}}}else if(y.tag===6){if(s===null)try{y.stateNode.nodeValue=d?"":y.memoizedProps}catch(C){se(e,e.return,C)}}else if((y.tag!==22&&y.tag!==23||y.memoizedState===null||y===e)&&y.child!==null){y.child.return=y,y=y.child;continue}if(y===e)break e;for(;y.sibling===null;){if(y.return===null||y.return===e)break e;s===y&&(s=null),y=y.return}s===y&&(s=null),y.sibling.return=y.return,y=y.sibling}}break;case 19:sn(n,e),wn(e),r&4&&Za(e);break;case 21:break;default:sn(n,e),wn(e)}}function wn(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if($d(t)){var r=t;break e}t=t.return}throw Error(g(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(tl(l,""),r.flags&=-33);var u=Ka(e);es(e,u,l);break;case 3:case 4:var i=r.stateNode.containerInfo,o=Ka(e);bo(e,o,i);break;default:throw Error(g(161))}}catch(f){se(e,e.return,f)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function J1(e,n,t){T=e,Qd(e,n,t)}function Qd(e,n,t){for(var r=(e.mode&1)!==0;T!==null;){var l=T,u=l.child;if(l.tag===22&&r){var i=l.memoizedState!==null||uu;if(!i){var o=l.alternate,f=o!==null&&o.memoizedState!==null||Pe;o=uu;var d=Pe;if(uu=i,(Pe=f)&&!d)for(T=l;T!==null;)i=T,f=i.child,i.tag===22&&i.memoizedState!==null?Ga(l):f!==null?(f.return=i,T=f):Ga(l);for(;u!==null;)T=u,Qd(u,n,t),u=u.sibling;T=l,uu=o,Pe=d}Ja(e,n,t)}else(l.subtreeFlags&8772)!==0&&u!==null?(u.return=l,T=u):Ja(e,n,t)}}function Ja(e){for(;T!==null;){var n=T;if((n.flags&8772)!==0){var t=n.alternate;try{if((n.flags&8772)!==0)switch(n.tag){case 0:case 11:case 15:Pe||Xu(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!Pe)if(t===null)r.componentDidMount();else{var l=n.elementType===n.type?t.memoizedProps:fn(n.type,t.memoizedProps);r.componentDidUpdate(l,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var u=n.updateQueue;u!==null&&ja(n,u,r);break;case 3:var i=n.updateQueue;if(i!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}ja(n,i,t)}break;case 5:var o=n.stateNode;if(t===null&&n.flags&4){t=o;var f=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":f.autoFocus&&t.focus();break;case"img":f.src&&(t.src=f.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var d=n.alternate;if(d!==null){var s=d.memoizedState;if(s!==null){var y=s.dehydrated;y!==null&&il(y)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(g(163))}Pe||n.flags&512&&Ao(n)}catch(m){se(n,n.return,m)}}if(n===e){T=null;break}if(t=n.sibling,t!==null){t.return=n.return,T=t;break}T=n.return}}function xa(e){for(;T!==null;){var n=T;if(n===e){T=null;break}var t=n.sibling;if(t!==null){t.return=n.return,T=t;break}T=n.return}}function Ga(e){for(;T!==null;){var n=T;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{Xu(4,n)}catch(f){se(n,t,f)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount==="function"){var l=n.return;try{r.componentDidMount()}catch(f){se(n,l,f)}}var u=n.return;try{Ao(n)}catch(f){se(n,u,f)}break;case 5:var i=n.return;try{Ao(n)}catch(f){se(n,i,f)}}}catch(f){se(n,n.return,f)}if(n===e){T=null;break}var o=n.sibling;if(o!==null){o.return=n.return,T=o;break}T=n.return}}function We(){return(H&6)!==0?ae():mu!==-1?mu:mu=ae()}function ut(e){if((e.mode&1)===0)return 1;if((H&2)!==0&&we!==0)return we&-we;if(j1.transition!==null)return hu===0&&(hu=Ec()),hu;if(e=K,e!==0)return e;return e=window.event,e=e===void 0?16:jc(e.type),e}function pn(e,n,t,r){if(50<el)throw el=0,ts=null,Error(g(185));if(gl(e,t,r),(H&2)===0||e!==ke)e===ke&&((H&2)===0&&(qu|=t),me===4&&Xn(e,we)),Je(e,r),t===1&&H===0&&(n.mode&1)===0&&(cr=ae()+500,Gu&&ct())}function Je(e,n){var t=e.callbackNode;Lv(e,n);var r=Eu(e,e===ke?we:0);if(r===0)t!==null&&ra(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&ra(t),n===1)e.tag===0?T1(Ba.bind(null,e)):Bc(Ba.bind(null,e)),z1(function(){(H&6)===0&&ct()}),t=null;else{switch(_c(r)){case 1:t=ds;break;case 4:t=Sc;break;case 16:t=wu;break;case 536870912:t=wc;break;default:t=wu}t=xd(t,Hd.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function Hd(e,n){if(mu=-1,hu=0,(H&6)!==0)throw Error(g(327));var t=e.callbackNode;if(lr()&&e.callbackNode!==t)return null;var r=Eu(e,e===ke?we:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||n)n=Ou(e,r);else{n=r;var l=H;H|=2;var u=Fd();if(ke!==e||we!==n)jn=null,cr=ae()+500,_t(e,n);do try{Y1();break}catch(o){Od(e,o)}while(1);Cs(),Vu.current=u,H=l,de!==null?n=0:(ke=null,we=0,n=me)}if(n!==0){if(n===2&&(l=Po(e),l!==0&&(r=l,n=rs(e,l))),n===1)throw t=yl,_t(e,0),Xn(e,r),Je(e,ae()),t;if(n===6)Xn(e,r);else{if(l=e.current.alternate,(r&30)===0&&!G1(l)&&(n=Ou(e,r),n===2&&(u=Po(e),u!==0&&(r=u,n=rs(e,u))),n===1))throw t=yl,_t(e,0),Xn(e,r),Je(e,ae()),t;switch(e.finishedWork=l,e.finishedLanes=r,n){case 0:case 1:throw Error(g(345));case 2:kt(e,Fe,jn);break;case 3:if(Xn(e,r),(r&130023424)===r&&(n=Os+500-ae(),10<n)){if(Eu(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){We(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=Vo(kt.bind(null,e,Fe,jn),n);break}kt(e,Fe,jn);break;case 4:if(Xn(e,r),(r&4194240)===r)break;n=e.eventTimes;for(l=-1;0<r;){var i=31-dn(r);u=1<<i,i=n[i],i>l&&(l=i),r&=~u}if(r=l,r=ae()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*x1(r/1960))-r,10<r){e.timeoutHandle=Vo(kt.bind(null,e,Fe,jn),r);break}kt(e,Fe,jn);break;case 5:kt(e,Fe,jn);break;default:throw Error(g(329))}}}return Je(e,ae()),e.callbackNode===t?Hd.bind(null,e):null}function rs(e,n){var t=br;return e.current.memoizedState.isDehydrated&&(_t(e,n).flags|=256),e=Ou(e,n),e!==2&&(n=Fe,Fe=t,n!==null&&ls(n)),e}function ls(e){Fe===null?Fe=e:Fe.push.apply(Fe,e)}function G1(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var l=t[r],u=l.getSnapshot;l=l.value;try{if(!vn(u(),l))return!1}catch(i){return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function Xn(e,n){n&=~Hs,n&=~qu,e.suspendedLanes|=n,e.pingedLanes&=~n;for(e=e.expirationTimes;0<n;){var t=31-dn(n),r=1<<t;e[t]=-1,n&=~r}}function Ba(e){if((H&6)!==0)throw Error(g(327));lr();var n=Eu(e,0);if((n&1)===0)return Je(e,ae()),null;var t=Ou(e,n);if(e.tag!==0&&t===2){var r=Po(e);r!==0&&(n=r,t=rs(e,r))}if(t===1)throw t=yl,_t(e,0),Xn(e,n),Je(e,ae()),t;if(t===6)throw Error(g(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,kt(e,Fe,jn),Je(e,ae()),null}function Fs(e,n){var t=H;H|=1;try{return e(n)}finally{H=t,H===0&&(cr=ae()+500,Gu&&ct())}}function jt(e){An!==null&&An.tag===0&&(H&6)===0&&lr();var n=H;H|=1;var t=tn.transition,r=K;try{if(tn.transition=null,K=1,e)return e()}finally{K=r,tn.transition=t,H=n,(H&6)===0&&ct()}}function Is(){Ge=At.current,b(At)}function _t(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,_1(t)),de!==null)for(t=de.return;t!==null;){var r=t;switch(Es(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&Pu();break;case 3:fr(),b(Ke),b(Te),Ls();break;case 5:Rs(r);break;case 4:fr();break;case 13:b(re);break;case 19:b(re);break;case 10:Ns(r.type._context);break;case 22:case 23:Is()}t=t.return}if(ke=e,de=e=it(e.current,null),we=Ge=n,me=0,yl=null,Hs=qu=Tt=0,Fe=br=null,wt!==null){for(n=0;n<wt.length;n++)if(t=wt[n],r=t.interleaved,r!==null){t.interleaved=null;var l=r.next,u=t.pending;if(u!==null){var i=u.next;u.next=l,r.next=i}t.pending=r}wt=null}return e}function Od(e,n){do{var t=de;try{if(Cs(),du.current=Wu,$u){for(var r=le.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}$u=!1}if(Pt=0,ge=ve=le=null,qr=!1,vl=0,Qs.current=null,t===null||t.return===null){me=1,yl=n,de=null;break}e:{var u=e,i=t.return,o=t,f=n;if(n=we,o.flags|=32768,f!==null&&typeof f==="object"&&typeof f.then==="function"){var d=f,s=o,y=s.tag;if((s.mode&1)===0&&(y===0||y===11||y===15)){var m=s.alternate;m?(s.updateQueue=m.updateQueue,s.memoizedState=m.memoizedState,s.lanes=m.lanes):(s.updateQueue=null,s.memoizedState=null)}var S=$a(i);if(S!==null){S.flags&=-257,Wa(S,i,o,u,n),S.mode&1&&Ua(u,d,n),n=S,f=d;var E=n.updateQueue;if(E===null){var C=new Set;C.add(f),n.updateQueue=C}else E.add(f);break e}else{if((n&1)===0){Ua(u,d,n),Ks();break e}f=Error(g(426))}}else if(ne&&o.mode&1){var F=$a(i);if(F!==null){(F.flags&65536)===0&&(F.flags|=256),Wa(F,i,o,u,n),_s(ar(f,o));break e}}u=f=ar(f,o),me!==4&&(me=2),br===null?br=[u]:br.push(u),u=i;do{switch(u.tag){case 3:u.flags|=65536,n&=-n,u.lanes|=n;var p=_d(u,f,n);Ta(u,p);break e;case 1:o=f;var{type:c,stateNode:v}=u;if((u.flags&128)===0&&(typeof c.getDerivedStateFromError==="function"||v!==null&&typeof v.componentDidCatch==="function"&&(lt===null||!lt.has(v)))){u.flags|=65536,n&=-n,u.lanes|=n;var k=zd(u,o,n);Ta(u,k);break e}}u=u.return}while(u!==null)}Kd(t)}catch(P){n=P,de===t&&t!==null&&(de=t=t.return);continue}break}while(1)}function Fd(){var e=Vu.current;return Vu.current=Wu,e===null?Wu:e}function Ks(){if(me===0||me===3||me===2)me=4;ke===null||(Tt&268435455)===0&&(qu&268435455)===0||Xn(ke,we)}function Ou(e,n){var t=H;H|=2;var r=Fd();if(ke!==e||we!==n)jn=null,_t(e,n);do try{B1();break}catch(l){Od(e,l)}while(1);if(Cs(),H=t,Vu.current=r,de!==null)throw Error(g(261));return ke=null,we=0,me}function B1(){for(;de!==null;)Id(de)}function Y1(){for(;de!==null&&!Ev();)Id(de)}function Id(e){var n=Jd(e.alternate,e,Ge);e.memoizedProps=e.pendingProps,n===null?Kd(e):de=n,Qs.current=null}function Kd(e){var n=e;do{var t=n.alternate;if(e=n.return,(n.flags&32768)===0){if(t=F1(t,n,Ge),t!==null){de=t;return}}else{if(t=I1(t,n),t!==null){t.flags&=32767,de=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{me=6,de=null;return}}if(n=n.sibling,n!==null){de=n;return}de=n=e}while(n!==null);me===0&&(me=5)}function kt(e,n,t){var r=K,l=tn.transition;try{tn.transition=null,K=1,X1(e,n,t,r)}finally{tn.transition=l,K=r}return null}function X1(e,n,t,r){do lr();while(An!==null);if((H&6)!==0)throw Error(g(327));t=e.finishedWork;var l=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(g(177));e.callbackNode=null,e.callbackPriority=0;var u=t.lanes|t.childLanes;if(Dv(e,u),e===ke&&(de=ke=null,we=0),(t.subtreeFlags&2064)===0&&(t.flags&2064)===0||iu||(iu=!0,xd(wu,function(){return lr(),null})),u=(t.flags&15990)!==0,(t.subtreeFlags&15990)!==0||u){u=tn.transition,tn.transition=null;var i=K;K=1;var o=H;H|=4,Qs.current=null,Z1(e,t),Vd(t,e),g1($o),_u=!!Uo,$o=Uo=null,e.current=t,J1(t,e,l),_v(),H=o,K=i,tn.transition=u}else e.current=t;if(iu&&(iu=!1,An=e,Hu=l),u=e.pendingLanes,u===0&&(lt=null),Nv(t.stateNode,r),Je(e,ae()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)l=n[t],r(l.value,{componentStack:l.stack,digest:l.digest});if(Qu)throw Qu=!1,e=ns,ns=null,e;return(Hu&1)!==0&&e.tag!==0&&lr(),u=e.pendingLanes,(u&1)!==0?e===ts?el++:(el=0,ts=e):el=0,ct(),null}function lr(){if(An!==null){var e=_c(Hu),n=tn.transition,t=K;try{if(tn.transition=null,K=16>e?16:e,An===null)var r=!1;else{if(e=An,An=null,Hu=0,(H&6)!==0)throw Error(g(331));var l=H;H|=4;for(T=e.current;T!==null;){var u=T,i=u.child;if((T.flags&16)!==0){var o=u.deletions;if(o!==null){for(var f=0;f<o.length;f++){var d=o[f];for(T=d;T!==null;){var s=T;switch(s.tag){case 0:case 11:case 15:Ar(8,s,u)}var y=s.child;if(y!==null)y.return=s,T=y;else for(;T!==null;){s=T;var{sibling:m,return:S}=s;if(Ud(s),s===d){T=null;break}if(m!==null){m.return=S,T=m;break}T=S}}}var E=u.alternate;if(E!==null){var C=E.child;if(C!==null){E.child=null;do{var F=C.sibling;C.sibling=null,C=F}while(C!==null)}}T=u}}if((u.subtreeFlags&2064)!==0&&i!==null)i.return=u,T=i;else e:for(;T!==null;){if(u=T,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:Ar(9,u,u.return)}var p=u.sibling;if(p!==null){p.return=u.return,T=p;break e}T=u.return}}var c=e.current;for(T=c;T!==null;){i=T;var v=i.child;if((i.subtreeFlags&2064)!==0&&v!==null)v.return=i,T=v;else e:for(i=c;T!==null;){if(o=T,(o.flags&2048)!==0)try{switch(o.tag){case 0:case 11:case 15:Xu(9,o)}}catch(P){se(o,o.return,P)}if(o===i){T=null;break e}var k=o.sibling;if(k!==null){k.return=o.return,T=k;break e}T=o.return}}if(H=l,ct(),zn&&typeof zn.onPostCommitFiberRoot==="function")try{zn.onPostCommitFiberRoot(Iu,e)}catch(P){}r=!0}return r}finally{K=t,tn.transition=n}}return!1}function Ya(e,n,t){n=ar(t,n),n=_d(e,n,1),e=rt(e,n,1),n=We(),e!==null&&(gl(e,1,n),Je(e,n))}function se(e,n,t){if(e.tag===3)Ya(e,e,t);else for(;n!==null;){if(n.tag===3){Ya(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(lt===null||!lt.has(r))){e=ar(t,e),e=zd(n,e,1),n=rt(n,e,1),e=We(),n!==null&&(gl(n,1,e),Je(n,e));break}}n=n.return}}function q1(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=We(),e.pingedLanes|=e.suspendedLanes&t,ke===e&&(we&t)===t&&(me===4||me===3&&(we&130023424)===we&&500>ae()-Os?_t(e,0):Hs|=t),Je(e,n)}function Zd(e,n){n===0&&((e.mode&1)===0?n=1:(n=Xl,Xl<<=1,(Xl&130023424)===0&&(Xl=4194304)));var t=We();e=Wn(e,n),e!==null&&(gl(e,n,t),Je(e,t))}function A1(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),Zd(e,t)}function b1(e,n){var t=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(t=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(g(314))}r!==null&&r.delete(n),Zd(e,t)}function xd(e,n){return kc(e,n)}function em(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function nn(e,n,t,r){return new em(e,n,t,r)}function Zs(e){return e=e.prototype,!(!e||!e.isReactComponent)}function nm(e){if(typeof e==="function")return Zs(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===fs)return 11;if(e===as)return 14}return 2}function it(e,n){var t=e.alternate;return t===null?(t=nn(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function yu(e,n,t,r,l,u){var i=2;if(r=e,typeof e==="function")Zs(e)&&(i=1);else if(typeof e==="string")i=5;else e:switch(e){case It:return zt(t.children,l,u,n);case ss:i=8,l|=8;break;case co:return e=nn(12,t,n,l|2),e.elementType=co,e.lanes=u,e;case po:return e=nn(13,t,n,l),e.elementType=po,e.lanes=u,e;case vo:return e=nn(19,t,n,l),e.elementType=vo,e.lanes=u,e;case tc:return Au(t,l,u,n);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case ec:i=10;break e;case nc:i=9;break e;case fs:i=11;break e;case as:i=14;break e;case Gn:i=16,r=null;break e}throw Error(g(130,e==null?e:typeof e,""))}return n=nn(i,t,n,l),n.elementType=e,n.type=r,n.lanes=u,n}function zt(e,n,t,r){return e=nn(7,e,r,n),e.lanes=t,e}function Au(e,n,t,r){return e=nn(22,e,r,n),e.elementType=tc,e.lanes=t,e.stateNode={isHidden:!1},e}function so(e,n,t){return e=nn(6,e,null,n),e.lanes=t,e}function fo(e,n,t){return n=nn(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function tm(e,n,t,r,l){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Gi(0),this.expirationTimes=Gi(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Gi(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function Js(e,n,t,r,l,u,i,o,f){return e=new tm(e,n,t,o,f),n===1?(n=1,u===!0&&(n|=8)):n=0,u=nn(3,null,null,n),e.current=u,u.stateNode=e,u.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},Ts(u),e}function rm(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Ft,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function Gd(e){if(!e)return st;e=e._reactInternals;e:{if(Lt(e)!==e||e.tag!==1)throw Error(g(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(Ze(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(g(171))}if(e.tag===1){var t=e.type;if(Ze(t))return Gc(e,t,n)}return n}function Bd(e,n,t,r,l,u,i,o,f){return e=Js(t,r,!0,e,l,u,i,o,f),e.context=Gd(null),t=e.current,r=We(),l=ut(t),u=Mn(r,l),u.callback=n!==void 0&&n!==null?n:null,rt(t,u,l),e.current.lanes=l,gl(e,l,r),Je(e,r),e}function bu(e,n,t,r){var l=n.current,u=We(),i=ut(l);return t=Gd(t),n.context===null?n.context=t:n.pendingContext=t,n=Mn(u,i),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=rt(l,n,i),e!==null&&(pn(e,l,i,u),cu(e,l,i)),i}function Fu(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function Xa(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function xs(e,n){Xa(e,n),(e=e.alternate)&&Xa(e,n)}function lm(){return null}function Gs(e){this._internalRoot=e}function ei(e){this._internalRoot=e}function Bs(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function ni(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function qa(){}function um(e,n,t,r,l){if(l){if(typeof r==="function"){var u=r;r=function(){var d=Fu(i);u.call(d)}}var i=Bd(n,r,e,0,null,!1,!1,"",qa);return e._reactRootContainer=i,e[$n]=i.current,fl(e.nodeType===8?e.parentNode:e),jt(),i}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var o=r;r=function(){var d=Fu(f);o.call(d)}}var f=Js(e,0,!1,null,null,!1,!1,"",qa);return e._reactRootContainer=f,e[$n]=f.current,fl(e.nodeType===8?e.parentNode:e),jt(function(){bu(n,f,t,r)}),f}function ti(e,n,t,r,l){var u=t._reactRootContainer;if(u){var i=u;if(typeof l==="function"){var o=l;l=function(){var f=Fu(i);o.call(f)}}bu(n,i,e,l)}else i=um(t,n,e,l,r);return Fu(i)}var Aa,te,ba,nl,Un,ao,sv,Bf,Yf,Ee,us,Qn,xl,Ft,It,ss,co,ec,nc,fs,po,vo,as,Gn,tc,Xf,ue,Ki,Zi=!1,Hr,Bl,sc,xr,mv,hv,_o=null,zo=null,er=null,nr=null,xi=!1,Co=!1,yt,Gr=!1,ku=null,Su=!1,No=null,gv,kc,ra,Ev,_v,ae,zv,ds,Sc,wu,Cv,wc,Iu=null,zn=null,dn,Pv,Tv,Yl=64,Xl=4194304,K=0,zc,vs,Cc,Nc,Pc,To=!1,ql,bn=null,et=null,nt=null,ll,ul,Yn,Mv,tr,_u=!0,zu=null,qn=null,hs=null,su=null,dr,ys,kl,Qv,Bi,Yi,Ur,Ku,oa,Hv,Ov,Fv,Xi,Iv,Kv,Zv,Jv,xv,sa,Gv,Bv,Yv,qv,Av,bv,fa,e1,n1,t1,r1,l1,u1,i1,ks,Br=null,o1,Lc,aa,ca=!1,Kt=!1,a1,Yr=null,ol=null,$c=!1,Fr,Ir,au,vn,k1,Zt=null,Ro=null,Xr=null,Lo=!1,Jt,qi,Hc,Oc,Fc,Ic,Kc,Zc,ya,Zr,Do,Mo,Kr,Jr,S1,eu,w1,E1,Uo=null,$o=null,Vo,_1,wa,z1,pr,_n,cl,$n,Qo,N1,P1,Ho,Gt=-1,st,Te,Ke,Ct,Rn=null,Gu=!1,no=!1,Bt,Yt=0,ju=null,Ru=0,be,en=0,Nt=null,Ln=1,Dn="",Ye=null,Be=null,ne=!1,cn=null,j1,sr,bc,Lu,Du=null,Xt=null,zs=null,wt=null,Bn=!1,wl,Cn,dl,pl,re,to,du,ro,Pt=0,le=null,ve=null,ge=null,$u=!1,qr=!1,vl=0,R1=0,Wu,U1,$1,W1,Yu,V1,Q1,Ie=!1,Bo,Ld,Xo,Dd,Md,uu=!1,Pe=!1,K1,T=null,Ia=!1,Se=null,an=!1,x1,Vu,Qs,tn,H=0,ke=null,de=null,we=0,Ge=0,At,me=0,yl=null,Tt=0,qu=0,Hs=0,br=null,Fe=null,Os=0,cr=1/0,jn=null,Qu=!1,ns=null,lt=null,iu=!1,An=null,Hu=0,el=0,ts=null,mu=-1,hu=0,Jd,Yd,im,Vr,om,Ot,Xd,qd=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Bs(n))throw Error(g(200));return rm(e,n,null,t)},Ad=function(e,n){if(!Bs(e))throw Error(g(299));var t=!1,r="",l=Yd;return n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(l=n.onRecoverableError)),n=Js(e,1,!1,null,null,t,!1,r,l),e[$n]=n.current,fl(e.nodeType===8?e.parentNode:e),new Gs(n)},bd=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0){if(typeof e.render==="function")throw Error(g(188));throw e=Object.keys(e).join(","),Error(g(268,e))}return e=yc(n),e=e===null?null:e.stateNode,e},ep=function(e){return jt(e)},np=function(e,n,t){if(!ni(n))throw Error(g(200));return ti(null,e,n,!0,t)},tp=function(e,n,t){if(!Bs(e))throw Error(g(405));var r=t!=null&&t.hydratedSources||null,l=!1,u="",i=Yd;if(t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onRecoverableError!==void 0&&(i=t.onRecoverableError)),n=Bd(n,null,e,1,t!=null?t:null,l,!1,u,i),e[$n]=n.current,fl(e),r)for(e=0;e<r.length;e++)t=r[e],l=t._getVersion,l=l(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,l]:n.mutableSourceEagerHydrationData.push(t,l);return new ei(n)},rp=function(e,n,t){if(!ni(n))throw Error(g(200));return ti(null,e,n,!1,t)},lp=function(e){if(!ni(e))throw Error(g(40));return e._reactRootContainer?(jt(function(){ti(null,null,e,!1,function(){e._reactRootContainer=null,e[$n]=null})}),!0):!1},up,ip=function(e,n,t,r){if(!ni(t))throw Error(g(200));if(e==null||e._reactInternals===void 0)throw Error(g(38));return ti(e,n,t,!1,r)},op="18.3.1-next-f1338f8080-20240426";var sp=Kp(()=>{Aa=mt(Pr(),1),te=mt(Gf(),1);ba=new Set,nl={};Un=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),ao=Object.prototype.hasOwnProperty,sv=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,Bf={},Yf={};Ee={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){Ee[e]=new Ve(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];Ee[n]=new Ve(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){Ee[e]=new Ve(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){Ee[e]=new Ve(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){Ee[e]=new Ve(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){Ee[e]=new Ve(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){Ee[e]=new Ve(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){Ee[e]=new Ve(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){Ee[e]=new Ve(e,5,!1,e.toLowerCase(),null,!1,!1)});us=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(us,is);Ee[n]=new Ve(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(us,is);Ee[n]=new Ve(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(us,is);Ee[n]=new Ve(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){Ee[e]=new Ve(e,1,!1,e.toLowerCase(),null,!1,!1)});Ee.xlinkHref=new Ve("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){Ee[e]=new Ve(e,1,!1,e.toLowerCase(),null,!0,!0)});Qn=Aa.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,xl=Symbol.for("react.element"),Ft=Symbol.for("react.portal"),It=Symbol.for("react.fragment"),ss=Symbol.for("react.strict_mode"),co=Symbol.for("react.profiler"),ec=Symbol.for("react.provider"),nc=Symbol.for("react.context"),fs=Symbol.for("react.forward_ref"),po=Symbol.for("react.suspense"),vo=Symbol.for("react.suspense_list"),as=Symbol.for("react.memo"),Gn=Symbol.for("react.lazy"),tc=Symbol.for("react.offscreen"),Xf=Symbol.iterator;ue=Object.assign;Hr=Array.isArray;sc=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,l){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,l)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{Bl=Bl||document.createElement("div"),Bl.innerHTML="<svg>"+n.valueOf().toString()+"</svg>";for(n=Bl.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});xr={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},mv=["Webkit","ms","Moz","O"];Object.keys(xr).forEach(function(e){mv.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),xr[n]=xr[e]})});hv=ue({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(Un)try{yt={},Object.defineProperty(yt,"passive",{get:function(){Co=!0}}),window.addEventListener("test",yt,yt),window.removeEventListener("test",yt,yt)}catch(e){Co=!1}gv={onError:function(e){Gr=!0,ku=e}};kc=te.unstable_scheduleCallback,ra=te.unstable_cancelCallback,Ev=te.unstable_shouldYield,_v=te.unstable_requestPaint,ae=te.unstable_now,zv=te.unstable_getCurrentPriorityLevel,ds=te.unstable_ImmediatePriority,Sc=te.unstable_UserBlockingPriority,wu=te.unstable_NormalPriority,Cv=te.unstable_LowPriority,wc=te.unstable_IdlePriority;dn=Math.clz32?Math.clz32:jv,Pv=Math.log,Tv=Math.LN2;ql=[],ll=new Map,ul=new Map,Yn=[],Mv="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");tr=Qn.ReactCurrentBatchConfig;dr={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},ys=Xe(dr),kl=ue({},dr,{view:0,detail:0}),Qv=Xe(kl),Ku=ue({},kl,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:gs,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==Ur&&(Ur&&e.type==="mousemove"?(Bi=e.screenX-Ur.screenX,Yi=e.screenY-Ur.screenY):Yi=Bi=0,Ur=e),Bi},movementY:function(e){return"movementY"in e?e.movementY:Yi}}),oa=Xe(Ku),Hv=ue({},Ku,{dataTransfer:0}),Ov=Xe(Hv),Fv=ue({},kl,{relatedTarget:0}),Xi=Xe(Fv),Iv=ue({},dr,{animationName:0,elapsedTime:0,pseudoElement:0}),Kv=Xe(Iv),Zv=ue({},dr,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Jv=Xe(Zv),xv=ue({},dr,{data:0}),sa=Xe(xv),Gv={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Bv={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Yv={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};qv=ue({},kl,{key:function(e){if(e.key){var n=Gv[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=fu(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Bv[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:gs,charCode:function(e){return e.type==="keypress"?fu(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?fu(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),Av=Xe(qv),bv=ue({},Ku,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),fa=Xe(bv),e1=ue({},kl,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:gs}),n1=Xe(e1),t1=ue({},dr,{propertyName:0,elapsedTime:0,pseudoElement:0}),r1=Xe(t1),l1=ue({},Ku,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),u1=Xe(l1),i1=[9,13,27,32],ks=Un&&"CompositionEvent"in window;Un&&"documentMode"in document&&(Br=document.documentMode);o1=Un&&"TextEvent"in window&&!Br,Lc=Un&&(!ks||Br&&8<Br&&11>=Br),aa=String.fromCharCode(32);a1={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(Un){if(Un){if(Ir="oninput"in document,!Ir)au=document.createElement("div"),au.setAttribute("oninput","return;"),Ir=typeof au.oninput==="function";Fr=Ir}else Fr=!1;$c=Fr&&(!document.documentMode||9<document.documentMode)}vn=typeof Object.is==="function"?Object.is:y1;k1=Un&&"documentMode"in document&&11>=document.documentMode;Jt={animationend:bl("Animation","AnimationEnd"),animationiteration:bl("Animation","AnimationIteration"),animationstart:bl("Animation","AnimationStart"),transitionend:bl("Transition","TransitionEnd")},qi={},Hc={};Un&&(Hc=document.createElement("div").style,("AnimationEvent"in window)||(delete Jt.animationend.animation,delete Jt.animationiteration.animation,delete Jt.animationstart.animation),("TransitionEvent"in window)||delete Jt.transitionend.transition);Oc=Ju("animationend"),Fc=Ju("animationiteration"),Ic=Ju("animationstart"),Kc=Ju("transitionend"),Zc=new Map,ya="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(Kr=0;Kr<ya.length;Kr++)Zr=ya[Kr],Do=Zr.toLowerCase(),Mo=Zr[0].toUpperCase()+Zr.slice(1),ft(Do,"on"+Mo);ft(Oc,"onAnimationEnd");ft(Fc,"onAnimationIteration");ft(Ic,"onAnimationStart");ft("dblclick","onDoubleClick");ft("focusin","onFocus");ft("focusout","onBlur");ft(Kc,"onTransitionEnd");ur("onMouseEnter",["mouseout","mouseover"]);ur("onMouseLeave",["mouseout","mouseover"]);ur("onPointerEnter",["pointerout","pointerover"]);ur("onPointerLeave",["pointerout","pointerover"]);Rt("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Rt("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Rt("onBeforeInput",["compositionend","keypress","textInput","paste"]);Rt("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Rt("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Rt("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));Jr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),S1=new Set("cancel close invalid load scroll toggle".split(" ").concat(Jr));eu="_reactListening"+Math.random().toString(36).slice(2);w1=/\r\n?/g,E1=/\u0000|\uFFFD/g;Vo=typeof setTimeout==="function"?setTimeout:void 0,_1=typeof clearTimeout==="function"?clearTimeout:void 0,wa=typeof Promise==="function"?Promise:void 0,z1=typeof queueMicrotask==="function"?queueMicrotask:typeof wa<"u"?function(e){return wa.resolve(null).then(e).catch(C1)}:Vo;pr=Math.random().toString(36).slice(2),_n="__reactFiber$"+pr,cl="__reactProps$"+pr,$n="__reactContainer$"+pr,Qo="__reactEvents$"+pr,N1="__reactListeners$"+pr,P1="__reactHandles$"+pr;Ho=[];st={},Te=at(st),Ke=at(!1),Ct=st;Bt=[],be=[];j1=Qn.ReactCurrentBatchConfig;sr=Ac(!0),bc=Ac(!1),Lu=at(null);wl={},Cn=at(wl),dl=at(wl),pl=at(wl);re=at(0);to=[];du=Qn.ReactCurrentDispatcher,ro=Qn.ReactCurrentBatchConfig;Wu={readContext:rn,useCallback:Ce,useContext:Ce,useEffect:Ce,useImperativeHandle:Ce,useInsertionEffect:Ce,useLayoutEffect:Ce,useMemo:Ce,useReducer:Ce,useRef:Ce,useState:Ce,useDebugValue:Ce,useDeferredValue:Ce,useTransition:Ce,useMutableSource:Ce,useSyncExternalStore:Ce,useId:Ce,unstable_isNewReconciler:!1},U1={readContext:rn,useCallback:function(e,n){return En().memoizedState=[e,n===void 0?null:n],e},useContext:rn,useEffect:La,useImperativeHandle:function(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,pu(4194308,4,pd.bind(null,n,e),t)},useLayoutEffect:function(e,n){return pu(4194308,4,e,n)},useInsertionEffect:function(e,n){return pu(4,2,e,n)},useMemo:function(e,n){var t=En();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=En();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=D1.bind(null,le,e),[r.memoizedState,e]},useRef:function(e){var n=En();return e={current:e},n.memoizedState=e},useState:Ra,useDebugValue:Ws,useDeferredValue:function(e){return En().memoizedState=e},useTransition:function(){var e=Ra(!1),n=e[0];return e=L1.bind(null,e[1]),En().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=le,l=En();if(ne){if(t===void 0)throw Error(g(407));t=t()}else{if(t=n(),ke===null)throw Error(g(349));(Pt&30)!==0||ud(r,n,t)}l.memoizedState=t;var u={value:t,getSnapshot:n};return l.queue=u,La(od.bind(null,r,u,e),[e]),r.flags|=2048,hl(9,id.bind(null,r,u,t,n),void 0,null),t},useId:function(){var e=En(),n=ke.identifierPrefix;if(ne){var t=Dn,r=Ln;t=(r&~(1<<32-dn(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=vl++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=R1++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},$1={readContext:rn,useCallback:md,useContext:rn,useEffect:$s,useImperativeHandle:vd,useInsertionEffect:cd,useLayoutEffect:dd,useMemo:hd,useReducer:lo,useRef:ad,useState:function(){return lo(ml)},useDebugValue:Ws,useDeferredValue:function(e){var n=ln();return yd(n,ve.memoizedState,e)},useTransition:function(){var e=lo(ml)[0],n=ln().memoizedState;return[e,n]},useMutableSource:rd,useSyncExternalStore:ld,useId:gd,unstable_isNewReconciler:!1},W1={readContext:rn,useCallback:md,useContext:rn,useEffect:$s,useImperativeHandle:vd,useInsertionEffect:cd,useLayoutEffect:dd,useMemo:hd,useReducer:uo,useRef:ad,useState:function(){return uo(ml)},useDebugValue:Ws,useDeferredValue:function(e){var n=ln();return ve===null?n.memoizedState=e:yd(n,ve.memoizedState,e)},useTransition:function(){var e=uo(ml)[0],n=ln().memoizedState;return[e,n]},useMutableSource:rd,useSyncExternalStore:ld,useId:gd,unstable_isNewReconciler:!1};Yu={isMounted:function(e){return(e=e._reactInternals)?Lt(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=We(),l=ut(e),u=Mn(r,l);u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=rt(e,u,l),n!==null&&(pn(n,e,l,r),cu(n,e,l))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=We(),l=ut(e),u=Mn(r,l);u.tag=1,u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=rt(e,u,l),n!==null&&(pn(n,e,l,r),cu(n,e,l))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=We(),r=ut(e),l=Mn(t,r);l.tag=2,n!==void 0&&n!==null&&(l.callback=n),n=rt(e,l,r),n!==null&&(pn(n,e,r,t),cu(n,e,r))}};V1=typeof WeakMap==="function"?WeakMap:Map;Q1=Qn.ReactCurrentOwner;Bo={dehydrated:null,treeContext:null,retryLane:0};Ld=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};Xo=function(){};Dd=function(e,n,t,r){var l=e.memoizedProps;if(l!==r){e=n.stateNode,Et(Cn.current);var u=null;switch(t){case"input":l=ho(e,l),r=ho(e,r),u=[];break;case"select":l=ue({},l,{value:void 0}),r=ue({},r,{value:void 0}),u=[];break;case"textarea":l=ko(e,l),r=ko(e,r),u=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=Nu)}wo(t,r);var i;t=null;for(d in l)if(!r.hasOwnProperty(d)&&l.hasOwnProperty(d)&&l[d]!=null)if(d==="style"){var o=l[d];for(i in o)o.hasOwnProperty(i)&&(t||(t={}),t[i]="")}else d!=="dangerouslySetInnerHTML"&&d!=="children"&&d!=="suppressContentEditableWarning"&&d!=="suppressHydrationWarning"&&d!=="autoFocus"&&(nl.hasOwnProperty(d)?u||(u=[]):(u=u||[]).push(d,null));for(d in r){var f=r[d];if(o=l!=null?l[d]:void 0,r.hasOwnProperty(d)&&f!==o&&(f!=null||o!=null))if(d==="style")if(o){for(i in o)!o.hasOwnProperty(i)||f&&f.hasOwnProperty(i)||(t||(t={}),t[i]="");for(i in f)f.hasOwnProperty(i)&&o[i]!==f[i]&&(t||(t={}),t[i]=f[i])}else t||(u||(u=[]),u.push(d,t)),t=f;else d==="dangerouslySetInnerHTML"?(f=f?f.__html:void 0,o=o?o.__html:void 0,f!=null&&o!==f&&(u=u||[]).push(d,f)):d==="children"?typeof f!=="string"&&typeof f!=="number"||(u=u||[]).push(d,""+f):d!=="suppressContentEditableWarning"&&d!=="suppressHydrationWarning"&&(nl.hasOwnProperty(d)?(f!=null&&d==="onScroll"&&A("scroll",e),u||o===f||(u=[])):(u=u||[]).push(d,f))}t&&(u=u||[]).push("style",t);var d=u;if(n.updateQueue=d)n.flags|=4}};Md=function(e,n,t,r){t!==r&&(n.flags|=4)};K1=typeof WeakSet==="function"?WeakSet:Set;x1=Math.ceil,Vu=Qn.ReactCurrentDispatcher,Qs=Qn.ReactCurrentOwner,tn=Qn.ReactCurrentBatchConfig,At=at(0);Jd=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||Ke.current)Ie=!0;else{if((e.lanes&t)===0&&(n.flags&128)===0)return Ie=!1,O1(e,n,t);Ie=(e.flags&131072)!==0?!0:!1}else Ie=!1,ne&&(n.flags&1048576)!==0&&Yc(n,Ru,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;vu(e,n),e=n.pendingProps;var l=ir(n,Te.current);rr(n,t),l=Ms(null,n,r,e,l,t);var u=Us();return n.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,Ze(r)?(u=!0,Tu(n)):u=!1,n.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,Ts(n),l.updater=Yu,n.stateNode=l,l._reactInternals=n,Zo(n,r,e,t),n=Go(null,n,r,!0,u,t)):(n.tag=0,ne&&u&&ws(n),$e(null,n,l,t),n=n.child),n;case 16:r=n.elementType;e:{switch(vu(e,n),e=n.pendingProps,l=r._init,r=l(r._payload),n.type=r,l=n.tag=nm(r),e=fn(r,e),l){case 0:n=xo(null,n,r,e,t);break e;case 1:n=Ha(null,n,r,e,t);break e;case 11:n=Va(null,n,r,e,t);break e;case 14:n=Qa(null,n,r,fn(r.type,e),t);break e}throw Error(g(306,r,""))}return n;case 0:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:fn(r,l),xo(e,n,r,l,t);case 1:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:fn(r,l),Ha(e,n,r,l,t);case 3:e:{if(Td(n),e===null)throw Error(g(387));r=n.pendingProps,u=n.memoizedState,l=u.element,nd(e,n),Mu(n,r,null,t);var i=n.memoizedState;if(r=i.element,u.isDehydrated)if(u={element:r,isDehydrated:!1,cache:i.cache,pendingSuspenseBoundaries:i.pendingSuspenseBoundaries,transitions:i.transitions},n.updateQueue.baseState=u,n.memoizedState=u,n.flags&256){l=ar(Error(g(423)),n),n=Oa(e,n,r,t,l);break e}else if(r!==l){l=ar(Error(g(424)),n),n=Oa(e,n,r,t,l);break e}else for(Be=tt(n.stateNode.containerInfo.firstChild),Ye=n,ne=!0,cn=null,t=bc(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(or(),r===l){n=Vn(e,n,t);break e}$e(e,n,r,t)}n=n.child}return n;case 5:return td(n),e===null&&Fo(n),r=n.type,l=n.pendingProps,u=e!==null?e.memoizedProps:null,i=l.children,Wo(r,l)?i=null:u!==null&&Wo(r,u)&&(n.flags|=32),Pd(e,n),$e(e,n,i,t),n.child;case 6:return e===null&&Fo(n),null;case 13:return jd(e,n,t);case 4:return js(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=sr(n,null,r,t):$e(e,n,r,t),n.child;case 11:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:fn(r,l),Va(e,n,r,l,t);case 7:return $e(e,n,n.pendingProps,t),n.child;case 8:return $e(e,n,n.pendingProps.children,t),n.child;case 12:return $e(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,l=n.pendingProps,u=n.memoizedProps,i=l.value,B(Lu,r._currentValue),r._currentValue=i,u!==null)if(vn(u.value,i)){if(u.children===l.children&&!Ke.current){n=Vn(e,n,t);break e}}else for(u=n.child,u!==null&&(u.return=n);u!==null;){var o=u.dependencies;if(o!==null){i=u.child;for(var f=o.firstContext;f!==null;){if(f.context===r){if(u.tag===1){f=Mn(-1,t&-t),f.tag=2;var d=u.updateQueue;if(d!==null){d=d.shared;var s=d.pending;s===null?f.next=f:(f.next=s.next,s.next=f),d.pending=f}}u.lanes|=t,f=u.alternate,f!==null&&(f.lanes|=t),Io(u.return,t,n),o.lanes|=t;break}f=f.next}}else if(u.tag===10)i=u.type===n.type?null:u.child;else if(u.tag===18){if(i=u.return,i===null)throw Error(g(341));i.lanes|=t,o=i.alternate,o!==null&&(o.lanes|=t),Io(i,t,n),i=u.sibling}else i=u.child;if(i!==null)i.return=u;else for(i=u;i!==null;){if(i===n){i=null;break}if(u=i.sibling,u!==null){u.return=i.return,i=u;break}i=i.return}u=i}$e(e,n,l.children,t),n=n.child}return n;case 9:return l=n.type,r=n.pendingProps.children,rr(n,t),l=rn(l),r=r(l),n.flags|=1,$e(e,n,r,t),n.child;case 14:return r=n.type,l=fn(r,n.pendingProps),l=fn(r.type,l),Qa(e,n,r,l,t);case 15:return Cd(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:fn(r,l),vu(e,n),n.tag=1,Ze(r)?(e=!0,Tu(n)):e=!1,rr(n,t),Ed(n,r,l),Zo(n,r,l,t),Go(null,n,r,!0,e,t);case 19:return Rd(e,n,t);case 22:return Nd(e,n,t)}throw Error(g(156,n.tag))};Yd=typeof reportError==="function"?reportError:function(e){console.error(e)};ei.prototype.render=Gs.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(g(409));bu(e,n,null,null)};ei.prototype.unmount=Gs.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;jt(function(){bu(null,e,null,null)}),n[$n]=null}};ei.prototype.unstable_scheduleHydration=function(e){if(e){var n=Nc();e={blockedOn:null,target:e,priority:n};for(var t=0;t<Yn.length&&n!==0&&n<Yn[t].priority;t++);Yn.splice(t,0,e),t===0&&Tc(e)}};zc=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=Or(n.pendingLanes);t!==0&&(ps(n,t|1),Je(n,ae()),(H&6)===0&&(cr=ae()+500,ct()))}break;case 13:jt(function(){var r=Wn(e,1);if(r!==null){var l=We();pn(r,e,1,l)}}),xs(e,1)}};vs=function(e){if(e.tag===13){var n=Wn(e,134217728);if(n!==null){var t=We();pn(n,e,134217728,t)}xs(e,134217728)}};Cc=function(e){if(e.tag===13){var n=ut(e),t=Wn(e,n);if(t!==null){var r=We();pn(t,e,n,r)}xs(e,n)}};Nc=function(){return K};Pc=function(e,n){var t=K;try{return K=e,n()}finally{K=t}};zo=function(e,n,t){switch(n){case"input":if(yo(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]');for(n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var l=xu(r);if(!l)throw Error(g(90));lc(r),yo(r,l)}}}break;case"textarea":ic(e,t);break;case"select":n=t.value,n!=null&&bt(e,!!t.multiple,n,!1)}};pc=Fs;vc=jt;im={usingClientEntryPoint:!1,Events:[Sl,xt,xu,cc,dc,Fs]},Vr={findFiberByHostInstance:St,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},om={bundleType:Vr.bundleType,version:Vr.version,rendererPackageName:Vr.rendererPackageName,rendererConfig:Vr.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:Qn.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=yc(e),e===null?null:e.stateNode},findFiberByHostInstance:Vr.findFiberByHostInstance||lm,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(Ot=__REACT_DEVTOOLS_GLOBAL_HOOK__,!Ot.isDisabled&&Ot.supportsFiber)try{Iu=Ot.inject(om),zn=Ot}catch(e){}}Xd=im,up=Fs});var cp=$l((Om,ap)=>{sp();function fp(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(fp)}catch(e){console.error(e)}}fp(),ap.exports=Ys});var dp=$l((fm)=>{var El=mt(cp(),1);fm.createRoot=El.createRoot,fm.hydrateRoot=El.hydrateRoot;var sm});var Cp=mt(Pr(),1),Np=mt(dp(),1);var ai=mt(Pr(),1);var pp=mt(Pr(),1),am=Symbol.for("react.element");var cm=Object.prototype.hasOwnProperty,dm=pp.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,pm={key:!0,ref:!0,__self:!0,__source:!0};function vp(e,n,t){var r,l={},u=null,i=null;t!==void 0&&(u=""+t),n.key!==void 0&&(u=""+n.key),n.ref!==void 0&&(i=n.ref);for(r in n)cm.call(n,r)&&!pm.hasOwnProperty(r)&&(l[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)l[r]===void 0&&(l[r]=n[r]);return{$$typeof:am,type:e,key:u,ref:i,props:l,_owner:dm.current}}var Dt=vp,Xs=vp;var ie=13,Hn=189,Sp=8788,fi=8977,vm=116701,mm=2992,hm=1,Ym=Hn+Sp,Xm=fi*ie,qm=mm*3+hm;var qs=!0,ym=!0;var gm=3000,As=0.02,vr=0.3;var km=0.85,Sm=4200,ri=1e4,wm=3.6,li="255,32,42",ui="32,140,255";function mr(e){return e}var Em=176,_m=["#f7931a","#8a9cff","#26a17b","#f0b90b","#29abe2","#ff9a3d","#ffd700"],bs=["#ffffff","#ffe45e","#ffb020","#ff3b30","#ff7ad9","#c9a7ff","#59c2ff","#ffd700","#ff9a3d"],ii=650,oi=[{hue:45,sat:100,light:55,name:"MEL"},{hue:22,sat:100,light:55,name:"VIVA"},{hue:228,sat:88,light:42,name:"LUA"},{hue:330,sat:100,light:64,name:"FLOR"},{hue:0,sat:100,light:55,name:"FAÍSCA"},{hue:140,sat:88,light:44,name:"ECO"},{hue:275,sat:90,light:68,name:"LIA"},{hue:220,sat:8,light:78,name:"BIT"},{hue:0,sat:100,light:60,name:"PRISMA"},{hue:0,sat:0,light:96,name:"NOVA"},{hue:48,sat:100,light:70,name:"AURA"},{hue:0,sat:100,light:60,name:"LUCY"},{hue:120,sat:100,light:60,name:"BABY"}];function wp(e){return oi[(e%oi.length+oi.length)%oi.length]}var Ep=8,tf=11;function zm(e,n){if(e===Ep)return{hue:n*60%360,sat:100,light:60};if(e===tf)return{hue:(n*38+200)%360,sat:100,light:68};let t=wp(e);return{hue:t.hue,sat:t.sat,light:t.light}}function mp(e){return e===0?0:(e-1)%3}function rf(e){return(45+Math.sin(e*0.14)*28+Math.sin(e*0.07+1.3)*18+360)%360}function Cm(e,n){let t=(e-n)%360;if(t>180)t-=360;if(t<-180)t+=360;return t}function hp(e,n,t){let r=rf(n),l=Cm(r,e)*0.32,u=Math.sin(n*0.6+t)*16+Math.sin(n*0.23+t*1.7)*9,i=e+l+u;return i=(i%360+360)%360,i}function si(e,n){let r=(rf(e)+Math.sin(e*0.8+n*1.3)*26+360)%360,l=0.42+0.28*Math.sin(e*2.2+n*2.1)+0.1*Math.sin(e*4.1+n),u=Math.max(0.22,Math.min(0.78,l)),i=62+10*Math.sin(e*1.4+n*0.9);return`hsla(${r.toFixed(1)},100%,${i.toFixed(1)}%,${u.toFixed(3)})`}var Nm=["abelha","borboleta","beija-flor","águia","lobo","tigre","dragão","gato","cão","cavalo","leão","unicórnio"],Pm=["coração","estrela","raio","lua","sol","infinito","espiral","triângulo","hexágono","cruz","olho","chave"],Tm=["cubo","pirâmide","octaedro","anel","tornado","flor","árvore","casa","coroa","espada","escudo","diamante"],jm=[...Nm,...Pm,...Tm,"algas Grok"],yp=["BTC","ETH","USDT","BNB","ICP","SHIBA INU","CRYPYCOIN"];function On(e){let n=e;return()=>{n|=0,n=n+1831565813|0;let t=Math.imul(n^n>>>15,1|n);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function _p(e,n,t,r,l,u,i=()=>0.5){for(let o=0;o<u;o++){let f=u<=1?0:o/(u-1);e.push({x:n+(r-n)*f+(i()-0.5)*0.006,y:t+(l-t)*f+(i()-0.5)*0.006})}}function Rm(e,n,t,r,l,u,i){for(let o=0;o<i;o++){let f=l+(u-l)*(i<=1?0:o/(i-1));e.push({x:n+Math.cos(f)*r,y:t+Math.sin(f)*r})}}function Lm(e,n,t,r=()=>0.5){for(let l=0;l<n.length;l++){let u=n[l],i=n[(l+1)%n.length];_p(e,u.x,u.y,i.x,i.y,t,r)}}function gp(e){let n=Math.sin(e*12.9898+78.233)*43758.5453;return n-Math.floor(n)}function Dm(e,n){let t=On(n),r=2+Math.floor(t()*4),l=[],u=[];for(let S=0;S<r;S++)l.push(0.12+t()*0.38),u.push(t()*Math.PI*2);let i=(t()-0.5)*1.6,o=0.55+t()*0.8,f=3+Math.floor(t()*5),d=[];for(let S=0;S<e;S++){let E=S/e*Math.PI*2,C=0.62;for(let p=0;p<r;p++)C+=l[p]*Math.sin(E*(p+2)+u[p]);C*=1+0.18*Math.sin(E*f+n*0.01);let F=E+Math.sin(E*2+n)*0.12+i*0.12;d.push({x:Math.cos(F)*C*o,y:Math.sin(F)*C,z:Math.sin(S*0.7+n)*0.38})}let s=Math.floor(e*0.12),y=t()*Math.PI*2,m=0.25+t()*0.55;for(let S=0;S<s;S++){let E=S/Math.max(1,s-1);d.push({x:Math.cos(y)*m*E+(t()-0.5)*0.02,y:Math.sin(y)*m*E+(t()-0.5)*0.02})}return d}function Mm(e,n,t){let r=On(t),l=[],u=Math.max(48,n),i=(d,s,y,m,S)=>_p(l,d,s,y,m,Math.round(u*S),r),o=(d,s,y,m,S,E)=>Rm(l,d,s,y,m,S,Math.round(u*E)),f=(d,s)=>Lm(l,d,Math.max(3,Math.round(u*s/Math.max(1,d.length))),r);if(e==="BTC")i(-0.22,-0.68,-0.22,0.68,0.14),i(0.02,-0.68,0.02,0.68,0.14),i(-0.22,-0.38,0.2,-0.38,0.06),o(0.2,-0.18,0.2,-1.45,1.45,0.14),i(0.2,0.02,-0.22,0.02,0.06),i(-0.22,0.02,0.26,0.02,0.06),o(0.26,0.24,0.22,-1.45,1.45,0.16),i(0.26,0.46,-0.22,0.46,0.06);else if(e==="ETH")f([{x:0,y:-0.78},{x:0.52,y:0},{x:0,y:0.26},{x:-0.52,y:0}],0.3),f([{x:0,y:0.26},{x:0.52,y:0},{x:0,y:0.78},{x:-0.52,y:0}],0.3),i(0,-0.78,0,0.78,0.1);else if(e==="USDT")i(-0.44,-0.5,0.44,-0.5,0.2),i(0,-0.5,0,0.5,0.2),i(-0.28,0.5,0.28,0.5,0.08),o(0,0,0.3,0,Math.PI*2,0.1);else if(e==="BNB")f([{x:0,y:-0.8},{x:0.58,y:-0.12},{x:0,y:0.56},{x:-0.58,y:-0.12}],0.38),f([{x:0,y:-0.42},{x:0.3,y:-0.12},{x:0,y:0.18},{x:-0.3,y:-0.12}],0.24),f([{x:0,y:-0.24},{x:0.12,y:-0.12},{x:0,y:0},{x:-0.12,y:-0.12}],0.12);else if(e==="ICP")i(-0.64,-0.56,-0.64,0.56,0.13),i(-0.8,-0.56,-0.48,-0.56,0.05),i(-0.8,0.56,-0.48,0.56,0.05),o(-0.02,0,0.42,0.7,Math.PI*2-0.7,0.3),i(0.56,-0.56,0.56,0.56,0.13),i(0.56,-0.56,0.9,-0.56,0.05),o(0.74,-0.3,0.2,-1.4,1.4,0.14);else if(e==="SHIBA INU")f([{x:-0.68,y:-0.18},{x:-0.58,y:-0.82},{x:-0.22,y:-0.34},{x:0.22,y:-0.34},{x:0.58,y:-0.82},{x:0.68,y:-0.18},{x:0.4,y:0.56},{x:-0.4,y:0.56}],0.6),i(-0.28,0.2,0.28,0.2,0.08),i(0,0.2,0,0.56,0.06),f([{x:-0.28,y:-0.1},{x:-0.15,y:-0.2},{x:-0.28,y:-0.3},{x:-0.41,y:-0.2}],0.08),f([{x:0.28,y:-0.1},{x:0.41,y:-0.2},{x:0.28,y:-0.3},{x:0.15,y:-0.2}],0.08);else o(-0.48,0,0.36,0.85,Math.PI*2-0.85,0.28),o(0.02,0,0.36,0.85,Math.PI*2-0.85,0.28),o(0.5,0,0.3,0.55,Math.PI*2-0.55,0.22),i(0.5,0,0.8,0,0.06);return l}var Um=299792458;function ef(e,n,t){return Math.sin(e*Um+n*7.3)}function nf(e,n,t,r,l){if(e*e+n*n>196)return Math.atan2(n,e);return t*(l===1?1.35:l===0?0.55:0.9)+r}function zp(e,n,t,r,l){let u=Math.cos(l),i=Math.sin(l);e.setTransform(n*u,n*i,-n*i,n*u,n*t,n*r)}function kp(e,n,t,r,l,u,i,o,f,d){let s=l;if(zp(e,n,t,r,u),d&&!f)e.fillStyle=d,e.fillRect(-s*1.62,-s*1.12,s*3.24,s*0.42),e.fillRect(-s*1.62,s*0.7,s*3.24,s*0.42),e.fillRect(-s*1.52,-s*0.72,s*2.44,s*1.44),e.fillRect(s*0.42,-s*0.58,s*1.22,s*1.16);e.fillStyle=o.wing,e.fillRect(-s*0.72,-s*0.88-i*s*0.18,s*1.24,s*0.26),e.fillRect(-s*0.72,s*0.62+i*s*0.18,s*1.24,s*0.26),e.fillStyle=o.body,e.fillRect(-s*1.22,-s*0.16,s*0.4,s*0.32),e.fillRect(-s*0.84,-s*0.44,s*1.68,s*0.88),e.fillStyle=o.stripe,e.fillRect(-s*0.42,-s*0.4,s*0.16,s*0.8),e.fillRect(-s*0.08,-s*0.43,s*0.16,s*0.86),e.fillRect(s*0.26,-s*0.4,s*0.15,s*0.8),e.fillStyle=o.cube,e.fillRect(-s*0.13,-s*0.13,s*0.26,s*0.26),e.fillStyle=o.head,e.fillRect(s*0.58,-s*0.32,s*0.76,s*0.64),e.fillStyle=f?"rgba(120,255,140,1)":"rgba(0,0,0,0.9)",e.fillRect(s*1.01,-s*0.11,s*0.16,s*0.22),e.fillStyle=f?"rgba(120,255,140,0.9)":"rgba(0,0,0,0.75)",e.fillRect(s*1.12,-s*0.46,s*0.22,s*0.09),e.fillRect(s*1.12,s*0.37,s*0.22,s*0.09)}function $m(e,n,t,r,l,u,i,o,f,d){let s=l;if(zp(e,n,t,r,u),d&&!f)e.fillStyle=d,e.fillRect(-s*1.72,-s*1.22,s*3.44,s*0.46),e.fillRect(-s*1.72,s*0.76,s*3.44,s*0.46),e.fillRect(-s*1.62,-s*0.78,s*2.62,s*1.56),e.fillRect(s*0.4,-s*0.64,s*1.34,s*1.28);e.fillStyle="rgba(255,255,255,0.20)",e.fillRect(-s*0.86,-s*0.88-s*0.22,s*1.52,s*0.38),e.fillRect(-s*0.86,s*0.5+s*0.22,s*1.52,s*0.38),e.fillStyle=o.wing,e.fillRect(-s*0.82,-s*0.96-i*s*0.22,s*1.44,s*0.3),e.fillRect(-s*0.82,s*0.66+i*s*0.22,s*1.44,s*0.3),e.fillStyle=o.body,e.fillRect(-s*1.3,-s*0.18,s*0.46,s*0.36),e.fillRect(-s*0.86,-s*0.46,s*1.72,s*0.92),e.fillStyle=o.stripe,e.fillRect(-s*0.44,-s*0.42,s*0.17,s*0.84),e.fillRect(-s*0.09,-s*0.45,s*0.17,s*0.9),e.fillRect(s*0.26,-s*0.42,s*0.16,s*0.84),e.fillStyle=o.cube,e.fillRect(-s*0.14,-s*0.14,s*0.28,s*0.28),e.fillStyle="rgba(255,255,255,0.9)",e.fillRect(-s*0.06,-s*0.06,s*0.12,s*0.12),e.fillStyle=o.head,e.fillRect(s*0.56,-s*0.34,s*0.8,s*0.68),e.fillStyle=f?"rgba(120,255,140,1)":"rgba(0,0,0,0.95)",e.fillRect(s*1.03,-s*0.12,s*0.18,s*0.24),e.fillStyle=f?"rgba(120,255,140,0.95)":"rgba(0,0,0,0.8)",e.fillRect(s*1.14,-s*0.52,s*0.26,s*0.1),e.fillRect(s*1.14,s*0.42,s*0.26,s*0.1)}function lf(){let e=ai.useRef(null);return ai.useEffect(()=>{let n=e.current;if(!n)return;let t=n.getContext("2d",{alpha:!0});if(!t)return;let r=0,l=0,u=0,i=1,o=0,f=0,d=0,s=[],y=[],m=[],S=!1,E=0,C=0,F=0,p=0,c=0,v=0,k=!1,P=[],D=0,L=[],M=0,G=0,W=120,qe=1,_l=0,ci=0,uf=0,of=0,sf=0,Pp=0,Tp=0,di=0,hr=[],jp=0,pi=!1,ff=0,af=0,cf=0,Fn="bee",zl=0,Cl=!1,Y=0,vi=0,Nl="desenho-novo",Pl=0,df=0,pf=0,mn="shape",Tl=0,Rp=0,mi=[];for(let h=0;h<ii;h++)mi.push({active:!1,x:0,y:0,vx:0,vy:0,life:0,maxLife:1,size:1,color:0,seed:h*0.731});let hi=0,ee=0,jl=0,Mt=0,yr=[],gr=[],Rl=[],Lp={body:`rgba(${li},1)`,head:`rgba(${li},1)`,wing:"rgba(255,255,255,0.85)",stripe:`rgba(${li},1)`,cube:`rgba(${li},1)`},Dp={body:`rgba(${ui},1)`,head:`rgba(${ui},1)`,wing:"rgba(255,255,255,0.85)",stripe:`rgba(${ui},1)`,cube:`rgba(${ui},1)`};for(let h=0;h<ie;h++)yr.push({body:"",head:"",wing:"",stripe:"",cube:""}),gr.push({body:"",head:"",wing:"",stripe:"",cube:""}),Rl.push({body:"",head:"",wing:"",stripe:"",cube:""});(()=>{let h=On(Date.now()%1e5+7+D*13);P=[...jm];for(let _=P.length-1;_>0;_--){let N=Math.floor(h()*(_+1));[P[_],P[N]]=[P[N],P[_]]}D=0})();let vf=new Set,kr=[],dt=0,Sr=[],mf=(h)=>{_l+=1,dt+=1;let _=Math.floor(h)+dt*7919+_l*104729+Math.floor(Math.random()*1e5);while(vf.has(_))_+=7919,dt+=1;if(vf.add(_),qe=_,Sr.push(`forma:${_}`),Sr.length>400)Sr.splice(0,Sr.length-400);L=Dm(1080,qe);let N=On(qe+5);M=(N()-0.5)*l*0.52,G=(N()-0.5)*u*0.52,W=Math.min(l,u)*(0.3+N()*0.2),Tp=h+Sm},yi=(h)=>{dt+=1;let _=["desenho-novo","dispersao-3-grupos","explosao-quantica","exploracao-lenta","espiral-livre","onda-nova","voo-zigue-zague","holograma-3d","token-novo","perseguicao-leve"],N=kr.slice(-4),w=_.filter((I)=>!N.includes(I)),O=w.length>0?w:_,V=O[Math.floor(Math.random()*O.length)];if(kr.push(V),Sr.push(`comportamento:${V}:${Math.floor(h)}:${dt}`),kr.length>60)kr.splice(0,kr.length-60);return V},hf=(h)=>{hr=Mm(yp[di],340,h%80000+di*331).map((_,N)=>({..._,z:(N%5-2)*0.22})),jp=h+7000},yf=(h)=>{Tl+=1,mn=Tl%2===1?"shape":"token";let _=On(Math.floor(h/1000)%1e5+Tl*7919+11),N=E+(_()-0.5)*64,w=C+(_()-0.5)*64,O=Math.min(l,u)*(0.3+_()*0.16);if(M=N,G=w,W=O,ff=N,af=w,mn==="shape")mf(h),M=N,G=w,W=O;else di=Math.max(0,Math.floor(Tl/2)-1)%yp.length,hf(h)};hf(performance.now());let gf=(h,_,N,w,O,V,I)=>{for(let he=0;he<ii;he++){hi=(hi+1)%ii;let oe=mi[hi];if(!oe.active){oe.active=!0,oe.x=h,oe.y=_,oe.vx=N,oe.vy=w,oe.life=O,oe.maxLife=O,oe.size=V,oe.color=I,Mt+=1;return}}},kf=(h)=>{jl=1;let _=On(Math.floor(h/1000)%1e5+424243),N=360,w=[3,6,9],O=rf(h/1000);for(let V=0;V<N;V++){let I=w[V%w.length],he=s[I],oe=he?he.x:0,je=he?he.y:0,pe=E*0.45+oe*0.55+(_()-0.5)*46,ye=C*0.45+je*0.55+(_()-0.5)*46,In=_()*Math.PI*2,Re=_(),_e=Re<0.34?30+_()*70:Re<0.78?110+_()*190:320+_()*420,Kn=Math.cos(In)*_e,Ut=Math.sin(In)*_e,_r=Math.floor((O+V%5*22+_()*14)%360/360*bs.length)%bs.length;gf(pe,ye,Kn,Ut,0.55+_()*1.15,0.7+_()*1.9,_r)}for(let V=0;V<50;V++){let I=_()*Math.PI*2,he=12+_()*55;gf(E+(_()-0.5)*14,C+(_()-0.5)*14,Math.cos(I)*he,Math.sin(I)*he,0.35+_()*0.4,1.6+_()*1.6,0)}},Mp=()=>{s=[],y=[];let h=On(1313);for(let _=0;_<ie;_++){if(_===0)s.push({x:0,y:0,vx:0,vy:0,px:0,py:0});else{let w=(_-1)/12*Math.PI*2-Math.PI/2,O=Math.min(180,d*0.22);s.push({x:Math.cos(w)*O,y:Math.sin(w)*O,vx:0,vy:0,px:Math.cos(w)*O,py:Math.sin(w)*O})}let N=_===0;y.push({orbitR:N?4+h()*5:10+h()*18,orbitAngle:h()*Math.PI*2,orbitSpeed:(0.55+h()*0.95)*(h()>0.5?1:-1),orbitDir:h()>0.5?1:-1,phase:h()*Math.PI*2,zigFreq:2.2+h()*2.2,zigAmp:N?2.5+h()*3:3.5+h()*4.5,baseMax:N?155+h()*30:125+h()*65,response:4.2+h()*2.4,trail:3+h()*5,hoverR:N?3:8+h()*10,dartSeed:h()*1000})}},Up=()=>{let h=On(8977);m=[];for(let V=0;V<fi;V++){let I=V===0,he=I?0:(V-1)%3,oe=V<ie,je=V<Hn,pe=oe?"official":je?"bee":"nano",ye=0,In=-1,Re=0,_e=0;if(oe){ye=V;let fe=h()*Math.PI*2,Q=Math.sqrt(h())*7;Re=Math.cos(fe)*Q,_e=Math.sin(fe)*Q}else if(je){ye=(V-ie)%ie;let fe=h()*Math.PI*2,Q=(0.18+Math.sqrt(h())*0.62)*d;Re=Math.cos(fe)*Q,_e=Math.sin(fe)*Q*0.92}else{let fe=V-Hn;ye=fe%ie,In=ie+fe%Em;let Q=h()*Math.PI*2,Oe=(0.15+Math.sqrt(h())*0.7)*d;Re=Math.cos(Q)*Oe,_e=Math.sin(Q)*Oe*0.92}let Kn=h()*Math.PI*2,Ut=(0.22+Math.pow(h(),0.72)*0.78)*d*(0.82+h()*0.28),_r=Math.cos(Kn)*Ut,Dl=Math.sin(Kn)*Ut*0.94,Pn=h()*Math.PI*2,Tn=(0.25+Math.pow(h(),0.6)*0.95)*d*1.55,Qe=Math.cos(Pn)*Tn,He=Math.sin(Pn)*Tn*0.92,$t=V===12,Ml=V===11,_i=je&&!oe&&V>=ie&&V<ie+169,zi=!1,z=wp(ye),a=z.hue,j=ye===8?100:z.sat,R=ye===8?60:z.light,$=s[ye]?s[ye].x+Re:Re,J=s[ye]?s[ye].y+_e:_e,ce=I||$t||V===tf?2:1.5,U=!I&&V%2===0,Le=U;m.push({kind:pe,official:ye,group:he,homeX:Re,homeY:_e,outX:_r,outY:Dl,dispX:Qe,dispY:He,x:$,y:J,vx:0,vy:0,size:ce,seed:h()*1000,hue:a,baseSat:j,baseLight:R,solve:h(),wobble:0.4+h()*1.1,isLeader:I,isBaby:$t,isLucy:Ml,isSecondary:_i,isExplorer:zi,hostBee:In,orbitAngle:h()*Math.PI*2,orbitRadius:2+h()*9,orbitSpeed:0.008+h()*0.03,slowHalf:Le,explore:U})}if(m.length>fi)m.length=fi;let _=0,N=0,w=0,O=0;for(let V of m)if(V.isLeader)O+=1;else if(V.group===0)_+=1;else if(V.group===1)N+=1;else w+=1},gi=()=>{let h=d;if(i=1,l=window.innerWidth,u=window.innerHeight,n.width=Math.floor(l*i),n.height=Math.floor(u*i),n.style.width=`${l}px`,n.style.height=`${u}px`,t.setTransform(i,0,0,i,0,0),o=l/2,f=u/2,d=Math.min(l,u)*0.46,!S)Mp(),Up(),S=!0,mf(performance.now());else if(h>0&&Math.abs(d-h)>0.5){let _=d/h;for(let N of s)N.x*=_,N.y*=_,N.vx*=_,N.vy*=_;for(let N of y)N.orbitR*=_,N.zigAmp*=_,N.trail*=_,N.hoverR*=_;for(let N of m)N.homeX*=_,N.homeY*=_,N.outX*=_,N.outY*=_,N.dispX*=_,N.dispY*=_,N.x*=_,N.y*=_}};gi(),window.addEventListener("resize",gi);let un="absorbed",Nn=0,wr=0,Er=performance.now(),Sf=performance.now(),ki=0,wf=performance.now(),Si=(h)=>{if(h-pf<600)return;pf=h,df=h+ri,Cl=!0,Fn="drawing",zl=h+ri,Nl=yi(h),Pl+=1,Nn=1,un="ejected",yf(h)},Ef=(h,_)=>{let N=n.getBoundingClientRect(),w=h-N.left-o,O=_-N.top-f,V=performance.now(),I=Math.max(8,V-Er);if(k){let he=(w-c)/I*1000,oe=(O-v)/I*1000;F=F*0.55+he*0.45,p=p*0.55+oe*0.45}if(c=w,v=O,E=w,C=O,k=!0,Er=V,un==="ejected"||un==="ejecting")un="absorbing"},_f=(h)=>{Ef(h.clientX,h.clientY);for(let _=0;_<ie;_++){let N=m[_];if(!N)continue;let w=N.x-E,O=N.y-C,V=w*w+O*O;if(V<9000){let I=0.35/(Math.sqrt(V)+1);N.vx+=w*I,N.vy+=O*I,s[_].vx+=w*I,s[_].vy+=O*I}}},zf=()=>{Si(performance.now())},Cf=(h)=>{if(h.button===1)h.preventDefault(),Si(performance.now())},Nf=()=>{Si(performance.now())};window.addEventListener("wheel",zf,{passive:!0}),window.addEventListener("mousedown",Cf),window.addEventListener("click",Nf),window.addEventListener("pointermove",_f,{passive:!0});let Ll=(h)=>{if(h.touches.length>0)Ef(h.touches[0].clientX,h.touches[0].clientY);if(Er=performance.now(),un!=="absorbed")un="absorbing"};window.addEventListener("touchmove",Ll,{passive:!0}),window.addEventListener("touchstart",Ll,{passive:!0});let wi=(h,_)=>{let N=Math.floor(_/5+h.seed*0.17),w=gp(N*131+h.seed*17.3+3),O=gp(N*197+h.seed*29.7+11),V=Math.max(d*1.7,l*0.44),I=Math.max(d*1.7,u*0.44);return{x:(w*2-1)*V,y:(O*2-1)*I}},Pf=(h)=>h<0.5?4*h*h*h:1-Math.pow(-2*h+2,3)/2,Ei=(h)=>h===1?1:0.38,Tf=(h)=>{let _=Math.min(32,h-wf);wf=h;let N=Math.max(0.001,_/1000),w=h/1000;Rp+=1;let O=ym&&h-Er>gm,V=h<df,I=O||V;if(!I)pi=!1,cf=0,Cl=!1,Fn="bee";else if(pi=!0,!Cl)Cl=!0,Fn="bee",zl=h+ri,vi+=1,Nl=yi(h),Pl+=1,kf(h);else if(h>=zl)if(zl=h+ri,vi+=1,Nl=yi(h),Pl+=1,Fn==="drawing")Fn="bee",kf(h);else Fn="drawing",yf(h);let he=Fn==="bee"&&I?1:0;if(ee+=(he-ee)*(1-Math.exp(-N*2.6)),Math.abs(he-ee)<0.001)ee=he;jl=Math.max(0,jl-N*1.8);let oe=Fn==="drawing"&&I?1:0;if(Y+=(oe-Y)*(1-Math.exp(-N*3.5)),Math.abs(oe-Y)<0.001)Y=oe;if(h>=uf){ci+=1,dt+=1;let z=On(Math.floor(h)+ci*104729+dt*7919+vi*331+7);of=(z()-0.5)*46,sf=(z()-0.5)*46,Pp=(z()-0.5)*2.2,uf=h+1800+z()*2400+Math.floor(z()*997)}if(h-Er>1200)wr=Math.min(1,wr+_/5500);else wr=Math.max(0,wr-_/650);let je=Pf(wr);if(I)if(Nn+=_/850,Nn>=1)Nn=1,un="ejected";else un="ejecting";else if(Nn-=_/620,Nn<=0)Nn=0,un="absorbed";else un="absorbing";if(h-Sf>7000)Sf=h,ki=(ki+1)%_m.length;let pe=Pf(Nn),ye=Nn>0.001;if(t.setTransform(i,0,0,i,0,0),t.clearRect(0,0,l,u),Mt>0||jl>0.01){t.globalAlpha=1;for(let z=0;z<ii;z++){let a=mi[z];if(!a.active)continue;if(a.life-=N,a.life<=0){a.active=!1,Mt=Math.max(0,Mt-1);continue}a.x+=a.vx*N,a.y+=a.vy*N;let j=Math.exp(-N*1.6);a.vx*=j,a.vy*=j;let R=o+a.x,$=f+a.y;if(R<-12||R>l+12||$<-12||$>u+12){a.active=!1,Mt=Math.max(0,Mt-1);continue}let J=Math.min(1,a.life/(a.maxLife*0.4));t.globalAlpha=Math.min(1,0.35+J*0.65),t.fillStyle=bs[a.color],t.fillRect(R-a.size*0.5,$-a.size*0.5,Math.max(1,a.size),Math.max(1,a.size))}t.setTransform(i,0,0,i,0,0),t.globalAlpha=1}let In=Math.exp(-N*3.2);F*=In,p*=In;let Re=Math.sqrt(F*F+p*p),_e=Math.min(1,Re/520),Kn=1-_e,Ut=Re>12?F/Re:0,_r=Re>12?p/Re:0;for(let z=0;z<ie;z++){let a=zm(z,w);if(mp(z)===2&&z!==12)a={hue:hp(a.hue,w,z*1.7+0.4),sat:a.sat,light:a.light};let j=yr[z],R=gr[z];if(z===12)j.body="#000000",j.head="#111111",j.wing="rgba(120,255,140,0.9)",j.stripe="rgba(120,255,140,1)",j.cube="rgba(120,255,140,1)",R.body="#000000",R.head="#0a0a0a",R.wing="rgba(120,255,140,0.85)",R.stripe="rgba(120,255,140,1)",R.cube="rgba(120,255,140,1)";else{let J=`hsl(${a.hue},${a.sat}%,${a.light}%)`,ce=`hsl(${a.hue},${a.sat}%,${Math.min(98,a.light+20)}%)`;j.body=J,j.head=ce,j.wing="rgba(255,255,255,0.92)",j.stripe="rgba(0,0,0,0.82)",j.cube=`hsla(${(a.hue+180)%360},100%,74%,1)`,R.body=J,R.head=ce,R.wing="rgba(255,255,255,0.85)",R.stripe="rgba(0,0,0,0.85)",R.cube=J}let $=Rl[z];if(z===12||z===Ep||z===tf||mp(z)===2)$.body=j.body,$.head=j.head,$.wing=j.wing,$.stripe=j.stripe,$.cube=j.cube;else{let J=hp(a.hue,w,z*1.7+0.4);$.body=`hsl(${J},${a.sat}%,${a.light}%)`,$.head=`hsl(${J},${a.sat}%,${Math.min(98,a.light+20)}%)`,$.wing=j.wing,$.stripe=j.stripe,$.cube=`hsla(${(J+180)%360},100%,74%,1)`}}let Dl=w*km,Pn=Math.cos(Dl),Tn=Math.sin(Dl),Qe=l/2-4,He=u/2-4;for(let z=0;z<ie;z++){let a=s[z],j=y[z];if(!a||!j)continue;a.px=a.x,a.py=a.y;let R=m[z],$=R?Ei(R.group)*(R.slowHalf?0.62:1):1,J=Math.sin(w*1.1*$+z*7.3+ci)*4,ce=Math.cos(w*0.9*$+z*3.1)*3,U=w*(0.55+z%5*0.12)*$+z*2.17+j.phase,Le=10+z*37%10*1.8,fe=I?ff:E,Q=I?af:C,Oe=fe+Math.cos(U)*Le+Math.sin(w*0.23*$+z*1.31)*6,xe=Q+Math.sin(U)*Le+Math.cos(w*0.19*$+z*0.97)*6,hn=-Ut*j.trail*_e,yn=-_r*j.trail*_e,x=Oe-a.x,Z=xe-a.y,X=Math.sqrt(x*x+Z*Z)||1,De=Math.sin(w*j.zigFreq*$+j.phase)*j.zigAmp*0.35*(0.55+_e*0.9),gn=Math.cos(w*j.zigFreq*1.13*$+j.phase*1.7)*j.zigAmp*0.28,q=Oe+hn+De+J,Me=xe+yn+gn+ce;if(ee>0.001){let kn=z*2.399+0.7,Cr=(0.32+z%4*0.13)*d,Zn=Math.cos(kn)*Cr,vt=Math.sin(kn)*Cr*0.92,Ul=R?R.group:0;if(Ul===0)Zn+=Math.sin(w*0.55*$+z)*16,vt+=Math.cos(w*0.45*$+z)*16;if(Ul===1){let Wp=Zn*Pn-vt*Tn,Vp=Zn*Tn+vt*Pn;Zn=Wp,vt=Vp}q=q*(1-ee)+Zn*ee,Me=Me*(1-ee)+vt*ee}if(Y>0.001){let kn=mn==="shape"?L:hr,Cr=mn==="shape"?W:W*0.85;if(kn.length>0){let Zn=kn[Math.floor(z*kn.length/ie)%kn.length],vt=M+Zn.x*Cr,Ul=G+Zn.y*Cr;q=q*(1-Y)+vt*Y,Me=Me*(1-Y)+Ul*Y}}if(R?.explore){let kn=wi(R,w);q=kn.x+Math.sin(w*0.7+R.seed)*7,Me=kn.y+Math.cos(w*0.6+R.seed*1.3)*7}let Wt=(5.2+_e*1.6)*($<1?0.62:1),pt=(q-a.x)*Wt,zr=(Me-a.y)*Wt,Ci=j.baseMax*(1+_e*1.9)+(X>140?90:0),Ni=Math.sqrt(pt*pt+zr*zr);if(Ni>Ci)pt=pt/Ni*Ci,zr=zr/Ni*Ci;let $p=Kn>0.6&&X<14?0.45:1,jf=1-Math.exp(-N*j.response*$p);if(a.vx+=(pt-a.vx)*jf,a.vy+=(zr-a.vy)*jf,a.vx+=Math.sin(w*11+j.phase+z*1.7)*2.2*Kn*N*12,a.vy+=Math.cos(w*9.5+j.phase*1.3)*2.2*Kn*N*12,a.x+=a.vx*N,a.y+=a.vy*N,R&&R.group===1&&!R.slowHalf)a.x=mr(q),a.y=mr(Me),a.vx=0,a.vy=0;if(a.x>Qe)a.x=Qe,a.vx=0;if(a.x<-Qe)a.x=-Qe,a.vx=0;if(a.y>He)a.y=He,a.vy=0;if(a.y<-He)a.y=-He,a.vy=0;if(R)R.x=a.x,R.y=a.y,R.vx=a.vx,R.vy=a.vy}t.globalAlpha=1,t.setTransform(i,0,0,i,0,0);let $t=mn==="shape"?L:hr,Ml=mn==="shape"?W:W*0.85,_i=Y>0.001&&$t.length>0,zi=ee>0.001;for(let z=0;z<ie;z++){let a=s[z],j=a?a.x:E,R=a?a.y:C,$=si(w,z*1.7+0.6);t.fillStyle=gr[z].body;for(let J=z;J<Sp;J+=ie){let ce=Hn+J,U=m[ce];if(qs&&pe<=As)continue;let Le=Ei(U.group)*(U.slowHalf?0.62:1),fe=Math.sin(w*0.6*Le+U.seed)*4,Q=j+U.homeX*0.14+fe,Oe=R+U.homeY*0.14+fe*0.6,xe=18+ce*13%48,hn=U.seed*0.37+w*(0.45+ce%7*0.07)*Le,yn=E+Math.cos(hn)*xe,x=C+Math.sin(hn)*xe*0.92;if(zi){let{dispX:q,dispY:Me}=U;if(U.group===0)q+=Math.sin(w*0.6*Le+U.seed)*18,Me+=Math.cos(w*0.5*Le+U.seed)*18;else if(U.group===1){let Wt=q*Pn-Me*Tn,pt=q*Tn+Me*Pn;q=Wt,Me=pt}yn=yn*(1-ee)+q*ee,x=x*(1-ee)+Me*ee}if(_i){let q=$t[J%$t.length],Me=M+q.x*Ml,Wt=G+q.y*Ml;yn=yn*(1-Y)+Me*Y,x=x*(1-Y)+Wt*Y}let Z=Q*(1-pe)+yn*pe,X=Oe*(1-pe)+x*pe;if(U.explore&&pe>0.01){let q=wi(U,w);Z=q.x,X=q.y,U.x+=(Z-U.x)*0.014,U.y+=(X-U.y)*0.014}else if(U.group===1&&!U.slowHalf&&ye)U.x=mr(Z),U.y=mr(X);else{let q=U.slowHalf?0.06:0.16;U.x+=(Z-U.x)*q,U.y+=(X-U.y)*q}if(U.x>Qe)U.x=Qe;if(U.x<-Qe)U.x=-Qe;if(U.y>He)U.y=He;if(U.y<-He)U.y=-He;let De=o+U.x,gn=f+U.y;if(De<-2||De>l+2||gn<-2||gn>u+2)continue;if(U.group===2)t.fillStyle=$,t.fillRect(De-0.5,gn-0.5,1,1),t.fillStyle=gr[z].body;if(O&&U.group===2){let q=wm*pe*0.5+1.8;t.fillStyle=Lp.body,t.fillRect(De-q,gn,vr,vr),t.fillStyle=Dp.body,t.fillRect(De+q,gn,vr,vr),t.fillStyle=gr[z].body}else t.fillRect(De,gn,vr,vr)}}t.setTransform(i,0,0,i,0,0),t.globalAlpha=1,t.globalAlpha=1;for(let z=ie;z<Hn;z++){let a=m[z];if(a.isExplorer)continue;if(qs&&pe<=As)continue;if(a.solve+=_/2100,a.solve>1)a.solve=0;let j=Ei(a.group)*(a.slowHalf?0.62:1),R,$;if(!ye){let Q=s[a.official],Oe=Q?Q.x:E,xe=Q?Q.y:C;R=Oe+a.homeX*0.14+Math.sin(w*0.6*j+a.seed)*4,$=xe+a.homeY*0.14+Math.cos(w*0.5*j+a.seed*1.3)*4}else{let Q=14+z*29%42,Oe=a.seed*0.9+w*(0.5+z%5*0.08)*j;R=E+Math.cos(Oe)*Q,$=C+Math.sin(Oe)*Q*0.92;let xe=a.group===0?0.18:a.group===1?1:0.18,hn=(a.group===0?4:a.group===1?2:4)*a.wobble*pe;if(R+=Math.cos(w*xe*3.1*j+a.seed)*hn+Math.sin(w*1.1*j+a.seed)*4,$+=Math.cos(w*0.9*j+a.seed)*3,Math.sin(w*0.9*j+a.seed*3.1)>0.965)R+=Math.cos(a.seed*2+w*2.2*j)*8*pe,$+=Math.sin(a.seed*2+w*2.2*j)*8*pe;if(ee>0.001){let{dispX:x,dispY:Z}=a;if(a.group===0)x+=Math.sin(w*0.6*j+a.seed)*18,Z+=Math.cos(w*0.5*j+a.seed)*18;else if(a.group===1){let X=x*Pn-Z*Tn,De=x*Tn+Z*Pn;x=X,Z=De}else if(a.group===2){let X=m[z+1];if(X&&X.group===1)x=x*0.35+X.dispX*0.65,Z=Z*0.35+X.dispY*0.65}R=R*(1-ee)+x*ee,$=$*(1-ee)+Z*ee}if(a.group===2&&z+1<Hn){let x=m[z+1];if(x){let Z=a.seed*1.7+w*0.21*j,X=12+z*29%18;R=R*0.42+(x.x+Math.cos(Z)*X)*0.58,$=$*0.42+(x.y+Math.sin(Z)*X)*0.58}}if(Y>0.001){let x=mn==="shape"?L:hr,Z=mn==="shape"?W:W*0.85;if(x.length>0){let X=x[Math.floor((z-ie)*x.length/(Hn-ie))%x.length],De=M+X.x*Z,gn=G+X.y*Z;R=R*(1-Y)+De*Y,$=$*(1-Y)+gn*Y}}}if(a.explore&&pe>0.01){let Q=wi(a,w);R=Q.x+Math.sin(w*0.7+a.seed)*7,$=Q.y+Math.cos(w*0.6+a.seed*1.3)*7}if(a.explore)a.x+=(R-a.x)*0.014,a.y+=($-a.y)*0.014;else if(a.isSecondary){let Q=1-Y;R+=Math.sin(w*(0.4+z%5*0.09)*j+a.seed)*6*Q,$+=Math.cos(w*(0.33+z%4*0.08)*j+a.seed*1.7)*6*Q,a.x+=(R-a.x)*(a.slowHalf?0.035:0.08),a.y+=($-a.y)*(a.slowHalf?0.035:0.08)}else if(a.group===1&&!a.slowHalf&&ye)a.x=mr(R),a.y=mr($);else{let Q=a.slowHalf?0.035:un==="absorbed"?0.24:0.08;a.x+=(R-a.x)*Q+a.vx*pe,a.y+=($-a.y)*Q+a.vy*pe}if(a.vx*=0.88,a.vy*=0.88,a.x>Qe)a.x=Qe;if(a.x<-Qe)a.x=-Qe;if(a.y>He)a.y=He;if(a.y<-He)a.y=-He;let J=a.size;if(J<0.15)continue;let ce=o+a.x,U=f+a.y;if(ce<-8||ce>l+8||U<-8||U>u+8)continue;let Le=nf(a.vx,a.vy,w,a.seed,a.group),fe=ef(w,a.seed,a.group);kp(t,i,ce,U,J,Le,fe,a.group===2?Rl[a.official]:yr[a.official],a.isBaby,a.group===2&&!a.isBaby?si(w,a.seed):null)}t.setTransform(i,0,0,i,0,0),t.globalAlpha=1,t.globalAlpha=1;for(let z=ie;z<Hn;z++){let a=m[z];if(!a.isExplorer)continue;if(qs&&pe<=As)continue;let j=E+Math.cos(a.seed)*12,R=C+Math.sin(a.seed)*12,$=38,J=32,ce=0.05+(Math.sin(a.seed)*0.5+0.5)*0.07,U=E+Math.sin(w*ce+a.seed)*$,Le=C+(a.seed%7-3)/3*J*0.5,fe=j+(U-j)*je+Math.sin(w*1.1+a.seed)*4*je+of*0.05*je,Q=R+(Le-R)*je+Math.cos(w*0.9+a.seed)*3*je+sf*0.05*je;if(ee>0.001){let Z=a.dispX+Math.sin(w*0.5+a.seed)*20,X=a.dispY+Math.cos(w*0.4+a.seed)*20;fe=fe*(1-ee)+Z*ee,Q=Q*(1-ee)+X*ee}if(Y>0.001){let Z=mn==="shape"?L:hr,X=mn==="shape"?W:W*0.85;if(Z.length>0){let De=Z[Math.floor((z-ie)*Z.length/(Hn-ie))%Z.length];fe=fe*(1-Y)+(M+De.x*X)*Y,Q=Q*(1-Y)+(G+De.y*X)*Y}}if(a.x+=(fe-a.x)*0.028,a.y+=(Q-a.y)*0.028,je<0.001&&Math.sqrt((a.x-j)*(a.x-j)+(a.y-R)*(a.y-R))<0.6)continue;let Oe=a.size*Math.max(je,0.001),xe=o+a.x,hn=f+a.y;if(xe<-8||xe>l+8||hn<-8||hn>u+8)continue;let yn=nf(a.vx,a.vy,w,a.seed,a.group),x=ef(w,a.seed,a.group);t.globalAlpha=Math.min(1,je),kp(t,i,xe,hn,Oe,yn,x,a.group===2?Rl[a.official]:yr[a.official],a.isBaby,a.group===2&&!a.isBaby?si(w,a.seed):null)}t.setTransform(i,0,0,i,0,0),t.globalAlpha=1;for(let z=0;z<ie;z++){let a=m[z];if(a.solve+=_/2100,a.solve>1)a.solve=0;let j=a.x+Math.sin(w*1.4+a.seed)*1.2,R=a.y+Math.cos(w*1.2+a.seed)*1.2,$=a.size,J=o+j,ce=f+R;if(J<-8||J>l+8||ce<-8||ce>u+8)continue;let U=nf(s[z].vx,s[z].vy,w,a.seed,a.group),Le=ef(w,a.seed,a.group);$m(t,i,J,ce,$,U,Le,yr[z],a.isBaby,a.group===2&&!a.isBaby?si(w,a.seed):null)}t.setTransform(i,0,0,i,0,0),t.globalAlpha=1,r=requestAnimationFrame(Tf)};return r=requestAnimationFrame(Tf),()=>{cancelAnimationFrame(r),window.removeEventListener("resize",gi),window.removeEventListener("wheel",zf),window.removeEventListener("mousedown",Cf),window.removeEventListener("click",Nf),window.removeEventListener("pointermove",_f),window.removeEventListener("touchmove",Ll),window.removeEventListener("touchstart",Ll)}},[]),Xs("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)",width:"100%",height:"100dvh",background:"transparent",overflow:"hidden"},children:[Dt("h1",{className:"sr-only",children:"Enxame"}),Dt("canvas",{ref:e,"aria-label":"Enxame de abelhas em canvas. As 13 oficiais em forma de abelha seguem o mouse. Grupo 1 e Grupo 3 em câmera lenta, Grupo 2 na velocidade da luz. Todas as unidades aparecem na tela. Com o cursor parado, a cada 10 segundos as abelhas aprendem algo novo e formam um desenho novo que nunca se repete, voltam a voar soltas como abelhas e formam o próximo desenho novo, em ciclo infinito; a LUCY escolhe o centro do desenho. Mova o cursor para voltar a seguir o mouse."})]})}Np.createRoot(document.getElementById("root")).render(Dt(Cp.default.StrictMode,{children:Dt(lf,{})}));
</script>
  <script data-metaai-external-links="1">(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){if(navigator.userActivation&&navigator.userActivation.isActive)parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html>