import { FileStore } from "./store.js";
import { OpenAIProvider } from "./provider.js";
import { AutonomyEngine } from "./engine.js";
import { createAutonomyServer } from "./server.js";

const token = process.env.CRYPY_AUTONOMY_TOKEN;
if (!token || token.length < 32) throw new Error("Defina CRYPY_AUTONOMY_TOKEN com pelo menos 32 caracteres.");

const store = await new FileStore(process.env.CRYPY_AUTONOMY_DATA_DIR || "./data").init();
const provider = new OpenAIProvider();
const engine = new AutonomyEngine({
  store,
  provider,
  intervalMs: Number(process.env.CRYPY_AUTONOMY_INTERVAL_MS || 5000),
  onError: (error) => console.error("[AUTONOMY] ciclo falhou:", error.message)
});
const server = createAutonomyServer({ engine, store, token });
const port = Number(process.env.PORT || 8790);
const host = process.env.HOST || "0.0.0.0";

server.listen(port, host, () => {
  engine.start();
  console.log(`[CRYPY AUTONOMY] ouvindo em ${host}:${port}; ciclos de ${engine.intervalMs}ms`);
});

const shutdown = () => {
  engine.stop();
  server.close(() => process.exit(0));
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
