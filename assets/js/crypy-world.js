(function(){
"use strict";
var current=document.currentScript;
var src=current&&current.src;
if(src&&!document.querySelector('script[data-crypy-quantum-graphics="true"]')){
  var graphics=document.createElement("script");
  graphics.src=new URL("crypy-quantum-graphics.js",src).href;
  graphics.dataset.crypyQuantumGraphics="true";
  graphics.async=true;
  (document.head||document.documentElement).appendChild(graphics);
}
})();
document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('[data-reveal]').forEach(btn=>btn.addEventListener('click',()=>{const box=document.getElementById(btn.dataset.reveal);if(!box)return;box.classList.toggle('open');btn.setAttribute('aria-expanded',String(box.classList.contains('open')));btn.textContent=box.classList.contains('open')?'FECHAR SURPRESA':'REVELAR SURPRESA'}));const stamp=document.querySelector('[data-year]');if(stamp)stamp.textContent='CRYPY · WEB3.1 · Conteúdo editorial';});