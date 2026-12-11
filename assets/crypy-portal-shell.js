/* CRYPY COLMEIA — PORTAL UNICO */
(function () {
  "use strict";
  if (window.__CRYPY_PORTAL_SHELL_V1__ || window.self !== window.top) return;
  window.__CRYPY_PORTAL_SHELL_V1__ = true;

  var MANIFEST = "/web3.1/assets/data/crypy-menu-superior-13-html.json";
  var style = document.createElement("style");
  style.id = "crypy-portal-shell-style-v1";
  style.textContent = [
    "#crypy-portal-launch{position:fixed;right:16px;top:14px;z-index:2147483000;border:1px solid #00ff41;border-radius:10px;background:#061108;color:#00ff41;padding:11px 16px;font:800 12px Oxanium,system-ui,sans-serif;letter-spacing:.12em;box-shadow:0 0 18px #00ff4140;cursor:pointer}",
    "#crypy-portal{position:fixed;inset:0;z-index:2147483001;display:none;background:#030603;color:#eaffed;font:14px Oxanium,system-ui,sans-serif}",
    "#crypy-portal.open{display:flex;flex-direction:column}",
    "#crypy-portal *{box-sizing:border-box}",
    "#crypy-portal-head{height:58px;flex:0 0 58px;display:flex;align-items:center;gap:12px;padding:8px 14px;border-bottom:1px solid #00ff4155;background:#050b06}",
    "#crypy-portal-brand{font-weight:900;letter-spacing:.12em;color:#00ff41;white-space:nowrap}",
    "#crypy-portal-status{font-size:10px;color:#8fb99a;margin-right:auto}",
    ".crypy-portal-action{border:1px solid #28783a;border-radius:8px;background:#0b1b0d;color:#dfffe5;padding:8px 12px;font:700 11px Oxanium,system-ui,sans-serif;cursor:pointer}",
    "#crypy-portal-body{min-height:0;flex:1;display:grid;grid-template-columns:290px minmax(0,1fr)}",
    "#crypy-portal-side{overflow:auto;padding:12px;border-right:1px solid #00ff4133;background:#050a06}",
    "#crypy-portal-areas{display:grid;grid-template-columns:1fr 1fr;gap:7px}",
    ".crypy-portal-tile{min-height:72px;border:1px solid #155b2a;border-radius:8px;background:linear-gradient(145deg,#102817,#07130a);color:#baffc7;text-align:left;padding:10px;font:800 10px/1.35 Oxanium,system-ui,sans-serif;cursor:pointer}",
    ".crypy-portal-tile:hover,.crypy-portal-tile.active{border-color:#00ff41;box-shadow:inset 0 0 18px #00ff4118;color:#00ff41}",
    "#crypy-portal-pages{margin-top:12px;display:grid;gap:5px}",
    "#crypy-portal-indexes{margin-top:14px;padding-top:10px;border-top:1px solid #00ff4155}",
    "#crypy-portal-indexes-title{color:#00ff41;font:900 10px Oxanium,system-ui,sans-serif;letter-spacing:.12em;margin:0 0 8px}",
    "#crypy-portal-index-links{display:grid;grid-template-columns:1fr 1fr;gap:5px}",
    ".crypy-portal-index{border:1px solid #28783a;border-radius:6px;background:#07130a;color:#caffd3;padding:8px 5px;font:800 10px Oxanium,system-ui,sans-serif;cursor:pointer}",
    ".crypy-portal-index:hover{border-color:#00ff41;color:#00ff41}",
    ".crypy-portal-page{width:100%;text-align:left;border:1px solid #193d22;border-radius:6px;background:#08120a;color:#d9ffe0;padding:9px;font:600 11px Oxanium,system-ui,sans-serif;cursor:pointer;overflow-wrap:anywhere}",
    ".crypy-portal-page:hover{border-color:#00ff41;color:#00ff41}",
    "#crypy-portal-view{min-width:0;min-height:0;position:relative;background:#000}",
    "#crypy-portal-frame{display:block;width:100%;height:100%;border:0;background:#000}",
    "#crypy-portal-empty{position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;color:#8fb99a;pointer-events:none}",
    "#crypy-portal-empty strong{display:block;color:#00ff41;font-size:clamp(18px,3vw,30px);margin-bottom:8px}",
    "@media(max-width:760px){#crypy-portal-head{height:52px;flex-basis:52px;padding:6px 8px;gap:6px}#crypy-portal-brand{font-size:11px}#crypy-portal-status{display:none}.crypy-portal-action{padding:8px;font-size:10px}#crypy-portal-body{grid-template-columns:118px minmax(0,1fr)}#crypy-portal-side{padding:6px}#crypy-portal-areas{grid-template-columns:1fr;gap:5px}.crypy-portal-tile{min-height:48px;padding:7px;font-size:9px}.crypy-portal-page{font-size:10px;padding:8px}}",
    "@media(max-width:380px){#crypy-portal-body{grid-template-columns:104px minmax(0,1fr)}#crypy-portal-brand{letter-spacing:.04em}.crypy-portal-action{padding:7px 6px}}"
  ].join("");
  (document.head || document.documentElement).appendChild(style);

  var launch = document.createElement("button");
  launch.id = "crypy-portal-launch";
  launch.type = "button";
  launch.textContent = "☷ PORTAL";
  launch.setAttribute("aria-label", "Abrir portal único CRYPY");
  var shell = document.createElement("section");
  shell.id = "crypy-portal";
  shell.setAttribute("aria-label", "Portal único CRYPY Colmeia");
  shell.innerHTML =
    '<header id="crypy-portal-head">' +
      '<div id="crypy-portal-brand">CRYPY · COLMEIA</div>' +
      '<div id="crypy-portal-status">AMBIENTE ÚNICO · NAVEGAÇÃO INTERNA</div>' +
      '<button class="crypy-portal-action" id="crypy-portal-home" type="button">INÍCIO</button>' +
      '<button class="crypy-portal-action" id="crypy-portal-back" type="button">← VOLTAR</button>' +
      '<button class="crypy-portal-action" id="crypy-portal-close" type="button">FECHAR ×</button>' +
    '</header>' +
    '<div id="crypy-portal-body">' +
      '<aside id="crypy-portal-side"><div id="crypy-portal-areas"></div><div id="crypy-portal-pages"></div><section id="crypy-portal-indexes"><div id="crypy-portal-indexes-title">9 INDEX PRINCIPAIS</div><div id="crypy-portal-index-links"></div></section></aside>' +
      '<main id="crypy-portal-view"><div id="crypy-portal-empty"><div><strong>PORTAL ÚNICO</strong>Escolha uma área e abra qualquer módulo HTML aqui, sem criar novas guias.</div></div><iframe id="crypy-portal-frame" title="Conteúdo interno CRYPY" hidden></iframe></main>' +
    '</div>';
  document.body.appendChild(launch);
  document.body.appendChild(shell);

  var frame = document.getElementById("crypy-portal-frame");
  frame.name = "crypy-portal-frame";
  var areas = document.getElementById("crypy-portal-areas");
  var pages = document.getElementById("crypy-portal-pages");
  var indexLinks = document.getElementById("crypy-portal-index-links");
  var empty = document.getElementById("crypy-portal-empty");
  var activeGroup = null;
  var historyStack = [];
  var currentUrl = "";

  function routeFor(path) {
    if (!path) return "/";
    if (/^(https?:)?\/\//i.test(path) || path.charAt(0) === "/") return path;
    return "/web3.1/" + path.split("/").map(encodeURIComponent).join("/");
  }
  function openRoute(path, label, remember) {
    var url = routeFor(path);
    if (remember && currentUrl) historyStack.push(currentUrl);
    currentUrl = url;
    frame.hidden = false;
    empty.style.display = "none";
    frame.src = url;
    document.getElementById("crypy-portal-status").textContent = label || "MÓDULO ABERTO · NAVEGAÇÃO INTERNA";
    if (window.history && window.history.pushState) {
      try { window.history.pushState({ crypyPortal: true, url: url }, "", "#portal"); } catch (e) {}
    }
  }
  function renderPages(group) {
    activeGroup = group;
    pages.replaceChildren();
    (group.pages || []).forEach(function (page) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "crypy-portal-page";
      button.textContent = "▸ " + (page.label || page.path);
      button.title = page.path;
      button.addEventListener("click", function () { openRoute(page.path, page.label, true); });
      pages.appendChild(button);
    });
    Array.prototype.forEach.call(areas.children, function (tile) {
      tile.classList.toggle("active", tile.getAttribute("data-group") === group.id);
    });
  }
  function renderManifest(data) {
    areas.replaceChildren();
    (data.groups || []).forEach(function (group) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "crypy-portal-tile";
      tile.setAttribute("data-group", group.id);
      tile.textContent = group.name + "\n" + (group.count || (group.pages || []).length) + " módulos";
      tile.addEventListener("click", function () { renderPages(group); });
      areas.appendChild(tile);
    });
    var indexPages = (data.groups || []).reduce(function (all, group) { return all.concat(group.pages || []); }, []).filter(function (page) { return /^INDEX(?: PRINCIPAL| ?[2-9])?$/i.test((page.label || "").trim()); });
    indexPages.sort(function (a, b) { var an = /([2-9])$/.exec(a.label || ""); var bn = /([2-9])$/.exec(b.label || ""); return (an ? Number(an[1]) : 1) - (bn ? Number(bn[1]) : 1); });
    indexLinks.replaceChildren();
    indexPages.slice(0, 9).forEach(function (page, i) { var button = document.createElement("button"); button.type = "button"; button.className = "crypy-portal-index"; button.textContent = page.label || ("INDEX " + (i + 1)); button.addEventListener("click", function () { openRoute(page.path, page.label || "INDEX", true); }); indexLinks.appendChild(button); });
    var initial = (data.groups || []).find(function (g) { return /COLMEIA|BABY|INFINYT/i.test(g.name); }) || (data.groups || [])[0];
    if (initial) renderPages(initial);
  }
  function mountFrameGuards() {
    try {
      var doc = frame.contentDocument;
      var win = frame.contentWindow;
      if (!doc || !win || win.location.origin !== window.location.origin) return;
      if (doc.documentElement && doc.documentElement.getAttribute("data-crypy-portal-guard") === "1") return;
      if (doc.documentElement) doc.documentElement.setAttribute("data-crypy-portal-guard", "1");
      doc.addEventListener("click", function (event) {
        var anchor = event.target && event.target.closest ? event.target.closest("a[href]") : null;
        if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        var raw = anchor.getAttribute("href");
        if (!raw || raw.charAt(0) === "#" || /^javascript:/i.test(raw) || anchor.hasAttribute("download")) return;
        var target;
        try { target = new URL(raw, win.location.href); } catch (e) { return; }
        event.preventDefault();
        event.stopImmediatePropagation();
        openRoute(target.href, anchor.textContent.trim(), true);
      }, true);
      doc.addEventListener("submit", function (event) {
        var form = event.target;
        if (!form || !form.action) return;
        try {
          var target = new URL(form.action, win.location.href);
          if (target.origin !== window.location.origin) return;
          form.target = "crypy-portal-frame";
        } catch (e) {}
      }, true);
      try {
        win.open = function (url) {
          if (url) { try { openRoute(new URL(String(url), win.location.href).href, "MÓDULO INTERNO", true); } catch (e) { openRoute(String(url), "MÓDULO INTERNO", true); } }
          return win;
        };
      } catch (e) {}
    } catch (e) {}
  }
  frame.addEventListener("load", mountFrameGuards);
  launch.addEventListener("click", function () { shell.classList.add("open"); });
  document.getElementById("crypy-portal-close").addEventListener("click", function () { shell.classList.remove("open"); });
  document.getElementById("crypy-portal-home").addEventListener("click", function () {
    historyStack = [];
    currentUrl = "";
    frame.removeAttribute("src");
    frame.hidden = true;
    empty.style.display = "grid";
    document.getElementById("crypy-portal-status").textContent = "AMBIENTE ÚNICO · NAVEGAÇÃO INTERNA";
  });
  document.getElementById("crypy-portal-back").addEventListener("click", function () {
    if (historyStack.length) {
      var previous = historyStack.pop();
      currentUrl = previous;
      frame.src = previous;
      frame.hidden = false;
      empty.style.display = "none";
    } else if (frame.contentWindow) {
      try { frame.contentWindow.history.back(); } catch (e) {}
    }
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") shell.classList.remove("open");
  });
  fetch(MANIFEST, { cache: "no-store" })
    .then(function (response) { if (!response.ok) throw new Error("HTTP " + response.status); return response.json(); })
    .then(renderManifest)
    .catch(function (error) {
      areas.textContent = "Menu indisponível: " + error.message;
      window.__CRYPY_PORTAL_ERROR__ = String(error);
    });
  window.__CRYPY_PORTAL_STATUS__ = { mounted: true, version: "1.0", manifest: MANIFEST };
})();