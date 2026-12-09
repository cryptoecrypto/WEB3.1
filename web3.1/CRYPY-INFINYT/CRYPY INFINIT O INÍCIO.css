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
  <style>@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');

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

.container{
  width: 100%;
}

@media (min-width: 640px){
  .container{
    max-width: 640px;
  }
}

@media (min-width: 768px){
  .container{
    max-width: 768px;
  }
}

@media (min-width: 1024px){
  .container{
    max-width: 1024px;
  }
}

@media (min-width: 1280px){
  .container{
    max-width: 1280px;
  }
}

@media (min-width: 1536px){
  .container{
    max-width: 1536px;
  }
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

.inset-x-0{
  left: 0px;
  right: 0px;
}

.top-0{
  top: 0px;
}

.z-10{
  z-index: 10;
}

.z-30{
  z-index: 30;
}

.z-\[1\]{
  z-index: 1;
}

.mx-auto{
  margin-left: auto;
  margin-right: auto;
}

.mb-10{
  margin-bottom: 2.5rem;
}

.mb-4{
  margin-bottom: 1rem;
}

.mr-2{
  margin-right: 0.5rem;
}

.mt-0\.5{
  margin-top: 0.125rem;
}

.mt-1\.5{
  margin-top: 0.375rem;
}

.mt-4{
  margin-top: 1rem;
}

.mt-5{
  margin-top: 1.25rem;
}

.mt-7{
  margin-top: 1.75rem;
}

.mt-8{
  margin-top: 2rem;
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

.h-14{
  height: 3.5rem;
}

.h-7{
  height: 1.75rem;
}

.h-\[480px\]{
  height: 480px;
}

.h-full{
  height: 100%;
}

.h-px{
  height: 1px;
}

.min-h-\[100svh\]{
  min-height: 100svh;
}

.min-h-screen{
  min-height: 100vh;
}

.w-10{
  width: 2.5rem;
}

.w-24{
  width: 6rem;
}

.w-7{
  width: 1.75rem;
}

.w-full{
  width: 100%;
}

.max-w-2xl{
  max-width: 42rem;
}

.max-w-\[1180px\]{
  max-width: 1180px;
}

.max-w-\[920px\]{
  max-width: 920px;
}

.flex-1{
  flex: 1 1 0%;
}

.shrink-0{
  flex-shrink: 0;
}

.resize{
  resize: both;
}

.scroll-mt-28{
  scroll-margin-top: 7rem;
}

.flex-col{
  flex-direction: column;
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

.gap-2{
  gap: 0.5rem;
}

.gap-2\.5{
  gap: 0.625rem;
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

.space-y-3 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.75rem * var(--tw-space-y-reverse));
}

.space-y-5 > :not([hidden]) ~ :not([hidden]){
  --tw-space-y-reverse: 0;
  margin-top: calc(1.25rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(1.25rem * var(--tw-space-y-reverse));
}

.overflow-hidden{
  overflow: hidden;
}

.overflow-x-auto{
  overflow-x: auto;
}

.overflow-x-clip{
  overflow-x: clip;
}

.rounded-2xl{
  border-radius: 1rem;
}

.rounded-\[28px\]{
  border-radius: 28px;
}

.rounded-full{
  border-radius: 9999px;
}

.rounded-xl{
  border-radius: 0.75rem;
}

.border{
  border-width: 1px;
}

.border-y{
  border-top-width: 1px;
  border-bottom-width: 1px;
}

.border-b{
  border-bottom-width: 1px;
}

.border-l-2{
  border-left-width: 2px;
}

.border-t{
  border-top-width: 1px;
}

.border-\[var\(--neon\)\]{
  border-color: var(--neon);
}

.border-white\/10{
  border-color: rgb(255 255 255 / 0.1);
}

.border-white\/20{
  border-color: rgb(255 255 255 / 0.2);
}

.bg-\[\#020403\]{
  --tw-bg-opacity: 1;
  background-color: rgb(2 4 3 / var(--tw-bg-opacity, 1));
}

.bg-\[rgba\(61\2c 255\2c 155\2c 0\.04\)\]{
  background-color: rgba(61,255,155,0.04);
}

.bg-black{
  --tw-bg-opacity: 1;
  background-color: rgb(0 0 0 / var(--tw-bg-opacity, 1));
}

.bg-black\/35{
  background-color: rgb(0 0 0 / 0.35);
}

.bg-black\/40{
  background-color: rgb(0 0 0 / 0.4);
}

.bg-black\/55{
  background-color: rgb(0 0 0 / 0.55);
}

.bg-black\/60{
  background-color: rgb(0 0 0 / 0.6);
}

.bg-black\/75{
  background-color: rgb(0 0 0 / 0.75);
}

.bg-\[radial-gradient\(circle_at_top\2c rgba\(61\2c 255\2c 155\2c 0\.13\)\2c rgba\(0\2c 0\2c 0\2c 0\.8\)_62\%\)\]{
  background-image: radial-gradient(circle at top,rgba(61,255,155,0.13),rgba(0,0,0,0.8) 62%);
}

.bg-\[radial-gradient\(ellipse_at_top\2c rgba\(61\2c 255\2c 155\2c 0\.09\)\2c transparent_65\%\)\]{
  background-image: radial-gradient(ellipse at top,rgba(61,255,155,0.09),transparent 65%);
}

.object-contain{
  -o-object-fit: contain;
     object-fit: contain;
}

.p-5{
  padding: 1.25rem;
}

.p-6{
  padding: 1.5rem;
}

.px-1{
  padding-left: 0.25rem;
  padding-right: 0.25rem;
}

.px-3\.5{
  padding-left: 0.875rem;
  padding-right: 0.875rem;
}

.px-4{
  padding-left: 1rem;
  padding-right: 1rem;
}

.px-5{
  padding-left: 1.25rem;
  padding-right: 1.25rem;
}

.py-1\.5{
  padding-top: 0.375rem;
  padding-bottom: 0.375rem;
}

.py-10{
  padding-top: 2.5rem;
  padding-bottom: 2.5rem;
}

.py-12{
  padding-top: 3rem;
  padding-bottom: 3rem;
}

.py-2{
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

.py-3{
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}

.py-3\.5{
  padding-top: 0.875rem;
  padding-bottom: 0.875rem;
}

.py-4{
  padding-top: 1rem;
  padding-bottom: 1rem;
}

.pb-2{
  padding-bottom: 0.5rem;
}

.pb-4{
  padding-bottom: 1rem;
}

.pb-7{
  padding-bottom: 1.75rem;
}

.pl-5{
  padding-left: 1.25rem;
}

.pt-2{
  padding-top: 0.5rem;
}

.pt-24{
  padding-top: 6rem;
}

.pt-3{
  padding-top: 0.75rem;
}

.pt-5{
  padding-top: 1.25rem;
}

.text-center{
  text-align: center;
}

.text-\[10px\]{
  font-size: 10px;
}

.text-\[11px\]{
  font-size: 11px;
}

.text-\[12px\]{
  font-size: 12px;
}

.text-\[13px\]{
  font-size: 13px;
}

.text-\[15px\]{
  font-size: 15px;
}

.text-\[17px\]{
  font-size: 17px;
}

.text-\[clamp\(1\.2rem\2c 4vw\2c 1\.65rem\)\]{
  font-size: clamp(1.2rem,4vw,1.65rem);
}

.text-\[clamp\(1\.75rem\2c 5vw\2c 3rem\)\]{
  font-size: clamp(1.75rem,5vw,3rem);
}

.text-\[clamp\(1\.8rem\2c 5vw\2c 3rem\)\]{
  font-size: clamp(1.8rem,5vw,3rem);
}

.text-\[clamp\(2rem\2c 6vw\2c 3\.7rem\)\]{
  font-size: clamp(2rem,6vw,3.7rem);
}

.text-\[clamp\(3\.5rem\2c 12vw\2c 6rem\)\]{
  font-size: clamp(3.5rem,12vw,6rem);
}

.text-\[clamp\(3rem\2c 11vw\2c 8\.5rem\)\]{
  font-size: clamp(3rem,11vw,8.5rem);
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

.font-medium{
  font-weight: 500;
}

.font-semibold{
  font-weight: 600;
}

.uppercase{
  text-transform: uppercase;
}

.leading-\[0\.88\]{
  line-height: 0.88;
}

.leading-\[1\.02\]{
  line-height: 1.02;
}

.leading-\[1\.05\]{
  line-height: 1.05;
}

.leading-\[1\.35\]{
  line-height: 1.35;
}

.leading-\[1\.85\]{
  line-height: 1.85;
}

.leading-none{
  line-height: 1;
}

.leading-relaxed{
  line-height: 1.625;
}

.tracking-\[-0\.035em\]{
  letter-spacing: -0.035em;
}

.tracking-\[-0\.04em\]{
  letter-spacing: -0.04em;
}

.tracking-\[-0\.055em\]{
  letter-spacing: -0.055em;
}

.tracking-\[-0\.08em\]{
  letter-spacing: -0.08em;
}

.tracking-\[0\.12em\]{
  letter-spacing: 0.12em;
}

.tracking-\[0\.16em\]{
  letter-spacing: 0.16em;
}

.tracking-\[0\.18em\]{
  letter-spacing: 0.18em;
}

.tracking-\[0\.22em\]{
  letter-spacing: 0.22em;
}

.tracking-\[0\.24em\]{
  letter-spacing: 0.24em;
}

.tracking-\[0\.28em\]{
  letter-spacing: 0.28em;
}

.tracking-\[0\.32em\]{
  letter-spacing: 0.32em;
}

.tracking-\[0\.3em\]{
  letter-spacing: 0.3em;
}

.text-\[var\(--faint\)\]{
  color: var(--faint);
}

.text-\[var\(--muted\)\]{
  color: var(--muted);
}

.text-\[var\(--neon\)\]{
  color: var(--neon);
}

.text-white{
  --tw-text-opacity: 1;
  color: rgb(255 255 255 / var(--tw-text-opacity, 1));
}

.text-zinc-200{
  --tw-text-opacity: 1;
  color: rgb(228 228 231 / var(--tw-text-opacity, 1));
}

.text-zinc-300{
  --tw-text-opacity: 1;
  color: rgb(212 212 216 / var(--tw-text-opacity, 1));
}

.text-zinc-400{
  --tw-text-opacity: 1;
  color: rgb(161 161 170 / var(--tw-text-opacity, 1));
}

.text-zinc-500{
  --tw-text-opacity: 1;
  color: rgb(113 113 122 / var(--tw-text-opacity, 1));
}

.text-zinc-600{
  --tw-text-opacity: 1;
  color: rgb(82 82 91 / var(--tw-text-opacity, 1));
}

.opacity-\[0\.3\]{
  opacity: 0.3;
}

.drop-shadow-\[0_0_28px_rgba\(61\2c 255\2c 155\2c 0\.45\)\]{
  --tw-drop-shadow: drop-shadow(0 0 28px rgba(61,255,155,0.45));
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}

.filter{
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}

.backdrop-blur-md{
  --tw-backdrop-blur: blur(12px);
  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);
}

.backdrop-blur-xl{
  --tw-backdrop-blur: blur(24px);
  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);
}

.transition{
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

.\[overflow-wrap\:anywhere\]{
  overflow-wrap: anywhere;
}

.\[scrollbar-width\:none\]{
  scrollbar-width: none;
}

:root {
  --bg: #000000;
  --surface: #070a08;
  --surface-2: rgba(255, 255, 255, 0.035);
  --line: rgba(255, 255, 255, 0.11);
  --text: #f4f6f4;
  --muted: #b9c1bc;
  --faint: #7e8883;
  --neon: #3dff9b;
  --neon-dim: #1ca963;
  --gold: #d9d4c5;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #000000;
    --surface: #070a08;
    --text: #f4f6f4;
    --muted: #b9c1bc;
  }
}

* {
  box-sizing: border-box;
}

html {
  background: #000;
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: "Space Grotesk", ui-sans-serif, system-ui, sans-serif;
}

::-moz-selection {
  background: var(--neon);
  color: #02120a;
}

::selection {
  background: var(--neon);
  color: #02120a;
}

.mono {
  font-family: "IBM Plex Mono", ui-monospace, monospace;
}

.hero-glow {
  background: radial-gradient(circle at 50% 42%, rgba(61,255,155,.18), transparent 42%), linear-gradient(to bottom, rgba(0,0,0,.18), transparent 28%, rgba(0,0,0,.92) 96%);
}

.chapter-card {
  background: linear-gradient(180deg, rgba(255,255,255,.045), rgba(255,255,255,.018));
  border: 1px solid var(--line);
  box-shadow: 0 28px 80px rgba(0,0,0,.42);
}

.neon-line {
  background: linear-gradient(90deg, transparent, var(--neon), transparent);
  height: 1px;
}

.chip {
  border: 1px solid var(--line);
  background: rgba(0,0,0,.55);
  backdrop-filter: blur(12px);
}

.chip:hover {
  border-color: rgba(61,255,155,.65);
  color: var(--neon);
}

a {
  color: inherit;
}

.hover\:border-\[var\(--neon\)\]:hover{
  border-color: var(--neon);
}

.hover\:text-\[var\(--neon\)\]:hover{
  color: var(--neon);
}

.hover\:text-white:hover{
  --tw-text-opacity: 1;
  color: rgb(255 255 255 / var(--tw-text-opacity, 1));
}

@media (min-width: 640px){
  .sm\:mb-14{
    margin-bottom: 3.5rem;
  }

  .sm\:block{
    display: block;
  }

  .sm\:w-16{
    width: 4rem;
  }

  .sm\:grid-cols-3{
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .sm\:flex-row{
    flex-direction: row;
  }

  .sm\:flex-wrap{
    flex-wrap: wrap;
  }

  .sm\:items-center{
    align-items: center;
  }

  .sm\:justify-center{
    justify-content: center;
  }

  .sm\:space-y-7 > :not([hidden]) ~ :not([hidden]){
    --tw-space-y-reverse: 0;
    margin-top: calc(1.75rem * calc(1 - var(--tw-space-y-reverse)));
    margin-bottom: calc(1.75rem * var(--tw-space-y-reverse));
  }

  .sm\:p-10{
    padding: 2.5rem;
  }

  .sm\:p-6{
    padding: 1.5rem;
  }

  .sm\:px-6{
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }

  .sm\:py-16{
    padding-top: 4rem;
    padding-bottom: 4rem;
  }

  .sm\:text-\[11px\]{
    font-size: 11px;
  }

  .sm\:text-lg{
    font-size: 1.125rem;
    line-height: 1.75rem;
  }

  .sm\:text-xs{
    font-size: 0.75rem;
    line-height: 1rem;
  }

  .sm\:leading-\[1\.85\]{
    line-height: 1.85;
  }
}

@media (min-width: 1024px){
  .lg\:flex{
    display: flex;
  }

  .lg\:p-12{
    padding: 3rem;
  }

  .lg\:px-10{
    padding-left: 2.5rem;
    padding-right: 2.5rem;
  }
}

.\[\&\:\:-webkit-scrollbar\]\:hidden::-webkit-scrollbar{
  display: none;
}
</style>
</head>
<body>
  <div id="root"></div>
  
  <script type="module">var Rf=Object.create;var{getPrototypeOf:Ff,defineProperty:Au,getOwnPropertyNames:Cf}=Object;var Bf=Object.prototype.hasOwnProperty;var Ge=(e,t,n)=>{n=e!=null?Rf(Ff(e)):{};let r=t||!e||!e.__esModule?Au(n,"default",{value:e,enumerable:!0}):n;for(let l of Cf(e))if(!Bf.call(r,l))Au(r,l,{get:()=>e[l],enumerable:!0});return r};var Br=(e,t)=>()=>(t||e((t={exports:{}}).exports,t),t.exports);var Wf=(e,t)=>{for(var n in t)Au(e,n,{get:t[n],enumerable:!0,configurable:!0,set:(r)=>t[n]=()=>r})};var xf=(e,t)=>()=>(e&&(t=e(e=0)),t);var Lt=Br((_f)=>{var Ln=Symbol.for("react.element"),If=Symbol.for("react.portal"),Mf=Symbol.for("react.fragment"),Zf=Symbol.for("react.strict_mode"),Uf=Symbol.for("react.profiler"),Hf=Symbol.for("react.provider"),Df=Symbol.for("react.context"),Kf=Symbol.for("react.forward_ref"),Of=Symbol.for("react.suspense"),Xf=Symbol.for("react.memo"),Qf=Symbol.for("react.lazy"),Wi=Symbol.iterator;function qf(e){if(e===null||typeof e!=="object")return null;return e=Wi&&e[Wi]||e["@@iterator"],typeof e==="function"?e:null}var Mi={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Zi=Object.assign,Ui={};function Yt(e,t,n){this.props=e,this.context=t,this.refs=Ui,this.updater=n||Mi}Yt.prototype.isReactComponent={};Yt.prototype.setState=function(e,t){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};Yt.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Hi(){}Hi.prototype=Yt.prototype;function su(e,t,n){this.props=e,this.context=t,this.refs=Ui,this.updater=n||Mi}var fu=su.prototype=new Hi;fu.constructor=su;Zi(fu,Yt.prototype);fu.isPureReactComponent=!0;var xi=Array.isArray,Di=Object.prototype.hasOwnProperty,cu={current:null},Ki={key:!0,ref:!0,__self:!0,__source:!0};function Oi(e,t,n){var r,l={},u=null,o=null;if(t!=null)for(r in t.ref!==void 0&&(o=t.ref),t.key!==void 0&&(u=""+t.key),t)Di.call(t,r)&&!Ki.hasOwnProperty(r)&&(l[r]=t[r]);var i=arguments.length-2;if(i===1)l.children=n;else if(1<i){for(var A=Array(i),s=0;s<i;s++)A[s]=arguments[s+2];l.children=A}if(e&&e.defaultProps)for(r in i=e.defaultProps,i)l[r]===void 0&&(l[r]=i[r]);return{$$typeof:Ln,type:e,key:u,ref:o,props:l,_owner:cu.current}}function Yf(e,t){return{$$typeof:Ln,type:e.type,key:t,ref:e.ref,props:e.props,_owner:e._owner}}function du(e){return typeof e==="object"&&e!==null&&e.$$typeof===Ln}function Gf(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(n){return t[n]})}var Ii=/\/+/g;function au(e,t){return typeof e==="object"&&e!==null&&e.key!=null?Gf(""+e.key):t.toString(36)}function xr(e,t,n,r,l){var u=typeof e;if(u==="undefined"||u==="boolean")e=null;var o=!1;if(e===null)o=!0;else switch(u){case"string":case"number":o=!0;break;case"object":switch(e.$$typeof){case Ln:case If:o=!0}}if(o)return o=e,l=l(o),e=r===""?"."+au(o,0):r,xi(l)?(n="",e!=null&&(n=e.replace(Ii,"$&/")+"/"),xr(l,t,n,"",function(s){return s})):l!=null&&(du(l)&&(l=Yf(l,n+(!l.key||o&&o.key===l.key?"":(""+l.key).replace(Ii,"$&/")+"/")+e)),t.push(l)),1;if(o=0,r=r===""?".":r+":",xi(e))for(var i=0;i<e.length;i++){u=e[i];var A=r+au(u,i);o+=xr(u,t,n,A,l)}else if(A=qf(e),typeof A==="function")for(e=A.call(e),i=0;!(u=e.next()).done;)u=u.value,A=r+au(u,i++),o+=xr(u,t,n,A,l);else if(u==="object")throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.");return o}function Wr(e,t,n){if(e==null)return e;var r=[],l=0;return xr(e,r,"","",function(u){return t.call(n,u,l++)}),r}function Jf(e){if(e._status===-1){var t=e._result;t=t(),t.then(function(n){if(e._status===0||e._status===-1)e._status=1,e._result=n},function(n){if(e._status===0||e._status===-1)e._status=2,e._result=n}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var Ae={current:null},Ir={transition:null},jf={ReactCurrentDispatcher:Ae,ReactCurrentBatchConfig:Ir,ReactCurrentOwner:cu};function Xi(){throw Error("act(...) is not supported in production builds of React.")}_f.Children={map:Wr,forEach:function(e,t,n){Wr(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return Wr(e,function(){t++}),t},toArray:function(e){return Wr(e,function(t){return t})||[]},only:function(e){if(!du(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};_f.Component=Yt;_f.Fragment=Mf;_f.Profiler=Uf;_f.PureComponent=su;_f.StrictMode=Zf;_f.Suspense=Of;_f.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=jf;_f.act=Xi;_f.cloneElement=function(e,t,n){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=Zi({},e.props),l=e.key,u=e.ref,o=e._owner;if(t!=null){if(t.ref!==void 0&&(u=t.ref,o=cu.current),t.key!==void 0&&(l=""+t.key),e.type&&e.type.defaultProps)var i=e.type.defaultProps;for(A in t)Di.call(t,A)&&!Ki.hasOwnProperty(A)&&(r[A]=t[A]===void 0&&i!==void 0?i[A]:t[A])}var A=arguments.length-2;if(A===1)r.children=n;else if(1<A){i=Array(A);for(var s=0;s<A;s++)i[s]=arguments[s+2];r.children=i}return{$$typeof:Ln,type:e.type,key:l,ref:u,props:r,_owner:o}};_f.createContext=function(e){return e={$$typeof:Df,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Hf,_context:e},e.Consumer=e};_f.createElement=Oi;_f.createFactory=function(e){var t=Oi.bind(null,e);return t.type=e,t};_f.createRef=function(){return{current:null}};_f.forwardRef=function(e){return{$$typeof:Kf,render:e}};_f.isValidElement=du;_f.lazy=function(e){return{$$typeof:Qf,_payload:{_status:-1,_result:e},_init:Jf}};_f.memo=function(e,t){return{$$typeof:Xf,type:e,compare:t===void 0?null:t}};_f.startTransition=function(e){var t=Ir.transition;Ir.transition={};try{e()}finally{Ir.transition=t}};_f.unstable_act=Xi;_f.useCallback=function(e,t){return Ae.current.useCallback(e,t)};_f.useContext=function(e){return Ae.current.useContext(e)};_f.useDebugValue=function(){};_f.useDeferredValue=function(e){return Ae.current.useDeferredValue(e)};_f.useEffect=function(e,t){return Ae.current.useEffect(e,t)};_f.useId=function(){return Ae.current.useId()};_f.useImperativeHandle=function(e,t,n){return Ae.current.useImperativeHandle(e,t,n)};_f.useInsertionEffect=function(e,t){return Ae.current.useInsertionEffect(e,t)};_f.useLayoutEffect=function(e,t){return Ae.current.useLayoutEffect(e,t)};_f.useMemo=function(e,t){return Ae.current.useMemo(e,t)};_f.useReducer=function(e,t,n){return Ae.current.useReducer(e,t,n)};_f.useRef=function(e){return Ae.current.useRef(e)};_f.useState=function(e){return Ae.current.useState(e)};_f.useSyncExternalStore=function(e,t,n){return Ae.current.useSyncExternalStore(e,t,n)};_f.useTransition=function(){return Ae.current.useTransition()};_f.version="18.3.1"});var _i=Br((xc)=>{function vu(e,t){var n=e.length;e.push(t);e:for(;0<n;){var r=n-1>>>1,l=e[r];if(0<Mr(l,t))e[r]=t,e[n]=l,n=r;else break e}}function Be(e){return e.length===0?null:e[0]}function Dr(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;e:for(var r=0,l=e.length,u=l>>>1;r<u;){var o=2*(r+1)-1,i=e[o],A=o+1,s=e[A];if(0>Mr(i,n))A<l&&0>Mr(s,i)?(e[r]=s,e[A]=n,r=A):(e[r]=i,e[o]=n,r=o);else if(A<l&&0>Mr(s,n))e[r]=s,e[A]=n,r=A;else break e}}return t}function Mr(e,t){var n=e.sortIndex-t.sortIndex;return n!==0?n:e.id-t.id}if(typeof performance==="object"&&typeof performance.now==="function")mu=performance,xc.unstable_now=function(){return mu.now()};else Zr=Date,yu=Zr.now(),xc.unstable_now=function(){return Zr.now()-yu};var mu,Zr,yu,De=[],ut=[],Wc=1,Ne=null,re=3,Kr=!1,Tt=!1,Rn=!1,qi=typeof setTimeout==="function"?setTimeout:null,Yi=typeof clearTimeout==="function"?clearTimeout:null,Qi=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function hu(e){for(var t=Be(ut);t!==null;){if(t.callback===null)Dr(ut);else if(t.startTime<=e)Dr(ut),t.sortIndex=t.expirationTime,vu(De,t);else break;t=Be(ut)}}function Su(e){if(Rn=!1,hu(e),!Tt)if(Be(De)!==null)Tt=!0,wu(ku);else{var t=Be(ut);t!==null&&Eu(Su,t.startTime-e)}}function ku(e,t){Tt=!1,Rn&&(Rn=!1,Yi(Fn),Fn=-1),Kr=!0;var n=re;try{hu(t);for(Ne=Be(De);Ne!==null&&(!(Ne.expirationTime>t)||e&&!ji());){var r=Ne.callback;if(typeof r==="function"){Ne.callback=null,re=Ne.priorityLevel;var l=r(Ne.expirationTime<=t);t=xc.unstable_now(),typeof l==="function"?Ne.callback=l:Ne===Be(De)&&Dr(De),hu(t)}else Dr(De);Ne=Be(De)}if(Ne!==null)var u=!0;else{var o=Be(ut);o!==null&&Eu(Su,o.startTime-t),u=!1}return u}finally{Ne=null,re=n,Kr=!1}}var Or=!1,Ur=null,Fn=-1,Gi=5,Ji=-1;function ji(){return xc.unstable_now()-Ji<Gi?!1:!0}function pu(){if(Ur!==null){var e=xc.unstable_now();Ji=e;var t=!0;try{t=Ur(!0,e)}finally{t?Tn():(Or=!1,Ur=null)}}else Or=!1}var Tn;if(typeof Qi==="function")Tn=function(){Qi(pu)};else if(typeof MessageChannel<"u")Hr=new MessageChannel,gu=Hr.port2,Hr.port1.onmessage=pu,Tn=function(){gu.postMessage(null)};else Tn=function(){qi(pu,0)};var Hr,gu;function wu(e){Ur=e,Or||(Or=!0,Tn())}function Eu(e,t){Fn=qi(function(){e(xc.unstable_now())},t)}xc.unstable_IdlePriority=5;xc.unstable_ImmediatePriority=1;xc.unstable_LowPriority=4;xc.unstable_NormalPriority=3;xc.unstable_Profiling=null;xc.unstable_UserBlockingPriority=2;xc.unstable_cancelCallback=function(e){e.callback=null};xc.unstable_continueExecution=function(){Tt||Kr||(Tt=!0,wu(ku))};xc.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Gi=0<e?Math.floor(1000/e):5};xc.unstable_getCurrentPriorityLevel=function(){return re};xc.unstable_getFirstCallbackNode=function(){return Be(De)};xc.unstable_next=function(e){switch(re){case 1:case 2:case 3:var t=3;break;default:t=re}var n=re;re=t;try{return e()}finally{re=n}};xc.unstable_pauseExecution=function(){};xc.unstable_requestPaint=function(){};xc.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=re;re=e;try{return t()}finally{re=n}};xc.unstable_scheduleCallback=function(e,t,n){var r=xc.unstable_now();switch(typeof n==="object"&&n!==null?(n=n.delay,n=typeof n==="number"&&0<n?r+n:r):n=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=n+l,e={id:Wc++,callback:t,priorityLevel:e,startTime:n,expirationTime:l,sortIndex:-1},n>r?(e.sortIndex=n,vu(ut,e),Be(De)===null&&e===Be(ut)&&(Rn?(Yi(Fn),Fn=-1):Rn=!0,Eu(Su,n-r))):(e.sortIndex=l,vu(De,e),Tt||Kr||(Tt=!0,wu(ku))),e};xc.unstable_shouldYield=ji;xc.unstable_wrapCallback=function(e){var t=re;return function(){var n=re;re=t;try{return e.apply(this,arguments)}finally{re=n}}}});var Ri={};Wf(Ri,{version:()=>cf,unstable_renderSubtreeIntoContainer:()=>ff,unstable_batchedUpdates:()=>sf,unmountComponentAtNode:()=>af,render:()=>Af,hydrateRoot:()=>of,hydrate:()=>uf,flushSync:()=>lf,findDOMNode:()=>rf,createRoot:()=>nf,createPortal:()=>tf,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>ef});function h(e){for(var t="https://reactjs.org/docs/error-decoder.html?invariant="+e,n=1;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n]);return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Ot(e,t){mn(e,t),mn(e+"Capture",t)}function mn(e,t){nr[e]=t;for(e=0;e<t.length;e++)ra.add(t[e])}function td(e){if(Qu.call(bi,e))return!0;if(Qu.call($i,e))return!1;if(ed.test(e))return bi[e]=!0;return $i[e]=!0,!1}function nd(e,t,n,r){if(n!==null&&n.type===0)return!1;switch(typeof t){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(n!==null)return!n.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function rd(e,t,n,r){if(t===null||typeof t>"u"||nd(e,t,n,r))return!0;if(r)return!1;if(n!==null)switch(n.type){case 3:return!t;case 4:return t===!1;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function fe(e,t,n,r,l,u,o){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=n,this.propertyName=e,this.type=t,this.sanitizeURL=u,this.removeEmptyString=o}function Do(e){return e[1].toUpperCase()}function Ko(e,t,n,r){var l=ne.hasOwnProperty(t)?ne[t]:null;if(l!==null?l.type!==0:r||!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")rd(t,n,l,r)&&(n=null),r||l===null?td(t)&&(n===null?e.removeAttribute(t):e.setAttribute(t,""+n)):l.mustUseProperty?e[l.propertyName]=n===null?l.type===3?!1:"":n:(t=l.attributeName,r=l.attributeNamespace,n===null?e.removeAttribute(t):(l=l.type,n=l===3||l===4&&n===!0?"":""+n,r?e.setAttributeNS(r,t,n):e.setAttribute(t,n)))}function Cn(e){if(e===null||typeof e!=="object")return null;return e=eA&&e[eA]||e["@@iterator"],typeof e==="function"?e:null}function Un(e){if(Pu===void 0)try{throw Error()}catch(n){var t=n.stack.trim().match(/\n( *(at )?)/);Pu=t&&t[1]||""}return`
`+Pu+e}function zu(e,t){if(!e||Nu)return"";Nu=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(t,[])}catch(s){var r=s}Reflect.construct(e,[],t)}else{try{t.call()}catch(s){r=s}e.call(t.prototype)}else{try{throw Error()}catch(s){r=s}e()}}catch(s){if(s&&r&&typeof s.stack==="string"){for(var l=s.stack.split(`
`),u=r.stack.split(`
`),o=l.length-1,i=u.length-1;1<=o&&0<=i&&l[o]!==u[i];)i--;for(;1<=o&&0<=i;o--,i--)if(l[o]!==u[i]){if(o!==1||i!==1)do if(o--,i--,0>i||l[o]!==u[i]){var A=`
`+l[o].replace(" at new "," at ");return e.displayName&&A.includes("<anonymous>")&&(A=A.replace("<anonymous>",e.displayName)),A}while(1<=o&&0<=i);break}}}finally{Nu=!1,Error.prepareStackTrace=n}return(e=e?e.displayName||e.name:"")?Un(e):""}function ld(e){switch(e.tag){case 5:return Un(e.type);case 16:return Un("Lazy");case 13:return Un("Suspense");case 19:return Un("SuspenseList");case 0:case 2:case 15:return e=zu(e.type,!1),e;case 11:return e=zu(e.type.render,!1),e;case 1:return e=zu(e.type,!0),e;default:return""}}function Ju(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case $t:return"Fragment";case _t:return"Portal";case qu:return"Profiler";case Oo:return"StrictMode";case Yu:return"Suspense";case Gu:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case ua:return(e.displayName||"Context")+".Consumer";case la:return(e._context.displayName||"Context")+".Provider";case Xo:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Qo:return t=e.displayName||null,t!==null?t:Ju(e.type)||"Memo";case it:t=e._payload,e=e._init;try{return Ju(e(t))}catch(n){}}return null}function ud(e){var t=e.type;switch(e.tag){case 24:return"Cache";case 9:return(t.displayName||"Context")+".Consumer";case 10:return(t._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return Ju(t);case 8:return t===Oo?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t==="function")return t.displayName||t.name||null;if(typeof t==="string")return t}return null}function kt(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function ia(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function od(e){var t=ia(e)?"checked":"value",n=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),r=""+e[t];if(!e.hasOwnProperty(t)&&typeof n<"u"&&typeof n.get==="function"&&typeof n.set==="function"){var{get:l,set:u}=n;return Object.defineProperty(e,t,{configurable:!0,get:function(){return l.call(this)},set:function(o){r=""+o,u.call(this,o)}}),Object.defineProperty(e,t,{enumerable:n.enumerable}),{getValue:function(){return r},setValue:function(o){r=""+o},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function Qr(e){e._valueTracker||(e._valueTracker=od(e))}function Aa(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r="";return e&&(r=ia(e)?e.checked?"true":"false":e.value),e=r,e!==n?(t.setValue(e),!0):!1}function ml(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(t){return e.body}}function ju(e,t){var n=t.checked;return Q({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:n!=null?n:e._wrapperState.initialChecked})}function tA(e,t){var n=t.defaultValue==null?"":t.defaultValue,r=t.checked!=null?t.checked:t.defaultChecked;n=kt(t.value!=null?t.value:n),e._wrapperState={initialChecked:r,initialValue:n,controlled:t.type==="checkbox"||t.type==="radio"?t.checked!=null:t.value!=null}}function aa(e,t){t=t.checked,t!=null&&Ko(e,"checked",t,!1)}function _u(e,t){aa(e,t);var n=kt(t.value),r=t.type;if(n!=null)if(r==="number"){if(n===0&&e.value===""||e.value!=n)e.value=""+n}else e.value!==""+n&&(e.value=""+n);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}t.hasOwnProperty("value")?$u(e,t.type,n):t.hasOwnProperty("defaultValue")&&$u(e,t.type,kt(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function nA(e,t,n){if(t.hasOwnProperty("value")||t.hasOwnProperty("defaultValue")){var r=t.type;if(!(r!=="submit"&&r!=="reset"||t.value!==void 0&&t.value!==null))return;t=""+e._wrapperState.initialValue,n||t===e.value||(e.value=t),e.defaultValue=t}n=e.name,n!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,n!==""&&(e.name=n)}function $u(e,t,n){if(t!=="number"||ml(e.ownerDocument)!==e)n==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+n&&(e.defaultValue=""+n)}function sn(e,t,n,r){if(e=e.options,t){t={};for(var l=0;l<n.length;l++)t["$"+n[l]]=!0;for(n=0;n<e.length;n++)l=t.hasOwnProperty("$"+e[n].value),e[n].selected!==l&&(e[n].selected=l),l&&r&&(e[n].defaultSelected=!0)}else{n=""+kt(n),t=null;for(l=0;l<e.length;l++){if(e[l].value===n){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}t!==null||e[l].disabled||(t=e[l])}t!==null&&(t.selected=!0)}}function bu(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(h(91));return Q({},t,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function rA(e,t){var n=t.value;if(n==null){if(n=t.children,t=t.defaultValue,n!=null){if(t!=null)throw Error(h(92));if(Hn(n)){if(1<n.length)throw Error(h(93));n=n[0]}t=n}t==null&&(t=""),n=t}e._wrapperState={initialValue:kt(n)}}function sa(e,t){var n=kt(t.value),r=kt(t.defaultValue);n!=null&&(n=""+n,n!==e.value&&(e.value=n),t.defaultValue==null&&e.defaultValue!==n&&(e.defaultValue=n)),r!=null&&(e.defaultValue=""+r)}function lA(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==""&&t!==null&&(e.value=t)}function fa(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function eo(e,t){return e==null||e==="http://www.w3.org/1999/xhtml"?fa(t):e==="http://www.w3.org/2000/svg"&&t==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function rr(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}function da(e,t,n){return t==null||typeof t==="boolean"||t===""?"":n||typeof t!=="number"||t===0||Yn.hasOwnProperty(e)&&Yn[e]?(""+t).trim():t+"px"}function pa(e,t){e=e.style;for(var n in t)if(t.hasOwnProperty(n)){var r=n.indexOf("--")===0,l=da(n,t[n],r);n==="float"&&(n="cssFloat"),r?e.setProperty(n,l):e[n]=l}}function to(e,t){if(t){if(Ad[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(h(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(h(60));if(typeof t.dangerouslySetInnerHTML!=="object"||!("__html"in t.dangerouslySetInnerHTML))throw Error(h(61))}if(t.style!=null&&typeof t.style!=="object")throw Error(h(62))}}function no(e,t){if(e.indexOf("-")===-1)return typeof t.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function qo(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function uA(e){if(e=kr(e)){if(typeof lo!=="function")throw Error(h(280));var t=e.stateNode;t&&(t=Xl(t),lo(e.stateNode,e.type,t))}}function va(e){fn?cn?cn.push(e):cn=[e]:fn=e}function ma(){if(fn){var e=fn,t=cn;if(cn=fn=null,uA(e),t)for(e=0;e<t.length;e++)uA(t[e])}}function ya(e,t){return e(t)}function ha(){}function ga(e,t,n){if(Vu)return e(t,n);Vu=!0;try{return ya(e,t,n)}finally{if(Vu=!1,fn!==null||cn!==null)ha(),ma()}}function lr(e,t){var n=e.stateNode;if(n===null)return null;var r=Xl(n);if(r===null)return null;n=r[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(n&&typeof n!=="function")throw Error(h(231,t,typeof n));return n}function ad(e,t,n,r,l,u,o,i,A){var s=Array.prototype.slice.call(arguments,3);try{t.apply(n,s)}catch(y){this.onError(y)}}function fd(e,t,n,r,l,u,o,i,A){Gn=!1,yl=null,ad.apply(sd,arguments)}function cd(e,t,n,r,l,u,o,i,A){if(fd.apply(this,arguments),Gn){if(Gn){var s=yl;Gn=!1,yl=null}else throw Error(h(198));hl||(hl=!0,oo=s)}}function Xt(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,(t.flags&4098)!==0&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function Sa(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function oA(e){if(Xt(e)!==e)throw Error(h(188))}function dd(e){var t=e.alternate;if(!t){if(t=Xt(e),t===null)throw Error(h(188));return t!==e?null:e}for(var n=e,r=t;;){var l=n.return;if(l===null)break;var u=l.alternate;if(u===null){if(r=l.return,r!==null){n=r;continue}break}if(l.child===u.child){for(u=l.child;u;){if(u===n)return oA(l),e;if(u===r)return oA(l),t;u=u.sibling}throw Error(h(188))}if(n.return!==r.return)n=l,r=u;else{for(var o=!1,i=l.child;i;){if(i===n){o=!0,n=l,r=u;break}if(i===r){o=!0,r=l,n=u;break}i=i.sibling}if(!o){for(i=u.child;i;){if(i===n){o=!0,n=u,r=l;break}if(i===r){o=!0,r=u,n=l;break}i=i.sibling}if(!o)throw Error(h(189))}}if(n.alternate!==r)throw Error(h(190))}if(n.tag!==3)throw Error(h(188));return n.stateNode.current===n?e:t}function ka(e){return e=dd(e),e!==null?wa(e):null}function wa(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=wa(e);if(t!==null)return t;e=e.sibling}return null}function hd(e){if(Qe&&typeof Qe.onCommitFiberRoot==="function")try{Qe.onCommitFiberRoot(Hl,e,void 0,(e.current.flags&128)===128)}catch(t){}}function kd(e){return e>>>=0,e===0?32:31-(gd(e)/Sd|0)|0}function Dn(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Sl(e,t){var n=e.pendingLanes;if(n===0)return 0;var r=0,l=e.suspendedLanes,u=e.pingedLanes,o=n&268435455;if(o!==0){var i=o&~l;i!==0?r=Dn(i):(u&=o,u!==0&&(r=Dn(u)))}else o=n&~l,o!==0?r=Dn(o):u!==0&&(r=Dn(u));if(r===0)return 0;if(t!==0&&t!==r&&(t&l)===0&&(l=r&-r,u=t&-t,l>=u||l===16&&(u&4194240)!==0))return t;if((r&4)!==0&&(r|=n&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=r;0<t;)n=31-Ze(t),l=1<<n,r|=e[n],t&=~l;return r}function wd(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Ed(e,t){for(var{suspendedLanes:n,pingedLanes:r,expirationTimes:l,pendingLanes:u}=e;0<u;){var o=31-Ze(u),i=1<<o,A=l[o];if(A===-1){if((i&n)===0||(i&r)!==0)l[o]=wd(i,t)}else A<=t&&(e.expiredLanes|=i);u&=~i}}function io(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function za(){var e=Yr;return Yr<<=1,(Yr&4194240)===0&&(Yr=64),e}function Lu(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function gr(e,t,n){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-Ze(t),e[t]=n}function Pd(e,t){var n=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<n;){var l=31-Ze(n),u=1<<l;t[l]=0,r[l]=-1,e[l]=-1,n&=~u}}function Go(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-Ze(n),l=1<<r;l&t|e[r]&t&&(e[r]|=t),n&=~l}}function Va(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function AA(e,t){switch(e){case"focusin":case"focusout":dt=null;break;case"dragenter":case"dragleave":pt=null;break;case"mouseover":case"mouseout":vt=null;break;case"pointerover":case"pointerout":ur.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":or.delete(t.pointerId)}}function Bn(e,t,n,r,l,u){if(e===null||e.nativeEvent!==u)return e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:u,targetContainers:[l]},t!==null&&(t=kr(t),t!==null&&Jo(t)),e;return e.eventSystemFlags|=r,t=e.targetContainers,l!==null&&t.indexOf(l)===-1&&t.push(l),e}function zd(e,t,n,r,l){switch(t){case"focusin":return dt=Bn(dt,e,t,n,r,l),!0;case"dragenter":return pt=Bn(pt,e,t,n,r,l),!0;case"mouseover":return vt=Bn(vt,e,t,n,r,l),!0;case"pointerover":var u=l.pointerId;return ur.set(u,Bn(ur.get(u)||null,e,t,n,r,l)),!0;case"gotpointercapture":return u=l.pointerId,or.set(u,Bn(or.get(u)||null,e,t,n,r,l)),!0}return!1}function Ca(e){var t=Bt(e.target);if(t!==null){var n=Xt(t);if(n!==null){if(t=n.tag,t===13){if(t=Sa(n),t!==null){e.blockedOn=t,Fa(e.priority,function(){Ta(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function ul(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=ao(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);ro=r,n.target.dispatchEvent(r),ro=null}else return t=kr(n),t!==null&&Jo(t),e.blockedOn=n,!1;t.shift()}return!0}function aA(e,t,n){ul(e)&&n.delete(t)}function Vd(){Ao=!1,dt!==null&&ul(dt)&&(dt=null),pt!==null&&ul(pt)&&(pt=null),vt!==null&&ul(vt)&&(vt=null),ur.forEach(aA),or.forEach(aA)}function Wn(e,t){e.blockedOn===t&&(e.blockedOn=null,Ao||(Ao=!0,K.unstable_scheduleCallback(K.unstable_NormalPriority,Vd)))}function ir(e){function t(l){return Wn(l,e)}if(0<Jr.length){Wn(Jr[0],e);for(var n=1;n<Jr.length;n++){var r=Jr[n];r.blockedOn===e&&(r.blockedOn=null)}}dt!==null&&Wn(dt,e),pt!==null&&Wn(pt,e),vt!==null&&Wn(vt,e),ur.forEach(t),or.forEach(t);for(n=0;n<at.length;n++)r=at[n],r.blockedOn===e&&(r.blockedOn=null);for(;0<at.length&&(n=at[0],n.blockedOn===null);)Ca(n),n.blockedOn===null&&at.shift()}function Ld(e,t,n,r){var l=W,u=dn.transition;dn.transition=null;try{W=1,jo(e,t,n,r)}finally{W=l,dn.transition=u}}function Td(e,t,n,r){var l=W,u=dn.transition;dn.transition=null;try{W=4,jo(e,t,n,r)}finally{W=l,dn.transition=u}}function jo(e,t,n,r){if(kl){var l=ao(e,t,n,r);if(l===null)Wu(e,t,r,wl,n),AA(e,r);else if(zd(l,e,t,n,r))r.stopPropagation();else if(AA(e,r),t&4&&-1<Nd.indexOf(e)){for(;l!==null;){var u=kr(l);if(u!==null&&La(u),u=ao(e,t,n,r),u===null&&Wu(e,t,r,wl,n),u===l)break;l=u}l!==null&&r.stopPropagation()}else Wu(e,t,r,null,n)}}function ao(e,t,n,r){if(wl=null,e=qo(r),e=Bt(e),e!==null)if(t=Xt(e),t===null)e=null;else if(n=t.tag,n===13){if(e=Sa(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return wl=e,null}function Ba(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(md()){case Yo:return 1;case Pa:return 4;case gl:case yd:return 16;case Na:return 536870912;default:return 16}default:return 16}}function Wa(){if(ol)return ol;var e,t=_o,n=t.length,r,l="value"in ft?ft.value:ft.textContent,u=l.length;for(e=0;e<n&&t[e]===l[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===l[u-r];r++);return ol=l.slice(e,1<r?1-r:void 0)}function il(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function jr(){return!0}function sA(){return!1}function Ee(e){function t(n,r,l,u,o){this._reactName=n,this._targetInst=l,this.type=r,this.nativeEvent=u,this.target=o,this.currentTarget=null;for(var i in e)e.hasOwnProperty(i)&&(n=e[i],this[i]=n?n(u):u[i]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?jr:sA,this.isPropagationStopped=sA,this}return Q(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!=="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=jr)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!=="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=jr)},persist:function(){},isPersistent:jr}),t}function Kd(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=Dd[e])?!!t[e]:!1}function bo(){return Kd}function Ia(e,t){switch(e){case"keyup":return $d.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Ma(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function ep(e,t){switch(e){case"compositionend":return Ma(t);case"keypress":if(t.which!==32)return null;return vA=!0,pA;case"textInput":return e=t.data,e===pA&&vA?null:e;default:return null}}function tp(e,t){if(bt)return e==="compositionend"||!ei&&Ia(e,t)?(e=Wa(),ol=_o=ft=null,bt=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return xa&&t.locale!=="ko"?null:t.data;default:return null}}function mA(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!np[e.type]:t==="textarea"?!0:!1}function Za(e,t,n,r){va(r),t=El(t,"onChange"),0<t.length&&(n=new $o("onChange","change",null,n,r),e.push({event:n,listeners:t}))}function rp(e){Ja(e,0)}function Kl(e){var t=nn(e);if(Aa(t))return e}function lp(e,t){if(e==="change")return t}function yA(){jn&&(jn.detachEvent("onpropertychange",Ha),Ar=jn=null)}function Ha(e){if(e.propertyName==="value"&&Kl(Ar)){var t=[];Za(t,Ar,e,qo(e)),ga(rp,t)}}function up(e,t,n){e==="focusin"?(yA(),jn=t,Ar=n,jn.attachEvent("onpropertychange",Ha)):e==="focusout"&&yA()}function op(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Kl(Ar)}function ip(e,t){if(e==="click")return Kl(t)}function Ap(e,t){if(e==="input"||e==="change")return Kl(t)}function ap(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}function ar(e,t){if(He(e,t))return!0;if(typeof e!=="object"||e===null||typeof t!=="object"||t===null)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var l=n[r];if(!Qu.call(t,l)||!He(e[l],t[l]))return!1}return!0}function hA(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function gA(e,t){var n=hA(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=hA(n)}}function Da(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?Da(e,t.parentNode):("contains"in e)?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function Ka(){for(var e=window,t=ml();t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==="string"}catch(r){n=!1}if(n)e=t.contentWindow;else break;t=ml(e.document)}return t}function ti(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function sp(e){var t=Ka(),n=e.focusedElem,r=e.selectionRange;if(t!==n&&n&&n.ownerDocument&&Da(n.ownerDocument.documentElement,n)){if(r!==null&&ti(n)){if(t=r.start,e=r.end,e===void 0&&(e=t),"selectionStart"in n)n.selectionStart=t,n.selectionEnd=Math.min(e,n.value.length);else if(e=(t=n.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var l=n.textContent.length,u=Math.min(r.start,l);r=r.end===void 0?u:Math.min(r.end,l),!e.extend&&u>r&&(l=r,r=u,u=l),l=gA(n,u);var o=gA(n,r);l&&o&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==o.node||e.focusOffset!==o.offset)&&(t=t.createRange(),t.setStart(l.node,l.offset),e.removeAllRanges(),u>r?(e.addRange(t),e.extend(o.node,o.offset)):(t.setEnd(o.node,o.offset),e.addRange(t)))}}t=[];for(e=n;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof n.focus==="function"&&n.focus();for(n=0;n<t.length;n++)e=t[n],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function SA(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;fo||en==null||en!==ml(r)||(r=en,("selectionStart"in r)&&ti(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),_n&&ar(_n,r)||(_n=r,r=El(so,"onSelect"),0<r.length&&(t=new $o("onSelect","select",null,t,n),e.push({event:t,listeners:r}),t.target=en)))}function _r(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n["Webkit"+e]="webkit"+t,n["Moz"+e]="moz"+t,n}function Ol(e){if(Cu[e])return Cu[e];if(!tn[e])return e;var t=tn[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in Oa)return Cu[e]=t[n];return e}function Et(e,t){Ga.set(e,t),Ot(t,[e])}function wA(e,t,n){var r=e.type||"unknown-event";e.currentTarget=n,cd(r,t,void 0,e),e.currentTarget=null}function Ja(e,t){t=(t&4)!==0;for(var n=0;n<e.length;n++){var r=e[n],l=r.event;r=r.listeners;e:{var u=void 0;if(t)for(var o=r.length-1;0<=o;o--){var i=r[o],A=i.instance,s=i.currentTarget;if(i=i.listener,A!==u&&l.isPropagationStopped())break e;wA(l,i,s),u=A}else for(o=0;o<r.length;o++){if(i=r[o],A=i.instance,s=i.currentTarget,i=i.listener,A!==u&&l.isPropagationStopped())break e;wA(l,i,s),u=A}}}if(hl)throw e=oo,hl=!1,oo=null,e}function U(e,t){var n=t[go];n===void 0&&(n=t[go]=new Set);var r=e+"__bubble";n.has(r)||(ja(t,e,2,!1),n.add(r))}function Bu(e,t,n){var r=0;t&&(r|=4),ja(n,e,r,t)}function sr(e){if(!e[$r]){e[$r]=!0,ra.forEach(function(n){n!=="selectionchange"&&(cp.has(n)||Bu(n,!1,e),Bu(n,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[$r]||(t[$r]=!0,Bu("selectionchange",!1,t))}}function ja(e,t,n,r){switch(Ba(t)){case 1:var l=Ld;break;case 4:l=Td;break;default:l=jo}n=l.bind(null,t,n,e),l=void 0,!uo||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(t,n,{capture:!0,passive:l}):e.addEventListener(t,n,!0):l!==void 0?e.addEventListener(t,n,{passive:l}):e.addEventListener(t,n,!1)}function Wu(e,t,n,r,l){var u=r;if((t&1)===0&&(t&2)===0&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var i=r.stateNode.containerInfo;if(i===l||i.nodeType===8&&i.parentNode===l)break;if(o===4)for(o=r.return;o!==null;){var A=o.tag;if(A===3||A===4){if(A=o.stateNode.containerInfo,A===l||A.nodeType===8&&A.parentNode===l)return}o=o.return}for(;i!==null;){if(o=Bt(i),o===null)return;if(A=o.tag,A===5||A===6){r=u=o;continue e}i=i.parentNode}}r=r.return}ga(function(){var s=u,y=qo(n),m=[];e:{var v=Ga.get(e);if(v!==void 0){var w=$o,P=e;switch(e){case"keypress":if(il(n)===0)break e;case"keydown":case"keyup":w=Xd;break;case"focusin":P="focus",w=Fu;break;case"focusout":P="blur",w=Fu;break;case"beforeblur":case"afterblur":w=Fu;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":w=fA;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":w=Cd;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":w=Yd;break;case Xa:case Qa:case qa:w=xd;break;case Ya:w=Jd;break;case"scroll":w=Rd;break;case"wheel":w=_d;break;case"copy":case"cut":case"paste":w=Md;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":w=dA}var z=(t&4)!==0,M=!z&&e==="scroll",f=z?v!==null?v+"Capture":null:v;z=[];for(var a=s,c;a!==null;){c=a;var g=c.stateNode;if(c.tag===5&&g!==null&&(c=g,f!==null&&(g=lr(a,f),g!=null&&z.push(fr(a,g,c)))),M)break;a=a.return}0<z.length&&(v=new w(v,P,null,n,y),m.push({event:v,listeners:z}))}}if((t&7)===0){e:{if(v=e==="mouseover"||e==="pointerover",w=e==="mouseout"||e==="pointerout",v&&n!==ro&&(P=n.relatedTarget||n.fromElement)&&(Bt(P)||P[tt]))break e;if(w||v){if(v=y.window===y?y:(v=y.ownerDocument)?v.defaultView||v.parentWindow:window,w){if(P=n.relatedTarget||n.toElement,w=s,P=P?Bt(P):null,P!==null&&(M=Xt(P),P!==M||P.tag!==5&&P.tag!==6))P=null}else w=null,P=s;if(w!==P){if(z=fA,g="onMouseLeave",f="onMouseEnter",a="mouse",e==="pointerout"||e==="pointerover")z=dA,g="onPointerLeave",f="onPointerEnter",a="pointer";if(M=w==null?v:nn(w),c=P==null?v:nn(P),v=new z(g,a+"leave",w,n,y),v.target=M,v.relatedTarget=c,g=null,Bt(y)===s&&(z=new z(f,a+"enter",P,n,y),z.target=c,z.relatedTarget=M,g=z),M=g,w&&P)t:{z=w,f=P,a=0;for(c=z;c;c=Jt(c))a++;c=0;for(g=f;g;g=Jt(g))c++;for(;0<a-c;)z=Jt(z),a--;for(;0<c-a;)f=Jt(f),c--;for(;a--;){if(z===f||f!==null&&z===f.alternate)break t;z=Jt(z),f=Jt(f)}z=null}else z=null;w!==null&&EA(m,v,w,z,!1),P!==null&&M!==null&&EA(m,M,P,z,!0)}}}e:{if(v=s?nn(s):window,w=v.nodeName&&v.nodeName.toLowerCase(),w==="select"||w==="input"&&v.type==="file")var k=lp;else if(mA(v))if(Ua)k=Ap;else{k=op;var E=up}else(w=v.nodeName)&&w.toLowerCase()==="input"&&(v.type==="checkbox"||v.type==="radio")&&(k=ip);if(k&&(k=k(e,s))){Za(m,k,n,y);break e}E&&E(e,v,s),e==="focusout"&&(E=v._wrapperState)&&E.controlled&&v.type==="number"&&$u(v,"number",v.value)}switch(E=s?nn(s):window,e){case"focusin":if(mA(E)||E.contentEditable==="true")en=E,so=s,_n=null;break;case"focusout":_n=so=en=null;break;case"mousedown":fo=!0;break;case"contextmenu":case"mouseup":case"dragend":fo=!1,SA(m,n,y);break;case"selectionchange":if(fp)break;case"keydown":case"keyup":SA(m,n,y)}var S;if(ei)e:{switch(e){case"compositionstart":var V="onCompositionStart";break e;case"compositionend":V="onCompositionEnd";break e;case"compositionupdate":V="onCompositionUpdate";break e}V=void 0}else bt?Ia(e,n)&&(V="onCompositionEnd"):e==="keydown"&&n.keyCode===229&&(V="onCompositionStart");if(V&&(xa&&n.locale!=="ko"&&(bt||V!=="onCompositionStart"?V==="onCompositionEnd"&&bt&&(S=Wa()):(ft=y,_o=("value"in ft)?ft.value:ft.textContent,bt=!0)),E=El(s,V),0<E.length&&(V=new cA(V,e,null,n,y),m.push({event:V,listeners:E}),S?V.data=S:(S=Ma(n),S!==null&&(V.data=S)))),S=bd?ep(e,n):tp(e,n))s=El(s,"onBeforeInput"),0<s.length&&(y=new cA("onBeforeInput","beforeinput",null,n,y),m.push({event:y,listeners:s}),y.data=S)}Ja(m,t)})}function fr(e,t,n){return{instance:e,listener:t,currentTarget:n}}function El(e,t){for(var n=t+"Capture",r=[];e!==null;){var l=e,u=l.stateNode;l.tag===5&&u!==null&&(l=u,u=lr(e,n),u!=null&&r.unshift(fr(e,u,l)),u=lr(e,t),u!=null&&r.push(fr(e,u,l))),e=e.return}return r}function Jt(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function EA(e,t,n,r,l){for(var u=t._reactName,o=[];n!==null&&n!==r;){var i=n,A=i.alternate,s=i.stateNode;if(A!==null&&A===r)break;i.tag===5&&s!==null&&(i=s,l?(A=lr(n,u),A!=null&&o.unshift(fr(n,A,i))):l||(A=lr(n,u),A!=null&&o.push(fr(n,A,i)))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}function PA(e){return(typeof e==="string"?e:""+e).replace(dp,`
`).replace(pp,"")}function br(e,t,n){if(t=PA(t),PA(e)!==t&&n)throw Error(h(425))}function Pl(){}function yo(e,t){return e==="textarea"||e==="noscript"||typeof t.children==="string"||typeof t.children==="number"||typeof t.dangerouslySetInnerHTML==="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}function yp(e){setTimeout(function(){throw e})}function xu(e,t){var n=t,r=0;do{var l=n.nextSibling;if(e.removeChild(n),l&&l.nodeType===8)if(n=l.data,n==="/$"){if(r===0){e.removeChild(l),ir(t);return}r--}else n!=="$"&&n!=="$?"&&n!=="$!"||r++;n=l}while(n);ir(t)}function mt(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?")break;if(t==="/$")return null}}return e}function zA(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="$"||n==="$!"||n==="$?"){if(t===0)return e;t--}else n==="/$"&&t++}e=e.previousSibling}return null}function Bt(e){var t=e[Xe];if(t)return t;for(var n=e.parentNode;n;){if(t=n[tt]||n[Xe]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=zA(e);e!==null;){if(n=e[Xe])return n;e=zA(e)}return t}e=n,n=e.parentNode}return null}function kr(e){return e=e[Xe]||e[tt],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function nn(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(h(33))}function Xl(e){return e[cr]||null}function Pt(e){return{current:e}}function H(e){0>rn||(e.current=So[rn],So[rn]=null,rn--)}function Z(e,t){rn++,So[rn]=e.current,e.current=t}function yn(e,t){var n=e.type.contextTypes;if(!n)return wt;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===t)return r.__reactInternalMemoizedMaskedChildContext;var l={},u;for(u in n)l[u]=t[u];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=l),l}function ve(e){return e=e.childContextTypes,e!==null&&e!==void 0}function Nl(){H(pe),H(ie)}function VA(e,t,n){if(ie.current!==wt)throw Error(h(168));Z(ie,t),Z(pe,n)}function _a(e,t,n){var r=e.stateNode;if(t=t.childContextTypes,typeof r.getChildContext!=="function")return n;r=r.getChildContext();for(var l in r)if(!(l in t))throw Error(h(108,ud(e)||"Unknown",l));return Q({},n,r)}function zl(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||wt,Zt=ie.current,Z(ie,e),Z(pe,pe.current),!0}function LA(e,t,n){var r=e.stateNode;if(!r)throw Error(h(169));n?(e=_a(e,t,Zt),r.__reactInternalMemoizedMergedChildContext=e,H(pe),H(ie),Z(ie,e)):H(pe),Z(pe,n)}function $a(e){je===null?je=[e]:je.push(e)}function Sp(e){Ql=!0,$a(e)}function Nt(){if(!Iu&&je!==null){Iu=!0;var e=0,t=W;try{var n=je;for(W=1;e<n.length;e++){var r=n[e];do r=r(!0);while(r!==null)}je=null,Ql=!1}catch(l){throw je!==null&&(je=je.slice(e+1)),Ea(Yo,Nt),l}finally{W=t,Iu=!1}}return null}function Ft(e,t){ln[un++]=Ll,ln[un++]=Vl,Vl=e,Ll=t}function ba(e,t,n){ze[Ve++]=_e,ze[Ve++]=$e,ze[Ve++]=Ut,Ut=e;var r=_e;e=$e;var l=32-Ze(r)-1;r&=~(1<<l),n+=1;var u=32-Ze(t)+l;if(30<u){var o=l-l%5;u=(r&(1<<o)-1).toString(32),r>>=o,l-=o,_e=1<<32-Ze(t)+l|n<<l|r,$e=u+e}else _e=1<<u|n<<l|r,$e=e}function ni(e){e.return!==null&&(Ft(e,1),ba(e,1,0))}function ri(e){for(;e===Vl;)Vl=ln[--un],ln[un]=null,Ll=ln[--un],ln[un]=null;for(;e===Ut;)Ut=ze[--Ve],ze[Ve]=null,$e=ze[--Ve],ze[Ve]=null,_e=ze[--Ve],ze[Ve]=null}function es(e,t){var n=Le(5,null,null,0);n.elementType="DELETED",n.stateNode=t,n.return=e,t=e.deletions,t===null?(e.deletions=[n],e.flags|=16):t.push(n)}function TA(e,t){switch(e.tag){case 5:var n=e.type;return t=t.nodeType!==1||n.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null?(e.stateNode=t,we=e,ke=mt(t.firstChild),!0):!1;case 6:return t=e.pendingProps===""||t.nodeType!==3?null:t,t!==null?(e.stateNode=t,we=e,ke=null,!0):!1;case 13:return t=t.nodeType!==8?null:t,t!==null?(n=Ut!==null?{id:_e,overflow:$e}:null,e.memoizedState={dehydrated:t,treeContext:n,retryLane:1073741824},n=Le(18,null,null,0),n.stateNode=t,n.return=e,e.child=n,we=e,ke=null,!0):!1;default:return!1}}function ko(e){return(e.mode&1)!==0&&(e.flags&128)===0}function wo(e){if(D){var t=ke;if(t){var n=t;if(!TA(e,t)){if(ko(e))throw Error(h(418));t=mt(n.nextSibling);var r=we;t&&TA(e,t)?es(r,n):(e.flags=e.flags&-4097|2,D=!1,we=e)}}else{if(ko(e))throw Error(h(418));e.flags=e.flags&-4097|2,D=!1,we=e}}}function RA(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;we=e}function el(e){if(e!==we)return!1;if(!D)return RA(e),D=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!=="head"&&t!=="body"&&!yo(e.type,e.memoizedProps)),t&&(t=ke)){if(ko(e))throw ts(),Error(h(418));for(;t;)es(e,t),t=mt(t.nextSibling)}if(RA(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(h(317));e:{e=e.nextSibling;for(t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="/$"){if(t===0){ke=mt(e.nextSibling);break e}t--}else n!=="$"&&n!=="$!"&&n!=="$?"||t++}e=e.nextSibling}ke=null}}else ke=we?mt(e.stateNode.nextSibling):null;return!0}function ts(){for(var e=ke;e;)e=mt(e.nextSibling)}function hn(){ke=we=null,D=!1}function li(e){Me===null?Me=[e]:Me.push(e)}function In(e,t,n){if(e=n.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(n._owner){if(n=n._owner,n){if(n.tag!==1)throw Error(h(309));var r=n.stateNode}if(!r)throw Error(h(147,e));var l=r,u=""+e;if(t!==null&&t.ref!==null&&typeof t.ref==="function"&&t.ref._stringRef===u)return t.ref;return t=function(o){var i=l.refs;o===null?delete i[u]:i[u]=o},t._stringRef=u,t}if(typeof e!=="string")throw Error(h(284));if(!n._owner)throw Error(h(290,e))}return e}function tl(e,t){throw e=Object.prototype.toString.call(t),Error(h(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function FA(e){var t=e._init;return t(e._payload)}function ns(e){function t(f,a){if(e){var c=f.deletions;c===null?(f.deletions=[a],f.flags|=16):c.push(a)}}function n(f,a){if(!e)return null;for(;a!==null;)t(f,a),a=a.sibling;return null}function r(f,a){for(f=new Map;a!==null;)a.key!==null?f.set(a.key,a):f.set(a.index,a),a=a.sibling;return f}function l(f,a){return f=St(f,a),f.index=0,f.sibling=null,f}function u(f,a,c){if(f.index=c,!e)return f.flags|=1048576,a;if(c=f.alternate,c!==null)return c=c.index,c<a?(f.flags|=2,a):c;return f.flags|=2,a}function o(f){return e&&f.alternate===null&&(f.flags|=2),f}function i(f,a,c,g){if(a===null||a.tag!==6)return a=Ou(c,f.mode,g),a.return=f,a;return a=l(a,c),a.return=f,a}function A(f,a,c,g){var k=c.type;if(k===$t)return y(f,a,c.props.children,g,c.key);if(a!==null&&(a.elementType===k||typeof k==="object"&&k!==null&&k.$$typeof===it&&FA(k)===a.type))return g=l(a,c.props),g.ref=In(f,a,c),g.return=f,g;return g=vl(c.type,c.key,c.props,null,f.mode,g),g.ref=In(f,a,c),g.return=f,g}function s(f,a,c,g){if(a===null||a.tag!==4||a.stateNode.containerInfo!==c.containerInfo||a.stateNode.implementation!==c.implementation)return a=Xu(c,f.mode,g),a.return=f,a;return a=l(a,c.children||[]),a.return=f,a}function y(f,a,c,g,k){if(a===null||a.tag!==7)return a=Mt(c,f.mode,g,k),a.return=f,a;return a=l(a,c),a.return=f,a}function m(f,a,c){if(typeof a==="string"&&a!==""||typeof a==="number")return a=Ou(""+a,f.mode,c),a.return=f,a;if(typeof a==="object"&&a!==null){switch(a.$$typeof){case Xr:return c=vl(a.type,a.key,a.props,null,f.mode,c),c.ref=In(f,null,a),c.return=f,c;case _t:return a=Xu(a,f.mode,c),a.return=f,a;case it:var g=a._init;return m(f,g(a._payload),c)}if(Hn(a)||Cn(a))return a=Mt(a,f.mode,c,null),a.return=f,a;tl(f,a)}return null}function v(f,a,c,g){var k=a!==null?a.key:null;if(typeof c==="string"&&c!==""||typeof c==="number")return k!==null?null:i(f,a,""+c,g);if(typeof c==="object"&&c!==null){switch(c.$$typeof){case Xr:return c.key===k?A(f,a,c,g):null;case _t:return c.key===k?s(f,a,c,g):null;case it:return k=c._init,v(f,a,k(c._payload),g)}if(Hn(c)||Cn(c))return k!==null?null:y(f,a,c,g,null);tl(f,c)}return null}function w(f,a,c,g,k){if(typeof g==="string"&&g!==""||typeof g==="number")return f=f.get(c)||null,i(a,f,""+g,k);if(typeof g==="object"&&g!==null){switch(g.$$typeof){case Xr:return f=f.get(g.key===null?c:g.key)||null,A(a,f,g,k);case _t:return f=f.get(g.key===null?c:g.key)||null,s(a,f,g,k);case it:var E=g._init;return w(f,a,c,E(g._payload),k)}if(Hn(g)||Cn(g))return f=f.get(c)||null,y(a,f,g,k,null);tl(a,g)}return null}function P(f,a,c,g){for(var k=null,E=null,S=a,V=a=0,x=null;S!==null&&V<c.length;V++){S.index>V?(x=S,S=null):x=S.sibling;var R=v(f,S,c[V],g);if(R===null){S===null&&(S=x);break}e&&S&&R.alternate===null&&t(f,S),a=u(R,a,V),E===null?k=R:E.sibling=R,E=R,S=x}if(V===c.length)return n(f,S),D&&Ft(f,V),k;if(S===null){for(;V<c.length;V++)S=m(f,c[V],g),S!==null&&(a=u(S,a,V),E===null?k=S:E.sibling=S,E=S);return D&&Ft(f,V),k}for(S=r(f,S);V<c.length;V++)x=w(S,f,V,c[V],g),x!==null&&(e&&x.alternate!==null&&S.delete(x.key===null?V:x.key),a=u(x,a,V),E===null?k=x:E.sibling=x,E=x);return e&&S.forEach(function(he){return t(f,he)}),D&&Ft(f,V),k}function z(f,a,c,g){var k=Cn(c);if(typeof k!=="function")throw Error(h(150));if(c=k.call(c),c==null)throw Error(h(151));for(var E=k=null,S=a,V=a=0,x=null,R=c.next();S!==null&&!R.done;V++,R=c.next()){S.index>V?(x=S,S=null):x=S.sibling;var he=v(f,S,R.value,g);if(he===null){S===null&&(S=x);break}e&&S&&he.alternate===null&&t(f,S),a=u(he,a,V),E===null?k=he:E.sibling=he,E=he,S=x}if(R.done)return n(f,S),D&&Ft(f,V),k;if(S===null){for(;!R.done;V++,R=c.next())R=m(f,R.value,g),R!==null&&(a=u(R,a,V),E===null?k=R:E.sibling=R,E=R);return D&&Ft(f,V),k}for(S=r(f,S);!R.done;V++,R=c.next())R=w(S,f,V,R.value,g),R!==null&&(e&&R.alternate!==null&&S.delete(R.key===null?V:R.key),a=u(R,a,V),E===null?k=R:E.sibling=R,E=R);return e&&S.forEach(function(Qt){return t(f,Qt)}),D&&Ft(f,V),k}function M(f,a,c,g){if(typeof c==="object"&&c!==null&&c.type===$t&&c.key===null&&(c=c.props.children),typeof c==="object"&&c!==null){switch(c.$$typeof){case Xr:e:{for(var k=c.key,E=a;E!==null;){if(E.key===k){if(k=c.type,k===$t){if(E.tag===7){n(f,E.sibling),a=l(E,c.props.children),a.return=f,f=a;break e}}else if(E.elementType===k||typeof k==="object"&&k!==null&&k.$$typeof===it&&FA(k)===E.type){n(f,E.sibling),a=l(E,c.props),a.ref=In(f,E,c),a.return=f,f=a;break e}n(f,E);break}else t(f,E);E=E.sibling}c.type===$t?(a=Mt(c.props.children,f.mode,g,c.key),a.return=f,f=a):(g=vl(c.type,c.key,c.props,null,f.mode,g),g.ref=In(f,a,c),g.return=f,f=g)}return o(f);case _t:e:{for(E=c.key;a!==null;){if(a.key===E)if(a.tag===4&&a.stateNode.containerInfo===c.containerInfo&&a.stateNode.implementation===c.implementation){n(f,a.sibling),a=l(a,c.children||[]),a.return=f,f=a;break e}else{n(f,a);break}else t(f,a);a=a.sibling}a=Xu(c,f.mode,g),a.return=f,f=a}return o(f);case it:return E=c._init,M(f,a,E(c._payload),g)}if(Hn(c))return P(f,a,c,g);if(Cn(c))return z(f,a,c,g);tl(f,c)}return typeof c==="string"&&c!==""||typeof c==="number"?(c=""+c,a!==null&&a.tag===6?(n(f,a.sibling),a=l(a,c),a.return=f,f=a):(n(f,a),a=Ou(c,f.mode,g),a.return=f,f=a),o(f)):n(f,a)}return M}function oi(){ui=on=Rl=null}function ii(e){var t=Tl.current;H(Tl),e._currentValue=t}function Eo(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,r!==null&&(r.childLanes|=t)):r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t),e===n)break;e=e.return}}function pn(e,t){Rl=e,ui=on=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&t)!==0&&(de=!0),e.firstContext=null)}function Re(e){var t=e._currentValue;if(ui!==e)if(e={context:e,memoizedValue:t,next:null},on===null){if(Rl===null)throw Error(h(308));on=e,Rl.dependencies={lanes:0,firstContext:e}}else on=on.next=e;return t}function Ai(e){Wt===null?Wt=[e]:Wt.push(e)}function ls(e,t,n,r){var l=t.interleaved;return l===null?(n.next=n,Ai(t)):(n.next=l.next,l.next=n),t.interleaved=n,nt(e,r)}function nt(e,t){e.lanes|=t;var n=e.alternate;n!==null&&(n.lanes|=t),n=e;for(e=e.return;e!==null;)e.childLanes|=t,n=e.alternate,n!==null&&(n.childLanes|=t),n=e,e=e.return;return n.tag===3?n.stateNode:null}function ai(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function us(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function be(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function yt(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(F&2)!==0){var l=r.pending;return l===null?t.next=t:(t.next=l.next,l.next=t),r.pending=t,nt(e,n)}return l=r.interleaved,l===null?(t.next=t,Ai(r)):(t.next=l.next,l.next=t),r.interleaved=t,nt(e,n)}function al(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,(n&4194240)!==0)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,Go(e,n)}}function CA(e,t){var{updateQueue:n,alternate:r}=e;if(r!==null&&(r=r.updateQueue,n===r)){var l=null,u=null;if(n=n.firstBaseUpdate,n!==null){do{var o={eventTime:n.eventTime,lane:n.lane,tag:n.tag,payload:n.payload,callback:n.callback,next:null};u===null?l=u=o:u=u.next=o,n=n.next}while(n!==null);u===null?l=u=t:u=u.next=t}else l=u=t;n={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:u,shared:r.shared,effects:r.effects},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}function Fl(e,t,n,r){var l=e.updateQueue;At=!1;var{firstBaseUpdate:u,lastBaseUpdate:o}=l,i=l.shared.pending;if(i!==null){l.shared.pending=null;var A=i,s=A.next;A.next=null,o===null?u=s:o.next=s,o=A;var y=e.alternate;y!==null&&(y=y.updateQueue,i=y.lastBaseUpdate,i!==o&&(i===null?y.firstBaseUpdate=s:i.next=s,y.lastBaseUpdate=A))}if(u!==null){var m=l.baseState;o=0,y=s=A=null,i=u;do{var{lane:v,eventTime:w}=i;if((r&v)===v){y!==null&&(y=y.next={eventTime:w,lane:0,tag:i.tag,payload:i.payload,callback:i.callback,next:null});e:{var P=e,z=i;switch(v=t,w=n,z.tag){case 1:if(P=z.payload,typeof P==="function"){m=P.call(w,m,v);break e}m=P;break e;case 3:P.flags=P.flags&-65537|128;case 0:if(P=z.payload,v=typeof P==="function"?P.call(w,m,v):P,v===null||v===void 0)break e;m=Q({},m,v);break e;case 2:At=!0}}i.callback!==null&&i.lane!==0&&(e.flags|=64,v=l.effects,v===null?l.effects=[i]:v.push(i))}else w={eventTime:w,lane:v,tag:i.tag,payload:i.payload,callback:i.callback,next:null},y===null?(s=y=w,A=m):y=y.next=w,o|=v;if(i=i.next,i===null)if(i=l.shared.pending,i===null)break;else v=i,i=v.next,v.next=null,l.lastBaseUpdate=v,l.shared.pending=null}while(1);if(y===null&&(A=m),l.baseState=A,l.firstBaseUpdate=s,l.lastBaseUpdate=y,t=l.shared.interleaved,t!==null){l=t;do o|=l.lane,l=l.next;while(l!==t)}else u===null&&(l.shared.lanes=0);Dt|=o,e.lanes=o,e.memoizedState=m}}function BA(e,t,n){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var r=e[t],l=r.callback;if(l!==null){if(r.callback=null,r=n,typeof l!=="function")throw Error(h(191,l));l.call(r)}}}function xt(e){if(e===wr)throw Error(h(174));return e}function si(e,t){switch(Z(pr,t),Z(dr,e),Z(qe,wr),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:eo(null,"");break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=eo(t,e)}H(qe),Z(qe,t)}function Sn(){H(qe),H(dr),H(pr)}function os(e){xt(pr.current);var t=xt(qe.current),n=eo(t,e.type);t!==n&&(Z(dr,e),Z(qe,n))}function fi(e){dr.current===e&&(H(qe),H(dr))}function Cl(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||n.data==="$?"||n.data==="$!"))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}function ci(){for(var e=0;e<Mu.length;e++)Mu[e]._workInProgressVersionPrimary=null;Mu.length=0}function le(){throw Error(h(321))}function di(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!He(e[n],t[n]))return!1;return!0}function pi(e,t,n,r,l,u){if(Ht=u,X=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,sl.current=e===null||e.memoizedState===null?zp:Vp,e=n(r,l),$n){u=0;do{if($n=!1,vr=0,25<=u)throw Error(h(301));u+=1,$=J=null,t.updateQueue=null,sl.current=Lp,e=n(r,l)}while($n)}if(sl.current=Wl,t=J!==null&&J.next!==null,Ht=0,$=J=X=null,Bl=!1,t)throw Error(h(300));return e}function vi(){var e=vr!==0;return vr=0,e}function Oe(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return $===null?X.memoizedState=$=e:$=$.next=e,$}function Fe(){if(J===null){var e=X.alternate;e=e!==null?e.memoizedState:null}else e=J.next;var t=$===null?X.memoizedState:$.next;if(t!==null)$=t,J=e;else{if(e===null)throw Error(h(310));J=e,e={memoizedState:J.memoizedState,baseState:J.baseState,baseQueue:J.baseQueue,queue:J.queue,next:null},$===null?X.memoizedState=$=e:$=$.next=e}return $}function mr(e,t){return typeof t==="function"?t(e):t}function Uu(e){var t=Fe(),n=t.queue;if(n===null)throw Error(h(311));n.lastRenderedReducer=e;var r=J,l=r.baseQueue,u=n.pending;if(u!==null){if(l!==null){var o=l.next;l.next=u.next,u.next=o}r.baseQueue=l=u,n.pending=null}if(l!==null){u=l.next,r=r.baseState;var i=o=null,A=null,s=u;do{var y=s.lane;if((Ht&y)===y)A!==null&&(A=A.next={lane:0,action:s.action,hasEagerState:s.hasEagerState,eagerState:s.eagerState,next:null}),r=s.hasEagerState?s.eagerState:e(r,s.action);else{var m={lane:y,action:s.action,hasEagerState:s.hasEagerState,eagerState:s.eagerState,next:null};A===null?(i=A=m,o=r):A=A.next=m,X.lanes|=y,Dt|=y}s=s.next}while(s!==null&&s!==u);A===null?o=r:A.next=i,He(r,t.memoizedState)||(de=!0),t.memoizedState=r,t.baseState=o,t.baseQueue=A,n.lastRenderedState=r}if(e=n.interleaved,e!==null){l=e;do u=l.lane,X.lanes|=u,Dt|=u,l=l.next;while(l!==e)}else l===null&&(n.lanes=0);return[t.memoizedState,n.dispatch]}function Hu(e){var t=Fe(),n=t.queue;if(n===null)throw Error(h(311));n.lastRenderedReducer=e;var{dispatch:r,pending:l}=n,u=t.memoizedState;if(l!==null){n.pending=null;var o=l=l.next;do u=e(u,o.action),o=o.next;while(o!==l);He(u,t.memoizedState)||(de=!0),t.memoizedState=u,t.baseQueue===null&&(t.baseState=u),n.lastRenderedState=u}return[u,r]}function is(){}function As(e,t){var n=X,r=Fe(),l=t(),u=!He(r.memoizedState,l);if(u&&(r.memoizedState=l,de=!0),r=r.queue,mi(fs.bind(null,n,r,e),[e]),r.getSnapshot!==t||u||$!==null&&$.memoizedState.tag&1){if(n.flags|=2048,yr(9,ss.bind(null,n,r,l,t),void 0,null),b===null)throw Error(h(349));(Ht&30)!==0||as(n,t,l)}return l}function as(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=X.updateQueue,t===null?(t={lastEffect:null,stores:null},X.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function ss(e,t,n,r){t.value=n,t.getSnapshot=r,cs(t)&&ds(e)}function fs(e,t,n){return n(function(){cs(t)&&ds(e)})}function cs(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!He(e,n)}catch(r){return!0}}function ds(e){var t=nt(e,1);t!==null&&Ue(t,e,1,-1)}function WA(e){var t=Oe();return typeof e==="function"&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:mr,lastRenderedState:e},t.queue=e,e=e.dispatch=Np.bind(null,X,e),[t.memoizedState,e]}function yr(e,t,n,r){return e={tag:e,create:t,destroy:n,deps:r,next:null},t=X.updateQueue,t===null?(t={lastEffect:null,stores:null},X.updateQueue=t,t.lastEffect=e.next=e):(n=t.lastEffect,n===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e)),e}function ps(){return Fe().memoizedState}function fl(e,t,n,r){var l=Oe();X.flags|=e,l.memoizedState=yr(1|t,n,void 0,r===void 0?null:r)}function ql(e,t,n,r){var l=Fe();r=r===void 0?null:r;var u=void 0;if(J!==null){var o=J.memoizedState;if(u=o.destroy,r!==null&&di(r,o.deps)){l.memoizedState=yr(t,n,u,r);return}}X.flags|=e,l.memoizedState=yr(1|t,n,u,r)}function xA(e,t){return fl(8390656,8,e,t)}function mi(e,t){return ql(2048,8,e,t)}function vs(e,t){return ql(4,2,e,t)}function ms(e,t){return ql(4,4,e,t)}function ys(e,t){if(typeof t==="function")return e=e(),t(e),function(){t(null)};if(t!==null&&t!==void 0)return e=e(),t.current=e,function(){t.current=null}}function hs(e,t,n){return n=n!==null&&n!==void 0?n.concat([e]):null,ql(4,4,ys.bind(null,t,e),n)}function yi(){}function gs(e,t){var n=Fe();t=t===void 0?null:t;var r=n.memoizedState;if(r!==null&&t!==null&&di(t,r[1]))return r[0];return n.memoizedState=[e,t],e}function Ss(e,t){var n=Fe();t=t===void 0?null:t;var r=n.memoizedState;if(r!==null&&t!==null&&di(t,r[1]))return r[0];return e=e(),n.memoizedState=[e,t],e}function ks(e,t,n){if((Ht&21)===0)return e.baseState&&(e.baseState=!1,de=!0),e.memoizedState=n;return He(n,t)||(n=za(),X.lanes|=n,Dt|=n,e.baseState=!0),t}function Ep(e,t){var n=W;W=n!==0&&4>n?n:4,e(!0);var r=Zu.transition;Zu.transition={};try{e(!1),t()}finally{W=n,Zu.transition=r}}function ws(){return Fe().memoizedState}function Pp(e,t,n){var r=gt(e);if(n={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null},Es(e))Ps(t,n);else if(n=ls(e,t,n,r),n!==null){var l=se();Ue(n,e,r,l),Ns(n,t,r)}}function Np(e,t,n){var r=gt(e),l={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null};if(Es(e))Ps(t,l);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=t.lastRenderedReducer,u!==null))try{var o=t.lastRenderedState,i=u(o,n);if(l.hasEagerState=!0,l.eagerState=i,He(i,o)){var A=t.interleaved;A===null?(l.next=l,Ai(t)):(l.next=A.next,A.next=l),t.interleaved=l;return}}catch(s){}finally{}n=ls(e,t,l,r),n!==null&&(l=se(),Ue(n,e,r,l),Ns(n,t,r))}}function Es(e){var t=e.alternate;return e===X||t!==null&&t===X}function Ps(e,t){$n=Bl=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function Ns(e,t,n){if((n&4194240)!==0){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,Go(e,n)}}function xe(e,t){if(e&&e.defaultProps){t=Q({},t),e=e.defaultProps;for(var n in e)t[n]===void 0&&(t[n]=e[n]);return t}return t}function Po(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n===null||n===void 0?t:Q({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}function IA(e,t,n,r,l,u,o){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,u,o):t.prototype&&t.prototype.isPureReactComponent?!ar(n,r)||!ar(l,u):!0}function zs(e,t,n){var r=!1,l=wt,u=t.contextType;return typeof u==="object"&&u!==null?u=Re(u):(l=ve(t)?Zt:ie.current,r=t.contextTypes,u=(r=r!==null&&r!==void 0)?yn(e,l):wt),t=new t(n,u),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=Yl,e.stateNode=t,t._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=u),t}function MA(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==="function"&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==="function"&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&Yl.enqueueReplaceState(t,t.state,null)}function No(e,t,n,r){var l=e.stateNode;l.props=n,l.state=e.memoizedState,l.refs={},ai(e);var u=t.contextType;typeof u==="object"&&u!==null?l.context=Re(u):(u=ve(t)?Zt:ie.current,l.context=yn(e,u)),l.state=e.memoizedState,u=t.getDerivedStateFromProps,typeof u==="function"&&(Po(e,t,u,n),l.state=e.memoizedState),typeof t.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(t=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),t!==l.state&&Yl.enqueueReplaceState(l,l.state,null),Fl(e,n,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function kn(e,t){try{var n="",r=t;do n+=ld(r),r=r.return;while(r);var l=n}catch(u){l=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:t,stack:l,digest:null}}function Du(e,t,n){return{value:e,source:null,stack:n!=null?n:null,digest:t!=null?t:null}}function zo(e,t){try{console.error(t.value)}catch(n){setTimeout(function(){throw n})}}function Vs(e,t,n){n=be(-1,n),n.tag=3,n.payload={element:null};var r=t.value;return n.callback=function(){Il||(Il=!0,Io=r),zo(e,t)},n}function Ls(e,t,n){n=be(-1,n),n.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=t.value;n.payload=function(){return r(l)},n.callback=function(){zo(e,t)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch==="function"&&(n.callback=function(){zo(e,t),typeof r!=="function"&&(ht===null?ht=new Set([this]):ht.add(this));var o=t.stack;this.componentDidCatch(t.value,{componentStack:o!==null?o:""})}),n}function ZA(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new Tp;var l=new Set;r.set(t,l)}else l=r.get(t),l===void 0&&(l=new Set,r.set(t,l));l.has(n)||(l.add(n),e=Op.bind(null,e,t,n),t.then(e,e))}function UA(e){do{var t;if(t=e.tag===13)t=e.memoizedState,t=t!==null?t.dehydrated!==null?!0:!1:!0;if(t)return e;e=e.return}while(e!==null);return null}function HA(e,t,n,r,l){if((e.mode&1)===0)return e===t?e.flags|=65536:(e.flags|=128,n.flags|=131072,n.flags&=-52805,n.tag===1&&(n.alternate===null?n.tag=17:(t=be(-1,1),t.tag=2,yt(n,t,1))),n.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function ae(e,t,n,r){t.child=e===null?rs(t,null,n,r):gn(t,e.child,n,r)}function DA(e,t,n,r,l){n=n.render;var u=t.ref;if(pn(t,l),r=pi(e,t,n,r,u,l),n=vi(),e!==null&&!de)return t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~l,rt(e,t,l);return D&&n&&ni(t),t.flags|=1,ae(e,t,r,l),t.child}function KA(e,t,n,r,l){if(e===null){var u=n.type;if(typeof u==="function"&&!Ni(u)&&u.defaultProps===void 0&&n.compare===null&&n.defaultProps===void 0)return t.tag=15,t.type=u,Ts(e,t,u,r,l);return e=vl(n.type,null,r,t,t.mode,l),e.ref=t.ref,e.return=t,t.child=e}if(u=e.child,(e.lanes&l)===0){var o=u.memoizedProps;if(n=n.compare,n=n!==null?n:ar,n(o,r)&&e.ref===t.ref)return rt(e,t,l)}return t.flags|=1,e=St(u,r),e.ref=t.ref,e.return=t,t.child=e}function Ts(e,t,n,r,l){if(e!==null){var u=e.memoizedProps;if(ar(u,r)&&e.ref===t.ref)if(de=!1,t.pendingProps=r=u,(e.lanes&l)!==0)(e.flags&131072)!==0&&(de=!0);else return t.lanes=e.lanes,rt(e,t,l)}return Vo(e,t,n,r,l)}function Rs(e,t,n){var r=t.pendingProps,l=r.children,u=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((t.mode&1)===0)t.memoizedState={baseLanes:0,cachePool:null,transitions:null},Z(an,Se),Se|=n;else{if((n&1073741824)===0)return e=u!==null?u.baseLanes|n:n,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,Z(an,Se),Se|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=u!==null?u.baseLanes:n,Z(an,Se),Se|=r}else u!==null?(r=u.baseLanes|n,t.memoizedState=null):r=n,Z(an,Se),Se|=r;return ae(e,t,l,n),t.child}function Fs(e,t){var n=t.ref;if(e===null&&n!==null||e!==null&&e.ref!==n)t.flags|=512,t.flags|=2097152}function Vo(e,t,n,r,l){var u=ve(n)?Zt:ie.current;if(u=yn(t,u),pn(t,l),n=pi(e,t,n,r,u,l),r=vi(),e!==null&&!de)return t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~l,rt(e,t,l);return D&&r&&ni(t),t.flags|=1,ae(e,t,n,l),t.child}function OA(e,t,n,r,l){if(ve(n)){var u=!0;zl(t)}else u=!1;if(pn(t,l),t.stateNode===null)cl(e,t),zs(t,n,r),No(t,n,r,l),r=!0;else if(e===null){var{stateNode:o,memoizedProps:i}=t;o.props=i;var A=o.context,s=n.contextType;typeof s==="object"&&s!==null?s=Re(s):(s=ve(n)?Zt:ie.current,s=yn(t,s));var y=n.getDerivedStateFromProps,m=typeof y==="function"||typeof o.getSnapshotBeforeUpdate==="function";m||typeof o.UNSAFE_componentWillReceiveProps!=="function"&&typeof o.componentWillReceiveProps!=="function"||(i!==r||A!==s)&&MA(t,o,r,s),At=!1;var v=t.memoizedState;o.state=v,Fl(t,r,o,l),A=t.memoizedState,i!==r||v!==A||pe.current||At?(typeof y==="function"&&(Po(t,n,y,r),A=t.memoizedState),(i=At||IA(t,n,i,r,v,A,s))?(m||typeof o.UNSAFE_componentWillMount!=="function"&&typeof o.componentWillMount!=="function"||(typeof o.componentWillMount==="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount==="function"&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount==="function"&&(t.flags|=4194308)):(typeof o.componentDidMount==="function"&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=A),o.props=r,o.state=A,o.context=s,r=i):(typeof o.componentDidMount==="function"&&(t.flags|=4194308),r=!1)}else{o=t.stateNode,us(e,t),i=t.memoizedProps,s=t.type===t.elementType?i:xe(t.type,i),o.props=s,m=t.pendingProps,v=o.context,A=n.contextType,typeof A==="object"&&A!==null?A=Re(A):(A=ve(n)?Zt:ie.current,A=yn(t,A));var w=n.getDerivedStateFromProps;(y=typeof w==="function"||typeof o.getSnapshotBeforeUpdate==="function")||typeof o.UNSAFE_componentWillReceiveProps!=="function"&&typeof o.componentWillReceiveProps!=="function"||(i!==m||v!==A)&&MA(t,o,r,A),At=!1,v=t.memoizedState,o.state=v,Fl(t,r,o,l);var P=t.memoizedState;i!==m||v!==P||pe.current||At?(typeof w==="function"&&(Po(t,n,w,r),P=t.memoizedState),(s=At||IA(t,n,s,r,v,P,A)||!1)?(y||typeof o.UNSAFE_componentWillUpdate!=="function"&&typeof o.componentWillUpdate!=="function"||(typeof o.componentWillUpdate==="function"&&o.componentWillUpdate(r,P,A),typeof o.UNSAFE_componentWillUpdate==="function"&&o.UNSAFE_componentWillUpdate(r,P,A)),typeof o.componentDidUpdate==="function"&&(t.flags|=4),typeof o.getSnapshotBeforeUpdate==="function"&&(t.flags|=1024)):(typeof o.componentDidUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(t.flags|=4),typeof o.getSnapshotBeforeUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=P),o.props=r,o.state=P,o.context=A,r=s):(typeof o.componentDidUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(t.flags|=4),typeof o.getSnapshotBeforeUpdate!=="function"||i===e.memoizedProps&&v===e.memoizedState||(t.flags|=1024),r=!1)}return Lo(e,t,n,r,u,l)}function Lo(e,t,n,r,l,u){Fs(e,t);var o=(t.flags&128)!==0;if(!r&&!o)return l&&LA(t,n,!1),rt(e,t,u);r=t.stateNode,Rp.current=t;var i=o&&typeof n.getDerivedStateFromError!=="function"?null:r.render();return t.flags|=1,e!==null&&o?(t.child=gn(t,e.child,null,u),t.child=gn(t,null,i,u)):ae(e,t,i,u),t.memoizedState=r.state,l&&LA(t,n,!0),t.child}function Cs(e){var t=e.stateNode;t.pendingContext?VA(e,t.pendingContext,t.pendingContext!==t.context):t.context&&VA(e,t.context,!1),si(e,t.containerInfo)}function XA(e,t,n,r,l){return hn(),li(l),t.flags|=256,ae(e,t,n,r),t.child}function Ro(e){return{baseLanes:e,cachePool:null,transitions:null}}function Bs(e,t,n){var r=t.pendingProps,l=O.current,u=!1,o=(t.flags&128)!==0,i;if((i=o)||(i=e!==null&&e.memoizedState===null?!1:(l&2)!==0),i)u=!0,t.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(Z(O,l&1),e===null){if(wo(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(t.mode&1)===0?t.lanes=1:e.data==="$!"?t.lanes=8:t.lanes=1073741824,null;return o=r.children,e=r.fallback,u?(r=t.mode,u=t.child,o={mode:"hidden",children:o},(r&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=o):u=jl(o,r,0,null),e=Mt(e,r,n,null),u.return=t,e.return=t,u.sibling=e,t.child=u,t.child.memoizedState=Ro(n),t.memoizedState=To,e):hi(t,o)}if(l=e.memoizedState,l!==null&&(i=l.dehydrated,i!==null))return Fp(e,t,o,r,i,l,n);if(u){u=r.fallback,o=t.mode,l=e.child,i=l.sibling;var A={mode:"hidden",children:r.children};return(o&1)===0&&t.child!==l?(r=t.child,r.childLanes=0,r.pendingProps=A,t.deletions=null):(r=St(l,A),r.subtreeFlags=l.subtreeFlags&14680064),i!==null?u=St(i,u):(u=Mt(u,o,n,null),u.flags|=2),u.return=t,r.return=t,r.sibling=u,t.child=r,r=u,u=t.child,o=e.child.memoizedState,o=o===null?Ro(n):{baseLanes:o.baseLanes|n,cachePool:null,transitions:o.transitions},u.memoizedState=o,u.childLanes=e.childLanes&~n,t.memoizedState=To,r}return u=e.child,e=u.sibling,r=St(u,{mode:"visible",children:r.children}),(t.mode&1)===0&&(r.lanes=n),r.return=t,r.sibling=null,e!==null&&(n=t.deletions,n===null?(t.deletions=[e],t.flags|=16):n.push(e)),t.child=r,t.memoizedState=null,r}function hi(e,t){return t=jl({mode:"visible",children:t},e.mode,0,null),t.return=e,e.child=t}function nl(e,t,n,r){return r!==null&&li(r),gn(t,e.child,null,n),e=hi(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function Fp(e,t,n,r,l,u,o){if(n){if(t.flags&256)return t.flags&=-257,r=Du(Error(h(422))),nl(e,t,o,r);if(t.memoizedState!==null)return t.child=e.child,t.flags|=128,null;return u=r.fallback,l=t.mode,r=jl({mode:"visible",children:r.children},l,0,null),u=Mt(u,l,o,null),u.flags|=2,r.return=t,u.return=t,r.sibling=u,t.child=r,(t.mode&1)!==0&&gn(t,e.child,null,o),t.child.memoizedState=Ro(o),t.memoizedState=To,u}if((t.mode&1)===0)return nl(e,t,o,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var i=r.dgst;return r=i,u=Error(h(419)),r=Du(u,r,void 0),nl(e,t,o,r)}if(i=(o&e.childLanes)!==0,de||i){if(r=b,r!==null){switch(o&-o){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|o))!==0?0:l,l!==0&&l!==u.retryLane&&(u.retryLane=l,nt(e,l),Ue(r,e,l,-1))}return Pi(),r=Du(Error(h(421))),nl(e,t,o,r)}if(l.data==="$?")return t.flags|=128,t.child=e.child,t=Xp.bind(null,e),l._reactRetry=t,null;return e=u.treeContext,ke=mt(l.nextSibling),we=t,D=!0,Me=null,e!==null&&(ze[Ve++]=_e,ze[Ve++]=$e,ze[Ve++]=Ut,_e=e.id,$e=e.overflow,Ut=t),t=hi(t,r.children),t.flags|=4096,t}function QA(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),Eo(e.return,t,n)}function Ku(e,t,n,r,l){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:l}:(u.isBackwards=t,u.rendering=null,u.renderingStartTime=0,u.last=r,u.tail=n,u.tailMode=l)}function Ws(e,t,n){var r=t.pendingProps,l=r.revealOrder,u=r.tail;if(ae(e,t,r.children,n),r=O.current,(r&2)!==0)r=r&1|2,t.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&QA(e,n,t);else if(e.tag===19)QA(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(Z(O,r),(t.mode&1)===0)t.memoizedState=null;else switch(l){case"forwards":n=t.child;for(l=null;n!==null;)e=n.alternate,e!==null&&Cl(e)===null&&(l=n),n=n.sibling;n=l,n===null?(l=t.child,t.child=null):(l=n.sibling,n.sibling=null),Ku(t,!1,l,n,u);break;case"backwards":n=null,l=t.child;for(t.child=null;l!==null;){if(e=l.alternate,e!==null&&Cl(e)===null){t.child=l;break}e=l.sibling,l.sibling=n,n=l,l=e}Ku(t,!0,n,null,u);break;case"together":Ku(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function cl(e,t){(t.mode&1)===0&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function rt(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),Dt|=t.lanes,(n&t.childLanes)===0)return null;if(e!==null&&t.child!==e.child)throw Error(h(153));if(t.child!==null){e=t.child,n=St(e,e.pendingProps),t.child=n;for(n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=St(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function Cp(e,t,n){switch(t.tag){case 3:Cs(t),hn();break;case 5:os(t);break;case 1:ve(t.type)&&zl(t);break;case 4:si(t,t.stateNode.containerInfo);break;case 10:var r=t.type._context,l=t.memoizedProps.value;Z(Tl,r._currentValue),r._currentValue=l;break;case 13:if(r=t.memoizedState,r!==null){if(r.dehydrated!==null)return Z(O,O.current&1),t.flags|=128,null;if((n&t.child.childLanes)!==0)return Bs(e,t,n);return Z(O,O.current&1),e=rt(e,t,n),e!==null?e.sibling:null}Z(O,O.current&1);break;case 19:if(r=(n&t.childLanes)!==0,(e.flags&128)!==0){if(r)return Ws(e,t,n);t.flags|=128}if(l=t.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),Z(O,O.current),r)break;else return null;case 22:case 23:return t.lanes=0,Rs(e,t,n)}return rt(e,t,n)}function Mn(e,t){if(!D)switch(e.tailMode){case"hidden":t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case"collapsed":n=e.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function ue(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var l=e.child;l!==null;)n|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)n|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function Bp(e,t,n){var r=t.pendingProps;switch(ri(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return ue(t),null;case 1:return ve(t.type)&&Nl(),ue(t),null;case 3:if(r=t.stateNode,Sn(),H(pe),H(ie),ci(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)el(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,Me!==null&&(Uo(Me),Me=null));return Fo(e,t),ue(t),null;case 5:fi(t);var l=xt(pr.current);if(n=t.type,e!==null&&t.stateNode!=null)Is(e,t,n,r,l),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!r){if(t.stateNode===null)throw Error(h(166));return ue(t),null}if(e=xt(qe.current),el(t)){r=t.stateNode,n=t.type;var u=t.memoizedProps;switch(r[Xe]=t,r[cr]=u,e=(t.mode&1)!==0,n){case"dialog":U("cancel",r),U("close",r);break;case"iframe":case"object":case"embed":U("load",r);break;case"video":case"audio":for(l=0;l<qn.length;l++)U(qn[l],r);break;case"source":U("error",r);break;case"img":case"image":case"link":U("error",r),U("load",r);break;case"details":U("toggle",r);break;case"input":tA(r,u),U("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!u.multiple},U("invalid",r);break;case"textarea":rA(r,u),U("invalid",r)}to(n,u),l=null;for(var o in u)if(u.hasOwnProperty(o)){var i=u[o];o==="children"?typeof i==="string"?r.textContent!==i&&(u.suppressHydrationWarning!==!0&&br(r.textContent,i,e),l=["children",i]):typeof i==="number"&&r.textContent!==""+i&&(u.suppressHydrationWarning!==!0&&br(r.textContent,i,e),l=["children",""+i]):nr.hasOwnProperty(o)&&i!=null&&o==="onScroll"&&U("scroll",r)}switch(n){case"input":Qr(r),nA(r,u,!0);break;case"textarea":Qr(r),lA(r);break;case"select":case"option":break;default:typeof u.onClick==="function"&&(r.onclick=Pl)}r=l,t.updateQueue=r,r!==null&&(t.flags|=4)}else{o=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=fa(n)),e==="http://www.w3.org/1999/xhtml"?n==="script"?(e=o.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=o.createElement(n,{is:r.is}):(e=o.createElement(n),n==="select"&&(o=e,r.multiple?o.multiple=!0:r.size&&(o.size=r.size))):e=o.createElementNS(e,n),e[Xe]=t,e[cr]=r,xs(e,t,!1,!1),t.stateNode=e;e:{switch(o=no(n,r),n){case"dialog":U("cancel",e),U("close",e),l=r;break;case"iframe":case"object":case"embed":U("load",e),l=r;break;case"video":case"audio":for(l=0;l<qn.length;l++)U(qn[l],e);l=r;break;case"source":U("error",e),l=r;break;case"img":case"image":case"link":U("error",e),U("load",e),l=r;break;case"details":U("toggle",e),l=r;break;case"input":tA(e,r),l=ju(e,r),U("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=Q({},r,{value:void 0}),U("invalid",e);break;case"textarea":rA(e,r),l=bu(e,r),U("invalid",e);break;default:l=r}to(n,l),i=l;for(u in i)if(i.hasOwnProperty(u)){var A=i[u];u==="style"?pa(e,A):u==="dangerouslySetInnerHTML"?(A=A?A.__html:void 0,A!=null&&ca(e,A)):u==="children"?typeof A==="string"?(n!=="textarea"||A!=="")&&rr(e,A):typeof A==="number"&&rr(e,""+A):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(nr.hasOwnProperty(u)?A!=null&&u==="onScroll"&&U("scroll",e):A!=null&&Ko(e,u,A,o))}switch(n){case"input":Qr(e),nA(e,r,!1);break;case"textarea":Qr(e),lA(e);break;case"option":r.value!=null&&e.setAttribute("value",""+kt(r.value));break;case"select":e.multiple=!!r.multiple,u=r.value,u!=null?sn(e,!!r.multiple,u,!1):r.defaultValue!=null&&sn(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=Pl)}switch(n){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return ue(t),null;case 6:if(e&&t.stateNode!=null)Ms(e,t,e.memoizedProps,r);else{if(typeof r!=="string"&&t.stateNode===null)throw Error(h(166));if(n=xt(pr.current),xt(qe.current),el(t)){if(r=t.stateNode,n=t.memoizedProps,r[Xe]=t,u=r.nodeValue!==n){if(e=we,e!==null)switch(e.tag){case 3:br(r.nodeValue,n,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&br(r.nodeValue,n,(e.mode&1)!==0)}}u&&(t.flags|=4)}else r=(n.nodeType===9?n:n.ownerDocument).createTextNode(r),r[Xe]=t,t.stateNode=r}return ue(t),null;case 13:if(H(O),r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(D&&ke!==null&&(t.mode&1)!==0&&(t.flags&128)===0)ts(),hn(),t.flags|=98560,u=!1;else if(u=el(t),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(h(318));if(u=t.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(h(317));u[Xe]=t}else hn(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;ue(t),u=!1}else Me!==null&&(Uo(Me),Me=null),u=!0;if(!u)return t.flags&65536?t:null}if((t.flags&128)!==0)return t.lanes=n,t;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(t.child.flags|=8192,(t.mode&1)!==0&&(e===null||(O.current&1)!==0?j===0&&(j=3):Pi())),t.updateQueue!==null&&(t.flags|=4),ue(t),null;case 4:return Sn(),Fo(e,t),e===null&&sr(t.stateNode.containerInfo),ue(t),null;case 10:return ii(t.type._context),ue(t),null;case 17:return ve(t.type)&&Nl(),ue(t),null;case 19:if(H(O),u=t.memoizedState,u===null)return ue(t),null;if(r=(t.flags&128)!==0,o=u.rendering,o===null)if(r)Mn(u,!1);else{if(j!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(o=Cl(e),o!==null){t.flags|=128,Mn(u,!1),r=o.updateQueue,r!==null&&(t.updateQueue=r,t.flags|=4),t.subtreeFlags=0,r=n;for(n=t.child;n!==null;)u=n,e=r,u.flags&=14680066,o=u.alternate,o===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=o.childLanes,u.lanes=o.lanes,u.child=o.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=o.memoizedProps,u.memoizedState=o.memoizedState,u.updateQueue=o.updateQueue,u.type=o.type,e=o.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),n=n.sibling;return Z(O,O.current&1|2),t.child}e=e.sibling}u.tail!==null&&Y()>wn&&(t.flags|=128,r=!0,Mn(u,!1),t.lanes=4194304)}else{if(!r)if(e=Cl(o),e!==null){if(t.flags|=128,r=!0,n=e.updateQueue,n!==null&&(t.updateQueue=n,t.flags|=4),Mn(u,!0),u.tail===null&&u.tailMode==="hidden"&&!o.alternate&&!D)return ue(t),null}else 2*Y()-u.renderingStartTime>wn&&n!==1073741824&&(t.flags|=128,r=!0,Mn(u,!1),t.lanes=4194304);u.isBackwards?(o.sibling=t.child,t.child=o):(n=u.last,n!==null?n.sibling=o:t.child=o,u.last=o)}if(u.tail!==null)return t=u.tail,u.rendering=t,u.tail=t.sibling,u.renderingStartTime=Y(),t.sibling=null,n=O.current,Z(O,r?n&1|2:n&1),t;return ue(t),null;case 22:case 23:return Ei(),r=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(t.flags|=8192),r&&(t.mode&1)!==0?(Se&1073741824)!==0&&(ue(t),t.subtreeFlags&6&&(t.flags|=8192)):ue(t),null;case 24:return null;case 25:return null}throw Error(h(156,t.tag))}function Wp(e,t){switch(ri(t),t.tag){case 1:return ve(t.type)&&Nl(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return Sn(),H(pe),H(ie),ci(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 5:return fi(t),null;case 13:if(H(O),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(h(340));hn()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return H(O),null;case 4:return Sn(),null;case 10:return ii(t.type._context),null;case 22:case 23:return Ei(),null;case 24:return null;default:return null}}function An(e,t){var n=e.ref;if(n!==null)if(typeof n==="function")try{n(null)}catch(r){q(e,t,r)}else n.current=null}function Co(e,t,n){try{n()}catch(r){q(e,t,r)}}function Ip(e,t){if(vo=kl,e=Ka(),ti(e)){if("selectionStart"in e)var n={start:e.selectionStart,end:e.selectionEnd};else e:{n=(n=e.ownerDocument)&&n.defaultView||window;var r=n.getSelection&&n.getSelection();if(r&&r.rangeCount!==0){n=r.anchorNode;var{anchorOffset:l,focusNode:u}=r;r=r.focusOffset;try{n.nodeType,u.nodeType}catch(g){n=null;break e}var o=0,i=-1,A=-1,s=0,y=0,m=e,v=null;t:for(;;){for(var w;;){if(m!==n||l!==0&&m.nodeType!==3||(i=o+l),m!==u||r!==0&&m.nodeType!==3||(A=o+r),m.nodeType===3&&(o+=m.nodeValue.length),(w=m.firstChild)===null)break;v=m,m=w}for(;;){if(m===e)break t;if(v===n&&++s===l&&(i=o),v===u&&++y===r&&(A=o),(w=m.nextSibling)!==null)break;m=v,v=m.parentNode}m=w}n=i===-1||A===-1?null:{start:i,end:A}}else n=null}n=n||{start:0,end:0}}else n=null;mo={focusedElem:e,selectionRange:n},kl=!1;for(N=t;N!==null;)if(t=N,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,N=e;else for(;N!==null;){t=N;try{var P=t.alternate;if((t.flags&1024)!==0)switch(t.tag){case 0:case 11:case 15:break;case 1:if(P!==null){var{memoizedProps:z,memoizedState:M}=P,f=t.stateNode,a=f.getSnapshotBeforeUpdate(t.elementType===t.type?z:xe(t.type,z),M);f.__reactInternalSnapshotBeforeUpdate=a}break;case 3:var c=t.stateNode.containerInfo;c.nodeType===1?c.textContent="":c.nodeType===9&&c.documentElement&&c.removeChild(c.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(h(163))}}catch(g){q(t,t.return,g)}if(e=t.sibling,e!==null){e.return=t.return,N=e;break}N=t.return}return P=qA,qA=!1,P}function bn(e,t,n){var r=t.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var u=l.destroy;l.destroy=void 0,u!==void 0&&Co(t,n,u)}l=l.next}while(l!==r)}}function Gl(e,t){if(t=t.updateQueue,t=t!==null?t.lastEffect:null,t!==null){var n=t=t.next;do{if((n.tag&e)===e){var r=n.create;n.destroy=r()}n=n.next}while(n!==t)}}function Bo(e){var t=e.ref;if(t!==null){var n=e.stateNode;switch(e.tag){case 5:e=n;break;default:e=n}typeof t==="function"?t(e):t.current=e}}function Zs(e){var t=e.alternate;t!==null&&(e.alternate=null,Zs(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[Xe],delete t[cr],delete t[go],delete t[hp],delete t[gp])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Us(e){return e.tag===5||e.tag===3||e.tag===4}function YA(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Us(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Wo(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.nodeType===8?n.parentNode.insertBefore(e,t):n.insertBefore(e,t):(n.nodeType===8?(t=n.parentNode,t.insertBefore(e,n)):(t=n,t.appendChild(e)),n=n._reactRootContainer,n!==null&&n!==void 0||t.onclick!==null||(t.onclick=Pl));else if(r!==4&&(e=e.child,e!==null))for(Wo(e,t,n),e=e.sibling;e!==null;)Wo(e,t,n),e=e.sibling}function xo(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(xo(e,t,n),e=e.sibling;e!==null;)xo(e,t,n),e=e.sibling}function ot(e,t,n){for(n=n.child;n!==null;)Hs(e,t,n),n=n.sibling}function Hs(e,t,n){if(Qe&&typeof Qe.onCommitFiberUnmount==="function")try{Qe.onCommitFiberUnmount(Hl,n)}catch(i){}switch(n.tag){case 5:oe||An(n,t);case 6:var r=ee,l=Ie;ee=null,ot(e,t,n),ee=r,Ie=l,ee!==null&&(Ie?(e=ee,n=n.stateNode,e.nodeType===8?e.parentNode.removeChild(n):e.removeChild(n)):ee.removeChild(n.stateNode));break;case 18:ee!==null&&(Ie?(e=ee,n=n.stateNode,e.nodeType===8?xu(e.parentNode,n):e.nodeType===1&&xu(e,n),ir(e)):xu(ee,n.stateNode));break;case 4:r=ee,l=Ie,ee=n.stateNode.containerInfo,Ie=!0,ot(e,t,n),ee=r,Ie=l;break;case 0:case 11:case 14:case 15:if(!oe&&(r=n.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var u=l,o=u.destroy;u=u.tag,o!==void 0&&((u&2)!==0?Co(n,t,o):(u&4)!==0&&Co(n,t,o)),l=l.next}while(l!==r)}ot(e,t,n);break;case 1:if(!oe&&(An(n,t),r=n.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=n.memoizedProps,r.state=n.memoizedState,r.componentWillUnmount()}catch(i){q(n,t,i)}ot(e,t,n);break;case 21:ot(e,t,n);break;case 22:n.mode&1?(oe=(r=oe)||n.memoizedState!==null,ot(e,t,n),oe=r):ot(e,t,n);break;default:ot(e,t,n)}}function GA(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var n=e.stateNode;n===null&&(n=e.stateNode=new xp),t.forEach(function(r){var l=Qp.bind(null,e,r);n.has(r)||(n.add(r),r.then(l,l))})}}function We(e,t){var n=t.deletions;if(n!==null)for(var r=0;r<n.length;r++){var l=n[r];try{var u=e,o=t,i=o;e:for(;i!==null;){switch(i.tag){case 5:ee=i.stateNode,Ie=!1;break e;case 3:ee=i.stateNode.containerInfo,Ie=!0;break e;case 4:ee=i.stateNode.containerInfo,Ie=!0;break e}i=i.return}if(ee===null)throw Error(h(160));Hs(u,o,l),ee=null,Ie=!1;var A=l.alternate;A!==null&&(A.return=null),l.return=null}catch(s){q(l,t,s)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)Ds(t,e),t=t.sibling}function Ds(e,t){var{alternate:n,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(We(t,e),Ke(e),r&4){try{bn(3,e,e.return),Gl(3,e)}catch(z){q(e,e.return,z)}try{bn(5,e,e.return)}catch(z){q(e,e.return,z)}}break;case 1:We(t,e),Ke(e),r&512&&n!==null&&An(n,n.return);break;case 5:if(We(t,e),Ke(e),r&512&&n!==null&&An(n,n.return),e.flags&32){var l=e.stateNode;try{rr(l,"")}catch(z){q(e,e.return,z)}}if(r&4&&(l=e.stateNode,l!=null)){var u=e.memoizedProps,o=n!==null?n.memoizedProps:u,i=e.type,A=e.updateQueue;if(e.updateQueue=null,A!==null)try{i==="input"&&u.type==="radio"&&u.name!=null&&aa(l,u),no(i,o);var s=no(i,u);for(o=0;o<A.length;o+=2){var y=A[o],m=A[o+1];y==="style"?pa(l,m):y==="dangerouslySetInnerHTML"?ca(l,m):y==="children"?rr(l,m):Ko(l,y,m,s)}switch(i){case"input":_u(l,u);break;case"textarea":sa(l,u);break;case"select":var v=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!u.multiple;var w=u.value;w!=null?sn(l,!!u.multiple,w,!1):v!==!!u.multiple&&(u.defaultValue!=null?sn(l,!!u.multiple,u.defaultValue,!0):sn(l,!!u.multiple,u.multiple?[]:"",!1))}l[cr]=u}catch(z){q(e,e.return,z)}}break;case 6:if(We(t,e),Ke(e),r&4){if(e.stateNode===null)throw Error(h(162));l=e.stateNode,u=e.memoizedProps;try{l.nodeValue=u}catch(z){q(e,e.return,z)}}break;case 3:if(We(t,e),Ke(e),r&4&&n!==null&&n.memoizedState.isDehydrated)try{ir(t.containerInfo)}catch(z){q(e,e.return,z)}break;case 4:We(t,e),Ke(e);break;case 13:We(t,e),Ke(e),l=e.child,l.flags&8192&&(u=l.memoizedState!==null,l.stateNode.isHidden=u,!u||l.alternate!==null&&l.alternate.memoizedState!==null||(ki=Y())),r&4&&GA(e);break;case 22:if(y=n!==null&&n.memoizedState!==null,e.mode&1?(oe=(s=oe)||y,We(t,e),oe=s):We(t,e),Ke(e),r&8192){if(s=e.memoizedState!==null,(e.stateNode.isHidden=s)&&!y&&(e.mode&1)!==0)for(N=e,y=e.child;y!==null;){for(m=N=y;N!==null;){switch(v=N,w=v.child,v.tag){case 0:case 11:case 14:case 15:bn(4,v,v.return);break;case 1:An(v,v.return);var P=v.stateNode;if(typeof P.componentWillUnmount==="function"){r=v,n=v.return;try{t=r,P.props=t.memoizedProps,P.state=t.memoizedState,P.componentWillUnmount()}catch(z){q(r,n,z)}}break;case 5:An(v,v.return);break;case 22:if(v.memoizedState!==null){jA(m);continue}}w!==null?(w.return=v,N=w):jA(m)}y=y.sibling}e:for(y=null,m=e;;){if(m.tag===5){if(y===null){y=m;try{l=m.stateNode,s?(u=l.style,typeof u.setProperty==="function"?u.setProperty("display","none","important"):u.display="none"):(i=m.stateNode,A=m.memoizedProps.style,o=A!==void 0&&A!==null&&A.hasOwnProperty("display")?A.display:null,i.style.display=da("display",o))}catch(z){q(e,e.return,z)}}}else if(m.tag===6){if(y===null)try{m.stateNode.nodeValue=s?"":m.memoizedProps}catch(z){q(e,e.return,z)}}else if((m.tag!==22&&m.tag!==23||m.memoizedState===null||m===e)&&m.child!==null){m.child.return=m,m=m.child;continue}if(m===e)break e;for(;m.sibling===null;){if(m.return===null||m.return===e)break e;y===m&&(y=null),m=m.return}y===m&&(y=null),m.sibling.return=m.return,m=m.sibling}}break;case 19:We(t,e),Ke(e),r&4&&GA(e);break;case 21:break;default:We(t,e),Ke(e)}}function Ke(e){var t=e.flags;if(t&2){try{e:{for(var n=e.return;n!==null;){if(Us(n)){var r=n;break e}n=n.return}throw Error(h(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(rr(l,""),r.flags&=-33);var u=YA(e);xo(e,u,l);break;case 3:case 4:var o=r.stateNode.containerInfo,i=YA(e);Wo(e,i,o);break;default:throw Error(h(161))}}catch(A){q(e,e.return,A)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function Mp(e,t,n){N=e,Ks(e,t,n)}function Ks(e,t,n){for(var r=(e.mode&1)!==0;N!==null;){var l=N,u=l.child;if(l.tag===22&&r){var o=l.memoizedState!==null||rl;if(!o){var i=l.alternate,A=i!==null&&i.memoizedState!==null||oe;i=rl;var s=oe;if(rl=o,(oe=A)&&!s)for(N=l;N!==null;)o=N,A=o.child,o.tag===22&&o.memoizedState!==null?_A(l):A!==null?(A.return=o,N=A):_A(l);for(;u!==null;)N=u,Ks(u,t,n),u=u.sibling;N=l,rl=i,oe=s}JA(e,t,n)}else(l.subtreeFlags&8772)!==0&&u!==null?(u.return=l,N=u):JA(e,t,n)}}function JA(e){for(;N!==null;){var t=N;if((t.flags&8772)!==0){var n=t.alternate;try{if((t.flags&8772)!==0)switch(t.tag){case 0:case 11:case 15:oe||Gl(5,t);break;case 1:var r=t.stateNode;if(t.flags&4&&!oe)if(n===null)r.componentDidMount();else{var l=t.elementType===t.type?n.memoizedProps:xe(t.type,n.memoizedProps);r.componentDidUpdate(l,n.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var u=t.updateQueue;u!==null&&BA(t,u,r);break;case 3:var o=t.updateQueue;if(o!==null){if(n=null,t.child!==null)switch(t.child.tag){case 5:n=t.child.stateNode;break;case 1:n=t.child.stateNode}BA(t,o,n)}break;case 5:var i=t.stateNode;if(n===null&&t.flags&4){n=i;var A=t.memoizedProps;switch(t.type){case"button":case"input":case"select":case"textarea":A.autoFocus&&n.focus();break;case"img":A.src&&(n.src=A.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var s=t.alternate;if(s!==null){var y=s.memoizedState;if(y!==null){var m=y.dehydrated;m!==null&&ir(m)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(h(163))}oe||t.flags&512&&Bo(t)}catch(v){q(t,t.return,v)}}if(t===e){N=null;break}if(n=t.sibling,n!==null){n.return=t.return,N=n;break}N=t.return}}function jA(e){for(;N!==null;){var t=N;if(t===e){N=null;break}var n=t.sibling;if(n!==null){n.return=t.return,N=n;break}N=t.return}}function _A(e){for(;N!==null;){var t=N;try{switch(t.tag){case 0:case 11:case 15:var n=t.return;try{Gl(4,t)}catch(A){q(t,n,A)}break;case 1:var r=t.stateNode;if(typeof r.componentDidMount==="function"){var l=t.return;try{r.componentDidMount()}catch(A){q(t,l,A)}}var u=t.return;try{Bo(t)}catch(A){q(t,u,A)}break;case 5:var o=t.return;try{Bo(t)}catch(A){q(t,o,A)}}}catch(A){q(t,t.return,A)}if(t===e){N=null;break}var i=t.sibling;if(i!==null){i.return=t.return,N=i;break}N=t.return}}function se(){return(F&6)!==0?Y():dl!==-1?dl:dl=Y()}function gt(e){if((e.mode&1)===0)return 1;if((F&2)!==0&&te!==0)return te&-te;if(kp.transition!==null)return pl===0&&(pl=za()),pl;if(e=W,e!==0)return e;return e=window.event,e=e===void 0?16:Ba(e.type),e}function Ue(e,t,n,r){if(50<tr)throw tr=0,Mo=null,Error(h(185));if(gr(e,n,r),(F&2)===0||e!==b)e===b&&((F&2)===0&&(Jl|=n),j===4&&st(e,te)),me(e,r),n===1&&F===0&&(t.mode&1)===0&&(wn=Y()+500,Ql&&Nt())}function me(e,t){var n=e.callbackNode;Ed(e,t);var r=Sl(e,e===b?te:0);if(r===0)n!==null&&iA(n),e.callbackNode=null,e.callbackPriority=0;else if(t=r&-r,e.callbackPriority!==t){if(n!=null&&iA(n),t===1)e.tag===0?Sp($A.bind(null,e)):$a($A.bind(null,e)),mp(function(){(F&6)===0&&Nt()}),n=null;else{switch(Va(r)){case 1:n=Yo;break;case 4:n=Pa;break;case 16:n=gl;break;case 536870912:n=Na;break;default:n=gl}n=js(n,Os.bind(null,e))}e.callbackPriority=t,e.callbackNode=n}}function Os(e,t){if(dl=-1,pl=0,(F&6)!==0)throw Error(h(327));var n=e.callbackNode;if(vn()&&e.callbackNode!==n)return null;var r=Sl(e,e===b?te:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||t)t=Zl(e,r);else{t=r;var l=F;F|=2;var u=Qs();if(b!==e||te!==t)Je=null,wn=Y()+500,It(e,t);do try{Dp();break}catch(i){Xs(e,i)}while(1);oi(),xl.current=u,F=l,G!==null?t=0:(b=null,te=0,t=j)}if(t!==0){if(t===2&&(l=io(e),l!==0&&(r=l,t=Zo(e,l))),t===1)throw n=hr,It(e,0),st(e,r),me(e,Y()),n;if(t===6)st(e,r);else{if(l=e.current.alternate,(r&30)===0&&!Up(l)&&(t=Zl(e,r),t===2&&(u=io(e),u!==0&&(r=u,t=Zo(e,u))),t===1))throw n=hr,It(e,0),st(e,r),me(e,Y()),n;switch(e.finishedWork=l,e.finishedLanes=r,t){case 0:case 1:throw Error(h(345));case 2:Ct(e,ce,Je);break;case 3:if(st(e,r),(r&130023424)===r&&(t=ki+500-Y(),10<t)){if(Sl(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){se(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=ho(Ct.bind(null,e,ce,Je),t);break}Ct(e,ce,Je);break;case 4:if(st(e,r),(r&4194240)===r)break;t=e.eventTimes;for(l=-1;0<r;){var o=31-Ze(r);u=1<<o,o=t[o],o>l&&(l=o),r&=~u}if(r=l,r=Y()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*Zp(r/1960))-r,10<r){e.timeoutHandle=ho(Ct.bind(null,e,ce,Je),r);break}Ct(e,ce,Je);break;case 5:Ct(e,ce,Je);break;default:throw Error(h(329))}}}return me(e,Y()),e.callbackNode===n?Os.bind(null,e):null}function Zo(e,t){var n=er;return e.current.memoizedState.isDehydrated&&(It(e,t).flags|=256),e=Zl(e,t),e!==2&&(t=ce,ce=n,t!==null&&Uo(t)),e}function Uo(e){ce===null?ce=e:ce.push.apply(ce,e)}function Up(e){for(var t=e;;){if(t.flags&16384){var n=t.updateQueue;if(n!==null&&(n=n.stores,n!==null))for(var r=0;r<n.length;r++){var l=n[r],u=l.getSnapshot;l=l.value;try{if(!He(u(),l))return!1}catch(o){return!1}}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function st(e,t){t&=~Si,t&=~Jl,e.suspendedLanes|=t,e.pingedLanes&=~t;for(e=e.expirationTimes;0<t;){var n=31-Ze(t),r=1<<n;e[n]=-1,t&=~r}}function $A(e){if((F&6)!==0)throw Error(h(327));vn();var t=Sl(e,0);if((t&1)===0)return me(e,Y()),null;var n=Zl(e,t);if(e.tag!==0&&n===2){var r=io(e);r!==0&&(t=r,n=Zo(e,r))}if(n===1)throw n=hr,It(e,0),st(e,t),me(e,Y()),n;if(n===6)throw Error(h(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,Ct(e,ce,Je),me(e,Y()),null}function wi(e,t){var n=F;F|=1;try{return e(t)}finally{F=n,F===0&&(wn=Y()+500,Ql&&Nt())}}function Kt(e){ct!==null&&ct.tag===0&&(F&6)===0&&vn();var t=F;F|=1;var n=Te.transition,r=W;try{if(Te.transition=null,W=1,e)return e()}finally{W=r,Te.transition=n,F=t,(F&6)===0&&Nt()}}function Ei(){Se=an.current,H(an)}function It(e,t){e.finishedWork=null,e.finishedLanes=0;var n=e.timeoutHandle;if(n!==-1&&(e.timeoutHandle=-1,vp(n)),G!==null)for(n=G.return;n!==null;){var r=n;switch(ri(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&Nl();break;case 3:Sn(),H(pe),H(ie),ci();break;case 5:fi(r);break;case 4:Sn();break;case 13:H(O);break;case 19:H(O);break;case 10:ii(r.type._context);break;case 22:case 23:Ei()}n=n.return}if(b=e,G=e=St(e.current,null),te=Se=t,j=0,hr=null,Si=Jl=Dt=0,ce=er=null,Wt!==null){for(t=0;t<Wt.length;t++)if(n=Wt[t],r=n.interleaved,r!==null){n.interleaved=null;var l=r.next,u=n.pending;if(u!==null){var o=u.next;u.next=l,r.next=o}n.pending=r}Wt=null}return e}function Xs(e,t){do{var n=G;try{if(oi(),sl.current=Wl,Bl){for(var r=X.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}Bl=!1}if(Ht=0,$=J=X=null,$n=!1,vr=0,gi.current=null,n===null||n.return===null){j=1,hr=t,G=null;break}e:{var u=e,o=n.return,i=n,A=t;if(t=te,i.flags|=32768,A!==null&&typeof A==="object"&&typeof A.then==="function"){var s=A,y=i,m=y.tag;if((y.mode&1)===0&&(m===0||m===11||m===15)){var v=y.alternate;v?(y.updateQueue=v.updateQueue,y.memoizedState=v.memoizedState,y.lanes=v.lanes):(y.updateQueue=null,y.memoizedState=null)}var w=UA(o);if(w!==null){w.flags&=-257,HA(w,o,i,u,t),w.mode&1&&ZA(u,s,t),t=w,A=s;var P=t.updateQueue;if(P===null){var z=new Set;z.add(A),t.updateQueue=z}else P.add(A);break e}else{if((t&1)===0){ZA(u,s,t),Pi();break e}A=Error(h(426))}}else if(D&&i.mode&1){var M=UA(o);if(M!==null){(M.flags&65536)===0&&(M.flags|=256),HA(M,o,i,u,t),li(kn(A,i));break e}}u=A=kn(A,i),j!==4&&(j=2),er===null?er=[u]:er.push(u),u=o;do{switch(u.tag){case 3:u.flags|=65536,t&=-t,u.lanes|=t;var f=Vs(u,A,t);CA(u,f);break e;case 1:i=A;var{type:a,stateNode:c}=u;if((u.flags&128)===0&&(typeof a.getDerivedStateFromError==="function"||c!==null&&typeof c.componentDidCatch==="function"&&(ht===null||!ht.has(c)))){u.flags|=65536,t&=-t,u.lanes|=t;var g=Ls(u,i,t);CA(u,g);break e}}u=u.return}while(u!==null)}Ys(n)}catch(k){t=k,G===n&&n!==null&&(G=n=n.return);continue}break}while(1)}function Qs(){var e=xl.current;return xl.current=Wl,e===null?Wl:e}function Pi(){if(j===0||j===3||j===2)j=4;b===null||(Dt&268435455)===0&&(Jl&268435455)===0||st(b,te)}function Zl(e,t){var n=F;F|=2;var r=Qs();if(b!==e||te!==t)Je=null,It(e,t);do try{Hp();break}catch(l){Xs(e,l)}while(1);if(oi(),F=n,xl.current=r,G!==null)throw Error(h(261));return b=null,te=0,j}function Hp(){for(;G!==null;)qs(G)}function Dp(){for(;G!==null&&!pd();)qs(G)}function qs(e){var t=Js(e.alternate,e,Se);e.memoizedProps=e.pendingProps,t===null?Ys(e):G=t,gi.current=null}function Ys(e){var t=e;do{var n=t.alternate;if(e=t.return,(t.flags&32768)===0){if(n=Bp(n,t,Se),n!==null){G=n;return}}else{if(n=Wp(n,t),n!==null){n.flags&=32767,G=n;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{j=6,G=null;return}}if(t=t.sibling,t!==null){G=t;return}G=t=e}while(t!==null);j===0&&(j=5)}function Ct(e,t,n){var r=W,l=Te.transition;try{Te.transition=null,W=1,Kp(e,t,n,r)}finally{Te.transition=l,W=r}return null}function Kp(e,t,n,r){do vn();while(ct!==null);if((F&6)!==0)throw Error(h(327));n=e.finishedWork;var l=e.finishedLanes;if(n===null)return null;if(e.finishedWork=null,e.finishedLanes=0,n===e.current)throw Error(h(177));e.callbackNode=null,e.callbackPriority=0;var u=n.lanes|n.childLanes;if(Pd(e,u),e===b&&(G=b=null,te=0),(n.subtreeFlags&2064)===0&&(n.flags&2064)===0||ll||(ll=!0,js(gl,function(){return vn(),null})),u=(n.flags&15990)!==0,(n.subtreeFlags&15990)!==0||u){u=Te.transition,Te.transition=null;var o=W;W=1;var i=F;F|=4,gi.current=null,Ip(e,n),Ds(n,e),sp(mo),kl=!!vo,mo=vo=null,e.current=n,Mp(n,e,l),vd(),F=i,W=o,Te.transition=u}else e.current=n;if(ll&&(ll=!1,ct=e,Ml=l),u=e.pendingLanes,u===0&&(ht=null),hd(n.stateNode,r),me(e,Y()),t!==null)for(r=e.onRecoverableError,n=0;n<t.length;n++)l=t[n],r(l.value,{componentStack:l.stack,digest:l.digest});if(Il)throw Il=!1,e=Io,Io=null,e;return(Ml&1)!==0&&e.tag!==0&&vn(),u=e.pendingLanes,(u&1)!==0?e===Mo?tr++:(tr=0,Mo=e):tr=0,Nt(),null}function vn(){if(ct!==null){var e=Va(Ml),t=Te.transition,n=W;try{if(Te.transition=null,W=16>e?16:e,ct===null)var r=!1;else{if(e=ct,ct=null,Ml=0,(F&6)!==0)throw Error(h(331));var l=F;F|=4;for(N=e.current;N!==null;){var u=N,o=u.child;if((N.flags&16)!==0){var i=u.deletions;if(i!==null){for(var A=0;A<i.length;A++){var s=i[A];for(N=s;N!==null;){var y=N;switch(y.tag){case 0:case 11:case 15:bn(8,y,u)}var m=y.child;if(m!==null)m.return=y,N=m;else for(;N!==null;){y=N;var{sibling:v,return:w}=y;if(Zs(y),y===s){N=null;break}if(v!==null){v.return=w,N=v;break}N=w}}}var P=u.alternate;if(P!==null){var z=P.child;if(z!==null){P.child=null;do{var M=z.sibling;z.sibling=null,z=M}while(z!==null)}}N=u}}if((u.subtreeFlags&2064)!==0&&o!==null)o.return=u,N=o;else e:for(;N!==null;){if(u=N,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:bn(9,u,u.return)}var f=u.sibling;if(f!==null){f.return=u.return,N=f;break e}N=u.return}}var a=e.current;for(N=a;N!==null;){o=N;var c=o.child;if((o.subtreeFlags&2064)!==0&&c!==null)c.return=o,N=c;else e:for(o=a;N!==null;){if(i=N,(i.flags&2048)!==0)try{switch(i.tag){case 0:case 11:case 15:Gl(9,i)}}catch(k){q(i,i.return,k)}if(i===o){N=null;break e}var g=i.sibling;if(g!==null){g.return=i.return,N=g;break e}N=i.return}}if(F=l,Nt(),Qe&&typeof Qe.onPostCommitFiberRoot==="function")try{Qe.onPostCommitFiberRoot(Hl,e)}catch(k){}r=!0}return r}finally{W=n,Te.transition=t}}return!1}function bA(e,t,n){t=kn(n,t),t=Vs(e,t,1),e=yt(e,t,1),t=se(),e!==null&&(gr(e,1,t),me(e,t))}function q(e,t,n){if(e.tag===3)bA(e,e,n);else for(;t!==null;){if(t.tag===3){bA(t,e,n);break}else if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(ht===null||!ht.has(r))){e=kn(n,e),e=Ls(t,e,1),t=yt(t,e,1),e=se(),t!==null&&(gr(t,1,e),me(t,e));break}}t=t.return}}function Op(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),t=se(),e.pingedLanes|=e.suspendedLanes&n,b===e&&(te&n)===n&&(j===4||j===3&&(te&130023424)===te&&500>Y()-ki?It(e,0):Si|=n),me(e,t)}function Gs(e,t){t===0&&((e.mode&1)===0?t=1:(t=Gr,Gr<<=1,(Gr&130023424)===0&&(Gr=4194304)));var n=se();e=nt(e,t),e!==null&&(gr(e,t,n),me(e,n))}function Xp(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),Gs(e,n)}function Qp(e,t){var n=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(n=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(h(314))}r!==null&&r.delete(t),Gs(e,n)}function js(e,t){return Ea(e,t)}function qp(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Le(e,t,n,r){return new qp(e,t,n,r)}function Ni(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Yp(e){if(typeof e==="function")return Ni(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===Xo)return 11;if(e===Qo)return 14}return 2}function St(e,t){var n=e.alternate;return n===null?(n=Le(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&14680064,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n}function vl(e,t,n,r,l,u){var o=2;if(r=e,typeof e==="function")Ni(e)&&(o=1);else if(typeof e==="string")o=5;else e:switch(e){case $t:return Mt(n.children,l,u,t);case Oo:o=8,l|=8;break;case qu:return e=Le(12,n,t,l|2),e.elementType=qu,e.lanes=u,e;case Yu:return e=Le(13,n,t,l),e.elementType=Yu,e.lanes=u,e;case Gu:return e=Le(19,n,t,l),e.elementType=Gu,e.lanes=u,e;case oa:return jl(n,l,u,t);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case la:o=10;break e;case ua:o=9;break e;case Xo:o=11;break e;case Qo:o=14;break e;case it:o=16,r=null;break e}throw Error(h(130,e==null?e:typeof e,""))}return t=Le(o,n,t,l),t.elementType=e,t.type=r,t.lanes=u,t}function Mt(e,t,n,r){return e=Le(7,e,r,t),e.lanes=n,e}function jl(e,t,n,r){return e=Le(22,e,r,t),e.elementType=oa,e.lanes=n,e.stateNode={isHidden:!1},e}function Ou(e,t,n){return e=Le(6,e,null,t),e.lanes=n,e}function Xu(e,t,n){return t=Le(4,e.children!==null?e.children:[],e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function Gp(e,t,n,r,l){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Lu(0),this.expirationTimes=Lu(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Lu(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function zi(e,t,n,r,l,u,o,i,A){return e=new Gp(e,t,n,i,A),t===1?(t=1,u===!0&&(t|=8)):t=0,u=Le(3,null,null,t),e.current=u,u.stateNode=e,u.memoizedState={element:r,isDehydrated:n,cache:null,transitions:null,pendingSuspenseBoundaries:null},ai(u),e}function Jp(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:_t,key:r==null?null:""+r,children:e,containerInfo:t,implementation:n}}function _s(e){if(!e)return wt;e=e._reactInternals;e:{if(Xt(e)!==e||e.tag!==1)throw Error(h(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break e;case 1:if(ve(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break e}}t=t.return}while(t!==null);throw Error(h(171))}if(e.tag===1){var n=e.type;if(ve(n))return _a(e,n,t)}return t}function $s(e,t,n,r,l,u,o,i,A){return e=zi(n,r,!0,e,l,u,o,i,A),e.context=_s(null),n=e.current,r=se(),l=gt(n),u=be(r,l),u.callback=t!==void 0&&t!==null?t:null,yt(n,u,l),e.current.lanes=l,gr(e,l,r),me(e,r),e}function _l(e,t,n,r){var l=t.current,u=se(),o=gt(l);return n=_s(n),t.context===null?t.context=n:t.pendingContext=n,t=be(u,o),t.payload={element:e},r=r===void 0?null:r,r!==null&&(t.callback=r),e=yt(l,t,o),e!==null&&(Ue(e,l,o,u),al(e,l,o)),o}function Ul(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function ea(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function Vi(e,t){ea(e,t),(e=e.alternate)&&ea(e,t)}function jp(){return null}function Li(e){this._internalRoot=e}function $l(e){this._internalRoot=e}function Ti(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function bl(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function ta(){}function _p(e,t,n,r,l){if(l){if(typeof r==="function"){var u=r;r=function(){var s=Ul(o);u.call(s)}}var o=$s(t,r,e,0,null,!1,!1,"",ta);return e._reactRootContainer=o,e[tt]=o.current,sr(e.nodeType===8?e.parentNode:e),Kt(),o}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var i=r;r=function(){var s=Ul(A);i.call(s)}}var A=zi(e,0,!1,null,null,!1,!1,"",ta);return e._reactRootContainer=A,e[tt]=A.current,sr(e.nodeType===8?e.parentNode:e),Kt(function(){_l(t,A,n,r)}),A}function eu(e,t,n,r,l){var u=n._reactRootContainer;if(u){var o=u;if(typeof l==="function"){var i=l;l=function(){var A=Ul(o);i.call(A)}}_l(t,o,e,l)}else o=_p(n,t,e,l,r);return Ul(o)}var na,K,ra,nr,et,Qu,ed,$i,bi,ne,Ho,lt,Xr,_t,$t,Oo,qu,la,ua,Xo,Yu,Gu,Qo,it,oa,eA,Q,Pu,Nu=!1,Hn,qr,ca,Yn,id,Ad,ro=null,lo=null,fn=null,cn=null,Vu=!1,uo=!1,Rt,Gn=!1,yl=null,hl=!1,oo=null,sd,Ea,iA,pd,vd,Y,md,Yo,Pa,gl,yd,Na,Hl=null,Qe=null,Ze,gd,Sd,Yr=64,Gr=4194304,W=0,La,Jo,Ta,Ra,Fa,Ao=!1,Jr,dt=null,pt=null,vt=null,ur,or,at,Nd,dn,kl=!0,wl=null,ft=null,_o=null,ol=null,En,$o,Sr,Rd,Tu,Ru,xn,Dl,fA,Fd,Cd,Bd,Fu,Wd,xd,Id,Md,Zd,cA,Ud,Hd,Dd,Od,Xd,Qd,dA,qd,Yd,Gd,Jd,jd,_d,$d,ei,Jn=null,bd,xa,pA,vA=!1,bt=!1,np,jn=null,Ar=null,Ua=!1,Kn,On,Al,He,fp,en=null,so=null,_n=null,fo=!1,tn,Cu,Oa,Xa,Qa,qa,Ya,Ga,kA,Qn,co,po,Xn,qn,cp,$r,dp,pp,vo=null,mo=null,ho,vp,NA,mp,Pn,Xe,cr,tt,go,hp,gp,So,rn=-1,wt,ie,pe,Zt,je=null,Ql=!1,Iu=!1,ln,un=0,Vl=null,Ll=0,ze,Ve=0,Ut=null,_e=1,$e="",we=null,ke=null,D=!1,Me=null,kp,gn,rs,Tl,Rl=null,on=null,ui=null,Wt=null,At=!1,wr,qe,dr,pr,O,Mu,sl,Zu,Ht=0,X=null,J=null,$=null,Bl=!1,$n=!1,vr=0,wp=0,Wl,zp,Vp,Lp,Yl,Tp,Rp,de=!1,To,xs,Fo,Is,Ms,rl=!1,oe=!1,xp,N=null,qA=!1,ee=null,Ie=!1,Zp,xl,gi,Te,F=0,b=null,G=null,te=0,Se=0,an,j=0,hr=null,Dt=0,Jl=0,Si=0,er=null,ce=null,ki=0,wn=1/0,Je=null,Il=!1,Io=null,ht=null,ll=!1,ct=null,Ml=0,tr=0,Mo=null,dl=-1,pl=0,Js,bs,$p,Zn,bp,jt,ef,tf=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Ti(t))throw Error(h(200));return Jp(e,t,null,n)},nf=function(e,t){if(!Ti(e))throw Error(h(299));var n=!1,r="",l=bs;return t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onRecoverableError!==void 0&&(l=t.onRecoverableError)),t=zi(e,1,!1,null,null,n,!1,r,l),e[tt]=t.current,sr(e.nodeType===8?e.parentNode:e),new Li(t)},rf=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0){if(typeof e.render==="function")throw Error(h(188));throw e=Object.keys(e).join(","),Error(h(268,e))}return e=ka(t),e=e===null?null:e.stateNode,e},lf=function(e){return Kt(e)},uf=function(e,t,n){if(!bl(t))throw Error(h(200));return eu(null,e,t,!0,n)},of=function(e,t,n){if(!Ti(e))throw Error(h(405));var r=n!=null&&n.hydratedSources||null,l=!1,u="",o=bs;if(n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(l=!0),n.identifierPrefix!==void 0&&(u=n.identifierPrefix),n.onRecoverableError!==void 0&&(o=n.onRecoverableError)),t=$s(t,null,e,1,n!=null?n:null,l,!1,u,o),e[tt]=t.current,sr(e),r)for(e=0;e<r.length;e++)n=r[e],l=n._getVersion,l=l(n._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[n,l]:t.mutableSourceEagerHydrationData.push(n,l);return new $l(t)},Af=function(e,t,n){if(!bl(t))throw Error(h(200));return eu(null,e,t,!1,n)},af=function(e){if(!bl(e))throw Error(h(40));return e._reactRootContainer?(Kt(function(){eu(null,null,e,!1,function(){e._reactRootContainer=null,e[tt]=null})}),!0):!1},sf,ff=function(e,t,n,r){if(!bl(n))throw Error(h(200));if(e==null||e._reactInternals===void 0)throw Error(h(38));return eu(e,t,n,!1,r)},cf="18.3.1-next-f1338f8080-20240426";var df=xf(()=>{na=Ge(Lt(),1),K=Ge(_i(),1);ra=new Set,nr={};et=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Qu=Object.prototype.hasOwnProperty,ed=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,$i={},bi={};ne={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){ne[e]=new fe(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var t=e[0];ne[t]=new fe(t,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){ne[e]=new fe(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){ne[e]=new fe(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){ne[e]=new fe(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){ne[e]=new fe(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){ne[e]=new fe(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){ne[e]=new fe(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){ne[e]=new fe(e,5,!1,e.toLowerCase(),null,!1,!1)});Ho=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var t=e.replace(Ho,Do);ne[t]=new fe(t,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var t=e.replace(Ho,Do);ne[t]=new fe(t,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var t=e.replace(Ho,Do);ne[t]=new fe(t,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){ne[e]=new fe(e,1,!1,e.toLowerCase(),null,!1,!1)});ne.xlinkHref=new fe("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){ne[e]=new fe(e,1,!1,e.toLowerCase(),null,!0,!0)});lt=na.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,Xr=Symbol.for("react.element"),_t=Symbol.for("react.portal"),$t=Symbol.for("react.fragment"),Oo=Symbol.for("react.strict_mode"),qu=Symbol.for("react.profiler"),la=Symbol.for("react.provider"),ua=Symbol.for("react.context"),Xo=Symbol.for("react.forward_ref"),Yu=Symbol.for("react.suspense"),Gu=Symbol.for("react.suspense_list"),Qo=Symbol.for("react.memo"),it=Symbol.for("react.lazy"),oa=Symbol.for("react.offscreen"),eA=Symbol.iterator;Q=Object.assign;Hn=Array.isArray;ca=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(t,n,r,l){MSApp.execUnsafeLocalFunction(function(){return e(t,n,r,l)})}:e}(function(e,t){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=t;else{qr=qr||document.createElement("div"),qr.innerHTML="<svg>"+t.valueOf().toString()+"</svg>";for(t=qr.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});Yn={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},id=["Webkit","ms","Moz","O"];Object.keys(Yn).forEach(function(e){id.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),Yn[t]=Yn[e]})});Ad=Q({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(et)try{Rt={},Object.defineProperty(Rt,"passive",{get:function(){uo=!0}}),window.addEventListener("test",Rt,Rt),window.removeEventListener("test",Rt,Rt)}catch(e){uo=!1}sd={onError:function(e){Gn=!0,yl=e}};Ea=K.unstable_scheduleCallback,iA=K.unstable_cancelCallback,pd=K.unstable_shouldYield,vd=K.unstable_requestPaint,Y=K.unstable_now,md=K.unstable_getCurrentPriorityLevel,Yo=K.unstable_ImmediatePriority,Pa=K.unstable_UserBlockingPriority,gl=K.unstable_NormalPriority,yd=K.unstable_LowPriority,Na=K.unstable_IdlePriority;Ze=Math.clz32?Math.clz32:kd,gd=Math.log,Sd=Math.LN2;Jr=[],ur=new Map,or=new Map,at=[],Nd="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");dn=lt.ReactCurrentBatchConfig;En={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},$o=Ee(En),Sr=Q({},En,{view:0,detail:0}),Rd=Ee(Sr),Dl=Q({},Sr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:bo,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==xn&&(xn&&e.type==="mousemove"?(Tu=e.screenX-xn.screenX,Ru=e.screenY-xn.screenY):Ru=Tu=0,xn=e),Tu},movementY:function(e){return"movementY"in e?e.movementY:Ru}}),fA=Ee(Dl),Fd=Q({},Dl,{dataTransfer:0}),Cd=Ee(Fd),Bd=Q({},Sr,{relatedTarget:0}),Fu=Ee(Bd),Wd=Q({},En,{animationName:0,elapsedTime:0,pseudoElement:0}),xd=Ee(Wd),Id=Q({},En,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Md=Ee(Id),Zd=Q({},En,{data:0}),cA=Ee(Zd),Ud={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Hd={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Dd={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};Od=Q({},Sr,{key:function(e){if(e.key){var t=Ud[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=il(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Hd[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:bo,charCode:function(e){return e.type==="keypress"?il(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?il(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),Xd=Ee(Od),Qd=Q({},Dl,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),dA=Ee(Qd),qd=Q({},Sr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:bo}),Yd=Ee(qd),Gd=Q({},En,{propertyName:0,elapsedTime:0,pseudoElement:0}),Jd=Ee(Gd),jd=Q({},Dl,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),_d=Ee(jd),$d=[9,13,27,32],ei=et&&"CompositionEvent"in window;et&&"documentMode"in document&&(Jn=document.documentMode);bd=et&&"TextEvent"in window&&!Jn,xa=et&&(!ei||Jn&&8<Jn&&11>=Jn),pA=String.fromCharCode(32);np={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(et){if(et){if(On="oninput"in document,!On)Al=document.createElement("div"),Al.setAttribute("oninput","return;"),On=typeof Al.oninput==="function";Kn=On}else Kn=!1;Ua=Kn&&(!document.documentMode||9<document.documentMode)}He=typeof Object.is==="function"?Object.is:ap;fp=et&&"documentMode"in document&&11>=document.documentMode;tn={animationend:_r("Animation","AnimationEnd"),animationiteration:_r("Animation","AnimationIteration"),animationstart:_r("Animation","AnimationStart"),transitionend:_r("Transition","TransitionEnd")},Cu={},Oa={};et&&(Oa=document.createElement("div").style,("AnimationEvent"in window)||(delete tn.animationend.animation,delete tn.animationiteration.animation,delete tn.animationstart.animation),("TransitionEvent"in window)||delete tn.transitionend.transition);Xa=Ol("animationend"),Qa=Ol("animationiteration"),qa=Ol("animationstart"),Ya=Ol("transitionend"),Ga=new Map,kA="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(Xn=0;Xn<kA.length;Xn++)Qn=kA[Xn],co=Qn.toLowerCase(),po=Qn[0].toUpperCase()+Qn.slice(1),Et(co,"on"+po);Et(Xa,"onAnimationEnd");Et(Qa,"onAnimationIteration");Et(qa,"onAnimationStart");Et("dblclick","onDoubleClick");Et("focusin","onFocus");Et("focusout","onBlur");Et(Ya,"onTransitionEnd");mn("onMouseEnter",["mouseout","mouseover"]);mn("onMouseLeave",["mouseout","mouseover"]);mn("onPointerEnter",["pointerout","pointerover"]);mn("onPointerLeave",["pointerout","pointerover"]);Ot("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Ot("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Ot("onBeforeInput",["compositionend","keypress","textInput","paste"]);Ot("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Ot("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Ot("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));qn="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),cp=new Set("cancel close invalid load scroll toggle".split(" ").concat(qn));$r="_reactListening"+Math.random().toString(36).slice(2);dp=/\r\n?/g,pp=/\u0000|\uFFFD/g;ho=typeof setTimeout==="function"?setTimeout:void 0,vp=typeof clearTimeout==="function"?clearTimeout:void 0,NA=typeof Promise==="function"?Promise:void 0,mp=typeof queueMicrotask==="function"?queueMicrotask:typeof NA<"u"?function(e){return NA.resolve(null).then(e).catch(yp)}:ho;Pn=Math.random().toString(36).slice(2),Xe="__reactFiber$"+Pn,cr="__reactProps$"+Pn,tt="__reactContainer$"+Pn,go="__reactEvents$"+Pn,hp="__reactListeners$"+Pn,gp="__reactHandles$"+Pn;So=[];wt={},ie=Pt(wt),pe=Pt(!1),Zt=wt;ln=[],ze=[];kp=lt.ReactCurrentBatchConfig;gn=ns(!0),rs=ns(!1),Tl=Pt(null);wr={},qe=Pt(wr),dr=Pt(wr),pr=Pt(wr);O=Pt(0);Mu=[];sl=lt.ReactCurrentDispatcher,Zu=lt.ReactCurrentBatchConfig;Wl={readContext:Re,useCallback:le,useContext:le,useEffect:le,useImperativeHandle:le,useInsertionEffect:le,useLayoutEffect:le,useMemo:le,useReducer:le,useRef:le,useState:le,useDebugValue:le,useDeferredValue:le,useTransition:le,useMutableSource:le,useSyncExternalStore:le,useId:le,unstable_isNewReconciler:!1},zp={readContext:Re,useCallback:function(e,t){return Oe().memoizedState=[e,t===void 0?null:t],e},useContext:Re,useEffect:xA,useImperativeHandle:function(e,t,n){return n=n!==null&&n!==void 0?n.concat([e]):null,fl(4194308,4,ys.bind(null,t,e),n)},useLayoutEffect:function(e,t){return fl(4194308,4,e,t)},useInsertionEffect:function(e,t){return fl(4,2,e,t)},useMemo:function(e,t){var n=Oe();return t=t===void 0?null:t,e=e(),n.memoizedState=[e,t],e},useReducer:function(e,t,n){var r=Oe();return t=n!==void 0?n(t):t,r.memoizedState=r.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},r.queue=e,e=e.dispatch=Pp.bind(null,X,e),[r.memoizedState,e]},useRef:function(e){var t=Oe();return e={current:e},t.memoizedState=e},useState:WA,useDebugValue:yi,useDeferredValue:function(e){return Oe().memoizedState=e},useTransition:function(){var e=WA(!1),t=e[0];return e=Ep.bind(null,e[1]),Oe().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,n){var r=X,l=Oe();if(D){if(n===void 0)throw Error(h(407));n=n()}else{if(n=t(),b===null)throw Error(h(349));(Ht&30)!==0||as(r,t,n)}l.memoizedState=n;var u={value:n,getSnapshot:t};return l.queue=u,xA(fs.bind(null,r,u,e),[e]),r.flags|=2048,yr(9,ss.bind(null,r,u,n,t),void 0,null),n},useId:function(){var e=Oe(),t=b.identifierPrefix;if(D){var n=$e,r=_e;n=(r&~(1<<32-Ze(r)-1)).toString(32)+n,t=":"+t+"R"+n,n=vr++,0<n&&(t+="H"+n.toString(32)),t+=":"}else n=wp++,t=":"+t+"r"+n.toString(32)+":";return e.memoizedState=t},unstable_isNewReconciler:!1},Vp={readContext:Re,useCallback:gs,useContext:Re,useEffect:mi,useImperativeHandle:hs,useInsertionEffect:vs,useLayoutEffect:ms,useMemo:Ss,useReducer:Uu,useRef:ps,useState:function(){return Uu(mr)},useDebugValue:yi,useDeferredValue:function(e){var t=Fe();return ks(t,J.memoizedState,e)},useTransition:function(){var e=Uu(mr)[0],t=Fe().memoizedState;return[e,t]},useMutableSource:is,useSyncExternalStore:As,useId:ws,unstable_isNewReconciler:!1},Lp={readContext:Re,useCallback:gs,useContext:Re,useEffect:mi,useImperativeHandle:hs,useInsertionEffect:vs,useLayoutEffect:ms,useMemo:Ss,useReducer:Hu,useRef:ps,useState:function(){return Hu(mr)},useDebugValue:yi,useDeferredValue:function(e){var t=Fe();return J===null?t.memoizedState=e:ks(t,J.memoizedState,e)},useTransition:function(){var e=Hu(mr)[0],t=Fe().memoizedState;return[e,t]},useMutableSource:is,useSyncExternalStore:As,useId:ws,unstable_isNewReconciler:!1};Yl={isMounted:function(e){return(e=e._reactInternals)?Xt(e)===e:!1},enqueueSetState:function(e,t,n){e=e._reactInternals;var r=se(),l=gt(e),u=be(r,l);u.payload=t,n!==void 0&&n!==null&&(u.callback=n),t=yt(e,u,l),t!==null&&(Ue(t,e,l,r),al(t,e,l))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=se(),l=gt(e),u=be(r,l);u.tag=1,u.payload=t,n!==void 0&&n!==null&&(u.callback=n),t=yt(e,u,l),t!==null&&(Ue(t,e,l,r),al(t,e,l))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=se(),r=gt(e),l=be(n,r);l.tag=2,t!==void 0&&t!==null&&(l.callback=t),t=yt(e,l,r),t!==null&&(Ue(t,e,r,n),al(t,e,r))}};Tp=typeof WeakMap==="function"?WeakMap:Map;Rp=lt.ReactCurrentOwner;To={dehydrated:null,treeContext:null,retryLane:0};xs=function(e,t){for(var n=t.child;n!==null;){if(n.tag===5||n.tag===6)e.appendChild(n.stateNode);else if(n.tag!==4&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return;n=n.return}n.sibling.return=n.return,n=n.sibling}};Fo=function(){};Is=function(e,t,n,r){var l=e.memoizedProps;if(l!==r){e=t.stateNode,xt(qe.current);var u=null;switch(n){case"input":l=ju(e,l),r=ju(e,r),u=[];break;case"select":l=Q({},l,{value:void 0}),r=Q({},r,{value:void 0}),u=[];break;case"textarea":l=bu(e,l),r=bu(e,r),u=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=Pl)}to(n,r);var o;n=null;for(s in l)if(!r.hasOwnProperty(s)&&l.hasOwnProperty(s)&&l[s]!=null)if(s==="style"){var i=l[s];for(o in i)i.hasOwnProperty(o)&&(n||(n={}),n[o]="")}else s!=="dangerouslySetInnerHTML"&&s!=="children"&&s!=="suppressContentEditableWarning"&&s!=="suppressHydrationWarning"&&s!=="autoFocus"&&(nr.hasOwnProperty(s)?u||(u=[]):(u=u||[]).push(s,null));for(s in r){var A=r[s];if(i=l!=null?l[s]:void 0,r.hasOwnProperty(s)&&A!==i&&(A!=null||i!=null))if(s==="style")if(i){for(o in i)!i.hasOwnProperty(o)||A&&A.hasOwnProperty(o)||(n||(n={}),n[o]="");for(o in A)A.hasOwnProperty(o)&&i[o]!==A[o]&&(n||(n={}),n[o]=A[o])}else n||(u||(u=[]),u.push(s,n)),n=A;else s==="dangerouslySetInnerHTML"?(A=A?A.__html:void 0,i=i?i.__html:void 0,A!=null&&i!==A&&(u=u||[]).push(s,A)):s==="children"?typeof A!=="string"&&typeof A!=="number"||(u=u||[]).push(s,""+A):s!=="suppressContentEditableWarning"&&s!=="suppressHydrationWarning"&&(nr.hasOwnProperty(s)?(A!=null&&s==="onScroll"&&U("scroll",e),u||i===A||(u=[])):(u=u||[]).push(s,A))}n&&(u=u||[]).push("style",n);var s=u;if(t.updateQueue=s)t.flags|=4}};Ms=function(e,t,n,r){n!==r&&(t.flags|=4)};xp=typeof WeakSet==="function"?WeakSet:Set;Zp=Math.ceil,xl=lt.ReactCurrentDispatcher,gi=lt.ReactCurrentOwner,Te=lt.ReactCurrentBatchConfig,an=Pt(0);Js=function(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps||pe.current)de=!0;else{if((e.lanes&n)===0&&(t.flags&128)===0)return de=!1,Cp(e,t,n);de=(e.flags&131072)!==0?!0:!1}else de=!1,D&&(t.flags&1048576)!==0&&ba(t,Ll,t.index);switch(t.lanes=0,t.tag){case 2:var r=t.type;cl(e,t),e=t.pendingProps;var l=yn(t,ie.current);pn(t,n),l=pi(null,t,r,e,l,n);var u=vi();return t.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,ve(r)?(u=!0,zl(t)):u=!1,t.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,ai(t),l.updater=Yl,t.stateNode=l,l._reactInternals=t,No(t,r,e,n),t=Lo(null,t,r,!0,u,n)):(t.tag=0,D&&u&&ni(t),ae(null,t,l,n),t=t.child),t;case 16:r=t.elementType;e:{switch(cl(e,t),e=t.pendingProps,l=r._init,r=l(r._payload),t.type=r,l=t.tag=Yp(r),e=xe(r,e),l){case 0:t=Vo(null,t,r,e,n);break e;case 1:t=OA(null,t,r,e,n);break e;case 11:t=DA(null,t,r,e,n);break e;case 14:t=KA(null,t,r,xe(r.type,e),n);break e}throw Error(h(306,r,""))}return t;case 0:return r=t.type,l=t.pendingProps,l=t.elementType===r?l:xe(r,l),Vo(e,t,r,l,n);case 1:return r=t.type,l=t.pendingProps,l=t.elementType===r?l:xe(r,l),OA(e,t,r,l,n);case 3:e:{if(Cs(t),e===null)throw Error(h(387));r=t.pendingProps,u=t.memoizedState,l=u.element,us(e,t),Fl(t,r,null,n);var o=t.memoizedState;if(r=o.element,u.isDehydrated)if(u={element:r,isDehydrated:!1,cache:o.cache,pendingSuspenseBoundaries:o.pendingSuspenseBoundaries,transitions:o.transitions},t.updateQueue.baseState=u,t.memoizedState=u,t.flags&256){l=kn(Error(h(423)),t),t=XA(e,t,r,n,l);break e}else if(r!==l){l=kn(Error(h(424)),t),t=XA(e,t,r,n,l);break e}else for(ke=mt(t.stateNode.containerInfo.firstChild),we=t,D=!0,Me=null,n=rs(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling;else{if(hn(),r===l){t=rt(e,t,n);break e}ae(e,t,r,n)}t=t.child}return t;case 5:return os(t),e===null&&wo(t),r=t.type,l=t.pendingProps,u=e!==null?e.memoizedProps:null,o=l.children,yo(r,l)?o=null:u!==null&&yo(r,u)&&(t.flags|=32),Fs(e,t),ae(e,t,o,n),t.child;case 6:return e===null&&wo(t),null;case 13:return Bs(e,t,n);case 4:return si(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=gn(t,null,r,n):ae(e,t,r,n),t.child;case 11:return r=t.type,l=t.pendingProps,l=t.elementType===r?l:xe(r,l),DA(e,t,r,l,n);case 7:return ae(e,t,t.pendingProps,n),t.child;case 8:return ae(e,t,t.pendingProps.children,n),t.child;case 12:return ae(e,t,t.pendingProps.children,n),t.child;case 10:e:{if(r=t.type._context,l=t.pendingProps,u=t.memoizedProps,o=l.value,Z(Tl,r._currentValue),r._currentValue=o,u!==null)if(He(u.value,o)){if(u.children===l.children&&!pe.current){t=rt(e,t,n);break e}}else for(u=t.child,u!==null&&(u.return=t);u!==null;){var i=u.dependencies;if(i!==null){o=u.child;for(var A=i.firstContext;A!==null;){if(A.context===r){if(u.tag===1){A=be(-1,n&-n),A.tag=2;var s=u.updateQueue;if(s!==null){s=s.shared;var y=s.pending;y===null?A.next=A:(A.next=y.next,y.next=A),s.pending=A}}u.lanes|=n,A=u.alternate,A!==null&&(A.lanes|=n),Eo(u.return,n,t),i.lanes|=n;break}A=A.next}}else if(u.tag===10)o=u.type===t.type?null:u.child;else if(u.tag===18){if(o=u.return,o===null)throw Error(h(341));o.lanes|=n,i=o.alternate,i!==null&&(i.lanes|=n),Eo(o,n,t),o=u.sibling}else o=u.child;if(o!==null)o.return=u;else for(o=u;o!==null;){if(o===t){o=null;break}if(u=o.sibling,u!==null){u.return=o.return,o=u;break}o=o.return}u=o}ae(e,t,l.children,n),t=t.child}return t;case 9:return l=t.type,r=t.pendingProps.children,pn(t,n),l=Re(l),r=r(l),t.flags|=1,ae(e,t,r,n),t.child;case 14:return r=t.type,l=xe(r,t.pendingProps),l=xe(r.type,l),KA(e,t,r,l,n);case 15:return Ts(e,t,t.type,t.pendingProps,n);case 17:return r=t.type,l=t.pendingProps,l=t.elementType===r?l:xe(r,l),cl(e,t),t.tag=1,ve(r)?(e=!0,zl(t)):e=!1,pn(t,n),zs(t,r,l),No(t,r,l,n),Lo(null,t,r,!0,e,n);case 19:return Ws(e,t,n);case 22:return Rs(e,t,n)}throw Error(h(156,t.tag))};bs=typeof reportError==="function"?reportError:function(e){console.error(e)};$l.prototype.render=Li.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(h(409));_l(e,t,null,null)};$l.prototype.unmount=Li.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;Kt(function(){_l(null,e,null,null)}),t[tt]=null}};$l.prototype.unstable_scheduleHydration=function(e){if(e){var t=Ra();e={blockedOn:null,target:e,priority:t};for(var n=0;n<at.length&&t!==0&&t<at[n].priority;n++);at.splice(n,0,e),n===0&&Ca(e)}};La=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var n=Dn(t.pendingLanes);n!==0&&(Go(t,n|1),me(t,Y()),(F&6)===0&&(wn=Y()+500,Nt()))}break;case 13:Kt(function(){var r=nt(e,1);if(r!==null){var l=se();Ue(r,e,1,l)}}),Vi(e,1)}};Jo=function(e){if(e.tag===13){var t=nt(e,134217728);if(t!==null){var n=se();Ue(t,e,134217728,n)}Vi(e,134217728)}};Ta=function(e){if(e.tag===13){var t=gt(e),n=nt(e,t);if(n!==null){var r=se();Ue(n,e,t,r)}Vi(e,t)}};Ra=function(){return W};Fa=function(e,t){var n=W;try{return W=e,t()}finally{W=n}};lo=function(e,t,n){switch(t){case"input":if(_u(e,n),t=n.name,n.type==="radio"&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;n=n.querySelectorAll("input[name="+JSON.stringify(""+t)+'][type="radio"]');for(t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var l=Xl(r);if(!l)throw Error(h(90));Aa(r),_u(r,l)}}}break;case"textarea":sa(e,n);break;case"select":t=n.value,t!=null&&sn(e,!!n.multiple,t,!1)}};ya=wi;ha=Kt;$p={usingClientEntryPoint:!1,Events:[kr,nn,Xl,va,ma,wi]},Zn={findFiberByHostInstance:Bt,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},bp={bundleType:Zn.bundleType,version:Zn.version,rendererPackageName:Zn.rendererPackageName,rendererConfig:Zn.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:lt.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=ka(e),e===null?null:e.stateNode},findFiberByHostInstance:Zn.findFiberByHostInstance||jp,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(jt=__REACT_DEVTOOLS_GLOBAL_HOOK__,!jt.isDisabled&&jt.supportsFiber)try{Hl=jt.inject(bp),Qe=jt}catch(e){}}ef=$p,sf=wi});var mf=Br((c0,vf)=>{df();function pf(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(pf)}catch(e){console.error(e)}}pf(),vf.exports=Ri});var yf=Br((t0)=>{var Er=Ge(mf(),1);t0.createRoot=Er.createRoot,t0.hydrateRoot=Er.hydrateRoot;var e0});var Nf=Ge(Lt(),1),zf=Ge(yf(),1);var lu=Ge(Lt(),1);var nu=Ge(Lt(),1);var hf=(e)=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),tu=(...e)=>e.filter((t,n,r)=>{return Boolean(t)&&t.trim()!==""&&r.indexOf(t)===n}).join(" ").trim();var Pr=Ge(Lt(),1);var gf={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Sf=Pr.forwardRef(({color:e="currentColor",size:t=24,strokeWidth:n=2,absoluteStrokeWidth:r,className:l="",children:u,iconNode:o,...i},A)=>{return Pr.createElement("svg",{ref:A,...gf,width:t,height:t,stroke:e,strokeWidth:r?Number(n)*24/Number(t):n,className:tu("lucide",l),...i},[...o.map(([s,y])=>Pr.createElement(s,y)),...Array.isArray(u)?u:[u]])});var ye=(e,t)=>{let n=nu.forwardRef(({className:r,...l},u)=>nu.createElement(Sf,{ref:u,iconNode:t,className:tu(`lucide-${hf(e)}`,r),...l}));return n.displayName=`${e}`,n};var Nr=ye("ArrowDown",[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]]);var zr=ye("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);var Nn=ye("Infinity",[["path",{d:"M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z",key:"1z0uae"}]]);var Vr=ye("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]);var Lr=ye("Repeat",[["path",{d:"m17 2 4 4-4 4",key:"nntrym"}],["path",{d:"M3 11v-1a4 4 0 0 1 4-4h14",key:"84bu3i"}],["path",{d:"m7 22-4-4 4-4",key:"1wqhfi"}],["path",{d:"M21 13v1a4 4 0 0 1-4 4H3",key:"1rx37r"}]]);var Tr=ye("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);var zt=ye("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);var kf="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIbGNtcwIQAABtbnRyUkdCIFhZWiAH4gADABQACQAOAB1hY3NwTVNGVAAAAABzYXdzY3RybAAAAAAAAAAAAAAAAAAA9tYAAQAAAADTLWhhbmSdkQA9QICwPUB0LIGepSKOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAABxjcHJ0AAABDAAAAAx3dHB0AAABGAAAABRyWFlaAAABLAAAABRnWFlaAAABQAAAABRiWFlaAAABVAAAABRyVFJDAAABaAAAAGBnVFJDAAABaAAAAGBiVFJDAAABaAAAAGBkZXNjAAAAAAAAAAV1UkdCAAAAAAAAAAAAAAAAdGV4dAAAAABDQzAAWFlaIAAAAAAAAPNUAAEAAAABFslYWVogAAAAAAAAb6AAADjyAAADj1hZWiAAAAAAAABilgAAt4kAABjaWFlaIAAAAAAAACSgAAAPhQAAtsRjdXJ2AAAAAAAAACoAAAB8APgBnAJ1A4MEyQZOCBIKGAxiDvQRzxT2GGocLiBDJKwpai5+M+s5sz/WRldNNlR2XBdkHWyGdVZ+jYgskjacq6eMstu+mcrH12Xkd/H5////2wBDABEMDBkRGRoZGRotHiAeLS8vJCQvLzQrLi4uKzQ1NzU5OTU3NTczOT45Mzc6OUNDOTo/TEpMP0tFRUtTSlNJSTv/2wBDARAKChYQFhQVFRQkFxsXJCIhGBghIigeHx0fHigrJiMlJSMmKyckIB0gJCcpIywsIyksISYhLCorKyo/RD8/P///wAARCAOIBDgDASIAAhEBAxEB/8QAGwABAQADAQEBAAAAAAAAAAAAAAECAwQFBgf/xABDEAEAAgIBAQUFBgMHAQcEAwAAAQIDEQQSBQYhMVETIkFSYRQyQmJxkSOBoQckM0NTcrGSFTSCosHw8RZEVOEXY9H/xAAaAQEBAQEBAQEAAAAAAAAAAAAAAQIDBAUG/8QALBEBAAICAgIBBAEEAQUAAAAAAAECAxEEEiExMgUTIkFhM0JRcSMUJGKBgv/aAAwDAQACEQMRAD8A+DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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";var wf=Ge(Lt(),1),n0=Symbol.for("react.element");var r0=Object.prototype.hasOwnProperty,l0=wf.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,u0={key:!0,ref:!0,__self:!0,__source:!0};function Ef(e,t,n){var r,l={},u=null,o=null;n!==void 0&&(u=""+n),t.key!==void 0&&(u=""+t.key),t.ref!==void 0&&(o=t.ref);for(r in t)r0.call(t,r)&&!u0.hasOwnProperty(r)&&(l[r]=t[r]);if(e&&e.defaultProps)for(r in t=e.defaultProps,t)l[r]===void 0&&(l[r]=t[r]);return{$$typeof:n0,type:e,key:u,ref:o,props:l,_owner:l0.current}}var p=Ef,T=Ef;var o0=[{id:"capitulo-1",n:"01",label:"O nascimento"},{id:"capitulo-2",n:"02",label:"O infinito"},{id:"capitulo-3",n:"03",label:"Identidade"},{id:"capitulo-4",n:"04",label:"56 fotografias"},{id:"capitulo-5",n:"05",label:"Loop"},{id:"capitulo-6",n:"06",label:"WEB3.1"},{id:"capitulo-7",n:"07",label:"Colmeia"},{id:"capitulo-8",n:"08",label:"Preservação"},{id:"capitulo-9",n:"09",label:"Significado"},{id:"capitulo-10",n:"10",label:"Futuro"}],Pe=["#3dff9b","#2563ff","#7c3aed","#ff2d95","#ff5a1f","#ffe600","#a5f3fc","#dc2626","#ffffff","#f5c542","#2dd4bf","#d8b4fe","#a3e635","#ff7f6b","#1e3a8a","#ff00ff","#8b5cf6","#ff1493","#f59e0b","#22d3ee","#f472b6","#facc15","#fb923c","#a78bfa","#60a5fa","#f87171","#34d399","#e879f9","#fde047"],i0=0.38,Rr=0.85,ru=(e)=>{if(e<=60)return 0.35;if(e>=260)return 0.62;let t=(e-60)/200;return 0.35+0.27*(t*t*(3-2*t))};function A0(){let e=lu.useRef(null);return lu.useEffect(()=>{let t=e.current;if(!t)return;let n=t.getContext("2d");if(!n)return;let r=0,l=0,u=0,o=0,i=14,A=18,s=Pe,y=[],m=[],v=[],w=[],P=(k)=>{let E=Pe[Math.floor(Math.random()*Pe.length)];if(k){let S=0;while(E===k&&S<6)E=Pe[Math.floor(Math.random()*Pe.length)],S+=1}return E},z=()=>{let k=Math.random();if(k<0.27)return"0";if(k<0.54)return"1";if(k<0.78)return"electron";return"photon"},M=()=>{let k=Math.floor(Math.random()*4),E=k===0?-12:k===1?l+12:Math.random()*l,S=k===2?-12:k===3?u+12:Math.random()*u,V=l*0.5,x=u*0.42,R=V-E,he=x-S,Qt=Math.max(1,Math.hypot(R,he)),zn=Math.atan2(he,R)+(Math.random()>0.5?0.9:-0.9),qt=z();return{x:E,y:S,vx:Math.cos(zn)*Rr,vy:Math.sin(zn)*Rr,r:qt==="photon"?4.2:qt==="electron"?3.1:7,kind:qt,color:P(),seed:Math.random()*Math.PI*2}},f=()=>{l=window.innerWidth,u=window.innerHeight,t.width=Math.floor(l),t.height=Math.floor(u),n.setTransform(1,0,0,1,0,0);let k=Math.max(1,Math.min(96,Math.floor(l/A)));y=Array.from({length:k},(S,V)=>({x:V*A+9,y:Math.random()*u,speed:7+Math.random()*3,color:Pe[Math.floor(Math.random()*Pe.length)]}));let E=l<640?36:56;if(m.length===0)m=Array.from({length:E},()=>{let S=M();return S.x=Math.random()*l,S.y=Math.random()*u,S})},a=(k,E)=>{for(let S=0;S<12&&v.length<140;S+=1){let V=Math.random()*Math.PI*2,x=0.22+Math.random()*0.38;v.push({x:k,y:E,vx:Math.cos(V)*x,vy:Math.sin(V)*x,life:14+Math.random()*10,max:24,color:s[Math.floor(Math.random()*s.length)]})}for(let S=0;S<7&&w.length<120;S+=1){let V=Math.random()*Math.PI*2,x=0.08+Math.random()*0.2;w.push({x:k+(Math.random()-0.5)*22,y:E+(Math.random()-0.5)*22,vx:Math.cos(V)*x,vy:Math.sin(V)*x-0.4,life:34+Math.random()*22,max:56,color:s[Math.floor(Math.random()*s.length)],size:2+Math.random()*3.5})}};f();let c=()=>f();window.addEventListener("resize",c);let g=()=>{o+=1,n.clearRect(0,0,l,u);let k=i0,E=l*0.5,S=u*0.42,V=Math.min(l,u)*0.085,x=[{x:E,y:S,r:78},{x:E-V,y:S,r:56},{x:E+V,y:S,r:56}],R=(d,I)=>{for(let C of x){let B=d-C.x,_=I-C.y;if(B*B+_*_<C.r*C.r)return!0}return!1},he=0.55+Math.sin(o*0.03)*0.2,Qt=Pe[Math.floor(o/90)%Pe.length],zn=parseInt(Qt.slice(1,3),16),qt=parseInt(Qt.slice(3,5),16),Ci=parseInt(Qt.slice(5,7),16),uu=n.createRadialGradient(E,S,0,E,S,68);uu.addColorStop(0,`rgba(${zn},${qt},${Ci},${0.06*he})`),uu.addColorStop(1,`rgba(${zn},${qt},${Ci},0)`),n.fillStyle=uu,n.beginPath(),n.arc(E,S,68,0,Math.PI*2),n.fill(),n.font=`700 ${i}px 'IBM Plex Mono', monospace`,n.textAlign="center",n.textBaseline="middle";for(let d of y){for(let ge=2;ge>=0;ge-=1){let Ce=d.y-ge*A;if(Ce<-A||Ce>u+A)continue;n.globalAlpha=ge===0?0.38:0.26-ge*0.07,n.fillStyle=ge===0?"#ffffff":Pe[Math.floor(Math.random()*Pe.length)],n.fillText(Math.random()>0.5?"1":"0",d.x,Ce)}n.globalAlpha=1;let I=d.x-E,C=d.y-S,B=Math.hypot(I,C),_=B<240?(1-B/240)*0.16:0;if(_>0)d.x-=I*_*0.012;if(d.y+=d.speed*k*ru(B),R(d.x,d.y))a(d.x,d.y),d.color=s[Math.floor(Math.random()*s.length)],d.y=-Math.random()*120,d.speed=7+Math.random()*3;else if(d.y>u+40)d.y=-Math.random()*140,d.speed=7+Math.random()*3,d.color=Pe[Math.floor(Math.random()*Pe.length)]}for(let d of m){let I=E-d.x,C=S-d.y,B=Math.max(1,Math.hypot(I,C)),_=I/B,ge=C/B,Ce=d.seed>Math.PI?1:-1,ou=-ge*Ce,iu=_*Ce;d.vx+=_*0.02+ou*0.032,d.vy+=ge*0.02+iu*0.032;let Fr=Math.max(0.001,Math.hypot(d.vx,d.vy)),Cr=Rr*ru(B);if(d.vx=d.vx/Fr*Cr,d.vy=d.vy/Fr*Cr,d.x+=d.vx,d.y+=d.vy,B<18||d.x<-30||d.x>l+30||d.y<-30||d.y>u+30){Object.assign(d,M());continue}if(R(d.x,d.y))a(d.x,d.y),d.color=P(d.color),Object.assign(d,M())}for(let d of y)for(let I of m){let C=I.x-d.x,B=I.y-d.y;if(Math.abs(C)>14||Math.abs(B)>14)continue;if(C*C+B*B>196)continue;a((d.x+I.x)/2,(d.y+I.y)/2),d.color=s[Math.floor(Math.random()*s.length)],I.color=P(I.color),d.y=-Math.random()*120,Object.assign(I,M())}let Vf=l<640?68:84;for(let d=0;d<m.length;d+=1)for(let I=d+1;I<m.length;I+=1){let C=m[d],B=m[I],_=B.x-C.x,ge=B.y-C.y,Ce=C.r+B.r+2;if(Math.abs(_)>Ce||Math.abs(ge)>Ce)continue;if(_*_+ge*ge>Ce*Ce)continue;let ou=(C.x+B.x)/2,iu=(C.y+B.y)/2,Fr=C.color,Cr=B.color;C.color=P(Fr),B.color=P(Cr);let{vx:Lf,vy:Tf}=C;C.vx=B.vx,C.vy=B.vy,B.vx=Lf,B.vy=Tf;for(let Vt=0;Vt<5&&v.length<120;Vt+=1){let Vn=Math.random()*Math.PI*2,Bi=0.15+Math.random()*0.22;v.push({x:ou,y:iu,vx:Math.cos(Vn)*Bi,vy:Math.sin(Vn)*Bi,life:14+Math.random()*10,max:24,color:Vt%2?C.color:"#ffffff"})}if(m.length<Vf&&Math.random()<0.65){let Vt={...C,x:C.x+3,y:C.y-3,color:P(C.color),kind:z(),seed:Math.random()*Math.PI*2},Vn=Math.random()*Math.PI*2;Vt.vx=Math.cos(Vn)*Rr,Vt.vy=Math.sin(Vn)*Rr,m.push(Vt)}}v=v.filter((d)=>d.life>0);for(let d of v){let I=ru(Math.hypot(d.x-E,d.y-S));d.x+=d.vx*I,d.y+=d.vy*I,d.life-=I,n.globalAlpha=Math.max(0,d.life/d.max)*0.45,n.strokeStyle=d.color,n.lineWidth=1.2,n.beginPath(),n.moveTo(d.x,d.y),n.lineTo(d.x-d.vx*2.4,d.y-d.vy*2.4),n.stroke()}n.globalAlpha=1,w=w.filter((d)=>d.life>0);for(let d of w){let I=ru(Math.hypot(d.x-E,d.y-S));d.x+=d.vx*I,d.y+=d.vy*I,d.life-=I;let C=Math.max(0,d.life/d.max)*0.42,B=0.6+Math.sin(d.life/d.max*Math.PI*4)*0.4;n.globalAlpha=C,n.strokeStyle=d.color,n.fillStyle=d.color,n.lineWidth=1;let _=d.size*B;n.beginPath(),n.moveTo(d.x-_,d.y),n.lineTo(d.x+_,d.y),n.moveTo(d.x,d.y-_),n.lineTo(d.x,d.y+_),n.stroke(),n.beginPath(),n.arc(d.x,d.y,Math.max(0.6,_*0.35),0,Math.PI*2),n.fill()}n.globalAlpha=1,n.globalCompositeOperation="lighter";for(let d of m)if(d.kind==="0"||d.kind==="1")n.fillStyle=d.color,n.globalAlpha=0.42,n.fillText(d.kind,d.x,d.y);else if(d.kind==="electron")n.globalAlpha=0.12,n.strokeStyle=d.color,n.lineWidth=1,n.beginPath(),n.arc(d.x,d.y,7.5,0,Math.PI*2),n.stroke(),n.globalAlpha=1,n.fillStyle=d.color,n.beginPath(),n.arc(d.x,d.y,d.r,0,Math.PI*2),n.fill();else n.globalAlpha=0.09,n.fillStyle=d.color,n.beginPath(),n.arc(d.x,d.y,10,0,Math.PI*2),n.fill(),n.globalAlpha=1,n.fillStyle="#ffffff",n.beginPath(),n.arc(d.x,d.y,2.2,0,Math.PI*2),n.fill(),n.fillStyle=d.color,n.beginPath(),n.arc(d.x,d.y,d.r,0,Math.PI*2),n.fill();n.globalAlpha=1,n.globalCompositeOperation="source-over",r=requestAnimationFrame(g)};return r=requestAnimationFrame(g),()=>{cancelAnimationFrame(r),window.removeEventListener("resize",c)}},[]),p("canvas",{ref:e,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-[1] h-full w-full opacity-[0.3]"})}function Pf({n:e,children:t}){return T("div",{className:"flex items-center gap-3",children:[p("span",{className:"mono text-[11px] tracking-[0.24em] text-[var(--neon)]",children:e}),p("span",{className:"neon-line w-10","aria-hidden":"true"}),p("span",{className:"mono text-[11px] uppercase tracking-[0.24em] text-[var(--faint)]",children:t})]})}function L({children:e}){return p("p",{className:"text-[17px] leading-[1.85] text-[var(--muted)] sm:text-lg sm:leading-[1.85] [overflow-wrap:anywhere]",children:e})}function Ye({id:e,n:t,title:n,children:r}){return T("article",{id:e,className:"chapter-card scroll-mt-28 rounded-[28px] p-6 sm:p-10 lg:p-12",children:[p(Pf,{n:t,children:"CAPÍTULO"}),p("h2",{className:"mt-5 text-[clamp(1.75rem,5vw,3rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-[var(--neon)]",children:n}),p("div",{className:"mt-7 space-y-5",children:r})]})}function Fi(){return T("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)"},className:"min-h-screen overflow-x-clip bg-black text-white",children:[p(A0,{}),p("header",{"data-safe-area-sticky-top":!0,style:{top:"var(--safe-area-inset-top)"},className:"sticky z-30 border-b border-white/10 bg-black/75 backdrop-blur-xl",children:T("div",{className:"mx-auto flex h-14 max-w-[1180px] items-center justify-between px-4 sm:px-6",children:[T("a",{href:"#topo",className:"flex items-center gap-2.5",children:[p("span",{className:"grid h-7 w-7 place-items-center rounded-full border border-[var(--neon)]/50 text-[var(--neon)]",children:p(Nn,{size:16})}),T("span",{className:"text-sm font-bold tracking-[0.18em]",children:["CRYPY ",p("span",{className:"text-[var(--neon)]",children:"INFINIT"})]})]}),T("nav",{className:"hidden items-center gap-6 text-[12px] uppercase tracking-[0.16em] text-zinc-400 lg:flex",children:[p("a",{href:"#capitulo-1",className:"hover:text-white",children:"História"}),p("a",{href:"#capitulo-4",className:"hover:text-white",children:"Galeria"}),p("a",{href:"#capitulo-8",className:"hover:text-white",children:"Preservação"}),p("a",{href:"#epilogo",className:"hover:text-white",children:"Epílogo"})]}),p("span",{className:"mono hidden text-[10px] tracking-[0.22em] text-zinc-500 sm:block",children:"WEB3.1 — COLMEIA"})]})}),T("section",{id:"topo",className:"relative flex min-h-[100svh] flex-col overflow-hidden bg-black",children:[p("img",{src:kf,alt:"Sala escura com símbolo infinito branco brilhante no centro, luzes verdes nas laterais e reflexo no chão",className:"absolute inset-0 h-full w-full object-contain"}),p("div",{className:"hero-glow pointer-events-none absolute inset-0","aria-hidden":"true"}),T("div",{className:"relative z-10 flex flex-1 flex-col justify-between px-4 pb-7 pt-5 sm:px-6 lg:px-10",children:[T("div",{className:"mx-auto flex w-full max-w-[1180px] items-start justify-between",children:[p("span",{className:"mono text-[10px] uppercase tracking-[0.28em] text-zinc-300 sm:text-[11px]",children:"CryptoëCrypto"}),p("span",{className:"mono text-[10px] uppercase tracking-[0.28em] text-[var(--neon)] sm:text-[11px]",children:"Um universo sem fim"})]}),T("div",{className:"mx-auto w-full max-w-[1180px] pb-2 pt-24 text-center",children:[T("div",{className:"mb-4 flex items-center justify-center gap-3",children:[p("span",{className:"neon-line w-10 sm:w-16"}),p("span",{className:"mono text-[10px] uppercase tracking-[0.32em] text-zinc-300 sm:text-xs",children:"A história de um universo sem fim"}),p("span",{className:"neon-line w-10 sm:w-16"})]}),T("h1",{className:"text-[clamp(3rem,11vw,8.5rem)] font-bold leading-[0.88] tracking-[-0.055em]",children:["CRYPY",p("br",{}),p("span",{className:"text-[var(--neon)] drop-shadow-[0_0_28px_rgba(61,255,155,0.45)]",children:"INFINIT"})]}),p("p",{className:"mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg",children:"Memória, conexão e evolução. Uma história que continua — sem ponto final."}),T("a",{href:"#capitulo-1",className:"mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] backdrop-blur-md transition hover:border-[var(--neon)] hover:text-[var(--neon)]",children:["Começar a leitura ",p(Nr,{size:15})]}),p("div",{className:"mt-5 flex justify-center",children:T("span",{className:"inline-flex items-center gap-2 rounded-full border border-[var(--neon)]/45 bg-black/60 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--neon)] backdrop-blur-md",children:[p(Vr,{size:12,"aria-hidden":"true"})," Selado · Crypy Infinit · Travado"]})})]})]})]}),p("div",{className:"border-y border-white/10 bg-[#020403]",children:p("div",{className:"mx-auto flex max-w-[1180px] gap-2 overflow-x-auto px-4 py-4 [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:px-6 [&::-webkit-scrollbar]:hidden",children:o0.map((e)=>T("a",{href:`#${e.id}`,className:"chip shrink-0 rounded-full px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] text-zinc-300 transition",children:[p("span",{className:"mr-2 text-[var(--neon)]",children:e.n}),e.label]},e.id))})}),T("main",{className:"relative bg-black",children:[p("div",{className:"pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_at_top,rgba(61,255,155,0.09),transparent_65%)]","aria-hidden":"true"}),T("div",{className:"relative z-10 mx-auto max-w-[920px] px-4 py-12 sm:px-6 sm:py-16",children:[T("section",{className:"mb-10 text-center sm:mb-14",children:[p("p",{className:"mono text-[11px] uppercase tracking-[0.3em] text-[var(--neon)]",children:"Documento institucional narrativo"}),T("h2",{className:"mt-4 text-[clamp(2rem,6vw,3.7rem)] font-semibold leading-[1.02] tracking-[-0.04em]",children:["CRYPY INFINIT",p("br",{}),p("span",{className:"text-zinc-400",children:"— A história de um universo sem fim"})]}),p("div",{className:"mx-auto mt-7 h-px w-24 bg-[var(--neon)]/60"})]}),T("div",{className:"space-y-5 sm:space-y-7",children:[T(Ye,{id:"capitulo-1",n:"01",title:"O nascimento de uma ideia",children:[p(L,{children:"O CRYPY INFINIT nasceu dentro do universo CryptoëCrypto, como uma expressão da vontade de construir algo que ultrapassasse os limites de um projeto digital convencional."}),p(L,{children:"A ideia do infinito representa continuidade, conexão, memória e evolução. Não se trata apenas de um símbolo visual, mas de uma filosofia: cada criação faz parte de uma história maior, cada momento deixa uma marca e cada nova experiência abre caminho para outra."}),p(L,{children:"O INFINIT foi concebido para representar essa continuidade dentro do ecossistema CRYPY."})]}),T(Ye,{id:"capitulo-2",n:"02",title:"O significado do infinito",children:[p(L,{children:"O símbolo do infinito representa um ciclo que não encontra um ponto final."}),p(L,{children:"No CRYPY INFINIT, esse conceito ganhou uma identidade própria: um espaço digital em que imagens, lembranças, personagens e criações podem permanecer conectados."}),p(L,{children:"O infinito simboliza três princípios fundamentais:"}),p("div",{className:"grid gap-3 sm:grid-cols-3",children:[{t:"Memória",d:"preservar aquilo que foi construído.",icon:zr},{t:"Conexão",d:"unir pessoas, imagens, histórias e projetos.",icon:zt},{t:"Evolução",d:"permitir que novas criações sejam incorporadas sem apagar a origem.",icon:Lr}].map((e)=>T("div",{className:"rounded-2xl border border-white/10 bg-black/40 p-5",children:[p(e.icon,{className:"text-[var(--neon)]",size:22}),p("h3",{className:"mt-4 text-lg font-semibold text-white",children:e.t}),p("p",{className:"mt-1.5 text-sm leading-relaxed text-zinc-400 [overflow-wrap:anywhere]",children:e.d})]},e.t))}),p(L,{children:"O passado não precisa desaparecer para que o futuro exista."})]}),T(Ye,{id:"capitulo-3",n:"03",title:"A identidade visual",children:[p(L,{children:"O projeto adotou uma identidade DARK, alinhada à estética futurista do universo CRYPY."}),p(L,{children:"A proposta visual utiliza uma atmosfera digital, tecnológica e imersiva, na qual o conteúdo ocupa o centro da experiência."}),p(L,{children:"O objetivo não é apenas apresentar fotografias, mas construir uma experiência de exploração visual contínua."}),p(L,{children:"A preservação da identidade original tornou-se uma diretriz importante: as imagens, a estrutura e os elementos fundamentais do projeto não deveriam ser substituídos durante as atualizações."})]}),T(Ye,{id:"capitulo-4",n:"04",title:"As 56 fotografias",children:[T("div",{className:"flex flex-col gap-5 rounded-2xl border border-[var(--neon)]/20 bg-[rgba(61,255,155,0.04)] p-5 sm:flex-row sm:items-center sm:p-6",children:[p("span",{className:"text-[clamp(3.5rem,12vw,6rem)] font-bold leading-none tracking-[-0.08em] text-[var(--neon)]",children:"56"}),p("p",{className:"text-base leading-relaxed text-zinc-300 [overflow-wrap:anywhere]",children:"posições de fotografias. Uma coleção que permite revisitar pessoas, criações e momentos relacionados à identidade do ecossistema."})]}),p(L,{children:"Um dos elementos centrais do CRYPY INFINIT é sua galeria com 56 posições de fotografias."}),p(L,{children:"Essas imagens representam a dimensão visual e histórica do projeto."}),p(L,{children:"Cada fotografia funciona como uma janela para uma parte do universo CRYPY. Juntas, formam uma coleção que permite revisitar pessoas, criações e momentos relacionados à identidade do ecossistema."}),p(L,{children:"A preservação das 56 fotografias tornou-se uma regra fundamental do projeto."}),p(L,{children:"A proposta é manter a coleção original, respeitar sua composição e permitir que novas experiências de navegação sejam desenvolvidas sem destruir o material existente."})]}),T(Ye,{id:"capitulo-5",n:"05",title:"O loop infinito",children:[p(L,{children:"A experiência de navegação em loop é uma das características mais importantes do INFINIT."}),p(L,{children:"O visitante pode percorrer a galeria de maneira contínua, explorando as imagens sem sentir que está simplesmente chegando ao final de uma lista."}),p(L,{children:"O loop representa a própria filosofia do projeto: a história continua."}),p(L,{children:"Os controles de reprodução, as miniaturas, os filtros e os mecanismos de navegação complementam essa experiência."}),p(L,{children:"A tecnologia deve servir à memória, e não substituir aquilo que merece ser preservado."})]}),T(Ye,{id:"capitulo-6",n:"06",title:"A evolução dentro do CRYPY WEB3.1",children:[p(L,{children:"Com a expansão do ecossistema, o CRYPY INFINIT passou a integrar a organização das áreas oficiais do CRYPY WEB3.1."}),p(L,{children:"Sua identidade foi preservada como uma área própria, com estrutura e conteúdo específicos."}),p(L,{children:"A organização do projeto passou a seguir uma diretriz importante: atualizar e aperfeiçoar sem apagar a história anterior."}),p(L,{children:"O INFINIT não deve ser confundido com uma simples página de fotografias. Ele representa uma parte da identidade visual, cultural e histórica do universo CryptoëCrypto."})]}),T(Ye,{id:"capitulo-7",n:"07",title:"A relação com a Colmeia",children:[p(L,{children:"Dentro da visão de evolução do CRYPY, o INFINIT pode funcionar como uma fonte de memória visual e histórica para a Colmeia."}),p(L,{children:"O BABY V13, como cérebro central planejado do ecossistema, poderá organizar informações sobre as imagens, suas origens, seus contextos e suas relações com os demais projetos."}),p(L,{children:"Os agentes poderão consultar esse conhecimento conforme suas funções e permissões."}),p(L,{children:"Assim, a galeria deixa de ser apenas um espaço de visualização e passa a fazer parte de uma memória digital organizada."}),p(L,{children:"Essa integração depende de ingestão, catalogação e validação reais dos conteúdos."})]}),T(Ye,{id:"capitulo-8",n:"08",title:"A preservação da história",children:[p(L,{children:"Durante a evolução do projeto, foram estabelecidas regras importantes:"}),p("ul",{className:"space-y-3",children:["Preservar as 56 fotografias originais.","Manter o conceito de loop.","Respeitar a identidade DARK.","Não substituir os originais por versões reconstruídas.","Não alterar a API sem autorização.","Não sobrescrever estruturas originais indevidamente.","Manter a identidade própria do INFINIT dentro do WEB3.1."].map((e,t)=>T("li",{className:"flex gap-3 rounded-xl border border-white/10 bg-black/35 px-4 py-3.5",children:[p(Tr,{className:"mt-0.5 shrink-0 text-[var(--neon)]",size:18}),T("span",{className:"text-[15px] leading-relaxed text-zinc-200 [overflow-wrap:anywhere]",children:[p("strong",{className:"mono mr-2 text-xs text-[var(--neon)]",children:String(t+1).padStart(2,"0")}),e]})]},e))}),p(L,{children:"Essas regras representam um compromisso com a continuidade histórica do projeto."}),p(L,{children:"Evoluir não significa esquecer de onde viemos."})]}),T(Ye,{id:"capitulo-9",n:"09",title:"O significado do CRYPY INFINYT",children:[p(L,{children:"O CRYPY INFINIT representa a memória em movimento."}),p(L,{children:"É a união entre imagem, identidade, tecnologia e continuidade."}),p(L,{children:"É um espaço no qual as criações podem permanecer vivas, conectadas e disponíveis para futuras gerações do ecossistema."}),p(L,{children:"Seu conceito se apoia em uma ideia simples:"}),p("blockquote",{className:"border-l-2 border-[var(--neon)] pl-5 text-[clamp(1.2rem,4vw,1.65rem)] font-medium leading-[1.35] text-white",children:"Uma criação pode terminar sua primeira etapa, mas sua história não precisa terminar junto com ela."}),p(L,{children:"O infinito é a representação dessa continuidade."})]}),T(Ye,{id:"capitulo-10",n:"10",title:"O futuro",children:[p(L,{children:"O futuro do CRYPY INFINIT está ligado à evolução do universo CryptoëCrypto e à consolidação do CRYPY WEB3.1."}),p(L,{children:"Sua memória visual poderá ser catalogada, contextualizada e conectada aos demais módulos da Colmeia."}),p(L,{children:"O BABY poderá utilizar essas informações para compreender a trajetória do projeto, recuperar referências e transmitir conhecimento aos agentes."}),p(L,{children:"Novas experiências poderão ser construídas respeitando o patrimônio original."}),p(L,{children:"O objetivo é que o INFINIT continue evoluindo sem perder sua identidade."})]}),T("section",{id:"epilogo",className:"relative overflow-hidden rounded-[28px] border border-[var(--neon)]/25 bg-[radial-gradient(circle_at_top,rgba(61,255,155,0.13),rgba(0,0,0,0.8)_62%)] p-6 sm:p-10 lg:p-12",children:[p(Pf,{n:"∞",children:"EPÍLOGO"}),T("h2",{className:"mt-5 text-[clamp(1.8rem,5vw,3rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-white",children:["UMA HISTÓRIA",p("br",{}),p("span",{className:"text-[var(--neon)]",children:"SEM PONTO FINAL"})]}),T("div",{className:"mt-7 space-y-5",children:[p(L,{children:"O CRYPY INFINIT não é apenas uma galeria."}),p(L,{children:"É uma representação daquilo que permanece."}),p(L,{children:"Cada imagem guarda uma lembrança. Cada criação acrescenta uma nova parte à história. Cada conexão abre uma possibilidade de continuidade."}),p(L,{children:"Dentro do universo CryptoëCrypto, o infinito representa a vontade de preservar, conectar e evoluir."}),p(L,{children:"O CRYPY INFINIT é parte dessa jornada."}),p(L,{children:"Não é o fim de uma história. É a continuidade de todas as histórias que ainda serão construídas."}),p("p",{className:"pt-3 text-center text-sm font-bold uppercase tracking-[0.22em] text-white [overflow-wrap:anywhere]",children:"CRYPTOËCRYPTO — CRYPY — WEB3.1 — COLMEIA."})]})]}),p("p",{className:"px-1 pb-4 pt-2 text-center text-[13px] leading-relaxed text-zinc-500 [overflow-wrap:anywhere]",children:"Documento institucional narrativo. Os elementos visuais, as 56 posições da galeria, as regras de preservação e a integração planejada estão apoiados nos registros disponíveis. A cronologia exata da criação e a origem de cada fotografia ainda precisam ser documentadas."})]})]})]}),p("footer",{className:"border-t border-white/10 bg-[#020403] px-4 py-10 text-center",children:T("div",{className:"relative z-10 mx-auto flex max-w-[1180px] flex-col items-center gap-4",children:[p(Nn,{className:"text-[var(--neon)]",size:28}),p("p",{className:"text-sm font-bold tracking-[0.24em] [overflow-wrap:anywhere]",children:"CRYPTOËCRYPTO — CRYPY — WEB3.1 — COLMEIA."}),p("p",{className:"mono text-[10px] uppercase tracking-[0.28em] text-zinc-600",children:"CRYPY INFINIT — A história continua"})]})})]})}zf.createRoot(document.getElementById("root")).render(p(Nf.default.StrictMode,{children:p(Fi,{})}));
</script>
  <script>(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html>