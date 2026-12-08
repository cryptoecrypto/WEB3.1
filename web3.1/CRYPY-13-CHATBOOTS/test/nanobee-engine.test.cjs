const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadBabyEngine() {
  const window = { localStorage: { getItem: () => null, setItem: () => {} }, indexedDB: null };
  const context = vm.createContext({ window, console });
  const files = [
    "assets/crypy-nanobee-cognition.v1.js",
    "web3.1/CRYPY-13-CHATBOOTS/baby-core/nanobee-engine.js"
  ];
  for (const file of files) vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  return window;
}

test("BABY receives the 13 motor types through its existing abe-13 identity", async () => {
  const window = loadBabyEngine();
  const baby = window.BABY_NANOBEE_ENGINE;
  assert.ok(baby);
  assert.equal(baby.beeId, "abe-13");
  assert.equal(baby.motorCatalog().length, 13);
  assert.equal(baby.motorStatus().beeCount, 13);
  assert.equal(baby.motorStatus().totalInstances, 169);
  const result = await baby.runMotor("planning", { question: "Organizar a próxima etapa da Colmeia" });
  assert.equal(result.bee, "BABY");
});

test("BABY prepares local context with four auxiliary Nanobee motors", async () => {
  const baby = loadBabyEngine().BABY_NANOBEE_ENGINE;
  const context = await baby.prepareContext("Verificar os motores da Colmeia");
  assert.equal(context.state, "LOCAL_CONTEXT_READY");
  assert.deepEqual(Array.from(context.motorsRun), ["perception", "reasoning", "planning", "creativity"]);
  assert.match(context.summary, /não é inferência generativa/);
});
