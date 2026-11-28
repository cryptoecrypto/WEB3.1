import http from "node:http";
import { timingSafeEqual } from "node:crypto";

function authorized(req, token) {
  const header = req.headers.authorization || "";
  const supplied = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token || !supplied) return false;
  const a = Buffer.from(supplied);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function readJson(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > 16_384) throw new Error("payload excede 16 KB");
  }
  return JSON.parse(body || "{}");
}

function send(res, status, data) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(data));
}

export function createAutonomyServer({ engine, store, token }) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "GET" && url.pathname === "/health") return send(res, 200, { ok: true });
    if (!authorized(req, token)) return send(res, 401, { ok: false, error: "unauthorized" });
    try {
      if (req.method === "GET" && url.pathname === "/api/status") return send(res, 200, await engine.status());
      if (req.method === "POST" && url.pathname === "/api/events") {
        const body = await readJson(req);
        if (typeof body.text !== "string" || !body.text.trim() || body.text.length > 8000) {
          return send(res, 400, { ok: false, error: "text deve conter de 1 a 8000 caracteres" });
        }
        const source = typeof body.source === "string" && /^[a-z0-9._-]{1,40}$/i.test(body.source) ? body.source : "web3.1";
        const event = await store.enqueue(body.text.trim(), source);
        return send(res, 202, { ok: true, eventId: event.id, status: event.status });
      }
      return send(res, 404, { ok: false, error: "not_found" });
    } catch (error) {
      return send(res, 400, { ok: false, error: error.message });
    }
  });
}
