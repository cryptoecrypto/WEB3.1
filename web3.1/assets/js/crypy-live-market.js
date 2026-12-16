/* CRYPY — quadro de preços ao vivo. Fonte: Binance Spot Public API. */
(function () {
  "use strict";
  if (window.__CRYPY_LIVE_MARKET__) return;
  window.__CRYPY_LIVE_MARKET__ = true;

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
  var COINS = market.families;
  var section;

  function node(tag, attrs, value) {
    var item = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "className") item.className = attrs[key];
      else item.setAttribute(key, attrs[key]);
    });
    if (value != null) item.textContent = value;
    return item;
  }

  function money(value, currency) {
    if (typeof value !== "number" || !isFinite(value)) return "—";
    try {
      return new Intl.NumberFormat(currency === "BRL" ? "pt-BR" : "en-US", {
        ...(currency === "USDT" ? {} : { style: "currency", currency: currency }),
        maximumSignificantDigits: 6
      }).format(value) + (currency === "USDT" ? " USDT" : "");
    } catch (error) {
      return String(value);
    }
  }

  function percent(value) {
    if (typeof value !== "number" || !isFinite(value)) return "—";
    return (value > 0 ? "+" : "") + value.toFixed(2).replace(".", ",") + "%";
  }

  function timeAt(timestamp, zone) {
    if (!timestamp) return "—";
    try {
      return new Intl.DateTimeFormat("pt-BR", {
        timeZone: zone,
        dateStyle: "short",
        timeStyle: "medium"
      }).format(new Date(timestamp));
    } catch (error) {
      return "—";
    }
  }

  function mount() {
    if (document.getElementById("crypy-live-market")) return;
    section = node("section", {
      id: "crypy-live-market",
      "aria-labelledby": "crypy-market-title"
    });
    var style = node("style");
    style.textContent = [
      "#crypy-live-market{box-sizing:border-box;min-width:0;width:min(1240px,calc(100% - 36px));margin:28px auto;padding:clamp(16px,3vw,26px);border:1px solid #17613a;border-radius:18px;background:linear-gradient(145deg,rgba(5,25,13,.97),rgba(2,9,5,.97));color:#eafff2;box-shadow:0 0 26px #00ff8817;font-family:inherit}",
      "#crypy-live-market *{box-sizing:border-box}",
      "#crypy-live-market .market-head{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap}",
      "#crypy-live-market .market-kicker{color:#00ff88;font-size:10px;font-weight:900;letter-spacing:.19em}",
      "#crypy-live-market h2{margin:7px 0 6px;color:#eafff2;font-size:clamp(22px,3.4vw,34px);line-height:1.1}",
      "#crypy-live-market .market-intro{margin:0;color:#a8cbb5;font-size:12px;line-height:1.6}",
      "#crypy-live-market .market-actions{display:flex;align-items:center;gap:9px;flex-wrap:wrap}",
      "#crypy-live-market .market-state{font-size:11px;color:#9dc9ac}",
      "#crypy-live-market button{border:1px solid #00ff88;border-radius:9px;padding:10px 13px;background:#062012;color:#00ff88;font-weight:850;font-size:11px;cursor:pointer}",
      "#crypy-live-market button:hover{background:#00ff88;color:#001b0b}",
      "#crypy-live-market .market-clock{display:flex;gap:12px 22px;flex-wrap:wrap;margin:17px 0 13px;padding:11px 13px;border:1px solid #16472b;border-radius:10px;background:#020a05;color:#9bc9aa;font-size:11px}",
      "#crypy-live-market .market-clock b{color:#eafff2;font-variant-numeric:tabular-nums}",
      "#crypy-live-market .market-table-wrap{overflow-x:auto;border:1px solid #16472b;border-radius:11px}",
      "#crypy-live-market table{width:100%;border-collapse:collapse;min-width:650px;font-size:12px}",
      "#crypy-live-market th{padding:12px 13px;background:#092014;color:#9eddb5;text-align:right;font-size:10px;letter-spacing:.08em;white-space:nowrap}",
      "#crypy-live-market th:first-child,#crypy-live-market td:first-child{text-align:left}",
      "#crypy-live-market td{padding:13px;border-top:1px solid #123b23;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}",
      "#crypy-live-market tbody tr:hover{background:#092014}",
      "#crypy-live-market .coin-name{font-weight:850;color:#effff4}",
      "#crypy-live-market .coin-symbol{display:inline-block;min-width:52px;margin-right:8px;color:#00ff88;font-weight:900}",
      "#crypy-live-market .positive{color:#00ff88}",
      "#crypy-live-market .negative{color:#ff8585}",
      "#crypy-live-market .market-foot{margin:12px 0 0;color:#86a995;font-size:10px;line-height:1.6}",
      "#crypy-live-market .market-foot a{color:#00ff88;text-decoration:none}",
      "@media(max-width:600px){#crypy-live-market{width:calc(100% - 20px);margin:18px auto;padding:14px;border-radius:14px}#crypy-live-market .market-head{align-items:flex-start}#crypy-live-market .market-clock{gap:8px 14px}}"
    ].join("\n");

    var head = node("div", { className: "market-head" });
    var heading = node("div");
    heading.appendChild(node("div", { className: "market-kicker" }, "MERCADO CRIPTO · DADOS DE MERCADO"));
    heading.appendChild(node("h2", { id: "crypy-market-title" }, "QUADRO DE PREÇOS"));
    heading.appendChild(node("p", { className: "market-intro" },
      "Pares Spot em USDT e BRL. USDT não é dólar americano. Sem estimar preços sem par disponível."));
    var actions = node("div", { className: "market-actions" });
    actions.appendChild(node("span", { className: "market-state", id: "crypy-market-state", role: "status" }, "○ CARREGANDO"));
    var refresh = node("button", { type: "button", id: "crypy-market-refresh" }, "ATUALIZAR AGORA");
    actions.appendChild(refresh);
    head.appendChild(heading);
    head.appendChild(actions);

    var clocks = node("div", { className: "market-clock" });
    clocks.appendChild(node("span", {}, "BRASÍLIA: "));
    clocks.lastChild.appendChild(node("b", { id: "crypy-market-br-time" }, "--:--:--"));
    clocks.appendChild(node("span", {}, "UTC: "));
    clocks.lastChild.appendChild(node("b", { id: "crypy-market-utc-time" }, "--:--:--"));
    clocks.appendChild(node("span", {}, "JANELA MAIS ANTIGA: "));
    clocks.lastChild.appendChild(node("b", { id: "crypy-market-updated" }, "aguardando API"));

    var tableWrap = node("div", { className: "market-table-wrap" });
    var table = node("table");
    var thead = node("thead");
    var headerRow = node("tr");
    ["ATIVO", "PREÇO USDT", "PREÇO BRL", "VARIAÇÃO 24H"].forEach(function (label) {
      headerRow.appendChild(node("th", {}, label));
    });
    thead.appendChild(headerRow);
    var tbody = node("tbody", { id: "crypy-market-rows" });
    COINS.forEach(function (coin) {
      var row = node("tr", { "data-coin": coin[0] });
      var asset = node("td");
      asset.appendChild(node("span", { className: "coin-symbol" }, coin[0]));
      asset.appendChild(node("span", { className: "coin-name" }, coin[1]));
      row.appendChild(asset);
      row.appendChild(node("td", { "data-usdt": "" }, "—"));
      row.appendChild(node("td", { "data-brl": "" }, "—"));
      row.appendChild(node("td", { "data-change": "" }, "—"));
      tbody.appendChild(row);
    });
    table.appendChild(thead);
    table.appendChild(tbody);
    tableWrap.appendChild(table);

    var foot = node("p", { className: "market-foot" });
    foot.appendChild(document.createTextNode("Fonte: Binance Spot Public API · consulta a cada 60 segundos · horários exibidos em Brasília e UTC. "));
    foot.appendChild(node("a", {
      href: "https://www.binance.com/pt-BR/markets/overview",
      target: "_blank",
      rel: "noopener noreferrer"
    }, "Ver fonte"));
    foot.appendChild(document.createTextNode(". O relógio usa o horário do dispositivo; a hora exibida da cotação é o fechamento da janela de 24h informado pela Binance. CRYPYCOIN não aparece na tabela: ainda não foi emitida e não possui cotação de mercado."));

    section.appendChild(style);
    section.appendChild(head);
    section.appendChild(clocks);
    section.appendChild(tableWrap);
    section.appendChild(foot);

    var anchor = document.querySelector(".token-band") ||
      document.querySelector("footer") ||
      document.querySelector("main");
    if (anchor && anchor.parentNode) {
      if (anchor.classList && anchor.classList.contains("token-band")) {
        anchor.parentNode.insertBefore(section, anchor);
      } else if (anchor.tagName && anchor.tagName.toLowerCase() === "footer") {
        anchor.parentNode.insertBefore(section, anchor);
      } else {
        anchor.appendChild(section);
      }
    } else {
      document.body.appendChild(section);
    }

    refresh.addEventListener("click", function () { market.get(true).then(render); });
    window.addEventListener("crypy:binance-spot-widgets", function (e) { render(e.detail); });
    tickClock();
    window.setInterval(tickClock, 1000);
    render(market.state(), true);
    market.get(false).then(render);
    window.setInterval(function () { market.get(false).then(render); }, market.refresh);
    window.addEventListener("offline", function () { market.get(false).then(render); });
  }

  function tickClock() {
    var now = new Date();
    var br = document.getElementById("crypy-market-br-time");
    var utc = document.getElementById("crypy-market-utc-time");
    if (!br || !utc) return;
    br.textContent = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
    }).format(now);
    utc.textContent = new Intl.DateTimeFormat("en-GB", {
      timeZone: "UTC", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
    }).format(now);
  }

  function setState(message, stateClass) {
    var state = document.getElementById("crypy-market-state");
    if (!state) return;
    state.textContent = message;
    state.className = "market-state" + (stateClass ? " " + stateClass : "");
  }

