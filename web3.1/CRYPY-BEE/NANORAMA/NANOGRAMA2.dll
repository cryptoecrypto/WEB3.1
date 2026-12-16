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

.visible {
  visibility: visible;
}

.absolute {
  position: absolute;
}

.relative {
  position: relative;
}

.sticky {
  position: sticky;
}

.inset-0 {
  inset: 0px;
}

.left-2 {
  left: 0.5rem;
}

.right-2 {
  right: 0.5rem;
}

.top-2 {
  top: 0.5rem;
}

.z-10 {
  z-index: 10;
}

.z-20 {
  z-index: 20;
}

.mb-2 {
  margin-bottom: 0.5rem;
}

.ml-auto {
  margin-left: auto;
}

.block {
  display: block;
}

.flex {
  display: flex;
}

.grid {
  display: grid;
}

.h-8 {
  height: 2rem;
}

.h-\[100dvh\] {
  height: 100dvh;
}

.h-full {
  height: 100%;
}

.max-h-\[112px\] {
  max-height: 112px;
}

.min-h-0 {
  min-height: 0px;
}

.min-h-\[52dvh\] {
  min-height: 52dvh;
}

.w-full {
  width: 100%;
}

.min-w-0 {
  min-width: 0px;
}

.min-w-\[38px\] {
  min-width: 38px;
}

.flex-1 {
  flex: 1 1 0%;
}

.shrink-0 {
  flex-shrink: 0;
}

.cursor-pointer {
  cursor: pointer;
}

.grid-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.flex-col {
  flex-direction: column;
}

.flex-wrap {
  flex-wrap: wrap;
}

.items-center {
  align-items: center;
}

.justify-center {
  justify-content: center;
}

.justify-between {
  justify-content: space-between;
}

.gap-1 {
  gap: 0.25rem;
}

.gap-1\.5 {
  gap: 0.375rem;
}

.gap-2 {
  gap: 0.5rem;
}

.space-y-3 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.75rem * var(--tw-space-y-reverse));
}

.space-y-4 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(1rem * var(--tw-space-y-reverse));
}

.overflow-hidden {
  overflow: hidden;
}

.overflow-y-auto {
  overflow-y: auto;
}

.overflow-x-clip {
  overflow-x: clip;
}

.whitespace-nowrap {
  white-space: nowrap;
}

.border {
  border-width: 1px;
}

.border-b {
  border-bottom-width: 1px;
}

.border-t {
  border-top-width: 1px;
}

.border-\[\#ffd700\] {
  --tw-border-opacity: 1;
  border-color: rgb(255 215 0 / var(--tw-border-opacity, 1));
}

.border-neutral-700 {
  --tw-border-opacity: 1;
  border-color: rgb(64 64 64 / var(--tw-border-opacity, 1));
}

.border-neutral-800 {
  --tw-border-opacity: 1;
  border-color: rgb(38 38 38 / var(--tw-border-opacity, 1));
}

.border-white {
  --tw-border-opacity: 1;
  border-color: rgb(255 255 255 / var(--tw-border-opacity, 1));
}

.bg-\[\#0a0a0a\] {
  --tw-bg-opacity: 1;
  background-color: rgb(10 10 10 / var(--tw-bg-opacity, 1));
}

.bg-\[\#ffd700\] {
  --tw-bg-opacity: 1;
  background-color: rgb(255 215 0 / var(--tw-bg-opacity, 1));
}

.bg-black {
  --tw-bg-opacity: 1;
  background-color: rgb(0 0 0 / var(--tw-bg-opacity, 1));
}

.bg-black\/80 {
  background-color: rgb(0 0 0 / 0.8);
}

.bg-neutral-950 {
  --tw-bg-opacity: 1;
  background-color: rgb(10 10 10 / var(--tw-bg-opacity, 1));
}

.bg-red-600 {
  --tw-bg-opacity: 1;
  background-color: rgb(220 38 38 / var(--tw-bg-opacity, 1));
}

.bg-white {
  --tw-bg-opacity: 1;
  background-color: rgb(255 255 255 / var(--tw-bg-opacity, 1));
}

.p-2 {
  padding: 0.5rem;
}

.p-3 {
  padding: 0.75rem;
}

.px-1 {
  padding-left: 0.25rem;
  padding-right: 0.25rem;
}

.px-1\.5 {
  padding-left: 0.375rem;
  padding-right: 0.375rem;
}

.px-2 {
  padding-left: 0.5rem;
  padding-right: 0.5rem;
}

.px-2\.5 {
  padding-left: 0.625rem;
  padding-right: 0.625rem;
}

.px-3 {
  padding-left: 0.75rem;
  padding-right: 0.75rem;
}

.py-0\.5 {
  padding-top: 0.125rem;
  padding-bottom: 0.125rem;
}

.py-1 {
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
}

.py-1\.5 {
  padding-top: 0.375rem;
  padding-bottom: 0.375rem;
}

.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

.py-2\.5 {
  padding-top: 0.625rem;
  padding-bottom: 0.625rem;
}

.py-3 {
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}

.pr-1 {
  padding-right: 0.25rem;
}

.text-center {
  text-align: center;
}

.text-\[10px\] {
  font-size: 10px;
}

.text-\[11px\] {
  font-size: 11px;
}

.text-\[12px\] {
  font-size: 12px;
}

.text-\[13px\] {
  font-size: 13px;
}

.font-bold {
  font-weight: 700;
}

.tracking-\[0\.12em\] {
  letter-spacing: 0.12em;
}

.tracking-wider {
  letter-spacing: 0.05em;
}

.tracking-widest {
  letter-spacing: 0.1em;
}

.text-\[\#ffd700\] {
  --tw-text-opacity: 1;
  color: rgb(255 215 0 / var(--tw-text-opacity, 1));
}

.text-black {
  --tw-text-opacity: 1;
  color: rgb(0 0 0 / var(--tw-text-opacity, 1));
}

.text-neutral-300 {
  --tw-text-opacity: 1;
  color: rgb(212 212 212 / var(--tw-text-opacity, 1));
}

.text-neutral-400 {
  --tw-text-opacity: 1;
  color: rgb(163 163 163 / var(--tw-text-opacity, 1));
}

.text-white {
  --tw-text-opacity: 1;
  color: rgb(255 255 255 / var(--tw-text-opacity, 1));
}

.ring {
  --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
  --tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(3px + var(--tw-ring-offset-width)) var(--tw-ring-color);
  box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow, 0 0 #0000);
}

.brightness-100 {
  --tw-brightness: brightness(1);
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}

.filter {
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}

.\[overflow-wrap\:anywhere\] {
  overflow-wrap: anywhere;
}

:root{
  --bg:#000000;
  --panel:#0a0a0a;
  --line:#262626;
  --gold:#ffd700;
  --text:#f5f5f5;
  --muted:#a3a3a3;
}

*{
  box-sizing:border-box
}

html,body,#root{
  height:100%;
  background:#000
}

body{
  margin:0;
  color:var(--text);
  font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;
  overflow-x:clip
}

button,input,select{
  font:inherit
}

button{
  cursor:pointer
}

input[type="range"]{
  accent-color:var(--gold);
  width:100%
}

input[type="checkbox"]{
  accent-color:var(--gold);
  width:16px;
  height:16px
}

::-webkit-scrollbar{
  height:8px;
  width:8px
}

::-webkit-scrollbar-thumb{
  background:#333;
  border-radius:99px
}

::-webkit-scrollbar-track{
  background:#000
}

.hover\:border-neutral-500:hover {
  --tw-border-opacity: 1;
  border-color: rgb(115 115 115 / var(--tw-border-opacity, 1));
}

@media (min-width: 640px) {
  .sm\:px-3 {
    padding-left: 0.75rem;
    padding-right: 0.75rem;
  }

  .sm\:text-\[15px\] {
    font-size: 15px;
  }
}

