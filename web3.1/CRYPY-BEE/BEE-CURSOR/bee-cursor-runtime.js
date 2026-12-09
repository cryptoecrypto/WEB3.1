/* BEE-CURSOR runtime bridge.
 * Mounts the original, sealed BEE-CURSOR.html as a transparent HOME overlay.
 * The source HTML is loaded unchanged; mouse movement is relayed from HOME
 * because the overlay does not intercept page clicks.
 */
(function () {
  "use strict";
  var ROOT_ID = "crypy-bee-cursor-root";
  var HTML_URL = "/web3.1/CRYPY-BEE/BEE-CURSOR/BEE-CURSOR.html";
  var root = document.getElementById(ROOT_ID);
  if (!root || root.dataset.beeRuntimeState === "mounted" || root.dataset.beeRuntimeState === "loading") return;
  root.dataset.beeRuntimeState = "loading";

  var frame = document.createElement("iframe");
  frame.title = "CRYPY BEE-CURSOR";
  frame.src = HTML_URL;
  frame.setAttribute("aria-hidden", "true");
  frame.setAttribute("tabindex", "-1");
  frame.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;background:transparent;pointer-events:none;display:block";
  root.appendChild(frame);

  function relayPointer(event) {
    try {
      var target = frame.contentWindow;
      if (!target || !target.document || !target.document.body) return;
      target.dispatchEvent(new target.MouseEvent("mousemove", {
        clientX: event.clientX,
        clientY: event.clientY,
        bubbles: true
      }));
    } catch (error) {
      // Keep the HOME usable if the overlay is not ready yet.
    }
  }

  frame.addEventListener("load", function () {
    try {
      var doc = frame.contentDocument;
      if (doc && doc.documentElement && doc.body) {
        doc.documentElement.style.background = "transparent";
        doc.body.style.background = "transparent";
      }
      relayPointer({ clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 });
      root.dataset.beeRuntimeState = "mounted";
      root.dataset.beeRuntimeVersion = "original-html";
      console.info("[BEE-CURSOR] BEE-CURSOR.html original carregado sem alterações.");
    } catch (error) {
      root.dataset.beeRuntimeState = "error";
      console.error("[BEE-CURSOR] Falha ao preparar a camada:", error);
    }
  }, { once: true });

  frame.addEventListener("error", function () {
    root.dataset.beeRuntimeState = "error";
    console.error("[BEE-CURSOR] Não foi possível carregar BEE-CURSOR.html.");
  }, { once: true });

  window.addEventListener("mousemove", relayPointer, { passive: true });
  root.dataset.beeRuntimeState = "loading";
})();