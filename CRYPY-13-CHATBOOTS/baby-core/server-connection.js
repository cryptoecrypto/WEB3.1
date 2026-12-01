/* CRYPY / BABY — verificação real e somente leitura do núcleo remoto.
 * Consulta exclusivamente GET /health. Não envia credenciais, tarefas ou dados pessoais.
 * A presença do servidor não significa que os 13 modelos externos estejam conectados.
 */
(function (root) {
  "use strict";
  var DEFAULT_URL = "https://baby-site-auth-production.up.railway.app";
  var api = { state: "not_checked", url: null, health: null, error: null };

  function endpoint() {
    var configured = "";
    try { configured = root.localStorage.getItem("crypy_server_url") || ""; } catch (_) {}
    var raw = configured || root.CRPY_BABY_SERVER_URL || DEFAULT_URL;
    var parsed = new URL(raw, root.location && root.location.href);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
      throw new Error("O endereço do BABY precisa usar HTTPS.");
    }
    return parsed.origin.replace(/\/+$/, "");
  }

  async function probe() {
    api.state = "checking";
    api.error = null;
    api.health = null;
    try {
      api.url = endpoint();
      var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timeout = controller ? root.setTimeout(function () { controller.abort(); }, 6000) : null;
      var response;
      try {
        response = await root.fetch(api.url + "/health", {
          method: "GET",
          cache: "no-store",
          credentials: "omit",
          headers: { "Accept": "application/json" },
          signal: controller ? controller.signal : undefined
        });
      } finally {
        if (timeout !== null) root.clearTimeout(timeout);
      }
      if (!response.ok) throw new Error("BABY respondeu HTTP " + response.status + ".");
      var body = await response.json();
      if (!body || body.ok !== true) throw new Error("Resposta de saúde do BABY não reconhecida.");
      api.health = { ok: true, version: body.version || null, now: body.now || null };
      api.state = "online";
      root.dispatchEvent(new CustomEvent("crypy:baby:health", { detail: status() }));
      return status();
    } catch (error) {
      api.state = "unreachable";
      api.error = String(error && error.message || error);
      root.dispatchEvent(new CustomEvent("crypy:baby:health", { detail: status() }));
      return status();
    }
  }

  function status() {
    return {
      state: api.state,
      connected: api.state === "online",
      url: api.url,
      health: api.health,
      error: api.error,
      scope: "health_only_no_credentials_no_agent_execution"
    };
  }

  root.CRPYBabyConnection = Object.freeze({ probe: probe, status: status });
  if (root.document) {
    var run = function () {
      var el = root.document.getElementById("baby-server-health");
      if (!el) return;
      el.textContent = "BABY SERVER: VERIFICANDO…";
      probe().then(function (s) {
        el.textContent = s.connected
          ? "BABY SERVER: ONLINE · v" + (s.health.version || "—")
          : "BABY SERVER: NÃO CONFIRMADO · " + s.error;
        el.setAttribute("data-state", s.state);
      });
    };
    if (root.document.readyState === "loading") root.document.addEventListener("DOMContentLoaded", run, { once: true });
    else run();
  }
})(typeof window !== "undefined" ? window : globalThis);
