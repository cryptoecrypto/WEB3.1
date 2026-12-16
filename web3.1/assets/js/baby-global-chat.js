/* CRYPY / BABY — widget global do chatbot
 * Widget único, com janela ampliada e interface adaptável.
 * Abre o serviço público oficial do BABY; não solicita senha de chat.
 * Painel administrativo, memória e Dropbox continuam protegidos no backend.
 */
(function () {
  "use strict";
  var currentPath = String(location.pathname || "").toLowerCase();
  if (/\/chatboot-baby-ia\.html$/.test(currentPath) ||
      /\/chat-global\.html$/.test(currentPath) ||
      new URLSearchParams(location.search).get("embed") === "1") return;
  if (window.__CRYPY_BABY_GLOBAL_CHAT__) return;
  window.__CRYPY_BABY_GLOBAL_CHAT__ = true;
  function mount() {
    if (document.getElementById("crypy-baby-global-root")) return;
    var root=document.createElement("div");root.id="crypy-baby-global-root";
    var style=document.createElement("style");
    style.textContent=[
      "#crypy-baby-global-root{position:fixed;right:12px;top:50%;transform:translateY(-50%);z-index:2147483005;font-family:system-ui,-apple-system,Segoe UI,sans-serif}",
      "#crypy-baby-global-root *{box-sizing:border-box}",
      "#crypy-baby-global-toggle{width:60px;height:60px;border:2px solid #00ff88;border-radius:50%;background:#03130a;color:#00ff88;box-shadow:0 0 18px rgba(0,255,136,.45);font-size:27px;cursor:pointer;display:flex;align-items:center;justify-content:center}",
      "#crypy-baby-global-panel{display:none;position:fixed;right:76px;top:50%;transform:translateY(-50%);width:min(760px,calc(100vw - 110px));height:min(820px,calc(100dvh - 48px));min-height:360px;background:#000;border:1px solid #00ff88;border-radius:18px;overflow:hidden;box-shadow:0 0 28px rgba(0,255,136,.25)}",
      "#crypy-baby-global-panel[data-open='true']{display:block}",
      "#crypy-baby-global-frame{display:block;width:100%;height:100%;border:0;background:#000}",
      "@media(max-width:600px){#crypy-baby-global-root{right:6px;top:50%;transform:translateY(-50%)}#crypy-baby-global-panel{top:50%;right:58px;left:8px;transform:translateY(-50%);width:auto;height:min(78dvh,760px);min-height:0;border-radius:12px}#crypy-baby-global-toggle{width:46px;height:46px;font-size:22px}}",
      "@media(prefers-reduced-motion:no-preference){#crypy-baby-global-toggle{transition:transform .15s ease,box-shadow .15s ease}#crypy-baby-global-toggle:hover{transform:translateY(-2px);box-shadow:0 0 24px rgba(0,255,136,.65)}}"
    ].join("\n");
    var panel=document.createElement("section");panel.id="crypy-baby-global-panel";panel.dataset.open="false";panel.setAttribute("aria-label","Chat Global do BABY");
    var frame=document.createElement("iframe");frame.id="crypy-baby-global-frame";frame.title="BABY · Chat Global — CRYPY";frame.loading="lazy";
    var chatUrl="https://baby-site-auth-production.up.railway.app/chat";frame.referrerPolicy="strict-origin-when-cross-origin";panel.appendChild(frame);
    function warmConnection(){var id="crypy-baby-preconnect";if(document.getElementById(id))return;var link=document.createElement("link");link.id=id;link.rel="preconnect";link.href=new URL(chatUrl).origin;document.head.appendChild(link);}
    var button=document.createElement("button");button.id="crypy-baby-global-toggle";button.type="button";button.textContent="🤖";button.setAttribute("aria-label","Abrir o Chat Global do BABY");button.setAttribute("aria-expanded","false");button.setAttribute("aria-controls",panel.id);
    function setOpen(open){panel.dataset.open=open?"true":"false";button.setAttribute("aria-expanded",open?"true":"false");button.setAttribute("aria-label",open?"Fechar o Chat Global do BABY":"Abrir o Chat Global do BABY");button.textContent=open?"×":"🤖";if(open&&frame.dataset.loaded!=="true"){warmConnection();frame.loading="eager";frame.src=chatUrl;frame.dataset.loaded="true";}}
    button.addEventListener("pointerenter",warmConnection,{once:true,passive:true});
    button.addEventListener("focus",warmConnection,{once:true});
    button.addEventListener("click",function(){setOpen(panel.dataset.open!=="true");});
    document.addEventListener("keydown",function(event){if(event.key==="Escape"&&panel.dataset.open==="true")setOpen(false);});
    root.appendChild(style);root.appendChild(panel);root.appendChild(button);document.body.appendChild(root);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
