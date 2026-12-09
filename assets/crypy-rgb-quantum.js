/* CRYPY WEB3.1 — RGB QUANTUM: personalização global persistente */
(function(){
 "use strict";
 if(window.__CRYPY_RGB_QUANTUM__)return;
 window.__CRYPY_RGB_QUANTUM__=true;
 var KEY="crypy-rgb-quantum-v1";
 var defaults={primary:"#39ff88",secondary:"#00d9ff",tertiary:"#b84dff",bg:"#000000",glow:42,iridescent:true};
 var presets=[
  ["Padrão","#55d98b","#00d66b","#a6ffcb","#000000"],
  ["Mulheres","#ff4fa3","#ff83c1","#ffd0e8","#ffffff"],
  ["Roxo e Preto","#a855f7","#d946ef","#6d28d9","#000000"],
  ["Gato Amarelo","#ffd60a","#ff9f1c","#fff18a","#000000"],
  ["Aurora","#55f5c7","#39d8ff","#a855f7","#050b16"],
  ["Cyber","#00ffc8","#00d9ff","#ff3df2","#030b0b"],
  ["Ocean","#39d8ff","#147bff","#7df9ff","#03101b"],
  ["Solar","#ffca55","#ff7147","#fff18a","#130d03"],
  ["Quantum","#80ff70","#00e5ff","#b84dff","#050914"],
  ["Matrix","#00ff88","#7dff96","#00b36b","#020a06"],
  ["Ember","#ff7147","#ffca55","#ff3d6e","#120704"],
  ["Galaxy","#72a7ff","#a855f7","#ff63c8","#080617"],
  ["NEXUS","#00e5ff","#39ff88","#b84dff","#050811"]
 ];
 function validHex(v){return /^#[0-9a-f]{6}$/i.test(v||"");}
 function load(){try{var v=JSON.parse(localStorage.getItem(KEY)||"null");if(v&&typeof v==="object")return Object.assign({},defaults,v);}catch(e){}return Object.assign({},defaults);}
 var state=load();
 function apply(){
  var root=document.documentElement;
  root.classList.add("crypy-rgb-active");
  root.style.setProperty("--crypy-rgb-primary",state.primary);
  root.style.setProperty("--crypy-rgb-secondary",state.secondary);
  root.style.setProperty("--crypy-rgb-tertiary",state.tertiary);
  root.style.setProperty("--crypy-rgb-bg",state.bg);
  root.style.setProperty("--crypy-rgb-glow",String(Math.max(0,Math.min(100,state.glow))/100));
  root.style.setProperty("--accent",state.primary);
  root.style.setProperty("--accent-2",state.secondary);
  root.style.setProperty("--accent-3",state.tertiary);
  root.style.setProperty("--bg",state.bg);
  root.style.setProperty("--crypy-bg",state.bg);
  root.style.setProperty("--crypy-panel","color-mix(in srgb,"+state.bg+" 82%, "+state.primary+")");
  root.style.setProperty("--crypy-surface","color-mix(in srgb,"+state.bg+" 90%, "+state.secondary+")");
  root.style.setProperty("--crypy-line","color-mix(in srgb,"+state.primary+" 48%, transparent)");
  root.style.setProperty("--crypy-accent",state.primary);
  root.style.setProperty("--crypy-accent-2",state.secondary);
  var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute("content",state.bg);
  document.querySelectorAll("#crypy-settings-rgb-area input[data-key], #crypy-rgb-quantum input[data-key]").forEach(function(el){el.value=state[el.dataset.key];});
  var range=document.querySelector('#crypy-settings-rgb-area input[data-key="glow"], #crypy-rgb-quantum input[data-key="glow"]');if(range)range.value=state.glow;var glowLabel=document.getElementById("cr-rgb-glow-value");if(glowLabel)glowLabel.textContent=state.glow+"%";
  var check=document.querySelector('#crypy-settings-rgb-area input[data-key="iridescent"], #crypy-rgb-quantum input[data-key="iridescent"]');if(check)check.checked=!!state.iridescent;
  document.querySelectorAll("#crypy-settings-rgb-area .rgb-swatch, #crypy-rgb-quantum .rgb-swatch").forEach(function(el){el.setAttribute("aria-pressed",el.dataset.preset===state.preset?"true":"false");});
  document.querySelectorAll("#root :is(header,section,article,.panel,[class*='card'],[class*='Panel'])").forEach(function(el){if(state.iridescent)el.classList.add("crypy-rgb-iridescent");else el.classList.remove("crypy-rgb-iridescent");});
 }
 function save(){var s=document.getElementById("crypy-rgb-status");try{localStorage.setItem(KEY,JSON.stringify(state));apply();if(s)s.textContent="Preferências salvas neste dispositivo.";}catch(e){apply();if(s)s.textContent="Não foi possível salvar neste navegador. As cores seguem aplicadas nesta sessão.";return;}if(s)setTimeout(function(){if(s&&s.textContent==="Preferências salvas neste dispositivo.")s.textContent="";},3000);}
 function setPreset(p){state.primary=p[1];state.secondary=p[2];state.tertiary=p[3];if(p[4])state.bg=p[4];state.preset=p[0];apply();}
 function build(){
  if(!document.body||document.getElementById("crypy-rgb-quantum"))return;
  var box=document.createElement("div");box.id="crypy-rgb-quantum";box.dataset.open="false";
  var toggle=document.createElement("button");toggle.id="crypy-rgb-quantum-toggle";toggle.type="button";toggle.textContent="🌈 RGB QUANTUM";toggle.setAttribute("aria-expanded","false");
  var panel=document.createElement("section");panel.id="crypy-rgb-quantum-panel";panel.setAttribute("aria-label","Painel RGB Quantum");
  panel.innerHTML='<h3>PAINEL RGB QUANTUM</h3><p class="rgb-sub">Cores globais · efeitos iridescentes · preferências salvas</p><div class="rgb-presets" aria-label="Paletas prontas"></div><div class="rgb-row"><label for="cr-rgb-primary">Cor principal</label><input id="cr-rgb-primary" type="color" data-key="primary"></div><div class="rgb-row"><label for="cr-rgb-secondary">Cor secundária</label><input id="cr-rgb-secondary" type="color" data-key="secondary"></div><div class="rgb-row"><label for="cr-rgb-tertiary">Cor iridescente</label><input id="cr-rgb-tertiary" type="color" data-key="tertiary"></div><div class="rgb-row"><label for="cr-rgb-bg">Fundo global</label><input id="cr-rgb-bg" type="color" data-key="bg"></div><div class="rgb-row"><label for="cr-rgb-glow">Intensidade do brilho</label><span id="cr-rgb-glow-value">42%</span></div><input id="cr-rgb-glow" type="range" min="0" max="100" value="42" data-key="glow"><label class="rgb-check"><input type="checkbox" data-key="iridescent"> Ativar efeitos iridescentes nas superfícies</label><div class="rgb-actions"><button type="button" data-primary="true" id="crypy-rgb-save">SALVAR</button><button type="button" id="crypy-rgb-reset">RESTAURAR</button></div><p id="crypy-rgb-status" class="rgb-sub" aria-live="polite"></p>';
  var swatches=panel.querySelector(".rgb-presets");
  presets.forEach(function(p){var b=document.createElement("button");b.type="button";b.className="rgb-swatch";b.title=p[0];b.setAttribute("aria-label","Paleta "+p[0]);b.dataset.preset=p[0];b.style.background="linear-gradient(135deg,"+p[1]+","+p[2]+","+p[3]+")";b.addEventListener("click",function(){setPreset(p);});swatches.appendChild(b);});
  panel.querySelectorAll("input[data-key]").forEach(function(el){el.addEventListener("input",function(){var k=el.dataset.key;state[k]=el.type==="checkbox"?el.checked:(el.type==="range"?Number(el.value):el.value);if(k==="glow"){var v=document.getElementById("cr-rgb-glow-value");if(v)v.textContent=el.value+"%";}apply();});});
  panel.querySelector("#crypy-rgb-save").addEventListener("click",save);
  panel.querySelector("#crypy-rgb-reset").addEventListener("click",function(){state=Object.assign({},defaults);save();});
  toggle.addEventListener("click",function(){var open=box.dataset.open!=="true";box.dataset.open=String(open);toggle.setAttribute("aria-expanded",String(open));});
  box.appendChild(toggle);box.appendChild(panel);document.body.appendChild(box);apply();
 }
 function boot(){build();apply();}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
 window.CRYPY_RGB_QUANTUM={apply:apply,save:save,state:function(){return Object.assign({},state);},presets:presets};
})();