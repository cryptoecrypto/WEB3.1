/* CRYPY MARKET NEWS — BOLHAS CRYPY com dados Binance Spot. */
(function () {
  "use strict";
  if (window.__CRYPY_BUBBLES__) return;
  window.__CRYPY_BUBBLES__ = true;

  // Shared by these two optional widgets, even when either is loaded by itself.
  var market = window.__CRYPY_BINANCE_WIDGETS_V2__ || (window.__CRYPY_BINANCE_WIDGETS_V2__ = (function () {
    var source = "https://data-api.binance.vision/api/v3/ticker/24hr";
    var families = [
      ["BTC", "Bitcoin", "BTCUSDT"], ["ETH", "Ethereum", "ETHUSDT"],
      ["USDT", "Tether", "USDTBRL"], ["BNB", "BNB", "BNBUSDT"],
      ["SHIB", "Shiba Inu", "SHIBUSDT"], ["ICP", "Internet Computer", "ICPUSDT"]
    ];
    var symbols = families.flatMap(function (family) { return family.slice(2); });
    var CACHE = "crypy.binance-spot.widgets.v2";
    var refresh = 60000, freshAge = 95000, maxAge = 86400000;
    var snap = null, pending = null, lastStart = 0, blocked = 0, failure = "";
    function number(value) {
      if (value == null || (typeof value !== "number" && typeof value !== "string") ||
          String(value).trim() === "") return null;
      var n = Number(value);
      return Number.isFinite(n) ? n : null;
    }
    function normalize(payload) {
      if (!Array.isArray(payload)) return {};
      var now = Date.now(), out = {};
      payload.forEach(function (row) {
        if (!row || !symbols.includes(row.symbol)) return;
        var price = number(row.lastPrice), change = number(row.priceChangePercent);
        var at = number(row.closeTime), vol = number(row.quoteVolume);
        if (price > 0 && change !== null && at > now - maxAge && at <= now + 60000) {
          out[row.symbol] = { price: price, change: change, at: at, vol: vol !== null && vol >= 0 ? vol : null };
        }
      });
      return out;
    }
    function sanitize(data) {
      if (!data || typeof data !== "object") return {};
      return normalize(Object.keys(data).filter(function (key) { return data[key]; }).map(function (key) {
        var d = data[key];
        return { symbol: key, lastPrice: d.price, priceChangePercent: d.change, closeTime: d.at, quoteVolume: d.vol };
      }));
    }
    try { snap = sanitize(JSON.parse(localStorage.getItem(CACHE) || "null")); } catch (e) {}
    function state() {
      var rows = sanitize(snap), quotes = Object.values(rows);
      return { rows: rows, old: Boolean(quotes.length && (failure || !lastStart ||
        quotes.some(function (quote) { return Date.now() - quote.at > freshAge; }))), error: failure };
    }
    function get(force) {
      var now = Date.now();
      if (pending) return pending;
      if (navigator.onLine === false) { failure = "SEM CONEXÃO"; return Promise.resolve(state()); }
      if (now < blocked || (lastStart && now - lastStart < (force ? 5000 : refresh - 3000))) return Promise.resolve(state());
      lastStart = now;
      var url = new URL(source);
      url.searchParams.set("symbols", JSON.stringify(symbols));
      var controller = new AbortController();
      var stop = window.setTimeout(function () { controller.abort(); }, 12000);
      pending = Promise.resolve().then(function () {
        return fetch(url, { cache: "no-store", credentials: "omit", signal: controller.signal });
      }).then(function (res) {
        if (res.status === 429 || res.status === 418) {
          var retry = res.headers.get("retry-after");
          var seconds = retry == null ? NaN : Number(retry);
          var delay = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(retry) - Date.now();
          blocked = Date.now() + Math.max(120000, Number.isFinite(delay) ? delay : 0);
          throw new Error("LIMITE DE CONSULTAS DA BINANCE");
        }
        if (!res.ok) throw new Error("BINANCE INDISPONÍVEL");
        return res.json();
      }).then(function (body) {
        var data = normalize(body);
        if (!Object.keys(data).length) throw new Error("SEM COTAÇÕES VÁLIDAS");
        snap = data;
        failure = "";
        try { localStorage.setItem(CACHE, JSON.stringify(snap)); } catch (e) {}
      }).catch(function (error) {
        failure = error.message === "LIMITE DE CONSULTAS DA BINANCE" ? error.message : "BINANCE INDISPONÍVEL";
      }).then(function () {
        window.clearTimeout(stop);
        var result = state();
        pending = null;
        window.dispatchEvent(new CustomEvent("crypy:binance-spot-widgets", { detail: result }));
        return result;
      });
      return pending;
    }
    function unit(symbol) { return symbol.endsWith("USDT") ? "USDT" : symbol.endsWith("BRL") ? "BRL" : "USD"; }
    return { families: families, get: get, state: state, unit: unit, refresh: refresh };
  })());
  var root, statusNode, detailNode, selected, lastView;

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "className") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    if (text != null) n.textContent = text;
    return n;
  }
