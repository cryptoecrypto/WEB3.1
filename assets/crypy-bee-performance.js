/* CRYPY WEB3.1 — perfis gráficos sincronizados da Colmeia */
(function () {
  "use strict";
  if (window.__CRYPY_BEE_PERFORMANCE_PANEL_V1__) return;
  window.__CRYPY_BEE_PERFORMANCE_PANEL_V1__ = true;
  var KEY = "crypy-bee-performance";
  var MODES = [
    { id: "MINIMO", title: "MÍNIMO", desc: "Máxima performance · efeitos reduzidos" },
    { id: "MEDIO", title: "MÉDIO", desc: "Efeitos moderados · processamento equilibrado" },
    { id: "ALTO", title: "ALTO", desc: "RGB completo · efeitos visuais ativos" },
    { id: "NVIDIA TOP", title: "NVIDIA TOP", desc: "Efeitos gráficos máximos" }
  ];
  var mode = "MINIMO";
  try { mode = localStorage.getItem(KEY) || "MINIMO"; } catch (_) {}
  if (!MODES.some(function (m) { return m.id === mode; })) mode = "MINIMO";
  var panel, trigger, status;
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function announce(next) {
    mode = next;
    try { localStorage.setItem(KEY, mode); } catch (_) {}
    window.dispatchEvent(new CustomEvent("crypy:bee-performance-change", { detail: { mode: mode } }));
    var frame = document.getElementById("crypy-portal-frame");
    try {
      if (frame && frame.contentWindow) {
        frame.contentWindow.dispatchEvent(new frame.contentWindow.CustomEvent("crypy:bee-performance-change", { detail: { mode: mode } }));
      }
    } catch (_) {}
    render();
    if (status) status.textContent = "PERFIL APLICADO NESTE NAVEGADOR: " + mode;
  }
  function render() {
    if (!panel) return;
    panel.querySelectorAll("[data-bee-mode]").forEach(function (b) {
      var active = b.getAttribute("data-bee-mode") === mode;
      b.setAttribute("aria-pressed", String(active));
      b.classList.toggle("active", active);
      b.style.borderColor = active ? "#00ff41" : "#315d3b";
      b.style.background = active ? "#12301b" : "#0b1b10";
      b.style.boxShadow = active ? "inset 0 0 18px #00ff4120" : "none";
    });
  }
  function mount() {
    var shell = document.getElementById("crypy-portal");
    var head = document.getElementById("crypy-portal-head");
    if (!shell || !head || document.getElementById("crypy-bee-performance-trigger")) return;
    trigger = el("button", { id: "crypy-bee-performance-trigger", type: "button", "aria-expanded": "false" }, "⚙ DESEMPENHO");
    trigger.style.cssText = "border:1px solid #00ff41;border-radius:9px;background:#0b1a10;color:#caffd2;padding:8px 11px;font:700 11px Oxanium,system-ui;cursor:pointer";
    panel = el("section", { id: "crypy-bee-performance-panel", "aria-label": "Configuração gráfica das abelhas" });
    panel.style.cssText = "position:absolute;z-index:20;right:14px;top:62px;width:min(360px,calc(100vw - 24px));padding:16px;border:1px solid #00ff4170;border-radius:16px;background:rgba(7,15,10,.96);color:#eaffed;box-shadow:0 18px 55px #000b;backdrop-filter:blur(18px);display:none;font:12px Oxanium,system-ui";
    var title = el("strong", {}, "COLMEIA · DESEMPENHO");
    title.style.cssText = "display:block;color:#00ff41;letter-spacing:.08em;margin-bottom:5px";
    var subtitle = el("p", {}, "Escolha um perfil gráfico para o enxame.");
    subtitle.style.cssText = "margin:0 0 12px;color:#a9c8ae;font-size:10px;line-height:1.5";
    var choices = el("div", {});
    choices.style.cssText = "display:grid;gap:7px";
    MODES.forEach(function (m) {
      var b = el("button", { type: "button", "data-bee-mode": m.id, "aria-pressed": String(m.id === mode) });
      b.style.cssText = "display:grid;gap:4px;text-align:left;padding:10px;border:1px solid #315d3b;border-radius:10px;background:#0b1b10;color:#eaffed;cursor:pointer";
      b.append(el("strong", {}, m.title), el("span", {}, m.desc));
      b.addEventListener("click", function () { announce(m.id); });
      choices.appendChild(b);
    });
    status = el("p", {}, "PERFIL SALVO: " + mode);
    status.style.cssText = "margin:12px 0 0;color:#9cff9c;font-size:10px";
    panel.append(title, subtitle, choices, status);
    shell.appendChild(panel);
    head.insertBefore(trigger, head.querySelector("#crypy-portal-close") || null);
    trigger.addEventListener("click", function () {
      var open = panel.style.display === "block";
      panel.style.display = open ? "none" : "block";
      trigger.setAttribute("aria-expanded", String(!open));
    });
    render();
  }
  var observer = new MutationObserver(mount);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
  window.addEventListener("storage", function (e) { if (e.key === KEY && e.newValue) { mode = e.newValue; render(); } });
  window.CRYPY_BEE_PERFORMANCE = { getMode: function () { return mode; }, setMode: announce };
})();
