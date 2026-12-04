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

function decodeXml(value = "") {
  return String(value).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
function tag(block, name) {
  const re = new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i");
  const match = block.match(re);
  return match ? decodeXml(match[1]) : "";
}
function parseItems(xml, source) {
  return [...xml.matchAll(/<item(?:\\s[^>]*)?>([\\s\\S]*?)<\\/item>/gi)].slice(0, MAX_PER_FEED).map(match => {
    const block = match[1];
    const title = tag(block, "title");
    const link = tag(block, "link") || ((block.match(/<link[^>]+href=["']([^"']+)/i) || [])[1] || "");
    const dateRaw = tag(block, "pubDate") || tag(block, "published") || tag(block, "updated");
    const timestamp = dateRaw ? Date.parse(dateRaw) : NaN;
    const description = tag(block, "description") || tag(block, "summary") || "";
    if (!title || !/^https?:\\/\\//i.test(link)) return null;
    return { id: link, title, url: link, description: description.slice(0, 420), publishedAt: Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null, source: source.name, sourceId: source.id };
  }).filter(Boolean);
}
async function fetchFeed(source) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(source.url, { signal: controller.signal, headers: { "user-agent": "CRYPY-WEB3.1-NewsBot/1.0", accept: "application/rss+xml, application/xml, text/xml" } });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return { source: source.id, ok: true, items: parseItems(await response.text(), source) };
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
