import test from "node:test";
import assert from "node:assert/strict";
import { AutonomyEngine } from "../src/engine.js";

function memoryStore() {
  const events = [{ id: "evt-1", text: "Preciso revisar a arquitetura do backend", source: "test", status: "pending" }];
  const proposals = [];
  return {
    events, proposals,
    async nextPending() { return events.find((event) => event.status === "pending") || null; },
    async recentProcessed() { return []; },
    async complete(id, result) { const event = events.find((item) => item.id === id); event.status = "processed"; event.result = result; },
    async fail(id, message) { const event = events.find((item) => item.id === id); event.attempts = (event.attempts || 0) + 1; event.lastError = message; },
    async proposeMemory(item) { proposals.push(item); },
    async status() { return { queued: events.filter((e) => e.status === "pending").length, processed: events.filter((e) => e.status === "processed").length, memoryProposalsPending: proposals.length }; }
  };
}

test("processa evento, encaminha para NEXUS e propõe memória sem executar ações externas", async () => {
  const store = memoryStore();
  const calls = [];
  const provider = { async generate({ agent }) { calls.push(agent.id); return { text: `parecer ${agent.id}`, requestId: null }; } };
  const engine = new AutonomyEngine({ store, provider, intervalMs: 1000 });
  const result = await engine.tick();
  assert.equal(result.processed, true);
  assert.deepEqual(calls, ["baby", "nexus", "baby"]);
  assert.equal(store.events[0].status, "processed");
  assert.equal(store.proposals.length, 1);
  assert.equal(store.proposals[0].sourceEventId, "evt-1");
});

test("não chama modelo quando a fila está vazia", async () => {
  const store = memoryStore();
  store.events.length = 0;
  let calls = 0;
  const engine = new AutonomyEngine({ store, provider: { async generate() { calls++; return { text: "" }; } } });
  const result = await engine.tick();
  assert.equal(result.reason, "queue_empty");
  assert.equal(calls, 0);
});

test("não permite ciclos simultâneos", async () => {
  const store = memoryStore();
  let releaseFirst;
  let firstCall = true;
  const provider = { generate: () => {
    if (firstCall) {
      firstCall = false;
      return new Promise((resolve) => { releaseFirst = () => resolve({ text: "plano" }); });
    }
    return Promise.resolve({ text: "ok" });
  } };
  const engine = new AutonomyEngine({ store, provider });
  const first = engine.tick();
  const second = await engine.tick();
  assert.equal(second.reason, "cycle_busy");
  releaseFirst();
  await first;
});
