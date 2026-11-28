import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../src/server.js";

test("API exige token e aceita evento autenticado", async (t) => {
  const events = [];
  const store = {
    async enqueue(text, source) { const event = { id: "e1", text, source, status: "pending" }; events.push(event); return event; },
    async status() { return { queued: events.length, processed: 0, memoryProposalsPending: 0 }; }
  };
  const engine = { async status() { return { running: true, queue: await store.status() }; } };
  const server = createServer({ engine, store, token: "t".repeat(40) });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const denied = await fetch(base + "/api/status");
  assert.equal(denied.status, 401);
  const accepted = await fetch(base + "/api/events", {
    method: "POST",
    headers: { authorization: `Bearer ${"t".repeat(40)}`, "content-type": "application/json" },
    body: JSON.stringify({ text: "Evento de teste", source: "test" })
  });
  assert.equal(accepted.status, 202);
  assert.equal(events.length, 1);
});
