/* CRYPY NFT HIVE NAV — menu unificado para as páginas existentes da colmeia NFT.
   Escopo: somente navegação; não altera conteúdo, coleções, imagens ou metadados. */
(function () {
  "use strict";
  if (window.__CRYPY_NFT_HIVE_NAV__) return;
  window.__CRYPY_NFT_HIVE_NAV__ = true;

  var marker = "/NFT-COLLECTION/";
  var path = window.location.pathname;
  var at = path.indexOf(marker);
  if (at < 0) return;
  var rootPath = path.slice(0, at) + marker;
  var rootUrl = window.location.origin + rootPath;

  // Destinos verificados na árvore do HEAD (auditoria total de links 2026-12-05).
  // Removidos sem equivalente no repo: hd-baby-ia.html, hd-memory.html,
  // memory-boost/hd-baby-ia.html, memory-boost/hd-memory.html.
  var pages = [
    ["Galeria NFT", "nft-hub.html", "Entrada visual da coleção"],
    ["Coleção CRYPY NFT", "NFT-CRYPY-DARKNESS/collection-crypy-nft.html", "Portal principal da coleção"],
    ["NFT Exhibition", "NFT-CRYPY-COIN-GENESIS/crypy-nft-edition.html", "Exposição e edição NFT"],
    ["Edição da Coleção", "NFT-CRYPY-DARKNESS/nft-colection-edition.html", "Painel de edições"],
    ["NFT Genesis", "NFT-CRYPY-COIN-GENESIS/genesis-colection.html", "Peça Genesis"],
    ["NFT Darkness", "NFT-CRYPY-DARKNESS/nft-crypy-darkness.html", "Coleção Darkness"],
    ["Memory Boost · Agente", "memory-boost/baby-ia-agente.html", "Agente BABY"],
    ["Memory Boost · Conectado", "memory-boost/baby-ia-conectado.html", "BABY conectado"],
    ["Memory Boost · Health", "memory-boost/health.html", "Painel Health"],
    ["Memory Boost · Plugins", "memory-boost/pluguin.html", "Central de plugins"],
    ["Memory Boost · Tutorial", "memory-boost/pluguins-tuto.html", "Tutorial de plugins"],
    ["Atalho · CRYPY Home", "../index.html", "Voltar à página inicial"]
  ];

  // Mapa legado repostado para os destinos reais (auditoria total de links 2026-12-05).
  // Removido sem equivalente: hd_oculto_baby_v13.html (apontava para hd-baby-ia.html, inexistente).
  var legacy = {
    "CRYPY-INDEX-FINAL.html": "../index.html",
    "nft-5-paginas.html": "NFT-CRYPY-DARKNESS/collection-crypy-nft.html",
    "nft-esquadrao.html": "../ESQUADRÃO-DAS-CORES/hq-collection/esquadrao-das-cores.html",
    "nft-exhibition.html": "NFT-CRYPY-COIN-GENESIS/crypy-nft-edition.html",
    "crypy-infinit-completo.html": "../CRYPY-INFINYT/CRYPY INFINIT O INÍCIO.html",
    "web3.html": "../CRYPY-ACADEMY/academia.html",
    "nft-exhibition-overview.html": "NFT-CRYPY-DARKNESS/collection-crypy-nft.html",
    "universo.html": "../CRYPY-INFINYT/CRYPY INFINIT O INÍCIO.html",
    "quarteto.html": "../ESQUADRÃO-DAS-CORES/hq-collection/esquadrao-das-cores.html",
    "crypy-news.html": "../CRYPY-NEWS/portal-crypy-news.html",
    "museu-digital.html": "../MUSEU-DIGITAL/museu-digital-live.html",
    "documentacao.html": "../CRYPY-COIN/white-paper.html",
    "contato.html": "../CONTATO/CONTATO.html",
    "nft-modulo-oficial.html": "NFT-CRYPY-COIN-GENESIS/crypy-nft-edition.html",
    "nft-crypy-colecao-completa.html": "NFT-CRYPY-DARKNESS/collection-crypy-nft.html",
    "CRYPYPASTA_NFT_EXHIBITION_COMPLEMENT.html": "NFT-CRYPY-COIN-GENESIS/crypy-nft-edition.html",
    "crypypasta-darkness.html": "NFT-CRYPY-DARKNESS/crypypasta-darkness.html",
    "baby-consulta.html": "../CRYPY-13-CHATBOOTS/chat-global.html",
    "baby.html": "../BABY-IA/centro.html",
    "biografia.html": "../BIOGRAFIA/BIOGRAFIA.html",
    "explorar.html": "nft-hub.html",
    "qualidade.html": "../CRYPY-ACADEMY/cursos.html",
    "seguranca.html": "../CRYPY-ACADEMY/cursos.html",
    "topo.html": "../index.html#topo",
    "crypy-infinit.html": "../CRYPY-INFINYT/CRYPY INFINIT O INÍCIO.html",
    "BABY-IA-Fortaleza-Digital.html": "../BABY-IA/centro.html",
    "index.html": "../index.html",
    "nft-genesis.html": "NFT-CRYPY-COIN-GENESIS/genesis-colection.html"
  };

  function normalizeLegacyLinks() {
    document.querySelectorAll("a[href],iframe[src]").forEach(function (a) {
      var attr = a.tagName.toLowerCase() === "iframe" ? "src" : "href";
      var raw = (a.getAttribute(attr) || "").trim();
      if (!raw || /^(#|https?:|mailto:|tel:|data:|javascript:|blob:)/i.test(raw)) return;
      var file = raw.split(/[?#]/)[0].split("/").pop();
      if (legacy[file]) a.setAttribute(attr, new URL(legacy[file], rootUrl).href);
    });
  }

  function mount() {
    if (!document.body || document.getElementById("crypy-nft-hive-nav")) return;
    normalizeLegacyLinks();

    var style = document.createElement("style");
    style.textContent =
      "#crypy-nft-hive-nav{position:fixed;z-index:2147483000;top:12px;right:12px;font:13px/1.4 system-ui,sans-serif;color:#eafff3}" +
      "#crypy-nft-hive-nav *{box-sizing:border-box}" +
      "#crypy-nft-hive-toggle{border:1px solid #00ff88;border-radius:999px;background:#03130a;color:#00ff88;padding:11px 15px;font-weight:900;letter-spacing:.04em;cursor:pointer;box-shadow:0 0 18px #00ff8833}" +
      "#crypy-nft-hive-panel{display:none;position:fixed;top:62px;right:12px;width:min(390px,calc(100vw - 24px));max-height:calc(100dvh - 76px);overflow:auto;background:#030a05;border:1px solid #00ff88;border-radius:15px;box-shadow:0 18px 55px #000c;padding:12px}" +
      "#crypy-nft-hive-panel[data-open=true]{display:block}" +
      "#crypy-nft-hive-panel h2{margin:2px 4px 5px;color:#00ff88;font-size:14px;letter-spacing:.08em}" +
      "#crypy-nft-hive-panel p{margin:0 4px 10px;color:#a8cbb5;font-size:11px}" +
      "#crypy-nft-hive-links{display:grid;grid-template-columns:1fr 1fr;gap:6px}" +
      "#crypy-nft-hive-links a{display:block;min-width:0;padding:9px 10px;border:1px solid #17462b;border-radius:9px;color:#eafff3;text-decoration:none;background:#07170e}" +
      "#crypy-nft-hive-links a:hover,#crypy-nft-hive-links a[aria-current=page]{border-color:#00ff88;background:#0b2415}" +
      "#crypy-nft-hive-links strong{display:block;font-size:12px}" +
      "#crypy-nft-hive-links small{display:block;color:#9bbda8;font-size:10px;margin-top:2px}" +
      "@media(max-width:520px){#crypy-nft-hive-nav{top:8px;right:8px}#crypy-nft-hive-panel{top:55px;left:8px;right:8px;width:auto;max-height:calc(100dvh - 65px)}#crypy-nft-hive-links{grid-template-columns:1fr}}" +
      "@media(prefers-reduced-motion:reduce){#crypy-nft-hive-nav *{scroll-behavior:auto!important;transition:none!important}}";
    document.head.appendChild(style);

    var wrap = document.createElement("div");
    wrap.id = "crypy-nft-hive-nav";
    var toggle = document.createElement("button");
    toggle.id = "crypy-nft-hive-toggle";
    toggle.type = "button";
    toggle.textContent = "✦ MENU DA COLMEIA NFT";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "crypy-nft-hive-panel");
    var panel = document.createElement("section");
    panel.id = "crypy-nft-hive-panel";
    panel.setAttribute("data-open", "false");
    panel.setAttribute("aria-label", "Todas as páginas da colmeia NFT");
    var title = document.createElement("h2");
    title.textContent = "CRYPY · COLMEIA NFT";
    var subtitle = document.createElement("p");
    subtitle.textContent = pages.length + " destinos existentes · navegação unificada";
    var links = document.createElement("div");
    links.id = "crypy-nft-hive-links";
    pages.forEach(function (item) {
      var a = document.createElement("a");
      a.href = new URL(item[1], rootUrl).href;
      if (new URL(a.href).pathname === path) a.setAttribute("aria-current", "page");
      var strong = document.createElement("strong");
      strong.textContent = item[0];
      var small = document.createElement("small");
      small.textContent = item[2];
      a.appendChild(strong);
      a.appendChild(small);
      links.appendChild(a);
    });
    panel.appendChild(title);
    panel.appendChild(subtitle);
    panel.appendChild(links);
    wrap.appendChild(toggle);
    wrap.appendChild(panel);
    document.body.appendChild(wrap);

    function setOpen(open) {
      panel.setAttribute("data-open", String(open));
      toggle.setAttribute("aria-expanded", String(open));
    }
    toggle.addEventListener("click", function () {
      setOpen(panel.getAttribute("data-open") !== "true");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });
    document.addEventListener("click", function (event) {
      if (!wrap.contains(event.target)) setOpen(false);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
  var observer = new MutationObserver(function () { normalizeLegacyLinks(); });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();