import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";

const root = await mkdtemp(path.join(os.tmpdir(), "crypy-colmeia-test-"));
try {
  const out = path.join(root, "out");
  const generator = path.resolve("web3.1/CRYPY-BEE/BEE-CURSOR/tools/generate-colmeia-agent-files.mjs");
  const run = spawnSync(process.execPath, [generator, `--out=${out}`, "--start=229168", "--limit=2"], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr || run.stdout);
  const expected = [
    ["GROUP-01-MEL", "G01-A229169"],
    ["GROUP-02-VIVA", "G02-A000001"]
  ];
  for (const [group, agent] of expected) {
    const dir = path.join(out, group, agent);
    const names = (await readdir(dir)).sort();
    assert.deepEqual(names, ["BIO.md", "MEMORYBOOST.md", "SOUL.md"]);
    for (const name of names) {
      const body = await readFile(path.join(dir, name), "utf8");
      assert.equal(Array.from(body).length, 13000, `${group}/${agent}/${name} character count`);
      assert.match(body, new RegExp(`Identidade: ${agent}`));
    }
  }
  console.log("OK: 2 agentes na fronteira entre grupos; 6 arquivos; 13.000 caracteres Unicode por arquivo.");
} finally {
  await rm(root, { recursive: true, force: true });
}
