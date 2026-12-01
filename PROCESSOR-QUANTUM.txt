<!DOCTYPE html>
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
  <script>(function installDevicePermissionRuntime() {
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
  <style>@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;800;900&family=Share+Tech+Mono&display=swap');

*, ::before, ::after{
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

::backdrop{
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

.pointer-events-none{
  pointer-events: none;
}

.fixed{
  position: fixed;
}

.absolute{
  position: absolute;
}

.relative{
  position: relative;
}

.sticky{
  position: sticky;
}

.inset-0{
  inset: 0px;
}

.left-3{
  left: 0.75rem;
}

.top-3\.5{
  top: 0.875rem;
}

.top-\[var\(--safe-area-inset-top\)\]{
  top: var(--safe-area-inset-top);
}

.z-0{
  z-index: 0;
}

.z-10{
  z-index: 10;
}

.z-40{
  z-index: 40;
}

.col-span-2{
  grid-column: span 2 / span 2;
}

.mx-auto{
  margin-left: auto;
  margin-right: auto;
}

.ml-auto{
  margin-left: auto;
}

.mt-1{
  margin-top: 0.25rem;
}

.mt-2{
  margin-top: 0.5rem;
}

.mt-3{
  margin-top: 0.75rem;
}

.mt-4{
  margin-top: 1rem;
}

.mt-5{
  margin-top: 1.25rem;
}

.mt-6{
  margin-top: 1.5rem;
}

.mt-7{
  margin-top: 1.75rem;
}

.block{
  display: block;
}

.inline-block{
  display: inline-block;
}

.flex{
  display: flex;
}

.inline-flex{
  display: inline-flex;
}

.grid{
  display: grid;
}

.hidden{
  display: none;
}

.h-10{
  height: 2.5rem;
}

.h-2{
  height: 0.5rem;
}

.h-28{
  height: 7rem;
}

.h-8{
  height: 2rem;
}

.h-\[260px\]{
  height: 260px;
}

.h-\[280px\]{
  height: 280px;
}

.h-fit{
  height: -moz-fit-content;
  height: fit-content;
}

.h-full{
  height: 100%;
}

.max-h-\[280px\]{
  max-height: 280px;
}

.w-10{
  width: 2.5rem;
}

.w-2{
  width: 0.5rem;
}

.w-8{
  width: 2rem;
}

.w-full{
  width: 100%;
}

.min-w-0{
  min-width: 0px;
}

.max-w-2xl{
  max-width: 42rem;
}

.max-w-7xl{
  max-width: 80rem;
}

.max-w-\[88\%\]{
  max-width: 88%;
}

.flex-1{
  flex: 1 1 0%;
}

.shrink-0{
  flex-shrink: 0;
}

.cursor-not-allowed{
  cursor: not-allowed;
}

.resize{
  resize: both;
}

.grid-cols-2{
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.grid-cols-3{
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.flex-wrap{
  flex-wrap: wrap;
}

.place-items-center{
  place-items: center;
}

.items-start{
  align-items: flex-start;
}

.items-center{
  align-items: center;
}

.justify-center{
  justify-content: center;
}

.justify-between{
  justify-content: space-between;
}

.gap-1{
  gap: 0.25rem;
}

.gap-2{
  gap: 0.5rem;
}

.gap-3{
  gap: 0.75rem;
}

.gap-4{
  gap: 1rem;
}

.gap-5{
  gap: 1.25rem;
}

.gap-6{
  gap: 1.5rem;
}

.space-y-2 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.5rem * var(--tw-space-y-reverse));
}

.space-y-3 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.75rem * var(--tw-space-y-reverse));
}

.overflow-hidden{
  overflow: hidden;
}

.overflow-x-auto{
  overflow-x: auto;
}

.overflow-y-auto{
  overflow-y: auto;
}

.overflow-x-clip{
  overflow-x: clip;
}

.whitespace-nowrap{
  white-space: nowrap;
}

.rounded-2xl{
  border-radius: 1rem;
}

.rounded-full{
  border-radius: 9999px;
}

.rounded-lg{
  border-radius: 0.5rem;
}

.rounded-xl{
  border-radius: 0.75rem;
}

.border{
  border-width: 1px;
}

.border-b{
  border-bottom-width: 1px;
}

.border-t{
  border-top-width: 1px;
}

.border-dashed{
  border-style: dashed;
}

.border-\[\#222\]{
  --tw-border-opacity: 1;
  border-color: rgb(34 34 34 / var(--tw-border-opacity, 1));
}

.border-\[var\(--danger\)\]{
  border-color: var(--danger);
}

.border-\[var\(--line\)\]{
  border-color: var(--line);
}

.bg-\[\#0b1a11\]{
  --tw-bg-opacity: 1;
  background-color: rgb(11 26 17 / var(--tw-bg-opacity, 1));
}

.bg-\[\#101010\]{
  --tw-bg-opacity: 1;
  background-color: rgb(16 16 16 / var(--tw-bg-opacity, 1));
}

.bg-\[\#111\]{
  --tw-bg-opacity: 1;
  background-color: rgb(17 17 17 / var(--tw-bg-opacity, 1));
}

.bg-\[var\(--accent\)\]{
  background-color: var(--accent);
}

.bg-black{
  --tw-bg-opacity: 1;
  background-color: rgb(0 0 0 / var(--tw-bg-opacity, 1));
}

.bg-black\/30{
  background-color: rgb(0 0 0 / 0.3);
}

.bg-black\/40{
  background-color: rgb(0 0 0 / 0.4);
}

.bg-black\/50{
  background-color: rgb(0 0 0 / 0.5);
}

.bg-black\/60{
  background-color: rgb(0 0 0 / 0.6);
}

.bg-black\/85{
  background-color: rgb(0 0 0 / 0.85);
}

.bg-white\/70{
  background-color: rgb(255 255 255 / 0.7);
}

.p-3{
  padding: 0.75rem;
}

.p-4{
  padding: 1rem;
}

.p-5{
  padding: 1.25rem;
}

.px-2{
  padding-left: 0.5rem;
  padding-right: 0.5rem;
}

.px-3{
  padding-left: 0.75rem;
  padding-right: 0.75rem;
}

.px-4{
  padding-left: 1rem;
  padding-right: 1rem;
}

.py-1{
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
}

.py-2{
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

.py-3{
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}

.py-8{
  padding-top: 2rem;
  padding-bottom: 2rem;
}

.pb-16{
  padding-bottom: 4rem;
}

.pb-3{
  padding-bottom: 0.75rem;
}

.pb-6{
  padding-bottom: 1.5rem;
}

.pl-9{
  padding-left: 2.25rem;
}

.pr-1{
  padding-right: 0.25rem;
}

.pt-3{
  padding-top: 0.75rem;
}

.pt-4{
  padding-top: 1rem;
}

.pt-8{
  padding-top: 2rem;
}

.text-left{
  text-align: left;
}

.text-center{
  text-align: center;
}

.text-2xl{
  font-size: 1.5rem;
  line-height: 2rem;
}

.text-3xl{
  font-size: 1.875rem;
  line-height: 2.25rem;
}

.text-5xl{
  font-size: 3rem;
  line-height: 1;
}

.text-\[10px\]{
  font-size: 10px;
}

.text-\[11px\]{
  font-size: 11px;
}

.text-\[13px\]{
  font-size: 13px;
}

.text-\[15px\]{
  font-size: 15px;
}

.text-\[clamp\(1\.05rem\2c 4vw\2c 1\.7rem\)\]{
  font-size: clamp(1.05rem,4vw,1.7rem);
}

.text-\[clamp\(1\.5rem\2c 5vw\2c 2\.6rem\)\]{
  font-size: clamp(1.5rem,5vw,2.6rem);
}

.text-\[clamp\(2\.2rem\2c 8vw\2c 5\.2rem\)\]{
  font-size: clamp(2.2rem,8vw,5.2rem);
}

.text-lg{
  font-size: 1.125rem;
  line-height: 1.75rem;
}

.text-sm{
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.text-xl{
  font-size: 1.25rem;
  line-height: 1.75rem;
}

.text-xs{
  font-size: 0.75rem;
  line-height: 1rem;
}

.font-black{
  font-weight: 900;
}

.font-bold{
  font-weight: 700;
}

.uppercase{
  text-transform: uppercase;
}

.leading-\[0\.95\]{
  line-height: 0.95;
}

.leading-none{
  line-height: 1;
}

.leading-relaxed{
  line-height: 1.625;
}

.leading-tight{
  line-height: 1.25;
}

.tracking-\[0\.22em\]{
  letter-spacing: 0.22em;
}

.tracking-tight{
  letter-spacing: -0.025em;
}

.tracking-wide{
  letter-spacing: 0.025em;
}

.tracking-wider{
  letter-spacing: 0.05em;
}

.tracking-widest{
  letter-spacing: 0.1em;
}

.text-\[\#ff3b6b\]{
  --tw-text-opacity: 1;
  color: rgb(255 59 107 / var(--tw-text-opacity, 1));
}

.text-\[\#ff8aa8\]{
  --tw-text-opacity: 1;
  color: rgb(255 138 168 / var(--tw-text-opacity, 1));
}

.text-\[var\(--muted\)\]{
  color: var(--muted);
}

.text-\[var\(--text\)\]{
  color: var(--text);
}

.opacity-60{
  opacity: 0.6;
}

.opacity-\[0\.16\]{
  opacity: 0.16;
}

.ring-2{
  --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
  --tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color);
  box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow, 0 0 #0000);
}

.filter{
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}

.backdrop-blur{
  --tw-backdrop-blur: blur(8px);
  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);
}

.transition{
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

.transition-all{
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

.duration-700{
  transition-duration: 700ms;
}

.\[overflow-wrap\:anywhere\]{
  overflow-wrap: anywhere;
}

:root{
  --accent:#00FF88;
  --bg:#000000;
  --surface:#070b09;
  --surface-2:#0b120d;
  --line:#1d2f24;
  --text:#eafff3;
  --muted:#8fbfa5;
  --danger:#ff3b6b;
  --safe-area-inset-top:0px;
}

*{
  box-sizing:border-box
}

html{
  scroll-behavior:smooth
}

body{
  margin:0;
  background:#000;
  color:var(--text);
  font-family:'Share Tech Mono',ui-monospace,Menlo,monospace
}

.font-display{
  font-family:'Orbitron',ui-sans-serif,system-ui,sans-serif
}

.mono{
  font-family:'Share Tech Mono',ui-monospace,monospace
}

.card{
  background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.012));
  border:1px solid var(--line);
  border-radius:18px;
  box-shadow:0 18px 50px rgba(0,0,0,.55)
}

.chip{
  border:1px solid var(--line);
  border-radius:999px;
  padding:.35rem .7rem;
  font-size:.78rem
}

.btn-accent{
  background:var(--accent);
  color:#00180d;
  font-weight:800;
  border-radius:10px;
  padding:.75rem 1rem;
  transition:.15s
}

.btn-accent:hover{
  filter:brightness(1.15);
  transform:translateY(-1px)
}

.btn-ghost{
  border:1px solid var(--line);
  border-radius:10px;
  padding:.7rem .9rem
}

.input{
  background:#020403;
  border:1px solid var(--line);
  border-radius:10px;
  padding:.75rem .9rem;
  width:100%;
  color:var(--text);
  outline:none
}

.input:focus{
  border-color:var(--accent);
  box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent)
}

.kicker{
  letter-spacing:.28em;
  font-size:.68rem;
  color:var(--muted);
  text-transform:uppercase
}

.neon{
  color:var(--accent);
  text-shadow:0 0 18px color-mix(in srgb, var(--accent) 65%, transparent)
}

.seal{
  border:1px solid var(--accent);
  color:var(--accent);
  border-radius:999px;
  padding:.35rem .75rem;
  font-size:.72rem;
  letter-spacing:.12em
}

.grid-bg{
  background-image:linear-gradient(rgba(0,255,136,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,136,.055) 1px,transparent 1px);
  background-size:28px 28px
}

::-webkit-scrollbar{
  width:9px;
  height:9px
}

::-webkit-scrollbar-thumb{
  background:#17301f;
  border-radius:99px
}

::-moz-selection{
  background:var(--accent);
  color:#000
}

::selection{
  background:var(--accent);
  color:#000
}

.hover\:border-\[var\(--accent\)\]:hover{
  border-color: var(--accent);
}

@media (min-width: 640px){
  .sm\:col-span-1{
    grid-column: span 1 / span 1;
  }

  .sm\:inline{
    display: inline;
  }

  .sm\:grid-cols-2{
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sm\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .sm\:p-4{
    padding: 1rem;
  }

  .sm\:p-5{
    padding: 1.25rem;
  }

  .sm\:p-6{
    padding: 1.5rem;
  }

  .sm\:p-7{
    padding: 1.75rem;
  }

  .sm\:px-6{
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }

  .sm\:pt-10{
    padding-top: 2.5rem;
  }

  .sm\:pt-12{
    padding-top: 3rem;
  }

  .sm\:text-3xl{
    font-size: 1.875rem;
    line-height: 2.25rem;
  }

  .sm\:text-4xl{
    font-size: 2.25rem;
    line-height: 2.5rem;
  }

  .sm\:text-base{
    font-size: 1rem;
    line-height: 1.5rem;
  }
}

@media (min-width: 768px){
  .md\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1024px){
  .lg\:grid-cols-2{
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lg\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .lg\:grid-cols-4{
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .lg\:grid-cols-5{
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }

  .lg\:grid-cols-\[1\.05fr_\.95fr\]{
    grid-template-columns: 1.05fr .95fr;
  }

  .lg\:grid-cols-\[1\.1fr_\.9fr\]{
    grid-template-columns: 1.1fr .9fr;
  }
}
</style>
</head>
<body>
  <div id="root"></div>
  
  <script type="module">var rp=Object.create;var{getPrototypeOf:lp,defineProperty:Mu,getOwnPropertyNames:up}=Object;var ip=Object.prototype.hasOwnProperty;var qe=(e,n,t)=>{t=e!=null?rp(lp(e)):{};let r=n||!e||!e.__esModule?Mu(t,"default",{value:e,enumerable:!0}):t;for(let l of up(e))if(!ip.call(r,l))Mu(r,l,{get:()=>e[l],enumerable:!0});return r};var nl=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports);var op=(e,n)=>{for(var t in n)Mu(e,t,{get:n[t],enumerable:!0,configurable:!0,set:(r)=>n[t]=()=>r})};var ap=(e,n)=>()=>(e&&(n=e(e=0)),n);var In=nl((Cp)=>{var Vt=Symbol.for("react.element"),fp=Symbol.for("react.portal"),sp=Symbol.for("react.fragment"),cp=Symbol.for("react.strict_mode"),dp=Symbol.for("react.profiler"),pp=Symbol.for("react.provider"),mp=Symbol.for("react.context"),vp=Symbol.for("react.forward_ref"),hp=Symbol.for("react.suspense"),yp=Symbol.for("react.memo"),gp=Symbol.for("react.lazy"),Qa=Symbol.iterator;function kp(e){if(e===null||typeof e!=="object")return null;return e=Qa&&e[Qa]||e["@@iterator"],typeof e==="function"?e:null}var Aa={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Ha=Object.assign,Ka={};function nt(e,n,t){this.props=e,this.context=n,this.refs=Ka,this.updater=t||Aa}nt.prototype.isReactComponent={};nt.prototype.setState=function(e,n){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};nt.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Ya(){}Ya.prototype=nt.prototype;function Vu(e,n,t){this.props=e,this.context=n,this.refs=Ka,this.updater=t||Aa}var $u=Vu.prototype=new Ya;$u.constructor=Vu;Ha($u,nt.prototype);$u.isPureReactComponent=!0;var Wa=Array.isArray,Xa=Object.prototype.hasOwnProperty,Qu={current:null},Ga={key:!0,ref:!0,__self:!0,__source:!0};function Za(e,n,t){var r,l={},u=null,i=null;if(n!=null)for(r in n.ref!==void 0&&(i=n.ref),n.key!==void 0&&(u=""+n.key),n)Xa.call(n,r)&&!Ga.hasOwnProperty(r)&&(l[r]=n[r]);var o=arguments.length-2;if(o===1)l.children=t;else if(1<o){for(var a=Array(o),c=0;c<o;c++)a[c]=arguments[c+2];l.children=a}if(e&&e.defaultProps)for(r in o=e.defaultProps,o)l[r]===void 0&&(l[r]=o[r]);return{$$typeof:Vt,type:e,key:u,ref:i,props:l,_owner:Qu.current}}function Sp(e,n){return{$$typeof:Vt,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function Wu(e){return typeof e==="object"&&e!==null&&e.$$typeof===Vt}function wp(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var Ba=/\/+/g;function Uu(e,n){return typeof e==="object"&&e!==null&&e.key!=null?wp(""+e.key):n.toString(36)}function rl(e,n,t,r,l){var u=typeof e;if(u==="undefined"||u==="boolean")e=null;var i=!1;if(e===null)i=!0;else switch(u){case"string":case"number":i=!0;break;case"object":switch(e.$$typeof){case Vt:case fp:i=!0}}if(i)return i=e,l=l(i),e=r===""?"."+Uu(i,0):r,Wa(l)?(t="",e!=null&&(t=e.replace(Ba,"$&/")+"/"),rl(l,n,t,"",function(c){return c})):l!=null&&(Wu(l)&&(l=Sp(l,t+(!l.key||i&&i.key===l.key?"":(""+l.key).replace(Ba,"$&/")+"/")+e)),n.push(l)),1;if(i=0,r=r===""?".":r+":",Wa(e))for(var o=0;o<e.length;o++){u=e[o];var a=r+Uu(u,o);i+=rl(u,n,t,a,l)}else if(a=kp(e),typeof a==="function")for(e=a.call(e),o=0;!(u=e.next()).done;)u=u.value,a=r+Uu(u,o++),i+=rl(u,n,t,a,l);else if(u==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return i}function tl(e,n,t){if(e==null)return e;var r=[],l=0;return rl(e,r,"","",function(u){return n.call(t,u,l++)}),r}function Ep(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){if(e._status===0||e._status===-1)e._status=1,e._result=t},function(t){if(e._status===0||e._status===-1)e._status=2,e._result=t}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var se={current:null},ll={transition:null},_p={ReactCurrentDispatcher:se,ReactCurrentBatchConfig:ll,ReactCurrentOwner:Qu};function Ja(){throw Error("act(...) is not supported in production builds of React.")}Cp.Children={map:tl,forEach:function(e,n,t){tl(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return tl(e,function(){n++}),n},toArray:function(e){return tl(e,function(n){return n})||[]},only:function(e){if(!Wu(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};Cp.Component=nt;Cp.Fragment=sp;Cp.Profiler=dp;Cp.PureComponent=Vu;Cp.StrictMode=cp;Cp.Suspense=hp;Cp.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=_p;Cp.act=Ja;Cp.cloneElement=function(e,n,t){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=Ha({},e.props),l=e.key,u=e.ref,i=e._owner;if(n!=null){if(n.ref!==void 0&&(u=n.ref,i=Qu.current),n.key!==void 0&&(l=""+n.key),e.type&&e.type.defaultProps)var o=e.type.defaultProps;for(a in n)Xa.call(n,a)&&!Ga.hasOwnProperty(a)&&(r[a]=n[a]===void 0&&o!==void 0?o[a]:n[a])}var a=arguments.length-2;if(a===1)r.children=t;else if(1<a){o=Array(a);for(var c=0;c<a;c++)o[c]=arguments[c+2];r.children=o}return{$$typeof:Vt,type:e.type,key:l,ref:u,props:r,_owner:i}};Cp.createContext=function(e){return e={$$typeof:mp,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:pp,_context:e},e.Consumer=e};Cp.createElement=Za;Cp.createFactory=function(e){var n=Za.bind(null,e);return n.type=e,n};Cp.createRef=function(){return{current:null}};Cp.forwardRef=function(e){return{$$typeof:vp,render:e}};Cp.isValidElement=Wu;Cp.lazy=function(e){return{$$typeof:gp,_payload:{_status:-1,_result:e},_init:Ep}};Cp.memo=function(e,n){return{$$typeof:yp,type:e,compare:n===void 0?null:n}};Cp.startTransition=function(e){var n=ll.transition;ll.transition={};try{e()}finally{ll.transition=n}};Cp.unstable_act=Ja;Cp.useCallback=function(e,n){return se.current.useCallback(e,n)};Cp.useContext=function(e){return se.current.useContext(e)};Cp.useDebugValue=function(){};Cp.useDeferredValue=function(e){return se.current.useDeferredValue(e)};Cp.useEffect=function(e,n){return se.current.useEffect(e,n)};Cp.useId=function(){return se.current.useId()};Cp.useImperativeHandle=function(e,n,t){return se.current.useImperativeHandle(e,n,t)};Cp.useInsertionEffect=function(e,n){return se.current.useInsertionEffect(e,n)};Cp.useLayoutEffect=function(e,n){return se.current.useLayoutEffect(e,n)};Cp.useMemo=function(e,n){return se.current.useMemo(e,n)};Cp.useReducer=function(e,n,t){return se.current.useReducer(e,n,t)};Cp.useRef=function(e){return se.current.useRef(e)};Cp.useState=function(e){return se.current.useState(e)};Cp.useSyncExternalStore=function(e,n,t){return se.current.useSyncExternalStore(e,n,t)};Cp.useTransition=function(){return se.current.useTransition()};Cp.version="18.3.1"});var tf=nl((a0)=>{function Au(e,n){var t=e.length;e.push(n);e:for(;0<t;){var r=t-1>>>1,l=e[r];if(0<ul(l,n))e[r]=n,e[t]=l,t=r;else break e}}function Ie(e){return e.length===0?null:e[0]}function fl(e){if(e.length===0)return null;var n=e[0],t=e.pop();if(t!==n){e[0]=t;e:for(var r=0,l=e.length,u=l>>>1;r<u;){var i=2*(r+1)-1,o=e[i],a=i+1,c=e[a];if(0>ul(o,t))a<l&&0>ul(c,o)?(e[r]=c,e[a]=t,r=a):(e[r]=o,e[i]=t,r=i);else if(a<l&&0>ul(c,t))e[r]=c,e[a]=t,r=a;else break e}}return n}function ul(e,n){var t=e.sortIndex-n.sortIndex;return t!==0?t:e.id-n.id}if(typeof performance==="object"&&typeof performance.now==="function")Hu=performance,a0.unstable_now=function(){return Hu.now()};else il=Date,Ku=il.now(),a0.unstable_now=function(){return il.now()-Ku};var Hu,il,Ku,Ae=[],sn=[],o0=1,Pe=null,ue=3,sl=!1,Ln=!1,Qt=!1,xa=typeof setTimeout==="function"?setTimeout:null,ja=typeof clearTimeout==="function"?clearTimeout:null,qa=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function Yu(e){for(var n=Ie(sn);n!==null;){if(n.callback===null)fl(sn);else if(n.startTime<=e)fl(sn),n.sortIndex=n.expirationTime,Au(Ae,n);else break;n=Ie(sn)}}function Gu(e){if(Qt=!1,Yu(e),!Ln)if(Ie(Ae)!==null)Ln=!0,Ju(Zu);else{var n=Ie(sn);n!==null&&qu(Gu,n.startTime-e)}}function Zu(e,n){Ln=!1,Qt&&(Qt=!1,ja(Wt),Wt=-1),sl=!0;var t=ue;try{Yu(n);for(Pe=Ie(Ae);Pe!==null&&(!(Pe.expirationTime>n)||e&&!nf());){var r=Pe.callback;if(typeof r==="function"){Pe.callback=null,ue=Pe.priorityLevel;var l=r(Pe.expirationTime<=n);n=a0.unstable_now(),typeof l==="function"?Pe.callback=l:Pe===Ie(Ae)&&fl(Ae),Yu(n)}else fl(Ae);Pe=Ie(Ae)}if(Pe!==null)var u=!0;else{var i=Ie(sn);i!==null&&qu(Gu,i.startTime-n),u=!1}return u}finally{Pe=null,ue=t,sl=!1}}var cl=!1,ol=null,Wt=-1,ba=5,ef=-1;function nf(){return a0.unstable_now()-ef<ba?!1:!0}function Bu(){if(ol!==null){var e=a0.unstable_now();ef=e;var n=!0;try{n=ol(!0,e)}finally{n?$t():(cl=!1,ol=null)}}else cl=!1}var $t;if(typeof qa==="function")$t=function(){qa(Bu)};else if(typeof MessageChannel<"u")al=new MessageChannel,Xu=al.port2,al.port1.onmessage=Bu,$t=function(){Xu.postMessage(null)};else $t=function(){xa(Bu,0)};var al,Xu;function Ju(e){ol=e,cl||(cl=!0,$t())}function qu(e,n){Wt=xa(function(){e(a0.unstable_now())},n)}a0.unstable_IdlePriority=5;a0.unstable_ImmediatePriority=1;a0.unstable_LowPriority=4;a0.unstable_NormalPriority=3;a0.unstable_Profiling=null;a0.unstable_UserBlockingPriority=2;a0.unstable_cancelCallback=function(e){e.callback=null};a0.unstable_continueExecution=function(){Ln||sl||(Ln=!0,Ju(Zu))};a0.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):ba=0<e?Math.floor(1000/e):5};a0.unstable_getCurrentPriorityLevel=function(){return ue};a0.unstable_getFirstCallbackNode=function(){return Ie(Ae)};a0.unstable_next=function(e){switch(ue){case 1:case 2:case 3:var n=3;break;default:n=ue}var t=ue;ue=n;try{return e()}finally{ue=t}};a0.unstable_pauseExecution=function(){};a0.unstable_requestPaint=function(){};a0.unstable_runWithPriority=function(e,n){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=ue;ue=e;try{return n()}finally{ue=t}};a0.unstable_scheduleCallback=function(e,n,t){var r=a0.unstable_now();switch(typeof t==="object"&&t!==null?(t=t.delay,t=typeof t==="number"&&0<t?r+t:r):t=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=t+l,e={id:o0++,callback:n,priorityLevel:e,startTime:t,expirationTime:l,sortIndex:-1},t>r?(e.sortIndex=t,Au(sn,e),Ie(Ae)===null&&e===Ie(sn)&&(Qt?(ja(Wt),Wt=-1):Qt=!0,qu(Gu,t-r))):(e.sortIndex=l,Au(Ae,e),Ln||sl||(Ln=!0,Ju(Zu))),e};a0.unstable_shouldYield=nf;a0.unstable_wrapCallback=function(e){var n=ue;return function(){var t=ue;ue=n;try{return e.apply(this,arguments)}finally{ue=t}}}});var ra={};op(ra,{version:()=>yd,unstable_renderSubtreeIntoContainer:()=>hd,unstable_batchedUpdates:()=>vd,unmountComponentAtNode:()=>md,render:()=>pd,hydrateRoot:()=>dd,hydrate:()=>cd,flushSync:()=>sd,findDOMNode:()=>fd,createRoot:()=>ad,createPortal:()=>od,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>id});function k(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Zn(e,n){_t(e,n),_t(e+"Capture",n)}function _t(e,n){cr[e]=n;for(e=0;e<n.length;e++)fs.add(n[e])}function T0(e){if(gi.call(lf,e))return!0;if(gi.call(rf,e))return!1;if(z0.test(e))return lf[e]=!0;return rf[e]=!0,!1}function F0(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(t!==null)return!t.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function D0(e,n,t,r){if(n===null||typeof n>"u"||F0(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function pe(e,n,t,r,l,u,i){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=u,this.removeEmptyString=i}function mo(e){return e[1].toUpperCase()}function vo(e,n,t,r){var l=re.hasOwnProperty(n)?re[n]:null;if(l!==null?l.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")D0(n,t,l,r)&&(t=null),r||l===null?T0(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):l.mustUseProperty?e[l.propertyName]=t===null?l.type===3?!1:"":t:(n=l.attributeName,r=l.attributeNamespace,t===null?e.removeAttribute(n):(l=l.type,t=l===3||l===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t)))}function Bt(e){if(e===null||typeof e!=="object")return null;return e=uf&&e[uf]||e["@@iterator"],typeof e==="function"?e:null}function Zt(e){if(xu===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);xu=n&&n[1]||""}return`
`+xu+e}function bu(e,n){if(!e||ju)return"";ju=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(c){var r=c}Reflect.construct(e,[],n)}else{try{n.call()}catch(c){r=c}e.call(n.prototype)}else{try{throw Error()}catch(c){r=c}e()}}catch(c){if(c&&r&&typeof c.stack==="string"){for(var l=c.stack.split(`
`),u=r.stack.split(`
`),i=l.length-1,o=u.length-1;1<=i&&0<=o&&l[i]!==u[o];)o--;for(;1<=i&&0<=o;i--,o--)if(l[i]!==u[o]){if(i!==1||o!==1)do if(i--,o--,0>o||l[i]!==u[o]){var a=`
`+l[i].replace(" at new "," at ");return e.displayName&&a.includes("<anonymous>")&&(a=a.replace("<anonymous>",e.displayName)),a}while(1<=i&&0<=o);break}}}finally{ju=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?Zt(e):""}function O0(e){switch(e.tag){case 5:return Zt(e.type);case 16:return Zt("Lazy");case 13:return Zt("Suspense");case 19:return Zt("SuspenseList");case 0:case 2:case 15:return e=bu(e.type,!1),e;case 11:return e=bu(e.type.render,!1),e;case 1:return e=bu(e.type,!0),e;default:return""}}function Ei(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case it:return"Fragment";case ut:return"Portal";case ki:return"Profiler";case ho:return"StrictMode";case Si:return"Suspense";case wi:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case cs:return(e.displayName||"Context")+".Consumer";case ss:return(e._context.displayName||"Context")+".Provider";case yo:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case go:return n=e.displayName||null,n!==null?n:Ei(e.type)||"Memo";case dn:n=e._payload,e=e._init;try{return Ei(e(n))}catch(t){}}return null}function R0(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return Ei(n);case 8:return n===ho?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n==="function")return n.displayName||n.name||null;if(typeof n==="string")return n}return null}function Nn(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function ps(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function I0(e){var n=ps(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get==="function"&&typeof t.set==="function"){var{get:l,set:u}=t;return Object.defineProperty(e,n,{configurable:!0,get:function(){return l.call(this)},set:function(i){r=""+i,u.call(this,i)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(i){r=""+i},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function pl(e){e._valueTracker||(e._valueTracker=I0(e))}function ms(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=ps(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function $l(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(n){return e.body}}function _i(e,n){var t=n.checked;return X({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t!=null?t:e._wrapperState.initialChecked})}function of(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=Nn(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function vs(e,n){n=n.checked,n!=null&&vo(e,"checked",n,!1)}function Ci(e,n){vs(e,n);var t=Nn(n.value),r=n.type;if(t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+t}else e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?Pi(e,n.type,t):n.hasOwnProperty("defaultValue")&&Pi(e,n.type,Nn(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function af(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function Pi(e,n,t){if(n!=="number"||$l(e.ownerDocument)!==e)t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t)}function yt(e,n,t,r){if(e=e.options,n){n={};for(var l=0;l<t.length;l++)n["$"+t[l]]=!0;for(t=0;t<e.length;t++)l=n.hasOwnProperty("$"+e[t].value),e[t].selected!==l&&(e[t].selected=l),l&&r&&(e[t].defaultSelected=!0)}else{t=""+Nn(t),n=null;for(l=0;l<e.length;l++){if(e[l].value===t){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}n!==null||e[l].disabled||(n=e[l])}n!==null&&(n.selected=!0)}}function Ni(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(k(91));return X({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function ff(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(k(92));if(Jt(t)){if(1<t.length)throw Error(k(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:Nn(t)}}function hs(e,n){var t=Nn(n.value),r=Nn(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function sf(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function ys(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function zi(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?ys(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function dr(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}function ks(e,n,t){return n==null||typeof n==="boolean"||n===""?"":t||typeof n!=="number"||n===0||tr.hasOwnProperty(e)&&tr[e]?(""+n).trim():n+"px"}function Ss(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,l=ks(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,l):e[t]=l}}function Ti(e,n){if(n){if(M0[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(k(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(k(60));if(typeof n.dangerouslySetInnerHTML!=="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(k(61))}if(n.style!=null&&typeof n.style!=="object")throw Error(k(62))}}function Fi(e,n){if(e.indexOf("-")===-1)return typeof n.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function ko(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function cf(e){if(e=Dr(e)){if(typeof Oi!=="function")throw Error(k(280));var n=e.stateNode;n&&(n=du(n),Oi(e.stateNode,e.type,n))}}function ws(e){gt?kt?kt.push(e):kt=[e]:gt=e}function Es(){if(gt){var e=gt,n=kt;if(kt=gt=null,cf(e),n)for(e=0;e<n.length;e++)cf(n[e])}}function _s(e,n){return e(n)}function Cs(){}function Ps(e,n,t){if(ei)return e(n,t);ei=!0;try{return _s(e,n,t)}finally{if(ei=!1,gt!==null||kt!==null)Cs(),Es()}}function pr(e,n){var t=e.stateNode;if(t===null)return null;var r=du(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!=="function")throw Error(k(231,n,typeof t));return t}function U0(e,n,t,r,l,u,i,o,a){var c=Array.prototype.slice.call(arguments,3);try{n.apply(t,c)}catch(h){this.onError(h)}}function $0(e,n,t,r,l,u,i,o,a){rr=!1,Ql=null,U0.apply(V0,arguments)}function Q0(e,n,t,r,l,u,i,o,a){if($0.apply(this,arguments),rr){if(rr){var c=Ql;rr=!1,Ql=null}else throw Error(k(198));Wl||(Wl=!0,Ii=c)}}function Jn(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,(n.flags&4098)!==0&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function Ns(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function df(e){if(Jn(e)!==e)throw Error(k(188))}function W0(e){var n=e.alternate;if(!n){if(n=Jn(e),n===null)throw Error(k(188));return n!==e?null:e}for(var t=e,r=n;;){var l=t.return;if(l===null)break;var u=l.alternate;if(u===null){if(r=l.return,r!==null){t=r;continue}break}if(l.child===u.child){for(u=l.child;u;){if(u===t)return df(l),e;if(u===r)return df(l),n;u=u.sibling}throw Error(k(188))}if(t.return!==r.return)t=l,r=u;else{for(var i=!1,o=l.child;o;){if(o===t){i=!0,t=l,r=u;break}if(o===r){i=!0,r=l,t=u;break}o=o.sibling}if(!i){for(o=u.child;o;){if(o===t){i=!0,t=u,r=l;break}if(o===r){i=!0,r=u,t=l;break}o=o.sibling}if(!i)throw Error(k(189))}}if(t.alternate!==r)throw Error(k(190))}if(t.tag!==3)throw Error(k(188));return t.stateNode.current===t?e:n}function zs(e){return e=W0(e),e!==null?Ts(e):null}function Ts(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=Ts(e);if(n!==null)return n;e=e.sibling}return null}function Y0(e){if(Xe&&typeof Xe.onCommitFiberRoot==="function")try{Xe.onCommitFiberRoot(au,e,void 0,(e.current.flags&128)===128)}catch(n){}}function Z0(e){return e>>>=0,e===0?32:31-(X0(e)/G0|0)|0}function qt(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Al(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,l=e.suspendedLanes,u=e.pingedLanes,i=t&268435455;if(i!==0){var o=i&~l;o!==0?r=qt(o):(u&=i,u!==0&&(r=qt(u)))}else i=t&~l,i!==0?r=qt(i):u!==0&&(r=qt(u));if(r===0)return 0;if(n!==0&&n!==r&&(n&l)===0&&(l=r&-r,u=n&-n,l>=u||l===16&&(u&4194240)!==0))return n;if((r&4)!==0&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-$e(n),l=1<<t,r|=e[t],n&=~l;return r}function J0(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function q0(e,n){for(var{suspendedLanes:t,pingedLanes:r,expirationTimes:l,pendingLanes:u}=e;0<u;){var i=31-$e(u),o=1<<i,a=l[i];if(a===-1){if((o&t)===0||(o&r)!==0)l[i]=J0(o,n)}else a<=n&&(e.expiredLanes|=o);u&=~o}}function Li(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function Rs(){var e=vl;return vl<<=1,(vl&4194240)===0&&(vl=64),e}function ni(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function Tr(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-$e(n),e[n]=t}function x0(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var l=31-$e(t),u=1<<l;n[l]=0,r[l]=-1,e[l]=-1,t&=~u}}function wo(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-$e(t),l=1<<r;l&n|e[r]&n&&(e[r]|=n),t&=~l}}function Is(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function mf(e,n){switch(e){case"focusin":case"focusout":gn=null;break;case"dragenter":case"dragleave":kn=null;break;case"mouseover":case"mouseout":Sn=null;break;case"pointerover":case"pointerout":mr.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":vr.delete(n.pointerId)}}function At(e,n,t,r,l,u){if(e===null||e.nativeEvent!==u)return e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:u,targetContainers:[l]},n!==null&&(n=Dr(n),n!==null&&Eo(n)),e;return e.eventSystemFlags|=r,n=e.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),e}function b0(e,n,t,r,l){switch(n){case"focusin":return gn=At(gn,e,n,t,r,l),!0;case"dragenter":return kn=At(kn,e,n,t,r,l),!0;case"mouseover":return Sn=At(Sn,e,n,t,r,l),!0;case"pointerover":var u=l.pointerId;return mr.set(u,At(mr.get(u)||null,e,n,t,r,l)),!0;case"gotpointercapture":return u=l.pointerId,vr.set(u,At(vr.get(u)||null,e,n,t,r,l)),!0}return!1}function $s(e){var n=$n(e.target);if(n!==null){var t=Jn(n);if(t!==null){if(n=t.tag,n===13){if(n=Ns(t),n!==null){e.blockedOn=n,Vs(e.priority,function(){Ms(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function zl(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=Ui(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);Di=r,t.target.dispatchEvent(r),Di=null}else return n=Dr(t),n!==null&&Eo(n),e.blockedOn=t,!1;n.shift()}return!0}function vf(e,n,t){zl(e)&&t.delete(n)}function e1(){Mi=!1,gn!==null&&zl(gn)&&(gn=null),kn!==null&&zl(kn)&&(kn=null),Sn!==null&&zl(Sn)&&(Sn=null),mr.forEach(vf),vr.forEach(vf)}function Ht(e,n){e.blockedOn===n&&(e.blockedOn=null,Mi||(Mi=!0,A.unstable_scheduleCallback(A.unstable_NormalPriority,e1)))}function hr(e){function n(l){return Ht(l,e)}if(0<yl.length){Ht(yl[0],e);for(var t=1;t<yl.length;t++){var r=yl[t];r.blockedOn===e&&(r.blockedOn=null)}}gn!==null&&Ht(gn,e),kn!==null&&Ht(kn,e),Sn!==null&&Ht(Sn,e),mr.forEach(n),vr.forEach(n);for(t=0;t<mn.length;t++)r=mn[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<mn.length&&(t=mn[0],t.blockedOn===null);)$s(t),t.blockedOn===null&&mn.shift()}function n1(e,n,t,r){var l=U,u=St.transition;St.transition=null;try{U=1,_o(e,n,t,r)}finally{U=l,St.transition=u}}function t1(e,n,t,r){var l=U,u=St.transition;St.transition=null;try{U=4,_o(e,n,t,r)}finally{U=l,St.transition=u}}function _o(e,n,t,r){if(Hl){var l=Ui(e,n,t,r);if(l===null)oi(e,n,r,Kl,t),mf(e,r);else if(b0(l,e,n,t,r))r.stopPropagation();else if(mf(e,r),n&4&&-1<j0.indexOf(e)){for(;l!==null;){var u=Dr(l);if(u!==null&&Ls(u),u=Ui(e,n,t,r),u===null&&oi(e,n,r,Kl,t),u===l)break;l=u}l!==null&&r.stopPropagation()}else oi(e,n,r,null,t)}}function Ui(e,n,t,r){if(Kl=null,e=ko(r),e=$n(e),e!==null)if(n=Jn(e),n===null)e=null;else if(t=n.tag,t===13){if(e=Ns(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return Kl=e,null}function Qs(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(H0()){case So:return 1;case Ds:return 4;case Bl:case K0:return 16;case Os:return 536870912;default:return 16}default:return 16}}function Ws(){if(Tl)return Tl;var e,n=Co,t=n.length,r,l="value"in hn?hn.value:hn.textContent,u=l.length;for(e=0;e<t&&n[e]===l[e];e++);var i=t-e;for(r=1;r<=i&&n[t-r]===l[u-r];r++);return Tl=l.slice(e,1<r?1-r:void 0)}function Fl(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function gl(){return!0}function hf(){return!1}function Ee(e){function n(t,r,l,u,i){this._reactName=t,this._targetInst=l,this.type=r,this.nativeEvent=u,this.target=i,this.currentTarget=null;for(var o in e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(u):u[o]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?gl:hf,this.isPropagationStopped=hf,this}return X(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!=="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=gl)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!=="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=gl)},persist:function(){},isPersistent:gl}),n}function v1(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=m1[e])?!!n[e]:!1}function No(){return v1}function As(e,n){switch(e){case"keyup":return P1.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Hs(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function z1(e,n){switch(e){case"compositionend":return Hs(n);case"keypress":if(n.which!==32)return null;return wf=!0,Sf;case"textInput":return e=n.data,e===Sf&&wf?null:e;default:return null}}function T1(e,n){if(ot)return e==="compositionend"||!zo&&As(e,n)?(e=Ws(),Tl=Co=hn=null,ot=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Bs&&n.locale!=="ko"?null:n.data;default:return null}}function Ef(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!F1[e.type]:n==="textarea"?!0:!1}function Ks(e,n,t,r){ws(r),n=Yl(n,"onChange"),0<n.length&&(t=new Po("onChange","change",null,t,r),e.push({event:t,listeners:n}))}function D1(e){nc(e,0)}function su(e){var n=st(e);if(ms(n))return e}function O1(e,n){if(e==="change")return n}function _f(){ur&&(ur.detachEvent("onpropertychange",Xs),yr=ur=null)}function Xs(e){if(e.propertyName==="value"&&su(yr)){var n=[];Ks(n,yr,e,ko(e)),Ps(D1,n)}}function R1(e,n,t){e==="focusin"?(_f(),ur=n,yr=t,ur.attachEvent("onpropertychange",Xs)):e==="focusout"&&_f()}function I1(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return su(yr)}function L1(e,n){if(e==="click")return su(n)}function M1(e,n){if(e==="input"||e==="change")return su(n)}function U1(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}function gr(e,n){if(We(e,n))return!0;if(typeof e!=="object"||e===null||typeof n!=="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var l=t[r];if(!gi.call(n,l)||!We(e[l],n[l]))return!1}return!0}function Cf(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Pf(e,n){var t=Cf(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=Cf(t)}}function Gs(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?Gs(e,n.parentNode):("contains"in e)?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function Zs(){for(var e=window,n=$l();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href==="string"}catch(r){t=!1}if(t)e=n.contentWindow;else break;n=$l(e.document)}return n}function To(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function V1(e){var n=Zs(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&Gs(t.ownerDocument.documentElement,t)){if(r!==null&&To(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var l=t.textContent.length,u=Math.min(r.start,l);r=r.end===void 0?u:Math.min(r.end,l),!e.extend&&u>r&&(l=r,r=u,u=l),l=Pf(t,u);var i=Pf(t,r);l&&i&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==i.node||e.focusOffset!==i.offset)&&(n=n.createRange(),n.setStart(l.node,l.offset),e.removeAllRanges(),u>r?(e.addRange(n),e.extend(i.node,i.offset)):(n.setEnd(i.node,i.offset),e.addRange(n)))}}n=[];for(e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof t.focus==="function"&&t.focus();for(t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function Nf(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;$i||at==null||at!==$l(r)||(r=at,("selectionStart"in r)&&To(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),ir&&gr(ir,r)||(ir=r,r=Yl(Vi,"onSelect"),0<r.length&&(n=new Po("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=at)))}function kl(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}function cu(e){if(ui[e])return ui[e];if(!ft[e])return e;var n=ft[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in Js)return ui[e]=n[t];return e}function Tn(e,n){ec.set(e,n),Zn(n,[e])}function Tf(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,Q0(r,n,void 0,e),e.currentTarget=null}function nc(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],l=r.event;r=r.listeners;e:{var u=void 0;if(n)for(var i=r.length-1;0<=i;i--){var o=r[i],a=o.instance,c=o.currentTarget;if(o=o.listener,a!==u&&l.isPropagationStopped())break e;Tf(l,o,c),u=a}else for(i=0;i<r.length;i++){if(o=r[i],a=o.instance,c=o.currentTarget,o=o.listener,a!==u&&l.isPropagationStopped())break e;Tf(l,o,c),u=a}}}if(Wl)throw e=Ii,Wl=!1,Ii=null,e}function Q(e,n){var t=n[Yi];t===void 0&&(t=n[Yi]=new Set);var r=e+"__bubble";t.has(r)||(tc(n,e,2,!1),t.add(r))}function ii(e,n,t){var r=0;n&&(r|=4),tc(t,e,r,n)}function kr(e){if(!e[Sl]){e[Sl]=!0,fs.forEach(function(t){t!=="selectionchange"&&(Q1.has(t)||ii(t,!1,e),ii(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[Sl]||(n[Sl]=!0,ii("selectionchange",!1,n))}}function tc(e,n,t,r){switch(Qs(n)){case 1:var l=n1;break;case 4:l=t1;break;default:l=_o}t=l.bind(null,n,t,e),l=void 0,!Ri||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(n,t,{capture:!0,passive:l}):e.addEventListener(n,t,!0):l!==void 0?e.addEventListener(n,t,{passive:l}):e.addEventListener(n,t,!1)}function oi(e,n,t,r,l){var u=r;if((n&1)===0&&(n&2)===0&&r!==null)e:for(;;){if(r===null)return;var i=r.tag;if(i===3||i===4){var o=r.stateNode.containerInfo;if(o===l||o.nodeType===8&&o.parentNode===l)break;if(i===4)for(i=r.return;i!==null;){var a=i.tag;if(a===3||a===4){if(a=i.stateNode.containerInfo,a===l||a.nodeType===8&&a.parentNode===l)return}i=i.return}for(;o!==null;){if(i=$n(o),i===null)return;if(a=i.tag,a===5||a===6){r=u=i;continue e}o=o.parentNode}}r=r.return}Ps(function(){var c=u,h=ko(t),g=[];e:{var y=ec.get(e);if(y!==void 0){var E=Po,P=e;switch(e){case"keypress":if(Fl(t)===0)break e;case"keydown":case"keyup":E=y1;break;case"focusin":P="focus",E=li;break;case"focusout":P="blur",E=li;break;case"beforeblur":case"afterblur":E=li;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":E=yf;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":E=u1;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":E=S1;break;case qs:case xs:case js:E=a1;break;case bs:E=E1;break;case"scroll":E=r1;break;case"wheel":E=C1;break;case"copy":case"cut":case"paste":E=s1;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":E=kf}var _=(n&4)!==0,$=!_&&e==="scroll",d=_?y!==null?y+"Capture":null:y;_=[];for(var s=c,p;s!==null;){p=s;var S=p.stateNode;if(p.tag===5&&S!==null&&(p=S,d!==null&&(S=pr(s,d),S!=null&&_.push(Sr(s,S,p)))),$)break;s=s.return}0<_.length&&(y=new E(y,P,null,t,h),g.push({event:y,listeners:_}))}}if((n&7)===0){e:{if(y=e==="mouseover"||e==="pointerover",E=e==="mouseout"||e==="pointerout",y&&t!==Di&&(P=t.relatedTarget||t.fromElement)&&($n(P)||P[rn]))break e;if(E||y){if(y=h.window===h?h:(y=h.ownerDocument)?y.defaultView||y.parentWindow:window,E){if(P=t.relatedTarget||t.toElement,E=c,P=P?$n(P):null,P!==null&&($=Jn(P),P!==$||P.tag!==5&&P.tag!==6))P=null}else E=null,P=c;if(E!==P){if(_=yf,S="onMouseLeave",d="onMouseEnter",s="mouse",e==="pointerout"||e==="pointerover")_=kf,S="onPointerLeave",d="onPointerEnter",s="pointer";if($=E==null?y:st(E),p=P==null?y:st(P),y=new _(S,s+"leave",E,t,h),y.target=$,y.relatedTarget=p,S=null,$n(h)===c&&(_=new _(d,s+"enter",P,t,h),_.target=p,_.relatedTarget=$,S=_),$=S,E&&P)n:{_=E,d=P,s=0;for(p=_;p;p=rt(p))s++;p=0;for(S=d;S;S=rt(S))p++;for(;0<s-p;)_=rt(_),s--;for(;0<p-s;)d=rt(d),p--;for(;s--;){if(_===d||d!==null&&_===d.alternate)break n;_=rt(_),d=rt(d)}_=null}else _=null;E!==null&&Ff(g,y,E,_,!1),P!==null&&$!==null&&Ff(g,$,P,_,!0)}}}e:{if(y=c?st(c):window,E=y.nodeName&&y.nodeName.toLowerCase(),E==="select"||E==="input"&&y.type==="file")var N=O1;else if(Ef(y))if(Ys)N=M1;else{N=I1;var D=R1}else(E=y.nodeName)&&E.toLowerCase()==="input"&&(y.type==="checkbox"||y.type==="radio")&&(N=L1);if(N&&(N=N(e,c))){Ks(g,N,t,h);break e}D&&D(e,y,c),e==="focusout"&&(D=y._wrapperState)&&D.controlled&&y.type==="number"&&Pi(y,"number",y.value)}switch(D=c?st(c):window,e){case"focusin":if(Ef(D)||D.contentEditable==="true")at=D,Vi=c,ir=null;break;case"focusout":ir=Vi=at=null;break;case"mousedown":$i=!0;break;case"contextmenu":case"mouseup":case"dragend":$i=!1,Nf(g,t,h);break;case"selectionchange":if($1)break;case"keydown":case"keyup":Nf(g,t,h)}var F;if(zo)e:{switch(e){case"compositionstart":var O="onCompositionStart";break e;case"compositionend":O="onCompositionEnd";break e;case"compositionupdate":O="onCompositionUpdate";break e}O=void 0}else ot?As(e,t)&&(O="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(O="onCompositionStart");if(O&&(Bs&&t.locale!=="ko"&&(ot||O!=="onCompositionStart"?O==="onCompositionEnd"&&ot&&(F=Ws()):(hn=h,Co=("value"in hn)?hn.value:hn.textContent,ot=!0)),D=Yl(c,O),0<D.length&&(O=new gf(O,e,null,t,h),g.push({event:O,listeners:D}),F?O.data=F:(F=Hs(t),F!==null&&(O.data=F)))),F=N1?z1(e,t):T1(e,t))c=Yl(c,"onBeforeInput"),0<c.length&&(h=new gf("onBeforeInput","beforeinput",null,t,h),g.push({event:h,listeners:c}),h.data=F)}nc(g,n)})}function Sr(e,n,t){return{instance:e,listener:n,currentTarget:t}}function Yl(e,n){for(var t=n+"Capture",r=[];e!==null;){var l=e,u=l.stateNode;l.tag===5&&u!==null&&(l=u,u=pr(e,t),u!=null&&r.unshift(Sr(e,u,l)),u=pr(e,n),u!=null&&r.push(Sr(e,u,l))),e=e.return}return r}function rt(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function Ff(e,n,t,r,l){for(var u=n._reactName,i=[];t!==null&&t!==r;){var o=t,a=o.alternate,c=o.stateNode;if(a!==null&&a===r)break;o.tag===5&&c!==null&&(o=c,l?(a=pr(t,u),a!=null&&i.unshift(Sr(t,a,o))):l||(a=pr(t,u),a!=null&&i.push(Sr(t,a,o)))),t=t.return}i.length!==0&&e.push({event:n,listeners:i})}function Df(e){return(typeof e==="string"?e:""+e).replace(W1,`
`).replace(B1,"")}function wl(e,n,t){if(n=Df(n),Df(e)!==n&&t)throw Error(k(425))}function Xl(){}function Hi(e,n){return e==="textarea"||e==="noscript"||typeof n.children==="string"||typeof n.children==="number"||typeof n.dangerouslySetInnerHTML==="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}function K1(e){setTimeout(function(){throw e})}function ai(e,n){var t=n,r=0;do{var l=t.nextSibling;if(e.removeChild(t),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(r===0){e.removeChild(l),hr(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=l}while(t);hr(n)}function wn(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function Rf(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}function $n(e){var n=e[Ye];if(n)return n;for(var t=e.parentNode;t;){if(n=t[rn]||t[Ye]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=Rf(e);e!==null;){if(t=e[Ye])return t;e=Rf(e)}return n}e=t,t=e.parentNode}return null}function Dr(e){return e=e[Ye]||e[rn],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function st(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(k(33))}function du(e){return e[wr]||null}function Fn(e){return{current:e}}function W(e){0>ct||(e.current=Xi[ct],Xi[ct]=null,ct--)}function V(e,n){ct++,Xi[ct]=e.current,e.current=n}function Ct(e,n){var t=e.type.contextTypes;if(!t)return zn;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var l={},u;for(u in t)l[u]=n[u];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=l),l}function ye(e){return e=e.childContextTypes,e!==null&&e!==void 0}function Gl(){W(he),W(fe)}function If(e,n,t){if(fe.current!==zn)throw Error(k(168));V(fe,n),V(he,t)}function rc(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!=="function")return t;r=r.getChildContext();for(var l in r)if(!(l in n))throw Error(k(108,R0(e)||"Unknown",l));return X({},t,r)}function Zl(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||zn,Hn=fe.current,V(fe,e),V(he,he.current),!0}function Lf(e,n,t){var r=e.stateNode;if(!r)throw Error(k(169));t?(e=rc(e,n,Hn),r.__reactInternalMemoizedMergedChildContext=e,W(he),W(fe),V(fe,e)):W(he),V(he,t)}function lc(e){je===null?je=[e]:je.push(e)}function G1(e){pu=!0,lc(e)}function Dn(){if(!fi&&je!==null){fi=!0;var e=0,n=U;try{var t=je;for(U=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}je=null,pu=!1}catch(l){throw je!==null&&(je=je.slice(e+1)),Fs(So,Dn),l}finally{U=n,fi=!1}}return null}function Un(e,n){dt[pt++]=ql,dt[pt++]=Jl,Jl=e,ql=n}function uc(e,n,t){Ne[ze++]=be,Ne[ze++]=en,Ne[ze++]=Kn,Kn=e;var r=be;e=en;var l=32-$e(r)-1;r&=~(1<<l),t+=1;var u=32-$e(n)+l;if(30<u){var i=l-l%5;u=(r&(1<<i)-1).toString(32),r>>=i,l-=i,be=1<<32-$e(n)+l|t<<l|r,en=u+e}else be=1<<u|t<<l|r,en=e}function Fo(e){e.return!==null&&(Un(e,1),uc(e,1,0))}function Do(e){for(;e===Jl;)Jl=dt[--pt],dt[pt]=null,ql=dt[--pt],dt[pt]=null;for(;e===Kn;)Kn=Ne[--ze],Ne[ze]=null,en=Ne[--ze],Ne[ze]=null,be=Ne[--ze],Ne[ze]=null}function ic(e,n){var t=Te(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function Mf(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,we=e,Se=wn(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,we=e,Se=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=Kn!==null?{id:be,overflow:en}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=Te(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,we=e,Se=null,!0):!1;default:return!1}}function Gi(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Zi(e){if(B){var n=Se;if(n){var t=n;if(!Mf(e,n)){if(Gi(e))throw Error(k(418));n=wn(t.nextSibling);var r=we;n&&Mf(e,n)?ic(r,t):(e.flags=e.flags&-4097|2,B=!1,we=e)}}else{if(Gi(e))throw Error(k(418));e.flags=e.flags&-4097|2,B=!1,we=e}}}function Uf(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;we=e}function El(e){if(e!==we)return!1;if(!B)return Uf(e),B=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!Hi(e.type,e.memoizedProps)),n&&(n=Se)){if(Gi(e))throw oc(),Error(k(418));for(;n;)ic(e,n),n=wn(n.nextSibling)}if(Uf(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(k(317));e:{e=e.nextSibling;for(n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){Se=wn(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}Se=null}}else Se=we?wn(e.stateNode.nextSibling):null;return!0}function oc(){for(var e=Se;e;)e=wn(e.nextSibling)}function Pt(){Se=we=null,B=!1}function Oo(e){Ve===null?Ve=[e]:Ve.push(e)}function Yt(e,n,t){if(e=t.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(k(309));var r=t.stateNode}if(!r)throw Error(k(147,e));var l=r,u=""+e;if(n!==null&&n.ref!==null&&typeof n.ref==="function"&&n.ref._stringRef===u)return n.ref;return n=function(i){var o=l.refs;i===null?delete o[u]:o[u]=i},n._stringRef=u,n}if(typeof e!=="string")throw Error(k(284));if(!t._owner)throw Error(k(290,e))}return e}function _l(e,n){throw e=Object.prototype.toString.call(n),Error(k(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function Vf(e){var n=e._init;return n(e._payload)}function ac(e){function n(d,s){if(e){var p=d.deletions;p===null?(d.deletions=[s],d.flags|=16):p.push(s)}}function t(d,s){if(!e)return null;for(;s!==null;)n(d,s),s=s.sibling;return null}function r(d,s){for(d=new Map;s!==null;)s.key!==null?d.set(s.key,s):d.set(s.index,s),s=s.sibling;return d}function l(d,s){return d=Pn(d,s),d.index=0,d.sibling=null,d}function u(d,s,p){if(d.index=p,!e)return d.flags|=1048576,s;if(p=d.alternate,p!==null)return p=p.index,p<s?(d.flags|=2,s):p;return d.flags|=2,s}function i(d){return e&&d.alternate===null&&(d.flags|=2),d}function o(d,s,p,S){if(s===null||s.tag!==6)return s=hi(p,d.mode,S),s.return=d,s;return s=l(s,p),s.return=d,s}function a(d,s,p,S){var N=p.type;if(N===it)return h(d,s,p.props.children,S,p.key);if(s!==null&&(s.elementType===N||typeof N==="object"&&N!==null&&N.$$typeof===dn&&Vf(N)===s.type))return S=l(s,p.props),S.ref=Yt(d,s,p),S.return=d,S;return S=Vl(p.type,p.key,p.props,null,d.mode,S),S.ref=Yt(d,s,p),S.return=d,S}function c(d,s,p,S){if(s===null||s.tag!==4||s.stateNode.containerInfo!==p.containerInfo||s.stateNode.implementation!==p.implementation)return s=yi(p,d.mode,S),s.return=d,s;return s=l(s,p.children||[]),s.return=d,s}function h(d,s,p,S,N){if(s===null||s.tag!==7)return s=An(p,d.mode,S,N),s.return=d,s;return s=l(s,p),s.return=d,s}function g(d,s,p){if(typeof s==="string"&&s!==""||typeof s==="number")return s=hi(""+s,d.mode,p),s.return=d,s;if(typeof s==="object"&&s!==null){switch(s.$$typeof){case dl:return p=Vl(s.type,s.key,s.props,null,d.mode,p),p.ref=Yt(d,null,s),p.return=d,p;case ut:return s=yi(s,d.mode,p),s.return=d,s;case dn:var S=s._init;return g(d,S(s._payload),p)}if(Jt(s)||Bt(s))return s=An(s,d.mode,p,null),s.return=d,s;_l(d,s)}return null}function y(d,s,p,S){var N=s!==null?s.key:null;if(typeof p==="string"&&p!==""||typeof p==="number")return N!==null?null:o(d,s,""+p,S);if(typeof p==="object"&&p!==null){switch(p.$$typeof){case dl:return p.key===N?a(d,s,p,S):null;case ut:return p.key===N?c(d,s,p,S):null;case dn:return N=p._init,y(d,s,N(p._payload),S)}if(Jt(p)||Bt(p))return N!==null?null:h(d,s,p,S,null);_l(d,p)}return null}function E(d,s,p,S,N){if(typeof S==="string"&&S!==""||typeof S==="number")return d=d.get(p)||null,o(s,d,""+S,N);if(typeof S==="object"&&S!==null){switch(S.$$typeof){case dl:return d=d.get(S.key===null?p:S.key)||null,a(s,d,S,N);case ut:return d=d.get(S.key===null?p:S.key)||null,c(s,d,S,N);case dn:var D=S._init;return E(d,s,p,D(S._payload),N)}if(Jt(S)||Bt(S))return d=d.get(p)||null,h(s,d,S,N,null);_l(s,S)}return null}function P(d,s,p,S){for(var N=null,D=null,F=s,O=s=0,J=null;F!==null&&O<p.length;O++){F.index>O?(J=F,F=null):J=F.sibling;var L=y(d,F,p[O],S);if(L===null){F===null&&(F=J);break}e&&F&&L.alternate===null&&n(d,F),s=u(L,s,O),D===null?N=L:D.sibling=L,D=L,F=J}if(O===p.length)return t(d,F),B&&Un(d,O),N;if(F===null){for(;O<p.length;O++)F=g(d,p[O],S),F!==null&&(s=u(F,s,O),D===null?N=F:D.sibling=F,D=F);return B&&Un(d,O),N}for(F=r(d,F);O<p.length;O++)J=E(F,d,O,p[O],S),J!==null&&(e&&J.alternate!==null&&F.delete(J.key===null?O:J.key),s=u(J,s,O),D===null?N=J:D.sibling=J,D=J);return e&&F.forEach(function(Be){return n(d,Be)}),B&&Un(d,O),N}function _(d,s,p,S){var N=Bt(p);if(typeof N!=="function")throw Error(k(150));if(p=N.call(p),p==null)throw Error(k(151));for(var D=N=null,F=s,O=s=0,J=null,L=p.next();F!==null&&!L.done;O++,L=p.next()){F.index>O?(J=F,F=null):J=F.sibling;var Be=y(d,F,L.value,S);if(Be===null){F===null&&(F=J);break}e&&F&&Be.alternate===null&&n(d,F),s=u(Be,s,O),D===null?N=Be:D.sibling=Be,D=Be,F=J}if(L.done)return t(d,F),B&&Un(d,O),N;if(F===null){for(;!L.done;O++,L=p.next())L=g(d,L.value,S),L!==null&&(s=u(L,s,O),D===null?N=L:D.sibling=L,D=L);return B&&Un(d,O),N}for(F=r(d,F);!L.done;O++,L=p.next())L=E(F,d,O,L.value,S),L!==null&&(e&&L.alternate!==null&&F.delete(L.key===null?O:L.key),s=u(L,s,O),D===null?N=L:D.sibling=L,D=L);return e&&F.forEach(function(xn){return n(d,xn)}),B&&Un(d,O),N}function $(d,s,p,S){if(typeof p==="object"&&p!==null&&p.type===it&&p.key===null&&(p=p.props.children),typeof p==="object"&&p!==null){switch(p.$$typeof){case dl:e:{for(var N=p.key,D=s;D!==null;){if(D.key===N){if(N=p.type,N===it){if(D.tag===7){t(d,D.sibling),s=l(D,p.props.children),s.return=d,d=s;break e}}else if(D.elementType===N||typeof N==="object"&&N!==null&&N.$$typeof===dn&&Vf(N)===D.type){t(d,D.sibling),s=l(D,p.props),s.ref=Yt(d,D,p),s.return=d,d=s;break e}t(d,D);break}else n(d,D);D=D.sibling}p.type===it?(s=An(p.props.children,d.mode,S,p.key),s.return=d,d=s):(S=Vl(p.type,p.key,p.props,null,d.mode,S),S.ref=Yt(d,s,p),S.return=d,d=S)}return i(d);case ut:e:{for(D=p.key;s!==null;){if(s.key===D)if(s.tag===4&&s.stateNode.containerInfo===p.containerInfo&&s.stateNode.implementation===p.implementation){t(d,s.sibling),s=l(s,p.children||[]),s.return=d,d=s;break e}else{t(d,s);break}else n(d,s);s=s.sibling}s=yi(p,d.mode,S),s.return=d,d=s}return i(d);case dn:return D=p._init,$(d,s,D(p._payload),S)}if(Jt(p))return P(d,s,p,S);if(Bt(p))return _(d,s,p,S);_l(d,p)}return typeof p==="string"&&p!==""||typeof p==="number"?(p=""+p,s!==null&&s.tag===6?(t(d,s.sibling),s=l(s,p),s.return=d,d=s):(t(d,s),s=hi(p,d.mode,S),s.return=d,d=s),i(d)):t(d,s)}return $}function Io(){Ro=mt=jl=null}function Lo(e){var n=xl.current;W(xl),e._currentValue=n}function Ji(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function wt(e,n){jl=e,Ro=mt=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&n)!==0&&(ve=!0),e.firstContext=null)}function De(e){var n=e._currentValue;if(Ro!==e)if(e={context:e,memoizedValue:n,next:null},mt===null){if(jl===null)throw Error(k(308));mt=e,jl.dependencies={lanes:0,firstContext:e}}else mt=mt.next=e;return n}function Mo(e){Qn===null?Qn=[e]:Qn.push(e)}function sc(e,n,t,r){var l=n.interleaved;return l===null?(t.next=t,Mo(n)):(t.next=l.next,l.next=t),n.interleaved=t,ln(e,r)}function ln(e,n){e.lanes|=n;var t=e.alternate;t!==null&&(t.lanes|=n),t=e;for(e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}function Uo(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function cc(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function nn(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function En(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(M&2)!==0){var l=r.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),r.pending=n,ln(e,t)}return l=r.interleaved,l===null?(n.next=n,Mo(r)):(n.next=l.next,l.next=n),r.interleaved=n,ln(e,t)}function Ol(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,wo(e,t)}}function $f(e,n){var{updateQueue:t,alternate:r}=e;if(r!==null&&(r=r.updateQueue,t===r)){var l=null,u=null;if(t=t.firstBaseUpdate,t!==null){do{var i={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};u===null?l=u=i:u=u.next=i,t=t.next}while(t!==null);u===null?l=u=n:u=u.next=n}else l=u=n;t={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:u,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function bl(e,n,t,r){var l=e.updateQueue;pn=!1;var{firstBaseUpdate:u,lastBaseUpdate:i}=l,o=l.shared.pending;if(o!==null){l.shared.pending=null;var a=o,c=a.next;a.next=null,i===null?u=c:i.next=c,i=a;var h=e.alternate;h!==null&&(h=h.updateQueue,o=h.lastBaseUpdate,o!==i&&(o===null?h.firstBaseUpdate=c:o.next=c,h.lastBaseUpdate=a))}if(u!==null){var g=l.baseState;i=0,h=c=a=null,o=u;do{var{lane:y,eventTime:E}=o;if((r&y)===y){h!==null&&(h=h.next={eventTime:E,lane:0,tag:o.tag,payload:o.payload,callback:o.callback,next:null});e:{var P=e,_=o;switch(y=n,E=t,_.tag){case 1:if(P=_.payload,typeof P==="function"){g=P.call(E,g,y);break e}g=P;break e;case 3:P.flags=P.flags&-65537|128;case 0:if(P=_.payload,y=typeof P==="function"?P.call(E,g,y):P,y===null||y===void 0)break e;g=X({},g,y);break e;case 2:pn=!0}}o.callback!==null&&o.lane!==0&&(e.flags|=64,y=l.effects,y===null?l.effects=[o]:y.push(o))}else E={eventTime:E,lane:y,tag:o.tag,payload:o.payload,callback:o.callback,next:null},h===null?(c=h=E,a=g):h=h.next=E,i|=y;if(o=o.next,o===null)if(o=l.shared.pending,o===null)break;else y=o,o=y.next,y.next=null,l.lastBaseUpdate=y,l.shared.pending=null}while(1);if(h===null&&(a=g),l.baseState=a,l.firstBaseUpdate=c,l.lastBaseUpdate=h,n=l.shared.interleaved,n!==null){l=n;do i|=l.lane,l=l.next;while(l!==n)}else u===null&&(l.shared.lanes=0);Xn|=i,e.lanes=i,e.memoizedState=g}}function Qf(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],l=r.callback;if(l!==null){if(r.callback=null,r=t,typeof l!=="function")throw Error(k(191,l));l.call(r)}}}function Wn(e){if(e===Or)throw Error(k(174));return e}function Vo(e,n){switch(V(_r,n),V(Er,e),V(Ge,Or),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:zi(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=zi(n,e)}W(Ge),V(Ge,n)}function zt(){W(Ge),W(Er),W(_r)}function dc(e){Wn(_r.current);var n=Wn(Ge.current),t=zi(n,e.type);n!==t&&(V(Er,e),V(Ge,t))}function $o(e){Er.current===e&&(W(Ge),W(Er))}function eu(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}function Qo(){for(var e=0;e<si.length;e++)si[e]._workInProgressVersionPrimary=null;si.length=0}function ie(){throw Error(k(321))}function Wo(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!We(e[t],n[t]))return!1;return!0}function Bo(e,n,t,r,l,u){if(Yn=u,Y=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,Rl.current=e===null||e.memoizedState===null?b1:em,e=t(r,l),or){u=0;do{if(or=!1,Cr=0,25<=u)throw Error(k(301));u+=1,b=x=null,n.updateQueue=null,Rl.current=nm,e=t(r,l)}while(or)}if(Rl.current=tu,n=x!==null&&x.next!==null,Yn=0,b=x=Y=null,nu=!1,n)throw Error(k(300));return e}function Ao(){var e=Cr!==0;return Cr=0,e}function Ke(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return b===null?Y.memoizedState=b=e:b=b.next=e,b}function Oe(){if(x===null){var e=Y.alternate;e=e!==null?e.memoizedState:null}else e=x.next;var n=b===null?Y.memoizedState:b.next;if(n!==null)b=n,x=e;else{if(e===null)throw Error(k(310));x=e,e={memoizedState:x.memoizedState,baseState:x.baseState,baseQueue:x.baseQueue,queue:x.queue,next:null},b===null?Y.memoizedState=b=e:b=b.next=e}return b}function Pr(e,n){return typeof n==="function"?n(e):n}function di(e){var n=Oe(),t=n.queue;if(t===null)throw Error(k(311));t.lastRenderedReducer=e;var r=x,l=r.baseQueue,u=t.pending;if(u!==null){if(l!==null){var i=l.next;l.next=u.next,u.next=i}r.baseQueue=l=u,t.pending=null}if(l!==null){u=l.next,r=r.baseState;var o=i=null,a=null,c=u;do{var h=c.lane;if((Yn&h)===h)a!==null&&(a=a.next={lane:0,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null}),r=c.hasEagerState?c.eagerState:e(r,c.action);else{var g={lane:h,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null};a===null?(o=a=g,i=r):a=a.next=g,Y.lanes|=h,Xn|=h}c=c.next}while(c!==null&&c!==u);a===null?i=r:a.next=o,We(r,n.memoizedState)||(ve=!0),n.memoizedState=r,n.baseState=i,n.baseQueue=a,t.lastRenderedState=r}if(e=t.interleaved,e!==null){l=e;do u=l.lane,Y.lanes|=u,Xn|=u,l=l.next;while(l!==e)}else l===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function pi(e){var n=Oe(),t=n.queue;if(t===null)throw Error(k(311));t.lastRenderedReducer=e;var{dispatch:r,pending:l}=t,u=n.memoizedState;if(l!==null){t.pending=null;var i=l=l.next;do u=e(u,i.action),i=i.next;while(i!==l);We(u,n.memoizedState)||(ve=!0),n.memoizedState=u,n.baseQueue===null&&(n.baseState=u),t.lastRenderedState=u}return[u,r]}function pc(){}function mc(e,n){var t=Y,r=Oe(),l=n(),u=!We(r.memoizedState,l);if(u&&(r.memoizedState=l,ve=!0),r=r.queue,Ho(yc.bind(null,t,r,e),[e]),r.getSnapshot!==n||u||b!==null&&b.memoizedState.tag&1){if(t.flags|=2048,Nr(9,hc.bind(null,t,r,l,n),void 0,null),ee===null)throw Error(k(349));(Yn&30)!==0||vc(t,n,l)}return l}function vc(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=Y.updateQueue,n===null?(n={lastEffect:null,stores:null},Y.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function hc(e,n,t,r){n.value=t,n.getSnapshot=r,gc(n)&&kc(e)}function yc(e,n,t){return t(function(){gc(n)&&kc(e)})}function gc(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!We(e,t)}catch(r){return!0}}function kc(e){var n=ln(e,1);n!==null&&Qe(n,e,1,-1)}function Wf(e){var n=Ke();return typeof e==="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Pr,lastRenderedState:e},n.queue=e,e=e.dispatch=j1.bind(null,Y,e),[n.memoizedState,e]}function Nr(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=Y.updateQueue,n===null?(n={lastEffect:null,stores:null},Y.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function Sc(){return Oe().memoizedState}function Il(e,n,t,r){var l=Ke();Y.flags|=e,l.memoizedState=Nr(1|n,t,void 0,r===void 0?null:r)}function mu(e,n,t,r){var l=Oe();r=r===void 0?null:r;var u=void 0;if(x!==null){var i=x.memoizedState;if(u=i.destroy,r!==null&&Wo(r,i.deps)){l.memoizedState=Nr(n,t,u,r);return}}Y.flags|=e,l.memoizedState=Nr(1|n,t,u,r)}function Bf(e,n){return Il(8390656,8,e,n)}function Ho(e,n){return mu(2048,8,e,n)}function wc(e,n){return mu(4,2,e,n)}function Ec(e,n){return mu(4,4,e,n)}function _c(e,n){if(typeof n==="function")return e=e(),n(e),function(){n(null)};if(n!==null&&n!==void 0)return e=e(),n.current=e,function(){n.current=null}}function Cc(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,mu(4,4,_c.bind(null,n,e),t)}function Ko(){}function Pc(e,n){var t=Oe();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&Wo(n,r[1]))return r[0];return t.memoizedState=[e,n],e}function Nc(e,n){var t=Oe();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&Wo(n,r[1]))return r[0];return e=e(),t.memoizedState=[e,n],e}function zc(e,n,t){if((Yn&21)===0)return e.baseState&&(e.baseState=!1,ve=!0),e.memoizedState=t;return We(t,n)||(t=Rs(),Y.lanes|=t,Xn|=t,e.baseState=!0),n}function q1(e,n){var t=U;U=t!==0&&4>t?t:4,e(!0);var r=ci.transition;ci.transition={};try{e(!1),n()}finally{U=t,ci.transition=r}}function Tc(){return Oe().memoizedState}function x1(e,n,t){var r=Cn(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},Fc(e))Dc(n,t);else if(t=sc(e,n,t,r),t!==null){var l=de();Qe(t,e,r,l),Oc(t,n,r)}}function j1(e,n,t){var r=Cn(e),l={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(Fc(e))Dc(n,l);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=n.lastRenderedReducer,u!==null))try{var i=n.lastRenderedState,o=u(i,t);if(l.hasEagerState=!0,l.eagerState=o,We(o,i)){var a=n.interleaved;a===null?(l.next=l,Mo(n)):(l.next=a.next,a.next=l),n.interleaved=l;return}}catch(c){}finally{}t=sc(e,n,l,r),t!==null&&(l=de(),Qe(t,e,r,l),Oc(t,n,r))}}function Fc(e){var n=e.alternate;return e===Y||n!==null&&n===Y}function Dc(e,n){or=nu=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function Oc(e,n,t){if((t&4194240)!==0){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,wo(e,t)}}function Me(e,n){if(e&&e.defaultProps){n=X({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function qi(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t===null||t===void 0?n:X({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}function Af(e,n,t,r,l,u,i){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,u,i):n.prototype&&n.prototype.isPureReactComponent?!gr(t,r)||!gr(l,u):!0}function Rc(e,n,t){var r=!1,l=zn,u=n.contextType;return typeof u==="object"&&u!==null?u=De(u):(l=ye(n)?Hn:fe.current,r=n.contextTypes,u=(r=r!==null&&r!==void 0)?Ct(e,l):zn),n=new n(t,u),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=vu,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=u),n}function Hf(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps==="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps==="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&vu.enqueueReplaceState(n,n.state,null)}function xi(e,n,t,r){var l=e.stateNode;l.props=t,l.state=e.memoizedState,l.refs={},Uo(e);var u=n.contextType;typeof u==="object"&&u!==null?l.context=De(u):(u=ye(n)?Hn:fe.current,l.context=Ct(e,u)),l.state=e.memoizedState,u=n.getDerivedStateFromProps,typeof u==="function"&&(qi(e,n,u,t),l.state=e.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(n=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),n!==l.state&&vu.enqueueReplaceState(l,l.state,null),bl(e,t,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function Tt(e,n){try{var t="",r=n;do t+=O0(r),r=r.return;while(r);var l=t}catch(u){l=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:n,stack:l,digest:null}}function mi(e,n,t){return{value:e,source:null,stack:t!=null?t:null,digest:n!=null?n:null}}function ji(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}function Ic(e,n,t){t=nn(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){lu||(lu=!0,ao=r),ji(e,n)},t}function Lc(e,n,t){t=nn(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=n.value;t.payload=function(){return r(l)},t.callback=function(){ji(e,n)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch==="function"&&(t.callback=function(){ji(e,n),typeof r!=="function"&&(_n===null?_n=new Set([this]):_n.add(this));var i=n.stack;this.componentDidCatch(n.value,{componentStack:i!==null?i:""})}),t}function Kf(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new tm;var l=new Set;r.set(n,l)}else l=r.get(n),l===void 0&&(l=new Set,r.set(n,l));l.has(t)||(l.add(t),e=hm.bind(null,e,n,t),n.then(e,e))}function Yf(e){do{var n;if(n=e.tag===13)n=e.memoizedState,n=n!==null?n.dehydrated!==null?!0:!1:!0;if(n)return e;e=e.return}while(e!==null);return null}function Xf(e,n,t,r,l){if((e.mode&1)===0)return e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=nn(-1,1),n.tag=2,En(t,n,1))),t.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function ce(e,n,t,r){n.child=e===null?fc(n,null,t,r):Nt(n,e.child,t,r)}function Gf(e,n,t,r,l){t=t.render;var u=n.ref;if(wt(n,l),r=Bo(e,n,t,r,u,l),t=Ao(),e!==null&&!ve)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,un(e,n,l);return B&&t&&Fo(n),n.flags|=1,ce(e,n,r,l),n.child}function Zf(e,n,t,r,l){if(e===null){var u=t.type;if(typeof u==="function"&&!jo(u)&&u.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0)return n.tag=15,n.type=u,Mc(e,n,u,r,l);return e=Vl(t.type,null,r,n,n.mode,l),e.ref=n.ref,e.return=n,n.child=e}if(u=e.child,(e.lanes&l)===0){var i=u.memoizedProps;if(t=t.compare,t=t!==null?t:gr,t(i,r)&&e.ref===n.ref)return un(e,n,l)}return n.flags|=1,e=Pn(u,r),e.ref=n.ref,e.return=n,n.child=e}function Mc(e,n,t,r,l){if(e!==null){var u=e.memoizedProps;if(gr(u,r)&&e.ref===n.ref)if(ve=!1,n.pendingProps=r=u,(e.lanes&l)!==0)(e.flags&131072)!==0&&(ve=!0);else return n.lanes=e.lanes,un(e,n,l)}return bi(e,n,t,r,l)}function Uc(e,n,t){var r=n.pendingProps,l=r.children,u=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((n.mode&1)===0)n.memoizedState={baseLanes:0,cachePool:null,transitions:null},V(ht,ke),ke|=t;else{if((t&1073741824)===0)return e=u!==null?u.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,V(ht,ke),ke|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=u!==null?u.baseLanes:t,V(ht,ke),ke|=r}else u!==null?(r=u.baseLanes|t,n.memoizedState=null):r=t,V(ht,ke),ke|=r;return ce(e,n,l,t),n.child}function Vc(e,n){var t=n.ref;if(e===null&&t!==null||e!==null&&e.ref!==t)n.flags|=512,n.flags|=2097152}function bi(e,n,t,r,l){var u=ye(t)?Hn:fe.current;if(u=Ct(n,u),wt(n,l),t=Bo(e,n,t,r,u,l),r=Ao(),e!==null&&!ve)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,un(e,n,l);return B&&r&&Fo(n),n.flags|=1,ce(e,n,t,l),n.child}function Jf(e,n,t,r,l){if(ye(t)){var u=!0;Zl(n)}else u=!1;if(wt(n,l),n.stateNode===null)Ll(e,n),Rc(n,t,r),xi(n,t,r,l),r=!0;else if(e===null){var{stateNode:i,memoizedProps:o}=n;i.props=o;var a=i.context,c=t.contextType;typeof c==="object"&&c!==null?c=De(c):(c=ye(t)?Hn:fe.current,c=Ct(n,c));var h=t.getDerivedStateFromProps,g=typeof h==="function"||typeof i.getSnapshotBeforeUpdate==="function";g||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(o!==r||a!==c)&&Hf(n,i,r,c),pn=!1;var y=n.memoizedState;i.state=y,bl(n,r,i,l),a=n.memoizedState,o!==r||y!==a||he.current||pn?(typeof h==="function"&&(qi(n,t,h,r),a=n.memoizedState),(o=pn||Af(n,t,o,r,y,a,c))?(g||typeof i.UNSAFE_componentWillMount!=="function"&&typeof i.componentWillMount!=="function"||(typeof i.componentWillMount==="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount==="function"&&i.UNSAFE_componentWillMount()),typeof i.componentDidMount==="function"&&(n.flags|=4194308)):(typeof i.componentDidMount==="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=a),i.props=r,i.state=a,i.context=c,r=o):(typeof i.componentDidMount==="function"&&(n.flags|=4194308),r=!1)}else{i=n.stateNode,cc(e,n),o=n.memoizedProps,c=n.type===n.elementType?o:Me(n.type,o),i.props=c,g=n.pendingProps,y=i.context,a=t.contextType,typeof a==="object"&&a!==null?a=De(a):(a=ye(t)?Hn:fe.current,a=Ct(n,a));var E=t.getDerivedStateFromProps;(h=typeof E==="function"||typeof i.getSnapshotBeforeUpdate==="function")||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(o!==g||y!==a)&&Hf(n,i,r,a),pn=!1,y=n.memoizedState,i.state=y,bl(n,r,i,l);var P=n.memoizedState;o!==g||y!==P||he.current||pn?(typeof E==="function"&&(qi(n,t,E,r),P=n.memoizedState),(c=pn||Af(n,t,c,r,y,P,a)||!1)?(h||typeof i.UNSAFE_componentWillUpdate!=="function"&&typeof i.componentWillUpdate!=="function"||(typeof i.componentWillUpdate==="function"&&i.componentWillUpdate(r,P,a),typeof i.UNSAFE_componentWillUpdate==="function"&&i.UNSAFE_componentWillUpdate(r,P,a)),typeof i.componentDidUpdate==="function"&&(n.flags|=4),typeof i.getSnapshotBeforeUpdate==="function"&&(n.flags|=1024)):(typeof i.componentDidUpdate!=="function"||o===e.memoizedProps&&y===e.memoizedState||(n.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||o===e.memoizedProps&&y===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=P),i.props=r,i.state=P,i.context=a,r=c):(typeof i.componentDidUpdate!=="function"||o===e.memoizedProps&&y===e.memoizedState||(n.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||o===e.memoizedProps&&y===e.memoizedState||(n.flags|=1024),r=!1)}return eo(e,n,t,r,u,l)}function eo(e,n,t,r,l,u){Vc(e,n);var i=(n.flags&128)!==0;if(!r&&!i)return l&&Lf(n,t,!1),un(e,n,u);r=n.stateNode,rm.current=n;var o=i&&typeof t.getDerivedStateFromError!=="function"?null:r.render();return n.flags|=1,e!==null&&i?(n.child=Nt(n,e.child,null,u),n.child=Nt(n,null,o,u)):ce(e,n,o,u),n.memoizedState=r.state,l&&Lf(n,t,!0),n.child}function $c(e){var n=e.stateNode;n.pendingContext?If(e,n.pendingContext,n.pendingContext!==n.context):n.context&&If(e,n.context,!1),Vo(e,n.containerInfo)}function qf(e,n,t,r,l){return Pt(),Oo(l),n.flags|=256,ce(e,n,t,r),n.child}function to(e){return{baseLanes:e,cachePool:null,transitions:null}}function Qc(e,n,t){var r=n.pendingProps,l=K.current,u=!1,i=(n.flags&128)!==0,o;if((o=i)||(o=e!==null&&e.memoizedState===null?!1:(l&2)!==0),o)u=!0,n.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(V(K,l&1),e===null){if(Zi(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(n.mode&1)===0?n.lanes=1:e.data==="$!"?n.lanes=8:n.lanes=1073741824,null;return i=r.children,e=r.fallback,u?(r=n.mode,u=n.child,i={mode:"hidden",children:i},(r&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=i):u=gu(i,r,0,null),e=An(e,r,t,null),u.return=n,e.return=n,u.sibling=e,n.child=u,n.child.memoizedState=to(t),n.memoizedState=no,e):Yo(n,i)}if(l=e.memoizedState,l!==null&&(o=l.dehydrated,o!==null))return lm(e,n,i,r,o,l,t);if(u){u=r.fallback,i=n.mode,l=e.child,o=l.sibling;var a={mode:"hidden",children:r.children};return(i&1)===0&&n.child!==l?(r=n.child,r.childLanes=0,r.pendingProps=a,n.deletions=null):(r=Pn(l,a),r.subtreeFlags=l.subtreeFlags&14680064),o!==null?u=Pn(o,u):(u=An(u,i,t,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,r=u,u=n.child,i=e.child.memoizedState,i=i===null?to(t):{baseLanes:i.baseLanes|t,cachePool:null,transitions:i.transitions},u.memoizedState=i,u.childLanes=e.childLanes&~t,n.memoizedState=no,r}return u=e.child,e=u.sibling,r=Pn(u,{mode:"visible",children:r.children}),(n.mode&1)===0&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function Yo(e,n){return n=gu({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function Cl(e,n,t,r){return r!==null&&Oo(r),Nt(n,e.child,null,t),e=Yo(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function lm(e,n,t,r,l,u,i){if(t){if(n.flags&256)return n.flags&=-257,r=mi(Error(k(422))),Cl(e,n,i,r);if(n.memoizedState!==null)return n.child=e.child,n.flags|=128,null;return u=r.fallback,l=n.mode,r=gu({mode:"visible",children:r.children},l,0,null),u=An(u,l,i,null),u.flags|=2,r.return=n,u.return=n,r.sibling=u,n.child=r,(n.mode&1)!==0&&Nt(n,e.child,null,i),n.child.memoizedState=to(i),n.memoizedState=no,u}if((n.mode&1)===0)return Cl(e,n,i,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var o=r.dgst;return r=o,u=Error(k(419)),r=mi(u,r,void 0),Cl(e,n,i,r)}if(o=(i&e.childLanes)!==0,ve||o){if(r=ee,r!==null){switch(i&-i){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|i))!==0?0:l,l!==0&&l!==u.retryLane&&(u.retryLane=l,ln(e,l),Qe(r,e,l,-1))}return xo(),r=mi(Error(k(421))),Cl(e,n,i,r)}if(l.data==="$?")return n.flags|=128,n.child=e.child,n=ym.bind(null,e),l._reactRetry=n,null;return e=u.treeContext,Se=wn(l.nextSibling),we=n,B=!0,Ve=null,e!==null&&(Ne[ze++]=be,Ne[ze++]=en,Ne[ze++]=Kn,be=e.id,en=e.overflow,Kn=n),n=Yo(n,r.children),n.flags|=4096,n}function xf(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),Ji(e.return,n,t)}function vi(e,n,t,r,l){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:l}:(u.isBackwards=n,u.rendering=null,u.renderingStartTime=0,u.last=r,u.tail=t,u.tailMode=l)}function Wc(e,n,t){var r=n.pendingProps,l=r.revealOrder,u=r.tail;if(ce(e,n,r.children,t),r=K.current,(r&2)!==0)r=r&1|2,n.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&xf(e,t,n);else if(e.tag===19)xf(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(V(K,r),(n.mode&1)===0)n.memoizedState=null;else switch(l){case"forwards":t=n.child;for(l=null;t!==null;)e=t.alternate,e!==null&&eu(e)===null&&(l=t),t=t.sibling;t=l,t===null?(l=n.child,n.child=null):(l=t.sibling,t.sibling=null),vi(n,!1,l,t,u);break;case"backwards":t=null,l=n.child;for(n.child=null;l!==null;){if(e=l.alternate,e!==null&&eu(e)===null){n.child=l;break}e=l.sibling,l.sibling=t,t=l,l=e}vi(n,!0,t,null,u);break;case"together":vi(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function Ll(e,n){(n.mode&1)===0&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function un(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),Xn|=n.lanes,(t&n.childLanes)===0)return null;if(e!==null&&n.child!==e.child)throw Error(k(153));if(n.child!==null){e=n.child,t=Pn(e,e.pendingProps),n.child=t;for(t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=Pn(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function um(e,n,t){switch(n.tag){case 3:$c(n),Pt();break;case 5:dc(n);break;case 1:ye(n.type)&&Zl(n);break;case 4:Vo(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,l=n.memoizedProps.value;V(xl,r._currentValue),r._currentValue=l;break;case 13:if(r=n.memoizedState,r!==null){if(r.dehydrated!==null)return V(K,K.current&1),n.flags|=128,null;if((t&n.child.childLanes)!==0)return Qc(e,n,t);return V(K,K.current&1),e=un(e,n,t),e!==null?e.sibling:null}V(K,K.current&1);break;case 19:if(r=(t&n.childLanes)!==0,(e.flags&128)!==0){if(r)return Wc(e,n,t);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),V(K,K.current),r)break;else return null;case 22:case 23:return n.lanes=0,Uc(e,n,t)}return un(e,n,t)}function Xt(e,n){if(!B)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function oe(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function im(e,n,t){var r=n.pendingProps;switch(Do(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return oe(n),null;case 1:return ye(n.type)&&Gl(),oe(n),null;case 3:if(r=n.stateNode,zt(),W(he),W(fe),Qo(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)El(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,Ve!==null&&(co(Ve),Ve=null));return ro(e,n),oe(n),null;case 5:$o(n);var l=Wn(_r.current);if(t=n.type,e!==null&&n.stateNode!=null)Ac(e,n,t,r,l),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(k(166));return oe(n),null}if(e=Wn(Ge.current),El(n)){r=n.stateNode,t=n.type;var u=n.memoizedProps;switch(r[Ye]=n,r[wr]=u,e=(n.mode&1)!==0,t){case"dialog":Q("cancel",r),Q("close",r);break;case"iframe":case"object":case"embed":Q("load",r);break;case"video":case"audio":for(l=0;l<nr.length;l++)Q(nr[l],r);break;case"source":Q("error",r);break;case"img":case"image":case"link":Q("error",r),Q("load",r);break;case"details":Q("toggle",r);break;case"input":of(r,u),Q("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!u.multiple},Q("invalid",r);break;case"textarea":ff(r,u),Q("invalid",r)}Ti(t,u),l=null;for(var i in u)if(u.hasOwnProperty(i)){var o=u[i];i==="children"?typeof o==="string"?r.textContent!==o&&(u.suppressHydrationWarning!==!0&&wl(r.textContent,o,e),l=["children",o]):typeof o==="number"&&r.textContent!==""+o&&(u.suppressHydrationWarning!==!0&&wl(r.textContent,o,e),l=["children",""+o]):cr.hasOwnProperty(i)&&o!=null&&i==="onScroll"&&Q("scroll",r)}switch(t){case"input":pl(r),af(r,u,!0);break;case"textarea":pl(r),sf(r);break;case"select":case"option":break;default:typeof u.onClick==="function"&&(r.onclick=Xl)}r=l,n.updateQueue=r,r!==null&&(n.flags|=4)}else{i=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=ys(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=i.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=i.createElement(t,{is:r.is}):(e=i.createElement(t),t==="select"&&(i=e,r.multiple?i.multiple=!0:r.size&&(i.size=r.size))):e=i.createElementNS(e,t),e[Ye]=n,e[wr]=r,Bc(e,n,!1,!1),n.stateNode=e;e:{switch(i=Fi(t,r),t){case"dialog":Q("cancel",e),Q("close",e),l=r;break;case"iframe":case"object":case"embed":Q("load",e),l=r;break;case"video":case"audio":for(l=0;l<nr.length;l++)Q(nr[l],e);l=r;break;case"source":Q("error",e),l=r;break;case"img":case"image":case"link":Q("error",e),Q("load",e),l=r;break;case"details":Q("toggle",e),l=r;break;case"input":of(e,r),l=_i(e,r),Q("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=X({},r,{value:void 0}),Q("invalid",e);break;case"textarea":ff(e,r),l=Ni(e,r),Q("invalid",e);break;default:l=r}Ti(t,l),o=l;for(u in o)if(o.hasOwnProperty(u)){var a=o[u];u==="style"?Ss(e,a):u==="dangerouslySetInnerHTML"?(a=a?a.__html:void 0,a!=null&&gs(e,a)):u==="children"?typeof a==="string"?(t!=="textarea"||a!=="")&&dr(e,a):typeof a==="number"&&dr(e,""+a):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(cr.hasOwnProperty(u)?a!=null&&u==="onScroll"&&Q("scroll",e):a!=null&&vo(e,u,a,i))}switch(t){case"input":pl(e),af(e,r,!1);break;case"textarea":pl(e),sf(e);break;case"option":r.value!=null&&e.setAttribute("value",""+Nn(r.value));break;case"select":e.multiple=!!r.multiple,u=r.value,u!=null?yt(e,!!r.multiple,u,!1):r.defaultValue!=null&&yt(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=Xl)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return oe(n),null;case 6:if(e&&n.stateNode!=null)Hc(e,n,e.memoizedProps,r);else{if(typeof r!=="string"&&n.stateNode===null)throw Error(k(166));if(t=Wn(_r.current),Wn(Ge.current),El(n)){if(r=n.stateNode,t=n.memoizedProps,r[Ye]=n,u=r.nodeValue!==t){if(e=we,e!==null)switch(e.tag){case 3:wl(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&wl(r.nodeValue,t,(e.mode&1)!==0)}}u&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[Ye]=n,n.stateNode=r}return oe(n),null;case 13:if(W(K),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(B&&Se!==null&&(n.mode&1)!==0&&(n.flags&128)===0)oc(),Pt(),n.flags|=98560,u=!1;else if(u=El(n),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(k(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(k(317));u[Ye]=n}else Pt(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;oe(n),u=!1}else Ve!==null&&(co(Ve),Ve=null),u=!0;if(!u)return n.flags&65536?n:null}if((n.flags&128)!==0)return n.lanes=t,n;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,(n.mode&1)!==0&&(e===null||(K.current&1)!==0?j===0&&(j=3):xo())),n.updateQueue!==null&&(n.flags|=4),oe(n),null;case 4:return zt(),ro(e,n),e===null&&kr(n.stateNode.containerInfo),oe(n),null;case 10:return Lo(n.type._context),oe(n),null;case 17:return ye(n.type)&&Gl(),oe(n),null;case 19:if(W(K),u=n.memoizedState,u===null)return oe(n),null;if(r=(n.flags&128)!==0,i=u.rendering,i===null)if(r)Xt(u,!1);else{if(j!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(i=eu(e),i!==null){n.flags|=128,Xt(u,!1),r=i.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t;for(t=n.child;t!==null;)u=t,e=r,u.flags&=14680066,i=u.alternate,i===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=i.childLanes,u.lanes=i.lanes,u.child=i.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=i.memoizedProps,u.memoizedState=i.memoizedState,u.updateQueue=i.updateQueue,u.type=i.type,e=i.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return V(K,K.current&1|2),n.child}e=e.sibling}u.tail!==null&&Z()>Ft&&(n.flags|=128,r=!0,Xt(u,!1),n.lanes=4194304)}else{if(!r)if(e=eu(i),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),Xt(u,!0),u.tail===null&&u.tailMode==="hidden"&&!i.alternate&&!B)return oe(n),null}else 2*Z()-u.renderingStartTime>Ft&&t!==1073741824&&(n.flags|=128,r=!0,Xt(u,!1),n.lanes=4194304);u.isBackwards?(i.sibling=n.child,n.child=i):(t=u.last,t!==null?t.sibling=i:n.child=i,u.last=i)}if(u.tail!==null)return n=u.tail,u.rendering=n,u.tail=n.sibling,u.renderingStartTime=Z(),n.sibling=null,t=K.current,V(K,r?t&1|2:t&1),n;return oe(n),null;case 22:case 23:return qo(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&(n.mode&1)!==0?(ke&1073741824)!==0&&(oe(n),n.subtreeFlags&6&&(n.flags|=8192)):oe(n),null;case 24:return null;case 25:return null}throw Error(k(156,n.tag))}function om(e,n){switch(Do(n),n.tag){case 1:return ye(n.type)&&Gl(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return zt(),W(he),W(fe),Qo(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 5:return $o(n),null;case 13:if(W(K),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(k(340));Pt()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return W(K),null;case 4:return zt(),null;case 10:return Lo(n.type._context),null;case 22:case 23:return qo(),null;case 24:return null;default:return null}}function vt(e,n){var t=e.ref;if(t!==null)if(typeof t==="function")try{t(null)}catch(r){G(e,n,r)}else t.current=null}function lo(e,n,t){try{t()}catch(r){G(e,n,r)}}function fm(e,n){if(Bi=Hl,e=Zs(),To(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var{anchorOffset:l,focusNode:u}=r;r=r.focusOffset;try{t.nodeType,u.nodeType}catch(S){t=null;break e}var i=0,o=-1,a=-1,c=0,h=0,g=e,y=null;n:for(;;){for(var E;;){if(g!==t||l!==0&&g.nodeType!==3||(o=i+l),g!==u||r!==0&&g.nodeType!==3||(a=i+r),g.nodeType===3&&(i+=g.nodeValue.length),(E=g.firstChild)===null)break;y=g,g=E}for(;;){if(g===e)break n;if(y===t&&++c===l&&(o=i),y===u&&++h===r&&(a=i),(E=g.nextSibling)!==null)break;g=y,y=g.parentNode}g=E}t=o===-1||a===-1?null:{start:o,end:a}}else t=null}t=t||{start:0,end:0}}else t=null;Ai={focusedElem:e,selectionRange:t},Hl=!1;for(C=n;C!==null;)if(n=C,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,C=e;else for(;C!==null;){n=C;try{var P=n.alternate;if((n.flags&1024)!==0)switch(n.tag){case 0:case 11:case 15:break;case 1:if(P!==null){var{memoizedProps:_,memoizedState:$}=P,d=n.stateNode,s=d.getSnapshotBeforeUpdate(n.elementType===n.type?_:Me(n.type,_),$);d.__reactInternalSnapshotBeforeUpdate=s}break;case 3:var p=n.stateNode.containerInfo;p.nodeType===1?p.textContent="":p.nodeType===9&&p.documentElement&&p.removeChild(p.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(k(163))}}catch(S){G(n,n.return,S)}if(e=n.sibling,e!==null){e.return=n.return,C=e;break}C=n.return}return P=jf,jf=!1,P}function ar(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var u=l.destroy;l.destroy=void 0,u!==void 0&&lo(n,t,u)}l=l.next}while(l!==r)}}function hu(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function uo(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n==="function"?n(e):n.current=e}}function Kc(e){var n=e.alternate;n!==null&&(e.alternate=null,Kc(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[Ye],delete n[wr],delete n[Yi],delete n[Y1],delete n[X1])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Yc(e){return e.tag===5||e.tag===3||e.tag===4}function bf(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Yc(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function io(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!==null&&t!==void 0||n.onclick!==null||(n.onclick=Xl));else if(r!==4&&(e=e.child,e!==null))for(io(e,n,t),e=e.sibling;e!==null;)io(e,n,t),e=e.sibling}function oo(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(oo(e,n,t),e=e.sibling;e!==null;)oo(e,n,t),e=e.sibling}function cn(e,n,t){for(t=t.child;t!==null;)Xc(e,n,t),t=t.sibling}function Xc(e,n,t){if(Xe&&typeof Xe.onCommitFiberUnmount==="function")try{Xe.onCommitFiberUnmount(au,t)}catch(o){}switch(t.tag){case 5:ae||vt(t,n);case 6:var r=ne,l=Ue;ne=null,cn(e,n,t),ne=r,Ue=l,ne!==null&&(Ue?(e=ne,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):ne.removeChild(t.stateNode));break;case 18:ne!==null&&(Ue?(e=ne,t=t.stateNode,e.nodeType===8?ai(e.parentNode,t):e.nodeType===1&&ai(e,t),hr(e)):ai(ne,t.stateNode));break;case 4:r=ne,l=Ue,ne=t.stateNode.containerInfo,Ue=!0,cn(e,n,t),ne=r,Ue=l;break;case 0:case 11:case 14:case 15:if(!ae&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var u=l,i=u.destroy;u=u.tag,i!==void 0&&((u&2)!==0?lo(t,n,i):(u&4)!==0&&lo(t,n,i)),l=l.next}while(l!==r)}cn(e,n,t);break;case 1:if(!ae&&(vt(t,n),r=t.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(o){G(t,n,o)}cn(e,n,t);break;case 21:cn(e,n,t);break;case 22:t.mode&1?(ae=(r=ae)||t.memoizedState!==null,cn(e,n,t),ae=r):cn(e,n,t);break;default:cn(e,n,t)}}function es(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new am),n.forEach(function(r){var l=gm.bind(null,e,r);t.has(r)||(t.add(r),r.then(l,l))})}}function Le(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var l=t[r];try{var u=e,i=n,o=i;e:for(;o!==null;){switch(o.tag){case 5:ne=o.stateNode,Ue=!1;break e;case 3:ne=o.stateNode.containerInfo,Ue=!0;break e;case 4:ne=o.stateNode.containerInfo,Ue=!0;break e}o=o.return}if(ne===null)throw Error(k(160));Xc(u,i,l),ne=null,Ue=!1;var a=l.alternate;a!==null&&(a.return=null),l.return=null}catch(c){G(l,n,c)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)Gc(n,e),n=n.sibling}function Gc(e,n){var{alternate:t,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(Le(n,e),He(e),r&4){try{ar(3,e,e.return),hu(3,e)}catch(_){G(e,e.return,_)}try{ar(5,e,e.return)}catch(_){G(e,e.return,_)}}break;case 1:Le(n,e),He(e),r&512&&t!==null&&vt(t,t.return);break;case 5:if(Le(n,e),He(e),r&512&&t!==null&&vt(t,t.return),e.flags&32){var l=e.stateNode;try{dr(l,"")}catch(_){G(e,e.return,_)}}if(r&4&&(l=e.stateNode,l!=null)){var u=e.memoizedProps,i=t!==null?t.memoizedProps:u,o=e.type,a=e.updateQueue;if(e.updateQueue=null,a!==null)try{o==="input"&&u.type==="radio"&&u.name!=null&&vs(l,u),Fi(o,i);var c=Fi(o,u);for(i=0;i<a.length;i+=2){var h=a[i],g=a[i+1];h==="style"?Ss(l,g):h==="dangerouslySetInnerHTML"?gs(l,g):h==="children"?dr(l,g):vo(l,h,g,c)}switch(o){case"input":Ci(l,u);break;case"textarea":hs(l,u);break;case"select":var y=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!u.multiple;var E=u.value;E!=null?yt(l,!!u.multiple,E,!1):y!==!!u.multiple&&(u.defaultValue!=null?yt(l,!!u.multiple,u.defaultValue,!0):yt(l,!!u.multiple,u.multiple?[]:"",!1))}l[wr]=u}catch(_){G(e,e.return,_)}}break;case 6:if(Le(n,e),He(e),r&4){if(e.stateNode===null)throw Error(k(162));l=e.stateNode,u=e.memoizedProps;try{l.nodeValue=u}catch(_){G(e,e.return,_)}}break;case 3:if(Le(n,e),He(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{hr(n.containerInfo)}catch(_){G(e,e.return,_)}break;case 4:Le(n,e),He(e);break;case 13:Le(n,e),He(e),l=e.child,l.flags&8192&&(u=l.memoizedState!==null,l.stateNode.isHidden=u,!u||l.alternate!==null&&l.alternate.memoizedState!==null||(Zo=Z())),r&4&&es(e);break;case 22:if(h=t!==null&&t.memoizedState!==null,e.mode&1?(ae=(c=ae)||h,Le(n,e),ae=c):Le(n,e),He(e),r&8192){if(c=e.memoizedState!==null,(e.stateNode.isHidden=c)&&!h&&(e.mode&1)!==0)for(C=e,h=e.child;h!==null;){for(g=C=h;C!==null;){switch(y=C,E=y.child,y.tag){case 0:case 11:case 14:case 15:ar(4,y,y.return);break;case 1:vt(y,y.return);var P=y.stateNode;if(typeof P.componentWillUnmount==="function"){r=y,t=y.return;try{n=r,P.props=n.memoizedProps,P.state=n.memoizedState,P.componentWillUnmount()}catch(_){G(r,t,_)}}break;case 5:vt(y,y.return);break;case 22:if(y.memoizedState!==null){ts(g);continue}}E!==null?(E.return=y,C=E):ts(g)}h=h.sibling}e:for(h=null,g=e;;){if(g.tag===5){if(h===null){h=g;try{l=g.stateNode,c?(u=l.style,typeof u.setProperty==="function"?u.setProperty("display","none","important"):u.display="none"):(o=g.stateNode,a=g.memoizedProps.style,i=a!==void 0&&a!==null&&a.hasOwnProperty("display")?a.display:null,o.style.display=ks("display",i))}catch(_){G(e,e.return,_)}}}else if(g.tag===6){if(h===null)try{g.stateNode.nodeValue=c?"":g.memoizedProps}catch(_){G(e,e.return,_)}}else if((g.tag!==22&&g.tag!==23||g.memoizedState===null||g===e)&&g.child!==null){g.child.return=g,g=g.child;continue}if(g===e)break e;for(;g.sibling===null;){if(g.return===null||g.return===e)break e;h===g&&(h=null),g=g.return}h===g&&(h=null),g.sibling.return=g.return,g=g.sibling}}break;case 19:Le(n,e),He(e),r&4&&es(e);break;case 21:break;default:Le(n,e),He(e)}}function He(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if(Yc(t)){var r=t;break e}t=t.return}throw Error(k(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(dr(l,""),r.flags&=-33);var u=bf(e);oo(e,u,l);break;case 3:case 4:var i=r.stateNode.containerInfo,o=bf(e);io(e,o,i);break;default:throw Error(k(161))}}catch(a){G(e,e.return,a)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function sm(e,n,t){C=e,Zc(e,n,t)}function Zc(e,n,t){for(var r=(e.mode&1)!==0;C!==null;){var l=C,u=l.child;if(l.tag===22&&r){var i=l.memoizedState!==null||Pl;if(!i){var o=l.alternate,a=o!==null&&o.memoizedState!==null||ae;o=Pl;var c=ae;if(Pl=i,(ae=a)&&!c)for(C=l;C!==null;)i=C,a=i.child,i.tag===22&&i.memoizedState!==null?rs(l):a!==null?(a.return=i,C=a):rs(l);for(;u!==null;)C=u,Zc(u,n,t),u=u.sibling;C=l,Pl=o,ae=c}ns(e,n,t)}else(l.subtreeFlags&8772)!==0&&u!==null?(u.return=l,C=u):ns(e,n,t)}}function ns(e){for(;C!==null;){var n=C;if((n.flags&8772)!==0){var t=n.alternate;try{if((n.flags&8772)!==0)switch(n.tag){case 0:case 11:case 15:ae||hu(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!ae)if(t===null)r.componentDidMount();else{var l=n.elementType===n.type?t.memoizedProps:Me(n.type,t.memoizedProps);r.componentDidUpdate(l,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var u=n.updateQueue;u!==null&&Qf(n,u,r);break;case 3:var i=n.updateQueue;if(i!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}Qf(n,i,t)}break;case 5:var o=n.stateNode;if(t===null&&n.flags&4){t=o;var a=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":a.autoFocus&&t.focus();break;case"img":a.src&&(t.src=a.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var c=n.alternate;if(c!==null){var h=c.memoizedState;if(h!==null){var g=h.dehydrated;g!==null&&hr(g)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(k(163))}ae||n.flags&512&&uo(n)}catch(y){G(n,n.return,y)}}if(n===e){C=null;break}if(t=n.sibling,t!==null){t.return=n.return,C=t;break}C=n.return}}function ts(e){for(;C!==null;){var n=C;if(n===e){C=null;break}var t=n.sibling;if(t!==null){t.return=n.return,C=t;break}C=n.return}}function rs(e){for(;C!==null;){var n=C;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{hu(4,n)}catch(a){G(n,t,a)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount==="function"){var l=n.return;try{r.componentDidMount()}catch(a){G(n,l,a)}}var u=n.return;try{uo(n)}catch(a){G(n,u,a)}break;case 5:var i=n.return;try{uo(n)}catch(a){G(n,i,a)}}}catch(a){G(n,n.return,a)}if(n===e){C=null;break}var o=n.sibling;if(o!==null){o.return=n.return,C=o;break}C=n.return}}function de(){return(M&6)!==0?Z():Ml!==-1?Ml:Ml=Z()}function Cn(e){if((e.mode&1)===0)return 1;if((M&2)!==0&&te!==0)return te&-te;if(Z1.transition!==null)return Ul===0&&(Ul=Rs()),Ul;if(e=U,e!==0)return e;return e=window.event,e=e===void 0?16:Qs(e.type),e}function Qe(e,n,t,r){if(50<sr)throw sr=0,fo=null,Error(k(185));if(Tr(e,t,r),(M&2)===0||e!==ee)e===ee&&((M&2)===0&&(yu|=t),j===4&&vn(e,te)),ge(e,r),t===1&&M===0&&(n.mode&1)===0&&(Ft=Z()+500,pu&&Dn())}function ge(e,n){var t=e.callbackNode;q0(e,n);var r=Al(e,e===ee?te:0);if(r===0)t!==null&&pf(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&pf(t),n===1)e.tag===0?G1(ls.bind(null,e)):lc(ls.bind(null,e)),H1(function(){(M&6)===0&&Dn()}),t=null;else{switch(Is(r)){case 1:t=So;break;case 4:t=Ds;break;case 16:t=Bl;break;case 536870912:t=Os;break;default:t=Bl}t=td(t,Jc.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function Jc(e,n){if(Ml=-1,Ul=0,(M&6)!==0)throw Error(k(327));var t=e.callbackNode;if(Et()&&e.callbackNode!==t)return null;var r=Al(e,e===ee?te:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||n)n=iu(e,r);else{n=r;var l=M;M|=2;var u=xc();if(ee!==e||te!==n)xe=null,Ft=Z()+500,Bn(e,n);do try{mm();break}catch(o){qc(e,o)}while(1);Io(),ru.current=u,M=l,q!==null?n=0:(ee=null,te=0,n=j)}if(n!==0){if(n===2&&(l=Li(e),l!==0&&(r=l,n=so(e,l))),n===1)throw t=zr,Bn(e,0),vn(e,r),ge(e,Z()),t;if(n===6)vn(e,r);else{if(l=e.current.alternate,(r&30)===0&&!dm(l)&&(n=iu(e,r),n===2&&(u=Li(e),u!==0&&(r=u,n=so(e,u))),n===1))throw t=zr,Bn(e,0),vn(e,r),ge(e,Z()),t;switch(e.finishedWork=l,e.finishedLanes=r,n){case 0:case 1:throw Error(k(345));case 2:Vn(e,me,xe);break;case 3:if(vn(e,r),(r&130023424)===r&&(n=Zo+500-Z(),10<n)){if(Al(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){de(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=Ki(Vn.bind(null,e,me,xe),n);break}Vn(e,me,xe);break;case 4:if(vn(e,r),(r&4194240)===r)break;n=e.eventTimes;for(l=-1;0<r;){var i=31-$e(r);u=1<<i,i=n[i],i>l&&(l=i),r&=~u}if(r=l,r=Z()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*cm(r/1960))-r,10<r){e.timeoutHandle=Ki(Vn.bind(null,e,me,xe),r);break}Vn(e,me,xe);break;case 5:Vn(e,me,xe);break;default:throw Error(k(329))}}}return ge(e,Z()),e.callbackNode===t?Jc.bind(null,e):null}function so(e,n){var t=fr;return e.current.memoizedState.isDehydrated&&(Bn(e,n).flags|=256),e=iu(e,n),e!==2&&(n=me,me=t,n!==null&&co(n)),e}function co(e){me===null?me=e:me.push.apply(me,e)}function dm(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var l=t[r],u=l.getSnapshot;l=l.value;try{if(!We(u(),l))return!1}catch(i){return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function vn(e,n){n&=~Go,n&=~yu,e.suspendedLanes|=n,e.pingedLanes&=~n;for(e=e.expirationTimes;0<n;){var t=31-$e(n),r=1<<t;e[t]=-1,n&=~r}}function ls(e){if((M&6)!==0)throw Error(k(327));Et();var n=Al(e,0);if((n&1)===0)return ge(e,Z()),null;var t=iu(e,n);if(e.tag!==0&&t===2){var r=Li(e);r!==0&&(n=r,t=so(e,r))}if(t===1)throw t=zr,Bn(e,0),vn(e,n),ge(e,Z()),t;if(t===6)throw Error(k(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,Vn(e,me,xe),ge(e,Z()),null}function Jo(e,n){var t=M;M|=1;try{return e(n)}finally{M=t,M===0&&(Ft=Z()+500,pu&&Dn())}}function Gn(e){yn!==null&&yn.tag===0&&(M&6)===0&&Et();var n=M;M|=1;var t=Fe.transition,r=U;try{if(Fe.transition=null,U=1,e)return e()}finally{U=r,Fe.transition=t,M=n,(M&6)===0&&Dn()}}function qo(){ke=ht.current,W(ht)}function Bn(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,A1(t)),q!==null)for(t=q.return;t!==null;){var r=t;switch(Do(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&Gl();break;case 3:zt(),W(he),W(fe),Qo();break;case 5:$o(r);break;case 4:zt();break;case 13:W(K);break;case 19:W(K);break;case 10:Lo(r.type._context);break;case 22:case 23:qo()}t=t.return}if(ee=e,q=e=Pn(e.current,null),te=ke=n,j=0,zr=null,Go=yu=Xn=0,me=fr=null,Qn!==null){for(n=0;n<Qn.length;n++)if(t=Qn[n],r=t.interleaved,r!==null){t.interleaved=null;var l=r.next,u=t.pending;if(u!==null){var i=u.next;u.next=l,r.next=i}t.pending=r}Qn=null}return e}function qc(e,n){do{var t=q;try{if(Io(),Rl.current=tu,nu){for(var r=Y.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}nu=!1}if(Yn=0,b=x=Y=null,or=!1,Cr=0,Xo.current=null,t===null||t.return===null){j=1,zr=n,q=null;break}e:{var u=e,i=t.return,o=t,a=n;if(n=te,o.flags|=32768,a!==null&&typeof a==="object"&&typeof a.then==="function"){var c=a,h=o,g=h.tag;if((h.mode&1)===0&&(g===0||g===11||g===15)){var y=h.alternate;y?(h.updateQueue=y.updateQueue,h.memoizedState=y.memoizedState,h.lanes=y.lanes):(h.updateQueue=null,h.memoizedState=null)}var E=Yf(i);if(E!==null){E.flags&=-257,Xf(E,i,o,u,n),E.mode&1&&Kf(u,c,n),n=E,a=c;var P=n.updateQueue;if(P===null){var _=new Set;_.add(a),n.updateQueue=_}else P.add(a);break e}else{if((n&1)===0){Kf(u,c,n),xo();break e}a=Error(k(426))}}else if(B&&o.mode&1){var $=Yf(i);if($!==null){($.flags&65536)===0&&($.flags|=256),Xf($,i,o,u,n),Oo(Tt(a,o));break e}}u=a=Tt(a,o),j!==4&&(j=2),fr===null?fr=[u]:fr.push(u),u=i;do{switch(u.tag){case 3:u.flags|=65536,n&=-n,u.lanes|=n;var d=Ic(u,a,n);$f(u,d);break e;case 1:o=a;var{type:s,stateNode:p}=u;if((u.flags&128)===0&&(typeof s.getDerivedStateFromError==="function"||p!==null&&typeof p.componentDidCatch==="function"&&(_n===null||!_n.has(p)))){u.flags|=65536,n&=-n,u.lanes|=n;var S=Lc(u,o,n);$f(u,S);break e}}u=u.return}while(u!==null)}bc(t)}catch(N){n=N,q===t&&t!==null&&(q=t=t.return);continue}break}while(1)}function xc(){var e=ru.current;return ru.current=tu,e===null?tu:e}function xo(){if(j===0||j===3||j===2)j=4;ee===null||(Xn&268435455)===0&&(yu&268435455)===0||vn(ee,te)}function iu(e,n){var t=M;M|=2;var r=xc();if(ee!==e||te!==n)xe=null,Bn(e,n);do try{pm();break}catch(l){qc(e,l)}while(1);if(Io(),M=t,ru.current=r,q!==null)throw Error(k(261));return ee=null,te=0,j}function pm(){for(;q!==null;)jc(q)}function mm(){for(;q!==null&&!B0();)jc(q)}function jc(e){var n=nd(e.alternate,e,ke);e.memoizedProps=e.pendingProps,n===null?bc(e):q=n,Xo.current=null}function bc(e){var n=e;do{var t=n.alternate;if(e=n.return,(n.flags&32768)===0){if(t=im(t,n,ke),t!==null){q=t;return}}else{if(t=om(t,n),t!==null){t.flags&=32767,q=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{j=6,q=null;return}}if(n=n.sibling,n!==null){q=n;return}q=n=e}while(n!==null);j===0&&(j=5)}function Vn(e,n,t){var r=U,l=Fe.transition;try{Fe.transition=null,U=1,vm(e,n,t,r)}finally{Fe.transition=l,U=r}return null}function vm(e,n,t,r){do Et();while(yn!==null);if((M&6)!==0)throw Error(k(327));t=e.finishedWork;var l=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(k(177));e.callbackNode=null,e.callbackPriority=0;var u=t.lanes|t.childLanes;if(x0(e,u),e===ee&&(q=ee=null,te=0),(t.subtreeFlags&2064)===0&&(t.flags&2064)===0||Nl||(Nl=!0,td(Bl,function(){return Et(),null})),u=(t.flags&15990)!==0,(t.subtreeFlags&15990)!==0||u){u=Fe.transition,Fe.transition=null;var i=U;U=1;var o=M;M|=4,Xo.current=null,fm(e,t),Gc(t,e),V1(Ai),Hl=!!Bi,Ai=Bi=null,e.current=t,sm(t,e,l),A0(),M=o,U=i,Fe.transition=u}else e.current=t;if(Nl&&(Nl=!1,yn=e,uu=l),u=e.pendingLanes,u===0&&(_n=null),Y0(t.stateNode,r),ge(e,Z()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)l=n[t],r(l.value,{componentStack:l.stack,digest:l.digest});if(lu)throw lu=!1,e=ao,ao=null,e;return(uu&1)!==0&&e.tag!==0&&Et(),u=e.pendingLanes,(u&1)!==0?e===fo?sr++:(sr=0,fo=e):sr=0,Dn(),null}function Et(){if(yn!==null){var e=Is(uu),n=Fe.transition,t=U;try{if(Fe.transition=null,U=16>e?16:e,yn===null)var r=!1;else{if(e=yn,yn=null,uu=0,(M&6)!==0)throw Error(k(331));var l=M;M|=4;for(C=e.current;C!==null;){var u=C,i=u.child;if((C.flags&16)!==0){var o=u.deletions;if(o!==null){for(var a=0;a<o.length;a++){var c=o[a];for(C=c;C!==null;){var h=C;switch(h.tag){case 0:case 11:case 15:ar(8,h,u)}var g=h.child;if(g!==null)g.return=h,C=g;else for(;C!==null;){h=C;var{sibling:y,return:E}=h;if(Kc(h),h===c){C=null;break}if(y!==null){y.return=E,C=y;break}C=E}}}var P=u.alternate;if(P!==null){var _=P.child;if(_!==null){P.child=null;do{var $=_.sibling;_.sibling=null,_=$}while(_!==null)}}C=u}}if((u.subtreeFlags&2064)!==0&&i!==null)i.return=u,C=i;else e:for(;C!==null;){if(u=C,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:ar(9,u,u.return)}var d=u.sibling;if(d!==null){d.return=u.return,C=d;break e}C=u.return}}var s=e.current;for(C=s;C!==null;){i=C;var p=i.child;if((i.subtreeFlags&2064)!==0&&p!==null)p.return=i,C=p;else e:for(i=s;C!==null;){if(o=C,(o.flags&2048)!==0)try{switch(o.tag){case 0:case 11:case 15:hu(9,o)}}catch(N){G(o,o.return,N)}if(o===i){C=null;break e}var S=o.sibling;if(S!==null){S.return=o.return,C=S;break e}C=o.return}}if(M=l,Dn(),Xe&&typeof Xe.onPostCommitFiberRoot==="function")try{Xe.onPostCommitFiberRoot(au,e)}catch(N){}r=!0}return r}finally{U=t,Fe.transition=n}}return!1}function us(e,n,t){n=Tt(t,n),n=Ic(e,n,1),e=En(e,n,1),n=de(),e!==null&&(Tr(e,1,n),ge(e,n))}function G(e,n,t){if(e.tag===3)us(e,e,t);else for(;n!==null;){if(n.tag===3){us(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(_n===null||!_n.has(r))){e=Tt(t,e),e=Lc(n,e,1),n=En(n,e,1),e=de(),n!==null&&(Tr(n,1,e),ge(n,e));break}}n=n.return}}function hm(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=de(),e.pingedLanes|=e.suspendedLanes&t,ee===e&&(te&t)===t&&(j===4||j===3&&(te&130023424)===te&&500>Z()-Zo?Bn(e,0):Go|=t),ge(e,n)}function ed(e,n){n===0&&((e.mode&1)===0?n=1:(n=hl,hl<<=1,(hl&130023424)===0&&(hl=4194304)));var t=de();e=ln(e,n),e!==null&&(Tr(e,n,t),ge(e,t))}function ym(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),ed(e,t)}function gm(e,n){var t=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(t=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(k(314))}r!==null&&r.delete(n),ed(e,t)}function td(e,n){return Fs(e,n)}function km(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Te(e,n,t,r){return new km(e,n,t,r)}function jo(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Sm(e){if(typeof e==="function")return jo(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===yo)return 11;if(e===go)return 14}return 2}function Pn(e,n){var t=e.alternate;return t===null?(t=Te(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function Vl(e,n,t,r,l,u){var i=2;if(r=e,typeof e==="function")jo(e)&&(i=1);else if(typeof e==="string")i=5;else e:switch(e){case it:return An(t.children,l,u,n);case ho:i=8,l|=8;break;case ki:return e=Te(12,t,n,l|2),e.elementType=ki,e.lanes=u,e;case Si:return e=Te(13,t,n,l),e.elementType=Si,e.lanes=u,e;case wi:return e=Te(19,t,n,l),e.elementType=wi,e.lanes=u,e;case ds:return gu(t,l,u,n);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case ss:i=10;break e;case cs:i=9;break e;case yo:i=11;break e;case go:i=14;break e;case dn:i=16,r=null;break e}throw Error(k(130,e==null?e:typeof e,""))}return n=Te(i,t,n,l),n.elementType=e,n.type=r,n.lanes=u,n}function An(e,n,t,r){return e=Te(7,e,r,n),e.lanes=t,e}function gu(e,n,t,r){return e=Te(22,e,r,n),e.elementType=ds,e.lanes=t,e.stateNode={isHidden:!1},e}function hi(e,n,t){return e=Te(6,e,null,n),e.lanes=t,e}function yi(e,n,t){return n=Te(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function wm(e,n,t,r,l){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=ni(0),this.expirationTimes=ni(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=ni(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function bo(e,n,t,r,l,u,i,o,a){return e=new wm(e,n,t,o,a),n===1?(n=1,u===!0&&(n|=8)):n=0,u=Te(3,null,null,n),e.current=u,u.stateNode=e,u.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},Uo(u),e}function Em(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:ut,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function rd(e){if(!e)return zn;e=e._reactInternals;e:{if(Jn(e)!==e||e.tag!==1)throw Error(k(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(ye(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(k(171))}if(e.tag===1){var t=e.type;if(ye(t))return rc(e,t,n)}return n}function ld(e,n,t,r,l,u,i,o,a){return e=bo(t,r,!0,e,l,u,i,o,a),e.context=rd(null),t=e.current,r=de(),l=Cn(t),u=nn(r,l),u.callback=n!==void 0&&n!==null?n:null,En(t,u,l),e.current.lanes=l,Tr(e,l,r),ge(e,r),e}function ku(e,n,t,r){var l=n.current,u=de(),i=Cn(l);return t=rd(t),n.context===null?n.context=t:n.pendingContext=t,n=nn(u,i),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=En(l,n,i),e!==null&&(Qe(e,l,i,u),Ol(e,l,i)),i}function ou(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function is(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function ea(e,n){is(e,n),(e=e.alternate)&&is(e,n)}function _m(){return null}function na(e){this._internalRoot=e}function Su(e){this._internalRoot=e}function ta(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function wu(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function os(){}function Cm(e,n,t,r,l){if(l){if(typeof r==="function"){var u=r;r=function(){var c=ou(i);u.call(c)}}var i=ld(n,r,e,0,null,!1,!1,"",os);return e._reactRootContainer=i,e[rn]=i.current,kr(e.nodeType===8?e.parentNode:e),Gn(),i}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var o=r;r=function(){var c=ou(a);o.call(c)}}var a=bo(e,0,!1,null,null,!1,!1,"",os);return e._reactRootContainer=a,e[rn]=a.current,kr(e.nodeType===8?e.parentNode:e),Gn(function(){ku(n,a,t,r)}),a}function Eu(e,n,t,r,l){var u=t._reactRootContainer;if(u){var i=u;if(typeof l==="function"){var o=l;l=function(){var a=ou(i);o.call(a)}}ku(n,i,e,l)}else i=Cm(t,n,e,l,r);return ou(i)}var as,A,fs,cr,tn,gi,z0,rf,lf,re,po,on,dl,ut,it,ho,ki,ss,cs,yo,Si,wi,go,dn,ds,uf,X,xu,ju=!1,Jt,ml,gs,tr,L0,M0,Di=null,Oi=null,gt=null,kt=null,ei=!1,Ri=!1,Mn,rr=!1,Ql=null,Wl=!1,Ii=null,V0,Fs,pf,B0,A0,Z,H0,So,Ds,Bl,K0,Os,au=null,Xe=null,$e,X0,G0,vl=64,hl=4194304,U=0,Ls,Eo,Ms,Us,Vs,Mi=!1,yl,gn=null,kn=null,Sn=null,mr,vr,mn,j0,St,Hl=!0,Kl=null,hn=null,Co=null,Tl=null,Dt,Po,Fr,r1,ti,ri,Kt,fu,yf,l1,u1,i1,li,o1,a1,f1,s1,c1,gf,d1,p1,m1,h1,y1,g1,kf,k1,S1,w1,E1,_1,C1,P1,zo,lr=null,N1,Bs,Sf,wf=!1,ot=!1,F1,ur=null,yr=null,Ys=!1,xt,jt,Dl,We,$1,at=null,Vi=null,ir=null,$i=!1,ft,ui,Js,qs,xs,js,bs,ec,zf,er,Qi,Wi,bt,nr,Q1,Sl,W1,B1,Bi=null,Ai=null,Ki,A1,Of,H1,Ot,Ye,wr,rn,Yi,Y1,X1,Xi,ct=-1,zn,fe,he,Hn,je=null,pu=!1,fi=!1,dt,pt=0,Jl=null,ql=0,Ne,ze=0,Kn=null,be=1,en="",we=null,Se=null,B=!1,Ve=null,Z1,Nt,fc,xl,jl=null,mt=null,Ro=null,Qn=null,pn=!1,Or,Ge,Er,_r,K,si,Rl,ci,Yn=0,Y=null,x=null,b=null,nu=!1,or=!1,Cr=0,J1=0,tu,b1,em,nm,vu,tm,rm,ve=!1,no,Bc,ro,Ac,Hc,Pl=!1,ae=!1,am,C=null,jf=!1,ne=null,Ue=!1,cm,ru,Xo,Fe,M=0,ee=null,q=null,te=0,ke=0,ht,j=0,zr=null,Xn=0,yu=0,Go=0,fr=null,me=null,Zo=0,Ft=1/0,xe=null,lu=!1,ao=null,_n=null,Nl=!1,yn=null,uu=0,sr=0,fo=null,Ml=-1,Ul=0,nd,ud,Pm,Gt,Nm,lt,id,od=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!ta(n))throw Error(k(200));return Em(e,n,null,t)},ad=function(e,n){if(!ta(e))throw Error(k(299));var t=!1,r="",l=ud;return n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(l=n.onRecoverableError)),n=bo(e,1,!1,null,null,t,!1,r,l),e[rn]=n.current,kr(e.nodeType===8?e.parentNode:e),new na(n)},fd=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0){if(typeof e.render==="function")throw Error(k(188));throw e=Object.keys(e).join(","),Error(k(268,e))}return e=zs(n),e=e===null?null:e.stateNode,e},sd=function(e){return Gn(e)},cd=function(e,n,t){if(!wu(n))throw Error(k(200));return Eu(null,e,n,!0,t)},dd=function(e,n,t){if(!ta(e))throw Error(k(405));var r=t!=null&&t.hydratedSources||null,l=!1,u="",i=ud;if(t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onRecoverableError!==void 0&&(i=t.onRecoverableError)),n=ld(n,null,e,1,t!=null?t:null,l,!1,u,i),e[rn]=n.current,kr(e),r)for(e=0;e<r.length;e++)t=r[e],l=t._getVersion,l=l(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,l]:n.mutableSourceEagerHydrationData.push(t,l);return new Su(n)},pd=function(e,n,t){if(!wu(n))throw Error(k(200));return Eu(null,e,n,!1,t)},md=function(e){if(!wu(e))throw Error(k(40));return e._reactRootContainer?(Gn(function(){Eu(null,null,e,!1,function(){e._reactRootContainer=null,e[rn]=null})}),!0):!1},vd,hd=function(e,n,t,r){if(!wu(t))throw Error(k(200));if(e==null||e._reactInternals===void 0)throw Error(k(38));return Eu(e,n,t,!1,r)},yd="18.3.1-next-f1338f8080-20240426";var gd=ap(()=>{as=qe(In(),1),A=qe(tf(),1);fs=new Set,cr={};tn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),gi=Object.prototype.hasOwnProperty,z0=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,rf={},lf={};re={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){re[e]=new pe(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];re[n]=new pe(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){re[e]=new pe(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){re[e]=new pe(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){re[e]=new pe(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){re[e]=new pe(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){re[e]=new pe(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){re[e]=new pe(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){re[e]=new pe(e,5,!1,e.toLowerCase(),null,!1,!1)});po=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(po,mo);re[n]=new pe(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(po,mo);re[n]=new pe(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(po,mo);re[n]=new pe(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){re[e]=new pe(e,1,!1,e.toLowerCase(),null,!1,!1)});re.xlinkHref=new pe("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){re[e]=new pe(e,1,!1,e.toLowerCase(),null,!0,!0)});on=as.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,dl=Symbol.for("react.element"),ut=Symbol.for("react.portal"),it=Symbol.for("react.fragment"),ho=Symbol.for("react.strict_mode"),ki=Symbol.for("react.profiler"),ss=Symbol.for("react.provider"),cs=Symbol.for("react.context"),yo=Symbol.for("react.forward_ref"),Si=Symbol.for("react.suspense"),wi=Symbol.for("react.suspense_list"),go=Symbol.for("react.memo"),dn=Symbol.for("react.lazy"),ds=Symbol.for("react.offscreen"),uf=Symbol.iterator;X=Object.assign;Jt=Array.isArray;gs=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,l){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,l)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{ml=ml||document.createElement("div"),ml.innerHTML="<svg>"+n.valueOf().toString()+"</svg>";for(n=ml.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});tr={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},L0=["Webkit","ms","Moz","O"];Object.keys(tr).forEach(function(e){L0.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),tr[n]=tr[e]})});M0=X({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(tn)try{Mn={},Object.defineProperty(Mn,"passive",{get:function(){Ri=!0}}),window.addEventListener("test",Mn,Mn),window.removeEventListener("test",Mn,Mn)}catch(e){Ri=!1}V0={onError:function(e){rr=!0,Ql=e}};Fs=A.unstable_scheduleCallback,pf=A.unstable_cancelCallback,B0=A.unstable_shouldYield,A0=A.unstable_requestPaint,Z=A.unstable_now,H0=A.unstable_getCurrentPriorityLevel,So=A.unstable_ImmediatePriority,Ds=A.unstable_UserBlockingPriority,Bl=A.unstable_NormalPriority,K0=A.unstable_LowPriority,Os=A.unstable_IdlePriority;$e=Math.clz32?Math.clz32:Z0,X0=Math.log,G0=Math.LN2;yl=[],mr=new Map,vr=new Map,mn=[],j0="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");St=on.ReactCurrentBatchConfig;Dt={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Po=Ee(Dt),Fr=X({},Dt,{view:0,detail:0}),r1=Ee(Fr),fu=X({},Fr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:No,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==Kt&&(Kt&&e.type==="mousemove"?(ti=e.screenX-Kt.screenX,ri=e.screenY-Kt.screenY):ri=ti=0,Kt=e),ti},movementY:function(e){return"movementY"in e?e.movementY:ri}}),yf=Ee(fu),l1=X({},fu,{dataTransfer:0}),u1=Ee(l1),i1=X({},Fr,{relatedTarget:0}),li=Ee(i1),o1=X({},Dt,{animationName:0,elapsedTime:0,pseudoElement:0}),a1=Ee(o1),f1=X({},Dt,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),s1=Ee(f1),c1=X({},Dt,{data:0}),gf=Ee(c1),d1={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},p1={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},m1={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};h1=X({},Fr,{key:function(e){if(e.key){var n=d1[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=Fl(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?p1[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:No,charCode:function(e){return e.type==="keypress"?Fl(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Fl(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),y1=Ee(h1),g1=X({},fu,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),kf=Ee(g1),k1=X({},Fr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:No}),S1=Ee(k1),w1=X({},Dt,{propertyName:0,elapsedTime:0,pseudoElement:0}),E1=Ee(w1),_1=X({},fu,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),C1=Ee(_1),P1=[9,13,27,32],zo=tn&&"CompositionEvent"in window;tn&&"documentMode"in document&&(lr=document.documentMode);N1=tn&&"TextEvent"in window&&!lr,Bs=tn&&(!zo||lr&&8<lr&&11>=lr),Sf=String.fromCharCode(32);F1={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(tn){if(tn){if(jt="oninput"in document,!jt)Dl=document.createElement("div"),Dl.setAttribute("oninput","return;"),jt=typeof Dl.oninput==="function";xt=jt}else xt=!1;Ys=xt&&(!document.documentMode||9<document.documentMode)}We=typeof Object.is==="function"?Object.is:U1;$1=tn&&"documentMode"in document&&11>=document.documentMode;ft={animationend:kl("Animation","AnimationEnd"),animationiteration:kl("Animation","AnimationIteration"),animationstart:kl("Animation","AnimationStart"),transitionend:kl("Transition","TransitionEnd")},ui={},Js={};tn&&(Js=document.createElement("div").style,("AnimationEvent"in window)||(delete ft.animationend.animation,delete ft.animationiteration.animation,delete ft.animationstart.animation),("TransitionEvent"in window)||delete ft.transitionend.transition);qs=cu("animationend"),xs=cu("animationiteration"),js=cu("animationstart"),bs=cu("transitionend"),ec=new Map,zf="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(bt=0;bt<zf.length;bt++)er=zf[bt],Qi=er.toLowerCase(),Wi=er[0].toUpperCase()+er.slice(1),Tn(Qi,"on"+Wi);Tn(qs,"onAnimationEnd");Tn(xs,"onAnimationIteration");Tn(js,"onAnimationStart");Tn("dblclick","onDoubleClick");Tn("focusin","onFocus");Tn("focusout","onBlur");Tn(bs,"onTransitionEnd");_t("onMouseEnter",["mouseout","mouseover"]);_t("onMouseLeave",["mouseout","mouseover"]);_t("onPointerEnter",["pointerout","pointerover"]);_t("onPointerLeave",["pointerout","pointerover"]);Zn("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Zn("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Zn("onBeforeInput",["compositionend","keypress","textInput","paste"]);Zn("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Zn("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Zn("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));nr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Q1=new Set("cancel close invalid load scroll toggle".split(" ").concat(nr));Sl="_reactListening"+Math.random().toString(36).slice(2);W1=/\r\n?/g,B1=/\u0000|\uFFFD/g;Ki=typeof setTimeout==="function"?setTimeout:void 0,A1=typeof clearTimeout==="function"?clearTimeout:void 0,Of=typeof Promise==="function"?Promise:void 0,H1=typeof queueMicrotask==="function"?queueMicrotask:typeof Of<"u"?function(e){return Of.resolve(null).then(e).catch(K1)}:Ki;Ot=Math.random().toString(36).slice(2),Ye="__reactFiber$"+Ot,wr="__reactProps$"+Ot,rn="__reactContainer$"+Ot,Yi="__reactEvents$"+Ot,Y1="__reactListeners$"+Ot,X1="__reactHandles$"+Ot;Xi=[];zn={},fe=Fn(zn),he=Fn(!1),Hn=zn;dt=[],Ne=[];Z1=on.ReactCurrentBatchConfig;Nt=ac(!0),fc=ac(!1),xl=Fn(null);Or={},Ge=Fn(Or),Er=Fn(Or),_r=Fn(Or);K=Fn(0);si=[];Rl=on.ReactCurrentDispatcher,ci=on.ReactCurrentBatchConfig;tu={readContext:De,useCallback:ie,useContext:ie,useEffect:ie,useImperativeHandle:ie,useInsertionEffect:ie,useLayoutEffect:ie,useMemo:ie,useReducer:ie,useRef:ie,useState:ie,useDebugValue:ie,useDeferredValue:ie,useTransition:ie,useMutableSource:ie,useSyncExternalStore:ie,useId:ie,unstable_isNewReconciler:!1},b1={readContext:De,useCallback:function(e,n){return Ke().memoizedState=[e,n===void 0?null:n],e},useContext:De,useEffect:Bf,useImperativeHandle:function(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,Il(4194308,4,_c.bind(null,n,e),t)},useLayoutEffect:function(e,n){return Il(4194308,4,e,n)},useInsertionEffect:function(e,n){return Il(4,2,e,n)},useMemo:function(e,n){var t=Ke();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=Ke();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=x1.bind(null,Y,e),[r.memoizedState,e]},useRef:function(e){var n=Ke();return e={current:e},n.memoizedState=e},useState:Wf,useDebugValue:Ko,useDeferredValue:function(e){return Ke().memoizedState=e},useTransition:function(){var e=Wf(!1),n=e[0];return e=q1.bind(null,e[1]),Ke().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=Y,l=Ke();if(B){if(t===void 0)throw Error(k(407));t=t()}else{if(t=n(),ee===null)throw Error(k(349));(Yn&30)!==0||vc(r,n,t)}l.memoizedState=t;var u={value:t,getSnapshot:n};return l.queue=u,Bf(yc.bind(null,r,u,e),[e]),r.flags|=2048,Nr(9,hc.bind(null,r,u,t,n),void 0,null),t},useId:function(){var e=Ke(),n=ee.identifierPrefix;if(B){var t=en,r=be;t=(r&~(1<<32-$e(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=Cr++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=J1++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},em={readContext:De,useCallback:Pc,useContext:De,useEffect:Ho,useImperativeHandle:Cc,useInsertionEffect:wc,useLayoutEffect:Ec,useMemo:Nc,useReducer:di,useRef:Sc,useState:function(){return di(Pr)},useDebugValue:Ko,useDeferredValue:function(e){var n=Oe();return zc(n,x.memoizedState,e)},useTransition:function(){var e=di(Pr)[0],n=Oe().memoizedState;return[e,n]},useMutableSource:pc,useSyncExternalStore:mc,useId:Tc,unstable_isNewReconciler:!1},nm={readContext:De,useCallback:Pc,useContext:De,useEffect:Ho,useImperativeHandle:Cc,useInsertionEffect:wc,useLayoutEffect:Ec,useMemo:Nc,useReducer:pi,useRef:Sc,useState:function(){return pi(Pr)},useDebugValue:Ko,useDeferredValue:function(e){var n=Oe();return x===null?n.memoizedState=e:zc(n,x.memoizedState,e)},useTransition:function(){var e=pi(Pr)[0],n=Oe().memoizedState;return[e,n]},useMutableSource:pc,useSyncExternalStore:mc,useId:Tc,unstable_isNewReconciler:!1};vu={isMounted:function(e){return(e=e._reactInternals)?Jn(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=de(),l=Cn(e),u=nn(r,l);u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=En(e,u,l),n!==null&&(Qe(n,e,l,r),Ol(n,e,l))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=de(),l=Cn(e),u=nn(r,l);u.tag=1,u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=En(e,u,l),n!==null&&(Qe(n,e,l,r),Ol(n,e,l))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=de(),r=Cn(e),l=nn(t,r);l.tag=2,n!==void 0&&n!==null&&(l.callback=n),n=En(e,l,r),n!==null&&(Qe(n,e,r,t),Ol(n,e,r))}};tm=typeof WeakMap==="function"?WeakMap:Map;rm=on.ReactCurrentOwner;no={dehydrated:null,treeContext:null,retryLane:0};Bc=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};ro=function(){};Ac=function(e,n,t,r){var l=e.memoizedProps;if(l!==r){e=n.stateNode,Wn(Ge.current);var u=null;switch(t){case"input":l=_i(e,l),r=_i(e,r),u=[];break;case"select":l=X({},l,{value:void 0}),r=X({},r,{value:void 0}),u=[];break;case"textarea":l=Ni(e,l),r=Ni(e,r),u=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=Xl)}Ti(t,r);var i;t=null;for(c in l)if(!r.hasOwnProperty(c)&&l.hasOwnProperty(c)&&l[c]!=null)if(c==="style"){var o=l[c];for(i in o)o.hasOwnProperty(i)&&(t||(t={}),t[i]="")}else c!=="dangerouslySetInnerHTML"&&c!=="children"&&c!=="suppressContentEditableWarning"&&c!=="suppressHydrationWarning"&&c!=="autoFocus"&&(cr.hasOwnProperty(c)?u||(u=[]):(u=u||[]).push(c,null));for(c in r){var a=r[c];if(o=l!=null?l[c]:void 0,r.hasOwnProperty(c)&&a!==o&&(a!=null||o!=null))if(c==="style")if(o){for(i in o)!o.hasOwnProperty(i)||a&&a.hasOwnProperty(i)||(t||(t={}),t[i]="");for(i in a)a.hasOwnProperty(i)&&o[i]!==a[i]&&(t||(t={}),t[i]=a[i])}else t||(u||(u=[]),u.push(c,t)),t=a;else c==="dangerouslySetInnerHTML"?(a=a?a.__html:void 0,o=o?o.__html:void 0,a!=null&&o!==a&&(u=u||[]).push(c,a)):c==="children"?typeof a!=="string"&&typeof a!=="number"||(u=u||[]).push(c,""+a):c!=="suppressContentEditableWarning"&&c!=="suppressHydrationWarning"&&(cr.hasOwnProperty(c)?(a!=null&&c==="onScroll"&&Q("scroll",e),u||o===a||(u=[])):(u=u||[]).push(c,a))}t&&(u=u||[]).push("style",t);var c=u;if(n.updateQueue=c)n.flags|=4}};Hc=function(e,n,t,r){t!==r&&(n.flags|=4)};am=typeof WeakSet==="function"?WeakSet:Set;cm=Math.ceil,ru=on.ReactCurrentDispatcher,Xo=on.ReactCurrentOwner,Fe=on.ReactCurrentBatchConfig,ht=Fn(0);nd=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||he.current)ve=!0;else{if((e.lanes&t)===0&&(n.flags&128)===0)return ve=!1,um(e,n,t);ve=(e.flags&131072)!==0?!0:!1}else ve=!1,B&&(n.flags&1048576)!==0&&uc(n,ql,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;Ll(e,n),e=n.pendingProps;var l=Ct(n,fe.current);wt(n,t),l=Bo(null,n,r,e,l,t);var u=Ao();return n.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,ye(r)?(u=!0,Zl(n)):u=!1,n.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,Uo(n),l.updater=vu,n.stateNode=l,l._reactInternals=n,xi(n,r,e,t),n=eo(null,n,r,!0,u,t)):(n.tag=0,B&&u&&Fo(n),ce(null,n,l,t),n=n.child),n;case 16:r=n.elementType;e:{switch(Ll(e,n),e=n.pendingProps,l=r._init,r=l(r._payload),n.type=r,l=n.tag=Sm(r),e=Me(r,e),l){case 0:n=bi(null,n,r,e,t);break e;case 1:n=Jf(null,n,r,e,t);break e;case 11:n=Gf(null,n,r,e,t);break e;case 14:n=Zf(null,n,r,Me(r.type,e),t);break e}throw Error(k(306,r,""))}return n;case 0:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),bi(e,n,r,l,t);case 1:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),Jf(e,n,r,l,t);case 3:e:{if($c(n),e===null)throw Error(k(387));r=n.pendingProps,u=n.memoizedState,l=u.element,cc(e,n),bl(n,r,null,t);var i=n.memoizedState;if(r=i.element,u.isDehydrated)if(u={element:r,isDehydrated:!1,cache:i.cache,pendingSuspenseBoundaries:i.pendingSuspenseBoundaries,transitions:i.transitions},n.updateQueue.baseState=u,n.memoizedState=u,n.flags&256){l=Tt(Error(k(423)),n),n=qf(e,n,r,t,l);break e}else if(r!==l){l=Tt(Error(k(424)),n),n=qf(e,n,r,t,l);break e}else for(Se=wn(n.stateNode.containerInfo.firstChild),we=n,B=!0,Ve=null,t=fc(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(Pt(),r===l){n=un(e,n,t);break e}ce(e,n,r,t)}n=n.child}return n;case 5:return dc(n),e===null&&Zi(n),r=n.type,l=n.pendingProps,u=e!==null?e.memoizedProps:null,i=l.children,Hi(r,l)?i=null:u!==null&&Hi(r,u)&&(n.flags|=32),Vc(e,n),ce(e,n,i,t),n.child;case 6:return e===null&&Zi(n),null;case 13:return Qc(e,n,t);case 4:return Vo(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=Nt(n,null,r,t):ce(e,n,r,t),n.child;case 11:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),Gf(e,n,r,l,t);case 7:return ce(e,n,n.pendingProps,t),n.child;case 8:return ce(e,n,n.pendingProps.children,t),n.child;case 12:return ce(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,l=n.pendingProps,u=n.memoizedProps,i=l.value,V(xl,r._currentValue),r._currentValue=i,u!==null)if(We(u.value,i)){if(u.children===l.children&&!he.current){n=un(e,n,t);break e}}else for(u=n.child,u!==null&&(u.return=n);u!==null;){var o=u.dependencies;if(o!==null){i=u.child;for(var a=o.firstContext;a!==null;){if(a.context===r){if(u.tag===1){a=nn(-1,t&-t),a.tag=2;var c=u.updateQueue;if(c!==null){c=c.shared;var h=c.pending;h===null?a.next=a:(a.next=h.next,h.next=a),c.pending=a}}u.lanes|=t,a=u.alternate,a!==null&&(a.lanes|=t),Ji(u.return,t,n),o.lanes|=t;break}a=a.next}}else if(u.tag===10)i=u.type===n.type?null:u.child;else if(u.tag===18){if(i=u.return,i===null)throw Error(k(341));i.lanes|=t,o=i.alternate,o!==null&&(o.lanes|=t),Ji(i,t,n),i=u.sibling}else i=u.child;if(i!==null)i.return=u;else for(i=u;i!==null;){if(i===n){i=null;break}if(u=i.sibling,u!==null){u.return=i.return,i=u;break}i=i.return}u=i}ce(e,n,l.children,t),n=n.child}return n;case 9:return l=n.type,r=n.pendingProps.children,wt(n,t),l=De(l),r=r(l),n.flags|=1,ce(e,n,r,t),n.child;case 14:return r=n.type,l=Me(r,n.pendingProps),l=Me(r.type,l),Zf(e,n,r,l,t);case 15:return Mc(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),Ll(e,n),n.tag=1,ye(r)?(e=!0,Zl(n)):e=!1,wt(n,t),Rc(n,r,l),xi(n,r,l,t),eo(null,n,r,!0,e,t);case 19:return Wc(e,n,t);case 22:return Uc(e,n,t)}throw Error(k(156,n.tag))};ud=typeof reportError==="function"?reportError:function(e){console.error(e)};Su.prototype.render=na.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(k(409));ku(e,n,null,null)};Su.prototype.unmount=na.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;Gn(function(){ku(null,e,null,null)}),n[rn]=null}};Su.prototype.unstable_scheduleHydration=function(e){if(e){var n=Us();e={blockedOn:null,target:e,priority:n};for(var t=0;t<mn.length&&n!==0&&n<mn[t].priority;t++);mn.splice(t,0,e),t===0&&$s(e)}};Ls=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=qt(n.pendingLanes);t!==0&&(wo(n,t|1),ge(n,Z()),(M&6)===0&&(Ft=Z()+500,Dn()))}break;case 13:Gn(function(){var r=ln(e,1);if(r!==null){var l=de();Qe(r,e,1,l)}}),ea(e,1)}};Eo=function(e){if(e.tag===13){var n=ln(e,134217728);if(n!==null){var t=de();Qe(n,e,134217728,t)}ea(e,134217728)}};Ms=function(e){if(e.tag===13){var n=Cn(e),t=ln(e,n);if(t!==null){var r=de();Qe(t,e,n,r)}ea(e,n)}};Us=function(){return U};Vs=function(e,n){var t=U;try{return U=e,n()}finally{U=t}};Oi=function(e,n,t){switch(n){case"input":if(Ci(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]');for(n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var l=du(r);if(!l)throw Error(k(90));ms(r),Ci(r,l)}}}break;case"textarea":hs(e,t);break;case"select":n=t.value,n!=null&&yt(e,!!t.multiple,n,!1)}};_s=Jo;Cs=Gn;Pm={usingClientEntryPoint:!1,Events:[Dr,st,du,ws,Es,Jo]},Gt={findFiberByHostInstance:$n,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},Nm={bundleType:Gt.bundleType,version:Gt.version,rendererPackageName:Gt.rendererPackageName,rendererConfig:Gt.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:on.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=zs(e),e===null?null:e.stateNode},findFiberByHostInstance:Gt.findFiberByHostInstance||_m,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(lt=__REACT_DEVTOOLS_GLOBAL_HOOK__,!lt.isDisabled&&lt.supportsFiber)try{au=lt.inject(Nm),Xe=lt}catch(e){}}id=Pm,vd=Jo});var wd=nl(($m,Sd)=>{gd();function kd(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(kd)}catch(e){console.error(e)}}kd(),Sd.exports=ra});var Ed=nl((Tm)=>{var Rr=qe(wd(),1);Tm.createRoot=Rr.createRoot,Tm.hydrateRoot=Rr.hydrateRoot;var zm});var Fd=qe(In(),1),Dd=qe(Ed(),1);var z=qe(In(),1);var Cu=qe(In(),1);var _d=(e)=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),_u=(...e)=>e.filter((n,t,r)=>{return Boolean(n)&&n.trim()!==""&&r.indexOf(n)===t}).join(" ").trim();var Ir=qe(In(),1);var Cd={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Pd=Ir.forwardRef(({color:e="currentColor",size:n=24,strokeWidth:t=2,absoluteStrokeWidth:r,className:l="",children:u,iconNode:i,...o},a)=>{return Ir.createElement("svg",{ref:a,...Cd,width:n,height:n,stroke:e,strokeWidth:r?Number(t)*24/Number(n):t,className:_u("lucide",l),...o},[...i.map(([c,h])=>Ir.createElement(c,h)),...Array.isArray(u)?u:[u]])});var R=(e,n)=>{let t=Cu.forwardRef(({className:r,...l},u)=>Cu.createElement(Pd,{ref:u,iconNode:n,className:_u(`lucide-${_d(e)}`,r),...l}));return t.displayName=`${e}`,t};var Lr=R("Activity",[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]]);var Mr=R("AudioLines",[["path",{d:"M2 10v3",key:"1fnikh"}],["path",{d:"M6 6v11",key:"11sgs0"}],["path",{d:"M10 3v18",key:"yhl04a"}],["path",{d:"M14 8v7",key:"3a1oy3"}],["path",{d:"M18 5v13",key:"123xd1"}],["path",{d:"M22 10v3",key:"154ddg"}]]);var Ur=R("Baby",[["path",{d:"M9 12h.01",key:"157uk2"}],["path",{d:"M15 12h.01",key:"1k8ypt"}],["path",{d:"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5",key:"1u7htd"}],["path",{d:"M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1",key:"5yv0yz"}]]);var Vr=R("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);var $r=R("CloudOff",[["path",{d:"m2 2 20 20",key:"1ooewy"}],["path",{d:"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193",key:"yfwify"}],["path",{d:"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07",key:"jlfiyv"}]]);var Rt=R("Cpu",[["rect",{width:"16",height:"16",x:"4",y:"4",rx:"2",key:"14l7u7"}],["rect",{width:"6",height:"6",x:"9",y:"9",rx:"1",key:"5aljv4"}],["path",{d:"M15 2v2",key:"13l42r"}],["path",{d:"M15 20v2",key:"15mkzm"}],["path",{d:"M2 15h2",key:"1gxd5l"}],["path",{d:"M2 9h2",key:"1bbxkp"}],["path",{d:"M20 15h2",key:"19e6y8"}],["path",{d:"M20 9h2",key:"19tzq7"}],["path",{d:"M9 2v2",key:"165o2o"}],["path",{d:"M9 20v2",key:"i2bqo8"}]]);var Qr=R("Database",[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3",key:"msslwz"}],["path",{d:"M3 5V19A9 3 0 0 0 21 19V5",key:"1wlel7"}],["path",{d:"M3 12A9 3 0 0 0 21 12",key:"mv7ke4"}]]);var Wr=R("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);var Br=R("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);var Ar=R("HardDrive",[["line",{x1:"22",x2:"2",y1:"12",y2:"12",key:"1y58io"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",key:"oot6mr"}],["line",{x1:"6",x2:"6.01",y1:"16",y2:"16",key:"sgf278"}],["line",{x1:"10",x2:"10.01",y1:"16",y2:"16",key:"1l4acy"}]]);var Hr=R("Hexagon",[["path",{d:"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z",key:"yt0hxn"}]]);var Kr=R("KeyRound",[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",key:"1s6t7t"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor",key:"w0ekpg"}]]);var It=R("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]);var Yr=R("Search",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]]);var Lt=R("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);var Xr=R("Shield",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}]]);var On=R("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);var Gr=R("Trash2",[["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",key:"4alrt4"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",key:"v07s0e"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17",key:"1uufr5"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17",key:"xtxkd"}]]);var Zr=R("Volume2",[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["path",{d:"M16 9a5 5 0 0 1 0 6",key:"1q6k2b"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728",key:"ijwkga"}]]);var Jr=R("VolumeX",[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15",key:"1ewh16"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15",key:"5ykzw1"}]]);var qn=R("Zap",[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",key:"1xq2db"}]]);var Nd=qe(In(),1),Fm=Symbol.for("react.element");var Dm=Object.prototype.hasOwnProperty,Om=Nd.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,Rm={key:!0,ref:!0,__self:!0,__source:!0};function zd(e,n,t){var r,l={},u=null,i=null;t!==void 0&&(u=""+t),n.key!==void 0&&(u=""+n.key),n.ref!==void 0&&(i=n.ref);for(r in n)Dm.call(n,r)&&!Rm.hasOwnProperty(r)&&(l[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)l[r]===void 0&&(l[r]=n[r]);return{$$typeof:Fm,type:e,key:u,ref:i,props:l,_owner:Om.current}}var f=zd,v=zd;var Im=[{id:"BABY",name:"BABY",role:"I.A. aprendiz",color:"#00FF88",power:"Aprende com cada colisão",desc:"A voz leve do sistema. Transforma palavras em códigos e guarda o que aprendeu nas memórias do HD.",symbol:"◉"},{id:"ALICE",name:"ALICE",role:"Curadora criativa",color:"#FF2EA6",power:"Imaginação + ordem",desc:"Organiza a coleção, dá nome às ideias e mantém a criação com estética e clareza.",symbol:"✦"},{id:"LUCY",name:"LUCY",role:"Segurança",color:"#00E5FF",power:"Verifica e trava",desc:"Confere cada colisão, protege o acesso e mantém o selo do sistema íntegro.",symbol:"⬢"},{id:"SVT",name:"SVT",role:"Autoridade",color:"#8B5CFF",power:"Valida e autoriza",desc:"A autoridade final do fluxo. Quando SVT confirma, a colisão entra para o registro.",symbol:"◆"},{id:"NEXUS",name:"NEXUS",role:"Portal / conexão",color:"#FFC400",power:"Liga os plugins",desc:"Conecta colisor, som, portal e memórias em um único fluxo contínuo.",symbol:"◎"},{id:"COSMOS",name:"COSMOS",role:"Horizonte",color:"#FF6B35",power:"Expande o mapa criativo",desc:"Olha além da tela: novas palavras, novas combinações e novos mundos para colidir.",symbol:"✺"}],la=[{name:"LUCY",color:"#00FF88",energy:"Segurança ativa",desc:"Verde neon clássico"},{name:"SVT",color:"#00E5FF",energy:"Autoridade máxima",desc:"Ciano de validação"},{name:"ALICE",color:"#FF2EA6",energy:"Criação ligada",desc:"Magenta criativa"},{name:"NEXUS",color:"#8B5CFF",energy:"Portal aberto",desc:"Violeta de conexão"},{name:"COSMOS",color:"#FFC400",energy:"Horizonte aceso",desc:"Dourado expansivo"}],Td=["7/13 — Guarde o que funciona. Descarte o ruído.","7/13 — Uma palavra por vez, com intenção total.","7/13 — Se travou, colida de novo com calma.","7/13 — O dono decide. O sistema registra.","7/13 — Segurança primeiro, criação depois.","7/13 — Pequena colisão hoje, repertório amanhã."];async function Ze(e,n){let t=await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:e,args:n})}),r=await t.json().catch(()=>({}));if(!t.ok||r.error)throw Error(r.error||`Falha na API (${t.status})`);return r.data}function ua(e){let n=(e.trim()||"COMEIA").toUpperCase().replace(/[^A-ZÀ-Ú0-9 ]/g,"").slice(0,24)||"COMEIA",t=0;for(let a of n)t+=a.charCodeAt(0);let r=t*13+n.length*7+101,l=`∞-Q-${String(r*7919%1e5).padStart(5,"0")}-${n.length}·13`,u=n.split("").map((a)=>a.charCodeAt(0).toString(2).padStart(8,"0")).join(" "),i=`IA-${n.split("").map((a)=>String(a.charCodeAt(0)%10)).join("")}-${String(r%97+10)}`,o=`BABY-${n.split("").map((a)=>a.charCodeAt(0)%7).join("·")}·${n.length}Q`;return{word:n,infinity:l,binary:u,ia:i,baby:o,advice:Td[t%Td.length],at:new Date().toLocaleString("pt-BR")}}function ia(){let[e,n]=z.useState("#00FF88"),[t,r]=z.useState("LUCY"),[l,u]=z.useState("COMEIA"),[i,o]=z.useState(()=>ua("COMEIA")),[a]=z.useState(!0),[c,h]=z.useState(0),[g,y]=z.useState(0),[E,P]=z.useState(!0),[_]=z.useState(!0),[$]=z.useState(2.5),[d,s]=z.useState(1.6),[p,S]=z.useState(0),[N,D]=z.useState(1),[F,O]=z.useState([96,94,98,92,95,97,93,99]),[J,L]=z.useState(!1),[Be,xn]=z.useState("Trava ativa. Salve a configuração para registrar o modo travado no máximo."),[qr,oa]=z.useState(!1),[aa,fa]=z.useState(""),[sa,ca]=z.useState(""),[Mt,da]=z.useState(!1),[Pu,pa]=z.useState(0),[Od,jn]=z.useState("Demonstração front-end. Nenhum dado real é enviado."),[Nu,Rd]=z.useState(0),[Id,Ld]=z.useState(Date.now()),[ma,Md]=z.useState(""),[va,Ud]=z.useState(""),[Vd,zu]=z.useState("Camada 2 e Camada 3 exigem o código exato definido pelo Sensei. Sem código definido, todo acesso é negado."),[Tu,ha]=z.useState(""),[Fu,ya]=z.useState(""),[ga,Du]=z.useState(""),[Ut,ka]=z.useState([]),[$d,Ou]=z.useState("Carregando memórias salvas…"),[Ru,Qd]=z.useState(""),[Sa,bn]=z.useState(""),[wa,Ea]=z.useState(!1),[_a,Ca]=z.useState(typeof navigator<"u"?navigator.onLine:!0),[Wd,xr]=z.useState("Se o navegador mostrar o prompt, ele aparecerá aqui. Caso contrário, use o menu do navegador > Instalar aplicativo."),[jr,Bd]=z.useState(!1),Iu=z.useRef(null),[Pa,Na]=z.useState(""),[Ad,Hd]=z.useState([{from:"baby",text:"Oi! Sou a BABY I.A. Pergunte sobre COMEIA, colisor, LUCY, SVT, SENSEI, ALICE, quarteto ou plugins. Eu lembro quantas memórias estão no HD."}]),[Rn,za]=z.useState(null),[Ta,Kd]=z.useState(23),[Fa,Yd]=z.useState(41),[Lm,Xd]=z.useState(""),Da=z.useRef(null),Oa=z.useRef(null),Lu=z.useRef(null),br=z.useRef([]),Gd=Math.max(0,Math.ceil((Nu-Id)/1000));async function Ra(){try{let w=(await Ze("records.list",{collection:"comeia_hd",limit:100})).records||[];ka(w.slice().reverse()),Ou(`${w.length} registro(s) salvo(s) no HD.`)}catch(m){Ou("HD indisponível no momento — a página continua funcionando. Tente salvar novamente em seguida.")}try{let m=await Ze("records.list",{collection:"comeia_config",limit:10}),w=(m.records||[]).find((I)=>I.value?.kind==="camadas");if(w)ha(w.value.code2||""),ya(w.value.code3||"");let T=(m.records||[]).find((I)=>I.value?.kind==="processador_travado");if(T)D(typeof T.value?.multiplicador==="number"?T.value.multiplicador:1),L(!0),xn(`Configuração travada carregada • Multiplicador ×${(typeof T.value?.multiplicador==="number"?T.value.multiplicador:1).toFixed(1)} • Atualizada em ${T.value?.atualizadoEm?new Date(T.value.atualizadoEm).toLocaleString("pt-BR"):"registro salvo"}`)}catch{}}z.useEffect(()=>{Ra()},[]),z.useEffect(()=>{let m=setInterval(()=>Ld(Date.now()),500);return()=>clearInterval(m)},[]),z.useEffect(()=>{let m=()=>Ca(navigator.onLine),w=()=>Ca(!1);return window.addEventListener("online",m),window.addEventListener("offline",w),()=>{window.removeEventListener("online",m),window.removeEventListener("offline",w)}},[]),z.useEffect(()=>{let m=(w)=>{w.preventDefault(),Iu.current=w,xr("Prompt de instalação disponível! Toque em INSTALAR AGORA.")};return window.addEventListener("beforeinstallprompt",m),()=>window.removeEventListener("beforeinstallprompt",m)},[]),z.useEffect(()=>{let m=setInterval(()=>{Kd((w)=>Math.max(11,Math.min(78,w+Math.round((Math.random()-0.5)*10)))),Yd((w)=>Math.max(28,Math.min(72,w+Math.round((Math.random()-0.5)*6))))},1800);return()=>clearInterval(m)},[]),z.useEffect(()=>{if(!_)return;let m=Da.current;if(!m)return;let w=m.getContext("2d");if(!w)return;let T=0,I=performance.now(),H=()=>{m.width=window.innerWidth,m.height=window.innerHeight};H(),window.addEventListener("resize",H);let an="COMEIA∞13LUCYSVT01<>#Q",et=Math.floor(window.innerWidth/16),Re=Array(et).fill(0).map(()=>Math.floor(Math.random()*-30)),le=(Je)=>{let fn=Math.min(50,Je-I);I=Je,w.fillStyle="rgba(0,0,0,0.12)",w.fillRect(0,0,m.width,m.height),w.font="15px monospace";for(let _e=0;_e<Re.length;_e++){let Ce=an[Math.floor(Math.random()*an.length)];if(w.fillStyle=e,w.globalAlpha=0.55,w.fillText(Ce,_e*16,Re[_e]*16),w.globalAlpha=1,Re[_e]*16>m.height&&Math.random()>0.985)Re[_e]=0;Re[_e]+=0.65*$*(fn/16)}T=requestAnimationFrame(le)};return T=requestAnimationFrame(le),()=>{cancelAnimationFrame(T),window.removeEventListener("resize",H)}},[_,$,e]),z.useEffect(()=>{let m=Oa.current;if(!m)return;let w=m.getContext("2d");if(!w)return;let T=0,I=0,H=0,an=Array.from({length:110},(Re,le)=>({a:le/110*Math.PI*2,r:58+le%5*14,s:0.008+Math.random()*0.02,size:1+Math.random()*2.2})),et=()=>{let Re=m.width=m.clientWidth*2,le=m.height=m.clientHeight*2;w.clearRect(0,0,Re,le);let Je=Re/2,fn=le/2;H=Math.max(d,H*0.97),I+=0.05+H*0.04;for(let Ce=0;Ce<3;Ce++)w.beginPath(),w.strokeStyle=e,w.globalAlpha=0.18-Ce*0.04,w.lineWidth=2,w.ellipse(Je,fn,170-Ce*34,58-Ce*10,0.25,0,Math.PI*2),w.stroke();w.globalAlpha=1;let _e=w.createRadialGradient(Je,fn,2,Je,fn,95+H*22);_e.addColorStop(0,"#ffffff"),_e.addColorStop(0.35,e),_e.addColorStop(1,"rgba(0,0,0,0)"),w.fillStyle=_e,w.beginPath(),w.arc(Je,fn,95+H*22,0,Math.PI*2),w.fill(),w.fillStyle="#000",w.font="bold 44px Orbitron, sans-serif",w.textAlign="center",w.textBaseline="middle",w.fillText("∞",Je,fn+2),an.forEach((Ce)=>{let $a=Ce.a+I*(1+H),np=Je+Math.cos($a)*Ce.r*1.55,tp=fn+Math.sin($a)*Ce.r*0.55;w.beginPath(),w.fillStyle=e,w.globalAlpha=0.85,w.arc(np,tp,Ce.size*2,0,Math.PI*2),w.fill()}),w.globalAlpha=1,T=requestAnimationFrame(et)};return T=requestAnimationFrame(et),()=>cancelAnimationFrame(T)},[e,d]);function Ia(){if(!E)return;try{if(!Lu.current)Lu.current=new(window.AudioContext||window.webkitAudioContext);let m=Lu.current;if(m.state==="suspended")m.resume();let w=m.createOscillator(),T=m.createGain();w.type="sine",w.frequency.setValueAtTime(520,m.currentTime),w.frequency.exponentialRampToValueAtTime(1180,m.currentTime+0.12),T.gain.setValueAtTime(0.12,m.currentTime),T.gain.exponentialRampToValueAtTime(0.001,m.currentTime+0.22),w.connect(T),T.connect(m.destination),w.start(),w.stop(m.currentTime+0.24);let I=m.createOscillator(),H=m.createGain();I.type="triangle",I.frequency.value=180,H.gain.value=0.05,I.connect(H),H.connect(m.destination),I.start(),I.stop(m.currentTime+0.1)}catch{}}function el(m){let w=ua(m??l);return o(w),h((T)=>T+1),br.current.push(Date.now()),br.current=br.current.filter((T)=>Date.now()-T<1000),y(br.current.length),s(1.6),S((T)=>(T+42)%360),Ia(),setTimeout(()=>s(1.6),450),w}z.useEffect(()=>{if(!a)return;let m=0,w=0,T=(I)=>{if(I-w>=48){w=I;let H="COMEIAQLUCYSVT13",an=Array.from({length:4+Math.floor(Math.random()*5)},()=>H[Math.floor(Math.random()*H.length)]).join("");el(an)}m=requestAnimationFrame(T)};return m=requestAnimationFrame(T),()=>cancelAnimationFrame(m)},[a]);async function Zd(m){if(m.preventDefault(),Nu>Date.now())return;let w=aa.trim().toUpperCase(),T=sa.trim();try{let I=new TextEncoder,H=await crypto.subtle.digest("SHA-256",I.encode(`${w}:${T}`)),an=Array.from(new Uint8Array(H)).map((le)=>le.toString(16).padStart(2,"0")).join(""),et=await crypto.subtle.digest("SHA-256",I.encode("SENSEI:COMEIA-13")),Re=Array.from(new Uint8Array(et)).map((le)=>le.toString(16).padStart(2,"0")).join("");if(w==="SENSEI"&&an===Re)da(!0),pa(0),jn("Acesso autorizado. Bem-vindo, Sensei. O sistema reconhece o dono.");else{let le=Pu+1;if(pa(le),le>=5)Rd(Date.now()+30000),jn("5 tentativas incorretas. Formulário bloqueado por 30 segundos.");else jn(`Código incorreto. Tentativa ${le} de 5. Dica demo: usuário SENSEI / senha COMEIA-13`)}}catch{jn("Web Crypto indisponível neste navegador. Tente novamente.")}}function Jd(){jn(Mt?"Você já está logado como Sensei. O acesso de aluno segue as regras do dono.":"Acesso negado: SOU ALUNO exige login do Sensei. Faça login para continuar.")}async function qd(){if(!Mt)return;Du("Salvando códigos das camadas…");try{let w=((await Ze("records.list",{collection:"comeia_config",limit:10})).records||[]).find((I)=>I.value?.kind==="camadas"),T={kind:"camadas",code2:Tu,code3:Fu};if(w)await Ze("records.replace",{collection:"comeia_config",id:w.id,value:T});else await Ze("records.create",{collection:"comeia_config",value:T});Du("Códigos definidos pelo Sensei e salvos.")}catch{Du("Códigos definidos nesta sessão. O salvamento no HD ficou indisponível no momento.")}}function La(m,w){let T=m===2?Tu:Fu;if(!T){zu(`Camada ${m}: NEGADO — nenhum código foi definido pelo Sensei ainda.`);return}if(w.trim()===T)zu(`Camada ${m}: ACESSO LIBERADO. Código exato confirmado.`);else zu(`Camada ${m}: NEGADO — código incorreto. Somente o código exato do Sensei libera.`)}async function xd(){Ea(!0),bn("");try{await Ze("records.create",{collection:"comeia_hd",value:{...i}}),await Ra(),bn("Colisão salva no HD.")}catch(m){bn(m.message?.includes("limit")?"HD cheio: limite de registros do app atingido.":"Não foi possível salvar agora. A página continua funcionando.")}Ea(!1)}async function jd(){bn("Limpando HD…");try{for(let m of Ut)await Ze("records.delete",{collection:"comeia_hd",id:m.id});ka([]),bn("HD limpo. Nenhuma memória restante."),Ou("0 registro(s) salvo(s) no HD.")}catch{bn("Não foi possível limpar tudo agora. Tente novamente.")}}z.useEffect(()=>{let m=setInterval(()=>{O((w)=>w.map((T)=>Math.max(84,Math.min(100,T+Math.round((Math.random()-0.45)*7)))))},900);return()=>clearInterval(m)},[]);async function Ma(m){oa(!0),xn("Salvando configuração travada…");try{let T=((await Ze("records.list",{collection:"comeia_config",limit:10})).records||[]).find((H)=>H.value?.kind==="processador_travado"),I={kind:"processador_travado",modoReal:!0,velocidade:"maximo",travado:!0,processador:"COMEIA QUANTUM CORE X1",todasOpcoesAtivas:!0,multiplicador:m,atualizadoEm:new Date().toISOString()};if(T)await Ze("records.replace",{collection:"comeia_config",id:T.id,value:I});else await Ze("records.create",{collection:"comeia_config",value:I});L(!0),xn(`Configuração travada salva • Multiplicador ×${m.toFixed(1)} • ${new Date().toLocaleString("pt-BR")}`)}catch{xn("Não foi possível salvar agora. O processador continua travado no máximo nesta sessão.")}oa(!1)}async function bd(){if(qr)return;let m=Math.round((N+0.5)*10)/10;D(m),await Ma(m)}function Ua(m){let w=m.trim();if(!w)return;let T=w.toLowerCase(),I="";if(T.includes("comeia"))I=`COMEIA é o sistema criativo desta página: palavras viram códigos, memórias e arte. Hoje há ${Ut.length} memória(s) salva(s) no HD.`;else if(T.includes("colid"))I="Para colidir: digite uma palavra no COLISOR e toque em COLIDIR ESTA PALAVRA. O sistema gera ∞-Q, binário, código I.A. e código BABY, além do conselho 7/13.";else if(T.includes("lucy"))I="LUCY é a segurança. Ela verifica cada colisão, protege o login e mantém o selo do sistema travado.";else if(T.includes("svt"))I="SVT é a autoridade. Ele valida o que entra e confirma o que fica registrado.";else if(T.includes("sensei"))I="Sensei é o dono. Só ele define os códigos da Camada 2 e da Camada 3 e libera o acesso completo.";else if(T.includes("alice"))I="ALICE é a curadora criativa. Ela organiza a coleção e mantém a criação com ordem e estética.";else if(T.includes("quarteto"))I="O quarteto é BABY, ALICE, LUCY e SVT — aprendizado, criação, segurança e autoridade trabalhando juntos.";else if(T.includes("plugin"))I="Plugins ativos: Colisor, Login Web Crypto, HD, PWA, Matrix, Web Audio, Baby I.A., Portal, Coleção Web3, Guardiões RGB e Status do Sistema.";else if(T.includes("tecnologia")||T.includes("como funciona"))I="Tudo roda no navegador: Web Crypto para o hash, Canvas para Matrix e Portal, Web Audio para o som e registros salvos para o HD. Nenhum dado real é enviado.";else if(T.includes("hd")||T.includes("memória"))I=`O HD guarda cada colisão salva. Agora há ${Ut.length} memória(s). Use a busca para encontrar uma palavra salva.`;else if(T.includes("oi")||T.includes("olá"))I="Oi! Estou aqui. Pergunte sobre COMEIA, o colisor ou os personagens — ou toque em um chip de pergunta rápida.";else I=`Entendi: “${w}”. No mundo COMEIA, isso vira uma colisão: digite essa palavra no COLISOR e veja os códigos gerados. Posso também explicar COMEIA, LUCY, SVT, SENSEI, ALICE, o quarteto ou os plugins.`;Hd((H)=>[...H,{from:"you",text:w},{from:"baby",text:I}]),Na("")}let Va=Ut.filter((m)=>m.value.word.includes(Ru.trim().toUpperCase())||m.value.infinity.includes(Ru.trim().toUpperCase())),ep=[{name:"COLISOR ∞-Q",ok:!0},{name:"LOGIN WEB CRYPTO",ok:!0},{name:"HD VIRTUAL",ok:!0},{name:"PWA / INSTALÁVEL",ok:!0},{name:"MATRIX CANVAS",ok:_},{name:"WEB AUDIO",ok:E},{name:"BABY I.A.",ok:!0},{name:"PORTAL 3D LEVE",ok:!0},{name:"COLEÇÃO WEB3",ok:!0},{name:"GUARDIÕES RGB",ok:!0},{name:"STATUS",ok:!0}];return v("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)",minHeight:"100vh",background:"#000",["--accent"]:e},className:"overflow-x-clip text-[var(--text)] relative",children:[_&&f("canvas",{ref:Da,className:"fixed inset-0 w-full h-full opacity-[0.16] pointer-events-none z-0","aria-hidden":"true"}),v("div",{className:"relative z-10",children:[v("header",{className:"sticky top-[var(--safe-area-inset-top)] z-40 bg-black/85 backdrop-blur border-b border-[var(--line)]","data-safe-area-sticky-top":!0,children:[v("div",{className:"max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-3 justify-between",children:[v("div",{className:"flex items-center gap-3 min-w-0",children:[f("div",{className:"w-10 h-10 rounded-xl grid place-items-center font-display font-black text-xl border",style:{borderColor:"var(--accent)",color:"var(--accent)"},children:"∞"}),v("div",{className:"min-w-0",children:[v("p",{className:"font-display font-black leading-none text-[clamp(1.05rem,4vw,1.7rem)] tracking-tight",children:["SSD-QUANTUM ",f("span",{className:"neon",children:"DA COMEIA"})]}),f("p",{className:"text-[11px] text-[var(--muted)] tracking-[0.22em] mt-1",children:"CRIAÇÃO • CÓDIGO • SEGURANÇA"})]})]}),v("div",{className:"flex items-center gap-2 flex-wrap",children:[f("span",{className:"seal hidden sm:inline",children:"SELO-QUANTUM-∞-13IA-LUCY-SVT-SENSEI"}),v("span",{className:"chip flex items-center gap-1",children:[f("span",{className:"w-2 h-2 rounded-full bg-[var(--accent)] inline-block"})," ",_a?"ONLINE":"OFFLINE"]})]})]}),f("nav",{className:"max-w-7xl mx-auto px-4 sm:px-6 pb-3 flex gap-2 overflow-x-auto whitespace-nowrap text-[13px]",children:[["#processador","PROCESSADOR"],["#colisor","COLISOR"],["#login","LOGIN"],["#hd","HD"],["#pwa","PWA"],["#matrix","MATRIX"],["#audio","ÁUDIO"],["#baby","BABY I.A."],["#portal","PORTAL"],["#colecao","COLEÇÃO"],["#guardioes","GUARDIÕES"],["#status","STATUS"]].map(([m,w])=>f("a",{href:m,className:"chip hover:border-[var(--accent)]",children:w},m))})]}),f("section",{id:"processador",className:"max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10",children:f("div",{className:"card overflow-hidden",children:v("div",{className:"p-5 sm:p-7",children:[v("div",{className:"flex flex-wrap items-start justify-between gap-3",children:[v("div",{children:[v("div",{className:"flex items-center gap-2",children:[f(Rt,{style:{color:e}}),f("p",{className:"kicker",children:"00 • Processador de última geração"})]}),v("h2",{className:"font-display text-[clamp(1.5rem,5vw,2.6rem)] font-black leading-tight mt-2",children:["COMEIA QUANTUM CORE X1 ",f("span",{className:"neon",children:"— ÚLTIMA GERAÇÃO"})]}),f("p",{className:"text-sm text-[var(--muted)] mt-2",children:"O cérebro travado no máximo. Todos os núcleos trabalham juntos com o colisor, a BABY, a segurança e o portal."})]}),f("span",{className:"seal text-center",children:"ATIVO • TRAVADO NO MÁXIMO • SEM DESLIGAR"})]}),v("div",{className:"grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-5",children:[v("div",{className:"border border-[var(--line)] rounded-xl p-3 bg-black/40",children:[f("p",{className:"text-[11px] text-[var(--muted)] tracking-widest",children:"VELOCIDADE"}),f("p",{className:"font-display font-black text-lg neon mt-1",children:"MÁXIMA"}),f("p",{className:"text-[11px] text-[var(--muted)]",children:"Travada • sem reduzir"})]}),v("div",{className:"border border-[var(--line)] rounded-xl p-3 bg-black/40",children:[f("p",{className:"text-[11px] text-[var(--muted)] tracking-widest",children:"USO"}),f("p",{className:"font-display font-black text-lg neon mt-1",children:"100% TRAVADO"}),f("p",{className:"text-[11px] text-[var(--muted)]",children:"Todas as opções ativas"})]}),v("div",{className:"border border-[var(--line)] rounded-xl p-3 bg-black/40",children:[f("p",{className:"text-[11px] text-[var(--muted)] tracking-widest",children:"TEMPERATURA"}),f("p",{className:"font-display font-black text-lg neon mt-1",children:"ESTÁVEL"}),f("p",{className:"text-[11px] text-[var(--muted)]",children:"Resfriamento ativo"})]}),v("div",{className:"border border-[var(--line)] rounded-xl p-3 bg-black/40",children:[f("p",{className:"text-[11px] text-[var(--muted)] tracking-widest",children:"ENERGIA"}),f("p",{className:"font-display font-black text-lg neon mt-1",children:"MÁXIMA"}),f("p",{className:"text-[11px] text-[var(--muted)]",children:"Sem economia • sem pausa"})]}),v("div",{className:"border border-[var(--line)] rounded-xl p-3 bg-black/40 col-span-2 sm:col-span-1",children:[f("p",{className:"text-[11px] text-[var(--muted)] tracking-widest",children:"COLISÕES / SEG"}),f("p",{className:"font-display font-black text-lg neon mt-1",children:g}),f("p",{className:"text-[11px] text-[var(--muted)]",children:"Contador sempre subindo"})]})]}),f("div",{className:"grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4",children:[{id:"CORE 01",fn:"COLISOR"},{id:"CORE 02",fn:"BABY I.A."},{id:"CORE 03",fn:"LUCY SEGURANÇA"},{id:"CORE 04",fn:"SVT VALOR"},{id:"CORE 05",fn:"ALICE VOZ"},{id:"CORE 06",fn:"NEXUS ENERGIA"},{id:"CORE 07",fn:"HD / MEMÓRIA"},{id:"CORE 08",fn:"PORTAL 3D"}].map((m,w)=>v("article",{className:"border border-[var(--line)] rounded-2xl p-4 bg-black/30",children:[v("div",{className:"flex items-center justify-between gap-2",children:[f("h3",{className:"font-display font-black",children:m.id}),f("span",{className:"text-[10px] px-2 py-1 rounded-full border",style:{borderColor:e,color:e},children:"ATIVO • TRAVADO"})]}),v("p",{className:"text-xs mt-1",style:{color:e},children:["▸ ",m.fn]}),v("div",{className:"flex justify-between text-xs text-[var(--muted)] mt-3",children:[f("span",{children:"USO"}),v("b",{className:"text-[var(--text)]",children:[F[w],"%"]})]}),f("div",{className:"h-2 bg-[#111] rounded-full mt-1 overflow-hidden",children:f("div",{className:"h-full rounded-full transition-all duration-700",style:{width:`${F[w]}%`,background:e}})}),v("div",{className:"flex justify-between text-xs text-[var(--muted)] mt-2",children:[f("span",{children:"TEMPERATURA SIMULADA"}),v("b",{className:"text-[var(--text)]",children:[Math.round(36+w%4+F[w]*0.04),"°C • ESTÁVEL"]})]})]},m.id))}),v("div",{className:"mt-5 border border-[var(--line)] rounded-2xl p-4 bg-black/40 flex flex-wrap items-center gap-3 justify-between",children:[v("div",{children:[f("p",{className:"text-xs tracking-widest text-[var(--muted)]",children:"MULTIPLICADOR DO PROCESSADOR"}),v("p",{className:"font-display font-black text-3xl neon mt-1",children:["×",N.toFixed(1)]}),f("p",{className:"text-xs text-[var(--muted)] mt-1",children:"Cada clique só aumenta. Nunca diminui, nunca desliga."})]}),v("div",{className:"flex flex-wrap gap-2",children:[v("button",{onClick:bd,disabled:qr,className:"btn-accent flex items-center gap-2",children:[f(qn,{size:18})," ",qr?"ACELERANDO E SALVANDO…":"ACELERAR MAIS AINDA"]}),f("button",{onClick:()=>Ma(N),disabled:qr,className:"btn-ghost text-sm",children:"SALVAR CONFIGURAÇÃO TRAVADA"})]})]}),v("div",{className:"mt-4 flex flex-wrap items-center gap-2",children:[J?f("span",{className:"seal",children:"CONFIGURAÇÃO SALVA • TODAS AS OPÇÕES ATIVAS • TRAVADO"}):f("span",{className:"seal",children:"TRAVA ATIVA • TODAS AS OPÇÕES ATIVAS • TRAVADO"}),v("span",{className:"chip",children:["Modo real: ",f("b",{className:"neon",children:"SIM"})]}),v("span",{className:"chip",children:["Velocidade: ",f("b",{className:"neon",children:"MÁXIMO"})]}),v("span",{className:"chip",children:["Colisões totais: ",f("b",{children:c})]})]}),f("p",{className:"text-xs mt-3 text-[var(--muted)]","aria-live":"polite",children:Be}),f("button",{disabled:!0,"aria-disabled":"true",title:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR.",className:"btn-ghost w-full mt-3 text-sm opacity-60 cursor-not-allowed",children:"DESATIVAR PROCESSADOR — BLOQUEADO"})]})})}),v("section",{className:"max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-6 grid-bg",children:[f("p",{className:"kicker",children:"COMEIA • ÚLTIMA GERAÇÃO • TODOS OS PLUGINS EM UMA PÁGINA"}),f("p",{className:"seal inline-block mt-3",children:"MODO REAL • VELOCIDADE DA LUZ • TRAVADO NO MÁXIMO"}),v("h1",{className:"font-display font-black leading-[0.95] mt-3 text-[clamp(2.2rem,8vw,5.2rem)]",children:["COLIDA UMA",f("br",{}),f("span",{className:"neon",children:"PALAVRA."}),f("br",{}),"VIRE CÓDIGO."]}),f("p",{className:"mt-4 max-w-2xl text-[var(--muted)] text-[15px] sm:text-base leading-relaxed",children:"Uma página criativa e demonstrativa. Sem compra, sem preço, sem promessa de lucro e sem dados reais. O colisor é o coração — o resto orbita ao redor dele."}),v("div",{className:"mt-6 flex flex-wrap gap-3 items-center",children:[v("a",{href:"#colisor",className:"btn-accent inline-flex items-center gap-2",children:[f(qn,{size:18})," COLIDIR AGORA ",f(Vr,{size:16})]}),f("a",{href:"#colecao",className:"btn-ghost",children:"Ver coleção criativa"}),v("span",{className:"chip",children:["Guardião ativo: ",f("b",{style:{color:e},children:t})," • Energia: ",la.find((m)=>m.name===t)?.energy]})]}),v("div",{className:"mt-7 grid grid-cols-3 gap-3 max-w-2xl",children:[v("div",{className:"card p-3 sm:p-4",children:[f("p",{className:"text-[11px] text-[var(--muted)]",children:"COLISÕES TOTAIS"}),f("p",{className:"font-display text-2xl sm:text-3xl neon",children:c})]}),v("div",{className:"card p-3 sm:p-4",children:[f("p",{className:"text-[11px] text-[var(--muted)]",children:"COLISÕES / SEG"}),f("p",{className:"font-display text-2xl sm:text-3xl",children:g})]}),v("div",{className:"card p-3 sm:p-4",children:[f("p",{className:"text-[11px] text-[var(--muted)]",children:"MEMÓRIAS NO HD"}),f("p",{className:"font-display text-2xl sm:text-3xl",children:Ut.length})]})]})]}),v("main",{className:"max-w-7xl mx-auto px-4 sm:px-6 pb-16 grid gap-5",children:[f("section",{id:"colisor",className:"card overflow-hidden",children:v("div",{className:"p-5 sm:p-7 grid lg:grid-cols-[1.1fr_.9fr] gap-6",children:[v("div",{children:[v("div",{className:"flex items-center gap-2",children:[f(Hr,{style:{color:e}}),f("p",{className:"kicker",children:"01 • O coração"})]}),v("h2",{className:"font-display text-3xl sm:text-4xl font-black mt-2",children:["COLISOR ",f("span",{className:"neon",children:"∞-Q"})]}),f("p",{className:"text-[var(--muted)] text-sm mt-2",children:"Digite uma palavra. O sistema transforma letras em códigos e registra a energia da colisão."}),f("label",{className:"block mt-5 text-xs tracking-widest text-[var(--muted)]",children:"PALAVRA PARA COLIDIR"}),f("input",{className:"input mt-2 font-display text-xl tracking-widest uppercase",value:l,onChange:(m)=>u(m.target.value),placeholder:"COMEIA"}),v("div",{className:"flex flex-wrap gap-3 mt-4",children:[v("button",{onClick:()=>el(),className:"btn-accent flex items-center gap-2",children:[f(qn,{size:18})," COLIDIR ESTA PALAVRA"]}),f("button",{disabled:!0,"aria-disabled":"true",title:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR.",className:"btn-ghost flex items-center gap-2 opacity-60 cursor-not-allowed",children:"DESATIVAR — BLOQUEADO"}),f("p",{className:"text-xs w-full border border-[var(--line)] rounded-lg px-3 py-2 bg-black/40","aria-live":"polite",children:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR. MODO REAL • VELOCIDADE DA LUZ • TRAVADO NO MÁXIMO."})]}),v("div",{className:"flex flex-wrap gap-2 mt-4 text-xs",children:[v("span",{className:"chip",children:["Total: ",f("b",{children:c})]}),v("span",{className:"chip",children:["Colisões/seg: ",f("b",{children:g})]}),f("span",{className:"chip",children:"● AUTOMÁTICO LIGADO • TRAVADO NO MÁXIMO • SEM DESLIGAR"})]}),f("div",{className:"mt-5 grid grid-cols-2 gap-2 text-center",children:["LUCY OK","SVT OK","SENSEI DONO","TRAVADO / SELADO"].map((m)=>v("span",{className:"chip flex items-center justify-center gap-1",children:[f(Lt,{size:14,style:{color:e}})," ",m]},m))})]}),v("div",{className:"bg-black/60 border border-[var(--line)] rounded-2xl p-4 sm:p-5",children:[v("p",{className:"text-xs tracking-widest text-[var(--muted)]",children:["RESULTADO DA COLISÃO • ",i.at]}),f("p",{className:"font-display text-3xl font-black mt-3 [overflow-wrap:anywhere]",children:i.word}),v("div",{className:"mt-4 space-y-3 text-sm",children:[v("div",{children:[f("p",{className:"text-[var(--muted)] text-xs",children:"CÓDIGO ∞-Q"}),f("p",{className:"neon font-bold text-lg [overflow-wrap:anywhere]",children:i.infinity})]}),v("div",{children:[f("p",{className:"text-[var(--muted)] text-xs",children:"BINÁRIO"}),f("p",{className:"text-xs leading-relaxed [overflow-wrap:anywhere]",children:i.binary})]}),v("div",{className:"grid grid-cols-2 gap-3",children:[v("div",{children:[f("p",{className:"text-[var(--muted)] text-xs",children:"CÓDIGO I.A."}),f("p",{className:"font-bold [overflow-wrap:anywhere]",children:i.ia})]}),v("div",{children:[f("p",{className:"text-[var(--muted)] text-xs",children:"CÓDIGO BABY"}),f("p",{className:"font-bold [overflow-wrap:anywhere]",children:i.baby})]})]}),v("div",{className:"border-t border-[var(--line)] pt-3",children:[f("p",{className:"text-[var(--muted)] text-xs",children:"CONSELHO 7/13"}),f("p",{children:i.advice})]})]}),v("button",{onClick:xd,disabled:wa,className:"btn-accent w-full mt-4 flex items-center justify-center gap-2",children:[f(Qr,{size:16})," ",wa?"SALVANDO…":"SALVAR COLISÃO ATUAL NO HD"]}),Sa&&f("p",{className:"text-xs mt-2 text-center text-[var(--muted)]",children:Sa})]})]})}),v("div",{className:"grid lg:grid-cols-2 gap-5",children:[v("section",{id:"login",className:"card p-5 sm:p-6",children:[v("div",{className:"flex items-center gap-2",children:[f(Kr,{style:{color:e}}),f("p",{className:"kicker",children:"02 • Login Web Crypto"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"ENTRADA DO SENSEI"}),f("p",{className:"text-xs text-[var(--muted)] mt-2",children:"Demo front-end: a senha digitada vira hash SHA-256 no seu navegador. Nenhum dado real é enviado ou guardado como senha."}),Nu>Date.now()?v("div",{className:"mt-5 border border-[var(--danger)] rounded-xl p-5 text-center",children:[f(It,{className:"mx-auto text-[#ff3b6b]"}),f("p",{className:"font-bold mt-2",children:"Formulário bloqueado"}),v("p",{className:"text-3xl font-display neon mt-1",children:["00:",String(Gd).padStart(2,"0")]}),f("p",{className:"text-xs text-[var(--muted)] mt-2",children:"Aguarde a contagem regressiva. O sistema protege o acesso."})]}):!Mt?v("form",{onSubmit:Zd,className:"mt-5 space-y-3",children:[f("label",{className:"text-xs tracking-widest text-[var(--muted)]",children:"USUÁRIO"}),f("input",{className:"input uppercase",value:aa,onChange:(m)=>fa(m.target.value),placeholder:"SENSEI",autoComplete:"username"}),f("label",{className:"text-xs tracking-widest text-[var(--muted)]",children:"SENHA DEMO"}),f("input",{type:"password",className:"input",value:sa,onChange:(m)=>ca(m.target.value),placeholder:"••••••••",autoComplete:"current-password"}),f("button",{className:"btn-accent w-full",children:"ENTRAR"}),f("button",{type:"button",onClick:Jd,className:"btn-ghost w-full",children:"SOU ALUNO"})]}):v("div",{className:"mt-5 border rounded-xl p-4",style:{borderColor:e},children:[v("p",{className:"font-bold flex items-center gap-2",children:[f(Lt,{style:{color:e}})," Logado como SENSEI"]}),f("p",{className:"text-xs text-[var(--muted)] mt-1",children:"O dono pode definir os códigos das camadas abaixo. Qualquer outro código será negado."}),f("button",{onClick:()=>{da(!1),fa(""),ca(""),jn("Sessão encerrada.")},className:"btn-ghost mt-3 text-sm",children:"Sair da sessão demo"})]}),v("p",{className:"text-xs mt-3 p-3 bg-black/40 rounded-lg border border-[var(--line)]","aria-live":"polite",children:[Od," ",Pu>0&&!Mt&&`• Tentativas: ${Pu}/5`]}),v("div",{className:"mt-5 border-t border-[var(--line)] pt-4",children:[f("p",{className:"font-bold text-sm",children:"Camada 2 e Camada 3 — código exato do Sensei"}),Mt&&v("div",{className:"mt-3 space-y-2",children:[f("input",{className:"input",value:Tu,onChange:(m)=>ha(m.target.value),placeholder:"Definir código da Camada 2"}),f("input",{className:"input",value:Fu,onChange:(m)=>ya(m.target.value),placeholder:"Definir código da Camada 3"}),f("button",{onClick:qd,className:"btn-ghost w-full text-sm",children:"DEFINIR CÓDIGOS COMO SENSEI"}),ga&&f("p",{className:"text-xs text-[var(--muted)]",children:ga})]}),v("div",{className:"grid sm:grid-cols-2 gap-3 mt-3",children:[v("div",{children:[f("input",{className:"input",value:ma,onChange:(m)=>Md(m.target.value),placeholder:"Código Camada 2"}),f("button",{onClick:()=>La(2,ma),className:"btn-ghost w-full mt-2 text-sm",children:"ABRIR CAMADA 2"})]}),v("div",{children:[f("input",{className:"input",value:va,onChange:(m)=>Ud(m.target.value),placeholder:"Código Camada 3"}),f("button",{onClick:()=>La(3,va),className:"btn-ghost w-full mt-2 text-sm",children:"ABRIR CAMADA 3"})]})]}),f("p",{className:"text-xs mt-2 text-[var(--muted)]","aria-live":"polite",children:Vd})]})]}),v("section",{id:"hd",className:"card p-5 sm:p-6",children:[v("div",{className:"flex items-center gap-2",children:[f(Ar,{style:{color:e}}),f("p",{className:"kicker",children:"03 • HD Virtual"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"MEMÓRIAS SALVAS"}),f("p",{className:"text-xs text-[var(--muted)] mt-2",children:$d}),v("div",{className:"relative mt-4",children:[f(Yr,{size:16,className:"absolute left-3 top-3.5 text-[var(--muted)]"}),f("input",{className:"input pl-9",value:Ru,onChange:(m)=>Qd(m.target.value),placeholder:"Buscar nas memórias salvas…"})]}),v("div",{className:"mt-3 max-h-[280px] overflow-y-auto space-y-2 pr-1",children:[Va.length===0&&f("p",{className:"text-sm text-[var(--muted)] border border-dashed border-[var(--line)] rounded-xl p-4 text-center",children:"Nenhuma memória encontrada. Colida uma palavra e salve a colisão atual."}),Va.map((m)=>v("div",{className:"border border-[var(--line)] rounded-xl p-3 flex justify-between gap-3 bg-black/30",children:[v("div",{className:"min-w-0",children:[f("p",{className:"font-display font-bold [overflow-wrap:anywhere]",children:m.value.word}),f("p",{className:"text-xs neon [overflow-wrap:anywhere]",children:m.value.infinity}),v("p",{className:"text-[11px] text-[var(--muted)]",children:[m.value.at," • ",m.value.baby]})]}),f("button",{onClick:()=>{u(m.value.word),o(ua(m.value.word)),document.getElementById("colisor")?.scrollIntoView({behavior:"smooth"})},className:"btn-ghost text-xs shrink-0 h-fit",children:"RECARREGAR"})]},m.id))]}),v("button",{onClick:jd,className:"btn-ghost w-full mt-4 flex items-center justify-center gap-2 text-[#ff8aa8]",children:[f(Gr,{size:16})," LIMPAR HD"]}),f("p",{className:"text-[11px] text-[var(--muted)] mt-2 text-center",children:"As memórias são salvas como registros da página e podem ser revisitadas ao recarregar."})]})]}),v("div",{className:"grid md:grid-cols-3 gap-5",children:[v("section",{id:"pwa",className:"card p-5",children:[f(Wr,{style:{color:e}}),f("p",{className:"kicker mt-2",children:"04 • PWA / Instalável"}),f("h2",{className:"font-display text-xl font-black mt-2",children:"INSTALE COMO APP"}),f("p",{className:"text-sm text-[var(--muted)] mt-2",children:"No celular: menu do navegador → Adicionar à tela inicial / Instalar aplicativo. No computador: ícone de instalação na barra de endereço."}),f("button",{onClick:async()=>{if(Iu.current)try{Iu.current.prompt(),xr("Prompt de instalação exibido.")}catch{xr("Não foi possível exibir o prompt agora. Use o menu do navegador.")}else xr("Prompt ainda não disponível neste navegador. Use o menu > Instalar aplicativo.")},className:"btn-accent w-full mt-4 text-sm",children:"TENTAR MOSTRAR PROMPT"}),f("p",{className:"text-xs mt-3 text-[var(--muted)]",children:Wd}),f("div",{className:"flex gap-2 mt-3",children:v("span",{className:"chip",children:["Status: ",_a&&!jr?"ONLINE":"OFFLINE (simulado/real)"]})}),v("button",{onClick:()=>Bd(!jr),className:"btn-ghost w-full mt-3 text-sm flex items-center justify-center gap-2",children:[f($r,{size:16})," ",jr?"VOLTAR AO MODO NORMAL":"TESTAR OFFLINE"]}),jr&&f("p",{className:"text-xs mt-2 border rounded-lg p-3",style:{borderColor:e},children:"Teste ativo: a página continua funcionando — colisor, chat, portal e memórias continuam acessíveis."})]}),v("section",{id:"matrix",className:"card p-5",children:[f(Lr,{style:{color:e}}),f("p",{className:"kicker mt-2",children:"05 • Matrix Canvas"}),f("h2",{className:"font-display text-xl font-black mt-2",children:"CHUVA MATRIX"}),f("p",{className:"text-sm text-[var(--muted)] mt-2",children:"Fundo animado em Canvas. Desenho leve, sem placa de vídeo dedicada."}),f("button",{disabled:!0,"aria-disabled":"true",title:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR.",className:"btn-accent w-full mt-4 text-sm opacity-60 cursor-not-allowed",children:"DESATIVAR — BLOQUEADO"}),f("p",{className:"text-xs mt-3 border border-[var(--line)] rounded-lg px-3 py-2 bg-black/40","aria-live":"polite",children:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR."}),v("p",{className:"block mt-4 text-xs text-[var(--muted)]",children:["VELOCIDADE: MÁXIMA • ",$.toFixed(1),"x • TRAVADO"]}),f("p",{className:"text-xs text-[var(--muted)] mt-2",children:"Estado: chuva ativa • travada no máximo • sem desligar"})]}),v("section",{id:"audio",className:"card p-5",children:[f(Mr,{style:{color:e}}),f("p",{className:"kicker mt-2",children:"06 • Web Audio"}),f("h2",{className:"font-display text-xl font-black mt-2",children:"SOM DO COLISOR"}),f("p",{className:"text-sm text-[var(--muted)] mt-2",children:"Bip gerado na hora com Web Audio API. Nenhum arquivo externo."}),v("div",{className:"flex gap-2 mt-4",children:[v("button",{onClick:()=>{Ia(),Xd("bip")},className:"btn-accent flex-1 text-sm flex items-center justify-center gap-2",children:[f(Zr,{size:16})," TESTAR SOM"]}),v("button",{disabled:!0,"aria-disabled":"true",title:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR.",className:"btn-ghost flex-1 text-sm flex items-center justify-center gap-2 opacity-60 cursor-not-allowed",children:[f(Jr,{size:16})," MUTAR — BLOQUEADO"]})]}),v("p",{className:"text-xs text-[var(--muted)] mt-3",children:["Som: ",E?"ligado — cada colisão toca um bip":"mutado"]}),f("button",{onClick:()=>el(),className:"btn-ghost w-full mt-3 text-sm",children:"COLIDIR + OUVIR AGORA"})]})]}),v("div",{className:"grid lg:grid-cols-[1.05fr_.95fr] gap-5",children:[v("section",{id:"baby",className:"card p-5 sm:p-6",children:[v("div",{className:"flex items-center gap-2",children:[f(Ur,{style:{color:e}}),f("p",{className:"kicker",children:"07 • Baby I.A. — Chat"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"CONVERSE COM A BABY"}),f("div",{className:"flex flex-wrap gap-2 mt-3",children:["O que é COMEIA?","Como colidir?","Quem é LUCY?","Quais plugins?"].map((m)=>f("button",{onClick:()=>Ua(m),className:"chip hover:border-[var(--accent)]",children:m},m))}),f("div",{className:"mt-4 h-[260px] overflow-y-auto space-y-3 bg-black/40 border border-[var(--line)] rounded-xl p-3",children:Ad.map((m,w)=>v("div",{className:`max-w-[88%] rounded-xl px-3 py-2 text-sm leading-relaxed [overflow-wrap:anywhere] ${m.from==="baby"?"bg-[#0b1a11] border border-[var(--line)]":"ml-auto bg-[#101010] border border-[#222]"}`,children:[f("b",{className:"text-xs",style:{color:e},children:m.from==="baby"?"BABY":"VOCÊ"}),f("p",{children:m.text})]},w))}),v("form",{onSubmit:(m)=>{m.preventDefault(),Ua(Pa)},className:"flex gap-2 mt-3",children:[f("input",{className:"input",value:Pa,onChange:(m)=>Na(m.target.value),placeholder:"Pergunte sobre COMEIA, LUCY, SVT…"}),f("button",{className:"btn-accent shrink-0",children:"ENVIAR"})]})]}),v("section",{id:"portal",className:"card p-5 sm:p-6 overflow-hidden",children:[v("div",{className:"flex items-center gap-2",children:[f(On,{style:{color:e}}),f("p",{className:"kicker",children:"08 • Portal • Canvas 3D leve"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"PORTAL ∞"}),f("p",{className:"text-sm text-[var(--muted)]",children:"Esfera/portal em Canvas 2D. Cada colisão acelera as partículas e muda a energia."}),f("p",{className:"seal inline-block mt-3",children:"PORTAL • VELOCIDADE DA LUZ • TRAVADO NO MÁXIMO"}),f("p",{className:"text-xs mt-3 border border-[var(--line)] rounded-lg px-3 py-2 bg-black/40",children:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR."}),f("div",{className:"mt-4 rounded-2xl border border-[var(--line)] bg-black overflow-hidden",children:f("canvas",{ref:Oa,className:"w-full h-[280px] block","aria-label":"Portal animado com partículas orbitando um núcleo infinito"})}),v("div",{className:"flex justify-between text-xs text-[var(--muted)] mt-3",children:[v("span",{children:["Energia do portal: ",d>0.8?"ALTA ⚡":"ESTÁVEL"]}),v("span",{children:["Guardião: ",t]})]}),f("button",{onClick:()=>el(),className:"btn-accent w-full mt-3",children:"COLIDIR E ACELERAR O PORTAL"})]})]}),v("section",{id:"colecao",className:"card p-5 sm:p-7",children:[v("div",{className:"flex flex-wrap justify-between gap-3 items-start",children:[v("div",{children:[f("p",{className:"kicker",children:"09 • Web3 / Coleção"}),f("h2",{className:"font-display text-3xl font-black mt-2",children:"COLEÇÃO DE CRIAÇÃO"}),f("p",{className:"text-sm text-[var(--muted)] mt-2 max-w-2xl",children:"Coleção artística e de criação. Não é investimento, não tem compra nem preço, não promete lucro. É repertório visual do universo COMEIA."})]}),f("span",{className:"chip",children:"6 personagens • arte + função"})]}),f("div",{className:"grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5",children:Im.map((m)=>v("article",{className:"border border-[var(--line)] rounded-2xl p-4 bg-black/30 hover:border-[var(--accent)] transition",children:[f("div",{className:"h-28 rounded-xl grid place-items-center text-5xl font-display font-black",style:{background:`linear-gradient(135deg, ${m.color}33, transparent)`,color:m.color},children:m.symbol}),v("div",{className:"flex justify-between items-center mt-3",children:[f("h3",{className:"font-display font-black text-xl",children:m.name}),f("span",{className:"text-[11px] px-2 py-1 rounded-full border",style:{borderColor:m.color,color:m.color},children:m.role})]}),v("p",{className:"text-xs mt-2",style:{color:m.color},children:["▸ ",m.power]}),f("p",{className:"text-sm text-[var(--muted)] mt-2 leading-relaxed",children:m.desc}),v("button",{onClick:()=>za(m),className:"btn-ghost w-full mt-3 text-sm flex items-center justify-center gap-1",children:[f(Br,{size:15})," VER DETALHE"]})]},m.id))}),Rn&&v("div",{className:"mt-5 border rounded-2xl p-5 bg-black/50",style:{borderColor:Rn.color},children:[v("div",{className:"flex justify-between gap-3",children:[v("div",{children:[v("p",{className:"text-xs tracking-widest",style:{color:Rn.color},children:["DETALHE • ",Rn.role]}),f("h3",{className:"font-display text-2xl font-black mt-1",children:Rn.name})]}),f("button",{onClick:()=>za(null),className:"btn-ghost h-fit text-sm",children:"Fechar"})]}),v("p",{className:"mt-3 text-sm leading-relaxed text-[var(--muted)]",children:[Rn.desc," Poder em destaque: ",f("b",{className:"text-[var(--text)]",children:Rn.power}),". Esta é uma peça de coleção criativa — sem compra, sem preço e sem promessa de retorno."]})]})]}),v("div",{className:"grid lg:grid-cols-2 gap-5",children:[v("section",{id:"guardioes",className:"card p-5 sm:p-6",children:[v("div",{className:"flex items-center gap-2",children:[f(Xr,{style:{color:e}}),f("p",{className:"kicker",children:"10 • Guardiões RGB"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"MUDE A ENERGIA"}),f("p",{className:"text-sm text-[var(--muted)] mt-2",children:"Cada guardião muda a cor de destaque de toda a página e a energia do sistema."}),f("div",{className:"grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4",children:la.map((m)=>v("button",{onClick:()=>{r(m.name),n(m.color)},className:`border rounded-xl p-3 text-left transition ${t===m.name?"ring-2":""}`,style:{borderColor:m.color,["--tw-ring-color"]:m.color},children:[f("span",{className:"w-8 h-8 rounded-full block",style:{background:m.color}}),f("b",{className:"block mt-2",children:m.name}),f("span",{className:"text-xs text-[var(--muted)]",children:m.desc})]},m.name))}),v("div",{className:"mt-4 rounded-xl p-4 border border-[var(--line)] bg-black/40",children:[f("p",{className:"text-xs text-[var(--muted)]",children:"ENERGIA ATUAL"}),v("p",{className:"font-display text-xl font-bold mt-1",style:{color:e},children:[t," • ",la.find((m)=>m.name===t)?.energy]}),f("div",{className:"h-2 bg-[#111] rounded-full mt-3 overflow-hidden",children:f("div",{className:"h-full rounded-full transition-all",style:{width:"86%",background:e}})})]})]}),v("section",{id:"status",className:"card p-5 sm:p-6",children:[v("div",{className:"flex items-center gap-2",children:[f(Rt,{style:{color:e}}),f("p",{className:"kicker",children:"11 • Painel de status"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"SISTEMA VIVO"}),v("div",{className:"mt-4 space-y-3",children:[v("div",{children:[v("div",{className:"flex justify-between text-xs",children:[f("span",{children:"CPU SIMULADA"}),v("b",{children:[Ta,"%"]})]}),f("div",{className:"h-2 bg-[#111] rounded-full mt-1 overflow-hidden",children:f("div",{className:"h-full transition-all",style:{width:`${Ta}%`,background:e}})})]}),v("div",{children:[v("div",{className:"flex justify-between text-xs",children:[f("span",{children:"MEMÓRIA SIMULADA"}),v("b",{children:[Fa,"%"]})]}),f("div",{className:"h-2 bg-[#111] rounded-full mt-1 overflow-hidden",children:f("div",{className:"h-full bg-white/70 transition-all",style:{width:`${Fa}%`}})})]})]}),f("div",{className:"mt-4 grid grid-cols-2 gap-2 text-xs",children:ep.map((m)=>v("span",{className:"chip flex items-center gap-2",children:[f("span",{className:"w-2 h-2 rounded-full",style:{background:m.ok?e:"#666"}}),m.name," • ",m.ok?"ATIVO":"PAUSADO"]},m.name))}),v("div",{className:"mt-4 border rounded-xl p-4 text-center bg-black/40",style:{borderColor:e},children:[f("p",{className:"text-xs text-[var(--muted)] tracking-widest",children:"VELOCIDADE"}),f("p",{className:"font-display font-black text-lg mt-1",style:{color:e},children:"MÁXIMA • TRAVADO / SELADO • SEM DESLIGAR"}),f("p",{className:"text-xs text-[var(--muted)] mt-1",children:"MODO REAL • VELOCIDADE DA LUZ • TRAVADO NO MÁXIMO"})]}),v("div",{className:"mt-4 border rounded-xl p-3 text-center",style:{borderColor:e},children:[f("p",{className:"font-display font-black text-sm tracking-wider",style:{color:e},children:"SELO-QUANTUM-∞-13IA-LUCY-SVT-SENSEI"}),v("p",{className:"text-xs text-[var(--muted)] mt-1 flex items-center justify-center gap-1",children:[f(It,{size:12})," TRAVADO / SELADO • Sensei é o dono"]})]})]})]})]}),v("footer",{className:"border-t border-[var(--line)] py-8 px-4 text-center",children:[f("p",{className:"font-display font-black tracking-wide",children:"COMEIA • Sensei é o dono • LUCY é a segurança • SVT é a autoridade"}),f("p",{className:"text-[var(--muted)] text-xs mt-2",children:"∞ • TRAVADO / SELADO • Página criativa e demonstrativa — sem compra, sem preço, sem promessa de lucro."}),f("p",{className:"text-[11px] text-[var(--muted)] mt-3",children:"Feita para celular e computador • Funciona sem servidor • Sem dados reais"})]})]})]})}Dd.createRoot(document.getElementById("root")).render(f(Fd.default.StrictMode,{children:f(ia,{})}));
</script>
  <script>(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html><!DOCTYPE html>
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
  <script>(function installDevicePermissionRuntime() {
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
  <style>@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;800&family=Space+Grotesk:wght@500;700&display=swap');

*, ::before, ::after{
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

::backdrop{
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

.pointer-events-none{
  pointer-events: none;
}

.absolute{
  position: absolute;
}

.relative{
  position: relative;
}

.inset-x-0{
  left: 0px;
  right: 0px;
}

.top-0{
  top: 0px;
}

.mx-auto{
  margin-left: auto;
  margin-right: auto;
}

.mt-1{
  margin-top: 0.25rem;
}

.mt-2{
  margin-top: 0.5rem;
}

.mt-3{
  margin-top: 0.75rem;
}

.mt-4{
  margin-top: 1rem;
}

.flex{
  display: flex;
}

.grid{
  display: grid;
}

.h-2{
  height: 0.5rem;
}

.h-56{
  height: 14rem;
}

.h-7{
  height: 1.75rem;
}

.h-9{
  height: 2.25rem;
}

.h-auto{
  height: auto;
}

.h-full{
  height: 100%;
}

.h-px{
  height: 1px;
}

.max-h-44{
  max-height: 11rem;
}

.max-h-64{
  max-height: 16rem;
}

.min-h-\[100dvh\]{
  min-height: 100dvh;
}

.min-h-\[52px\]{
  min-height: 52px;
}

.w-10{
  width: 2.5rem;
}

.w-2{
  width: 0.5rem;
}

.w-7{
  width: 1.75rem;
}

.w-9{
  width: 2.25rem;
}

.w-full{
  width: 100%;
}

.min-w-9{
  min-width: 2.25rem;
}

.min-w-\[560px\]{
  min-width: 560px;
}

.max-w-3xl{
  max-width: 48rem;
}

.max-w-7xl{
  max-width: 80rem;
}

.max-w-\[280px\]{
  max-width: 280px;
}

.flex-1{
  flex: 1 1 0%;
}

.shrink-0{
  flex-shrink: 0;
}

.grid-cols-2{
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.grid-cols-3{
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.grid-cols-5{
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.flex-col{
  flex-direction: column;
}

.flex-wrap{
  flex-wrap: wrap;
}

.items-center{
  align-items: center;
}

.justify-center{
  justify-content: center;
}

.justify-between{
  justify-content: space-between;
}

.gap-1{
  gap: 0.25rem;
}

.gap-1\.5{
  gap: 0.375rem;
}

.gap-2{
  gap: 0.5rem;
}

.gap-3{
  gap: 0.75rem;
}

.gap-4{
  gap: 1rem;
}

.space-y-2 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.5rem * var(--tw-space-y-reverse));
}

.space-y-3 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.75rem * var(--tw-space-y-reverse));
}

.space-y-4 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(1rem * var(--tw-space-y-reverse));
}

.overflow-hidden{
  overflow: hidden;
}

.overflow-x-auto{
  overflow-x: auto;
}

.overflow-y-auto{
  overflow-y: auto;
}

.overflow-x-clip{
  overflow-x: clip;
}

.rounded{
  border-radius: 0.25rem;
}

.rounded-full{
  border-radius: 9999px;
}

.rounded-lg{
  border-radius: 0.5rem;
}

.rounded-xl{
  border-radius: 0.75rem;
}

.border{
  border-width: 1px;
}

.border-b{
  border-bottom-width: 1px;
}

.border-dashed{
  border-style: dashed;
}

.border-\[var\(--line\)\]{
  border-color: var(--line);
}

.border-\[var\(--neon\)\]{
  border-color: var(--neon);
}

.bg-\[var\(--bg\)\]{
  background-color: var(--bg);
}

.bg-\[var\(--line\)\]{
  background-color: var(--line);
}

.bg-\[var\(--neon\)\]{
  background-color: var(--neon);
}

.bg-\[var\(--surface-2\)\]{
  background-color: var(--surface-2);
}

.bg-black{
  --tw-bg-opacity: 1;
  background-color: rgb(0 0 0 / var(--tw-bg-opacity, 1));
}

.bg-\[radial-gradient\(ellipse_at_top\2c rgba\(0\2c 255\2c 136\2c \.14\)\2c transparent_65\%\)\]{
  background-image: radial-gradient(ellipse at top,rgba(0,255,136,.14),transparent 65%);
}

.p-2{
  padding: 0.5rem;
}

.p-2\.5{
  padding: 0.625rem;
}

.p-3{
  padding: 0.75rem;
}

.p-4{
  padding: 1rem;
}

.\!py-2{
  padding-top: 0.5rem !important;
  padding-bottom: 0.5rem !important;
}

.px-1{
  padding-left: 0.25rem;
  padding-right: 0.25rem;
}

.px-3{
  padding-left: 0.75rem;
  padding-right: 0.75rem;
}

.py-1{
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
}

.py-3{
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}

.py-5{
  padding-top: 1.25rem;
  padding-bottom: 1.25rem;
}

.pb-1{
  padding-bottom: 0.25rem;
}

.pb-2{
  padding-bottom: 0.5rem;
}

.pb-4{
  padding-bottom: 1rem;
}

.pr-1{
  padding-right: 0.25rem;
}

.pt-2{
  padding-top: 0.5rem;
}

.pt-5{
  padding-top: 1.25rem;
}

.text-left{
  text-align: left;
}

.text-center{
  text-align: center;
}

.text-2xl{
  font-size: 1.5rem;
  line-height: 2rem;
}

.text-3xl{
  font-size: 1.875rem;
  line-height: 2.25rem;
}

.text-\[10px\]{
  font-size: 10px;
}

.text-\[11px\]{
  font-size: 11px;
}

.text-\[clamp\(2rem\2c 7vw\2c 4\.2rem\)\]{
  font-size: clamp(2rem,7vw,4.2rem);
}

.text-base{
  font-size: 1rem;
  line-height: 1.5rem;
}

.text-lg{
  font-size: 1.125rem;
  line-height: 1.75rem;
}

.text-sm{
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.text-xs{
  font-size: 0.75rem;
  line-height: 1rem;
}

.font-bold{
  font-weight: 700;
}

.leading-\[0\.9\]{
  line-height: 0.9;
}

.leading-relaxed{
  line-height: 1.625;
}

.tracking-\[0\.18em\]{
  letter-spacing: 0.18em;
}

.tracking-\[0\.28em\]{
  letter-spacing: 0.28em;
}

.tracking-\[0\.2em\]{
  letter-spacing: 0.2em;
}

.tracking-tight{
  letter-spacing: -0.025em;
}

.text-\[var\(--muted\)\]{
  color: var(--muted);
}

.text-\[var\(--neon\)\]{
  color: var(--neon);
}

.text-\[var\(--text\)\]{
  color: var(--text);
}

.text-black{
  --tw-text-opacity: 1;
  color: rgb(0 0 0 / var(--tw-text-opacity, 1));
}

.text-white{
  --tw-text-opacity: 1;
  color: rgb(255 255 255 / var(--tw-text-opacity, 1));
}

.opacity-0{
  opacity: 0;
}

.shadow-\[0_0_22px_rgba\(0\2c 255\2c 136\2c \.18\)\]{
  --tw-shadow: 0 0 22px rgba(0,255,136,.18);
  --tw-shadow-colored: 0 0 22px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}

.filter{
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}

.\[overflow-wrap\:anywhere\]{
  overflow-wrap: anywhere;
}

:root {
  --bg: #000000;
  --surface: #040806;
  --surface-2: #07120b;
  --line: #123d26;
  --neon: #00ff88;
  --neon-dim: #00c86a;
  --text: #eafff3;
  --muted: #8fb8a2;
  --danger: #ff5d73;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #000000;
    --surface: #040806;
    --surface-2: #07120b;
    --line: #123d26;
    --neon: #00ff88;
    --text: #eafff3;
    --muted: #8fb8a2;
  }
}

* {
  box-sizing: border-box;
}

html {
  background: var(--bg);
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: 'Space Grotesk', system-ui, sans-serif;
}

.mono {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
}

.neon-text {
  color: var(--neon);
  text-shadow: 0 0 18px rgba(0,255,136,.55);
}

.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
}

.panel-2 {
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: 12px;
}

.btn {
  border: 1px solid var(--line);
  background: #07120b;
  color: var(--text);
  border-radius: 10px;
  padding: .65rem .8rem;
  font-weight: 700;
  cursor: pointer;
  transition: .15s;
}

.btn:hover {
  border-color: var(--neon);
  color: var(--neon);
  box-shadow: 0 0 0 1px rgba(0,255,136,.35), 0 0 22px rgba(0,255,136,.12);
}

.btn-primary {
  background: var(--neon);
  color: #00150b;
  border-color: var(--neon);
}

.btn-primary:hover {
  color: #00150b;
  filter: brightness(1.08);
}

.btn-active {
  background: var(--neon);
  color: #00150b;
  border-color: var(--neon);
}

.chip {
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: .25rem .6rem;
  font-size: .72rem;
}

@keyframes pulseBar {
  0%,100% {
    opacity: 1;
  }

  50% {
    opacity: .55;
  }
}

.pulsing {
  animation: pulseBar 1.4s ease-in-out infinite;
}

@keyframes scan {
  0% {
    transform: translateY(0);
  }

  100% {
    transform: translateY(100%);
  }
}

.scanline {
  animation: scan 3.2s linear infinite;
}

input, select {
  color-scheme: dark;
}

@media (min-width: 640px){
  .sm\:grid-cols-10{
    grid-template-columns: repeat(10, minmax(0, 1fr));
  }

  .sm\:grid-cols-2{
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sm\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .sm\:grid-cols-5{
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }

  .sm\:flex-row{
    flex-direction: row;
  }

  .sm\:items-end{
    align-items: flex-end;
  }

  .sm\:justify-between{
    justify-content: space-between;
  }

  .sm\:p-5{
    padding: 1.25rem;
  }

  .sm\:px-6{
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }

  .sm\:pt-7{
    padding-top: 1.75rem;
  }

  .sm\:text-xs{
    font-size: 0.75rem;
    line-height: 1rem;
  }
}

@media (min-width: 768px){
  .md\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1024px){
  .lg\:col-span-2{
    grid-column: span 2 / span 2;
  }

  .lg\:col-span-3{
    grid-column: span 3 / span 3;
  }

  .lg\:grid-cols-5{
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>
</head>
<body>
  <div id="root"></div>
  
  <script type="module">var Ic=Object.create;var{getPrototypeOf:Uc,defineProperty:pu,getOwnPropertyNames:Vc}=Object;var $c=Object.prototype.hasOwnProperty;var Ge=(e,n,t)=>{t=e!=null?Ic(Uc(e)):{};let r=n||!e||!e.__esModule?pu(t,"default",{value:e,enumerable:!0}):t;for(let l of Vc(e))if(!$c.call(r,l))pu(r,l,{get:()=>e[l],enumerable:!0});return r};var Qr=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports);var Bc=(e,n)=>{for(var t in n)pu(e,t,{get:n[t],enumerable:!0,configurable:!0,set:(r)=>n[t]=()=>r})};var Qc=(e,n)=>()=>(e&&(n=e(e=0)),n);var Fn=Qr((td)=>{var Lt=Symbol.for("react.element"),xc=Symbol.for("react.portal"),Wc=Symbol.for("react.fragment"),Ac=Symbol.for("react.strict_mode"),Hc=Symbol.for("react.profiler"),Kc=Symbol.for("react.provider"),Yc=Symbol.for("react.context"),Xc=Symbol.for("react.forward_ref"),Zc=Symbol.for("react.suspense"),Gc=Symbol.for("react.memo"),Jc=Symbol.for("react.lazy"),Bi=Symbol.iterator;function qc(e){if(e===null||typeof e!=="object")return null;return e=Bi&&e[Bi]||e["@@iterator"],typeof e==="function"?e:null}var Wi={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Ai=Object.assign,Hi={};function Zn(e,n,t){this.props=e,this.context=n,this.refs=Hi,this.updater=t||Wi}Zn.prototype.isReactComponent={};Zn.prototype.setState=function(e,n){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};Zn.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Ki(){}Ki.prototype=Zn.prototype;function hu(e,n,t){this.props=e,this.context=n,this.refs=Hi,this.updater=t||Wi}var mu=hu.prototype=new Ki;mu.constructor=hu;Ai(mu,Zn.prototype);mu.isPureReactComponent=!0;var Qi=Array.isArray,Yi=Object.prototype.hasOwnProperty,yu={current:null},Xi={key:!0,ref:!0,__self:!0,__source:!0};function Zi(e,n,t){var r,l={},u=null,o=null;if(n!=null)for(r in n.ref!==void 0&&(o=n.ref),n.key!==void 0&&(u=""+n.key),n)Yi.call(n,r)&&!Xi.hasOwnProperty(r)&&(l[r]=n[r]);var i=arguments.length-2;if(i===1)l.children=t;else if(1<i){for(var a=Array(i),f=0;f<i;f++)a[f]=arguments[f+2];l.children=a}if(e&&e.defaultProps)for(r in i=e.defaultProps,i)l[r]===void 0&&(l[r]=i[r]);return{$$typeof:Lt,type:e,key:u,ref:o,props:l,_owner:yu.current}}function jc(e,n){return{$$typeof:Lt,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function gu(e){return typeof e==="object"&&e!==null&&e.$$typeof===Lt}function bc(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var xi=/\/+/g;function vu(e,n){return typeof e==="object"&&e!==null&&e.key!=null?bc(""+e.key):n.toString(36)}function Wr(e,n,t,r,l){var u=typeof e;if(u==="undefined"||u==="boolean")e=null;var o=!1;if(e===null)o=!0;else switch(u){case"string":case"number":o=!0;break;case"object":switch(e.$$typeof){case Lt:case xc:o=!0}}if(o)return o=e,l=l(o),e=r===""?"."+vu(o,0):r,Qi(l)?(t="",e!=null&&(t=e.replace(xi,"$&/")+"/"),Wr(l,n,t,"",function(f){return f})):l!=null&&(gu(l)&&(l=jc(l,t+(!l.key||o&&o.key===l.key?"":(""+l.key).replace(xi,"$&/")+"/")+e)),n.push(l)),1;if(o=0,r=r===""?".":r+":",Qi(e))for(var i=0;i<e.length;i++){u=e[i];var a=r+vu(u,i);o+=Wr(u,n,t,a,l)}else if(a=qc(e),typeof a==="function")for(e=a.call(e),i=0;!(u=e.next()).done;)u=u.value,a=r+vu(u,i++),o+=Wr(u,n,t,a,l);else if(u==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return o}function xr(e,n,t){if(e==null)return e;var r=[],l=0;return Wr(e,r,"","",function(u){return n.call(t,u,l++)}),r}function ed(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){if(e._status===0||e._status===-1)e._status=1,e._result=t},function(t){if(e._status===0||e._status===-1)e._status=2,e._result=t}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var pe={current:null},Ar={transition:null},nd={ReactCurrentDispatcher:pe,ReactCurrentBatchConfig:Ar,ReactCurrentOwner:yu};function Gi(){throw Error("act(...) is not supported in production builds of React.")}td.Children={map:xr,forEach:function(e,n,t){xr(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return xr(e,function(){n++}),n},toArray:function(e){return xr(e,function(n){return n})||[]},only:function(e){if(!gu(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};td.Component=Zn;td.Fragment=Wc;td.Profiler=Hc;td.PureComponent=hu;td.StrictMode=Ac;td.Suspense=Zc;td.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=nd;td.act=Gi;td.cloneElement=function(e,n,t){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=Ai({},e.props),l=e.key,u=e.ref,o=e._owner;if(n!=null){if(n.ref!==void 0&&(u=n.ref,o=yu.current),n.key!==void 0&&(l=""+n.key),e.type&&e.type.defaultProps)var i=e.type.defaultProps;for(a in n)Yi.call(n,a)&&!Xi.hasOwnProperty(a)&&(r[a]=n[a]===void 0&&i!==void 0?i[a]:n[a])}var a=arguments.length-2;if(a===1)r.children=t;else if(1<a){i=Array(a);for(var f=0;f<a;f++)i[f]=arguments[f+2];r.children=i}return{$$typeof:Lt,type:e.type,key:l,ref:u,props:r,_owner:o}};td.createContext=function(e){return e={$$typeof:Yc,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Kc,_context:e},e.Consumer=e};td.createElement=Zi;td.createFactory=function(e){var n=Zi.bind(null,e);return n.type=e,n};td.createRef=function(){return{current:null}};td.forwardRef=function(e){return{$$typeof:Xc,render:e}};td.isValidElement=gu;td.lazy=function(e){return{$$typeof:Jc,_payload:{_status:-1,_result:e},_init:ed}};td.memo=function(e,n){return{$$typeof:Gc,type:e,compare:n===void 0?null:n}};td.startTransition=function(e){var n=Ar.transition;Ar.transition={};try{e()}finally{Ar.transition=n}};td.unstable_act=Gi;td.useCallback=function(e,n){return pe.current.useCallback(e,n)};td.useContext=function(e){return pe.current.useContext(e)};td.useDebugValue=function(){};td.useDeferredValue=function(e){return pe.current.useDeferredValue(e)};td.useEffect=function(e,n){return pe.current.useEffect(e,n)};td.useId=function(){return pe.current.useId()};td.useImperativeHandle=function(e,n,t){return pe.current.useImperativeHandle(e,n,t)};td.useInsertionEffect=function(e,n){return pe.current.useInsertionEffect(e,n)};td.useLayoutEffect=function(e,n){return pe.current.useLayoutEffect(e,n)};td.useMemo=function(e,n){return pe.current.useMemo(e,n)};td.useReducer=function(e,n,t){return pe.current.useReducer(e,n,t)};td.useRef=function(e){return pe.current.useRef(e)};td.useState=function(e){return pe.current.useState(e)};td.useSyncExternalStore=function(e,n,t){return pe.current.useSyncExternalStore(e,n,t)};td.useTransition=function(){return pe.current.useTransition()};td.version="18.3.1"});var ta=Qr((Qd)=>{function wu(e,n){var t=e.length;e.push(n);e:for(;0<t;){var r=t-1>>>1,l=e[r];if(0<Hr(l,n))e[r]=n,e[t]=l,t=r;else break e}}function Ie(e){return e.length===0?null:e[0]}function Zr(e){if(e.length===0)return null;var n=e[0],t=e.pop();if(t!==n){e[0]=t;e:for(var r=0,l=e.length,u=l>>>1;r<u;){var o=2*(r+1)-1,i=e[o],a=o+1,f=e[a];if(0>Hr(i,t))a<l&&0>Hr(f,i)?(e[r]=f,e[a]=t,r=a):(e[r]=i,e[o]=t,r=o);else if(a<l&&0>Hr(f,t))e[r]=f,e[a]=t,r=a;else break e}}return n}function Hr(e,n){var t=e.sortIndex-n.sortIndex;return t!==0?t:e.id-n.id}if(typeof performance==="object"&&typeof performance.now==="function")ku=performance,Qd.unstable_now=function(){return ku.now()};else Kr=Date,Eu=Kr.now(),Qd.unstable_now=function(){return Kr.now()-Eu};var ku,Kr,Eu,Ae=[],an=[],Bd=1,ze=null,ae=3,Gr=!1,Ln=!1,Mt=!1,qi=typeof setTimeout==="function"?setTimeout:null,ji=typeof clearTimeout==="function"?clearTimeout:null,Ji=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function Cu(e){for(var n=Ie(an);n!==null;){if(n.callback===null)Zr(an);else if(n.startTime<=e)Zr(an),n.sortIndex=n.expirationTime,wu(Ae,n);else break;n=Ie(an)}}function Pu(e){if(Mt=!1,Cu(e),!Ln)if(Ie(Ae)!==null)Ln=!0,zu(Nu);else{var n=Ie(an);n!==null&&Tu(Pu,n.startTime-e)}}function Nu(e,n){Ln=!1,Mt&&(Mt=!1,ji(Ot),Ot=-1),Gr=!0;var t=ae;try{Cu(n);for(ze=Ie(Ae);ze!==null&&(!(ze.expirationTime>n)||e&&!na());){var r=ze.callback;if(typeof r==="function"){ze.callback=null,ae=ze.priorityLevel;var l=r(ze.expirationTime<=n);n=Qd.unstable_now(),typeof l==="function"?ze.callback=l:ze===Ie(Ae)&&Zr(Ae),Cu(n)}else Zr(Ae);ze=Ie(Ae)}if(ze!==null)var u=!0;else{var o=Ie(an);o!==null&&Tu(Pu,o.startTime-n),u=!1}return u}finally{ze=null,ae=t,Gr=!1}}var Jr=!1,Yr=null,Ot=-1,bi=5,ea=-1;function na(){return Qd.unstable_now()-ea<bi?!1:!0}function Su(){if(Yr!==null){var e=Qd.unstable_now();ea=e;var n=!0;try{n=Yr(!0,e)}finally{n?Dt():(Jr=!1,Yr=null)}}else Jr=!1}var Dt;if(typeof Ji==="function")Dt=function(){Ji(Su)};else if(typeof MessageChannel<"u")Xr=new MessageChannel,_u=Xr.port2,Xr.port1.onmessage=Su,Dt=function(){_u.postMessage(null)};else Dt=function(){qi(Su,0)};var Xr,_u;function zu(e){Yr=e,Jr||(Jr=!0,Dt())}function Tu(e,n){Ot=qi(function(){e(Qd.unstable_now())},n)}Qd.unstable_IdlePriority=5;Qd.unstable_ImmediatePriority=1;Qd.unstable_LowPriority=4;Qd.unstable_NormalPriority=3;Qd.unstable_Profiling=null;Qd.unstable_UserBlockingPriority=2;Qd.unstable_cancelCallback=function(e){e.callback=null};Qd.unstable_continueExecution=function(){Ln||Gr||(Ln=!0,zu(Nu))};Qd.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):bi=0<e?Math.floor(1000/e):5};Qd.unstable_getCurrentPriorityLevel=function(){return ae};Qd.unstable_getFirstCallbackNode=function(){return Ie(Ae)};Qd.unstable_next=function(e){switch(ae){case 1:case 2:case 3:var n=3;break;default:n=ae}var t=ae;ae=n;try{return e()}finally{ae=t}};Qd.unstable_pauseExecution=function(){};Qd.unstable_requestPaint=function(){};Qd.unstable_runWithPriority=function(e,n){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=ae;ae=e;try{return n()}finally{ae=t}};Qd.unstable_scheduleCallback=function(e,n,t){var r=Qd.unstable_now();switch(typeof t==="object"&&t!==null?(t=t.delay,t=typeof t==="number"&&0<t?r+t:r):t=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=t+l,e={id:Bd++,callback:n,priorityLevel:e,startTime:t,expirationTime:l,sortIndex:-1},t>r?(e.sortIndex=t,wu(an,e),Ie(Ae)===null&&e===Ie(an)&&(Mt?(ji(Ot),Ot=-1):Mt=!0,Tu(Pu,t-r))):(e.sortIndex=l,wu(Ae,e),Ln||Gr||(Ln=!0,zu(Nu))),e};Qd.unstable_shouldYield=na;Qd.unstable_wrapCallback=function(e){var n=ae;return function(){var t=ae;ae=n;try{return e.apply(this,arguments)}finally{ae=t}}}});var Ii={};Bc(Ii,{version:()=>yc,unstable_renderSubtreeIntoContainer:()=>mc,unstable_batchedUpdates:()=>hc,unmountComponentAtNode:()=>vc,render:()=>pc,hydrateRoot:()=>dc,hydrate:()=>cc,flushSync:()=>fc,findDOMNode:()=>sc,createRoot:()=>ac,createPortal:()=>ic,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>oc});function g(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Kn(e,n){mt(e,n),mt(e+"Capture",n)}function mt(e,n){ur[e]=n;for(e=0;e<n.length;e++)as.add(n[e])}function op(e){if(Ju.call(la,e))return!0;if(Ju.call(ra,e))return!1;if(up.test(e))return la[e]=!0;return ra[e]=!0,!1}function ip(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(t!==null)return!t.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function ap(e,n,t,r){if(n===null||typeof n>"u"||ip(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function me(e,n,t,r,l,u,o){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=u,this.removeEmptyString=o}function Yo(e){return e[1].toUpperCase()}function Xo(e,n,t,r){var l=oe.hasOwnProperty(n)?oe[n]:null;if(l!==null?l.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")ap(n,t,l,r)&&(t=null),r||l===null?op(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):l.mustUseProperty?e[l.propertyName]=t===null?l.type===3?!1:"":t:(n=l.attributeName,r=l.attributeNamespace,t===null?e.removeAttribute(n):(l=l.type,t=l===3||l===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t)))}function It(e){if(e===null||typeof e!=="object")return null;return e=ua&&e[ua]||e["@@iterator"],typeof e==="function"?e:null}function Wt(e){if(Ru===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);Ru=n&&n[1]||""}return`
`+Ru+e}function Lu(e,n){if(!e||Fu)return"";Fu=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(f){var r=f}Reflect.construct(e,[],n)}else{try{n.call()}catch(f){r=f}e.call(n.prototype)}else{try{throw Error()}catch(f){r=f}e()}}catch(f){if(f&&r&&typeof f.stack==="string"){for(var l=f.stack.split(`
`),u=r.stack.split(`
`),o=l.length-1,i=u.length-1;1<=o&&0<=i&&l[o]!==u[i];)i--;for(;1<=o&&0<=i;o--,i--)if(l[o]!==u[i]){if(o!==1||i!==1)do if(o--,i--,0>i||l[o]!==u[i]){var a=`
`+l[o].replace(" at new "," at ");return e.displayName&&a.includes("<anonymous>")&&(a=a.replace("<anonymous>",e.displayName)),a}while(1<=o&&0<=i);break}}}finally{Fu=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?Wt(e):""}function sp(e){switch(e.tag){case 5:return Wt(e.type);case 16:return Wt("Lazy");case 13:return Wt("Suspense");case 19:return Wt("SuspenseList");case 0:case 2:case 15:return e=Lu(e.type,!1),e;case 11:return e=Lu(e.type.render,!1),e;case 1:return e=Lu(e.type,!0),e;default:return""}}function eo(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case bn:return"Fragment";case jn:return"Portal";case qu:return"Profiler";case Zo:return"StrictMode";case ju:return"Suspense";case bu:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case fs:return(e.displayName||"Context")+".Consumer";case ss:return(e._context.displayName||"Context")+".Provider";case Go:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Jo:return n=e.displayName||null,n!==null?n:eo(e.type)||"Memo";case fn:n=e._payload,e=e._init;try{return eo(e(n))}catch(t){}}return null}function fp(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return eo(n);case 8:return n===Zo?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n==="function")return n.displayName||n.name||null;if(typeof n==="string")return n}return null}function _n(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function ds(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function cp(e){var n=ds(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get==="function"&&typeof t.set==="function"){var{get:l,set:u}=t;return Object.defineProperty(e,n,{configurable:!0,get:function(){return l.call(this)},set:function(o){r=""+o,u.call(this,o)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(o){r=""+o},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function jr(e){e._valueTracker||(e._valueTracker=cp(e))}function ps(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=ds(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function Cl(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(n){return e.body}}function no(e,n){var t=n.checked;return Y({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t!=null?t:e._wrapperState.initialChecked})}function oa(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=_n(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function vs(e,n){n=n.checked,n!=null&&Xo(e,"checked",n,!1)}function to(e,n){vs(e,n);var t=_n(n.value),r=n.type;if(t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+t}else e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?ro(e,n.type,t):n.hasOwnProperty("defaultValue")&&ro(e,n.type,_n(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function ia(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function ro(e,n,t){if(n!=="number"||Cl(e.ownerDocument)!==e)t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t)}function ft(e,n,t,r){if(e=e.options,n){n={};for(var l=0;l<t.length;l++)n["$"+t[l]]=!0;for(t=0;t<e.length;t++)l=n.hasOwnProperty("$"+e[t].value),e[t].selected!==l&&(e[t].selected=l),l&&r&&(e[t].defaultSelected=!0)}else{t=""+_n(t),n=null;for(l=0;l<e.length;l++){if(e[l].value===t){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}n!==null||e[l].disabled||(n=e[l])}n!==null&&(n.selected=!0)}}function lo(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(g(91));return Y({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function aa(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(g(92));if(At(t)){if(1<t.length)throw Error(g(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:_n(t)}}function hs(e,n){var t=_n(n.value),r=_n(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function sa(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function ms(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function uo(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?ms(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function or(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}function gs(e,n,t){return n==null||typeof n==="boolean"||n===""?"":t||typeof n!=="number"||n===0||Jt.hasOwnProperty(e)&&Jt[e]?(""+n).trim():n+"px"}function Ss(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,l=gs(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,l):e[t]=l}}function oo(e,n){if(n){if(pp[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(g(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(g(60));if(typeof n.dangerouslySetInnerHTML!=="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(g(61))}if(n.style!=null&&typeof n.style!=="object")throw Error(g(62))}}function io(e,n){if(e.indexOf("-")===-1)return typeof n.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function qo(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function fa(e){if(e=_r(e)){if(typeof so!=="function")throw Error(g(280));var n=e.stateNode;n&&(n=ql(n),so(e.stateNode,e.type,n))}}function ws(e){ct?dt?dt.push(e):dt=[e]:ct=e}function ks(){if(ct){var e=ct,n=dt;if(dt=ct=null,fa(e),n)for(e=0;e<n.length;e++)fa(n[e])}}function Es(e,n){return e(n)}function Cs(){}function _s(e,n,t){if(Du)return e(n,t);Du=!0;try{return Es(e,n,t)}finally{if(Du=!1,ct!==null||dt!==null)Cs(),ks()}}function ir(e,n){var t=e.stateNode;if(t===null)return null;var r=ql(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!=="function")throw Error(g(231,n,typeof t));return t}function vp(e,n,t,r,l,u,o,i,a){var f=Array.prototype.slice.call(arguments,3);try{n.apply(t,f)}catch(p){this.onError(p)}}function mp(e,n,t,r,l,u,o,i,a){qt=!1,_l=null,vp.apply(hp,arguments)}function yp(e,n,t,r,l,u,o,i,a){if(mp.apply(this,arguments),qt){if(qt){var f=_l;qt=!1,_l=null}else throw Error(g(198));Pl||(Pl=!0,co=f)}}function Yn(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,(n.flags&4098)!==0&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function Ps(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function ca(e){if(Yn(e)!==e)throw Error(g(188))}function gp(e){var n=e.alternate;if(!n){if(n=Yn(e),n===null)throw Error(g(188));return n!==e?null:e}for(var t=e,r=n;;){var l=t.return;if(l===null)break;var u=l.alternate;if(u===null){if(r=l.return,r!==null){t=r;continue}break}if(l.child===u.child){for(u=l.child;u;){if(u===t)return ca(l),e;if(u===r)return ca(l),n;u=u.sibling}throw Error(g(188))}if(t.return!==r.return)t=l,r=u;else{for(var o=!1,i=l.child;i;){if(i===t){o=!0,t=l,r=u;break}if(i===r){o=!0,r=l,t=u;break}i=i.sibling}if(!o){for(i=u.child;i;){if(i===t){o=!0,t=u,r=l;break}if(i===r){o=!0,r=u,t=l;break}i=i.sibling}if(!o)throw Error(g(189))}}if(t.alternate!==r)throw Error(g(190))}if(t.tag!==3)throw Error(g(188));return t.stateNode.current===t?e:n}function Ns(e){return e=gp(e),e!==null?zs(e):null}function zs(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=zs(e);if(n!==null)return n;e=e.sibling}return null}function Cp(e){if(Xe&&typeof Xe.onCommitFiberRoot==="function")try{Xe.onCommitFiberRoot(Xl,e,void 0,(e.current.flags&128)===128)}catch(n){}}function Np(e){return e>>>=0,e===0?32:31-(_p(e)/Pp|0)|0}function Ht(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function zl(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,l=e.suspendedLanes,u=e.pingedLanes,o=t&268435455;if(o!==0){var i=o&~l;i!==0?r=Ht(i):(u&=o,u!==0&&(r=Ht(u)))}else o=t&~l,o!==0?r=Ht(o):u!==0&&(r=Ht(u));if(r===0)return 0;if(n!==0&&n!==r&&(n&l)===0&&(l=r&-r,u=n&-n,l>=u||l===16&&(u&4194240)!==0))return n;if((r&4)!==0&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-Qe(n),l=1<<t,r|=e[t],n&=~l;return r}function zp(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Tp(e,n){for(var{suspendedLanes:t,pingedLanes:r,expirationTimes:l,pendingLanes:u}=e;0<u;){var o=31-Qe(u),i=1<<o,a=l[o];if(a===-1){if((i&t)===0||(i&r)!==0)l[o]=zp(i,n)}else a<=n&&(e.expiredLanes|=i);u&=~i}}function po(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function Ls(){var e=el;return el<<=1,(el&4194240)===0&&(el=64),e}function Mu(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function Er(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-Qe(n),e[n]=t}function Rp(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var l=31-Qe(t),u=1<<l;n[l]=0,r[l]=-1,e[l]=-1,t&=~u}}function bo(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-Qe(t),l=1<<r;l&n|e[r]&n&&(e[r]|=n),t&=~l}}function Ds(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function pa(e,n){switch(e){case"focusin":case"focusout":mn=null;break;case"dragenter":case"dragleave":yn=null;break;case"mouseover":case"mouseout":gn=null;break;case"pointerover":case"pointerout":ar.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":sr.delete(n.pointerId)}}function Ut(e,n,t,r,l,u){if(e===null||e.nativeEvent!==u)return e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:u,targetContainers:[l]},n!==null&&(n=_r(n),n!==null&&ei(n)),e;return e.eventSystemFlags|=r,n=e.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),e}function Lp(e,n,t,r,l){switch(n){case"focusin":return mn=Ut(mn,e,n,t,r,l),!0;case"dragenter":return yn=Ut(yn,e,n,t,r,l),!0;case"mouseover":return gn=Ut(gn,e,n,t,r,l),!0;case"pointerover":var u=l.pointerId;return ar.set(u,Ut(ar.get(u)||null,e,n,t,r,l)),!0;case"gotpointercapture":return u=l.pointerId,sr.set(u,Ut(sr.get(u)||null,e,n,t,r,l)),!0}return!1}function Vs(e){var n=In(e.target);if(n!==null){var t=Yn(n);if(t!==null){if(n=t.tag,n===13){if(n=Ps(t),n!==null){e.blockedOn=n,Us(e.priority,function(){Os(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function dl(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=ho(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);ao=r,t.target.dispatchEvent(r),ao=null}else return n=_r(t),n!==null&&ei(n),e.blockedOn=t,!1;n.shift()}return!0}function va(e,n,t){dl(e)&&t.delete(n)}function Dp(){vo=!1,mn!==null&&dl(mn)&&(mn=null),yn!==null&&dl(yn)&&(yn=null),gn!==null&&dl(gn)&&(gn=null),ar.forEach(va),sr.forEach(va)}function Vt(e,n){e.blockedOn===n&&(e.blockedOn=null,vo||(vo=!0,W.unstable_scheduleCallback(W.unstable_NormalPriority,Dp)))}function fr(e){function n(l){return Vt(l,e)}if(0<tl.length){Vt(tl[0],e);for(var t=1;t<tl.length;t++){var r=tl[t];r.blockedOn===e&&(r.blockedOn=null)}}mn!==null&&Vt(mn,e),yn!==null&&Vt(yn,e),gn!==null&&Vt(gn,e),ar.forEach(n),sr.forEach(n);for(t=0;t<dn.length;t++)r=dn[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<dn.length&&(t=dn[0],t.blockedOn===null);)Vs(t),t.blockedOn===null&&dn.shift()}function Mp(e,n,t,r){var l=O,u=pt.transition;pt.transition=null;try{O=1,ni(e,n,t,r)}finally{O=l,pt.transition=u}}function Op(e,n,t,r){var l=O,u=pt.transition;pt.transition=null;try{O=4,ni(e,n,t,r)}finally{O=l,pt.transition=u}}function ni(e,n,t,r){if(Tl){var l=ho(e,n,t,r);if(l===null)Bu(e,n,r,Rl,t),pa(e,r);else if(Lp(l,e,n,t,r))r.stopPropagation();else if(pa(e,r),n&4&&-1<Fp.indexOf(e)){for(;l!==null;){var u=_r(l);if(u!==null&&Ms(u),u=ho(e,n,t,r),u===null&&Bu(e,n,r,Rl,t),u===l)break;l=u}l!==null&&r.stopPropagation()}else Bu(e,n,r,null,t)}}function ho(e,n,t,r){if(Rl=null,e=qo(r),e=In(e),e!==null)if(n=Yn(e),n===null)e=null;else if(t=n.tag,t===13){if(e=Ps(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return Rl=e,null}function $s(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(kp()){case jo:return 1;case Rs:return 4;case Nl:case Ep:return 16;case Fs:return 536870912;default:return 16}default:return 16}}function Bs(){if(pl)return pl;var e,n=ti,t=n.length,r,l="value"in vn?vn.value:vn.textContent,u=l.length;for(e=0;e<t&&n[e]===l[e];e++);var o=t-e;for(r=1;r<=o&&n[t-r]===l[u-r];r++);return pl=l.slice(e,1<r?1-r:void 0)}function vl(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function rl(){return!0}function ha(){return!1}function Pe(e){function n(t,r,l,u,o){this._reactName=t,this._targetInst=l,this.type=r,this.nativeEvent=u,this.target=o,this.currentTarget=null;for(var i in e)e.hasOwnProperty(i)&&(t=e[i],this[i]=t?t(u):u[i]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?rl:ha,this.isPropagationStopped=ha,this}return Y(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!=="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=rl)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!=="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=rl)},persist:function(){},isPersistent:rl}),n}function Xp(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=Yp[e])?!!n[e]:!1}function li(){return Xp}function xs(e,n){switch(e){case"keyup":return r0.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Ws(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function u0(e,n){switch(e){case"compositionend":return Ws(n);case"keypress":if(n.which!==32)return null;return wa=!0,Sa;case"textInput":return e=n.data,e===Sa&&wa?null:e;default:return null}}function o0(e,n){if(et)return e==="compositionend"||!ui&&xs(e,n)?(e=Bs(),pl=ti=vn=null,et=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Qs&&n.locale!=="ko"?null:n.data;default:return null}}function ka(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!i0[e.type]:n==="textarea"?!0:!1}function As(e,n,t,r){ws(r),n=Fl(n,"onChange"),0<n.length&&(t=new ri("onChange","change",null,t,r),e.push({event:t,listeners:n}))}function a0(e){ef(e,0)}function Gl(e){var n=rt(e);if(ps(n))return e}function s0(e,n){if(e==="change")return n}function Ea(){bt&&(bt.detachEvent("onpropertychange",Ks),cr=bt=null)}function Ks(e){if(e.propertyName==="value"&&Gl(cr)){var n=[];As(n,cr,e,qo(e)),_s(a0,n)}}function f0(e,n,t){e==="focusin"?(Ea(),bt=n,cr=t,bt.attachEvent("onpropertychange",Ks)):e==="focusout"&&Ea()}function c0(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Gl(cr)}function d0(e,n){if(e==="click")return Gl(n)}function p0(e,n){if(e==="input"||e==="change")return Gl(n)}function v0(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}function dr(e,n){if(We(e,n))return!0;if(typeof e!=="object"||e===null||typeof n!=="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var l=t[r];if(!Ju.call(n,l)||!We(e[l],n[l]))return!1}return!0}function Ca(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function _a(e,n){var t=Ca(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=Ca(t)}}function Ys(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?Ys(e,n.parentNode):("contains"in e)?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function Xs(){for(var e=window,n=Cl();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href==="string"}catch(r){t=!1}if(t)e=n.contentWindow;else break;n=Cl(e.document)}return n}function oi(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function h0(e){var n=Xs(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&Ys(t.ownerDocument.documentElement,t)){if(r!==null&&oi(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var l=t.textContent.length,u=Math.min(r.start,l);r=r.end===void 0?u:Math.min(r.end,l),!e.extend&&u>r&&(l=r,r=u,u=l),l=_a(t,u);var o=_a(t,r);l&&o&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==o.node||e.focusOffset!==o.offset)&&(n=n.createRange(),n.setStart(l.node,l.offset),e.removeAllRanges(),u>r?(e.addRange(n),e.extend(o.node,o.offset)):(n.setEnd(o.node,o.offset),e.addRange(n)))}}n=[];for(e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof t.focus==="function"&&t.focus();for(t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function Pa(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;yo||nt==null||nt!==Cl(r)||(r=nt,("selectionStart"in r)&&oi(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),er&&dr(er,r)||(er=r,r=Fl(mo,"onSelect"),0<r.length&&(n=new ri("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=nt)))}function ll(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}function Jl(e){if(Vu[e])return Vu[e];if(!tt[e])return e;var n=tt[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in Zs)return Vu[e]=n[t];return e}function Nn(e,n){bs.set(e,n),Kn(n,[e])}function za(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,yp(r,n,void 0,e),e.currentTarget=null}function ef(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],l=r.event;r=r.listeners;e:{var u=void 0;if(n)for(var o=r.length-1;0<=o;o--){var i=r[o],a=i.instance,f=i.currentTarget;if(i=i.listener,a!==u&&l.isPropagationStopped())break e;za(l,i,f),u=a}else for(o=0;o<r.length;o++){if(i=r[o],a=i.instance,f=i.currentTarget,i=i.listener,a!==u&&l.isPropagationStopped())break e;za(l,i,f),u=a}}}if(Pl)throw e=co,Pl=!1,co=null,e}function V(e,n){var t=n[_o];t===void 0&&(t=n[_o]=new Set);var r=e+"__bubble";t.has(r)||(nf(n,e,2,!1),t.add(r))}function $u(e,n,t){var r=0;n&&(r|=4),nf(t,e,r,n)}function pr(e){if(!e[ul]){e[ul]=!0,as.forEach(function(t){t!=="selectionchange"&&(y0.has(t)||$u(t,!1,e),$u(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[ul]||(n[ul]=!0,$u("selectionchange",!1,n))}}function nf(e,n,t,r){switch($s(n)){case 1:var l=Mp;break;case 4:l=Op;break;default:l=ni}t=l.bind(null,n,t,e),l=void 0,!fo||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(n,t,{capture:!0,passive:l}):e.addEventListener(n,t,!0):l!==void 0?e.addEventListener(n,t,{passive:l}):e.addEventListener(n,t,!1)}function Bu(e,n,t,r,l){var u=r;if((n&1)===0&&(n&2)===0&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var i=r.stateNode.containerInfo;if(i===l||i.nodeType===8&&i.parentNode===l)break;if(o===4)for(o=r.return;o!==null;){var a=o.tag;if(a===3||a===4){if(a=o.stateNode.containerInfo,a===l||a.nodeType===8&&a.parentNode===l)return}o=o.return}for(;i!==null;){if(o=In(i),o===null)return;if(a=o.tag,a===5||a===6){r=u=o;continue e}i=i.parentNode}}r=r.return}_s(function(){var f=u,p=qo(t),v=[];e:{var h=bs.get(e);if(h!==void 0){var k=ri,C=e;switch(e){case"keypress":if(vl(t)===0)break e;case"keydown":case"keyup":k=Gp;break;case"focusin":C="focus",k=Uu;break;case"focusout":C="blur",k=Uu;break;case"beforeblur":case"afterblur":k=Uu;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":k=ma;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":k=Vp;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":k=jp;break;case Gs:case Js:case qs:k=Qp;break;case js:k=e0;break;case"scroll":k=Ip;break;case"wheel":k=t0;break;case"copy":case"cut":case"paste":k=Wp;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":k=ga}var E=(n&4)!==0,L=!E&&e==="scroll",c=E?h!==null?h+"Capture":null:h;E=[];for(var s=f,d;s!==null;){d=s;var y=d.stateNode;if(d.tag===5&&y!==null&&(d=y,c!==null&&(y=ir(s,c),y!=null&&E.push(vr(s,y,d)))),L)break;s=s.return}0<E.length&&(h=new k(h,C,null,t,p),v.push({event:h,listeners:E}))}}if((n&7)===0){e:{if(h=e==="mouseover"||e==="pointerover",k=e==="mouseout"||e==="pointerout",h&&t!==ao&&(C=t.relatedTarget||t.fromElement)&&(In(C)||C[tn]))break e;if(k||h){if(h=p.window===p?p:(h=p.ownerDocument)?h.defaultView||h.parentWindow:window,k){if(C=t.relatedTarget||t.toElement,k=f,C=C?In(C):null,C!==null&&(L=Yn(C),C!==L||C.tag!==5&&C.tag!==6))C=null}else k=null,C=f;if(k!==C){if(E=ma,y="onMouseLeave",c="onMouseEnter",s="mouse",e==="pointerout"||e==="pointerover")E=ga,y="onPointerLeave",c="onPointerEnter",s="pointer";if(L=k==null?h:rt(k),d=C==null?h:rt(C),h=new E(y,s+"leave",k,t,p),h.target=L,h.relatedTarget=d,y=null,In(p)===f&&(E=new E(c,s+"enter",C,t,p),E.target=d,E.relatedTarget=L,y=E),L=y,k&&C)n:{E=k,c=C,s=0;for(d=E;d;d=Jn(d))s++;d=0;for(y=c;y;y=Jn(y))d++;for(;0<s-d;)E=Jn(E),s--;for(;0<d-s;)c=Jn(c),d--;for(;s--;){if(E===c||c!==null&&E===c.alternate)break n;E=Jn(E),c=Jn(c)}E=null}else E=null;k!==null&&Ta(v,h,k,E,!1),C!==null&&L!==null&&Ta(v,L,C,E,!0)}}}e:{if(h=f?rt(f):window,k=h.nodeName&&h.nodeName.toLowerCase(),k==="select"||k==="input"&&h.type==="file")var P=s0;else if(ka(h))if(Hs)P=p0;else{P=c0;var z=f0}else(k=h.nodeName)&&k.toLowerCase()==="input"&&(h.type==="checkbox"||h.type==="radio")&&(P=d0);if(P&&(P=P(e,f))){As(v,P,t,p);break e}z&&z(e,h,f),e==="focusout"&&(z=h._wrapperState)&&z.controlled&&h.type==="number"&&ro(h,"number",h.value)}switch(z=f?rt(f):window,e){case"focusin":if(ka(z)||z.contentEditable==="true")nt=z,mo=f,er=null;break;case"focusout":er=mo=nt=null;break;case"mousedown":yo=!0;break;case"contextmenu":case"mouseup":case"dragend":yo=!1,Pa(v,t,p);break;case"selectionchange":if(m0)break;case"keydown":case"keyup":Pa(v,t,p)}var N;if(ui)e:{switch(e){case"compositionstart":var R="onCompositionStart";break e;case"compositionend":R="onCompositionEnd";break e;case"compositionupdate":R="onCompositionUpdate";break e}R=void 0}else et?xs(e,t)&&(R="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(R="onCompositionStart");if(R&&(Qs&&t.locale!=="ko"&&(et||R!=="onCompositionStart"?R==="onCompositionEnd"&&et&&(N=Bs()):(vn=p,ti=("value"in vn)?vn.value:vn.textContent,et=!0)),z=Fl(f,R),0<z.length&&(R=new ya(R,e,null,t,p),v.push({event:R,listeners:z}),N?R.data=N:(N=Ws(t),N!==null&&(R.data=N)))),N=l0?u0(e,t):o0(e,t))f=Fl(f,"onBeforeInput"),0<f.length&&(p=new ya("onBeforeInput","beforeinput",null,t,p),v.push({event:p,listeners:f}),p.data=N)}ef(v,n)})}function vr(e,n,t){return{instance:e,listener:n,currentTarget:t}}function Fl(e,n){for(var t=n+"Capture",r=[];e!==null;){var l=e,u=l.stateNode;l.tag===5&&u!==null&&(l=u,u=ir(e,t),u!=null&&r.unshift(vr(e,u,l)),u=ir(e,n),u!=null&&r.push(vr(e,u,l))),e=e.return}return r}function Jn(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function Ta(e,n,t,r,l){for(var u=n._reactName,o=[];t!==null&&t!==r;){var i=t,a=i.alternate,f=i.stateNode;if(a!==null&&a===r)break;i.tag===5&&f!==null&&(i=f,l?(a=ir(t,u),a!=null&&o.unshift(vr(t,a,i))):l||(a=ir(t,u),a!=null&&o.push(vr(t,a,i)))),t=t.return}o.length!==0&&e.push({event:n,listeners:o})}function Ra(e){return(typeof e==="string"?e:""+e).replace(g0,`
`).replace(S0,"")}function ol(e,n,t){if(n=Ra(n),Ra(e)!==n&&t)throw Error(g(425))}function Ll(){}function Eo(e,n){return e==="textarea"||e==="noscript"||typeof n.children==="string"||typeof n.children==="number"||typeof n.dangerouslySetInnerHTML==="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}function E0(e){setTimeout(function(){throw e})}function Qu(e,n){var t=n,r=0;do{var l=t.nextSibling;if(e.removeChild(t),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(r===0){e.removeChild(l),fr(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=l}while(t);fr(n)}function Sn(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function La(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}function In(e){var n=e[Ye];if(n)return n;for(var t=e.parentNode;t;){if(n=t[tn]||t[Ye]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=La(e);e!==null;){if(t=e[Ye])return t;e=La(e)}return n}e=t,t=e.parentNode}return null}function _r(e){return e=e[Ye]||e[tn],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function rt(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(g(33))}function ql(e){return e[hr]||null}function zn(e){return{current:e}}function $(e){0>lt||(e.current=Po[lt],Po[lt]=null,lt--)}function U(e,n){lt++,Po[lt]=e.current,e.current=n}function yt(e,n){var t=e.type.contextTypes;if(!t)return Pn;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var l={},u;for(u in t)l[u]=n[u];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=l),l}function we(e){return e=e.childContextTypes,e!==null&&e!==void 0}function Dl(){$(Se),$(de)}function Da(e,n,t){if(de.current!==Pn)throw Error(g(168));U(de,n),U(Se,t)}function tf(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!=="function")return t;r=r.getChildContext();for(var l in r)if(!(l in n))throw Error(g(108,fp(e)||"Unknown",l));return Y({},t,r)}function Ml(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||Pn,Qn=de.current,U(de,e),U(Se,Se.current),!0}function Ma(e,n,t){var r=e.stateNode;if(!r)throw Error(g(169));t?(e=tf(e,n,Qn),r.__reactInternalMemoizedMergedChildContext=e,$(Se),$(de),U(de,e)):$(Se),U(Se,t)}function rf(e){qe===null?qe=[e]:qe.push(e)}function P0(e){jl=!0,rf(e)}function Tn(){if(!xu&&qe!==null){xu=!0;var e=0,n=O;try{var t=qe;for(O=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}qe=null,jl=!1}catch(l){throw qe!==null&&(qe=qe.slice(e+1)),Ts(jo,Tn),l}finally{O=n,xu=!1}}return null}function Mn(e,n){ut[ot++]=Il,ut[ot++]=Ol,Ol=e,Il=n}function lf(e,n,t){Te[Re++]=je,Te[Re++]=be,Te[Re++]=xn,xn=e;var r=je;e=be;var l=32-Qe(r)-1;r&=~(1<<l),t+=1;var u=32-Qe(n)+l;if(30<u){var o=l-l%5;u=(r&(1<<o)-1).toString(32),r>>=o,l-=o,je=1<<32-Qe(n)+l|t<<l|r,be=u+e}else je=1<<u|t<<l|r,be=e}function ii(e){e.return!==null&&(Mn(e,1),lf(e,1,0))}function ai(e){for(;e===Ol;)Ol=ut[--ot],ut[ot]=null,Il=ut[--ot],ut[ot]=null;for(;e===xn;)xn=Te[--Re],Te[Re]=null,be=Te[--Re],Te[Re]=null,je=Te[--Re],Te[Re]=null}function uf(e,n){var t=Fe(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function Oa(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,_e=e,Ce=Sn(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,_e=e,Ce=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=xn!==null?{id:je,overflow:be}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=Fe(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,_e=e,Ce=null,!0):!1;default:return!1}}function No(e){return(e.mode&1)!==0&&(e.flags&128)===0}function zo(e){if(x){var n=Ce;if(n){var t=n;if(!Oa(e,n)){if(No(e))throw Error(g(418));n=Sn(t.nextSibling);var r=_e;n&&Oa(e,n)?uf(r,t):(e.flags=e.flags&-4097|2,x=!1,_e=e)}}else{if(No(e))throw Error(g(418));e.flags=e.flags&-4097|2,x=!1,_e=e}}}function Ia(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;_e=e}function il(e){if(e!==_e)return!1;if(!x)return Ia(e),x=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!Eo(e.type,e.memoizedProps)),n&&(n=Ce)){if(No(e))throw of(),Error(g(418));for(;n;)uf(e,n),n=Sn(n.nextSibling)}if(Ia(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(g(317));e:{e=e.nextSibling;for(n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){Ce=Sn(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}Ce=null}}else Ce=_e?Sn(e.stateNode.nextSibling):null;return!0}function of(){for(var e=Ce;e;)e=Sn(e.nextSibling)}function gt(){Ce=_e=null,x=!1}function si(e){Be===null?Be=[e]:Be.push(e)}function Bt(e,n,t){if(e=t.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(g(309));var r=t.stateNode}if(!r)throw Error(g(147,e));var l=r,u=""+e;if(n!==null&&n.ref!==null&&typeof n.ref==="function"&&n.ref._stringRef===u)return n.ref;return n=function(o){var i=l.refs;o===null?delete i[u]:i[u]=o},n._stringRef=u,n}if(typeof e!=="string")throw Error(g(284));if(!t._owner)throw Error(g(290,e))}return e}function al(e,n){throw e=Object.prototype.toString.call(n),Error(g(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function Ua(e){var n=e._init;return n(e._payload)}function af(e){function n(c,s){if(e){var d=c.deletions;d===null?(c.deletions=[s],c.flags|=16):d.push(s)}}function t(c,s){if(!e)return null;for(;s!==null;)n(c,s),s=s.sibling;return null}function r(c,s){for(c=new Map;s!==null;)s.key!==null?c.set(s.key,s):c.set(s.index,s),s=s.sibling;return c}function l(c,s){return c=Cn(c,s),c.index=0,c.sibling=null,c}function u(c,s,d){if(c.index=d,!e)return c.flags|=1048576,s;if(d=c.alternate,d!==null)return d=d.index,d<s?(c.flags|=2,s):d;return c.flags|=2,s}function o(c){return e&&c.alternate===null&&(c.flags|=2),c}function i(c,s,d,y){if(s===null||s.tag!==6)return s=Zu(d,c.mode,y),s.return=c,s;return s=l(s,d),s.return=c,s}function a(c,s,d,y){var P=d.type;if(P===bn)return p(c,s,d.props.children,y,d.key);if(s!==null&&(s.elementType===P||typeof P==="object"&&P!==null&&P.$$typeof===fn&&Ua(P)===s.type))return y=l(s,d.props),y.ref=Bt(c,s,d),y.return=c,y;return y=El(d.type,d.key,d.props,null,c.mode,y),y.ref=Bt(c,s,d),y.return=c,y}function f(c,s,d,y){if(s===null||s.tag!==4||s.stateNode.containerInfo!==d.containerInfo||s.stateNode.implementation!==d.implementation)return s=Gu(d,c.mode,y),s.return=c,s;return s=l(s,d.children||[]),s.return=c,s}function p(c,s,d,y,P){if(s===null||s.tag!==7)return s=Bn(d,c.mode,y,P),s.return=c,s;return s=l(s,d),s.return=c,s}function v(c,s,d){if(typeof s==="string"&&s!==""||typeof s==="number")return s=Zu(""+s,c.mode,d),s.return=c,s;if(typeof s==="object"&&s!==null){switch(s.$$typeof){case qr:return d=El(s.type,s.key,s.props,null,c.mode,d),d.ref=Bt(c,null,s),d.return=c,d;case jn:return s=Gu(s,c.mode,d),s.return=c,s;case fn:var y=s._init;return v(c,y(s._payload),d)}if(At(s)||It(s))return s=Bn(s,c.mode,d,null),s.return=c,s;al(c,s)}return null}function h(c,s,d,y){var P=s!==null?s.key:null;if(typeof d==="string"&&d!==""||typeof d==="number")return P!==null?null:i(c,s,""+d,y);if(typeof d==="object"&&d!==null){switch(d.$$typeof){case qr:return d.key===P?a(c,s,d,y):null;case jn:return d.key===P?f(c,s,d,y):null;case fn:return P=d._init,h(c,s,P(d._payload),y)}if(At(d)||It(d))return P!==null?null:p(c,s,d,y,null);al(c,d)}return null}function k(c,s,d,y,P){if(typeof y==="string"&&y!==""||typeof y==="number")return c=c.get(d)||null,i(s,c,""+y,P);if(typeof y==="object"&&y!==null){switch(y.$$typeof){case qr:return c=c.get(y.key===null?d:y.key)||null,a(s,c,y,P);case jn:return c=c.get(y.key===null?d:y.key)||null,f(s,c,y,P);case fn:var z=y._init;return k(c,s,d,z(y._payload),P)}if(At(y)||It(y))return c=c.get(d)||null,p(s,c,y,P,null);al(s,y)}return null}function C(c,s,d,y){for(var P=null,z=null,N=s,R=s=0,Z=null;N!==null&&R<d.length;R++){N.index>R?(Z=N,N=null):Z=N.sibling;var F=h(c,N,d[R],y);if(F===null){N===null&&(N=Z);break}e&&N&&F.alternate===null&&n(c,N),s=u(F,s,R),z===null?P=F:z.sibling=F,z=F,N=Z}if(R===d.length)return t(c,N),x&&Mn(c,R),P;if(N===null){for(;R<d.length;R++)N=v(c,d[R],y),N!==null&&(s=u(N,s,R),z===null?P=N:z.sibling=N,z=N);return x&&Mn(c,R),P}for(N=r(c,N);R<d.length;R++)Z=k(N,c,R,d[R],y),Z!==null&&(e&&Z.alternate!==null&&N.delete(Z.key===null?R:Z.key),s=u(Z,s,R),z===null?P=Z:z.sibling=Z,z=Z);return e&&N.forEach(function(Oe){return n(c,Oe)}),x&&Mn(c,R),P}function E(c,s,d,y){var P=It(d);if(typeof P!=="function")throw Error(g(150));if(d=P.call(d),d==null)throw Error(g(151));for(var z=P=null,N=s,R=s=0,Z=null,F=d.next();N!==null&&!F.done;R++,F=d.next()){N.index>R?(Z=N,N=null):Z=N.sibling;var Oe=h(c,N,F.value,y);if(Oe===null){N===null&&(N=Z);break}e&&N&&Oe.alternate===null&&n(c,N),s=u(Oe,s,R),z===null?P=Oe:z.sibling=Oe,z=Oe,N=Z}if(F.done)return t(c,N),x&&Mn(c,R),P;if(N===null){for(;!F.done;R++,F=d.next())F=v(c,F.value,y),F!==null&&(s=u(F,s,R),z===null?P=F:z.sibling=F,z=F);return x&&Mn(c,R),P}for(N=r(c,N);!F.done;R++,F=d.next())F=k(N,c,R,F.value,y),F!==null&&(e&&F.alternate!==null&&N.delete(F.key===null?R:F.key),s=u(F,s,R),z===null?P=F:z.sibling=F,z=F);return e&&N.forEach(function(du){return n(c,du)}),x&&Mn(c,R),P}function L(c,s,d,y){if(typeof d==="object"&&d!==null&&d.type===bn&&d.key===null&&(d=d.props.children),typeof d==="object"&&d!==null){switch(d.$$typeof){case qr:e:{for(var P=d.key,z=s;z!==null;){if(z.key===P){if(P=d.type,P===bn){if(z.tag===7){t(c,z.sibling),s=l(z,d.props.children),s.return=c,c=s;break e}}else if(z.elementType===P||typeof P==="object"&&P!==null&&P.$$typeof===fn&&Ua(P)===z.type){t(c,z.sibling),s=l(z,d.props),s.ref=Bt(c,z,d),s.return=c,c=s;break e}t(c,z);break}else n(c,z);z=z.sibling}d.type===bn?(s=Bn(d.props.children,c.mode,y,d.key),s.return=c,c=s):(y=El(d.type,d.key,d.props,null,c.mode,y),y.ref=Bt(c,s,d),y.return=c,c=y)}return o(c);case jn:e:{for(z=d.key;s!==null;){if(s.key===z)if(s.tag===4&&s.stateNode.containerInfo===d.containerInfo&&s.stateNode.implementation===d.implementation){t(c,s.sibling),s=l(s,d.children||[]),s.return=c,c=s;break e}else{t(c,s);break}else n(c,s);s=s.sibling}s=Gu(d,c.mode,y),s.return=c,c=s}return o(c);case fn:return z=d._init,L(c,s,z(d._payload),y)}if(At(d))return C(c,s,d,y);if(It(d))return E(c,s,d,y);al(c,d)}return typeof d==="string"&&d!==""||typeof d==="number"?(d=""+d,s!==null&&s.tag===6?(t(c,s.sibling),s=l(s,d),s.return=c,c=s):(t(c,s),s=Zu(d,c.mode,y),s.return=c,c=s),o(c)):t(c,s)}return L}function ci(){fi=it=Vl=null}function di(e){var n=Ul.current;$(Ul),e._currentValue=n}function To(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function vt(e,n){Vl=e,fi=it=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&n)!==0&&(ge=!0),e.firstContext=null)}function De(e){var n=e._currentValue;if(fi!==e)if(e={context:e,memoizedValue:n,next:null},it===null){if(Vl===null)throw Error(g(308));it=e,Vl.dependencies={lanes:0,firstContext:e}}else it=it.next=e;return n}function pi(e){Un===null?Un=[e]:Un.push(e)}function ff(e,n,t,r){var l=n.interleaved;return l===null?(t.next=t,pi(n)):(t.next=l.next,l.next=t),n.interleaved=t,rn(e,r)}function rn(e,n){e.lanes|=n;var t=e.alternate;t!==null&&(t.lanes|=n),t=e;for(e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}function vi(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function cf(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function en(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function wn(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(D&2)!==0){var l=r.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),r.pending=n,rn(e,t)}return l=r.interleaved,l===null?(n.next=n,pi(r)):(n.next=l.next,l.next=n),r.interleaved=n,rn(e,t)}function ml(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,bo(e,t)}}function Va(e,n){var{updateQueue:t,alternate:r}=e;if(r!==null&&(r=r.updateQueue,t===r)){var l=null,u=null;if(t=t.firstBaseUpdate,t!==null){do{var o={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};u===null?l=u=o:u=u.next=o,t=t.next}while(t!==null);u===null?l=u=n:u=u.next=n}else l=u=n;t={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:u,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function $l(e,n,t,r){var l=e.updateQueue;cn=!1;var{firstBaseUpdate:u,lastBaseUpdate:o}=l,i=l.shared.pending;if(i!==null){l.shared.pending=null;var a=i,f=a.next;a.next=null,o===null?u=f:o.next=f,o=a;var p=e.alternate;p!==null&&(p=p.updateQueue,i=p.lastBaseUpdate,i!==o&&(i===null?p.firstBaseUpdate=f:i.next=f,p.lastBaseUpdate=a))}if(u!==null){var v=l.baseState;o=0,p=f=a=null,i=u;do{var{lane:h,eventTime:k}=i;if((r&h)===h){p!==null&&(p=p.next={eventTime:k,lane:0,tag:i.tag,payload:i.payload,callback:i.callback,next:null});e:{var C=e,E=i;switch(h=n,k=t,E.tag){case 1:if(C=E.payload,typeof C==="function"){v=C.call(k,v,h);break e}v=C;break e;case 3:C.flags=C.flags&-65537|128;case 0:if(C=E.payload,h=typeof C==="function"?C.call(k,v,h):C,h===null||h===void 0)break e;v=Y({},v,h);break e;case 2:cn=!0}}i.callback!==null&&i.lane!==0&&(e.flags|=64,h=l.effects,h===null?l.effects=[i]:h.push(i))}else k={eventTime:k,lane:h,tag:i.tag,payload:i.payload,callback:i.callback,next:null},p===null?(f=p=k,a=v):p=p.next=k,o|=h;if(i=i.next,i===null)if(i=l.shared.pending,i===null)break;else h=i,i=h.next,h.next=null,l.lastBaseUpdate=h,l.shared.pending=null}while(1);if(p===null&&(a=v),l.baseState=a,l.firstBaseUpdate=f,l.lastBaseUpdate=p,n=l.shared.interleaved,n!==null){l=n;do o|=l.lane,l=l.next;while(l!==n)}else u===null&&(l.shared.lanes=0);An|=o,e.lanes=o,e.memoizedState=v}}function $a(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],l=r.callback;if(l!==null){if(r.callback=null,r=t,typeof l!=="function")throw Error(g(191,l));l.call(r)}}}function Vn(e){if(e===Pr)throw Error(g(174));return e}function hi(e,n){switch(U(yr,n),U(mr,e),U(Ze,Pr),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:uo(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=uo(n,e)}$(Ze),U(Ze,n)}function wt(){$(Ze),$(mr),$(yr)}function df(e){Vn(yr.current);var n=Vn(Ze.current),t=uo(n,e.type);n!==t&&(U(mr,e),U(Ze,t))}function mi(e){mr.current===e&&($(Ze),$(mr))}function Bl(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}function yi(){for(var e=0;e<Wu.length;e++)Wu[e]._workInProgressVersionPrimary=null;Wu.length=0}function se(){throw Error(g(321))}function gi(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!We(e[t],n[t]))return!1;return!0}function Si(e,n,t,r,l,u){if(Wn=u,K=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,yl.current=e===null||e.memoizedState===null?L0:D0,e=t(r,l),nr){u=0;do{if(nr=!1,gr=0,25<=u)throw Error(g(301));u+=1,ee=q=null,n.updateQueue=null,yl.current=M0,e=t(r,l)}while(nr)}if(yl.current=xl,n=q!==null&&q.next!==null,Wn=0,ee=q=K=null,Ql=!1,n)throw Error(g(300));return e}function wi(){var e=gr!==0;return gr=0,e}function Ke(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return ee===null?K.memoizedState=ee=e:ee=ee.next=e,ee}function Me(){if(q===null){var e=K.alternate;e=e!==null?e.memoizedState:null}else e=q.next;var n=ee===null?K.memoizedState:ee.next;if(n!==null)ee=n,q=e;else{if(e===null)throw Error(g(310));q=e,e={memoizedState:q.memoizedState,baseState:q.baseState,baseQueue:q.baseQueue,queue:q.queue,next:null},ee===null?K.memoizedState=ee=e:ee=ee.next=e}return ee}function Sr(e,n){return typeof n==="function"?n(e):n}function Hu(e){var n=Me(),t=n.queue;if(t===null)throw Error(g(311));t.lastRenderedReducer=e;var r=q,l=r.baseQueue,u=t.pending;if(u!==null){if(l!==null){var o=l.next;l.next=u.next,u.next=o}r.baseQueue=l=u,t.pending=null}if(l!==null){u=l.next,r=r.baseState;var i=o=null,a=null,f=u;do{var p=f.lane;if((Wn&p)===p)a!==null&&(a=a.next={lane:0,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null}),r=f.hasEagerState?f.eagerState:e(r,f.action);else{var v={lane:p,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null};a===null?(i=a=v,o=r):a=a.next=v,K.lanes|=p,An|=p}f=f.next}while(f!==null&&f!==u);a===null?o=r:a.next=i,We(r,n.memoizedState)||(ge=!0),n.memoizedState=r,n.baseState=o,n.baseQueue=a,t.lastRenderedState=r}if(e=t.interleaved,e!==null){l=e;do u=l.lane,K.lanes|=u,An|=u,l=l.next;while(l!==e)}else l===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function Ku(e){var n=Me(),t=n.queue;if(t===null)throw Error(g(311));t.lastRenderedReducer=e;var{dispatch:r,pending:l}=t,u=n.memoizedState;if(l!==null){t.pending=null;var o=l=l.next;do u=e(u,o.action),o=o.next;while(o!==l);We(u,n.memoizedState)||(ge=!0),n.memoizedState=u,n.baseQueue===null&&(n.baseState=u),t.lastRenderedState=u}return[u,r]}function pf(){}function vf(e,n){var t=K,r=Me(),l=n(),u=!We(r.memoizedState,l);if(u&&(r.memoizedState=l,ge=!0),r=r.queue,ki(yf.bind(null,t,r,e),[e]),r.getSnapshot!==n||u||ee!==null&&ee.memoizedState.tag&1){if(t.flags|=2048,wr(9,mf.bind(null,t,r,l,n),void 0,null),ne===null)throw Error(g(349));(Wn&30)!==0||hf(t,n,l)}return l}function hf(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=K.updateQueue,n===null?(n={lastEffect:null,stores:null},K.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function mf(e,n,t,r){n.value=t,n.getSnapshot=r,gf(n)&&Sf(e)}function yf(e,n,t){return t(function(){gf(n)&&Sf(e)})}function gf(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!We(e,t)}catch(r){return!0}}function Sf(e){var n=rn(e,1);n!==null&&xe(n,e,1,-1)}function Ba(e){var n=Ke();return typeof e==="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Sr,lastRenderedState:e},n.queue=e,e=e.dispatch=F0.bind(null,K,e),[n.memoizedState,e]}function wr(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=K.updateQueue,n===null?(n={lastEffect:null,stores:null},K.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function wf(){return Me().memoizedState}function gl(e,n,t,r){var l=Ke();K.flags|=e,l.memoizedState=wr(1|n,t,void 0,r===void 0?null:r)}function bl(e,n,t,r){var l=Me();r=r===void 0?null:r;var u=void 0;if(q!==null){var o=q.memoizedState;if(u=o.destroy,r!==null&&gi(r,o.deps)){l.memoizedState=wr(n,t,u,r);return}}K.flags|=e,l.memoizedState=wr(1|n,t,u,r)}function Qa(e,n){return gl(8390656,8,e,n)}function ki(e,n){return bl(2048,8,e,n)}function kf(e,n){return bl(4,2,e,n)}function Ef(e,n){return bl(4,4,e,n)}function Cf(e,n){if(typeof n==="function")return e=e(),n(e),function(){n(null)};if(n!==null&&n!==void 0)return e=e(),n.current=e,function(){n.current=null}}function _f(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,bl(4,4,Cf.bind(null,n,e),t)}function Ei(){}function Pf(e,n){var t=Me();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&gi(n,r[1]))return r[0];return t.memoizedState=[e,n],e}function Nf(e,n){var t=Me();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&gi(n,r[1]))return r[0];return e=e(),t.memoizedState=[e,n],e}function zf(e,n,t){if((Wn&21)===0)return e.baseState&&(e.baseState=!1,ge=!0),e.memoizedState=t;return We(t,n)||(t=Ls(),K.lanes|=t,An|=t,e.baseState=!0),n}function T0(e,n){var t=O;O=t!==0&&4>t?t:4,e(!0);var r=Au.transition;Au.transition={};try{e(!1),n()}finally{O=t,Au.transition=r}}function Tf(){return Me().memoizedState}function R0(e,n,t){var r=En(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},Rf(e))Ff(n,t);else if(t=ff(e,n,t,r),t!==null){var l=he();xe(t,e,r,l),Lf(t,n,r)}}function F0(e,n,t){var r=En(e),l={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(Rf(e))Ff(n,l);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=n.lastRenderedReducer,u!==null))try{var o=n.lastRenderedState,i=u(o,t);if(l.hasEagerState=!0,l.eagerState=i,We(i,o)){var a=n.interleaved;a===null?(l.next=l,pi(n)):(l.next=a.next,a.next=l),n.interleaved=l;return}}catch(f){}finally{}t=ff(e,n,l,r),t!==null&&(l=he(),xe(t,e,r,l),Lf(t,n,r))}}function Rf(e){var n=e.alternate;return e===K||n!==null&&n===K}function Ff(e,n){nr=Ql=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function Lf(e,n,t){if((t&4194240)!==0){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,bo(e,t)}}function Ve(e,n){if(e&&e.defaultProps){n=Y({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function Ro(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t===null||t===void 0?n:Y({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}function xa(e,n,t,r,l,u,o){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,u,o):n.prototype&&n.prototype.isPureReactComponent?!dr(t,r)||!dr(l,u):!0}function Df(e,n,t){var r=!1,l=Pn,u=n.contextType;return typeof u==="object"&&u!==null?u=De(u):(l=we(n)?Qn:de.current,r=n.contextTypes,u=(r=r!==null&&r!==void 0)?yt(e,l):Pn),n=new n(t,u),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=eu,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=u),n}function Wa(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps==="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps==="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&eu.enqueueReplaceState(n,n.state,null)}function Fo(e,n,t,r){var l=e.stateNode;l.props=t,l.state=e.memoizedState,l.refs={},vi(e);var u=n.contextType;typeof u==="object"&&u!==null?l.context=De(u):(u=we(n)?Qn:de.current,l.context=yt(e,u)),l.state=e.memoizedState,u=n.getDerivedStateFromProps,typeof u==="function"&&(Ro(e,n,u,t),l.state=e.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(n=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),n!==l.state&&eu.enqueueReplaceState(l,l.state,null),$l(e,t,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function kt(e,n){try{var t="",r=n;do t+=sp(r),r=r.return;while(r);var l=t}catch(u){l=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:n,stack:l,digest:null}}function Yu(e,n,t){return{value:e,source:null,stack:t!=null?t:null,digest:n!=null?n:null}}function Lo(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}function Mf(e,n,t){t=en(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){Al||(Al=!0,xo=r),Lo(e,n)},t}function Of(e,n,t){t=en(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=n.value;t.payload=function(){return r(l)},t.callback=function(){Lo(e,n)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch==="function"&&(t.callback=function(){Lo(e,n),typeof r!=="function"&&(kn===null?kn=new Set([this]):kn.add(this));var o=n.stack;this.componentDidCatch(n.value,{componentStack:o!==null?o:""})}),t}function Aa(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new O0;var l=new Set;r.set(n,l)}else l=r.get(n),l===void 0&&(l=new Set,r.set(n,l));l.has(t)||(l.add(t),e=Z0.bind(null,e,n,t),n.then(e,e))}function Ha(e){do{var n;if(n=e.tag===13)n=e.memoizedState,n=n!==null?n.dehydrated!==null?!0:!1:!0;if(n)return e;e=e.return}while(e!==null);return null}function Ka(e,n,t,r,l){if((e.mode&1)===0)return e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=en(-1,1),n.tag=2,wn(t,n,1))),t.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function ve(e,n,t,r){n.child=e===null?sf(n,null,t,r):St(n,e.child,t,r)}function Ya(e,n,t,r,l){t=t.render;var u=n.ref;if(vt(n,l),r=Si(e,n,t,r,u,l),t=wi(),e!==null&&!ge)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,ln(e,n,l);return x&&t&&ii(n),n.flags|=1,ve(e,n,r,l),n.child}function Xa(e,n,t,r,l){if(e===null){var u=t.type;if(typeof u==="function"&&!Fi(u)&&u.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0)return n.tag=15,n.type=u,If(e,n,u,r,l);return e=El(t.type,null,r,n,n.mode,l),e.ref=n.ref,e.return=n,n.child=e}if(u=e.child,(e.lanes&l)===0){var o=u.memoizedProps;if(t=t.compare,t=t!==null?t:dr,t(o,r)&&e.ref===n.ref)return ln(e,n,l)}return n.flags|=1,e=Cn(u,r),e.ref=n.ref,e.return=n,n.child=e}function If(e,n,t,r,l){if(e!==null){var u=e.memoizedProps;if(dr(u,r)&&e.ref===n.ref)if(ge=!1,n.pendingProps=r=u,(e.lanes&l)!==0)(e.flags&131072)!==0&&(ge=!0);else return n.lanes=e.lanes,ln(e,n,l)}return Do(e,n,t,r,l)}function Uf(e,n,t){var r=n.pendingProps,l=r.children,u=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((n.mode&1)===0)n.memoizedState={baseLanes:0,cachePool:null,transitions:null},U(st,Ee),Ee|=t;else{if((t&1073741824)===0)return e=u!==null?u.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,U(st,Ee),Ee|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=u!==null?u.baseLanes:t,U(st,Ee),Ee|=r}else u!==null?(r=u.baseLanes|t,n.memoizedState=null):r=t,U(st,Ee),Ee|=r;return ve(e,n,l,t),n.child}function Vf(e,n){var t=n.ref;if(e===null&&t!==null||e!==null&&e.ref!==t)n.flags|=512,n.flags|=2097152}function Do(e,n,t,r,l){var u=we(t)?Qn:de.current;if(u=yt(n,u),vt(n,l),t=Si(e,n,t,r,u,l),r=wi(),e!==null&&!ge)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,ln(e,n,l);return x&&r&&ii(n),n.flags|=1,ve(e,n,t,l),n.child}function Za(e,n,t,r,l){if(we(t)){var u=!0;Ml(n)}else u=!1;if(vt(n,l),n.stateNode===null)Sl(e,n),Df(n,t,r),Fo(n,t,r,l),r=!0;else if(e===null){var{stateNode:o,memoizedProps:i}=n;o.props=i;var a=o.context,f=t.contextType;typeof f==="object"&&f!==null?f=De(f):(f=we(t)?Qn:de.current,f=yt(n,f));var p=t.getDerivedStateFromProps,v=typeof p==="function"||typeof o.getSnapshotBeforeUpdate==="function";v||typeof o.UNSAFE_componentWillReceiveProps!=="function"&&typeof o.componentWillReceiveProps!=="function"||(i!==r||a!==f)&&Wa(n,o,r,f),cn=!1;var h=n.memoizedState;o.state=h,$l(n,r,o,l),a=n.memoizedState,i!==r||h!==a||Se.current||cn?(typeof p==="function"&&(Ro(n,t,p,r),a=n.memoizedState),(i=cn||xa(n,t,i,r,h,a,f))?(v||typeof o.UNSAFE_componentWillMount!=="function"&&typeof o.componentWillMount!=="function"||(typeof o.componentWillMount==="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount==="function"&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount==="function"&&(n.flags|=4194308)):(typeof o.componentDidMount==="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=a),o.props=r,o.state=a,o.context=f,r=i):(typeof o.componentDidMount==="function"&&(n.flags|=4194308),r=!1)}else{o=n.stateNode,cf(e,n),i=n.memoizedProps,f=n.type===n.elementType?i:Ve(n.type,i),o.props=f,v=n.pendingProps,h=o.context,a=t.contextType,typeof a==="object"&&a!==null?a=De(a):(a=we(t)?Qn:de.current,a=yt(n,a));var k=t.getDerivedStateFromProps;(p=typeof k==="function"||typeof o.getSnapshotBeforeUpdate==="function")||typeof o.UNSAFE_componentWillReceiveProps!=="function"&&typeof o.componentWillReceiveProps!=="function"||(i!==v||h!==a)&&Wa(n,o,r,a),cn=!1,h=n.memoizedState,o.state=h,$l(n,r,o,l);var C=n.memoizedState;i!==v||h!==C||Se.current||cn?(typeof k==="function"&&(Ro(n,t,k,r),C=n.memoizedState),(f=cn||xa(n,t,f,r,h,C,a)||!1)?(p||typeof o.UNSAFE_componentWillUpdate!=="function"&&typeof o.componentWillUpdate!=="function"||(typeof o.componentWillUpdate==="function"&&o.componentWillUpdate(r,C,a),typeof o.UNSAFE_componentWillUpdate==="function"&&o.UNSAFE_componentWillUpdate(r,C,a)),typeof o.componentDidUpdate==="function"&&(n.flags|=4),typeof o.getSnapshotBeforeUpdate==="function"&&(n.flags|=1024)):(typeof o.componentDidUpdate!=="function"||i===e.memoizedProps&&h===e.memoizedState||(n.flags|=4),typeof o.getSnapshotBeforeUpdate!=="function"||i===e.memoizedProps&&h===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=C),o.props=r,o.state=C,o.context=a,r=f):(typeof o.componentDidUpdate!=="function"||i===e.memoizedProps&&h===e.memoizedState||(n.flags|=4),typeof o.getSnapshotBeforeUpdate!=="function"||i===e.memoizedProps&&h===e.memoizedState||(n.flags|=1024),r=!1)}return Mo(e,n,t,r,u,l)}function Mo(e,n,t,r,l,u){Vf(e,n);var o=(n.flags&128)!==0;if(!r&&!o)return l&&Ma(n,t,!1),ln(e,n,u);r=n.stateNode,I0.current=n;var i=o&&typeof t.getDerivedStateFromError!=="function"?null:r.render();return n.flags|=1,e!==null&&o?(n.child=St(n,e.child,null,u),n.child=St(n,null,i,u)):ve(e,n,i,u),n.memoizedState=r.state,l&&Ma(n,t,!0),n.child}function $f(e){var n=e.stateNode;n.pendingContext?Da(e,n.pendingContext,n.pendingContext!==n.context):n.context&&Da(e,n.context,!1),hi(e,n.containerInfo)}function Ga(e,n,t,r,l){return gt(),si(l),n.flags|=256,ve(e,n,t,r),n.child}function Io(e){return{baseLanes:e,cachePool:null,transitions:null}}function Bf(e,n,t){var r=n.pendingProps,l=H.current,u=!1,o=(n.flags&128)!==0,i;if((i=o)||(i=e!==null&&e.memoizedState===null?!1:(l&2)!==0),i)u=!0,n.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(U(H,l&1),e===null){if(zo(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(n.mode&1)===0?n.lanes=1:e.data==="$!"?n.lanes=8:n.lanes=1073741824,null;return o=r.children,e=r.fallback,u?(r=n.mode,u=n.child,o={mode:"hidden",children:o},(r&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=o):u=ru(o,r,0,null),e=Bn(e,r,t,null),u.return=n,e.return=n,u.sibling=e,n.child=u,n.child.memoizedState=Io(t),n.memoizedState=Oo,e):Ci(n,o)}if(l=e.memoizedState,l!==null&&(i=l.dehydrated,i!==null))return U0(e,n,o,r,i,l,t);if(u){u=r.fallback,o=n.mode,l=e.child,i=l.sibling;var a={mode:"hidden",children:r.children};return(o&1)===0&&n.child!==l?(r=n.child,r.childLanes=0,r.pendingProps=a,n.deletions=null):(r=Cn(l,a),r.subtreeFlags=l.subtreeFlags&14680064),i!==null?u=Cn(i,u):(u=Bn(u,o,t,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,r=u,u=n.child,o=e.child.memoizedState,o=o===null?Io(t):{baseLanes:o.baseLanes|t,cachePool:null,transitions:o.transitions},u.memoizedState=o,u.childLanes=e.childLanes&~t,n.memoizedState=Oo,r}return u=e.child,e=u.sibling,r=Cn(u,{mode:"visible",children:r.children}),(n.mode&1)===0&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function Ci(e,n){return n=ru({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function sl(e,n,t,r){return r!==null&&si(r),St(n,e.child,null,t),e=Ci(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function U0(e,n,t,r,l,u,o){if(t){if(n.flags&256)return n.flags&=-257,r=Yu(Error(g(422))),sl(e,n,o,r);if(n.memoizedState!==null)return n.child=e.child,n.flags|=128,null;return u=r.fallback,l=n.mode,r=ru({mode:"visible",children:r.children},l,0,null),u=Bn(u,l,o,null),u.flags|=2,r.return=n,u.return=n,r.sibling=u,n.child=r,(n.mode&1)!==0&&St(n,e.child,null,o),n.child.memoizedState=Io(o),n.memoizedState=Oo,u}if((n.mode&1)===0)return sl(e,n,o,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var i=r.dgst;return r=i,u=Error(g(419)),r=Yu(u,r,void 0),sl(e,n,o,r)}if(i=(o&e.childLanes)!==0,ge||i){if(r=ne,r!==null){switch(o&-o){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|o))!==0?0:l,l!==0&&l!==u.retryLane&&(u.retryLane=l,rn(e,l),xe(r,e,l,-1))}return Ri(),r=Yu(Error(g(421))),sl(e,n,o,r)}if(l.data==="$?")return n.flags|=128,n.child=e.child,n=G0.bind(null,e),l._reactRetry=n,null;return e=u.treeContext,Ce=Sn(l.nextSibling),_e=n,x=!0,Be=null,e!==null&&(Te[Re++]=je,Te[Re++]=be,Te[Re++]=xn,je=e.id,be=e.overflow,xn=n),n=Ci(n,r.children),n.flags|=4096,n}function Ja(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),To(e.return,n,t)}function Xu(e,n,t,r,l){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:l}:(u.isBackwards=n,u.rendering=null,u.renderingStartTime=0,u.last=r,u.tail=t,u.tailMode=l)}function Qf(e,n,t){var r=n.pendingProps,l=r.revealOrder,u=r.tail;if(ve(e,n,r.children,t),r=H.current,(r&2)!==0)r=r&1|2,n.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Ja(e,t,n);else if(e.tag===19)Ja(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(U(H,r),(n.mode&1)===0)n.memoizedState=null;else switch(l){case"forwards":t=n.child;for(l=null;t!==null;)e=t.alternate,e!==null&&Bl(e)===null&&(l=t),t=t.sibling;t=l,t===null?(l=n.child,n.child=null):(l=t.sibling,t.sibling=null),Xu(n,!1,l,t,u);break;case"backwards":t=null,l=n.child;for(n.child=null;l!==null;){if(e=l.alternate,e!==null&&Bl(e)===null){n.child=l;break}e=l.sibling,l.sibling=t,t=l,l=e}Xu(n,!0,t,null,u);break;case"together":Xu(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function Sl(e,n){(n.mode&1)===0&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function ln(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),An|=n.lanes,(t&n.childLanes)===0)return null;if(e!==null&&n.child!==e.child)throw Error(g(153));if(n.child!==null){e=n.child,t=Cn(e,e.pendingProps),n.child=t;for(t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=Cn(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function V0(e,n,t){switch(n.tag){case 3:$f(n),gt();break;case 5:df(n);break;case 1:we(n.type)&&Ml(n);break;case 4:hi(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,l=n.memoizedProps.value;U(Ul,r._currentValue),r._currentValue=l;break;case 13:if(r=n.memoizedState,r!==null){if(r.dehydrated!==null)return U(H,H.current&1),n.flags|=128,null;if((t&n.child.childLanes)!==0)return Bf(e,n,t);return U(H,H.current&1),e=ln(e,n,t),e!==null?e.sibling:null}U(H,H.current&1);break;case 19:if(r=(t&n.childLanes)!==0,(e.flags&128)!==0){if(r)return Qf(e,n,t);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),U(H,H.current),r)break;else return null;case 22:case 23:return n.lanes=0,Uf(e,n,t)}return ln(e,n,t)}function Qt(e,n){if(!x)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function fe(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function $0(e,n,t){var r=n.pendingProps;switch(ai(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return fe(n),null;case 1:return we(n.type)&&Dl(),fe(n),null;case 3:if(r=n.stateNode,wt(),$(Se),$(de),yi(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)il(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,Be!==null&&(Ho(Be),Be=null));return Uo(e,n),fe(n),null;case 5:mi(n);var l=Vn(yr.current);if(t=n.type,e!==null&&n.stateNode!=null)Wf(e,n,t,r,l),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(g(166));return fe(n),null}if(e=Vn(Ze.current),il(n)){r=n.stateNode,t=n.type;var u=n.memoizedProps;switch(r[Ye]=n,r[hr]=u,e=(n.mode&1)!==0,t){case"dialog":V("cancel",r),V("close",r);break;case"iframe":case"object":case"embed":V("load",r);break;case"video":case"audio":for(l=0;l<Gt.length;l++)V(Gt[l],r);break;case"source":V("error",r);break;case"img":case"image":case"link":V("error",r),V("load",r);break;case"details":V("toggle",r);break;case"input":oa(r,u),V("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!u.multiple},V("invalid",r);break;case"textarea":aa(r,u),V("invalid",r)}oo(t,u),l=null;for(var o in u)if(u.hasOwnProperty(o)){var i=u[o];o==="children"?typeof i==="string"?r.textContent!==i&&(u.suppressHydrationWarning!==!0&&ol(r.textContent,i,e),l=["children",i]):typeof i==="number"&&r.textContent!==""+i&&(u.suppressHydrationWarning!==!0&&ol(r.textContent,i,e),l=["children",""+i]):ur.hasOwnProperty(o)&&i!=null&&o==="onScroll"&&V("scroll",r)}switch(t){case"input":jr(r),ia(r,u,!0);break;case"textarea":jr(r),sa(r);break;case"select":case"option":break;default:typeof u.onClick==="function"&&(r.onclick=Ll)}r=l,n.updateQueue=r,r!==null&&(n.flags|=4)}else{o=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=ms(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=o.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=o.createElement(t,{is:r.is}):(e=o.createElement(t),t==="select"&&(o=e,r.multiple?o.multiple=!0:r.size&&(o.size=r.size))):e=o.createElementNS(e,t),e[Ye]=n,e[hr]=r,xf(e,n,!1,!1),n.stateNode=e;e:{switch(o=io(t,r),t){case"dialog":V("cancel",e),V("close",e),l=r;break;case"iframe":case"object":case"embed":V("load",e),l=r;break;case"video":case"audio":for(l=0;l<Gt.length;l++)V(Gt[l],e);l=r;break;case"source":V("error",e),l=r;break;case"img":case"image":case"link":V("error",e),V("load",e),l=r;break;case"details":V("toggle",e),l=r;break;case"input":oa(e,r),l=no(e,r),V("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=Y({},r,{value:void 0}),V("invalid",e);break;case"textarea":aa(e,r),l=lo(e,r),V("invalid",e);break;default:l=r}oo(t,l),i=l;for(u in i)if(i.hasOwnProperty(u)){var a=i[u];u==="style"?Ss(e,a):u==="dangerouslySetInnerHTML"?(a=a?a.__html:void 0,a!=null&&ys(e,a)):u==="children"?typeof a==="string"?(t!=="textarea"||a!=="")&&or(e,a):typeof a==="number"&&or(e,""+a):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(ur.hasOwnProperty(u)?a!=null&&u==="onScroll"&&V("scroll",e):a!=null&&Xo(e,u,a,o))}switch(t){case"input":jr(e),ia(e,r,!1);break;case"textarea":jr(e),sa(e);break;case"option":r.value!=null&&e.setAttribute("value",""+_n(r.value));break;case"select":e.multiple=!!r.multiple,u=r.value,u!=null?ft(e,!!r.multiple,u,!1):r.defaultValue!=null&&ft(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=Ll)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return fe(n),null;case 6:if(e&&n.stateNode!=null)Af(e,n,e.memoizedProps,r);else{if(typeof r!=="string"&&n.stateNode===null)throw Error(g(166));if(t=Vn(yr.current),Vn(Ze.current),il(n)){if(r=n.stateNode,t=n.memoizedProps,r[Ye]=n,u=r.nodeValue!==t){if(e=_e,e!==null)switch(e.tag){case 3:ol(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&ol(r.nodeValue,t,(e.mode&1)!==0)}}u&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[Ye]=n,n.stateNode=r}return fe(n),null;case 13:if($(H),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(x&&Ce!==null&&(n.mode&1)!==0&&(n.flags&128)===0)of(),gt(),n.flags|=98560,u=!1;else if(u=il(n),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(g(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(g(317));u[Ye]=n}else gt(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;fe(n),u=!1}else Be!==null&&(Ho(Be),Be=null),u=!0;if(!u)return n.flags&65536?n:null}if((n.flags&128)!==0)return n.lanes=t,n;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,(n.mode&1)!==0&&(e===null||(H.current&1)!==0?j===0&&(j=3):Ri())),n.updateQueue!==null&&(n.flags|=4),fe(n),null;case 4:return wt(),Uo(e,n),e===null&&pr(n.stateNode.containerInfo),fe(n),null;case 10:return di(n.type._context),fe(n),null;case 17:return we(n.type)&&Dl(),fe(n),null;case 19:if($(H),u=n.memoizedState,u===null)return fe(n),null;if(r=(n.flags&128)!==0,o=u.rendering,o===null)if(r)Qt(u,!1);else{if(j!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(o=Bl(e),o!==null){n.flags|=128,Qt(u,!1),r=o.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t;for(t=n.child;t!==null;)u=t,e=r,u.flags&=14680066,o=u.alternate,o===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=o.childLanes,u.lanes=o.lanes,u.child=o.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=o.memoizedProps,u.memoizedState=o.memoizedState,u.updateQueue=o.updateQueue,u.type=o.type,e=o.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return U(H,H.current&1|2),n.child}e=e.sibling}u.tail!==null&&G()>Et&&(n.flags|=128,r=!0,Qt(u,!1),n.lanes=4194304)}else{if(!r)if(e=Bl(o),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),Qt(u,!0),u.tail===null&&u.tailMode==="hidden"&&!o.alternate&&!x)return fe(n),null}else 2*G()-u.renderingStartTime>Et&&t!==1073741824&&(n.flags|=128,r=!0,Qt(u,!1),n.lanes=4194304);u.isBackwards?(o.sibling=n.child,n.child=o):(t=u.last,t!==null?t.sibling=o:n.child=o,u.last=o)}if(u.tail!==null)return n=u.tail,u.rendering=n,u.tail=n.sibling,u.renderingStartTime=G(),n.sibling=null,t=H.current,U(H,r?t&1|2:t&1),n;return fe(n),null;case 22:case 23:return Ti(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&(n.mode&1)!==0?(Ee&1073741824)!==0&&(fe(n),n.subtreeFlags&6&&(n.flags|=8192)):fe(n),null;case 24:return null;case 25:return null}throw Error(g(156,n.tag))}function B0(e,n){switch(ai(n),n.tag){case 1:return we(n.type)&&Dl(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return wt(),$(Se),$(de),yi(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 5:return mi(n),null;case 13:if($(H),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(g(340));gt()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return $(H),null;case 4:return wt(),null;case 10:return di(n.type._context),null;case 22:case 23:return Ti(),null;case 24:return null;default:return null}}function at(e,n){var t=e.ref;if(t!==null)if(typeof t==="function")try{t(null)}catch(r){X(e,n,r)}else t.current=null}function Vo(e,n,t){try{t()}catch(r){X(e,n,r)}}function x0(e,n){if(wo=Tl,e=Xs(),oi(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var{anchorOffset:l,focusNode:u}=r;r=r.focusOffset;try{t.nodeType,u.nodeType}catch(y){t=null;break e}var o=0,i=-1,a=-1,f=0,p=0,v=e,h=null;n:for(;;){for(var k;;){if(v!==t||l!==0&&v.nodeType!==3||(i=o+l),v!==u||r!==0&&v.nodeType!==3||(a=o+r),v.nodeType===3&&(o+=v.nodeValue.length),(k=v.firstChild)===null)break;h=v,v=k}for(;;){if(v===e)break n;if(h===t&&++f===l&&(i=o),h===u&&++p===r&&(a=o),(k=v.nextSibling)!==null)break;v=h,h=v.parentNode}v=k}t=i===-1||a===-1?null:{start:i,end:a}}else t=null}t=t||{start:0,end:0}}else t=null;ko={focusedElem:e,selectionRange:t},Tl=!1;for(_=n;_!==null;)if(n=_,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,_=e;else for(;_!==null;){n=_;try{var C=n.alternate;if((n.flags&1024)!==0)switch(n.tag){case 0:case 11:case 15:break;case 1:if(C!==null){var{memoizedProps:E,memoizedState:L}=C,c=n.stateNode,s=c.getSnapshotBeforeUpdate(n.elementType===n.type?E:Ve(n.type,E),L);c.__reactInternalSnapshotBeforeUpdate=s}break;case 3:var d=n.stateNode.containerInfo;d.nodeType===1?d.textContent="":d.nodeType===9&&d.documentElement&&d.removeChild(d.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(g(163))}}catch(y){X(n,n.return,y)}if(e=n.sibling,e!==null){e.return=n.return,_=e;break}_=n.return}return C=qa,qa=!1,C}function tr(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var u=l.destroy;l.destroy=void 0,u!==void 0&&Vo(n,t,u)}l=l.next}while(l!==r)}}function nu(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function $o(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n==="function"?n(e):n.current=e}}function Hf(e){var n=e.alternate;n!==null&&(e.alternate=null,Hf(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[Ye],delete n[hr],delete n[_o],delete n[C0],delete n[_0])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Kf(e){return e.tag===5||e.tag===3||e.tag===4}function ja(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Kf(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Bo(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!==null&&t!==void 0||n.onclick!==null||(n.onclick=Ll));else if(r!==4&&(e=e.child,e!==null))for(Bo(e,n,t),e=e.sibling;e!==null;)Bo(e,n,t),e=e.sibling}function Qo(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(Qo(e,n,t),e=e.sibling;e!==null;)Qo(e,n,t),e=e.sibling}function sn(e,n,t){for(t=t.child;t!==null;)Yf(e,n,t),t=t.sibling}function Yf(e,n,t){if(Xe&&typeof Xe.onCommitFiberUnmount==="function")try{Xe.onCommitFiberUnmount(Xl,t)}catch(i){}switch(t.tag){case 5:ce||at(t,n);case 6:var r=le,l=$e;le=null,sn(e,n,t),le=r,$e=l,le!==null&&($e?(e=le,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):le.removeChild(t.stateNode));break;case 18:le!==null&&($e?(e=le,t=t.stateNode,e.nodeType===8?Qu(e.parentNode,t):e.nodeType===1&&Qu(e,t),fr(e)):Qu(le,t.stateNode));break;case 4:r=le,l=$e,le=t.stateNode.containerInfo,$e=!0,sn(e,n,t),le=r,$e=l;break;case 0:case 11:case 14:case 15:if(!ce&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var u=l,o=u.destroy;u=u.tag,o!==void 0&&((u&2)!==0?Vo(t,n,o):(u&4)!==0&&Vo(t,n,o)),l=l.next}while(l!==r)}sn(e,n,t);break;case 1:if(!ce&&(at(t,n),r=t.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(i){X(t,n,i)}sn(e,n,t);break;case 21:sn(e,n,t);break;case 22:t.mode&1?(ce=(r=ce)||t.memoizedState!==null,sn(e,n,t),ce=r):sn(e,n,t);break;default:sn(e,n,t)}}function ba(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new Q0),n.forEach(function(r){var l=J0.bind(null,e,r);t.has(r)||(t.add(r),r.then(l,l))})}}function Ue(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var l=t[r];try{var u=e,o=n,i=o;e:for(;i!==null;){switch(i.tag){case 5:le=i.stateNode,$e=!1;break e;case 3:le=i.stateNode.containerInfo,$e=!0;break e;case 4:le=i.stateNode.containerInfo,$e=!0;break e}i=i.return}if(le===null)throw Error(g(160));Yf(u,o,l),le=null,$e=!1;var a=l.alternate;a!==null&&(a.return=null),l.return=null}catch(f){X(l,n,f)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)Xf(n,e),n=n.sibling}function Xf(e,n){var{alternate:t,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(Ue(n,e),He(e),r&4){try{tr(3,e,e.return),nu(3,e)}catch(E){X(e,e.return,E)}try{tr(5,e,e.return)}catch(E){X(e,e.return,E)}}break;case 1:Ue(n,e),He(e),r&512&&t!==null&&at(t,t.return);break;case 5:if(Ue(n,e),He(e),r&512&&t!==null&&at(t,t.return),e.flags&32){var l=e.stateNode;try{or(l,"")}catch(E){X(e,e.return,E)}}if(r&4&&(l=e.stateNode,l!=null)){var u=e.memoizedProps,o=t!==null?t.memoizedProps:u,i=e.type,a=e.updateQueue;if(e.updateQueue=null,a!==null)try{i==="input"&&u.type==="radio"&&u.name!=null&&vs(l,u),io(i,o);var f=io(i,u);for(o=0;o<a.length;o+=2){var p=a[o],v=a[o+1];p==="style"?Ss(l,v):p==="dangerouslySetInnerHTML"?ys(l,v):p==="children"?or(l,v):Xo(l,p,v,f)}switch(i){case"input":to(l,u);break;case"textarea":hs(l,u);break;case"select":var h=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!u.multiple;var k=u.value;k!=null?ft(l,!!u.multiple,k,!1):h!==!!u.multiple&&(u.defaultValue!=null?ft(l,!!u.multiple,u.defaultValue,!0):ft(l,!!u.multiple,u.multiple?[]:"",!1))}l[hr]=u}catch(E){X(e,e.return,E)}}break;case 6:if(Ue(n,e),He(e),r&4){if(e.stateNode===null)throw Error(g(162));l=e.stateNode,u=e.memoizedProps;try{l.nodeValue=u}catch(E){X(e,e.return,E)}}break;case 3:if(Ue(n,e),He(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{fr(n.containerInfo)}catch(E){X(e,e.return,E)}break;case 4:Ue(n,e),He(e);break;case 13:Ue(n,e),He(e),l=e.child,l.flags&8192&&(u=l.memoizedState!==null,l.stateNode.isHidden=u,!u||l.alternate!==null&&l.alternate.memoizedState!==null||(Ni=G())),r&4&&ba(e);break;case 22:if(p=t!==null&&t.memoizedState!==null,e.mode&1?(ce=(f=ce)||p,Ue(n,e),ce=f):Ue(n,e),He(e),r&8192){if(f=e.memoizedState!==null,(e.stateNode.isHidden=f)&&!p&&(e.mode&1)!==0)for(_=e,p=e.child;p!==null;){for(v=_=p;_!==null;){switch(h=_,k=h.child,h.tag){case 0:case 11:case 14:case 15:tr(4,h,h.return);break;case 1:at(h,h.return);var C=h.stateNode;if(typeof C.componentWillUnmount==="function"){r=h,t=h.return;try{n=r,C.props=n.memoizedProps,C.state=n.memoizedState,C.componentWillUnmount()}catch(E){X(r,t,E)}}break;case 5:at(h,h.return);break;case 22:if(h.memoizedState!==null){ns(v);continue}}k!==null?(k.return=h,_=k):ns(v)}p=p.sibling}e:for(p=null,v=e;;){if(v.tag===5){if(p===null){p=v;try{l=v.stateNode,f?(u=l.style,typeof u.setProperty==="function"?u.setProperty("display","none","important"):u.display="none"):(i=v.stateNode,a=v.memoizedProps.style,o=a!==void 0&&a!==null&&a.hasOwnProperty("display")?a.display:null,i.style.display=gs("display",o))}catch(E){X(e,e.return,E)}}}else if(v.tag===6){if(p===null)try{v.stateNode.nodeValue=f?"":v.memoizedProps}catch(E){X(e,e.return,E)}}else if((v.tag!==22&&v.tag!==23||v.memoizedState===null||v===e)&&v.child!==null){v.child.return=v,v=v.child;continue}if(v===e)break e;for(;v.sibling===null;){if(v.return===null||v.return===e)break e;p===v&&(p=null),v=v.return}p===v&&(p=null),v.sibling.return=v.return,v=v.sibling}}break;case 19:Ue(n,e),He(e),r&4&&ba(e);break;case 21:break;default:Ue(n,e),He(e)}}function He(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if(Kf(t)){var r=t;break e}t=t.return}throw Error(g(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(or(l,""),r.flags&=-33);var u=ja(e);Qo(e,u,l);break;case 3:case 4:var o=r.stateNode.containerInfo,i=ja(e);Bo(e,i,o);break;default:throw Error(g(161))}}catch(a){X(e,e.return,a)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function W0(e,n,t){_=e,Zf(e,n,t)}function Zf(e,n,t){for(var r=(e.mode&1)!==0;_!==null;){var l=_,u=l.child;if(l.tag===22&&r){var o=l.memoizedState!==null||fl;if(!o){var i=l.alternate,a=i!==null&&i.memoizedState!==null||ce;i=fl;var f=ce;if(fl=o,(ce=a)&&!f)for(_=l;_!==null;)o=_,a=o.child,o.tag===22&&o.memoizedState!==null?ts(l):a!==null?(a.return=o,_=a):ts(l);for(;u!==null;)_=u,Zf(u,n,t),u=u.sibling;_=l,fl=i,ce=f}es(e,n,t)}else(l.subtreeFlags&8772)!==0&&u!==null?(u.return=l,_=u):es(e,n,t)}}function es(e){for(;_!==null;){var n=_;if((n.flags&8772)!==0){var t=n.alternate;try{if((n.flags&8772)!==0)switch(n.tag){case 0:case 11:case 15:ce||nu(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!ce)if(t===null)r.componentDidMount();else{var l=n.elementType===n.type?t.memoizedProps:Ve(n.type,t.memoizedProps);r.componentDidUpdate(l,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var u=n.updateQueue;u!==null&&$a(n,u,r);break;case 3:var o=n.updateQueue;if(o!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}$a(n,o,t)}break;case 5:var i=n.stateNode;if(t===null&&n.flags&4){t=i;var a=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":a.autoFocus&&t.focus();break;case"img":a.src&&(t.src=a.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var f=n.alternate;if(f!==null){var p=f.memoizedState;if(p!==null){var v=p.dehydrated;v!==null&&fr(v)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(g(163))}ce||n.flags&512&&$o(n)}catch(h){X(n,n.return,h)}}if(n===e){_=null;break}if(t=n.sibling,t!==null){t.return=n.return,_=t;break}_=n.return}}function ns(e){for(;_!==null;){var n=_;if(n===e){_=null;break}var t=n.sibling;if(t!==null){t.return=n.return,_=t;break}_=n.return}}function ts(e){for(;_!==null;){var n=_;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{nu(4,n)}catch(a){X(n,t,a)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount==="function"){var l=n.return;try{r.componentDidMount()}catch(a){X(n,l,a)}}var u=n.return;try{$o(n)}catch(a){X(n,u,a)}break;case 5:var o=n.return;try{$o(n)}catch(a){X(n,o,a)}}}catch(a){X(n,n.return,a)}if(n===e){_=null;break}var i=n.sibling;if(i!==null){i.return=n.return,_=i;break}_=n.return}}function he(){return(D&6)!==0?G():wl!==-1?wl:wl=G()}function En(e){if((e.mode&1)===0)return 1;if((D&2)!==0&&ue!==0)return ue&-ue;if(N0.transition!==null)return kl===0&&(kl=Ls()),kl;if(e=O,e!==0)return e;return e=window.event,e=e===void 0?16:$s(e.type),e}function xe(e,n,t,r){if(50<lr)throw lr=0,Wo=null,Error(g(185));if(Er(e,t,r),(D&2)===0||e!==ne)e===ne&&((D&2)===0&&(tu|=t),j===4&&pn(e,ue)),ke(e,r),t===1&&D===0&&(n.mode&1)===0&&(Et=G()+500,jl&&Tn())}function ke(e,n){var t=e.callbackNode;Tp(e,n);var r=zl(e,e===ne?ue:0);if(r===0)t!==null&&da(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&da(t),n===1)e.tag===0?P0(rs.bind(null,e)):rf(rs.bind(null,e)),k0(function(){(D&6)===0&&Tn()}),t=null;else{switch(Ds(r)){case 1:t=jo;break;case 4:t=Rs;break;case 16:t=Nl;break;case 536870912:t=Fs;break;default:t=Nl}t=tc(t,Gf.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function Gf(e,n){if(wl=-1,kl=0,(D&6)!==0)throw Error(g(327));var t=e.callbackNode;if(ht()&&e.callbackNode!==t)return null;var r=zl(e,e===ne?ue:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||n)n=Kl(e,r);else{n=r;var l=D;D|=2;var u=qf();if(ne!==e||ue!==n)Je=null,Et=G()+500,$n(e,n);do try{Y0();break}catch(i){Jf(e,i)}while(1);ci(),Wl.current=u,D=l,J!==null?n=0:(ne=null,ue=0,n=j)}if(n!==0){if(n===2&&(l=po(e),l!==0&&(r=l,n=Ao(e,l))),n===1)throw t=kr,$n(e,0),pn(e,r),ke(e,G()),t;if(n===6)pn(e,r);else{if(l=e.current.alternate,(r&30)===0&&!H0(l)&&(n=Kl(e,r),n===2&&(u=po(e),u!==0&&(r=u,n=Ao(e,u))),n===1))throw t=kr,$n(e,0),pn(e,r),ke(e,G()),t;switch(e.finishedWork=l,e.finishedLanes=r,n){case 0:case 1:throw Error(g(345));case 2:On(e,ye,Je);break;case 3:if(pn(e,r),(r&130023424)===r&&(n=Ni+500-G(),10<n)){if(zl(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){he(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=Co(On.bind(null,e,ye,Je),n);break}On(e,ye,Je);break;case 4:if(pn(e,r),(r&4194240)===r)break;n=e.eventTimes;for(l=-1;0<r;){var o=31-Qe(r);u=1<<o,o=n[o],o>l&&(l=o),r&=~u}if(r=l,r=G()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*A0(r/1960))-r,10<r){e.timeoutHandle=Co(On.bind(null,e,ye,Je),r);break}On(e,ye,Je);break;case 5:On(e,ye,Je);break;default:throw Error(g(329))}}}return ke(e,G()),e.callbackNode===t?Gf.bind(null,e):null}function Ao(e,n){var t=rr;return e.current.memoizedState.isDehydrated&&($n(e,n).flags|=256),e=Kl(e,n),e!==2&&(n=ye,ye=t,n!==null&&Ho(n)),e}function Ho(e){ye===null?ye=e:ye.push.apply(ye,e)}function H0(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var l=t[r],u=l.getSnapshot;l=l.value;try{if(!We(u(),l))return!1}catch(o){return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function pn(e,n){n&=~Pi,n&=~tu,e.suspendedLanes|=n,e.pingedLanes&=~n;for(e=e.expirationTimes;0<n;){var t=31-Qe(n),r=1<<t;e[t]=-1,n&=~r}}function rs(e){if((D&6)!==0)throw Error(g(327));ht();var n=zl(e,0);if((n&1)===0)return ke(e,G()),null;var t=Kl(e,n);if(e.tag!==0&&t===2){var r=po(e);r!==0&&(n=r,t=Ao(e,r))}if(t===1)throw t=kr,$n(e,0),pn(e,n),ke(e,G()),t;if(t===6)throw Error(g(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,On(e,ye,Je),ke(e,G()),null}function zi(e,n){var t=D;D|=1;try{return e(n)}finally{D=t,D===0&&(Et=G()+500,jl&&Tn())}}function Hn(e){hn!==null&&hn.tag===0&&(D&6)===0&&ht();var n=D;D|=1;var t=Le.transition,r=O;try{if(Le.transition=null,O=1,e)return e()}finally{O=r,Le.transition=t,D=n,(D&6)===0&&Tn()}}function Ti(){Ee=st.current,$(st)}function $n(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,w0(t)),J!==null)for(t=J.return;t!==null;){var r=t;switch(ai(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&Dl();break;case 3:wt(),$(Se),$(de),yi();break;case 5:mi(r);break;case 4:wt();break;case 13:$(H);break;case 19:$(H);break;case 10:di(r.type._context);break;case 22:case 23:Ti()}t=t.return}if(ne=e,J=e=Cn(e.current,null),ue=Ee=n,j=0,kr=null,Pi=tu=An=0,ye=rr=null,Un!==null){for(n=0;n<Un.length;n++)if(t=Un[n],r=t.interleaved,r!==null){t.interleaved=null;var l=r.next,u=t.pending;if(u!==null){var o=u.next;u.next=l,r.next=o}t.pending=r}Un=null}return e}function Jf(e,n){do{var t=J;try{if(ci(),yl.current=xl,Ql){for(var r=K.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}Ql=!1}if(Wn=0,ee=q=K=null,nr=!1,gr=0,_i.current=null,t===null||t.return===null){j=1,kr=n,J=null;break}e:{var u=e,o=t.return,i=t,a=n;if(n=ue,i.flags|=32768,a!==null&&typeof a==="object"&&typeof a.then==="function"){var f=a,p=i,v=p.tag;if((p.mode&1)===0&&(v===0||v===11||v===15)){var h=p.alternate;h?(p.updateQueue=h.updateQueue,p.memoizedState=h.memoizedState,p.lanes=h.lanes):(p.updateQueue=null,p.memoizedState=null)}var k=Ha(o);if(k!==null){k.flags&=-257,Ka(k,o,i,u,n),k.mode&1&&Aa(u,f,n),n=k,a=f;var C=n.updateQueue;if(C===null){var E=new Set;E.add(a),n.updateQueue=E}else C.add(a);break e}else{if((n&1)===0){Aa(u,f,n),Ri();break e}a=Error(g(426))}}else if(x&&i.mode&1){var L=Ha(o);if(L!==null){(L.flags&65536)===0&&(L.flags|=256),Ka(L,o,i,u,n),si(kt(a,i));break e}}u=a=kt(a,i),j!==4&&(j=2),rr===null?rr=[u]:rr.push(u),u=o;do{switch(u.tag){case 3:u.flags|=65536,n&=-n,u.lanes|=n;var c=Mf(u,a,n);Va(u,c);break e;case 1:i=a;var{type:s,stateNode:d}=u;if((u.flags&128)===0&&(typeof s.getDerivedStateFromError==="function"||d!==null&&typeof d.componentDidCatch==="function"&&(kn===null||!kn.has(d)))){u.flags|=65536,n&=-n,u.lanes|=n;var y=Of(u,i,n);Va(u,y);break e}}u=u.return}while(u!==null)}bf(t)}catch(P){n=P,J===t&&t!==null&&(J=t=t.return);continue}break}while(1)}function qf(){var e=Wl.current;return Wl.current=xl,e===null?xl:e}function Ri(){if(j===0||j===3||j===2)j=4;ne===null||(An&268435455)===0&&(tu&268435455)===0||pn(ne,ue)}function Kl(e,n){var t=D;D|=2;var r=qf();if(ne!==e||ue!==n)Je=null,$n(e,n);do try{K0();break}catch(l){Jf(e,l)}while(1);if(ci(),D=t,Wl.current=r,J!==null)throw Error(g(261));return ne=null,ue=0,j}function K0(){for(;J!==null;)jf(J)}function Y0(){for(;J!==null&&!Sp();)jf(J)}function jf(e){var n=nc(e.alternate,e,Ee);e.memoizedProps=e.pendingProps,n===null?bf(e):J=n,_i.current=null}function bf(e){var n=e;do{var t=n.alternate;if(e=n.return,(n.flags&32768)===0){if(t=$0(t,n,Ee),t!==null){J=t;return}}else{if(t=B0(t,n),t!==null){t.flags&=32767,J=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{j=6,J=null;return}}if(n=n.sibling,n!==null){J=n;return}J=n=e}while(n!==null);j===0&&(j=5)}function On(e,n,t){var r=O,l=Le.transition;try{Le.transition=null,O=1,X0(e,n,t,r)}finally{Le.transition=l,O=r}return null}function X0(e,n,t,r){do ht();while(hn!==null);if((D&6)!==0)throw Error(g(327));t=e.finishedWork;var l=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(g(177));e.callbackNode=null,e.callbackPriority=0;var u=t.lanes|t.childLanes;if(Rp(e,u),e===ne&&(J=ne=null,ue=0),(t.subtreeFlags&2064)===0&&(t.flags&2064)===0||cl||(cl=!0,tc(Nl,function(){return ht(),null})),u=(t.flags&15990)!==0,(t.subtreeFlags&15990)!==0||u){u=Le.transition,Le.transition=null;var o=O;O=1;var i=D;D|=4,_i.current=null,x0(e,t),Xf(t,e),h0(ko),Tl=!!wo,ko=wo=null,e.current=t,W0(t,e,l),wp(),D=i,O=o,Le.transition=u}else e.current=t;if(cl&&(cl=!1,hn=e,Hl=l),u=e.pendingLanes,u===0&&(kn=null),Cp(t.stateNode,r),ke(e,G()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)l=n[t],r(l.value,{componentStack:l.stack,digest:l.digest});if(Al)throw Al=!1,e=xo,xo=null,e;return(Hl&1)!==0&&e.tag!==0&&ht(),u=e.pendingLanes,(u&1)!==0?e===Wo?lr++:(lr=0,Wo=e):lr=0,Tn(),null}function ht(){if(hn!==null){var e=Ds(Hl),n=Le.transition,t=O;try{if(Le.transition=null,O=16>e?16:e,hn===null)var r=!1;else{if(e=hn,hn=null,Hl=0,(D&6)!==0)throw Error(g(331));var l=D;D|=4;for(_=e.current;_!==null;){var u=_,o=u.child;if((_.flags&16)!==0){var i=u.deletions;if(i!==null){for(var a=0;a<i.length;a++){var f=i[a];for(_=f;_!==null;){var p=_;switch(p.tag){case 0:case 11:case 15:tr(8,p,u)}var v=p.child;if(v!==null)v.return=p,_=v;else for(;_!==null;){p=_;var{sibling:h,return:k}=p;if(Hf(p),p===f){_=null;break}if(h!==null){h.return=k,_=h;break}_=k}}}var C=u.alternate;if(C!==null){var E=C.child;if(E!==null){C.child=null;do{var L=E.sibling;E.sibling=null,E=L}while(E!==null)}}_=u}}if((u.subtreeFlags&2064)!==0&&o!==null)o.return=u,_=o;else e:for(;_!==null;){if(u=_,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:tr(9,u,u.return)}var c=u.sibling;if(c!==null){c.return=u.return,_=c;break e}_=u.return}}var s=e.current;for(_=s;_!==null;){o=_;var d=o.child;if((o.subtreeFlags&2064)!==0&&d!==null)d.return=o,_=d;else e:for(o=s;_!==null;){if(i=_,(i.flags&2048)!==0)try{switch(i.tag){case 0:case 11:case 15:nu(9,i)}}catch(P){X(i,i.return,P)}if(i===o){_=null;break e}var y=i.sibling;if(y!==null){y.return=i.return,_=y;break e}_=i.return}}if(D=l,Tn(),Xe&&typeof Xe.onPostCommitFiberRoot==="function")try{Xe.onPostCommitFiberRoot(Xl,e)}catch(P){}r=!0}return r}finally{O=t,Le.transition=n}}return!1}function ls(e,n,t){n=kt(t,n),n=Mf(e,n,1),e=wn(e,n,1),n=he(),e!==null&&(Er(e,1,n),ke(e,n))}function X(e,n,t){if(e.tag===3)ls(e,e,t);else for(;n!==null;){if(n.tag===3){ls(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(kn===null||!kn.has(r))){e=kt(t,e),e=Of(n,e,1),n=wn(n,e,1),e=he(),n!==null&&(Er(n,1,e),ke(n,e));break}}n=n.return}}function Z0(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=he(),e.pingedLanes|=e.suspendedLanes&t,ne===e&&(ue&t)===t&&(j===4||j===3&&(ue&130023424)===ue&&500>G()-Ni?$n(e,0):Pi|=t),ke(e,n)}function ec(e,n){n===0&&((e.mode&1)===0?n=1:(n=nl,nl<<=1,(nl&130023424)===0&&(nl=4194304)));var t=he();e=rn(e,n),e!==null&&(Er(e,n,t),ke(e,t))}function G0(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),ec(e,t)}function J0(e,n){var t=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(t=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(g(314))}r!==null&&r.delete(n),ec(e,t)}function tc(e,n){return Ts(e,n)}function q0(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Fe(e,n,t,r){return new q0(e,n,t,r)}function Fi(e){return e=e.prototype,!(!e||!e.isReactComponent)}function j0(e){if(typeof e==="function")return Fi(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===Go)return 11;if(e===Jo)return 14}return 2}function Cn(e,n){var t=e.alternate;return t===null?(t=Fe(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function El(e,n,t,r,l,u){var o=2;if(r=e,typeof e==="function")Fi(e)&&(o=1);else if(typeof e==="string")o=5;else e:switch(e){case bn:return Bn(t.children,l,u,n);case Zo:o=8,l|=8;break;case qu:return e=Fe(12,t,n,l|2),e.elementType=qu,e.lanes=u,e;case ju:return e=Fe(13,t,n,l),e.elementType=ju,e.lanes=u,e;case bu:return e=Fe(19,t,n,l),e.elementType=bu,e.lanes=u,e;case cs:return ru(t,l,u,n);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case ss:o=10;break e;case fs:o=9;break e;case Go:o=11;break e;case Jo:o=14;break e;case fn:o=16,r=null;break e}throw Error(g(130,e==null?e:typeof e,""))}return n=Fe(o,t,n,l),n.elementType=e,n.type=r,n.lanes=u,n}function Bn(e,n,t,r){return e=Fe(7,e,r,n),e.lanes=t,e}function ru(e,n,t,r){return e=Fe(22,e,r,n),e.elementType=cs,e.lanes=t,e.stateNode={isHidden:!1},e}function Zu(e,n,t){return e=Fe(6,e,null,n),e.lanes=t,e}function Gu(e,n,t){return n=Fe(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function b0(e,n,t,r,l){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Mu(0),this.expirationTimes=Mu(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Mu(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function Li(e,n,t,r,l,u,o,i,a){return e=new b0(e,n,t,i,a),n===1?(n=1,u===!0&&(n|=8)):n=0,u=Fe(3,null,null,n),e.current=u,u.stateNode=e,u.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},vi(u),e}function ev(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:jn,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function rc(e){if(!e)return Pn;e=e._reactInternals;e:{if(Yn(e)!==e||e.tag!==1)throw Error(g(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(we(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(g(171))}if(e.tag===1){var t=e.type;if(we(t))return tf(e,t,n)}return n}function lc(e,n,t,r,l,u,o,i,a){return e=Li(t,r,!0,e,l,u,o,i,a),e.context=rc(null),t=e.current,r=he(),l=En(t),u=en(r,l),u.callback=n!==void 0&&n!==null?n:null,wn(t,u,l),e.current.lanes=l,Er(e,l,r),ke(e,r),e}function lu(e,n,t,r){var l=n.current,u=he(),o=En(l);return t=rc(t),n.context===null?n.context=t:n.pendingContext=t,n=en(u,o),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=wn(l,n,o),e!==null&&(xe(e,l,o,u),ml(e,l,o)),o}function Yl(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function us(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function Di(e,n){us(e,n),(e=e.alternate)&&us(e,n)}function nv(){return null}function Mi(e){this._internalRoot=e}function uu(e){this._internalRoot=e}function Oi(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function ou(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function os(){}function tv(e,n,t,r,l){if(l){if(typeof r==="function"){var u=r;r=function(){var f=Yl(o);u.call(f)}}var o=lc(n,r,e,0,null,!1,!1,"",os);return e._reactRootContainer=o,e[tn]=o.current,pr(e.nodeType===8?e.parentNode:e),Hn(),o}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var i=r;r=function(){var f=Yl(a);i.call(f)}}var a=Li(e,0,!1,null,null,!1,!1,"",os);return e._reactRootContainer=a,e[tn]=a.current,pr(e.nodeType===8?e.parentNode:e),Hn(function(){lu(n,a,t,r)}),a}function iu(e,n,t,r,l){var u=t._reactRootContainer;if(u){var o=u;if(typeof l==="function"){var i=l;l=function(){var a=Yl(o);i.call(a)}}lu(n,o,e,l)}else o=tv(t,n,e,l,r);return Yl(o)}var is,W,as,ur,nn,Ju,up,ra,la,oe,Ko,un,qr,jn,bn,Zo,qu,ss,fs,Go,ju,bu,Jo,fn,cs,ua,Y,Ru,Fu=!1,At,br,ys,Jt,dp,pp,ao=null,so=null,ct=null,dt=null,Du=!1,fo=!1,Dn,qt=!1,_l=null,Pl=!1,co=null,hp,Ts,da,Sp,wp,G,kp,jo,Rs,Nl,Ep,Fs,Xl=null,Xe=null,Qe,_p,Pp,el=64,nl=4194304,O=0,Ms,ei,Os,Is,Us,vo=!1,tl,mn=null,yn=null,gn=null,ar,sr,dn,Fp,pt,Tl=!0,Rl=null,vn=null,ti=null,pl=null,Ct,ri,Cr,Ip,Ou,Iu,$t,Zl,ma,Up,Vp,$p,Uu,Bp,Qp,xp,Wp,Ap,ya,Hp,Kp,Yp,Zp,Gp,Jp,ga,qp,jp,bp,e0,n0,t0,r0,ui,jt=null,l0,Qs,Sa,wa=!1,et=!1,i0,bt=null,cr=null,Hs=!1,Kt,Yt,hl,We,m0,nt=null,mo=null,er=null,yo=!1,tt,Vu,Zs,Gs,Js,qs,js,bs,Na,Zt,go,So,Xt,Gt,y0,ul,g0,S0,wo=null,ko=null,Co,w0,Fa,k0,_t,Ye,hr,tn,_o,C0,_0,Po,lt=-1,Pn,de,Se,Qn,qe=null,jl=!1,xu=!1,ut,ot=0,Ol=null,Il=0,Te,Re=0,xn=null,je=1,be="",_e=null,Ce=null,x=!1,Be=null,N0,St,sf,Ul,Vl=null,it=null,fi=null,Un=null,cn=!1,Pr,Ze,mr,yr,H,Wu,yl,Au,Wn=0,K=null,q=null,ee=null,Ql=!1,nr=!1,gr=0,z0=0,xl,L0,D0,M0,eu,O0,I0,ge=!1,Oo,xf,Uo,Wf,Af,fl=!1,ce=!1,Q0,_=null,qa=!1,le=null,$e=!1,A0,Wl,_i,Le,D=0,ne=null,J=null,ue=0,Ee=0,st,j=0,kr=null,An=0,tu=0,Pi=0,rr=null,ye=null,Ni=0,Et=1/0,Je=null,Al=!1,xo=null,kn=null,cl=!1,hn=null,Hl=0,lr=0,Wo=null,wl=-1,kl=0,nc,uc,rv,xt,lv,qn,oc,ic=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Oi(n))throw Error(g(200));return ev(e,n,null,t)},ac=function(e,n){if(!Oi(e))throw Error(g(299));var t=!1,r="",l=uc;return n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(l=n.onRecoverableError)),n=Li(e,1,!1,null,null,t,!1,r,l),e[tn]=n.current,pr(e.nodeType===8?e.parentNode:e),new Mi(n)},sc=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0){if(typeof e.render==="function")throw Error(g(188));throw e=Object.keys(e).join(","),Error(g(268,e))}return e=Ns(n),e=e===null?null:e.stateNode,e},fc=function(e){return Hn(e)},cc=function(e,n,t){if(!ou(n))throw Error(g(200));return iu(null,e,n,!0,t)},dc=function(e,n,t){if(!Oi(e))throw Error(g(405));var r=t!=null&&t.hydratedSources||null,l=!1,u="",o=uc;if(t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),n=lc(n,null,e,1,t!=null?t:null,l,!1,u,o),e[tn]=n.current,pr(e),r)for(e=0;e<r.length;e++)t=r[e],l=t._getVersion,l=l(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,l]:n.mutableSourceEagerHydrationData.push(t,l);return new uu(n)},pc=function(e,n,t){if(!ou(n))throw Error(g(200));return iu(null,e,n,!1,t)},vc=function(e){if(!ou(e))throw Error(g(40));return e._reactRootContainer?(Hn(function(){iu(null,null,e,!1,function(){e._reactRootContainer=null,e[tn]=null})}),!0):!1},hc,mc=function(e,n,t,r){if(!ou(t))throw Error(g(200));if(e==null||e._reactInternals===void 0)throw Error(g(38));return iu(e,n,t,!1,r)},yc="18.3.1-next-f1338f8080-20240426";var gc=Qc(()=>{is=Ge(Fn(),1),W=Ge(ta(),1);as=new Set,ur={};nn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Ju=Object.prototype.hasOwnProperty,up=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,ra={},la={};oe={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){oe[e]=new me(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];oe[n]=new me(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){oe[e]=new me(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){oe[e]=new me(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){oe[e]=new me(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){oe[e]=new me(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){oe[e]=new me(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){oe[e]=new me(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){oe[e]=new me(e,5,!1,e.toLowerCase(),null,!1,!1)});Ko=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(Ko,Yo);oe[n]=new me(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(Ko,Yo);oe[n]=new me(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(Ko,Yo);oe[n]=new me(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){oe[e]=new me(e,1,!1,e.toLowerCase(),null,!1,!1)});oe.xlinkHref=new me("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){oe[e]=new me(e,1,!1,e.toLowerCase(),null,!0,!0)});un=is.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,qr=Symbol.for("react.element"),jn=Symbol.for("react.portal"),bn=Symbol.for("react.fragment"),Zo=Symbol.for("react.strict_mode"),qu=Symbol.for("react.profiler"),ss=Symbol.for("react.provider"),fs=Symbol.for("react.context"),Go=Symbol.for("react.forward_ref"),ju=Symbol.for("react.suspense"),bu=Symbol.for("react.suspense_list"),Jo=Symbol.for("react.memo"),fn=Symbol.for("react.lazy"),cs=Symbol.for("react.offscreen"),ua=Symbol.iterator;Y=Object.assign;At=Array.isArray;ys=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,l){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,l)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{br=br||document.createElement("div"),br.innerHTML="<svg>"+n.valueOf().toString()+"</svg>";for(n=br.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});Jt={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},dp=["Webkit","ms","Moz","O"];Object.keys(Jt).forEach(function(e){dp.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),Jt[n]=Jt[e]})});pp=Y({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(nn)try{Dn={},Object.defineProperty(Dn,"passive",{get:function(){fo=!0}}),window.addEventListener("test",Dn,Dn),window.removeEventListener("test",Dn,Dn)}catch(e){fo=!1}hp={onError:function(e){qt=!0,_l=e}};Ts=W.unstable_scheduleCallback,da=W.unstable_cancelCallback,Sp=W.unstable_shouldYield,wp=W.unstable_requestPaint,G=W.unstable_now,kp=W.unstable_getCurrentPriorityLevel,jo=W.unstable_ImmediatePriority,Rs=W.unstable_UserBlockingPriority,Nl=W.unstable_NormalPriority,Ep=W.unstable_LowPriority,Fs=W.unstable_IdlePriority;Qe=Math.clz32?Math.clz32:Np,_p=Math.log,Pp=Math.LN2;tl=[],ar=new Map,sr=new Map,dn=[],Fp="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");pt=un.ReactCurrentBatchConfig;Ct={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},ri=Pe(Ct),Cr=Y({},Ct,{view:0,detail:0}),Ip=Pe(Cr),Zl=Y({},Cr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:li,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==$t&&($t&&e.type==="mousemove"?(Ou=e.screenX-$t.screenX,Iu=e.screenY-$t.screenY):Iu=Ou=0,$t=e),Ou},movementY:function(e){return"movementY"in e?e.movementY:Iu}}),ma=Pe(Zl),Up=Y({},Zl,{dataTransfer:0}),Vp=Pe(Up),$p=Y({},Cr,{relatedTarget:0}),Uu=Pe($p),Bp=Y({},Ct,{animationName:0,elapsedTime:0,pseudoElement:0}),Qp=Pe(Bp),xp=Y({},Ct,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Wp=Pe(xp),Ap=Y({},Ct,{data:0}),ya=Pe(Ap),Hp={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Kp={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Yp={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};Zp=Y({},Cr,{key:function(e){if(e.key){var n=Hp[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=vl(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Kp[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:li,charCode:function(e){return e.type==="keypress"?vl(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?vl(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),Gp=Pe(Zp),Jp=Y({},Zl,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),ga=Pe(Jp),qp=Y({},Cr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:li}),jp=Pe(qp),bp=Y({},Ct,{propertyName:0,elapsedTime:0,pseudoElement:0}),e0=Pe(bp),n0=Y({},Zl,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),t0=Pe(n0),r0=[9,13,27,32],ui=nn&&"CompositionEvent"in window;nn&&"documentMode"in document&&(jt=document.documentMode);l0=nn&&"TextEvent"in window&&!jt,Qs=nn&&(!ui||jt&&8<jt&&11>=jt),Sa=String.fromCharCode(32);i0={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(nn){if(nn){if(Yt="oninput"in document,!Yt)hl=document.createElement("div"),hl.setAttribute("oninput","return;"),Yt=typeof hl.oninput==="function";Kt=Yt}else Kt=!1;Hs=Kt&&(!document.documentMode||9<document.documentMode)}We=typeof Object.is==="function"?Object.is:v0;m0=nn&&"documentMode"in document&&11>=document.documentMode;tt={animationend:ll("Animation","AnimationEnd"),animationiteration:ll("Animation","AnimationIteration"),animationstart:ll("Animation","AnimationStart"),transitionend:ll("Transition","TransitionEnd")},Vu={},Zs={};nn&&(Zs=document.createElement("div").style,("AnimationEvent"in window)||(delete tt.animationend.animation,delete tt.animationiteration.animation,delete tt.animationstart.animation),("TransitionEvent"in window)||delete tt.transitionend.transition);Gs=Jl("animationend"),Js=Jl("animationiteration"),qs=Jl("animationstart"),js=Jl("transitionend"),bs=new Map,Na="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(Xt=0;Xt<Na.length;Xt++)Zt=Na[Xt],go=Zt.toLowerCase(),So=Zt[0].toUpperCase()+Zt.slice(1),Nn(go,"on"+So);Nn(Gs,"onAnimationEnd");Nn(Js,"onAnimationIteration");Nn(qs,"onAnimationStart");Nn("dblclick","onDoubleClick");Nn("focusin","onFocus");Nn("focusout","onBlur");Nn(js,"onTransitionEnd");mt("onMouseEnter",["mouseout","mouseover"]);mt("onMouseLeave",["mouseout","mouseover"]);mt("onPointerEnter",["pointerout","pointerover"]);mt("onPointerLeave",["pointerout","pointerover"]);Kn("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Kn("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Kn("onBeforeInput",["compositionend","keypress","textInput","paste"]);Kn("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Kn("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Kn("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));Gt="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),y0=new Set("cancel close invalid load scroll toggle".split(" ").concat(Gt));ul="_reactListening"+Math.random().toString(36).slice(2);g0=/\r\n?/g,S0=/\u0000|\uFFFD/g;Co=typeof setTimeout==="function"?setTimeout:void 0,w0=typeof clearTimeout==="function"?clearTimeout:void 0,Fa=typeof Promise==="function"?Promise:void 0,k0=typeof queueMicrotask==="function"?queueMicrotask:typeof Fa<"u"?function(e){return Fa.resolve(null).then(e).catch(E0)}:Co;_t=Math.random().toString(36).slice(2),Ye="__reactFiber$"+_t,hr="__reactProps$"+_t,tn="__reactContainer$"+_t,_o="__reactEvents$"+_t,C0="__reactListeners$"+_t,_0="__reactHandles$"+_t;Po=[];Pn={},de=zn(Pn),Se=zn(!1),Qn=Pn;ut=[],Te=[];N0=un.ReactCurrentBatchConfig;St=af(!0),sf=af(!1),Ul=zn(null);Pr={},Ze=zn(Pr),mr=zn(Pr),yr=zn(Pr);H=zn(0);Wu=[];yl=un.ReactCurrentDispatcher,Au=un.ReactCurrentBatchConfig;xl={readContext:De,useCallback:se,useContext:se,useEffect:se,useImperativeHandle:se,useInsertionEffect:se,useLayoutEffect:se,useMemo:se,useReducer:se,useRef:se,useState:se,useDebugValue:se,useDeferredValue:se,useTransition:se,useMutableSource:se,useSyncExternalStore:se,useId:se,unstable_isNewReconciler:!1},L0={readContext:De,useCallback:function(e,n){return Ke().memoizedState=[e,n===void 0?null:n],e},useContext:De,useEffect:Qa,useImperativeHandle:function(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,gl(4194308,4,Cf.bind(null,n,e),t)},useLayoutEffect:function(e,n){return gl(4194308,4,e,n)},useInsertionEffect:function(e,n){return gl(4,2,e,n)},useMemo:function(e,n){var t=Ke();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=Ke();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=R0.bind(null,K,e),[r.memoizedState,e]},useRef:function(e){var n=Ke();return e={current:e},n.memoizedState=e},useState:Ba,useDebugValue:Ei,useDeferredValue:function(e){return Ke().memoizedState=e},useTransition:function(){var e=Ba(!1),n=e[0];return e=T0.bind(null,e[1]),Ke().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=K,l=Ke();if(x){if(t===void 0)throw Error(g(407));t=t()}else{if(t=n(),ne===null)throw Error(g(349));(Wn&30)!==0||hf(r,n,t)}l.memoizedState=t;var u={value:t,getSnapshot:n};return l.queue=u,Qa(yf.bind(null,r,u,e),[e]),r.flags|=2048,wr(9,mf.bind(null,r,u,t,n),void 0,null),t},useId:function(){var e=Ke(),n=ne.identifierPrefix;if(x){var t=be,r=je;t=(r&~(1<<32-Qe(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=gr++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=z0++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},D0={readContext:De,useCallback:Pf,useContext:De,useEffect:ki,useImperativeHandle:_f,useInsertionEffect:kf,useLayoutEffect:Ef,useMemo:Nf,useReducer:Hu,useRef:wf,useState:function(){return Hu(Sr)},useDebugValue:Ei,useDeferredValue:function(e){var n=Me();return zf(n,q.memoizedState,e)},useTransition:function(){var e=Hu(Sr)[0],n=Me().memoizedState;return[e,n]},useMutableSource:pf,useSyncExternalStore:vf,useId:Tf,unstable_isNewReconciler:!1},M0={readContext:De,useCallback:Pf,useContext:De,useEffect:ki,useImperativeHandle:_f,useInsertionEffect:kf,useLayoutEffect:Ef,useMemo:Nf,useReducer:Ku,useRef:wf,useState:function(){return Ku(Sr)},useDebugValue:Ei,useDeferredValue:function(e){var n=Me();return q===null?n.memoizedState=e:zf(n,q.memoizedState,e)},useTransition:function(){var e=Ku(Sr)[0],n=Me().memoizedState;return[e,n]},useMutableSource:pf,useSyncExternalStore:vf,useId:Tf,unstable_isNewReconciler:!1};eu={isMounted:function(e){return(e=e._reactInternals)?Yn(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=he(),l=En(e),u=en(r,l);u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=wn(e,u,l),n!==null&&(xe(n,e,l,r),ml(n,e,l))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=he(),l=En(e),u=en(r,l);u.tag=1,u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=wn(e,u,l),n!==null&&(xe(n,e,l,r),ml(n,e,l))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=he(),r=En(e),l=en(t,r);l.tag=2,n!==void 0&&n!==null&&(l.callback=n),n=wn(e,l,r),n!==null&&(xe(n,e,r,t),ml(n,e,r))}};O0=typeof WeakMap==="function"?WeakMap:Map;I0=un.ReactCurrentOwner;Oo={dehydrated:null,treeContext:null,retryLane:0};xf=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};Uo=function(){};Wf=function(e,n,t,r){var l=e.memoizedProps;if(l!==r){e=n.stateNode,Vn(Ze.current);var u=null;switch(t){case"input":l=no(e,l),r=no(e,r),u=[];break;case"select":l=Y({},l,{value:void 0}),r=Y({},r,{value:void 0}),u=[];break;case"textarea":l=lo(e,l),r=lo(e,r),u=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=Ll)}oo(t,r);var o;t=null;for(f in l)if(!r.hasOwnProperty(f)&&l.hasOwnProperty(f)&&l[f]!=null)if(f==="style"){var i=l[f];for(o in i)i.hasOwnProperty(o)&&(t||(t={}),t[o]="")}else f!=="dangerouslySetInnerHTML"&&f!=="children"&&f!=="suppressContentEditableWarning"&&f!=="suppressHydrationWarning"&&f!=="autoFocus"&&(ur.hasOwnProperty(f)?u||(u=[]):(u=u||[]).push(f,null));for(f in r){var a=r[f];if(i=l!=null?l[f]:void 0,r.hasOwnProperty(f)&&a!==i&&(a!=null||i!=null))if(f==="style")if(i){for(o in i)!i.hasOwnProperty(o)||a&&a.hasOwnProperty(o)||(t||(t={}),t[o]="");for(o in a)a.hasOwnProperty(o)&&i[o]!==a[o]&&(t||(t={}),t[o]=a[o])}else t||(u||(u=[]),u.push(f,t)),t=a;else f==="dangerouslySetInnerHTML"?(a=a?a.__html:void 0,i=i?i.__html:void 0,a!=null&&i!==a&&(u=u||[]).push(f,a)):f==="children"?typeof a!=="string"&&typeof a!=="number"||(u=u||[]).push(f,""+a):f!=="suppressContentEditableWarning"&&f!=="suppressHydrationWarning"&&(ur.hasOwnProperty(f)?(a!=null&&f==="onScroll"&&V("scroll",e),u||i===a||(u=[])):(u=u||[]).push(f,a))}t&&(u=u||[]).push("style",t);var f=u;if(n.updateQueue=f)n.flags|=4}};Af=function(e,n,t,r){t!==r&&(n.flags|=4)};Q0=typeof WeakSet==="function"?WeakSet:Set;A0=Math.ceil,Wl=un.ReactCurrentDispatcher,_i=un.ReactCurrentOwner,Le=un.ReactCurrentBatchConfig,st=zn(0);nc=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||Se.current)ge=!0;else{if((e.lanes&t)===0&&(n.flags&128)===0)return ge=!1,V0(e,n,t);ge=(e.flags&131072)!==0?!0:!1}else ge=!1,x&&(n.flags&1048576)!==0&&lf(n,Il,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;Sl(e,n),e=n.pendingProps;var l=yt(n,de.current);vt(n,t),l=Si(null,n,r,e,l,t);var u=wi();return n.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,we(r)?(u=!0,Ml(n)):u=!1,n.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,vi(n),l.updater=eu,n.stateNode=l,l._reactInternals=n,Fo(n,r,e,t),n=Mo(null,n,r,!0,u,t)):(n.tag=0,x&&u&&ii(n),ve(null,n,l,t),n=n.child),n;case 16:r=n.elementType;e:{switch(Sl(e,n),e=n.pendingProps,l=r._init,r=l(r._payload),n.type=r,l=n.tag=j0(r),e=Ve(r,e),l){case 0:n=Do(null,n,r,e,t);break e;case 1:n=Za(null,n,r,e,t);break e;case 11:n=Ya(null,n,r,e,t);break e;case 14:n=Xa(null,n,r,Ve(r.type,e),t);break e}throw Error(g(306,r,""))}return n;case 0:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ve(r,l),Do(e,n,r,l,t);case 1:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ve(r,l),Za(e,n,r,l,t);case 3:e:{if($f(n),e===null)throw Error(g(387));r=n.pendingProps,u=n.memoizedState,l=u.element,cf(e,n),$l(n,r,null,t);var o=n.memoizedState;if(r=o.element,u.isDehydrated)if(u={element:r,isDehydrated:!1,cache:o.cache,pendingSuspenseBoundaries:o.pendingSuspenseBoundaries,transitions:o.transitions},n.updateQueue.baseState=u,n.memoizedState=u,n.flags&256){l=kt(Error(g(423)),n),n=Ga(e,n,r,t,l);break e}else if(r!==l){l=kt(Error(g(424)),n),n=Ga(e,n,r,t,l);break e}else for(Ce=Sn(n.stateNode.containerInfo.firstChild),_e=n,x=!0,Be=null,t=sf(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(gt(),r===l){n=ln(e,n,t);break e}ve(e,n,r,t)}n=n.child}return n;case 5:return df(n),e===null&&zo(n),r=n.type,l=n.pendingProps,u=e!==null?e.memoizedProps:null,o=l.children,Eo(r,l)?o=null:u!==null&&Eo(r,u)&&(n.flags|=32),Vf(e,n),ve(e,n,o,t),n.child;case 6:return e===null&&zo(n),null;case 13:return Bf(e,n,t);case 4:return hi(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=St(n,null,r,t):ve(e,n,r,t),n.child;case 11:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ve(r,l),Ya(e,n,r,l,t);case 7:return ve(e,n,n.pendingProps,t),n.child;case 8:return ve(e,n,n.pendingProps.children,t),n.child;case 12:return ve(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,l=n.pendingProps,u=n.memoizedProps,o=l.value,U(Ul,r._currentValue),r._currentValue=o,u!==null)if(We(u.value,o)){if(u.children===l.children&&!Se.current){n=ln(e,n,t);break e}}else for(u=n.child,u!==null&&(u.return=n);u!==null;){var i=u.dependencies;if(i!==null){o=u.child;for(var a=i.firstContext;a!==null;){if(a.context===r){if(u.tag===1){a=en(-1,t&-t),a.tag=2;var f=u.updateQueue;if(f!==null){f=f.shared;var p=f.pending;p===null?a.next=a:(a.next=p.next,p.next=a),f.pending=a}}u.lanes|=t,a=u.alternate,a!==null&&(a.lanes|=t),To(u.return,t,n),i.lanes|=t;break}a=a.next}}else if(u.tag===10)o=u.type===n.type?null:u.child;else if(u.tag===18){if(o=u.return,o===null)throw Error(g(341));o.lanes|=t,i=o.alternate,i!==null&&(i.lanes|=t),To(o,t,n),o=u.sibling}else o=u.child;if(o!==null)o.return=u;else for(o=u;o!==null;){if(o===n){o=null;break}if(u=o.sibling,u!==null){u.return=o.return,o=u;break}o=o.return}u=o}ve(e,n,l.children,t),n=n.child}return n;case 9:return l=n.type,r=n.pendingProps.children,vt(n,t),l=De(l),r=r(l),n.flags|=1,ve(e,n,r,t),n.child;case 14:return r=n.type,l=Ve(r,n.pendingProps),l=Ve(r.type,l),Xa(e,n,r,l,t);case 15:return If(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ve(r,l),Sl(e,n),n.tag=1,we(r)?(e=!0,Ml(n)):e=!1,vt(n,t),Df(n,r,l),Fo(n,r,l,t),Mo(null,n,r,!0,e,t);case 19:return Qf(e,n,t);case 22:return Uf(e,n,t)}throw Error(g(156,n.tag))};uc=typeof reportError==="function"?reportError:function(e){console.error(e)};uu.prototype.render=Mi.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(g(409));lu(e,n,null,null)};uu.prototype.unmount=Mi.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;Hn(function(){lu(null,e,null,null)}),n[tn]=null}};uu.prototype.unstable_scheduleHydration=function(e){if(e){var n=Is();e={blockedOn:null,target:e,priority:n};for(var t=0;t<dn.length&&n!==0&&n<dn[t].priority;t++);dn.splice(t,0,e),t===0&&Vs(e)}};Ms=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=Ht(n.pendingLanes);t!==0&&(bo(n,t|1),ke(n,G()),(D&6)===0&&(Et=G()+500,Tn()))}break;case 13:Hn(function(){var r=rn(e,1);if(r!==null){var l=he();xe(r,e,1,l)}}),Di(e,1)}};ei=function(e){if(e.tag===13){var n=rn(e,134217728);if(n!==null){var t=he();xe(n,e,134217728,t)}Di(e,134217728)}};Os=function(e){if(e.tag===13){var n=En(e),t=rn(e,n);if(t!==null){var r=he();xe(t,e,n,r)}Di(e,n)}};Is=function(){return O};Us=function(e,n){var t=O;try{return O=e,n()}finally{O=t}};so=function(e,n,t){switch(n){case"input":if(to(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]');for(n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var l=ql(r);if(!l)throw Error(g(90));ps(r),to(r,l)}}}break;case"textarea":hs(e,t);break;case"select":n=t.value,n!=null&&ft(e,!!t.multiple,n,!1)}};Es=zi;Cs=Hn;rv={usingClientEntryPoint:!1,Events:[_r,rt,ql,ws,ks,zi]},xt={findFiberByHostInstance:In,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},lv={bundleType:xt.bundleType,version:xt.version,rendererPackageName:xt.rendererPackageName,rendererConfig:xt.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:un.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=Ns(e),e===null?null:e.stateNode},findFiberByHostInstance:xt.findFiberByHostInstance||nv,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(qn=__REACT_DEVTOOLS_GLOBAL_HOOK__,!qn.isDisabled&&qn.supportsFiber)try{Xl=qn.inject(lv),Xe=qn}catch(e){}}oc=rv,hc=zi});var kc=Qr((Sv,wc)=>{gc();function Sc(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Sc)}catch(e){console.error(e)}}Sc(),wc.exports=Ii});var Ec=Qr((ov)=>{var Nr=Ge(kc(),1);ov.createRoot=Nr.createRoot,ov.hydrateRoot=Nr.hydrateRoot;var uv});var Fc=Ge(Fn(),1),Lc=Ge(Ec(),1);var re=Ge(Fn(),1);var su=Ge(Fn(),1);var Cc=(e)=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),au=(...e)=>e.filter((n,t,r)=>{return Boolean(n)&&n.trim()!==""&&r.indexOf(n)===t}).join(" ").trim();var zr=Ge(Fn(),1);var _c={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Pc=zr.forwardRef(({color:e="currentColor",size:n=24,strokeWidth:t=2,absoluteStrokeWidth:r,className:l="",children:u,iconNode:o,...i},a)=>{return zr.createElement("svg",{ref:a,..._c,width:n,height:n,stroke:e,strokeWidth:r?Number(t)*24/Number(n):t,className:au("lucide",l),...i},[...o.map(([f,p])=>zr.createElement(f,p)),...Array.isArray(u)?u:[u]])});var M=(e,n)=>{let t=su.forwardRef(({className:r,...l},u)=>su.createElement(Pc,{ref:u,iconNode:n,className:au(`lucide-${Cc(e)}`,r),...l}));return t.displayName=`${e}`,t};var Tr=M("Activity",[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]]);var Rr=M("Atom",[["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}],["path",{d:"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z",key:"1l2ple"}],["path",{d:"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z",key:"1wam0m"}]]);var Fr=M("Boxes",[["path",{d:"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z",key:"lc1i9w"}],["path",{d:"m7 16.5-4.74-2.85",key:"1o9zyk"}],["path",{d:"m7 16.5 5-3",key:"va8pkn"}],["path",{d:"M7 16.5v5.17",key:"jnp8gn"}],["path",{d:"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z",key:"8zsnat"}],["path",{d:"m17 16.5-5-3",key:"8arw3v"}],["path",{d:"m17 16.5 4.74-2.85",key:"8rfmw"}],["path",{d:"M17 16.5v5.17",key:"k6z78m"}],["path",{d:"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z",key:"1xygjf"}],["path",{d:"M12 8 7.26 5.15",key:"1vbdud"}],["path",{d:"m12 8 4.74-2.85",key:"3rx089"}],["path",{d:"M12 13.5V8",key:"1io7kd"}]]);var Lr=M("CircleDot",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}]]);var Dr=M("Cpu",[["rect",{width:"16",height:"16",x:"4",y:"4",rx:"2",key:"14l7u7"}],["rect",{width:"6",height:"6",x:"9",y:"9",rx:"1",key:"5aljv4"}],["path",{d:"M15 2v2",key:"13l42r"}],["path",{d:"M15 20v2",key:"15mkzm"}],["path",{d:"M2 15h2",key:"1gxd5l"}],["path",{d:"M2 9h2",key:"1bbxkp"}],["path",{d:"M20 15h2",key:"19e6y8"}],["path",{d:"M20 9h2",key:"19tzq7"}],["path",{d:"M9 2v2",key:"165o2o"}],["path",{d:"M9 20v2",key:"i2bqo8"}]]);var Pt=M("Eraser",[["path",{d:"m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21",key:"182aya"}],["path",{d:"M22 21H7",key:"t4ddhn"}],["path",{d:"m5 11 9 9",key:"1mo9qw"}]]);var Mr=M("FlaskConical",[["path",{d:"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2",key:"18mbvz"}],["path",{d:"M6.453 15h11.094",key:"3shlmq"}],["path",{d:"M8.5 2h7",key:"csnxdl"}]]);var Nt=M("GitBranch",[["line",{x1:"6",x2:"6",y1:"3",y2:"15",key:"17qcm7"}],["circle",{cx:"18",cy:"6",r:"3",key:"1h7g24"}],["circle",{cx:"6",cy:"18",r:"3",key:"fqmcym"}],["path",{d:"M18 9a9 9 0 0 1-9 9",key:"n2h4wq"}]]);var Or=M("History",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}],["path",{d:"M12 7v5l4 2",key:"1fdv2h"}]]);var Rn=M("Layers",[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",key:"zw3jo"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",key:"1wduqc"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",key:"kqbvx6"}]]);var Ir=M("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);var Ur=M("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]);var on=M("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);var Vr=M("Thermometer",[["path",{d:"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z",key:"17jzev"}]]);var zt=M("Waves",[["path",{d:"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",key:"knzxuh"}],["path",{d:"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",key:"2jd2cc"}],["path",{d:"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",key:"rd2r6e"}]]);var $r=M("Zap",[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",key:"1xq2db"}]]);var Nc=Ge(Fn(),1),iv=Symbol.for("react.element");var av=Object.prototype.hasOwnProperty,sv=Nc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,fv={key:!0,ref:!0,__self:!0,__source:!0};function zc(e,n,t){var r,l={},u=null,o=null;t!==void 0&&(u=""+t),n.key!==void 0&&(u=""+n.key),n.ref!==void 0&&(o=n.ref);for(r in n)av.call(n,r)&&!fv.hasOwnProperty(r)&&(l[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)l[r]===void 0&&(l[r]=n[r]);return{$$typeof:iv,type:e,key:u,ref:o,props:l,_owner:sv.current}}var m=zc,S=zc;var te=()=>({re:0,im:0}),cu=(e,n)=>({re:e.re+n.re,im:e.im+n.im}),Rt=(e,n)=>({re:e.re*n.re-e.im*n.im,im:e.re*n.im+e.im*n.re}),cv=(e,n)=>({re:e.re*n,im:e.im*n}),fu=1/Math.SQRT2,Tc={H:"Hadamard",X:"NOT",Y:"Pauli-Y",Z:"Pauli-Z",S:"Fase S",T:"Fase T",RX:"Rotação X",RY:"Rotação Y",RZ:"Rotação Z",CNOT:"CNOT"},Tt=Math.PI/2;function dv(e){let n={re:0,im:1},t={re:Math.cos(Tt/4),im:Math.sin(Tt/4)},r={re:Math.cos(Tt/4),im:-Math.sin(Tt/4)},l=Math.cos(Tt/2),u=Math.sin(Tt/2);switch(e){case"H":return[[{re:fu,im:0},{re:fu,im:0}],[{re:fu,im:0},{re:-fu,im:0}]];case"X":return[[te(),{re:1,im:0}],[{re:1,im:0},te()]];case"Y":return[[te(),{re:0,im:-1}],[{re:0,im:1},te()]];case"Z":return[[{re:1,im:0},te()],[te(),{re:-1,im:0}]];case"S":return[[{re:1,im:0},te()],[te(),n]];case"T":return[[{re:1,im:0},te()],[te(),t]];case"RX":return[[{re:l,im:0},{re:0,im:-u}],[{re:0,im:-u},{re:l,im:0}]];case"RY":return[[{re:l,im:0},{re:-u,im:0}],[{re:u,im:0},{re:l,im:0}]];case"RZ":return[[r,te()],[te(),t]];default:return[[{re:1,im:0},te()],[te(),{re:1,im:0}]]}}function pv(e,n){let t=e.map((u)=>({...u}));if(n.gate==="CNOT"&&n.control!==void 0){let u=4-n.control,o=4-n.target,i=e.map((a)=>({...a}));for(let a=0;a<32;a++)if(a>>u&1){let f=a^1<<o;i[f]=e[a]}return i}let r=dv(n.gate),l=4-n.target;for(let u=0;u<32;u++)if((u>>l&1)===0){let o=u|1<<l,i=e[u],a=e[o];t[u]=cu(Rt(r[0][0],i),Rt(r[0][1],a)),t[o]=cu(Rt(r[1][0],i),Rt(r[1][1],a))}return t}function vv(e){let n=Array.from({length:32},(t,r)=>r===0?{re:1,im:0}:te());for(let t of e)n=pv(n,t);return n}var Ui=(e)=>e.toString(2).padStart(5,"0"),Rc=()=>new Date().toLocaleTimeString("pt-BR",{hour12:!1}),Br=(e)=>(e*100).toFixed(1).replace(".",",")+"%";function hv({x:e,y:n,z:t,label:r}){let l=re.useRef(null);return re.useEffect(()=>{let u=l.current;if(!u)return;let o=u.getContext("2d");if(!o)return;let i=280,a=280,f=140,p=140,v=104;o.clearRect(0,0,i,a),o.strokeStyle="rgba(0,255,136,.28)",o.lineWidth=1;for(let C of[-0.66,-0.33,0,0.33,0.66])o.beginPath(),o.ellipse(f,p,v,Math.abs(v*0.32*(1-Math.abs(C)))+18,0,0,Math.PI*2),o.stroke(),o.beginPath(),o.ellipse(f,p,v*(1-Math.abs(C)*0.55),v,0,0,Math.PI*2),o.stroke();o.beginPath(),o.arc(f,p,v,0,Math.PI*2),o.strokeStyle="#00ff88",o.lineWidth=2,o.stroke(),o.fillStyle="#8fb8a2",o.font="11px JetBrains Mono",o.textAlign="center",o.fillText("|0⟩",f,p-v-8),o.fillText("|1⟩",f,p+v+18),o.fillText("|+⟩",f+v+14,p+4),o.fillText("|-⟩",f-v-14,p+4);let h=f+e*v,k=p-t*v;o.setLineDash([4,5]),o.strokeStyle="rgba(0,255,136,.45)",o.beginPath(),o.moveTo(f,p),o.lineTo(h,k),o.stroke(),o.setLineDash([]),o.strokeStyle="#00ff88",o.lineWidth=3,o.beginPath(),o.moveTo(f,p),o.lineTo(h,k),o.stroke(),o.fillStyle="#00ff88",o.shadowColor="#00ff88",o.shadowBlur=18,o.beginPath(),o.arc(h,k,7,0,Math.PI*2),o.fill(),o.shadowBlur=0,o.fillStyle="#eafff3",o.font="bold 12px JetBrains Mono",o.fillText(r,f,22)},[e,n,t,r]),m("canvas",{ref:l,width:280,height:280,className:"mx-auto h-auto w-full max-w-[280px]","aria-label":`Esfera de Bloch do ${r}`})}function Vi(){let[e,n]=re.useState([]),[t,r]=re.useState(0),[l,u]=re.useState(1),[o,i]=re.useState(0),[a,f]=re.useState([{time:Rc(),text:"Simulador iniciado em |00000⟩. Nenhum hardware físico em uso.",kind:"system"}]),[p,v]=re.useState(0),[h,k]=re.useState(null),[C,E]=re.useState("Selecione um qubit e aplique uma porta para ver o vetor de estado se mover."),L=re.useMemo(()=>vv(e),[e]),c=re.useMemo(()=>Array.from({length:5},(w,T)=>{let A=4-T,I=0;for(let b=0;b<32;b++)if(b>>A&1)I+=L[b].re**2+L[b].im**2;return{p1:I,p0:1-I,state:I<0.001?"|0⟩":I>0.999?"|1⟩":"SUPERPOSIÇÃO",sup:I>=0.001&&I<=0.999}}),[L]),s=re.useMemo(()=>{let w=4-o,T=te(),A=0;for(let Q=0;Q<32;Q++){if(Q>>w&1)continue;let ie=L[Q],Ft=L[Q|1<<w];T=cu(T,Rt(ie,{re:Ft.re,im:-Ft.im})),A+=ie.re**2+ie.im**2}let I=2*T.re,b=-2*T.im,B=2*A-1,Ne=Math.hypot(I,b,B)||1,Xn=0.5*(1+I*I+b*b+B*B);return{x:I,y:b,z:B,theta:Math.acos(Math.max(-1,Math.min(1,B/Ne)))*180/Math.PI,phi:Math.atan2(b,I)*180/Math.PI,r:Ne,purity:Xn}},[L,o]),d=re.useMemo(()=>Array.from({length:5},(w,T)=>{let A=4-T,I=te(),b=0;for(let Q=0;Q<32;Q++){if(Q>>A&1)continue;let ie=L[Q],Ft=L[Q|1<<A];I=cu(I,Rt(ie,{re:Ft.re,im:-Ft.im})),b+=ie.re**2+ie.im**2}let B=2*I.re,Ne=-2*I.im,Xn=2*b-1;return 0.5*(1+B*B+Ne*Ne+Xn*Xn)}).some((w)=>w<0.99),[L]),y=(w,T="gate")=>f((A)=>[{time:Rc(),text:w,kind:T},...A].slice(0,80)),P=(w,T)=>{n((A)=>[...A,...w]),y(T),E(T+" — observe as probabilidades e o vetor de Bloch.")},z=(w)=>{if(w==="CNOT"){if(l===t){E("Para o CNOT, escolha um qubit de controle diferente do alvo.");return}P([{gate:w,target:t,control:l}],`CNOT · controle Q${l} → alvo Q${t}`)}else P([{gate:w,target:t}],`${w} (${Tc[w]}) em Q${t}`)},N=()=>{P([{gate:"H",target:0},{gate:"CNOT",target:1,control:0}],"Emaranhamento: H em Q0 + CNOT Q0 → Q1 · estado Bell |Φ+⟩")},R=()=>{P([0,1,2,3,4].map((w)=>({gate:"H",target:w})),"Superposição total: H em Q0–Q4 · 32 estados ao mesmo tempo")},Z=()=>{let w=[{gate:"H",target:o},{gate:"H",target:o}];n((T)=>[...T,...w]),y(`Interferência: H + H em Q${o} · as amplitudes se cancelam e voltam para |0⟩`),E(`Interferência em Q${o}: H + H cancelou a superposição. Compare o estado antes e depois.`)},F=()=>{let w=L.map((B)=>B.re**2+B.im**2),T=Math.random(),A=0;for(let B=0;B<32;B++)if(T-=w[B],T<=0){A=B;break}let I=Ui(A);k({binary:I,decimal:A}),v((B)=>B+1),n((B)=>[...B]);let b=I.split("").map((B,Ne)=>({gate:"X",target:Ne})).filter((B,Ne)=>I[Ne]==="1");n(b),y(`MEDIÇÃO TOTAL → ${I} · decimal ${A} · superposição colapsada`,"measure"),E(`Medição total colapsou o estado para |${I}⟩. A superposição foi destruída.`)},Oe=()=>{let w=c[t].p1,T=Math.random()<w?1:0,A=4-t,I=L.map((Q,ie)=>(ie>>A&1)===T?Q:te()),b=Math.sqrt(I.reduce((Q,ie)=>Q+ie.re**2+ie.im**2,0))||1,B=I.map((Q)=>cv(Q,1/b)),Ne=Ui(B.findIndex((Q)=>Q.re**2+Q.im**2>0.999)??0),Xn=Ne.split("").map((Q,ie)=>({gate:"X",target:ie})).filter((Q,ie)=>Ne[ie]==="1");n(Xn),v((Q)=>Q+1),y(`MEDIÇÃO Q${t} → ${T} · o qubit colapsou para |${T}⟩`,"measure"),E(`Q${t} medido: ${T}. Apenas esse qubit colapsou; os demais mantêm suas probabilidades.`)},du=()=>{if(!e.length)return;let w=e[e.length-1];n((T)=>T.slice(0,-1)),y(`Desfeito: ${w.gate} em Q${w.target}`,"system"),E("Última porta desfeita. O estado foi recalculado do início do circuito.")},Dc=()=>{n([]),k(null),y("Circuito limpo · estado resetado para |00000⟩","system"),E("Circuito limpo. O registrador voltou para |00000⟩.")},$i=L.map((w,T)=>({binary:Ui(T),prob:w.re**2+w.im**2,amp:w})).filter((w)=>w.prob>0.0005).sort((w,T)=>T.prob-w.prob),Mc=["H","X","Y","Z","S","T","RX","RY","RZ","CNOT"],Oc=[["Qubits supercondutores","Circuitos que se comportam como átomos artificiais e guardam 0, 1 ou uma combinação dos dois."],["Diluição / Criostato","Refrigeração próxima do zero absoluto para reduzir ruído térmico."],["Linhas de controle de micro-ondas","Pulsos que giram o estado do qubit, como as portas deste simulador."],["Lasers","Em algumas plataformas, usados para preparar e controlar qubits."],["Leitura / Medição","Amplifica um sinal minúsculo e registra 0 ou 1. Medir colapsa a superposição."],["Blindagem magnética","Protege os qubits de campos externos que poderiam mudar o estado."],["Eletrônica de controle","Gera pulsos com precisão de nanossegundos e sincroniza o experimento."],["Software de calibração","Mede erros, ajusta frequências e mantém o processador afinado."]];return m("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)"},className:"min-h-[100dvh] bg-[var(--bg)] text-[var(--text)]",children:S("div",{className:"relative overflow-x-clip",children:[m("div",{className:"pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(0,255,136,.14),transparent_65%)]"}),S("header",{className:"relative mx-auto max-w-7xl px-3 pt-5 sm:px-6 sm:pt-7",children:[m("p",{className:"text-center text-[10px] font-bold tracking-[0.18em] text-[var(--muted)] sm:text-xs",children:"SIMULADOR EDUCACIONAL — imita o comportamento de um QPU real, não é chip físico."}),S("div",{className:"mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",children:[S("div",{children:[S("div",{className:"flex items-center gap-2 text-[var(--neon)]",children:[m(Dr,{size:22}),m("span",{className:"text-xs font-bold tracking-[0.28em]",children:"PROCESSOR QUANTUM"})]}),S("h1",{className:"mt-2 text-[clamp(2rem,7vw,4.2rem)] font-bold leading-[0.9] tracking-tight",children:["PROCESSOR ",m("span",{className:"neon-text",children:"QUANTUM"})]}),m("p",{className:"mt-2 text-sm font-bold tracking-[0.18em] text-[var(--muted)]",children:"SIMULADOR EDUCACIONAL"})]}),S("div",{className:"flex flex-wrap items-center gap-2",children:[S("span",{className:"chip flex items-center gap-2 bg-[var(--surface-2)]",children:[m("span",{className:"h-2 w-2 rounded-full bg-[var(--neon)] pulsing"}),"SIMULADOR ATIVO • TRAVADO NO MÁXIMO"]}),m("span",{className:"chip bg-[var(--neon)] font-bold text-black",children:"5 QUBITS • SUPERPOSIÇÃO • EMARANHAMENTO • INTERFERÊNCIA"})]})]}),m("p",{className:"mt-4 max-w-3xl text-sm leading-relaxed text-[var(--muted)]",children:"Um laboratório de bolso para entender como um processador quântico pensa: aplique portas, veja o vetor girar, emaranhe qubits e meça o colapso — sem prometer hardware, lucro ou compra."})]}),S("main",{className:"mx-auto max-w-7xl space-y-4 px-3 py-5 sm:px-6",children:[S("div",{className:"panel p-4 sm:p-5",children:[S("div",{className:"flex flex-wrap items-center justify-between gap-2",children:[S("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Tr,{size:19,className:"text-[var(--neon)]"}),"REGISTRADOR DE QUBITS"]}),S("span",{className:"mono text-xs text-[var(--muted)]",children:["estado atual: |",c.map((w)=>w.state==="|1⟩"?"1":"0").join(""),"⟩ em base computacional"]})]}),m("div",{className:"mt-4 grid gap-3 sm:grid-cols-5",children:c.map((w,T)=>S("button",{onClick:()=>{i(T),r(T),E(`Q${T} selecionado para a esfera de Bloch e como alvo das portas.`)},className:`panel-2 p-3 text-left ${o===T?"border-[var(--neon)] shadow-[0_0_22px_rgba(0,255,136,.18)]":""}`,"aria-pressed":o===T,children:[S("div",{className:"flex items-center justify-between",children:[S("span",{className:"mono font-bold",children:["Q",T]}),m("span",{className:"text-[10px] text-[var(--muted)]",children:o===T?"SELECIONADO":"TOCAR P/ SELECIONAR"})]}),m("div",{className:`mt-3 text-2xl font-bold ${w.sup?"neon-text":""}`,children:w.state}),S("div",{className:"mt-3",children:[S("div",{className:"flex justify-between text-[10px] text-[var(--muted)]",children:[S("span",{children:["|0⟩ ",Br(w.p0)]}),S("span",{children:["|1⟩ ",Br(w.p1)]})]}),m("div",{className:"mt-1 h-2 overflow-hidden rounded-full bg-black",children:m("div",{className:`h-full rounded-full bg-[var(--neon)] ${w.sup?"pulsing":""}`,style:{width:`${w.p1*100}%`}})})]}),S("div",{className:"mt-3 grid grid-cols-2 gap-1 text-center text-[11px] mono",children:[S("span",{className:"rounded bg-black py-1",children:["P(0) ",Br(w.p0)]}),S("span",{className:"rounded bg-black py-1",children:["P(1) ",Br(w.p1)]})]})]},T))}),S("p",{className:"mt-3 text-xs leading-relaxed text-[var(--muted)]",children:["A barra mostra a chance de medir ",m("b",{className:"text-[var(--text)]",children:"|1⟩"}),". Verde pulsante = superposição: o qubit ainda não escolheu um valor."]})]}),S("div",{className:"grid gap-4 lg:grid-cols-5",children:[S("section",{className:"panel p-4 sm:p-5 lg:col-span-3",children:[S("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m($r,{size:19,className:"text-[var(--neon)]"}),"PORTAS QUÂNTICAS"]}),m("p",{className:"mt-1 text-xs text-[var(--muted)]",children:"Aplicam uma operação no qubit alvo e recalculam o vetor de estado completo."}),S("div",{className:"mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3",children:[S("label",{className:"text-xs font-bold text-[var(--muted)]",children:["QUBIT ALVO",m("select",{value:t,onChange:(w)=>r(Number(w.target.value)),className:"mt-1 w-full rounded-lg border border-[var(--line)] bg-black p-2.5 text-sm text-white",children:[0,1,2,3,4].map((w)=>S("option",{value:w,children:["Q",w]},w))})]}),S("label",{className:"text-xs font-bold text-[var(--muted)]",children:["CONTROLE · CNOT",m("select",{value:l,onChange:(w)=>u(Number(w.target.value)),className:"mt-1 w-full rounded-lg border border-[var(--line)] bg-black p-2.5 text-sm text-white",children:[0,1,2,3,4].map((w)=>S("option",{value:w,children:["Q",w," ",w===t?"(igual ao alvo)":""]},w))})]}),S("div",{className:"rounded-lg border border-[var(--line)] bg-black p-2.5 text-xs",children:[m("span",{className:"text-[var(--muted)]",children:"ALVO ATUAL"}),S("div",{className:"mono mt-1 text-sm",children:["Q",t," → ",c[t].state]})]})]}),m("div",{className:"mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10",children:Mc.map((w)=>m("button",{onClick:()=>z(w),className:"btn mono py-3 text-base",children:w},w))}),S("p",{className:"mt-3 text-xs leading-relaxed text-[var(--muted)]",children:[m("b",{className:"text-[var(--text)]",children:Tc[t===t?"H":"H"]})," · H cria superposição · X inverte 0/1 · Z, S e T mudam a fase · RX/RY/RZ giram 90° · CNOT liga dois qubits."]}),S("div",{className:"mt-4 grid gap-2 sm:grid-cols-2",children:[S("button",{onClick:N,className:"btn btn-primary flex items-center justify-center gap-2",children:[m(Nt,{size:17}),"CRIAR EMARANHAMENTO"]}),S("button",{onClick:R,className:"btn flex items-center justify-center gap-2",children:[m(on,{size:17}),"SUPERPOSIÇÃO TOTAL"]}),S("button",{onClick:Z,className:"btn flex items-center justify-center gap-2",children:[m(zt,{size:17}),"TESTAR INTERFERÊNCIA"]}),S("button",{onClick:Oe,className:"btn flex items-center justify-center gap-2",children:[m(Lr,{size:17}),"MEDIR 1 QUBIT · Q",t]})]}),S("button",{onClick:F,className:"btn btn-primary mt-2 flex w-full items-center justify-center gap-2 py-3 text-base",children:[m(Ir,{size:18}),"MEDIR TUDO"]}),h&&S("div",{className:"mt-3 rounded-xl border border-[var(--neon)] bg-black p-3 text-center",children:[m("div",{className:"text-[11px] tracking-[0.2em] text-[var(--muted)]",children:"ÚLTIMA MEDIÇÃO TOTAL"}),m("div",{className:"mono mt-1 text-3xl font-bold neon-text [overflow-wrap:anywhere]",children:h.binary}),S("div",{className:"mono mt-1 text-xs text-[var(--muted)]",children:["decimal ",h.decimal," · 5 bits"]})]}),m("div",{className:"mt-3 rounded-xl bg-black p-3 text-xs leading-relaxed text-[var(--muted)]",role:"status",children:C})]}),S("section",{className:"panel p-4 sm:p-5 lg:col-span-2",children:[S("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Rr,{size:19,className:"text-[var(--neon)]"}),"ESFERA DE BLOCH · Q",o]}),m("p",{className:"mt-1 text-xs text-[var(--muted)]",children:"O vetor mostra a direção do qubit selecionado. Aplique H, X ou Z e veja ele se mover."}),m("div",{className:"mt-2",children:m(hv,{x:s.x,y:s.y,z:s.z,label:`Q${o} · ${c[o].state}`})}),S("div",{className:"grid grid-cols-3 gap-2 text-center mono text-xs",children:[S("div",{className:"panel-2 p-2",children:["θ",m("br",{}),S("b",{className:"text-sm text-[var(--neon)]",children:[s.theta.toFixed(0),"°"]})]}),S("div",{className:"panel-2 p-2",children:["φ",m("br",{}),S("b",{className:"text-sm text-[var(--neon)]",children:[s.phi.toFixed(0),"°"]})]}),S("div",{className:"panel-2 p-2",children:["|v|",m("br",{}),m("b",{className:"text-sm text-[var(--neon)]",children:s.r.toFixed(2)})]})]}),m("p",{className:"mt-3 text-xs leading-relaxed text-[var(--muted)]",children:"Vetor curto (|v| < 1) pode indicar que o qubit está emaranhado: parte da informação vive na relação entre qubits, não em um só."})]})]}),S("section",{className:"panel p-4 sm:p-5",children:[S("div",{className:"flex flex-wrap items-center justify-between gap-3",children:[S("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Rn,{size:19,className:"text-[var(--neon)]"}),"CIRCUITO QUÂNTICO"]}),S("div",{className:"flex gap-2",children:[S("button",{onClick:du,className:"btn flex items-center gap-1 !py-2 text-xs",children:[m(Ur,{size:14}),"DESFAZER ÚLTIMA PORTA"]}),S("button",{onClick:Dc,className:"btn flex items-center gap-1 !py-2 text-xs",children:[m(Pt,{size:14}),"LIMPAR CIRCUITO"]})]})]}),m("div",{className:"mt-4 overflow-x-auto pb-1",children:m("div",{className:"min-w-[560px]",children:[0,1,2,3,4].map((w)=>S("div",{className:"flex min-h-[52px] items-center gap-2 border-b border-[var(--line)] py-1",children:[S("span",{className:"mono w-10 shrink-0 text-sm font-bold",children:["Q",w]}),m("span",{className:"h-px flex-1 bg-[var(--line)]"}),S("div",{className:"flex gap-1.5",children:[e.map((T,A)=>T.target===w||T.control===w?m("span",{className:`flex h-9 min-w-9 items-center justify-center rounded-lg border px-1 text-xs font-bold ${T.control===w?"border-dashed bg-black text-[var(--muted)]":"bg-[var(--neon)] text-black"}`,title:T.gate,children:T.control===w?"●":T.gate},A):m("span",{className:"h-9 w-9 shrink-0 opacity-0",children:"·"},A)),e.length===0&&m("span",{className:"text-xs text-[var(--muted)]",children:"nenhuma porta aplicada"})]})]},w))})}),m("p",{className:"mt-2 text-xs text-[var(--muted)]",children:"Leia da esquerda para a direita. ● marca o controle do CNOT. O circuito é recalculado do zero a cada desfazer."})]}),S("div",{className:"grid gap-4 md:grid-cols-3",children:[S("section",{className:"panel p-4 sm:p-5",children:[m(Nt,{className:"text-[var(--neon)]"}),m("h3",{className:"mt-2 font-bold",children:"EMARANHAMENTO"}),m("p",{className:"mt-2 text-sm leading-relaxed text-[var(--muted)]",children:"H em Q0 + CNOT Q0 → Q1 cria o estado Bell:"}),m("p",{className:"mono mt-3 rounded-lg bg-black p-3 text-center text-sm text-[var(--neon)] [overflow-wrap:anywhere]",children:"|Φ+⟩ = (|00⟩ + |11⟩) / √2"}),m("p",{className:"mt-3 text-sm leading-relaxed text-[var(--muted)]",children:"Se medir Q0 e der 0, Q1 já será 0. Se der 1, Q1 já será 1. Não é mensagem instantânea: é correlação que só aparece ao comparar os resultados."}),m("button",{onClick:N,className:"btn btn-primary mt-3 w-full",children:"APLICAR H + CNOT AGORA"})]}),S("section",{className:"panel p-4 sm:p-5",children:[m(on,{className:"text-[var(--neon)]"}),m("h3",{className:"mt-2 font-bold",children:"SUPERPOSIÇÃO · 2⁵ = 32 ESTADOS"}),m("p",{className:"mt-2 text-sm leading-relaxed text-[var(--muted)]",children:"Com H nos 5 qubits, o registrador segura 32 possibilidades ao mesmo tempo — até a medição escolher uma."}),m("div",{className:"mt-3 max-h-44 overflow-y-auto rounded-lg bg-black p-2 text-xs mono",children:$i.length?$i.map((w)=>S("div",{className:"flex justify-between gap-2 border-b border-[var(--line)] py-1",children:[S("span",{children:["|",w.binary,"⟩"]}),m("span",{className:"text-[var(--neon)]",children:Br(w.prob)})]},w.binary)):m("p",{className:"text-[var(--muted)]",children:"Aplique a superposição total para listar os estados."})}),m("button",{onClick:R,className:"btn mt-3 w-full",children:"SUPERPOSIÇÃO TOTAL"})]}),S("section",{className:"panel p-4 sm:p-5",children:[m(zt,{className:"text-[var(--neon)]"}),m("h3",{className:"mt-2 font-bold",children:"INTERFERÊNCIA"}),m("p",{className:"mt-2 text-sm leading-relaxed text-[var(--muted)]",children:"H + H cancela: a primeira porta espalha as amplitudes; a segunda faz as ondas se somarem em |0⟩ e se cancelarem em |1⟩."}),S("p",{className:"mono mt-3 rounded-lg bg-black p-3 text-center text-[var(--neon)]",children:["H · H · Q",o," → |0⟩"]}),m("p",{className:"mt-3 text-sm text-[var(--muted)]",children:"É assim que algoritmos quânticos amplificam a resposta certa e apagam as erradas."}),m("button",{onClick:Z,className:"btn mt-3 w-full",children:"TESTAR INTERFERÊNCIA"})]})]}),S("section",{className:"panel p-4 sm:p-5",children:[S("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Mr,{size:19,className:"text-[var(--neon)]"}),"MEDIÇÃO"]}),m("p",{className:"mt-2 text-sm leading-relaxed text-[var(--muted)]",children:"Medir destrói a superposição. O resultado é aleatório, mas ponderado pelas probabilidades: um estado com 90% de chance de |1⟩ quase sempre devolve 1. Depois do colapso, o qubit fica no valor medido."}),S("div",{className:"mt-3 flex flex-wrap gap-2",children:[m("button",{onClick:F,className:"btn btn-primary",children:"MEDIR TUDO"}),S("button",{onClick:Oe,className:"btn",children:["MEDIR 1 QUBIT · Q",t]})]})]}),S("div",{className:"grid gap-4 lg:grid-cols-5",children:[S("section",{className:"panel p-4 sm:p-5 lg:col-span-3",children:[S("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Fr,{size:19,className:"text-[var(--neon)]"}),"COMPONENTES REAIS DE UM QPU"]}),m("p",{className:"mt-1 text-xs text-[var(--muted)]",children:"Lista educativa. No simulador, esses itens são representados — não fabricados."}),m("div",{className:"mt-4 space-y-3",children:Oc.map(([w,T],A)=>S("div",{className:"flex gap-3",children:[m("span",{className:"mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-xs text-[var(--neon)]",children:String(A+1).padStart(2,"0")}),S("div",{children:[m("h3",{className:"text-sm font-bold",children:w}),m("p",{className:"text-sm leading-relaxed text-[var(--muted)]",children:T})]})]},w))})]}),S("div",{className:"space-y-4 lg:col-span-2",children:[S("section",{className:"panel p-4 sm:p-5",children:[S("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Vr,{size:19,className:"text-[var(--neon)]"}),"PAINEL DE STATUS"]}),m("dl",{className:"mt-4 space-y-3 text-sm",children:[["Qubits ativos","5 / 5"],["Portas aplicadas",String(e.length)],["Medições feitas",String(p)],["Emaranhamento",d?"SIM":"NÃO"],["Modo","TRAVADO NO MÁXIMO"]].map(([w,T])=>S("div",{className:"flex items-center justify-between border-b border-[var(--line)] pb-2",children:[m("dt",{className:"text-[var(--muted)]",children:w}),m("dd",{className:"mono font-bold text-[var(--neon)]",children:T})]},w))}),m("p",{className:"mt-3 text-xs text-[var(--muted)]",children:"Não há botão de desligar: este é um simulador educacional, sempre pronto para um novo experimento."})]}),S("section",{className:"panel p-4 sm:p-5",children:[S("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Or,{size:19,className:"text-[var(--neon)]"}),"LOG QUÂNTICO"]}),S("button",{onClick:()=>{f([]),E("Log limpo.")},className:"btn mt-3 flex items-center gap-1 !py-2 text-xs",children:[m(Pt,{size:14}),"LIMPAR LOG"]}),m("div",{className:"mt-3 max-h-64 space-y-2 overflow-y-auto pr-1",children:a.length?a.map((w,T)=>S("div",{className:"rounded-lg bg-black p-2.5 text-xs leading-relaxed",children:[m("span",{className:"mono text-[var(--neon)]",children:w.time})," · ",m("span",{className:"text-[var(--muted)]",children:w.kind==="measure"?"MEDIÇÃO":w.kind==="system"?"SISTEMA":"PORTA"}),m("div",{className:"[overflow-wrap:anywhere]",children:w.text})]},T)):m("p",{className:"text-xs text-[var(--muted)]",children:"Log vazio. Aplique uma porta para registrar aqui."})})]})]})]}),S("footer",{className:"pb-4 pt-2 text-center text-xs leading-relaxed text-[var(--muted)]",children:["PROCESSOR QUANTUM · Simulador educacional. Nenhum cálculo aqui usa chip físico, e nenhum resultado promete hardware real, lucro ou compra.",m("br",{}),"Experimente: H → CNOT → meça. Depois, limpe o circuito e tente de novo."]})]})]})})}Lc.createRoot(document.getElementById("root")).render(m(Fc.default.StrictMode,{children:m(Vi,{})}));
</script>
  <script>(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html>
<!DOCTYPE html>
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
  <script>(function installDevicePermissionRuntime() {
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
  <style>@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;800;900&family=Share+Tech+Mono&display=swap');

*, ::before, ::after{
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

::backdrop{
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

.pointer-events-none{
  pointer-events: none;
}

.fixed{
  position: fixed;
}

.absolute{
  position: absolute;
}

.relative{
  position: relative;
}

.sticky{
  position: sticky;
}

.inset-0{
  inset: 0px;
}

.left-3{
  left: 0.75rem;
}

.top-3\.5{
  top: 0.875rem;
}

.top-\[var\(--safe-area-inset-top\)\]{
  top: var(--safe-area-inset-top);
}

.z-0{
  z-index: 0;
}

.z-10{
  z-index: 10;
}

.z-40{
  z-index: 40;
}

.col-span-2{
  grid-column: span 2 / span 2;
}

.mx-auto{
  margin-left: auto;
  margin-right: auto;
}

.ml-auto{
  margin-left: auto;
}

.mt-1{
  margin-top: 0.25rem;
}

.mt-2{
  margin-top: 0.5rem;
}

.mt-3{
  margin-top: 0.75rem;
}

.mt-4{
  margin-top: 1rem;
}

.mt-5{
  margin-top: 1.25rem;
}

.mt-6{
  margin-top: 1.5rem;
}

.mt-7{
  margin-top: 1.75rem;
}

.block{
  display: block;
}

.inline-block{
  display: inline-block;
}

.flex{
  display: flex;
}

.inline-flex{
  display: inline-flex;
}

.grid{
  display: grid;
}

.hidden{
  display: none;
}

.h-10{
  height: 2.5rem;
}

.h-2{
  height: 0.5rem;
}

.h-28{
  height: 7rem;
}

.h-8{
  height: 2rem;
}

.h-\[260px\]{
  height: 260px;
}

.h-\[280px\]{
  height: 280px;
}

.h-fit{
  height: -moz-fit-content;
  height: fit-content;
}

.h-full{
  height: 100%;
}

.max-h-\[280px\]{
  max-height: 280px;
}

.w-10{
  width: 2.5rem;
}

.w-2{
  width: 0.5rem;
}

.w-8{
  width: 2rem;
}

.w-full{
  width: 100%;
}

.min-w-0{
  min-width: 0px;
}

.max-w-2xl{
  max-width: 42rem;
}

.max-w-7xl{
  max-width: 80rem;
}

.max-w-\[88\%\]{
  max-width: 88%;
}

.flex-1{
  flex: 1 1 0%;
}

.shrink-0{
  flex-shrink: 0;
}

.cursor-not-allowed{
  cursor: not-allowed;
}

.resize{
  resize: both;
}

.grid-cols-2{
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.grid-cols-3{
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.flex-wrap{
  flex-wrap: wrap;
}

.place-items-center{
  place-items: center;
}

.items-start{
  align-items: flex-start;
}

.items-center{
  align-items: center;
}

.justify-center{
  justify-content: center;
}

.justify-between{
  justify-content: space-between;
}

.gap-1{
  gap: 0.25rem;
}

.gap-2{
  gap: 0.5rem;
}

.gap-3{
  gap: 0.75rem;
}

.gap-4{
  gap: 1rem;
}

.gap-5{
  gap: 1.25rem;
}

.gap-6{
  gap: 1.5rem;
}

.space-y-2 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.5rem * var(--tw-space-y-reverse));
}

.space-y-3 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.75rem * var(--tw-space-y-reverse));
}

.overflow-hidden{
  overflow: hidden;
}

.overflow-x-auto{
  overflow-x: auto;
}

.overflow-y-auto{
  overflow-y: auto;
}

.overflow-x-clip{
  overflow-x: clip;
}

.whitespace-nowrap{
  white-space: nowrap;
}

.rounded-2xl{
  border-radius: 1rem;
}

.rounded-full{
  border-radius: 9999px;
}

.rounded-lg{
  border-radius: 0.5rem;
}

.rounded-xl{
  border-radius: 0.75rem;
}

.border{
  border-width: 1px;
}

.border-b{
  border-bottom-width: 1px;
}

.border-t{
  border-top-width: 1px;
}

.border-dashed{
  border-style: dashed;
}

.border-\[\#222\]{
  --tw-border-opacity: 1;
  border-color: rgb(34 34 34 / var(--tw-border-opacity, 1));
}

.border-\[var\(--danger\)\]{
  border-color: var(--danger);
}

.border-\[var\(--line\)\]{
  border-color: var(--line);
}

.bg-\[\#0b1a11\]{
  --tw-bg-opacity: 1;
  background-color: rgb(11 26 17 / var(--tw-bg-opacity, 1));
}

.bg-\[\#101010\]{
  --tw-bg-opacity: 1;
  background-color: rgb(16 16 16 / var(--tw-bg-opacity, 1));
}

.bg-\[\#111\]{
  --tw-bg-opacity: 1;
  background-color: rgb(17 17 17 / var(--tw-bg-opacity, 1));
}

.bg-\[var\(--accent\)\]{
  background-color: var(--accent);
}

.bg-black{
  --tw-bg-opacity: 1;
  background-color: rgb(0 0 0 / var(--tw-bg-opacity, 1));
}

.bg-black\/30{
  background-color: rgb(0 0 0 / 0.3);
}

.bg-black\/40{
  background-color: rgb(0 0 0 / 0.4);
}

.bg-black\/50{
  background-color: rgb(0 0 0 / 0.5);
}

.bg-black\/60{
  background-color: rgb(0 0 0 / 0.6);
}

.bg-black\/85{
  background-color: rgb(0 0 0 / 0.85);
}

.bg-white\/70{
  background-color: rgb(255 255 255 / 0.7);
}

.p-3{
  padding: 0.75rem;
}

.p-4{
  padding: 1rem;
}

.p-5{
  padding: 1.25rem;
}

.px-2{
  padding-left: 0.5rem;
  padding-right: 0.5rem;
}

.px-3{
  padding-left: 0.75rem;
  padding-right: 0.75rem;
}

.px-4{
  padding-left: 1rem;
  padding-right: 1rem;
}

.py-1{
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
}

.py-2{
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

.py-3{
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}

.py-8{
  padding-top: 2rem;
  padding-bottom: 2rem;
}

.pb-16{
  padding-bottom: 4rem;
}

.pb-3{
  padding-bottom: 0.75rem;
}

.pb-6{
  padding-bottom: 1.5rem;
}

.pl-9{
  padding-left: 2.25rem;
}

.pr-1{
  padding-right: 0.25rem;
}

.pt-3{
  padding-top: 0.75rem;
}

.pt-4{
  padding-top: 1rem;
}

.pt-8{
  padding-top: 2rem;
}

.text-left{
  text-align: left;
}

.text-center{
  text-align: center;
}

.text-2xl{
  font-size: 1.5rem;
  line-height: 2rem;
}

.text-3xl{
  font-size: 1.875rem;
  line-height: 2.25rem;
}

.text-5xl{
  font-size: 3rem;
  line-height: 1;
}

.text-\[10px\]{
  font-size: 10px;
}

.text-\[11px\]{
  font-size: 11px;
}

.text-\[13px\]{
  font-size: 13px;
}

.text-\[15px\]{
  font-size: 15px;
}

.text-\[clamp\(1\.05rem\2c 4vw\2c 1\.7rem\)\]{
  font-size: clamp(1.05rem,4vw,1.7rem);
}

.text-\[clamp\(1\.5rem\2c 5vw\2c 2\.6rem\)\]{
  font-size: clamp(1.5rem,5vw,2.6rem);
}

.text-\[clamp\(2\.2rem\2c 8vw\2c 5\.2rem\)\]{
  font-size: clamp(2.2rem,8vw,5.2rem);
}

.text-lg{
  font-size: 1.125rem;
  line-height: 1.75rem;
}

.text-sm{
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.text-xl{
  font-size: 1.25rem;
  line-height: 1.75rem;
}

.text-xs{
  font-size: 0.75rem;
  line-height: 1rem;
}

.font-black{
  font-weight: 900;
}

.font-bold{
  font-weight: 700;
}

.uppercase{
  text-transform: uppercase;
}

.leading-\[0\.95\]{
  line-height: 0.95;
}

.leading-none{
  line-height: 1;
}

.leading-relaxed{
  line-height: 1.625;
}

.leading-tight{
  line-height: 1.25;
}

.tracking-\[0\.22em\]{
  letter-spacing: 0.22em;
}

.tracking-tight{
  letter-spacing: -0.025em;
}

.tracking-wide{
  letter-spacing: 0.025em;
}

.tracking-wider{
  letter-spacing: 0.05em;
}

.tracking-widest{
  letter-spacing: 0.1em;
}

.text-\[\#ff3b6b\]{
  --tw-text-opacity: 1;
  color: rgb(255 59 107 / var(--tw-text-opacity, 1));
}

.text-\[\#ff8aa8\]{
  --tw-text-opacity: 1;
  color: rgb(255 138 168 / var(--tw-text-opacity, 1));
}

.text-\[var\(--muted\)\]{
  color: var(--muted);
}

.text-\[var\(--text\)\]{
  color: var(--text);
}

.opacity-60{
  opacity: 0.6;
}

.opacity-\[0\.16\]{
  opacity: 0.16;
}

.ring-2{
  --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
  --tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color);
  box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow, 0 0 #0000);
}

.filter{
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}

.backdrop-blur{
  --tw-backdrop-blur: blur(8px);
  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);
}

.transition{
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

.transition-all{
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

.duration-700{
  transition-duration: 700ms;
}

.\[overflow-wrap\:anywhere\]{
  overflow-wrap: anywhere;
}

:root{
  --accent:#00FF88;
  --bg:#000000;
  --surface:#070b09;
  --surface-2:#0b120d;
  --line:#1d2f24;
  --text:#eafff3;
  --muted:#8fbfa5;
  --danger:#ff3b6b;
  --safe-area-inset-top:0px;
}

*{
  box-sizing:border-box
}

html{
  scroll-behavior:smooth
}

body{
  margin:0;
  background:#000;
  color:var(--text);
  font-family:'Share Tech Mono',ui-monospace,Menlo,monospace
}

.font-display{
  font-family:'Orbitron',ui-sans-serif,system-ui,sans-serif
}

.mono{
  font-family:'Share Tech Mono',ui-monospace,monospace
}

.card{
  background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.012));
  border:1px solid var(--line);
  border-radius:18px;
  box-shadow:0 18px 50px rgba(0,0,0,.55)
}

.chip{
  border:1px solid var(--line);
  border-radius:999px;
  padding:.35rem .7rem;
  font-size:.78rem
}

.btn-accent{
  background:var(--accent);
  color:#00180d;
  font-weight:800;
  border-radius:10px;
  padding:.75rem 1rem;
  transition:.15s
}

.btn-accent:hover{
  filter:brightness(1.15);
  transform:translateY(-1px)
}

.btn-ghost{
  border:1px solid var(--line);
  border-radius:10px;
  padding:.7rem .9rem
}

.input{
  background:#020403;
  border:1px solid var(--line);
  border-radius:10px;
  padding:.75rem .9rem;
  width:100%;
  color:var(--text);
  outline:none
}

.input:focus{
  border-color:var(--accent);
  box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent)
}

.kicker{
  letter-spacing:.28em;
  font-size:.68rem;
  color:var(--muted);
  text-transform:uppercase
}

.neon{
  color:var(--accent);
  text-shadow:0 0 18px color-mix(in srgb, var(--accent) 65%, transparent)
}

.seal{
  border:1px solid var(--accent);
  color:var(--accent);
  border-radius:999px;
  padding:.35rem .75rem;
  font-size:.72rem;
  letter-spacing:.12em
}

.grid-bg{
  background-image:linear-gradient(rgba(0,255,136,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,136,.055) 1px,transparent 1px);
  background-size:28px 28px
}

::-webkit-scrollbar{
  width:9px;
  height:9px
}

::-webkit-scrollbar-thumb{
  background:#17301f;
  border-radius:99px
}

::-moz-selection{
  background:var(--accent);
  color:#000
}

::selection{
  background:var(--accent);
  color:#000
}

.hover\:border-\[var\(--accent\)\]:hover{
  border-color: var(--accent);
}

@media (min-width: 640px){
  .sm\:col-span-1{
    grid-column: span 1 / span 1;
  }

  .sm\:inline{
    display: inline;
  }

  .sm\:grid-cols-2{
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sm\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .sm\:p-4{
    padding: 1rem;
  }

  .sm\:p-5{
    padding: 1.25rem;
  }

  .sm\:p-6{
    padding: 1.5rem;
  }

  .sm\:p-7{
    padding: 1.75rem;
  }

  .sm\:px-6{
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }

  .sm\:pt-10{
    padding-top: 2.5rem;
  }

  .sm\:pt-12{
    padding-top: 3rem;
  }

  .sm\:text-3xl{
    font-size: 1.875rem;
    line-height: 2.25rem;
  }

  .sm\:text-4xl{
    font-size: 2.25rem;
    line-height: 2.5rem;
  }

  .sm\:text-base{
    font-size: 1rem;
    line-height: 1.5rem;
  }
}

@media (min-width: 768px){
  .md\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1024px){
  .lg\:grid-cols-2{
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lg\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .lg\:grid-cols-4{
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .lg\:grid-cols-5{
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }

  .lg\:grid-cols-\[1\.05fr_\.95fr\]{
    grid-template-columns: 1.05fr .95fr;
  }

  .lg\:grid-cols-\[1\.1fr_\.9fr\]{
    grid-template-columns: 1.1fr .9fr;
  }
}
</style>
</head>
<body>
  <div id="root"></div>
  
  <script type="module">var rp=Object.create;var{getPrototypeOf:lp,defineProperty:Mu,getOwnPropertyNames:up}=Object;var ip=Object.prototype.hasOwnProperty;var qe=(e,n,t)=>{t=e!=null?rp(lp(e)):{};let r=n||!e||!e.__esModule?Mu(t,"default",{value:e,enumerable:!0}):t;for(let l of up(e))if(!ip.call(r,l))Mu(r,l,{get:()=>e[l],enumerable:!0});return r};var nl=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports);var op=(e,n)=>{for(var t in n)Mu(e,t,{get:n[t],enumerable:!0,configurable:!0,set:(r)=>n[t]=()=>r})};var ap=(e,n)=>()=>(e&&(n=e(e=0)),n);var In=nl((Cp)=>{var Vt=Symbol.for("react.element"),fp=Symbol.for("react.portal"),sp=Symbol.for("react.fragment"),cp=Symbol.for("react.strict_mode"),dp=Symbol.for("react.profiler"),pp=Symbol.for("react.provider"),mp=Symbol.for("react.context"),vp=Symbol.for("react.forward_ref"),hp=Symbol.for("react.suspense"),yp=Symbol.for("react.memo"),gp=Symbol.for("react.lazy"),Qa=Symbol.iterator;function kp(e){if(e===null||typeof e!=="object")return null;return e=Qa&&e[Qa]||e["@@iterator"],typeof e==="function"?e:null}var Aa={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Ha=Object.assign,Ka={};function nt(e,n,t){this.props=e,this.context=n,this.refs=Ka,this.updater=t||Aa}nt.prototype.isReactComponent={};nt.prototype.setState=function(e,n){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};nt.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Ya(){}Ya.prototype=nt.prototype;function Vu(e,n,t){this.props=e,this.context=n,this.refs=Ka,this.updater=t||Aa}var $u=Vu.prototype=new Ya;$u.constructor=Vu;Ha($u,nt.prototype);$u.isPureReactComponent=!0;var Wa=Array.isArray,Xa=Object.prototype.hasOwnProperty,Qu={current:null},Ga={key:!0,ref:!0,__self:!0,__source:!0};function Za(e,n,t){var r,l={},u=null,i=null;if(n!=null)for(r in n.ref!==void 0&&(i=n.ref),n.key!==void 0&&(u=""+n.key),n)Xa.call(n,r)&&!Ga.hasOwnProperty(r)&&(l[r]=n[r]);var o=arguments.length-2;if(o===1)l.children=t;else if(1<o){for(var a=Array(o),c=0;c<o;c++)a[c]=arguments[c+2];l.children=a}if(e&&e.defaultProps)for(r in o=e.defaultProps,o)l[r]===void 0&&(l[r]=o[r]);return{$$typeof:Vt,type:e,key:u,ref:i,props:l,_owner:Qu.current}}function Sp(e,n){return{$$typeof:Vt,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function Wu(e){return typeof e==="object"&&e!==null&&e.$$typeof===Vt}function wp(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var Ba=/\/+/g;function Uu(e,n){return typeof e==="object"&&e!==null&&e.key!=null?wp(""+e.key):n.toString(36)}function rl(e,n,t,r,l){var u=typeof e;if(u==="undefined"||u==="boolean")e=null;var i=!1;if(e===null)i=!0;else switch(u){case"string":case"number":i=!0;break;case"object":switch(e.$$typeof){case Vt:case fp:i=!0}}if(i)return i=e,l=l(i),e=r===""?"."+Uu(i,0):r,Wa(l)?(t="",e!=null&&(t=e.replace(Ba,"$&/")+"/"),rl(l,n,t,"",function(c){return c})):l!=null&&(Wu(l)&&(l=Sp(l,t+(!l.key||i&&i.key===l.key?"":(""+l.key).replace(Ba,"$&/")+"/")+e)),n.push(l)),1;if(i=0,r=r===""?".":r+":",Wa(e))for(var o=0;o<e.length;o++){u=e[o];var a=r+Uu(u,o);i+=rl(u,n,t,a,l)}else if(a=kp(e),typeof a==="function")for(e=a.call(e),o=0;!(u=e.next()).done;)u=u.value,a=r+Uu(u,o++),i+=rl(u,n,t,a,l);else if(u==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return i}function tl(e,n,t){if(e==null)return e;var r=[],l=0;return rl(e,r,"","",function(u){return n.call(t,u,l++)}),r}function Ep(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){if(e._status===0||e._status===-1)e._status=1,e._result=t},function(t){if(e._status===0||e._status===-1)e._status=2,e._result=t}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var se={current:null},ll={transition:null},_p={ReactCurrentDispatcher:se,ReactCurrentBatchConfig:ll,ReactCurrentOwner:Qu};function Ja(){throw Error("act(...) is not supported in production builds of React.")}Cp.Children={map:tl,forEach:function(e,n,t){tl(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return tl(e,function(){n++}),n},toArray:function(e){return tl(e,function(n){return n})||[]},only:function(e){if(!Wu(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};Cp.Component=nt;Cp.Fragment=sp;Cp.Profiler=dp;Cp.PureComponent=Vu;Cp.StrictMode=cp;Cp.Suspense=hp;Cp.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=_p;Cp.act=Ja;Cp.cloneElement=function(e,n,t){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=Ha({},e.props),l=e.key,u=e.ref,i=e._owner;if(n!=null){if(n.ref!==void 0&&(u=n.ref,i=Qu.current),n.key!==void 0&&(l=""+n.key),e.type&&e.type.defaultProps)var o=e.type.defaultProps;for(a in n)Xa.call(n,a)&&!Ga.hasOwnProperty(a)&&(r[a]=n[a]===void 0&&o!==void 0?o[a]:n[a])}var a=arguments.length-2;if(a===1)r.children=t;else if(1<a){o=Array(a);for(var c=0;c<a;c++)o[c]=arguments[c+2];r.children=o}return{$$typeof:Vt,type:e.type,key:l,ref:u,props:r,_owner:i}};Cp.createContext=function(e){return e={$$typeof:mp,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:pp,_context:e},e.Consumer=e};Cp.createElement=Za;Cp.createFactory=function(e){var n=Za.bind(null,e);return n.type=e,n};Cp.createRef=function(){return{current:null}};Cp.forwardRef=function(e){return{$$typeof:vp,render:e}};Cp.isValidElement=Wu;Cp.lazy=function(e){return{$$typeof:gp,_payload:{_status:-1,_result:e},_init:Ep}};Cp.memo=function(e,n){return{$$typeof:yp,type:e,compare:n===void 0?null:n}};Cp.startTransition=function(e){var n=ll.transition;ll.transition={};try{e()}finally{ll.transition=n}};Cp.unstable_act=Ja;Cp.useCallback=function(e,n){return se.current.useCallback(e,n)};Cp.useContext=function(e){return se.current.useContext(e)};Cp.useDebugValue=function(){};Cp.useDeferredValue=function(e){return se.current.useDeferredValue(e)};Cp.useEffect=function(e,n){return se.current.useEffect(e,n)};Cp.useId=function(){return se.current.useId()};Cp.useImperativeHandle=function(e,n,t){return se.current.useImperativeHandle(e,n,t)};Cp.useInsertionEffect=function(e,n){return se.current.useInsertionEffect(e,n)};Cp.useLayoutEffect=function(e,n){return se.current.useLayoutEffect(e,n)};Cp.useMemo=function(e,n){return se.current.useMemo(e,n)};Cp.useReducer=function(e,n,t){return se.current.useReducer(e,n,t)};Cp.useRef=function(e){return se.current.useRef(e)};Cp.useState=function(e){return se.current.useState(e)};Cp.useSyncExternalStore=function(e,n,t){return se.current.useSyncExternalStore(e,n,t)};Cp.useTransition=function(){return se.current.useTransition()};Cp.version="18.3.1"});var tf=nl((a0)=>{function Au(e,n){var t=e.length;e.push(n);e:for(;0<t;){var r=t-1>>>1,l=e[r];if(0<ul(l,n))e[r]=n,e[t]=l,t=r;else break e}}function Ie(e){return e.length===0?null:e[0]}function fl(e){if(e.length===0)return null;var n=e[0],t=e.pop();if(t!==n){e[0]=t;e:for(var r=0,l=e.length,u=l>>>1;r<u;){var i=2*(r+1)-1,o=e[i],a=i+1,c=e[a];if(0>ul(o,t))a<l&&0>ul(c,o)?(e[r]=c,e[a]=t,r=a):(e[r]=o,e[i]=t,r=i);else if(a<l&&0>ul(c,t))e[r]=c,e[a]=t,r=a;else break e}}return n}function ul(e,n){var t=e.sortIndex-n.sortIndex;return t!==0?t:e.id-n.id}if(typeof performance==="object"&&typeof performance.now==="function")Hu=performance,a0.unstable_now=function(){return Hu.now()};else il=Date,Ku=il.now(),a0.unstable_now=function(){return il.now()-Ku};var Hu,il,Ku,Ae=[],sn=[],o0=1,Pe=null,ue=3,sl=!1,Ln=!1,Qt=!1,xa=typeof setTimeout==="function"?setTimeout:null,ja=typeof clearTimeout==="function"?clearTimeout:null,qa=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function Yu(e){for(var n=Ie(sn);n!==null;){if(n.callback===null)fl(sn);else if(n.startTime<=e)fl(sn),n.sortIndex=n.expirationTime,Au(Ae,n);else break;n=Ie(sn)}}function Gu(e){if(Qt=!1,Yu(e),!Ln)if(Ie(Ae)!==null)Ln=!0,Ju(Zu);else{var n=Ie(sn);n!==null&&qu(Gu,n.startTime-e)}}function Zu(e,n){Ln=!1,Qt&&(Qt=!1,ja(Wt),Wt=-1),sl=!0;var t=ue;try{Yu(n);for(Pe=Ie(Ae);Pe!==null&&(!(Pe.expirationTime>n)||e&&!nf());){var r=Pe.callback;if(typeof r==="function"){Pe.callback=null,ue=Pe.priorityLevel;var l=r(Pe.expirationTime<=n);n=a0.unstable_now(),typeof l==="function"?Pe.callback=l:Pe===Ie(Ae)&&fl(Ae),Yu(n)}else fl(Ae);Pe=Ie(Ae)}if(Pe!==null)var u=!0;else{var i=Ie(sn);i!==null&&qu(Gu,i.startTime-n),u=!1}return u}finally{Pe=null,ue=t,sl=!1}}var cl=!1,ol=null,Wt=-1,ba=5,ef=-1;function nf(){return a0.unstable_now()-ef<ba?!1:!0}function Bu(){if(ol!==null){var e=a0.unstable_now();ef=e;var n=!0;try{n=ol(!0,e)}finally{n?$t():(cl=!1,ol=null)}}else cl=!1}var $t;if(typeof qa==="function")$t=function(){qa(Bu)};else if(typeof MessageChannel<"u")al=new MessageChannel,Xu=al.port2,al.port1.onmessage=Bu,$t=function(){Xu.postMessage(null)};else $t=function(){xa(Bu,0)};var al,Xu;function Ju(e){ol=e,cl||(cl=!0,$t())}function qu(e,n){Wt=xa(function(){e(a0.unstable_now())},n)}a0.unstable_IdlePriority=5;a0.unstable_ImmediatePriority=1;a0.unstable_LowPriority=4;a0.unstable_NormalPriority=3;a0.unstable_Profiling=null;a0.unstable_UserBlockingPriority=2;a0.unstable_cancelCallback=function(e){e.callback=null};a0.unstable_continueExecution=function(){Ln||sl||(Ln=!0,Ju(Zu))};a0.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):ba=0<e?Math.floor(1000/e):5};a0.unstable_getCurrentPriorityLevel=function(){return ue};a0.unstable_getFirstCallbackNode=function(){return Ie(Ae)};a0.unstable_next=function(e){switch(ue){case 1:case 2:case 3:var n=3;break;default:n=ue}var t=ue;ue=n;try{return e()}finally{ue=t}};a0.unstable_pauseExecution=function(){};a0.unstable_requestPaint=function(){};a0.unstable_runWithPriority=function(e,n){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=ue;ue=e;try{return n()}finally{ue=t}};a0.unstable_scheduleCallback=function(e,n,t){var r=a0.unstable_now();switch(typeof t==="object"&&t!==null?(t=t.delay,t=typeof t==="number"&&0<t?r+t:r):t=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=t+l,e={id:o0++,callback:n,priorityLevel:e,startTime:t,expirationTime:l,sortIndex:-1},t>r?(e.sortIndex=t,Au(sn,e),Ie(Ae)===null&&e===Ie(sn)&&(Qt?(ja(Wt),Wt=-1):Qt=!0,qu(Gu,t-r))):(e.sortIndex=l,Au(Ae,e),Ln||sl||(Ln=!0,Ju(Zu))),e};a0.unstable_shouldYield=nf;a0.unstable_wrapCallback=function(e){var n=ue;return function(){var t=ue;ue=n;try{return e.apply(this,arguments)}finally{ue=t}}}});var ra={};op(ra,{version:()=>yd,unstable_renderSubtreeIntoContainer:()=>hd,unstable_batchedUpdates:()=>vd,unmountComponentAtNode:()=>md,render:()=>pd,hydrateRoot:()=>dd,hydrate:()=>cd,flushSync:()=>sd,findDOMNode:()=>fd,createRoot:()=>ad,createPortal:()=>od,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>id});function k(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Zn(e,n){_t(e,n),_t(e+"Capture",n)}function _t(e,n){cr[e]=n;for(e=0;e<n.length;e++)fs.add(n[e])}function T0(e){if(gi.call(lf,e))return!0;if(gi.call(rf,e))return!1;if(z0.test(e))return lf[e]=!0;return rf[e]=!0,!1}function F0(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(t!==null)return!t.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function D0(e,n,t,r){if(n===null||typeof n>"u"||F0(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function pe(e,n,t,r,l,u,i){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=u,this.removeEmptyString=i}function mo(e){return e[1].toUpperCase()}function vo(e,n,t,r){var l=re.hasOwnProperty(n)?re[n]:null;if(l!==null?l.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")D0(n,t,l,r)&&(t=null),r||l===null?T0(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):l.mustUseProperty?e[l.propertyName]=t===null?l.type===3?!1:"":t:(n=l.attributeName,r=l.attributeNamespace,t===null?e.removeAttribute(n):(l=l.type,t=l===3||l===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t)))}function Bt(e){if(e===null||typeof e!=="object")return null;return e=uf&&e[uf]||e["@@iterator"],typeof e==="function"?e:null}function Zt(e){if(xu===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);xu=n&&n[1]||""}return`
`+xu+e}function bu(e,n){if(!e||ju)return"";ju=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(c){var r=c}Reflect.construct(e,[],n)}else{try{n.call()}catch(c){r=c}e.call(n.prototype)}else{try{throw Error()}catch(c){r=c}e()}}catch(c){if(c&&r&&typeof c.stack==="string"){for(var l=c.stack.split(`
`),u=r.stack.split(`
`),i=l.length-1,o=u.length-1;1<=i&&0<=o&&l[i]!==u[o];)o--;for(;1<=i&&0<=o;i--,o--)if(l[i]!==u[o]){if(i!==1||o!==1)do if(i--,o--,0>o||l[i]!==u[o]){var a=`
`+l[i].replace(" at new "," at ");return e.displayName&&a.includes("<anonymous>")&&(a=a.replace("<anonymous>",e.displayName)),a}while(1<=i&&0<=o);break}}}finally{ju=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?Zt(e):""}function O0(e){switch(e.tag){case 5:return Zt(e.type);case 16:return Zt("Lazy");case 13:return Zt("Suspense");case 19:return Zt("SuspenseList");case 0:case 2:case 15:return e=bu(e.type,!1),e;case 11:return e=bu(e.type.render,!1),e;case 1:return e=bu(e.type,!0),e;default:return""}}function Ei(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case it:return"Fragment";case ut:return"Portal";case ki:return"Profiler";case ho:return"StrictMode";case Si:return"Suspense";case wi:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case cs:return(e.displayName||"Context")+".Consumer";case ss:return(e._context.displayName||"Context")+".Provider";case yo:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case go:return n=e.displayName||null,n!==null?n:Ei(e.type)||"Memo";case dn:n=e._payload,e=e._init;try{return Ei(e(n))}catch(t){}}return null}function R0(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return Ei(n);case 8:return n===ho?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n==="function")return n.displayName||n.name||null;if(typeof n==="string")return n}return null}function Nn(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function ps(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function I0(e){var n=ps(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get==="function"&&typeof t.set==="function"){var{get:l,set:u}=t;return Object.defineProperty(e,n,{configurable:!0,get:function(){return l.call(this)},set:function(i){r=""+i,u.call(this,i)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(i){r=""+i},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function pl(e){e._valueTracker||(e._valueTracker=I0(e))}function ms(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=ps(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function $l(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(n){return e.body}}function _i(e,n){var t=n.checked;return X({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t!=null?t:e._wrapperState.initialChecked})}function of(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=Nn(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function vs(e,n){n=n.checked,n!=null&&vo(e,"checked",n,!1)}function Ci(e,n){vs(e,n);var t=Nn(n.value),r=n.type;if(t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+t}else e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?Pi(e,n.type,t):n.hasOwnProperty("defaultValue")&&Pi(e,n.type,Nn(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function af(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function Pi(e,n,t){if(n!=="number"||$l(e.ownerDocument)!==e)t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t)}function yt(e,n,t,r){if(e=e.options,n){n={};for(var l=0;l<t.length;l++)n["$"+t[l]]=!0;for(t=0;t<e.length;t++)l=n.hasOwnProperty("$"+e[t].value),e[t].selected!==l&&(e[t].selected=l),l&&r&&(e[t].defaultSelected=!0)}else{t=""+Nn(t),n=null;for(l=0;l<e.length;l++){if(e[l].value===t){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}n!==null||e[l].disabled||(n=e[l])}n!==null&&(n.selected=!0)}}function Ni(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(k(91));return X({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function ff(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(k(92));if(Jt(t)){if(1<t.length)throw Error(k(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:Nn(t)}}function hs(e,n){var t=Nn(n.value),r=Nn(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function sf(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function ys(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function zi(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?ys(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function dr(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}function ks(e,n,t){return n==null||typeof n==="boolean"||n===""?"":t||typeof n!=="number"||n===0||tr.hasOwnProperty(e)&&tr[e]?(""+n).trim():n+"px"}function Ss(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,l=ks(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,l):e[t]=l}}function Ti(e,n){if(n){if(M0[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(k(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(k(60));if(typeof n.dangerouslySetInnerHTML!=="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(k(61))}if(n.style!=null&&typeof n.style!=="object")throw Error(k(62))}}function Fi(e,n){if(e.indexOf("-")===-1)return typeof n.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function ko(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function cf(e){if(e=Dr(e)){if(typeof Oi!=="function")throw Error(k(280));var n=e.stateNode;n&&(n=du(n),Oi(e.stateNode,e.type,n))}}function ws(e){gt?kt?kt.push(e):kt=[e]:gt=e}function Es(){if(gt){var e=gt,n=kt;if(kt=gt=null,cf(e),n)for(e=0;e<n.length;e++)cf(n[e])}}function _s(e,n){return e(n)}function Cs(){}function Ps(e,n,t){if(ei)return e(n,t);ei=!0;try{return _s(e,n,t)}finally{if(ei=!1,gt!==null||kt!==null)Cs(),Es()}}function pr(e,n){var t=e.stateNode;if(t===null)return null;var r=du(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!=="function")throw Error(k(231,n,typeof t));return t}function U0(e,n,t,r,l,u,i,o,a){var c=Array.prototype.slice.call(arguments,3);try{n.apply(t,c)}catch(h){this.onError(h)}}function $0(e,n,t,r,l,u,i,o,a){rr=!1,Ql=null,U0.apply(V0,arguments)}function Q0(e,n,t,r,l,u,i,o,a){if($0.apply(this,arguments),rr){if(rr){var c=Ql;rr=!1,Ql=null}else throw Error(k(198));Wl||(Wl=!0,Ii=c)}}function Jn(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,(n.flags&4098)!==0&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function Ns(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function df(e){if(Jn(e)!==e)throw Error(k(188))}function W0(e){var n=e.alternate;if(!n){if(n=Jn(e),n===null)throw Error(k(188));return n!==e?null:e}for(var t=e,r=n;;){var l=t.return;if(l===null)break;var u=l.alternate;if(u===null){if(r=l.return,r!==null){t=r;continue}break}if(l.child===u.child){for(u=l.child;u;){if(u===t)return df(l),e;if(u===r)return df(l),n;u=u.sibling}throw Error(k(188))}if(t.return!==r.return)t=l,r=u;else{for(var i=!1,o=l.child;o;){if(o===t){i=!0,t=l,r=u;break}if(o===r){i=!0,r=l,t=u;break}o=o.sibling}if(!i){for(o=u.child;o;){if(o===t){i=!0,t=u,r=l;break}if(o===r){i=!0,r=u,t=l;break}o=o.sibling}if(!i)throw Error(k(189))}}if(t.alternate!==r)throw Error(k(190))}if(t.tag!==3)throw Error(k(188));return t.stateNode.current===t?e:n}function zs(e){return e=W0(e),e!==null?Ts(e):null}function Ts(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=Ts(e);if(n!==null)return n;e=e.sibling}return null}function Y0(e){if(Xe&&typeof Xe.onCommitFiberRoot==="function")try{Xe.onCommitFiberRoot(au,e,void 0,(e.current.flags&128)===128)}catch(n){}}function Z0(e){return e>>>=0,e===0?32:31-(X0(e)/G0|0)|0}function qt(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Al(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,l=e.suspendedLanes,u=e.pingedLanes,i=t&268435455;if(i!==0){var o=i&~l;o!==0?r=qt(o):(u&=i,u!==0&&(r=qt(u)))}else i=t&~l,i!==0?r=qt(i):u!==0&&(r=qt(u));if(r===0)return 0;if(n!==0&&n!==r&&(n&l)===0&&(l=r&-r,u=n&-n,l>=u||l===16&&(u&4194240)!==0))return n;if((r&4)!==0&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-$e(n),l=1<<t,r|=e[t],n&=~l;return r}function J0(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function q0(e,n){for(var{suspendedLanes:t,pingedLanes:r,expirationTimes:l,pendingLanes:u}=e;0<u;){var i=31-$e(u),o=1<<i,a=l[i];if(a===-1){if((o&t)===0||(o&r)!==0)l[i]=J0(o,n)}else a<=n&&(e.expiredLanes|=o);u&=~o}}function Li(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function Rs(){var e=vl;return vl<<=1,(vl&4194240)===0&&(vl=64),e}function ni(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function Tr(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-$e(n),e[n]=t}function x0(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var l=31-$e(t),u=1<<l;n[l]=0,r[l]=-1,e[l]=-1,t&=~u}}function wo(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-$e(t),l=1<<r;l&n|e[r]&n&&(e[r]|=n),t&=~l}}function Is(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function mf(e,n){switch(e){case"focusin":case"focusout":gn=null;break;case"dragenter":case"dragleave":kn=null;break;case"mouseover":case"mouseout":Sn=null;break;case"pointerover":case"pointerout":mr.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":vr.delete(n.pointerId)}}function At(e,n,t,r,l,u){if(e===null||e.nativeEvent!==u)return e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:u,targetContainers:[l]},n!==null&&(n=Dr(n),n!==null&&Eo(n)),e;return e.eventSystemFlags|=r,n=e.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),e}function b0(e,n,t,r,l){switch(n){case"focusin":return gn=At(gn,e,n,t,r,l),!0;case"dragenter":return kn=At(kn,e,n,t,r,l),!0;case"mouseover":return Sn=At(Sn,e,n,t,r,l),!0;case"pointerover":var u=l.pointerId;return mr.set(u,At(mr.get(u)||null,e,n,t,r,l)),!0;case"gotpointercapture":return u=l.pointerId,vr.set(u,At(vr.get(u)||null,e,n,t,r,l)),!0}return!1}function $s(e){var n=$n(e.target);if(n!==null){var t=Jn(n);if(t!==null){if(n=t.tag,n===13){if(n=Ns(t),n!==null){e.blockedOn=n,Vs(e.priority,function(){Ms(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function zl(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=Ui(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);Di=r,t.target.dispatchEvent(r),Di=null}else return n=Dr(t),n!==null&&Eo(n),e.blockedOn=t,!1;n.shift()}return!0}function vf(e,n,t){zl(e)&&t.delete(n)}function e1(){Mi=!1,gn!==null&&zl(gn)&&(gn=null),kn!==null&&zl(kn)&&(kn=null),Sn!==null&&zl(Sn)&&(Sn=null),mr.forEach(vf),vr.forEach(vf)}function Ht(e,n){e.blockedOn===n&&(e.blockedOn=null,Mi||(Mi=!0,A.unstable_scheduleCallback(A.unstable_NormalPriority,e1)))}function hr(e){function n(l){return Ht(l,e)}if(0<yl.length){Ht(yl[0],e);for(var t=1;t<yl.length;t++){var r=yl[t];r.blockedOn===e&&(r.blockedOn=null)}}gn!==null&&Ht(gn,e),kn!==null&&Ht(kn,e),Sn!==null&&Ht(Sn,e),mr.forEach(n),vr.forEach(n);for(t=0;t<mn.length;t++)r=mn[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<mn.length&&(t=mn[0],t.blockedOn===null);)$s(t),t.blockedOn===null&&mn.shift()}function n1(e,n,t,r){var l=U,u=St.transition;St.transition=null;try{U=1,_o(e,n,t,r)}finally{U=l,St.transition=u}}function t1(e,n,t,r){var l=U,u=St.transition;St.transition=null;try{U=4,_o(e,n,t,r)}finally{U=l,St.transition=u}}function _o(e,n,t,r){if(Hl){var l=Ui(e,n,t,r);if(l===null)oi(e,n,r,Kl,t),mf(e,r);else if(b0(l,e,n,t,r))r.stopPropagation();else if(mf(e,r),n&4&&-1<j0.indexOf(e)){for(;l!==null;){var u=Dr(l);if(u!==null&&Ls(u),u=Ui(e,n,t,r),u===null&&oi(e,n,r,Kl,t),u===l)break;l=u}l!==null&&r.stopPropagation()}else oi(e,n,r,null,t)}}function Ui(e,n,t,r){if(Kl=null,e=ko(r),e=$n(e),e!==null)if(n=Jn(e),n===null)e=null;else if(t=n.tag,t===13){if(e=Ns(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return Kl=e,null}function Qs(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(H0()){case So:return 1;case Ds:return 4;case Bl:case K0:return 16;case Os:return 536870912;default:return 16}default:return 16}}function Ws(){if(Tl)return Tl;var e,n=Co,t=n.length,r,l="value"in hn?hn.value:hn.textContent,u=l.length;for(e=0;e<t&&n[e]===l[e];e++);var i=t-e;for(r=1;r<=i&&n[t-r]===l[u-r];r++);return Tl=l.slice(e,1<r?1-r:void 0)}function Fl(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function gl(){return!0}function hf(){return!1}function Ee(e){function n(t,r,l,u,i){this._reactName=t,this._targetInst=l,this.type=r,this.nativeEvent=u,this.target=i,this.currentTarget=null;for(var o in e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(u):u[o]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?gl:hf,this.isPropagationStopped=hf,this}return X(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!=="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=gl)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!=="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=gl)},persist:function(){},isPersistent:gl}),n}function v1(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=m1[e])?!!n[e]:!1}function No(){return v1}function As(e,n){switch(e){case"keyup":return P1.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Hs(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function z1(e,n){switch(e){case"compositionend":return Hs(n);case"keypress":if(n.which!==32)return null;return wf=!0,Sf;case"textInput":return e=n.data,e===Sf&&wf?null:e;default:return null}}function T1(e,n){if(ot)return e==="compositionend"||!zo&&As(e,n)?(e=Ws(),Tl=Co=hn=null,ot=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Bs&&n.locale!=="ko"?null:n.data;default:return null}}function Ef(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!F1[e.type]:n==="textarea"?!0:!1}function Ks(e,n,t,r){ws(r),n=Yl(n,"onChange"),0<n.length&&(t=new Po("onChange","change",null,t,r),e.push({event:t,listeners:n}))}function D1(e){nc(e,0)}function su(e){var n=st(e);if(ms(n))return e}function O1(e,n){if(e==="change")return n}function _f(){ur&&(ur.detachEvent("onpropertychange",Xs),yr=ur=null)}function Xs(e){if(e.propertyName==="value"&&su(yr)){var n=[];Ks(n,yr,e,ko(e)),Ps(D1,n)}}function R1(e,n,t){e==="focusin"?(_f(),ur=n,yr=t,ur.attachEvent("onpropertychange",Xs)):e==="focusout"&&_f()}function I1(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return su(yr)}function L1(e,n){if(e==="click")return su(n)}function M1(e,n){if(e==="input"||e==="change")return su(n)}function U1(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}function gr(e,n){if(We(e,n))return!0;if(typeof e!=="object"||e===null||typeof n!=="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var l=t[r];if(!gi.call(n,l)||!We(e[l],n[l]))return!1}return!0}function Cf(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Pf(e,n){var t=Cf(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=Cf(t)}}function Gs(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?Gs(e,n.parentNode):("contains"in e)?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function Zs(){for(var e=window,n=$l();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href==="string"}catch(r){t=!1}if(t)e=n.contentWindow;else break;n=$l(e.document)}return n}function To(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function V1(e){var n=Zs(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&Gs(t.ownerDocument.documentElement,t)){if(r!==null&&To(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var l=t.textContent.length,u=Math.min(r.start,l);r=r.end===void 0?u:Math.min(r.end,l),!e.extend&&u>r&&(l=r,r=u,u=l),l=Pf(t,u);var i=Pf(t,r);l&&i&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==i.node||e.focusOffset!==i.offset)&&(n=n.createRange(),n.setStart(l.node,l.offset),e.removeAllRanges(),u>r?(e.addRange(n),e.extend(i.node,i.offset)):(n.setEnd(i.node,i.offset),e.addRange(n)))}}n=[];for(e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof t.focus==="function"&&t.focus();for(t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function Nf(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;$i||at==null||at!==$l(r)||(r=at,("selectionStart"in r)&&To(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),ir&&gr(ir,r)||(ir=r,r=Yl(Vi,"onSelect"),0<r.length&&(n=new Po("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=at)))}function kl(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}function cu(e){if(ui[e])return ui[e];if(!ft[e])return e;var n=ft[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in Js)return ui[e]=n[t];return e}function Tn(e,n){ec.set(e,n),Zn(n,[e])}function Tf(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,Q0(r,n,void 0,e),e.currentTarget=null}function nc(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],l=r.event;r=r.listeners;e:{var u=void 0;if(n)for(var i=r.length-1;0<=i;i--){var o=r[i],a=o.instance,c=o.currentTarget;if(o=o.listener,a!==u&&l.isPropagationStopped())break e;Tf(l,o,c),u=a}else for(i=0;i<r.length;i++){if(o=r[i],a=o.instance,c=o.currentTarget,o=o.listener,a!==u&&l.isPropagationStopped())break e;Tf(l,o,c),u=a}}}if(Wl)throw e=Ii,Wl=!1,Ii=null,e}function Q(e,n){var t=n[Yi];t===void 0&&(t=n[Yi]=new Set);var r=e+"__bubble";t.has(r)||(tc(n,e,2,!1),t.add(r))}function ii(e,n,t){var r=0;n&&(r|=4),tc(t,e,r,n)}function kr(e){if(!e[Sl]){e[Sl]=!0,fs.forEach(function(t){t!=="selectionchange"&&(Q1.has(t)||ii(t,!1,e),ii(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[Sl]||(n[Sl]=!0,ii("selectionchange",!1,n))}}function tc(e,n,t,r){switch(Qs(n)){case 1:var l=n1;break;case 4:l=t1;break;default:l=_o}t=l.bind(null,n,t,e),l=void 0,!Ri||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(n,t,{capture:!0,passive:l}):e.addEventListener(n,t,!0):l!==void 0?e.addEventListener(n,t,{passive:l}):e.addEventListener(n,t,!1)}function oi(e,n,t,r,l){var u=r;if((n&1)===0&&(n&2)===0&&r!==null)e:for(;;){if(r===null)return;var i=r.tag;if(i===3||i===4){var o=r.stateNode.containerInfo;if(o===l||o.nodeType===8&&o.parentNode===l)break;if(i===4)for(i=r.return;i!==null;){var a=i.tag;if(a===3||a===4){if(a=i.stateNode.containerInfo,a===l||a.nodeType===8&&a.parentNode===l)return}i=i.return}for(;o!==null;){if(i=$n(o),i===null)return;if(a=i.tag,a===5||a===6){r=u=i;continue e}o=o.parentNode}}r=r.return}Ps(function(){var c=u,h=ko(t),g=[];e:{var y=ec.get(e);if(y!==void 0){var E=Po,P=e;switch(e){case"keypress":if(Fl(t)===0)break e;case"keydown":case"keyup":E=y1;break;case"focusin":P="focus",E=li;break;case"focusout":P="blur",E=li;break;case"beforeblur":case"afterblur":E=li;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":E=yf;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":E=u1;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":E=S1;break;case qs:case xs:case js:E=a1;break;case bs:E=E1;break;case"scroll":E=r1;break;case"wheel":E=C1;break;case"copy":case"cut":case"paste":E=s1;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":E=kf}var _=(n&4)!==0,$=!_&&e==="scroll",d=_?y!==null?y+"Capture":null:y;_=[];for(var s=c,p;s!==null;){p=s;var S=p.stateNode;if(p.tag===5&&S!==null&&(p=S,d!==null&&(S=pr(s,d),S!=null&&_.push(Sr(s,S,p)))),$)break;s=s.return}0<_.length&&(y=new E(y,P,null,t,h),g.push({event:y,listeners:_}))}}if((n&7)===0){e:{if(y=e==="mouseover"||e==="pointerover",E=e==="mouseout"||e==="pointerout",y&&t!==Di&&(P=t.relatedTarget||t.fromElement)&&($n(P)||P[rn]))break e;if(E||y){if(y=h.window===h?h:(y=h.ownerDocument)?y.defaultView||y.parentWindow:window,E){if(P=t.relatedTarget||t.toElement,E=c,P=P?$n(P):null,P!==null&&($=Jn(P),P!==$||P.tag!==5&&P.tag!==6))P=null}else E=null,P=c;if(E!==P){if(_=yf,S="onMouseLeave",d="onMouseEnter",s="mouse",e==="pointerout"||e==="pointerover")_=kf,S="onPointerLeave",d="onPointerEnter",s="pointer";if($=E==null?y:st(E),p=P==null?y:st(P),y=new _(S,s+"leave",E,t,h),y.target=$,y.relatedTarget=p,S=null,$n(h)===c&&(_=new _(d,s+"enter",P,t,h),_.target=p,_.relatedTarget=$,S=_),$=S,E&&P)n:{_=E,d=P,s=0;for(p=_;p;p=rt(p))s++;p=0;for(S=d;S;S=rt(S))p++;for(;0<s-p;)_=rt(_),s--;for(;0<p-s;)d=rt(d),p--;for(;s--;){if(_===d||d!==null&&_===d.alternate)break n;_=rt(_),d=rt(d)}_=null}else _=null;E!==null&&Ff(g,y,E,_,!1),P!==null&&$!==null&&Ff(g,$,P,_,!0)}}}e:{if(y=c?st(c):window,E=y.nodeName&&y.nodeName.toLowerCase(),E==="select"||E==="input"&&y.type==="file")var N=O1;else if(Ef(y))if(Ys)N=M1;else{N=I1;var D=R1}else(E=y.nodeName)&&E.toLowerCase()==="input"&&(y.type==="checkbox"||y.type==="radio")&&(N=L1);if(N&&(N=N(e,c))){Ks(g,N,t,h);break e}D&&D(e,y,c),e==="focusout"&&(D=y._wrapperState)&&D.controlled&&y.type==="number"&&Pi(y,"number",y.value)}switch(D=c?st(c):window,e){case"focusin":if(Ef(D)||D.contentEditable==="true")at=D,Vi=c,ir=null;break;case"focusout":ir=Vi=at=null;break;case"mousedown":$i=!0;break;case"contextmenu":case"mouseup":case"dragend":$i=!1,Nf(g,t,h);break;case"selectionchange":if($1)break;case"keydown":case"keyup":Nf(g,t,h)}var F;if(zo)e:{switch(e){case"compositionstart":var O="onCompositionStart";break e;case"compositionend":O="onCompositionEnd";break e;case"compositionupdate":O="onCompositionUpdate";break e}O=void 0}else ot?As(e,t)&&(O="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(O="onCompositionStart");if(O&&(Bs&&t.locale!=="ko"&&(ot||O!=="onCompositionStart"?O==="onCompositionEnd"&&ot&&(F=Ws()):(hn=h,Co=("value"in hn)?hn.value:hn.textContent,ot=!0)),D=Yl(c,O),0<D.length&&(O=new gf(O,e,null,t,h),g.push({event:O,listeners:D}),F?O.data=F:(F=Hs(t),F!==null&&(O.data=F)))),F=N1?z1(e,t):T1(e,t))c=Yl(c,"onBeforeInput"),0<c.length&&(h=new gf("onBeforeInput","beforeinput",null,t,h),g.push({event:h,listeners:c}),h.data=F)}nc(g,n)})}function Sr(e,n,t){return{instance:e,listener:n,currentTarget:t}}function Yl(e,n){for(var t=n+"Capture",r=[];e!==null;){var l=e,u=l.stateNode;l.tag===5&&u!==null&&(l=u,u=pr(e,t),u!=null&&r.unshift(Sr(e,u,l)),u=pr(e,n),u!=null&&r.push(Sr(e,u,l))),e=e.return}return r}function rt(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function Ff(e,n,t,r,l){for(var u=n._reactName,i=[];t!==null&&t!==r;){var o=t,a=o.alternate,c=o.stateNode;if(a!==null&&a===r)break;o.tag===5&&c!==null&&(o=c,l?(a=pr(t,u),a!=null&&i.unshift(Sr(t,a,o))):l||(a=pr(t,u),a!=null&&i.push(Sr(t,a,o)))),t=t.return}i.length!==0&&e.push({event:n,listeners:i})}function Df(e){return(typeof e==="string"?e:""+e).replace(W1,`
`).replace(B1,"")}function wl(e,n,t){if(n=Df(n),Df(e)!==n&&t)throw Error(k(425))}function Xl(){}function Hi(e,n){return e==="textarea"||e==="noscript"||typeof n.children==="string"||typeof n.children==="number"||typeof n.dangerouslySetInnerHTML==="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}function K1(e){setTimeout(function(){throw e})}function ai(e,n){var t=n,r=0;do{var l=t.nextSibling;if(e.removeChild(t),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(r===0){e.removeChild(l),hr(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=l}while(t);hr(n)}function wn(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function Rf(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}function $n(e){var n=e[Ye];if(n)return n;for(var t=e.parentNode;t;){if(n=t[rn]||t[Ye]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=Rf(e);e!==null;){if(t=e[Ye])return t;e=Rf(e)}return n}e=t,t=e.parentNode}return null}function Dr(e){return e=e[Ye]||e[rn],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function st(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(k(33))}function du(e){return e[wr]||null}function Fn(e){return{current:e}}function W(e){0>ct||(e.current=Xi[ct],Xi[ct]=null,ct--)}function V(e,n){ct++,Xi[ct]=e.current,e.current=n}function Ct(e,n){var t=e.type.contextTypes;if(!t)return zn;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var l={},u;for(u in t)l[u]=n[u];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=l),l}function ye(e){return e=e.childContextTypes,e!==null&&e!==void 0}function Gl(){W(he),W(fe)}function If(e,n,t){if(fe.current!==zn)throw Error(k(168));V(fe,n),V(he,t)}function rc(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!=="function")return t;r=r.getChildContext();for(var l in r)if(!(l in n))throw Error(k(108,R0(e)||"Unknown",l));return X({},t,r)}function Zl(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||zn,Hn=fe.current,V(fe,e),V(he,he.current),!0}function Lf(e,n,t){var r=e.stateNode;if(!r)throw Error(k(169));t?(e=rc(e,n,Hn),r.__reactInternalMemoizedMergedChildContext=e,W(he),W(fe),V(fe,e)):W(he),V(he,t)}function lc(e){je===null?je=[e]:je.push(e)}function G1(e){pu=!0,lc(e)}function Dn(){if(!fi&&je!==null){fi=!0;var e=0,n=U;try{var t=je;for(U=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}je=null,pu=!1}catch(l){throw je!==null&&(je=je.slice(e+1)),Fs(So,Dn),l}finally{U=n,fi=!1}}return null}function Un(e,n){dt[pt++]=ql,dt[pt++]=Jl,Jl=e,ql=n}function uc(e,n,t){Ne[ze++]=be,Ne[ze++]=en,Ne[ze++]=Kn,Kn=e;var r=be;e=en;var l=32-$e(r)-1;r&=~(1<<l),t+=1;var u=32-$e(n)+l;if(30<u){var i=l-l%5;u=(r&(1<<i)-1).toString(32),r>>=i,l-=i,be=1<<32-$e(n)+l|t<<l|r,en=u+e}else be=1<<u|t<<l|r,en=e}function Fo(e){e.return!==null&&(Un(e,1),uc(e,1,0))}function Do(e){for(;e===Jl;)Jl=dt[--pt],dt[pt]=null,ql=dt[--pt],dt[pt]=null;for(;e===Kn;)Kn=Ne[--ze],Ne[ze]=null,en=Ne[--ze],Ne[ze]=null,be=Ne[--ze],Ne[ze]=null}function ic(e,n){var t=Te(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function Mf(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,we=e,Se=wn(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,we=e,Se=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=Kn!==null?{id:be,overflow:en}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=Te(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,we=e,Se=null,!0):!1;default:return!1}}function Gi(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Zi(e){if(B){var n=Se;if(n){var t=n;if(!Mf(e,n)){if(Gi(e))throw Error(k(418));n=wn(t.nextSibling);var r=we;n&&Mf(e,n)?ic(r,t):(e.flags=e.flags&-4097|2,B=!1,we=e)}}else{if(Gi(e))throw Error(k(418));e.flags=e.flags&-4097|2,B=!1,we=e}}}function Uf(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;we=e}function El(e){if(e!==we)return!1;if(!B)return Uf(e),B=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!Hi(e.type,e.memoizedProps)),n&&(n=Se)){if(Gi(e))throw oc(),Error(k(418));for(;n;)ic(e,n),n=wn(n.nextSibling)}if(Uf(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(k(317));e:{e=e.nextSibling;for(n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){Se=wn(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}Se=null}}else Se=we?wn(e.stateNode.nextSibling):null;return!0}function oc(){for(var e=Se;e;)e=wn(e.nextSibling)}function Pt(){Se=we=null,B=!1}function Oo(e){Ve===null?Ve=[e]:Ve.push(e)}function Yt(e,n,t){if(e=t.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(k(309));var r=t.stateNode}if(!r)throw Error(k(147,e));var l=r,u=""+e;if(n!==null&&n.ref!==null&&typeof n.ref==="function"&&n.ref._stringRef===u)return n.ref;return n=function(i){var o=l.refs;i===null?delete o[u]:o[u]=i},n._stringRef=u,n}if(typeof e!=="string")throw Error(k(284));if(!t._owner)throw Error(k(290,e))}return e}function _l(e,n){throw e=Object.prototype.toString.call(n),Error(k(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function Vf(e){var n=e._init;return n(e._payload)}function ac(e){function n(d,s){if(e){var p=d.deletions;p===null?(d.deletions=[s],d.flags|=16):p.push(s)}}function t(d,s){if(!e)return null;for(;s!==null;)n(d,s),s=s.sibling;return null}function r(d,s){for(d=new Map;s!==null;)s.key!==null?d.set(s.key,s):d.set(s.index,s),s=s.sibling;return d}function l(d,s){return d=Pn(d,s),d.index=0,d.sibling=null,d}function u(d,s,p){if(d.index=p,!e)return d.flags|=1048576,s;if(p=d.alternate,p!==null)return p=p.index,p<s?(d.flags|=2,s):p;return d.flags|=2,s}function i(d){return e&&d.alternate===null&&(d.flags|=2),d}function o(d,s,p,S){if(s===null||s.tag!==6)return s=hi(p,d.mode,S),s.return=d,s;return s=l(s,p),s.return=d,s}function a(d,s,p,S){var N=p.type;if(N===it)return h(d,s,p.props.children,S,p.key);if(s!==null&&(s.elementType===N||typeof N==="object"&&N!==null&&N.$$typeof===dn&&Vf(N)===s.type))return S=l(s,p.props),S.ref=Yt(d,s,p),S.return=d,S;return S=Vl(p.type,p.key,p.props,null,d.mode,S),S.ref=Yt(d,s,p),S.return=d,S}function c(d,s,p,S){if(s===null||s.tag!==4||s.stateNode.containerInfo!==p.containerInfo||s.stateNode.implementation!==p.implementation)return s=yi(p,d.mode,S),s.return=d,s;return s=l(s,p.children||[]),s.return=d,s}function h(d,s,p,S,N){if(s===null||s.tag!==7)return s=An(p,d.mode,S,N),s.return=d,s;return s=l(s,p),s.return=d,s}function g(d,s,p){if(typeof s==="string"&&s!==""||typeof s==="number")return s=hi(""+s,d.mode,p),s.return=d,s;if(typeof s==="object"&&s!==null){switch(s.$$typeof){case dl:return p=Vl(s.type,s.key,s.props,null,d.mode,p),p.ref=Yt(d,null,s),p.return=d,p;case ut:return s=yi(s,d.mode,p),s.return=d,s;case dn:var S=s._init;return g(d,S(s._payload),p)}if(Jt(s)||Bt(s))return s=An(s,d.mode,p,null),s.return=d,s;_l(d,s)}return null}function y(d,s,p,S){var N=s!==null?s.key:null;if(typeof p==="string"&&p!==""||typeof p==="number")return N!==null?null:o(d,s,""+p,S);if(typeof p==="object"&&p!==null){switch(p.$$typeof){case dl:return p.key===N?a(d,s,p,S):null;case ut:return p.key===N?c(d,s,p,S):null;case dn:return N=p._init,y(d,s,N(p._payload),S)}if(Jt(p)||Bt(p))return N!==null?null:h(d,s,p,S,null);_l(d,p)}return null}function E(d,s,p,S,N){if(typeof S==="string"&&S!==""||typeof S==="number")return d=d.get(p)||null,o(s,d,""+S,N);if(typeof S==="object"&&S!==null){switch(S.$$typeof){case dl:return d=d.get(S.key===null?p:S.key)||null,a(s,d,S,N);case ut:return d=d.get(S.key===null?p:S.key)||null,c(s,d,S,N);case dn:var D=S._init;return E(d,s,p,D(S._payload),N)}if(Jt(S)||Bt(S))return d=d.get(p)||null,h(s,d,S,N,null);_l(s,S)}return null}function P(d,s,p,S){for(var N=null,D=null,F=s,O=s=0,J=null;F!==null&&O<p.length;O++){F.index>O?(J=F,F=null):J=F.sibling;var L=y(d,F,p[O],S);if(L===null){F===null&&(F=J);break}e&&F&&L.alternate===null&&n(d,F),s=u(L,s,O),D===null?N=L:D.sibling=L,D=L,F=J}if(O===p.length)return t(d,F),B&&Un(d,O),N;if(F===null){for(;O<p.length;O++)F=g(d,p[O],S),F!==null&&(s=u(F,s,O),D===null?N=F:D.sibling=F,D=F);return B&&Un(d,O),N}for(F=r(d,F);O<p.length;O++)J=E(F,d,O,p[O],S),J!==null&&(e&&J.alternate!==null&&F.delete(J.key===null?O:J.key),s=u(J,s,O),D===null?N=J:D.sibling=J,D=J);return e&&F.forEach(function(Be){return n(d,Be)}),B&&Un(d,O),N}function _(d,s,p,S){var N=Bt(p);if(typeof N!=="function")throw Error(k(150));if(p=N.call(p),p==null)throw Error(k(151));for(var D=N=null,F=s,O=s=0,J=null,L=p.next();F!==null&&!L.done;O++,L=p.next()){F.index>O?(J=F,F=null):J=F.sibling;var Be=y(d,F,L.value,S);if(Be===null){F===null&&(F=J);break}e&&F&&Be.alternate===null&&n(d,F),s=u(Be,s,O),D===null?N=Be:D.sibling=Be,D=Be,F=J}if(L.done)return t(d,F),B&&Un(d,O),N;if(F===null){for(;!L.done;O++,L=p.next())L=g(d,L.value,S),L!==null&&(s=u(L,s,O),D===null?N=L:D.sibling=L,D=L);return B&&Un(d,O),N}for(F=r(d,F);!L.done;O++,L=p.next())L=E(F,d,O,L.value,S),L!==null&&(e&&L.alternate!==null&&F.delete(L.key===null?O:L.key),s=u(L,s,O),D===null?N=L:D.sibling=L,D=L);return e&&F.forEach(function(xn){return n(d,xn)}),B&&Un(d,O),N}function $(d,s,p,S){if(typeof p==="object"&&p!==null&&p.type===it&&p.key===null&&(p=p.props.children),typeof p==="object"&&p!==null){switch(p.$$typeof){case dl:e:{for(var N=p.key,D=s;D!==null;){if(D.key===N){if(N=p.type,N===it){if(D.tag===7){t(d,D.sibling),s=l(D,p.props.children),s.return=d,d=s;break e}}else if(D.elementType===N||typeof N==="object"&&N!==null&&N.$$typeof===dn&&Vf(N)===D.type){t(d,D.sibling),s=l(D,p.props),s.ref=Yt(d,D,p),s.return=d,d=s;break e}t(d,D);break}else n(d,D);D=D.sibling}p.type===it?(s=An(p.props.children,d.mode,S,p.key),s.return=d,d=s):(S=Vl(p.type,p.key,p.props,null,d.mode,S),S.ref=Yt(d,s,p),S.return=d,d=S)}return i(d);case ut:e:{for(D=p.key;s!==null;){if(s.key===D)if(s.tag===4&&s.stateNode.containerInfo===p.containerInfo&&s.stateNode.implementation===p.implementation){t(d,s.sibling),s=l(s,p.children||[]),s.return=d,d=s;break e}else{t(d,s);break}else n(d,s);s=s.sibling}s=yi(p,d.mode,S),s.return=d,d=s}return i(d);case dn:return D=p._init,$(d,s,D(p._payload),S)}if(Jt(p))return P(d,s,p,S);if(Bt(p))return _(d,s,p,S);_l(d,p)}return typeof p==="string"&&p!==""||typeof p==="number"?(p=""+p,s!==null&&s.tag===6?(t(d,s.sibling),s=l(s,p),s.return=d,d=s):(t(d,s),s=hi(p,d.mode,S),s.return=d,d=s),i(d)):t(d,s)}return $}function Io(){Ro=mt=jl=null}function Lo(e){var n=xl.current;W(xl),e._currentValue=n}function Ji(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function wt(e,n){jl=e,Ro=mt=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&n)!==0&&(ve=!0),e.firstContext=null)}function De(e){var n=e._currentValue;if(Ro!==e)if(e={context:e,memoizedValue:n,next:null},mt===null){if(jl===null)throw Error(k(308));mt=e,jl.dependencies={lanes:0,firstContext:e}}else mt=mt.next=e;return n}function Mo(e){Qn===null?Qn=[e]:Qn.push(e)}function sc(e,n,t,r){var l=n.interleaved;return l===null?(t.next=t,Mo(n)):(t.next=l.next,l.next=t),n.interleaved=t,ln(e,r)}function ln(e,n){e.lanes|=n;var t=e.alternate;t!==null&&(t.lanes|=n),t=e;for(e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}function Uo(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function cc(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function nn(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function En(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(M&2)!==0){var l=r.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),r.pending=n,ln(e,t)}return l=r.interleaved,l===null?(n.next=n,Mo(r)):(n.next=l.next,l.next=n),r.interleaved=n,ln(e,t)}function Ol(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,wo(e,t)}}function $f(e,n){var{updateQueue:t,alternate:r}=e;if(r!==null&&(r=r.updateQueue,t===r)){var l=null,u=null;if(t=t.firstBaseUpdate,t!==null){do{var i={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};u===null?l=u=i:u=u.next=i,t=t.next}while(t!==null);u===null?l=u=n:u=u.next=n}else l=u=n;t={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:u,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function bl(e,n,t,r){var l=e.updateQueue;pn=!1;var{firstBaseUpdate:u,lastBaseUpdate:i}=l,o=l.shared.pending;if(o!==null){l.shared.pending=null;var a=o,c=a.next;a.next=null,i===null?u=c:i.next=c,i=a;var h=e.alternate;h!==null&&(h=h.updateQueue,o=h.lastBaseUpdate,o!==i&&(o===null?h.firstBaseUpdate=c:o.next=c,h.lastBaseUpdate=a))}if(u!==null){var g=l.baseState;i=0,h=c=a=null,o=u;do{var{lane:y,eventTime:E}=o;if((r&y)===y){h!==null&&(h=h.next={eventTime:E,lane:0,tag:o.tag,payload:o.payload,callback:o.callback,next:null});e:{var P=e,_=o;switch(y=n,E=t,_.tag){case 1:if(P=_.payload,typeof P==="function"){g=P.call(E,g,y);break e}g=P;break e;case 3:P.flags=P.flags&-65537|128;case 0:if(P=_.payload,y=typeof P==="function"?P.call(E,g,y):P,y===null||y===void 0)break e;g=X({},g,y);break e;case 2:pn=!0}}o.callback!==null&&o.lane!==0&&(e.flags|=64,y=l.effects,y===null?l.effects=[o]:y.push(o))}else E={eventTime:E,lane:y,tag:o.tag,payload:o.payload,callback:o.callback,next:null},h===null?(c=h=E,a=g):h=h.next=E,i|=y;if(o=o.next,o===null)if(o=l.shared.pending,o===null)break;else y=o,o=y.next,y.next=null,l.lastBaseUpdate=y,l.shared.pending=null}while(1);if(h===null&&(a=g),l.baseState=a,l.firstBaseUpdate=c,l.lastBaseUpdate=h,n=l.shared.interleaved,n!==null){l=n;do i|=l.lane,l=l.next;while(l!==n)}else u===null&&(l.shared.lanes=0);Xn|=i,e.lanes=i,e.memoizedState=g}}function Qf(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],l=r.callback;if(l!==null){if(r.callback=null,r=t,typeof l!=="function")throw Error(k(191,l));l.call(r)}}}function Wn(e){if(e===Or)throw Error(k(174));return e}function Vo(e,n){switch(V(_r,n),V(Er,e),V(Ge,Or),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:zi(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=zi(n,e)}W(Ge),V(Ge,n)}function zt(){W(Ge),W(Er),W(_r)}function dc(e){Wn(_r.current);var n=Wn(Ge.current),t=zi(n,e.type);n!==t&&(V(Er,e),V(Ge,t))}function $o(e){Er.current===e&&(W(Ge),W(Er))}function eu(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}function Qo(){for(var e=0;e<si.length;e++)si[e]._workInProgressVersionPrimary=null;si.length=0}function ie(){throw Error(k(321))}function Wo(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!We(e[t],n[t]))return!1;return!0}function Bo(e,n,t,r,l,u){if(Yn=u,Y=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,Rl.current=e===null||e.memoizedState===null?b1:em,e=t(r,l),or){u=0;do{if(or=!1,Cr=0,25<=u)throw Error(k(301));u+=1,b=x=null,n.updateQueue=null,Rl.current=nm,e=t(r,l)}while(or)}if(Rl.current=tu,n=x!==null&&x.next!==null,Yn=0,b=x=Y=null,nu=!1,n)throw Error(k(300));return e}function Ao(){var e=Cr!==0;return Cr=0,e}function Ke(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return b===null?Y.memoizedState=b=e:b=b.next=e,b}function Oe(){if(x===null){var e=Y.alternate;e=e!==null?e.memoizedState:null}else e=x.next;var n=b===null?Y.memoizedState:b.next;if(n!==null)b=n,x=e;else{if(e===null)throw Error(k(310));x=e,e={memoizedState:x.memoizedState,baseState:x.baseState,baseQueue:x.baseQueue,queue:x.queue,next:null},b===null?Y.memoizedState=b=e:b=b.next=e}return b}function Pr(e,n){return typeof n==="function"?n(e):n}function di(e){var n=Oe(),t=n.queue;if(t===null)throw Error(k(311));t.lastRenderedReducer=e;var r=x,l=r.baseQueue,u=t.pending;if(u!==null){if(l!==null){var i=l.next;l.next=u.next,u.next=i}r.baseQueue=l=u,t.pending=null}if(l!==null){u=l.next,r=r.baseState;var o=i=null,a=null,c=u;do{var h=c.lane;if((Yn&h)===h)a!==null&&(a=a.next={lane:0,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null}),r=c.hasEagerState?c.eagerState:e(r,c.action);else{var g={lane:h,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null};a===null?(o=a=g,i=r):a=a.next=g,Y.lanes|=h,Xn|=h}c=c.next}while(c!==null&&c!==u);a===null?i=r:a.next=o,We(r,n.memoizedState)||(ve=!0),n.memoizedState=r,n.baseState=i,n.baseQueue=a,t.lastRenderedState=r}if(e=t.interleaved,e!==null){l=e;do u=l.lane,Y.lanes|=u,Xn|=u,l=l.next;while(l!==e)}else l===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function pi(e){var n=Oe(),t=n.queue;if(t===null)throw Error(k(311));t.lastRenderedReducer=e;var{dispatch:r,pending:l}=t,u=n.memoizedState;if(l!==null){t.pending=null;var i=l=l.next;do u=e(u,i.action),i=i.next;while(i!==l);We(u,n.memoizedState)||(ve=!0),n.memoizedState=u,n.baseQueue===null&&(n.baseState=u),t.lastRenderedState=u}return[u,r]}function pc(){}function mc(e,n){var t=Y,r=Oe(),l=n(),u=!We(r.memoizedState,l);if(u&&(r.memoizedState=l,ve=!0),r=r.queue,Ho(yc.bind(null,t,r,e),[e]),r.getSnapshot!==n||u||b!==null&&b.memoizedState.tag&1){if(t.flags|=2048,Nr(9,hc.bind(null,t,r,l,n),void 0,null),ee===null)throw Error(k(349));(Yn&30)!==0||vc(t,n,l)}return l}function vc(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=Y.updateQueue,n===null?(n={lastEffect:null,stores:null},Y.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function hc(e,n,t,r){n.value=t,n.getSnapshot=r,gc(n)&&kc(e)}function yc(e,n,t){return t(function(){gc(n)&&kc(e)})}function gc(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!We(e,t)}catch(r){return!0}}function kc(e){var n=ln(e,1);n!==null&&Qe(n,e,1,-1)}function Wf(e){var n=Ke();return typeof e==="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Pr,lastRenderedState:e},n.queue=e,e=e.dispatch=j1.bind(null,Y,e),[n.memoizedState,e]}function Nr(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=Y.updateQueue,n===null?(n={lastEffect:null,stores:null},Y.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function Sc(){return Oe().memoizedState}function Il(e,n,t,r){var l=Ke();Y.flags|=e,l.memoizedState=Nr(1|n,t,void 0,r===void 0?null:r)}function mu(e,n,t,r){var l=Oe();r=r===void 0?null:r;var u=void 0;if(x!==null){var i=x.memoizedState;if(u=i.destroy,r!==null&&Wo(r,i.deps)){l.memoizedState=Nr(n,t,u,r);return}}Y.flags|=e,l.memoizedState=Nr(1|n,t,u,r)}function Bf(e,n){return Il(8390656,8,e,n)}function Ho(e,n){return mu(2048,8,e,n)}function wc(e,n){return mu(4,2,e,n)}function Ec(e,n){return mu(4,4,e,n)}function _c(e,n){if(typeof n==="function")return e=e(),n(e),function(){n(null)};if(n!==null&&n!==void 0)return e=e(),n.current=e,function(){n.current=null}}function Cc(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,mu(4,4,_c.bind(null,n,e),t)}function Ko(){}function Pc(e,n){var t=Oe();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&Wo(n,r[1]))return r[0];return t.memoizedState=[e,n],e}function Nc(e,n){var t=Oe();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&Wo(n,r[1]))return r[0];return e=e(),t.memoizedState=[e,n],e}function zc(e,n,t){if((Yn&21)===0)return e.baseState&&(e.baseState=!1,ve=!0),e.memoizedState=t;return We(t,n)||(t=Rs(),Y.lanes|=t,Xn|=t,e.baseState=!0),n}function q1(e,n){var t=U;U=t!==0&&4>t?t:4,e(!0);var r=ci.transition;ci.transition={};try{e(!1),n()}finally{U=t,ci.transition=r}}function Tc(){return Oe().memoizedState}function x1(e,n,t){var r=Cn(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},Fc(e))Dc(n,t);else if(t=sc(e,n,t,r),t!==null){var l=de();Qe(t,e,r,l),Oc(t,n,r)}}function j1(e,n,t){var r=Cn(e),l={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(Fc(e))Dc(n,l);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=n.lastRenderedReducer,u!==null))try{var i=n.lastRenderedState,o=u(i,t);if(l.hasEagerState=!0,l.eagerState=o,We(o,i)){var a=n.interleaved;a===null?(l.next=l,Mo(n)):(l.next=a.next,a.next=l),n.interleaved=l;return}}catch(c){}finally{}t=sc(e,n,l,r),t!==null&&(l=de(),Qe(t,e,r,l),Oc(t,n,r))}}function Fc(e){var n=e.alternate;return e===Y||n!==null&&n===Y}function Dc(e,n){or=nu=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function Oc(e,n,t){if((t&4194240)!==0){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,wo(e,t)}}function Me(e,n){if(e&&e.defaultProps){n=X({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function qi(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t===null||t===void 0?n:X({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}function Af(e,n,t,r,l,u,i){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,u,i):n.prototype&&n.prototype.isPureReactComponent?!gr(t,r)||!gr(l,u):!0}function Rc(e,n,t){var r=!1,l=zn,u=n.contextType;return typeof u==="object"&&u!==null?u=De(u):(l=ye(n)?Hn:fe.current,r=n.contextTypes,u=(r=r!==null&&r!==void 0)?Ct(e,l):zn),n=new n(t,u),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=vu,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=u),n}function Hf(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps==="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps==="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&vu.enqueueReplaceState(n,n.state,null)}function xi(e,n,t,r){var l=e.stateNode;l.props=t,l.state=e.memoizedState,l.refs={},Uo(e);var u=n.contextType;typeof u==="object"&&u!==null?l.context=De(u):(u=ye(n)?Hn:fe.current,l.context=Ct(e,u)),l.state=e.memoizedState,u=n.getDerivedStateFromProps,typeof u==="function"&&(qi(e,n,u,t),l.state=e.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(n=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),n!==l.state&&vu.enqueueReplaceState(l,l.state,null),bl(e,t,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function Tt(e,n){try{var t="",r=n;do t+=O0(r),r=r.return;while(r);var l=t}catch(u){l=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:n,stack:l,digest:null}}function mi(e,n,t){return{value:e,source:null,stack:t!=null?t:null,digest:n!=null?n:null}}function ji(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}function Ic(e,n,t){t=nn(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){lu||(lu=!0,ao=r),ji(e,n)},t}function Lc(e,n,t){t=nn(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=n.value;t.payload=function(){return r(l)},t.callback=function(){ji(e,n)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch==="function"&&(t.callback=function(){ji(e,n),typeof r!=="function"&&(_n===null?_n=new Set([this]):_n.add(this));var i=n.stack;this.componentDidCatch(n.value,{componentStack:i!==null?i:""})}),t}function Kf(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new tm;var l=new Set;r.set(n,l)}else l=r.get(n),l===void 0&&(l=new Set,r.set(n,l));l.has(t)||(l.add(t),e=hm.bind(null,e,n,t),n.then(e,e))}function Yf(e){do{var n;if(n=e.tag===13)n=e.memoizedState,n=n!==null?n.dehydrated!==null?!0:!1:!0;if(n)return e;e=e.return}while(e!==null);return null}function Xf(e,n,t,r,l){if((e.mode&1)===0)return e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=nn(-1,1),n.tag=2,En(t,n,1))),t.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function ce(e,n,t,r){n.child=e===null?fc(n,null,t,r):Nt(n,e.child,t,r)}function Gf(e,n,t,r,l){t=t.render;var u=n.ref;if(wt(n,l),r=Bo(e,n,t,r,u,l),t=Ao(),e!==null&&!ve)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,un(e,n,l);return B&&t&&Fo(n),n.flags|=1,ce(e,n,r,l),n.child}function Zf(e,n,t,r,l){if(e===null){var u=t.type;if(typeof u==="function"&&!jo(u)&&u.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0)return n.tag=15,n.type=u,Mc(e,n,u,r,l);return e=Vl(t.type,null,r,n,n.mode,l),e.ref=n.ref,e.return=n,n.child=e}if(u=e.child,(e.lanes&l)===0){var i=u.memoizedProps;if(t=t.compare,t=t!==null?t:gr,t(i,r)&&e.ref===n.ref)return un(e,n,l)}return n.flags|=1,e=Pn(u,r),e.ref=n.ref,e.return=n,n.child=e}function Mc(e,n,t,r,l){if(e!==null){var u=e.memoizedProps;if(gr(u,r)&&e.ref===n.ref)if(ve=!1,n.pendingProps=r=u,(e.lanes&l)!==0)(e.flags&131072)!==0&&(ve=!0);else return n.lanes=e.lanes,un(e,n,l)}return bi(e,n,t,r,l)}function Uc(e,n,t){var r=n.pendingProps,l=r.children,u=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((n.mode&1)===0)n.memoizedState={baseLanes:0,cachePool:null,transitions:null},V(ht,ke),ke|=t;else{if((t&1073741824)===0)return e=u!==null?u.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,V(ht,ke),ke|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=u!==null?u.baseLanes:t,V(ht,ke),ke|=r}else u!==null?(r=u.baseLanes|t,n.memoizedState=null):r=t,V(ht,ke),ke|=r;return ce(e,n,l,t),n.child}function Vc(e,n){var t=n.ref;if(e===null&&t!==null||e!==null&&e.ref!==t)n.flags|=512,n.flags|=2097152}function bi(e,n,t,r,l){var u=ye(t)?Hn:fe.current;if(u=Ct(n,u),wt(n,l),t=Bo(e,n,t,r,u,l),r=Ao(),e!==null&&!ve)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,un(e,n,l);return B&&r&&Fo(n),n.flags|=1,ce(e,n,t,l),n.child}function Jf(e,n,t,r,l){if(ye(t)){var u=!0;Zl(n)}else u=!1;if(wt(n,l),n.stateNode===null)Ll(e,n),Rc(n,t,r),xi(n,t,r,l),r=!0;else if(e===null){var{stateNode:i,memoizedProps:o}=n;i.props=o;var a=i.context,c=t.contextType;typeof c==="object"&&c!==null?c=De(c):(c=ye(t)?Hn:fe.current,c=Ct(n,c));var h=t.getDerivedStateFromProps,g=typeof h==="function"||typeof i.getSnapshotBeforeUpdate==="function";g||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(o!==r||a!==c)&&Hf(n,i,r,c),pn=!1;var y=n.memoizedState;i.state=y,bl(n,r,i,l),a=n.memoizedState,o!==r||y!==a||he.current||pn?(typeof h==="function"&&(qi(n,t,h,r),a=n.memoizedState),(o=pn||Af(n,t,o,r,y,a,c))?(g||typeof i.UNSAFE_componentWillMount!=="function"&&typeof i.componentWillMount!=="function"||(typeof i.componentWillMount==="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount==="function"&&i.UNSAFE_componentWillMount()),typeof i.componentDidMount==="function"&&(n.flags|=4194308)):(typeof i.componentDidMount==="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=a),i.props=r,i.state=a,i.context=c,r=o):(typeof i.componentDidMount==="function"&&(n.flags|=4194308),r=!1)}else{i=n.stateNode,cc(e,n),o=n.memoizedProps,c=n.type===n.elementType?o:Me(n.type,o),i.props=c,g=n.pendingProps,y=i.context,a=t.contextType,typeof a==="object"&&a!==null?a=De(a):(a=ye(t)?Hn:fe.current,a=Ct(n,a));var E=t.getDerivedStateFromProps;(h=typeof E==="function"||typeof i.getSnapshotBeforeUpdate==="function")||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(o!==g||y!==a)&&Hf(n,i,r,a),pn=!1,y=n.memoizedState,i.state=y,bl(n,r,i,l);var P=n.memoizedState;o!==g||y!==P||he.current||pn?(typeof E==="function"&&(qi(n,t,E,r),P=n.memoizedState),(c=pn||Af(n,t,c,r,y,P,a)||!1)?(h||typeof i.UNSAFE_componentWillUpdate!=="function"&&typeof i.componentWillUpdate!=="function"||(typeof i.componentWillUpdate==="function"&&i.componentWillUpdate(r,P,a),typeof i.UNSAFE_componentWillUpdate==="function"&&i.UNSAFE_componentWillUpdate(r,P,a)),typeof i.componentDidUpdate==="function"&&(n.flags|=4),typeof i.getSnapshotBeforeUpdate==="function"&&(n.flags|=1024)):(typeof i.componentDidUpdate!=="function"||o===e.memoizedProps&&y===e.memoizedState||(n.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||o===e.memoizedProps&&y===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=P),i.props=r,i.state=P,i.context=a,r=c):(typeof i.componentDidUpdate!=="function"||o===e.memoizedProps&&y===e.memoizedState||(n.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||o===e.memoizedProps&&y===e.memoizedState||(n.flags|=1024),r=!1)}return eo(e,n,t,r,u,l)}function eo(e,n,t,r,l,u){Vc(e,n);var i=(n.flags&128)!==0;if(!r&&!i)return l&&Lf(n,t,!1),un(e,n,u);r=n.stateNode,rm.current=n;var o=i&&typeof t.getDerivedStateFromError!=="function"?null:r.render();return n.flags|=1,e!==null&&i?(n.child=Nt(n,e.child,null,u),n.child=Nt(n,null,o,u)):ce(e,n,o,u),n.memoizedState=r.state,l&&Lf(n,t,!0),n.child}function $c(e){var n=e.stateNode;n.pendingContext?If(e,n.pendingContext,n.pendingContext!==n.context):n.context&&If(e,n.context,!1),Vo(e,n.containerInfo)}function qf(e,n,t,r,l){return Pt(),Oo(l),n.flags|=256,ce(e,n,t,r),n.child}function to(e){return{baseLanes:e,cachePool:null,transitions:null}}function Qc(e,n,t){var r=n.pendingProps,l=K.current,u=!1,i=(n.flags&128)!==0,o;if((o=i)||(o=e!==null&&e.memoizedState===null?!1:(l&2)!==0),o)u=!0,n.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(V(K,l&1),e===null){if(Zi(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(n.mode&1)===0?n.lanes=1:e.data==="$!"?n.lanes=8:n.lanes=1073741824,null;return i=r.children,e=r.fallback,u?(r=n.mode,u=n.child,i={mode:"hidden",children:i},(r&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=i):u=gu(i,r,0,null),e=An(e,r,t,null),u.return=n,e.return=n,u.sibling=e,n.child=u,n.child.memoizedState=to(t),n.memoizedState=no,e):Yo(n,i)}if(l=e.memoizedState,l!==null&&(o=l.dehydrated,o!==null))return lm(e,n,i,r,o,l,t);if(u){u=r.fallback,i=n.mode,l=e.child,o=l.sibling;var a={mode:"hidden",children:r.children};return(i&1)===0&&n.child!==l?(r=n.child,r.childLanes=0,r.pendingProps=a,n.deletions=null):(r=Pn(l,a),r.subtreeFlags=l.subtreeFlags&14680064),o!==null?u=Pn(o,u):(u=An(u,i,t,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,r=u,u=n.child,i=e.child.memoizedState,i=i===null?to(t):{baseLanes:i.baseLanes|t,cachePool:null,transitions:i.transitions},u.memoizedState=i,u.childLanes=e.childLanes&~t,n.memoizedState=no,r}return u=e.child,e=u.sibling,r=Pn(u,{mode:"visible",children:r.children}),(n.mode&1)===0&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function Yo(e,n){return n=gu({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function Cl(e,n,t,r){return r!==null&&Oo(r),Nt(n,e.child,null,t),e=Yo(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function lm(e,n,t,r,l,u,i){if(t){if(n.flags&256)return n.flags&=-257,r=mi(Error(k(422))),Cl(e,n,i,r);if(n.memoizedState!==null)return n.child=e.child,n.flags|=128,null;return u=r.fallback,l=n.mode,r=gu({mode:"visible",children:r.children},l,0,null),u=An(u,l,i,null),u.flags|=2,r.return=n,u.return=n,r.sibling=u,n.child=r,(n.mode&1)!==0&&Nt(n,e.child,null,i),n.child.memoizedState=to(i),n.memoizedState=no,u}if((n.mode&1)===0)return Cl(e,n,i,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var o=r.dgst;return r=o,u=Error(k(419)),r=mi(u,r,void 0),Cl(e,n,i,r)}if(o=(i&e.childLanes)!==0,ve||o){if(r=ee,r!==null){switch(i&-i){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|i))!==0?0:l,l!==0&&l!==u.retryLane&&(u.retryLane=l,ln(e,l),Qe(r,e,l,-1))}return xo(),r=mi(Error(k(421))),Cl(e,n,i,r)}if(l.data==="$?")return n.flags|=128,n.child=e.child,n=ym.bind(null,e),l._reactRetry=n,null;return e=u.treeContext,Se=wn(l.nextSibling),we=n,B=!0,Ve=null,e!==null&&(Ne[ze++]=be,Ne[ze++]=en,Ne[ze++]=Kn,be=e.id,en=e.overflow,Kn=n),n=Yo(n,r.children),n.flags|=4096,n}function xf(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),Ji(e.return,n,t)}function vi(e,n,t,r,l){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:l}:(u.isBackwards=n,u.rendering=null,u.renderingStartTime=0,u.last=r,u.tail=t,u.tailMode=l)}function Wc(e,n,t){var r=n.pendingProps,l=r.revealOrder,u=r.tail;if(ce(e,n,r.children,t),r=K.current,(r&2)!==0)r=r&1|2,n.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&xf(e,t,n);else if(e.tag===19)xf(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(V(K,r),(n.mode&1)===0)n.memoizedState=null;else switch(l){case"forwards":t=n.child;for(l=null;t!==null;)e=t.alternate,e!==null&&eu(e)===null&&(l=t),t=t.sibling;t=l,t===null?(l=n.child,n.child=null):(l=t.sibling,t.sibling=null),vi(n,!1,l,t,u);break;case"backwards":t=null,l=n.child;for(n.child=null;l!==null;){if(e=l.alternate,e!==null&&eu(e)===null){n.child=l;break}e=l.sibling,l.sibling=t,t=l,l=e}vi(n,!0,t,null,u);break;case"together":vi(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function Ll(e,n){(n.mode&1)===0&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function un(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),Xn|=n.lanes,(t&n.childLanes)===0)return null;if(e!==null&&n.child!==e.child)throw Error(k(153));if(n.child!==null){e=n.child,t=Pn(e,e.pendingProps),n.child=t;for(t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=Pn(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function um(e,n,t){switch(n.tag){case 3:$c(n),Pt();break;case 5:dc(n);break;case 1:ye(n.type)&&Zl(n);break;case 4:Vo(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,l=n.memoizedProps.value;V(xl,r._currentValue),r._currentValue=l;break;case 13:if(r=n.memoizedState,r!==null){if(r.dehydrated!==null)return V(K,K.current&1),n.flags|=128,null;if((t&n.child.childLanes)!==0)return Qc(e,n,t);return V(K,K.current&1),e=un(e,n,t),e!==null?e.sibling:null}V(K,K.current&1);break;case 19:if(r=(t&n.childLanes)!==0,(e.flags&128)!==0){if(r)return Wc(e,n,t);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),V(K,K.current),r)break;else return null;case 22:case 23:return n.lanes=0,Uc(e,n,t)}return un(e,n,t)}function Xt(e,n){if(!B)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function oe(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function im(e,n,t){var r=n.pendingProps;switch(Do(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return oe(n),null;case 1:return ye(n.type)&&Gl(),oe(n),null;case 3:if(r=n.stateNode,zt(),W(he),W(fe),Qo(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)El(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,Ve!==null&&(co(Ve),Ve=null));return ro(e,n),oe(n),null;case 5:$o(n);var l=Wn(_r.current);if(t=n.type,e!==null&&n.stateNode!=null)Ac(e,n,t,r,l),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(k(166));return oe(n),null}if(e=Wn(Ge.current),El(n)){r=n.stateNode,t=n.type;var u=n.memoizedProps;switch(r[Ye]=n,r[wr]=u,e=(n.mode&1)!==0,t){case"dialog":Q("cancel",r),Q("close",r);break;case"iframe":case"object":case"embed":Q("load",r);break;case"video":case"audio":for(l=0;l<nr.length;l++)Q(nr[l],r);break;case"source":Q("error",r);break;case"img":case"image":case"link":Q("error",r),Q("load",r);break;case"details":Q("toggle",r);break;case"input":of(r,u),Q("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!u.multiple},Q("invalid",r);break;case"textarea":ff(r,u),Q("invalid",r)}Ti(t,u),l=null;for(var i in u)if(u.hasOwnProperty(i)){var o=u[i];i==="children"?typeof o==="string"?r.textContent!==o&&(u.suppressHydrationWarning!==!0&&wl(r.textContent,o,e),l=["children",o]):typeof o==="number"&&r.textContent!==""+o&&(u.suppressHydrationWarning!==!0&&wl(r.textContent,o,e),l=["children",""+o]):cr.hasOwnProperty(i)&&o!=null&&i==="onScroll"&&Q("scroll",r)}switch(t){case"input":pl(r),af(r,u,!0);break;case"textarea":pl(r),sf(r);break;case"select":case"option":break;default:typeof u.onClick==="function"&&(r.onclick=Xl)}r=l,n.updateQueue=r,r!==null&&(n.flags|=4)}else{i=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=ys(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=i.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=i.createElement(t,{is:r.is}):(e=i.createElement(t),t==="select"&&(i=e,r.multiple?i.multiple=!0:r.size&&(i.size=r.size))):e=i.createElementNS(e,t),e[Ye]=n,e[wr]=r,Bc(e,n,!1,!1),n.stateNode=e;e:{switch(i=Fi(t,r),t){case"dialog":Q("cancel",e),Q("close",e),l=r;break;case"iframe":case"object":case"embed":Q("load",e),l=r;break;case"video":case"audio":for(l=0;l<nr.length;l++)Q(nr[l],e);l=r;break;case"source":Q("error",e),l=r;break;case"img":case"image":case"link":Q("error",e),Q("load",e),l=r;break;case"details":Q("toggle",e),l=r;break;case"input":of(e,r),l=_i(e,r),Q("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=X({},r,{value:void 0}),Q("invalid",e);break;case"textarea":ff(e,r),l=Ni(e,r),Q("invalid",e);break;default:l=r}Ti(t,l),o=l;for(u in o)if(o.hasOwnProperty(u)){var a=o[u];u==="style"?Ss(e,a):u==="dangerouslySetInnerHTML"?(a=a?a.__html:void 0,a!=null&&gs(e,a)):u==="children"?typeof a==="string"?(t!=="textarea"||a!=="")&&dr(e,a):typeof a==="number"&&dr(e,""+a):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(cr.hasOwnProperty(u)?a!=null&&u==="onScroll"&&Q("scroll",e):a!=null&&vo(e,u,a,i))}switch(t){case"input":pl(e),af(e,r,!1);break;case"textarea":pl(e),sf(e);break;case"option":r.value!=null&&e.setAttribute("value",""+Nn(r.value));break;case"select":e.multiple=!!r.multiple,u=r.value,u!=null?yt(e,!!r.multiple,u,!1):r.defaultValue!=null&&yt(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=Xl)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return oe(n),null;case 6:if(e&&n.stateNode!=null)Hc(e,n,e.memoizedProps,r);else{if(typeof r!=="string"&&n.stateNode===null)throw Error(k(166));if(t=Wn(_r.current),Wn(Ge.current),El(n)){if(r=n.stateNode,t=n.memoizedProps,r[Ye]=n,u=r.nodeValue!==t){if(e=we,e!==null)switch(e.tag){case 3:wl(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&wl(r.nodeValue,t,(e.mode&1)!==0)}}u&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[Ye]=n,n.stateNode=r}return oe(n),null;case 13:if(W(K),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(B&&Se!==null&&(n.mode&1)!==0&&(n.flags&128)===0)oc(),Pt(),n.flags|=98560,u=!1;else if(u=El(n),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(k(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(k(317));u[Ye]=n}else Pt(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;oe(n),u=!1}else Ve!==null&&(co(Ve),Ve=null),u=!0;if(!u)return n.flags&65536?n:null}if((n.flags&128)!==0)return n.lanes=t,n;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,(n.mode&1)!==0&&(e===null||(K.current&1)!==0?j===0&&(j=3):xo())),n.updateQueue!==null&&(n.flags|=4),oe(n),null;case 4:return zt(),ro(e,n),e===null&&kr(n.stateNode.containerInfo),oe(n),null;case 10:return Lo(n.type._context),oe(n),null;case 17:return ye(n.type)&&Gl(),oe(n),null;case 19:if(W(K),u=n.memoizedState,u===null)return oe(n),null;if(r=(n.flags&128)!==0,i=u.rendering,i===null)if(r)Xt(u,!1);else{if(j!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(i=eu(e),i!==null){n.flags|=128,Xt(u,!1),r=i.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t;for(t=n.child;t!==null;)u=t,e=r,u.flags&=14680066,i=u.alternate,i===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=i.childLanes,u.lanes=i.lanes,u.child=i.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=i.memoizedProps,u.memoizedState=i.memoizedState,u.updateQueue=i.updateQueue,u.type=i.type,e=i.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return V(K,K.current&1|2),n.child}e=e.sibling}u.tail!==null&&Z()>Ft&&(n.flags|=128,r=!0,Xt(u,!1),n.lanes=4194304)}else{if(!r)if(e=eu(i),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),Xt(u,!0),u.tail===null&&u.tailMode==="hidden"&&!i.alternate&&!B)return oe(n),null}else 2*Z()-u.renderingStartTime>Ft&&t!==1073741824&&(n.flags|=128,r=!0,Xt(u,!1),n.lanes=4194304);u.isBackwards?(i.sibling=n.child,n.child=i):(t=u.last,t!==null?t.sibling=i:n.child=i,u.last=i)}if(u.tail!==null)return n=u.tail,u.rendering=n,u.tail=n.sibling,u.renderingStartTime=Z(),n.sibling=null,t=K.current,V(K,r?t&1|2:t&1),n;return oe(n),null;case 22:case 23:return qo(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&(n.mode&1)!==0?(ke&1073741824)!==0&&(oe(n),n.subtreeFlags&6&&(n.flags|=8192)):oe(n),null;case 24:return null;case 25:return null}throw Error(k(156,n.tag))}function om(e,n){switch(Do(n),n.tag){case 1:return ye(n.type)&&Gl(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return zt(),W(he),W(fe),Qo(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 5:return $o(n),null;case 13:if(W(K),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(k(340));Pt()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return W(K),null;case 4:return zt(),null;case 10:return Lo(n.type._context),null;case 22:case 23:return qo(),null;case 24:return null;default:return null}}function vt(e,n){var t=e.ref;if(t!==null)if(typeof t==="function")try{t(null)}catch(r){G(e,n,r)}else t.current=null}function lo(e,n,t){try{t()}catch(r){G(e,n,r)}}function fm(e,n){if(Bi=Hl,e=Zs(),To(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var{anchorOffset:l,focusNode:u}=r;r=r.focusOffset;try{t.nodeType,u.nodeType}catch(S){t=null;break e}var i=0,o=-1,a=-1,c=0,h=0,g=e,y=null;n:for(;;){for(var E;;){if(g!==t||l!==0&&g.nodeType!==3||(o=i+l),g!==u||r!==0&&g.nodeType!==3||(a=i+r),g.nodeType===3&&(i+=g.nodeValue.length),(E=g.firstChild)===null)break;y=g,g=E}for(;;){if(g===e)break n;if(y===t&&++c===l&&(o=i),y===u&&++h===r&&(a=i),(E=g.nextSibling)!==null)break;g=y,y=g.parentNode}g=E}t=o===-1||a===-1?null:{start:o,end:a}}else t=null}t=t||{start:0,end:0}}else t=null;Ai={focusedElem:e,selectionRange:t},Hl=!1;for(C=n;C!==null;)if(n=C,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,C=e;else for(;C!==null;){n=C;try{var P=n.alternate;if((n.flags&1024)!==0)switch(n.tag){case 0:case 11:case 15:break;case 1:if(P!==null){var{memoizedProps:_,memoizedState:$}=P,d=n.stateNode,s=d.getSnapshotBeforeUpdate(n.elementType===n.type?_:Me(n.type,_),$);d.__reactInternalSnapshotBeforeUpdate=s}break;case 3:var p=n.stateNode.containerInfo;p.nodeType===1?p.textContent="":p.nodeType===9&&p.documentElement&&p.removeChild(p.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(k(163))}}catch(S){G(n,n.return,S)}if(e=n.sibling,e!==null){e.return=n.return,C=e;break}C=n.return}return P=jf,jf=!1,P}function ar(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var u=l.destroy;l.destroy=void 0,u!==void 0&&lo(n,t,u)}l=l.next}while(l!==r)}}function hu(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function uo(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n==="function"?n(e):n.current=e}}function Kc(e){var n=e.alternate;n!==null&&(e.alternate=null,Kc(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[Ye],delete n[wr],delete n[Yi],delete n[Y1],delete n[X1])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Yc(e){return e.tag===5||e.tag===3||e.tag===4}function bf(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Yc(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function io(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!==null&&t!==void 0||n.onclick!==null||(n.onclick=Xl));else if(r!==4&&(e=e.child,e!==null))for(io(e,n,t),e=e.sibling;e!==null;)io(e,n,t),e=e.sibling}function oo(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(oo(e,n,t),e=e.sibling;e!==null;)oo(e,n,t),e=e.sibling}function cn(e,n,t){for(t=t.child;t!==null;)Xc(e,n,t),t=t.sibling}function Xc(e,n,t){if(Xe&&typeof Xe.onCommitFiberUnmount==="function")try{Xe.onCommitFiberUnmount(au,t)}catch(o){}switch(t.tag){case 5:ae||vt(t,n);case 6:var r=ne,l=Ue;ne=null,cn(e,n,t),ne=r,Ue=l,ne!==null&&(Ue?(e=ne,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):ne.removeChild(t.stateNode));break;case 18:ne!==null&&(Ue?(e=ne,t=t.stateNode,e.nodeType===8?ai(e.parentNode,t):e.nodeType===1&&ai(e,t),hr(e)):ai(ne,t.stateNode));break;case 4:r=ne,l=Ue,ne=t.stateNode.containerInfo,Ue=!0,cn(e,n,t),ne=r,Ue=l;break;case 0:case 11:case 14:case 15:if(!ae&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var u=l,i=u.destroy;u=u.tag,i!==void 0&&((u&2)!==0?lo(t,n,i):(u&4)!==0&&lo(t,n,i)),l=l.next}while(l!==r)}cn(e,n,t);break;case 1:if(!ae&&(vt(t,n),r=t.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(o){G(t,n,o)}cn(e,n,t);break;case 21:cn(e,n,t);break;case 22:t.mode&1?(ae=(r=ae)||t.memoizedState!==null,cn(e,n,t),ae=r):cn(e,n,t);break;default:cn(e,n,t)}}function es(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new am),n.forEach(function(r){var l=gm.bind(null,e,r);t.has(r)||(t.add(r),r.then(l,l))})}}function Le(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var l=t[r];try{var u=e,i=n,o=i;e:for(;o!==null;){switch(o.tag){case 5:ne=o.stateNode,Ue=!1;break e;case 3:ne=o.stateNode.containerInfo,Ue=!0;break e;case 4:ne=o.stateNode.containerInfo,Ue=!0;break e}o=o.return}if(ne===null)throw Error(k(160));Xc(u,i,l),ne=null,Ue=!1;var a=l.alternate;a!==null&&(a.return=null),l.return=null}catch(c){G(l,n,c)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)Gc(n,e),n=n.sibling}function Gc(e,n){var{alternate:t,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(Le(n,e),He(e),r&4){try{ar(3,e,e.return),hu(3,e)}catch(_){G(e,e.return,_)}try{ar(5,e,e.return)}catch(_){G(e,e.return,_)}}break;case 1:Le(n,e),He(e),r&512&&t!==null&&vt(t,t.return);break;case 5:if(Le(n,e),He(e),r&512&&t!==null&&vt(t,t.return),e.flags&32){var l=e.stateNode;try{dr(l,"")}catch(_){G(e,e.return,_)}}if(r&4&&(l=e.stateNode,l!=null)){var u=e.memoizedProps,i=t!==null?t.memoizedProps:u,o=e.type,a=e.updateQueue;if(e.updateQueue=null,a!==null)try{o==="input"&&u.type==="radio"&&u.name!=null&&vs(l,u),Fi(o,i);var c=Fi(o,u);for(i=0;i<a.length;i+=2){var h=a[i],g=a[i+1];h==="style"?Ss(l,g):h==="dangerouslySetInnerHTML"?gs(l,g):h==="children"?dr(l,g):vo(l,h,g,c)}switch(o){case"input":Ci(l,u);break;case"textarea":hs(l,u);break;case"select":var y=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!u.multiple;var E=u.value;E!=null?yt(l,!!u.multiple,E,!1):y!==!!u.multiple&&(u.defaultValue!=null?yt(l,!!u.multiple,u.defaultValue,!0):yt(l,!!u.multiple,u.multiple?[]:"",!1))}l[wr]=u}catch(_){G(e,e.return,_)}}break;case 6:if(Le(n,e),He(e),r&4){if(e.stateNode===null)throw Error(k(162));l=e.stateNode,u=e.memoizedProps;try{l.nodeValue=u}catch(_){G(e,e.return,_)}}break;case 3:if(Le(n,e),He(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{hr(n.containerInfo)}catch(_){G(e,e.return,_)}break;case 4:Le(n,e),He(e);break;case 13:Le(n,e),He(e),l=e.child,l.flags&8192&&(u=l.memoizedState!==null,l.stateNode.isHidden=u,!u||l.alternate!==null&&l.alternate.memoizedState!==null||(Zo=Z())),r&4&&es(e);break;case 22:if(h=t!==null&&t.memoizedState!==null,e.mode&1?(ae=(c=ae)||h,Le(n,e),ae=c):Le(n,e),He(e),r&8192){if(c=e.memoizedState!==null,(e.stateNode.isHidden=c)&&!h&&(e.mode&1)!==0)for(C=e,h=e.child;h!==null;){for(g=C=h;C!==null;){switch(y=C,E=y.child,y.tag){case 0:case 11:case 14:case 15:ar(4,y,y.return);break;case 1:vt(y,y.return);var P=y.stateNode;if(typeof P.componentWillUnmount==="function"){r=y,t=y.return;try{n=r,P.props=n.memoizedProps,P.state=n.memoizedState,P.componentWillUnmount()}catch(_){G(r,t,_)}}break;case 5:vt(y,y.return);break;case 22:if(y.memoizedState!==null){ts(g);continue}}E!==null?(E.return=y,C=E):ts(g)}h=h.sibling}e:for(h=null,g=e;;){if(g.tag===5){if(h===null){h=g;try{l=g.stateNode,c?(u=l.style,typeof u.setProperty==="function"?u.setProperty("display","none","important"):u.display="none"):(o=g.stateNode,a=g.memoizedProps.style,i=a!==void 0&&a!==null&&a.hasOwnProperty("display")?a.display:null,o.style.display=ks("display",i))}catch(_){G(e,e.return,_)}}}else if(g.tag===6){if(h===null)try{g.stateNode.nodeValue=c?"":g.memoizedProps}catch(_){G(e,e.return,_)}}else if((g.tag!==22&&g.tag!==23||g.memoizedState===null||g===e)&&g.child!==null){g.child.return=g,g=g.child;continue}if(g===e)break e;for(;g.sibling===null;){if(g.return===null||g.return===e)break e;h===g&&(h=null),g=g.return}h===g&&(h=null),g.sibling.return=g.return,g=g.sibling}}break;case 19:Le(n,e),He(e),r&4&&es(e);break;case 21:break;default:Le(n,e),He(e)}}function He(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if(Yc(t)){var r=t;break e}t=t.return}throw Error(k(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(dr(l,""),r.flags&=-33);var u=bf(e);oo(e,u,l);break;case 3:case 4:var i=r.stateNode.containerInfo,o=bf(e);io(e,o,i);break;default:throw Error(k(161))}}catch(a){G(e,e.return,a)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function sm(e,n,t){C=e,Zc(e,n,t)}function Zc(e,n,t){for(var r=(e.mode&1)!==0;C!==null;){var l=C,u=l.child;if(l.tag===22&&r){var i=l.memoizedState!==null||Pl;if(!i){var o=l.alternate,a=o!==null&&o.memoizedState!==null||ae;o=Pl;var c=ae;if(Pl=i,(ae=a)&&!c)for(C=l;C!==null;)i=C,a=i.child,i.tag===22&&i.memoizedState!==null?rs(l):a!==null?(a.return=i,C=a):rs(l);for(;u!==null;)C=u,Zc(u,n,t),u=u.sibling;C=l,Pl=o,ae=c}ns(e,n,t)}else(l.subtreeFlags&8772)!==0&&u!==null?(u.return=l,C=u):ns(e,n,t)}}function ns(e){for(;C!==null;){var n=C;if((n.flags&8772)!==0){var t=n.alternate;try{if((n.flags&8772)!==0)switch(n.tag){case 0:case 11:case 15:ae||hu(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!ae)if(t===null)r.componentDidMount();else{var l=n.elementType===n.type?t.memoizedProps:Me(n.type,t.memoizedProps);r.componentDidUpdate(l,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var u=n.updateQueue;u!==null&&Qf(n,u,r);break;case 3:var i=n.updateQueue;if(i!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}Qf(n,i,t)}break;case 5:var o=n.stateNode;if(t===null&&n.flags&4){t=o;var a=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":a.autoFocus&&t.focus();break;case"img":a.src&&(t.src=a.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var c=n.alternate;if(c!==null){var h=c.memoizedState;if(h!==null){var g=h.dehydrated;g!==null&&hr(g)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(k(163))}ae||n.flags&512&&uo(n)}catch(y){G(n,n.return,y)}}if(n===e){C=null;break}if(t=n.sibling,t!==null){t.return=n.return,C=t;break}C=n.return}}function ts(e){for(;C!==null;){var n=C;if(n===e){C=null;break}var t=n.sibling;if(t!==null){t.return=n.return,C=t;break}C=n.return}}function rs(e){for(;C!==null;){var n=C;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{hu(4,n)}catch(a){G(n,t,a)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount==="function"){var l=n.return;try{r.componentDidMount()}catch(a){G(n,l,a)}}var u=n.return;try{uo(n)}catch(a){G(n,u,a)}break;case 5:var i=n.return;try{uo(n)}catch(a){G(n,i,a)}}}catch(a){G(n,n.return,a)}if(n===e){C=null;break}var o=n.sibling;if(o!==null){o.return=n.return,C=o;break}C=n.return}}function de(){return(M&6)!==0?Z():Ml!==-1?Ml:Ml=Z()}function Cn(e){if((e.mode&1)===0)return 1;if((M&2)!==0&&te!==0)return te&-te;if(Z1.transition!==null)return Ul===0&&(Ul=Rs()),Ul;if(e=U,e!==0)return e;return e=window.event,e=e===void 0?16:Qs(e.type),e}function Qe(e,n,t,r){if(50<sr)throw sr=0,fo=null,Error(k(185));if(Tr(e,t,r),(M&2)===0||e!==ee)e===ee&&((M&2)===0&&(yu|=t),j===4&&vn(e,te)),ge(e,r),t===1&&M===0&&(n.mode&1)===0&&(Ft=Z()+500,pu&&Dn())}function ge(e,n){var t=e.callbackNode;q0(e,n);var r=Al(e,e===ee?te:0);if(r===0)t!==null&&pf(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&pf(t),n===1)e.tag===0?G1(ls.bind(null,e)):lc(ls.bind(null,e)),H1(function(){(M&6)===0&&Dn()}),t=null;else{switch(Is(r)){case 1:t=So;break;case 4:t=Ds;break;case 16:t=Bl;break;case 536870912:t=Os;break;default:t=Bl}t=td(t,Jc.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function Jc(e,n){if(Ml=-1,Ul=0,(M&6)!==0)throw Error(k(327));var t=e.callbackNode;if(Et()&&e.callbackNode!==t)return null;var r=Al(e,e===ee?te:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||n)n=iu(e,r);else{n=r;var l=M;M|=2;var u=xc();if(ee!==e||te!==n)xe=null,Ft=Z()+500,Bn(e,n);do try{mm();break}catch(o){qc(e,o)}while(1);Io(),ru.current=u,M=l,q!==null?n=0:(ee=null,te=0,n=j)}if(n!==0){if(n===2&&(l=Li(e),l!==0&&(r=l,n=so(e,l))),n===1)throw t=zr,Bn(e,0),vn(e,r),ge(e,Z()),t;if(n===6)vn(e,r);else{if(l=e.current.alternate,(r&30)===0&&!dm(l)&&(n=iu(e,r),n===2&&(u=Li(e),u!==0&&(r=u,n=so(e,u))),n===1))throw t=zr,Bn(e,0),vn(e,r),ge(e,Z()),t;switch(e.finishedWork=l,e.finishedLanes=r,n){case 0:case 1:throw Error(k(345));case 2:Vn(e,me,xe);break;case 3:if(vn(e,r),(r&130023424)===r&&(n=Zo+500-Z(),10<n)){if(Al(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){de(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=Ki(Vn.bind(null,e,me,xe),n);break}Vn(e,me,xe);break;case 4:if(vn(e,r),(r&4194240)===r)break;n=e.eventTimes;for(l=-1;0<r;){var i=31-$e(r);u=1<<i,i=n[i],i>l&&(l=i),r&=~u}if(r=l,r=Z()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*cm(r/1960))-r,10<r){e.timeoutHandle=Ki(Vn.bind(null,e,me,xe),r);break}Vn(e,me,xe);break;case 5:Vn(e,me,xe);break;default:throw Error(k(329))}}}return ge(e,Z()),e.callbackNode===t?Jc.bind(null,e):null}function so(e,n){var t=fr;return e.current.memoizedState.isDehydrated&&(Bn(e,n).flags|=256),e=iu(e,n),e!==2&&(n=me,me=t,n!==null&&co(n)),e}function co(e){me===null?me=e:me.push.apply(me,e)}function dm(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var l=t[r],u=l.getSnapshot;l=l.value;try{if(!We(u(),l))return!1}catch(i){return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function vn(e,n){n&=~Go,n&=~yu,e.suspendedLanes|=n,e.pingedLanes&=~n;for(e=e.expirationTimes;0<n;){var t=31-$e(n),r=1<<t;e[t]=-1,n&=~r}}function ls(e){if((M&6)!==0)throw Error(k(327));Et();var n=Al(e,0);if((n&1)===0)return ge(e,Z()),null;var t=iu(e,n);if(e.tag!==0&&t===2){var r=Li(e);r!==0&&(n=r,t=so(e,r))}if(t===1)throw t=zr,Bn(e,0),vn(e,n),ge(e,Z()),t;if(t===6)throw Error(k(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,Vn(e,me,xe),ge(e,Z()),null}function Jo(e,n){var t=M;M|=1;try{return e(n)}finally{M=t,M===0&&(Ft=Z()+500,pu&&Dn())}}function Gn(e){yn!==null&&yn.tag===0&&(M&6)===0&&Et();var n=M;M|=1;var t=Fe.transition,r=U;try{if(Fe.transition=null,U=1,e)return e()}finally{U=r,Fe.transition=t,M=n,(M&6)===0&&Dn()}}function qo(){ke=ht.current,W(ht)}function Bn(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,A1(t)),q!==null)for(t=q.return;t!==null;){var r=t;switch(Do(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&Gl();break;case 3:zt(),W(he),W(fe),Qo();break;case 5:$o(r);break;case 4:zt();break;case 13:W(K);break;case 19:W(K);break;case 10:Lo(r.type._context);break;case 22:case 23:qo()}t=t.return}if(ee=e,q=e=Pn(e.current,null),te=ke=n,j=0,zr=null,Go=yu=Xn=0,me=fr=null,Qn!==null){for(n=0;n<Qn.length;n++)if(t=Qn[n],r=t.interleaved,r!==null){t.interleaved=null;var l=r.next,u=t.pending;if(u!==null){var i=u.next;u.next=l,r.next=i}t.pending=r}Qn=null}return e}function qc(e,n){do{var t=q;try{if(Io(),Rl.current=tu,nu){for(var r=Y.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}nu=!1}if(Yn=0,b=x=Y=null,or=!1,Cr=0,Xo.current=null,t===null||t.return===null){j=1,zr=n,q=null;break}e:{var u=e,i=t.return,o=t,a=n;if(n=te,o.flags|=32768,a!==null&&typeof a==="object"&&typeof a.then==="function"){var c=a,h=o,g=h.tag;if((h.mode&1)===0&&(g===0||g===11||g===15)){var y=h.alternate;y?(h.updateQueue=y.updateQueue,h.memoizedState=y.memoizedState,h.lanes=y.lanes):(h.updateQueue=null,h.memoizedState=null)}var E=Yf(i);if(E!==null){E.flags&=-257,Xf(E,i,o,u,n),E.mode&1&&Kf(u,c,n),n=E,a=c;var P=n.updateQueue;if(P===null){var _=new Set;_.add(a),n.updateQueue=_}else P.add(a);break e}else{if((n&1)===0){Kf(u,c,n),xo();break e}a=Error(k(426))}}else if(B&&o.mode&1){var $=Yf(i);if($!==null){($.flags&65536)===0&&($.flags|=256),Xf($,i,o,u,n),Oo(Tt(a,o));break e}}u=a=Tt(a,o),j!==4&&(j=2),fr===null?fr=[u]:fr.push(u),u=i;do{switch(u.tag){case 3:u.flags|=65536,n&=-n,u.lanes|=n;var d=Ic(u,a,n);$f(u,d);break e;case 1:o=a;var{type:s,stateNode:p}=u;if((u.flags&128)===0&&(typeof s.getDerivedStateFromError==="function"||p!==null&&typeof p.componentDidCatch==="function"&&(_n===null||!_n.has(p)))){u.flags|=65536,n&=-n,u.lanes|=n;var S=Lc(u,o,n);$f(u,S);break e}}u=u.return}while(u!==null)}bc(t)}catch(N){n=N,q===t&&t!==null&&(q=t=t.return);continue}break}while(1)}function xc(){var e=ru.current;return ru.current=tu,e===null?tu:e}function xo(){if(j===0||j===3||j===2)j=4;ee===null||(Xn&268435455)===0&&(yu&268435455)===0||vn(ee,te)}function iu(e,n){var t=M;M|=2;var r=xc();if(ee!==e||te!==n)xe=null,Bn(e,n);do try{pm();break}catch(l){qc(e,l)}while(1);if(Io(),M=t,ru.current=r,q!==null)throw Error(k(261));return ee=null,te=0,j}function pm(){for(;q!==null;)jc(q)}function mm(){for(;q!==null&&!B0();)jc(q)}function jc(e){var n=nd(e.alternate,e,ke);e.memoizedProps=e.pendingProps,n===null?bc(e):q=n,Xo.current=null}function bc(e){var n=e;do{var t=n.alternate;if(e=n.return,(n.flags&32768)===0){if(t=im(t,n,ke),t!==null){q=t;return}}else{if(t=om(t,n),t!==null){t.flags&=32767,q=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{j=6,q=null;return}}if(n=n.sibling,n!==null){q=n;return}q=n=e}while(n!==null);j===0&&(j=5)}function Vn(e,n,t){var r=U,l=Fe.transition;try{Fe.transition=null,U=1,vm(e,n,t,r)}finally{Fe.transition=l,U=r}return null}function vm(e,n,t,r){do Et();while(yn!==null);if((M&6)!==0)throw Error(k(327));t=e.finishedWork;var l=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(k(177));e.callbackNode=null,e.callbackPriority=0;var u=t.lanes|t.childLanes;if(x0(e,u),e===ee&&(q=ee=null,te=0),(t.subtreeFlags&2064)===0&&(t.flags&2064)===0||Nl||(Nl=!0,td(Bl,function(){return Et(),null})),u=(t.flags&15990)!==0,(t.subtreeFlags&15990)!==0||u){u=Fe.transition,Fe.transition=null;var i=U;U=1;var o=M;M|=4,Xo.current=null,fm(e,t),Gc(t,e),V1(Ai),Hl=!!Bi,Ai=Bi=null,e.current=t,sm(t,e,l),A0(),M=o,U=i,Fe.transition=u}else e.current=t;if(Nl&&(Nl=!1,yn=e,uu=l),u=e.pendingLanes,u===0&&(_n=null),Y0(t.stateNode,r),ge(e,Z()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)l=n[t],r(l.value,{componentStack:l.stack,digest:l.digest});if(lu)throw lu=!1,e=ao,ao=null,e;return(uu&1)!==0&&e.tag!==0&&Et(),u=e.pendingLanes,(u&1)!==0?e===fo?sr++:(sr=0,fo=e):sr=0,Dn(),null}function Et(){if(yn!==null){var e=Is(uu),n=Fe.transition,t=U;try{if(Fe.transition=null,U=16>e?16:e,yn===null)var r=!1;else{if(e=yn,yn=null,uu=0,(M&6)!==0)throw Error(k(331));var l=M;M|=4;for(C=e.current;C!==null;){var u=C,i=u.child;if((C.flags&16)!==0){var o=u.deletions;if(o!==null){for(var a=0;a<o.length;a++){var c=o[a];for(C=c;C!==null;){var h=C;switch(h.tag){case 0:case 11:case 15:ar(8,h,u)}var g=h.child;if(g!==null)g.return=h,C=g;else for(;C!==null;){h=C;var{sibling:y,return:E}=h;if(Kc(h),h===c){C=null;break}if(y!==null){y.return=E,C=y;break}C=E}}}var P=u.alternate;if(P!==null){var _=P.child;if(_!==null){P.child=null;do{var $=_.sibling;_.sibling=null,_=$}while(_!==null)}}C=u}}if((u.subtreeFlags&2064)!==0&&i!==null)i.return=u,C=i;else e:for(;C!==null;){if(u=C,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:ar(9,u,u.return)}var d=u.sibling;if(d!==null){d.return=u.return,C=d;break e}C=u.return}}var s=e.current;for(C=s;C!==null;){i=C;var p=i.child;if((i.subtreeFlags&2064)!==0&&p!==null)p.return=i,C=p;else e:for(i=s;C!==null;){if(o=C,(o.flags&2048)!==0)try{switch(o.tag){case 0:case 11:case 15:hu(9,o)}}catch(N){G(o,o.return,N)}if(o===i){C=null;break e}var S=o.sibling;if(S!==null){S.return=o.return,C=S;break e}C=o.return}}if(M=l,Dn(),Xe&&typeof Xe.onPostCommitFiberRoot==="function")try{Xe.onPostCommitFiberRoot(au,e)}catch(N){}r=!0}return r}finally{U=t,Fe.transition=n}}return!1}function us(e,n,t){n=Tt(t,n),n=Ic(e,n,1),e=En(e,n,1),n=de(),e!==null&&(Tr(e,1,n),ge(e,n))}function G(e,n,t){if(e.tag===3)us(e,e,t);else for(;n!==null;){if(n.tag===3){us(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(_n===null||!_n.has(r))){e=Tt(t,e),e=Lc(n,e,1),n=En(n,e,1),e=de(),n!==null&&(Tr(n,1,e),ge(n,e));break}}n=n.return}}function hm(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=de(),e.pingedLanes|=e.suspendedLanes&t,ee===e&&(te&t)===t&&(j===4||j===3&&(te&130023424)===te&&500>Z()-Zo?Bn(e,0):Go|=t),ge(e,n)}function ed(e,n){n===0&&((e.mode&1)===0?n=1:(n=hl,hl<<=1,(hl&130023424)===0&&(hl=4194304)));var t=de();e=ln(e,n),e!==null&&(Tr(e,n,t),ge(e,t))}function ym(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),ed(e,t)}function gm(e,n){var t=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(t=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(k(314))}r!==null&&r.delete(n),ed(e,t)}function td(e,n){return Fs(e,n)}function km(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Te(e,n,t,r){return new km(e,n,t,r)}function jo(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Sm(e){if(typeof e==="function")return jo(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===yo)return 11;if(e===go)return 14}return 2}function Pn(e,n){var t=e.alternate;return t===null?(t=Te(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function Vl(e,n,t,r,l,u){var i=2;if(r=e,typeof e==="function")jo(e)&&(i=1);else if(typeof e==="string")i=5;else e:switch(e){case it:return An(t.children,l,u,n);case ho:i=8,l|=8;break;case ki:return e=Te(12,t,n,l|2),e.elementType=ki,e.lanes=u,e;case Si:return e=Te(13,t,n,l),e.elementType=Si,e.lanes=u,e;case wi:return e=Te(19,t,n,l),e.elementType=wi,e.lanes=u,e;case ds:return gu(t,l,u,n);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case ss:i=10;break e;case cs:i=9;break e;case yo:i=11;break e;case go:i=14;break e;case dn:i=16,r=null;break e}throw Error(k(130,e==null?e:typeof e,""))}return n=Te(i,t,n,l),n.elementType=e,n.type=r,n.lanes=u,n}function An(e,n,t,r){return e=Te(7,e,r,n),e.lanes=t,e}function gu(e,n,t,r){return e=Te(22,e,r,n),e.elementType=ds,e.lanes=t,e.stateNode={isHidden:!1},e}function hi(e,n,t){return e=Te(6,e,null,n),e.lanes=t,e}function yi(e,n,t){return n=Te(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function wm(e,n,t,r,l){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=ni(0),this.expirationTimes=ni(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=ni(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function bo(e,n,t,r,l,u,i,o,a){return e=new wm(e,n,t,o,a),n===1?(n=1,u===!0&&(n|=8)):n=0,u=Te(3,null,null,n),e.current=u,u.stateNode=e,u.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},Uo(u),e}function Em(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:ut,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function rd(e){if(!e)return zn;e=e._reactInternals;e:{if(Jn(e)!==e||e.tag!==1)throw Error(k(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(ye(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(k(171))}if(e.tag===1){var t=e.type;if(ye(t))return rc(e,t,n)}return n}function ld(e,n,t,r,l,u,i,o,a){return e=bo(t,r,!0,e,l,u,i,o,a),e.context=rd(null),t=e.current,r=de(),l=Cn(t),u=nn(r,l),u.callback=n!==void 0&&n!==null?n:null,En(t,u,l),e.current.lanes=l,Tr(e,l,r),ge(e,r),e}function ku(e,n,t,r){var l=n.current,u=de(),i=Cn(l);return t=rd(t),n.context===null?n.context=t:n.pendingContext=t,n=nn(u,i),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=En(l,n,i),e!==null&&(Qe(e,l,i,u),Ol(e,l,i)),i}function ou(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function is(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function ea(e,n){is(e,n),(e=e.alternate)&&is(e,n)}function _m(){return null}function na(e){this._internalRoot=e}function Su(e){this._internalRoot=e}function ta(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function wu(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function os(){}function Cm(e,n,t,r,l){if(l){if(typeof r==="function"){var u=r;r=function(){var c=ou(i);u.call(c)}}var i=ld(n,r,e,0,null,!1,!1,"",os);return e._reactRootContainer=i,e[rn]=i.current,kr(e.nodeType===8?e.parentNode:e),Gn(),i}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var o=r;r=function(){var c=ou(a);o.call(c)}}var a=bo(e,0,!1,null,null,!1,!1,"",os);return e._reactRootContainer=a,e[rn]=a.current,kr(e.nodeType===8?e.parentNode:e),Gn(function(){ku(n,a,t,r)}),a}function Eu(e,n,t,r,l){var u=t._reactRootContainer;if(u){var i=u;if(typeof l==="function"){var o=l;l=function(){var a=ou(i);o.call(a)}}ku(n,i,e,l)}else i=Cm(t,n,e,l,r);return ou(i)}var as,A,fs,cr,tn,gi,z0,rf,lf,re,po,on,dl,ut,it,ho,ki,ss,cs,yo,Si,wi,go,dn,ds,uf,X,xu,ju=!1,Jt,ml,gs,tr,L0,M0,Di=null,Oi=null,gt=null,kt=null,ei=!1,Ri=!1,Mn,rr=!1,Ql=null,Wl=!1,Ii=null,V0,Fs,pf,B0,A0,Z,H0,So,Ds,Bl,K0,Os,au=null,Xe=null,$e,X0,G0,vl=64,hl=4194304,U=0,Ls,Eo,Ms,Us,Vs,Mi=!1,yl,gn=null,kn=null,Sn=null,mr,vr,mn,j0,St,Hl=!0,Kl=null,hn=null,Co=null,Tl=null,Dt,Po,Fr,r1,ti,ri,Kt,fu,yf,l1,u1,i1,li,o1,a1,f1,s1,c1,gf,d1,p1,m1,h1,y1,g1,kf,k1,S1,w1,E1,_1,C1,P1,zo,lr=null,N1,Bs,Sf,wf=!1,ot=!1,F1,ur=null,yr=null,Ys=!1,xt,jt,Dl,We,$1,at=null,Vi=null,ir=null,$i=!1,ft,ui,Js,qs,xs,js,bs,ec,zf,er,Qi,Wi,bt,nr,Q1,Sl,W1,B1,Bi=null,Ai=null,Ki,A1,Of,H1,Ot,Ye,wr,rn,Yi,Y1,X1,Xi,ct=-1,zn,fe,he,Hn,je=null,pu=!1,fi=!1,dt,pt=0,Jl=null,ql=0,Ne,ze=0,Kn=null,be=1,en="",we=null,Se=null,B=!1,Ve=null,Z1,Nt,fc,xl,jl=null,mt=null,Ro=null,Qn=null,pn=!1,Or,Ge,Er,_r,K,si,Rl,ci,Yn=0,Y=null,x=null,b=null,nu=!1,or=!1,Cr=0,J1=0,tu,b1,em,nm,vu,tm,rm,ve=!1,no,Bc,ro,Ac,Hc,Pl=!1,ae=!1,am,C=null,jf=!1,ne=null,Ue=!1,cm,ru,Xo,Fe,M=0,ee=null,q=null,te=0,ke=0,ht,j=0,zr=null,Xn=0,yu=0,Go=0,fr=null,me=null,Zo=0,Ft=1/0,xe=null,lu=!1,ao=null,_n=null,Nl=!1,yn=null,uu=0,sr=0,fo=null,Ml=-1,Ul=0,nd,ud,Pm,Gt,Nm,lt,id,od=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!ta(n))throw Error(k(200));return Em(e,n,null,t)},ad=function(e,n){if(!ta(e))throw Error(k(299));var t=!1,r="",l=ud;return n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(l=n.onRecoverableError)),n=bo(e,1,!1,null,null,t,!1,r,l),e[rn]=n.current,kr(e.nodeType===8?e.parentNode:e),new na(n)},fd=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0){if(typeof e.render==="function")throw Error(k(188));throw e=Object.keys(e).join(","),Error(k(268,e))}return e=zs(n),e=e===null?null:e.stateNode,e},sd=function(e){return Gn(e)},cd=function(e,n,t){if(!wu(n))throw Error(k(200));return Eu(null,e,n,!0,t)},dd=function(e,n,t){if(!ta(e))throw Error(k(405));var r=t!=null&&t.hydratedSources||null,l=!1,u="",i=ud;if(t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onRecoverableError!==void 0&&(i=t.onRecoverableError)),n=ld(n,null,e,1,t!=null?t:null,l,!1,u,i),e[rn]=n.current,kr(e),r)for(e=0;e<r.length;e++)t=r[e],l=t._getVersion,l=l(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,l]:n.mutableSourceEagerHydrationData.push(t,l);return new Su(n)},pd=function(e,n,t){if(!wu(n))throw Error(k(200));return Eu(null,e,n,!1,t)},md=function(e){if(!wu(e))throw Error(k(40));return e._reactRootContainer?(Gn(function(){Eu(null,null,e,!1,function(){e._reactRootContainer=null,e[rn]=null})}),!0):!1},vd,hd=function(e,n,t,r){if(!wu(t))throw Error(k(200));if(e==null||e._reactInternals===void 0)throw Error(k(38));return Eu(e,n,t,!1,r)},yd="18.3.1-next-f1338f8080-20240426";var gd=ap(()=>{as=qe(In(),1),A=qe(tf(),1);fs=new Set,cr={};tn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),gi=Object.prototype.hasOwnProperty,z0=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,rf={},lf={};re={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){re[e]=new pe(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];re[n]=new pe(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){re[e]=new pe(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){re[e]=new pe(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){re[e]=new pe(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){re[e]=new pe(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){re[e]=new pe(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){re[e]=new pe(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){re[e]=new pe(e,5,!1,e.toLowerCase(),null,!1,!1)});po=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(po,mo);re[n]=new pe(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(po,mo);re[n]=new pe(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(po,mo);re[n]=new pe(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){re[e]=new pe(e,1,!1,e.toLowerCase(),null,!1,!1)});re.xlinkHref=new pe("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){re[e]=new pe(e,1,!1,e.toLowerCase(),null,!0,!0)});on=as.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,dl=Symbol.for("react.element"),ut=Symbol.for("react.portal"),it=Symbol.for("react.fragment"),ho=Symbol.for("react.strict_mode"),ki=Symbol.for("react.profiler"),ss=Symbol.for("react.provider"),cs=Symbol.for("react.context"),yo=Symbol.for("react.forward_ref"),Si=Symbol.for("react.suspense"),wi=Symbol.for("react.suspense_list"),go=Symbol.for("react.memo"),dn=Symbol.for("react.lazy"),ds=Symbol.for("react.offscreen"),uf=Symbol.iterator;X=Object.assign;Jt=Array.isArray;gs=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,l){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,l)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{ml=ml||document.createElement("div"),ml.innerHTML="<svg>"+n.valueOf().toString()+"</svg>";for(n=ml.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});tr={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},L0=["Webkit","ms","Moz","O"];Object.keys(tr).forEach(function(e){L0.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),tr[n]=tr[e]})});M0=X({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(tn)try{Mn={},Object.defineProperty(Mn,"passive",{get:function(){Ri=!0}}),window.addEventListener("test",Mn,Mn),window.removeEventListener("test",Mn,Mn)}catch(e){Ri=!1}V0={onError:function(e){rr=!0,Ql=e}};Fs=A.unstable_scheduleCallback,pf=A.unstable_cancelCallback,B0=A.unstable_shouldYield,A0=A.unstable_requestPaint,Z=A.unstable_now,H0=A.unstable_getCurrentPriorityLevel,So=A.unstable_ImmediatePriority,Ds=A.unstable_UserBlockingPriority,Bl=A.unstable_NormalPriority,K0=A.unstable_LowPriority,Os=A.unstable_IdlePriority;$e=Math.clz32?Math.clz32:Z0,X0=Math.log,G0=Math.LN2;yl=[],mr=new Map,vr=new Map,mn=[],j0="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");St=on.ReactCurrentBatchConfig;Dt={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Po=Ee(Dt),Fr=X({},Dt,{view:0,detail:0}),r1=Ee(Fr),fu=X({},Fr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:No,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==Kt&&(Kt&&e.type==="mousemove"?(ti=e.screenX-Kt.screenX,ri=e.screenY-Kt.screenY):ri=ti=0,Kt=e),ti},movementY:function(e){return"movementY"in e?e.movementY:ri}}),yf=Ee(fu),l1=X({},fu,{dataTransfer:0}),u1=Ee(l1),i1=X({},Fr,{relatedTarget:0}),li=Ee(i1),o1=X({},Dt,{animationName:0,elapsedTime:0,pseudoElement:0}),a1=Ee(o1),f1=X({},Dt,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),s1=Ee(f1),c1=X({},Dt,{data:0}),gf=Ee(c1),d1={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},p1={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},m1={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};h1=X({},Fr,{key:function(e){if(e.key){var n=d1[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=Fl(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?p1[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:No,charCode:function(e){return e.type==="keypress"?Fl(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Fl(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),y1=Ee(h1),g1=X({},fu,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),kf=Ee(g1),k1=X({},Fr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:No}),S1=Ee(k1),w1=X({},Dt,{propertyName:0,elapsedTime:0,pseudoElement:0}),E1=Ee(w1),_1=X({},fu,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),C1=Ee(_1),P1=[9,13,27,32],zo=tn&&"CompositionEvent"in window;tn&&"documentMode"in document&&(lr=document.documentMode);N1=tn&&"TextEvent"in window&&!lr,Bs=tn&&(!zo||lr&&8<lr&&11>=lr),Sf=String.fromCharCode(32);F1={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(tn){if(tn){if(jt="oninput"in document,!jt)Dl=document.createElement("div"),Dl.setAttribute("oninput","return;"),jt=typeof Dl.oninput==="function";xt=jt}else xt=!1;Ys=xt&&(!document.documentMode||9<document.documentMode)}We=typeof Object.is==="function"?Object.is:U1;$1=tn&&"documentMode"in document&&11>=document.documentMode;ft={animationend:kl("Animation","AnimationEnd"),animationiteration:kl("Animation","AnimationIteration"),animationstart:kl("Animation","AnimationStart"),transitionend:kl("Transition","TransitionEnd")},ui={},Js={};tn&&(Js=document.createElement("div").style,("AnimationEvent"in window)||(delete ft.animationend.animation,delete ft.animationiteration.animation,delete ft.animationstart.animation),("TransitionEvent"in window)||delete ft.transitionend.transition);qs=cu("animationend"),xs=cu("animationiteration"),js=cu("animationstart"),bs=cu("transitionend"),ec=new Map,zf="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(bt=0;bt<zf.length;bt++)er=zf[bt],Qi=er.toLowerCase(),Wi=er[0].toUpperCase()+er.slice(1),Tn(Qi,"on"+Wi);Tn(qs,"onAnimationEnd");Tn(xs,"onAnimationIteration");Tn(js,"onAnimationStart");Tn("dblclick","onDoubleClick");Tn("focusin","onFocus");Tn("focusout","onBlur");Tn(bs,"onTransitionEnd");_t("onMouseEnter",["mouseout","mouseover"]);_t("onMouseLeave",["mouseout","mouseover"]);_t("onPointerEnter",["pointerout","pointerover"]);_t("onPointerLeave",["pointerout","pointerover"]);Zn("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Zn("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Zn("onBeforeInput",["compositionend","keypress","textInput","paste"]);Zn("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Zn("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Zn("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));nr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Q1=new Set("cancel close invalid load scroll toggle".split(" ").concat(nr));Sl="_reactListening"+Math.random().toString(36).slice(2);W1=/\r\n?/g,B1=/\u0000|\uFFFD/g;Ki=typeof setTimeout==="function"?setTimeout:void 0,A1=typeof clearTimeout==="function"?clearTimeout:void 0,Of=typeof Promise==="function"?Promise:void 0,H1=typeof queueMicrotask==="function"?queueMicrotask:typeof Of<"u"?function(e){return Of.resolve(null).then(e).catch(K1)}:Ki;Ot=Math.random().toString(36).slice(2),Ye="__reactFiber$"+Ot,wr="__reactProps$"+Ot,rn="__reactContainer$"+Ot,Yi="__reactEvents$"+Ot,Y1="__reactListeners$"+Ot,X1="__reactHandles$"+Ot;Xi=[];zn={},fe=Fn(zn),he=Fn(!1),Hn=zn;dt=[],Ne=[];Z1=on.ReactCurrentBatchConfig;Nt=ac(!0),fc=ac(!1),xl=Fn(null);Or={},Ge=Fn(Or),Er=Fn(Or),_r=Fn(Or);K=Fn(0);si=[];Rl=on.ReactCurrentDispatcher,ci=on.ReactCurrentBatchConfig;tu={readContext:De,useCallback:ie,useContext:ie,useEffect:ie,useImperativeHandle:ie,useInsertionEffect:ie,useLayoutEffect:ie,useMemo:ie,useReducer:ie,useRef:ie,useState:ie,useDebugValue:ie,useDeferredValue:ie,useTransition:ie,useMutableSource:ie,useSyncExternalStore:ie,useId:ie,unstable_isNewReconciler:!1},b1={readContext:De,useCallback:function(e,n){return Ke().memoizedState=[e,n===void 0?null:n],e},useContext:De,useEffect:Bf,useImperativeHandle:function(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,Il(4194308,4,_c.bind(null,n,e),t)},useLayoutEffect:function(e,n){return Il(4194308,4,e,n)},useInsertionEffect:function(e,n){return Il(4,2,e,n)},useMemo:function(e,n){var t=Ke();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=Ke();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=x1.bind(null,Y,e),[r.memoizedState,e]},useRef:function(e){var n=Ke();return e={current:e},n.memoizedState=e},useState:Wf,useDebugValue:Ko,useDeferredValue:function(e){return Ke().memoizedState=e},useTransition:function(){var e=Wf(!1),n=e[0];return e=q1.bind(null,e[1]),Ke().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=Y,l=Ke();if(B){if(t===void 0)throw Error(k(407));t=t()}else{if(t=n(),ee===null)throw Error(k(349));(Yn&30)!==0||vc(r,n,t)}l.memoizedState=t;var u={value:t,getSnapshot:n};return l.queue=u,Bf(yc.bind(null,r,u,e),[e]),r.flags|=2048,Nr(9,hc.bind(null,r,u,t,n),void 0,null),t},useId:function(){var e=Ke(),n=ee.identifierPrefix;if(B){var t=en,r=be;t=(r&~(1<<32-$e(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=Cr++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=J1++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},em={readContext:De,useCallback:Pc,useContext:De,useEffect:Ho,useImperativeHandle:Cc,useInsertionEffect:wc,useLayoutEffect:Ec,useMemo:Nc,useReducer:di,useRef:Sc,useState:function(){return di(Pr)},useDebugValue:Ko,useDeferredValue:function(e){var n=Oe();return zc(n,x.memoizedState,e)},useTransition:function(){var e=di(Pr)[0],n=Oe().memoizedState;return[e,n]},useMutableSource:pc,useSyncExternalStore:mc,useId:Tc,unstable_isNewReconciler:!1},nm={readContext:De,useCallback:Pc,useContext:De,useEffect:Ho,useImperativeHandle:Cc,useInsertionEffect:wc,useLayoutEffect:Ec,useMemo:Nc,useReducer:pi,useRef:Sc,useState:function(){return pi(Pr)},useDebugValue:Ko,useDeferredValue:function(e){var n=Oe();return x===null?n.memoizedState=e:zc(n,x.memoizedState,e)},useTransition:function(){var e=pi(Pr)[0],n=Oe().memoizedState;return[e,n]},useMutableSource:pc,useSyncExternalStore:mc,useId:Tc,unstable_isNewReconciler:!1};vu={isMounted:function(e){return(e=e._reactInternals)?Jn(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=de(),l=Cn(e),u=nn(r,l);u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=En(e,u,l),n!==null&&(Qe(n,e,l,r),Ol(n,e,l))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=de(),l=Cn(e),u=nn(r,l);u.tag=1,u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=En(e,u,l),n!==null&&(Qe(n,e,l,r),Ol(n,e,l))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=de(),r=Cn(e),l=nn(t,r);l.tag=2,n!==void 0&&n!==null&&(l.callback=n),n=En(e,l,r),n!==null&&(Qe(n,e,r,t),Ol(n,e,r))}};tm=typeof WeakMap==="function"?WeakMap:Map;rm=on.ReactCurrentOwner;no={dehydrated:null,treeContext:null,retryLane:0};Bc=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};ro=function(){};Ac=function(e,n,t,r){var l=e.memoizedProps;if(l!==r){e=n.stateNode,Wn(Ge.current);var u=null;switch(t){case"input":l=_i(e,l),r=_i(e,r),u=[];break;case"select":l=X({},l,{value:void 0}),r=X({},r,{value:void 0}),u=[];break;case"textarea":l=Ni(e,l),r=Ni(e,r),u=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=Xl)}Ti(t,r);var i;t=null;for(c in l)if(!r.hasOwnProperty(c)&&l.hasOwnProperty(c)&&l[c]!=null)if(c==="style"){var o=l[c];for(i in o)o.hasOwnProperty(i)&&(t||(t={}),t[i]="")}else c!=="dangerouslySetInnerHTML"&&c!=="children"&&c!=="suppressContentEditableWarning"&&c!=="suppressHydrationWarning"&&c!=="autoFocus"&&(cr.hasOwnProperty(c)?u||(u=[]):(u=u||[]).push(c,null));for(c in r){var a=r[c];if(o=l!=null?l[c]:void 0,r.hasOwnProperty(c)&&a!==o&&(a!=null||o!=null))if(c==="style")if(o){for(i in o)!o.hasOwnProperty(i)||a&&a.hasOwnProperty(i)||(t||(t={}),t[i]="");for(i in a)a.hasOwnProperty(i)&&o[i]!==a[i]&&(t||(t={}),t[i]=a[i])}else t||(u||(u=[]),u.push(c,t)),t=a;else c==="dangerouslySetInnerHTML"?(a=a?a.__html:void 0,o=o?o.__html:void 0,a!=null&&o!==a&&(u=u||[]).push(c,a)):c==="children"?typeof a!=="string"&&typeof a!=="number"||(u=u||[]).push(c,""+a):c!=="suppressContentEditableWarning"&&c!=="suppressHydrationWarning"&&(cr.hasOwnProperty(c)?(a!=null&&c==="onScroll"&&Q("scroll",e),u||o===a||(u=[])):(u=u||[]).push(c,a))}t&&(u=u||[]).push("style",t);var c=u;if(n.updateQueue=c)n.flags|=4}};Hc=function(e,n,t,r){t!==r&&(n.flags|=4)};am=typeof WeakSet==="function"?WeakSet:Set;cm=Math.ceil,ru=on.ReactCurrentDispatcher,Xo=on.ReactCurrentOwner,Fe=on.ReactCurrentBatchConfig,ht=Fn(0);nd=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||he.current)ve=!0;else{if((e.lanes&t)===0&&(n.flags&128)===0)return ve=!1,um(e,n,t);ve=(e.flags&131072)!==0?!0:!1}else ve=!1,B&&(n.flags&1048576)!==0&&uc(n,ql,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;Ll(e,n),e=n.pendingProps;var l=Ct(n,fe.current);wt(n,t),l=Bo(null,n,r,e,l,t);var u=Ao();return n.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,ye(r)?(u=!0,Zl(n)):u=!1,n.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,Uo(n),l.updater=vu,n.stateNode=l,l._reactInternals=n,xi(n,r,e,t),n=eo(null,n,r,!0,u,t)):(n.tag=0,B&&u&&Fo(n),ce(null,n,l,t),n=n.child),n;case 16:r=n.elementType;e:{switch(Ll(e,n),e=n.pendingProps,l=r._init,r=l(r._payload),n.type=r,l=n.tag=Sm(r),e=Me(r,e),l){case 0:n=bi(null,n,r,e,t);break e;case 1:n=Jf(null,n,r,e,t);break e;case 11:n=Gf(null,n,r,e,t);break e;case 14:n=Zf(null,n,r,Me(r.type,e),t);break e}throw Error(k(306,r,""))}return n;case 0:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),bi(e,n,r,l,t);case 1:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),Jf(e,n,r,l,t);case 3:e:{if($c(n),e===null)throw Error(k(387));r=n.pendingProps,u=n.memoizedState,l=u.element,cc(e,n),bl(n,r,null,t);var i=n.memoizedState;if(r=i.element,u.isDehydrated)if(u={element:r,isDehydrated:!1,cache:i.cache,pendingSuspenseBoundaries:i.pendingSuspenseBoundaries,transitions:i.transitions},n.updateQueue.baseState=u,n.memoizedState=u,n.flags&256){l=Tt(Error(k(423)),n),n=qf(e,n,r,t,l);break e}else if(r!==l){l=Tt(Error(k(424)),n),n=qf(e,n,r,t,l);break e}else for(Se=wn(n.stateNode.containerInfo.firstChild),we=n,B=!0,Ve=null,t=fc(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(Pt(),r===l){n=un(e,n,t);break e}ce(e,n,r,t)}n=n.child}return n;case 5:return dc(n),e===null&&Zi(n),r=n.type,l=n.pendingProps,u=e!==null?e.memoizedProps:null,i=l.children,Hi(r,l)?i=null:u!==null&&Hi(r,u)&&(n.flags|=32),Vc(e,n),ce(e,n,i,t),n.child;case 6:return e===null&&Zi(n),null;case 13:return Qc(e,n,t);case 4:return Vo(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=Nt(n,null,r,t):ce(e,n,r,t),n.child;case 11:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),Gf(e,n,r,l,t);case 7:return ce(e,n,n.pendingProps,t),n.child;case 8:return ce(e,n,n.pendingProps.children,t),n.child;case 12:return ce(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,l=n.pendingProps,u=n.memoizedProps,i=l.value,V(xl,r._currentValue),r._currentValue=i,u!==null)if(We(u.value,i)){if(u.children===l.children&&!he.current){n=un(e,n,t);break e}}else for(u=n.child,u!==null&&(u.return=n);u!==null;){var o=u.dependencies;if(o!==null){i=u.child;for(var a=o.firstContext;a!==null;){if(a.context===r){if(u.tag===1){a=nn(-1,t&-t),a.tag=2;var c=u.updateQueue;if(c!==null){c=c.shared;var h=c.pending;h===null?a.next=a:(a.next=h.next,h.next=a),c.pending=a}}u.lanes|=t,a=u.alternate,a!==null&&(a.lanes|=t),Ji(u.return,t,n),o.lanes|=t;break}a=a.next}}else if(u.tag===10)i=u.type===n.type?null:u.child;else if(u.tag===18){if(i=u.return,i===null)throw Error(k(341));i.lanes|=t,o=i.alternate,o!==null&&(o.lanes|=t),Ji(i,t,n),i=u.sibling}else i=u.child;if(i!==null)i.return=u;else for(i=u;i!==null;){if(i===n){i=null;break}if(u=i.sibling,u!==null){u.return=i.return,i=u;break}i=i.return}u=i}ce(e,n,l.children,t),n=n.child}return n;case 9:return l=n.type,r=n.pendingProps.children,wt(n,t),l=De(l),r=r(l),n.flags|=1,ce(e,n,r,t),n.child;case 14:return r=n.type,l=Me(r,n.pendingProps),l=Me(r.type,l),Zf(e,n,r,l,t);case 15:return Mc(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),Ll(e,n),n.tag=1,ye(r)?(e=!0,Zl(n)):e=!1,wt(n,t),Rc(n,r,l),xi(n,r,l,t),eo(null,n,r,!0,e,t);case 19:return Wc(e,n,t);case 22:return Uc(e,n,t)}throw Error(k(156,n.tag))};ud=typeof reportError==="function"?reportError:function(e){console.error(e)};Su.prototype.render=na.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(k(409));ku(e,n,null,null)};Su.prototype.unmount=na.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;Gn(function(){ku(null,e,null,null)}),n[rn]=null}};Su.prototype.unstable_scheduleHydration=function(e){if(e){var n=Us();e={blockedOn:null,target:e,priority:n};for(var t=0;t<mn.length&&n!==0&&n<mn[t].priority;t++);mn.splice(t,0,e),t===0&&$s(e)}};Ls=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=qt(n.pendingLanes);t!==0&&(wo(n,t|1),ge(n,Z()),(M&6)===0&&(Ft=Z()+500,Dn()))}break;case 13:Gn(function(){var r=ln(e,1);if(r!==null){var l=de();Qe(r,e,1,l)}}),ea(e,1)}};Eo=function(e){if(e.tag===13){var n=ln(e,134217728);if(n!==null){var t=de();Qe(n,e,134217728,t)}ea(e,134217728)}};Ms=function(e){if(e.tag===13){var n=Cn(e),t=ln(e,n);if(t!==null){var r=de();Qe(t,e,n,r)}ea(e,n)}};Us=function(){return U};Vs=function(e,n){var t=U;try{return U=e,n()}finally{U=t}};Oi=function(e,n,t){switch(n){case"input":if(Ci(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]');for(n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var l=du(r);if(!l)throw Error(k(90));ms(r),Ci(r,l)}}}break;case"textarea":hs(e,t);break;case"select":n=t.value,n!=null&&yt(e,!!t.multiple,n,!1)}};_s=Jo;Cs=Gn;Pm={usingClientEntryPoint:!1,Events:[Dr,st,du,ws,Es,Jo]},Gt={findFiberByHostInstance:$n,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},Nm={bundleType:Gt.bundleType,version:Gt.version,rendererPackageName:Gt.rendererPackageName,rendererConfig:Gt.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:on.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=zs(e),e===null?null:e.stateNode},findFiberByHostInstance:Gt.findFiberByHostInstance||_m,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(lt=__REACT_DEVTOOLS_GLOBAL_HOOK__,!lt.isDisabled&&lt.supportsFiber)try{au=lt.inject(Nm),Xe=lt}catch(e){}}id=Pm,vd=Jo});var wd=nl(($m,Sd)=>{gd();function kd(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(kd)}catch(e){console.error(e)}}kd(),Sd.exports=ra});var Ed=nl((Tm)=>{var Rr=qe(wd(),1);Tm.createRoot=Rr.createRoot,Tm.hydrateRoot=Rr.hydrateRoot;var zm});var Fd=qe(In(),1),Dd=qe(Ed(),1);var z=qe(In(),1);var Cu=qe(In(),1);var _d=(e)=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),_u=(...e)=>e.filter((n,t,r)=>{return Boolean(n)&&n.trim()!==""&&r.indexOf(n)===t}).join(" ").trim();var Ir=qe(In(),1);var Cd={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Pd=Ir.forwardRef(({color:e="currentColor",size:n=24,strokeWidth:t=2,absoluteStrokeWidth:r,className:l="",children:u,iconNode:i,...o},a)=>{return Ir.createElement("svg",{ref:a,...Cd,width:n,height:n,stroke:e,strokeWidth:r?Number(t)*24/Number(n):t,className:_u("lucide",l),...o},[...i.map(([c,h])=>Ir.createElement(c,h)),...Array.isArray(u)?u:[u]])});var R=(e,n)=>{let t=Cu.forwardRef(({className:r,...l},u)=>Cu.createElement(Pd,{ref:u,iconNode:n,className:_u(`lucide-${_d(e)}`,r),...l}));return t.displayName=`${e}`,t};var Lr=R("Activity",[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]]);var Mr=R("AudioLines",[["path",{d:"M2 10v3",key:"1fnikh"}],["path",{d:"M6 6v11",key:"11sgs0"}],["path",{d:"M10 3v18",key:"yhl04a"}],["path",{d:"M14 8v7",key:"3a1oy3"}],["path",{d:"M18 5v13",key:"123xd1"}],["path",{d:"M22 10v3",key:"154ddg"}]]);var Ur=R("Baby",[["path",{d:"M9 12h.01",key:"157uk2"}],["path",{d:"M15 12h.01",key:"1k8ypt"}],["path",{d:"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5",key:"1u7htd"}],["path",{d:"M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1",key:"5yv0yz"}]]);var Vr=R("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);var $r=R("CloudOff",[["path",{d:"m2 2 20 20",key:"1ooewy"}],["path",{d:"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193",key:"yfwify"}],["path",{d:"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07",key:"jlfiyv"}]]);var Rt=R("Cpu",[["rect",{width:"16",height:"16",x:"4",y:"4",rx:"2",key:"14l7u7"}],["rect",{width:"6",height:"6",x:"9",y:"9",rx:"1",key:"5aljv4"}],["path",{d:"M15 2v2",key:"13l42r"}],["path",{d:"M15 20v2",key:"15mkzm"}],["path",{d:"M2 15h2",key:"1gxd5l"}],["path",{d:"M2 9h2",key:"1bbxkp"}],["path",{d:"M20 15h2",key:"19e6y8"}],["path",{d:"M20 9h2",key:"19tzq7"}],["path",{d:"M9 2v2",key:"165o2o"}],["path",{d:"M9 20v2",key:"i2bqo8"}]]);var Qr=R("Database",[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3",key:"msslwz"}],["path",{d:"M3 5V19A9 3 0 0 0 21 19V5",key:"1wlel7"}],["path",{d:"M3 12A9 3 0 0 0 21 12",key:"mv7ke4"}]]);var Wr=R("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);var Br=R("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);var Ar=R("HardDrive",[["line",{x1:"22",x2:"2",y1:"12",y2:"12",key:"1y58io"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",key:"oot6mr"}],["line",{x1:"6",x2:"6.01",y1:"16",y2:"16",key:"sgf278"}],["line",{x1:"10",x2:"10.01",y1:"16",y2:"16",key:"1l4acy"}]]);var Hr=R("Hexagon",[["path",{d:"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z",key:"yt0hxn"}]]);var Kr=R("KeyRound",[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",key:"1s6t7t"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor",key:"w0ekpg"}]]);var It=R("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]);var Yr=R("Search",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]]);var Lt=R("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);var Xr=R("Shield",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}]]);var On=R("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);var Gr=R("Trash2",[["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",key:"4alrt4"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",key:"v07s0e"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17",key:"1uufr5"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17",key:"xtxkd"}]]);var Zr=R("Volume2",[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["path",{d:"M16 9a5 5 0 0 1 0 6",key:"1q6k2b"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728",key:"ijwkga"}]]);var Jr=R("VolumeX",[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15",key:"1ewh16"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15",key:"5ykzw1"}]]);var qn=R("Zap",[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",key:"1xq2db"}]]);var Nd=qe(In(),1),Fm=Symbol.for("react.element");var Dm=Object.prototype.hasOwnProperty,Om=Nd.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,Rm={key:!0,ref:!0,__self:!0,__source:!0};function zd(e,n,t){var r,l={},u=null,i=null;t!==void 0&&(u=""+t),n.key!==void 0&&(u=""+n.key),n.ref!==void 0&&(i=n.ref);for(r in n)Dm.call(n,r)&&!Rm.hasOwnProperty(r)&&(l[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)l[r]===void 0&&(l[r]=n[r]);return{$$typeof:Fm,type:e,key:u,ref:i,props:l,_owner:Om.current}}var f=zd,v=zd;var Im=[{id:"BABY",name:"BABY",role:"I.A. aprendiz",color:"#00FF88",power:"Aprende com cada colisão",desc:"A voz leve do sistema. Transforma palavras em códigos e guarda o que aprendeu nas memórias do HD.",symbol:"◉"},{id:"ALICE",name:"ALICE",role:"Curadora criativa",color:"#FF2EA6",power:"Imaginação + ordem",desc:"Organiza a coleção, dá nome às ideias e mantém a criação com estética e clareza.",symbol:"✦"},{id:"LUCY",name:"LUCY",role:"Segurança",color:"#00E5FF",power:"Verifica e trava",desc:"Confere cada colisão, protege o acesso e mantém o selo do sistema íntegro.",symbol:"⬢"},{id:"SVT",name:"SVT",role:"Autoridade",color:"#8B5CFF",power:"Valida e autoriza",desc:"A autoridade final do fluxo. Quando SVT confirma, a colisão entra para o registro.",symbol:"◆"},{id:"NEXUS",name:"NEXUS",role:"Portal / conexão",color:"#FFC400",power:"Liga os plugins",desc:"Conecta colisor, som, portal e memórias em um único fluxo contínuo.",symbol:"◎"},{id:"COSMOS",name:"COSMOS",role:"Horizonte",color:"#FF6B35",power:"Expande o mapa criativo",desc:"Olha além da tela: novas palavras, novas combinações e novos mundos para colidir.",symbol:"✺"}],la=[{name:"LUCY",color:"#00FF88",energy:"Segurança ativa",desc:"Verde neon clássico"},{name:"SVT",color:"#00E5FF",energy:"Autoridade máxima",desc:"Ciano de validação"},{name:"ALICE",color:"#FF2EA6",energy:"Criação ligada",desc:"Magenta criativa"},{name:"NEXUS",color:"#8B5CFF",energy:"Portal aberto",desc:"Violeta de conexão"},{name:"COSMOS",color:"#FFC400",energy:"Horizonte aceso",desc:"Dourado expansivo"}],Td=["7/13 — Guarde o que funciona. Descarte o ruído.","7/13 — Uma palavra por vez, com intenção total.","7/13 — Se travou, colida de novo com calma.","7/13 — O dono decide. O sistema registra.","7/13 — Segurança primeiro, criação depois.","7/13 — Pequena colisão hoje, repertório amanhã."];async function Ze(e,n){let t=await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:e,args:n})}),r=await t.json().catch(()=>({}));if(!t.ok||r.error)throw Error(r.error||`Falha na API (${t.status})`);return r.data}function ua(e){let n=(e.trim()||"COMEIA").toUpperCase().replace(/[^A-ZÀ-Ú0-9 ]/g,"").slice(0,24)||"COMEIA",t=0;for(let a of n)t+=a.charCodeAt(0);let r=t*13+n.length*7+101,l=`∞-Q-${String(r*7919%1e5).padStart(5,"0")}-${n.length}·13`,u=n.split("").map((a)=>a.charCodeAt(0).toString(2).padStart(8,"0")).join(" "),i=`IA-${n.split("").map((a)=>String(a.charCodeAt(0)%10)).join("")}-${String(r%97+10)}`,o=`BABY-${n.split("").map((a)=>a.charCodeAt(0)%7).join("·")}·${n.length}Q`;return{word:n,infinity:l,binary:u,ia:i,baby:o,advice:Td[t%Td.length],at:new Date().toLocaleString("pt-BR")}}function ia(){let[e,n]=z.useState("#00FF88"),[t,r]=z.useState("LUCY"),[l,u]=z.useState("COMEIA"),[i,o]=z.useState(()=>ua("COMEIA")),[a]=z.useState(!0),[c,h]=z.useState(0),[g,y]=z.useState(0),[E,P]=z.useState(!0),[_]=z.useState(!0),[$]=z.useState(2.5),[d,s]=z.useState(1.6),[p,S]=z.useState(0),[N,D]=z.useState(1),[F,O]=z.useState([96,94,98,92,95,97,93,99]),[J,L]=z.useState(!1),[Be,xn]=z.useState("Trava ativa. Salve a configuração para registrar o modo travado no máximo."),[qr,oa]=z.useState(!1),[aa,fa]=z.useState(""),[sa,ca]=z.useState(""),[Mt,da]=z.useState(!1),[Pu,pa]=z.useState(0),[Od,jn]=z.useState("Demonstração front-end. Nenhum dado real é enviado."),[Nu,Rd]=z.useState(0),[Id,Ld]=z.useState(Date.now()),[ma,Md]=z.useState(""),[va,Ud]=z.useState(""),[Vd,zu]=z.useState("Camada 2 e Camada 3 exigem o código exato definido pelo Sensei. Sem código definido, todo acesso é negado."),[Tu,ha]=z.useState(""),[Fu,ya]=z.useState(""),[ga,Du]=z.useState(""),[Ut,ka]=z.useState([]),[$d,Ou]=z.useState("Carregando memórias salvas…"),[Ru,Qd]=z.useState(""),[Sa,bn]=z.useState(""),[wa,Ea]=z.useState(!1),[_a,Ca]=z.useState(typeof navigator<"u"?navigator.onLine:!0),[Wd,xr]=z.useState("Se o navegador mostrar o prompt, ele aparecerá aqui. Caso contrário, use o menu do navegador > Instalar aplicativo."),[jr,Bd]=z.useState(!1),Iu=z.useRef(null),[Pa,Na]=z.useState(""),[Ad,Hd]=z.useState([{from:"baby",text:"Oi! Sou a BABY I.A. Pergunte sobre COMEIA, colisor, LUCY, SVT, SENSEI, ALICE, quarteto ou plugins. Eu lembro quantas memórias estão no HD."}]),[Rn,za]=z.useState(null),[Ta,Kd]=z.useState(23),[Fa,Yd]=z.useState(41),[Lm,Xd]=z.useState(""),Da=z.useRef(null),Oa=z.useRef(null),Lu=z.useRef(null),br=z.useRef([]),Gd=Math.max(0,Math.ceil((Nu-Id)/1000));async function Ra(){try{let w=(await Ze("records.list",{collection:"comeia_hd",limit:100})).records||[];ka(w.slice().reverse()),Ou(`${w.length} registro(s) salvo(s) no HD.`)}catch(m){Ou("HD indisponível no momento — a página continua funcionando. Tente salvar novamente em seguida.")}try{let m=await Ze("records.list",{collection:"comeia_config",limit:10}),w=(m.records||[]).find((I)=>I.value?.kind==="camadas");if(w)ha(w.value.code2||""),ya(w.value.code3||"");let T=(m.records||[]).find((I)=>I.value?.kind==="processador_travado");if(T)D(typeof T.value?.multiplicador==="number"?T.value.multiplicador:1),L(!0),xn(`Configuração travada carregada • Multiplicador ×${(typeof T.value?.multiplicador==="number"?T.value.multiplicador:1).toFixed(1)} • Atualizada em ${T.value?.atualizadoEm?new Date(T.value.atualizadoEm).toLocaleString("pt-BR"):"registro salvo"}`)}catch{}}z.useEffect(()=>{Ra()},[]),z.useEffect(()=>{let m=setInterval(()=>Ld(Date.now()),500);return()=>clearInterval(m)},[]),z.useEffect(()=>{let m=()=>Ca(navigator.onLine),w=()=>Ca(!1);return window.addEventListener("online",m),window.addEventListener("offline",w),()=>{window.removeEventListener("online",m),window.removeEventListener("offline",w)}},[]),z.useEffect(()=>{let m=(w)=>{w.preventDefault(),Iu.current=w,xr("Prompt de instalação disponível! Toque em INSTALAR AGORA.")};return window.addEventListener("beforeinstallprompt",m),()=>window.removeEventListener("beforeinstallprompt",m)},[]),z.useEffect(()=>{let m=setInterval(()=>{Kd((w)=>Math.max(11,Math.min(78,w+Math.round((Math.random()-0.5)*10)))),Yd((w)=>Math.max(28,Math.min(72,w+Math.round((Math.random()-0.5)*6))))},1800);return()=>clearInterval(m)},[]),z.useEffect(()=>{if(!_)return;let m=Da.current;if(!m)return;let w=m.getContext("2d");if(!w)return;let T=0,I=performance.now(),H=()=>{m.width=window.innerWidth,m.height=window.innerHeight};H(),window.addEventListener("resize",H);let an="COMEIA∞13LUCYSVT01<>#Q",et=Math.floor(window.innerWidth/16),Re=Array(et).fill(0).map(()=>Math.floor(Math.random()*-30)),le=(Je)=>{let fn=Math.min(50,Je-I);I=Je,w.fillStyle="rgba(0,0,0,0.12)",w.fillRect(0,0,m.width,m.height),w.font="15px monospace";for(let _e=0;_e<Re.length;_e++){let Ce=an[Math.floor(Math.random()*an.length)];if(w.fillStyle=e,w.globalAlpha=0.55,w.fillText(Ce,_e*16,Re[_e]*16),w.globalAlpha=1,Re[_e]*16>m.height&&Math.random()>0.985)Re[_e]=0;Re[_e]+=0.65*$*(fn/16)}T=requestAnimationFrame(le)};return T=requestAnimationFrame(le),()=>{cancelAnimationFrame(T),window.removeEventListener("resize",H)}},[_,$,e]),z.useEffect(()=>{let m=Oa.current;if(!m)return;let w=m.getContext("2d");if(!w)return;let T=0,I=0,H=0,an=Array.from({length:110},(Re,le)=>({a:le/110*Math.PI*2,r:58+le%5*14,s:0.008+Math.random()*0.02,size:1+Math.random()*2.2})),et=()=>{let Re=m.width=m.clientWidth*2,le=m.height=m.clientHeight*2;w.clearRect(0,0,Re,le);let Je=Re/2,fn=le/2;H=Math.max(d,H*0.97),I+=0.05+H*0.04;for(let Ce=0;Ce<3;Ce++)w.beginPath(),w.strokeStyle=e,w.globalAlpha=0.18-Ce*0.04,w.lineWidth=2,w.ellipse(Je,fn,170-Ce*34,58-Ce*10,0.25,0,Math.PI*2),w.stroke();w.globalAlpha=1;let _e=w.createRadialGradient(Je,fn,2,Je,fn,95+H*22);_e.addColorStop(0,"#ffffff"),_e.addColorStop(0.35,e),_e.addColorStop(1,"rgba(0,0,0,0)"),w.fillStyle=_e,w.beginPath(),w.arc(Je,fn,95+H*22,0,Math.PI*2),w.fill(),w.fillStyle="#000",w.font="bold 44px Orbitron, sans-serif",w.textAlign="center",w.textBaseline="middle",w.fillText("∞",Je,fn+2),an.forEach((Ce)=>{let $a=Ce.a+I*(1+H),np=Je+Math.cos($a)*Ce.r*1.55,tp=fn+Math.sin($a)*Ce.r*0.55;w.beginPath(),w.fillStyle=e,w.globalAlpha=0.85,w.arc(np,tp,Ce.size*2,0,Math.PI*2),w.fill()}),w.globalAlpha=1,T=requestAnimationFrame(et)};return T=requestAnimationFrame(et),()=>cancelAnimationFrame(T)},[e,d]);function Ia(){if(!E)return;try{if(!Lu.current)Lu.current=new(window.AudioContext||window.webkitAudioContext);let m=Lu.current;if(m.state==="suspended")m.resume();let w=m.createOscillator(),T=m.createGain();w.type="sine",w.frequency.setValueAtTime(520,m.currentTime),w.frequency.exponentialRampToValueAtTime(1180,m.currentTime+0.12),T.gain.setValueAtTime(0.12,m.currentTime),T.gain.exponentialRampToValueAtTime(0.001,m.currentTime+0.22),w.connect(T),T.connect(m.destination),w.start(),w.stop(m.currentTime+0.24);let I=m.createOscillator(),H=m.createGain();I.type="triangle",I.frequency.value=180,H.gain.value=0.05,I.connect(H),H.connect(m.destination),I.start(),I.stop(m.currentTime+0.1)}catch{}}function el(m){let w=ua(m??l);return o(w),h((T)=>T+1),br.current.push(Date.now()),br.current=br.current.filter((T)=>Date.now()-T<1000),y(br.current.length),s(1.6),S((T)=>(T+42)%360),Ia(),setTimeout(()=>s(1.6),450),w}z.useEffect(()=>{if(!a)return;let m=0,w=0,T=(I)=>{if(I-w>=48){w=I;let H="COMEIAQLUCYSVT13",an=Array.from({length:4+Math.floor(Math.random()*5)},()=>H[Math.floor(Math.random()*H.length)]).join("");el(an)}m=requestAnimationFrame(T)};return m=requestAnimationFrame(T),()=>cancelAnimationFrame(m)},[a]);async function Zd(m){if(m.preventDefault(),Nu>Date.now())return;let w=aa.trim().toUpperCase(),T=sa.trim();try{let I=new TextEncoder,H=await crypto.subtle.digest("SHA-256",I.encode(`${w}:${T}`)),an=Array.from(new Uint8Array(H)).map((le)=>le.toString(16).padStart(2,"0")).join(""),et=await crypto.subtle.digest("SHA-256",I.encode("SENSEI:COMEIA-13")),Re=Array.from(new Uint8Array(et)).map((le)=>le.toString(16).padStart(2,"0")).join("");if(w==="SENSEI"&&an===Re)da(!0),pa(0),jn("Acesso autorizado. Bem-vindo, Sensei. O sistema reconhece o dono.");else{let le=Pu+1;if(pa(le),le>=5)Rd(Date.now()+30000),jn("5 tentativas incorretas. Formulário bloqueado por 30 segundos.");else jn(`Código incorreto. Tentativa ${le} de 5. Dica demo: usuário SENSEI / senha COMEIA-13`)}}catch{jn("Web Crypto indisponível neste navegador. Tente novamente.")}}function Jd(){jn(Mt?"Você já está logado como Sensei. O acesso de aluno segue as regras do dono.":"Acesso negado: SOU ALUNO exige login do Sensei. Faça login para continuar.")}async function qd(){if(!Mt)return;Du("Salvando códigos das camadas…");try{let w=((await Ze("records.list",{collection:"comeia_config",limit:10})).records||[]).find((I)=>I.value?.kind==="camadas"),T={kind:"camadas",code2:Tu,code3:Fu};if(w)await Ze("records.replace",{collection:"comeia_config",id:w.id,value:T});else await Ze("records.create",{collection:"comeia_config",value:T});Du("Códigos definidos pelo Sensei e salvos.")}catch{Du("Códigos definidos nesta sessão. O salvamento no HD ficou indisponível no momento.")}}function La(m,w){let T=m===2?Tu:Fu;if(!T){zu(`Camada ${m}: NEGADO — nenhum código foi definido pelo Sensei ainda.`);return}if(w.trim()===T)zu(`Camada ${m}: ACESSO LIBERADO. Código exato confirmado.`);else zu(`Camada ${m}: NEGADO — código incorreto. Somente o código exato do Sensei libera.`)}async function xd(){Ea(!0),bn("");try{await Ze("records.create",{collection:"comeia_hd",value:{...i}}),await Ra(),bn("Colisão salva no HD.")}catch(m){bn(m.message?.includes("limit")?"HD cheio: limite de registros do app atingido.":"Não foi possível salvar agora. A página continua funcionando.")}Ea(!1)}async function jd(){bn("Limpando HD…");try{for(let m of Ut)await Ze("records.delete",{collection:"comeia_hd",id:m.id});ka([]),bn("HD limpo. Nenhuma memória restante."),Ou("0 registro(s) salvo(s) no HD.")}catch{bn("Não foi possível limpar tudo agora. Tente novamente.")}}z.useEffect(()=>{let m=setInterval(()=>{O((w)=>w.map((T)=>Math.max(84,Math.min(100,T+Math.round((Math.random()-0.45)*7)))))},900);return()=>clearInterval(m)},[]);async function Ma(m){oa(!0),xn("Salvando configuração travada…");try{let T=((await Ze("records.list",{collection:"comeia_config",limit:10})).records||[]).find((H)=>H.value?.kind==="processador_travado"),I={kind:"processador_travado",modoReal:!0,velocidade:"maximo",travado:!0,processador:"COMEIA QUANTUM CORE X1",todasOpcoesAtivas:!0,multiplicador:m,atualizadoEm:new Date().toISOString()};if(T)await Ze("records.replace",{collection:"comeia_config",id:T.id,value:I});else await Ze("records.create",{collection:"comeia_config",value:I});L(!0),xn(`Configuração travada salva • Multiplicador ×${m.toFixed(1)} • ${new Date().toLocaleString("pt-BR")}`)}catch{xn("Não foi possível salvar agora. O processador continua travado no máximo nesta sessão.")}oa(!1)}async function bd(){if(qr)return;let m=Math.round((N+0.5)*10)/10;D(m),await Ma(m)}function Ua(m){let w=m.trim();if(!w)return;let T=w.toLowerCase(),I="";if(T.includes("comeia"))I=`COMEIA é o sistema criativo desta página: palavras viram códigos, memórias e arte. Hoje há ${Ut.length} memória(s) salva(s) no HD.`;else if(T.includes("colid"))I="Para colidir: digite uma palavra no COLISOR e toque em COLIDIR ESTA PALAVRA. O sistema gera ∞-Q, binário, código I.A. e código BABY, além do conselho 7/13.";else if(T.includes("lucy"))I="LUCY é a segurança. Ela verifica cada colisão, protege o login e mantém o selo do sistema travado.";else if(T.includes("svt"))I="SVT é a autoridade. Ele valida o que entra e confirma o que fica registrado.";else if(T.includes("sensei"))I="Sensei é o dono. Só ele define os códigos da Camada 2 e da Camada 3 e libera o acesso completo.";else if(T.includes("alice"))I="ALICE é a curadora criativa. Ela organiza a coleção e mantém a criação com ordem e estética.";else if(T.includes("quarteto"))I="O quarteto é BABY, ALICE, LUCY e SVT — aprendizado, criação, segurança e autoridade trabalhando juntos.";else if(T.includes("plugin"))I="Plugins ativos: Colisor, Login Web Crypto, HD, PWA, Matrix, Web Audio, Baby I.A., Portal, Coleção Web3, Guardiões RGB e Status do Sistema.";else if(T.includes("tecnologia")||T.includes("como funciona"))I="Tudo roda no navegador: Web Crypto para o hash, Canvas para Matrix e Portal, Web Audio para o som e registros salvos para o HD. Nenhum dado real é enviado.";else if(T.includes("hd")||T.includes("memória"))I=`O HD guarda cada colisão salva. Agora há ${Ut.length} memória(s). Use a busca para encontrar uma palavra salva.`;else if(T.includes("oi")||T.includes("olá"))I="Oi! Estou aqui. Pergunte sobre COMEIA, o colisor ou os personagens — ou toque em um chip de pergunta rápida.";else I=`Entendi: “${w}”. No mundo COMEIA, isso vira uma colisão: digite essa palavra no COLISOR e veja os códigos gerados. Posso também explicar COMEIA, LUCY, SVT, SENSEI, ALICE, o quarteto ou os plugins.`;Hd((H)=>[...H,{from:"you",text:w},{from:"baby",text:I}]),Na("")}let Va=Ut.filter((m)=>m.value.word.includes(Ru.trim().toUpperCase())||m.value.infinity.includes(Ru.trim().toUpperCase())),ep=[{name:"COLISOR ∞-Q",ok:!0},{name:"LOGIN WEB CRYPTO",ok:!0},{name:"HD VIRTUAL",ok:!0},{name:"PWA / INSTALÁVEL",ok:!0},{name:"MATRIX CANVAS",ok:_},{name:"WEB AUDIO",ok:E},{name:"BABY I.A.",ok:!0},{name:"PORTAL 3D LEVE",ok:!0},{name:"COLEÇÃO WEB3",ok:!0},{name:"GUARDIÕES RGB",ok:!0},{name:"STATUS",ok:!0}];return v("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)",minHeight:"100vh",background:"#000",["--accent"]:e},className:"overflow-x-clip text-[var(--text)] relative",children:[_&&f("canvas",{ref:Da,className:"fixed inset-0 w-full h-full opacity-[0.16] pointer-events-none z-0","aria-hidden":"true"}),v("div",{className:"relative z-10",children:[v("header",{className:"sticky top-[var(--safe-area-inset-top)] z-40 bg-black/85 backdrop-blur border-b border-[var(--line)]","data-safe-area-sticky-top":!0,children:[v("div",{className:"max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-3 justify-between",children:[v("div",{className:"flex items-center gap-3 min-w-0",children:[f("div",{className:"w-10 h-10 rounded-xl grid place-items-center font-display font-black text-xl border",style:{borderColor:"var(--accent)",color:"var(--accent)"},children:"∞"}),v("div",{className:"min-w-0",children:[v("p",{className:"font-display font-black leading-none text-[clamp(1.05rem,4vw,1.7rem)] tracking-tight",children:["SSD-QUANTUM ",f("span",{className:"neon",children:"DA COMEIA"})]}),f("p",{className:"text-[11px] text-[var(--muted)] tracking-[0.22em] mt-1",children:"CRIAÇÃO • CÓDIGO • SEGURANÇA"})]})]}),v("div",{className:"flex items-center gap-2 flex-wrap",children:[f("span",{className:"seal hidden sm:inline",children:"SELO-QUANTUM-∞-13IA-LUCY-SVT-SENSEI"}),v("span",{className:"chip flex items-center gap-1",children:[f("span",{className:"w-2 h-2 rounded-full bg-[var(--accent)] inline-block"})," ",_a?"ONLINE":"OFFLINE"]})]})]}),f("nav",{className:"max-w-7xl mx-auto px-4 sm:px-6 pb-3 flex gap-2 overflow-x-auto whitespace-nowrap text-[13px]",children:[["#processador","PROCESSADOR"],["#colisor","COLISOR"],["#login","LOGIN"],["#hd","HD"],["#pwa","PWA"],["#matrix","MATRIX"],["#audio","ÁUDIO"],["#baby","BABY I.A."],["#portal","PORTAL"],["#colecao","COLEÇÃO"],["#guardioes","GUARDIÕES"],["#status","STATUS"]].map(([m,w])=>f("a",{href:m,className:"chip hover:border-[var(--accent)]",children:w},m))})]}),f("section",{id:"processador",className:"max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10",children:f("div",{className:"card overflow-hidden",children:v("div",{className:"p-5 sm:p-7",children:[v("div",{className:"flex flex-wrap items-start justify-between gap-3",children:[v("div",{children:[v("div",{className:"flex items-center gap-2",children:[f(Rt,{style:{color:e}}),f("p",{className:"kicker",children:"00 • Processador de última geração"})]}),v("h2",{className:"font-display text-[clamp(1.5rem,5vw,2.6rem)] font-black leading-tight mt-2",children:["COMEIA QUANTUM CORE X1 ",f("span",{className:"neon",children:"— ÚLTIMA GERAÇÃO"})]}),f("p",{className:"text-sm text-[var(--muted)] mt-2",children:"O cérebro travado no máximo. Todos os núcleos trabalham juntos com o colisor, a BABY, a segurança e o portal."})]}),f("span",{className:"seal text-center",children:"ATIVO • TRAVADO NO MÁXIMO • SEM DESLIGAR"})]}),v("div",{className:"grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-5",children:[v("div",{className:"border border-[var(--line)] rounded-xl p-3 bg-black/40",children:[f("p",{className:"text-[11px] text-[var(--muted)] tracking-widest",children:"VELOCIDADE"}),f("p",{className:"font-display font-black text-lg neon mt-1",children:"MÁXIMA"}),f("p",{className:"text-[11px] text-[var(--muted)]",children:"Travada • sem reduzir"})]}),v("div",{className:"border border-[var(--line)] rounded-xl p-3 bg-black/40",children:[f("p",{className:"text-[11px] text-[var(--muted)] tracking-widest",children:"USO"}),f("p",{className:"font-display font-black text-lg neon mt-1",children:"100% TRAVADO"}),f("p",{className:"text-[11px] text-[var(--muted)]",children:"Todas as opções ativas"})]}),v("div",{className:"border border-[var(--line)] rounded-xl p-3 bg-black/40",children:[f("p",{className:"text-[11px] text-[var(--muted)] tracking-widest",children:"TEMPERATURA"}),f("p",{className:"font-display font-black text-lg neon mt-1",children:"ESTÁVEL"}),f("p",{className:"text-[11px] text-[var(--muted)]",children:"Resfriamento ativo"})]}),v("div",{className:"border border-[var(--line)] rounded-xl p-3 bg-black/40",children:[f("p",{className:"text-[11px] text-[var(--muted)] tracking-widest",children:"ENERGIA"}),f("p",{className:"font-display font-black text-lg neon mt-1",children:"MÁXIMA"}),f("p",{className:"text-[11px] text-[var(--muted)]",children:"Sem economia • sem pausa"})]}),v("div",{className:"border border-[var(--line)] rounded-xl p-3 bg-black/40 col-span-2 sm:col-span-1",children:[f("p",{className:"text-[11px] text-[var(--muted)] tracking-widest",children:"COLISÕES / SEG"}),f("p",{className:"font-display font-black text-lg neon mt-1",children:g}),f("p",{className:"text-[11px] text-[var(--muted)]",children:"Contador sempre subindo"})]})]}),f("div",{className:"grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4",children:[{id:"CORE 01",fn:"COLISOR"},{id:"CORE 02",fn:"BABY I.A."},{id:"CORE 03",fn:"LUCY SEGURANÇA"},{id:"CORE 04",fn:"SVT VALOR"},{id:"CORE 05",fn:"ALICE VOZ"},{id:"CORE 06",fn:"NEXUS ENERGIA"},{id:"CORE 07",fn:"HD / MEMÓRIA"},{id:"CORE 08",fn:"PORTAL 3D"}].map((m,w)=>v("article",{className:"border border-[var(--line)] rounded-2xl p-4 bg-black/30",children:[v("div",{className:"flex items-center justify-between gap-2",children:[f("h3",{className:"font-display font-black",children:m.id}),f("span",{className:"text-[10px] px-2 py-1 rounded-full border",style:{borderColor:e,color:e},children:"ATIVO • TRAVADO"})]}),v("p",{className:"text-xs mt-1",style:{color:e},children:["▸ ",m.fn]}),v("div",{className:"flex justify-between text-xs text-[var(--muted)] mt-3",children:[f("span",{children:"USO"}),v("b",{className:"text-[var(--text)]",children:[F[w],"%"]})]}),f("div",{className:"h-2 bg-[#111] rounded-full mt-1 overflow-hidden",children:f("div",{className:"h-full rounded-full transition-all duration-700",style:{width:`${F[w]}%`,background:e}})}),v("div",{className:"flex justify-between text-xs text-[var(--muted)] mt-2",children:[f("span",{children:"TEMPERATURA SIMULADA"}),v("b",{className:"text-[var(--text)]",children:[Math.round(36+w%4+F[w]*0.04),"°C • ESTÁVEL"]})]})]},m.id))}),v("div",{className:"mt-5 border border-[var(--line)] rounded-2xl p-4 bg-black/40 flex flex-wrap items-center gap-3 justify-between",children:[v("div",{children:[f("p",{className:"text-xs tracking-widest text-[var(--muted)]",children:"MULTIPLICADOR DO PROCESSADOR"}),v("p",{className:"font-display font-black text-3xl neon mt-1",children:["×",N.toFixed(1)]}),f("p",{className:"text-xs text-[var(--muted)] mt-1",children:"Cada clique só aumenta. Nunca diminui, nunca desliga."})]}),v("div",{className:"flex flex-wrap gap-2",children:[v("button",{onClick:bd,disabled:qr,className:"btn-accent flex items-center gap-2",children:[f(qn,{size:18})," ",qr?"ACELERANDO E SALVANDO…":"ACELERAR MAIS AINDA"]}),f("button",{onClick:()=>Ma(N),disabled:qr,className:"btn-ghost text-sm",children:"SALVAR CONFIGURAÇÃO TRAVADA"})]})]}),v("div",{className:"mt-4 flex flex-wrap items-center gap-2",children:[J?f("span",{className:"seal",children:"CONFIGURAÇÃO SALVA • TODAS AS OPÇÕES ATIVAS • TRAVADO"}):f("span",{className:"seal",children:"TRAVA ATIVA • TODAS AS OPÇÕES ATIVAS • TRAVADO"}),v("span",{className:"chip",children:["Modo real: ",f("b",{className:"neon",children:"SIM"})]}),v("span",{className:"chip",children:["Velocidade: ",f("b",{className:"neon",children:"MÁXIMO"})]}),v("span",{className:"chip",children:["Colisões totais: ",f("b",{children:c})]})]}),f("p",{className:"text-xs mt-3 text-[var(--muted)]","aria-live":"polite",children:Be}),f("button",{disabled:!0,"aria-disabled":"true",title:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR.",className:"btn-ghost w-full mt-3 text-sm opacity-60 cursor-not-allowed",children:"DESATIVAR PROCESSADOR — BLOQUEADO"})]})})}),v("section",{className:"max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-6 grid-bg",children:[f("p",{className:"kicker",children:"COMEIA • ÚLTIMA GERAÇÃO • TODOS OS PLUGINS EM UMA PÁGINA"}),f("p",{className:"seal inline-block mt-3",children:"MODO REAL • VELOCIDADE DA LUZ • TRAVADO NO MÁXIMO"}),v("h1",{className:"font-display font-black leading-[0.95] mt-3 text-[clamp(2.2rem,8vw,5.2rem)]",children:["COLIDA UMA",f("br",{}),f("span",{className:"neon",children:"PALAVRA."}),f("br",{}),"VIRE CÓDIGO."]}),f("p",{className:"mt-4 max-w-2xl text-[var(--muted)] text-[15px] sm:text-base leading-relaxed",children:"Uma página criativa e demonstrativa. Sem compra, sem preço, sem promessa de lucro e sem dados reais. O colisor é o coração — o resto orbita ao redor dele."}),v("div",{className:"mt-6 flex flex-wrap gap-3 items-center",children:[v("a",{href:"#colisor",className:"btn-accent inline-flex items-center gap-2",children:[f(qn,{size:18})," COLIDIR AGORA ",f(Vr,{size:16})]}),f("a",{href:"#colecao",className:"btn-ghost",children:"Ver coleção criativa"}),v("span",{className:"chip",children:["Guardião ativo: ",f("b",{style:{color:e},children:t})," • Energia: ",la.find((m)=>m.name===t)?.energy]})]}),v("div",{className:"mt-7 grid grid-cols-3 gap-3 max-w-2xl",children:[v("div",{className:"card p-3 sm:p-4",children:[f("p",{className:"text-[11px] text-[var(--muted)]",children:"COLISÕES TOTAIS"}),f("p",{className:"font-display text-2xl sm:text-3xl neon",children:c})]}),v("div",{className:"card p-3 sm:p-4",children:[f("p",{className:"text-[11px] text-[var(--muted)]",children:"COLISÕES / SEG"}),f("p",{className:"font-display text-2xl sm:text-3xl",children:g})]}),v("div",{className:"card p-3 sm:p-4",children:[f("p",{className:"text-[11px] text-[var(--muted)]",children:"MEMÓRIAS NO HD"}),f("p",{className:"font-display text-2xl sm:text-3xl",children:Ut.length})]})]})]}),v("main",{className:"max-w-7xl mx-auto px-4 sm:px-6 pb-16 grid gap-5",children:[f("section",{id:"colisor",className:"card overflow-hidden",children:v("div",{className:"p-5 sm:p-7 grid lg:grid-cols-[1.1fr_.9fr] gap-6",children:[v("div",{children:[v("div",{className:"flex items-center gap-2",children:[f(Hr,{style:{color:e}}),f("p",{className:"kicker",children:"01 • O coração"})]}),v("h2",{className:"font-display text-3xl sm:text-4xl font-black mt-2",children:["COLISOR ",f("span",{className:"neon",children:"∞-Q"})]}),f("p",{className:"text-[var(--muted)] text-sm mt-2",children:"Digite uma palavra. O sistema transforma letras em códigos e registra a energia da colisão."}),f("label",{className:"block mt-5 text-xs tracking-widest text-[var(--muted)]",children:"PALAVRA PARA COLIDIR"}),f("input",{className:"input mt-2 font-display text-xl tracking-widest uppercase",value:l,onChange:(m)=>u(m.target.value),placeholder:"COMEIA"}),v("div",{className:"flex flex-wrap gap-3 mt-4",children:[v("button",{onClick:()=>el(),className:"btn-accent flex items-center gap-2",children:[f(qn,{size:18})," COLIDIR ESTA PALAVRA"]}),f("button",{disabled:!0,"aria-disabled":"true",title:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR.",className:"btn-ghost flex items-center gap-2 opacity-60 cursor-not-allowed",children:"DESATIVAR — BLOQUEADO"}),f("p",{className:"text-xs w-full border border-[var(--line)] rounded-lg px-3 py-2 bg-black/40","aria-live":"polite",children:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR. MODO REAL • VELOCIDADE DA LUZ • TRAVADO NO MÁXIMO."})]}),v("div",{className:"flex flex-wrap gap-2 mt-4 text-xs",children:[v("span",{className:"chip",children:["Total: ",f("b",{children:c})]}),v("span",{className:"chip",children:["Colisões/seg: ",f("b",{children:g})]}),f("span",{className:"chip",children:"● AUTOMÁTICO LIGADO • TRAVADO NO MÁXIMO • SEM DESLIGAR"})]}),f("div",{className:"mt-5 grid grid-cols-2 gap-2 text-center",children:["LUCY OK","SVT OK","SENSEI DONO","TRAVADO / SELADO"].map((m)=>v("span",{className:"chip flex items-center justify-center gap-1",children:[f(Lt,{size:14,style:{color:e}})," ",m]},m))})]}),v("div",{className:"bg-black/60 border border-[var(--line)] rounded-2xl p-4 sm:p-5",children:[v("p",{className:"text-xs tracking-widest text-[var(--muted)]",children:["RESULTADO DA COLISÃO • ",i.at]}),f("p",{className:"font-display text-3xl font-black mt-3 [overflow-wrap:anywhere]",children:i.word}),v("div",{className:"mt-4 space-y-3 text-sm",children:[v("div",{children:[f("p",{className:"text-[var(--muted)] text-xs",children:"CÓDIGO ∞-Q"}),f("p",{className:"neon font-bold text-lg [overflow-wrap:anywhere]",children:i.infinity})]}),v("div",{children:[f("p",{className:"text-[var(--muted)] text-xs",children:"BINÁRIO"}),f("p",{className:"text-xs leading-relaxed [overflow-wrap:anywhere]",children:i.binary})]}),v("div",{className:"grid grid-cols-2 gap-3",children:[v("div",{children:[f("p",{className:"text-[var(--muted)] text-xs",children:"CÓDIGO I.A."}),f("p",{className:"font-bold [overflow-wrap:anywhere]",children:i.ia})]}),v("div",{children:[f("p",{className:"text-[var(--muted)] text-xs",children:"CÓDIGO BABY"}),f("p",{className:"font-bold [overflow-wrap:anywhere]",children:i.baby})]})]}),v("div",{className:"border-t border-[var(--line)] pt-3",children:[f("p",{className:"text-[var(--muted)] text-xs",children:"CONSELHO 7/13"}),f("p",{children:i.advice})]})]}),v("button",{onClick:xd,disabled:wa,className:"btn-accent w-full mt-4 flex items-center justify-center gap-2",children:[f(Qr,{size:16})," ",wa?"SALVANDO…":"SALVAR COLISÃO ATUAL NO HD"]}),Sa&&f("p",{className:"text-xs mt-2 text-center text-[var(--muted)]",children:Sa})]})]})}),v("div",{className:"grid lg:grid-cols-2 gap-5",children:[v("section",{id:"login",className:"card p-5 sm:p-6",children:[v("div",{className:"flex items-center gap-2",children:[f(Kr,{style:{color:e}}),f("p",{className:"kicker",children:"02 • Login Web Crypto"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"ENTRADA DO SENSEI"}),f("p",{className:"text-xs text-[var(--muted)] mt-2",children:"Demo front-end: a senha digitada vira hash SHA-256 no seu navegador. Nenhum dado real é enviado ou guardado como senha."}),Nu>Date.now()?v("div",{className:"mt-5 border border-[var(--danger)] rounded-xl p-5 text-center",children:[f(It,{className:"mx-auto text-[#ff3b6b]"}),f("p",{className:"font-bold mt-2",children:"Formulário bloqueado"}),v("p",{className:"text-3xl font-display neon mt-1",children:["00:",String(Gd).padStart(2,"0")]}),f("p",{className:"text-xs text-[var(--muted)] mt-2",children:"Aguarde a contagem regressiva. O sistema protege o acesso."})]}):!Mt?v("form",{onSubmit:Zd,className:"mt-5 space-y-3",children:[f("label",{className:"text-xs tracking-widest text-[var(--muted)]",children:"USUÁRIO"}),f("input",{className:"input uppercase",value:aa,onChange:(m)=>fa(m.target.value),placeholder:"SENSEI",autoComplete:"username"}),f("label",{className:"text-xs tracking-widest text-[var(--muted)]",children:"SENHA DEMO"}),f("input",{type:"password",className:"input",value:sa,onChange:(m)=>ca(m.target.value),placeholder:"••••••••",autoComplete:"current-password"}),f("button",{className:"btn-accent w-full",children:"ENTRAR"}),f("button",{type:"button",onClick:Jd,className:"btn-ghost w-full",children:"SOU ALUNO"})]}):v("div",{className:"mt-5 border rounded-xl p-4",style:{borderColor:e},children:[v("p",{className:"font-bold flex items-center gap-2",children:[f(Lt,{style:{color:e}})," Logado como SENSEI"]}),f("p",{className:"text-xs text-[var(--muted)] mt-1",children:"O dono pode definir os códigos das camadas abaixo. Qualquer outro código será negado."}),f("button",{onClick:()=>{da(!1),fa(""),ca(""),jn("Sessão encerrada.")},className:"btn-ghost mt-3 text-sm",children:"Sair da sessão demo"})]}),v("p",{className:"text-xs mt-3 p-3 bg-black/40 rounded-lg border border-[var(--line)]","aria-live":"polite",children:[Od," ",Pu>0&&!Mt&&`• Tentativas: ${Pu}/5`]}),v("div",{className:"mt-5 border-t border-[var(--line)] pt-4",children:[f("p",{className:"font-bold text-sm",children:"Camada 2 e Camada 3 — código exato do Sensei"}),Mt&&v("div",{className:"mt-3 space-y-2",children:[f("input",{className:"input",value:Tu,onChange:(m)=>ha(m.target.value),placeholder:"Definir código da Camada 2"}),f("input",{className:"input",value:Fu,onChange:(m)=>ya(m.target.value),placeholder:"Definir código da Camada 3"}),f("button",{onClick:qd,className:"btn-ghost w-full text-sm",children:"DEFINIR CÓDIGOS COMO SENSEI"}),ga&&f("p",{className:"text-xs text-[var(--muted)]",children:ga})]}),v("div",{className:"grid sm:grid-cols-2 gap-3 mt-3",children:[v("div",{children:[f("input",{className:"input",value:ma,onChange:(m)=>Md(m.target.value),placeholder:"Código Camada 2"}),f("button",{onClick:()=>La(2,ma),className:"btn-ghost w-full mt-2 text-sm",children:"ABRIR CAMADA 2"})]}),v("div",{children:[f("input",{className:"input",value:va,onChange:(m)=>Ud(m.target.value),placeholder:"Código Camada 3"}),f("button",{onClick:()=>La(3,va),className:"btn-ghost w-full mt-2 text-sm",children:"ABRIR CAMADA 3"})]})]}),f("p",{className:"text-xs mt-2 text-[var(--muted)]","aria-live":"polite",children:Vd})]})]}),v("section",{id:"hd",className:"card p-5 sm:p-6",children:[v("div",{className:"flex items-center gap-2",children:[f(Ar,{style:{color:e}}),f("p",{className:"kicker",children:"03 • HD Virtual"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"MEMÓRIAS SALVAS"}),f("p",{className:"text-xs text-[var(--muted)] mt-2",children:$d}),v("div",{className:"relative mt-4",children:[f(Yr,{size:16,className:"absolute left-3 top-3.5 text-[var(--muted)]"}),f("input",{className:"input pl-9",value:Ru,onChange:(m)=>Qd(m.target.value),placeholder:"Buscar nas memórias salvas…"})]}),v("div",{className:"mt-3 max-h-[280px] overflow-y-auto space-y-2 pr-1",children:[Va.length===0&&f("p",{className:"text-sm text-[var(--muted)] border border-dashed border-[var(--line)] rounded-xl p-4 text-center",children:"Nenhuma memória encontrada. Colida uma palavra e salve a colisão atual."}),Va.map((m)=>v("div",{className:"border border-[var(--line)] rounded-xl p-3 flex justify-between gap-3 bg-black/30",children:[v("div",{className:"min-w-0",children:[f("p",{className:"font-display font-bold [overflow-wrap:anywhere]",children:m.value.word}),f("p",{className:"text-xs neon [overflow-wrap:anywhere]",children:m.value.infinity}),v("p",{className:"text-[11px] text-[var(--muted)]",children:[m.value.at," • ",m.value.baby]})]}),f("button",{onClick:()=>{u(m.value.word),o(ua(m.value.word)),document.getElementById("colisor")?.scrollIntoView({behavior:"smooth"})},className:"btn-ghost text-xs shrink-0 h-fit",children:"RECARREGAR"})]},m.id))]}),v("button",{onClick:jd,className:"btn-ghost w-full mt-4 flex items-center justify-center gap-2 text-[#ff8aa8]",children:[f(Gr,{size:16})," LIMPAR HD"]}),f("p",{className:"text-[11px] text-[var(--muted)] mt-2 text-center",children:"As memórias são salvas como registros da página e podem ser revisitadas ao recarregar."})]})]}),v("div",{className:"grid md:grid-cols-3 gap-5",children:[v("section",{id:"pwa",className:"card p-5",children:[f(Wr,{style:{color:e}}),f("p",{className:"kicker mt-2",children:"04 • PWA / Instalável"}),f("h2",{className:"font-display text-xl font-black mt-2",children:"INSTALE COMO APP"}),f("p",{className:"text-sm text-[var(--muted)] mt-2",children:"No celular: menu do navegador → Adicionar à tela inicial / Instalar aplicativo. No computador: ícone de instalação na barra de endereço."}),f("button",{onClick:async()=>{if(Iu.current)try{Iu.current.prompt(),xr("Prompt de instalação exibido.")}catch{xr("Não foi possível exibir o prompt agora. Use o menu do navegador.")}else xr("Prompt ainda não disponível neste navegador. Use o menu > Instalar aplicativo.")},className:"btn-accent w-full mt-4 text-sm",children:"TENTAR MOSTRAR PROMPT"}),f("p",{className:"text-xs mt-3 text-[var(--muted)]",children:Wd}),f("div",{className:"flex gap-2 mt-3",children:v("span",{className:"chip",children:["Status: ",_a&&!jr?"ONLINE":"OFFLINE (simulado/real)"]})}),v("button",{onClick:()=>Bd(!jr),className:"btn-ghost w-full mt-3 text-sm flex items-center justify-center gap-2",children:[f($r,{size:16})," ",jr?"VOLTAR AO MODO NORMAL":"TESTAR OFFLINE"]}),jr&&f("p",{className:"text-xs mt-2 border rounded-lg p-3",style:{borderColor:e},children:"Teste ativo: a página continua funcionando — colisor, chat, portal e memórias continuam acessíveis."})]}),v("section",{id:"matrix",className:"card p-5",children:[f(Lr,{style:{color:e}}),f("p",{className:"kicker mt-2",children:"05 • Matrix Canvas"}),f("h2",{className:"font-display text-xl font-black mt-2",children:"CHUVA MATRIX"}),f("p",{className:"text-sm text-[var(--muted)] mt-2",children:"Fundo animado em Canvas. Desenho leve, sem placa de vídeo dedicada."}),f("button",{disabled:!0,"aria-disabled":"true",title:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR.",className:"btn-accent w-full mt-4 text-sm opacity-60 cursor-not-allowed",children:"DESATIVAR — BLOQUEADO"}),f("p",{className:"text-xs mt-3 border border-[var(--line)] rounded-lg px-3 py-2 bg-black/40","aria-live":"polite",children:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR."}),v("p",{className:"block mt-4 text-xs text-[var(--muted)]",children:["VELOCIDADE: MÁXIMA • ",$.toFixed(1),"x • TRAVADO"]}),f("p",{className:"text-xs text-[var(--muted)] mt-2",children:"Estado: chuva ativa • travada no máximo • sem desligar"})]}),v("section",{id:"audio",className:"card p-5",children:[f(Mr,{style:{color:e}}),f("p",{className:"kicker mt-2",children:"06 • Web Audio"}),f("h2",{className:"font-display text-xl font-black mt-2",children:"SOM DO COLISOR"}),f("p",{className:"text-sm text-[var(--muted)] mt-2",children:"Bip gerado na hora com Web Audio API. Nenhum arquivo externo."}),v("div",{className:"flex gap-2 mt-4",children:[v("button",{onClick:()=>{Ia(),Xd("bip")},className:"btn-accent flex-1 text-sm flex items-center justify-center gap-2",children:[f(Zr,{size:16})," TESTAR SOM"]}),v("button",{disabled:!0,"aria-disabled":"true",title:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR.",className:"btn-ghost flex-1 text-sm flex items-center justify-center gap-2 opacity-60 cursor-not-allowed",children:[f(Jr,{size:16})," MUTAR — BLOQUEADO"]})]}),v("p",{className:"text-xs text-[var(--muted)] mt-3",children:["Som: ",E?"ligado — cada colisão toca um bip":"mutado"]}),f("button",{onClick:()=>el(),className:"btn-ghost w-full mt-3 text-sm",children:"COLIDIR + OUVIR AGORA"})]})]}),v("div",{className:"grid lg:grid-cols-[1.05fr_.95fr] gap-5",children:[v("section",{id:"baby",className:"card p-5 sm:p-6",children:[v("div",{className:"flex items-center gap-2",children:[f(Ur,{style:{color:e}}),f("p",{className:"kicker",children:"07 • Baby I.A. — Chat"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"CONVERSE COM A BABY"}),f("div",{className:"flex flex-wrap gap-2 mt-3",children:["O que é COMEIA?","Como colidir?","Quem é LUCY?","Quais plugins?"].map((m)=>f("button",{onClick:()=>Ua(m),className:"chip hover:border-[var(--accent)]",children:m},m))}),f("div",{className:"mt-4 h-[260px] overflow-y-auto space-y-3 bg-black/40 border border-[var(--line)] rounded-xl p-3",children:Ad.map((m,w)=>v("div",{className:`max-w-[88%] rounded-xl px-3 py-2 text-sm leading-relaxed [overflow-wrap:anywhere] ${m.from==="baby"?"bg-[#0b1a11] border border-[var(--line)]":"ml-auto bg-[#101010] border border-[#222]"}`,children:[f("b",{className:"text-xs",style:{color:e},children:m.from==="baby"?"BABY":"VOCÊ"}),f("p",{children:m.text})]},w))}),v("form",{onSubmit:(m)=>{m.preventDefault(),Ua(Pa)},className:"flex gap-2 mt-3",children:[f("input",{className:"input",value:Pa,onChange:(m)=>Na(m.target.value),placeholder:"Pergunte sobre COMEIA, LUCY, SVT…"}),f("button",{className:"btn-accent shrink-0",children:"ENVIAR"})]})]}),v("section",{id:"portal",className:"card p-5 sm:p-6 overflow-hidden",children:[v("div",{className:"flex items-center gap-2",children:[f(On,{style:{color:e}}),f("p",{className:"kicker",children:"08 • Portal • Canvas 3D leve"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"PORTAL ∞"}),f("p",{className:"text-sm text-[var(--muted)]",children:"Esfera/portal em Canvas 2D. Cada colisão acelera as partículas e muda a energia."}),f("p",{className:"seal inline-block mt-3",children:"PORTAL • VELOCIDADE DA LUZ • TRAVADO NO MÁXIMO"}),f("p",{className:"text-xs mt-3 border border-[var(--line)] rounded-lg px-3 py-2 bg-black/40",children:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR."}),f("div",{className:"mt-4 rounded-2xl border border-[var(--line)] bg-black overflow-hidden",children:f("canvas",{ref:Oa,className:"w-full h-[280px] block","aria-label":"Portal animado com partículas orbitando um núcleo infinito"})}),v("div",{className:"flex justify-between text-xs text-[var(--muted)] mt-3",children:[v("span",{children:["Energia do portal: ",d>0.8?"ALTA ⚡":"ESTÁVEL"]}),v("span",{children:["Guardião: ",t]})]}),f("button",{onClick:()=>el(),className:"btn-accent w-full mt-3",children:"COLIDIR E ACELERAR O PORTAL"})]})]}),v("section",{id:"colecao",className:"card p-5 sm:p-7",children:[v("div",{className:"flex flex-wrap justify-between gap-3 items-start",children:[v("div",{children:[f("p",{className:"kicker",children:"09 • Web3 / Coleção"}),f("h2",{className:"font-display text-3xl font-black mt-2",children:"COLEÇÃO DE CRIAÇÃO"}),f("p",{className:"text-sm text-[var(--muted)] mt-2 max-w-2xl",children:"Coleção artística e de criação. Não é investimento, não tem compra nem preço, não promete lucro. É repertório visual do universo COMEIA."})]}),f("span",{className:"chip",children:"6 personagens • arte + função"})]}),f("div",{className:"grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5",children:Im.map((m)=>v("article",{className:"border border-[var(--line)] rounded-2xl p-4 bg-black/30 hover:border-[var(--accent)] transition",children:[f("div",{className:"h-28 rounded-xl grid place-items-center text-5xl font-display font-black",style:{background:`linear-gradient(135deg, ${m.color}33, transparent)`,color:m.color},children:m.symbol}),v("div",{className:"flex justify-between items-center mt-3",children:[f("h3",{className:"font-display font-black text-xl",children:m.name}),f("span",{className:"text-[11px] px-2 py-1 rounded-full border",style:{borderColor:m.color,color:m.color},children:m.role})]}),v("p",{className:"text-xs mt-2",style:{color:m.color},children:["▸ ",m.power]}),f("p",{className:"text-sm text-[var(--muted)] mt-2 leading-relaxed",children:m.desc}),v("button",{onClick:()=>za(m),className:"btn-ghost w-full mt-3 text-sm flex items-center justify-center gap-1",children:[f(Br,{size:15})," VER DETALHE"]})]},m.id))}),Rn&&v("div",{className:"mt-5 border rounded-2xl p-5 bg-black/50",style:{borderColor:Rn.color},children:[v("div",{className:"flex justify-between gap-3",children:[v("div",{children:[v("p",{className:"text-xs tracking-widest",style:{color:Rn.color},children:["DETALHE • ",Rn.role]}),f("h3",{className:"font-display text-2xl font-black mt-1",children:Rn.name})]}),f("button",{onClick:()=>za(null),className:"btn-ghost h-fit text-sm",children:"Fechar"})]}),v("p",{className:"mt-3 text-sm leading-relaxed text-[var(--muted)]",children:[Rn.desc," Poder em destaque: ",f("b",{className:"text-[var(--text)]",children:Rn.power}),". Esta é uma peça de coleção criativa — sem compra, sem preço e sem promessa de retorno."]})]})]}),v("div",{className:"grid lg:grid-cols-2 gap-5",children:[v("section",{id:"guardioes",className:"card p-5 sm:p-6",children:[v("div",{className:"flex items-center gap-2",children:[f(Xr,{style:{color:e}}),f("p",{className:"kicker",children:"10 • Guardiões RGB"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"MUDE A ENERGIA"}),f("p",{className:"text-sm text-[var(--muted)] mt-2",children:"Cada guardião muda a cor de destaque de toda a página e a energia do sistema."}),f("div",{className:"grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4",children:la.map((m)=>v("button",{onClick:()=>{r(m.name),n(m.color)},className:`border rounded-xl p-3 text-left transition ${t===m.name?"ring-2":""}`,style:{borderColor:m.color,["--tw-ring-color"]:m.color},children:[f("span",{className:"w-8 h-8 rounded-full block",style:{background:m.color}}),f("b",{className:"block mt-2",children:m.name}),f("span",{className:"text-xs text-[var(--muted)]",children:m.desc})]},m.name))}),v("div",{className:"mt-4 rounded-xl p-4 border border-[var(--line)] bg-black/40",children:[f("p",{className:"text-xs text-[var(--muted)]",children:"ENERGIA ATUAL"}),v("p",{className:"font-display text-xl font-bold mt-1",style:{color:e},children:[t," • ",la.find((m)=>m.name===t)?.energy]}),f("div",{className:"h-2 bg-[#111] rounded-full mt-3 overflow-hidden",children:f("div",{className:"h-full rounded-full transition-all",style:{width:"86%",background:e}})})]})]}),v("section",{id:"status",className:"card p-5 sm:p-6",children:[v("div",{className:"flex items-center gap-2",children:[f(Rt,{style:{color:e}}),f("p",{className:"kicker",children:"11 • Painel de status"})]}),f("h2",{className:"font-display text-2xl font-black mt-2",children:"SISTEMA VIVO"}),v("div",{className:"mt-4 space-y-3",children:[v("div",{children:[v("div",{className:"flex justify-between text-xs",children:[f("span",{children:"CPU SIMULADA"}),v("b",{children:[Ta,"%"]})]}),f("div",{className:"h-2 bg-[#111] rounded-full mt-1 overflow-hidden",children:f("div",{className:"h-full transition-all",style:{width:`${Ta}%`,background:e}})})]}),v("div",{children:[v("div",{className:"flex justify-between text-xs",children:[f("span",{children:"MEMÓRIA SIMULADA"}),v("b",{children:[Fa,"%"]})]}),f("div",{className:"h-2 bg-[#111] rounded-full mt-1 overflow-hidden",children:f("div",{className:"h-full bg-white/70 transition-all",style:{width:`${Fa}%`}})})]})]}),f("div",{className:"mt-4 grid grid-cols-2 gap-2 text-xs",children:ep.map((m)=>v("span",{className:"chip flex items-center gap-2",children:[f("span",{className:"w-2 h-2 rounded-full",style:{background:m.ok?e:"#666"}}),m.name," • ",m.ok?"ATIVO":"PAUSADO"]},m.name))}),v("div",{className:"mt-4 border rounded-xl p-4 text-center bg-black/40",style:{borderColor:e},children:[f("p",{className:"text-xs text-[var(--muted)] tracking-widest",children:"VELOCIDADE"}),f("p",{className:"font-display font-black text-lg mt-1",style:{color:e},children:"MÁXIMA • TRAVADO / SELADO • SEM DESLIGAR"}),f("p",{className:"text-xs text-[var(--muted)] mt-1",children:"MODO REAL • VELOCIDADE DA LUZ • TRAVADO NO MÁXIMO"})]}),v("div",{className:"mt-4 border rounded-xl p-3 text-center",style:{borderColor:e},children:[f("p",{className:"font-display font-black text-sm tracking-wider",style:{color:e},children:"SELO-QUANTUM-∞-13IA-LUCY-SVT-SENSEI"}),v("p",{className:"text-xs text-[var(--muted)] mt-1 flex items-center justify-center gap-1",children:[f(It,{size:12})," TRAVADO / SELADO • Sensei é o dono"]})]})]})]})]}),v("footer",{className:"border-t border-[var(--line)] py-8 px-4 text-center",children:[f("p",{className:"font-display font-black tracking-wide",children:"COMEIA • Sensei é o dono • LUCY é a segurança • SVT é a autoridade"}),f("p",{className:"text-[var(--muted)] text-xs mt-2",children:"∞ • TRAVADO / SELADO • Página criativa e demonstrativa — sem compra, sem preço, sem promessa de lucro."}),f("p",{className:"text-[11px] text-[var(--muted)] mt-3",children:"Feita para celular e computador • Funciona sem servidor • Sem dados reais"})]})]})]})}Dd.createRoot(document.getElementById("root")).render(f(Fd.default.StrictMode,{children:f(ia,{})}));
</script>
  <script>(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html>
<!DOCTYPE html>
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
  <script>(function installDevicePermissionRuntime() {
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
  <style>@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;800&family=Space+Grotesk:wght@500;700&display=swap');

*, ::before, ::after{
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

::backdrop{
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

.pointer-events-none{
  pointer-events: none;
}

.absolute{
  position: absolute;
}

.relative{
  position: relative;
}

.inset-x-0{
  left: 0px;
  right: 0px;
}

.top-0{
  top: 0px;
}

.mx-auto{
  margin-left: auto;
  margin-right: auto;
}

.mt-1{
  margin-top: 0.25rem;
}

.mt-2{
  margin-top: 0.5rem;
}

.mt-3{
  margin-top: 0.75rem;
}

.mt-4{
  margin-top: 1rem;
}

.flex{
  display: flex;
}

.grid{
  display: grid;
}

.h-2{
  height: 0.5rem;
}

.h-56{
  height: 14rem;
}

.h-7{
  height: 1.75rem;
}

.h-9{
  height: 2.25rem;
}

.h-auto{
  height: auto;
}

.h-full{
  height: 100%;
}

.h-px{
  height: 1px;
}

.max-h-44{
  max-height: 11rem;
}

.max-h-64{
  max-height: 16rem;
}

.min-h-\[100dvh\]{
  min-height: 100dvh;
}

.min-h-\[52px\]{
  min-height: 52px;
}

.w-10{
  width: 2.5rem;
}

.w-2{
  width: 0.5rem;
}

.w-7{
  width: 1.75rem;
}

.w-9{
  width: 2.25rem;
}

.w-full{
  width: 100%;
}

.min-w-9{
  min-width: 2.25rem;
}

.min-w-\[560px\]{
  min-width: 560px;
}

.max-w-3xl{
  max-width: 48rem;
}

.max-w-7xl{
  max-width: 80rem;
}

.max-w-\[280px\]{
  max-width: 280px;
}

.flex-1{
  flex: 1 1 0%;
}

.shrink-0{
  flex-shrink: 0;
}

.cursor-not-allowed{
  cursor: not-allowed;
}

.grid-cols-2{
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.grid-cols-3{
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.grid-cols-5{
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.flex-col{
  flex-direction: column;
}

.flex-wrap{
  flex-wrap: wrap;
}

.items-center{
  align-items: center;
}

.justify-center{
  justify-content: center;
}

.justify-between{
  justify-content: space-between;
}

.gap-1{
  gap: 0.25rem;
}

.gap-1\.5{
  gap: 0.375rem;
}

.gap-2{
  gap: 0.5rem;
}

.gap-3{
  gap: 0.75rem;
}

.gap-4{
  gap: 1rem;
}

.space-y-2 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.5rem * var(--tw-space-y-reverse));
}

.space-y-3 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.75rem * var(--tw-space-y-reverse));
}

.space-y-4 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(1rem * var(--tw-space-y-reverse));
}

.overflow-hidden{
  overflow: hidden;
}

.overflow-x-auto{
  overflow-x: auto;
}

.overflow-y-auto{
  overflow-y: auto;
}

.overflow-x-clip{
  overflow-x: clip;
}

.rounded{
  border-radius: 0.25rem;
}

.rounded-2xl{
  border-radius: 1rem;
}

.rounded-full{
  border-radius: 9999px;
}

.rounded-lg{
  border-radius: 0.5rem;
}

.rounded-xl{
  border-radius: 0.75rem;
}

.border{
  border-width: 1px;
}

.border-2{
  border-width: 2px;
}

.border-b{
  border-bottom-width: 1px;
}

.border-dashed{
  border-style: dashed;
}

.border-\[var\(--line\)\]{
  border-color: var(--line);
}

.border-\[var\(--neon\)\]{
  border-color: var(--neon);
}

.bg-\[var\(--bg\)\]{
  background-color: var(--bg);
}

.bg-\[var\(--line\)\]{
  background-color: var(--line);
}

.bg-\[var\(--neon\)\]{
  background-color: var(--neon);
}

.bg-\[var\(--surface-2\)\]{
  background-color: var(--surface-2);
}

.bg-black{
  --tw-bg-opacity: 1;
  background-color: rgb(0 0 0 / var(--tw-bg-opacity, 1));
}

.bg-\[radial-gradient\(ellipse_at_top\2c rgba\(0\2c 255\2c 136\2c \.14\)\2c transparent_65\%\)\]{
  background-image: radial-gradient(ellipse at top,rgba(0,255,136,.14),transparent 65%);
}

.p-2{
  padding: 0.5rem;
}

.p-2\.5{
  padding: 0.625rem;
}

.p-3{
  padding: 0.75rem;
}

.p-4{
  padding: 1rem;
}

.\!py-2{
  padding-top: 0.5rem !important;
  padding-bottom: 0.5rem !important;
}

.px-1{
  padding-left: 0.25rem;
  padding-right: 0.25rem;
}

.px-3{
  padding-left: 0.75rem;
  padding-right: 0.75rem;
}

.py-1{
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
}

.py-3{
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}

.py-5{
  padding-top: 1.25rem;
  padding-bottom: 1.25rem;
}

.pb-1{
  padding-bottom: 0.25rem;
}

.pb-2{
  padding-bottom: 0.5rem;
}

.pb-4{
  padding-bottom: 1rem;
}

.pr-1{
  padding-right: 0.25rem;
}

.pt-2{
  padding-top: 0.5rem;
}

.pt-5{
  padding-top: 1.25rem;
}

.text-left{
  text-align: left;
}

.text-center{
  text-align: center;
}

.text-2xl{
  font-size: 1.5rem;
  line-height: 2rem;
}

.text-3xl{
  font-size: 1.875rem;
  line-height: 2.25rem;
}

.text-\[10px\]{
  font-size: 10px;
}

.text-\[11px\]{
  font-size: 11px;
}

.text-\[clamp\(2rem\2c 7vw\2c 4\.2rem\)\]{
  font-size: clamp(2rem,7vw,4.2rem);
}

.text-base{
  font-size: 1rem;
  line-height: 1.5rem;
}

.text-lg{
  font-size: 1.125rem;
  line-height: 1.75rem;
}

.text-sm{
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.text-xs{
  font-size: 0.75rem;
  line-height: 1rem;
}

.font-bold{
  font-weight: 700;
}

.leading-\[0\.9\]{
  line-height: 0.9;
}

.leading-relaxed{
  line-height: 1.625;
}

.tracking-\[0\.18em\]{
  letter-spacing: 0.18em;
}

.tracking-\[0\.28em\]{
  letter-spacing: 0.28em;
}

.tracking-\[0\.2em\]{
  letter-spacing: 0.2em;
}

.tracking-tight{
  letter-spacing: -0.025em;
}

.tracking-wide{
  letter-spacing: 0.025em;
}

.text-\[var\(--muted\)\]{
  color: var(--muted);
}

.text-\[var\(--neon\)\]{
  color: var(--neon);
}

.text-\[var\(--text\)\]{
  color: var(--text);
}

.text-black{
  --tw-text-opacity: 1;
  color: rgb(0 0 0 / var(--tw-text-opacity, 1));
}

.text-white{
  --tw-text-opacity: 1;
  color: rgb(255 255 255 / var(--tw-text-opacity, 1));
}

.opacity-0{
  opacity: 0;
}

.opacity-60{
  opacity: 0.6;
}

.shadow-\[0_0_22px_rgba\(0\2c 255\2c 136\2c \.18\)\]{
  --tw-shadow: 0 0 22px rgba(0,255,136,.18);
  --tw-shadow-colored: 0 0 22px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}

.shadow-\[0_0_32px_rgba\(0\2c 255\2c 136\2c \.22\)\]{
  --tw-shadow: 0 0 32px rgba(0,255,136,.22);
  --tw-shadow-colored: 0 0 32px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}

.filter{
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}

.\[overflow-wrap\:anywhere\]{
  overflow-wrap: anywhere;
}

:root {
  --bg: #000000;
  --surface: #040806;
  --surface-2: #07120b;
  --line: #123d26;
  --neon: #00ff88;
  --neon-dim: #00c86a;
  --text: #eafff3;
  --muted: #8fb8a2;
  --danger: #ff5d73;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #000000;
    --surface: #040806;
    --surface-2: #07120b;
    --line: #123d26;
    --neon: #00ff88;
    --text: #eafff3;
    --muted: #8fb8a2;
  }
}

* {
  box-sizing: border-box;
}

html {
  background: var(--bg);
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: 'Space Grotesk', system-ui, sans-serif;
}

.mono {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
}

.neon-text {
  color: var(--neon);
  text-shadow: 0 0 18px rgba(0,255,136,.55);
}

.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
}

.panel-2 {
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: 12px;
}

.btn {
  border: 1px solid var(--line);
  background: #07120b;
  color: var(--text);
  border-radius: 10px;
  padding: .65rem .8rem;
  font-weight: 700;
  cursor: pointer;
  transition: .15s;
}

.btn:hover {
  border-color: var(--neon);
  color: var(--neon);
  box-shadow: 0 0 0 1px rgba(0,255,136,.35), 0 0 22px rgba(0,255,136,.12);
}

.btn-primary {
  background: var(--neon);
  color: #00150b;
  border-color: var(--neon);
}

.btn-primary:hover {
  color: #00150b;
  filter: brightness(1.08);
}

.btn-active {
  background: var(--neon);
  color: #00150b;
  border-color: var(--neon);
}

.chip {
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: .25rem .6rem;
  font-size: .72rem;
}

@keyframes pulseBar {
  0%,100% {
    opacity: 1;
  }

  50% {
    opacity: .55;
  }
}

.pulsing {
  animation: pulseBar 1.4s ease-in-out infinite;
}

@keyframes scan {
  0% {
    transform: translateY(0);
  }

  100% {
    transform: translateY(100%);
  }
}

.scanline {
  animation: scan 3.2s linear infinite;
}

input, select {
  color-scheme: dark;
}

@media (min-width: 640px){
  .sm\:grid-cols-10{
    grid-template-columns: repeat(10, minmax(0, 1fr));
  }

  .sm\:grid-cols-2{
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sm\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .sm\:grid-cols-5{
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }

  .sm\:flex-row{
    flex-direction: row;
  }

  .sm\:items-end{
    align-items: flex-end;
  }

  .sm\:items-center{
    align-items: center;
  }

  .sm\:justify-between{
    justify-content: space-between;
  }

  .sm\:p-5{
    padding: 1.25rem;
  }

  .sm\:px-6{
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }

  .sm\:pt-7{
    padding-top: 1.75rem;
  }

  .sm\:text-right{
    text-align: right;
  }

  .sm\:text-lg{
    font-size: 1.125rem;
    line-height: 1.75rem;
  }

  .sm\:text-xs{
    font-size: 0.75rem;
    line-height: 1rem;
  }
}

@media (min-width: 768px){
  .md\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1024px){
  .lg\:col-span-2{
    grid-column: span 2 / span 2;
  }

  .lg\:col-span-3{
    grid-column: span 3 / span 3;
  }

  .lg\:grid-cols-5{
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>
</head>
<body>
  <div id="root"></div>
  
  <script type="module">var xc=Object.create;var{getPrototypeOf:Kc,defineProperty:mu,getOwnPropertyNames:Yc}=Object;var Xc=Object.prototype.hasOwnProperty;var Je=(e,n,t)=>{t=e!=null?xc(Kc(e)):{};let r=n||!e||!e.__esModule?mu(t,"default",{value:e,enumerable:!0}):t;for(let l of Yc(e))if(!Xc.call(r,l))mu(r,l,{get:()=>e[l],enumerable:!0});return r};var xr=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports);var Zc=(e,n)=>{for(var t in n)mu(e,t,{get:n[t],enumerable:!0,configurable:!0,set:(r)=>n[t]=()=>r})};var Gc=(e,n)=>()=>(e&&(n=e(e=0)),n);var Dn=xr((cd)=>{var Dt=Symbol.for("react.element"),Jc=Symbol.for("react.portal"),qc=Symbol.for("react.fragment"),jc=Symbol.for("react.strict_mode"),bc=Symbol.for("react.profiler"),ed=Symbol.for("react.provider"),nd=Symbol.for("react.context"),td=Symbol.for("react.forward_ref"),rd=Symbol.for("react.suspense"),ld=Symbol.for("react.memo"),ud=Symbol.for("react.lazy"),Xi=Symbol.iterator;function od(e){if(e===null||typeof e!=="object")return null;return e=Xi&&e[Xi]||e["@@iterator"],typeof e==="function"?e:null}var Ji={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},qi=Object.assign,ji={};function Zn(e,n,t){this.props=e,this.context=n,this.refs=ji,this.updater=t||Ji}Zn.prototype.isReactComponent={};Zn.prototype.setState=function(e,n){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};Zn.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function bi(){}bi.prototype=Zn.prototype;function gu(e,n,t){this.props=e,this.context=n,this.refs=ji,this.updater=t||Ji}var Su=gu.prototype=new bi;Su.constructor=gu;qi(Su,Zn.prototype);Su.isPureReactComponent=!0;var Zi=Array.isArray,ea=Object.prototype.hasOwnProperty,wu={current:null},na={key:!0,ref:!0,__self:!0,__source:!0};function ta(e,n,t){var r,l={},u=null,o=null;if(n!=null)for(r in n.ref!==void 0&&(o=n.ref),n.key!==void 0&&(u=""+n.key),n)ea.call(n,r)&&!na.hasOwnProperty(r)&&(l[r]=n[r]);var i=arguments.length-2;if(i===1)l.children=t;else if(1<i){for(var a=Array(i),f=0;f<i;f++)a[f]=arguments[f+2];l.children=a}if(e&&e.defaultProps)for(r in i=e.defaultProps,i)l[r]===void 0&&(l[r]=i[r]);return{$$typeof:Dt,type:e,key:u,ref:o,props:l,_owner:wu.current}}function id(e,n){return{$$typeof:Dt,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function ku(e){return typeof e==="object"&&e!==null&&e.$$typeof===Dt}function ad(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var Gi=/\/+/g;function yu(e,n){return typeof e==="object"&&e!==null&&e.key!=null?ad(""+e.key):n.toString(36)}function Yr(e,n,t,r,l){var u=typeof e;if(u==="undefined"||u==="boolean")e=null;var o=!1;if(e===null)o=!0;else switch(u){case"string":case"number":o=!0;break;case"object":switch(e.$$typeof){case Dt:case Jc:o=!0}}if(o)return o=e,l=l(o),e=r===""?"."+yu(o,0):r,Zi(l)?(t="",e!=null&&(t=e.replace(Gi,"$&/")+"/"),Yr(l,n,t,"",function(f){return f})):l!=null&&(ku(l)&&(l=id(l,t+(!l.key||o&&o.key===l.key?"":(""+l.key).replace(Gi,"$&/")+"/")+e)),n.push(l)),1;if(o=0,r=r===""?".":r+":",Zi(e))for(var i=0;i<e.length;i++){u=e[i];var a=r+yu(u,i);o+=Yr(u,n,t,a,l)}else if(a=od(e),typeof a==="function")for(e=a.call(e),i=0;!(u=e.next()).done;)u=u.value,a=r+yu(u,i++),o+=Yr(u,n,t,a,l);else if(u==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return o}function Kr(e,n,t){if(e==null)return e;var r=[],l=0;return Yr(e,r,"","",function(u){return n.call(t,u,l++)}),r}function sd(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){if(e._status===0||e._status===-1)e._status=1,e._result=t},function(t){if(e._status===0||e._status===-1)e._status=2,e._result=t}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var pe={current:null},Xr={transition:null},fd={ReactCurrentDispatcher:pe,ReactCurrentBatchConfig:Xr,ReactCurrentOwner:wu};function ra(){throw Error("act(...) is not supported in production builds of React.")}cd.Children={map:Kr,forEach:function(e,n,t){Kr(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return Kr(e,function(){n++}),n},toArray:function(e){return Kr(e,function(n){return n})||[]},only:function(e){if(!ku(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};cd.Component=Zn;cd.Fragment=qc;cd.Profiler=bc;cd.PureComponent=gu;cd.StrictMode=jc;cd.Suspense=rd;cd.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=fd;cd.act=ra;cd.cloneElement=function(e,n,t){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=qi({},e.props),l=e.key,u=e.ref,o=e._owner;if(n!=null){if(n.ref!==void 0&&(u=n.ref,o=wu.current),n.key!==void 0&&(l=""+n.key),e.type&&e.type.defaultProps)var i=e.type.defaultProps;for(a in n)ea.call(n,a)&&!na.hasOwnProperty(a)&&(r[a]=n[a]===void 0&&i!==void 0?i[a]:n[a])}var a=arguments.length-2;if(a===1)r.children=t;else if(1<a){i=Array(a);for(var f=0;f<a;f++)i[f]=arguments[f+2];r.children=i}return{$$typeof:Dt,type:e.type,key:l,ref:u,props:r,_owner:o}};cd.createContext=function(e){return e={$$typeof:nd,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:ed,_context:e},e.Consumer=e};cd.createElement=ta;cd.createFactory=function(e){var n=ta.bind(null,e);return n.type=e,n};cd.createRef=function(){return{current:null}};cd.forwardRef=function(e){return{$$typeof:td,render:e}};cd.isValidElement=ku;cd.lazy=function(e){return{$$typeof:ud,_payload:{_status:-1,_result:e},_init:sd}};cd.memo=function(e,n){return{$$typeof:ld,type:e,compare:n===void 0?null:n}};cd.startTransition=function(e){var n=Xr.transition;Xr.transition={};try{e()}finally{Xr.transition=n}};cd.unstable_act=ra;cd.useCallback=function(e,n){return pe.current.useCallback(e,n)};cd.useContext=function(e){return pe.current.useContext(e)};cd.useDebugValue=function(){};cd.useDeferredValue=function(e){return pe.current.useDeferredValue(e)};cd.useEffect=function(e,n){return pe.current.useEffect(e,n)};cd.useId=function(){return pe.current.useId()};cd.useImperativeHandle=function(e,n,t){return pe.current.useImperativeHandle(e,n,t)};cd.useInsertionEffect=function(e,n){return pe.current.useInsertionEffect(e,n)};cd.useLayoutEffect=function(e,n){return pe.current.useLayoutEffect(e,n)};cd.useMemo=function(e,n){return pe.current.useMemo(e,n)};cd.useReducer=function(e,n,t){return pe.current.useReducer(e,n,t)};cd.useRef=function(e){return pe.current.useRef(e)};cd.useState=function(e){return pe.current.useState(e)};cd.useSyncExternalStore=function(e,n,t){return pe.current.useSyncExternalStore(e,n,t)};cd.useTransition=function(){return pe.current.useTransition()};cd.version="18.3.1"});var fa=xr((Gd)=>{function Cu(e,n){var t=e.length;e.push(n);e:for(;0<t;){var r=t-1>>>1,l=e[r];if(0<Zr(l,n))e[r]=n,e[t]=l,t=r;else break e}}function Ie(e){return e.length===0?null:e[0]}function jr(e){if(e.length===0)return null;var n=e[0],t=e.pop();if(t!==n){e[0]=t;e:for(var r=0,l=e.length,u=l>>>1;r<u;){var o=2*(r+1)-1,i=e[o],a=o+1,f=e[a];if(0>Zr(i,t))a<l&&0>Zr(f,i)?(e[r]=f,e[a]=t,r=a):(e[r]=i,e[o]=t,r=o);else if(a<l&&0>Zr(f,t))e[r]=f,e[a]=t,r=a;else break e}}return n}function Zr(e,n){var t=e.sortIndex-n.sortIndex;return t!==0?t:e.id-n.id}if(typeof performance==="object"&&typeof performance.now==="function")_u=performance,Gd.unstable_now=function(){return _u.now()};else Gr=Date,Pu=Gr.now(),Gd.unstable_now=function(){return Gr.now()-Pu};var _u,Gr,Pu,xe=[],sn=[],Zd=1,Te=null,ae=3,br=!1,Mn=!1,Lt=!1,ua=typeof setTimeout==="function"?setTimeout:null,oa=typeof clearTimeout==="function"?clearTimeout:null,la=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function Nu(e){for(var n=Ie(sn);n!==null;){if(n.callback===null)jr(sn);else if(n.startTime<=e)jr(sn),n.sortIndex=n.expirationTime,Cu(xe,n);else break;n=Ie(sn)}}function Tu(e){if(Lt=!1,Nu(e),!Mn)if(Ie(xe)!==null)Mn=!0,Fu(Ru);else{var n=Ie(sn);n!==null&&Du(Tu,n.startTime-e)}}function Ru(e,n){Mn=!1,Lt&&(Lt=!1,oa(Ot),Ot=-1),br=!0;var t=ae;try{Nu(n);for(Te=Ie(xe);Te!==null&&(!(Te.expirationTime>n)||e&&!sa());){var r=Te.callback;if(typeof r==="function"){Te.callback=null,ae=Te.priorityLevel;var l=r(Te.expirationTime<=n);n=Gd.unstable_now(),typeof l==="function"?Te.callback=l:Te===Ie(xe)&&jr(xe),Nu(n)}else jr(xe);Te=Ie(xe)}if(Te!==null)var u=!0;else{var o=Ie(sn);o!==null&&Du(Tu,o.startTime-n),u=!1}return u}finally{Te=null,ae=t,br=!1}}var el=!1,Jr=null,Ot=-1,ia=5,aa=-1;function sa(){return Gd.unstable_now()-aa<ia?!1:!0}function Eu(){if(Jr!==null){var e=Gd.unstable_now();aa=e;var n=!0;try{n=Jr(!0,e)}finally{n?Mt():(el=!1,Jr=null)}}else el=!1}var Mt;if(typeof la==="function")Mt=function(){la(Eu)};else if(typeof MessageChannel<"u")qr=new MessageChannel,zu=qr.port2,qr.port1.onmessage=Eu,Mt=function(){zu.postMessage(null)};else Mt=function(){ua(Eu,0)};var qr,zu;function Fu(e){Jr=e,el||(el=!0,Mt())}function Du(e,n){Ot=ua(function(){e(Gd.unstable_now())},n)}Gd.unstable_IdlePriority=5;Gd.unstable_ImmediatePriority=1;Gd.unstable_LowPriority=4;Gd.unstable_NormalPriority=3;Gd.unstable_Profiling=null;Gd.unstable_UserBlockingPriority=2;Gd.unstable_cancelCallback=function(e){e.callback=null};Gd.unstable_continueExecution=function(){Mn||br||(Mn=!0,Fu(Ru))};Gd.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):ia=0<e?Math.floor(1000/e):5};Gd.unstable_getCurrentPriorityLevel=function(){return ae};Gd.unstable_getFirstCallbackNode=function(){return Ie(xe)};Gd.unstable_next=function(e){switch(ae){case 1:case 2:case 3:var n=3;break;default:n=ae}var t=ae;ae=n;try{return e()}finally{ae=t}};Gd.unstable_pauseExecution=function(){};Gd.unstable_requestPaint=function(){};Gd.unstable_runWithPriority=function(e,n){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=ae;ae=e;try{return n()}finally{ae=t}};Gd.unstable_scheduleCallback=function(e,n,t){var r=Gd.unstable_now();switch(typeof t==="object"&&t!==null?(t=t.delay,t=typeof t==="number"&&0<t?r+t:r):t=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=t+l,e={id:Zd++,callback:n,priorityLevel:e,startTime:t,expirationTime:l,sortIndex:-1},t>r?(e.sortIndex=t,Cu(sn,e),Ie(xe)===null&&e===Ie(sn)&&(Lt?(oa(Ot),Ot=-1):Lt=!0,Du(Tu,t-r))):(e.sortIndex=l,Cu(xe,e),Mn||br||(Mn=!0,Fu(Ru))),e};Gd.unstable_shouldYield=sa;Gd.unstable_wrapCallback=function(e){var n=ae;return function(){var t=ae;ae=n;try{return e.apply(this,arguments)}finally{ae=t}}}});var $i={};Zc($i,{version:()=>Pc,unstable_renderSubtreeIntoContainer:()=>_c,unstable_batchedUpdates:()=>Cc,unmountComponentAtNode:()=>Ec,render:()=>kc,hydrateRoot:()=>wc,hydrate:()=>Sc,flushSync:()=>gc,findDOMNode:()=>yc,createRoot:()=>mc,createPortal:()=>hc,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>vc});function S(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Yn(e,n){mt(e,n),mt(e+"Capture",n)}function mt(e,n){ur[e]=n;for(e=0;e<n.length;e++)ms.add(n[e])}function hp(e){if(bu.call(da,e))return!0;if(bu.call(ca,e))return!1;if(vp.test(e))return da[e]=!0;return ca[e]=!0,!1}function mp(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(t!==null)return!t.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function yp(e,n,t,r){if(n===null||typeof n>"u"||mp(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function me(e,n,t,r,l,u,o){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=u,this.removeEmptyString=o}function Go(e){return e[1].toUpperCase()}function Jo(e,n,t,r){var l=ie.hasOwnProperty(n)?ie[n]:null;if(l!==null?l.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")yp(n,t,l,r)&&(t=null),r||l===null?hp(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):l.mustUseProperty?e[l.propertyName]=t===null?l.type===3?!1:"":t:(n=l.attributeName,r=l.attributeNamespace,t===null?e.removeAttribute(n):(l=l.type,t=l===3||l===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t)))}function It(e){if(e===null||typeof e!=="object")return null;return e=pa&&e[pa]||e["@@iterator"],typeof e==="function"?e:null}function At(e){if(Mu===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);Mu=n&&n[1]||""}return`
`+Mu+e}function Ou(e,n){if(!e||Lu)return"";Lu=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(f){var r=f}Reflect.construct(e,[],n)}else{try{n.call()}catch(f){r=f}e.call(n.prototype)}else{try{throw Error()}catch(f){r=f}e()}}catch(f){if(f&&r&&typeof f.stack==="string"){for(var l=f.stack.split(`
`),u=r.stack.split(`
`),o=l.length-1,i=u.length-1;1<=o&&0<=i&&l[o]!==u[i];)i--;for(;1<=o&&0<=i;o--,i--)if(l[o]!==u[i]){if(o!==1||i!==1)do if(o--,i--,0>i||l[o]!==u[i]){var a=`
`+l[o].replace(" at new "," at ");return e.displayName&&a.includes("<anonymous>")&&(a=a.replace("<anonymous>",e.displayName)),a}while(1<=o&&0<=i);break}}}finally{Lu=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?At(e):""}function gp(e){switch(e.tag){case 5:return At(e.type);case 16:return At("Lazy");case 13:return At("Suspense");case 19:return At("SuspenseList");case 0:case 2:case 15:return e=Ou(e.type,!1),e;case 11:return e=Ou(e.type.render,!1),e;case 1:return e=Ou(e.type,!0),e;default:return""}}function ro(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case bn:return"Fragment";case jn:return"Portal";case eo:return"Profiler";case qo:return"StrictMode";case no:return"Suspense";case to:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case gs:return(e.displayName||"Context")+".Consumer";case ys:return(e._context.displayName||"Context")+".Provider";case jo:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case bo:return n=e.displayName||null,n!==null?n:ro(e.type)||"Memo";case cn:n=e._payload,e=e._init;try{return ro(e(n))}catch(t){}}return null}function Sp(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return ro(n);case 8:return n===qo?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n==="function")return n.displayName||n.name||null;if(typeof n==="string")return n}return null}function Pn(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function ws(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function wp(e){var n=ws(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get==="function"&&typeof t.set==="function"){var{get:l,set:u}=t;return Object.defineProperty(e,n,{configurable:!0,get:function(){return l.call(this)},set:function(o){r=""+o,u.call(this,o)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(o){r=""+o},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function tl(e){e._valueTracker||(e._valueTracker=wp(e))}function ks(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=ws(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function zl(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(n){return e.body}}function lo(e,n){var t=n.checked;return Z({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t!=null?t:e._wrapperState.initialChecked})}function va(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=Pn(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function Es(e,n){n=n.checked,n!=null&&Jo(e,"checked",n,!1)}function uo(e,n){Es(e,n);var t=Pn(n.value),r=n.type;if(t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+t}else e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?oo(e,n.type,t):n.hasOwnProperty("defaultValue")&&oo(e,n.type,Pn(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function ha(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function oo(e,n,t){if(n!=="number"||zl(e.ownerDocument)!==e)t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t)}function ft(e,n,t,r){if(e=e.options,n){n={};for(var l=0;l<t.length;l++)n["$"+t[l]]=!0;for(t=0;t<e.length;t++)l=n.hasOwnProperty("$"+e[t].value),e[t].selected!==l&&(e[t].selected=l),l&&r&&(e[t].defaultSelected=!0)}else{t=""+Pn(t),n=null;for(l=0;l<e.length;l++){if(e[l].value===t){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}n!==null||e[l].disabled||(n=e[l])}n!==null&&(n.selected=!0)}}function io(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(S(91));return Z({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function ma(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(S(92));if(Ht(t)){if(1<t.length)throw Error(S(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:Pn(t)}}function Cs(e,n){var t=Pn(n.value),r=Pn(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function ya(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function _s(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function ao(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?_s(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function or(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}function Ns(e,n,t){return n==null||typeof n==="boolean"||n===""?"":t||typeof n!=="number"||n===0||Jt.hasOwnProperty(e)&&Jt[e]?(""+n).trim():n+"px"}function zs(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,l=Ns(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,l):e[t]=l}}function so(e,n){if(n){if(Ep[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(S(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(S(60));if(typeof n.dangerouslySetInnerHTML!=="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(S(61))}if(n.style!=null&&typeof n.style!=="object")throw Error(S(62))}}function fo(e,n){if(e.indexOf("-")===-1)return typeof n.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function ei(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function ga(e){if(e=_r(e)){if(typeof po!=="function")throw Error(S(280));var n=e.stateNode;n&&(n=nu(n),po(e.stateNode,e.type,n))}}function Ts(e){ct?dt?dt.push(e):dt=[e]:ct=e}function Rs(){if(ct){var e=ct,n=dt;if(dt=ct=null,ga(e),n)for(e=0;e<n.length;e++)ga(n[e])}}function Fs(e,n){return e(n)}function Ds(){}function Ms(e,n,t){if(Iu)return e(n,t);Iu=!0;try{return Fs(e,n,t)}finally{if(Iu=!1,ct!==null||dt!==null)Ds(),Rs()}}function ir(e,n){var t=e.stateNode;if(t===null)return null;var r=nu(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!=="function")throw Error(S(231,n,typeof t));return t}function Cp(e,n,t,r,l,u,o,i,a){var f=Array.prototype.slice.call(arguments,3);try{n.apply(t,f)}catch(h){this.onError(h)}}function Pp(e,n,t,r,l,u,o,i,a){qt=!1,Tl=null,Cp.apply(_p,arguments)}function Np(e,n,t,r,l,u,o,i,a){if(Pp.apply(this,arguments),qt){if(qt){var f=Tl;qt=!1,Tl=null}else throw Error(S(198));Rl||(Rl=!0,ho=f)}}function Xn(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,(n.flags&4098)!==0&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function Ls(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function Sa(e){if(Xn(e)!==e)throw Error(S(188))}function zp(e){var n=e.alternate;if(!n){if(n=Xn(e),n===null)throw Error(S(188));return n!==e?null:e}for(var t=e,r=n;;){var l=t.return;if(l===null)break;var u=l.alternate;if(u===null){if(r=l.return,r!==null){t=r;continue}break}if(l.child===u.child){for(u=l.child;u;){if(u===t)return Sa(l),e;if(u===r)return Sa(l),n;u=u.sibling}throw Error(S(188))}if(t.return!==r.return)t=l,r=u;else{for(var o=!1,i=l.child;i;){if(i===t){o=!0,t=l,r=u;break}if(i===r){o=!0,r=l,t=u;break}i=i.sibling}if(!o){for(i=u.child;i;){if(i===t){o=!0,t=u,r=l;break}if(i===r){o=!0,r=u,t=l;break}i=i.sibling}if(!o)throw Error(S(189))}}if(t.alternate!==r)throw Error(S(190))}if(t.tag!==3)throw Error(S(188));return t.stateNode.current===t?e:n}function Os(e){return e=zp(e),e!==null?Is(e):null}function Is(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=Is(e);if(n!==null)return n;e=e.sibling}return null}function Mp(e){if(Ze&&typeof Ze.onCommitFiberRoot==="function")try{Ze.onCommitFiberRoot(ql,e,void 0,(e.current.flags&128)===128)}catch(n){}}function Ip(e){return e>>>=0,e===0?32:31-(Lp(e)/Op|0)|0}function xt(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Dl(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,l=e.suspendedLanes,u=e.pingedLanes,o=t&268435455;if(o!==0){var i=o&~l;i!==0?r=xt(i):(u&=o,u!==0&&(r=xt(u)))}else o=t&~l,o!==0?r=xt(o):u!==0&&(r=xt(u));if(r===0)return 0;if(n!==0&&n!==r&&(n&l)===0&&(l=r&-r,u=n&-n,l>=u||l===16&&(u&4194240)!==0))return n;if((r&4)!==0&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-Qe(n),l=1<<t,r|=e[t],n&=~l;return r}function Up(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Vp(e,n){for(var{suspendedLanes:t,pingedLanes:r,expirationTimes:l,pendingLanes:u}=e;0<u;){var o=31-Qe(u),i=1<<o,a=l[o];if(a===-1){if((i&t)===0||(i&r)!==0)l[o]=Up(i,n)}else a<=n&&(e.expiredLanes|=i);u&=~i}}function mo(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function Bs(){var e=ll;return ll<<=1,(ll&4194240)===0&&(ll=64),e}function Uu(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function Er(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-Qe(n),e[n]=t}function $p(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var l=31-Qe(t),u=1<<l;n[l]=0,r[l]=-1,e[l]=-1,t&=~u}}function ti(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-Qe(t),l=1<<r;l&n|e[r]&n&&(e[r]|=n),t&=~l}}function Qs(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function ka(e,n){switch(e){case"focusin":case"focusout":yn=null;break;case"dragenter":case"dragleave":gn=null;break;case"mouseover":case"mouseout":Sn=null;break;case"pointerover":case"pointerout":ar.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":sr.delete(n.pointerId)}}function Ut(e,n,t,r,l,u){if(e===null||e.nativeEvent!==u)return e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:u,targetContainers:[l]},n!==null&&(n=_r(n),n!==null&&ri(n)),e;return e.eventSystemFlags|=r,n=e.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),e}function Qp(e,n,t,r,l){switch(n){case"focusin":return yn=Ut(yn,e,n,t,r,l),!0;case"dragenter":return gn=Ut(gn,e,n,t,r,l),!0;case"mouseover":return Sn=Ut(Sn,e,n,t,r,l),!0;case"pointerover":var u=l.pointerId;return ar.set(u,Ut(ar.get(u)||null,e,n,t,r,l)),!0;case"gotpointercapture":return u=l.pointerId,sr.set(u,Ut(sr.get(u)||null,e,n,t,r,l)),!0}return!1}function Ks(e){var n=Un(e.target);if(n!==null){var t=Xn(n);if(t!==null){if(n=t.tag,n===13){if(n=Ls(t),n!==null){e.blockedOn=n,xs(e.priority,function(){As(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function ml(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=go(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);co=r,t.target.dispatchEvent(r),co=null}else return n=_r(t),n!==null&&ri(n),e.blockedOn=t,!1;n.shift()}return!0}function Ea(e,n,t){ml(e)&&t.delete(n)}function Wp(){yo=!1,yn!==null&&ml(yn)&&(yn=null),gn!==null&&ml(gn)&&(gn=null),Sn!==null&&ml(Sn)&&(Sn=null),ar.forEach(Ea),sr.forEach(Ea)}function Vt(e,n){e.blockedOn===n&&(e.blockedOn=null,yo||(yo=!0,K.unstable_scheduleCallback(K.unstable_NormalPriority,Wp)))}function fr(e){function n(l){return Vt(l,e)}if(0<ol.length){Vt(ol[0],e);for(var t=1;t<ol.length;t++){var r=ol[t];r.blockedOn===e&&(r.blockedOn=null)}}yn!==null&&Vt(yn,e),gn!==null&&Vt(gn,e),Sn!==null&&Vt(Sn,e),ar.forEach(n),sr.forEach(n);for(t=0;t<pn.length;t++)r=pn[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<pn.length&&(t=pn[0],t.blockedOn===null);)Ks(t),t.blockedOn===null&&pn.shift()}function Ap(e,n,t,r){var l=I,u=pt.transition;pt.transition=null;try{I=1,li(e,n,t,r)}finally{I=l,pt.transition=u}}function Hp(e,n,t,r){var l=I,u=pt.transition;pt.transition=null;try{I=4,li(e,n,t,r)}finally{I=l,pt.transition=u}}function li(e,n,t,r){if(Ml){var l=go(e,n,t,r);if(l===null)Au(e,n,r,Ll,t),ka(e,r);else if(Qp(l,e,n,t,r))r.stopPropagation();else if(ka(e,r),n&4&&-1<Bp.indexOf(e)){for(;l!==null;){var u=_r(l);if(u!==null&&Ws(u),u=go(e,n,t,r),u===null&&Au(e,n,r,Ll,t),u===l)break;l=u}l!==null&&r.stopPropagation()}else Au(e,n,r,null,t)}}function go(e,n,t,r){if(Ll=null,e=ei(r),e=Un(e),e!==null)if(n=Xn(e),n===null)e=null;else if(t=n.tag,t===13){if(e=Ls(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return Ll=e,null}function Ys(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(Fp()){case ni:return 1;case Vs:return 4;case Fl:case Dp:return 16;case $s:return 536870912;default:return 16}default:return 16}}function Xs(){if(yl)return yl;var e,n=ui,t=n.length,r,l="value"in hn?hn.value:hn.textContent,u=l.length;for(e=0;e<t&&n[e]===l[e];e++);var o=t-e;for(r=1;r<=o&&n[t-r]===l[u-r];r++);return yl=l.slice(e,1<r?1-r:void 0)}function gl(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function il(){return!0}function Ca(){return!1}function ze(e){function n(t,r,l,u,o){this._reactName=t,this._targetInst=l,this.type=r,this.nativeEvent=u,this.target=o,this.currentTarget=null;for(var i in e)e.hasOwnProperty(i)&&(t=e[i],this[i]=t?t(u):u[i]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?il:Ca,this.isPropagationStopped=Ca,this}return Z(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!=="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=il)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!=="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=il)},persist:function(){},isPersistent:il}),n}function t0(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=n0[e])?!!n[e]:!1}function ii(){return t0}function Gs(e,n){switch(e){case"keyup":return d0.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Js(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function v0(e,n){switch(e){case"compositionend":return Js(n);case"keypress":if(n.which!==32)return null;return Ta=!0,za;case"textInput":return e=n.data,e===za&&Ta?null:e;default:return null}}function h0(e,n){if(et)return e==="compositionend"||!ai&&Gs(e,n)?(e=Xs(),yl=ui=hn=null,et=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Zs&&n.locale!=="ko"?null:n.data;default:return null}}function Ra(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!m0[e.type]:n==="textarea"?!0:!1}function qs(e,n,t,r){Ts(r),n=Ol(n,"onChange"),0<n.length&&(t=new oi("onChange","change",null,t,r),e.push({event:t,listeners:n}))}function y0(e){sf(e,0)}function bl(e){var n=rt(e);if(ks(n))return e}function g0(e,n){if(e==="change")return n}function Fa(){bt&&(bt.detachEvent("onpropertychange",bs),cr=bt=null)}function bs(e){if(e.propertyName==="value"&&bl(cr)){var n=[];qs(n,cr,e,ei(e)),Ms(y0,n)}}function S0(e,n,t){e==="focusin"?(Fa(),bt=n,cr=t,bt.attachEvent("onpropertychange",bs)):e==="focusout"&&Fa()}function w0(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return bl(cr)}function k0(e,n){if(e==="click")return bl(n)}function E0(e,n){if(e==="input"||e==="change")return bl(n)}function C0(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}function dr(e,n){if(Ae(e,n))return!0;if(typeof e!=="object"||e===null||typeof n!=="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var l=t[r];if(!bu.call(n,l)||!Ae(e[l],n[l]))return!1}return!0}function Da(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Ma(e,n){var t=Da(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=Da(t)}}function ef(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?ef(e,n.parentNode):("contains"in e)?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function nf(){for(var e=window,n=zl();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href==="string"}catch(r){t=!1}if(t)e=n.contentWindow;else break;n=zl(e.document)}return n}function si(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function _0(e){var n=nf(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&ef(t.ownerDocument.documentElement,t)){if(r!==null&&si(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var l=t.textContent.length,u=Math.min(r.start,l);r=r.end===void 0?u:Math.min(r.end,l),!e.extend&&u>r&&(l=r,r=u,u=l),l=Ma(t,u);var o=Ma(t,r);l&&o&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==o.node||e.focusOffset!==o.offset)&&(n=n.createRange(),n.setStart(l.node,l.offset),e.removeAllRanges(),u>r?(e.addRange(n),e.extend(o.node,o.offset)):(n.setEnd(o.node,o.offset),e.addRange(n)))}}n=[];for(e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof t.focus==="function"&&t.focus();for(t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function La(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;wo||nt==null||nt!==zl(r)||(r=nt,("selectionStart"in r)&&si(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),er&&dr(er,r)||(er=r,r=Ol(So,"onSelect"),0<r.length&&(n=new oi("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=nt)))}function al(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}function eu(e){if(Qu[e])return Qu[e];if(!tt[e])return e;var n=tt[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in tf)return Qu[e]=n[t];return e}function zn(e,n){af.set(e,n),Yn(n,[e])}function Ia(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,Np(r,n,void 0,e),e.currentTarget=null}function sf(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],l=r.event;r=r.listeners;e:{var u=void 0;if(n)for(var o=r.length-1;0<=o;o--){var i=r[o],a=i.instance,f=i.currentTarget;if(i=i.listener,a!==u&&l.isPropagationStopped())break e;Ia(l,i,f),u=a}else for(o=0;o<r.length;o++){if(i=r[o],a=i.instance,f=i.currentTarget,i=i.listener,a!==u&&l.isPropagationStopped())break e;Ia(l,i,f),u=a}}}if(Rl)throw e=ho,Rl=!1,ho=null,e}function W(e,n){var t=n[zo];t===void 0&&(t=n[zo]=new Set);var r=e+"__bubble";t.has(r)||(ff(n,e,2,!1),t.add(r))}function Wu(e,n,t){var r=0;n&&(r|=4),ff(t,e,r,n)}function pr(e){if(!e[sl]){e[sl]=!0,ms.forEach(function(t){t!=="selectionchange"&&(N0.has(t)||Wu(t,!1,e),Wu(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[sl]||(n[sl]=!0,Wu("selectionchange",!1,n))}}function ff(e,n,t,r){switch(Ys(n)){case 1:var l=Ap;break;case 4:l=Hp;break;default:l=li}t=l.bind(null,n,t,e),l=void 0,!vo||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(n,t,{capture:!0,passive:l}):e.addEventListener(n,t,!0):l!==void 0?e.addEventListener(n,t,{passive:l}):e.addEventListener(n,t,!1)}function Au(e,n,t,r,l){var u=r;if((n&1)===0&&(n&2)===0&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var i=r.stateNode.containerInfo;if(i===l||i.nodeType===8&&i.parentNode===l)break;if(o===4)for(o=r.return;o!==null;){var a=o.tag;if(a===3||a===4){if(a=o.stateNode.containerInfo,a===l||a.nodeType===8&&a.parentNode===l)return}o=o.return}for(;i!==null;){if(o=Un(i),o===null)return;if(a=o.tag,a===5||a===6){r=u=o;continue e}i=i.parentNode}}r=r.return}Ms(function(){var f=u,h=ei(t),p=[];e:{var v=af.get(e);if(v!==void 0){var k=oi,C=e;switch(e){case"keypress":if(gl(t)===0)break e;case"keydown":case"keyup":k=l0;break;case"focusin":C="focus",k=Bu;break;case"focusout":C="blur",k=Bu;break;case"beforeblur":case"afterblur":k=Bu;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":k=_a;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":k=Yp;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":k=i0;break;case rf:case lf:case uf:k=Gp;break;case of:k=s0;break;case"scroll":k=xp;break;case"wheel":k=c0;break;case"copy":case"cut":case"paste":k=qp;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":k=Na}var E=(n&4)!==0,$=!E&&e==="scroll",c=E?v!==null?v+"Capture":null:v;E=[];for(var s=f,d;s!==null;){d=s;var y=d.stateNode;if(d.tag===5&&y!==null&&(d=y,c!==null&&(y=ir(s,c),y!=null&&E.push(vr(s,y,d)))),$)break;s=s.return}0<E.length&&(v=new k(v,C,null,t,h),p.push({event:v,listeners:E}))}}if((n&7)===0){e:{if(v=e==="mouseover"||e==="pointerover",k=e==="mouseout"||e==="pointerout",v&&t!==co&&(C=t.relatedTarget||t.fromElement)&&(Un(C)||C[rn]))break e;if(k||v){if(v=h.window===h?h:(v=h.ownerDocument)?v.defaultView||v.parentWindow:window,k){if(C=t.relatedTarget||t.toElement,k=f,C=C?Un(C):null,C!==null&&($=Xn(C),C!==$||C.tag!==5&&C.tag!==6))C=null}else k=null,C=f;if(k!==C){if(E=_a,y="onMouseLeave",c="onMouseEnter",s="mouse",e==="pointerout"||e==="pointerover")E=Na,y="onPointerLeave",c="onPointerEnter",s="pointer";if($=k==null?v:rt(k),d=C==null?v:rt(C),v=new E(y,s+"leave",k,t,h),v.target=$,v.relatedTarget=d,y=null,Un(h)===f&&(E=new E(c,s+"enter",C,t,h),E.target=d,E.relatedTarget=$,y=E),$=y,k&&C)n:{E=k,c=C,s=0;for(d=E;d;d=Jn(d))s++;d=0;for(y=c;y;y=Jn(y))d++;for(;0<s-d;)E=Jn(E),s--;for(;0<d-s;)c=Jn(c),d--;for(;s--;){if(E===c||c!==null&&E===c.alternate)break n;E=Jn(E),c=Jn(c)}E=null}else E=null;k!==null&&Ua(p,v,k,E,!1),C!==null&&$!==null&&Ua(p,$,C,E,!0)}}}e:{if(v=f?rt(f):window,k=v.nodeName&&v.nodeName.toLowerCase(),k==="select"||k==="input"&&v.type==="file")var _=g0;else if(Ra(v))if(js)_=E0;else{_=w0;var z=S0}else(k=v.nodeName)&&k.toLowerCase()==="input"&&(v.type==="checkbox"||v.type==="radio")&&(_=k0);if(_&&(_=_(e,f))){qs(p,_,t,h);break e}z&&z(e,v,f),e==="focusout"&&(z=v._wrapperState)&&z.controlled&&v.type==="number"&&oo(v,"number",v.value)}switch(z=f?rt(f):window,e){case"focusin":if(Ra(z)||z.contentEditable==="true")nt=z,So=f,er=null;break;case"focusout":er=So=nt=null;break;case"mousedown":wo=!0;break;case"contextmenu":case"mouseup":case"dragend":wo=!1,La(p,t,h);break;case"selectionchange":if(P0)break;case"keydown":case"keyup":La(p,t,h)}var N;if(ai)e:{switch(e){case"compositionstart":var T="onCompositionStart";break e;case"compositionend":T="onCompositionEnd";break e;case"compositionupdate":T="onCompositionUpdate";break e}T=void 0}else et?Gs(e,t)&&(T="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(T="onCompositionStart");if(T&&(Zs&&t.locale!=="ko"&&(et||T!=="onCompositionStart"?T==="onCompositionEnd"&&et&&(N=Xs()):(hn=h,ui=("value"in hn)?hn.value:hn.textContent,et=!0)),z=Ol(f,T),0<z.length&&(T=new Pa(T,e,null,t,h),p.push({event:T,listeners:z}),N?T.data=N:(N=Js(t),N!==null&&(T.data=N)))),N=p0?v0(e,t):h0(e,t))f=Ol(f,"onBeforeInput"),0<f.length&&(h=new Pa("onBeforeInput","beforeinput",null,t,h),p.push({event:h,listeners:f}),h.data=N)}sf(p,n)})}function vr(e,n,t){return{instance:e,listener:n,currentTarget:t}}function Ol(e,n){for(var t=n+"Capture",r=[];e!==null;){var l=e,u=l.stateNode;l.tag===5&&u!==null&&(l=u,u=ir(e,t),u!=null&&r.unshift(vr(e,u,l)),u=ir(e,n),u!=null&&r.push(vr(e,u,l))),e=e.return}return r}function Jn(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function Ua(e,n,t,r,l){for(var u=n._reactName,o=[];t!==null&&t!==r;){var i=t,a=i.alternate,f=i.stateNode;if(a!==null&&a===r)break;i.tag===5&&f!==null&&(i=f,l?(a=ir(t,u),a!=null&&o.unshift(vr(t,a,i))):l||(a=ir(t,u),a!=null&&o.push(vr(t,a,i)))),t=t.return}o.length!==0&&e.push({event:n,listeners:o})}function Va(e){return(typeof e==="string"?e:""+e).replace(z0,`
`).replace(T0,"")}function fl(e,n,t){if(n=Va(n),Va(e)!==n&&t)throw Error(S(425))}function Il(){}function Po(e,n){return e==="textarea"||e==="noscript"||typeof n.children==="string"||typeof n.children==="number"||typeof n.dangerouslySetInnerHTML==="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}function D0(e){setTimeout(function(){throw e})}function Hu(e,n){var t=n,r=0;do{var l=t.nextSibling;if(e.removeChild(t),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(r===0){e.removeChild(l),fr(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=l}while(t);fr(n)}function wn(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function Ba(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}function Un(e){var n=e[Xe];if(n)return n;for(var t=e.parentNode;t;){if(n=t[rn]||t[Xe]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=Ba(e);e!==null;){if(t=e[Xe])return t;e=Ba(e)}return n}e=t,t=e.parentNode}return null}function _r(e){return e=e[Xe]||e[rn],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function rt(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(S(33))}function nu(e){return e[hr]||null}function Tn(e){return{current:e}}function A(e){0>lt||(e.current=To[lt],To[lt]=null,lt--)}function B(e,n){lt++,To[lt]=e.current,e.current=n}function yt(e,n){var t=e.type.contextTypes;if(!t)return Nn;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var l={},u;for(u in t)l[u]=n[u];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=l),l}function Ee(e){return e=e.childContextTypes,e!==null&&e!==void 0}function Ul(){A(ke),A(de)}function Qa(e,n,t){if(de.current!==Nn)throw Error(S(168));B(de,n),B(ke,t)}function cf(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!=="function")return t;r=r.getChildContext();for(var l in r)if(!(l in n))throw Error(S(108,Sp(e)||"Unknown",l));return Z({},t,r)}function Vl(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||Nn,Wn=de.current,B(de,e),B(ke,ke.current),!0}function Wa(e,n,t){var r=e.stateNode;if(!r)throw Error(S(169));t?(e=cf(e,n,Wn),r.__reactInternalMemoizedMergedChildContext=e,A(ke),A(de),B(de,e)):A(ke),B(ke,t)}function df(e){je===null?je=[e]:je.push(e)}function O0(e){tu=!0,df(e)}function Rn(){if(!xu&&je!==null){xu=!0;var e=0,n=I;try{var t=je;for(I=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}je=null,tu=!1}catch(l){throw je!==null&&(je=je.slice(e+1)),Us(ni,Rn),l}finally{I=n,xu=!1}}return null}function On(e,n){ut[ot++]=Bl,ut[ot++]=$l,$l=e,Bl=n}function pf(e,n,t){Re[Fe++]=be,Re[Fe++]=en,Re[Fe++]=An,An=e;var r=be;e=en;var l=32-Qe(r)-1;r&=~(1<<l),t+=1;var u=32-Qe(n)+l;if(30<u){var o=l-l%5;u=(r&(1<<o)-1).toString(32),r>>=o,l-=o,be=1<<32-Qe(n)+l|t<<l|r,en=u+e}else be=1<<u|t<<l|r,en=e}function fi(e){e.return!==null&&(On(e,1),pf(e,1,0))}function ci(e){for(;e===$l;)$l=ut[--ot],ut[ot]=null,Bl=ut[--ot],ut[ot]=null;for(;e===An;)An=Re[--Fe],Re[Fe]=null,en=Re[--Fe],Re[Fe]=null,be=Re[--Fe],Re[Fe]=null}function vf(e,n){var t=De(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function Aa(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,Ne=e,Pe=wn(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,Ne=e,Pe=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=An!==null?{id:be,overflow:en}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=De(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,Ne=e,Pe=null,!0):!1;default:return!1}}function Ro(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Fo(e){if(x){var n=Pe;if(n){var t=n;if(!Aa(e,n)){if(Ro(e))throw Error(S(418));n=wn(t.nextSibling);var r=Ne;n&&Aa(e,n)?vf(r,t):(e.flags=e.flags&-4097|2,x=!1,Ne=e)}}else{if(Ro(e))throw Error(S(418));e.flags=e.flags&-4097|2,x=!1,Ne=e}}}function Ha(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Ne=e}function cl(e){if(e!==Ne)return!1;if(!x)return Ha(e),x=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!Po(e.type,e.memoizedProps)),n&&(n=Pe)){if(Ro(e))throw hf(),Error(S(418));for(;n;)vf(e,n),n=wn(n.nextSibling)}if(Ha(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(S(317));e:{e=e.nextSibling;for(n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){Pe=wn(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}Pe=null}}else Pe=Ne?wn(e.stateNode.nextSibling):null;return!0}function hf(){for(var e=Pe;e;)e=wn(e.nextSibling)}function gt(){Pe=Ne=null,x=!1}function di(e){Be===null?Be=[e]:Be.push(e)}function Bt(e,n,t){if(e=t.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(S(309));var r=t.stateNode}if(!r)throw Error(S(147,e));var l=r,u=""+e;if(n!==null&&n.ref!==null&&typeof n.ref==="function"&&n.ref._stringRef===u)return n.ref;return n=function(o){var i=l.refs;o===null?delete i[u]:i[u]=o},n._stringRef=u,n}if(typeof e!=="string")throw Error(S(284));if(!t._owner)throw Error(S(290,e))}return e}function dl(e,n){throw e=Object.prototype.toString.call(n),Error(S(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function xa(e){var n=e._init;return n(e._payload)}function mf(e){function n(c,s){if(e){var d=c.deletions;d===null?(c.deletions=[s],c.flags|=16):d.push(s)}}function t(c,s){if(!e)return null;for(;s!==null;)n(c,s),s=s.sibling;return null}function r(c,s){for(c=new Map;s!==null;)s.key!==null?c.set(s.key,s):c.set(s.index,s),s=s.sibling;return c}function l(c,s){return c=_n(c,s),c.index=0,c.sibling=null,c}function u(c,s,d){if(c.index=d,!e)return c.flags|=1048576,s;if(d=c.alternate,d!==null)return d=d.index,d<s?(c.flags|=2,s):d;return c.flags|=2,s}function o(c){return e&&c.alternate===null&&(c.flags|=2),c}function i(c,s,d,y){if(s===null||s.tag!==6)return s=qu(d,c.mode,y),s.return=c,s;return s=l(s,d),s.return=c,s}function a(c,s,d,y){var _=d.type;if(_===bn)return h(c,s,d.props.children,y,d.key);if(s!==null&&(s.elementType===_||typeof _==="object"&&_!==null&&_.$$typeof===cn&&xa(_)===s.type))return y=l(s,d.props),y.ref=Bt(c,s,d),y.return=c,y;return y=Nl(d.type,d.key,d.props,null,c.mode,y),y.ref=Bt(c,s,d),y.return=c,y}function f(c,s,d,y){if(s===null||s.tag!==4||s.stateNode.containerInfo!==d.containerInfo||s.stateNode.implementation!==d.implementation)return s=ju(d,c.mode,y),s.return=c,s;return s=l(s,d.children||[]),s.return=c,s}function h(c,s,d,y,_){if(s===null||s.tag!==7)return s=Qn(d,c.mode,y,_),s.return=c,s;return s=l(s,d),s.return=c,s}function p(c,s,d){if(typeof s==="string"&&s!==""||typeof s==="number")return s=qu(""+s,c.mode,d),s.return=c,s;if(typeof s==="object"&&s!==null){switch(s.$$typeof){case nl:return d=Nl(s.type,s.key,s.props,null,c.mode,d),d.ref=Bt(c,null,s),d.return=c,d;case jn:return s=ju(s,c.mode,d),s.return=c,s;case cn:var y=s._init;return p(c,y(s._payload),d)}if(Ht(s)||It(s))return s=Qn(s,c.mode,d,null),s.return=c,s;dl(c,s)}return null}function v(c,s,d,y){var _=s!==null?s.key:null;if(typeof d==="string"&&d!==""||typeof d==="number")return _!==null?null:i(c,s,""+d,y);if(typeof d==="object"&&d!==null){switch(d.$$typeof){case nl:return d.key===_?a(c,s,d,y):null;case jn:return d.key===_?f(c,s,d,y):null;case cn:return _=d._init,v(c,s,_(d._payload),y)}if(Ht(d)||It(d))return _!==null?null:h(c,s,d,y,null);dl(c,d)}return null}function k(c,s,d,y,_){if(typeof y==="string"&&y!==""||typeof y==="number")return c=c.get(d)||null,i(s,c,""+y,_);if(typeof y==="object"&&y!==null){switch(y.$$typeof){case nl:return c=c.get(y.key===null?d:y.key)||null,a(s,c,y,_);case jn:return c=c.get(y.key===null?d:y.key)||null,f(s,c,y,_);case cn:var z=y._init;return k(c,s,d,z(y._payload),_)}if(Ht(y)||It(y))return c=c.get(d)||null,h(s,c,y,_,null);dl(s,y)}return null}function C(c,s,d,y){for(var _=null,z=null,N=s,T=s=0,U=null;N!==null&&T<d.length;T++){N.index>T?(U=N,N=null):U=N.sibling;var F=v(c,N,d[T],y);if(F===null){N===null&&(N=U);break}e&&N&&F.alternate===null&&n(c,N),s=u(F,s,T),z===null?_=F:z.sibling=F,z=F,N=U}if(T===d.length)return t(c,N),x&&On(c,T),_;if(N===null){for(;T<d.length;T++)N=p(c,d[T],y),N!==null&&(s=u(N,s,T),z===null?_=N:z.sibling=N,z=N);return x&&On(c,T),_}for(N=r(c,N);T<d.length;T++)U=k(N,c,T,d[T],y),U!==null&&(e&&U.alternate!==null&&N.delete(U.key===null?T:U.key),s=u(U,s,T),z===null?_=U:z.sibling=U,z=U);return e&&N.forEach(function(He){return n(c,He)}),x&&On(c,T),_}function E(c,s,d,y){var _=It(d);if(typeof _!=="function")throw Error(S(150));if(d=_.call(d),d==null)throw Error(S(151));for(var z=_=null,N=s,T=s=0,U=null,F=d.next();N!==null&&!F.done;T++,F=d.next()){N.index>T?(U=N,N=null):U=N.sibling;var He=v(c,N,F.value,y);if(He===null){N===null&&(N=U);break}e&&N&&He.alternate===null&&n(c,N),s=u(He,s,T),z===null?_=He:z.sibling=He,z=He,N=U}if(F.done)return t(c,N),x&&On(c,T),_;if(N===null){for(;!F.done;T++,F=d.next())F=p(c,F.value,y),F!==null&&(s=u(F,s,T),z===null?_=F:z.sibling=F,z=F);return x&&On(c,T),_}for(N=r(c,N);!F.done;T++,F=d.next())F=k(N,c,T,F.value,y),F!==null&&(e&&F.alternate!==null&&N.delete(F.key===null?T:F.key),s=u(F,s,T),z===null?_=F:z.sibling=F,z=F);return e&&N.forEach(function(Hr){return n(c,Hr)}),x&&On(c,T),_}function $(c,s,d,y){if(typeof d==="object"&&d!==null&&d.type===bn&&d.key===null&&(d=d.props.children),typeof d==="object"&&d!==null){switch(d.$$typeof){case nl:e:{for(var _=d.key,z=s;z!==null;){if(z.key===_){if(_=d.type,_===bn){if(z.tag===7){t(c,z.sibling),s=l(z,d.props.children),s.return=c,c=s;break e}}else if(z.elementType===_||typeof _==="object"&&_!==null&&_.$$typeof===cn&&xa(_)===z.type){t(c,z.sibling),s=l(z,d.props),s.ref=Bt(c,z,d),s.return=c,c=s;break e}t(c,z);break}else n(c,z);z=z.sibling}d.type===bn?(s=Qn(d.props.children,c.mode,y,d.key),s.return=c,c=s):(y=Nl(d.type,d.key,d.props,null,c.mode,y),y.ref=Bt(c,s,d),y.return=c,c=y)}return o(c);case jn:e:{for(z=d.key;s!==null;){if(s.key===z)if(s.tag===4&&s.stateNode.containerInfo===d.containerInfo&&s.stateNode.implementation===d.implementation){t(c,s.sibling),s=l(s,d.children||[]),s.return=c,c=s;break e}else{t(c,s);break}else n(c,s);s=s.sibling}s=ju(d,c.mode,y),s.return=c,c=s}return o(c);case cn:return z=d._init,$(c,s,z(d._payload),y)}if(Ht(d))return C(c,s,d,y);if(It(d))return E(c,s,d,y);dl(c,d)}return typeof d==="string"&&d!==""||typeof d==="number"?(d=""+d,s!==null&&s.tag===6?(t(c,s.sibling),s=l(s,d),s.return=c,c=s):(t(c,s),s=qu(d,c.mode,y),s.return=c,c=s),o(c)):t(c,s)}return $}function vi(){pi=it=Wl=null}function hi(e){var n=Ql.current;A(Ql),e._currentValue=n}function Do(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function vt(e,n){Wl=e,pi=it=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&n)!==0&&(we=!0),e.firstContext=null)}function Le(e){var n=e._currentValue;if(pi!==e)if(e={context:e,memoizedValue:n,next:null},it===null){if(Wl===null)throw Error(S(308));it=e,Wl.dependencies={lanes:0,firstContext:e}}else it=it.next=e;return n}function mi(e){Vn===null?Vn=[e]:Vn.push(e)}function gf(e,n,t,r){var l=n.interleaved;return l===null?(t.next=t,mi(n)):(t.next=l.next,l.next=t),n.interleaved=t,ln(e,r)}function ln(e,n){e.lanes|=n;var t=e.alternate;t!==null&&(t.lanes|=n),t=e;for(e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}function yi(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function Sf(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function nn(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function kn(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(M&2)!==0){var l=r.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),r.pending=n,ln(e,t)}return l=r.interleaved,l===null?(n.next=n,mi(r)):(n.next=l.next,l.next=n),r.interleaved=n,ln(e,t)}function wl(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,ti(e,t)}}function Ka(e,n){var{updateQueue:t,alternate:r}=e;if(r!==null&&(r=r.updateQueue,t===r)){var l=null,u=null;if(t=t.firstBaseUpdate,t!==null){do{var o={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};u===null?l=u=o:u=u.next=o,t=t.next}while(t!==null);u===null?l=u=n:u=u.next=n}else l=u=n;t={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:u,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function Al(e,n,t,r){var l=e.updateQueue;dn=!1;var{firstBaseUpdate:u,lastBaseUpdate:o}=l,i=l.shared.pending;if(i!==null){l.shared.pending=null;var a=i,f=a.next;a.next=null,o===null?u=f:o.next=f,o=a;var h=e.alternate;h!==null&&(h=h.updateQueue,i=h.lastBaseUpdate,i!==o&&(i===null?h.firstBaseUpdate=f:i.next=f,h.lastBaseUpdate=a))}if(u!==null){var p=l.baseState;o=0,h=f=a=null,i=u;do{var{lane:v,eventTime:k}=i;if((r&v)===v){h!==null&&(h=h.next={eventTime:k,lane:0,tag:i.tag,payload:i.payload,callback:i.callback,next:null});e:{var C=e,E=i;switch(v=n,k=t,E.tag){case 1:if(C=E.payload,typeof C==="function"){p=C.call(k,p,v);break e}p=C;break e;case 3:C.flags=C.flags&-65537|128;case 0:if(C=E.payload,v=typeof C==="function"?C.call(k,p,v):C,v===null||v===void 0)break e;p=Z({},p,v);break e;case 2:dn=!0}}i.callback!==null&&i.lane!==0&&(e.flags|=64,v=l.effects,v===null?l.effects=[i]:v.push(i))}else k={eventTime:k,lane:v,tag:i.tag,payload:i.payload,callback:i.callback,next:null},h===null?(f=h=k,a=p):h=h.next=k,o|=v;if(i=i.next,i===null)if(i=l.shared.pending,i===null)break;else v=i,i=v.next,v.next=null,l.lastBaseUpdate=v,l.shared.pending=null}while(1);if(h===null&&(a=p),l.baseState=a,l.firstBaseUpdate=f,l.lastBaseUpdate=h,n=l.shared.interleaved,n!==null){l=n;do o|=l.lane,l=l.next;while(l!==n)}else u===null&&(l.shared.lanes=0);xn|=o,e.lanes=o,e.memoizedState=p}}function Ya(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],l=r.callback;if(l!==null){if(r.callback=null,r=t,typeof l!=="function")throw Error(S(191,l));l.call(r)}}}function $n(e){if(e===Pr)throw Error(S(174));return e}function gi(e,n){switch(B(yr,n),B(mr,e),B(Ge,Pr),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:ao(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=ao(n,e)}A(Ge),B(Ge,n)}function wt(){A(Ge),A(mr),A(yr)}function wf(e){$n(yr.current);var n=$n(Ge.current),t=ao(n,e.type);n!==t&&(B(mr,e),B(Ge,t))}function Si(e){mr.current===e&&(A(Ge),A(mr))}function Hl(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}function wi(){for(var e=0;e<Ku.length;e++)Ku[e]._workInProgressVersionPrimary=null;Ku.length=0}function se(){throw Error(S(321))}function ki(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!Ae(e[t],n[t]))return!1;return!0}function Ei(e,n,t,r,l,u){if(Hn=u,X=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,kl.current=e===null||e.memoizedState===null?Q0:W0,e=t(r,l),nr){u=0;do{if(nr=!1,gr=0,25<=u)throw Error(S(301));u+=1,te=ee=null,n.updateQueue=null,kl.current=A0,e=t(r,l)}while(nr)}if(kl.current=Kl,n=ee!==null&&ee.next!==null,Hn=0,te=ee=X=null,xl=!1,n)throw Error(S(300));return e}function Ci(){var e=gr!==0;return gr=0,e}function Ye(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return te===null?X.memoizedState=te=e:te=te.next=e,te}function Oe(){if(ee===null){var e=X.alternate;e=e!==null?e.memoizedState:null}else e=ee.next;var n=te===null?X.memoizedState:te.next;if(n!==null)te=n,ee=e;else{if(e===null)throw Error(S(310));ee=e,e={memoizedState:ee.memoizedState,baseState:ee.baseState,baseQueue:ee.baseQueue,queue:ee.queue,next:null},te===null?X.memoizedState=te=e:te=te.next=e}return te}function Sr(e,n){return typeof n==="function"?n(e):n}function Xu(e){var n=Oe(),t=n.queue;if(t===null)throw Error(S(311));t.lastRenderedReducer=e;var r=ee,l=r.baseQueue,u=t.pending;if(u!==null){if(l!==null){var o=l.next;l.next=u.next,u.next=o}r.baseQueue=l=u,t.pending=null}if(l!==null){u=l.next,r=r.baseState;var i=o=null,a=null,f=u;do{var h=f.lane;if((Hn&h)===h)a!==null&&(a=a.next={lane:0,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null}),r=f.hasEagerState?f.eagerState:e(r,f.action);else{var p={lane:h,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null};a===null?(i=a=p,o=r):a=a.next=p,X.lanes|=h,xn|=h}f=f.next}while(f!==null&&f!==u);a===null?o=r:a.next=i,Ae(r,n.memoizedState)||(we=!0),n.memoizedState=r,n.baseState=o,n.baseQueue=a,t.lastRenderedState=r}if(e=t.interleaved,e!==null){l=e;do u=l.lane,X.lanes|=u,xn|=u,l=l.next;while(l!==e)}else l===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function Zu(e){var n=Oe(),t=n.queue;if(t===null)throw Error(S(311));t.lastRenderedReducer=e;var{dispatch:r,pending:l}=t,u=n.memoizedState;if(l!==null){t.pending=null;var o=l=l.next;do u=e(u,o.action),o=o.next;while(o!==l);Ae(u,n.memoizedState)||(we=!0),n.memoizedState=u,n.baseQueue===null&&(n.baseState=u),t.lastRenderedState=u}return[u,r]}function kf(){}function Ef(e,n){var t=X,r=Oe(),l=n(),u=!Ae(r.memoizedState,l);if(u&&(r.memoizedState=l,we=!0),r=r.queue,_i(Pf.bind(null,t,r,e),[e]),r.getSnapshot!==n||u||te!==null&&te.memoizedState.tag&1){if(t.flags|=2048,wr(9,_f.bind(null,t,r,l,n),void 0,null),re===null)throw Error(S(349));(Hn&30)!==0||Cf(t,n,l)}return l}function Cf(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=X.updateQueue,n===null?(n={lastEffect:null,stores:null},X.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function _f(e,n,t,r){n.value=t,n.getSnapshot=r,Nf(n)&&zf(e)}function Pf(e,n,t){return t(function(){Nf(n)&&zf(e)})}function Nf(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!Ae(e,t)}catch(r){return!0}}function zf(e){var n=ln(e,1);n!==null&&We(n,e,1,-1)}function Xa(e){var n=Ye();return typeof e==="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Sr,lastRenderedState:e},n.queue=e,e=e.dispatch=B0.bind(null,X,e),[n.memoizedState,e]}function wr(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=X.updateQueue,n===null?(n={lastEffect:null,stores:null},X.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function Tf(){return Oe().memoizedState}function El(e,n,t,r){var l=Ye();X.flags|=e,l.memoizedState=wr(1|n,t,void 0,r===void 0?null:r)}function ru(e,n,t,r){var l=Oe();r=r===void 0?null:r;var u=void 0;if(ee!==null){var o=ee.memoizedState;if(u=o.destroy,r!==null&&ki(r,o.deps)){l.memoizedState=wr(n,t,u,r);return}}X.flags|=e,l.memoizedState=wr(1|n,t,u,r)}function Za(e,n){return El(8390656,8,e,n)}function _i(e,n){return ru(2048,8,e,n)}function Rf(e,n){return ru(4,2,e,n)}function Ff(e,n){return ru(4,4,e,n)}function Df(e,n){if(typeof n==="function")return e=e(),n(e),function(){n(null)};if(n!==null&&n!==void 0)return e=e(),n.current=e,function(){n.current=null}}function Mf(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,ru(4,4,Df.bind(null,n,e),t)}function Pi(){}function Lf(e,n){var t=Oe();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&ki(n,r[1]))return r[0];return t.memoizedState=[e,n],e}function Of(e,n){var t=Oe();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&ki(n,r[1]))return r[0];return e=e(),t.memoizedState=[e,n],e}function If(e,n,t){if((Hn&21)===0)return e.baseState&&(e.baseState=!1,we=!0),e.memoizedState=t;return Ae(t,n)||(t=Bs(),X.lanes|=t,xn|=t,e.baseState=!0),n}function V0(e,n){var t=I;I=t!==0&&4>t?t:4,e(!0);var r=Yu.transition;Yu.transition={};try{e(!1),n()}finally{I=t,Yu.transition=r}}function Uf(){return Oe().memoizedState}function $0(e,n,t){var r=Cn(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},Vf(e))$f(n,t);else if(t=gf(e,n,t,r),t!==null){var l=he();We(t,e,r,l),Bf(t,n,r)}}function B0(e,n,t){var r=Cn(e),l={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(Vf(e))$f(n,l);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=n.lastRenderedReducer,u!==null))try{var o=n.lastRenderedState,i=u(o,t);if(l.hasEagerState=!0,l.eagerState=i,Ae(i,o)){var a=n.interleaved;a===null?(l.next=l,mi(n)):(l.next=a.next,a.next=l),n.interleaved=l;return}}catch(f){}finally{}t=gf(e,n,l,r),t!==null&&(l=he(),We(t,e,r,l),Bf(t,n,r))}}function Vf(e){var n=e.alternate;return e===X||n!==null&&n===X}function $f(e,n){nr=xl=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function Bf(e,n,t){if((t&4194240)!==0){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,ti(e,t)}}function Ve(e,n){if(e&&e.defaultProps){n=Z({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function Mo(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t===null||t===void 0?n:Z({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}function Ga(e,n,t,r,l,u,o){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,u,o):n.prototype&&n.prototype.isPureReactComponent?!dr(t,r)||!dr(l,u):!0}function Qf(e,n,t){var r=!1,l=Nn,u=n.contextType;return typeof u==="object"&&u!==null?u=Le(u):(l=Ee(n)?Wn:de.current,r=n.contextTypes,u=(r=r!==null&&r!==void 0)?yt(e,l):Nn),n=new n(t,u),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=lu,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=u),n}function Ja(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps==="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps==="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&lu.enqueueReplaceState(n,n.state,null)}function Lo(e,n,t,r){var l=e.stateNode;l.props=t,l.state=e.memoizedState,l.refs={},yi(e);var u=n.contextType;typeof u==="object"&&u!==null?l.context=Le(u):(u=Ee(n)?Wn:de.current,l.context=yt(e,u)),l.state=e.memoizedState,u=n.getDerivedStateFromProps,typeof u==="function"&&(Mo(e,n,u,t),l.state=e.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(n=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),n!==l.state&&lu.enqueueReplaceState(l,l.state,null),Al(e,t,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function kt(e,n){try{var t="",r=n;do t+=gp(r),r=r.return;while(r);var l=t}catch(u){l=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:n,stack:l,digest:null}}function Gu(e,n,t){return{value:e,source:null,stack:t!=null?t:null,digest:n!=null?n:null}}function Oo(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}function Wf(e,n,t){t=nn(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){Xl||(Xl=!0,xo=r),Oo(e,n)},t}function Af(e,n,t){t=nn(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=n.value;t.payload=function(){return r(l)},t.callback=function(){Oo(e,n)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch==="function"&&(t.callback=function(){Oo(e,n),typeof r!=="function"&&(En===null?En=new Set([this]):En.add(this));var o=n.stack;this.componentDidCatch(n.value,{componentStack:o!==null?o:""})}),t}function qa(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new H0;var l=new Set;r.set(n,l)}else l=r.get(n),l===void 0&&(l=new Set,r.set(n,l));l.has(t)||(l.add(t),e=rv.bind(null,e,n,t),n.then(e,e))}function ja(e){do{var n;if(n=e.tag===13)n=e.memoizedState,n=n!==null?n.dehydrated!==null?!0:!1:!0;if(n)return e;e=e.return}while(e!==null);return null}function ba(e,n,t,r,l){if((e.mode&1)===0)return e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=nn(-1,1),n.tag=2,kn(t,n,1))),t.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function ve(e,n,t,r){n.child=e===null?yf(n,null,t,r):St(n,e.child,t,r)}function es(e,n,t,r,l){t=t.render;var u=n.ref;if(vt(n,l),r=Ei(e,n,t,r,u,l),t=Ci(),e!==null&&!we)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,un(e,n,l);return x&&t&&fi(n),n.flags|=1,ve(e,n,r,l),n.child}function ns(e,n,t,r,l){if(e===null){var u=t.type;if(typeof u==="function"&&!Li(u)&&u.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0)return n.tag=15,n.type=u,Hf(e,n,u,r,l);return e=Nl(t.type,null,r,n,n.mode,l),e.ref=n.ref,e.return=n,n.child=e}if(u=e.child,(e.lanes&l)===0){var o=u.memoizedProps;if(t=t.compare,t=t!==null?t:dr,t(o,r)&&e.ref===n.ref)return un(e,n,l)}return n.flags|=1,e=_n(u,r),e.ref=n.ref,e.return=n,n.child=e}function Hf(e,n,t,r,l){if(e!==null){var u=e.memoizedProps;if(dr(u,r)&&e.ref===n.ref)if(we=!1,n.pendingProps=r=u,(e.lanes&l)!==0)(e.flags&131072)!==0&&(we=!0);else return n.lanes=e.lanes,un(e,n,l)}return Io(e,n,t,r,l)}function xf(e,n,t){var r=n.pendingProps,l=r.children,u=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((n.mode&1)===0)n.memoizedState={baseLanes:0,cachePool:null,transitions:null},B(st,_e),_e|=t;else{if((t&1073741824)===0)return e=u!==null?u.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,B(st,_e),_e|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=u!==null?u.baseLanes:t,B(st,_e),_e|=r}else u!==null?(r=u.baseLanes|t,n.memoizedState=null):r=t,B(st,_e),_e|=r;return ve(e,n,l,t),n.child}function Kf(e,n){var t=n.ref;if(e===null&&t!==null||e!==null&&e.ref!==t)n.flags|=512,n.flags|=2097152}function Io(e,n,t,r,l){var u=Ee(t)?Wn:de.current;if(u=yt(n,u),vt(n,l),t=Ei(e,n,t,r,u,l),r=Ci(),e!==null&&!we)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,un(e,n,l);return x&&r&&fi(n),n.flags|=1,ve(e,n,t,l),n.child}function ts(e,n,t,r,l){if(Ee(t)){var u=!0;Vl(n)}else u=!1;if(vt(n,l),n.stateNode===null)Cl(e,n),Qf(n,t,r),Lo(n,t,r,l),r=!0;else if(e===null){var{stateNode:o,memoizedProps:i}=n;o.props=i;var a=o.context,f=t.contextType;typeof f==="object"&&f!==null?f=Le(f):(f=Ee(t)?Wn:de.current,f=yt(n,f));var h=t.getDerivedStateFromProps,p=typeof h==="function"||typeof o.getSnapshotBeforeUpdate==="function";p||typeof o.UNSAFE_componentWillReceiveProps!=="function"&&typeof o.componentWillReceiveProps!=="function"||(i!==r||a!==f)&&Ja(n,o,r,f),dn=!1;var v=n.memoizedState;o.state=v,Al(n,r,o,l),a=n.memoizedState,i!==r||v!==a||ke.current||dn?(typeof h==="function"&&(Mo(n,t,h,r),a=n.memoizedState),(i=dn||Ga(n,t,i,r,v,a,f))?(p||typeof o.UNSAFE_componentWillMount!=="function"&&typeof o.componentWillMount!=="function"||(typeof o.componentWillMount==="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount==="function"&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount==="function"&&(n.flags|=4194308)):(typeof o.componentDidMount==="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=a),o.props=r,o.state=a,o.context=f,r=i):(typeof o.componentDidMount==="function"&&(n.flags|=4194308),r=!1)}else{o=n.stateNode,Sf(e,n),i=n.memoizedProps,f=n.type===n.elementType?i:Ve(n.type,i),o.props=f,p=n.pendingProps,v=o.context,a=t.contextType,typeof a==="object"&&a!==null?a=Le(a):(a=Ee(t)?Wn:de.current,a=yt(n,a));var k=t.getDerivedStateFromProps;(h=typeof k==="function"||typeof o.getSnapshotBeforeUpdate==="function")||typeof o.UNSAFE_componentWillReceiveProps!=="function"&&typeof o.componentWillReceiveProps!=="function"||(i!==p||v!==a)&&Ja(n,o,r,a),dn=!1,v=n.memoizedState,o.state=v,Al(n,r,o,l);var C=n.memoizedState;i!==p||v!==C||ke.current||dn?(typeof k==="function"&&(Mo(n,t,k,r),C=n.memoizedState),(f=dn||Ga(n,t,f,r,v,C,a)||!1)?(h||typeof o.UNSAFE_componentWillUpdate!=="function"&&typeof o.componentWillUpdate!=="function"||(typeof o.componentWillUpdate==="function"&&o.componentWillUpdate(r,C,a),typeof o.UNSAFE_componentWillUpdate==="function"&&o.UNSAFE_componentWillUpdate(r,C,a)),typeof o.componentDidUpdate==="function"&&(n.flags|=4),typeof o.getSnapshotBeforeUpdate==="function"&&(n.flags|=1024)):(typeof o.componentDidUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(n.flags|=4),typeof o.getSnapshotBeforeUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=C),o.props=r,o.state=C,o.context=a,r=f):(typeof o.componentDidUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(n.flags|=4),typeof o.getSnapshotBeforeUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(n.flags|=1024),r=!1)}return Uo(e,n,t,r,u,l)}function Uo(e,n,t,r,l,u){Kf(e,n);var o=(n.flags&128)!==0;if(!r&&!o)return l&&Wa(n,t,!1),un(e,n,u);r=n.stateNode,x0.current=n;var i=o&&typeof t.getDerivedStateFromError!=="function"?null:r.render();return n.flags|=1,e!==null&&o?(n.child=St(n,e.child,null,u),n.child=St(n,null,i,u)):ve(e,n,i,u),n.memoizedState=r.state,l&&Wa(n,t,!0),n.child}function Yf(e){var n=e.stateNode;n.pendingContext?Qa(e,n.pendingContext,n.pendingContext!==n.context):n.context&&Qa(e,n.context,!1),gi(e,n.containerInfo)}function rs(e,n,t,r,l){return gt(),di(l),n.flags|=256,ve(e,n,t,r),n.child}function $o(e){return{baseLanes:e,cachePool:null,transitions:null}}function Xf(e,n,t){var r=n.pendingProps,l=Y.current,u=!1,o=(n.flags&128)!==0,i;if((i=o)||(i=e!==null&&e.memoizedState===null?!1:(l&2)!==0),i)u=!0,n.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(B(Y,l&1),e===null){if(Fo(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(n.mode&1)===0?n.lanes=1:e.data==="$!"?n.lanes=8:n.lanes=1073741824,null;return o=r.children,e=r.fallback,u?(r=n.mode,u=n.child,o={mode:"hidden",children:o},(r&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=o):u=iu(o,r,0,null),e=Qn(e,r,t,null),u.return=n,e.return=n,u.sibling=e,n.child=u,n.child.memoizedState=$o(t),n.memoizedState=Vo,e):Ni(n,o)}if(l=e.memoizedState,l!==null&&(i=l.dehydrated,i!==null))return K0(e,n,o,r,i,l,t);if(u){u=r.fallback,o=n.mode,l=e.child,i=l.sibling;var a={mode:"hidden",children:r.children};return(o&1)===0&&n.child!==l?(r=n.child,r.childLanes=0,r.pendingProps=a,n.deletions=null):(r=_n(l,a),r.subtreeFlags=l.subtreeFlags&14680064),i!==null?u=_n(i,u):(u=Qn(u,o,t,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,r=u,u=n.child,o=e.child.memoizedState,o=o===null?$o(t):{baseLanes:o.baseLanes|t,cachePool:null,transitions:o.transitions},u.memoizedState=o,u.childLanes=e.childLanes&~t,n.memoizedState=Vo,r}return u=e.child,e=u.sibling,r=_n(u,{mode:"visible",children:r.children}),(n.mode&1)===0&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function Ni(e,n){return n=iu({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function pl(e,n,t,r){return r!==null&&di(r),St(n,e.child,null,t),e=Ni(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function K0(e,n,t,r,l,u,o){if(t){if(n.flags&256)return n.flags&=-257,r=Gu(Error(S(422))),pl(e,n,o,r);if(n.memoizedState!==null)return n.child=e.child,n.flags|=128,null;return u=r.fallback,l=n.mode,r=iu({mode:"visible",children:r.children},l,0,null),u=Qn(u,l,o,null),u.flags|=2,r.return=n,u.return=n,r.sibling=u,n.child=r,(n.mode&1)!==0&&St(n,e.child,null,o),n.child.memoizedState=$o(o),n.memoizedState=Vo,u}if((n.mode&1)===0)return pl(e,n,o,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var i=r.dgst;return r=i,u=Error(S(419)),r=Gu(u,r,void 0),pl(e,n,o,r)}if(i=(o&e.childLanes)!==0,we||i){if(r=re,r!==null){switch(o&-o){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|o))!==0?0:l,l!==0&&l!==u.retryLane&&(u.retryLane=l,ln(e,l),We(r,e,l,-1))}return Mi(),r=Gu(Error(S(421))),pl(e,n,o,r)}if(l.data==="$?")return n.flags|=128,n.child=e.child,n=lv.bind(null,e),l._reactRetry=n,null;return e=u.treeContext,Pe=wn(l.nextSibling),Ne=n,x=!0,Be=null,e!==null&&(Re[Fe++]=be,Re[Fe++]=en,Re[Fe++]=An,be=e.id,en=e.overflow,An=n),n=Ni(n,r.children),n.flags|=4096,n}function ls(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),Do(e.return,n,t)}function Ju(e,n,t,r,l){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:l}:(u.isBackwards=n,u.rendering=null,u.renderingStartTime=0,u.last=r,u.tail=t,u.tailMode=l)}function Zf(e,n,t){var r=n.pendingProps,l=r.revealOrder,u=r.tail;if(ve(e,n,r.children,t),r=Y.current,(r&2)!==0)r=r&1|2,n.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&ls(e,t,n);else if(e.tag===19)ls(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(B(Y,r),(n.mode&1)===0)n.memoizedState=null;else switch(l){case"forwards":t=n.child;for(l=null;t!==null;)e=t.alternate,e!==null&&Hl(e)===null&&(l=t),t=t.sibling;t=l,t===null?(l=n.child,n.child=null):(l=t.sibling,t.sibling=null),Ju(n,!1,l,t,u);break;case"backwards":t=null,l=n.child;for(n.child=null;l!==null;){if(e=l.alternate,e!==null&&Hl(e)===null){n.child=l;break}e=l.sibling,l.sibling=t,t=l,l=e}Ju(n,!0,t,null,u);break;case"together":Ju(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function Cl(e,n){(n.mode&1)===0&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function un(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),xn|=n.lanes,(t&n.childLanes)===0)return null;if(e!==null&&n.child!==e.child)throw Error(S(153));if(n.child!==null){e=n.child,t=_n(e,e.pendingProps),n.child=t;for(t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=_n(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function Y0(e,n,t){switch(n.tag){case 3:Yf(n),gt();break;case 5:wf(n);break;case 1:Ee(n.type)&&Vl(n);break;case 4:gi(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,l=n.memoizedProps.value;B(Ql,r._currentValue),r._currentValue=l;break;case 13:if(r=n.memoizedState,r!==null){if(r.dehydrated!==null)return B(Y,Y.current&1),n.flags|=128,null;if((t&n.child.childLanes)!==0)return Xf(e,n,t);return B(Y,Y.current&1),e=un(e,n,t),e!==null?e.sibling:null}B(Y,Y.current&1);break;case 19:if(r=(t&n.childLanes)!==0,(e.flags&128)!==0){if(r)return Zf(e,n,t);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),B(Y,Y.current),r)break;else return null;case 22:case 23:return n.lanes=0,xf(e,n,t)}return un(e,n,t)}function Qt(e,n){if(!x)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function fe(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function X0(e,n,t){var r=n.pendingProps;switch(ci(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return fe(n),null;case 1:return Ee(n.type)&&Ul(),fe(n),null;case 3:if(r=n.stateNode,wt(),A(ke),A(de),wi(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)cl(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,Be!==null&&(Xo(Be),Be=null));return Bo(e,n),fe(n),null;case 5:Si(n);var l=$n(yr.current);if(t=n.type,e!==null&&n.stateNode!=null)Jf(e,n,t,r,l),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(S(166));return fe(n),null}if(e=$n(Ge.current),cl(n)){r=n.stateNode,t=n.type;var u=n.memoizedProps;switch(r[Xe]=n,r[hr]=u,e=(n.mode&1)!==0,t){case"dialog":W("cancel",r),W("close",r);break;case"iframe":case"object":case"embed":W("load",r);break;case"video":case"audio":for(l=0;l<Gt.length;l++)W(Gt[l],r);break;case"source":W("error",r);break;case"img":case"image":case"link":W("error",r),W("load",r);break;case"details":W("toggle",r);break;case"input":va(r,u),W("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!u.multiple},W("invalid",r);break;case"textarea":ma(r,u),W("invalid",r)}so(t,u),l=null;for(var o in u)if(u.hasOwnProperty(o)){var i=u[o];o==="children"?typeof i==="string"?r.textContent!==i&&(u.suppressHydrationWarning!==!0&&fl(r.textContent,i,e),l=["children",i]):typeof i==="number"&&r.textContent!==""+i&&(u.suppressHydrationWarning!==!0&&fl(r.textContent,i,e),l=["children",""+i]):ur.hasOwnProperty(o)&&i!=null&&o==="onScroll"&&W("scroll",r)}switch(t){case"input":tl(r),ha(r,u,!0);break;case"textarea":tl(r),ya(r);break;case"select":case"option":break;default:typeof u.onClick==="function"&&(r.onclick=Il)}r=l,n.updateQueue=r,r!==null&&(n.flags|=4)}else{o=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=_s(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=o.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=o.createElement(t,{is:r.is}):(e=o.createElement(t),t==="select"&&(o=e,r.multiple?o.multiple=!0:r.size&&(o.size=r.size))):e=o.createElementNS(e,t),e[Xe]=n,e[hr]=r,Gf(e,n,!1,!1),n.stateNode=e;e:{switch(o=fo(t,r),t){case"dialog":W("cancel",e),W("close",e),l=r;break;case"iframe":case"object":case"embed":W("load",e),l=r;break;case"video":case"audio":for(l=0;l<Gt.length;l++)W(Gt[l],e);l=r;break;case"source":W("error",e),l=r;break;case"img":case"image":case"link":W("error",e),W("load",e),l=r;break;case"details":W("toggle",e),l=r;break;case"input":va(e,r),l=lo(e,r),W("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=Z({},r,{value:void 0}),W("invalid",e);break;case"textarea":ma(e,r),l=io(e,r),W("invalid",e);break;default:l=r}so(t,l),i=l;for(u in i)if(i.hasOwnProperty(u)){var a=i[u];u==="style"?zs(e,a):u==="dangerouslySetInnerHTML"?(a=a?a.__html:void 0,a!=null&&Ps(e,a)):u==="children"?typeof a==="string"?(t!=="textarea"||a!=="")&&or(e,a):typeof a==="number"&&or(e,""+a):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(ur.hasOwnProperty(u)?a!=null&&u==="onScroll"&&W("scroll",e):a!=null&&Jo(e,u,a,o))}switch(t){case"input":tl(e),ha(e,r,!1);break;case"textarea":tl(e),ya(e);break;case"option":r.value!=null&&e.setAttribute("value",""+Pn(r.value));break;case"select":e.multiple=!!r.multiple,u=r.value,u!=null?ft(e,!!r.multiple,u,!1):r.defaultValue!=null&&ft(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=Il)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return fe(n),null;case 6:if(e&&n.stateNode!=null)qf(e,n,e.memoizedProps,r);else{if(typeof r!=="string"&&n.stateNode===null)throw Error(S(166));if(t=$n(yr.current),$n(Ge.current),cl(n)){if(r=n.stateNode,t=n.memoizedProps,r[Xe]=n,u=r.nodeValue!==t){if(e=Ne,e!==null)switch(e.tag){case 3:fl(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&fl(r.nodeValue,t,(e.mode&1)!==0)}}u&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[Xe]=n,n.stateNode=r}return fe(n),null;case 13:if(A(Y),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(x&&Pe!==null&&(n.mode&1)!==0&&(n.flags&128)===0)hf(),gt(),n.flags|=98560,u=!1;else if(u=cl(n),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(S(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(S(317));u[Xe]=n}else gt(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;fe(n),u=!1}else Be!==null&&(Xo(Be),Be=null),u=!0;if(!u)return n.flags&65536?n:null}if((n.flags&128)!==0)return n.lanes=t,n;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,(n.mode&1)!==0&&(e===null||(Y.current&1)!==0?ne===0&&(ne=3):Mi())),n.updateQueue!==null&&(n.flags|=4),fe(n),null;case 4:return wt(),Bo(e,n),e===null&&pr(n.stateNode.containerInfo),fe(n),null;case 10:return hi(n.type._context),fe(n),null;case 17:return Ee(n.type)&&Ul(),fe(n),null;case 19:if(A(Y),u=n.memoizedState,u===null)return fe(n),null;if(r=(n.flags&128)!==0,o=u.rendering,o===null)if(r)Qt(u,!1);else{if(ne!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(o=Hl(e),o!==null){n.flags|=128,Qt(u,!1),r=o.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t;for(t=n.child;t!==null;)u=t,e=r,u.flags&=14680066,o=u.alternate,o===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=o.childLanes,u.lanes=o.lanes,u.child=o.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=o.memoizedProps,u.memoizedState=o.memoizedState,u.updateQueue=o.updateQueue,u.type=o.type,e=o.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return B(Y,Y.current&1|2),n.child}e=e.sibling}u.tail!==null&&j()>Et&&(n.flags|=128,r=!0,Qt(u,!1),n.lanes=4194304)}else{if(!r)if(e=Hl(o),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),Qt(u,!0),u.tail===null&&u.tailMode==="hidden"&&!o.alternate&&!x)return fe(n),null}else 2*j()-u.renderingStartTime>Et&&t!==1073741824&&(n.flags|=128,r=!0,Qt(u,!1),n.lanes=4194304);u.isBackwards?(o.sibling=n.child,n.child=o):(t=u.last,t!==null?t.sibling=o:n.child=o,u.last=o)}if(u.tail!==null)return n=u.tail,u.rendering=n,u.tail=n.sibling,u.renderingStartTime=j(),n.sibling=null,t=Y.current,B(Y,r?t&1|2:t&1),n;return fe(n),null;case 22:case 23:return Di(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&(n.mode&1)!==0?(_e&1073741824)!==0&&(fe(n),n.subtreeFlags&6&&(n.flags|=8192)):fe(n),null;case 24:return null;case 25:return null}throw Error(S(156,n.tag))}function Z0(e,n){switch(ci(n),n.tag){case 1:return Ee(n.type)&&Ul(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return wt(),A(ke),A(de),wi(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 5:return Si(n),null;case 13:if(A(Y),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(S(340));gt()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return A(Y),null;case 4:return wt(),null;case 10:return hi(n.type._context),null;case 22:case 23:return Di(),null;case 24:return null;default:return null}}function at(e,n){var t=e.ref;if(t!==null)if(typeof t==="function")try{t(null)}catch(r){J(e,n,r)}else t.current=null}function Qo(e,n,t){try{t()}catch(r){J(e,n,r)}}function J0(e,n){if(Co=Ml,e=nf(),si(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var{anchorOffset:l,focusNode:u}=r;r=r.focusOffset;try{t.nodeType,u.nodeType}catch(y){t=null;break e}var o=0,i=-1,a=-1,f=0,h=0,p=e,v=null;n:for(;;){for(var k;;){if(p!==t||l!==0&&p.nodeType!==3||(i=o+l),p!==u||r!==0&&p.nodeType!==3||(a=o+r),p.nodeType===3&&(o+=p.nodeValue.length),(k=p.firstChild)===null)break;v=p,p=k}for(;;){if(p===e)break n;if(v===t&&++f===l&&(i=o),v===u&&++h===r&&(a=o),(k=p.nextSibling)!==null)break;p=v,v=p.parentNode}p=k}t=i===-1||a===-1?null:{start:i,end:a}}else t=null}t=t||{start:0,end:0}}else t=null;_o={focusedElem:e,selectionRange:t},Ml=!1;for(P=n;P!==null;)if(n=P,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,P=e;else for(;P!==null;){n=P;try{var C=n.alternate;if((n.flags&1024)!==0)switch(n.tag){case 0:case 11:case 15:break;case 1:if(C!==null){var{memoizedProps:E,memoizedState:$}=C,c=n.stateNode,s=c.getSnapshotBeforeUpdate(n.elementType===n.type?E:Ve(n.type,E),$);c.__reactInternalSnapshotBeforeUpdate=s}break;case 3:var d=n.stateNode.containerInfo;d.nodeType===1?d.textContent="":d.nodeType===9&&d.documentElement&&d.removeChild(d.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(S(163))}}catch(y){J(n,n.return,y)}if(e=n.sibling,e!==null){e.return=n.return,P=e;break}P=n.return}return C=us,us=!1,C}function tr(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var u=l.destroy;l.destroy=void 0,u!==void 0&&Qo(n,t,u)}l=l.next}while(l!==r)}}function uu(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function Wo(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n==="function"?n(e):n.current=e}}function jf(e){var n=e.alternate;n!==null&&(e.alternate=null,jf(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[Xe],delete n[hr],delete n[zo],delete n[M0],delete n[L0])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function bf(e){return e.tag===5||e.tag===3||e.tag===4}function os(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||bf(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Ao(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!==null&&t!==void 0||n.onclick!==null||(n.onclick=Il));else if(r!==4&&(e=e.child,e!==null))for(Ao(e,n,t),e=e.sibling;e!==null;)Ao(e,n,t),e=e.sibling}function Ho(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(Ho(e,n,t),e=e.sibling;e!==null;)Ho(e,n,t),e=e.sibling}function fn(e,n,t){for(t=t.child;t!==null;)ec(e,n,t),t=t.sibling}function ec(e,n,t){if(Ze&&typeof Ze.onCommitFiberUnmount==="function")try{Ze.onCommitFiberUnmount(ql,t)}catch(i){}switch(t.tag){case 5:ce||at(t,n);case 6:var r=ue,l=$e;ue=null,fn(e,n,t),ue=r,$e=l,ue!==null&&($e?(e=ue,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):ue.removeChild(t.stateNode));break;case 18:ue!==null&&($e?(e=ue,t=t.stateNode,e.nodeType===8?Hu(e.parentNode,t):e.nodeType===1&&Hu(e,t),fr(e)):Hu(ue,t.stateNode));break;case 4:r=ue,l=$e,ue=t.stateNode.containerInfo,$e=!0,fn(e,n,t),ue=r,$e=l;break;case 0:case 11:case 14:case 15:if(!ce&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var u=l,o=u.destroy;u=u.tag,o!==void 0&&((u&2)!==0?Qo(t,n,o):(u&4)!==0&&Qo(t,n,o)),l=l.next}while(l!==r)}fn(e,n,t);break;case 1:if(!ce&&(at(t,n),r=t.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(i){J(t,n,i)}fn(e,n,t);break;case 21:fn(e,n,t);break;case 22:t.mode&1?(ce=(r=ce)||t.memoizedState!==null,fn(e,n,t),ce=r):fn(e,n,t);break;default:fn(e,n,t)}}function is(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new G0),n.forEach(function(r){var l=uv.bind(null,e,r);t.has(r)||(t.add(r),r.then(l,l))})}}function Ue(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var l=t[r];try{var u=e,o=n,i=o;e:for(;i!==null;){switch(i.tag){case 5:ue=i.stateNode,$e=!1;break e;case 3:ue=i.stateNode.containerInfo,$e=!0;break e;case 4:ue=i.stateNode.containerInfo,$e=!0;break e}i=i.return}if(ue===null)throw Error(S(160));ec(u,o,l),ue=null,$e=!1;var a=l.alternate;a!==null&&(a.return=null),l.return=null}catch(f){J(l,n,f)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)nc(n,e),n=n.sibling}function nc(e,n){var{alternate:t,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(Ue(n,e),Ke(e),r&4){try{tr(3,e,e.return),uu(3,e)}catch(E){J(e,e.return,E)}try{tr(5,e,e.return)}catch(E){J(e,e.return,E)}}break;case 1:Ue(n,e),Ke(e),r&512&&t!==null&&at(t,t.return);break;case 5:if(Ue(n,e),Ke(e),r&512&&t!==null&&at(t,t.return),e.flags&32){var l=e.stateNode;try{or(l,"")}catch(E){J(e,e.return,E)}}if(r&4&&(l=e.stateNode,l!=null)){var u=e.memoizedProps,o=t!==null?t.memoizedProps:u,i=e.type,a=e.updateQueue;if(e.updateQueue=null,a!==null)try{i==="input"&&u.type==="radio"&&u.name!=null&&Es(l,u),fo(i,o);var f=fo(i,u);for(o=0;o<a.length;o+=2){var h=a[o],p=a[o+1];h==="style"?zs(l,p):h==="dangerouslySetInnerHTML"?Ps(l,p):h==="children"?or(l,p):Jo(l,h,p,f)}switch(i){case"input":uo(l,u);break;case"textarea":Cs(l,u);break;case"select":var v=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!u.multiple;var k=u.value;k!=null?ft(l,!!u.multiple,k,!1):v!==!!u.multiple&&(u.defaultValue!=null?ft(l,!!u.multiple,u.defaultValue,!0):ft(l,!!u.multiple,u.multiple?[]:"",!1))}l[hr]=u}catch(E){J(e,e.return,E)}}break;case 6:if(Ue(n,e),Ke(e),r&4){if(e.stateNode===null)throw Error(S(162));l=e.stateNode,u=e.memoizedProps;try{l.nodeValue=u}catch(E){J(e,e.return,E)}}break;case 3:if(Ue(n,e),Ke(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{fr(n.containerInfo)}catch(E){J(e,e.return,E)}break;case 4:Ue(n,e),Ke(e);break;case 13:Ue(n,e),Ke(e),l=e.child,l.flags&8192&&(u=l.memoizedState!==null,l.stateNode.isHidden=u,!u||l.alternate!==null&&l.alternate.memoizedState!==null||(Ri=j())),r&4&&is(e);break;case 22:if(h=t!==null&&t.memoizedState!==null,e.mode&1?(ce=(f=ce)||h,Ue(n,e),ce=f):Ue(n,e),Ke(e),r&8192){if(f=e.memoizedState!==null,(e.stateNode.isHidden=f)&&!h&&(e.mode&1)!==0)for(P=e,h=e.child;h!==null;){for(p=P=h;P!==null;){switch(v=P,k=v.child,v.tag){case 0:case 11:case 14:case 15:tr(4,v,v.return);break;case 1:at(v,v.return);var C=v.stateNode;if(typeof C.componentWillUnmount==="function"){r=v,t=v.return;try{n=r,C.props=n.memoizedProps,C.state=n.memoizedState,C.componentWillUnmount()}catch(E){J(r,t,E)}}break;case 5:at(v,v.return);break;case 22:if(v.memoizedState!==null){ss(p);continue}}k!==null?(k.return=v,P=k):ss(p)}h=h.sibling}e:for(h=null,p=e;;){if(p.tag===5){if(h===null){h=p;try{l=p.stateNode,f?(u=l.style,typeof u.setProperty==="function"?u.setProperty("display","none","important"):u.display="none"):(i=p.stateNode,a=p.memoizedProps.style,o=a!==void 0&&a!==null&&a.hasOwnProperty("display")?a.display:null,i.style.display=Ns("display",o))}catch(E){J(e,e.return,E)}}}else if(p.tag===6){if(h===null)try{p.stateNode.nodeValue=f?"":p.memoizedProps}catch(E){J(e,e.return,E)}}else if((p.tag!==22&&p.tag!==23||p.memoizedState===null||p===e)&&p.child!==null){p.child.return=p,p=p.child;continue}if(p===e)break e;for(;p.sibling===null;){if(p.return===null||p.return===e)break e;h===p&&(h=null),p=p.return}h===p&&(h=null),p.sibling.return=p.return,p=p.sibling}}break;case 19:Ue(n,e),Ke(e),r&4&&is(e);break;case 21:break;default:Ue(n,e),Ke(e)}}function Ke(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if(bf(t)){var r=t;break e}t=t.return}throw Error(S(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(or(l,""),r.flags&=-33);var u=os(e);Ho(e,u,l);break;case 3:case 4:var o=r.stateNode.containerInfo,i=os(e);Ao(e,i,o);break;default:throw Error(S(161))}}catch(a){J(e,e.return,a)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function q0(e,n,t){P=e,tc(e,n,t)}function tc(e,n,t){for(var r=(e.mode&1)!==0;P!==null;){var l=P,u=l.child;if(l.tag===22&&r){var o=l.memoizedState!==null||vl;if(!o){var i=l.alternate,a=i!==null&&i.memoizedState!==null||ce;i=vl;var f=ce;if(vl=o,(ce=a)&&!f)for(P=l;P!==null;)o=P,a=o.child,o.tag===22&&o.memoizedState!==null?fs(l):a!==null?(a.return=o,P=a):fs(l);for(;u!==null;)P=u,tc(u,n,t),u=u.sibling;P=l,vl=i,ce=f}as(e,n,t)}else(l.subtreeFlags&8772)!==0&&u!==null?(u.return=l,P=u):as(e,n,t)}}function as(e){for(;P!==null;){var n=P;if((n.flags&8772)!==0){var t=n.alternate;try{if((n.flags&8772)!==0)switch(n.tag){case 0:case 11:case 15:ce||uu(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!ce)if(t===null)r.componentDidMount();else{var l=n.elementType===n.type?t.memoizedProps:Ve(n.type,t.memoizedProps);r.componentDidUpdate(l,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var u=n.updateQueue;u!==null&&Ya(n,u,r);break;case 3:var o=n.updateQueue;if(o!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}Ya(n,o,t)}break;case 5:var i=n.stateNode;if(t===null&&n.flags&4){t=i;var a=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":a.autoFocus&&t.focus();break;case"img":a.src&&(t.src=a.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var f=n.alternate;if(f!==null){var h=f.memoizedState;if(h!==null){var p=h.dehydrated;p!==null&&fr(p)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(S(163))}ce||n.flags&512&&Wo(n)}catch(v){J(n,n.return,v)}}if(n===e){P=null;break}if(t=n.sibling,t!==null){t.return=n.return,P=t;break}P=n.return}}function ss(e){for(;P!==null;){var n=P;if(n===e){P=null;break}var t=n.sibling;if(t!==null){t.return=n.return,P=t;break}P=n.return}}function fs(e){for(;P!==null;){var n=P;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{uu(4,n)}catch(a){J(n,t,a)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount==="function"){var l=n.return;try{r.componentDidMount()}catch(a){J(n,l,a)}}var u=n.return;try{Wo(n)}catch(a){J(n,u,a)}break;case 5:var o=n.return;try{Wo(n)}catch(a){J(n,o,a)}}}catch(a){J(n,n.return,a)}if(n===e){P=null;break}var i=n.sibling;if(i!==null){i.return=n.return,P=i;break}P=n.return}}function he(){return(M&6)!==0?j():_l!==-1?_l:_l=j()}function Cn(e){if((e.mode&1)===0)return 1;if((M&2)!==0&&oe!==0)return oe&-oe;if(I0.transition!==null)return Pl===0&&(Pl=Bs()),Pl;if(e=I,e!==0)return e;return e=window.event,e=e===void 0?16:Ys(e.type),e}function We(e,n,t,r){if(50<lr)throw lr=0,Ko=null,Error(S(185));if(Er(e,t,r),(M&2)===0||e!==re)e===re&&((M&2)===0&&(ou|=t),ne===4&&vn(e,oe)),Ce(e,r),t===1&&M===0&&(n.mode&1)===0&&(Et=j()+500,tu&&Rn())}function Ce(e,n){var t=e.callbackNode;Vp(e,n);var r=Dl(e,e===re?oe:0);if(r===0)t!==null&&wa(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&wa(t),n===1)e.tag===0?O0(cs.bind(null,e)):df(cs.bind(null,e)),F0(function(){(M&6)===0&&Rn()}),t=null;else{switch(Qs(r)){case 1:t=ni;break;case 4:t=Vs;break;case 16:t=Fl;break;case 536870912:t=$s;break;default:t=Fl}t=fc(t,rc.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function rc(e,n){if(_l=-1,Pl=0,(M&6)!==0)throw Error(S(327));var t=e.callbackNode;if(ht()&&e.callbackNode!==t)return null;var r=Dl(e,e===re?oe:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||n)n=Gl(e,r);else{n=r;var l=M;M|=2;var u=uc();if(re!==e||oe!==n)qe=null,Et=j()+500,Bn(e,n);do try{nv();break}catch(i){lc(e,i)}while(1);vi(),Yl.current=u,M=l,b!==null?n=0:(re=null,oe=0,n=ne)}if(n!==0){if(n===2&&(l=mo(e),l!==0&&(r=l,n=Yo(e,l))),n===1)throw t=kr,Bn(e,0),vn(e,r),Ce(e,j()),t;if(n===6)vn(e,r);else{if(l=e.current.alternate,(r&30)===0&&!b0(l)&&(n=Gl(e,r),n===2&&(u=mo(e),u!==0&&(r=u,n=Yo(e,u))),n===1))throw t=kr,Bn(e,0),vn(e,r),Ce(e,j()),t;switch(e.finishedWork=l,e.finishedLanes=r,n){case 0:case 1:throw Error(S(345));case 2:In(e,Se,qe);break;case 3:if(vn(e,r),(r&130023424)===r&&(n=Ri+500-j(),10<n)){if(Dl(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){he(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=No(In.bind(null,e,Se,qe),n);break}In(e,Se,qe);break;case 4:if(vn(e,r),(r&4194240)===r)break;n=e.eventTimes;for(l=-1;0<r;){var o=31-Qe(r);u=1<<o,o=n[o],o>l&&(l=o),r&=~u}if(r=l,r=j()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*j0(r/1960))-r,10<r){e.timeoutHandle=No(In.bind(null,e,Se,qe),r);break}In(e,Se,qe);break;case 5:In(e,Se,qe);break;default:throw Error(S(329))}}}return Ce(e,j()),e.callbackNode===t?rc.bind(null,e):null}function Yo(e,n){var t=rr;return e.current.memoizedState.isDehydrated&&(Bn(e,n).flags|=256),e=Gl(e,n),e!==2&&(n=Se,Se=t,n!==null&&Xo(n)),e}function Xo(e){Se===null?Se=e:Se.push.apply(Se,e)}function b0(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var l=t[r],u=l.getSnapshot;l=l.value;try{if(!Ae(u(),l))return!1}catch(o){return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function vn(e,n){n&=~Ti,n&=~ou,e.suspendedLanes|=n,e.pingedLanes&=~n;for(e=e.expirationTimes;0<n;){var t=31-Qe(n),r=1<<t;e[t]=-1,n&=~r}}function cs(e){if((M&6)!==0)throw Error(S(327));ht();var n=Dl(e,0);if((n&1)===0)return Ce(e,j()),null;var t=Gl(e,n);if(e.tag!==0&&t===2){var r=mo(e);r!==0&&(n=r,t=Yo(e,r))}if(t===1)throw t=kr,Bn(e,0),vn(e,n),Ce(e,j()),t;if(t===6)throw Error(S(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,In(e,Se,qe),Ce(e,j()),null}function Fi(e,n){var t=M;M|=1;try{return e(n)}finally{M=t,M===0&&(Et=j()+500,tu&&Rn())}}function Kn(e){mn!==null&&mn.tag===0&&(M&6)===0&&ht();var n=M;M|=1;var t=Me.transition,r=I;try{if(Me.transition=null,I=1,e)return e()}finally{I=r,Me.transition=t,M=n,(M&6)===0&&Rn()}}function Di(){_e=st.current,A(st)}function Bn(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,R0(t)),b!==null)for(t=b.return;t!==null;){var r=t;switch(ci(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&Ul();break;case 3:wt(),A(ke),A(de),wi();break;case 5:Si(r);break;case 4:wt();break;case 13:A(Y);break;case 19:A(Y);break;case 10:hi(r.type._context);break;case 22:case 23:Di()}t=t.return}if(re=e,b=e=_n(e.current,null),oe=_e=n,ne=0,kr=null,Ti=ou=xn=0,Se=rr=null,Vn!==null){for(n=0;n<Vn.length;n++)if(t=Vn[n],r=t.interleaved,r!==null){t.interleaved=null;var l=r.next,u=t.pending;if(u!==null){var o=u.next;u.next=l,r.next=o}t.pending=r}Vn=null}return e}function lc(e,n){do{var t=b;try{if(vi(),kl.current=Kl,xl){for(var r=X.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}xl=!1}if(Hn=0,te=ee=X=null,nr=!1,gr=0,zi.current=null,t===null||t.return===null){ne=1,kr=n,b=null;break}e:{var u=e,o=t.return,i=t,a=n;if(n=oe,i.flags|=32768,a!==null&&typeof a==="object"&&typeof a.then==="function"){var f=a,h=i,p=h.tag;if((h.mode&1)===0&&(p===0||p===11||p===15)){var v=h.alternate;v?(h.updateQueue=v.updateQueue,h.memoizedState=v.memoizedState,h.lanes=v.lanes):(h.updateQueue=null,h.memoizedState=null)}var k=ja(o);if(k!==null){k.flags&=-257,ba(k,o,i,u,n),k.mode&1&&qa(u,f,n),n=k,a=f;var C=n.updateQueue;if(C===null){var E=new Set;E.add(a),n.updateQueue=E}else C.add(a);break e}else{if((n&1)===0){qa(u,f,n),Mi();break e}a=Error(S(426))}}else if(x&&i.mode&1){var $=ja(o);if($!==null){($.flags&65536)===0&&($.flags|=256),ba($,o,i,u,n),di(kt(a,i));break e}}u=a=kt(a,i),ne!==4&&(ne=2),rr===null?rr=[u]:rr.push(u),u=o;do{switch(u.tag){case 3:u.flags|=65536,n&=-n,u.lanes|=n;var c=Wf(u,a,n);Ka(u,c);break e;case 1:i=a;var{type:s,stateNode:d}=u;if((u.flags&128)===0&&(typeof s.getDerivedStateFromError==="function"||d!==null&&typeof d.componentDidCatch==="function"&&(En===null||!En.has(d)))){u.flags|=65536,n&=-n,u.lanes|=n;var y=Af(u,i,n);Ka(u,y);break e}}u=u.return}while(u!==null)}ic(t)}catch(_){n=_,b===t&&t!==null&&(b=t=t.return);continue}break}while(1)}function uc(){var e=Yl.current;return Yl.current=Kl,e===null?Kl:e}function Mi(){if(ne===0||ne===3||ne===2)ne=4;re===null||(xn&268435455)===0&&(ou&268435455)===0||vn(re,oe)}function Gl(e,n){var t=M;M|=2;var r=uc();if(re!==e||oe!==n)qe=null,Bn(e,n);do try{ev();break}catch(l){lc(e,l)}while(1);if(vi(),M=t,Yl.current=r,b!==null)throw Error(S(261));return re=null,oe=0,ne}function ev(){for(;b!==null;)oc(b)}function nv(){for(;b!==null&&!Tp();)oc(b)}function oc(e){var n=sc(e.alternate,e,_e);e.memoizedProps=e.pendingProps,n===null?ic(e):b=n,zi.current=null}function ic(e){var n=e;do{var t=n.alternate;if(e=n.return,(n.flags&32768)===0){if(t=X0(t,n,_e),t!==null){b=t;return}}else{if(t=Z0(t,n),t!==null){t.flags&=32767,b=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{ne=6,b=null;return}}if(n=n.sibling,n!==null){b=n;return}b=n=e}while(n!==null);ne===0&&(ne=5)}function In(e,n,t){var r=I,l=Me.transition;try{Me.transition=null,I=1,tv(e,n,t,r)}finally{Me.transition=l,I=r}return null}function tv(e,n,t,r){do ht();while(mn!==null);if((M&6)!==0)throw Error(S(327));t=e.finishedWork;var l=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(S(177));e.callbackNode=null,e.callbackPriority=0;var u=t.lanes|t.childLanes;if($p(e,u),e===re&&(b=re=null,oe=0),(t.subtreeFlags&2064)===0&&(t.flags&2064)===0||hl||(hl=!0,fc(Fl,function(){return ht(),null})),u=(t.flags&15990)!==0,(t.subtreeFlags&15990)!==0||u){u=Me.transition,Me.transition=null;var o=I;I=1;var i=M;M|=4,zi.current=null,J0(e,t),nc(t,e),_0(_o),Ml=!!Co,_o=Co=null,e.current=t,q0(t,e,l),Rp(),M=i,I=o,Me.transition=u}else e.current=t;if(hl&&(hl=!1,mn=e,Zl=l),u=e.pendingLanes,u===0&&(En=null),Mp(t.stateNode,r),Ce(e,j()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)l=n[t],r(l.value,{componentStack:l.stack,digest:l.digest});if(Xl)throw Xl=!1,e=xo,xo=null,e;return(Zl&1)!==0&&e.tag!==0&&ht(),u=e.pendingLanes,(u&1)!==0?e===Ko?lr++:(lr=0,Ko=e):lr=0,Rn(),null}function ht(){if(mn!==null){var e=Qs(Zl),n=Me.transition,t=I;try{if(Me.transition=null,I=16>e?16:e,mn===null)var r=!1;else{if(e=mn,mn=null,Zl=0,(M&6)!==0)throw Error(S(331));var l=M;M|=4;for(P=e.current;P!==null;){var u=P,o=u.child;if((P.flags&16)!==0){var i=u.deletions;if(i!==null){for(var a=0;a<i.length;a++){var f=i[a];for(P=f;P!==null;){var h=P;switch(h.tag){case 0:case 11:case 15:tr(8,h,u)}var p=h.child;if(p!==null)p.return=h,P=p;else for(;P!==null;){h=P;var{sibling:v,return:k}=h;if(jf(h),h===f){P=null;break}if(v!==null){v.return=k,P=v;break}P=k}}}var C=u.alternate;if(C!==null){var E=C.child;if(E!==null){C.child=null;do{var $=E.sibling;E.sibling=null,E=$}while(E!==null)}}P=u}}if((u.subtreeFlags&2064)!==0&&o!==null)o.return=u,P=o;else e:for(;P!==null;){if(u=P,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:tr(9,u,u.return)}var c=u.sibling;if(c!==null){c.return=u.return,P=c;break e}P=u.return}}var s=e.current;for(P=s;P!==null;){o=P;var d=o.child;if((o.subtreeFlags&2064)!==0&&d!==null)d.return=o,P=d;else e:for(o=s;P!==null;){if(i=P,(i.flags&2048)!==0)try{switch(i.tag){case 0:case 11:case 15:uu(9,i)}}catch(_){J(i,i.return,_)}if(i===o){P=null;break e}var y=i.sibling;if(y!==null){y.return=i.return,P=y;break e}P=i.return}}if(M=l,Rn(),Ze&&typeof Ze.onPostCommitFiberRoot==="function")try{Ze.onPostCommitFiberRoot(ql,e)}catch(_){}r=!0}return r}finally{I=t,Me.transition=n}}return!1}function ds(e,n,t){n=kt(t,n),n=Wf(e,n,1),e=kn(e,n,1),n=he(),e!==null&&(Er(e,1,n),Ce(e,n))}function J(e,n,t){if(e.tag===3)ds(e,e,t);else for(;n!==null;){if(n.tag===3){ds(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(En===null||!En.has(r))){e=kt(t,e),e=Af(n,e,1),n=kn(n,e,1),e=he(),n!==null&&(Er(n,1,e),Ce(n,e));break}}n=n.return}}function rv(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=he(),e.pingedLanes|=e.suspendedLanes&t,re===e&&(oe&t)===t&&(ne===4||ne===3&&(oe&130023424)===oe&&500>j()-Ri?Bn(e,0):Ti|=t),Ce(e,n)}function ac(e,n){n===0&&((e.mode&1)===0?n=1:(n=ul,ul<<=1,(ul&130023424)===0&&(ul=4194304)));var t=he();e=ln(e,n),e!==null&&(Er(e,n,t),Ce(e,t))}function lv(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),ac(e,t)}function uv(e,n){var t=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(t=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(S(314))}r!==null&&r.delete(n),ac(e,t)}function fc(e,n){return Us(e,n)}function ov(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function De(e,n,t,r){return new ov(e,n,t,r)}function Li(e){return e=e.prototype,!(!e||!e.isReactComponent)}function iv(e){if(typeof e==="function")return Li(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===jo)return 11;if(e===bo)return 14}return 2}function _n(e,n){var t=e.alternate;return t===null?(t=De(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function Nl(e,n,t,r,l,u){var o=2;if(r=e,typeof e==="function")Li(e)&&(o=1);else if(typeof e==="string")o=5;else e:switch(e){case bn:return Qn(t.children,l,u,n);case qo:o=8,l|=8;break;case eo:return e=De(12,t,n,l|2),e.elementType=eo,e.lanes=u,e;case no:return e=De(13,t,n,l),e.elementType=no,e.lanes=u,e;case to:return e=De(19,t,n,l),e.elementType=to,e.lanes=u,e;case Ss:return iu(t,l,u,n);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case ys:o=10;break e;case gs:o=9;break e;case jo:o=11;break e;case bo:o=14;break e;case cn:o=16,r=null;break e}throw Error(S(130,e==null?e:typeof e,""))}return n=De(o,t,n,l),n.elementType=e,n.type=r,n.lanes=u,n}function Qn(e,n,t,r){return e=De(7,e,r,n),e.lanes=t,e}function iu(e,n,t,r){return e=De(22,e,r,n),e.elementType=Ss,e.lanes=t,e.stateNode={isHidden:!1},e}function qu(e,n,t){return e=De(6,e,null,n),e.lanes=t,e}function ju(e,n,t){return n=De(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function av(e,n,t,r,l){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Uu(0),this.expirationTimes=Uu(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Uu(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function Oi(e,n,t,r,l,u,o,i,a){return e=new av(e,n,t,i,a),n===1?(n=1,u===!0&&(n|=8)):n=0,u=De(3,null,null,n),e.current=u,u.stateNode=e,u.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},yi(u),e}function sv(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:jn,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function cc(e){if(!e)return Nn;e=e._reactInternals;e:{if(Xn(e)!==e||e.tag!==1)throw Error(S(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(Ee(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(S(171))}if(e.tag===1){var t=e.type;if(Ee(t))return cf(e,t,n)}return n}function dc(e,n,t,r,l,u,o,i,a){return e=Oi(t,r,!0,e,l,u,o,i,a),e.context=cc(null),t=e.current,r=he(),l=Cn(t),u=nn(r,l),u.callback=n!==void 0&&n!==null?n:null,kn(t,u,l),e.current.lanes=l,Er(e,l,r),Ce(e,r),e}function au(e,n,t,r){var l=n.current,u=he(),o=Cn(l);return t=cc(t),n.context===null?n.context=t:n.pendingContext=t,n=nn(u,o),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=kn(l,n,o),e!==null&&(We(e,l,o,u),wl(e,l,o)),o}function Jl(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function ps(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function Ii(e,n){ps(e,n),(e=e.alternate)&&ps(e,n)}function fv(){return null}function Ui(e){this._internalRoot=e}function su(e){this._internalRoot=e}function Vi(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function fu(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function vs(){}function cv(e,n,t,r,l){if(l){if(typeof r==="function"){var u=r;r=function(){var f=Jl(o);u.call(f)}}var o=dc(n,r,e,0,null,!1,!1,"",vs);return e._reactRootContainer=o,e[rn]=o.current,pr(e.nodeType===8?e.parentNode:e),Kn(),o}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var i=r;r=function(){var f=Jl(a);i.call(f)}}var a=Oi(e,0,!1,null,null,!1,!1,"",vs);return e._reactRootContainer=a,e[rn]=a.current,pr(e.nodeType===8?e.parentNode:e),Kn(function(){au(n,a,t,r)}),a}function cu(e,n,t,r,l){var u=t._reactRootContainer;if(u){var o=u;if(typeof l==="function"){var i=l;l=function(){var a=Jl(o);i.call(a)}}au(n,o,e,l)}else o=cv(t,n,e,l,r);return Jl(o)}var hs,K,ms,ur,tn,bu,vp,ca,da,ie,Zo,on,nl,jn,bn,qo,eo,ys,gs,jo,no,to,bo,cn,Ss,pa,Z,Mu,Lu=!1,Ht,rl,Ps,Jt,kp,Ep,co=null,po=null,ct=null,dt=null,Iu=!1,vo=!1,Ln,qt=!1,Tl=null,Rl=!1,ho=null,_p,Us,wa,Tp,Rp,j,Fp,ni,Vs,Fl,Dp,$s,ql=null,Ze=null,Qe,Lp,Op,ll=64,ul=4194304,I=0,Ws,ri,As,Hs,xs,yo=!1,ol,yn=null,gn=null,Sn=null,ar,sr,pn,Bp,pt,Ml=!0,Ll=null,hn=null,ui=null,yl=null,Ct,oi,Cr,xp,Vu,$u,$t,jl,_a,Kp,Yp,Xp,Bu,Zp,Gp,Jp,qp,jp,Pa,bp,e0,n0,r0,l0,u0,Na,o0,i0,a0,s0,f0,c0,d0,ai,jt=null,p0,Zs,za,Ta=!1,et=!1,m0,bt=null,cr=null,js=!1,Kt,Yt,Sl,Ae,P0,nt=null,So=null,er=null,wo=!1,tt,Qu,tf,rf,lf,uf,of,af,Oa,Zt,ko,Eo,Xt,Gt,N0,sl,z0,T0,Co=null,_o=null,No,R0,$a,F0,_t,Xe,hr,rn,zo,M0,L0,To,lt=-1,Nn,de,ke,Wn,je=null,tu=!1,xu=!1,ut,ot=0,$l=null,Bl=0,Re,Fe=0,An=null,be=1,en="",Ne=null,Pe=null,x=!1,Be=null,I0,St,yf,Ql,Wl=null,it=null,pi=null,Vn=null,dn=!1,Pr,Ge,mr,yr,Y,Ku,kl,Yu,Hn=0,X=null,ee=null,te=null,xl=!1,nr=!1,gr=0,U0=0,Kl,Q0,W0,A0,lu,H0,x0,we=!1,Vo,Gf,Bo,Jf,qf,vl=!1,ce=!1,G0,P=null,us=!1,ue=null,$e=!1,j0,Yl,zi,Me,M=0,re=null,b=null,oe=0,_e=0,st,ne=0,kr=null,xn=0,ou=0,Ti=0,rr=null,Se=null,Ri=0,Et=1/0,qe=null,Xl=!1,xo=null,En=null,hl=!1,mn=null,Zl=0,lr=0,Ko=null,_l=-1,Pl=0,sc,pc,dv,Wt,pv,qn,vc,hc=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Vi(n))throw Error(S(200));return sv(e,n,null,t)},mc=function(e,n){if(!Vi(e))throw Error(S(299));var t=!1,r="",l=pc;return n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(l=n.onRecoverableError)),n=Oi(e,1,!1,null,null,t,!1,r,l),e[rn]=n.current,pr(e.nodeType===8?e.parentNode:e),new Ui(n)},yc=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0){if(typeof e.render==="function")throw Error(S(188));throw e=Object.keys(e).join(","),Error(S(268,e))}return e=Os(n),e=e===null?null:e.stateNode,e},gc=function(e){return Kn(e)},Sc=function(e,n,t){if(!fu(n))throw Error(S(200));return cu(null,e,n,!0,t)},wc=function(e,n,t){if(!Vi(e))throw Error(S(405));var r=t!=null&&t.hydratedSources||null,l=!1,u="",o=pc;if(t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),n=dc(n,null,e,1,t!=null?t:null,l,!1,u,o),e[rn]=n.current,pr(e),r)for(e=0;e<r.length;e++)t=r[e],l=t._getVersion,l=l(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,l]:n.mutableSourceEagerHydrationData.push(t,l);return new su(n)},kc=function(e,n,t){if(!fu(n))throw Error(S(200));return cu(null,e,n,!1,t)},Ec=function(e){if(!fu(e))throw Error(S(40));return e._reactRootContainer?(Kn(function(){cu(null,null,e,!1,function(){e._reactRootContainer=null,e[rn]=null})}),!0):!1},Cc,_c=function(e,n,t,r){if(!fu(t))throw Error(S(200));if(e==null||e._reactInternals===void 0)throw Error(S(38));return cu(e,n,t,!1,r)},Pc="18.3.1-next-f1338f8080-20240426";var Nc=Gc(()=>{hs=Je(Dn(),1),K=Je(fa(),1);ms=new Set,ur={};tn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),bu=Object.prototype.hasOwnProperty,vp=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,ca={},da={};ie={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){ie[e]=new me(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];ie[n]=new me(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){ie[e]=new me(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){ie[e]=new me(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){ie[e]=new me(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){ie[e]=new me(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){ie[e]=new me(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){ie[e]=new me(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){ie[e]=new me(e,5,!1,e.toLowerCase(),null,!1,!1)});Zo=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(Zo,Go);ie[n]=new me(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(Zo,Go);ie[n]=new me(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(Zo,Go);ie[n]=new me(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){ie[e]=new me(e,1,!1,e.toLowerCase(),null,!1,!1)});ie.xlinkHref=new me("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){ie[e]=new me(e,1,!1,e.toLowerCase(),null,!0,!0)});on=hs.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,nl=Symbol.for("react.element"),jn=Symbol.for("react.portal"),bn=Symbol.for("react.fragment"),qo=Symbol.for("react.strict_mode"),eo=Symbol.for("react.profiler"),ys=Symbol.for("react.provider"),gs=Symbol.for("react.context"),jo=Symbol.for("react.forward_ref"),no=Symbol.for("react.suspense"),to=Symbol.for("react.suspense_list"),bo=Symbol.for("react.memo"),cn=Symbol.for("react.lazy"),Ss=Symbol.for("react.offscreen"),pa=Symbol.iterator;Z=Object.assign;Ht=Array.isArray;Ps=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,l){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,l)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{rl=rl||document.createElement("div"),rl.innerHTML="<svg>"+n.valueOf().toString()+"</svg>";for(n=rl.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});Jt={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},kp=["Webkit","ms","Moz","O"];Object.keys(Jt).forEach(function(e){kp.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),Jt[n]=Jt[e]})});Ep=Z({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(tn)try{Ln={},Object.defineProperty(Ln,"passive",{get:function(){vo=!0}}),window.addEventListener("test",Ln,Ln),window.removeEventListener("test",Ln,Ln)}catch(e){vo=!1}_p={onError:function(e){qt=!0,Tl=e}};Us=K.unstable_scheduleCallback,wa=K.unstable_cancelCallback,Tp=K.unstable_shouldYield,Rp=K.unstable_requestPaint,j=K.unstable_now,Fp=K.unstable_getCurrentPriorityLevel,ni=K.unstable_ImmediatePriority,Vs=K.unstable_UserBlockingPriority,Fl=K.unstable_NormalPriority,Dp=K.unstable_LowPriority,$s=K.unstable_IdlePriority;Qe=Math.clz32?Math.clz32:Ip,Lp=Math.log,Op=Math.LN2;ol=[],ar=new Map,sr=new Map,pn=[],Bp="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");pt=on.ReactCurrentBatchConfig;Ct={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},oi=ze(Ct),Cr=Z({},Ct,{view:0,detail:0}),xp=ze(Cr),jl=Z({},Cr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ii,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==$t&&($t&&e.type==="mousemove"?(Vu=e.screenX-$t.screenX,$u=e.screenY-$t.screenY):$u=Vu=0,$t=e),Vu},movementY:function(e){return"movementY"in e?e.movementY:$u}}),_a=ze(jl),Kp=Z({},jl,{dataTransfer:0}),Yp=ze(Kp),Xp=Z({},Cr,{relatedTarget:0}),Bu=ze(Xp),Zp=Z({},Ct,{animationName:0,elapsedTime:0,pseudoElement:0}),Gp=ze(Zp),Jp=Z({},Ct,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),qp=ze(Jp),jp=Z({},Ct,{data:0}),Pa=ze(jp),bp={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},e0={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},n0={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};r0=Z({},Cr,{key:function(e){if(e.key){var n=bp[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=gl(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?e0[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ii,charCode:function(e){return e.type==="keypress"?gl(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?gl(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),l0=ze(r0),u0=Z({},jl,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Na=ze(u0),o0=Z({},Cr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ii}),i0=ze(o0),a0=Z({},Ct,{propertyName:0,elapsedTime:0,pseudoElement:0}),s0=ze(a0),f0=Z({},jl,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),c0=ze(f0),d0=[9,13,27,32],ai=tn&&"CompositionEvent"in window;tn&&"documentMode"in document&&(jt=document.documentMode);p0=tn&&"TextEvent"in window&&!jt,Zs=tn&&(!ai||jt&&8<jt&&11>=jt),za=String.fromCharCode(32);m0={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(tn){if(tn){if(Yt="oninput"in document,!Yt)Sl=document.createElement("div"),Sl.setAttribute("oninput","return;"),Yt=typeof Sl.oninput==="function";Kt=Yt}else Kt=!1;js=Kt&&(!document.documentMode||9<document.documentMode)}Ae=typeof Object.is==="function"?Object.is:C0;P0=tn&&"documentMode"in document&&11>=document.documentMode;tt={animationend:al("Animation","AnimationEnd"),animationiteration:al("Animation","AnimationIteration"),animationstart:al("Animation","AnimationStart"),transitionend:al("Transition","TransitionEnd")},Qu={},tf={};tn&&(tf=document.createElement("div").style,("AnimationEvent"in window)||(delete tt.animationend.animation,delete tt.animationiteration.animation,delete tt.animationstart.animation),("TransitionEvent"in window)||delete tt.transitionend.transition);rf=eu("animationend"),lf=eu("animationiteration"),uf=eu("animationstart"),of=eu("transitionend"),af=new Map,Oa="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(Xt=0;Xt<Oa.length;Xt++)Zt=Oa[Xt],ko=Zt.toLowerCase(),Eo=Zt[0].toUpperCase()+Zt.slice(1),zn(ko,"on"+Eo);zn(rf,"onAnimationEnd");zn(lf,"onAnimationIteration");zn(uf,"onAnimationStart");zn("dblclick","onDoubleClick");zn("focusin","onFocus");zn("focusout","onBlur");zn(of,"onTransitionEnd");mt("onMouseEnter",["mouseout","mouseover"]);mt("onMouseLeave",["mouseout","mouseover"]);mt("onPointerEnter",["pointerout","pointerover"]);mt("onPointerLeave",["pointerout","pointerover"]);Yn("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Yn("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Yn("onBeforeInput",["compositionend","keypress","textInput","paste"]);Yn("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Yn("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Yn("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));Gt="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),N0=new Set("cancel close invalid load scroll toggle".split(" ").concat(Gt));sl="_reactListening"+Math.random().toString(36).slice(2);z0=/\r\n?/g,T0=/\u0000|\uFFFD/g;No=typeof setTimeout==="function"?setTimeout:void 0,R0=typeof clearTimeout==="function"?clearTimeout:void 0,$a=typeof Promise==="function"?Promise:void 0,F0=typeof queueMicrotask==="function"?queueMicrotask:typeof $a<"u"?function(e){return $a.resolve(null).then(e).catch(D0)}:No;_t=Math.random().toString(36).slice(2),Xe="__reactFiber$"+_t,hr="__reactProps$"+_t,rn="__reactContainer$"+_t,zo="__reactEvents$"+_t,M0="__reactListeners$"+_t,L0="__reactHandles$"+_t;To=[];Nn={},de=Tn(Nn),ke=Tn(!1),Wn=Nn;ut=[],Re=[];I0=on.ReactCurrentBatchConfig;St=mf(!0),yf=mf(!1),Ql=Tn(null);Pr={},Ge=Tn(Pr),mr=Tn(Pr),yr=Tn(Pr);Y=Tn(0);Ku=[];kl=on.ReactCurrentDispatcher,Yu=on.ReactCurrentBatchConfig;Kl={readContext:Le,useCallback:se,useContext:se,useEffect:se,useImperativeHandle:se,useInsertionEffect:se,useLayoutEffect:se,useMemo:se,useReducer:se,useRef:se,useState:se,useDebugValue:se,useDeferredValue:se,useTransition:se,useMutableSource:se,useSyncExternalStore:se,useId:se,unstable_isNewReconciler:!1},Q0={readContext:Le,useCallback:function(e,n){return Ye().memoizedState=[e,n===void 0?null:n],e},useContext:Le,useEffect:Za,useImperativeHandle:function(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,El(4194308,4,Df.bind(null,n,e),t)},useLayoutEffect:function(e,n){return El(4194308,4,e,n)},useInsertionEffect:function(e,n){return El(4,2,e,n)},useMemo:function(e,n){var t=Ye();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=Ye();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=$0.bind(null,X,e),[r.memoizedState,e]},useRef:function(e){var n=Ye();return e={current:e},n.memoizedState=e},useState:Xa,useDebugValue:Pi,useDeferredValue:function(e){return Ye().memoizedState=e},useTransition:function(){var e=Xa(!1),n=e[0];return e=V0.bind(null,e[1]),Ye().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=X,l=Ye();if(x){if(t===void 0)throw Error(S(407));t=t()}else{if(t=n(),re===null)throw Error(S(349));(Hn&30)!==0||Cf(r,n,t)}l.memoizedState=t;var u={value:t,getSnapshot:n};return l.queue=u,Za(Pf.bind(null,r,u,e),[e]),r.flags|=2048,wr(9,_f.bind(null,r,u,t,n),void 0,null),t},useId:function(){var e=Ye(),n=re.identifierPrefix;if(x){var t=en,r=be;t=(r&~(1<<32-Qe(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=gr++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=U0++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},W0={readContext:Le,useCallback:Lf,useContext:Le,useEffect:_i,useImperativeHandle:Mf,useInsertionEffect:Rf,useLayoutEffect:Ff,useMemo:Of,useReducer:Xu,useRef:Tf,useState:function(){return Xu(Sr)},useDebugValue:Pi,useDeferredValue:function(e){var n=Oe();return If(n,ee.memoizedState,e)},useTransition:function(){var e=Xu(Sr)[0],n=Oe().memoizedState;return[e,n]},useMutableSource:kf,useSyncExternalStore:Ef,useId:Uf,unstable_isNewReconciler:!1},A0={readContext:Le,useCallback:Lf,useContext:Le,useEffect:_i,useImperativeHandle:Mf,useInsertionEffect:Rf,useLayoutEffect:Ff,useMemo:Of,useReducer:Zu,useRef:Tf,useState:function(){return Zu(Sr)},useDebugValue:Pi,useDeferredValue:function(e){var n=Oe();return ee===null?n.memoizedState=e:If(n,ee.memoizedState,e)},useTransition:function(){var e=Zu(Sr)[0],n=Oe().memoizedState;return[e,n]},useMutableSource:kf,useSyncExternalStore:Ef,useId:Uf,unstable_isNewReconciler:!1};lu={isMounted:function(e){return(e=e._reactInternals)?Xn(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=he(),l=Cn(e),u=nn(r,l);u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=kn(e,u,l),n!==null&&(We(n,e,l,r),wl(n,e,l))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=he(),l=Cn(e),u=nn(r,l);u.tag=1,u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=kn(e,u,l),n!==null&&(We(n,e,l,r),wl(n,e,l))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=he(),r=Cn(e),l=nn(t,r);l.tag=2,n!==void 0&&n!==null&&(l.callback=n),n=kn(e,l,r),n!==null&&(We(n,e,r,t),wl(n,e,r))}};H0=typeof WeakMap==="function"?WeakMap:Map;x0=on.ReactCurrentOwner;Vo={dehydrated:null,treeContext:null,retryLane:0};Gf=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};Bo=function(){};Jf=function(e,n,t,r){var l=e.memoizedProps;if(l!==r){e=n.stateNode,$n(Ge.current);var u=null;switch(t){case"input":l=lo(e,l),r=lo(e,r),u=[];break;case"select":l=Z({},l,{value:void 0}),r=Z({},r,{value:void 0}),u=[];break;case"textarea":l=io(e,l),r=io(e,r),u=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=Il)}so(t,r);var o;t=null;for(f in l)if(!r.hasOwnProperty(f)&&l.hasOwnProperty(f)&&l[f]!=null)if(f==="style"){var i=l[f];for(o in i)i.hasOwnProperty(o)&&(t||(t={}),t[o]="")}else f!=="dangerouslySetInnerHTML"&&f!=="children"&&f!=="suppressContentEditableWarning"&&f!=="suppressHydrationWarning"&&f!=="autoFocus"&&(ur.hasOwnProperty(f)?u||(u=[]):(u=u||[]).push(f,null));for(f in r){var a=r[f];if(i=l!=null?l[f]:void 0,r.hasOwnProperty(f)&&a!==i&&(a!=null||i!=null))if(f==="style")if(i){for(o in i)!i.hasOwnProperty(o)||a&&a.hasOwnProperty(o)||(t||(t={}),t[o]="");for(o in a)a.hasOwnProperty(o)&&i[o]!==a[o]&&(t||(t={}),t[o]=a[o])}else t||(u||(u=[]),u.push(f,t)),t=a;else f==="dangerouslySetInnerHTML"?(a=a?a.__html:void 0,i=i?i.__html:void 0,a!=null&&i!==a&&(u=u||[]).push(f,a)):f==="children"?typeof a!=="string"&&typeof a!=="number"||(u=u||[]).push(f,""+a):f!=="suppressContentEditableWarning"&&f!=="suppressHydrationWarning"&&(ur.hasOwnProperty(f)?(a!=null&&f==="onScroll"&&W("scroll",e),u||i===a||(u=[])):(u=u||[]).push(f,a))}t&&(u=u||[]).push("style",t);var f=u;if(n.updateQueue=f)n.flags|=4}};qf=function(e,n,t,r){t!==r&&(n.flags|=4)};G0=typeof WeakSet==="function"?WeakSet:Set;j0=Math.ceil,Yl=on.ReactCurrentDispatcher,zi=on.ReactCurrentOwner,Me=on.ReactCurrentBatchConfig,st=Tn(0);sc=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||ke.current)we=!0;else{if((e.lanes&t)===0&&(n.flags&128)===0)return we=!1,Y0(e,n,t);we=(e.flags&131072)!==0?!0:!1}else we=!1,x&&(n.flags&1048576)!==0&&pf(n,Bl,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;Cl(e,n),e=n.pendingProps;var l=yt(n,de.current);vt(n,t),l=Ei(null,n,r,e,l,t);var u=Ci();return n.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,Ee(r)?(u=!0,Vl(n)):u=!1,n.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,yi(n),l.updater=lu,n.stateNode=l,l._reactInternals=n,Lo(n,r,e,t),n=Uo(null,n,r,!0,u,t)):(n.tag=0,x&&u&&fi(n),ve(null,n,l,t),n=n.child),n;case 16:r=n.elementType;e:{switch(Cl(e,n),e=n.pendingProps,l=r._init,r=l(r._payload),n.type=r,l=n.tag=iv(r),e=Ve(r,e),l){case 0:n=Io(null,n,r,e,t);break e;case 1:n=ts(null,n,r,e,t);break e;case 11:n=es(null,n,r,e,t);break e;case 14:n=ns(null,n,r,Ve(r.type,e),t);break e}throw Error(S(306,r,""))}return n;case 0:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ve(r,l),Io(e,n,r,l,t);case 1:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ve(r,l),ts(e,n,r,l,t);case 3:e:{if(Yf(n),e===null)throw Error(S(387));r=n.pendingProps,u=n.memoizedState,l=u.element,Sf(e,n),Al(n,r,null,t);var o=n.memoizedState;if(r=o.element,u.isDehydrated)if(u={element:r,isDehydrated:!1,cache:o.cache,pendingSuspenseBoundaries:o.pendingSuspenseBoundaries,transitions:o.transitions},n.updateQueue.baseState=u,n.memoizedState=u,n.flags&256){l=kt(Error(S(423)),n),n=rs(e,n,r,t,l);break e}else if(r!==l){l=kt(Error(S(424)),n),n=rs(e,n,r,t,l);break e}else for(Pe=wn(n.stateNode.containerInfo.firstChild),Ne=n,x=!0,Be=null,t=yf(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(gt(),r===l){n=un(e,n,t);break e}ve(e,n,r,t)}n=n.child}return n;case 5:return wf(n),e===null&&Fo(n),r=n.type,l=n.pendingProps,u=e!==null?e.memoizedProps:null,o=l.children,Po(r,l)?o=null:u!==null&&Po(r,u)&&(n.flags|=32),Kf(e,n),ve(e,n,o,t),n.child;case 6:return e===null&&Fo(n),null;case 13:return Xf(e,n,t);case 4:return gi(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=St(n,null,r,t):ve(e,n,r,t),n.child;case 11:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ve(r,l),es(e,n,r,l,t);case 7:return ve(e,n,n.pendingProps,t),n.child;case 8:return ve(e,n,n.pendingProps.children,t),n.child;case 12:return ve(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,l=n.pendingProps,u=n.memoizedProps,o=l.value,B(Ql,r._currentValue),r._currentValue=o,u!==null)if(Ae(u.value,o)){if(u.children===l.children&&!ke.current){n=un(e,n,t);break e}}else for(u=n.child,u!==null&&(u.return=n);u!==null;){var i=u.dependencies;if(i!==null){o=u.child;for(var a=i.firstContext;a!==null;){if(a.context===r){if(u.tag===1){a=nn(-1,t&-t),a.tag=2;var f=u.updateQueue;if(f!==null){f=f.shared;var h=f.pending;h===null?a.next=a:(a.next=h.next,h.next=a),f.pending=a}}u.lanes|=t,a=u.alternate,a!==null&&(a.lanes|=t),Do(u.return,t,n),i.lanes|=t;break}a=a.next}}else if(u.tag===10)o=u.type===n.type?null:u.child;else if(u.tag===18){if(o=u.return,o===null)throw Error(S(341));o.lanes|=t,i=o.alternate,i!==null&&(i.lanes|=t),Do(o,t,n),o=u.sibling}else o=u.child;if(o!==null)o.return=u;else for(o=u;o!==null;){if(o===n){o=null;break}if(u=o.sibling,u!==null){u.return=o.return,o=u;break}o=o.return}u=o}ve(e,n,l.children,t),n=n.child}return n;case 9:return l=n.type,r=n.pendingProps.children,vt(n,t),l=Le(l),r=r(l),n.flags|=1,ve(e,n,r,t),n.child;case 14:return r=n.type,l=Ve(r,n.pendingProps),l=Ve(r.type,l),ns(e,n,r,l,t);case 15:return Hf(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ve(r,l),Cl(e,n),n.tag=1,Ee(r)?(e=!0,Vl(n)):e=!1,vt(n,t),Qf(n,r,l),Lo(n,r,l,t),Uo(null,n,r,!0,e,t);case 19:return Zf(e,n,t);case 22:return xf(e,n,t)}throw Error(S(156,n.tag))};pc=typeof reportError==="function"?reportError:function(e){console.error(e)};su.prototype.render=Ui.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(S(409));au(e,n,null,null)};su.prototype.unmount=Ui.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;Kn(function(){au(null,e,null,null)}),n[rn]=null}};su.prototype.unstable_scheduleHydration=function(e){if(e){var n=Hs();e={blockedOn:null,target:e,priority:n};for(var t=0;t<pn.length&&n!==0&&n<pn[t].priority;t++);pn.splice(t,0,e),t===0&&Ks(e)}};Ws=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=xt(n.pendingLanes);t!==0&&(ti(n,t|1),Ce(n,j()),(M&6)===0&&(Et=j()+500,Rn()))}break;case 13:Kn(function(){var r=ln(e,1);if(r!==null){var l=he();We(r,e,1,l)}}),Ii(e,1)}};ri=function(e){if(e.tag===13){var n=ln(e,134217728);if(n!==null){var t=he();We(n,e,134217728,t)}Ii(e,134217728)}};As=function(e){if(e.tag===13){var n=Cn(e),t=ln(e,n);if(t!==null){var r=he();We(t,e,n,r)}Ii(e,n)}};Hs=function(){return I};xs=function(e,n){var t=I;try{return I=e,n()}finally{I=t}};po=function(e,n,t){switch(n){case"input":if(uo(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]');for(n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var l=nu(r);if(!l)throw Error(S(90));ks(r),uo(r,l)}}}break;case"textarea":Cs(e,t);break;case"select":n=t.value,n!=null&&ft(e,!!t.multiple,n,!1)}};Fs=Fi;Ds=Kn;dv={usingClientEntryPoint:!1,Events:[_r,rt,nu,Ts,Rs,Fi]},Wt={findFiberByHostInstance:Un,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},pv={bundleType:Wt.bundleType,version:Wt.version,rendererPackageName:Wt.rendererPackageName,rendererConfig:Wt.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:on.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=Os(e),e===null?null:e.stateNode},findFiberByHostInstance:Wt.findFiberByHostInstance||fv,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(qn=__REACT_DEVTOOLS_GLOBAL_HOOK__,!qn.isDisabled&&qn.supportsFiber)try{ql=qn.inject(pv),Ze=qn}catch(e){}}vc=dv,Cc=Fi});var Rc=xr((Tv,Tc)=>{Nc();function zc(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(zc)}catch(e){console.error(e)}}zc(),Tc.exports=$i});var Fc=xr((hv)=>{var Nr=Je(Rc(),1);hv.createRoot=Nr.createRoot,hv.hydrateRoot=Nr.hydrateRoot;var vv});var Vc=Je(Dn(),1),$c=Je(Fc(),1);var G=Je(Dn(),1);var pu=Je(Dn(),1);var Dc=(e)=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),du=(...e)=>e.filter((n,t,r)=>{return Boolean(n)&&n.trim()!==""&&r.indexOf(n)===t}).join(" ").trim();var zr=Je(Dn(),1);var Mc={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Lc=zr.forwardRef(({color:e="currentColor",size:n=24,strokeWidth:t=2,absoluteStrokeWidth:r,className:l="",children:u,iconNode:o,...i},a)=>{return zr.createElement("svg",{ref:a,...Mc,width:n,height:n,stroke:e,strokeWidth:r?Number(t)*24/Number(n):t,className:du("lucide",l),...i},[...o.map(([f,h])=>zr.createElement(f,h)),...Array.isArray(u)?u:[u]])});var D=(e,n)=>{let t=pu.forwardRef(({className:r,...l},u)=>pu.createElement(Lc,{ref:u,iconNode:n,className:du(`lucide-${Dc(e)}`,r),...l}));return t.displayName=`${e}`,t};var Tr=D("Activity",[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]]);var Rr=D("Atom",[["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}],["path",{d:"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z",key:"1l2ple"}],["path",{d:"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z",key:"1wam0m"}]]);var Fr=D("Boxes",[["path",{d:"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z",key:"lc1i9w"}],["path",{d:"m7 16.5-4.74-2.85",key:"1o9zyk"}],["path",{d:"m7 16.5 5-3",key:"va8pkn"}],["path",{d:"M7 16.5v5.17",key:"jnp8gn"}],["path",{d:"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z",key:"8zsnat"}],["path",{d:"m17 16.5-5-3",key:"8arw3v"}],["path",{d:"m17 16.5 4.74-2.85",key:"8rfmw"}],["path",{d:"M17 16.5v5.17",key:"k6z78m"}],["path",{d:"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z",key:"1xygjf"}],["path",{d:"M12 8 7.26 5.15",key:"1vbdud"}],["path",{d:"m12 8 4.74-2.85",key:"3rx089"}],["path",{d:"M12 13.5V8",key:"1io7kd"}]]);var Dr=D("CircleDot",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}]]);var Mr=D("Cpu",[["rect",{width:"16",height:"16",x:"4",y:"4",rx:"2",key:"14l7u7"}],["rect",{width:"6",height:"6",x:"9",y:"9",rx:"1",key:"5aljv4"}],["path",{d:"M15 2v2",key:"13l42r"}],["path",{d:"M15 20v2",key:"15mkzm"}],["path",{d:"M2 15h2",key:"1gxd5l"}],["path",{d:"M2 9h2",key:"1bbxkp"}],["path",{d:"M20 15h2",key:"19e6y8"}],["path",{d:"M20 9h2",key:"19tzq7"}],["path",{d:"M9 2v2",key:"165o2o"}],["path",{d:"M9 20v2",key:"i2bqo8"}]]);var Pt=D("Eraser",[["path",{d:"m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21",key:"182aya"}],["path",{d:"M22 21H7",key:"t4ddhn"}],["path",{d:"m5 11 9 9",key:"1mo9qw"}]]);var Lr=D("FlaskConical",[["path",{d:"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2",key:"18mbvz"}],["path",{d:"M6.453 15h11.094",key:"3shlmq"}],["path",{d:"M8.5 2h7",key:"csnxdl"}]]);var Nt=D("GitBranch",[["line",{x1:"6",x2:"6",y1:"3",y2:"15",key:"17qcm7"}],["circle",{cx:"18",cy:"6",r:"3",key:"1h7g24"}],["circle",{cx:"6",cy:"18",r:"3",key:"fqmcym"}],["path",{d:"M18 9a9 9 0 0 1-9 9",key:"n2h4wq"}]]);var Or=D("History",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}],["path",{d:"M12 7v5l4 2",key:"1fdv2h"}]]);var Fn=D("Layers",[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",key:"zw3jo"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",key:"1wduqc"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",key:"kqbvx6"}]]);var Ir=D("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]);var Ur=D("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);var Vr=D("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]);var $r=D("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);var an=D("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);var Br=D("Thermometer",[["path",{d:"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z",key:"17jzev"}]]);var zt=D("Waves",[["path",{d:"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",key:"knzxuh"}],["path",{d:"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",key:"2jd2cc"}],["path",{d:"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",key:"rd2r6e"}]]);var Qr=D("Zap",[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",key:"1xq2db"}]]);var Oc=Je(Dn(),1),mv=Symbol.for("react.element");var yv=Object.prototype.hasOwnProperty,gv=Oc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,Sv={key:!0,ref:!0,__self:!0,__source:!0};function Ic(e,n,t){var r,l={},u=null,o=null;t!==void 0&&(u=""+t),n.key!==void 0&&(u=""+n.key),n.ref!==void 0&&(o=n.ref);for(r in n)yv.call(n,r)&&!Sv.hasOwnProperty(r)&&(l[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)l[r]===void 0&&(l[r]=n[r]);return{$$typeof:mv,type:e,key:u,ref:o,props:l,_owner:gv.current}}var m=Ic,g=Ic;var le=()=>({re:0,im:0}),hu=(e,n)=>({re:e.re+n.re,im:e.im+n.im}),Rt=(e,n)=>({re:e.re*n.re-e.im*n.im,im:e.re*n.im+e.im*n.re}),wv=(e,n)=>({re:e.re*n,im:e.im*n}),vu=1/Math.SQRT2,Bi={H:"Hadamard",X:"NOT",Y:"Pauli-Y",Z:"Pauli-Z",S:"Fase S",T:"Fase T",RX:"Rotação X",RY:"Rotação Y",RZ:"Rotação Z",CNOT:"CNOT"},Tt=Math.PI/2;function kv(e){let n={re:0,im:1},t={re:Math.cos(Tt/4),im:Math.sin(Tt/4)},r={re:Math.cos(Tt/4),im:-Math.sin(Tt/4)},l=Math.cos(Tt/2),u=Math.sin(Tt/2);switch(e){case"H":return[[{re:vu,im:0},{re:vu,im:0}],[{re:vu,im:0},{re:-vu,im:0}]];case"X":return[[le(),{re:1,im:0}],[{re:1,im:0},le()]];case"Y":return[[le(),{re:0,im:-1}],[{re:0,im:1},le()]];case"Z":return[[{re:1,im:0},le()],[le(),{re:-1,im:0}]];case"S":return[[{re:1,im:0},le()],[le(),n]];case"T":return[[{re:1,im:0},le()],[le(),t]];case"RX":return[[{re:l,im:0},{re:0,im:-u}],[{re:0,im:-u},{re:l,im:0}]];case"RY":return[[{re:l,im:0},{re:-u,im:0}],[{re:u,im:0},{re:l,im:0}]];case"RZ":return[[r,le()],[le(),t]];default:return[[{re:1,im:0},le()],[le(),{re:1,im:0}]]}}function Ev(e,n){let t=e.map((u)=>({...u}));if(n.gate==="CNOT"&&n.control!==void 0){let u=4-n.control,o=4-n.target,i=e.map((a)=>({...a}));for(let a=0;a<32;a++)if(a>>u&1){let f=a^1<<o;i[f]=e[a]}return i}let r=kv(n.gate),l=4-n.target;for(let u=0;u<32;u++)if((u>>l&1)===0){let o=u|1<<l,i=e[u],a=e[o];t[u]=hu(Rt(r[0][0],i),Rt(r[0][1],a)),t[o]=hu(Rt(r[1][0],i),Rt(r[1][1],a))}return t}function Cv(e){let n=Array.from({length:32},(t,r)=>r===0?{re:1,im:0}:le());for(let t of e)n=Ev(n,t);return n}var Qi=(e)=>e.toString(2).padStart(5,"0"),Wr=()=>new Date().toLocaleTimeString("pt-BR",{hour12:!1}),Ar=(e)=>(e*100).toFixed(1).replace(".",",")+"%",Uc=[0,1,2,3,4].map((e)=>({gate:"H",target:e}));function _v({x:e,y:n,z:t,label:r}){let l=G.useRef(null),u=G.useRef({x:e,y:n,z:t,label:r});return u.current={x:e,y:n,z:t,label:r},G.useEffect(()=>{let o=0,i=performance.now(),a=(f)=>{let h=l.current;if(h){let p=h.getContext("2d");if(p){let{x:v,y:k,z:C,label:E}=u.current,$=280,c=280,s=140,d=140,y=104,_=(f-i)/1000,z=0.72+0.28*Math.sin(_*2.4),N=_*0.35;p.clearRect(0,0,280,280),p.strokeStyle="rgba(0,255,136,.28)",p.lineWidth=1;for(let F of[-0.66,-0.33,0,0.33,0.66])p.beginPath(),p.ellipse(140,140,104,Math.abs(33.28*(1-Math.abs(F)))+18,0,0,Math.PI*2),p.stroke(),p.beginPath(),p.ellipse(140,140,104*(1-Math.abs(F)*0.55),104,N,N,N+Math.PI*2),p.stroke();p.beginPath(),p.arc(140,140,104,0,Math.PI*2),p.strokeStyle="#00ff88",p.lineWidth=2,p.stroke(),p.fillStyle="#8fb8a2",p.font="11px JetBrains Mono",p.textAlign="center",p.fillText("|0⟩",140,28),p.fillText("|1⟩",140,262),p.fillText("|+⟩",258,144),p.fillText("|-⟩",22,144);let T=140+v*104,U=140-C*104;p.setLineDash([4,5]),p.strokeStyle="rgba(0,255,136,.45)",p.beginPath(),p.moveTo(140,140),p.lineTo(T,U),p.stroke(),p.setLineDash([]),p.strokeStyle="#00ff88",p.lineWidth=3,p.beginPath(),p.moveTo(140,140),p.lineTo(T,U),p.stroke(),p.fillStyle="#00ff88",p.shadowColor="#00ff88",p.shadowBlur=10+14*z,p.beginPath(),p.arc(T,U,6+1.6*z,0,Math.PI*2),p.fill(),p.shadowBlur=0,p.fillStyle="#eafff3",p.font="bold 12px JetBrains Mono",p.fillText(E,140,22),p.fillStyle="rgba(0,255,136,.9)",p.font="bold 10px JetBrains Mono",p.fillText("● MODO REAL • ANIMADO",140,262)}}o=requestAnimationFrame(a)};return o=requestAnimationFrame(a),()=>cancelAnimationFrame(o)},[]),m("canvas",{ref:l,width:280,height:280,className:"mx-auto h-auto w-full max-w-[280px]","aria-label":`Esfera de Bloch animada do ${r}`})}function Wi(){let[e,n]=G.useState(Uc),[t,r]=G.useState(0),[l,u]=G.useState(1),[o,i]=G.useState(0),[a,f]=G.useState([{time:Wr(),text:"PROCESSOR QUANTUM ATIVADO NO MÁXIMO • MODO REAL • VELOCIDADE DA LUZ • TRAVADO NO MÁXIMO",kind:"system"},{time:Wr(),text:"Superposição automática ligada: H em Q0–Q4 · 5 qubits ativos · 32 estados ao mesmo tempo.",kind:"system"},{time:Wr(),text:"Circuito pronto. Esfera de Bloch animada. Operações automáticas em tempo real.",kind:"system"}]),[h,p]=G.useState(0),[v,k]=G.useState(null),[C,E]=G.useState("PROCESSOR QUANTUM ATIVADO NO MÁXIMO • MODO REAL • Superposição automática ligada. Aplique uma porta por cima do modo automático — o modo real não desliga."),[$,c]=G.useState(5),[s,d]=G.useState(0),y=G.useMemo(()=>Cv(e),[e]),_=G.useRef(0);G.useEffect(()=>{let w=0,R=performance.now(),O=0,L=[{gate:"RY",target:0},{gate:"RZ",target:1},{gate:"S",target:2},{gate:"T",target:3},{gate:"RX",target:4},{gate:"RY",target:1},{gate:"RZ",target:3},{gate:"CNOT",target:1,control:0},{gate:"H",target:2},{gate:"RX",target:0},{gate:"RY",target:4},{gate:"S",target:0},{gate:"T",target:1},{gate:"CNOT",target:3,control:2},{gate:"RZ",target:4},{gate:"H",target:0}],q=(Q)=>{let ye=Math.min(100,Q-R);if(R=Q,O+=ye,O>=850){O=0;let ge=L[_.current%L.length];_.current+=1;let V=ge.gate==="CNOT"?`AUTO • MODO REAL • CNOT Q${ge.control} → Q${ge.target}`:`AUTO • MODO REAL • ${ge.gate} (${Bi[ge.gate]}) em Q${ge.target}`;n((H)=>[...H,ge].slice(-72)),c((H)=>H+1),d((H)=>H+1),f((H)=>[{time:Wr(),text:`${V} • PROCESSOR QUANTUM NO MÁXIMO`,kind:"gate"},...H].slice(0,80)),E(`${V} — modo automático no máximo, sem pausar. O modo real continua ativo.`)}w=requestAnimationFrame(q)};return w=requestAnimationFrame(q),()=>cancelAnimationFrame(w)},[]);let z=G.useMemo(()=>Array.from({length:5},(w,R)=>{let O=4-R,L=0;for(let q=0;q<32;q++)if(q>>O&1)L+=y[q].re**2+y[q].im**2;return{p1:L,p0:1-L,state:L<0.001?"|0⟩":L>0.999?"|1⟩":"SUPERPOSIÇÃO",sup:L>=0.001&&L<=0.999}}),[y]),N=G.useMemo(()=>{let w=4-o,R=le(),O=0;for(let V=0;V<32;V++){if(V>>w&1)continue;let H=y[V],Ft=y[V|1<<w];R=hu(R,Rt(H,{re:Ft.re,im:-Ft.im})),O+=H.re**2+H.im**2}let L=2*R.re,q=-2*R.im,Q=2*O-1,ye=Math.hypot(L,q,Q)||1,ge=0.5*(1+L*L+q*q+Q*Q);return{x:L,y:q,z:Q,theta:Math.acos(Math.max(-1,Math.min(1,Q/ye)))*180/Math.PI,phi:Math.atan2(q,L)*180/Math.PI,r:ye,purity:ge}},[y,o]),T=G.useMemo(()=>Array.from({length:5},(w,R)=>{let O=4-R,L=le(),q=0;for(let V=0;V<32;V++){if(V>>O&1)continue;let H=y[V],Ft=y[V|1<<O];L=hu(L,Rt(H,{re:Ft.re,im:-Ft.im})),q+=H.re**2+H.im**2}let Q=2*L.re,ye=-2*L.im,ge=2*q-1;return 0.5*(1+Q*Q+ye*ye+ge*ge)}).some((w)=>w<0.99),[y]),U=(w,R="gate")=>f((O)=>[{time:Wr(),text:w,kind:R},...O].slice(0,80)),F=(w,R)=>{n((O)=>[...O,...w].slice(-72)),c((O)=>O+w.length),U(R),E(R+" — aplicado por cima do modo automático. O MODO REAL continua ATIVO NO MÁXIMO.")},He=(w)=>{if(w==="CNOT"){if(l===t){E("Para o CNOT, escolha um qubit de controle diferente do alvo.");return}F([{gate:w,target:t,control:l}],`CNOT · controle Q${l} → alvo Q${t}`)}else F([{gate:w,target:t}],`${w} (${Bi[w]}) em Q${t}`)},Hr=()=>{F([{gate:"H",target:0},{gate:"CNOT",target:1,control:0}],"Emaranhamento: H em Q0 + CNOT Q0 → Q1 · estado Bell |Φ+⟩")},Ai=()=>{F([0,1,2,3,4].map((w)=>({gate:"H",target:w})),"Superposição total: H em Q0–Q4 · 32 estados ao mesmo tempo")},Hi=()=>{F([{gate:"H",target:o},{gate:"H",target:o}],`Interferência: H + H em Q${o} · as amplitudes se cancelam e voltam para |0⟩`)},xi=()=>{let w=y.map((Q)=>Q.re**2+Q.im**2),R=Math.random(),O=0;for(let Q=0;Q<32;Q++)if(R-=w[Q],R<=0){O=Q;break}let L=Qi(O);k({binary:L,decimal:O}),p((Q)=>Q+1);let q=L.split("").map((Q,ye)=>({gate:"X",target:ye})).filter((Q,ye)=>L[ye]==="1");n(q),U(`MEDIÇÃO TOTAL → ${L} · decimal ${O} · superposição colapsada`,"measure"),E(`Medição total colapsou o estado para |${L}⟩. O modo automático já continua no MÁXIMO — não houve desligamento.`)},Ki=()=>{let w=z[t].p1,R=Math.random()<w?1:0,O=4-t,L=y.map((V,H)=>(H>>O&1)===R?V:le()),q=Math.sqrt(L.reduce((V,H)=>V+H.re**2+H.im**2,0))||1,Q=L.map((V)=>wv(V,1/q)),ye=Qi(Q.findIndex((V)=>V.re**2+V.im**2>0.999)??0),ge=ye.split("").map((V,H)=>({gate:"X",target:H})).filter((V,H)=>ye[H]==="1");n(ge),p((V)=>V+1),U(`MEDIÇÃO Q${t} → ${R} · o qubit colapsou para |${R}⟩`,"measure"),E(`Q${t} medido: ${R}. Apenas esse qubit colapsou; os demais mantêm suas probabilidades. MODO REAL segue ATIVO.`)},Bc=()=>{if(!e.length)return;let w=e[e.length-1];n((R)=>R.slice(0,-1)),U(`Desfeito: ${w.gate} em Q${w.target}`,"system"),E("Última porta desfeita. O estado foi recalculado. MODO REAL continua ATIVO NO MÁXIMO.")},Qc=()=>{n(Uc),k(null),c((w)=>w+5),U("Circuito reiniciado NO MÁXIMO · estado resetado para superposição H em Q0–Q4","system"),E("Circuito reiniciado NO MÁXIMO. O PROCESSOR QUANTUM voltou para a superposição — nunca desligado.")},Wc=()=>E("TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR. O PROCESSOR QUANTUM segue ATIVO NO MÁXIMO • MODO REAL • VELOCIDADE DA LUZ."),Yi=y.map((w,R)=>({binary:Qi(R),prob:w.re**2+w.im**2,amp:w})).filter((w)=>w.prob>0.0005).sort((w,R)=>R.prob-w.prob),Ac=["H","X","Y","Z","S","T","RX","RY","RZ","CNOT"],Hc=[["Qubits supercondutores","Circuitos que se comportam como átomos artificiais e guardam 0, 1 ou uma combinação dos dois."],["Diluição / Criostato","Refrigeração próxima do zero absoluto para reduzir ruído térmico."],["Linhas de controle de micro-ondas","Pulsos que giram o estado do qubit, como as portas deste simulador."],["Lasers","Em algumas plataformas, usados para preparar e controlar qubits."],["Leitura / Medição","Amplifica um sinal minúsculo e registra 0 ou 1. Medir colapsa a superposição."],["Blindagem magnética","Protege os qubits de campos externos que poderiam mudar o estado."],["Eletrônica de controle","Gera pulsos com precisão de nanossegundos e sincroniza o experimento."],["Software de calibração","Mede erros, ajusta frequências e mantém o processador afinado."]];return m("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)"},className:"min-h-[100dvh] bg-[var(--bg)] text-[var(--text)]",children:g("div",{className:"relative overflow-x-clip",children:[m("div",{className:"pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(0,255,136,.14),transparent_65%)]"}),g("header",{className:"relative mx-auto max-w-7xl px-3 pt-5 sm:px-6 sm:pt-7",children:[m("p",{className:"text-center text-[10px] font-bold tracking-[0.18em] text-[var(--muted)] sm:text-xs",children:"SIMULADOR EDUCACIONAL — imita o comportamento de um QPU real, não é chip físico."}),g("div",{className:"mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",children:[g("div",{children:[g("div",{className:"flex items-center gap-2 text-[var(--neon)]",children:[m(Mr,{size:22}),m("span",{className:"text-xs font-bold tracking-[0.28em]",children:"PROCESSOR QUANTUM"})]}),g("h1",{className:"mt-2 text-[clamp(2rem,7vw,4.2rem)] font-bold leading-[0.9] tracking-tight",children:["PROCESSOR ",m("span",{className:"neon-text",children:"QUANTUM"})]}),m("p",{className:"mt-2 text-sm font-bold tracking-[0.18em] text-[var(--muted)]",children:"SIMULADOR EDUCACIONAL"})]}),g("div",{className:"flex flex-wrap items-center gap-2",children:[g("span",{className:"chip flex items-center gap-2 bg-[var(--surface-2)]",children:[m("span",{className:"h-2 w-2 rounded-full bg-[var(--neon)] pulsing"}),"SIMULADOR ATIVO • TRAVADO NO MÁXIMO"]}),m("span",{className:"chip bg-[var(--neon)] font-bold text-black",children:"5 QUBITS • SUPERPOSIÇÃO • EMARANHAMENTO • INTERFERÊNCIA"})]})]}),g("div",{className:"mt-4 flex flex-col gap-3 rounded-2xl border-2 border-[var(--neon)] bg-black p-3 shadow-[0_0_32px_rgba(0,255,136,.22)] sm:flex-row sm:items-center sm:justify-between",children:[g("div",{className:"flex items-center gap-3",children:[m($r,{size:28,className:"shrink-0 text-[var(--neon)]"}),g("div",{children:[m("p",{className:"text-base font-bold tracking-wide text-[var(--neon)] sm:text-lg",children:"MODO REAL • ATIVO • VELOCIDADE DA LUZ • TRAVADO NO MÁXIMO"}),m("p",{className:"text-xs text-[var(--muted)]",children:"Sem pausar • Sem desligar • Sem diminuir a velocidade • Operações automáticas em tempo real"})]})]}),g("div",{className:"shrink-0 text-left sm:text-right",children:[m("p",{className:"text-[10px] font-bold tracking-[0.2em] text-[var(--muted)]",children:"OPERAÇÕES QUÂNTICAS"}),m("p",{className:"mono text-3xl font-bold text-[var(--neon)] [overflow-wrap:anywhere]","aria-live":"polite",children:$.toLocaleString("pt-BR")}),g("p",{className:"mono text-[11px] text-[var(--muted)]",children:["automáticas: ",s.toLocaleString("pt-BR")," • subindo sozinho"]})]})]}),m("p",{className:"mt-4 max-w-3xl text-sm leading-relaxed text-[var(--muted)]",children:"Um laboratório de bolso para entender como um processador quântico pensa: aplique portas, veja o vetor girar, emaranhe qubits e meça o colapso — sem prometer hardware, lucro ou compra."})]}),g("main",{className:"mx-auto max-w-7xl space-y-4 px-3 py-5 sm:px-6",children:[g("div",{className:"panel p-4 sm:p-5",children:[g("div",{className:"flex flex-wrap items-center justify-between gap-2",children:[g("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Tr,{size:19,className:"text-[var(--neon)]"}),"REGISTRADOR DE QUBITS"]}),g("span",{className:"mono text-xs text-[var(--muted)]",children:["estado atual: |",z.map((w)=>w.state==="|1⟩"?"1":"0").join(""),"⟩ em base computacional"]})]}),m("div",{className:"mt-4 grid gap-3 sm:grid-cols-5",children:z.map((w,R)=>g("button",{onClick:()=>{i(R),r(R),E(`Q${R} selecionado para a esfera de Bloch e como alvo das portas.`)},className:`panel-2 p-3 text-left ${o===R?"border-[var(--neon)] shadow-[0_0_22px_rgba(0,255,136,.18)]":""}`,"aria-pressed":o===R,children:[g("div",{className:"flex items-center justify-between",children:[g("span",{className:"mono font-bold",children:["Q",R]}),m("span",{className:"text-[10px] text-[var(--muted)]",children:o===R?"SELECIONADO":"TOCAR P/ SELECIONAR"})]}),m("div",{className:`mt-3 text-2xl font-bold ${w.sup?"neon-text":""}`,children:w.state}),g("div",{className:"mt-3",children:[g("div",{className:"flex justify-between text-[10px] text-[var(--muted)]",children:[g("span",{children:["|0⟩ ",Ar(w.p0)]}),g("span",{children:["|1⟩ ",Ar(w.p1)]})]}),m("div",{className:"mt-1 h-2 overflow-hidden rounded-full bg-black",children:m("div",{className:`h-full rounded-full bg-[var(--neon)] ${w.sup?"pulsing":""}`,style:{width:`${w.p1*100}%`}})})]}),g("div",{className:"mt-3 grid grid-cols-2 gap-1 text-center text-[11px] mono",children:[g("span",{className:"rounded bg-black py-1",children:["P(0) ",Ar(w.p0)]}),g("span",{className:"rounded bg-black py-1",children:["P(1) ",Ar(w.p1)]})]})]},R))}),g("p",{className:"mt-3 text-xs leading-relaxed text-[var(--muted)]",children:["A barra mostra a chance de medir ",m("b",{className:"text-[var(--text)]",children:"|1⟩"}),". Verde pulsante = superposição: o qubit ainda não escolheu um valor."]})]}),g("div",{className:"grid gap-4 lg:grid-cols-5",children:[g("section",{className:"panel p-4 sm:p-5 lg:col-span-3",children:[g("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Qr,{size:19,className:"text-[var(--neon)]"}),"PORTAS QUÂNTICAS"]}),m("p",{className:"mt-1 text-xs text-[var(--muted)]",children:"Aplicam uma operação no qubit alvo e recalculam o vetor de estado completo."}),g("div",{className:"mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3",children:[g("label",{className:"text-xs font-bold text-[var(--muted)]",children:["QUBIT ALVO",m("select",{value:t,onChange:(w)=>r(Number(w.target.value)),className:"mt-1 w-full rounded-lg border border-[var(--line)] bg-black p-2.5 text-sm text-white",children:[0,1,2,3,4].map((w)=>g("option",{value:w,children:["Q",w]},w))})]}),g("label",{className:"text-xs font-bold text-[var(--muted)]",children:["CONTROLE · CNOT",m("select",{value:l,onChange:(w)=>u(Number(w.target.value)),className:"mt-1 w-full rounded-lg border border-[var(--line)] bg-black p-2.5 text-sm text-white",children:[0,1,2,3,4].map((w)=>g("option",{value:w,children:["Q",w," ",w===t?"(igual ao alvo)":""]},w))})]}),g("div",{className:"rounded-lg border border-[var(--line)] bg-black p-2.5 text-xs",children:[m("span",{className:"text-[var(--muted)]",children:"ALVO ATUAL"}),g("div",{className:"mono mt-1 text-sm",children:["Q",t," → ",z[t].state]})]})]}),m("div",{className:"mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10",children:Ac.map((w)=>m("button",{onClick:()=>He(w),className:"btn mono py-3 text-base",children:w},w))}),g("p",{className:"mt-3 text-xs leading-relaxed text-[var(--muted)]",children:[m("b",{className:"text-[var(--text)]",children:Bi.H})," · H cria superposição · X inverte 0/1 · Z, S e T mudam a fase · RX/RY/RZ giram 90° · CNOT liga dois qubits."]}),g("div",{className:"mt-4 grid gap-2 sm:grid-cols-2",children:[g("button",{onClick:Hr,className:"btn btn-primary flex items-center justify-center gap-2",children:[m(Nt,{size:17}),"CRIAR EMARANHAMENTO"]}),g("button",{onClick:Ai,className:"btn flex items-center justify-center gap-2",children:[m(an,{size:17}),"SUPERPOSIÇÃO TOTAL"]}),g("button",{onClick:Hi,className:"btn flex items-center justify-center gap-2",children:[m(zt,{size:17}),"TESTAR INTERFERÊNCIA"]}),g("button",{onClick:Ki,className:"btn flex items-center justify-center gap-2",children:[m(Dr,{size:17}),"MEDIR 1 QUBIT · Q",t]})]}),g("button",{onClick:xi,className:"btn btn-primary mt-2 flex w-full items-center justify-center gap-2 py-3 text-base",children:[m(Ur,{size:18}),"MEDIR TUDO"]}),v&&g("div",{className:"mt-3 rounded-xl border border-[var(--neon)] bg-black p-3 text-center",children:[m("div",{className:"text-[11px] tracking-[0.2em] text-[var(--muted)]",children:"ÚLTIMA MEDIÇÃO TOTAL"}),m("div",{className:"mono mt-1 text-3xl font-bold neon-text [overflow-wrap:anywhere]",children:v.binary}),g("div",{className:"mono mt-1 text-xs text-[var(--muted)]",children:["decimal ",v.decimal," · 5 bits"]})]}),m("div",{className:"mt-3 rounded-xl bg-black p-3 text-xs leading-relaxed text-[var(--muted)]",role:"status",children:C})]}),g("section",{className:"panel p-4 sm:p-5 lg:col-span-2",children:[g("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Rr,{size:19,className:"text-[var(--neon)]"}),"ESFERA DE BLOCH · Q",o]}),m("p",{className:"mt-1 text-xs text-[var(--muted)]",children:"O vetor mostra a direção do qubit selecionado. Aplique H, X ou Z e veja ele se mover."}),m("div",{className:"mt-2",children:m(_v,{x:N.x,y:N.y,z:N.z,label:`Q${o} · ${z[o].state}`})}),g("div",{className:"grid grid-cols-3 gap-2 text-center mono text-xs",children:[g("div",{className:"panel-2 p-2",children:["θ",m("br",{}),g("b",{className:"text-sm text-[var(--neon)]",children:[N.theta.toFixed(0),"°"]})]}),g("div",{className:"panel-2 p-2",children:["φ",m("br",{}),g("b",{className:"text-sm text-[var(--neon)]",children:[N.phi.toFixed(0),"°"]})]}),g("div",{className:"panel-2 p-2",children:["|v|",m("br",{}),m("b",{className:"text-sm text-[var(--neon)]",children:N.r.toFixed(2)})]})]}),m("p",{className:"mt-3 text-xs leading-relaxed text-[var(--muted)]",children:"Vetor curto (|v| < 1) pode indicar que o qubit está emaranhado: parte da informação vive na relação entre qubits, não em um só."})]})]}),g("section",{className:"panel p-4 sm:p-5",children:[g("div",{className:"flex flex-wrap items-center justify-between gap-3",children:[g("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Fn,{size:19,className:"text-[var(--neon)]"}),"CIRCUITO QUÂNTICO"]}),g("div",{className:"flex gap-2",children:[g("button",{onClick:Bc,className:"btn flex items-center gap-1 !py-2 text-xs",children:[m(Vr,{size:14}),"DESFAZER ÚLTIMA PORTA"]}),g("button",{onClick:Qc,className:"btn flex items-center gap-1 !py-2 text-xs",children:[m(Pt,{size:14}),"LIMPAR CIRCUITO"]})]})]}),m("div",{className:"mt-4 overflow-x-auto pb-1",children:m("div",{className:"min-w-[560px]",children:[0,1,2,3,4].map((w)=>g("div",{className:"flex min-h-[52px] items-center gap-2 border-b border-[var(--line)] py-1",children:[g("span",{className:"mono w-10 shrink-0 text-sm font-bold",children:["Q",w]}),m("span",{className:"h-px flex-1 bg-[var(--line)]"}),g("div",{className:"flex gap-1.5",children:[e.map((R,O)=>R.target===w||R.control===w?m("span",{className:`flex h-9 min-w-9 items-center justify-center rounded-lg border px-1 text-xs font-bold ${R.control===w?"border-dashed bg-black text-[var(--muted)]":"bg-[var(--neon)] text-black"}`,title:R.gate,children:R.control===w?"●":R.gate},O):m("span",{className:"h-9 w-9 shrink-0 opacity-0",children:"·"},O)),e.length===0&&m("span",{className:"text-xs text-[var(--muted)]",children:"nenhuma porta aplicada"})]})]},w))})}),m("p",{className:"mt-2 text-xs text-[var(--muted)]",children:"Leia da esquerda para a direita. ● marca o controle do CNOT. O circuito é recalculado do zero a cada desfazer."})]}),g("div",{className:"grid gap-4 md:grid-cols-3",children:[g("section",{className:"panel p-4 sm:p-5",children:[m(Nt,{className:"text-[var(--neon)]"}),m("h3",{className:"mt-2 font-bold",children:"EMARANHAMENTO"}),m("p",{className:"mt-2 text-sm leading-relaxed text-[var(--muted)]",children:"H em Q0 + CNOT Q0 → Q1 cria o estado Bell:"}),m("p",{className:"mono mt-3 rounded-lg bg-black p-3 text-center text-sm text-[var(--neon)] [overflow-wrap:anywhere]",children:"|Φ+⟩ = (|00⟩ + |11⟩) / √2"}),m("p",{className:"mt-3 text-sm leading-relaxed text-[var(--muted)]",children:"Se medir Q0 e der 0, Q1 já será 0. Se der 1, Q1 já será 1. Não é mensagem instantânea: é correlação que só aparece ao comparar os resultados."}),m("button",{onClick:Hr,className:"btn btn-primary mt-3 w-full",children:"APLICAR H + CNOT AGORA"})]}),g("section",{className:"panel p-4 sm:p-5",children:[m(an,{className:"text-[var(--neon)]"}),m("h3",{className:"mt-2 font-bold",children:"SUPERPOSIÇÃO · 2⁵ = 32 ESTADOS"}),m("p",{className:"mt-2 text-sm leading-relaxed text-[var(--muted)]",children:"Com H nos 5 qubits, o registrador segura 32 possibilidades ao mesmo tempo — até a medição escolher uma."}),m("div",{className:"mt-3 max-h-44 overflow-y-auto rounded-lg bg-black p-2 text-xs mono",children:Yi.length?Yi.map((w)=>g("div",{className:"flex justify-between gap-2 border-b border-[var(--line)] py-1",children:[g("span",{children:["|",w.binary,"⟩"]}),m("span",{className:"text-[var(--neon)]",children:Ar(w.prob)})]},w.binary)):m("p",{className:"text-[var(--muted)]",children:"Aplique a superposição total para listar os estados."})}),m("button",{onClick:Ai,className:"btn mt-3 w-full",children:"SUPERPOSIÇÃO TOTAL"})]}),g("section",{className:"panel p-4 sm:p-5",children:[m(zt,{className:"text-[var(--neon)]"}),m("h3",{className:"mt-2 font-bold",children:"INTERFERÊNCIA"}),m("p",{className:"mt-2 text-sm leading-relaxed text-[var(--muted)]",children:"H + H cancela: a primeira porta espalha as amplitudes; a segunda faz as ondas se somarem em |0⟩ e se cancelarem em |1⟩."}),g("p",{className:"mono mt-3 rounded-lg bg-black p-3 text-center text-[var(--neon)]",children:["H · H · Q",o," → |0⟩"]}),m("p",{className:"mt-3 text-sm text-[var(--muted)]",children:"É assim que algoritmos quânticos amplificam a resposta certa e apagam as erradas."}),m("button",{onClick:Hi,className:"btn mt-3 w-full",children:"TESTAR INTERFERÊNCIA"})]})]}),g("section",{className:"panel p-4 sm:p-5",children:[g("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Lr,{size:19,className:"text-[var(--neon)]"}),"MEDIÇÃO"]}),m("p",{className:"mt-2 text-sm leading-relaxed text-[var(--muted)]",children:"Medir destrói a superposição. O resultado é aleatório, mas ponderado pelas probabilidades: um estado com 90% de chance de |1⟩ quase sempre devolve 1. Depois do colapso, o qubit fica no valor medido."}),g("div",{className:"mt-3 flex flex-wrap gap-2",children:[m("button",{onClick:xi,className:"btn btn-primary",children:"MEDIR TUDO"}),g("button",{onClick:Ki,className:"btn",children:["MEDIR 1 QUBIT · Q",t]})]})]}),g("div",{className:"grid gap-4 lg:grid-cols-5",children:[g("section",{className:"panel p-4 sm:p-5 lg:col-span-3",children:[g("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Fr,{size:19,className:"text-[var(--neon)]"}),"COMPONENTES REAIS DE UM QPU"]}),m("p",{className:"mt-1 text-xs text-[var(--muted)]",children:"Lista educativa. No simulador, esses itens são representados — não fabricados."}),m("div",{className:"mt-4 space-y-3",children:Hc.map(([w,R],O)=>g("div",{className:"flex gap-3",children:[m("span",{className:"mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-xs text-[var(--neon)]",children:String(O+1).padStart(2,"0")}),g("div",{children:[m("h3",{className:"text-sm font-bold",children:w}),m("p",{className:"text-sm leading-relaxed text-[var(--muted)]",children:R})]})]},w))})]}),g("div",{className:"space-y-4 lg:col-span-2",children:[g("section",{className:"panel p-4 sm:p-5",children:[g("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Br,{size:19,className:"text-[var(--neon)]"}),"PAINEL DE STATUS"]}),m("dl",{className:"mt-4 space-y-3 text-sm",children:[["Qubits ativos","5 / 5"],["Operações quânticas",$.toLocaleString("pt-BR")],["Operações automáticas",s.toLocaleString("pt-BR")],["Portas aplicadas",$.toLocaleString("pt-BR")],["Medições feitas",String(h)],["Emaranhamento",T?"SIM":"NÃO"],["Modo","MODO REAL • ATIVO"],["Velocidade","VELOCIDADE DA LUZ"],["Trava","TRAVADO NO MÁXIMO"]].map(([w,R])=>g("div",{className:"flex items-center justify-between border-b border-[var(--line)] pb-2",children:[m("dt",{className:"text-[var(--muted)]",children:w}),m("dd",{className:"mono font-bold text-[var(--neon)] [overflow-wrap:anywhere]",children:R})]},w))}),g("div",{className:"mt-4 rounded-xl border border-[var(--line)] bg-black p-3",children:[g("p",{className:"flex items-center gap-2 text-xs font-bold text-[var(--neon)]",children:[m(Ir,{size:14})," TRAVADO / SELADO • NÃO HÁ BOTÃO DE DESLIGAR"]}),m("button",{type:"button",disabled:!0,"aria-disabled":"true",title:"TRAVADO / SELADO. NÃO HÁ BOTÃO DE DESLIGAR.",className:"btn mt-3 w-full cursor-not-allowed opacity-60",children:"DESLIGAR — BLOQUEADO"}),m("button",{type:"button",onClick:Wc,className:"btn mt-2 w-full",children:"TOCAR PARA CONFIRMAR A TRAVA"}),m("p",{className:"mt-2 text-xs leading-relaxed text-[var(--muted)]",children:"Não há como pausar, desligar ou diminuir a velocidade: o PROCESSOR QUANTUM segue ATIVO NO MÁXIMO."})]})]}),g("section",{className:"panel p-4 sm:p-5",children:[g("h2",{className:"flex items-center gap-2 text-lg font-bold",children:[m(Or,{size:19,className:"text-[var(--neon)]"}),"LOG QUÂNTICO"]}),g("button",{onClick:()=>{f([]),E("Log limpo. O PROCESSOR QUANTUM continua ATIVO NO MÁXIMO — o log volta a registrar as operações automáticas.")},className:"btn mt-3 flex items-center gap-1 !py-2 text-xs",children:[m(Pt,{size:14}),"LIMPAR LOG"]}),m("div",{className:"mt-3 max-h-64 space-y-2 overflow-y-auto pr-1",children:a.length?a.map((w,R)=>g("div",{className:"rounded-lg bg-black p-2.5 text-xs leading-relaxed",children:[m("span",{className:"mono text-[var(--neon)]",children:w.time})," · ",m("span",{className:"text-[var(--muted)]",children:w.kind==="measure"?"MEDIÇÃO":w.kind==="system"?"SISTEMA":"PORTA"}),m("div",{className:"[overflow-wrap:anywhere]",children:w.text})]},R)):m("p",{className:"text-xs text-[var(--muted)]",children:"Log vazio. Aplique uma porta para registrar aqui."})})]})]})]}),g("footer",{className:"pb-4 pt-2 text-center text-xs leading-relaxed text-[var(--muted)]",children:["PROCESSOR QUANTUM · Simulador educacional. Nenhum cálculo aqui usa chip físico, e nenhum resultado promete hardware real, lucro ou compra.",m("br",{}),"Experimente: H → CNOT → meça. Depois, limpe o circuito e tente de novo."]})]})]})})}$c.createRoot(document.getElementById("root")).render(m(Vc.default.StrictMode,{children:m(Wi,{})}));
</script>
  <script>(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html>