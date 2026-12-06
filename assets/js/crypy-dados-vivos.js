/* CRYPY — DATA HUB · Núcleo Central de Dados Vivos (WEB3.1)
 *
 * Arquitetura (NEXUS, 2026-12-05): FONTES EXTERNAS (CoinGecko — preços ao vivo;
 * CRYPY NEWS — notícias diárias) → DATA HUB (Consulta · Atualização · Cache ·
 * Validação · Histórico) → TODAS AS PÁGINAS DA COLMEIA (HOME · CRYPY NEWS ·
 * CRYPY COIN · Agentes · Gráficos · Painéis).
 *
 * Regra fundamental: sincronizar arquivos NÃO é sincronizar informações.
 * A árvore do GitHub sincroniza a estrutura de arquivos; este módulo sincroniza
 * os dados (preços, data/hora, notícias) com fontes atuais, em intervalos
 * definidos, e informa quando a conexão falhar.
 *
 * Fontes:
 *   - Preços (primária): CoinGecko Public API, sem chave (BTC, ETH, USDT, BNB,
 *     ICP, SHIB, SOL — USD + BRL + variação 24h). Consulta a cada 60 s.
 *   - Preços (reserva): Binance Public API, sem chave (BTC, ETH, BNB, SOL, ICP,
 *     SHIB — USD; BRL pela última taxa USD/BRL em cache). Só entra quando a
 *     CoinGecko falha. É o mesmo endpoint do ticker do index6.
 *   - Notícias: assets/data/crypy-news-diario.json — quadro diário do CRYPY NEWS,
 *     mantido pelo cron das 00:00. Verificado a cada 15 min.
 *   - Data/hora única: America/Sao_Paulo (Brasília) + UTC. Todos os módulos
 *     devem usar CRYPY_DADOS.hoje() / hojeData() em vez de new Date() solto.
 *
 * Cache e frequência (para não sobrecarregar as APIs): preços em localStorage
 * (TTL 60 s, servido enquanto a nova consulta roda); notícias em localStorage
 * (TTL 24 h); histórico com os últimos 48 preços confirmados; backoff
 * exponencial até 5 min quando a API falha.
 *
 * Estados visíveis: AO VIVO · CACHE · OFFLINE · SEM CONEXÃO — sempre com o
 * horário da última atualização. Dado sem horário é dado sem confiança.
 *
 * Uso: window.CRYPY_DADOS.getPrices() / getNews() / hoje() / hojeData() /
 *   precoBRL("BTC") / precoUSD("BTC") / variacao("BTC") / status() / on(fn).
 * Evento: "crypy:dados-vivos" (detail: {prices, news, status, source}).
 * O módulo também adota o evento "crypy:market-updated" do
 * assets/js/crypy-live-market.js quando ele já estiver na página, para não
 * consultar a CoinGecko duas vezes.
 */