function money(n, unit) {
  if (typeof n !== "number" || !isFinite(n)) return "—";
  var options = { maximumSignificantDigits: 6 };
  if (unit === "BRL") { options.style = "currency"; options.currency = "BRL"; }
  return new Intl.NumberFormat("pt-BR", options).format(n) + (unit === "BRL" ? "" : " " + unit);
}
  function findMarketBox() {
    var cover = document.querySelector('img[alt*="CRYPY MARKET NEWS" i]');
    if (cover) {
      // Preferir a menor seção que contém os três gráficos antigos.
      var ancestor = cover;
      var best = cover.parentElement || document.body;
      for (var depth = 0; depth < 12 && ancestor.parentElement; depth++) {
        ancestor = ancestor.parentElement;
        var content = (ancestor.textContent || "").replace(/\s+/g, " ").trim();
        if (/\bBTC\b/i.test(content) && /\bETH\b/i.test(content) && /\bUSDT\b/i.test(content)) {
          best = ancestor;
          if (content.length < 18000) break;
        }
      }
      return best;
    }
    var candidates = Array.prototype.slice.call(document.querySelectorAll("body *"));
    var heading = candidates.filter(function (n) {
      var text = (n.textContent || "").replace(/\s+/g, " ").trim();
      return text.length <= 140 && /CRYPY\s*MARKET\s*NEWS/i.test(text);
    }).sort(function (a, b) {
      return (a.textContent || "").length - (b.textContent || "").length;
    })[0];
    if (!heading) return null;
    return heading.closest("section,article,.card,.box,.panel,[class*='card'],[class*='box'],[class*='panel']") || heading.parentElement;
  }
  function mount() {
    if (document.getElementById("crypy-market-bubbles")) return true;
    var host = findMarketBox();
    if (!host) return false;
    root = el("section", { id: "crypy-market-bubbles", "aria-label": "CryptoBubbles CRYPY" });
    var style = el("style");
    style.textContent = [
      "#crypy-market-bubbles{margin:18px 0 8px;padding:14px;border:1px solid #17613a;border-radius:14px;background:linear-gradient(145deg,#06170d,#020805);color:#eafff2;font-family:inherit}",
      "#crypy-market-bubbles *{box-sizing:border-box}",
      "#crypy-market-bubbles .cb-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}",
      "#crypy-market-bubbles .cb-title{font-size:16px;font-weight:900;letter-spacing:.08em;color:#00ff88}",
      "#crypy-market-bubbles .cb-sub{font-size:10px;color:#a4cbb2;margin-top:4px}",
      "#crypy-market-bubbles .cb-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}",
      "#crypy-market-bubbles button,#crypy-market-bubbles a{border:1px solid #17613a;border-radius:8px;padding:8px 10px;background:#071d10;color:#baffd2;font-size:10px;font-weight:800;text-decoration:none;cursor:pointer}",
      "#crypy-market-bubbles button:hover,#crypy-market-bubbles a:hover{border-color:#00ff88;color:#00ff88}",
      "#crypy-market-bubbles .cb-state{font-size:10px;color:#91bca0}",
      "#crypy-market-bubbles .cb-field{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;min-height:230px;padding:14px;border:1px solid #123b23;border-radius:12px;background:radial-gradient(ellipse at center,#0b2414,#020805 75%);overflow:hidden}",
      "#crypy-market-bubbles .cb-bubble{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:2px solid #ffffff20;border-radius:50%;padding:7px;color:#fff;text-align:center;box-shadow:inset 0 0 18px #ffffff18,0 5px 18px #0009;transition:transform .18s,border-color .18s;overflow:hidden;flex:0 0 auto}",
      "#crypy-market-bubbles .cb-bubble:hover,#crypy-market-bubbles .cb-bubble:focus-visible{transform:scale(1.08);border-color:#fff;z-index:2;outline:none}",
      "#crypy-market-bubbles .cb-bubble img{width:30%;height:30%;max-width:38px;max-height:38px;object-fit:contain;filter:drop-shadow(0 2px 4px #0008)}",
      "#crypy-market-bubbles .cb-symbol{font-size:11px;font-weight:950;text-shadow:0 1px 4px #000}",
      "#crypy-market-bubbles .cb-change{font-size:10px;font-weight:850;text-shadow:0 1px 4px #000}",
      "#crypy-market-bubbles .cb-detail{margin-top:10px;padding:12px;border:1px solid #17462b;border-radius:10px;background:#030d07;font-size:12px;line-height:1.7;color:#ccebd6;min-height:48px}",
      "#crypy-market-bubbles .cb-detail strong{color:#00ff88}",
      "#crypy-market-bubbles .cb-legend{display:flex;gap:12px;flex-wrap:wrap;margin-top:9px;color:#8fb49b;font-size:10px}",
      "@media(max-width:600px){#crypy-market-bubbles{padding:10px}#crypy-market-bubbles .cb-field{gap:6px;padding:8px}.cb-bubble{max-width:100%}}"
    ].join("\n");
    var head = el("div", { className: "cb-head" });
    var titleWrap = el("div");
    titleWrap.appendChild(el("div", { className: "cb-title" }, "CRYPTOBUBBLES · BINANCE SPOT"));
    titleWrap.appendChild(el("div", { className: "cb-sub" }, "Tamanho = volume negociado entre pares de mesma moeda · cor = variação 24h"));
    var actions = el("div", { className: "cb-actions" });
    statusNode = el("span", { className: "cb-state", role: "status" }, "Conectando à Binance Spot…");
    var refresh = el("button", { type: "button" }, "ATUALIZAR");
    var original = el("a", { href: "https://cryptobubbles.net/", target: "_blank", rel: "noopener noreferrer" }, "ABRIR CRYPTOBUBBLES ORIGINAL ↗");
    actions.appendChild(statusNode); actions.appendChild(refresh); actions.appendChild(original);
    head.appendChild(titleWrap); head.appendChild(actions);
    var field = el("div", { className: "cb-field", id: "crypy-bubbles-field", "aria-label": "Bolhas de criptomoedas" });
    detailNode = el("div", { className: "cb-detail", id: "crypy-bubbles-detail", "aria-live": "polite" }, "Selecione uma bolha para consultar os detalhes.");
    var legend = el("div", { className: "cb-legend" }, "Verde = alta · Vermelho = queda · Cinza = estável/sem variação");
    root.appendChild(style); root.appendChild(head); root.appendChild(field); root.appendChild(detailNode); root.appendChild(legend);
    var cover = document.querySelector('img[alt*="CRYPY MARKET NEWS" i]');
    if (cover && host.contains(cover)) {
      // Inserir imediatamente após a capa do bloco de mercado, sem substituir
      // nem remover os gráficos históricos que já estão na seção.
      cover.insertAdjacentElement("afterend", root);
    } else {
      host.appendChild(root);
    }
    refresh.addEventListener("click", function () { load(true); });
    return true;
  }
