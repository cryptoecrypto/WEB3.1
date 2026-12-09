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
  
  <script type="module">var Wp=Object.create;var{getPrototypeOf:Vp,defineProperty:Ti,getOwnPropertyNames:Qp}=Object;var Hp=Object.prototype.hasOwnProperty;var St=(e,n,t)=>{t=e!=null?Wp(Vp(e)):{};let r=n||!e||!e.__esModule?Ti(t,"default",{value:e,enumerable:!0}):t;for(let l of Qp(e))if(!Hp.call(r,l))Ti(r,l,{get:()=>e[l],enumerable:!0});return r};var $l=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports);var Op=(e,n)=>{for(var t in n)Ti(e,t,{get:n[t],enumerable:!0,configurable:!0,set:(r)=>n[t]=()=>r})};var xp=(e,n)=>()=>(e&&(n=e(e=0)),n);var jr=$l((r0)=>{var Tr=Symbol.for("react.element"),Fp=Symbol.for("react.portal"),Ip=Symbol.for("react.fragment"),Kp=Symbol.for("react.strict_mode"),Zp=Symbol.for("react.profiler"),Jp=Symbol.for("react.provider"),Bp=Symbol.for("react.context"),Gp=Symbol.for("react.forward_ref"),Yp=Symbol.for("react.suspense"),Xp=Symbol.for("react.memo"),Ap=Symbol.for("react.lazy"),Nf=Symbol.iterator;function qp(e){if(e===null||typeof e!=="object")return null;return e=Nf&&e[Nf]||e["@@iterator"],typeof e==="function"?e:null}var jf={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Rf=Object.assign,Mf={};function xt(e,n,t){this.props=e,this.context=n,this.refs=Mf,this.updater=t||jf}xt.prototype.isReactComponent={};xt.prototype.setState=function(e,n){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};xt.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Lf(){}Lf.prototype=xt.prototype;function Ri(e,n,t){this.props=e,this.context=n,this.refs=Mf,this.updater=t||jf}var Mi=Ri.prototype=new Lf;Mi.constructor=Ri;Rf(Mi,xt.prototype);Mi.isPureReactComponent=!0;var Pf=Array.isArray,Df=Object.prototype.hasOwnProperty,Li={current:null},Uf={key:!0,ref:!0,__self:!0,__source:!0};function $f(e,n,t){var r,l={},u=null,i=null;if(n!=null)for(r in n.ref!==void 0&&(i=n.ref),n.key!==void 0&&(u=""+n.key),n)Df.call(n,r)&&!Uf.hasOwnProperty(r)&&(l[r]=n[r]);var o=arguments.length-2;if(o===1)l.children=t;else if(1<o){for(var s=Array(o),a=0;a<o;a++)s[a]=arguments[a+2];l.children=s}if(e&&e.defaultProps)for(r in o=e.defaultProps,o)l[r]===void 0&&(l[r]=o[r]);return{$$typeof:Tr,type:e,key:u,ref:i,props:l,_owner:Li.current}}function bp(e,n){return{$$typeof:Tr,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function Di(e){return typeof e==="object"&&e!==null&&e.$$typeof===Tr}function e0(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var Tf=/\/+/g;function ji(e,n){return typeof e==="object"&&e!==null&&e.key!=null?e0(""+e.key):n.toString(36)}function Vl(e,n,t,r,l){var u=typeof e;if(u==="undefined"||u==="boolean")e=null;var i=!1;if(e===null)i=!0;else switch(u){case"string":case"number":i=!0;break;case"object":switch(e.$$typeof){case Tr:case Fp:i=!0}}if(i)return i=e,l=l(i),e=r===""?"."+ji(i,0):r,Pf(l)?(t="",e!=null&&(t=e.replace(Tf,"$&/")+"/"),Vl(l,n,t,"",function(a){return a})):l!=null&&(Di(l)&&(l=bp(l,t+(!l.key||i&&i.key===l.key?"":(""+l.key).replace(Tf,"$&/")+"/")+e)),n.push(l)),1;if(i=0,r=r===""?".":r+":",Pf(e))for(var o=0;o<e.length;o++){u=e[o];var s=r+ji(u,o);i+=Vl(u,n,t,s,l)}else if(s=qp(e),typeof s==="function")for(e=s.call(e),o=0;!(u=e.next()).done;)u=u.value,s=r+ji(u,o++),i+=Vl(u,n,t,s,l);else if(u==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return i}function Wl(e,n,t){if(e==null)return e;var r=[],l=0;return Vl(e,r,"","",function(u){return n.call(t,u,l++)}),r}function n0(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){if(e._status===0||e._status===-1)e._status=1,e._result=t},function(t){if(e._status===0||e._status===-1)e._status=2,e._result=t}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var $e={current:null},Ql={transition:null},t0={ReactCurrentDispatcher:$e,ReactCurrentBatchConfig:Ql,ReactCurrentOwner:Li};function Wf(){throw Error("act(...) is not supported in production builds of React.")}r0.Children={map:Wl,forEach:function(e,n,t){Wl(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return Wl(e,function(){n++}),n},toArray:function(e){return Wl(e,function(n){return n})||[]},only:function(e){if(!Di(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};r0.Component=xt;r0.Fragment=Ip;r0.Profiler=Zp;r0.PureComponent=Ri;r0.StrictMode=Kp;r0.Suspense=Yp;r0.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=t0;r0.act=Wf;r0.cloneElement=function(e,n,t){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=Rf({},e.props),l=e.key,u=e.ref,i=e._owner;if(n!=null){if(n.ref!==void 0&&(u=n.ref,i=Li.current),n.key!==void 0&&(l=""+n.key),e.type&&e.type.defaultProps)var o=e.type.defaultProps;for(s in n)Df.call(n,s)&&!Uf.hasOwnProperty(s)&&(r[s]=n[s]===void 0&&o!==void 0?o[s]:n[s])}var s=arguments.length-2;if(s===1)r.children=t;else if(1<s){o=Array(s);for(var a=0;a<s;a++)o[a]=arguments[a+2];r.children=o}return{$$typeof:Tr,type:e.type,key:l,ref:u,props:r,_owner:i}};r0.createContext=function(e){return e={$$typeof:Bp,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Jp,_context:e},e.Consumer=e};r0.createElement=$f;r0.createFactory=function(e){var n=$f.bind(null,e);return n.type=e,n};r0.createRef=function(){return{current:null}};r0.forwardRef=function(e){return{$$typeof:Gp,render:e}};r0.isValidElement=Di;r0.lazy=function(e){return{$$typeof:Ap,_payload:{_status:-1,_result:e},_init:n0}};r0.memo=function(e,n){return{$$typeof:Xp,type:e,compare:n===void 0?null:n}};r0.startTransition=function(e){var n=Ql.transition;Ql.transition={};try{e()}finally{Ql.transition=n}};r0.unstable_act=Wf;r0.useCallback=function(e,n){return $e.current.useCallback(e,n)};r0.useContext=function(e){return $e.current.useContext(e)};r0.useDebugValue=function(){};r0.useDeferredValue=function(e){return $e.current.useDeferredValue(e)};r0.useEffect=function(e,n){return $e.current.useEffect(e,n)};r0.useId=function(){return $e.current.useId()};r0.useImperativeHandle=function(e,n,t){return $e.current.useImperativeHandle(e,n,t)};r0.useInsertionEffect=function(e,n){return $e.current.useInsertionEffect(e,n)};r0.useLayoutEffect=function(e,n){return $e.current.useLayoutEffect(e,n)};r0.useMemo=function(e,n){return $e.current.useMemo(e,n)};r0.useReducer=function(e,n,t){return $e.current.useReducer(e,n,t)};r0.useRef=function(e){return $e.current.useRef(e)};r0.useState=function(e){return $e.current.useState(e)};r0.useSyncExternalStore=function(e,n,t){return $e.current.useSyncExternalStore(e,n,t)};r0.useTransition=function(){return $e.current.useTransition()};r0.version="18.3.1"});var If=$l((x0)=>{function $i(e,n){var t=e.length;e.push(n);e:for(;0<t;){var r=t-1>>>1,l=e[r];if(0<Hl(l,n))e[r]=n,e[t]=l,t=r;else break e}}function dn(e){return e.length===0?null:e[0]}function Il(e){if(e.length===0)return null;var n=e[0],t=e.pop();if(t!==n){e[0]=t;e:for(var r=0,l=e.length,u=l>>>1;r<u;){var i=2*(r+1)-1,o=e[i],s=i+1,a=e[s];if(0>Hl(o,t))s<l&&0>Hl(a,o)?(e[r]=a,e[s]=t,r=s):(e[r]=o,e[i]=t,r=i);else if(s<l&&0>Hl(a,t))e[r]=a,e[s]=t,r=s;else break e}}return n}function Hl(e,n){var t=e.sortIndex-n.sortIndex;return t!==0?t:e.id-n.id}if(typeof performance==="object"&&typeof performance.now==="function")Wi=performance,x0.unstable_now=function(){return Wi.now()};else Ol=Date,Vi=Ol.now(),x0.unstable_now=function(){return Ol.now()-Vi};var Wi,Ol,Vi,Nn=[],Xn=[],O0=1,nn=null,Re=3,Kl=!1,Et=!1,Mr=!1,Qf=typeof setTimeout==="function"?setTimeout:null,Hf=typeof clearTimeout==="function"?clearTimeout:null,Vf=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function Qi(e){for(var n=dn(Xn);n!==null;){if(n.callback===null)Il(Xn);else if(n.startTime<=e)Il(Xn),n.sortIndex=n.expirationTime,$i(Nn,n);else break;n=dn(Xn)}}function Oi(e){if(Mr=!1,Qi(e),!Et)if(dn(Nn)!==null)Et=!0,Fi(xi);else{var n=dn(Xn);n!==null&&Ii(Oi,n.startTime-e)}}function xi(e,n){Et=!1,Mr&&(Mr=!1,Hf(Lr),Lr=-1),Kl=!0;var t=Re;try{Qi(n);for(nn=dn(Nn);nn!==null&&(!(nn.expirationTime>n)||e&&!Ff());){var r=nn.callback;if(typeof r==="function"){nn.callback=null,Re=nn.priorityLevel;var l=r(nn.expirationTime<=n);n=x0.unstable_now(),typeof l==="function"?nn.callback=l:nn===dn(Nn)&&Il(Nn),Qi(n)}else Il(Nn);nn=dn(Nn)}if(nn!==null)var u=!0;else{var i=dn(Xn);i!==null&&Ii(Oi,i.startTime-n),u=!1}return u}finally{nn=null,Re=t,Kl=!1}}var Zl=!1,xl=null,Lr=-1,Of=5,xf=-1;function Ff(){return x0.unstable_now()-xf<Of?!1:!0}function Ui(){if(xl!==null){var e=x0.unstable_now();xf=e;var n=!0;try{n=xl(!0,e)}finally{n?Rr():(Zl=!1,xl=null)}}else Zl=!1}var Rr;if(typeof Vf==="function")Rr=function(){Vf(Ui)};else if(typeof MessageChannel<"u")Fl=new MessageChannel,Hi=Fl.port2,Fl.port1.onmessage=Ui,Rr=function(){Hi.postMessage(null)};else Rr=function(){Qf(Ui,0)};var Fl,Hi;function Fi(e){xl=e,Zl||(Zl=!0,Rr())}function Ii(e,n){Lr=Qf(function(){e(x0.unstable_now())},n)}x0.unstable_IdlePriority=5;x0.unstable_ImmediatePriority=1;x0.unstable_LowPriority=4;x0.unstable_NormalPriority=3;x0.unstable_Profiling=null;x0.unstable_UserBlockingPriority=2;x0.unstable_cancelCallback=function(e){e.callback=null};x0.unstable_continueExecution=function(){Et||Kl||(Et=!0,Fi(xi))};x0.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Of=0<e?Math.floor(1000/e):5};x0.unstable_getCurrentPriorityLevel=function(){return Re};x0.unstable_getFirstCallbackNode=function(){return dn(Nn)};x0.unstable_next=function(e){switch(Re){case 1:case 2:case 3:var n=3;break;default:n=Re}var t=Re;Re=n;try{return e()}finally{Re=t}};x0.unstable_pauseExecution=function(){};x0.unstable_requestPaint=function(){};x0.unstable_runWithPriority=function(e,n){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=Re;Re=e;try{return n()}finally{Re=t}};x0.unstable_scheduleCallback=function(e,n,t){var r=x0.unstable_now();switch(typeof t==="object"&&t!==null?(t=t.delay,t=typeof t==="number"&&0<t?r+t:r):t=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=t+l,e={id:O0++,callback:n,priorityLevel:e,startTime:t,expirationTime:l,sortIndex:-1},t>r?(e.sortIndex=t,$i(Xn,e),dn(Nn)===null&&e===dn(Xn)&&(Mr?(Hf(Lr),Lr=-1):Mr=!0,Ii(Oi,t-r))):(e.sortIndex=l,$i(Nn,e),Et||Kl||(Et=!0,Fi(xi))),e};x0.unstable_shouldYield=Ff;x0.unstable_wrapCallback=function(e){var n=Re;return function(){var t=Re;Re=n;try{return e.apply(this,arguments)}finally{Re=t}}}});var Xs={};Op(Xs,{version:()=>rp,unstable_renderSubtreeIntoContainer:()=>tp,unstable_batchedUpdates:()=>np,unmountComponentAtNode:()=>ep,render:()=>bd,hydrateRoot:()=>qd,hydrate:()=>Ad,flushSync:()=>Xd,findDOMNode:()=>Yd,createRoot:()=>Gd,createPortal:()=>Bd,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>Jd});function k(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Wt(e,n){fr(e,n),fr(e+"Capture",n)}function fr(e,n){rl[e]=n;for(e=0;e<n.length;e++)Yc.add(n[e])}function ov(e){if(ao.call(Zf,e))return!0;if(ao.call(Kf,e))return!1;if(iv.test(e))return Zf[e]=!0;return Kf[e]=!0,!1}function sv(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(t!==null)return!t.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function fv(e,n,t,r){if(n===null||typeof n>"u"||sv(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function Qe(e,n,t,r,l,u,i){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=u,this.removeEmptyString=i}function os(e){return e[1].toUpperCase()}function ss(e,n,t,r){var l=Pe.hasOwnProperty(n)?Pe[n]:null;if(l!==null?l.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")fv(n,t,l,r)&&(t=null),r||l===null?ov(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):l.mustUseProperty?e[l.propertyName]=t===null?l.type===3?!1:"":t:(n=l.attributeName,r=l.attributeNamespace,t===null?e.removeAttribute(n):(l=l.type,t=l===3||l===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t)))}function Dr(e){if(e===null||typeof e!=="object")return null;return e=Jf&&e[Jf]||e["@@iterator"],typeof e==="function"?e:null}function Or(e){if(Ki===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);Ki=n&&n[1]||""}return`
`+Ki+e}function Ji(e,n){if(!e||Zi)return"";Zi=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(a){var r=a}Reflect.construct(e,[],n)}else{try{n.call()}catch(a){r=a}e.call(n.prototype)}else{try{throw Error()}catch(a){r=a}e()}}catch(a){if(a&&r&&typeof a.stack==="string"){for(var l=a.stack.split(`
`),u=r.stack.split(`
`),i=l.length-1,o=u.length-1;1<=i&&0<=o&&l[i]!==u[o];)o--;for(;1<=i&&0<=o;i--,o--)if(l[i]!==u[o]){if(i!==1||o!==1)do if(i--,o--,0>o||l[i]!==u[o]){var s=`
`+l[i].replace(" at new "," at ");return e.displayName&&s.includes("<anonymous>")&&(s=s.replace("<anonymous>",e.displayName)),s}while(1<=i&&0<=o);break}}}finally{Zi=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?Or(e):""}function cv(e){switch(e.tag){case 5:return Or(e.type);case 16:return Or("Lazy");case 13:return Or("Suspense");case 19:return Or("SuspenseList");case 0:case 2:case 15:return e=Ji(e.type,!1),e;case 11:return e=Ji(e.type.render,!1),e;case 1:return e=Ji(e.type,!0),e;default:return""}}function ho(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case Jt:return"Fragment";case Zt:return"Portal";case po:return"Profiler";case fs:return"StrictMode";case vo:return"Suspense";case mo:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case Ac:return(e.displayName||"Context")+".Consumer";case Xc:return(e._context.displayName||"Context")+".Provider";case cs:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case as:return n=e.displayName||null,n!==null?n:ho(e.type)||"Memo";case qn:n=e._payload,e=e._init;try{return ho(e(n))}catch(t){}}return null}function av(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return ho(n);case 8:return n===fs?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n==="function")return n.displayName||n.name||null;if(typeof n==="string")return n}return null}function dt(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function bc(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function dv(e){var n=bc(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get==="function"&&typeof t.set==="function"){var{get:l,set:u}=t;return Object.defineProperty(e,n,{configurable:!0,get:function(){return l.call(this)},set:function(i){r=""+i,u.call(this,i)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(i){r=""+i},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function Bl(e){e._valueTracker||(e._valueTracker=dv(e))}function ea(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=bc(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function gu(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(n){return e.body}}function yo(e,n){var t=n.checked;return oe({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t!=null?t:e._wrapperState.initialChecked})}function Bf(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=dt(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function na(e,n){n=n.checked,n!=null&&ss(e,"checked",n,!1)}function go(e,n){na(e,n);var t=dt(n.value),r=n.type;if(t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+t}else e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?ko(e,n.type,t):n.hasOwnProperty("defaultValue")&&ko(e,n.type,dt(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function Gf(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function ko(e,n,t){if(n!=="number"||gu(e.ownerDocument)!==e)t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t)}function rr(e,n,t,r){if(e=e.options,n){n={};for(var l=0;l<t.length;l++)n["$"+t[l]]=!0;for(t=0;t<e.length;t++)l=n.hasOwnProperty("$"+e[t].value),e[t].selected!==l&&(e[t].selected=l),l&&r&&(e[t].defaultSelected=!0)}else{t=""+dt(t),n=null;for(l=0;l<e.length;l++){if(e[l].value===t){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}n!==null||e[l].disabled||(n=e[l])}n!==null&&(n.selected=!0)}}function wo(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(k(91));return oe({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function Yf(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(k(92));if(xr(t)){if(1<t.length)throw Error(k(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:dt(t)}}function ta(e,n){var t=dt(n.value),r=dt(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function Xf(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function ra(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function So(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?ra(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function ll(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}function ua(e,n,t){return n==null||typeof n==="boolean"||n===""?"":t||typeof n!=="number"||n===0||Gr.hasOwnProperty(e)&&Gr[e]?(""+n).trim():n+"px"}function ia(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,l=ua(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,l):e[t]=l}}function Eo(e,n){if(n){if(vv[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(k(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(k(60));if(typeof n.dangerouslySetInnerHTML!=="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(k(61))}if(n.style!=null&&typeof n.style!=="object")throw Error(k(62))}}function _o(e,n){if(e.indexOf("-")===-1)return typeof n.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function ds(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function Af(e){if(e=El(e)){if(typeof Co!=="function")throw Error(k(280));var n=e.stateNode;n&&(n=Ju(n),Co(e.stateNode,e.type,n))}}function oa(e){lr?ur?ur.push(e):ur=[e]:lr=e}function sa(){if(lr){var e=lr,n=ur;if(ur=lr=null,Af(e),n)for(e=0;e<n.length;e++)Af(n[e])}}function fa(e,n){return e(n)}function ca(){}function aa(e,n,t){if(Bi)return e(n,t);Bi=!0;try{return fa(e,n,t)}finally{if(Bi=!1,lr!==null||ur!==null)ca(),sa()}}function ul(e,n){var t=e.stateNode;if(t===null)return null;var r=Ju(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!=="function")throw Error(k(231,n,typeof t));return t}function mv(e,n,t,r,l,u,i,o,s){var a=Array.prototype.slice.call(arguments,3);try{n.apply(t,a)}catch(v){this.onError(v)}}function yv(e,n,t,r,l,u,i,o,s){Yr=!1,ku=null,mv.apply(hv,arguments)}function gv(e,n,t,r,l,u,i,o,s){if(yv.apply(this,arguments),Yr){if(Yr){var a=ku;Yr=!1,ku=null}else throw Error(k(198));wu||(wu=!0,Po=a)}}function Vt(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,(n.flags&4098)!==0&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function da(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function qf(e){if(Vt(e)!==e)throw Error(k(188))}function kv(e){var n=e.alternate;if(!n){if(n=Vt(e),n===null)throw Error(k(188));return n!==e?null:e}for(var t=e,r=n;;){var l=t.return;if(l===null)break;var u=l.alternate;if(u===null){if(r=l.return,r!==null){t=r;continue}break}if(l.child===u.child){for(u=l.child;u;){if(u===t)return qf(l),e;if(u===r)return qf(l),n;u=u.sibling}throw Error(k(188))}if(t.return!==r.return)t=l,r=u;else{for(var i=!1,o=l.child;o;){if(o===t){i=!0,t=l,r=u;break}if(o===r){i=!0,r=l,t=u;break}o=o.sibling}if(!i){for(o=u.child;o;){if(o===t){i=!0,t=u,r=l;break}if(o===r){i=!0,r=u,t=l;break}o=o.sibling}if(!i)throw Error(k(189))}}if(t.alternate!==r)throw Error(k(190))}if(t.tag!==3)throw Error(k(188));return t.stateNode.current===t?e:n}function pa(e){return e=kv(e),e!==null?va(e):null}function va(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=va(e);if(n!==null)return n;e=e.sibling}return null}function zv(e){if(Rn&&typeof Rn.onCommitFiberRoot==="function")try{Rn.onCommitFiberRoot(Fu,e,void 0,(e.current.flags&128)===128)}catch(n){}}function Pv(e){return e>>>=0,e===0?32:31-(Cv(e)/Nv|0)|0}function Fr(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Eu(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,l=e.suspendedLanes,u=e.pingedLanes,i=t&268435455;if(i!==0){var o=i&~l;o!==0?r=Fr(o):(u&=i,u!==0&&(r=Fr(u)))}else i=t&~l,i!==0?r=Fr(i):u!==0&&(r=Fr(u));if(r===0)return 0;if(n!==0&&n!==r&&(n&l)===0&&(l=r&-r,u=n&-n,l>=u||l===16&&(u&4194240)!==0))return n;if((r&4)!==0&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-yn(n),l=1<<t,r|=e[t],n&=~l;return r}function Tv(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function jv(e,n){for(var{suspendedLanes:t,pingedLanes:r,expirationTimes:l,pendingLanes:u}=e;0<u;){var i=31-yn(u),o=1<<i,s=l[i];if(s===-1){if((o&t)===0||(o&r)!==0)l[i]=Tv(o,n)}else s<=n&&(e.expiredLanes|=o);u&=~o}}function To(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function ga(){var e=Yl;return Yl<<=1,(Yl&4194240)===0&&(Yl=64),e}function Gi(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function wl(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-yn(n),e[n]=t}function Rv(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var l=31-yn(t),u=1<<l;n[l]=0,r[l]=-1,e[l]=-1,t&=~u}}function vs(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-yn(t),l=1<<r;l&n|e[r]&n&&(e[r]|=n),t&=~l}}function ka(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function ec(e,n){switch(e){case"focusin":case"focusout":lt=null;break;case"dragenter":case"dragleave":ut=null;break;case"mouseover":case"mouseout":it=null;break;case"pointerover":case"pointerout":il.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":ol.delete(n.pointerId)}}function Ur(e,n,t,r,l,u){if(e===null||e.nativeEvent!==u)return e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:u,targetContainers:[l]},n!==null&&(n=El(n),n!==null&&ms(n)),e;return e.eventSystemFlags|=r,n=e.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),e}function Lv(e,n,t,r,l){switch(n){case"focusin":return lt=Ur(lt,e,n,t,r,l),!0;case"dragenter":return ut=Ur(ut,e,n,t,r,l),!0;case"mouseover":return it=Ur(it,e,n,t,r,l),!0;case"pointerover":var u=l.pointerId;return il.set(u,Ur(il.get(u)||null,e,n,t,r,l)),!0;case"gotpointercapture":return u=l.pointerId,ol.set(u,Ur(ol.get(u)||null,e,n,t,r,l)),!0}return!1}function za(e){var n=Nt(e.target);if(n!==null){var t=Vt(n);if(t!==null){if(n=t.tag,n===13){if(n=da(t),n!==null){e.blockedOn=n,_a(e.priority,function(){Sa(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function ou(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=Ro(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);zo=r,t.target.dispatchEvent(r),zo=null}else return n=El(t),n!==null&&ms(n),e.blockedOn=t,!1;n.shift()}return!0}function nc(e,n,t){ou(e)&&t.delete(n)}function Dv(){jo=!1,lt!==null&&ou(lt)&&(lt=null),ut!==null&&ou(ut)&&(ut=null),it!==null&&ou(it)&&(it=null),il.forEach(nc),ol.forEach(nc)}function $r(e,n){e.blockedOn===n&&(e.blockedOn=null,jo||(jo=!0,re.unstable_scheduleCallback(re.unstable_NormalPriority,Dv)))}function sl(e){function n(l){return $r(l,e)}if(0<Al.length){$r(Al[0],e);for(var t=1;t<Al.length;t++){var r=Al[t];r.blockedOn===e&&(r.blockedOn=null)}}lt!==null&&$r(lt,e),ut!==null&&$r(ut,e),it!==null&&$r(it,e),il.forEach(n),ol.forEach(n);for(t=0;t<et.length;t++)r=et[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<et.length&&(t=et[0],t.blockedOn===null);)za(t),t.blockedOn===null&&et.shift()}function Uv(e,n,t,r){var l=I,u=ir.transition;ir.transition=null;try{I=1,hs(e,n,t,r)}finally{I=l,ir.transition=u}}function $v(e,n,t,r){var l=I,u=ir.transition;ir.transition=null;try{I=4,hs(e,n,t,r)}finally{I=l,ir.transition=u}}function hs(e,n,t,r){if(_u){var l=Ro(e,n,t,r);if(l===null)eo(e,n,r,zu,t),ec(e,r);else if(Lv(l,e,n,t,r))r.stopPropagation();else if(ec(e,r),n&4&&-1<Mv.indexOf(e)){for(;l!==null;){var u=El(l);if(u!==null&&wa(u),u=Ro(e,n,t,r),u===null&&eo(e,n,r,zu,t),u===l)break;l=u}l!==null&&r.stopPropagation()}else eo(e,n,r,null,t)}}function Ro(e,n,t,r){if(zu=null,e=ds(r),e=Nt(e),e!==null)if(n=Vt(e),n===null)e=null;else if(t=n.tag,t===13){if(e=da(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return zu=e,null}function Ca(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(Ev()){case ps:return 1;case ha:return 4;case Su:case _v:return 16;case ya:return 536870912;default:return 16}default:return 16}}function Na(){if(su)return su;var e,n=ys,t=n.length,r,l="value"in tt?tt.value:tt.textContent,u=l.length;for(e=0;e<t&&n[e]===l[e];e++);var i=t-e;for(r=1;r<=i&&n[t-r]===l[u-r];r++);return su=l.slice(e,1<r?1-r:void 0)}function fu(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function ql(){return!0}function tc(){return!1}function Ae(e){function n(t,r,l,u,i){this._reactName=t,this._targetInst=l,this.type=r,this.nativeEvent=u,this.target=i,this.currentTarget=null;for(var o in e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(u):u[o]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?ql:tc,this.isPropagationStopped=tc,this}return oe(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!=="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=ql)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!=="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=ql)},persist:function(){},isPersistent:ql}),n}function Gv(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=Bv[e])?!!n[e]:!1}function ks(){return Gv}function Ta(e,n){switch(e){case"keyup":return l1.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function ja(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function i1(e,n){switch(e){case"compositionend":return ja(n);case"keypress":if(n.which!==32)return null;return oc=!0,ic;case"textInput":return e=n.data,e===ic&&oc?null:e;default:return null}}function o1(e,n){if(Bt)return e==="compositionend"||!ws&&Ta(e,n)?(e=Na(),su=ys=tt=null,Bt=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Pa&&n.locale!=="ko"?null:n.data;default:return null}}function sc(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!s1[e.type]:n==="textarea"?!0:!1}function Ra(e,n,t,r){oa(r),n=Cu(n,"onChange"),0<n.length&&(t=new gs("onChange","change",null,t,r),e.push({event:t,listeners:n}))}function f1(e){xa(e,0)}function Ku(e){var n=Xt(e);if(ea(n))return e}function c1(e,n){if(e==="change")return n}function fc(){Ar&&(Ar.detachEvent("onpropertychange",La),fl=Ar=null)}function La(e){if(e.propertyName==="value"&&Ku(fl)){var n=[];Ra(n,fl,e,ds(e)),aa(f1,n)}}function a1(e,n,t){e==="focusin"?(fc(),Ar=n,fl=t,Ar.attachEvent("onpropertychange",La)):e==="focusout"&&fc()}function d1(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Ku(fl)}function p1(e,n){if(e==="click")return Ku(n)}function v1(e,n){if(e==="input"||e==="change")return Ku(n)}function m1(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}function cl(e,n){if(kn(e,n))return!0;if(typeof e!=="object"||e===null||typeof n!=="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var l=t[r];if(!ao.call(n,l)||!kn(e[l],n[l]))return!1}return!0}function cc(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function ac(e,n){var t=cc(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=cc(t)}}function Da(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?Da(e,n.parentNode):("contains"in e)?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function Ua(){for(var e=window,n=gu();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href==="string"}catch(r){t=!1}if(t)e=n.contentWindow;else break;n=gu(e.document)}return n}function Ss(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function h1(e){var n=Ua(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&Da(t.ownerDocument.documentElement,t)){if(r!==null&&Ss(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var l=t.textContent.length,u=Math.min(r.start,l);r=r.end===void 0?u:Math.min(r.end,l),!e.extend&&u>r&&(l=r,r=u,u=l),l=ac(t,u);var i=ac(t,r);l&&i&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==i.node||e.focusOffset!==i.offset)&&(n=n.createRange(),n.setStart(l.node,l.offset),e.removeAllRanges(),u>r?(e.addRange(n),e.extend(i.node,i.offset)):(n.setEnd(i.node,i.offset),e.addRange(n)))}}n=[];for(e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof t.focus==="function"&&t.focus();for(t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function dc(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;Lo||Gt==null||Gt!==gu(r)||(r=Gt,("selectionStart"in r)&&Ss(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),qr&&cl(qr,r)||(qr=r,r=Cu(Mo,"onSelect"),0<r.length&&(n=new gs("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=Gt)))}function bl(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}function Zu(e){if(qi[e])return qi[e];if(!Yt[e])return e;var n=Yt[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in $a)return qi[e]=n[t];return e}function vt(e,n){Oa.set(e,n),Wt(n,[e])}function vc(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,gv(r,n,void 0,e),e.currentTarget=null}function xa(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],l=r.event;r=r.listeners;e:{var u=void 0;if(n)for(var i=r.length-1;0<=i;i--){var o=r[i],s=o.instance,a=o.currentTarget;if(o=o.listener,s!==u&&l.isPropagationStopped())break e;vc(l,o,a),u=s}else for(i=0;i<r.length;i++){if(o=r[i],s=o.instance,a=o.currentTarget,o=o.listener,s!==u&&l.isPropagationStopped())break e;vc(l,o,a),u=s}}}if(wu)throw e=Po,wu=!1,Po=null,e}function q(e,n){var t=n[Ho];t===void 0&&(t=n[Ho]=new Set);var r=e+"__bubble";t.has(r)||(Fa(n,e,2,!1),t.add(r))}function bi(e,n,t){var r=0;n&&(r|=4),Fa(t,e,r,n)}function al(e){if(!e[eu]){e[eu]=!0,Yc.forEach(function(t){t!=="selectionchange"&&(g1.has(t)||bi(t,!1,e),bi(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[eu]||(n[eu]=!0,bi("selectionchange",!1,n))}}function Fa(e,n,t,r){switch(Ca(n)){case 1:var l=Uv;break;case 4:l=$v;break;default:l=hs}t=l.bind(null,n,t,e),l=void 0,!No||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(n,t,{capture:!0,passive:l}):e.addEventListener(n,t,!0):l!==void 0?e.addEventListener(n,t,{passive:l}):e.addEventListener(n,t,!1)}function eo(e,n,t,r,l){var u=r;if((n&1)===0&&(n&2)===0&&r!==null)e:for(;;){if(r===null)return;var i=r.tag;if(i===3||i===4){var o=r.stateNode.containerInfo;if(o===l||o.nodeType===8&&o.parentNode===l)break;if(i===4)for(i=r.return;i!==null;){var s=i.tag;if(s===3||s===4){if(s=i.stateNode.containerInfo,s===l||s.nodeType===8&&s.parentNode===l)return}i=i.return}for(;o!==null;){if(i=Nt(o),i===null)return;if(s=i.tag,s===5||s===6){r=u=i;continue e}o=o.parentNode}}r=r.return}aa(function(){var a=u,v=ds(t),y=[];e:{var m=Oa.get(e);if(m!==void 0){var S=gs,E=e;switch(e){case"keypress":if(fu(t)===0)break e;case"keydown":case"keyup":S=Xv;break;case"focusin":E="focus",S=Ai;break;case"focusout":E="blur",S=Ai;break;case"beforeblur":case"afterblur":S=Ai;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":S=rc;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":S=Qv;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":S=bv;break;case Wa:case Va:case Qa:S=xv;break;case Ha:S=n1;break;case"scroll":S=Wv;break;case"wheel":S=r1;break;case"copy":case"cut":case"paste":S=Iv;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":S=uc}var _=(n&4)!==0,O=!_&&e==="scroll",d=_?m!==null?m+"Capture":null:m;_=[];for(var c=a,p;c!==null;){p=c;var w=p.stateNode;if(p.tag===5&&w!==null&&(p=w,d!==null&&(w=ul(c,d),w!=null&&_.push(dl(c,w,p)))),O)break;c=c.return}0<_.length&&(m=new S(m,E,null,t,v),y.push({event:m,listeners:_}))}}if((n&7)===0){e:{if(m=e==="mouseover"||e==="pointerover",S=e==="mouseout"||e==="pointerout",m&&t!==zo&&(E=t.relatedTarget||t.fromElement)&&(Nt(E)||E[Hn]))break e;if(S||m){if(m=v.window===v?v:(m=v.ownerDocument)?m.defaultView||m.parentWindow:window,S){if(E=t.relatedTarget||t.toElement,S=a,E=E?Nt(E):null,E!==null&&(O=Vt(E),E!==O||E.tag!==5&&E.tag!==6))E=null}else S=null,E=a;if(S!==E){if(_=rc,w="onMouseLeave",d="onMouseEnter",c="mouse",e==="pointerout"||e==="pointerover")_=uc,w="onPointerLeave",d="onPointerEnter",c="pointer";if(O=S==null?m:Xt(S),p=E==null?m:Xt(E),m=new _(w,c+"leave",S,t,v),m.target=O,m.relatedTarget=p,w=null,Nt(v)===a&&(_=new _(d,c+"enter",E,t,v),_.target=p,_.relatedTarget=O,w=_),O=w,S&&E)n:{_=S,d=E,c=0;for(p=_;p;p=It(p))c++;p=0;for(w=d;w;w=It(w))p++;for(;0<c-p;)_=It(_),c--;for(;0<p-c;)d=It(d),p--;for(;c--;){if(_===d||d!==null&&_===d.alternate)break n;_=It(_),d=It(d)}_=null}else _=null;S!==null&&mc(y,m,S,_,!1),E!==null&&O!==null&&mc(y,O,E,_,!0)}}}e:{if(m=a?Xt(a):window,S=m.nodeName&&m.nodeName.toLowerCase(),S==="select"||S==="input"&&m.type==="file")var P=c1;else if(sc(m))if(Ma)P=v1;else{P=d1;var D=a1}else(S=m.nodeName)&&S.toLowerCase()==="input"&&(m.type==="checkbox"||m.type==="radio")&&(P=p1);if(P&&(P=P(e,a))){Ra(y,P,t,v);break e}D&&D(e,m,a),e==="focusout"&&(D=m._wrapperState)&&D.controlled&&m.type==="number"&&ko(m,"number",m.value)}switch(D=a?Xt(a):window,e){case"focusin":if(sc(D)||D.contentEditable==="true")Gt=D,Mo=a,qr=null;break;case"focusout":qr=Mo=Gt=null;break;case"mousedown":Lo=!0;break;case"contextmenu":case"mouseup":case"dragend":Lo=!1,dc(y,t,v);break;case"selectionchange":if(y1)break;case"keydown":case"keyup":dc(y,t,v)}var M;if(ws)e:{switch(e){case"compositionstart":var U="onCompositionStart";break e;case"compositionend":U="onCompositionEnd";break e;case"compositionupdate":U="onCompositionUpdate";break e}U=void 0}else Bt?Ta(e,t)&&(U="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(U="onCompositionStart");if(U&&(Pa&&t.locale!=="ko"&&(Bt||U!=="onCompositionStart"?U==="onCompositionEnd"&&Bt&&(M=Na()):(tt=v,ys=("value"in tt)?tt.value:tt.textContent,Bt=!0)),D=Cu(a,U),0<D.length&&(U=new lc(U,e,null,t,v),y.push({event:U,listeners:D}),M?U.data=M:(M=ja(t),M!==null&&(U.data=M)))),M=u1?i1(e,t):o1(e,t))a=Cu(a,"onBeforeInput"),0<a.length&&(v=new lc("onBeforeInput","beforeinput",null,t,v),y.push({event:v,listeners:a}),v.data=M)}xa(y,n)})}function dl(e,n,t){return{instance:e,listener:n,currentTarget:t}}function Cu(e,n){for(var t=n+"Capture",r=[];e!==null;){var l=e,u=l.stateNode;l.tag===5&&u!==null&&(l=u,u=ul(e,t),u!=null&&r.unshift(dl(e,u,l)),u=ul(e,n),u!=null&&r.push(dl(e,u,l))),e=e.return}return r}function It(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function mc(e,n,t,r,l){for(var u=n._reactName,i=[];t!==null&&t!==r;){var o=t,s=o.alternate,a=o.stateNode;if(s!==null&&s===r)break;o.tag===5&&a!==null&&(o=a,l?(s=ul(t,u),s!=null&&i.unshift(dl(t,s,o))):l||(s=ul(t,u),s!=null&&i.push(dl(t,s,o)))),t=t.return}i.length!==0&&e.push({event:n,listeners:i})}function hc(e){return(typeof e==="string"?e:""+e).replace(k1,`
`).replace(w1,"")}function nu(e,n,t){if(n=hc(n),hc(e)!==n&&t)throw Error(k(425))}function Nu(){}function Vo(e,n){return e==="textarea"||e==="noscript"||typeof n.children==="string"||typeof n.children==="number"||typeof n.dangerouslySetInnerHTML==="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}function _1(e){setTimeout(function(){throw e})}function no(e,n){var t=n,r=0;do{var l=t.nextSibling;if(e.removeChild(t),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(r===0){e.removeChild(l),sl(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=l}while(t);sl(n)}function ot(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function gc(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}function Nt(e){var n=e[jn];if(n)return n;for(var t=e.parentNode;t;){if(n=t[Hn]||t[jn]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=gc(e);e!==null;){if(t=e[jn])return t;e=gc(e)}return n}e=t,t=e.parentNode}return null}function El(e){return e=e[jn]||e[Hn],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function Xt(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(k(33))}function Ju(e){return e[pl]||null}function mt(e){return{current:e}}function b(e){0>At||(e.current=Oo[At],Oo[At]=null,At--)}function Y(e,n){At++,Oo[At]=e.current,e.current=n}function cr(e,n){var t=e.type.contextTypes;if(!t)return pt;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var l={},u;for(u in t)l[u]=n[u];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=l),l}function Ie(e){return e=e.childContextTypes,e!==null&&e!==void 0}function Pu(){b(Fe),b(Ue)}function kc(e,n,t){if(Ue.current!==pt)throw Error(k(168));Y(Ue,n),Y(Fe,t)}function Ia(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!=="function")return t;r=r.getChildContext();for(var l in r)if(!(l in n))throw Error(k(108,av(e)||"Unknown",l));return oe({},t,r)}function Tu(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||pt,Mt=Ue.current,Y(Ue,e),Y(Fe,Fe.current),!0}function wc(e,n,t){var r=e.stateNode;if(!r)throw Error(k(169));t?(e=Ia(e,n,Mt),r.__reactInternalMemoizedMergedChildContext=e,b(Fe),b(Ue),Y(Ue,e)):b(Fe),Y(Fe,t)}function Ka(e){Un===null?Un=[e]:Un.push(e)}function N1(e){Bu=!0,Ka(e)}function ht(){if(!to&&Un!==null){to=!0;var e=0,n=I;try{var t=Un;for(I=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}Un=null,Bu=!1}catch(l){throw Un!==null&&(Un=Un.slice(e+1)),ma(ps,ht),l}finally{I=n,to=!1}}return null}function zt(e,n){qt[bt++]=Ru,qt[bt++]=ju,ju=e,Ru=n}function Za(e,n,t){tn[rn++]=$n,tn[rn++]=Wn,tn[rn++]=Lt,Lt=e;var r=$n;e=Wn;var l=32-yn(r)-1;r&=~(1<<l),t+=1;var u=32-yn(n)+l;if(30<u){var i=l-l%5;u=(r&(1<<i)-1).toString(32),r>>=i,l-=i,$n=1<<32-yn(n)+l|t<<l|r,Wn=u+e}else $n=1<<u|t<<l|r,Wn=e}function Es(e){e.return!==null&&(zt(e,1),Za(e,1,0))}function _s(e){for(;e===ju;)ju=qt[--bt],qt[bt]=null,Ru=qt[--bt],qt[bt]=null;for(;e===Lt;)Lt=tn[--rn],tn[rn]=null,Wn=tn[--rn],tn[rn]=null,$n=tn[--rn],tn[rn]=null}function Ja(e,n){var t=ln(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function Sc(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,Xe=e,Ye=ot(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,Xe=e,Ye=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=Lt!==null?{id:$n,overflow:Wn}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=ln(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,Xe=e,Ye=null,!0):!1;default:return!1}}function xo(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Fo(e){if(te){var n=Ye;if(n){var t=n;if(!Sc(e,n)){if(xo(e))throw Error(k(418));n=ot(t.nextSibling);var r=Xe;n&&Sc(e,n)?Ja(r,t):(e.flags=e.flags&-4097|2,te=!1,Xe=e)}}else{if(xo(e))throw Error(k(418));e.flags=e.flags&-4097|2,te=!1,Xe=e}}}function Ec(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Xe=e}function tu(e){if(e!==Xe)return!1;if(!te)return Ec(e),te=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!Vo(e.type,e.memoizedProps)),n&&(n=Ye)){if(xo(e))throw Ba(),Error(k(418));for(;n;)Ja(e,n),n=ot(n.nextSibling)}if(Ec(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(k(317));e:{e=e.nextSibling;for(n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){Ye=ot(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}Ye=null}}else Ye=Xe?ot(e.stateNode.nextSibling):null;return!0}function Ba(){for(var e=Ye;e;)e=ot(e.nextSibling)}function ar(){Ye=Xe=null,te=!1}function zs(e){hn===null?hn=[e]:hn.push(e)}function Vr(e,n,t){if(e=t.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(k(309));var r=t.stateNode}if(!r)throw Error(k(147,e));var l=r,u=""+e;if(n!==null&&n.ref!==null&&typeof n.ref==="function"&&n.ref._stringRef===u)return n.ref;return n=function(i){var o=l.refs;i===null?delete o[u]:o[u]=i},n._stringRef=u,n}if(typeof e!=="string")throw Error(k(284));if(!t._owner)throw Error(k(290,e))}return e}function ru(e,n){throw e=Object.prototype.toString.call(n),Error(k(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function _c(e){var n=e._init;return n(e._payload)}function Ga(e){function n(d,c){if(e){var p=d.deletions;p===null?(d.deletions=[c],d.flags|=16):p.push(c)}}function t(d,c){if(!e)return null;for(;c!==null;)n(d,c),c=c.sibling;return null}function r(d,c){for(d=new Map;c!==null;)c.key!==null?d.set(c.key,c):d.set(c.index,c),c=c.sibling;return d}function l(d,c){return d=at(d,c),d.index=0,d.sibling=null,d}function u(d,c,p){if(d.index=p,!e)return d.flags|=1048576,c;if(p=d.alternate,p!==null)return p=p.index,p<c?(d.flags|=2,c):p;return d.flags|=2,c}function i(d){return e&&d.alternate===null&&(d.flags|=2),d}function o(d,c,p,w){if(c===null||c.tag!==6)return c=fo(p,d.mode,w),c.return=d,c;return c=l(c,p),c.return=d,c}function s(d,c,p,w){var P=p.type;if(P===Jt)return v(d,c,p.props.children,w,p.key);if(c!==null&&(c.elementType===P||typeof P==="object"&&P!==null&&P.$$typeof===qn&&_c(P)===c.type))return w=l(c,p.props),w.ref=Vr(d,c,p),w.return=d,w;return w=yu(p.type,p.key,p.props,null,d.mode,w),w.ref=Vr(d,c,p),w.return=d,w}function a(d,c,p,w){if(c===null||c.tag!==4||c.stateNode.containerInfo!==p.containerInfo||c.stateNode.implementation!==p.implementation)return c=co(p,d.mode,w),c.return=d,c;return c=l(c,p.children||[]),c.return=d,c}function v(d,c,p,w,P){if(c===null||c.tag!==7)return c=Rt(p,d.mode,w,P),c.return=d,c;return c=l(c,p),c.return=d,c}function y(d,c,p){if(typeof c==="string"&&c!==""||typeof c==="number")return c=fo(""+c,d.mode,p),c.return=d,c;if(typeof c==="object"&&c!==null){switch(c.$$typeof){case Jl:return p=yu(c.type,c.key,c.props,null,d.mode,p),p.ref=Vr(d,null,c),p.return=d,p;case Zt:return c=co(c,d.mode,p),c.return=d,c;case qn:var w=c._init;return y(d,w(c._payload),p)}if(xr(c)||Dr(c))return c=Rt(c,d.mode,p,null),c.return=d,c;ru(d,c)}return null}function m(d,c,p,w){var P=c!==null?c.key:null;if(typeof p==="string"&&p!==""||typeof p==="number")return P!==null?null:o(d,c,""+p,w);if(typeof p==="object"&&p!==null){switch(p.$$typeof){case Jl:return p.key===P?s(d,c,p,w):null;case Zt:return p.key===P?a(d,c,p,w):null;case qn:return P=p._init,m(d,c,P(p._payload),w)}if(xr(p)||Dr(p))return P!==null?null:v(d,c,p,w,null);ru(d,p)}return null}function S(d,c,p,w,P){if(typeof w==="string"&&w!==""||typeof w==="number")return d=d.get(p)||null,o(c,d,""+w,P);if(typeof w==="object"&&w!==null){switch(w.$$typeof){case Jl:return d=d.get(w.key===null?p:w.key)||null,s(c,d,w,P);case Zt:return d=d.get(w.key===null?p:w.key)||null,a(c,d,w,P);case qn:var D=w._init;return S(d,c,p,D(w._payload),P)}if(xr(w)||Dr(w))return d=d.get(p)||null,v(c,d,w,P,null);ru(c,w)}return null}function E(d,c,p,w){for(var P=null,D=null,M=c,U=c=0,J=null;M!==null&&U<p.length;U++){M.index>U?(J=M,M=null):J=M.sibling;var W=m(d,M,p[U],w);if(W===null){M===null&&(M=J);break}e&&M&&W.alternate===null&&n(d,M),c=u(W,c,U),D===null?P=W:D.sibling=W,D=W,M=J}if(U===p.length)return t(d,M),te&&zt(d,U),P;if(M===null){for(;U<p.length;U++)M=y(d,p[U],w),M!==null&&(c=u(M,c,U),D===null?P=M:D.sibling=M,D=M);return te&&zt(d,U),P}for(M=r(d,M);U<p.length;U++)J=S(M,d,U,p[U],w),J!==null&&(e&&J.alternate!==null&&M.delete(J.key===null?U:J.key),c=u(J,c,U),D===null?P=J:D.sibling=J,D=J);return e&&M.forEach(function(qe){return n(d,qe)}),te&&zt(d,U),P}function _(d,c,p,w){var P=Dr(p);if(typeof P!=="function")throw Error(k(150));if(p=P.call(p),p==null)throw Error(k(151));for(var D=P=null,M=c,U=c=0,J=null,W=p.next();M!==null&&!W.done;U++,W=p.next()){M.index>U?(J=M,M=null):J=M.sibling;var qe=m(d,M,W.value,w);if(qe===null){M===null&&(M=J);break}e&&M&&qe.alternate===null&&n(d,M),c=u(qe,c,U),D===null?P=qe:D.sibling=qe,D=qe,M=J}if(W.done)return t(d,M),te&&zt(d,U),P;if(M===null){for(;!W.done;U++,W=p.next())W=y(d,W.value,w),W!==null&&(c=u(W,c,U),D===null?P=W:D.sibling=W,D=W);return te&&zt(d,U),P}for(M=r(d,M);!W.done;U++,W=p.next())W=S(M,d,U,W.value,w),W!==null&&(e&&W.alternate!==null&&M.delete(W.key===null?U:W.key),c=u(W,c,U),D===null?P=W:D.sibling=W,D=W);return e&&M.forEach(function(Cl){return n(d,Cl)}),te&&zt(d,U),P}function O(d,c,p,w){if(typeof p==="object"&&p!==null&&p.type===Jt&&p.key===null&&(p=p.props.children),typeof p==="object"&&p!==null){switch(p.$$typeof){case Jl:e:{for(var P=p.key,D=c;D!==null;){if(D.key===P){if(P=p.type,P===Jt){if(D.tag===7){t(d,D.sibling),c=l(D,p.props.children),c.return=d,d=c;break e}}else if(D.elementType===P||typeof P==="object"&&P!==null&&P.$$typeof===qn&&_c(P)===D.type){t(d,D.sibling),c=l(D,p.props),c.ref=Vr(d,D,p),c.return=d,d=c;break e}t(d,D);break}else n(d,D);D=D.sibling}p.type===Jt?(c=Rt(p.props.children,d.mode,w,p.key),c.return=d,d=c):(w=yu(p.type,p.key,p.props,null,d.mode,w),w.ref=Vr(d,c,p),w.return=d,d=w)}return i(d);case Zt:e:{for(D=p.key;c!==null;){if(c.key===D)if(c.tag===4&&c.stateNode.containerInfo===p.containerInfo&&c.stateNode.implementation===p.implementation){t(d,c.sibling),c=l(c,p.children||[]),c.return=d,d=c;break e}else{t(d,c);break}else n(d,c);c=c.sibling}c=co(p,d.mode,w),c.return=d,d=c}return i(d);case qn:return D=p._init,O(d,c,D(p._payload),w)}if(xr(p))return E(d,c,p,w);if(Dr(p))return _(d,c,p,w);ru(d,p)}return typeof p==="string"&&p!==""||typeof p==="number"?(p=""+p,c!==null&&c.tag===6?(t(d,c.sibling),c=l(c,p),c.return=d,d=c):(t(d,c),c=fo(p,d.mode,w),c.return=d,d=c),i(d)):t(d,c)}return O}function Ns(){Cs=er=Lu=null}function Ps(e){var n=Mu.current;b(Mu),e._currentValue=n}function Io(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function or(e,n){Lu=e,Cs=er=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&n)!==0&&(xe=!0),e.firstContext=null)}function on(e){var n=e._currentValue;if(Cs!==e)if(e={context:e,memoizedValue:n,next:null},er===null){if(Lu===null)throw Error(k(308));er=e,Lu.dependencies={lanes:0,firstContext:e}}else er=er.next=e;return n}function Ts(e){Pt===null?Pt=[e]:Pt.push(e)}function Xa(e,n,t,r){var l=n.interleaved;return l===null?(t.next=t,Ts(n)):(t.next=l.next,l.next=t),n.interleaved=t,On(e,r)}function On(e,n){e.lanes|=n;var t=e.alternate;t!==null&&(t.lanes|=n),t=e;for(e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}function js(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function Aa(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function Vn(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function st(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(H&2)!==0){var l=r.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),r.pending=n,On(e,t)}return l=r.interleaved,l===null?(n.next=n,Ts(r)):(n.next=l.next,l.next=n),r.interleaved=n,On(e,t)}function au(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,vs(e,t)}}function zc(e,n){var{updateQueue:t,alternate:r}=e;if(r!==null&&(r=r.updateQueue,t===r)){var l=null,u=null;if(t=t.firstBaseUpdate,t!==null){do{var i={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};u===null?l=u=i:u=u.next=i,t=t.next}while(t!==null);u===null?l=u=n:u=u.next=n}else l=u=n;t={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:u,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function Du(e,n,t,r){var l=e.updateQueue;bn=!1;var{firstBaseUpdate:u,lastBaseUpdate:i}=l,o=l.shared.pending;if(o!==null){l.shared.pending=null;var s=o,a=s.next;s.next=null,i===null?u=a:i.next=a,i=s;var v=e.alternate;v!==null&&(v=v.updateQueue,o=v.lastBaseUpdate,o!==i&&(o===null?v.firstBaseUpdate=a:o.next=a,v.lastBaseUpdate=s))}if(u!==null){var y=l.baseState;i=0,v=a=s=null,o=u;do{var{lane:m,eventTime:S}=o;if((r&m)===m){v!==null&&(v=v.next={eventTime:S,lane:0,tag:o.tag,payload:o.payload,callback:o.callback,next:null});e:{var E=e,_=o;switch(m=n,S=t,_.tag){case 1:if(E=_.payload,typeof E==="function"){y=E.call(S,y,m);break e}y=E;break e;case 3:E.flags=E.flags&-65537|128;case 0:if(E=_.payload,m=typeof E==="function"?E.call(S,y,m):E,m===null||m===void 0)break e;y=oe({},y,m);break e;case 2:bn=!0}}o.callback!==null&&o.lane!==0&&(e.flags|=64,m=l.effects,m===null?l.effects=[o]:m.push(o))}else S={eventTime:S,lane:m,tag:o.tag,payload:o.payload,callback:o.callback,next:null},v===null?(a=v=S,s=y):v=v.next=S,i|=m;if(o=o.next,o===null)if(o=l.shared.pending,o===null)break;else m=o,o=m.next,m.next=null,l.lastBaseUpdate=m,l.shared.pending=null}while(1);if(v===null&&(s=y),l.baseState=s,l.firstBaseUpdate=a,l.lastBaseUpdate=v,n=l.shared.interleaved,n!==null){l=n;do i|=l.lane,l=l.next;while(l!==n)}else u===null&&(l.shared.lanes=0);Ut|=i,e.lanes=i,e.memoizedState=y}}function Cc(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],l=r.callback;if(l!==null){if(r.callback=null,r=t,typeof l!=="function")throw Error(k(191,l));l.call(r)}}}function Tt(e){if(e===_l)throw Error(k(174));return e}function Rs(e,n){switch(Y(ml,n),Y(vl,e),Y(Mn,_l),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:So(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=So(n,e)}b(Mn),Y(Mn,n)}function pr(){b(Mn),b(vl),b(ml)}function qa(e){Tt(ml.current);var n=Tt(Mn.current),t=So(n,e.type);n!==t&&(Y(vl,e),Y(Mn,t))}function Ms(e){vl.current===e&&(b(Mn),b(vl))}function Uu(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}function Ls(){for(var e=0;e<ro.length;e++)ro[e]._workInProgressVersionPrimary=null;ro.length=0}function Me(){throw Error(k(321))}function Ds(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!kn(e[t],n[t]))return!1;return!0}function Us(e,n,t,r,l,u){if(Dt=u,ie=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,du.current=e===null||e.memoizedState===null?L1:D1,e=t(r,l),br){u=0;do{if(br=!1,hl=0,25<=u)throw Error(k(301));u+=1,Se=ye=null,n.updateQueue=null,du.current=U1,e=t(r,l)}while(br)}if(du.current=Wu,n=ye!==null&&ye.next!==null,Dt=0,Se=ye=ie=null,$u=!1,n)throw Error(k(300));return e}function $s(){var e=hl!==0;return hl=0,e}function Tn(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Se===null?ie.memoizedState=Se=e:Se=Se.next=e,Se}function sn(){if(ye===null){var e=ie.alternate;e=e!==null?e.memoizedState:null}else e=ye.next;var n=Se===null?ie.memoizedState:Se.next;if(n!==null)Se=n,ye=e;else{if(e===null)throw Error(k(310));ye=e,e={memoizedState:ye.memoizedState,baseState:ye.baseState,baseQueue:ye.baseQueue,queue:ye.queue,next:null},Se===null?ie.memoizedState=Se=e:Se=Se.next=e}return Se}function yl(e,n){return typeof n==="function"?n(e):n}function uo(e){var n=sn(),t=n.queue;if(t===null)throw Error(k(311));t.lastRenderedReducer=e;var r=ye,l=r.baseQueue,u=t.pending;if(u!==null){if(l!==null){var i=l.next;l.next=u.next,u.next=i}r.baseQueue=l=u,t.pending=null}if(l!==null){u=l.next,r=r.baseState;var o=i=null,s=null,a=u;do{var v=a.lane;if((Dt&v)===v)s!==null&&(s=s.next={lane:0,action:a.action,hasEagerState:a.hasEagerState,eagerState:a.eagerState,next:null}),r=a.hasEagerState?a.eagerState:e(r,a.action);else{var y={lane:v,action:a.action,hasEagerState:a.hasEagerState,eagerState:a.eagerState,next:null};s===null?(o=s=y,i=r):s=s.next=y,ie.lanes|=v,Ut|=v}a=a.next}while(a!==null&&a!==u);s===null?i=r:s.next=o,kn(r,n.memoizedState)||(xe=!0),n.memoizedState=r,n.baseState=i,n.baseQueue=s,t.lastRenderedState=r}if(e=t.interleaved,e!==null){l=e;do u=l.lane,ie.lanes|=u,Ut|=u,l=l.next;while(l!==e)}else l===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function io(e){var n=sn(),t=n.queue;if(t===null)throw Error(k(311));t.lastRenderedReducer=e;var{dispatch:r,pending:l}=t,u=n.memoizedState;if(l!==null){t.pending=null;var i=l=l.next;do u=e(u,i.action),i=i.next;while(i!==l);kn(u,n.memoizedState)||(xe=!0),n.memoizedState=u,n.baseQueue===null&&(n.baseState=u),t.lastRenderedState=u}return[u,r]}function ba(){}function ed(e,n){var t=ie,r=sn(),l=n(),u=!kn(r.memoizedState,l);if(u&&(r.memoizedState=l,xe=!0),r=r.queue,Ws(rd.bind(null,t,r,e),[e]),r.getSnapshot!==n||u||Se!==null&&Se.memoizedState.tag&1){if(t.flags|=2048,gl(9,td.bind(null,t,r,l,n),void 0,null),Ee===null)throw Error(k(349));(Dt&30)!==0||nd(t,n,l)}return l}function nd(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=ie.updateQueue,n===null?(n={lastEffect:null,stores:null},ie.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function td(e,n,t,r){n.value=t,n.getSnapshot=r,ld(n)&&ud(e)}function rd(e,n,t){return t(function(){ld(n)&&ud(e)})}function ld(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!kn(e,t)}catch(r){return!0}}function ud(e){var n=On(e,1);n!==null&&gn(n,e,1,-1)}function Nc(e){var n=Tn();return typeof e==="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:yl,lastRenderedState:e},n.queue=e,e=e.dispatch=M1.bind(null,ie,e),[n.memoizedState,e]}function gl(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=ie.updateQueue,n===null?(n={lastEffect:null,stores:null},ie.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function id(){return sn().memoizedState}function pu(e,n,t,r){var l=Tn();ie.flags|=e,l.memoizedState=gl(1|n,t,void 0,r===void 0?null:r)}function Gu(e,n,t,r){var l=sn();r=r===void 0?null:r;var u=void 0;if(ye!==null){var i=ye.memoizedState;if(u=i.destroy,r!==null&&Ds(r,i.deps)){l.memoizedState=gl(n,t,u,r);return}}ie.flags|=e,l.memoizedState=gl(1|n,t,u,r)}function Pc(e,n){return pu(8390656,8,e,n)}function Ws(e,n){return Gu(2048,8,e,n)}function od(e,n){return Gu(4,2,e,n)}function sd(e,n){return Gu(4,4,e,n)}function fd(e,n){if(typeof n==="function")return e=e(),n(e),function(){n(null)};if(n!==null&&n!==void 0)return e=e(),n.current=e,function(){n.current=null}}function cd(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,Gu(4,4,fd.bind(null,n,e),t)}function Vs(){}function ad(e,n){var t=sn();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&Ds(n,r[1]))return r[0];return t.memoizedState=[e,n],e}function dd(e,n){var t=sn();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&Ds(n,r[1]))return r[0];return e=e(),t.memoizedState=[e,n],e}function pd(e,n,t){if((Dt&21)===0)return e.baseState&&(e.baseState=!1,xe=!0),e.memoizedState=t;return kn(t,n)||(t=ga(),ie.lanes|=t,Ut|=t,e.baseState=!0),n}function j1(e,n){var t=I;I=t!==0&&4>t?t:4,e(!0);var r=lo.transition;lo.transition={};try{e(!1),n()}finally{I=t,lo.transition=r}}function vd(){return sn().memoizedState}function R1(e,n,t){var r=ct(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},md(e))hd(n,t);else if(t=Xa(e,n,t,r),t!==null){var l=Ve();gn(t,e,r,l),yd(t,n,r)}}function M1(e,n,t){var r=ct(e),l={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(md(e))hd(n,l);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=n.lastRenderedReducer,u!==null))try{var i=n.lastRenderedState,o=u(i,t);if(l.hasEagerState=!0,l.eagerState=o,kn(o,i)){var s=n.interleaved;s===null?(l.next=l,Ts(n)):(l.next=s.next,s.next=l),n.interleaved=l;return}}catch(a){}finally{}t=Xa(e,n,l,r),t!==null&&(l=Ve(),gn(t,e,r,l),yd(t,n,r))}}function md(e){var n=e.alternate;return e===ie||n!==null&&n===ie}function hd(e,n){br=$u=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function yd(e,n,t){if((t&4194240)!==0){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,vs(e,t)}}function vn(e,n){if(e&&e.defaultProps){n=oe({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function Ko(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t===null||t===void 0?n:oe({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}function Tc(e,n,t,r,l,u,i){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,u,i):n.prototype&&n.prototype.isPureReactComponent?!cl(t,r)||!cl(l,u):!0}function gd(e,n,t){var r=!1,l=pt,u=n.contextType;return typeof u==="object"&&u!==null?u=on(u):(l=Ie(n)?Mt:Ue.current,r=n.contextTypes,u=(r=r!==null&&r!==void 0)?cr(e,l):pt),n=new n(t,u),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=Yu,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=u),n}function jc(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps==="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps==="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&Yu.enqueueReplaceState(n,n.state,null)}function Zo(e,n,t,r){var l=e.stateNode;l.props=t,l.state=e.memoizedState,l.refs={},js(e);var u=n.contextType;typeof u==="object"&&u!==null?l.context=on(u):(u=Ie(n)?Mt:Ue.current,l.context=cr(e,u)),l.state=e.memoizedState,u=n.getDerivedStateFromProps,typeof u==="function"&&(Ko(e,n,u,t),l.state=e.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(n=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),n!==l.state&&Yu.enqueueReplaceState(l,l.state,null),Du(e,t,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function vr(e,n){try{var t="",r=n;do t+=cv(r),r=r.return;while(r);var l=t}catch(u){l=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:n,stack:l,digest:null}}function oo(e,n,t){return{value:e,source:null,stack:t!=null?t:null,digest:n!=null?n:null}}function Jo(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}function kd(e,n,t){t=Vn(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){Qu||(Qu=!0,ts=r),Jo(e,n)},t}function wd(e,n,t){t=Vn(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=n.value;t.payload=function(){return r(l)},t.callback=function(){Jo(e,n)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch==="function"&&(t.callback=function(){Jo(e,n),typeof r!=="function"&&(ft===null?ft=new Set([this]):ft.add(this));var i=n.stack;this.componentDidCatch(n.value,{componentStack:i!==null?i:""})}),t}function Rc(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new $1;var l=new Set;r.set(n,l)}else l=r.get(n),l===void 0&&(l=new Set,r.set(n,l));l.has(t)||(l.add(t),e=Y1.bind(null,e,n,t),n.then(e,e))}function Mc(e){do{var n;if(n=e.tag===13)n=e.memoizedState,n=n!==null?n.dehydrated!==null?!0:!1:!0;if(n)return e;e=e.return}while(e!==null);return null}function Lc(e,n,t,r,l){if((e.mode&1)===0)return e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=Vn(-1,1),n.tag=2,st(t,n,1))),t.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function We(e,n,t,r){n.child=e===null?Ya(n,null,t,r):dr(n,e.child,t,r)}function Dc(e,n,t,r,l){t=t.render;var u=n.ref;if(or(n,l),r=Us(e,n,t,r,u,l),t=$s(),e!==null&&!xe)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,xn(e,n,l);return te&&t&&Es(n),n.flags|=1,We(e,n,r,l),n.child}function Uc(e,n,t,r,l){if(e===null){var u=t.type;if(typeof u==="function"&&!Zs(u)&&u.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0)return n.tag=15,n.type=u,Sd(e,n,u,r,l);return e=yu(t.type,null,r,n,n.mode,l),e.ref=n.ref,e.return=n,n.child=e}if(u=e.child,(e.lanes&l)===0){var i=u.memoizedProps;if(t=t.compare,t=t!==null?t:cl,t(i,r)&&e.ref===n.ref)return xn(e,n,l)}return n.flags|=1,e=at(u,r),e.ref=n.ref,e.return=n,n.child=e}function Sd(e,n,t,r,l){if(e!==null){var u=e.memoizedProps;if(cl(u,r)&&e.ref===n.ref)if(xe=!1,n.pendingProps=r=u,(e.lanes&l)!==0)(e.flags&131072)!==0&&(xe=!0);else return n.lanes=e.lanes,xn(e,n,l)}return Bo(e,n,t,r,l)}function Ed(e,n,t){var r=n.pendingProps,l=r.children,u=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((n.mode&1)===0)n.memoizedState={baseLanes:0,cachePool:null,transitions:null},Y(tr,Ge),Ge|=t;else{if((t&1073741824)===0)return e=u!==null?u.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,Y(tr,Ge),Ge|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=u!==null?u.baseLanes:t,Y(tr,Ge),Ge|=r}else u!==null?(r=u.baseLanes|t,n.memoizedState=null):r=t,Y(tr,Ge),Ge|=r;return We(e,n,l,t),n.child}function _d(e,n){var t=n.ref;if(e===null&&t!==null||e!==null&&e.ref!==t)n.flags|=512,n.flags|=2097152}function Bo(e,n,t,r,l){var u=Ie(t)?Mt:Ue.current;if(u=cr(n,u),or(n,l),t=Us(e,n,t,r,u,l),r=$s(),e!==null&&!xe)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,xn(e,n,l);return te&&r&&Es(n),n.flags|=1,We(e,n,t,l),n.child}function $c(e,n,t,r,l){if(Ie(t)){var u=!0;Tu(n)}else u=!1;if(or(n,l),n.stateNode===null)vu(e,n),gd(n,t,r),Zo(n,t,r,l),r=!0;else if(e===null){var{stateNode:i,memoizedProps:o}=n;i.props=o;var s=i.context,a=t.contextType;typeof a==="object"&&a!==null?a=on(a):(a=Ie(t)?Mt:Ue.current,a=cr(n,a));var v=t.getDerivedStateFromProps,y=typeof v==="function"||typeof i.getSnapshotBeforeUpdate==="function";y||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(o!==r||s!==a)&&jc(n,i,r,a),bn=!1;var m=n.memoizedState;i.state=m,Du(n,r,i,l),s=n.memoizedState,o!==r||m!==s||Fe.current||bn?(typeof v==="function"&&(Ko(n,t,v,r),s=n.memoizedState),(o=bn||Tc(n,t,o,r,m,s,a))?(y||typeof i.UNSAFE_componentWillMount!=="function"&&typeof i.componentWillMount!=="function"||(typeof i.componentWillMount==="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount==="function"&&i.UNSAFE_componentWillMount()),typeof i.componentDidMount==="function"&&(n.flags|=4194308)):(typeof i.componentDidMount==="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=s),i.props=r,i.state=s,i.context=a,r=o):(typeof i.componentDidMount==="function"&&(n.flags|=4194308),r=!1)}else{i=n.stateNode,Aa(e,n),o=n.memoizedProps,a=n.type===n.elementType?o:vn(n.type,o),i.props=a,y=n.pendingProps,m=i.context,s=t.contextType,typeof s==="object"&&s!==null?s=on(s):(s=Ie(t)?Mt:Ue.current,s=cr(n,s));var S=t.getDerivedStateFromProps;(v=typeof S==="function"||typeof i.getSnapshotBeforeUpdate==="function")||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(o!==y||m!==s)&&jc(n,i,r,s),bn=!1,m=n.memoizedState,i.state=m,Du(n,r,i,l);var E=n.memoizedState;o!==y||m!==E||Fe.current||bn?(typeof S==="function"&&(Ko(n,t,S,r),E=n.memoizedState),(a=bn||Tc(n,t,a,r,m,E,s)||!1)?(v||typeof i.UNSAFE_componentWillUpdate!=="function"&&typeof i.componentWillUpdate!=="function"||(typeof i.componentWillUpdate==="function"&&i.componentWillUpdate(r,E,s),typeof i.UNSAFE_componentWillUpdate==="function"&&i.UNSAFE_componentWillUpdate(r,E,s)),typeof i.componentDidUpdate==="function"&&(n.flags|=4),typeof i.getSnapshotBeforeUpdate==="function"&&(n.flags|=1024)):(typeof i.componentDidUpdate!=="function"||o===e.memoizedProps&&m===e.memoizedState||(n.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||o===e.memoizedProps&&m===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=E),i.props=r,i.state=E,i.context=s,r=a):(typeof i.componentDidUpdate!=="function"||o===e.memoizedProps&&m===e.memoizedState||(n.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||o===e.memoizedProps&&m===e.memoizedState||(n.flags|=1024),r=!1)}return Go(e,n,t,r,u,l)}function Go(e,n,t,r,l,u){_d(e,n);var i=(n.flags&128)!==0;if(!r&&!i)return l&&wc(n,t,!1),xn(e,n,u);r=n.stateNode,W1.current=n;var o=i&&typeof t.getDerivedStateFromError!=="function"?null:r.render();return n.flags|=1,e!==null&&i?(n.child=dr(n,e.child,null,u),n.child=dr(n,null,o,u)):We(e,n,o,u),n.memoizedState=r.state,l&&wc(n,t,!0),n.child}function zd(e){var n=e.stateNode;n.pendingContext?kc(e,n.pendingContext,n.pendingContext!==n.context):n.context&&kc(e,n.context,!1),Rs(e,n.containerInfo)}function Wc(e,n,t,r,l){return ar(),zs(l),n.flags|=256,We(e,n,t,r),n.child}function Xo(e){return{baseLanes:e,cachePool:null,transitions:null}}function Cd(e,n,t){var r=n.pendingProps,l=ue.current,u=!1,i=(n.flags&128)!==0,o;if((o=i)||(o=e!==null&&e.memoizedState===null?!1:(l&2)!==0),o)u=!0,n.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(Y(ue,l&1),e===null){if(Fo(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(n.mode&1)===0?n.lanes=1:e.data==="$!"?n.lanes=8:n.lanes=1073741824,null;return i=r.children,e=r.fallback,u?(r=n.mode,u=n.child,i={mode:"hidden",children:i},(r&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=i):u=qu(i,r,0,null),e=Rt(e,r,t,null),u.return=n,e.return=n,u.sibling=e,n.child=u,n.child.memoizedState=Xo(t),n.memoizedState=Yo,e):Qs(n,i)}if(l=e.memoizedState,l!==null&&(o=l.dehydrated,o!==null))return V1(e,n,i,r,o,l,t);if(u){u=r.fallback,i=n.mode,l=e.child,o=l.sibling;var s={mode:"hidden",children:r.children};return(i&1)===0&&n.child!==l?(r=n.child,r.childLanes=0,r.pendingProps=s,n.deletions=null):(r=at(l,s),r.subtreeFlags=l.subtreeFlags&14680064),o!==null?u=at(o,u):(u=Rt(u,i,t,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,r=u,u=n.child,i=e.child.memoizedState,i=i===null?Xo(t):{baseLanes:i.baseLanes|t,cachePool:null,transitions:i.transitions},u.memoizedState=i,u.childLanes=e.childLanes&~t,n.memoizedState=Yo,r}return u=e.child,e=u.sibling,r=at(u,{mode:"visible",children:r.children}),(n.mode&1)===0&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function Qs(e,n){return n=qu({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function lu(e,n,t,r){return r!==null&&zs(r),dr(n,e.child,null,t),e=Qs(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function V1(e,n,t,r,l,u,i){if(t){if(n.flags&256)return n.flags&=-257,r=oo(Error(k(422))),lu(e,n,i,r);if(n.memoizedState!==null)return n.child=e.child,n.flags|=128,null;return u=r.fallback,l=n.mode,r=qu({mode:"visible",children:r.children},l,0,null),u=Rt(u,l,i,null),u.flags|=2,r.return=n,u.return=n,r.sibling=u,n.child=r,(n.mode&1)!==0&&dr(n,e.child,null,i),n.child.memoizedState=Xo(i),n.memoizedState=Yo,u}if((n.mode&1)===0)return lu(e,n,i,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var o=r.dgst;return r=o,u=Error(k(419)),r=oo(u,r,void 0),lu(e,n,i,r)}if(o=(i&e.childLanes)!==0,xe||o){if(r=Ee,r!==null){switch(i&-i){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|i))!==0?0:l,l!==0&&l!==u.retryLane&&(u.retryLane=l,On(e,l),gn(r,e,l,-1))}return Ks(),r=oo(Error(k(421))),lu(e,n,i,r)}if(l.data==="$?")return n.flags|=128,n.child=e.child,n=X1.bind(null,e),l._reactRetry=n,null;return e=u.treeContext,Ye=ot(l.nextSibling),Xe=n,te=!0,hn=null,e!==null&&(tn[rn++]=$n,tn[rn++]=Wn,tn[rn++]=Lt,$n=e.id,Wn=e.overflow,Lt=n),n=Qs(n,r.children),n.flags|=4096,n}function Vc(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),Io(e.return,n,t)}function so(e,n,t,r,l){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:l}:(u.isBackwards=n,u.rendering=null,u.renderingStartTime=0,u.last=r,u.tail=t,u.tailMode=l)}function Nd(e,n,t){var r=n.pendingProps,l=r.revealOrder,u=r.tail;if(We(e,n,r.children,t),r=ue.current,(r&2)!==0)r=r&1|2,n.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Vc(e,t,n);else if(e.tag===19)Vc(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(Y(ue,r),(n.mode&1)===0)n.memoizedState=null;else switch(l){case"forwards":t=n.child;for(l=null;t!==null;)e=t.alternate,e!==null&&Uu(e)===null&&(l=t),t=t.sibling;t=l,t===null?(l=n.child,n.child=null):(l=t.sibling,t.sibling=null),so(n,!1,l,t,u);break;case"backwards":t=null,l=n.child;for(n.child=null;l!==null;){if(e=l.alternate,e!==null&&Uu(e)===null){n.child=l;break}e=l.sibling,l.sibling=t,t=l,l=e}so(n,!0,t,null,u);break;case"together":so(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function vu(e,n){(n.mode&1)===0&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function xn(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),Ut|=n.lanes,(t&n.childLanes)===0)return null;if(e!==null&&n.child!==e.child)throw Error(k(153));if(n.child!==null){e=n.child,t=at(e,e.pendingProps),n.child=t;for(t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=at(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function Q1(e,n,t){switch(n.tag){case 3:zd(n),ar();break;case 5:qa(n);break;case 1:Ie(n.type)&&Tu(n);break;case 4:Rs(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,l=n.memoizedProps.value;Y(Mu,r._currentValue),r._currentValue=l;break;case 13:if(r=n.memoizedState,r!==null){if(r.dehydrated!==null)return Y(ue,ue.current&1),n.flags|=128,null;if((t&n.child.childLanes)!==0)return Cd(e,n,t);return Y(ue,ue.current&1),e=xn(e,n,t),e!==null?e.sibling:null}Y(ue,ue.current&1);break;case 19:if(r=(t&n.childLanes)!==0,(e.flags&128)!==0){if(r)return Nd(e,n,t);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),Y(ue,ue.current),r)break;else return null;case 22:case 23:return n.lanes=0,Ed(e,n,t)}return xn(e,n,t)}function Qr(e,n){if(!te)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function Le(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function H1(e,n,t){var r=n.pendingProps;switch(_s(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Le(n),null;case 1:return Ie(n.type)&&Pu(),Le(n),null;case 3:if(r=n.stateNode,pr(),b(Fe),b(Ue),Ls(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)tu(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,hn!==null&&(us(hn),hn=null));return Ao(e,n),Le(n),null;case 5:Ms(n);var l=Tt(ml.current);if(t=n.type,e!==null&&n.stateNode!=null)Td(e,n,t,r,l),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(k(166));return Le(n),null}if(e=Tt(Mn.current),tu(n)){r=n.stateNode,t=n.type;var u=n.memoizedProps;switch(r[jn]=n,r[pl]=u,e=(n.mode&1)!==0,t){case"dialog":q("cancel",r),q("close",r);break;case"iframe":case"object":case"embed":q("load",r);break;case"video":case"audio":for(l=0;l<Br.length;l++)q(Br[l],r);break;case"source":q("error",r);break;case"img":case"image":case"link":q("error",r),q("load",r);break;case"details":q("toggle",r);break;case"input":Bf(r,u),q("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!u.multiple},q("invalid",r);break;case"textarea":Yf(r,u),q("invalid",r)}Eo(t,u),l=null;for(var i in u)if(u.hasOwnProperty(i)){var o=u[i];i==="children"?typeof o==="string"?r.textContent!==o&&(u.suppressHydrationWarning!==!0&&nu(r.textContent,o,e),l=["children",o]):typeof o==="number"&&r.textContent!==""+o&&(u.suppressHydrationWarning!==!0&&nu(r.textContent,o,e),l=["children",""+o]):rl.hasOwnProperty(i)&&o!=null&&i==="onScroll"&&q("scroll",r)}switch(t){case"input":Bl(r),Gf(r,u,!0);break;case"textarea":Bl(r),Xf(r);break;case"select":case"option":break;default:typeof u.onClick==="function"&&(r.onclick=Nu)}r=l,n.updateQueue=r,r!==null&&(n.flags|=4)}else{i=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=ra(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=i.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=i.createElement(t,{is:r.is}):(e=i.createElement(t),t==="select"&&(i=e,r.multiple?i.multiple=!0:r.size&&(i.size=r.size))):e=i.createElementNS(e,t),e[jn]=n,e[pl]=r,Pd(e,n,!1,!1),n.stateNode=e;e:{switch(i=_o(t,r),t){case"dialog":q("cancel",e),q("close",e),l=r;break;case"iframe":case"object":case"embed":q("load",e),l=r;break;case"video":case"audio":for(l=0;l<Br.length;l++)q(Br[l],e);l=r;break;case"source":q("error",e),l=r;break;case"img":case"image":case"link":q("error",e),q("load",e),l=r;break;case"details":q("toggle",e),l=r;break;case"input":Bf(e,r),l=yo(e,r),q("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=oe({},r,{value:void 0}),q("invalid",e);break;case"textarea":Yf(e,r),l=wo(e,r),q("invalid",e);break;default:l=r}Eo(t,l),o=l;for(u in o)if(o.hasOwnProperty(u)){var s=o[u];u==="style"?ia(e,s):u==="dangerouslySetInnerHTML"?(s=s?s.__html:void 0,s!=null&&la(e,s)):u==="children"?typeof s==="string"?(t!=="textarea"||s!=="")&&ll(e,s):typeof s==="number"&&ll(e,""+s):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(rl.hasOwnProperty(u)?s!=null&&u==="onScroll"&&q("scroll",e):s!=null&&ss(e,u,s,i))}switch(t){case"input":Bl(e),Gf(e,r,!1);break;case"textarea":Bl(e),Xf(e);break;case"option":r.value!=null&&e.setAttribute("value",""+dt(r.value));break;case"select":e.multiple=!!r.multiple,u=r.value,u!=null?rr(e,!!r.multiple,u,!1):r.defaultValue!=null&&rr(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=Nu)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return Le(n),null;case 6:if(e&&n.stateNode!=null)jd(e,n,e.memoizedProps,r);else{if(typeof r!=="string"&&n.stateNode===null)throw Error(k(166));if(t=Tt(ml.current),Tt(Mn.current),tu(n)){if(r=n.stateNode,t=n.memoizedProps,r[jn]=n,u=r.nodeValue!==t){if(e=Xe,e!==null)switch(e.tag){case 3:nu(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&nu(r.nodeValue,t,(e.mode&1)!==0)}}u&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[jn]=n,n.stateNode=r}return Le(n),null;case 13:if(b(ue),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(te&&Ye!==null&&(n.mode&1)!==0&&(n.flags&128)===0)Ba(),ar(),n.flags|=98560,u=!1;else if(u=tu(n),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(k(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(k(317));u[jn]=n}else ar(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;Le(n),u=!1}else hn!==null&&(us(hn),hn=null),u=!0;if(!u)return n.flags&65536?n:null}if((n.flags&128)!==0)return n.lanes=t,n;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,(n.mode&1)!==0&&(e===null||(ue.current&1)!==0?ge===0&&(ge=3):Ks())),n.updateQueue!==null&&(n.flags|=4),Le(n),null;case 4:return pr(),Ao(e,n),e===null&&al(n.stateNode.containerInfo),Le(n),null;case 10:return Ps(n.type._context),Le(n),null;case 17:return Ie(n.type)&&Pu(),Le(n),null;case 19:if(b(ue),u=n.memoizedState,u===null)return Le(n),null;if(r=(n.flags&128)!==0,i=u.rendering,i===null)if(r)Qr(u,!1);else{if(ge!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(i=Uu(e),i!==null){n.flags|=128,Qr(u,!1),r=i.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t;for(t=n.child;t!==null;)u=t,e=r,u.flags&=14680066,i=u.alternate,i===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=i.childLanes,u.lanes=i.lanes,u.child=i.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=i.memoizedProps,u.memoizedState=i.memoizedState,u.updateQueue=i.updateQueue,u.type=i.type,e=i.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return Y(ue,ue.current&1|2),n.child}e=e.sibling}u.tail!==null&&ae()>mr&&(n.flags|=128,r=!0,Qr(u,!1),n.lanes=4194304)}else{if(!r)if(e=Uu(i),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),Qr(u,!0),u.tail===null&&u.tailMode==="hidden"&&!i.alternate&&!te)return Le(n),null}else 2*ae()-u.renderingStartTime>mr&&t!==1073741824&&(n.flags|=128,r=!0,Qr(u,!1),n.lanes=4194304);u.isBackwards?(i.sibling=n.child,n.child=i):(t=u.last,t!==null?t.sibling=i:n.child=i,u.last=i)}if(u.tail!==null)return n=u.tail,u.rendering=n,u.tail=n.sibling,u.renderingStartTime=ae(),n.sibling=null,t=ue.current,Y(ue,r?t&1|2:t&1),n;return Le(n),null;case 22:case 23:return Is(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&(n.mode&1)!==0?(Ge&1073741824)!==0&&(Le(n),n.subtreeFlags&6&&(n.flags|=8192)):Le(n),null;case 24:return null;case 25:return null}throw Error(k(156,n.tag))}function O1(e,n){switch(_s(n),n.tag){case 1:return Ie(n.type)&&Pu(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return pr(),b(Fe),b(Ue),Ls(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 5:return Ms(n),null;case 13:if(b(ue),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(k(340));ar()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return b(ue),null;case 4:return pr(),null;case 10:return Ps(n.type._context),null;case 22:case 23:return Is(),null;case 24:return null;default:return null}}function nr(e,n){var t=e.ref;if(t!==null)if(typeof t==="function")try{t(null)}catch(r){fe(e,n,r)}else t.current=null}function qo(e,n,t){try{t()}catch(r){fe(e,n,r)}}function F1(e,n){if($o=_u,e=Ua(),Ss(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var{anchorOffset:l,focusNode:u}=r;r=r.focusOffset;try{t.nodeType,u.nodeType}catch(w){t=null;break e}var i=0,o=-1,s=-1,a=0,v=0,y=e,m=null;n:for(;;){for(var S;;){if(y!==t||l!==0&&y.nodeType!==3||(o=i+l),y!==u||r!==0&&y.nodeType!==3||(s=i+r),y.nodeType===3&&(i+=y.nodeValue.length),(S=y.firstChild)===null)break;m=y,y=S}for(;;){if(y===e)break n;if(m===t&&++a===l&&(o=i),m===u&&++v===r&&(s=i),(S=y.nextSibling)!==null)break;y=m,m=y.parentNode}y=S}t=o===-1||s===-1?null:{start:o,end:s}}else t=null}t=t||{start:0,end:0}}else t=null;Wo={focusedElem:e,selectionRange:t},_u=!1;for(j=n;j!==null;)if(n=j,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,j=e;else for(;j!==null;){n=j;try{var E=n.alternate;if((n.flags&1024)!==0)switch(n.tag){case 0:case 11:case 15:break;case 1:if(E!==null){var{memoizedProps:_,memoizedState:O}=E,d=n.stateNode,c=d.getSnapshotBeforeUpdate(n.elementType===n.type?_:vn(n.type,_),O);d.__reactInternalSnapshotBeforeUpdate=c}break;case 3:var p=n.stateNode.containerInfo;p.nodeType===1?p.textContent="":p.nodeType===9&&p.documentElement&&p.removeChild(p.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(k(163))}}catch(w){fe(n,n.return,w)}if(e=n.sibling,e!==null){e.return=n.return,j=e;break}j=n.return}return E=Qc,Qc=!1,E}function el(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var u=l.destroy;l.destroy=void 0,u!==void 0&&qo(n,t,u)}l=l.next}while(l!==r)}}function Xu(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function bo(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n==="function"?n(e):n.current=e}}function Rd(e){var n=e.alternate;n!==null&&(e.alternate=null,Rd(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[jn],delete n[pl],delete n[Ho],delete n[z1],delete n[C1])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Md(e){return e.tag===5||e.tag===3||e.tag===4}function Hc(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Md(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function es(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!==null&&t!==void 0||n.onclick!==null||(n.onclick=Nu));else if(r!==4&&(e=e.child,e!==null))for(es(e,n,t),e=e.sibling;e!==null;)es(e,n,t),e=e.sibling}function ns(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(ns(e,n,t),e=e.sibling;e!==null;)ns(e,n,t),e=e.sibling}function An(e,n,t){for(t=t.child;t!==null;)Ld(e,n,t),t=t.sibling}function Ld(e,n,t){if(Rn&&typeof Rn.onCommitFiberUnmount==="function")try{Rn.onCommitFiberUnmount(Fu,t)}catch(o){}switch(t.tag){case 5:De||nr(t,n);case 6:var r=Ce,l=mn;Ce=null,An(e,n,t),Ce=r,mn=l,Ce!==null&&(mn?(e=Ce,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):Ce.removeChild(t.stateNode));break;case 18:Ce!==null&&(mn?(e=Ce,t=t.stateNode,e.nodeType===8?no(e.parentNode,t):e.nodeType===1&&no(e,t),sl(e)):no(Ce,t.stateNode));break;case 4:r=Ce,l=mn,Ce=t.stateNode.containerInfo,mn=!0,An(e,n,t),Ce=r,mn=l;break;case 0:case 11:case 14:case 15:if(!De&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var u=l,i=u.destroy;u=u.tag,i!==void 0&&((u&2)!==0?qo(t,n,i):(u&4)!==0&&qo(t,n,i)),l=l.next}while(l!==r)}An(e,n,t);break;case 1:if(!De&&(nr(t,n),r=t.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(o){fe(t,n,o)}An(e,n,t);break;case 21:An(e,n,t);break;case 22:t.mode&1?(De=(r=De)||t.memoizedState!==null,An(e,n,t),De=r):An(e,n,t);break;default:An(e,n,t)}}function Oc(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new x1),n.forEach(function(r){var l=A1.bind(null,e,r);t.has(r)||(t.add(r),r.then(l,l))})}}function pn(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var l=t[r];try{var u=e,i=n,o=i;e:for(;o!==null;){switch(o.tag){case 5:Ce=o.stateNode,mn=!1;break e;case 3:Ce=o.stateNode.containerInfo,mn=!0;break e;case 4:Ce=o.stateNode.containerInfo,mn=!0;break e}o=o.return}if(Ce===null)throw Error(k(160));Ld(u,i,l),Ce=null,mn=!1;var s=l.alternate;s!==null&&(s.return=null),l.return=null}catch(a){fe(l,n,a)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)Dd(n,e),n=n.sibling}function Dd(e,n){var{alternate:t,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(pn(n,e),Pn(e),r&4){try{el(3,e,e.return),Xu(3,e)}catch(_){fe(e,e.return,_)}try{el(5,e,e.return)}catch(_){fe(e,e.return,_)}}break;case 1:pn(n,e),Pn(e),r&512&&t!==null&&nr(t,t.return);break;case 5:if(pn(n,e),Pn(e),r&512&&t!==null&&nr(t,t.return),e.flags&32){var l=e.stateNode;try{ll(l,"")}catch(_){fe(e,e.return,_)}}if(r&4&&(l=e.stateNode,l!=null)){var u=e.memoizedProps,i=t!==null?t.memoizedProps:u,o=e.type,s=e.updateQueue;if(e.updateQueue=null,s!==null)try{o==="input"&&u.type==="radio"&&u.name!=null&&na(l,u),_o(o,i);var a=_o(o,u);for(i=0;i<s.length;i+=2){var v=s[i],y=s[i+1];v==="style"?ia(l,y):v==="dangerouslySetInnerHTML"?la(l,y):v==="children"?ll(l,y):ss(l,v,y,a)}switch(o){case"input":go(l,u);break;case"textarea":ta(l,u);break;case"select":var m=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!u.multiple;var S=u.value;S!=null?rr(l,!!u.multiple,S,!1):m!==!!u.multiple&&(u.defaultValue!=null?rr(l,!!u.multiple,u.defaultValue,!0):rr(l,!!u.multiple,u.multiple?[]:"",!1))}l[pl]=u}catch(_){fe(e,e.return,_)}}break;case 6:if(pn(n,e),Pn(e),r&4){if(e.stateNode===null)throw Error(k(162));l=e.stateNode,u=e.memoizedProps;try{l.nodeValue=u}catch(_){fe(e,e.return,_)}}break;case 3:if(pn(n,e),Pn(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{sl(n.containerInfo)}catch(_){fe(e,e.return,_)}break;case 4:pn(n,e),Pn(e);break;case 13:pn(n,e),Pn(e),l=e.child,l.flags&8192&&(u=l.memoizedState!==null,l.stateNode.isHidden=u,!u||l.alternate!==null&&l.alternate.memoizedState!==null||(xs=ae())),r&4&&Oc(e);break;case 22:if(v=t!==null&&t.memoizedState!==null,e.mode&1?(De=(a=De)||v,pn(n,e),De=a):pn(n,e),Pn(e),r&8192){if(a=e.memoizedState!==null,(e.stateNode.isHidden=a)&&!v&&(e.mode&1)!==0)for(j=e,v=e.child;v!==null;){for(y=j=v;j!==null;){switch(m=j,S=m.child,m.tag){case 0:case 11:case 14:case 15:el(4,m,m.return);break;case 1:nr(m,m.return);var E=m.stateNode;if(typeof E.componentWillUnmount==="function"){r=m,t=m.return;try{n=r,E.props=n.memoizedProps,E.state=n.memoizedState,E.componentWillUnmount()}catch(_){fe(r,t,_)}}break;case 5:nr(m,m.return);break;case 22:if(m.memoizedState!==null){Fc(y);continue}}S!==null?(S.return=m,j=S):Fc(y)}v=v.sibling}e:for(v=null,y=e;;){if(y.tag===5){if(v===null){v=y;try{l=y.stateNode,a?(u=l.style,typeof u.setProperty==="function"?u.setProperty("display","none","important"):u.display="none"):(o=y.stateNode,s=y.memoizedProps.style,i=s!==void 0&&s!==null&&s.hasOwnProperty("display")?s.display:null,o.style.display=ua("display",i))}catch(_){fe(e,e.return,_)}}}else if(y.tag===6){if(v===null)try{y.stateNode.nodeValue=a?"":y.memoizedProps}catch(_){fe(e,e.return,_)}}else if((y.tag!==22&&y.tag!==23||y.memoizedState===null||y===e)&&y.child!==null){y.child.return=y,y=y.child;continue}if(y===e)break e;for(;y.sibling===null;){if(y.return===null||y.return===e)break e;v===y&&(v=null),y=y.return}v===y&&(v=null),y.sibling.return=y.return,y=y.sibling}}break;case 19:pn(n,e),Pn(e),r&4&&Oc(e);break;case 21:break;default:pn(n,e),Pn(e)}}function Pn(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if(Md(t)){var r=t;break e}t=t.return}throw Error(k(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(ll(l,""),r.flags&=-33);var u=Hc(e);ns(e,u,l);break;case 3:case 4:var i=r.stateNode.containerInfo,o=Hc(e);es(e,o,i);break;default:throw Error(k(161))}}catch(s){fe(e,e.return,s)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function I1(e,n,t){j=e,Ud(e,n,t)}function Ud(e,n,t){for(var r=(e.mode&1)!==0;j!==null;){var l=j,u=l.child;if(l.tag===22&&r){var i=l.memoizedState!==null||uu;if(!i){var o=l.alternate,s=o!==null&&o.memoizedState!==null||De;o=uu;var a=De;if(uu=i,(De=s)&&!a)for(j=l;j!==null;)i=j,s=i.child,i.tag===22&&i.memoizedState!==null?Ic(l):s!==null?(s.return=i,j=s):Ic(l);for(;u!==null;)j=u,Ud(u,n,t),u=u.sibling;j=l,uu=o,De=a}xc(e,n,t)}else(l.subtreeFlags&8772)!==0&&u!==null?(u.return=l,j=u):xc(e,n,t)}}function xc(e){for(;j!==null;){var n=j;if((n.flags&8772)!==0){var t=n.alternate;try{if((n.flags&8772)!==0)switch(n.tag){case 0:case 11:case 15:De||Xu(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!De)if(t===null)r.componentDidMount();else{var l=n.elementType===n.type?t.memoizedProps:vn(n.type,t.memoizedProps);r.componentDidUpdate(l,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var u=n.updateQueue;u!==null&&Cc(n,u,r);break;case 3:var i=n.updateQueue;if(i!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}Cc(n,i,t)}break;case 5:var o=n.stateNode;if(t===null&&n.flags&4){t=o;var s=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":s.autoFocus&&t.focus();break;case"img":s.src&&(t.src=s.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var a=n.alternate;if(a!==null){var v=a.memoizedState;if(v!==null){var y=v.dehydrated;y!==null&&sl(y)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(k(163))}De||n.flags&512&&bo(n)}catch(m){fe(n,n.return,m)}}if(n===e){j=null;break}if(t=n.sibling,t!==null){t.return=n.return,j=t;break}j=n.return}}function Fc(e){for(;j!==null;){var n=j;if(n===e){j=null;break}var t=n.sibling;if(t!==null){t.return=n.return,j=t;break}j=n.return}}function Ic(e){for(;j!==null;){var n=j;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{Xu(4,n)}catch(s){fe(n,t,s)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount==="function"){var l=n.return;try{r.componentDidMount()}catch(s){fe(n,l,s)}}var u=n.return;try{bo(n)}catch(s){fe(n,u,s)}break;case 5:var i=n.return;try{bo(n)}catch(s){fe(n,i,s)}}}catch(s){fe(n,n.return,s)}if(n===e){j=null;break}var o=n.sibling;if(o!==null){o.return=n.return,j=o;break}j=n.return}}function Ve(){return(H&6)!==0?ae():mu!==-1?mu:mu=ae()}function ct(e){if((e.mode&1)===0)return 1;if((H&2)!==0&&Ne!==0)return Ne&-Ne;if(P1.transition!==null)return hu===0&&(hu=ga()),hu;if(e=I,e!==0)return e;return e=window.event,e=e===void 0?16:Ca(e.type),e}function gn(e,n,t,r){if(50<tl)throw tl=0,rs=null,Error(k(185));if(wl(e,t,r),(H&2)===0||e!==Ee)e===Ee&&((H&2)===0&&(Au|=t),ge===4&&nt(e,Ne)),Ke(e,r),t===1&&H===0&&(n.mode&1)===0&&(mr=ae()+500,Bu&&ht())}function Ke(e,n){var t=e.callbackNode;jv(e,n);var r=Eu(e,e===Ee?Ne:0);if(r===0)t!==null&&bf(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&bf(t),n===1)e.tag===0?N1(Kc.bind(null,e)):Ka(Kc.bind(null,e)),E1(function(){(H&6)===0&&ht()}),t=null;else{switch(ka(r)){case 1:t=ps;break;case 4:t=ha;break;case 16:t=Su;break;case 536870912:t=ya;break;default:t=Su}t=Fd(t,$d.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function $d(e,n){if(mu=-1,hu=0,(H&6)!==0)throw Error(k(327));var t=e.callbackNode;if(sr()&&e.callbackNode!==t)return null;var r=Eu(e,e===Ee?Ne:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||n)n=Ou(e,r);else{n=r;var l=H;H|=2;var u=Vd();if(Ee!==e||Ne!==n)Dn=null,mr=ae()+500,jt(e,n);do try{B1();break}catch(o){Wd(e,o)}while(1);Ns(),Vu.current=u,H=l,he!==null?n=0:(Ee=null,Ne=0,n=ge)}if(n!==0){if(n===2&&(l=To(e),l!==0&&(r=l,n=ls(e,l))),n===1)throw t=kl,jt(e,0),nt(e,r),Ke(e,ae()),t;if(n===6)nt(e,r);else{if(l=e.current.alternate,(r&30)===0&&!Z1(l)&&(n=Ou(e,r),n===2&&(u=To(e),u!==0&&(r=u,n=ls(e,u))),n===1))throw t=kl,jt(e,0),nt(e,r),Ke(e,ae()),t;switch(e.finishedWork=l,e.finishedLanes=r,n){case 0:case 1:throw Error(k(345));case 2:Ct(e,Oe,Dn);break;case 3:if(nt(e,r),(r&130023424)===r&&(n=xs+500-ae(),10<n)){if(Eu(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){Ve(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=Qo(Ct.bind(null,e,Oe,Dn),n);break}Ct(e,Oe,Dn);break;case 4:if(nt(e,r),(r&4194240)===r)break;n=e.eventTimes;for(l=-1;0<r;){var i=31-yn(r);u=1<<i,i=n[i],i>l&&(l=i),r&=~u}if(r=l,r=ae()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*K1(r/1960))-r,10<r){e.timeoutHandle=Qo(Ct.bind(null,e,Oe,Dn),r);break}Ct(e,Oe,Dn);break;case 5:Ct(e,Oe,Dn);break;default:throw Error(k(329))}}}return Ke(e,ae()),e.callbackNode===t?$d.bind(null,e):null}function ls(e,n){var t=nl;return e.current.memoizedState.isDehydrated&&(jt(e,n).flags|=256),e=Ou(e,n),e!==2&&(n=Oe,Oe=t,n!==null&&us(n)),e}function us(e){Oe===null?Oe=e:Oe.push.apply(Oe,e)}function Z1(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var l=t[r],u=l.getSnapshot;l=l.value;try{if(!kn(u(),l))return!1}catch(i){return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function nt(e,n){n&=~Os,n&=~Au,e.suspendedLanes|=n,e.pingedLanes&=~n;for(e=e.expirationTimes;0<n;){var t=31-yn(n),r=1<<t;e[t]=-1,n&=~r}}function Kc(e){if((H&6)!==0)throw Error(k(327));sr();var n=Eu(e,0);if((n&1)===0)return Ke(e,ae()),null;var t=Ou(e,n);if(e.tag!==0&&t===2){var r=To(e);r!==0&&(n=r,t=ls(e,r))}if(t===1)throw t=kl,jt(e,0),nt(e,n),Ke(e,ae()),t;if(t===6)throw Error(k(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,Ct(e,Oe,Dn),Ke(e,ae()),null}function Fs(e,n){var t=H;H|=1;try{return e(n)}finally{H=t,H===0&&(mr=ae()+500,Bu&&ht())}}function $t(e){rt!==null&&rt.tag===0&&(H&6)===0&&sr();var n=H;H|=1;var t=un.transition,r=I;try{if(un.transition=null,I=1,e)return e()}finally{I=r,un.transition=t,H=n,(H&6)===0&&ht()}}function Is(){Ge=tr.current,b(tr)}function jt(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,S1(t)),he!==null)for(t=he.return;t!==null;){var r=t;switch(_s(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&Pu();break;case 3:pr(),b(Fe),b(Ue),Ls();break;case 5:Ms(r);break;case 4:pr();break;case 13:b(ue);break;case 19:b(ue);break;case 10:Ps(r.type._context);break;case 22:case 23:Is()}t=t.return}if(Ee=e,he=e=at(e.current,null),Ne=Ge=n,ge=0,kl=null,Os=Au=Ut=0,Oe=nl=null,Pt!==null){for(n=0;n<Pt.length;n++)if(t=Pt[n],r=t.interleaved,r!==null){t.interleaved=null;var l=r.next,u=t.pending;if(u!==null){var i=u.next;u.next=l,r.next=i}t.pending=r}Pt=null}return e}function Wd(e,n){do{var t=he;try{if(Ns(),du.current=Wu,$u){for(var r=ie.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}$u=!1}if(Dt=0,Se=ye=ie=null,br=!1,hl=0,Hs.current=null,t===null||t.return===null){ge=1,kl=n,he=null;break}e:{var u=e,i=t.return,o=t,s=n;if(n=Ne,o.flags|=32768,s!==null&&typeof s==="object"&&typeof s.then==="function"){var a=s,v=o,y=v.tag;if((v.mode&1)===0&&(y===0||y===11||y===15)){var m=v.alternate;m?(v.updateQueue=m.updateQueue,v.memoizedState=m.memoizedState,v.lanes=m.lanes):(v.updateQueue=null,v.memoizedState=null)}var S=Mc(i);if(S!==null){S.flags&=-257,Lc(S,i,o,u,n),S.mode&1&&Rc(u,a,n),n=S,s=a;var E=n.updateQueue;if(E===null){var _=new Set;_.add(s),n.updateQueue=_}else E.add(s);break e}else{if((n&1)===0){Rc(u,a,n),Ks();break e}s=Error(k(426))}}else if(te&&o.mode&1){var O=Mc(i);if(O!==null){(O.flags&65536)===0&&(O.flags|=256),Lc(O,i,o,u,n),zs(vr(s,o));break e}}u=s=vr(s,o),ge!==4&&(ge=2),nl===null?nl=[u]:nl.push(u),u=i;do{switch(u.tag){case 3:u.flags|=65536,n&=-n,u.lanes|=n;var d=kd(u,s,n);zc(u,d);break e;case 1:o=s;var{type:c,stateNode:p}=u;if((u.flags&128)===0&&(typeof c.getDerivedStateFromError==="function"||p!==null&&typeof p.componentDidCatch==="function"&&(ft===null||!ft.has(p)))){u.flags|=65536,n&=-n,u.lanes|=n;var w=wd(u,o,n);zc(u,w);break e}}u=u.return}while(u!==null)}Hd(t)}catch(P){n=P,he===t&&t!==null&&(he=t=t.return);continue}break}while(1)}function Vd(){var e=Vu.current;return Vu.current=Wu,e===null?Wu:e}function Ks(){if(ge===0||ge===3||ge===2)ge=4;Ee===null||(Ut&268435455)===0&&(Au&268435455)===0||nt(Ee,Ne)}function Ou(e,n){var t=H;H|=2;var r=Vd();if(Ee!==e||Ne!==n)Dn=null,jt(e,n);do try{J1();break}catch(l){Wd(e,l)}while(1);if(Ns(),H=t,Vu.current=r,he!==null)throw Error(k(261));return Ee=null,Ne=0,ge}function J1(){for(;he!==null;)Qd(he)}function B1(){for(;he!==null&&!wv();)Qd(he)}function Qd(e){var n=xd(e.alternate,e,Ge);e.memoizedProps=e.pendingProps,n===null?Hd(e):he=n,Hs.current=null}function Hd(e){var n=e;do{var t=n.alternate;if(e=n.return,(n.flags&32768)===0){if(t=H1(t,n,Ge),t!==null){he=t;return}}else{if(t=O1(t,n),t!==null){t.flags&=32767,he=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{ge=6,he=null;return}}if(n=n.sibling,n!==null){he=n;return}he=n=e}while(n!==null);ge===0&&(ge=5)}function Ct(e,n,t){var r=I,l=un.transition;try{un.transition=null,I=1,G1(e,n,t,r)}finally{un.transition=l,I=r}return null}function G1(e,n,t,r){do sr();while(rt!==null);if((H&6)!==0)throw Error(k(327));t=e.finishedWork;var l=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(k(177));e.callbackNode=null,e.callbackPriority=0;var u=t.lanes|t.childLanes;if(Rv(e,u),e===Ee&&(he=Ee=null,Ne=0),(t.subtreeFlags&2064)===0&&(t.flags&2064)===0||iu||(iu=!0,Fd(Su,function(){return sr(),null})),u=(t.flags&15990)!==0,(t.subtreeFlags&15990)!==0||u){u=un.transition,un.transition=null;var i=I;I=1;var o=H;H|=4,Hs.current=null,F1(e,t),Dd(t,e),h1(Wo),_u=!!$o,Wo=$o=null,e.current=t,I1(t,e,l),Sv(),H=o,I=i,un.transition=u}else e.current=t;if(iu&&(iu=!1,rt=e,Hu=l),u=e.pendingLanes,u===0&&(ft=null),zv(t.stateNode,r),Ke(e,ae()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)l=n[t],r(l.value,{componentStack:l.stack,digest:l.digest});if(Qu)throw Qu=!1,e=ts,ts=null,e;return(Hu&1)!==0&&e.tag!==0&&sr(),u=e.pendingLanes,(u&1)!==0?e===rs?tl++:(tl=0,rs=e):tl=0,ht(),null}function sr(){if(rt!==null){var e=ka(Hu),n=un.transition,t=I;try{if(un.transition=null,I=16>e?16:e,rt===null)var r=!1;else{if(e=rt,rt=null,Hu=0,(H&6)!==0)throw Error(k(331));var l=H;H|=4;for(j=e.current;j!==null;){var u=j,i=u.child;if((j.flags&16)!==0){var o=u.deletions;if(o!==null){for(var s=0;s<o.length;s++){var a=o[s];for(j=a;j!==null;){var v=j;switch(v.tag){case 0:case 11:case 15:el(8,v,u)}var y=v.child;if(y!==null)y.return=v,j=y;else for(;j!==null;){v=j;var{sibling:m,return:S}=v;if(Rd(v),v===a){j=null;break}if(m!==null){m.return=S,j=m;break}j=S}}}var E=u.alternate;if(E!==null){var _=E.child;if(_!==null){E.child=null;do{var O=_.sibling;_.sibling=null,_=O}while(_!==null)}}j=u}}if((u.subtreeFlags&2064)!==0&&i!==null)i.return=u,j=i;else e:for(;j!==null;){if(u=j,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:el(9,u,u.return)}var d=u.sibling;if(d!==null){d.return=u.return,j=d;break e}j=u.return}}var c=e.current;for(j=c;j!==null;){i=j;var p=i.child;if((i.subtreeFlags&2064)!==0&&p!==null)p.return=i,j=p;else e:for(i=c;j!==null;){if(o=j,(o.flags&2048)!==0)try{switch(o.tag){case 0:case 11:case 15:Xu(9,o)}}catch(P){fe(o,o.return,P)}if(o===i){j=null;break e}var w=o.sibling;if(w!==null){w.return=o.return,j=w;break e}j=o.return}}if(H=l,ht(),Rn&&typeof Rn.onPostCommitFiberRoot==="function")try{Rn.onPostCommitFiberRoot(Fu,e)}catch(P){}r=!0}return r}finally{I=t,un.transition=n}}return!1}function Zc(e,n,t){n=vr(t,n),n=kd(e,n,1),e=st(e,n,1),n=Ve(),e!==null&&(wl(e,1,n),Ke(e,n))}function fe(e,n,t){if(e.tag===3)Zc(e,e,t);else for(;n!==null;){if(n.tag===3){Zc(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(ft===null||!ft.has(r))){e=vr(t,e),e=wd(n,e,1),n=st(n,e,1),e=Ve(),n!==null&&(wl(n,1,e),Ke(n,e));break}}n=n.return}}function Y1(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=Ve(),e.pingedLanes|=e.suspendedLanes&t,Ee===e&&(Ne&t)===t&&(ge===4||ge===3&&(Ne&130023424)===Ne&&500>ae()-xs?jt(e,0):Os|=t),Ke(e,n)}function Od(e,n){n===0&&((e.mode&1)===0?n=1:(n=Xl,Xl<<=1,(Xl&130023424)===0&&(Xl=4194304)));var t=Ve();e=On(e,n),e!==null&&(wl(e,n,t),Ke(e,t))}function X1(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),Od(e,t)}function A1(e,n){var t=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(t=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(k(314))}r!==null&&r.delete(n),Od(e,t)}function Fd(e,n){return ma(e,n)}function q1(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function ln(e,n,t,r){return new q1(e,n,t,r)}function Zs(e){return e=e.prototype,!(!e||!e.isReactComponent)}function b1(e){if(typeof e==="function")return Zs(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===cs)return 11;if(e===as)return 14}return 2}function at(e,n){var t=e.alternate;return t===null?(t=ln(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function yu(e,n,t,r,l,u){var i=2;if(r=e,typeof e==="function")Zs(e)&&(i=1);else if(typeof e==="string")i=5;else e:switch(e){case Jt:return Rt(t.children,l,u,n);case fs:i=8,l|=8;break;case po:return e=ln(12,t,n,l|2),e.elementType=po,e.lanes=u,e;case vo:return e=ln(13,t,n,l),e.elementType=vo,e.lanes=u,e;case mo:return e=ln(19,t,n,l),e.elementType=mo,e.lanes=u,e;case qc:return qu(t,l,u,n);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case Xc:i=10;break e;case Ac:i=9;break e;case cs:i=11;break e;case as:i=14;break e;case qn:i=16,r=null;break e}throw Error(k(130,e==null?e:typeof e,""))}return n=ln(i,t,n,l),n.elementType=e,n.type=r,n.lanes=u,n}function Rt(e,n,t,r){return e=ln(7,e,r,n),e.lanes=t,e}function qu(e,n,t,r){return e=ln(22,e,r,n),e.elementType=qc,e.lanes=t,e.stateNode={isHidden:!1},e}function fo(e,n,t){return e=ln(6,e,null,n),e.lanes=t,e}function co(e,n,t){return n=ln(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function em(e,n,t,r,l){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Gi(0),this.expirationTimes=Gi(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Gi(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function Js(e,n,t,r,l,u,i,o,s){return e=new em(e,n,t,o,s),n===1?(n=1,u===!0&&(n|=8)):n=0,u=ln(3,null,null,n),e.current=u,u.stateNode=e,u.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},js(u),e}function nm(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Zt,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function Id(e){if(!e)return pt;e=e._reactInternals;e:{if(Vt(e)!==e||e.tag!==1)throw Error(k(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(Ie(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(k(171))}if(e.tag===1){var t=e.type;if(Ie(t))return Ia(e,t,n)}return n}function Kd(e,n,t,r,l,u,i,o,s){return e=Js(t,r,!0,e,l,u,i,o,s),e.context=Id(null),t=e.current,r=Ve(),l=ct(t),u=Vn(r,l),u.callback=n!==void 0&&n!==null?n:null,st(t,u,l),e.current.lanes=l,wl(e,l,r),Ke(e,r),e}function bu(e,n,t,r){var l=n.current,u=Ve(),i=ct(l);return t=Id(t),n.context===null?n.context=t:n.pendingContext=t,n=Vn(u,i),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=st(l,n,i),e!==null&&(gn(e,l,i,u),au(e,l,i)),i}function xu(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function Jc(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function Bs(e,n){Jc(e,n),(e=e.alternate)&&Jc(e,n)}function tm(){return null}function Gs(e){this._internalRoot=e}function ei(e){this._internalRoot=e}function Ys(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function ni(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function Bc(){}function rm(e,n,t,r,l){if(l){if(typeof r==="function"){var u=r;r=function(){var a=xu(i);u.call(a)}}var i=Kd(n,r,e,0,null,!1,!1,"",Bc);return e._reactRootContainer=i,e[Hn]=i.current,al(e.nodeType===8?e.parentNode:e),$t(),i}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var o=r;r=function(){var a=xu(s);o.call(a)}}var s=Js(e,0,!1,null,null,!1,!1,"",Bc);return e._reactRootContainer=s,e[Hn]=s.current,al(e.nodeType===8?e.parentNode:e),$t(function(){bu(n,s,t,r)}),s}function ti(e,n,t,r,l){var u=t._reactRootContainer;if(u){var i=u;if(typeof l==="function"){var o=l;l=function(){var s=xu(i);o.call(s)}}bu(n,i,e,l)}else i=rm(t,n,e,l,r);return xu(i)}var Gc,re,Yc,rl,Qn,ao,iv,Kf,Zf,Pe,is,Fn,Jl,Zt,Jt,fs,po,Xc,Ac,cs,vo,mo,as,qn,qc,Jf,oe,Ki,Zi=!1,xr,Gl,la,Gr,pv,vv,zo=null,Co=null,lr=null,ur=null,Bi=!1,No=!1,_t,Yr=!1,ku=null,wu=!1,Po=null,hv,ma,bf,wv,Sv,ae,Ev,ps,ha,Su,_v,ya,Fu=null,Rn=null,yn,Cv,Nv,Yl=64,Xl=4194304,I=0,wa,ms,Sa,Ea,_a,jo=!1,Al,lt=null,ut=null,it=null,il,ol,et,Mv,ir,_u=!0,zu=null,tt=null,ys=null,su=null,hr,gs,Sl,Wv,Yi,Xi,Wr,Iu,rc,Vv,Qv,Hv,Ai,Ov,xv,Fv,Iv,Kv,lc,Zv,Jv,Bv,Yv,Xv,Av,uc,qv,bv,e1,n1,t1,r1,l1,ws,Xr=null,u1,Pa,ic,oc=!1,Bt=!1,s1,Ar=null,fl=null,Ma=!1,Ir,Kr,cu,kn,y1,Gt=null,Mo=null,qr=null,Lo=!1,Yt,qi,$a,Wa,Va,Qa,Ha,Oa,pc,Jr,Do,Uo,Zr,Br,g1,eu,k1,w1,$o=null,Wo=null,Qo,S1,yc,E1,yr,jn,pl,Hn,Ho,z1,C1,Oo,At=-1,pt,Ue,Fe,Mt,Un=null,Bu=!1,to=!1,qt,bt=0,ju=null,Ru=0,tn,rn=0,Lt=null,$n=1,Wn="",Xe=null,Ye=null,te=!1,hn=null,P1,dr,Ya,Mu,Lu=null,er=null,Cs=null,Pt=null,bn=!1,_l,Mn,vl,ml,ue,ro,du,lo,Dt=0,ie=null,ye=null,Se=null,$u=!1,br=!1,hl=0,T1=0,Wu,L1,D1,U1,Yu,$1,W1,xe=!1,Yo,Pd,Ao,Td,jd,uu=!1,De=!1,x1,j=null,Qc=!1,Ce=null,mn=!1,K1,Vu,Hs,un,H=0,Ee=null,he=null,Ne=0,Ge=0,tr,ge=0,kl=null,Ut=0,Au=0,Os=0,nl=null,Oe=null,xs=0,mr=1/0,Dn=null,Qu=!1,ts=null,ft=null,iu=!1,rt=null,Hu=0,tl=0,rs=null,mu=-1,hu=0,xd,Zd,lm,Hr,um,Kt,Jd,Bd=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Ys(n))throw Error(k(200));return nm(e,n,null,t)},Gd=function(e,n){if(!Ys(e))throw Error(k(299));var t=!1,r="",l=Zd;return n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(l=n.onRecoverableError)),n=Js(e,1,!1,null,null,t,!1,r,l),e[Hn]=n.current,al(e.nodeType===8?e.parentNode:e),new Gs(n)},Yd=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0){if(typeof e.render==="function")throw Error(k(188));throw e=Object.keys(e).join(","),Error(k(268,e))}return e=pa(n),e=e===null?null:e.stateNode,e},Xd=function(e){return $t(e)},Ad=function(e,n,t){if(!ni(n))throw Error(k(200));return ti(null,e,n,!0,t)},qd=function(e,n,t){if(!Ys(e))throw Error(k(405));var r=t!=null&&t.hydratedSources||null,l=!1,u="",i=Zd;if(t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onRecoverableError!==void 0&&(i=t.onRecoverableError)),n=Kd(n,null,e,1,t!=null?t:null,l,!1,u,i),e[Hn]=n.current,al(e),r)for(e=0;e<r.length;e++)t=r[e],l=t._getVersion,l=l(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,l]:n.mutableSourceEagerHydrationData.push(t,l);return new ei(n)},bd=function(e,n,t){if(!ni(n))throw Error(k(200));return ti(null,e,n,!1,t)},ep=function(e){if(!ni(e))throw Error(k(40));return e._reactRootContainer?($t(function(){ti(null,null,e,!1,function(){e._reactRootContainer=null,e[Hn]=null})}),!0):!1},np,tp=function(e,n,t,r){if(!ni(t))throw Error(k(200));if(e==null||e._reactInternals===void 0)throw Error(k(38));return ti(e,n,t,!1,r)},rp="18.3.1-next-f1338f8080-20240426";var lp=xp(()=>{Gc=St(jr(),1),re=St(If(),1);Yc=new Set,rl={};Qn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),ao=Object.prototype.hasOwnProperty,iv=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,Kf={},Zf={};Pe={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){Pe[e]=new Qe(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];Pe[n]=new Qe(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){Pe[e]=new Qe(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){Pe[e]=new Qe(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){Pe[e]=new Qe(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){Pe[e]=new Qe(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){Pe[e]=new Qe(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){Pe[e]=new Qe(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){Pe[e]=new Qe(e,5,!1,e.toLowerCase(),null,!1,!1)});is=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(is,os);Pe[n]=new Qe(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(is,os);Pe[n]=new Qe(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(is,os);Pe[n]=new Qe(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){Pe[e]=new Qe(e,1,!1,e.toLowerCase(),null,!1,!1)});Pe.xlinkHref=new Qe("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){Pe[e]=new Qe(e,1,!1,e.toLowerCase(),null,!0,!0)});Fn=Gc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,Jl=Symbol.for("react.element"),Zt=Symbol.for("react.portal"),Jt=Symbol.for("react.fragment"),fs=Symbol.for("react.strict_mode"),po=Symbol.for("react.profiler"),Xc=Symbol.for("react.provider"),Ac=Symbol.for("react.context"),cs=Symbol.for("react.forward_ref"),vo=Symbol.for("react.suspense"),mo=Symbol.for("react.suspense_list"),as=Symbol.for("react.memo"),qn=Symbol.for("react.lazy"),qc=Symbol.for("react.offscreen"),Jf=Symbol.iterator;oe=Object.assign;xr=Array.isArray;la=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,l){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,l)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{Gl=Gl||document.createElement("div"),Gl.innerHTML="<svg>"+n.valueOf().toString()+"</svg>";for(n=Gl.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});Gr={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},pv=["Webkit","ms","Moz","O"];Object.keys(Gr).forEach(function(e){pv.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),Gr[n]=Gr[e]})});vv=oe({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(Qn)try{_t={},Object.defineProperty(_t,"passive",{get:function(){No=!0}}),window.addEventListener("test",_t,_t),window.removeEventListener("test",_t,_t)}catch(e){No=!1}hv={onError:function(e){Yr=!0,ku=e}};ma=re.unstable_scheduleCallback,bf=re.unstable_cancelCallback,wv=re.unstable_shouldYield,Sv=re.unstable_requestPaint,ae=re.unstable_now,Ev=re.unstable_getCurrentPriorityLevel,ps=re.unstable_ImmediatePriority,ha=re.unstable_UserBlockingPriority,Su=re.unstable_NormalPriority,_v=re.unstable_LowPriority,ya=re.unstable_IdlePriority;yn=Math.clz32?Math.clz32:Pv,Cv=Math.log,Nv=Math.LN2;Al=[],il=new Map,ol=new Map,et=[],Mv="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");ir=Fn.ReactCurrentBatchConfig;hr={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},gs=Ae(hr),Sl=oe({},hr,{view:0,detail:0}),Wv=Ae(Sl),Iu=oe({},Sl,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ks,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==Wr&&(Wr&&e.type==="mousemove"?(Yi=e.screenX-Wr.screenX,Xi=e.screenY-Wr.screenY):Xi=Yi=0,Wr=e),Yi},movementY:function(e){return"movementY"in e?e.movementY:Xi}}),rc=Ae(Iu),Vv=oe({},Iu,{dataTransfer:0}),Qv=Ae(Vv),Hv=oe({},Sl,{relatedTarget:0}),Ai=Ae(Hv),Ov=oe({},hr,{animationName:0,elapsedTime:0,pseudoElement:0}),xv=Ae(Ov),Fv=oe({},hr,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Iv=Ae(Fv),Kv=oe({},hr,{data:0}),lc=Ae(Kv),Zv={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Jv={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Bv={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};Yv=oe({},Sl,{key:function(e){if(e.key){var n=Zv[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=fu(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Jv[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ks,charCode:function(e){return e.type==="keypress"?fu(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?fu(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),Xv=Ae(Yv),Av=oe({},Iu,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),uc=Ae(Av),qv=oe({},Sl,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ks}),bv=Ae(qv),e1=oe({},hr,{propertyName:0,elapsedTime:0,pseudoElement:0}),n1=Ae(e1),t1=oe({},Iu,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),r1=Ae(t1),l1=[9,13,27,32],ws=Qn&&"CompositionEvent"in window;Qn&&"documentMode"in document&&(Xr=document.documentMode);u1=Qn&&"TextEvent"in window&&!Xr,Pa=Qn&&(!ws||Xr&&8<Xr&&11>=Xr),ic=String.fromCharCode(32);s1={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(Qn){if(Qn){if(Kr="oninput"in document,!Kr)cu=document.createElement("div"),cu.setAttribute("oninput","return;"),Kr=typeof cu.oninput==="function";Ir=Kr}else Ir=!1;Ma=Ir&&(!document.documentMode||9<document.documentMode)}kn=typeof Object.is==="function"?Object.is:m1;y1=Qn&&"documentMode"in document&&11>=document.documentMode;Yt={animationend:bl("Animation","AnimationEnd"),animationiteration:bl("Animation","AnimationIteration"),animationstart:bl("Animation","AnimationStart"),transitionend:bl("Transition","TransitionEnd")},qi={},$a={};Qn&&($a=document.createElement("div").style,("AnimationEvent"in window)||(delete Yt.animationend.animation,delete Yt.animationiteration.animation,delete Yt.animationstart.animation),("TransitionEvent"in window)||delete Yt.transitionend.transition);Wa=Zu("animationend"),Va=Zu("animationiteration"),Qa=Zu("animationstart"),Ha=Zu("transitionend"),Oa=new Map,pc="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(Zr=0;Zr<pc.length;Zr++)Jr=pc[Zr],Do=Jr.toLowerCase(),Uo=Jr[0].toUpperCase()+Jr.slice(1),vt(Do,"on"+Uo);vt(Wa,"onAnimationEnd");vt(Va,"onAnimationIteration");vt(Qa,"onAnimationStart");vt("dblclick","onDoubleClick");vt("focusin","onFocus");vt("focusout","onBlur");vt(Ha,"onTransitionEnd");fr("onMouseEnter",["mouseout","mouseover"]);fr("onMouseLeave",["mouseout","mouseover"]);fr("onPointerEnter",["pointerout","pointerover"]);fr("onPointerLeave",["pointerout","pointerover"]);Wt("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Wt("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Wt("onBeforeInput",["compositionend","keypress","textInput","paste"]);Wt("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Wt("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Wt("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));Br="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),g1=new Set("cancel close invalid load scroll toggle".split(" ").concat(Br));eu="_reactListening"+Math.random().toString(36).slice(2);k1=/\r\n?/g,w1=/\u0000|\uFFFD/g;Qo=typeof setTimeout==="function"?setTimeout:void 0,S1=typeof clearTimeout==="function"?clearTimeout:void 0,yc=typeof Promise==="function"?Promise:void 0,E1=typeof queueMicrotask==="function"?queueMicrotask:typeof yc<"u"?function(e){return yc.resolve(null).then(e).catch(_1)}:Qo;yr=Math.random().toString(36).slice(2),jn="__reactFiber$"+yr,pl="__reactProps$"+yr,Hn="__reactContainer$"+yr,Ho="__reactEvents$"+yr,z1="__reactListeners$"+yr,C1="__reactHandles$"+yr;Oo=[];pt={},Ue=mt(pt),Fe=mt(!1),Mt=pt;qt=[],tn=[];P1=Fn.ReactCurrentBatchConfig;dr=Ga(!0),Ya=Ga(!1),Mu=mt(null);_l={},Mn=mt(_l),vl=mt(_l),ml=mt(_l);ue=mt(0);ro=[];du=Fn.ReactCurrentDispatcher,lo=Fn.ReactCurrentBatchConfig;Wu={readContext:on,useCallback:Me,useContext:Me,useEffect:Me,useImperativeHandle:Me,useInsertionEffect:Me,useLayoutEffect:Me,useMemo:Me,useReducer:Me,useRef:Me,useState:Me,useDebugValue:Me,useDeferredValue:Me,useTransition:Me,useMutableSource:Me,useSyncExternalStore:Me,useId:Me,unstable_isNewReconciler:!1},L1={readContext:on,useCallback:function(e,n){return Tn().memoizedState=[e,n===void 0?null:n],e},useContext:on,useEffect:Pc,useImperativeHandle:function(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,pu(4194308,4,fd.bind(null,n,e),t)},useLayoutEffect:function(e,n){return pu(4194308,4,e,n)},useInsertionEffect:function(e,n){return pu(4,2,e,n)},useMemo:function(e,n){var t=Tn();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=Tn();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=R1.bind(null,ie,e),[r.memoizedState,e]},useRef:function(e){var n=Tn();return e={current:e},n.memoizedState=e},useState:Nc,useDebugValue:Vs,useDeferredValue:function(e){return Tn().memoizedState=e},useTransition:function(){var e=Nc(!1),n=e[0];return e=j1.bind(null,e[1]),Tn().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=ie,l=Tn();if(te){if(t===void 0)throw Error(k(407));t=t()}else{if(t=n(),Ee===null)throw Error(k(349));(Dt&30)!==0||nd(r,n,t)}l.memoizedState=t;var u={value:t,getSnapshot:n};return l.queue=u,Pc(rd.bind(null,r,u,e),[e]),r.flags|=2048,gl(9,td.bind(null,r,u,t,n),void 0,null),t},useId:function(){var e=Tn(),n=Ee.identifierPrefix;if(te){var t=Wn,r=$n;t=(r&~(1<<32-yn(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=hl++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=T1++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},D1={readContext:on,useCallback:ad,useContext:on,useEffect:Ws,useImperativeHandle:cd,useInsertionEffect:od,useLayoutEffect:sd,useMemo:dd,useReducer:uo,useRef:id,useState:function(){return uo(yl)},useDebugValue:Vs,useDeferredValue:function(e){var n=sn();return pd(n,ye.memoizedState,e)},useTransition:function(){var e=uo(yl)[0],n=sn().memoizedState;return[e,n]},useMutableSource:ba,useSyncExternalStore:ed,useId:vd,unstable_isNewReconciler:!1},U1={readContext:on,useCallback:ad,useContext:on,useEffect:Ws,useImperativeHandle:cd,useInsertionEffect:od,useLayoutEffect:sd,useMemo:dd,useReducer:io,useRef:id,useState:function(){return io(yl)},useDebugValue:Vs,useDeferredValue:function(e){var n=sn();return ye===null?n.memoizedState=e:pd(n,ye.memoizedState,e)},useTransition:function(){var e=io(yl)[0],n=sn().memoizedState;return[e,n]},useMutableSource:ba,useSyncExternalStore:ed,useId:vd,unstable_isNewReconciler:!1};Yu={isMounted:function(e){return(e=e._reactInternals)?Vt(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=Ve(),l=ct(e),u=Vn(r,l);u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=st(e,u,l),n!==null&&(gn(n,e,l,r),au(n,e,l))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=Ve(),l=ct(e),u=Vn(r,l);u.tag=1,u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=st(e,u,l),n!==null&&(gn(n,e,l,r),au(n,e,l))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=Ve(),r=ct(e),l=Vn(t,r);l.tag=2,n!==void 0&&n!==null&&(l.callback=n),n=st(e,l,r),n!==null&&(gn(n,e,r,t),au(n,e,r))}};$1=typeof WeakMap==="function"?WeakMap:Map;W1=Fn.ReactCurrentOwner;Yo={dehydrated:null,treeContext:null,retryLane:0};Pd=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};Ao=function(){};Td=function(e,n,t,r){var l=e.memoizedProps;if(l!==r){e=n.stateNode,Tt(Mn.current);var u=null;switch(t){case"input":l=yo(e,l),r=yo(e,r),u=[];break;case"select":l=oe({},l,{value:void 0}),r=oe({},r,{value:void 0}),u=[];break;case"textarea":l=wo(e,l),r=wo(e,r),u=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=Nu)}Eo(t,r);var i;t=null;for(a in l)if(!r.hasOwnProperty(a)&&l.hasOwnProperty(a)&&l[a]!=null)if(a==="style"){var o=l[a];for(i in o)o.hasOwnProperty(i)&&(t||(t={}),t[i]="")}else a!=="dangerouslySetInnerHTML"&&a!=="children"&&a!=="suppressContentEditableWarning"&&a!=="suppressHydrationWarning"&&a!=="autoFocus"&&(rl.hasOwnProperty(a)?u||(u=[]):(u=u||[]).push(a,null));for(a in r){var s=r[a];if(o=l!=null?l[a]:void 0,r.hasOwnProperty(a)&&s!==o&&(s!=null||o!=null))if(a==="style")if(o){for(i in o)!o.hasOwnProperty(i)||s&&s.hasOwnProperty(i)||(t||(t={}),t[i]="");for(i in s)s.hasOwnProperty(i)&&o[i]!==s[i]&&(t||(t={}),t[i]=s[i])}else t||(u||(u=[]),u.push(a,t)),t=s;else a==="dangerouslySetInnerHTML"?(s=s?s.__html:void 0,o=o?o.__html:void 0,s!=null&&o!==s&&(u=u||[]).push(a,s)):a==="children"?typeof s!=="string"&&typeof s!=="number"||(u=u||[]).push(a,""+s):a!=="suppressContentEditableWarning"&&a!=="suppressHydrationWarning"&&(rl.hasOwnProperty(a)?(s!=null&&a==="onScroll"&&q("scroll",e),u||o===s||(u=[])):(u=u||[]).push(a,s))}t&&(u=u||[]).push("style",t);var a=u;if(n.updateQueue=a)n.flags|=4}};jd=function(e,n,t,r){t!==r&&(n.flags|=4)};x1=typeof WeakSet==="function"?WeakSet:Set;K1=Math.ceil,Vu=Fn.ReactCurrentDispatcher,Hs=Fn.ReactCurrentOwner,un=Fn.ReactCurrentBatchConfig,tr=mt(0);xd=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||Fe.current)xe=!0;else{if((e.lanes&t)===0&&(n.flags&128)===0)return xe=!1,Q1(e,n,t);xe=(e.flags&131072)!==0?!0:!1}else xe=!1,te&&(n.flags&1048576)!==0&&Za(n,Ru,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;vu(e,n),e=n.pendingProps;var l=cr(n,Ue.current);or(n,t),l=Us(null,n,r,e,l,t);var u=$s();return n.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,Ie(r)?(u=!0,Tu(n)):u=!1,n.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,js(n),l.updater=Yu,n.stateNode=l,l._reactInternals=n,Zo(n,r,e,t),n=Go(null,n,r,!0,u,t)):(n.tag=0,te&&u&&Es(n),We(null,n,l,t),n=n.child),n;case 16:r=n.elementType;e:{switch(vu(e,n),e=n.pendingProps,l=r._init,r=l(r._payload),n.type=r,l=n.tag=b1(r),e=vn(r,e),l){case 0:n=Bo(null,n,r,e,t);break e;case 1:n=$c(null,n,r,e,t);break e;case 11:n=Dc(null,n,r,e,t);break e;case 14:n=Uc(null,n,r,vn(r.type,e),t);break e}throw Error(k(306,r,""))}return n;case 0:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:vn(r,l),Bo(e,n,r,l,t);case 1:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:vn(r,l),$c(e,n,r,l,t);case 3:e:{if(zd(n),e===null)throw Error(k(387));r=n.pendingProps,u=n.memoizedState,l=u.element,Aa(e,n),Du(n,r,null,t);var i=n.memoizedState;if(r=i.element,u.isDehydrated)if(u={element:r,isDehydrated:!1,cache:i.cache,pendingSuspenseBoundaries:i.pendingSuspenseBoundaries,transitions:i.transitions},n.updateQueue.baseState=u,n.memoizedState=u,n.flags&256){l=vr(Error(k(423)),n),n=Wc(e,n,r,t,l);break e}else if(r!==l){l=vr(Error(k(424)),n),n=Wc(e,n,r,t,l);break e}else for(Ye=ot(n.stateNode.containerInfo.firstChild),Xe=n,te=!0,hn=null,t=Ya(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(ar(),r===l){n=xn(e,n,t);break e}We(e,n,r,t)}n=n.child}return n;case 5:return qa(n),e===null&&Fo(n),r=n.type,l=n.pendingProps,u=e!==null?e.memoizedProps:null,i=l.children,Vo(r,l)?i=null:u!==null&&Vo(r,u)&&(n.flags|=32),_d(e,n),We(e,n,i,t),n.child;case 6:return e===null&&Fo(n),null;case 13:return Cd(e,n,t);case 4:return Rs(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=dr(n,null,r,t):We(e,n,r,t),n.child;case 11:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:vn(r,l),Dc(e,n,r,l,t);case 7:return We(e,n,n.pendingProps,t),n.child;case 8:return We(e,n,n.pendingProps.children,t),n.child;case 12:return We(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,l=n.pendingProps,u=n.memoizedProps,i=l.value,Y(Mu,r._currentValue),r._currentValue=i,u!==null)if(kn(u.value,i)){if(u.children===l.children&&!Fe.current){n=xn(e,n,t);break e}}else for(u=n.child,u!==null&&(u.return=n);u!==null;){var o=u.dependencies;if(o!==null){i=u.child;for(var s=o.firstContext;s!==null;){if(s.context===r){if(u.tag===1){s=Vn(-1,t&-t),s.tag=2;var a=u.updateQueue;if(a!==null){a=a.shared;var v=a.pending;v===null?s.next=s:(s.next=v.next,v.next=s),a.pending=s}}u.lanes|=t,s=u.alternate,s!==null&&(s.lanes|=t),Io(u.return,t,n),o.lanes|=t;break}s=s.next}}else if(u.tag===10)i=u.type===n.type?null:u.child;else if(u.tag===18){if(i=u.return,i===null)throw Error(k(341));i.lanes|=t,o=i.alternate,o!==null&&(o.lanes|=t),Io(i,t,n),i=u.sibling}else i=u.child;if(i!==null)i.return=u;else for(i=u;i!==null;){if(i===n){i=null;break}if(u=i.sibling,u!==null){u.return=i.return,i=u;break}i=i.return}u=i}We(e,n,l.children,t),n=n.child}return n;case 9:return l=n.type,r=n.pendingProps.children,or(n,t),l=on(l),r=r(l),n.flags|=1,We(e,n,r,t),n.child;case 14:return r=n.type,l=vn(r,n.pendingProps),l=vn(r.type,l),Uc(e,n,r,l,t);case 15:return Sd(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:vn(r,l),vu(e,n),n.tag=1,Ie(r)?(e=!0,Tu(n)):e=!1,or(n,t),gd(n,r,l),Zo(n,r,l,t),Go(null,n,r,!0,e,t);case 19:return Nd(e,n,t);case 22:return Ed(e,n,t)}throw Error(k(156,n.tag))};Zd=typeof reportError==="function"?reportError:function(e){console.error(e)};ei.prototype.render=Gs.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(k(409));bu(e,n,null,null)};ei.prototype.unmount=Gs.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;$t(function(){bu(null,e,null,null)}),n[Hn]=null}};ei.prototype.unstable_scheduleHydration=function(e){if(e){var n=Ea();e={blockedOn:null,target:e,priority:n};for(var t=0;t<et.length&&n!==0&&n<et[t].priority;t++);et.splice(t,0,e),t===0&&za(e)}};wa=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=Fr(n.pendingLanes);t!==0&&(vs(n,t|1),Ke(n,ae()),(H&6)===0&&(mr=ae()+500,ht()))}break;case 13:$t(function(){var r=On(e,1);if(r!==null){var l=Ve();gn(r,e,1,l)}}),Bs(e,1)}};ms=function(e){if(e.tag===13){var n=On(e,134217728);if(n!==null){var t=Ve();gn(n,e,134217728,t)}Bs(e,134217728)}};Sa=function(e){if(e.tag===13){var n=ct(e),t=On(e,n);if(t!==null){var r=Ve();gn(t,e,n,r)}Bs(e,n)}};Ea=function(){return I};_a=function(e,n){var t=I;try{return I=e,n()}finally{I=t}};Co=function(e,n,t){switch(n){case"input":if(go(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]');for(n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var l=Ju(r);if(!l)throw Error(k(90));ea(r),go(r,l)}}}break;case"textarea":ta(e,t);break;case"select":n=t.value,n!=null&&rr(e,!!t.multiple,n,!1)}};fa=Fs;ca=$t;lm={usingClientEntryPoint:!1,Events:[El,Xt,Ju,oa,sa,Fs]},Hr={findFiberByHostInstance:Nt,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},um={bundleType:Hr.bundleType,version:Hr.version,rendererPackageName:Hr.rendererPackageName,rendererConfig:Hr.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:Fn.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=pa(e),e===null?null:e.stateNode},findFiberByHostInstance:Hr.findFiberByHostInstance||tm,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(Kt=__REACT_DEVTOOLS_GLOBAL_HOOK__,!Kt.isDisabled&&Kt.supportsFiber)try{Fu=Kt.inject(um),Rn=Kt}catch(e){}}Jd=lm,np=Fs});var op=$l((xm,ip)=>{lp();function up(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(up)}catch(e){console.error(e)}}up(),ip.exports=Xs});var sp=$l((om)=>{var zl=St(op(),1);om.createRoot=zl.createRoot,om.hydrateRoot=zl.hydrateRoot;var im});var Cp=St(jr(),1),Np=St(sp(),1);var fi=St(jr(),1);var fp=St(jr(),1),sm=Symbol.for("react.element");var fm=Object.prototype.hasOwnProperty,cm=fp.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,am={key:!0,ref:!0,__self:!0,__source:!0};function cp(e,n,t){var r,l={},u=null,i=null;t!==void 0&&(u=""+t),n.key!==void 0&&(u=""+n.key),n.ref!==void 0&&(i=n.ref);for(r in n)fm.call(n,r)&&!am.hasOwnProperty(r)&&(l[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)l[r]===void 0&&(l[r]=n[r]);return{$$typeof:sm,type:e,key:u,ref:i,props:l,_owner:cm.current}}var Qt=cp,As=cp;var se=13,In=189,kp=8788,si=8977,dm=116701,pm=2992,vm=1,Xm=In+kp,Am=si*se,qm=pm*3+vm;var qs=!0,mm=!0;var hm=3000,bs=0.02,ap=0.3;var ym=0.85,gm=4200,dp=1e4;var ri="255,32,42",li="32,140,255";function gr(e){return e}var km=176,wm=["#f7931a","#8a9cff","#26a17b","#f0b90b","#29abe2","#ff9a3d","#ffd700"],ef=["#ffffff","#ffe45e","#ffb020","#ff3b30","#ff7ad9","#c9a7ff","#59c2ff","#ffd700","#ff9a3d"],ui=650,Sm="NEXUS";var Em=["#ffd700","#ffffff","#59c2ff","#ffe45e","#fff7cc","#c9a7ff"],pp=[0,3,6,9,11],ii=[{hue:45,sat:100,light:55,name:"MEL"},{hue:22,sat:100,light:55,name:"VIVA"},{hue:228,sat:88,light:42,name:"LUA"},{hue:330,sat:100,light:64,name:"FLOR"},{hue:0,sat:100,light:55,name:"FAÍSCA"},{hue:140,sat:88,light:44,name:"ECO"},{hue:275,sat:90,light:68,name:"LIA"},{hue:220,sat:8,light:78,name:"BIT"},{hue:0,sat:100,light:60,name:"PRISMA"},{hue:0,sat:0,light:96,name:"NOVA"},{hue:48,sat:100,light:70,name:"AURA"},{hue:0,sat:100,light:60,name:"LUCY"},{hue:120,sat:100,light:60,name:"BABY"}];function wp(e){return ii[(e%ii.length+ii.length)%ii.length]}var Sp=8,lf=11;function _m(e,n){if(e===Sp)return{hue:n*60%360,sat:100,light:60};if(e===lf)return{hue:(n*38+200)%360,sat:100,light:68};let t=wp(e);return{hue:t.hue,sat:t.sat,light:t.light}}function vp(e){return e===0?0:(e-1)%3}function Ep(e){return(45+Math.sin(e*0.14)*28+Math.sin(e*0.07+1.3)*18+360)%360}function zm(e,n){let t=(e-n)%360;if(t>180)t-=360;if(t<-180)t+=360;return t}function mp(e,n,t){let r=Ep(n),l=zm(r,e)*0.32,u=Math.sin(n*0.6+t)*16+Math.sin(n*0.23+t*1.7)*9,i=e+l+u;return i=(i%360+360)%360,i}function nf(e,n){return""}var Cm=["abelha","borboleta","beija-flor","águia","lobo","tigre","dragão","gato","cão","cavalo","leão","unicórnio"],Nm=["coração","estrela","raio","lua","sol","infinito","espiral","triângulo","hexágono","cruz","olho","chave"],Pm=["cubo","pirâmide","octaedro","anel","tornado","flor","árvore","casa","coroa","espada","escudo","diamante"],Tm=[...Cm,...Nm,...Pm,"algas Grok"],hp=["BTC","ETH","USDT","BNB","ICP","SHIBA INU","CRYPYCOIN"];function Ln(e){let n=e;return()=>{n|=0,n=n+1831565813|0;let t=Math.imul(n^n>>>15,1|n);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function _p(e,n,t,r,l,u,i=()=>0.5){for(let o=0;o<u;o++){let s=u<=1?0:o/(u-1);e.push({x:n+(r-n)*s+(i()-0.5)*0.006,y:t+(l-t)*s+(i()-0.5)*0.006})}}function jm(e,n,t,r,l,u,i){for(let o=0;o<i;o++){let s=l+(u-l)*(i<=1?0:o/(i-1));e.push({x:n+Math.cos(s)*r,y:t+Math.sin(s)*r})}}function Rm(e,n,t,r=()=>0.5){for(let l=0;l<n.length;l++){let u=n[l],i=n[(l+1)%n.length];_p(e,u.x,u.y,i.x,i.y,t,r)}}function yp(e){let n=Math.sin(e*12.9898+78.233)*43758.5453;return n-Math.floor(n)}function Mm(e,n){let t=Ln(n),r=2+Math.floor(t()*4),l=[],u=[];for(let S=0;S<r;S++)l.push(0.12+t()*0.38),u.push(t()*Math.PI*2);let i=(t()-0.5)*1.6,o=0.55+t()*0.8,s=3+Math.floor(t()*5),a=[];for(let S=0;S<e;S++){let E=S/e*Math.PI*2,_=0.62;for(let d=0;d<r;d++)_+=l[d]*Math.sin(E*(d+2)+u[d]);_*=1+0.18*Math.sin(E*s+n*0.01);let O=E+Math.sin(E*2+n)*0.12+i*0.12;a.push({x:Math.cos(O)*_*o,y:Math.sin(O)*_,z:Math.sin(S*0.7+n)*0.38})}let v=Math.floor(e*0.12),y=t()*Math.PI*2,m=0.25+t()*0.55;for(let S=0;S<v;S++){let E=S/Math.max(1,v-1);a.push({x:Math.cos(y)*m*E+(t()-0.5)*0.02,y:Math.sin(y)*m*E+(t()-0.5)*0.02})}return a}function Lm(e,n,t){let r=Ln(t),l=[],u=Math.max(48,n),i=(a,v,y,m,S)=>_p(l,a,v,y,m,Math.round(u*S),r),o=(a,v,y,m,S,E)=>jm(l,a,v,y,m,S,Math.round(u*E)),s=(a,v)=>Rm(l,a,Math.max(3,Math.round(u*v/Math.max(1,a.length))),r);if(e==="BTC")o(0,0,0.82,0,Math.PI*2,0.42),o(0,0,0.58,0,Math.PI*2,0.3),s([{x:0,y:-0.34},{x:0.2,y:0},{x:0,y:0.34},{x:-0.2,y:0}],0.14),i(-0.82,-0.3,-0.82,0.3,0.06),i(0.82,-0.3,0.82,0.3,0.06);else if(e==="ETH")s([{x:0,y:-0.78},{x:0.52,y:0},{x:0,y:0.26},{x:-0.52,y:0}],0.3),s([{x:0,y:0.26},{x:0.52,y:0},{x:0,y:0.78},{x:-0.52,y:0}],0.3),i(0,-0.78,0,0.78,0.1);else if(e==="USDT")o(0,0,0.82,0,Math.PI*2,0.42),o(0,0,0.52,0,Math.PI*2,0.26),s([{x:-0.52,y:0.12},{x:-0.26,y:-0.12},{x:0,y:0.12},{x:0.26,y:-0.12},{x:0.52,y:0.12}],0.16);else if(e==="BNB")s([{x:0,y:-0.8},{x:0.58,y:-0.12},{x:0,y:0.56},{x:-0.58,y:-0.12}],0.38),s([{x:0,y:-0.42},{x:0.3,y:-0.12},{x:0,y:0.18},{x:-0.3,y:-0.12}],0.24),s([{x:0,y:-0.24},{x:0.12,y:-0.12},{x:0,y:0},{x:-0.12,y:-0.12}],0.12);else if(e==="ICP")o(0,0,0.82,0,Math.PI*2,0.4),s([{x:0,y:-0.52},{x:0.3,y:-0.18},{x:0,y:0.16},{x:-0.3,y:-0.18}],0.18),s([{x:0,y:0.16},{x:0.3,y:0.5},{x:0,y:0.84},{x:-0.3,y:0.5}],0.18),o(0,-0.18,0.1,0,Math.PI*2,0.1);else if(e==="SHIBA INU")s([{x:-0.68,y:-0.18},{x:-0.58,y:-0.82},{x:-0.22,y:-0.34},{x:0.22,y:-0.34},{x:0.58,y:-0.82},{x:0.68,y:-0.18},{x:0.4,y:0.56},{x:-0.4,y:0.56}],0.6),i(-0.28,0.2,0.28,0.2,0.08),i(0,0.2,0,0.56,0.06),s([{x:-0.28,y:-0.1},{x:-0.15,y:-0.2},{x:-0.28,y:-0.3},{x:-0.41,y:-0.2}],0.08),s([{x:0.28,y:-0.1},{x:0.41,y:-0.2},{x:0.28,y:-0.3},{x:0.15,y:-0.2}],0.08);else o(-0.48,0,0.36,0.85,Math.PI*2-0.85,0.28),o(0.02,0,0.36,0.85,Math.PI*2-0.85,0.28),o(0.5,0,0.3,0.55,Math.PI*2-0.55,0.22),i(0.5,0,0.8,0,0.06);return l}var Dm=299792458;function tf(e,n,t){return Math.sin(e*Dm+n*7.3)}function rf(e,n,t,r,l){if(e*e+n*n>196)return Math.atan2(n,e);return t*(l===2?2.4:l===1?0.9:0.12)+r}function oi(e,n){let t=e.z??0,r=n*0.7,l=Math.cos(r),u=Math.sin(r);return{x:e.x*l+t*u,y:e.y,depth:1}}function zp(e,n,t,r,l){let u=Math.cos(l),i=Math.sin(l);e.setTransform(n*u,n*i,-n*i,n*u,n*t,n*r)}function gp(e,n,t,r,l,u,i,o,s,a){let v=l;zp(e,n,t,r,u),e.fillStyle=o.wing,e.fillRect(-v*0.72,-v*0.88-i*v*0.18,v*1.24,v*0.26),e.fillStyle=o.body,e.fillRect(-v*1.22,-v*0.44,v*2.06,v*0.88),e.fillStyle=o.head,e.fillRect(v*0.58,-v*0.32,v*0.76,v*0.64)}function Um(e,n,t,r,l,u,i,o,s,a){let v=l;zp(e,n,t,r,u),e.fillStyle=o.wing,e.fillRect(-v*0.82,-v*0.96-i*v*0.22,v*1.44,v*0.3),e.fillStyle=o.body,e.fillRect(-v*1.3,-v*0.46,v*2.16,v*0.92),e.fillStyle=o.head,e.fillRect(v*0.56,-v*0.34,v*0.8,v*0.68)}function uf(){let e=fi.useRef(null);return fi.useEffect(()=>{let n=e.current;if(!n)return;let t=n.getContext("2d",{alpha:!0});if(!t)return;let r=0,l=0,u=0,i=1,o=0,s=0,a=0,v=[],y=[],m=[],S=!1,E=0,_=0,O=0,d=0,c=0,p=0,w=!1,P=[],D=0,M=[],U=0,J=0,W=120,qe=1,Cl=0,ci=0,of=0,sf=0,ff=0,Pp=0,Tp=0,ai=0,kr=[],jp=0,di=!1,cf=0,af=0,df=0,yt="bee",pi=0,vi=!1,X=0,mi=0,hi="desenho-novo",yi=0,wn="shape",Nl=0,Rp=0,gi=[];for(let g=0;g<ui;g++)gi.push({active:!1,x:0,y:0,vx:0,vy:0,life:0,maxLife:1,size:1,color:0,seed:g*0.731});let ki=0,ee=0,Pl=0,Tl=0,pf=!1,jl=0,Kn=0,Rl=1,Ht=0,wr=[],wi=[],Ml=[],$m={body:`rgba(${ri},1)`,head:`rgba(${ri},1)`,wing:"rgba(255,255,255,0.85)",stripe:`rgba(${ri},1)`,cube:`rgba(${ri},1)`},Wm={body:`rgba(${li},1)`,head:`rgba(${li},1)`,wing:"rgba(255,255,255,0.85)",stripe:`rgba(${li},1)`,cube:`rgba(${li},1)`};for(let g=0;g<se;g++)wr.push({body:"",head:"",wing:"",stripe:"",cube:""}),wi.push({body:"",head:"",wing:"",stripe:"",cube:""}),Ml.push({body:"",head:"",wing:"",stripe:"",cube:""});(()=>{let g=Ln(Date.now()%1e5+7+D*13);P=[...Tm];for(let N=P.length-1;N>0;N--){let z=Math.floor(g()*(N+1));[P[N],P[z]]=[P[z],P[N]]}D=0})();let vf=new Set,Sr=[],gt=0,Er=[],mf=(g)=>{Cl+=1,gt+=1;let N=Math.floor(g)+gt*7919+Cl*104729+Math.floor(Math.random()*1e5);while(vf.has(N))N+=7919,gt+=1;if(vf.add(N),qe=N,Er.push(`forma:${N}`),Er.length>400)Er.splice(0,Er.length-400);M=Mm(360,qe);let z=Ln(qe+5);U=(z()-0.5)*l*0.52,J=(z()-0.5)*u*0.52,W=Math.min(l,u)*(0.3+z()*0.2),Tp=g+gm},hf=(g)=>{gt+=1;let N=["desenho-novo","dispersao-3-grupos","explosao-quantica","exploracao-lenta","espiral-livre","onda-nova","voo-zigue-zague","holograma-3d","token-novo","perseguicao-leve"],z=Sr.slice(-4),h=N.filter((ne)=>!z.includes(ne)),x=h.length>0?h:N,V=x[Math.floor(Math.random()*x.length)];if(Sr.push(V),Er.push(`comportamento:${V}:${Math.floor(g)}:${gt}`),Sr.length>60)Sr.splice(0,Sr.length-60);return V},yf=(g)=>{kr=Lm(hp[ai],120,g%80000+ai*331).map((N,z)=>({...N,z:(z%7-3)*0.32})),jp=g+7000},Mp=(g)=>{Nl+=1,wn=Nl%2===1?"shape":"token";let N=Ln(Math.floor(g/1000)%1e5+Nl*7919+11),z=E+(N()-0.5)*64,h=_+(N()-0.5)*64,x=Math.min(l,u)*(0.3+N()*0.16);if(U=z,J=h,W=x,cf=z,af=h,wn==="shape")mf(g),U=z,J=h,W=x;else ai=Math.max(0,Math.floor(Nl/2)-1)%hp.length,yf(g)};yf(performance.now());let Ll=(g,N,z,h,x,V,ne)=>{for(let Ze=0;Ze<ui;Ze++){ki=(ki+1)%ui;let F=gi[ki];if(!F.active){F.active=!0,F.x=g,F.y=N,F.vx=z,F.vy=h,F.life=x,F.maxLife=x,F.size=V,F.color=ne,Ht+=1;return}}},gf=(g)=>{Tl+=1;let N=Tl===1&&!pf&&Sm==="NEXUS";if(N)pf=!0;Rl=Math.floor(g)+Tl*7919+Math.floor(Math.random()*1e5);let z=Ln(Rl);Kn=N?-1:Math.floor(z()*6),Pl=1,jl=N?1:0;let h=Ln(Math.floor(g/1000)%1e5+424243+Tl*331+Rl);if(N){for(let Z=0;Z<620;Z++){let A=Z%3,fn=pp[Z%pp.length],cn=v[fn],Bn=cn?cn.x:E,be=cn?cn.y:_,_e=E*0.35+Bn*0.65+(h()-0.5)*30,ve=_*0.35+be*0.65+(h()-0.5)*30,ke=A*(Math.PI*2/3)+(h()-0.5)*0.9,En=(h()-0.5)*0.55,_n=ke+En,kt=h(),Gn=A===0?26+h()*62:A===1?110+h()*190:320+h()*520,C=Math.cos(_n)*Gn,f=Math.sin(_n)*Gn,T=Z%Em.length,R=T===0?7:T===1?0:T===2?6:T===3?1:T===4?0:5;Ll(_e,ve,C,f,0.7+h()*1.4,0.7+h()*1.9,R)}for(let Z=0;Z<30;Z++){let A=h()*Math.PI*2,fn=10+h()*40;Ll(E+(h()-0.5)*12,_+(h()-0.5)*12,Math.cos(A)*fn,Math.sin(A)*fn,0.4+h()*0.4,1.8+h()*1.6,7)}return}let x=[3,6,9],V=Ep(g/1000),ne=240+Math.floor(z()*260),Ze=E*(0.25+z()*0.5)+(z()-0.5)*90,F=_*(0.25+z()*0.5)+(z()-0.5)*90,de=Kn===1,Jn=Kn===2,Te=Kn===3;for(let pe=0;pe<ne;pe++){let Z=x[pe%x.length],A=v[Z],fn=A?A.x:0,cn=A?A.y:0,Bn=Ze*0.45+fn*0.55+(h()-0.5)*(24+z()*60),be=F*0.45+cn*0.55+(h()-0.5)*(24+z()*60),_e=h()*Math.PI*2;if(de)_e=pe/Math.max(1,ne)*Math.PI*4+h()*0.7;if(Jn)_e=Math.sin(pe*0.35+Rl)*1.1+(pe%2===0?0:Math.PI);if(Te)_e=Math.floor(h()*4)*(Math.PI/2)+(h()-0.5)*0.5;let ve=h(),ke=Kn===4?1.7:Kn===5?0.55:1,En=(ve<0.34?30+h()*70:ve<0.78?110+h()*190:320+h()*420)*ke,_n=Math.cos(_e)*En,kt=Math.sin(_e)*En,Gn=Math.floor((V+pe%5*22+h()*14+Kn*37)%360/360*ef.length)%ef.length;Ll(Bn,be,_n,kt,0.45+h()*(0.9+z()*0.7),0.7+h()*1.9,Gn)}for(let pe=0;pe<50;pe++){let Z=h()*Math.PI*2,A=(12+h()*55)*(Kn===4?1.6:1);Ll(Ze+(h()-0.5)*14,F+(h()-0.5)*14,Math.cos(Z)*A,Math.sin(Z)*A,0.35+h()*0.4,1.6+h()*1.6,0)}},Lp=()=>{v=[],y=[];let g=Ln(1313);for(let N=0;N<se;N++){if(N===0)v.push({x:0,y:0,vx:0,vy:0,px:0,py:0});else{let h=(N-1)/12*Math.PI*2-Math.PI/2,x=Math.min(180,a*0.22);v.push({x:Math.cos(h)*x,y:Math.sin(h)*x,vx:0,vy:0,px:Math.cos(h)*x,py:Math.sin(h)*x})}let z=N===0;y.push({orbitR:z?4+g()*5:10+g()*18,orbitAngle:g()*Math.PI*2,orbitSpeed:(0.55+g()*0.95)*(g()>0.5?1:-1),orbitDir:g()>0.5?1:-1,phase:g()*Math.PI*2,zigFreq:2.2+g()*2.2,zigAmp:z?2.5+g()*3:3.5+g()*4.5,baseMax:z?155+g()*30:125+g()*65,response:4.2+g()*2.4,trail:3+g()*5,hoverR:z?3:8+g()*10,dartSeed:g()*1000})}},Dp=()=>{let g=Ln(8977);m=[];for(let V=0;V<si;V++){let ne=V===0,Ze=ne?0:(V-1)%3,F=V<se,de=V<In,Jn=F?"official":de?"bee":"nano",Te=0,pe=-1,Z=0,A=0;if(F){Te=V;let Q=g()*Math.PI*2,ce=Math.sqrt(g())*7;Z=Math.cos(Q)*ce,A=Math.sin(Q)*ce}else if(de){Te=(V-se)%se;let Q=g()*Math.PI*2,ce=(0.18+Math.sqrt(g())*0.62)*a;Z=Math.cos(Q)*ce,A=Math.sin(Q)*ce*0.92}else{let Q=V-In;Te=Q%se,pe=se+Q%km;let ce=g()*Math.PI*2,je=(0.15+Math.sqrt(g())*0.7)*a;Z=Math.cos(ce)*je,A=Math.sin(ce)*je*0.92}let fn=g()*Math.PI*2,cn=(0.22+Math.pow(g(),0.72)*0.78)*a*(0.82+g()*0.28),Bn=Math.cos(fn)*cn,be=Math.sin(fn)*cn*0.94,_e=g()*Math.PI*2,ve=(0.25+Math.pow(g(),0.6)*0.95)*a*1.55,ke=Math.cos(_e)*ve,En=Math.sin(_e)*ve*0.92,_n=V===12,kt=V===11,Gn=de&&!F&&V>=se&&V<se+169,C=!1,f=wp(Te),T=f.hue,R=Te===8?100:f.sat,$=Te===8?60:f.light,B=v[Te]?v[Te].x+Z:Z,L=v[Te]?v[Te].y+A:A,ze=_n||kt?3:V===lf?2:1.5,He=!ne&&V%2===0,Je=He;m.push({kind:Jn,official:Te,group:Ze,homeX:Z,homeY:A,outX:Bn,outY:be,dispX:ke,dispY:En,x:B,y:L,vx:0,vy:0,size:ze,seed:g()*1000,hue:T,baseSat:R,baseLight:$,solve:g(),wobble:0.4+g()*1.1,isLeader:ne,isBaby:_n,isLucy:kt,isSecondary:Gn,isExplorer:C,hostBee:pe,orbitAngle:g()*Math.PI*2,orbitRadius:2+g()*9,orbitSpeed:0.008+g()*0.03,slowHalf:Je,explore:He})}if(m.length>si)m.length=si;let N=0,z=0,h=0,x=0;for(let V of m)if(V.isLeader)x+=1;else if(V.group===0)N+=1;else if(V.group===1)z+=1;else h+=1},Si=()=>{let g=a;if(i=1,l=window.innerWidth,u=window.innerHeight,n.width=Math.floor(l*i),n.height=Math.floor(u*i),n.style.width=`${l}px`,n.style.height=`${u}px`,t.setTransform(i,0,0,i,0,0),o=l/2,s=u/2,a=Math.min(l,u)*0.46,!S)Lp(),Dp(),S=!0,mf(performance.now());else if(g>0&&Math.abs(a-g)>0.5){let N=a/g;for(let z of v)z.x*=N,z.y*=N,z.vx*=N,z.vy*=N;for(let z of y)z.orbitR*=N,z.zigAmp*=N,z.trail*=N,z.hoverR*=N;for(let z of m)z.homeX*=N,z.homeY*=N,z.outX*=N,z.outY*=N,z.dispX*=N,z.dispY*=N,z.x*=N,z.y*=N}};Si(),window.addEventListener("resize",Si);let Sn="absorbed",Zn=0,_r=0,zr=performance.now(),kf=performance.now(),Ei=0,wf=performance.now(),Sf=(g,N)=>{let z=n.getBoundingClientRect(),h=g-z.left-o,x=N-z.top-s,V=performance.now(),ne=Math.max(8,V-zr);if(w){let Ze=(h-c)/ne*1000,F=(x-p)/ne*1000;O=O*0.55+Ze*0.45,d=d*0.55+F*0.45}if(c=h,p=x,E=h,_=x,w=!0,zr=V,Sn==="ejected"||Sn==="ejecting")Sn="absorbing"},Ef=(g)=>{Sf(g.clientX,g.clientY);for(let N=0;N<se;N++){let z=m[N];if(!z)continue;let h=z.x-E,x=z.y-_,V=h*h+x*x;if(V<9000){let ne=0.35/(Math.sqrt(V)+1);z.vx+=h*ne,z.vy+=x*ne,v[N].vx+=h*ne,v[N].vy+=x*ne}}};window.addEventListener("pointermove",Ef,{passive:!0});let Dl=(g)=>{if(g.touches.length>0)Sf(g.touches[0].clientX,g.touches[0].clientY);if(zr=performance.now(),Sn!=="absorbed")Sn="absorbing"};window.addEventListener("touchmove",Dl,{passive:!0}),window.addEventListener("touchstart",Dl,{passive:!0});let _i=(g,N)=>{let z=Math.floor(N/5+g.seed*0.17),h=yp(z*131+g.seed*17.3+3),x=yp(z*197+g.seed*29.7+11),V=Math.max(a*1.7,l*0.44),ne=Math.max(a*1.7,u*0.44);return{x:(h*2-1)*V,y:(x*2-1)*ne}},_f=(g)=>g<0.5?4*g*g*g:1-Math.pow(-2*g+2,3)/2,zi=(g)=>g===2?2.8:g===1?1:0.08,zf=(g)=>{let N=Math.min(32,g-wf);wf=g;let z=Math.max(0.001,N/1000),h=g/1000;Rp+=1;let V=mm&&g-zr>hm;if(!V)di=!1,df=0,vi=!1,yt="bee";else if(di=!0,!vi)vi=!0,yt="bee",pi=g+dp,mi+=1,hi=hf(g),yi+=1,gf(g);else if(g>=pi)if(pi=g+dp,mi+=1,hi=hf(g),yi+=1,yt==="drawing")yt="bee",gf(g);else yt="drawing",Mp(g);let ne=yt==="bee"&&V?1:0;if(ee+=(ne-ee)*(1-Math.exp(-z*2.6)),Math.abs(ne-ee)<0.001)ee=ne;Pl=Math.max(0,Pl-z*1.8),jl=Math.max(0,jl-z*0.9);let Ze=yt==="drawing"&&V?1:0;if(X+=(Ze-X)*(1-Math.exp(-z*3.5)),Math.abs(Ze-X)<0.001)X=Ze;if(g>=of){ci+=1,gt+=1;let C=Ln(Math.floor(g)+ci*104729+gt*7919+mi*331+7);sf=(C()-0.5)*46,ff=(C()-0.5)*46,Pp=(C()-0.5)*2.2,of=g+1800+C()*2400+Math.floor(C()*997)}if(g-zr>1200)_r=Math.min(1,_r+N/5500);else _r=Math.max(0,_r-N/650);let F=_f(_r);if(V)if(Zn+=N/850,Zn>=1)Zn=1,Sn="ejected";else Sn="ejecting";else if(Zn-=N/620,Zn<=0)Zn=0,Sn="absorbed";else Sn="absorbing";if(g-kf>7000)kf=g,Ei=(Ei+1)%wm.length;let de=_f(Zn),Jn=Zn>0.001;if(t.setTransform(i,0,0,i,0,0),t.clearRect(0,0,l,u),Ht>0||Pl>0.01){t.globalAlpha=1;for(let C=0;C<ui;C++){let f=gi[C];if(!f.active)continue;if(f.life-=z,f.life<=0){f.active=!1,Ht=Math.max(0,Ht-1);continue}f.x+=f.vx*z,f.y+=f.vy*z;let T=Math.exp(-z*1.6);f.vx*=T,f.vy*=T;let R=o+f.x,$=s+f.y;if(R<-12||R>l+12||$<-12||$>u+12){f.active=!1,Ht=Math.max(0,Ht-1);continue}let B=Math.min(1,f.life/(f.maxLife*0.4));t.globalAlpha=Math.min(1,0.35+B*0.65),t.fillStyle=ef[f.color],t.fillRect(R-f.size*0.5,$-f.size*0.5,Math.max(1,f.size),Math.max(1,f.size))}t.setTransform(i,0,0,i,0,0),t.globalAlpha=1}let Te=Math.exp(-z*3.2);O*=Te,d*=Te;let pe=Math.sqrt(O*O+d*d),Z=Math.min(1,pe/520),A=1-Z,fn=pe>12?O/pe:0,cn=pe>12?d/pe:0;for(let C=0;C<se;C++){let f=_m(C,h);if(vp(C)===2&&C!==12)f={hue:mp(f.hue,h,C*1.7+0.4),sat:f.sat,light:f.light};let T=wr[C],R=wi[C];if(C===12)T.body="#000000",T.head="#111111",T.wing="rgba(120,255,140,0.9)",T.stripe="rgba(120,255,140,1)",T.cube="rgba(120,255,140,1)",R.body="#000000",R.head="#0a0a0a",R.wing="rgba(120,255,140,0.85)",R.stripe="rgba(120,255,140,1)",R.cube="rgba(120,255,140,1)";else{let B=`hsl(${f.hue},${f.sat}%,${f.light}%)`,L=`hsl(${f.hue},${f.sat}%,${Math.min(98,f.light+20)}%)`;T.body=B,T.head=L,T.wing="rgba(255,255,255,0.92)",T.stripe="rgba(0,0,0,0.82)",T.cube=`hsla(${(f.hue+180)%360},100%,74%,1)`,R.body=B,R.head=L,R.wing="rgba(255,255,255,0.85)",R.stripe="rgba(0,0,0,0.85)",R.cube=B}let $=Ml[C];if(C===12||C===Sp||C===lf||vp(C)===2)$.body=T.body,$.head=T.head,$.wing=T.wing,$.stripe=T.stripe,$.cube=T.cube;else{let B=mp(f.hue,h,C*1.7+0.4);$.body=`hsl(${B},${f.sat}%,${f.light}%)`,$.head=`hsl(${B},${f.sat}%,${Math.min(98,f.light+20)}%)`,$.wing=T.wing,$.stripe=T.stripe,$.cube=`hsla(${(B+180)%360},100%,74%,1)`}}let Bn=h*ym,be=Math.cos(Bn),_e=Math.sin(Bn),ve=l/2-4,ke=u/2-4;for(let C=0;C<se;C++){let f=v[C],T=y[C];if(!f||!T)continue;f.px=f.x,f.py=f.y;let R=m[C],$=R?zi(R.group)*(R.slowHalf?0.62:1):1,B=Math.sin(h*1.1*$+C*7.3+ci)*4,L=Math.cos(h*0.9*$+C*3.1)*3,ze=h*(0.55+C%5*0.12)*$+C*2.17+T.phase,He=10+C*37%10*1.8,Je=V?cf:E,Q=V?af:_,ce=Je+Math.cos(ze)*He+Math.sin(h*0.23*$+C*1.31)*6,je=Q+Math.sin(ze)*He+Math.cos(h*0.19*$+C*0.97)*6,Be=-fn*T.trail*Z,zn=-cn*T.trail*Z,G=ce-f.x,K=je-f.y,le=Math.sqrt(G*G+K*K)||1,en=Math.sin(h*T.zigFreq*$+T.phase)*T.zigAmp*0.35*(0.55+Z*0.9),me=Math.cos(h*T.zigFreq*1.13*$+T.phase*1.7)*T.zigAmp*0.28,we=ce+Be+en+B,an=je+zn+me+L;if(ee>0.001){let Cn=C*2.399+0.7,Pr=(0.32+C%4*0.13)*a,wt=Math.cos(Cn)*Pr,Yn=Math.sin(Cn)*Pr*0.92,Ul=R?R.group:0;if(Ul===0)wt+=Math.sin(h*0.55*$+C)*16,Yn+=Math.cos(h*0.45*$+C)*16;if(Ul===2){let Pi=wt*be-Yn*_e,$p=wt*_e+Yn*be;wt=Pi,Yn=$p}we=we*(1-ee)+wt*ee,an=an*(1-ee)+Yn*ee}if(X>0.001){let Cn=wn==="shape"?M:kr,Pr=wn==="shape"?W:W*0.85;if(Cn.length>0){let wt=Cn[Math.floor(C*Cn.length/se)%Cn.length],Yn=oi(wt,h),Ul=U+Yn.x*Pr,Pi=J+Yn.y*Pr;we=we*(1-X)+Ul*X,an=an*(1-X)+Pi*X}}if(R?.explore){let Cn=_i(R,h);we=Cn.x+Math.sin(h*0.7+R.seed)*7,an=Cn.y+Math.cos(h*0.6+R.seed*1.3)*7}let Ot=(5.2+Z*1.6)*($<1?0.62:1),Cr=(we-f.x)*Ot,Nr=(an-f.y)*Ot,Ci=T.baseMax*(1+Z*1.9)+(le>140?90:0),Ni=Math.sqrt(Cr*Cr+Nr*Nr);if(Ni>Ci)Cr=Cr/Ni*Ci,Nr=Nr/Ni*Ci;let Up=A>0.6&&le<14?0.45:1,Cf=1-Math.exp(-z*T.response*Up);if(f.vx+=(Cr-f.vx)*Cf,f.vy+=(Nr-f.vy)*Cf,f.vx+=Math.sin(h*11+T.phase+C*1.7)*2.2*A*z*12,f.vy+=Math.cos(h*9.5+T.phase*1.3)*2.2*A*z*12,f.x+=f.vx*z,f.y+=f.vy*z,R&&R.group===2&&!R.slowHalf)f.x=gr(we),f.y=gr(an),f.vx=0,f.vy=0;if(f.x>ve)f.x=ve,f.vx=0;if(f.x<-ve)f.x=-ve,f.vx=0;if(f.y>ke)f.y=ke,f.vy=0;if(f.y<-ke)f.y=-ke,f.vy=0;if(R)R.x=f.x,R.y=f.y,R.vx=f.vx,R.vy=f.vy}t.globalAlpha=1,t.setTransform(i,0,0,i,0,0);let En=wn==="shape"?M:kr,_n=wn==="shape"?W:W*0.85,kt=X>0.001&&En.length>0,Gn=ee>0.001;for(let C=0;C<se;C++){let f=v[C],T=f?f.x:E,R=f?f.y:_;t.fillStyle=wi[C].body;for(let $=C;$<kp;$+=se){let B=In+$,L=m[B];if(qs&&de<=bs)continue;let ze=zi(L.group)*(L.slowHalf?0.62:1),He=Math.sin(h*0.6*ze+L.seed)*4,Je=T+L.homeX*0.14+He,Q=R+L.homeY*0.14+He*0.6,ce=18+B*13%48,je=L.seed*0.37+h*(0.45+B%7*0.07)*ze,Be=E+Math.cos(je)*ce,zn=_+Math.sin(je)*ce*0.92;if(Gn){let{dispX:me,dispY:we}=L;if(L.group===0)me+=Math.sin(h*0.6*ze+L.seed)*18,we+=Math.cos(h*0.5*ze+L.seed)*18;else if(L.group===2){let an=me*be-we*_e,Ot=me*_e+we*be;me=an,we=Ot}Be=Be*(1-ee)+me*ee,zn=zn*(1-ee)+we*ee}if(kt){let me=En[$%En.length],we=oi(me,h),an=U+we.x*_n,Ot=J+we.y*_n;Be=Be*(1-X)+an*X,zn=zn*(1-X)+Ot*X}let G=Je*(1-de)+Be*de,K=Q*(1-de)+zn*de;if(L.explore&&de>0.01){let me=_i(L,h);G=me.x,K=me.y,L.x+=(G-L.x)*0.014,L.y+=(K-L.y)*0.014}else if(L.group===2&&!L.slowHalf&&Jn)L.x=gr(G),L.y=gr(K);else{let me=L.group===0?0.02:L.group===1?0.1:L.slowHalf?0.06:0.16;L.x+=(G-L.x)*me,L.y+=(K-L.y)*me}if(L.x>ve)L.x=ve;if(L.x<-ve)L.x=-ve;if(L.y>ke)L.y=ke;if(L.y<-ke)L.y=-ke;let le=o+L.x,en=s+L.y;if(le<-2||le>l+2||en<-2||en>u+2)continue;t.fillRect(le,en,ap,ap)}}t.setTransform(i,0,0,i,0,0),t.globalAlpha=1,t.globalAlpha=1;for(let C=se;C<In;C++){let f=m[C];if(f.isExplorer)continue;if(qs&&de<=bs)continue;if(f.solve+=N/2100,f.solve>1)f.solve=0;let T=zi(f.group)*(f.slowHalf?0.62:1),R,$;if(!Jn){let Q=v[f.official],ce=Q?Q.x:E,je=Q?Q.y:_;R=ce+f.homeX*0.14+Math.sin(h*0.6*T+f.seed)*4,$=je+f.homeY*0.14+Math.cos(h*0.5*T+f.seed*1.3)*4}else{let Q=14+C*29%42,ce=f.seed*0.9+h*(0.5+C%5*0.08)*T;R=E+Math.cos(ce)*Q,$=_+Math.sin(ce)*Q*0.92;let je=f.group===0?0.06:f.group===1?1:2.2,Be=(f.group===0?2:f.group===1?3:6)*f.wobble*de;if(R+=Math.cos(h*je*3.1*T+f.seed)*Be+Math.sin(h*1.1*T+f.seed)*4,$+=Math.cos(h*0.9*T+f.seed)*3,Math.sin(h*0.9*T+f.seed*3.1)>0.965)R+=Math.cos(f.seed*2+h*2.2*T)*8*de,$+=Math.sin(f.seed*2+h*2.2*T)*8*de;if(ee>0.001){let{dispX:G,dispY:K}=f;if(f.group===0)G+=Math.sin(h*0.6*T+f.seed)*18,K+=Math.cos(h*0.5*T+f.seed)*18;else if(f.group===2){let le=G*be-K*_e,en=G*_e+K*be;G=le,K=en}else if(f.group===1){let le=m[C+1];if(le&&le.group===2)G=G*0.35+le.dispX*0.65,K=K*0.35+le.dispY*0.65}R=R*(1-ee)+G*ee,$=$*(1-ee)+K*ee}if(f.group===1&&C+1<In){let G=m[C+1];if(G){let K=f.seed*1.7+h*0.21*T,le=12+C*29%18;R=R*0.42+(G.x+Math.cos(K)*le)*0.58,$=$*0.42+(G.y+Math.sin(K)*le)*0.58}}if(X>0.001){let G=wn==="shape"?M:kr,K=wn==="shape"?W:W*0.85;if(G.length>0){let le=G[Math.floor((C-se)*G.length/(In-se))%G.length],en=oi(le,h),me=U+en.x*K,we=J+en.y*K;R=R*(1-X)+me*X,$=$*(1-X)+we*X}}}if(f.explore&&de>0.01){let Q=_i(f,h);R=Q.x+Math.sin(h*0.7+f.seed)*7,$=Q.y+Math.cos(h*0.6+f.seed*1.3)*7}if(f.explore)f.x+=(R-f.x)*0.014,f.y+=($-f.y)*0.014;else if(f.isSecondary){let Q=1-X;R+=Math.sin(h*(0.4+C%5*0.09)*T+f.seed)*6*Q,$+=Math.cos(h*(0.33+C%4*0.08)*T+f.seed*1.7)*6*Q,f.x+=(R-f.x)*(f.group===0?0.012:f.group===1?0.08:0.035),f.y+=($-f.y)*(f.group===0?0.012:f.group===1?0.08:0.035)}else if(f.group===2&&!f.slowHalf&&Jn)f.x=gr(R),f.y=gr($);else{let Q=f.group===0?0.012:f.group===1?Sn==="absorbed"?0.16:0.08:0.18;f.x+=(R-f.x)*Q+f.vx*de,f.y+=($-f.y)*Q+f.vy*de}if(f.vx*=0.88,f.vy*=0.88,f.x>ve)f.x=ve;if(f.x<-ve)f.x=-ve;if(f.y>ke)f.y=ke;if(f.y<-ke)f.y=-ke;let B=f.size;if(B<0.15)continue;let L=o+f.x,ze=s+f.y;if(L<-8||L>l+8||ze<-8||ze>u+8)continue;let He=rf(f.vx,f.vy,h,f.seed,f.group),Je=tf(h,f.seed,f.group);gp(t,i,L,ze,B,He,Je,f.group===2?Ml[f.official]:wr[f.official],f.isBaby,f.group===2&&!f.isBaby?nf(h,f.seed):null)}t.setTransform(i,0,0,i,0,0),t.globalAlpha=1,t.globalAlpha=1;for(let C=se;C<In;C++){let f=m[C];if(!f.isExplorer)continue;if(qs&&de<=bs)continue;let T=E+Math.cos(f.seed)*12,R=_+Math.sin(f.seed)*12,$=38,B=32,L=0.05+(Math.sin(f.seed)*0.5+0.5)*0.07,ze=E+Math.sin(h*L+f.seed)*$,He=_+(f.seed%7-3)/3*B*0.5,Je=T+(ze-T)*F+Math.sin(h*1.1+f.seed)*4*F+sf*0.05*F,Q=R+(He-R)*F+Math.cos(h*0.9+f.seed)*3*F+ff*0.05*F;if(ee>0.001){let K=f.dispX+Math.sin(h*0.5+f.seed)*20,le=f.dispY+Math.cos(h*0.4+f.seed)*20;Je=Je*(1-ee)+K*ee,Q=Q*(1-ee)+le*ee}if(X>0.001){let K=wn==="shape"?M:kr,le=wn==="shape"?W:W*0.85;if(K.length>0){let en=K[Math.floor((C-se)*K.length/(In-se))%K.length],me=oi(en,h);Je=Je*(1-X)+(U+me.x*le)*X,Q=Q*(1-X)+(J+me.y*le)*X}}if(f.x+=(Je-f.x)*0.028,f.y+=(Q-f.y)*0.028,F<0.001&&Math.sqrt((f.x-T)*(f.x-T)+(f.y-R)*(f.y-R))<0.6)continue;let ce=f.size*Math.max(F,0.001),je=o+f.x,Be=s+f.y;if(je<-8||je>l+8||Be<-8||Be>u+8)continue;let zn=rf(f.vx,f.vy,h,f.seed,f.group),G=tf(h,f.seed,f.group);t.globalAlpha=Math.min(1,F),gp(t,i,je,Be,ce,zn,G,f.group===2?Ml[f.official]:wr[f.official],f.isBaby,f.group===2&&!f.isBaby?nf(h,f.seed):null)}t.setTransform(i,0,0,i,0,0),t.globalAlpha=1;for(let C=0;C<se;C++){let f=m[C];if(f.solve+=N/2100,f.solve>1)f.solve=0;let T=f.x+Math.sin(h*1.4+f.seed)*1.2,R=f.y+Math.cos(h*1.2+f.seed)*1.2,$=f.size,B=o+T,L=s+R;if(B<-8||B>l+8||L<-8||L>u+8)continue;let ze=rf(v[C].vx,v[C].vy,h,f.seed,f.group),He=tf(h,f.seed,f.group);Um(t,i,B,L,$,ze,He,wr[C],f.isBaby,f.group===2&&!f.isBaby?nf(h,f.seed):null)}t.setTransform(i,0,0,i,0,0),t.globalAlpha=1,r=requestAnimationFrame(zf)};return r=requestAnimationFrame(zf),()=>{cancelAnimationFrame(r),window.removeEventListener("resize",Si),window.removeEventListener("pointermove",Ef),window.removeEventListener("touchmove",Dl),window.removeEventListener("touchstart",Dl)}},[]),As("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)",width:"100%",height:"100dvh",background:"transparent",overflow:"hidden"},children:[Qt("h1",{className:"sr-only",children:"Enxame"}),Qt("canvas",{ref:e,"aria-label":"Enxame de abelhas em canvas. As 13 oficiais em forma de abelha seguem o mouse. Grupo 1 e Grupo 3 em câmera lenta, Grupo 2 na velocidade da luz. Todas as unidades aparecem na tela. Com o cursor parado, a cada 10 segundos as abelhas aprendem algo novo e formam um desenho novo que nunca se repete, voltam a voar soltas como abelhas e formam o próximo desenho novo, em ciclo infinito; a LUCY escolhe o centro do desenho. Mova o cursor para voltar a seguir o mouse."})]})}Np.createRoot(document.getElementById("root")).render(Qt(Cp.default.StrictMode,{children:Qt(uf,{})}));
</script>
  <script data-metaai-external-links="1">(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){if(navigator.userActivation&&navigator.userActivation.isActive)parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html>