(function () {
  "use strict";
  if (window.CRYPY_DADOS) return;
  window.__CRYPY_DADOS_VIVOS__ = true;

  var VERSION = "1.0.0";
  var TZ = "America/Sao_Paulo";
  var COINS = [
    { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
    { id: "ethereum", symbol: "ETH", name: "Ethereum" },
    { id: "tether", symbol: "USDT", name: "Tether" },
    { id: "binancecoin", symbol: "BNB", name: "BNB" },
    { id: "internet-computer", symbol: "ICP", name: "Internet Computer" },
    { id: "shiba-inu", symbol: "SHIB", name: "Shiba Inu" },
    { id: "solana", symbol: "SOL", name: "Solana" }
  ];
  var BINANCE_PAIRS = { BTC: "BTCUSDT", ETH: "ETHUSDT", BNB: "BNBUSDT", SOL: "SOLUSDT", ICP: "ICPUSDT", SHIB: "SHIBUSDT" };
  var COINGECKO_URL = "https://api.coingecko.com/api/v3/simple/price?ids=" +
    COINS.map(function (c) { return c.id; }).join(",") +
    "&vs_currencies=usd%2Cbrl&include_24hr_change=true&include_last_updated_at=true";
  var BINANCE_URL = "https://api.binance.com/api/v3/ticker/24hr?symbols=" +
    encodeURIComponent(JSON.stringify(Object.keys(BINANCE_PAIRS).map(function (s) { return BINANCE_PAIRS[s]; })));
  var CACHE_PRICES = "crypy.dados-vivos.v1";
  var CACHE_NEWS = "crypy.dados-vivos.news.v1";
  var CACHE_HIST = "crypy.dados-vivos.hist.v1";
  var REFRESH_PRICES_MS = 60000;
  var REFRESH_NEWS_MS = 900000;
  var FETCH_TIMEOUT_MS = 12000;
  var MAX_BACKOFF_MS = 300000;
  var HIST_MAX = 48;

  /* Valores congelados hoje no bundle da HOME (index.html, array LU) — usados
   * SÓ como último recurso, quando não há cache nem conexão. O selo mostra
   * "valor do arquivo" nesse caso; nunca são apresentados como cotação viva. */
  var FROZEN = {
    BTC: { p: "R$ 512.480,00", v: "+2,41%" },
    ETH: { p: "R$ 18.920,00", v: "+1,86%" },
    USDT: { p: "R$ 5,42", v: "+0,02%" },
    BNB: { p: "R$ 3.640,00", v: "-0,64%" },
    ICP: { p: "R$ 58,90", v: "+3,12%" },
    SHIB: { p: "R$ 0,000124", v: "-1,08%" }
  };
  var FROZEN_NEWS = [
    "BABY lê o mercado antes do café",
    "O ouro digital encontra a colmeia",
    "CRYPY observa, não corre",
    "Às 00:00, um novo ciclo começa"
  ];

  var state = {
    prices: null, pricesSource: null, pricesUpdatedAt: 0,
    pricesState: "carregando", // ao-vivo | cache | offline | erro | carregando
    news: null, newsUpdatedAt: 0, newsState: "carregando",
    usdBrl: null, retryMs: REFRESH_PRICES_MS,
    priceTimer: null, newsTimer: null, clockTimer: null,
    listeners: [], overlayDone: false, newsBarDone: false
  };

  function siteRoot() {
    try {
      var scripts = document.getElementsByTagName("script");
      for (var i = 0; i < scripts.length; i++) {
        var src = scripts[i].src || "";
        var at = src.indexOf("assets/js/crypy-dados-vivos.js");
        if (at >= 0) return src.slice(0, at);
      }
      if (document.currentScript && document.currentScript.src) {
        var s = document.currentScript.src;
        var j = s.indexOf("assets/js/crypy-dados-vivos.js");
        if (j >= 0) return s.slice(0, j);
      }
    } catch (e) {}
    return "";
  }
  var ROOT = siteRoot();
  var NEWS_URL = ROOT + "assets/data/crypy-news-diario.json";

  function load(key) {
    try { return JSON.parse(window.localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }
  function save(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function fmtBRL(v) {
    if (typeof v !== "number" || !isFinite(v)) return "—";
    try { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumSignificantDigits: 6 }).format(v); }
    catch (e) { return "R$ " + String(v); }
  }
  function fmtUSD(v) {
    if (typeof v !== "number" || !isFinite(v)) return "—";
    try { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumSignificantDigits: 6 }).format(v); }
    catch (e) { return "$" + String(v); }
  }
  function fmtPct(v) {
    if (typeof v !== "number" || !isFinite(v)) return "—";
    return (v > 0 ? "+" : "") + v.toFixed(2).replace(".", ",") + "%";
  }
  function fmtHora(ts) {
    if (!ts) return "—";
    try { return new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date(ts)); }
    catch (e) { return "—"; }
  }
  function fmtData(ts) {
    if (!ts) return "—";
    try { return new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(ts)); }
    catch (e) { return "—"; }
  }

  /* Referência única de data/hora da Colmeia. */
  function hoje() {
    var now = new Date();
    var br = "", utc = "", dataBr = "";
    try {
      br = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
      utc = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
      dataBr = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(now);
    } catch (e) {}
    return { now: now, br: br, utc: utc, dataBr: dataBr, tz: TZ };
  }
  /* Date da "hoje em Brasília" (meia-noite local) — para calendários. */
  function hojeData() {
    try {
      var parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-");
      return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    } catch (e) { return new Date(); }
  }

  function tickClock() {
    var h = hoje();
    var brs = document.querySelectorAll("[data-crypy-relogio-br]");
    for (var i = 0; i < brs.length; i++) brs[i].textContent = h.br;
    var utcs = document.querySelectorAll("[data-crypy-relogio-utc]");
    for (var j = 0; j < utcs.length; j++) utcs[j].textContent = h.utc;
    var datas = document.querySelectorAll("[data-crypy-data-hoje]");
    for (var k = 0; k < datas.length; k++) datas[k].textContent = h.dataBr;
  }

  function fetchJSON(url) {
    var controller = (typeof window.AbortController === "function") ? new AbortController() : null;
    var timer = null;
    if (controller) timer = window.setTimeout(function () { try { controller.abort(); } catch (e) {} }, FETCH_TIMEOUT_MS);
    return window.fetch(url, { method: "GET", cache: "no-store", headers: { accept: "application/json" }, signal: controller ? controller.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .finally(function () { if (timer) window.clearTimeout(timer); });
  }

  function normalizeCoinGecko(payload) {
    var out = {};
    COINS.forEach(function (coin) {
      var q = payload[coin.id];
      if (!q || typeof q.usd !== "number" || typeof q.brl !== "number") throw new Error("Cotação incompleta: " + coin.symbol);
      out[coin.symbol] = { usd: q.usd, brl: q.brl, change: (typeof q.usd_24h_change === "number" ? q.usd_24h_change : null), updatedAt: (q.last_updated_at || 0) * 1000 };
    });
    return out;
  }
  function normalizeBinance(rows) {
    var out = {};
    var bySym = {};
    rows.forEach(function (row) { bySym[row.symbol] = row; });
    Object.keys(BINANCE_PAIRS).forEach(function (sym) {
      var row = bySym[BINANCE_PAIRS[sym]];
      if (!row || isNaN(Number(row.lastPrice))) throw new Error("Binance incompleta: " + sym);
      var usd = Number(row.lastPrice);
      out[sym] = { usd: usd, brl: (state.usdBrl ? usd * state.usdBrl : null), change: (isNaN(Number(row.priceChangePercent)) ? null : Number(row.priceChangePercent)), updatedAt: Date.now() };
    });
    out.USDT = { usd: 1, brl: state.usdBrl, change: 0, updatedAt: Date.now() };
    return out;
  }

  function pushHistory(prices) {
    try {
      var hist = load(CACHE_HIST) || [];
      var snap = { ts: Date.now() };
      Object.keys(prices).forEach(function (s) { snap[s] = prices[s].usd; });
      if (hist.length && Date.now() - hist[hist.length - 1].ts < 600000) { hist[hist.length - 1] = snap; }
      else hist.push(snap);
      while (hist.length > HIST_MAX) hist.shift();
      save(CACHE_HIST, hist);
    } catch (e) {}
  }

  function setPrices(prices, source, st) {
    state.prices = prices;
    state.pricesSource = source;
    state.pricesUpdatedAt = Date.now();
    state.pricesState = st;
    var btc = prices.BTC;
    if (btc && typeof btc.usd === "number" && typeof btc.brl === "number" && btc.brl > 0) state.usdBrl = btc.brl / btc.usd;
    save(CACHE_PRICES, { savedAt: Date.now(), data: prices, source: source });
    pushHistory(prices);
    render();
    emit();
  }
  function schedulePrices(delay) {
    if (state.priceTimer) window.clearTimeout(state.priceTimer);
    state.priceTimer = window.setTimeout(function () { fetchPrices(false); }, delay);
  }
  function scheduleNews(delay) {
    if (state.newsTimer) window.clearTimeout(state.newsTimer);
    state.newsTimer = window.setTimeout(function () { fetchNews(); }, delay);
  }

  function fetchPrices(manual) {
    if (state.priceTimer) window.clearTimeout(state.priceTimer);
    if (window.navigator && window.navigator.onLine === false) {
      state.pricesState = "offline";
      renderCachePrices();
      render();
      schedulePrices(state.retryMs);
      return;
    }
    fetchJSON(COINGECKO_URL).then(function (payload) {
      var prices = normalizeCoinGecko(payload);
      state.retryMs = REFRESH_PRICES_MS;
      setPrices(prices, "coingecko", "ao-vivo");
      schedulePrices(REFRESH_PRICES_MS);
    }).catch(function () {
      fetchJSON(BINANCE_URL).then(function (rows) {
        var prices = normalizeBinance(rows);
        state.retryMs = REFRESH_PRICES_MS;
        setPrices(prices, "binance", "ao-vivo");
        schedulePrices(REFRESH_PRICES_MS);
      }).catch(function (err) {
        renderCachePrices();
        state.pricesState = state.prices ? "cache" : "erro";
        state.retryMs = Math.min(MAX_BACKOFF_MS, Math.max(REFRESH_PRICES_MS, state.retryMs * 2));
        render();
        schedulePrices(state.retryMs);
        if (window.console && console.warn) console.warn("[CRYPY dados-vivos] preços indisponíveis:", err);
      });
    });
  }
  function renderCachePrices() {
    var saved = load(CACHE_PRICES);
    if (saved && saved.data) {
      state.prices = saved.data;
      state.pricesSource = saved.source || "cache";
      state.pricesUpdatedAt = saved.savedAt || 0;
    }
  }
  function fetchNews() {
    fetchJSON(NEWS_URL).then(function (board) {
      if (!board || !Array.isArray(board.itens) || !board.itens.length) throw new Error("Quadro inválido");
      board.itens.forEach(function (it) { if (typeof it.t !== "string" || typeof it.d !== "string") throw new Error("Item inválido"); });
      state.news = board;
      state.newsUpdatedAt = Date.now();
      state.newsState = "ao-vivo";
      save(CACHE_NEWS, { fetchedAt: Date.now(), board: board });
      render();
      emit();
      scheduleNews(REFRESH_NEWS_MS);
    }).catch(function (err) {
      var saved = load(CACHE_NEWS);
      if (saved && saved.board) {
        state.news = saved.board;
        state.newsUpdatedAt = saved.fetchedAt || 0;
        state.newsState = "cache";
      } else {
        state.newsState = "erro";
      }
      render();
      scheduleNews(REFRESH_NEWS_MS);
      if (window.console && console.warn) console.warn("[CRYPY dados-vivos] notícias indisponíveis:", err);
    });
  }

  /* Adota a cotação do crypy-live-market.js quando ele já está na página,
   * para não consultar a CoinGecko duas vezes. */
  function adoptLiveMarket(payload) {
    try {
      var prices = normalizeCoinGecko(payload);
      state.retryMs = REFRESH_PRICES_MS;
      setPrices(prices, "coingecko · crypy-live-market", "ao-vivo");
      schedulePrices(REFRESH_PRICES_MS);
    } catch (e) {}
  }
  try { window.addEventListener("crypy:market-updated", function (ev) { if (ev && ev.detail) adoptLiveMarket(ev.detail); }); } catch (e) {}

  function statusLabel() {
    var h = fmtHora(state.pricesUpdatedAt);
    switch (state.pricesState) {
      case "ao-vivo": return "● AO VIVO · " + (state.pricesSource || "api").toUpperCase() + " · atualizado " + h;
      case "cache": return "◷ CACHE · última cotação " + h + " · tentando novamente";
      case "offline": return "○ OFFLINE · última cotação preservada " + h;
      case "erro": return "⚠ SEM CONEXÃO · valores do arquivo (desatualizados)";
      default: return "○ CARREGANDO DADOS VIVOS…";
    }
  }
  function renderStatus() {
    var label = statusLabel();
    var els = document.querySelectorAll("[data-crypy-dados-status]");
    for (var i = 0; i < els.length; i++) els[i].textContent = label;
    var badge = document.getElementById("crypy-dados-vivos-selo");
    if (badge) badge.textContent = label;
  }

  /* ---- HOME: substitui os preços congelados do bundle (array LU) ---- */
  function isHome() {
    var p = (window.location.pathname || "").toLowerCase();
    return p === "/" || p === "/index.html" || p.endsWith("/index.html") || p === "/web3.1/" || p === "/web3.1/index.html";
  }
  function applyPricesToHome() {
    if (!isHome() || !state.prices) return;
    var root = document.getElementById("root") || document.body;
    var walker = document.createTreeWalker(root, window.NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);
    var changed = 0;
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      if (!text || text.indexOf("R$") < 0) return;
      var next = text;
      Object.keys(FROZEN).forEach(function (sym) {
        var q = state.prices[sym];
        if (!q) return;
        if (next.indexOf(FROZEN[sym].p) >= 0) { next = next.split(FROZEN[sym].p).join(fmtBRL(q.brl)); changed++; }
        if (typeof q.change === "number" && next.indexOf(FROZEN[sym].v) >= 0) { next = next.split(FROZEN[sym].v).join(fmtPct(q.change)); changed++; }
      });
      if (next !== text) {
        node.nodeValue = next;
        try { if (node.parentElement) node.parentElement.setAttribute("data-dados-vivos", "true"); } catch (e) {}
      }
    });
    if (changed > 0) ensureHomeBadge();
  }
  function ensureHomeBadge() {
    if (document.getElementById("crypy-dados-vivos-selo")) return;
    var root = document.getElementById("root") || document.body;
    var badge = document.createElement("div");
    badge.id = "crypy-dados-vivos-selo";
    badge.setAttribute("data-crypy-dados-status", "");
    badge.setAttribute("style", "display:block;margin:10px auto;max-width:640px;text-align:center;font-size:11px;font-weight:700;letter-spacing:.08em;color:#9dc9ac;background:rgba(2,10,5,.85);border:1px solid #16472b;border-radius:999px;padding:8px 14px;");
    badge.textContent = statusLabel();
    var anchor = null;
    try {
      var marked = root.querySelector("[data-dados-vivos]");
      if (marked) {
        var el = marked;
        for (var i = 0; i < 4 && el && el.parentElement; i++) {
          el = el.parentElement;
          if (el && /^(SECTION|ARTICLE|MAIN|DIV)$/.test(el.tagName)) { anchor = el; break; }
        }
      }
    } catch (e) {}
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(badge, anchor.nextSibling);
    else root.appendChild(badge);
  }

  /* ---- HOME: substitui as notícias congeladas (array Vp) pelo quadro do dia ---- */
  function applyNewsToHome() {
    if (!isHome() || !state.news || !Array.isArray(state.news.itens)) return;
    var root = document.getElementById("root") || document.body;
    var items = state.news.itens.slice(0, 4);
    var heads = root.querySelectorAll("h3");
    var replaced = 0;
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i];
      var idx = FROZEN_NEWS.indexOf((h.textContent || "").trim());
      if (idx < 0 || !items[idx]) continue;
      h.textContent = items[idx].t;
      try {
        var desc = h.nextElementSibling;
        if (desc && desc.tagName === "P") desc.textContent = items[idx].d;
        var tag = h.previousElementSibling;
        if (tag && tag.tagName === "P") tag.textContent = items[idx].tag || "";
      } catch (e) {}
      replaced++;
    }
    if (replaced > 0) {
      var walk = document.createTreeWalker(root, window.NodeFilter.SHOW_TEXT, null);
      var node;
      while ((node = walk.nextNode())) {
        if (node.nodeValue && node.nodeValue.indexOf("Próxima absorção: 00:00") >= 0) {
          node.nodeValue = node.nodeValue.split("Próxima absorção: 00:00").join("Quadro do dia " + fmtData(Date.parse(state.news.geradoEm || "") || Date.now()));
        }
      }
    }
  }

  /* ---- Páginas CRYPY NEWS: faixa slim com o quadro do dia ---- */
  function injectNewsBar() {
    if (state.newsBarDone) return;
    var p = (window.location.pathname || "").toLowerCase();
    if (p.indexOf("crypy-news-market") < 0) return;
    if (!state.news || !Array.isArray(state.news.itens) || !state.news.itens.length) return;
    state.newsBarDone = true;
    var bar = document.createElement("div");
    bar.id = "crypy-dados-vivos-quadro";
    bar.setAttribute("style", "display:block;margin:0;padding:10px 16px;background:#062012;color:#eafff2;border-bottom:1px solid #00ff88;font-size:13px;line-height:1.5;text-align:center;");
    var first = state.news.itens[0];
    var date = "";
    try { date = fmtData(Date.parse(state.news.geradoEm || "") || Date.now()); } catch (e) {}
    bar.textContent = "📰 QUADRO DO DIA · CRYPY NEWS · " + date + " — " + first.t + " · " + first.d;
    if (document.body) document.body.insertBefore(bar, document.body.firstChild);
  }

  function render() {
    renderStatus();
    tickClock();
    try { applyPricesToHome(); } catch (e) {}
    try { applyNewsToHome(); } catch (e) {}
    try { injectNewsBar(); } catch (e) {}
  }
  function emit() {
    try {
      window.dispatchEvent(new window.CustomEvent("crypy:dados-vivos", { detail: { prices: state.prices, news: state.news, status: state.pricesState, source: state.pricesSource } }));
    } catch (e) {}
    state.listeners.forEach(function (fn) { try { fn({ prices: state.prices, news: state.news, status: state.pricesState, source: state.pricesSource }); } catch (e) {} });
  }

  /* Observa o React da HOME recriar o DOM (troca de aba) e reaplica os vivos. */
  var observer = null;
  function startObserver() {
    try {
      if (!window.MutationObserver) return;
      var root = document.getElementById("root") || document.body;
      var pending = false;
      observer = new MutationObserver(function () {
        if (pending) return;
        pending = true;
        window.setTimeout(function () { pending = false; try { applyPricesToHome(); applyNewsToHome(); } catch (e) {} }, 400);
      });
      observer.observe(root, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
  }

  function boot() {
    renderCachePrices();
    var savedNews = load(CACHE_NEWS);
    if (savedNews && savedNews.board) { state.news = savedNews.board; state.newsUpdatedAt = savedNews.fetchedAt || 0; state.newsState = "cache"; }
    render();
    startObserver();
    tickClock();
    state.clockTimer = window.setInterval(tickClock, 1000);
    fetchPrices(false);
    fetchNews();
  }

  window.CRYPY_DADOS = {
    version: VERSION,
    coins: COINS.map(function (c) { return c.symbol; }),
    getPrices: function () { return state.prices; },
    getNews: function () { return state.news; },
    hoje: hoje,
    hojeData: hojeData,
    precoBRL: function (sym) { var q = state.prices && state.prices[sym]; return q ? q.brl : null; },
    precoUSD: function (sym) { var q = state.prices && state.prices[sym]; return q ? q.usd : null; },
    variacao: function (sym) { var q = state.prices && state.prices[sym]; return q ? q.change : null; },
    status: function () { return { state: state.pricesState, source: state.pricesSource, updatedAt: state.pricesUpdatedAt, updatedAtBr: fmtHora(state.pricesUpdatedAt), newsState: state.newsState, label: statusLabel() }; },
    on: function (fn) { if (typeof fn === "function") state.listeners.push(fn); },
    atualizar: function () { fetchPrices(true); fetchNews(); }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