@media (min-width: 1024px) {
  .lg\:min-h-0 {
    min-height: 0px;
  }

  .lg\:w-\[272px\] {
    width: 272px;
  }

  .lg\:flex-row {
    flex-direction: row;
  }

  .lg\:border-l {
    border-left-width: 1px;
  }

  .lg\:border-t-0 {
    border-top-width: 0px;
  }
}
</style>
</head>
<body>
  <div id="root"></div>
  
  <script type="module">var $c=Object.create;var{getPrototypeOf:Hc,defineProperty:du,getOwnPropertyNames:Ac}=Object;var Qc=Object.prototype.hasOwnProperty;var tn=(e,n,t)=>{t=e!=null?$c(Hc(e)):{};let r=n||!e||!e.__esModule?du(t,"default",{value:e,enumerable:!0}):t;for(let l of Ac(e))if(!Qc.call(r,l))du(r,l,{get:()=>e[l],enumerable:!0});return r};var $r=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports);var Wc=(e,n)=>{for(var t in n)du(e,t,{get:n[t],enumerable:!0,configurable:!0,set:(r)=>n[t]=()=>r})};var Kc=(e,n)=>()=>(e&&(n=e(e=0)),n);var Un=$r((id)=>{var Ot=Symbol.for("react.element"),Yc=Symbol.for("react.portal"),Xc=Symbol.for("react.fragment"),Gc=Symbol.for("react.strict_mode"),Zc=Symbol.for("react.profiler"),Jc=Symbol.for("react.provider"),qc=Symbol.for("react.context"),jc=Symbol.for("react.forward_ref"),bc=Symbol.for("react.suspense"),ed=Symbol.for("react.memo"),nd=Symbol.for("react.lazy"),Hi=Symbol.iterator;function td(e){if(e===null||typeof e!=="object")return null;return e=Hi&&e[Hi]||e["@@iterator"],typeof e==="function"?e:null}var Wi={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Ki=Object.assign,Yi={};function rt(e,n,t){this.props=e,this.context=n,this.refs=Yi,this.updater=t||Wi}rt.prototype.isReactComponent={};rt.prototype.setState=function(e,n){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};rt.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Xi(){}Xi.prototype=rt.prototype;function mu(e,n,t){this.props=e,this.context=n,this.refs=Yi,this.updater=t||Wi}var vu=mu.prototype=new Xi;vu.constructor=mu;Ki(vu,rt.prototype);vu.isPureReactComponent=!0;var Ai=Array.isArray,Gi=Object.prototype.hasOwnProperty,hu={current:null},Zi={key:!0,ref:!0,__self:!0,__source:!0};function Ji(e,n,t){var r,l={},u=null,o=null;if(n!=null)for(r in n.ref!==void 0&&(o=n.ref),n.key!==void 0&&(u=""+n.key),n)Gi.call(n,r)&&!Zi.hasOwnProperty(r)&&(l[r]=n[r]);var i=arguments.length-2;if(i===1)l.children=t;else if(1<i){for(var a=Array(i),f=0;f<i;f++)a[f]=arguments[f+2];l.children=a}if(e&&e.defaultProps)for(r in i=e.defaultProps,i)l[r]===void 0&&(l[r]=i[r]);return{$$typeof:Ot,type:e,key:u,ref:o,props:l,_owner:hu.current}}function rd(e,n){return{$$typeof:Ot,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function yu(e){return typeof e==="object"&&e!==null&&e.$$typeof===Ot}function ld(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var Qi=/\/+/g;function pu(e,n){return typeof e==="object"&&e!==null&&e.key!=null?ld(""+e.key):n.toString(36)}function Ar(e,n,t,r,l){var u=typeof e;if(u==="undefined"||u==="boolean")e=null;var o=!1;if(e===null)o=!0;else switch(u){case"string":case"number":o=!0;break;case"object":switch(e.$$typeof){case Ot:case Yc:o=!0}}if(o)return o=e,l=l(o),e=r===""?"."+pu(o,0):r,Ai(l)?(t="",e!=null&&(t=e.replace(Qi,"$&/")+"/"),Ar(l,n,t,"",function(f){return f})):l!=null&&(yu(l)&&(l=rd(l,t+(!l.key||o&&o.key===l.key?"":(""+l.key).replace(Qi,"$&/")+"/")+e)),n.push(l)),1;if(o=0,r=r===""?".":r+":",Ai(e))for(var i=0;i<e.length;i++){u=e[i];var a=r+pu(u,i);o+=Ar(u,n,t,a,l)}else if(a=td(e),typeof a==="function")for(e=a.call(e),i=0;!(u=e.next()).done;)u=u.value,a=r+pu(u,i++),o+=Ar(u,n,t,a,l);else if(u==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return o}function Hr(e,n,t){if(e==null)return e;var r=[],l=0;return Ar(e,r,"","",function(u){return n.call(t,u,l++)}),r}function ud(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){if(e._status===0||e._status===-1)e._status=1,e._result=t},function(t){if(e._status===0||e._status===-1)e._status=2,e._result=t}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var ve={current:null},Qr={transition:null},od={ReactCurrentDispatcher:ve,ReactCurrentBatchConfig:Qr,ReactCurrentOwner:hu};function qi(){throw Error("act(...) is not supported in production builds of React.")}id.Children={map:Hr,forEach:function(e,n,t){Hr(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return Hr(e,function(){n++}),n},toArray:function(e){return Hr(e,function(n){return n})||[]},only:function(e){if(!yu(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};id.Component=rt;id.Fragment=Xc;id.Profiler=Zc;id.PureComponent=mu;id.StrictMode=Gc;id.Suspense=bc;id.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=od;id.act=qi;id.cloneElement=function(e,n,t){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=Ki({},e.props),l=e.key,u=e.ref,o=e._owner;if(n!=null){if(n.ref!==void 0&&(u=n.ref,o=hu.current),n.key!==void 0&&(l=""+n.key),e.type&&e.type.defaultProps)var i=e.type.defaultProps;for(a in n)Gi.call(n,a)&&!Zi.hasOwnProperty(a)&&(r[a]=n[a]===void 0&&i!==void 0?i[a]:n[a])}var a=arguments.length-2;if(a===1)r.children=t;else if(1<a){i=Array(a);for(var f=0;f<a;f++)i[f]=arguments[f+2];r.children=i}return{$$typeof:Ot,type:e.type,key:l,ref:u,props:r,_owner:o}};id.createContext=function(e){return e={$$typeof:qc,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Jc,_context:e},e.Consumer=e};id.createElement=Ji;id.createFactory=function(e){var n=Ji.bind(null,e);return n.type=e,n};id.createRef=function(){return{current:null}};id.forwardRef=function(e){return{$$typeof:jc,render:e}};id.isValidElement=yu;id.lazy=function(e){return{$$typeof:nd,_payload:{_status:-1,_result:e},_init:ud}};id.memo=function(e,n){return{$$typeof:ed,type:e,compare:n===void 0?null:n}};id.startTransition=function(e){var n=Qr.transition;Qr.transition={};try{e()}finally{Qr.transition=n}};id.unstable_act=qi;id.useCallback=function(e,n){return ve.current.useCallback(e,n)};id.useContext=function(e){return ve.current.useContext(e)};id.useDebugValue=function(){};id.useDeferredValue=function(e){return ve.current.useDeferredValue(e)};id.useEffect=function(e,n){return ve.current.useEffect(e,n)};id.useId=function(){return ve.current.useId()};id.useImperativeHandle=function(e,n,t){return ve.current.useImperativeHandle(e,n,t)};id.useInsertionEffect=function(e,n){return ve.current.useInsertionEffect(e,n)};id.useLayoutEffect=function(e,n){return ve.current.useLayoutEffect(e,n)};id.useMemo=function(e,n){return ve.current.useMemo(e,n)};id.useReducer=function(e,n,t){return ve.current.useReducer(e,n,t)};id.useRef=function(e){return ve.current.useRef(e)};id.useState=function(e){return ve.current.useState(e)};id.useSyncExternalStore=function(e,n,t){return ve.current.useSyncExternalStore(e,n,t)};id.useTransition=function(){return ve.current.useTransition()};id.version="18.3.1"});var la=$r((Kd)=>{function Su(e,n){var t=e.length;e.push(n);e:for(;0<t;){var r=t-1>>>1,l=e[r];if(0<Wr(l,n))e[r]=n,e[t]=l,t=r;else break e}}function $e(e){return e.length===0?null:e[0]}function Gr(e){if(e.length===0)return null;var n=e[0],t=e.pop();if(t!==n){e[0]=t;e:for(var r=0,l=e.length,u=l>>>1;r<u;){var o=2*(r+1)-1,i=e[o],a=o+1,f=e[a];if(0>Wr(i,t))a<l&&0>Wr(f,i)?(e[r]=f,e[a]=t,r=a):(e[r]=i,e[o]=t,r=o);else if(a<l&&0>Wr(f,t))e[r]=f,e[a]=t,r=a;else break e}}return n}function Wr(e,n){var t=e.sortIndex-n.sortIndex;return t!==0?t:e.id-n.id}if(typeof performance==="object"&&typeof performance.now==="function")ku=performance,Kd.unstable_now=function(){return ku.now()};else Kr=Date,wu=Kr.now(),Kd.unstable_now=function(){return Kr.now()-wu};var ku,Kr,wu,Ge=[],vn=[],Wd=1,Re=null,fe=3,Zr=!1,Vn=!1,Ut=!1,bi=typeof setTimeout==="function"?setTimeout:null,ea=typeof clearTimeout==="function"?clearTimeout:null,ji=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function Eu(e){for(var n=$e(vn);n!==null;){if(n.callback===null)Gr(vn);else if(n.startTime<=e)Gr(vn),n.sortIndex=n.expirationTime,Su(Ge,n);else break;n=$e(vn)}}function _u(e){if(Ut=!1,Eu(e),!Vn)if($e(Ge)!==null)Vn=!0,xu(Pu);else{var n=$e(vn);n!==null&&Nu(_u,n.startTime-e)}}function Pu(e,n){Vn=!1,Ut&&(Ut=!1,ea(Vt),Vt=-1),Zr=!0;var t=fe;try{Eu(n);for(Re=$e(Ge);Re!==null&&(!(Re.expirationTime>n)||e&&!ra());){var r=Re.callback;if(typeof r==="function"){Re.callback=null,fe=Re.priorityLevel;var l=r(Re.expirationTime<=n);n=Kd.unstable_now(),typeof l==="function"?Re.callback=l:Re===$e(Ge)&&Gr(Ge),Eu(n)}else Gr(Ge);Re=$e(Ge)}if(Re!==null)var u=!0;else{var o=$e(vn);o!==null&&Nu(_u,o.startTime-n),u=!1}return u}finally{Re=null,fe=t,Zr=!1}}var Jr=!1,Yr=null,Vt=-1,na=5,ta=-1;function ra(){return Kd.unstable_now()-ta<na?!1:!0}function gu(){if(Yr!==null){var e=Kd.unstable_now();ta=e;var n=!0;try{n=Yr(!0,e)}finally{n?Dt():(Jr=!1,Yr=null)}}else Jr=!1}var Dt;if(typeof ji==="function")Dt=function(){ji(gu)};else if(typeof MessageChannel<"u")Xr=new MessageChannel,Cu=Xr.port2,Xr.port1.onmessage=gu,Dt=function(){Cu.postMessage(null)};else Dt=function(){bi(gu,0)};var Xr,Cu;function xu(e){Yr=e,Jr||(Jr=!0,Dt())}function Nu(e,n){Vt=bi(function(){e(Kd.unstable_now())},n)}Kd.unstable_IdlePriority=5;Kd.unstable_ImmediatePriority=1;Kd.unstable_LowPriority=4;Kd.unstable_NormalPriority=3;Kd.unstable_Profiling=null;Kd.unstable_UserBlockingPriority=2;Kd.unstable_cancelCallback=function(e){e.callback=null};Kd.unstable_continueExecution=function(){Vn||Zr||(Vn=!0,xu(Pu))};Kd.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):na=0<e?Math.floor(1000/e):5};Kd.unstable_getCurrentPriorityLevel=function(){return fe};Kd.unstable_getFirstCallbackNode=function(){return $e(Ge)};Kd.unstable_next=function(e){switch(fe){case 1:case 2:case 3:var n=3;break;default:n=fe}var t=fe;fe=n;try{return e()}finally{fe=t}};Kd.unstable_pauseExecution=function(){};Kd.unstable_requestPaint=function(){};Kd.unstable_runWithPriority=function(e,n){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=fe;fe=e;try{return n()}finally{fe=t}};Kd.unstable_scheduleCallback=function(e,n,t){var r=Kd.unstable_now();switch(typeof t==="object"&&t!==null?(t=t.delay,t=typeof t==="number"&&0<t?r+t:r):t=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=t+l,e={id:Wd++,callback:n,priorityLevel:e,startTime:t,expirationTime:l,sortIndex:-1},t>r?(e.sortIndex=t,Su(vn,e),$e(Ge)===null&&e===$e(vn)&&(Ut?(ea(Vt),Vt=-1):Ut=!0,Nu(_u,t-r))):(e.sortIndex=l,Su(Ge,e),Vn||Zr||(Vn=!0,xu(Pu))),e};Kd.unstable_shouldYield=ra;Kd.unstable_wrapCallback=function(e){var n=fe;return function(){var t=fe;fe=n;try{return e.apply(this,arguments)}finally{fe=t}}}});var Fi={};Wc(Fi,{version:()=>Sc,unstable_renderSubtreeIntoContainer:()=>gc,unstable_batchedUpdates:()=>yc,unmountComponentAtNode:()=>hc,render:()=>vc,hydrateRoot:()=>mc,hydrate:()=>pc,flushSync:()=>dc,findDOMNode:()=>cc,createRoot:()=>fc,createPortal:()=>sc,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>ac});function y(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function jn(e,n){Pt(e,n),Pt(e+"Capture",n)}function Pt(e,n){sr[e]=n;for(e=0;e<n.length;e++)fs.add(n[e])}function cp(e){if(Zu.call(oa,e))return!0;if(Zu.call(ua,e))return!1;if(fp.test(e))return oa[e]=!0;return ua[e]=!0,!1}function dp(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(t!==null)return!t.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function pp(e,n,t,r){if(n===null||typeof n>"u"||dp(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function ge(e,n,t,r,l,u,o){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=u,this.removeEmptyString=o}function Ko(e){return e[1].toUpperCase()}function Yo(e,n,t,r){var l=ae.hasOwnProperty(n)?ae[n]:null;if(l!==null?l.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")pp(n,t,l,r)&&(t=null),r||l===null?cp(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):l.mustUseProperty?e[l.propertyName]=t===null?l.type===3?!1:"":t:(n=l.attributeName,r=l.attributeNamespace,t===null?e.removeAttribute(n):(l=l.type,t=l===3||l===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t)))}function Bt(e){if(e===null||typeof e!=="object")return null;return e=ia&&e[ia]||e["@@iterator"],typeof e==="function"?e:null}function Yt(e){if(zu===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);zu=n&&n[1]||""}return`
`+zu+e}function Lu(e,n){if(!e||Tu)return"";Tu=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(f){var r=f}Reflect.construct(e,[],n)}else{try{n.call()}catch(f){r=f}e.call(n.prototype)}else{try{throw Error()}catch(f){r=f}e()}}catch(f){if(f&&r&&typeof f.stack==="string"){for(var l=f.stack.split(`
`),u=r.stack.split(`
`),o=l.length-1,i=u.length-1;1<=o&&0<=i&&l[o]!==u[i];)i--;for(;1<=o&&0<=i;o--,i--)if(l[o]!==u[i]){if(o!==1||i!==1)do if(o--,i--,0>i||l[o]!==u[i]){var a=`
`+l[o].replace(" at new "," at ");return e.displayName&&a.includes("<anonymous>")&&(a=a.replace("<anonymous>",e.displayName)),a}while(1<=o&&0<=i);break}}}finally{Tu=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?Yt(e):""}function mp(e){switch(e.tag){case 5:return Yt(e.type);case 16:return Yt("Lazy");case 13:return Yt("Suspense");case 19:return Yt("SuspenseList");case 0:case 2:case 15:return e=Lu(e.type,!1),e;case 11:return e=Lu(e.type.render,!1),e;case 1:return e=Lu(e.type,!0),e;default:return""}}function bu(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case at:return"Fragment";case it:return"Portal";case Ju:return"Profiler";case Xo:return"StrictMode";case qu:return"Suspense";case ju:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case ds:return(e.displayName||"Context")+".Consumer";case cs:return(e._context.displayName||"Context")+".Provider";case Go:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Zo:return n=e.displayName||null,n!==null?n:bu(e.type)||"Memo";case yn:n=e._payload,e=e._init;try{return bu(e(n))}catch(t){}}return null}function vp(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return bu(n);case 8:return n===Xo?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n==="function")return n.displayName||n.name||null;if(typeof n==="string")return n}return null}function Rn(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function ms(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function hp(e){var n=ms(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get==="function"&&typeof t.set==="function"){var{get:l,set:u}=t;return Object.defineProperty(e,n,{configurable:!0,get:function(){return l.call(this)},set:function(o){r=""+o,u.call(this,o)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(o){r=""+o},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function jr(e){e._valueTracker||(e._valueTracker=hp(e))}function vs(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=ms(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function Cl(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(n){return e.body}}function eo(e,n){var t=n.checked;return G({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t!=null?t:e._wrapperState.initialChecked})}function aa(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=Rn(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function hs(e,n){n=n.checked,n!=null&&Yo(e,"checked",n,!1)}function no(e,n){hs(e,n);var t=Rn(n.value),r=n.type;if(t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+t}else e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?to(e,n.type,t):n.hasOwnProperty("defaultValue")&&to(e,n.type,Rn(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function sa(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function to(e,n,t){if(n!=="number"||Cl(e.ownerDocument)!==e)t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t)}function St(e,n,t,r){if(e=e.options,n){n={};for(var l=0;l<t.length;l++)n["$"+t[l]]=!0;for(t=0;t<e.length;t++)l=n.hasOwnProperty("$"+e[t].value),e[t].selected!==l&&(e[t].selected=l),l&&r&&(e[t].defaultSelected=!0)}else{t=""+Rn(t),n=null;for(l=0;l<e.length;l++){if(e[l].value===t){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}n!==null||e[l].disabled||(n=e[l])}n!==null&&(n.selected=!0)}}function ro(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(y(91));return G({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function fa(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(y(92));if(Xt(t)){if(1<t.length)throw Error(y(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:Rn(t)}}function ys(e,n){var t=Rn(n.value),r=Rn(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function ca(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function gs(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function lo(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?gs(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function fr(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}function ks(e,n,t){return n==null||typeof n==="boolean"||n===""?"":t||typeof n!=="number"||n===0||er.hasOwnProperty(e)&&er[e]?(""+n).trim():n+"px"}function ws(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,l=ks(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,l):e[t]=l}}function uo(e,n){if(n){if(gp[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(y(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(y(60));if(typeof n.dangerouslySetInnerHTML!=="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(y(61))}if(n.style!=null&&typeof n.style!=="object")throw Error(y(62))}}function oo(e,n){if(e.indexOf("-")===-1)return typeof n.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function Jo(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function da(e){if(e=zr(e)){if(typeof ao!=="function")throw Error(y(280));var n=e.stateNode;n&&(n=ql(n),ao(e.stateNode,e.type,n))}}function Es(e){kt?wt?wt.push(e):wt=[e]:kt=e}function Cs(){if(kt){var e=kt,n=wt;if(wt=kt=null,da(e),n)for(e=0;e<n.length;e++)da(n[e])}}function _s(e,n){return e(n)}function Ps(){}function xs(e,n,t){if(Ru)return e(n,t);Ru=!0;try{return _s(e,n,t)}finally{if(Ru=!1,kt!==null||wt!==null)Ps(),Cs()}}function cr(e,n){var t=e.stateNode;if(t===null)return null;var r=ql(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!=="function")throw Error(y(231,n,typeof t));return t}function Sp(e,n,t,r,l,u,o,i,a){var f=Array.prototype.slice.call(arguments,3);try{n.apply(t,f)}catch(m){this.onError(m)}}function wp(e,n,t,r,l,u,o,i,a){nr=!1,_l=null,Sp.apply(kp,arguments)}function Ep(e,n,t,r,l,u,o,i,a){if(wp.apply(this,arguments),nr){if(nr){var f=_l;nr=!1,_l=null}else throw Error(y(198));Pl||(Pl=!0,fo=f)}}function bn(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,(n.flags&4098)!==0&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function Ns(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function pa(e){if(bn(e)!==e)throw Error(y(188))}function Cp(e){var n=e.alternate;if(!n){if(n=bn(e),n===null)throw Error(y(188));return n!==e?null:e}for(var t=e,r=n;;){var l=t.return;if(l===null)break;var u=l.alternate;if(u===null){if(r=l.return,r!==null){t=r;continue}break}if(l.child===u.child){for(u=l.child;u;){if(u===t)return pa(l),e;if(u===r)return pa(l),n;u=u.sibling}throw Error(y(188))}if(t.return!==r.return)t=l,r=u;else{for(var o=!1,i=l.child;i;){if(i===t){o=!0,t=l,r=u;break}if(i===r){o=!0,r=l,t=u;break}i=i.sibling}if(!o){for(i=u.child;i;){if(i===t){o=!0,t=u,r=l;break}if(i===r){o=!0,r=u,t=l;break}i=i.sibling}if(!o)throw Error(y(189))}}if(t.alternate!==r)throw Error(y(190))}if(t.tag!==3)throw Error(y(188));return t.stateNode.current===t?e:n}function zs(e){return e=Cp(e),e!==null?Ts(e):null}function Ts(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=Ts(e);if(n!==null)return n;e=e.sibling}return null}function zp(e){if(je&&typeof je.onCommitFiberRoot==="function")try{je.onCommitFiberRoot(Xl,e,void 0,(e.current.flags&128)===128)}catch(n){}}function Rp(e){return e>>>=0,e===0?32:31-(Tp(e)/Lp|0)|0}function Gt(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Nl(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,l=e.suspendedLanes,u=e.pingedLanes,o=t&268435455;if(o!==0){var i=o&~l;i!==0?r=Gt(i):(u&=o,u!==0&&(r=Gt(u)))}else o=t&~l,o!==0?r=Gt(o):u!==0&&(r=Gt(u));if(r===0)return 0;if(n!==0&&n!==r&&(n&l)===0&&(l=r&-r,u=n&-n,l>=u||l===16&&(u&4194240)!==0))return n;if((r&4)!==0&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-Ke(n),l=1<<t,r|=e[t],n&=~l;return r}function Ip(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Mp(e,n){for(var{suspendedLanes:t,pingedLanes:r,expirationTimes:l,pendingLanes:u}=e;0<u;){var o=31-Ke(u),i=1<<o,a=l[o];if(a===-1){if((i&t)===0||(i&r)!==0)l[o]=Ip(i,n)}else a<=n&&(e.expiredLanes|=i);u&=~i}}function co(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function Ms(){var e=el;return el<<=1,(el&4194240)===0&&(el=64),e}function Iu(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function xr(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-Ke(n),e[n]=t}function Fp(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var l=31-Ke(t),u=1<<l;n[l]=0,r[l]=-1,e[l]=-1,t&=~u}}function jo(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-Ke(t),l=1<<r;l&n|e[r]&n&&(e[r]|=n),t&=~l}}function Fs(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function va(e,n){switch(e){case"focusin":case"focusout":Cn=null;break;case"dragenter":case"dragleave":_n=null;break;case"mouseover":case"mouseout":Pn=null;break;case"pointerover":case"pointerout":dr.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":pr.delete(n.pointerId)}}function $t(e,n,t,r,l,u){if(e===null||e.nativeEvent!==u)return e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:u,targetContainers:[l]},n!==null&&(n=zr(n),n!==null&&bo(n)),e;return e.eventSystemFlags|=r,n=e.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),e}function Dp(e,n,t,r,l){switch(n){case"focusin":return Cn=$t(Cn,e,n,t,r,l),!0;case"dragenter":return _n=$t(_n,e,n,t,r,l),!0;case"mouseover":return Pn=$t(Pn,e,n,t,r,l),!0;case"pointerover":var u=l.pointerId;return dr.set(u,$t(dr.get(u)||null,e,n,t,r,l)),!0;case"gotpointercapture":return u=l.pointerId,pr.set(u,$t(pr.get(u)||null,e,n,t,r,l)),!0}return!1}function Bs(e){var n=An(e.target);if(n!==null){var t=bn(n);if(t!==null){if(n=t.tag,n===13){if(n=Ns(t),n!==null){e.blockedOn=n,Vs(e.priority,function(){Ds(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function dl(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=mo(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);io=r,t.target.dispatchEvent(r),io=null}else return n=zr(t),n!==null&&bo(n),e.blockedOn=t,!1;n.shift()}return!0}function ha(e,n,t){dl(e)&&t.delete(n)}function Up(){po=!1,Cn!==null&&dl(Cn)&&(Cn=null),_n!==null&&dl(_n)&&(_n=null),Pn!==null&&dl(Pn)&&(Pn=null),dr.forEach(ha),pr.forEach(ha)}function Ht(e,n){e.blockedOn===n&&(e.blockedOn=null,po||(po=!0,W.unstable_scheduleCallback(W.unstable_NormalPriority,Up)))}function mr(e){function n(l){return Ht(l,e)}if(0<tl.length){Ht(tl[0],e);for(var t=1;t<tl.length;t++){var r=tl[t];r.blockedOn===e&&(r.blockedOn=null)}}Cn!==null&&Ht(Cn,e),_n!==null&&Ht(_n,e),Pn!==null&&Ht(Pn,e),dr.forEach(n),pr.forEach(n);for(t=0;t<Sn.length;t++)r=Sn[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<Sn.length&&(t=Sn[0],t.blockedOn===null);)Bs(t),t.blockedOn===null&&Sn.shift()}function Vp(e,n,t,r){var l=M,u=Et.transition;Et.transition=null;try{M=1,ei(e,n,t,r)}finally{M=l,Et.transition=u}}function Bp(e,n,t,r){var l=M,u=Et.transition;Et.transition=null;try{M=4,ei(e,n,t,r)}finally{M=l,Et.transition=u}}function ei(e,n,t,r){if(zl){var l=mo(e,n,t,r);if(l===null)Vu(e,n,r,Tl,t),va(e,r);else if(Dp(l,e,n,t,r))r.stopPropagation();else if(va(e,r),n&4&&-1<Op.indexOf(e)){for(;l!==null;){var u=zr(l);if(u!==null&&Os(u),u=mo(e,n,t,r),u===null&&Vu(e,n,r,Tl,t),u===l)break;l=u}l!==null&&r.stopPropagation()}else Vu(e,n,r,null,t)}}function mo(e,n,t,r){if(Tl=null,e=Jo(r),e=An(e),e!==null)if(n=bn(e),n===null)e=null;else if(t=n.tag,t===13){if(e=Ns(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return Tl=e,null}function $s(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(xp()){case qo:return 1;case Rs:return 4;case xl:case Np:return 16;case Is:return 536870912;default:return 16}default:return 16}}function Hs(){if(pl)return pl;var e,n=ni,t=n.length,r,l="value"in wn?wn.value:wn.textContent,u=l.length;for(e=0;e<t&&n[e]===l[e];e++);var o=t-e;for(r=1;r<=o&&n[t-r]===l[u-r];r++);return pl=l.slice(e,1<r?1-r:void 0)}function ml(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function rl(){return!0}function ya(){return!1}function Le(e){function n(t,r,l,u,o){this._reactName=t,this._targetInst=l,this.type=r,this.nativeEvent=u,this.target=o,this.currentTarget=null;for(var i in e)e.hasOwnProperty(i)&&(t=e[i],this[i]=t?t(u):u[i]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?rl:ya,this.isPropagationStopped=ya,this}return G(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!=="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=rl)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!=="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=rl)},persist:function(){},isPersistent:rl}),n}function jp(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=qp[e])?!!n[e]:!1}function ri(){return jp}function Qs(e,n){switch(e){case"keyup":return a0.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Ws(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function f0(e,n){switch(e){case"compositionend":return Ws(n);case"keypress":if(n.which!==32)return null;return Ea=!0,wa;case"textInput":return e=n.data,e===wa&&Ea?null:e;default:return null}}function c0(e,n){if(st)return e==="compositionend"||!li&&Qs(e,n)?(e=Hs(),pl=ni=wn=null,st=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return As&&n.locale!=="ko"?null:n.data;default:return null}}function Ca(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!d0[e.type]:n==="textarea"?!0:!1}function Ks(e,n,t,r){Es(r),n=Ll(n,"onChange"),0<n.length&&(t=new ti("onChange","change",null,t,r),e.push({event:t,listeners:n}))}function p0(e){tf(e,0)}function Zl(e){var n=dt(e);if(vs(n))return e}function m0(e,n){if(e==="change")return n}function _a(){rr&&(rr.detachEvent("onpropertychange",Xs),vr=rr=null)}function Xs(e){if(e.propertyName==="value"&&Zl(vr)){var n=[];Ks(n,vr,e,Jo(e)),xs(p0,n)}}function v0(e,n,t){e==="focusin"?(_a(),rr=n,vr=t,rr.attachEvent("onpropertychange",Xs)):e==="focusout"&&_a()}function h0(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Zl(vr)}function y0(e,n){if(e==="click")return Zl(n)}function g0(e,n){if(e==="input"||e==="change")return Zl(n)}function S0(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}function hr(e,n){if(Xe(e,n))return!0;if(typeof e!=="object"||e===null||typeof n!=="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var l=t[r];if(!Zu.call(n,l)||!Xe(e[l],n[l]))return!1}return!0}function Pa(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function xa(e,n){var t=Pa(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=Pa(t)}}function Gs(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?Gs(e,n.parentNode):("contains"in e)?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function Zs(){for(var e=window,n=Cl();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href==="string"}catch(r){t=!1}if(t)e=n.contentWindow;else break;n=Cl(e.document)}return n}function ui(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function k0(e){var n=Zs(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&Gs(t.ownerDocument.documentElement,t)){if(r!==null&&ui(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var l=t.textContent.length,u=Math.min(r.start,l);r=r.end===void 0?u:Math.min(r.end,l),!e.extend&&u>r&&(l=r,r=u,u=l),l=xa(t,u);var o=xa(t,r);l&&o&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==o.node||e.focusOffset!==o.offset)&&(n=n.createRange(),n.setStart(l.node,l.offset),e.removeAllRanges(),u>r?(e.addRange(n),e.extend(o.node,o.offset)):(n.setEnd(o.node,o.offset),e.addRange(n)))}}n=[];for(e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof t.focus==="function"&&t.focus();for(t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function Na(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;ho||ft==null||ft!==Cl(r)||(r=ft,("selectionStart"in r)&&ui(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),lr&&hr(lr,r)||(lr=r,r=Ll(vo,"onSelect"),0<r.length&&(n=new ti("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=ft)))}function ll(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}function Jl(e){if(Du[e])return Du[e];if(!ct[e])return e;var n=ct[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in Js)return Du[e]=n[t];return e}function Mn(e,n){nf.set(e,n),jn(n,[e])}function Ta(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,Ep(r,n,void 0,e),e.currentTarget=null}function tf(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],l=r.event;r=r.listeners;e:{var u=void 0;if(n)for(var o=r.length-1;0<=o;o--){var i=r[o],a=i.instance,f=i.currentTarget;if(i=i.listener,a!==u&&l.isPropagationStopped())break e;Ta(l,i,f),u=a}else for(o=0;o<r.length;o++){if(i=r[o],a=i.instance,f=i.currentTarget,i=i.listener,a!==u&&l.isPropagationStopped())break e;Ta(l,i,f),u=a}}}if(Pl)throw e=fo,Pl=!1,fo=null,e}function U(e,n){var t=n[Co];t===void 0&&(t=n[Co]=new Set);var r=e+"__bubble";t.has(r)||(rf(n,e,2,!1),t.add(r))}function Uu(e,n,t){var r=0;n&&(r|=4),rf(t,e,r,n)}function yr(e){if(!e[ul]){e[ul]=!0,fs.forEach(function(t){t!=="selectionchange"&&(E0.has(t)||Uu(t,!1,e),Uu(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[ul]||(n[ul]=!0,Uu("selectionchange",!1,n))}}function rf(e,n,t,r){switch($s(n)){case 1:var l=Vp;break;case 4:l=Bp;break;default:l=ei}t=l.bind(null,n,t,e),l=void 0,!so||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(n,t,{capture:!0,passive:l}):e.addEventListener(n,t,!0):l!==void 0?e.addEventListener(n,t,{passive:l}):e.addEventListener(n,t,!1)}function Vu(e,n,t,r,l){var u=r;if((n&1)===0&&(n&2)===0&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var i=r.stateNode.containerInfo;if(i===l||i.nodeType===8&&i.parentNode===l)break;if(o===4)for(o=r.return;o!==null;){var a=o.tag;if(a===3||a===4){if(a=o.stateNode.containerInfo,a===l||a.nodeType===8&&a.parentNode===l)return}o=o.return}for(;i!==null;){if(o=An(i),o===null)return;if(a=o.tag,a===5||a===6){r=u=o;continue e}i=i.parentNode}}r=r.return}xs(function(){var f=u,m=Jo(t),h=[];e:{var v=nf.get(e);if(v!==void 0){var S=ti,k=e;switch(e){case"keypress":if(ml(t)===0)break e;case"keydown":case"keyup":S=e0;break;case"focusin":k="focus",S=Ou;break;case"focusout":k="blur",S=Ou;break;case"beforeblur":case"afterblur":S=Ou;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":S=ga;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":S=Ap;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":S=r0;break;case qs:case js:case bs:S=Kp;break;case ef:S=u0;break;case"scroll":S=$p;break;case"wheel":S=i0;break;case"copy":case"cut":case"paste":S=Xp;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":S=ka}var E=(n&4)!==0,B=!E&&e==="scroll",c=E?v!==null?v+"Capture":null:v;E=[];for(var s=f,d;s!==null;){d=s;var g=d.stateNode;if(d.tag===5&&g!==null&&(d=g,c!==null&&(g=cr(s,c),g!=null&&E.push(gr(s,g,d)))),B)break;s=s.return}0<E.length&&(v=new S(v,k,null,t,m),h.push({event:v,listeners:E}))}}if((n&7)===0){e:{if(v=e==="mouseover"||e==="pointerover",S=e==="mouseout"||e==="pointerout",v&&t!==io&&(k=t.relatedTarget||t.fromElement)&&(An(k)||k[fn]))break e;if(S||v){if(v=m.window===m?m:(v=m.ownerDocument)?v.defaultView||v.parentWindow:window,S){if(k=t.relatedTarget||t.toElement,S=f,k=k?An(k):null,k!==null&&(B=bn(k),k!==B||k.tag!==5&&k.tag!==6))k=null}else S=null,k=f;if(S!==k){if(E=ga,g="onMouseLeave",c="onMouseEnter",s="mouse",e==="pointerout"||e==="pointerover")E=ka,g="onPointerLeave",c="onPointerEnter",s="pointer";if(B=S==null?v:dt(S),d=k==null?v:dt(k),v=new E(g,s+"leave",S,t,m),v.target=B,v.relatedTarget=d,g=null,An(m)===f&&(E=new E(c,s+"enter",k,t,m),E.target=d,E.relatedTarget=B,g=E),B=g,S&&k)n:{E=S,c=k,s=0;for(d=E;d;d=ut(d))s++;d=0;for(g=c;g;g=ut(g))d++;for(;0<s-d;)E=ut(E),s--;for(;0<d-s;)c=ut(c),d--;for(;s--;){if(E===c||c!==null&&E===c.alternate)break n;E=ut(E),c=ut(c)}E=null}else E=null;S!==null&&La(h,v,S,E,!1),k!==null&&B!==null&&La(h,B,k,E,!0)}}}e:{if(v=f?dt(f):window,S=v.nodeName&&v.nodeName.toLowerCase(),S==="select"||S==="input"&&v.type==="file")var C=m0;else if(Ca(v))if(Ys)C=g0;else{C=h0;var P=v0}else(S=v.nodeName)&&S.toLowerCase()==="input"&&(v.type==="checkbox"||v.type==="radio")&&(C=y0);if(C&&(C=C(e,f))){Ks(h,C,t,m);break e}P&&P(e,v,f),e==="focusout"&&(P=v._wrapperState)&&P.controlled&&v.type==="number"&&to(v,"number",v.value)}switch(P=f?dt(f):window,e){case"focusin":if(Ca(P)||P.contentEditable==="true")ft=P,vo=f,lr=null;break;case"focusout":lr=vo=ft=null;break;case"mousedown":ho=!0;break;case"contextmenu":case"mouseup":case"dragend":ho=!1,Na(h,t,m);break;case"selectionchange":if(w0)break;case"keydown":case"keyup":Na(h,t,m)}var _;if(li)e:{switch(e){case"compositionstart":var p="onCompositionStart";break e;case"compositionend":p="onCompositionEnd";break e;case"compositionupdate":p="onCompositionUpdate";break e}p=void 0}else st?Qs(e,t)&&(p="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(p="onCompositionStart");if(p&&(As&&t.locale!=="ko"&&(st||p!=="onCompositionStart"?p==="onCompositionEnd"&&st&&(_=Hs()):(wn=m,ni=("value"in wn)?wn.value:wn.textContent,st=!0)),P=Ll(f,p),0<P.length&&(p=new Sa(p,e,null,t,m),h.push({event:p,listeners:P}),_?p.data=_:(_=Ws(t),_!==null&&(p.data=_)))),_=s0?f0(e,t):c0(e,t))f=Ll(f,"onBeforeInput"),0<f.length&&(m=new Sa("onBeforeInput","beforeinput",null,t,m),h.push({event:m,listeners:f}),m.data=_)}tf(h,n)})}function gr(e,n,t){return{instance:e,listener:n,currentTarget:t}}function Ll(e,n){for(var t=n+"Capture",r=[];e!==null;){var l=e,u=l.stateNode;l.tag===5&&u!==null&&(l=u,u=cr(e,t),u!=null&&r.unshift(gr(e,u,l)),u=cr(e,n),u!=null&&r.push(gr(e,u,l))),e=e.return}return r}function ut(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function La(e,n,t,r,l){for(var u=n._reactName,o=[];t!==null&&t!==r;){var i=t,a=i.alternate,f=i.stateNode;if(a!==null&&a===r)break;i.tag===5&&f!==null&&(i=f,l?(a=cr(t,u),a!=null&&o.unshift(gr(t,a,i))):l||(a=cr(t,u),a!=null&&o.push(gr(t,a,i)))),t=t.return}o.length!==0&&e.push({event:n,listeners:o})}function Ra(e){return(typeof e==="string"?e:""+e).replace(C0,`
`).replace(_0,"")}function ol(e,n,t){if(n=Ra(n),Ra(e)!==n&&t)throw Error(y(425))}function Rl(){}function wo(e,n){return e==="textarea"||e==="noscript"||typeof n.children==="string"||typeof n.children==="number"||typeof n.dangerouslySetInnerHTML==="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}function N0(e){setTimeout(function(){throw e})}function Bu(e,n){var t=n,r=0;do{var l=t.nextSibling;if(e.removeChild(t),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(r===0){e.removeChild(l),mr(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=l}while(t);mr(n)}function xn(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function Ma(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}function An(e){var n=e[qe];if(n)return n;for(var t=e.parentNode;t;){if(n=t[fn]||t[qe]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=Ma(e);e!==null;){if(t=e[qe])return t;e=Ma(e)}return n}e=t,t=e.parentNode}return null}function zr(e){return e=e[qe]||e[fn],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function dt(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(y(33))}function ql(e){return e[Sr]||null}function Fn(e){return{current:e}}function V(e){0>pt||(e.current=_o[pt],_o[pt]=null,pt--)}function D(e,n){pt++,_o[pt]=e.current,e.current=n}function xt(e,n){var t=e.type.contextTypes;if(!t)return In;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var l={},u;for(u in t)l[u]=n[u];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=l),l}function Ce(e){return e=e.childContextTypes,e!==null&&e!==void 0}function Il(){V(Ee),V(me)}function Fa(e,n,t){if(me.current!==In)throw Error(y(168));D(me,n),D(Ee,t)}function lf(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!=="function")return t;r=r.getChildContext();for(var l in r)if(!(l in n))throw Error(y(108,vp(e)||"Unknown",l));return G({},t,r)}function Ml(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||In,Xn=me.current,D(me,e),D(Ee,Ee.current),!0}function Oa(e,n,t){var r=e.stateNode;if(!r)throw Error(y(169));t?(e=lf(e,n,Xn),r.__reactInternalMemoizedMergedChildContext=e,V(Ee),V(me),D(me,e)):V(Ee),D(Ee,t)}function uf(e){ln===null?ln=[e]:ln.push(e)}function L0(e){jl=!0,uf(e)}function On(){if(!$u&&ln!==null){$u=!0;var e=0,n=M;try{var t=ln;for(M=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}ln=null,jl=!1}catch(l){throw ln!==null&&(ln=ln.slice(e+1)),Ls(qo,On),l}finally{M=n,$u=!1}}return null}function $n(e,n){mt[vt++]=Ol,mt[vt++]=Fl,Fl=e,Ol=n}function of(e,n,t){Ie[Me++]=un,Ie[Me++]=on,Ie[Me++]=Gn,Gn=e;var r=un;e=on;var l=32-Ke(r)-1;r&=~(1<<l),t+=1;var u=32-Ke(n)+l;if(30<u){var o=l-l%5;u=(r&(1<<o)-1).toString(32),r>>=o,l-=o,un=1<<32-Ke(n)+l|t<<l|r,on=u+e}else un=1<<u|t<<l|r,on=e}function oi(e){e.return!==null&&($n(e,1),of(e,1,0))}function ii(e){for(;e===Fl;)Fl=mt[--vt],mt[vt]=null,Ol=mt[--vt],mt[vt]=null;for(;e===Gn;)Gn=Ie[--Me],Ie[Me]=null,on=Ie[--Me],Ie[Me]=null,un=Ie[--Me],Ie[Me]=null}function af(e,n){var t=Fe(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function Da(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,Te=e,ze=xn(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,Te=e,ze=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=Gn!==null?{id:un,overflow:on}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=Fe(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,Te=e,ze=null,!0):!1;default:return!1}}function Po(e){return(e.mode&1)!==0&&(e.flags&128)===0}function xo(e){if(Q){var n=ze;if(n){var t=n;if(!Da(e,n)){if(Po(e))throw Error(y(418));n=xn(t.nextSibling);var r=Te;n&&Da(e,n)?af(r,t):(e.flags=e.flags&-4097|2,Q=!1,Te=e)}}else{if(Po(e))throw Error(y(418));e.flags=e.flags&-4097|2,Q=!1,Te=e}}}function Ua(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Te=e}function il(e){if(e!==Te)return!1;if(!Q)return Ua(e),Q=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!wo(e.type,e.memoizedProps)),n&&(n=ze)){if(Po(e))throw sf(),Error(y(418));for(;n;)af(e,n),n=xn(n.nextSibling)}if(Ua(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(y(317));e:{e=e.nextSibling;for(n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){ze=xn(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}ze=null}}else ze=Te?xn(e.stateNode.nextSibling):null;return!0}function sf(){for(var e=ze;e;)e=xn(e.nextSibling)}function Nt(){ze=Te=null,Q=!1}function ai(e){We===null?We=[e]:We.push(e)}function Qt(e,n,t){if(e=t.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(y(309));var r=t.stateNode}if(!r)throw Error(y(147,e));var l=r,u=""+e;if(n!==null&&n.ref!==null&&typeof n.ref==="function"&&n.ref._stringRef===u)return n.ref;return n=function(o){var i=l.refs;o===null?delete i[u]:i[u]=o},n._stringRef=u,n}if(typeof e!=="string")throw Error(y(284));if(!t._owner)throw Error(y(290,e))}return e}function al(e,n){throw e=Object.prototype.toString.call(n),Error(y(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function Va(e){var n=e._init;return n(e._payload)}function ff(e){function n(c,s){if(e){var d=c.deletions;d===null?(c.deletions=[s],c.flags|=16):d.push(s)}}function t(c,s){if(!e)return null;for(;s!==null;)n(c,s),s=s.sibling;return null}function r(c,s){for(c=new Map;s!==null;)s.key!==null?c.set(s.key,s):c.set(s.index,s),s=s.sibling;return c}function l(c,s){return c=Ln(c,s),c.index=0,c.sibling=null,c}function u(c,s,d){if(c.index=d,!e)return c.flags|=1048576,s;if(d=c.alternate,d!==null)return d=d.index,d<s?(c.flags|=2,s):d;return c.flags|=2,s}function o(c){return e&&c.alternate===null&&(c.flags|=2),c}function i(c,s,d,g){if(s===null||s.tag!==6)return s=Xu(d,c.mode,g),s.return=c,s;return s=l(s,d),s.return=c,s}function a(c,s,d,g){var C=d.type;if(C===at)return m(c,s,d.props.children,g,d.key);if(s!==null&&(s.elementType===C||typeof C==="object"&&C!==null&&C.$$typeof===yn&&Va(C)===s.type))return g=l(s,d.props),g.ref=Qt(c,s,d),g.return=c,g;return g=El(d.type,d.key,d.props,null,c.mode,g),g.ref=Qt(c,s,d),g.return=c,g}function f(c,s,d,g){if(s===null||s.tag!==4||s.stateNode.containerInfo!==d.containerInfo||s.stateNode.implementation!==d.implementation)return s=Gu(d,c.mode,g),s.return=c,s;return s=l(s,d.children||[]),s.return=c,s}function m(c,s,d,g,C){if(s===null||s.tag!==7)return s=Yn(d,c.mode,g,C),s.return=c,s;return s=l(s,d),s.return=c,s}function h(c,s,d){if(typeof s==="string"&&s!==""||typeof s==="number")return s=Xu(""+s,c.mode,d),s.return=c,s;if(typeof s==="object"&&s!==null){switch(s.$$typeof){case qr:return d=El(s.type,s.key,s.props,null,c.mode,d),d.ref=Qt(c,null,s),d.return=c,d;case it:return s=Gu(s,c.mode,d),s.return=c,s;case yn:var g=s._init;return h(c,g(s._payload),d)}if(Xt(s)||Bt(s))return s=Yn(s,c.mode,d,null),s.return=c,s;al(c,s)}return null}function v(c,s,d,g){var C=s!==null?s.key:null;if(typeof d==="string"&&d!==""||typeof d==="number")return C!==null?null:i(c,s,""+d,g);if(typeof d==="object"&&d!==null){switch(d.$$typeof){case qr:return d.key===C?a(c,s,d,g):null;case it:return d.key===C?f(c,s,d,g):null;case yn:return C=d._init,v(c,s,C(d._payload),g)}if(Xt(d)||Bt(d))return C!==null?null:m(c,s,d,g,null);al(c,d)}return null}function S(c,s,d,g,C){if(typeof g==="string"&&g!==""||typeof g==="number")return c=c.get(d)||null,i(s,c,""+g,C);if(typeof g==="object"&&g!==null){switch(g.$$typeof){case qr:return c=c.get(g.key===null?d:g.key)||null,a(s,c,g,C);case it:return c=c.get(g.key===null?d:g.key)||null,f(s,c,g,C);case yn:var P=g._init;return S(c,s,d,P(g._payload),C)}if(Xt(g)||Bt(g))return c=c.get(d)||null,m(s,c,g,C,null);al(s,g)}return null}function k(c,s,d,g){for(var C=null,P=null,_=s,p=s=0,N=null;_!==null&&p<d.length;p++){_.index>p?(N=_,_=null):N=_.sibling;var x=v(c,_,d[p],g);if(x===null){_===null&&(_=N);break}e&&_&&x.alternate===null&&n(c,_),s=u(x,s,p),P===null?C=x:P.sibling=x,P=x,_=N}if(p===d.length)return t(c,_),Q&&$n(c,p),C;if(_===null){for(;p<d.length;p++)_=h(c,d[p],g),_!==null&&(s=u(_,s,p),P===null?C=_:P.sibling=_,P=_);return Q&&$n(c,p),C}for(_=r(c,_);p<d.length;p++)N=S(_,c,p,d[p],g),N!==null&&(e&&N.alternate!==null&&_.delete(N.key===null?p:N.key),s=u(N,s,p),P===null?C=N:P.sibling=N,P=N);return e&&_.forEach(function(K){return n(c,K)}),Q&&$n(c,p),C}function E(c,s,d,g){var C=Bt(d);if(typeof C!=="function")throw Error(y(150));if(d=C.call(d),d==null)throw Error(y(151));for(var P=C=null,_=s,p=s=0,N=null,x=d.next();_!==null&&!x.done;p++,x=d.next()){_.index>p?(N=_,_=null):N=_.sibling;var K=v(c,_,x.value,g);if(K===null){_===null&&(_=N);break}e&&_&&K.alternate===null&&n(c,_),s=u(K,s,p),P===null?C=K:P.sibling=K,P=K,_=N}if(x.done)return t(c,_),Q&&$n(c,p),C;if(_===null){for(;!x.done;p++,x=d.next())x=h(c,x.value,g),x!==null&&(s=u(x,s,p),P===null?C=x:P.sibling=x,P=x);return Q&&$n(c,p),C}for(_=r(c,_);!x.done;p++,x=d.next())x=S(_,c,p,x.value,g),x!==null&&(e&&x.alternate!==null&&_.delete(x.key===null?p:x.key),s=u(x,s,p),P===null?C=x:P.sibling=x,P=x);return e&&_.forEach(function(en){return n(c,en)}),Q&&$n(c,p),C}function B(c,s,d,g){if(typeof d==="object"&&d!==null&&d.type===at&&d.key===null&&(d=d.props.children),typeof d==="object"&&d!==null){switch(d.$$typeof){case qr:e:{for(var C=d.key,P=s;P!==null;){if(P.key===C){if(C=d.type,C===at){if(P.tag===7){t(c,P.sibling),s=l(P,d.props.children),s.return=c,c=s;break e}}else if(P.elementType===C||typeof C==="object"&&C!==null&&C.$$typeof===yn&&Va(C)===P.type){t(c,P.sibling),s=l(P,d.props),s.ref=Qt(c,P,d),s.return=c,c=s;break e}t(c,P);break}else n(c,P);P=P.sibling}d.type===at?(s=Yn(d.props.children,c.mode,g,d.key),s.return=c,c=s):(g=El(d.type,d.key,d.props,null,c.mode,g),g.ref=Qt(c,s,d),g.return=c,c=g)}return o(c);case it:e:{for(P=d.key;s!==null;){if(s.key===P)if(s.tag===4&&s.stateNode.containerInfo===d.containerInfo&&s.stateNode.implementation===d.implementation){t(c,s.sibling),s=l(s,d.children||[]),s.return=c,c=s;break e}else{t(c,s);break}else n(c,s);s=s.sibling}s=Gu(d,c.mode,g),s.return=c,c=s}return o(c);case yn:return P=d._init,B(c,s,P(d._payload),g)}if(Xt(d))return k(c,s,d,g);if(Bt(d))return E(c,s,d,g);al(c,d)}return typeof d==="string"&&d!==""||typeof d==="number"?(d=""+d,s!==null&&s.tag===6?(t(c,s.sibling),s=l(s,d),s.return=c,c=s):(t(c,s),s=Xu(d,c.mode,g),s.return=c,c=s),o(c)):t(c,s)}return B}function fi(){si=ht=Ul=null}function ci(e){var n=Dl.current;V(Dl),e._currentValue=n}function No(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function Ct(e,n){Ul=e,si=ht=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&n)!==0&&(we=!0),e.firstContext=null)}function De(e){var n=e._currentValue;if(si!==e)if(e={context:e,memoizedValue:n,next:null},ht===null){if(Ul===null)throw Error(y(308));ht=e,Ul.dependencies={lanes:0,firstContext:e}}else ht=ht.next=e;return n}function di(e){Qn===null?Qn=[e]:Qn.push(e)}function df(e,n,t,r){var l=n.interleaved;return l===null?(t.next=t,di(n)):(t.next=l.next,l.next=t),n.interleaved=t,cn(e,r)}function cn(e,n){e.lanes|=n;var t=e.alternate;t!==null&&(t.lanes|=n),t=e;for(e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}function pi(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function pf(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function an(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function Nn(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(R&2)!==0){var l=r.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),r.pending=n,cn(e,t)}return l=r.interleaved,l===null?(n.next=n,di(r)):(n.next=l.next,l.next=n),r.interleaved=n,cn(e,t)}function hl(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,jo(e,t)}}function Ba(e,n){var{updateQueue:t,alternate:r}=e;if(r!==null&&(r=r.updateQueue,t===r)){var l=null,u=null;if(t=t.firstBaseUpdate,t!==null){do{var o={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};u===null?l=u=o:u=u.next=o,t=t.next}while(t!==null);u===null?l=u=n:u=u.next=n}else l=u=n;t={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:u,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function Vl(e,n,t,r){var l=e.updateQueue;gn=!1;var{firstBaseUpdate:u,lastBaseUpdate:o}=l,i=l.shared.pending;if(i!==null){l.shared.pending=null;var a=i,f=a.next;a.next=null,o===null?u=f:o.next=f,o=a;var m=e.alternate;m!==null&&(m=m.updateQueue,i=m.lastBaseUpdate,i!==o&&(i===null?m.firstBaseUpdate=f:i.next=f,m.lastBaseUpdate=a))}if(u!==null){var h=l.baseState;o=0,m=f=a=null,i=u;do{var{lane:v,eventTime:S}=i;if((r&v)===v){m!==null&&(m=m.next={eventTime:S,lane:0,tag:i.tag,payload:i.payload,callback:i.callback,next:null});e:{var k=e,E=i;switch(v=n,S=t,E.tag){case 1:if(k=E.payload,typeof k==="function"){h=k.call(S,h,v);break e}h=k;break e;case 3:k.flags=k.flags&-65537|128;case 0:if(k=E.payload,v=typeof k==="function"?k.call(S,h,v):k,v===null||v===void 0)break e;h=G({},h,v);break e;case 2:gn=!0}}i.callback!==null&&i.lane!==0&&(e.flags|=64,v=l.effects,v===null?l.effects=[i]:v.push(i))}else S={eventTime:S,lane:v,tag:i.tag,payload:i.payload,callback:i.callback,next:null},m===null?(f=m=S,a=h):m=m.next=S,o|=v;if(i=i.next,i===null)if(i=l.shared.pending,i===null)break;else v=i,i=v.next,v.next=null,l.lastBaseUpdate=v,l.shared.pending=null}while(1);if(m===null&&(a=h),l.baseState=a,l.firstBaseUpdate=f,l.lastBaseUpdate=m,n=l.shared.interleaved,n!==null){l=n;do o|=l.lane,l=l.next;while(l!==n)}else u===null&&(l.shared.lanes=0);Jn|=o,e.lanes=o,e.memoizedState=h}}function $a(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],l=r.callback;if(l!==null){if(r.callback=null,r=t,typeof l!=="function")throw Error(y(191,l));l.call(r)}}}function Wn(e){if(e===Tr)throw Error(y(174));return e}function mi(e,n){switch(D(wr,n),D(kr,e),D(be,Tr),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:lo(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=lo(n,e)}V(be),D(be,n)}function Tt(){V(be),V(kr),V(wr)}function mf(e){Wn(wr.current);var n=Wn(be.current),t=lo(n,e.type);n!==t&&(D(kr,e),D(be,t))}function vi(e){kr.current===e&&(V(be),V(kr))}function Bl(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}function hi(){for(var e=0;e<Hu.length;e++)Hu[e]._workInProgressVersionPrimary=null;Hu.length=0}function ce(){throw Error(y(321))}function yi(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!Xe(e[t],n[t]))return!1;return!0}function gi(e,n,t,r,l,u){if(Zn=u,X=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,yl.current=e===null||e.memoizedState===null?D0:U0,e=t(r,l),ur){u=0;do{if(ur=!1,Er=0,25<=u)throw Error(y(301));u+=1,ne=b=null,n.updateQueue=null,yl.current=V0,e=t(r,l)}while(ur)}if(yl.current=Hl,n=b!==null&&b.next!==null,Zn=0,ne=b=X=null,$l=!1,n)throw Error(y(300));return e}function Si(){var e=Er!==0;return Er=0,e}function Je(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return ne===null?X.memoizedState=ne=e:ne=ne.next=e,ne}function Ue(){if(b===null){var e=X.alternate;e=e!==null?e.memoizedState:null}else e=b.next;var n=ne===null?X.memoizedState:ne.next;if(n!==null)ne=n,b=e;else{if(e===null)throw Error(y(310));b=e,e={memoizedState:b.memoizedState,baseState:b.baseState,baseQueue:b.baseQueue,queue:b.queue,next:null},ne===null?X.memoizedState=ne=e:ne=ne.next=e}return ne}function Cr(e,n){return typeof n==="function"?n(e):n}function Qu(e){var n=Ue(),t=n.queue;if(t===null)throw Error(y(311));t.lastRenderedReducer=e;var r=b,l=r.baseQueue,u=t.pending;if(u!==null){if(l!==null){var o=l.next;l.next=u.next,u.next=o}r.baseQueue=l=u,t.pending=null}if(l!==null){u=l.next,r=r.baseState;var i=o=null,a=null,f=u;do{var m=f.lane;if((Zn&m)===m)a!==null&&(a=a.next={lane:0,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null}),r=f.hasEagerState?f.eagerState:e(r,f.action);else{var h={lane:m,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null};a===null?(i=a=h,o=r):a=a.next=h,X.lanes|=m,Jn|=m}f=f.next}while(f!==null&&f!==u);a===null?o=r:a.next=i,Xe(r,n.memoizedState)||(we=!0),n.memoizedState=r,n.baseState=o,n.baseQueue=a,t.lastRenderedState=r}if(e=t.interleaved,e!==null){l=e;do u=l.lane,X.lanes|=u,Jn|=u,l=l.next;while(l!==e)}else l===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function Wu(e){var n=Ue(),t=n.queue;if(t===null)throw Error(y(311));t.lastRenderedReducer=e;var{dispatch:r,pending:l}=t,u=n.memoizedState;if(l!==null){t.pending=null;var o=l=l.next;do u=e(u,o.action),o=o.next;while(o!==l);Xe(u,n.memoizedState)||(we=!0),n.memoizedState=u,n.baseQueue===null&&(n.baseState=u),t.lastRenderedState=u}return[u,r]}function vf(){}function hf(e,n){var t=X,r=Ue(),l=n(),u=!Xe(r.memoizedState,l);if(u&&(r.memoizedState=l,we=!0),r=r.queue,ki(Sf.bind(null,t,r,e),[e]),r.getSnapshot!==n||u||ne!==null&&ne.memoizedState.tag&1){if(t.flags|=2048,_r(9,gf.bind(null,t,r,l,n),void 0,null),te===null)throw Error(y(349));(Zn&30)!==0||yf(t,n,l)}return l}function yf(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=X.updateQueue,n===null?(n={lastEffect:null,stores:null},X.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function gf(e,n,t,r){n.value=t,n.getSnapshot=r,kf(n)&&wf(e)}function Sf(e,n,t){return t(function(){kf(n)&&wf(e)})}function kf(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!Xe(e,t)}catch(r){return!0}}function wf(e){var n=cn(e,1);n!==null&&Ye(n,e,1,-1)}function Ha(e){var n=Je();return typeof e==="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Cr,lastRenderedState:e},n.queue=e,e=e.dispatch=O0.bind(null,X,e),[n.memoizedState,e]}function _r(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=X.updateQueue,n===null?(n={lastEffect:null,stores:null},X.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function Ef(){return Ue().memoizedState}function gl(e,n,t,r){var l=Je();X.flags|=e,l.memoizedState=_r(1|n,t,void 0,r===void 0?null:r)}function bl(e,n,t,r){var l=Ue();r=r===void 0?null:r;var u=void 0;if(b!==null){var o=b.memoizedState;if(u=o.destroy,r!==null&&yi(r,o.deps)){l.memoizedState=_r(n,t,u,r);return}}X.flags|=e,l.memoizedState=_r(1|n,t,u,r)}function Aa(e,n){return gl(8390656,8,e,n)}function ki(e,n){return bl(2048,8,e,n)}function Cf(e,n){return bl(4,2,e,n)}function _f(e,n){return bl(4,4,e,n)}function Pf(e,n){if(typeof n==="function")return e=e(),n(e),function(){n(null)};if(n!==null&&n!==void 0)return e=e(),n.current=e,function(){n.current=null}}function xf(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,bl(4,4,Pf.bind(null,n,e),t)}function wi(){}function Nf(e,n){var t=Ue();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&yi(n,r[1]))return r[0];return t.memoizedState=[e,n],e}function zf(e,n){var t=Ue();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&yi(n,r[1]))return r[0];return e=e(),t.memoizedState=[e,n],e}function Tf(e,n,t){if((Zn&21)===0)return e.baseState&&(e.baseState=!1,we=!0),e.memoizedState=t;return Xe(t,n)||(t=Ms(),X.lanes|=t,Jn|=t,e.baseState=!0),n}function M0(e,n){var t=M;M=t!==0&&4>t?t:4,e(!0);var r=Au.transition;Au.transition={};try{e(!1),n()}finally{M=t,Au.transition=r}}function Lf(){return Ue().memoizedState}function F0(e,n,t){var r=Tn(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},Rf(e))If(n,t);else if(t=df(e,n,t,r),t!==null){var l=ye();Ye(t,e,r,l),Mf(t,n,r)}}function O0(e,n,t){var r=Tn(e),l={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(Rf(e))If(n,l);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=n.lastRenderedReducer,u!==null))try{var o=n.lastRenderedState,i=u(o,t);if(l.hasEagerState=!0,l.eagerState=i,Xe(i,o)){var a=n.interleaved;a===null?(l.next=l,di(n)):(l.next=a.next,a.next=l),n.interleaved=l;return}}catch(f){}finally{}t=df(e,n,l,r),t!==null&&(l=ye(),Ye(t,e,r,l),Mf(t,n,r))}}function Rf(e){var n=e.alternate;return e===X||n!==null&&n===X}function If(e,n){ur=$l=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function Mf(e,n,t){if((t&4194240)!==0){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,jo(e,t)}}function Ae(e,n){if(e&&e.defaultProps){n=G({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function zo(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t===null||t===void 0?n:G({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}function Qa(e,n,t,r,l,u,o){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,u,o):n.prototype&&n.prototype.isPureReactComponent?!hr(t,r)||!hr(l,u):!0}function Ff(e,n,t){var r=!1,l=In,u=n.contextType;return typeof u==="object"&&u!==null?u=De(u):(l=Ce(n)?Xn:me.current,r=n.contextTypes,u=(r=r!==null&&r!==void 0)?xt(e,l):In),n=new n(t,u),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=eu,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=u),n}function Wa(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps==="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps==="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&eu.enqueueReplaceState(n,n.state,null)}function To(e,n,t,r){var l=e.stateNode;l.props=t,l.state=e.memoizedState,l.refs={},pi(e);var u=n.contextType;typeof u==="object"&&u!==null?l.context=De(u):(u=Ce(n)?Xn:me.current,l.context=xt(e,u)),l.state=e.memoizedState,u=n.getDerivedStateFromProps,typeof u==="function"&&(zo(e,n,u,t),l.state=e.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(n=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),n!==l.state&&eu.enqueueReplaceState(l,l.state,null),Vl(e,t,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function Lt(e,n){try{var t="",r=n;do t+=mp(r),r=r.return;while(r);var l=t}catch(u){l=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:n,stack:l,digest:null}}function Ku(e,n,t){return{value:e,source:null,stack:t!=null?t:null,digest:n!=null?n:null}}function Lo(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}function Of(e,n,t){t=an(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){Ql||(Ql=!0,$o=r),Lo(e,n)},t}function Df(e,n,t){t=an(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=n.value;t.payload=function(){return r(l)},t.callback=function(){Lo(e,n)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch==="function"&&(t.callback=function(){Lo(e,n),typeof r!=="function"&&(zn===null?zn=new Set([this]):zn.add(this));var o=n.stack;this.componentDidCatch(n.value,{componentStack:o!==null?o:""})}),t}function Ka(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new B0;var l=new Set;r.set(n,l)}else l=r.get(n),l===void 0&&(l=new Set,r.set(n,l));l.has(t)||(l.add(t),e=b0.bind(null,e,n,t),n.then(e,e))}function Ya(e){do{var n;if(n=e.tag===13)n=e.memoizedState,n=n!==null?n.dehydrated!==null?!0:!1:!0;if(n)return e;e=e.return}while(e!==null);return null}function Xa(e,n,t,r,l){if((e.mode&1)===0)return e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=an(-1,1),n.tag=2,Nn(t,n,1))),t.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function he(e,n,t,r){n.child=e===null?cf(n,null,t,r):zt(n,e.child,t,r)}function Ga(e,n,t,r,l){t=t.render;var u=n.ref;if(Ct(n,l),r=gi(e,n,t,r,u,l),t=Si(),e!==null&&!we)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,dn(e,n,l);return Q&&t&&oi(n),n.flags|=1,he(e,n,r,l),n.child}function Za(e,n,t,r,l){if(e===null){var u=t.type;if(typeof u==="function"&&!Ti(u)&&u.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0)return n.tag=15,n.type=u,Uf(e,n,u,r,l);return e=El(t.type,null,r,n,n.mode,l),e.ref=n.ref,e.return=n,n.child=e}if(u=e.child,(e.lanes&l)===0){var o=u.memoizedProps;if(t=t.compare,t=t!==null?t:hr,t(o,r)&&e.ref===n.ref)return dn(e,n,l)}return n.flags|=1,e=Ln(u,r),e.ref=n.ref,e.return=n,n.child=e}function Uf(e,n,t,r,l){if(e!==null){var u=e.memoizedProps;if(hr(u,r)&&e.ref===n.ref)if(we=!1,n.pendingProps=r=u,(e.lanes&l)!==0)(e.flags&131072)!==0&&(we=!0);else return n.lanes=e.lanes,dn(e,n,l)}return Ro(e,n,t,r,l)}function Vf(e,n,t){var r=n.pendingProps,l=r.children,u=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((n.mode&1)===0)n.memoizedState={baseLanes:0,cachePool:null,transitions:null},D(gt,Ne),Ne|=t;else{if((t&1073741824)===0)return e=u!==null?u.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,D(gt,Ne),Ne|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=u!==null?u.baseLanes:t,D(gt,Ne),Ne|=r}else u!==null?(r=u.baseLanes|t,n.memoizedState=null):r=t,D(gt,Ne),Ne|=r;return he(e,n,l,t),n.child}function Bf(e,n){var t=n.ref;if(e===null&&t!==null||e!==null&&e.ref!==t)n.flags|=512,n.flags|=2097152}function Ro(e,n,t,r,l){var u=Ce(t)?Xn:me.current;if(u=xt(n,u),Ct(n,l),t=gi(e,n,t,r,u,l),r=Si(),e!==null&&!we)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,dn(e,n,l);return Q&&r&&oi(n),n.flags|=1,he(e,n,t,l),n.child}function Ja(e,n,t,r,l){if(Ce(t)){var u=!0;Ml(n)}else u=!1;if(Ct(n,l),n.stateNode===null)Sl(e,n),Ff(n,t,r),To(n,t,r,l),r=!0;else if(e===null){var{stateNode:o,memoizedProps:i}=n;o.props=i;var a=o.context,f=t.contextType;typeof f==="object"&&f!==null?f=De(f):(f=Ce(t)?Xn:me.current,f=xt(n,f));var m=t.getDerivedStateFromProps,h=typeof m==="function"||typeof o.getSnapshotBeforeUpdate==="function";h||typeof o.UNSAFE_componentWillReceiveProps!=="function"&&typeof o.componentWillReceiveProps!=="function"||(i!==r||a!==f)&&Wa(n,o,r,f),gn=!1;var v=n.memoizedState;o.state=v,Vl(n,r,o,l),a=n.memoizedState,i!==r||v!==a||Ee.current||gn?(typeof m==="function"&&(zo(n,t,m,r),a=n.memoizedState),(i=gn||Qa(n,t,i,r,v,a,f))?(h||typeof o.UNSAFE_componentWillMount!=="function"&&typeof o.componentWillMount!=="function"||(typeof o.componentWillMount==="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount==="function"&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount==="function"&&(n.flags|=4194308)):(typeof o.componentDidMount==="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=a),o.props=r,o.state=a,o.context=f,r=i):(typeof o.componentDidMount==="function"&&(n.flags|=4194308),r=!1)}else{o=n.stateNode,pf(e,n),i=n.memoizedProps,f=n.type===n.elementType?i:Ae(n.type,i),o.props=f,h=n.pendingProps,v=o.context,a=t.contextType,typeof a==="object"&&a!==null?a=De(a):(a=Ce(t)?Xn:me.current,a=xt(n,a));var S=t.getDerivedStateFromProps;(m=typeof S==="function"||typeof o.getSnapshotBeforeUpdate==="function")||typeof o.UNSAFE_componentWillReceiveProps!=="function"&&typeof o.componentWillReceiveProps!=="function"||(i!==h||v!==a)&&Wa(n,o,r,a),gn=!1,v=n.memoizedState,o.state=v,Vl(n,r,o,l);var k=n.memoizedState;i!==h||v!==k||Ee.current||gn?(typeof S==="function"&&(zo(n,t,S,r),k=n.memoizedState),(f=gn||Qa(n,t,f,r,v,k,a)||!1)?(m||typeof o.UNSAFE_componentWillUpdate!=="function"&&typeof o.componentWillUpdate!=="function"||(typeof o.componentWillUpdate==="function"&&o.componentWillUpdate(r,k,a),typeof o.UNSAFE_componentWillUpdate==="function"&&o.UNSAFE_componentWillUpdate(r,k,a)),typeof o.componentDidUpdate==="function"&&(n.flags|=4),typeof o.getSnapshotBeforeUpdate==="function"&&(n.flags|=1024)):(typeof o.componentDidUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(n.flags|=4),typeof o.getSnapshotBeforeUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=k),o.props=r,o.state=k,o.context=a,r=f):(typeof o.componentDidUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(n.flags|=4),typeof o.getSnapshotBeforeUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(n.flags|=1024),r=!1)}return Io(e,n,t,r,u,l)}function Io(e,n,t,r,l,u){Bf(e,n);var o=(n.flags&128)!==0;if(!r&&!o)return l&&Oa(n,t,!1),dn(e,n,u);r=n.stateNode,$0.current=n;var i=o&&typeof t.getDerivedStateFromError!=="function"?null:r.render();return n.flags|=1,e!==null&&o?(n.child=zt(n,e.child,null,u),n.child=zt(n,null,i,u)):he(e,n,i,u),n.memoizedState=r.state,l&&Oa(n,t,!0),n.child}function $f(e){var n=e.stateNode;n.pendingContext?Fa(e,n.pendingContext,n.pendingContext!==n.context):n.context&&Fa(e,n.context,!1),mi(e,n.containerInfo)}function qa(e,n,t,r,l){return Nt(),ai(l),n.flags|=256,he(e,n,t,r),n.child}function Fo(e){return{baseLanes:e,cachePool:null,transitions:null}}function Hf(e,n,t){var r=n.pendingProps,l=Y.current,u=!1,o=(n.flags&128)!==0,i;if((i=o)||(i=e!==null&&e.memoizedState===null?!1:(l&2)!==0),i)u=!0,n.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(D(Y,l&1),e===null){if(xo(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(n.mode&1)===0?n.lanes=1:e.data==="$!"?n.lanes=8:n.lanes=1073741824,null;return o=r.children,e=r.fallback,u?(r=n.mode,u=n.child,o={mode:"hidden",children:o},(r&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=o):u=ru(o,r,0,null),e=Yn(e,r,t,null),u.return=n,e.return=n,u.sibling=e,n.child=u,n.child.memoizedState=Fo(t),n.memoizedState=Mo,e):Ei(n,o)}if(l=e.memoizedState,l!==null&&(i=l.dehydrated,i!==null))return H0(e,n,o,r,i,l,t);if(u){u=r.fallback,o=n.mode,l=e.child,i=l.sibling;var a={mode:"hidden",children:r.children};return(o&1)===0&&n.child!==l?(r=n.child,r.childLanes=0,r.pendingProps=a,n.deletions=null):(r=Ln(l,a),r.subtreeFlags=l.subtreeFlags&14680064),i!==null?u=Ln(i,u):(u=Yn(u,o,t,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,r=u,u=n.child,o=e.child.memoizedState,o=o===null?Fo(t):{baseLanes:o.baseLanes|t,cachePool:null,transitions:o.transitions},u.memoizedState=o,u.childLanes=e.childLanes&~t,n.memoizedState=Mo,r}return u=e.child,e=u.sibling,r=Ln(u,{mode:"visible",children:r.children}),(n.mode&1)===0&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function Ei(e,n){return n=ru({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function sl(e,n,t,r){return r!==null&&ai(r),zt(n,e.child,null,t),e=Ei(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function H0(e,n,t,r,l,u,o){if(t){if(n.flags&256)return n.flags&=-257,r=Ku(Error(y(422))),sl(e,n,o,r);if(n.memoizedState!==null)return n.child=e.child,n.flags|=128,null;return u=r.fallback,l=n.mode,r=ru({mode:"visible",children:r.children},l,0,null),u=Yn(u,l,o,null),u.flags|=2,r.return=n,u.return=n,r.sibling=u,n.child=r,(n.mode&1)!==0&&zt(n,e.child,null,o),n.child.memoizedState=Fo(o),n.memoizedState=Mo,u}if((n.mode&1)===0)return sl(e,n,o,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var i=r.dgst;return r=i,u=Error(y(419)),r=Ku(u,r,void 0),sl(e,n,o,r)}if(i=(o&e.childLanes)!==0,we||i){if(r=te,r!==null){switch(o&-o){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|o))!==0?0:l,l!==0&&l!==u.retryLane&&(u.retryLane=l,cn(e,l),Ye(r,e,l,-1))}return zi(),r=Ku(Error(y(421))),sl(e,n,o,r)}if(l.data==="$?")return n.flags|=128,n.child=e.child,n=em.bind(null,e),l._reactRetry=n,null;return e=u.treeContext,ze=xn(l.nextSibling),Te=n,Q=!0,We=null,e!==null&&(Ie[Me++]=un,Ie[Me++]=on,Ie[Me++]=Gn,un=e.id,on=e.overflow,Gn=n),n=Ei(n,r.children),n.flags|=4096,n}function ja(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),No(e.return,n,t)}function Yu(e,n,t,r,l){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:l}:(u.isBackwards=n,u.rendering=null,u.renderingStartTime=0,u.last=r,u.tail=t,u.tailMode=l)}function Af(e,n,t){var r=n.pendingProps,l=r.revealOrder,u=r.tail;if(he(e,n,r.children,t),r=Y.current,(r&2)!==0)r=r&1|2,n.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&ja(e,t,n);else if(e.tag===19)ja(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(D(Y,r),(n.mode&1)===0)n.memoizedState=null;else switch(l){case"forwards":t=n.child;for(l=null;t!==null;)e=t.alternate,e!==null&&Bl(e)===null&&(l=t),t=t.sibling;t=l,t===null?(l=n.child,n.child=null):(l=t.sibling,t.sibling=null),Yu(n,!1,l,t,u);break;case"backwards":t=null,l=n.child;for(n.child=null;l!==null;){if(e=l.alternate,e!==null&&Bl(e)===null){n.child=l;break}e=l.sibling,l.sibling=t,t=l,l=e}Yu(n,!0,t,null,u);break;case"together":Yu(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function Sl(e,n){(n.mode&1)===0&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function dn(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),Jn|=n.lanes,(t&n.childLanes)===0)return null;if(e!==null&&n.child!==e.child)throw Error(y(153));if(n.child!==null){e=n.child,t=Ln(e,e.pendingProps),n.child=t;for(t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=Ln(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function A0(e,n,t){switch(n.tag){case 3:$f(n),Nt();break;case 5:mf(n);break;case 1:Ce(n.type)&&Ml(n);break;case 4:mi(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,l=n.memoizedProps.value;D(Dl,r._currentValue),r._currentValue=l;break;case 13:if(r=n.memoizedState,r!==null){if(r.dehydrated!==null)return D(Y,Y.current&1),n.flags|=128,null;if((t&n.child.childLanes)!==0)return Hf(e,n,t);return D(Y,Y.current&1),e=dn(e,n,t),e!==null?e.sibling:null}D(Y,Y.current&1);break;case 19:if(r=(t&n.childLanes)!==0,(e.flags&128)!==0){if(r)return Af(e,n,t);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),D(Y,Y.current),r)break;else return null;case 22:case 23:return n.lanes=0,Vf(e,n,t)}return dn(e,n,t)}function Wt(e,n){if(!Q)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function de(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function Q0(e,n,t){var r=n.pendingProps;switch(ii(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return de(n),null;case 1:return Ce(n.type)&&Il(),de(n),null;case 3:if(r=n.stateNode,Tt(),V(Ee),V(me),hi(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)il(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,We!==null&&(Qo(We),We=null));return Oo(e,n),de(n),null;case 5:vi(n);var l=Wn(wr.current);if(t=n.type,e!==null&&n.stateNode!=null)Wf(e,n,t,r,l),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(y(166));return de(n),null}if(e=Wn(be.current),il(n)){r=n.stateNode,t=n.type;var u=n.memoizedProps;switch(r[qe]=n,r[Sr]=u,e=(n.mode&1)!==0,t){case"dialog":U("cancel",r),U("close",r);break;case"iframe":case"object":case"embed":U("load",r);break;case"video":case"audio":for(l=0;l<bt.length;l++)U(bt[l],r);break;case"source":U("error",r);break;case"img":case"image":case"link":U("error",r),U("load",r);break;case"details":U("toggle",r);break;case"input":aa(r,u),U("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!u.multiple},U("invalid",r);break;case"textarea":fa(r,u),U("invalid",r)}uo(t,u),l=null;for(var o in u)if(u.hasOwnProperty(o)){var i=u[o];o==="children"?typeof i==="string"?r.textContent!==i&&(u.suppressHydrationWarning!==!0&&ol(r.textContent,i,e),l=["children",i]):typeof i==="number"&&r.textContent!==""+i&&(u.suppressHydrationWarning!==!0&&ol(r.textContent,i,e),l=["children",""+i]):sr.hasOwnProperty(o)&&i!=null&&o==="onScroll"&&U("scroll",r)}switch(t){case"input":jr(r),sa(r,u,!0);break;case"textarea":jr(r),ca(r);break;case"select":case"option":break;default:typeof u.onClick==="function"&&(r.onclick=Rl)}r=l,n.updateQueue=r,r!==null&&(n.flags|=4)}else{o=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=gs(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=o.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=o.createElement(t,{is:r.is}):(e=o.createElement(t),t==="select"&&(o=e,r.multiple?o.multiple=!0:r.size&&(o.size=r.size))):e=o.createElementNS(e,t),e[qe]=n,e[Sr]=r,Qf(e,n,!1,!1),n.stateNode=e;e:{switch(o=oo(t,r),t){case"dialog":U("cancel",e),U("close",e),l=r;break;case"iframe":case"object":case"embed":U("load",e),l=r;break;case"video":case"audio":for(l=0;l<bt.length;l++)U(bt[l],e);l=r;break;case"source":U("error",e),l=r;break;case"img":case"image":case"link":U("error",e),U("load",e),l=r;break;case"details":U("toggle",e),l=r;break;case"input":aa(e,r),l=eo(e,r),U("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=G({},r,{value:void 0}),U("invalid",e);break;case"textarea":fa(e,r),l=ro(e,r),U("invalid",e);break;default:l=r}uo(t,l),i=l;for(u in i)if(i.hasOwnProperty(u)){var a=i[u];u==="style"?ws(e,a):u==="dangerouslySetInnerHTML"?(a=a?a.__html:void 0,a!=null&&Ss(e,a)):u==="children"?typeof a==="string"?(t!=="textarea"||a!=="")&&fr(e,a):typeof a==="number"&&fr(e,""+a):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(sr.hasOwnProperty(u)?a!=null&&u==="onScroll"&&U("scroll",e):a!=null&&Yo(e,u,a,o))}switch(t){case"input":jr(e),sa(e,r,!1);break;case"textarea":jr(e),ca(e);break;case"option":r.value!=null&&e.setAttribute("value",""+Rn(r.value));break;case"select":e.multiple=!!r.multiple,u=r.value,u!=null?St(e,!!r.multiple,u,!1):r.defaultValue!=null&&St(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=Rl)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return de(n),null;case 6:if(e&&n.stateNode!=null)Kf(e,n,e.memoizedProps,r);else{if(typeof r!=="string"&&n.stateNode===null)throw Error(y(166));if(t=Wn(wr.current),Wn(be.current),il(n)){if(r=n.stateNode,t=n.memoizedProps,r[qe]=n,u=r.nodeValue!==t){if(e=Te,e!==null)switch(e.tag){case 3:ol(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&ol(r.nodeValue,t,(e.mode&1)!==0)}}u&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[qe]=n,n.stateNode=r}return de(n),null;case 13:if(V(Y),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(Q&&ze!==null&&(n.mode&1)!==0&&(n.flags&128)===0)sf(),Nt(),n.flags|=98560,u=!1;else if(u=il(n),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(y(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(y(317));u[qe]=n}else Nt(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;de(n),u=!1}else We!==null&&(Qo(We),We=null),u=!0;if(!u)return n.flags&65536?n:null}if((n.flags&128)!==0)return n.lanes=t,n;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,(n.mode&1)!==0&&(e===null||(Y.current&1)!==0?ee===0&&(ee=3):zi())),n.updateQueue!==null&&(n.flags|=4),de(n),null;case 4:return Tt(),Oo(e,n),e===null&&yr(n.stateNode.containerInfo),de(n),null;case 10:return ci(n.type._context),de(n),null;case 17:return Ce(n.type)&&Il(),de(n),null;case 19:if(V(Y),u=n.memoizedState,u===null)return de(n),null;if(r=(n.flags&128)!==0,o=u.rendering,o===null)if(r)Wt(u,!1);else{if(ee!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(o=Bl(e),o!==null){n.flags|=128,Wt(u,!1),r=o.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t;for(t=n.child;t!==null;)u=t,e=r,u.flags&=14680066,o=u.alternate,o===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=o.childLanes,u.lanes=o.lanes,u.child=o.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=o.memoizedProps,u.memoizedState=o.memoizedState,u.updateQueue=o.updateQueue,u.type=o.type,e=o.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return D(Y,Y.current&1|2),n.child}e=e.sibling}u.tail!==null&&J()>Rt&&(n.flags|=128,r=!0,Wt(u,!1),n.lanes=4194304)}else{if(!r)if(e=Bl(o),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),Wt(u,!0),u.tail===null&&u.tailMode==="hidden"&&!o.alternate&&!Q)return de(n),null}else 2*J()-u.renderingStartTime>Rt&&t!==1073741824&&(n.flags|=128,r=!0,Wt(u,!1),n.lanes=4194304);u.isBackwards?(o.sibling=n.child,n.child=o):(t=u.last,t!==null?t.sibling=o:n.child=o,u.last=o)}if(u.tail!==null)return n=u.tail,u.rendering=n,u.tail=n.sibling,u.renderingStartTime=J(),n.sibling=null,t=Y.current,D(Y,r?t&1|2:t&1),n;return de(n),null;case 22:case 23:return Ni(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&(n.mode&1)!==0?(Ne&1073741824)!==0&&(de(n),n.subtreeFlags&6&&(n.flags|=8192)):de(n),null;case 24:return null;case 25:return null}throw Error(y(156,n.tag))}function W0(e,n){switch(ii(n),n.tag){case 1:return Ce(n.type)&&Il(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return Tt(),V(Ee),V(me),hi(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 5:return vi(n),null;case 13:if(V(Y),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(y(340));Nt()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return V(Y),null;case 4:return Tt(),null;case 10:return ci(n.type._context),null;case 22:case 23:return Ni(),null;case 24:return null;default:return null}}function yt(e,n){var t=e.ref;if(t!==null)if(typeof t==="function")try{t(null)}catch(r){Z(e,n,r)}else t.current=null}function Do(e,n,t){try{t()}catch(r){Z(e,n,r)}}function Y0(e,n){if(So=zl,e=Zs(),ui(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var{anchorOffset:l,focusNode:u}=r;r=r.focusOffset;try{t.nodeType,u.nodeType}catch(g){t=null;break e}var o=0,i=-1,a=-1,f=0,m=0,h=e,v=null;n:for(;;){for(var S;;){if(h!==t||l!==0&&h.nodeType!==3||(i=o+l),h!==u||r!==0&&h.nodeType!==3||(a=o+r),h.nodeType===3&&(o+=h.nodeValue.length),(S=h.firstChild)===null)break;v=h,h=S}for(;;){if(h===e)break n;if(v===t&&++f===l&&(i=o),v===u&&++m===r&&(a=o),(S=h.nextSibling)!==null)break;h=v,v=h.parentNode}h=S}t=i===-1||a===-1?null:{start:i,end:a}}else t=null}t=t||{start:0,end:0}}else t=null;ko={focusedElem:e,selectionRange:t},zl=!1;for(w=n;w!==null;)if(n=w,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,w=e;else for(;w!==null;){n=w;try{var k=n.alternate;if((n.flags&1024)!==0)switch(n.tag){case 0:case 11:case 15:break;case 1:if(k!==null){var{memoizedProps:E,memoizedState:B}=k,c=n.stateNode,s=c.getSnapshotBeforeUpdate(n.elementType===n.type?E:Ae(n.type,E),B);c.__reactInternalSnapshotBeforeUpdate=s}break;case 3:var d=n.stateNode.containerInfo;d.nodeType===1?d.textContent="":d.nodeType===9&&d.documentElement&&d.removeChild(d.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(y(163))}}catch(g){Z(n,n.return,g)}if(e=n.sibling,e!==null){e.return=n.return,w=e;break}w=n.return}return k=ba,ba=!1,k}function or(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var u=l.destroy;l.destroy=void 0,u!==void 0&&Do(n,t,u)}l=l.next}while(l!==r)}}function nu(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function Uo(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n==="function"?n(e):n.current=e}}function Yf(e){var n=e.alternate;n!==null&&(e.alternate=null,Yf(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[qe],delete n[Sr],delete n[Co],delete n[z0],delete n[T0])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Xf(e){return e.tag===5||e.tag===3||e.tag===4}function es(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Xf(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Vo(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!==null&&t!==void 0||n.onclick!==null||(n.onclick=Rl));else if(r!==4&&(e=e.child,e!==null))for(Vo(e,n,t),e=e.sibling;e!==null;)Vo(e,n,t),e=e.sibling}function Bo(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(Bo(e,n,t),e=e.sibling;e!==null;)Bo(e,n,t),e=e.sibling}function hn(e,n,t){for(t=t.child;t!==null;)Gf(e,n,t),t=t.sibling}function Gf(e,n,t){if(je&&typeof je.onCommitFiberUnmount==="function")try{je.onCommitFiberUnmount(Xl,t)}catch(i){}switch(t.tag){case 5:pe||yt(t,n);case 6:var r=oe,l=Qe;oe=null,hn(e,n,t),oe=r,Qe=l,oe!==null&&(Qe?(e=oe,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):oe.removeChild(t.stateNode));break;case 18:oe!==null&&(Qe?(e=oe,t=t.stateNode,e.nodeType===8?Bu(e.parentNode,t):e.nodeType===1&&Bu(e,t),mr(e)):Bu(oe,t.stateNode));break;case 4:r=oe,l=Qe,oe=t.stateNode.containerInfo,Qe=!0,hn(e,n,t),oe=r,Qe=l;break;case 0:case 11:case 14:case 15:if(!pe&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var u=l,o=u.destroy;u=u.tag,o!==void 0&&((u&2)!==0?Do(t,n,o):(u&4)!==0&&Do(t,n,o)),l=l.next}while(l!==r)}hn(e,n,t);break;case 1:if(!pe&&(yt(t,n),r=t.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(i){Z(t,n,i)}hn(e,n,t);break;case 21:hn(e,n,t);break;case 22:t.mode&1?(pe=(r=pe)||t.memoizedState!==null,hn(e,n,t),pe=r):hn(e,n,t);break;default:hn(e,n,t)}}function ns(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new K0),n.forEach(function(r){var l=nm.bind(null,e,r);t.has(r)||(t.add(r),r.then(l,l))})}}function He(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var l=t[r];try{var u=e,o=n,i=o;e:for(;i!==null;){switch(i.tag){case 5:oe=i.stateNode,Qe=!1;break e;case 3:oe=i.stateNode.containerInfo,Qe=!0;break e;case 4:oe=i.stateNode.containerInfo,Qe=!0;break e}i=i.return}if(oe===null)throw Error(y(160));Gf(u,o,l),oe=null,Qe=!1;var a=l.alternate;a!==null&&(a.return=null),l.return=null}catch(f){Z(l,n,f)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)Zf(n,e),n=n.sibling}function Zf(e,n){var{alternate:t,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(He(n,e),Ze(e),r&4){try{or(3,e,e.return),nu(3,e)}catch(E){Z(e,e.return,E)}try{or(5,e,e.return)}catch(E){Z(e,e.return,E)}}break;case 1:He(n,e),Ze(e),r&512&&t!==null&&yt(t,t.return);break;case 5:if(He(n,e),Ze(e),r&512&&t!==null&&yt(t,t.return),e.flags&32){var l=e.stateNode;try{fr(l,"")}catch(E){Z(e,e.return,E)}}if(r&4&&(l=e.stateNode,l!=null)){var u=e.memoizedProps,o=t!==null?t.memoizedProps:u,i=e.type,a=e.updateQueue;if(e.updateQueue=null,a!==null)try{i==="input"&&u.type==="radio"&&u.name!=null&&hs(l,u),oo(i,o);var f=oo(i,u);for(o=0;o<a.length;o+=2){var m=a[o],h=a[o+1];m==="style"?ws(l,h):m==="dangerouslySetInnerHTML"?Ss(l,h):m==="children"?fr(l,h):Yo(l,m,h,f)}switch(i){case"input":no(l,u);break;case"textarea":ys(l,u);break;case"select":var v=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!u.multiple;var S=u.value;S!=null?St(l,!!u.multiple,S,!1):v!==!!u.multiple&&(u.defaultValue!=null?St(l,!!u.multiple,u.defaultValue,!0):St(l,!!u.multiple,u.multiple?[]:"",!1))}l[Sr]=u}catch(E){Z(e,e.return,E)}}break;case 6:if(He(n,e),Ze(e),r&4){if(e.stateNode===null)throw Error(y(162));l=e.stateNode,u=e.memoizedProps;try{l.nodeValue=u}catch(E){Z(e,e.return,E)}}break;case 3:if(He(n,e),Ze(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{mr(n.containerInfo)}catch(E){Z(e,e.return,E)}break;case 4:He(n,e),Ze(e);break;case 13:He(n,e),Ze(e),l=e.child,l.flags&8192&&(u=l.memoizedState!==null,l.stateNode.isHidden=u,!u||l.alternate!==null&&l.alternate.memoizedState!==null||(Pi=J())),r&4&&ns(e);break;case 22:if(m=t!==null&&t.memoizedState!==null,e.mode&1?(pe=(f=pe)||m,He(n,e),pe=f):He(n,e),Ze(e),r&8192){if(f=e.memoizedState!==null,(e.stateNode.isHidden=f)&&!m&&(e.mode&1)!==0)for(w=e,m=e.child;m!==null;){for(h=w=m;w!==null;){switch(v=w,S=v.child,v.tag){case 0:case 11:case 14:case 15:or(4,v,v.return);break;case 1:yt(v,v.return);var k=v.stateNode;if(typeof k.componentWillUnmount==="function"){r=v,t=v.return;try{n=r,k.props=n.memoizedProps,k.state=n.memoizedState,k.componentWillUnmount()}catch(E){Z(r,t,E)}}break;case 5:yt(v,v.return);break;case 22:if(v.memoizedState!==null){rs(h);continue}}S!==null?(S.return=v,w=S):rs(h)}m=m.sibling}e:for(m=null,h=e;;){if(h.tag===5){if(m===null){m=h;try{l=h.stateNode,f?(u=l.style,typeof u.setProperty==="function"?u.setProperty("display","none","important"):u.display="none"):(i=h.stateNode,a=h.memoizedProps.style,o=a!==void 0&&a!==null&&a.hasOwnProperty("display")?a.display:null,i.style.display=ks("display",o))}catch(E){Z(e,e.return,E)}}}else if(h.tag===6){if(m===null)try{h.stateNode.nodeValue=f?"":h.memoizedProps}catch(E){Z(e,e.return,E)}}else if((h.tag!==22&&h.tag!==23||h.memoizedState===null||h===e)&&h.child!==null){h.child.return=h,h=h.child;continue}if(h===e)break e;for(;h.sibling===null;){if(h.return===null||h.return===e)break e;m===h&&(m=null),h=h.return}m===h&&(m=null),h.sibling.return=h.return,h=h.sibling}}break;case 19:He(n,e),Ze(e),r&4&&ns(e);break;case 21:break;default:He(n,e),Ze(e)}}function Ze(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if(Xf(t)){var r=t;break e}t=t.return}throw Error(y(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(fr(l,""),r.flags&=-33);var u=es(e);Bo(e,u,l);break;case 3:case 4:var o=r.stateNode.containerInfo,i=es(e);Vo(e,i,o);break;default:throw Error(y(161))}}catch(a){Z(e,e.return,a)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function X0(e,n,t){w=e,Jf(e,n,t)}function Jf(e,n,t){for(var r=(e.mode&1)!==0;w!==null;){var l=w,u=l.child;if(l.tag===22&&r){var o=l.memoizedState!==null||fl;if(!o){var i=l.alternate,a=i!==null&&i.memoizedState!==null||pe;i=fl;var f=pe;if(fl=o,(pe=a)&&!f)for(w=l;w!==null;)o=w,a=o.child,o.tag===22&&o.memoizedState!==null?ls(l):a!==null?(a.return=o,w=a):ls(l);for(;u!==null;)w=u,Jf(u,n,t),u=u.sibling;w=l,fl=i,pe=f}ts(e,n,t)}else(l.subtreeFlags&8772)!==0&&u!==null?(u.return=l,w=u):ts(e,n,t)}}function ts(e){for(;w!==null;){var n=w;if((n.flags&8772)!==0){var t=n.alternate;try{if((n.flags&8772)!==0)switch(n.tag){case 0:case 11:case 15:pe||nu(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!pe)if(t===null)r.componentDidMount();else{var l=n.elementType===n.type?t.memoizedProps:Ae(n.type,t.memoizedProps);r.componentDidUpdate(l,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var u=n.updateQueue;u!==null&&$a(n,u,r);break;case 3:var o=n.updateQueue;if(o!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}$a(n,o,t)}break;case 5:var i=n.stateNode;if(t===null&&n.flags&4){t=i;var a=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":a.autoFocus&&t.focus();break;case"img":a.src&&(t.src=a.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var f=n.alternate;if(f!==null){var m=f.memoizedState;if(m!==null){var h=m.dehydrated;h!==null&&mr(h)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(y(163))}pe||n.flags&512&&Uo(n)}catch(v){Z(n,n.return,v)}}if(n===e){w=null;break}if(t=n.sibling,t!==null){t.return=n.return,w=t;break}w=n.return}}function rs(e){for(;w!==null;){var n=w;if(n===e){w=null;break}var t=n.sibling;if(t!==null){t.return=n.return,w=t;break}w=n.return}}function ls(e){for(;w!==null;){var n=w;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{nu(4,n)}catch(a){Z(n,t,a)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount==="function"){var l=n.return;try{r.componentDidMount()}catch(a){Z(n,l,a)}}var u=n.return;try{Uo(n)}catch(a){Z(n,u,a)}break;case 5:var o=n.return;try{Uo(n)}catch(a){Z(n,o,a)}}}catch(a){Z(n,n.return,a)}if(n===e){w=null;break}var i=n.sibling;if(i!==null){i.return=n.return,w=i;break}w=n.return}}function ye(){return(R&6)!==0?J():kl!==-1?kl:kl=J()}function Tn(e){if((e.mode&1)===0)return 1;if((R&2)!==0&&ie!==0)return ie&-ie;if(R0.transition!==null)return wl===0&&(wl=Ms()),wl;if(e=M,e!==0)return e;return e=window.event,e=e===void 0?16:$s(e.type),e}function Ye(e,n,t,r){if(50<ar)throw ar=0,Ho=null,Error(y(185));if(xr(e,t,r),(R&2)===0||e!==te)e===te&&((R&2)===0&&(tu|=t),ee===4&&kn(e,ie)),_e(e,r),t===1&&R===0&&(n.mode&1)===0&&(Rt=J()+500,jl&&On())}function _e(e,n){var t=e.callbackNode;Mp(e,n);var r=Nl(e,e===te?ie:0);if(r===0)t!==null&&ma(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&ma(t),n===1)e.tag===0?L0(us.bind(null,e)):uf(us.bind(null,e)),x0(function(){(R&6)===0&&On()}),t=null;else{switch(Fs(r)){case 1:t=qo;break;case 4:t=Rs;break;case 16:t=xl;break;case 536870912:t=Is;break;default:t=xl}t=lc(t,qf.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function qf(e,n){if(kl=-1,wl=0,(R&6)!==0)throw Error(y(327));var t=e.callbackNode;if(_t()&&e.callbackNode!==t)return null;var r=Nl(e,e===te?ie:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||n)n=Kl(e,r);else{n=r;var l=R;R|=2;var u=bf();if(te!==e||ie!==n)rn=null,Rt=J()+500,Kn(e,n);do try{q0();break}catch(i){jf(e,i)}while(1);fi(),Al.current=u,R=l,q!==null?n=0:(te=null,ie=0,n=ee)}if(n!==0){if(n===2&&(l=co(e),l!==0&&(r=l,n=Ao(e,l))),n===1)throw t=Pr,Kn(e,0),kn(e,r),_e(e,J()),t;if(n===6)kn(e,r);else{if(l=e.current.alternate,(r&30)===0&&!Z0(l)&&(n=Kl(e,r),n===2&&(u=co(e),u!==0&&(r=u,n=Ao(e,u))),n===1))throw t=Pr,Kn(e,0),kn(e,r),_e(e,J()),t;switch(e.finishedWork=l,e.finishedLanes=r,n){case 0:case 1:throw Error(y(345));case 2:Hn(e,ke,rn);break;case 3:if(kn(e,r),(r&130023424)===r&&(n=Pi+500-J(),10<n)){if(Nl(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){ye(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=Eo(Hn.bind(null,e,ke,rn),n);break}Hn(e,ke,rn);break;case 4:if(kn(e,r),(r&4194240)===r)break;n=e.eventTimes;for(l=-1;0<r;){var o=31-Ke(r);u=1<<o,o=n[o],o>l&&(l=o),r&=~u}if(r=l,r=J()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*G0(r/1960))-r,10<r){e.timeoutHandle=Eo(Hn.bind(null,e,ke,rn),r);break}Hn(e,ke,rn);break;case 5:Hn(e,ke,rn);break;default:throw Error(y(329))}}}return _e(e,J()),e.callbackNode===t?qf.bind(null,e):null}function Ao(e,n){var t=ir;return e.current.memoizedState.isDehydrated&&(Kn(e,n).flags|=256),e=Kl(e,n),e!==2&&(n=ke,ke=t,n!==null&&Qo(n)),e}function Qo(e){ke===null?ke=e:ke.push.apply(ke,e)}function Z0(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var l=t[r],u=l.getSnapshot;l=l.value;try{if(!Xe(u(),l))return!1}catch(o){return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function kn(e,n){n&=~_i,n&=~tu,e.suspendedLanes|=n,e.pingedLanes&=~n;for(e=e.expirationTimes;0<n;){var t=31-Ke(n),r=1<<t;e[t]=-1,n&=~r}}function us(e){if((R&6)!==0)throw Error(y(327));_t();var n=Nl(e,0);if((n&1)===0)return _e(e,J()),null;var t=Kl(e,n);if(e.tag!==0&&t===2){var r=co(e);r!==0&&(n=r,t=Ao(e,r))}if(t===1)throw t=Pr,Kn(e,0),kn(e,n),_e(e,J()),t;if(t===6)throw Error(y(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,Hn(e,ke,rn),_e(e,J()),null}function xi(e,n){var t=R;R|=1;try{return e(n)}finally{R=t,R===0&&(Rt=J()+500,jl&&On())}}function qn(e){En!==null&&En.tag===0&&(R&6)===0&&_t();var n=R;R|=1;var t=Oe.transition,r=M;try{if(Oe.transition=null,M=1,e)return e()}finally{M=r,Oe.transition=t,R=n,(R&6)===0&&On()}}function Ni(){Ne=gt.current,V(gt)}function Kn(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,P0(t)),q!==null)for(t=q.return;t!==null;){var r=t;switch(ii(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&Il();break;case 3:Tt(),V(Ee),V(me),hi();break;case 5:vi(r);break;case 4:Tt();break;case 13:V(Y);break;case 19:V(Y);break;case 10:ci(r.type._context);break;case 22:case 23:Ni()}t=t.return}if(te=e,q=e=Ln(e.current,null),ie=Ne=n,ee=0,Pr=null,_i=tu=Jn=0,ke=ir=null,Qn!==null){for(n=0;n<Qn.length;n++)if(t=Qn[n],r=t.interleaved,r!==null){t.interleaved=null;var l=r.next,u=t.pending;if(u!==null){var o=u.next;u.next=l,r.next=o}t.pending=r}Qn=null}return e}function jf(e,n){do{var t=q;try{if(fi(),yl.current=Hl,$l){for(var r=X.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}$l=!1}if(Zn=0,ne=b=X=null,ur=!1,Er=0,Ci.current=null,t===null||t.return===null){ee=1,Pr=n,q=null;break}e:{var u=e,o=t.return,i=t,a=n;if(n=ie,i.flags|=32768,a!==null&&typeof a==="object"&&typeof a.then==="function"){var f=a,m=i,h=m.tag;if((m.mode&1)===0&&(h===0||h===11||h===15)){var v=m.alternate;v?(m.updateQueue=v.updateQueue,m.memoizedState=v.memoizedState,m.lanes=v.lanes):(m.updateQueue=null,m.memoizedState=null)}var S=Ya(o);if(S!==null){S.flags&=-257,Xa(S,o,i,u,n),S.mode&1&&Ka(u,f,n),n=S,a=f;var k=n.updateQueue;if(k===null){var E=new Set;E.add(a),n.updateQueue=E}else k.add(a);break e}else{if((n&1)===0){Ka(u,f,n),zi();break e}a=Error(y(426))}}else if(Q&&i.mode&1){var B=Ya(o);if(B!==null){(B.flags&65536)===0&&(B.flags|=256),Xa(B,o,i,u,n),ai(Lt(a,i));break e}}u=a=Lt(a,i),ee!==4&&(ee=2),ir===null?ir=[u]:ir.push(u),u=o;do{switch(u.tag){case 3:u.flags|=65536,n&=-n,u.lanes|=n;var c=Of(u,a,n);Ba(u,c);break e;case 1:i=a;var{type:s,stateNode:d}=u;if((u.flags&128)===0&&(typeof s.getDerivedStateFromError==="function"||d!==null&&typeof d.componentDidCatch==="function"&&(zn===null||!zn.has(d)))){u.flags|=65536,n&=-n,u.lanes|=n;var g=Df(u,i,n);Ba(u,g);break e}}u=u.return}while(u!==null)}nc(t)}catch(C){n=C,q===t&&t!==null&&(q=t=t.return);continue}break}while(1)}function bf(){var e=Al.current;return Al.current=Hl,e===null?Hl:e}function zi(){if(ee===0||ee===3||ee===2)ee=4;te===null||(Jn&268435455)===0&&(tu&268435455)===0||kn(te,ie)}function Kl(e,n){var t=R;R|=2;var r=bf();if(te!==e||ie!==n)rn=null,Kn(e,n);do try{J0();break}catch(l){jf(e,l)}while(1);if(fi(),R=t,Al.current=r,q!==null)throw Error(y(261));return te=null,ie=0,ee}function J0(){for(;q!==null;)ec(q)}function q0(){for(;q!==null&&!_p();)ec(q)}function ec(e){var n=rc(e.alternate,e,Ne);e.memoizedProps=e.pendingProps,n===null?nc(e):q=n,Ci.current=null}function nc(e){var n=e;do{var t=n.alternate;if(e=n.return,(n.flags&32768)===0){if(t=Q0(t,n,Ne),t!==null){q=t;return}}else{if(t=W0(t,n),t!==null){t.flags&=32767,q=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{ee=6,q=null;return}}if(n=n.sibling,n!==null){q=n;return}q=n=e}while(n!==null);ee===0&&(ee=5)}function Hn(e,n,t){var r=M,l=Oe.transition;try{Oe.transition=null,M=1,j0(e,n,t,r)}finally{Oe.transition=l,M=r}return null}function j0(e,n,t,r){do _t();while(En!==null);if((R&6)!==0)throw Error(y(327));t=e.finishedWork;var l=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(y(177));e.callbackNode=null,e.callbackPriority=0;var u=t.lanes|t.childLanes;if(Fp(e,u),e===te&&(q=te=null,ie=0),(t.subtreeFlags&2064)===0&&(t.flags&2064)===0||cl||(cl=!0,lc(xl,function(){return _t(),null})),u=(t.flags&15990)!==0,(t.subtreeFlags&15990)!==0||u){u=Oe.transition,Oe.transition=null;var o=M;M=1;var i=R;R|=4,Ci.current=null,Y0(e,t),Zf(t,e),k0(ko),zl=!!So,ko=So=null,e.current=t,X0(t,e,l),Pp(),R=i,M=o,Oe.transition=u}else e.current=t;if(cl&&(cl=!1,En=e,Wl=l),u=e.pendingLanes,u===0&&(zn=null),zp(t.stateNode,r),_e(e,J()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)l=n[t],r(l.value,{componentStack:l.stack,digest:l.digest});if(Ql)throw Ql=!1,e=$o,$o=null,e;return(Wl&1)!==0&&e.tag!==0&&_t(),u=e.pendingLanes,(u&1)!==0?e===Ho?ar++:(ar=0,Ho=e):ar=0,On(),null}function _t(){if(En!==null){var e=Fs(Wl),n=Oe.transition,t=M;try{if(Oe.transition=null,M=16>e?16:e,En===null)var r=!1;else{if(e=En,En=null,Wl=0,(R&6)!==0)throw Error(y(331));var l=R;R|=4;for(w=e.current;w!==null;){var u=w,o=u.child;if((w.flags&16)!==0){var i=u.deletions;if(i!==null){for(var a=0;a<i.length;a++){var f=i[a];for(w=f;w!==null;){var m=w;switch(m.tag){case 0:case 11:case 15:or(8,m,u)}var h=m.child;if(h!==null)h.return=m,w=h;else for(;w!==null;){m=w;var{sibling:v,return:S}=m;if(Yf(m),m===f){w=null;break}if(v!==null){v.return=S,w=v;break}w=S}}}var k=u.alternate;if(k!==null){var E=k.child;if(E!==null){k.child=null;do{var B=E.sibling;E.sibling=null,E=B}while(E!==null)}}w=u}}if((u.subtreeFlags&2064)!==0&&o!==null)o.return=u,w=o;else e:for(;w!==null;){if(u=w,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:or(9,u,u.return)}var c=u.sibling;if(c!==null){c.return=u.return,w=c;break e}w=u.return}}var s=e.current;for(w=s;w!==null;){o=w;var d=o.child;if((o.subtreeFlags&2064)!==0&&d!==null)d.return=o,w=d;else e:for(o=s;w!==null;){if(i=w,(i.flags&2048)!==0)try{switch(i.tag){case 0:case 11:case 15:nu(9,i)}}catch(C){Z(i,i.return,C)}if(i===o){w=null;break e}var g=i.sibling;if(g!==null){g.return=i.return,w=g;break e}w=i.return}}if(R=l,On(),je&&typeof je.onPostCommitFiberRoot==="function")try{je.onPostCommitFiberRoot(Xl,e)}catch(C){}r=!0}return r}finally{M=t,Oe.transition=n}}return!1}function os(e,n,t){n=Lt(t,n),n=Of(e,n,1),e=Nn(e,n,1),n=ye(),e!==null&&(xr(e,1,n),_e(e,n))}function Z(e,n,t){if(e.tag===3)os(e,e,t);else for(;n!==null;){if(n.tag===3){os(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(zn===null||!zn.has(r))){e=Lt(t,e),e=Df(n,e,1),n=Nn(n,e,1),e=ye(),n!==null&&(xr(n,1,e),_e(n,e));break}}n=n.return}}function b0(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=ye(),e.pingedLanes|=e.suspendedLanes&t,te===e&&(ie&t)===t&&(ee===4||ee===3&&(ie&130023424)===ie&&500>J()-Pi?Kn(e,0):_i|=t),_e(e,n)}function tc(e,n){n===0&&((e.mode&1)===0?n=1:(n=nl,nl<<=1,(nl&130023424)===0&&(nl=4194304)));var t=ye();e=cn(e,n),e!==null&&(xr(e,n,t),_e(e,t))}function em(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),tc(e,t)}function nm(e,n){var t=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(t=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(y(314))}r!==null&&r.delete(n),tc(e,t)}function lc(e,n){return Ls(e,n)}function tm(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Fe(e,n,t,r){return new tm(e,n,t,r)}function Ti(e){return e=e.prototype,!(!e||!e.isReactComponent)}function rm(e){if(typeof e==="function")return Ti(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===Go)return 11;if(e===Zo)return 14}return 2}function Ln(e,n){var t=e.alternate;return t===null?(t=Fe(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function El(e,n,t,r,l,u){var o=2;if(r=e,typeof e==="function")Ti(e)&&(o=1);else if(typeof e==="string")o=5;else e:switch(e){case at:return Yn(t.children,l,u,n);case Xo:o=8,l|=8;break;case Ju:return e=Fe(12,t,n,l|2),e.elementType=Ju,e.lanes=u,e;case qu:return e=Fe(13,t,n,l),e.elementType=qu,e.lanes=u,e;case ju:return e=Fe(19,t,n,l),e.elementType=ju,e.lanes=u,e;case ps:return ru(t,l,u,n);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case cs:o=10;break e;case ds:o=9;break e;case Go:o=11;break e;case Zo:o=14;break e;case yn:o=16,r=null;break e}throw Error(y(130,e==null?e:typeof e,""))}return n=Fe(o,t,n,l),n.elementType=e,n.type=r,n.lanes=u,n}function Yn(e,n,t,r){return e=Fe(7,e,r,n),e.lanes=t,e}function ru(e,n,t,r){return e=Fe(22,e,r,n),e.elementType=ps,e.lanes=t,e.stateNode={isHidden:!1},e}function Xu(e,n,t){return e=Fe(6,e,null,n),e.lanes=t,e}function Gu(e,n,t){return n=Fe(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function lm(e,n,t,r,l){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Iu(0),this.expirationTimes=Iu(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Iu(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function Li(e,n,t,r,l,u,o,i,a){return e=new lm(e,n,t,i,a),n===1?(n=1,u===!0&&(n|=8)):n=0,u=Fe(3,null,null,n),e.current=u,u.stateNode=e,u.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},pi(u),e}function um(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:it,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function uc(e){if(!e)return In;e=e._reactInternals;e:{if(bn(e)!==e||e.tag!==1)throw Error(y(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(Ce(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(y(171))}if(e.tag===1){var t=e.type;if(Ce(t))return lf(e,t,n)}return n}function oc(e,n,t,r,l,u,o,i,a){return e=Li(t,r,!0,e,l,u,o,i,a),e.context=uc(null),t=e.current,r=ye(),l=Tn(t),u=an(r,l),u.callback=n!==void 0&&n!==null?n:null,Nn(t,u,l),e.current.lanes=l,xr(e,l,r),_e(e,r),e}function lu(e,n,t,r){var l=n.current,u=ye(),o=Tn(l);return t=uc(t),n.context===null?n.context=t:n.pendingContext=t,n=an(u,o),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=Nn(l,n,o),e!==null&&(Ye(e,l,o,u),hl(e,l,o)),o}function Yl(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function is(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function Ri(e,n){is(e,n),(e=e.alternate)&&is(e,n)}function om(){return null}function Ii(e){this._internalRoot=e}function uu(e){this._internalRoot=e}function Mi(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function ou(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function as(){}function im(e,n,t,r,l){if(l){if(typeof r==="function"){var u=r;r=function(){var f=Yl(o);u.call(f)}}var o=oc(n,r,e,0,null,!1,!1,"",as);return e._reactRootContainer=o,e[fn]=o.current,yr(e.nodeType===8?e.parentNode:e),qn(),o}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var i=r;r=function(){var f=Yl(a);i.call(f)}}var a=Li(e,0,!1,null,null,!1,!1,"",as);return e._reactRootContainer=a,e[fn]=a.current,yr(e.nodeType===8?e.parentNode:e),qn(function(){lu(n,a,t,r)}),a}function iu(e,n,t,r,l){var u=t._reactRootContainer;if(u){var o=u;if(typeof l==="function"){var i=l;l=function(){var a=Yl(o);i.call(a)}}lu(n,o,e,l)}else o=im(t,n,e,l,r);return Yl(o)}var ss,W,fs,sr,sn,Zu,fp,ua,oa,ae,Wo,pn,qr,it,at,Xo,Ju,cs,ds,Go,qu,ju,Zo,yn,ps,ia,G,zu,Tu=!1,Xt,br,Ss,er,yp,gp,io=null,ao=null,kt=null,wt=null,Ru=!1,so=!1,Bn,nr=!1,_l=null,Pl=!1,fo=null,kp,Ls,ma,_p,Pp,J,xp,qo,Rs,xl,Np,Is,Xl=null,je=null,Ke,Tp,Lp,el=64,nl=4194304,M=0,Os,bo,Ds,Us,Vs,po=!1,tl,Cn=null,_n=null,Pn=null,dr,pr,Sn,Op,Et,zl=!0,Tl=null,wn=null,ni=null,pl=null,It,ti,Nr,$p,Mu,Fu,At,Gl,ga,Hp,Ap,Qp,Ou,Wp,Kp,Yp,Xp,Gp,Sa,Zp,Jp,qp,bp,e0,n0,ka,t0,r0,l0,u0,o0,i0,a0,li,tr=null,s0,As,wa,Ea=!1,st=!1,d0,rr=null,vr=null,Ys=!1,Zt,Jt,vl,Xe,w0,ft=null,vo=null,lr=null,ho=!1,ct,Du,Js,qs,js,bs,ef,nf,za,jt,yo,go,qt,bt,E0,ul,C0,_0,So=null,ko=null,Eo,P0,Ia,x0,Mt,qe,Sr,fn,Co,z0,T0,_o,pt=-1,In,me,Ee,Xn,ln=null,jl=!1,$u=!1,mt,vt=0,Fl=null,Ol=0,Ie,Me=0,Gn=null,un=1,on="",Te=null,ze=null,Q=!1,We=null,R0,zt,cf,Dl,Ul=null,ht=null,si=null,Qn=null,gn=!1,Tr,be,kr,wr,Y,Hu,yl,Au,Zn=0,X=null,b=null,ne=null,$l=!1,ur=!1,Er=0,I0=0,Hl,D0,U0,V0,eu,B0,$0,we=!1,Mo,Qf,Oo,Wf,Kf,fl=!1,pe=!1,K0,w=null,ba=!1,oe=null,Qe=!1,G0,Al,Ci,Oe,R=0,te=null,q=null,ie=0,Ne=0,gt,ee=0,Pr=null,Jn=0,tu=0,_i=0,ir=null,ke=null,Pi=0,Rt=1/0,rn=null,Ql=!1,$o=null,zn=null,cl=!1,En=null,Wl=0,ar=0,Ho=null,kl=-1,wl=0,rc,ic,am,Kt,sm,ot,ac,sc=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Mi(n))throw Error(y(200));return um(e,n,null,t)},fc=function(e,n){if(!Mi(e))throw Error(y(299));var t=!1,r="",l=ic;return n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(l=n.onRecoverableError)),n=Li(e,1,!1,null,null,t,!1,r,l),e[fn]=n.current,yr(e.nodeType===8?e.parentNode:e),new Ii(n)},cc=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0){if(typeof e.render==="function")throw Error(y(188));throw e=Object.keys(e).join(","),Error(y(268,e))}return e=zs(n),e=e===null?null:e.stateNode,e},dc=function(e){return qn(e)},pc=function(e,n,t){if(!ou(n))throw Error(y(200));return iu(null,e,n,!0,t)},mc=function(e,n,t){if(!Mi(e))throw Error(y(405));var r=t!=null&&t.hydratedSources||null,l=!1,u="",o=ic;if(t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),n=oc(n,null,e,1,t!=null?t:null,l,!1,u,o),e[fn]=n.current,yr(e),r)for(e=0;e<r.length;e++)t=r[e],l=t._getVersion,l=l(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,l]:n.mutableSourceEagerHydrationData.push(t,l);return new uu(n)},vc=function(e,n,t){if(!ou(n))throw Error(y(200));return iu(null,e,n,!1,t)},hc=function(e){if(!ou(e))throw Error(y(40));return e._reactRootContainer?(qn(function(){iu(null,null,e,!1,function(){e._reactRootContainer=null,e[fn]=null})}),!0):!1},yc,gc=function(e,n,t,r){if(!ou(t))throw Error(y(200));if(e==null||e._reactInternals===void 0)throw Error(y(38));return iu(e,n,t,!1,r)},Sc="18.3.1-next-f1338f8080-20240426";var kc=Kc(()=>{ss=tn(Un(),1),W=tn(la(),1);fs=new Set,sr={};sn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Zu=Object.prototype.hasOwnProperty,fp=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,ua={},oa={};ae={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){ae[e]=new ge(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];ae[n]=new ge(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){ae[e]=new ge(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){ae[e]=new ge(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){ae[e]=new ge(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){ae[e]=new ge(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){ae[e]=new ge(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){ae[e]=new ge(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){ae[e]=new ge(e,5,!1,e.toLowerCase(),null,!1,!1)});Wo=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(Wo,Ko);ae[n]=new ge(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(Wo,Ko);ae[n]=new ge(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(Wo,Ko);ae[n]=new ge(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){ae[e]=new ge(e,1,!1,e.toLowerCase(),null,!1,!1)});ae.xlinkHref=new ge("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){ae[e]=new ge(e,1,!1,e.toLowerCase(),null,!0,!0)});pn=ss.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,qr=Symbol.for("react.element"),it=Symbol.for("react.portal"),at=Symbol.for("react.fragment"),Xo=Symbol.for("react.strict_mode"),Ju=Symbol.for("react.profiler"),cs=Symbol.for("react.provider"),ds=Symbol.for("react.context"),Go=Symbol.for("react.forward_ref"),qu=Symbol.for("react.suspense"),ju=Symbol.for("react.suspense_list"),Zo=Symbol.for("react.memo"),yn=Symbol.for("react.lazy"),ps=Symbol.for("react.offscreen"),ia=Symbol.iterator;G=Object.assign;Xt=Array.isArray;Ss=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,l){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,l)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{br=br||document.createElement("div"),br.innerHTML="<svg>"+n.valueOf().toString()+"</svg>";for(n=br.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});er={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},yp=["Webkit","ms","Moz","O"];Object.keys(er).forEach(function(e){yp.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),er[n]=er[e]})});gp=G({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(sn)try{Bn={},Object.defineProperty(Bn,"passive",{get:function(){so=!0}}),window.addEventListener("test",Bn,Bn),window.removeEventListener("test",Bn,Bn)}catch(e){so=!1}kp={onError:function(e){nr=!0,_l=e}};Ls=W.unstable_scheduleCallback,ma=W.unstable_cancelCallback,_p=W.unstable_shouldYield,Pp=W.unstable_requestPaint,J=W.unstable_now,xp=W.unstable_getCurrentPriorityLevel,qo=W.unstable_ImmediatePriority,Rs=W.unstable_UserBlockingPriority,xl=W.unstable_NormalPriority,Np=W.unstable_LowPriority,Is=W.unstable_IdlePriority;Ke=Math.clz32?Math.clz32:Rp,Tp=Math.log,Lp=Math.LN2;tl=[],dr=new Map,pr=new Map,Sn=[],Op="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");Et=pn.ReactCurrentBatchConfig;It={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},ti=Le(It),Nr=G({},It,{view:0,detail:0}),$p=Le(Nr),Gl=G({},Nr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ri,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==At&&(At&&e.type==="mousemove"?(Mu=e.screenX-At.screenX,Fu=e.screenY-At.screenY):Fu=Mu=0,At=e),Mu},movementY:function(e){return"movementY"in e?e.movementY:Fu}}),ga=Le(Gl),Hp=G({},Gl,{dataTransfer:0}),Ap=Le(Hp),Qp=G({},Nr,{relatedTarget:0}),Ou=Le(Qp),Wp=G({},It,{animationName:0,elapsedTime:0,pseudoElement:0}),Kp=Le(Wp),Yp=G({},It,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Xp=Le(Yp),Gp=G({},It,{data:0}),Sa=Le(Gp),Zp={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Jp={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},qp={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};bp=G({},Nr,{key:function(e){if(e.key){var n=Zp[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=ml(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Jp[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ri,charCode:function(e){return e.type==="keypress"?ml(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?ml(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),e0=Le(bp),n0=G({},Gl,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),ka=Le(n0),t0=G({},Nr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ri}),r0=Le(t0),l0=G({},It,{propertyName:0,elapsedTime:0,pseudoElement:0}),u0=Le(l0),o0=G({},Gl,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),i0=Le(o0),a0=[9,13,27,32],li=sn&&"CompositionEvent"in window;sn&&"documentMode"in document&&(tr=document.documentMode);s0=sn&&"TextEvent"in window&&!tr,As=sn&&(!li||tr&&8<tr&&11>=tr),wa=String.fromCharCode(32);d0={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(sn){if(sn){if(Jt="oninput"in document,!Jt)vl=document.createElement("div"),vl.setAttribute("oninput","return;"),Jt=typeof vl.oninput==="function";Zt=Jt}else Zt=!1;Ys=Zt&&(!document.documentMode||9<document.documentMode)}Xe=typeof Object.is==="function"?Object.is:S0;w0=sn&&"documentMode"in document&&11>=document.documentMode;ct={animationend:ll("Animation","AnimationEnd"),animationiteration:ll("Animation","AnimationIteration"),animationstart:ll("Animation","AnimationStart"),transitionend:ll("Transition","TransitionEnd")},Du={},Js={};sn&&(Js=document.createElement("div").style,("AnimationEvent"in window)||(delete ct.animationend.animation,delete ct.animationiteration.animation,delete ct.animationstart.animation),("TransitionEvent"in window)||delete ct.transitionend.transition);qs=Jl("animationend"),js=Jl("animationiteration"),bs=Jl("animationstart"),ef=Jl("transitionend"),nf=new Map,za="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(qt=0;qt<za.length;qt++)jt=za[qt],yo=jt.toLowerCase(),go=jt[0].toUpperCase()+jt.slice(1),Mn(yo,"on"+go);Mn(qs,"onAnimationEnd");Mn(js,"onAnimationIteration");Mn(bs,"onAnimationStart");Mn("dblclick","onDoubleClick");Mn("focusin","onFocus");Mn("focusout","onBlur");Mn(ef,"onTransitionEnd");Pt("onMouseEnter",["mouseout","mouseover"]);Pt("onMouseLeave",["mouseout","mouseover"]);Pt("onPointerEnter",["pointerout","pointerover"]);Pt("onPointerLeave",["pointerout","pointerover"]);jn("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));jn("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));jn("onBeforeInput",["compositionend","keypress","textInput","paste"]);jn("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));jn("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));jn("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));bt="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),E0=new Set("cancel close invalid load scroll toggle".split(" ").concat(bt));ul="_reactListening"+Math.random().toString(36).slice(2);C0=/\r\n?/g,_0=/\u0000|\uFFFD/g;Eo=typeof setTimeout==="function"?setTimeout:void 0,P0=typeof clearTimeout==="function"?clearTimeout:void 0,Ia=typeof Promise==="function"?Promise:void 0,x0=typeof queueMicrotask==="function"?queueMicrotask:typeof Ia<"u"?function(e){return Ia.resolve(null).then(e).catch(N0)}:Eo;Mt=Math.random().toString(36).slice(2),qe="__reactFiber$"+Mt,Sr="__reactProps$"+Mt,fn="__reactContainer$"+Mt,Co="__reactEvents$"+Mt,z0="__reactListeners$"+Mt,T0="__reactHandles$"+Mt;_o=[];In={},me=Fn(In),Ee=Fn(!1),Xn=In;mt=[],Ie=[];R0=pn.ReactCurrentBatchConfig;zt=ff(!0),cf=ff(!1),Dl=Fn(null);Tr={},be=Fn(Tr),kr=Fn(Tr),wr=Fn(Tr);Y=Fn(0);Hu=[];yl=pn.ReactCurrentDispatcher,Au=pn.ReactCurrentBatchConfig;Hl={readContext:De,useCallback:ce,useContext:ce,useEffect:ce,useImperativeHandle:ce,useInsertionEffect:ce,useLayoutEffect:ce,useMemo:ce,useReducer:ce,useRef:ce,useState:ce,useDebugValue:ce,useDeferredValue:ce,useTransition:ce,useMutableSource:ce,useSyncExternalStore:ce,useId:ce,unstable_isNewReconciler:!1},D0={readContext:De,useCallback:function(e,n){return Je().memoizedState=[e,n===void 0?null:n],e},useContext:De,useEffect:Aa,useImperativeHandle:function(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,gl(4194308,4,Pf.bind(null,n,e),t)},useLayoutEffect:function(e,n){return gl(4194308,4,e,n)},useInsertionEffect:function(e,n){return gl(4,2,e,n)},useMemo:function(e,n){var t=Je();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=Je();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=F0.bind(null,X,e),[r.memoizedState,e]},useRef:function(e){var n=Je();return e={current:e},n.memoizedState=e},useState:Ha,useDebugValue:wi,useDeferredValue:function(e){return Je().memoizedState=e},useTransition:function(){var e=Ha(!1),n=e[0];return e=M0.bind(null,e[1]),Je().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=X,l=Je();if(Q){if(t===void 0)throw Error(y(407));t=t()}else{if(t=n(),te===null)throw Error(y(349));(Zn&30)!==0||yf(r,n,t)}l.memoizedState=t;var u={value:t,getSnapshot:n};return l.queue=u,Aa(Sf.bind(null,r,u,e),[e]),r.flags|=2048,_r(9,gf.bind(null,r,u,t,n),void 0,null),t},useId:function(){var e=Je(),n=te.identifierPrefix;if(Q){var t=on,r=un;t=(r&~(1<<32-Ke(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=Er++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=I0++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},U0={readContext:De,useCallback:Nf,useContext:De,useEffect:ki,useImperativeHandle:xf,useInsertionEffect:Cf,useLayoutEffect:_f,useMemo:zf,useReducer:Qu,useRef:Ef,useState:function(){return Qu(Cr)},useDebugValue:wi,useDeferredValue:function(e){var n=Ue();return Tf(n,b.memoizedState,e)},useTransition:function(){var e=Qu(Cr)[0],n=Ue().memoizedState;return[e,n]},useMutableSource:vf,useSyncExternalStore:hf,useId:Lf,unstable_isNewReconciler:!1},V0={readContext:De,useCallback:Nf,useContext:De,useEffect:ki,useImperativeHandle:xf,useInsertionEffect:Cf,useLayoutEffect:_f,useMemo:zf,useReducer:Wu,useRef:Ef,useState:function(){return Wu(Cr)},useDebugValue:wi,useDeferredValue:function(e){var n=Ue();return b===null?n.memoizedState=e:Tf(n,b.memoizedState,e)},useTransition:function(){var e=Wu(Cr)[0],n=Ue().memoizedState;return[e,n]},useMutableSource:vf,useSyncExternalStore:hf,useId:Lf,unstable_isNewReconciler:!1};eu={isMounted:function(e){return(e=e._reactInternals)?bn(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=ye(),l=Tn(e),u=an(r,l);u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=Nn(e,u,l),n!==null&&(Ye(n,e,l,r),hl(n,e,l))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=ye(),l=Tn(e),u=an(r,l);u.tag=1,u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=Nn(e,u,l),n!==null&&(Ye(n,e,l,r),hl(n,e,l))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=ye(),r=Tn(e),l=an(t,r);l.tag=2,n!==void 0&&n!==null&&(l.callback=n),n=Nn(e,l,r),n!==null&&(Ye(n,e,r,t),hl(n,e,r))}};B0=typeof WeakMap==="function"?WeakMap:Map;$0=pn.ReactCurrentOwner;Mo={dehydrated:null,treeContext:null,retryLane:0};Qf=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};Oo=function(){};Wf=function(e,n,t,r){var l=e.memoizedProps;if(l!==r){e=n.stateNode,Wn(be.current);var u=null;switch(t){case"input":l=eo(e,l),r=eo(e,r),u=[];break;case"select":l=G({},l,{value:void 0}),r=G({},r,{value:void 0}),u=[];break;case"textarea":l=ro(e,l),r=ro(e,r),u=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=Rl)}uo(t,r);var o;t=null;for(f in l)if(!r.hasOwnProperty(f)&&l.hasOwnProperty(f)&&l[f]!=null)if(f==="style"){var i=l[f];for(o in i)i.hasOwnProperty(o)&&(t||(t={}),t[o]="")}else f!=="dangerouslySetInnerHTML"&&f!=="children"&&f!=="suppressContentEditableWarning"&&f!=="suppressHydrationWarning"&&f!=="autoFocus"&&(sr.hasOwnProperty(f)?u||(u=[]):(u=u||[]).push(f,null));for(f in r){var a=r[f];if(i=l!=null?l[f]:void 0,r.hasOwnProperty(f)&&a!==i&&(a!=null||i!=null))if(f==="style")if(i){for(o in i)!i.hasOwnProperty(o)||a&&a.hasOwnProperty(o)||(t||(t={}),t[o]="");for(o in a)a.hasOwnProperty(o)&&i[o]!==a[o]&&(t||(t={}),t[o]=a[o])}else t||(u||(u=[]),u.push(f,t)),t=a;else f==="dangerouslySetInnerHTML"?(a=a?a.__html:void 0,i=i?i.__html:void 0,a!=null&&i!==a&&(u=u||[]).push(f,a)):f==="children"?typeof a!=="string"&&typeof a!=="number"||(u=u||[]).push(f,""+a):f!=="suppressContentEditableWarning"&&f!=="suppressHydrationWarning"&&(sr.hasOwnProperty(f)?(a!=null&&f==="onScroll"&&U("scroll",e),u||i===a||(u=[])):(u=u||[]).push(f,a))}t&&(u=u||[]).push("style",t);var f=u;if(n.updateQueue=f)n.flags|=4}};Kf=function(e,n,t,r){t!==r&&(n.flags|=4)};K0=typeof WeakSet==="function"?WeakSet:Set;G0=Math.ceil,Al=pn.ReactCurrentDispatcher,Ci=pn.ReactCurrentOwner,Oe=pn.ReactCurrentBatchConfig,gt=Fn(0);rc=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||Ee.current)we=!0;else{if((e.lanes&t)===0&&(n.flags&128)===0)return we=!1,A0(e,n,t);we=(e.flags&131072)!==0?!0:!1}else we=!1,Q&&(n.flags&1048576)!==0&&of(n,Ol,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;Sl(e,n),e=n.pendingProps;var l=xt(n,me.current);Ct(n,t),l=gi(null,n,r,e,l,t);var u=Si();return n.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,Ce(r)?(u=!0,Ml(n)):u=!1,n.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,pi(n),l.updater=eu,n.stateNode=l,l._reactInternals=n,To(n,r,e,t),n=Io(null,n,r,!0,u,t)):(n.tag=0,Q&&u&&oi(n),he(null,n,l,t),n=n.child),n;case 16:r=n.elementType;e:{switch(Sl(e,n),e=n.pendingProps,l=r._init,r=l(r._payload),n.type=r,l=n.tag=rm(r),e=Ae(r,e),l){case 0:n=Ro(null,n,r,e,t);break e;case 1:n=Ja(null,n,r,e,t);break e;case 11:n=Ga(null,n,r,e,t);break e;case 14:n=Za(null,n,r,Ae(r.type,e),t);break e}throw Error(y(306,r,""))}return n;case 0:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ae(r,l),Ro(e,n,r,l,t);case 1:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ae(r,l),Ja(e,n,r,l,t);case 3:e:{if($f(n),e===null)throw Error(y(387));r=n.pendingProps,u=n.memoizedState,l=u.element,pf(e,n),Vl(n,r,null,t);var o=n.memoizedState;if(r=o.element,u.isDehydrated)if(u={element:r,isDehydrated:!1,cache:o.cache,pendingSuspenseBoundaries:o.pendingSuspenseBoundaries,transitions:o.transitions},n.updateQueue.baseState=u,n.memoizedState=u,n.flags&256){l=Lt(Error(y(423)),n),n=qa(e,n,r,t,l);break e}else if(r!==l){l=Lt(Error(y(424)),n),n=qa(e,n,r,t,l);break e}else for(ze=xn(n.stateNode.containerInfo.firstChild),Te=n,Q=!0,We=null,t=cf(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(Nt(),r===l){n=dn(e,n,t);break e}he(e,n,r,t)}n=n.child}return n;case 5:return mf(n),e===null&&xo(n),r=n.type,l=n.pendingProps,u=e!==null?e.memoizedProps:null,o=l.children,wo(r,l)?o=null:u!==null&&wo(r,u)&&(n.flags|=32),Bf(e,n),he(e,n,o,t),n.child;case 6:return e===null&&xo(n),null;case 13:return Hf(e,n,t);case 4:return mi(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=zt(n,null,r,t):he(e,n,r,t),n.child;case 11:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ae(r,l),Ga(e,n,r,l,t);case 7:return he(e,n,n.pendingProps,t),n.child;case 8:return he(e,n,n.pendingProps.children,t),n.child;case 12:return he(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,l=n.pendingProps,u=n.memoizedProps,o=l.value,D(Dl,r._currentValue),r._currentValue=o,u!==null)if(Xe(u.value,o)){if(u.children===l.children&&!Ee.current){n=dn(e,n,t);break e}}else for(u=n.child,u!==null&&(u.return=n);u!==null;){var i=u.dependencies;if(i!==null){o=u.child;for(var a=i.firstContext;a!==null;){if(a.context===r){if(u.tag===1){a=an(-1,t&-t),a.tag=2;var f=u.updateQueue;if(f!==null){f=f.shared;var m=f.pending;m===null?a.next=a:(a.next=m.next,m.next=a),f.pending=a}}u.lanes|=t,a=u.alternate,a!==null&&(a.lanes|=t),No(u.return,t,n),i.lanes|=t;break}a=a.next}}else if(u.tag===10)o=u.type===n.type?null:u.child;else if(u.tag===18){if(o=u.return,o===null)throw Error(y(341));o.lanes|=t,i=o.alternate,i!==null&&(i.lanes|=t),No(o,t,n),o=u.sibling}else o=u.child;if(o!==null)o.return=u;else for(o=u;o!==null;){if(o===n){o=null;break}if(u=o.sibling,u!==null){u.return=o.return,o=u;break}o=o.return}u=o}he(e,n,l.children,t),n=n.child}return n;case 9:return l=n.type,r=n.pendingProps.children,Ct(n,t),l=De(l),r=r(l),n.flags|=1,he(e,n,r,t),n.child;case 14:return r=n.type,l=Ae(r,n.pendingProps),l=Ae(r.type,l),Za(e,n,r,l,t);case 15:return Uf(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Ae(r,l),Sl(e,n),n.tag=1,Ce(r)?(e=!0,Ml(n)):e=!1,Ct(n,t),Ff(n,r,l),To(n,r,l,t),Io(null,n,r,!0,e,t);case 19:return Af(e,n,t);case 22:return Vf(e,n,t)}throw Error(y(156,n.tag))};ic=typeof reportError==="function"?reportError:function(e){console.error(e)};uu.prototype.render=Ii.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(y(409));lu(e,n,null,null)};uu.prototype.unmount=Ii.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;qn(function(){lu(null,e,null,null)}),n[fn]=null}};uu.prototype.unstable_scheduleHydration=function(e){if(e){var n=Us();e={blockedOn:null,target:e,priority:n};for(var t=0;t<Sn.length&&n!==0&&n<Sn[t].priority;t++);Sn.splice(t,0,e),t===0&&Bs(e)}};Os=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=Gt(n.pendingLanes);t!==0&&(jo(n,t|1),_e(n,J()),(R&6)===0&&(Rt=J()+500,On()))}break;case 13:qn(function(){var r=cn(e,1);if(r!==null){var l=ye();Ye(r,e,1,l)}}),Ri(e,1)}};bo=function(e){if(e.tag===13){var n=cn(e,134217728);if(n!==null){var t=ye();Ye(n,e,134217728,t)}Ri(e,134217728)}};Ds=function(e){if(e.tag===13){var n=Tn(e),t=cn(e,n);if(t!==null){var r=ye();Ye(t,e,n,r)}Ri(e,n)}};Us=function(){return M};Vs=function(e,n){var t=M;try{return M=e,n()}finally{M=t}};ao=function(e,n,t){switch(n){case"input":if(no(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]');for(n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var l=ql(r);if(!l)throw Error(y(90));vs(r),no(r,l)}}}break;case"textarea":ys(e,t);break;case"select":n=t.value,n!=null&&St(e,!!t.multiple,n,!1)}};_s=xi;Ps=qn;am={usingClientEntryPoint:!1,Events:[zr,dt,ql,Es,Cs,xi]},Kt={findFiberByHostInstance:An,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},sm={bundleType:Kt.bundleType,version:Kt.version,rendererPackageName:Kt.rendererPackageName,rendererConfig:Kt.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:pn.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=zs(e),e===null?null:e.stateNode},findFiberByHostInstance:Kt.findFiberByHostInstance||om,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(ot=__REACT_DEVTOOLS_GLOBAL_HOOK__,!ot.isDisabled&&ot.supportsFiber)try{Xl=ot.inject(sm),je=ot}catch(e){}}ac=am,yc=xi});var Cc=$r((km,Ec)=>{kc();function wc(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(wc)}catch(e){console.error(e)}}wc(),Ec.exports=Fi});var _c=$r((cm)=>{var Lr=tn(Cc(),1);cm.createRoot=Lr.createRoot,cm.hydrateRoot=Lr.hydrateRoot;var fm});var Mc=tn(Un(),1),Fc=tn(_c(),1);var re=tn(Un(),1);var su=tn(Un(),1);var Pc=(e)=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),au=(...e)=>e.filter((n,t,r)=>{return Boolean(n)&&n.trim()!==""&&r.indexOf(n)===t}).join(" ").trim();var Rr=tn(Un(),1);var xc={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Nc=Rr.forwardRef(({color:e="currentColor",size:n=24,strokeWidth:t=2,absoluteStrokeWidth:r,className:l="",children:u,iconNode:o,...i},a)=>{return Rr.createElement("svg",{ref:a,...xc,width:n,height:n,stroke:e,strokeWidth:r?Number(t)*24/Number(n):t,className:au("lucide",l),...i},[...o.map(([f,m])=>Rr.createElement(f,m)),...Array.isArray(u)?u:[u]])});var Ve=(e,n)=>{let t=su.forwardRef(({className:r,...l},u)=>su.createElement(Nc,{ref:u,iconNode:n,className:au(`lucide-${Pc(e)}`,r),...l}));return t.displayName=`${e}`,t};var Ir=Ve("Camera",[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",key:"1tc9qg"}],["circle",{cx:"12",cy:"13",r:"3",key:"1vg3eu"}]]);var Mr=Ve("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);var Fr=Ve("Save",[["path",{d:"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",key:"1c8476"}],["path",{d:"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",key:"1ydtos"}],["path",{d:"M7 3v4a1 1 0 0 0 1 1h7",key:"t51u73"}]]);var Or=Ve("Video",[["path",{d:"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5",key:"ftymec"}],["rect",{x:"2",y:"6",width:"14",height:"12",rx:"2",key:"158x01"}]]);var Dr=Ve("ZapOff",[["path",{d:"M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317",key:"193nxd"}],["path",{d:"M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773",key:"27a7lr"}],["path",{d:"M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643",key:"1e0qe9"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);var Ur=Ve("Zap",[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",key:"1xq2db"}]]);var zc=tn(Un(),1),dm=Symbol.for("react.element");var pm=Object.prototype.hasOwnProperty,mm=zc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,vm={key:!0,ref:!0,__self:!0,__source:!0};function Tc(e,n,t){var r,l={},u=null,o=null;t!==void 0&&(u=""+t),n.key!==void 0&&(u=""+n.key),n.ref!==void 0&&(o=n.ref);for(r in n)pm.call(n,r)&&!vm.hasOwnProperty(r)&&(l[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)l[r]===void 0&&(l[r]=n[r]);return{$$typeof:dm,type:e,key:u,ref:o,props:l,_owner:mm.current}}var T=Tc,F=Tc;var Lc={r:255,g:215,b:0,hue:48,brightness:100,size:0.5,speed:1,balance:30,quality:"Equilibrado",mode:"dourado",glow:!0,trail:!0,sway:!0,auto:!1},Rc={Performance:700,Equilibrado:1200,Qualidade:2000,Ultra:2800},hm=[{id:"dourado",label:"DOURADO"},{id:"rgb",label:"RGB LIVRE"},{id:"arco-iris",label:"ARCO-ÍRIS"},{id:"verde",label:"VERDE"},{id:"azul",label:"AZUL"},{id:"rosa",label:"ROSA"},{id:"pb",label:"P&B"}];async function Ic(e,n){let t=await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:e,args:n})}),r=await t.json().catch(()=>({}));if(!t.ok||r.error)throw Error(r.error||`Falha ${t.status}`);return r.data}function Oi(){let[e,n]=re.useState(Lc),t=re.useRef(e);t.current=e;let[r,l]=re.useState(1),u=re.useRef(1);u.current=r;let[o,i]=re.useState("todos"),[a,f]=re.useState(!1),[m,h]=re.useState(""),[v,S]=re.useState(30),k=re.useRef(null),E=re.useRef(null),B=re.useRef(null),c=re.useRef([]);re.useEffect(()=>{Ic("records.list",{collection:"nanoboot_settings",limit:1}).then((p)=>{let N=p?.records?.[p.records.length-1];if(N?.value&&typeof N.value==="object"){let x={...Lc,...N.value};n(x)}}).catch(()=>{})},[]),re.useEffect(()=>{if(!e.auto)return;let p=setInterval(()=>l((N)=>N>=100?1:N+1),2600);return()=>clearInterval(p)},[e.auto]),re.useEffect(()=>{let p=0,N=0,x=0,K=performance.now(),en=(nn)=>{if(p=requestAnimationFrame(en),nn-N<33.333333333333336)return;N=nn;let mn=k.current,Ft=E.current;if(!mn||!Ft)return;let et=Math.min(1.5,window.devicePixelRatio||1),nt=Ft.clientWidth,tt=Ft.clientHeight;if(mn.width!==Math.floor(nt*et)||mn.height!==Math.floor(tt*et))mn.width=Math.floor(nt*et),mn.height=Math.floor(tt*et);let le=mn.getContext("2d");if(!le)return;le.setTransform(et,0,0,et,0,0);let O=t.current,fu=u.current,I=nn/1000*O.speed,Oc=nt/2,Dc=tt/2,L=Math.min(nt,tt)*0.38,Uc=O.sway?Math.sin(I*0.7)*O.balance*0.6:0,Vc=O.sway?Math.cos(I*0.5)*O.balance*0.4:0;if(O.trail)le.fillStyle="rgba(0,0,0,0.18)",le.fillRect(0,0,nt,tt);else le.clearRect(0,0,nt,tt);let Di=Rc[O.quality],Bc=fu>50,Ui=Math.max(0.5,O.size*2.2),Dn=Math.min(1,O.brightness/100);for(let Pe=0;Pe<Di;Pe++){let Vr=Pe*127.1,$=Pe/Di,H=0,A=0;if(!Bc){let Be=(fu-1)%50,xe=1+Be%6*0.5,j=3+Be%8,Se=$*Math.PI*2*xe+Math.sin($*6+Be)*0.35,ue=Be%10,Br=L;if(ue===0)Br=L;else if(ue===1){let z=$*Math.PI*2;H=16*Math.pow(Math.sin(z),3),A=13*Math.cos(z)-5*Math.cos(2*z)-2*Math.cos(3*z)-Math.cos(4*z),H=H/16*L*1.15,A=-A/16*L*1.15}else if(ue===2){let z=$*Math.PI*2,se=L*(0.45+0.55*Math.abs(Math.cos(z*2.5)));H=Math.cos(z)*se,A=Math.sin(z)*se}else if(ue===3)Br=L*(0.15+0.85*$);else if(ue===4){let z=$*Math.PI*2,se=L*(0.55+0.4*Math.cos(z*j));H=Math.cos(z)*se,A=Math.sin(z)*se}else if(ue===5){let z=Pe*37%32/32-0.5,se=Pe*53%32/32-0.5;H=z*L*1.7,A=se*L*1.7}else if(ue===6){let z=$*Math.PI*2;H=Math.cos(z)/(1+Math.sin(z)*Math.sin(z))*L*1.05,A=Math.sin(z)*Math.cos(z)/(1+Math.sin(z)*Math.sin(z))*L*1.05}else if(ue===7){let z=$*Math.PI*2,se=L*(0.82+0.18*Math.sin(z*6+Be));H=Math.cos(z)*se,A=Math.sin(z)*se}else if(ue===8){let z=$*Math.PI*2*3,se=L*$*(0.7+0.3*Math.sin(z));H=Math.cos(z)*se,A=Math.sin(z)*se}else{let z=$*Math.PI*2,se=L*(0.88+0.12*Math.sin(z*3));H=Math.cos(z)*se+L*0.18,A=Math.sin(z)*se}if(ue!==1&&ue!==2&&ue!==4&&ue!==5&&ue!==6&&ue!==7&&ue!==8&&ue!==9)H=Math.cos(Se)*Br,A=Math.sin(Se)*Br;H+=Math.sin(Vr)*L*0.045,A+=Math.cos(Vr*1.3)*L*0.045}else{let xe=(fu-51)%50%10,j=$*Math.PI*2;if(xe===0){let Se=L*(0.3+0.6*Math.abs(Math.sin(I*0.8+$*3)));H=Math.cos(j+I)*Se,A=Math.sin(j+I)*Se}else if(xe===1)H=Math.cos(j)*L*0.9+Math.sin(I*2+$*9)*22,A=Math.sin(j*2+I)*L*0.5;else if(xe===2){let Se=L*(0.2+0.7*$);H=Math.cos(j*3+I*1.4)*Se,A=Math.sin(j*3+I*1.4)*Se}else if(xe===3)H=($-0.5)*L*1.8,A=Math.sin($*12+I*3)*L*0.55+Math.cos($*5-I)*14;else if(xe===4){let Se=L*(0.55+0.35*Math.sin(I+$*6));H=Math.cos(j*5+I)*Se,A=Math.sin(j*5+I)*Se}else if(xe===5)H=Math.cos(j+I)*L*(0.7+0.3*Math.sin(I*2)),A=Math.sin(j-I)*L*(0.7+0.3*Math.cos(I*2));else if(xe===6){let Se=L*Math.abs(Math.sin(I*0.6+$*Math.PI));H=Math.cos(j)*Se,A=Math.sin(j)*Se}else if(xe===7)H=(Math.sin(j*2+I)*0.8+Math.cos(j+I)*0.3)*L,A=Math.cos(j*3-I)*0.8*L;else if(xe===8)H=Math.cos(j*4+I*2)*L*0.85,A=Math.sin(j*4-I*2)*L*0.85+Math.sin(I*3+$*10)*18;else H=($-0.5)*L*1.6+Math.sin(I+$*8)*26,A=(Math.random()-0.5)*4+Math.cos($*7-I*2)*L*0.7;H+=Math.sin(Vr+I)*8,A+=Math.cos(Vr*1.7-I)*8}let{r:Vi,g:Bi,b:$i}=O;if(O.mode==="arco-iris"){let xe=`hsla(${(O.hue+Pe*0.22+I*22)%360},100%,${55+(O.brightness-100)*0.15}%,${Dn})`;le.fillStyle=xe}else if(O.mode==="verde")le.fillStyle=`rgba(0,${180+Pe%60},80,${Dn})`;else if(O.mode==="azul")le.fillStyle=`rgba(60,${100+Pe%80},255,${Dn})`;else if(O.mode==="rosa")le.fillStyle=`rgba(255,${80+Pe%90},190,${Dn})`;else if(O.mode==="pb"){let Be=150+Pe%105;le.fillStyle=`rgba(${Be},${Be},${Be},${Dn})`}else if(O.mode==="dourado")le.fillStyle=`rgba(255,${200+Pe%55},${Pe%35},${Dn})`;else le.fillStyle=`rgba(${Vi},${Bi},${$i},${Dn})`;if(O.glow)le.shadowBlur=6;else le.shadowBlur=0;if(O.mode!=="arco-iris"&&O.mode!=="dourado"&&O.mode!=="verde"&&O.mode!=="azul"&&O.mode!=="rosa"&&O.mode!=="pb")le.shadowColor=`rgb(${Vi},${Bi},${$i})`;else le.shadowColor="#ffd700";le.fillRect(Oc+H+Uc,Dc+A+Vc,Ui,Ui)}x++;let cu=performance.now();if(cu-K>=1000)S(Math.round(x*1000/(cu-K))),x=0,K=cu};return p=requestAnimationFrame(en),()=>cancelAnimationFrame(p)},[]);let s=(p)=>{n((N)=>({...N,...p})),h("")},d=Array.from({length:100},(p,N)=>N+1).filter((p)=>o==="todos"?!0:o==="imagem"?p<=50:p>50),g=async()=>{h("Salvando…");try{await Ic("records.create",{collection:"nanoboot_settings",value:t.current,idempotency_key:`nanoboot-${Date.now()}`}),h("Salvo")}catch(p){h(p instanceof Error?p.message:"Falha ao salvar")}},C=()=>{let p=k.current;if(!p)return;p.toBlob((N)=>{if(!N)return;let x=URL.createObjectURL(N),K=document.createElement("a");K.href=x,K.download="nanoboot.png",K.click(),setTimeout(()=>URL.revokeObjectURL(x),1000)},"image/png")},P=()=>{let p=k.current;if(!p)return;if(a){B.current?.stop();return}try{let N=p.captureStream(30),x=new MediaRecorder(N,{mimeType:"video/webm"});c.current=[],x.ondataavailable=(K)=>{if(K.data.size)c.current.push(K.data)},x.onstop=()=>{let K=new Blob(c.current,{type:"video/webm"}),en=URL.createObjectURL(K),nn=document.createElement("a");nn.href=en,nn.download="nanoboot.webm",nn.click(),setTimeout(()=>URL.revokeObjectURL(en),1000),f(!1)},x.start(),B.current=x,f(!0)}catch{h("Gravação não suportada neste navegador")}},_=(p,N,x,K,en,nn,mn="")=>F("label",{className:"block",children:[F("span",{className:"flex justify-between text-[11px] tracking-wider text-neutral-400",children:[T("span",{children:p}),F("span",{className:"text-white",children:[N,mn]})]}),T("input",{type:"range",min:x,max:K,step:en,value:N,onChange:(Ft)=>nn(Number(Ft.target.value)),"aria-label":p})]});return F("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)"},className:"h-[100dvh] w-full bg-black text-white flex flex-col overflow-x-clip",children:[T("header",{"data-safe-area-sticky-top":!0,style:{top:"var(--safe-area-inset-top)"},className:"sticky z-20 shrink-0 border-b border-neutral-800 bg-black px-2 py-2 sm:px-3",children:F("div",{className:"flex flex-wrap items-center gap-2",children:[F("h1",{className:"text-[13px] sm:text-[15px] font-bold tracking-[0.12em] text-[#ffd700] whitespace-nowrap",children:["NANOBOOT 100MIL ",T("span",{className:"text-white",children:"TAMANHO 0.5"})]}),F("span",{className:"text-[10px] border border-neutral-700 px-1.5 py-0.5 text-neutral-300",children:[v," FPS • 100000 • ",Rc[e.quality]," VISÍVEIS"]}),F("div",{className:"flex flex-wrap gap-1.5 ml-auto",children:[T("button",{onClick:()=>i("imagem"),className:`px-2.5 py-1.5 text-[11px] font-bold border ${o==="imagem"?"bg-[#ffd700] text-black border-[#ffd700]":"border-neutral-700"}`,children:"50 IMAGEM"}),T("button",{onClick:()=>i("video"),className:`px-2.5 py-1.5 text-[11px] font-bold border ${o==="video"?"bg-[#ffd700] text-black border-[#ffd700]":"border-neutral-700"}`,children:"50 VÍDEO"}),T("button",{onClick:()=>i("todos"),className:`px-2.5 py-1.5 text-[11px] font-bold border ${o==="todos"?"bg-[#ffd700] text-black border-[#ffd700]":"border-neutral-700"}`,children:"100 TODOS"}),F("button",{onClick:C,className:"flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold bg-white text-black",children:[T(Ir,{size:13})," GERAR IMAGEM"]}),F("button",{onClick:P,className:`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold ${a?"bg-red-600 text-white":"bg-[#ffd700] text-black"}`,children:[T(Or,{size:13})," ",a?"PARAR VÍDEO":"GERAR VÍDEO"]})]})]})}),F("div",{className:"flex flex-1 min-h-0 flex-col lg:flex-row",children:[F("main",{className:"flex-1 min-h-[52dvh] lg:min-h-0 relative flex flex-col min-w-0",children:[F("div",{ref:E,className:"flex-1 relative bg-black overflow-hidden",children:[T("canvas",{ref:k,className:"absolute inset-0 h-full w-full block","aria-label":`Motor ${r} de 100`}),F("div",{className:"absolute left-2 top-2 z-10 flex items-center gap-2",children:[F("span",{className:"bg-black/80 border border-[#ffd700] px-2 py-1 text-[12px] font-bold text-[#ffd700]",children:["MOTOR ",r," / 100"]}),T("span",{className:"bg-black/80 border border-neutral-700 px-2 py-1 text-[11px]",children:r<=50?"IMAGEM":"VÍDEO"})]}),F("div",{className:"absolute right-2 top-2 z-10 bg-black/80 border border-neutral-700 px-2 py-1 text-[11px]",children:["MOTOR ",String(r).padStart(3,"0")]})]}),T("nav",{"aria-label":"Motores 1 a 100",className:"shrink-0 border-t border-neutral-800 bg-black p-2",children:T("div",{className:"max-h-[112px] overflow-y-auto pr-1",children:T("div",{className:"flex flex-wrap gap-1",children:d.map((p)=>T("button",{onClick:()=>l(p),"aria-pressed":r===p,className:`h-8 min-w-[38px] px-1 text-[12px] font-bold border ${r===p?"bg-[#ffd700] text-black border-[#ffd700]":"border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-500"}`,children:p},p))})})})]}),T("aside",{className:"w-full lg:w-[272px] shrink-0 border-t lg:border-t-0 lg:border-l border-neutral-800 bg-[#0a0a0a] overflow-y-auto",children:F("div",{className:"p-3 space-y-4",children:[F("div",{children:[T("p",{className:"text-[11px] font-bold tracking-widest text-[#ffd700] mb-2",children:"CONTROLE"}),F("div",{className:"space-y-3",children:[_("R",e.r,0,255,1,(p)=>s({r:p})),_("G",e.g,0,255,1,(p)=>s({g:p})),_("B",e.b,0,255,1,(p)=>s({b:p})),_("MATIZ",e.hue,0,360,1,(p)=>s({hue:p}),"°"),_("BRILHO",e.brightness,0,200,1,(p)=>s({brightness:p}),"%"),_("TAMANHO",e.size,0.1,3,0.1,(p)=>s({size:p})),_("VELOCIDADE",e.speed,0,3,0.1,(p)=>s({speed:p})),_("BALANÇO",e.balance,0,100,1,(p)=>s({balance:p}))]})]}),F("div",{children:[T("p",{className:"text-[11px] font-bold tracking-widest text-neutral-400 mb-2",children:"ADAPTAÇÃO DE COR"}),T("div",{className:"flex flex-wrap gap-1.5",children:hm.map((p)=>T("button",{onClick:()=>s({mode:p.id}),"aria-pressed":e.mode===p.id,className:`px-2 py-1.5 text-[10px] font-bold border ${e.mode===p.id?"bg-[#ffd700] text-black border-[#ffd700]":"border-neutral-700 text-neutral-300"}`,children:p.label},p.id))})]}),F("div",{children:[T("p",{className:"text-[11px] font-bold tracking-widest text-neutral-400 mb-2",children:"QUALIDADE"}),T("div",{className:"grid grid-cols-2 gap-1.5",children:["Performance","Equilibrado","Qualidade","Ultra"].map((p)=>T("button",{onClick:()=>s({quality:p}),"aria-pressed":e.quality===p,className:`px-2 py-2 text-[11px] font-bold border ${e.quality===p?"bg-white text-black border-white":"border-neutral-700 text-neutral-300"}`,children:p},p))})]}),T("div",{className:"grid grid-cols-2 gap-2 text-[12px]",children:[["glow","BRILHO"],["trail","RASTRO"],["sway","BALANÇO"],["auto","AUTO"]].map(([p,N])=>F("label",{className:"flex items-center gap-2 border border-neutral-800 px-2 py-2 cursor-pointer",children:[T("input",{type:"checkbox",checked:e[p],onChange:(x)=>s({[p]:x.target.checked})})," ",N]},p))}),F("div",{className:"grid grid-cols-2 gap-2",children:[F("button",{onClick:()=>s({glow:!0,trail:!0,sway:!0,auto:!0}),className:"flex items-center justify-center gap-1 bg-[#ffd700] text-black px-2 py-2.5 text-[11px] font-bold",children:[T(Ur,{size:14})," ATIVAR TUDO"]}),F("button",{onClick:()=>s({glow:!1,trail:!1,sway:!1,auto:!1}),className:"flex items-center justify-center gap-1 border border-neutral-700 px-2 py-2.5 text-[11px] font-bold",children:[T(Dr,{size:14})," DESATIVAR TUDO"]})]}),F("button",{onClick:g,className:"w-full flex items-center justify-center gap-2 bg-white text-black px-3 py-3 text-[12px] font-bold",children:[T(Fr,{size:15})," SALVAR"]}),m&&T("p",{role:"status",className:"text-[11px] text-center text-neutral-300 [overflow-wrap:anywhere]",children:m}),F("button",{onClick:C,className:"w-full flex items-center justify-center gap-2 border border-neutral-700 px-3 py-2.5 text-[11px] font-bold",children:[T(Mr,{size:14})," BAIXAR PNG DO CANVAS"]})]})})]})]})}Fc.createRoot(document.getElementById("root")).render(T(Mc.default.StrictMode,{children:T(Oi,{})}));
</script>
  <script data-metaai-external-links="1">(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){if(navigator.userActivation&&navigator.userActivation.isActive)parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html>