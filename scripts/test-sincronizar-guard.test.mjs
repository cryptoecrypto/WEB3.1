import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const syncScript = path.join(scriptsDir, "sincronizar-crypy-global.mjs");

test("sync --apply recusa modificar HTML quando o módulo global não existe", (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "crypy-sync-guard-"));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));

  const htmlPath = path.join(temp, "pagina.html");
  const original = "<!doctype html><html><body>teste</body></html>";
  fs.writeFileSync(htmlPath, original, "utf8");

  const result = spawnSync(process.execPath, [syncScript, "--apply"], {
    cwd: temp,
    encoding: "utf8"
  });

  assert.equal(result.status, 1, "a aplicação deve ser bloqueada");
  assert.match(result.stderr + result.stdout, /ABORTADO: assets\/js\/crypy-global-nav\.js não existe/);
  assert.equal(fs.readFileSync(htmlPath, "utf8"), original, "o HTML deve permanecer byte a byte igual");
  assert.equal(fs.existsSync(path.join(temp, "assets", "data", "crypy-page-index.json")), false);
});
