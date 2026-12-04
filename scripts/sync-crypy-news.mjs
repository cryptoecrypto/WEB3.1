import { mkdir, writeFile, readFile } from "node:fs/promises";
import { dirname } from "node:path";

const OUTPUT = "assets/data/crypy-news-feed.json";
const FEEDS = [
  { id: "google-news-crypto-br", name: "Google Notícias · Cripto BR", url: "https://news.google.com/rss/search?q=criptomoedas+OR+bitcoin+OR+blockchain&hl=pt-BR&gl=BR&ceid=BR:pt-419" },
  { id: "coindesk", name: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/" },
  { id: "cointelegraph", name: "Cointelegraph", url: "https://cointelegraph.com/rss" }
];
const MAX_PER_FEED = 30;
const TIMEOUT_MS = 12000;

import { parseRssItems } from "./lib/crypy-news-parser.mjs";

async function fetchFeed(source) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(source.url, { signal: controller.signal, headers: { "user-agent": "CRYPY-WEB3.1-NewsBot/1.0", accept: "application/rss+xml, application/xml, text/xml" } });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return { source: source.id, ok: true, items: parseRssItems(await response.text(), source, MAX_PER_FEED) };
  } catch (error) {
    return { source: source.id, ok: false, error: String(error?.message || error), items: [] };
  } finally { clearTimeout(timer); }
}
const results = await Promise.all(FEEDS.map(fetchFeed));
const unique = new Map();
for (const result of results) for (const item of result.items) {
  const key = item.url.split("#")[0];
  if (!unique.has(key)) unique.set(key, item);
}
const items = [...unique.values()].sort((a, b) => (Date.parse(b.publishedAt || 0) || 0) - (Date.parse(a.publishedAt || 0) || 0)).slice(0, 60);
const payload = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  status: results.some(x => x.ok) ? (results.every(x => x.ok) ? "OK" : "PARCIAL") : "INDISPONIVEL",
  sourceCount: FEEDS.length,
  successfulSources: results.filter(x => x.ok).map(x => x.source),
  failedSources: results.filter(x => !x.ok).map(x => ({ source: x.source, error: x.error })),
  itemCount: items.length,
  items
};
if (!items.length) {
  console.error("Nenhuma notícia válida recebida; preservando o último feed publicado.");
  process.exit(1);
}
await mkdir(dirname(OUTPUT), { recursive: true });
let previous = "";
try { previous = await readFile(OUTPUT, "utf8"); } catch {}
const next = JSON.stringify(payload, null, 2) + "\n";
if (previous !== next) {
  await writeFile(OUTPUT, next);
  console.log("CRYPY NEWS atualizado:", items.length, "notícias;", payload.status);
} else {
  console.log("CRYPY NEWS sem alterações de conteúdo.");
}
