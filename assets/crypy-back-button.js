/* CRYPY WEB3.1 — BOTÃO GLOBAL DE VOLTAR */
(function(){
 "use strict";
 if(window.__CRYPY_BACK_BUTTON_V1__) return;
 window.__CRYPY_BACK_BUTTON_V1__=true;
 function mount(){
  var path=window.location.pathname.replace(/\\/+$/, "") || "/";
  if(path==="/" || path.toLowerCase()==="/index.html") return;
  if(!document.body || document.getElementById("crypy-global-back")) return;
  var style=document.createElement("style");
  style.id="crypy-global-back-style";
  style.textContent="#crypy-global-back{position:fixed!important;top:14px!important;left:14px!important;z-index:2147483000!important;display:inline-flex!important;align-items:center!important;gap:8px!important;min-height:40px!important;padding:9px 14px!important;border:1px solid #39ff88!important;border-radius:999px!important;background:rgba(0,0,0,.94)!important;color:#effff5!important;font:700 11px/1.2 Oxanium,system-ui,sans-serif!important;letter-spacing:.04em!important;text-decoration:none!important;box-shadow:0 0 16px rgba(57,255,136,.22)!important;cursor:pointer!important}#crypy-global-back:hover{background:#102016!important;box-shadow:0 0 22px rgba(57,255,136,.4)!important}#crypy-global-back:focus-visible{outline:2px solid #fff!important;outline-offset:3px!important}@media(max-width:600px){#crypy-global-back{top:9px!important;left:9px!important;min-height:36px!important;padding:8px 11px!important;font-size:10px!important}}";
  (document.head||document.documentElement).appendChild(style);
  var button=document.createElement("button");
  button.id="crypy-global-back";button.type="button";
  button.setAttribute("aria-label","Voltar à página anterior ou à HOME oficial");
  button.innerHTML="<span aria-hidden=\"true\">←</span><span>VOLTAR</span>";
  button.addEventListener("click",function(){
   var internal=false;
   try{internal=!!document.referrer && new URL(document.referrer).origin===window.location.origin;}catch(e){}
   if(internal && window.history.length>1){window.history.back();return;}
   window.location.assign("/index.html");
  });
  document.body.appendChild(button);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();