function render(result, loading) {
  var data = result.rows, rows = Object.values(data);
  COINS.forEach(function (coin) {
    var row = document.querySelector('#crypy-live-market [data-coin="' + coin[0] + '"]');
    if (!row) return;
    var usdt = coin.slice(2).find(function (symbol) { return market.unit(symbol) === "USDT"; });
    var brl = coin.slice(2).find(function (symbol) { return market.unit(symbol) === "BRL"; });
    var u = data[usdt], b = data[brl], q = u || b;
    row.querySelector("[data-usdt]").textContent = money(u && u.price, "USDT");
    row.querySelector("[data-brl]").textContent = money(b && b.price, "BRL");
    var cell = row.querySelector("[data-change]");
    cell.textContent = q ? percent(q.change) + " (" + (u ? "USDT" : "BRL") + ")" : "—";
    cell.className = q && q.change < 0 ? "negative" : q && q.change > 0 ? "positive" : "";
  });
  var at = rows.length ? Math.min.apply(Math, rows.map(function (quote) { return quote.at; })) : null;
  var updated = document.getElementById("crypy-market-updated");
  if (updated) updated.textContent = at ? timeAt(at, "America/Sao_Paulo") + " BRT / " + timeAt(at, "UTC") + " UTC" : "indisponível";
  if (result.old) setState("◷ ÚLTIMA COTAÇÃO · " + (result.error || "DADOS DESATUALIZADOS"), "negative");
  else if (rows.length) setState("● BINANCE SPOT · COTAÇÃO ATUALIZADA", "positive");
  else if (loading) setState("○ CARREGANDO");
  else setState("○ " + (result.error || "COTAÇÃO INDISPONÍVEL"), "negative");
}

  function start() {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mount, { once: true });
    } else {
      mount();
    }
  }
  start();
})();