function showDetail(coin, result) {
  detailNode.replaceChildren();
  detailNode.appendChild(el("strong", {}, coin[1] + " (" + coin[0] + ")"));
  var markets = coin.slice(2).filter(function (symbol) { return result.rows[symbol]; });
  if (!markets.length) {
    detailNode.appendChild(document.createTextNode(" · Cotação indisponível"));
    return;
  }
  var format = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "medium" });
  markets.forEach(function (symbol) {
    var q = result.rows[symbol], unit = market.unit(symbol);
    detailNode.appendChild(el("div", {}, coin[0] + "/" + unit + " · Preço: " + money(q.price, unit) +
      " · 24h: " + changeText(q.change) + " · Volume 24h: " + money(q.vol, unit) +
      " · Fim da janela: " + format.format(q.at) + " (Brasília)" + (result.old ? " · DADO DESATUALIZADO" : "")));
  });
}
function changeText(n) {
  return n == null ? "—" : (n > 0 ? "+" : "") + n.toFixed(2).replace(".", ",") + "%";
}
function render(result, loading) {
  if (!root) return;
  var field = document.getElementById("crypy-bubbles-field");
  if (!field) return;
  if (result === lastView) return;
  lastView = result;
  field.replaceChildren();
  var maxima = {};
  var items = market.families.filter(function (coin) { return coin[2] && result.rows[coin[2]]; });
  items.forEach(function (coin) {
    var unit = market.unit(coin[2]);
    maxima[unit] = Math.max(maxima[unit] || 0, result.rows[coin[2]].vol || 0);
  });
  items.forEach(function (coin) {
    var q = result.rows[coin[2]], unit = market.unit(coin[2]);
    var ratio = maxima[unit] ? Math.sqrt((q.vol || 0) / maxima[unit]) : 0;
    var size = Math.round(58 + ratio * 86);
    var bg = q.change === 0 ? "#52605a" : q.change > 0 ? "#087c42" : "#a8323c";
    var button = el("button", { type: "button", className: "cb-bubble", title: coin[1] + " · " + money(q.price, unit) });
    button.style.width = size + "px"; button.style.height = size + "px"; button.style.background = bg;
    button.appendChild(el("span", { className: "cb-symbol" }, coin[0]));
    button.appendChild(el("span", { className: "cb-change" }, changeText(q.change)));
    button.addEventListener("click", function () { selected = coin; showDetail(coin, result); });
    field.appendChild(button);
  });
  if (!items.length) field.appendChild(el("div", {}, loading ? "Carregando cotações…" : "Sem cotações da Binance Spot."));
  if (selected) showDetail(selected, result);
  statusNode.textContent = items.length ? (result.old ? "ÚLTIMA COTAÇÃO · " + (result.error || "DADOS DESATUALIZADOS") + " · " : "") +
    items.length + " ativos · Binance Spot" : loading ? "Conectando à Binance Spot…" : result.error || "COTAÇÕES INDISPONÍVEIS";
}
function load(manual) { market.get(manual).then(render); }
function start() {
  var attempts = 0;
  function tryMount() {
    attempts++;
    if (mount()) {
      window.addEventListener("crypy:binance-spot-widgets", function (e) { render(e.detail); });
      render(market.state(), true);
      load(false);
      window.setInterval(function () { load(false); }, market.refresh);
      window.addEventListener("offline", function () { load(false); });
      return;
    }
    if (attempts < 40) window.setTimeout(tryMount, 500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tryMount, { once: true });
  else tryMount();
}
  start();
})();