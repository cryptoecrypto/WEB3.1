// Coverage report is uploaded for signed, reviewable PR application and audit.
import fs from "node:fs";
import path from "node:path";

const webRoot = process.cwd();
const repoRoot = path.resolve(webRoot, "..");
const apply = process.argv.includes("--apply");
const checkOnly = process.argv.includes("--check");
const navAsset = "assets/js/crypy-global-nav.js";
const reportPath = path.join(webRoot, "assets", "data", "crypy-bee-coverage.v1.json");
const homePath = path.join(repoRoot, "index.html");
const widgetPath = path.join(webRoot, "dev", "baby-chat-widget.js");
const nanobotsPath = path.join(repoRoot, "assets", "crypy-nanobots.js");
const registryPath = path.join(repoRoot, "assets", "crypy-bee-registry.v1.json");

const skipTraversalDirs = new Set([
  ".git", "node_modules", ".baby", ".tmp", ".cache", ".venv", "__pycache__",
  "dist", "build", "coverage", "out", "target", ".next", ".vite"
]);
const excludedSegments = new Set([
  "crypy-server-bridge", "crypy-sync", "crypy-13-chatboots", "hd-matriz",
  "hd-oculto", "hd-baby", "hd-memory", "hd-knowledge", "backup-geral",
  "memory-boost", "momory-boost", "padrao", "pluguin", "sincronizacao",
  "config", "auth", "vault", "private", "secrets", "seed", "wallet",
  "memoria", "memory", "backup", "backups", "credentials", "tokens"
]);
const hiddenBases = new Set([
  "hd-baby-ia.html", "hd-babyia.html", "hd-memory.html",
  "hd-baby-ia-completo-tudo.html", "memory-boost-active.html",
  "memory-boost-baby.html", "chatboot-baby-ia.html", "chatboot-live.html",
  "relogio-mundial.html", "auto-config.html", "esquadrao-auto-config.html"
]);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!skipTraversalDirs.has(entry.name.toLowerCase())) walk(path.join(dir, entry.name), out);
    } else if (entry.isFile() && /\.html?$/i.test(entry.name)) {
      out.push(path.relative(repoRoot, path.join(dir, entry.name)).split(path.sep).join("/"));
    }
  }
  return out;
}
function isExcluded(file) {
  const parts = file.toLowerCase().split("/");
  const base = parts.at(-1);
  if (parts.some(part => part.startsWith("."))) return true;
  if (parts.some(part => excludedSegments.has(part))) return true;
  if (hiddenBases.has(base) || /pluguin|relogio-mundial|memory-boost|momory-boost/i.test(base)) return true;
  return false;
}
function inlineBeeCount(html) {
  const start = html.indexOf("var lista");
  if (start < 0) return 0;
  const end = html.indexOf("];", start);
  const list = html.slice(start, end >= 0 ? end : start + 6000);
  return (list.match(/\{\s*nome\s*:/g) || []).length;
}
function hasLoader(html) {
  return /<script\b[^>]*\bsrc=["'][^"']*(?:crypy-global-nav\.js|micro-clock\.js)[^"']*["']/i.test(html)
    || (widgetLoadsNav && /<script\b[^>]*\bsrc=["'][^"']*baby-chat-widget\.js[^"']*["']/i.test(html));
}
function injectTag(html, tag) {
  if (/<\/body\s*>/i.test(html)) return html.replace(/<\/body\s*>/i, tag + "\n</body>");
  if (/<\/html\s*>/i.test(html)) return html.replace(/<\/html\s*>/i, tag + "\n</html>");
  return html + "\n" + tag + "\n";
}
function loaderTag(file) {
  if (file.startsWith("web3.1/")) {
    const relativePage = file.slice("web3.1/".length);
    const dir = path.posix.dirname(relativePage);
    let src = path.posix.relative(dir === "." ? "" : dir, navAsset);
    if (!src.startsWith(".")) src = "./" + src;
    return '<script src="' + src + '?v=20261207-theme-sync-v2" defer data-crypy-swarm-runtime="true"></script>';
  }
  return '<script src="https://cryptoecrypto.github.io/WEB3.1/dev/micro-clock.js?v=20261207-theme-sync-v2" defer data-crypy-swarm-runtime="true"></script>';
}

const nanobots = fs.readFileSync(nanobotsPath, "utf8");
const profileStart = nanobots.indexOf("const beeProfiles=[");
const profileEnd = nanobots.indexOf("];", profileStart);
if (profileStart < 0 || profileEnd < 0) throw new Error("Lista de 13 abelhas não encontrada no runtime visual.");
const beeIdentities = [...nanobots.slice(profileStart, profileEnd).matchAll(/name:"([^"]+)"/g)].map(m => m[1]);
const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
const registryNames = registry.swarm.identities.map(bee => bee.name);
if (beeIdentities.length !== 13 || new Set(beeIdentities).size !== 13) throw new Error("Runtime visual não possui exatamente 13 identidades únicas.");
if (registryNames.length !== 13 || beeIdentities.some((name, i) => name !== registryNames[i])) throw new Error("Runtime visual e registro oficial divergem na ordem/identidade das 13 abelhas.");

const widget = fs.readFileSync(widgetPath, "utf8");
const widgetLoadsNav = widget.includes("crypy-global-nav.js");
const allHtml = walk(repoRoot).sort();
const excluded = allHtml.filter(isExcluded);
const eligible = allHtml.filter(file => !isExcluded(file));
const home = fs.readFileSync(homePath, "utf8");
const homeUsesWidget = /baby-chat-widget\.js/i.test(home);
if (!homeUsesWidget || !widgetLoadsNav) throw new Error("HOME imutável ainda não carrega o runtime global por meio do widget BABY.");

let alreadyCovered = 0, added = 0, legacyPages = 0, legacyInlineBees = 0;
const pageReport = [];
const unusableHtml = [];
for (const file of eligible) {
  const absolute = path.join(repoRoot, file);
  let html = fs.readFileSync(absolute, "utf8");
  const structurallyComplete = /<(?:!doctype\s+html|html\b|body\b)/i.test(html);
  if (html.includes("\u0000")) {
    unusableHtml.push(file);
    if (checkOnly) throw new Error("HTML público contém byte NUL e precisa de revisão manual: " + file);
    continue;
  }
  const inline = inlineBeeCount(html);
  if (inline > 0) { legacyPages++; legacyInlineBees += inline; }
  const isHome = file === "index.html";
  const covered = isHome ? homeUsesWidget && widgetLoadsNav : hasLoader(html);
  let action = "already-covered";
  if (!covered && !isHome) {
    if (checkOnly) throw new Error("HTML público sem runtime de 13 abelhas: " + file);
    const next = injectTag(html, loaderTag(file));
    if (apply) fs.writeFileSync(absolute, next, "utf8");
    html = next;
    added++;
    action = apply ? "runtime-added" : "runtime-planned";
  } else {
    alreadyCovered++;
  }
  const finalCovered = isHome ? homeUsesWidget && widgetLoadsNav : hasLoader(html);
  pageReport.push({
    path: file,
    legacyInlineBeeCount: inline,
    structurallyComplete,
    runtimeCoveredBeforeSync: covered,
    runtimeCoveredAfterSync: finalCovered || (!checkOnly && !apply && !covered),
    visibleBeeCountAfterSync: 13,
    action
  });
}
const missing = pageReport.filter(page => !page.runtimeCoveredAfterSync);
if (missing.length) throw new Error("Cobertura incompleta: " + missing.map(page => page.path).join(", "));

const report = {
  schema: "crypy-bee-coverage-v1",
  repository: "cryptoecrypto/WEB3.1",
  sourceCommit: process.env.GITHUB_SHA || null,
  generatedAt: new Date().toISOString(),
  beeIdentities,
  uniqueBeeCount: beeIdentities.length,
  totalHtmlFilesInRepository: allHtml.length,
  publicHtmlEligibleForRuntime: eligible.length,
  excludedInternalOrHiddenHtml: excluded.length,
  pagesCoveredBeforeSync: alreadyCovered,
  pagesNeedingRuntimeBeforeSync: eligible.length - alreadyCovered,
  runtimeAddedByThisSync: added,
  pagesCoveredAfterSync: pageReport.length,
  pagesMissingAfterSync: missing.length + unusableHtml.length,
  unusablePublicHtmlCount: unusableHtml.length,
  unusablePublicHtmlPaths: unusableHtml,
  legacyInlineSwarmPages: legacyPages,
  legacyInlineBeeInstances: legacyInlineBees,
  visibleBeeCountPerCoveredHtml: 13,
  homeIndexHtmlModified: false,
  homeRuntimeEntry: "index.html -> dev/baby-chat-widget.js -> crypy-global-nav.js -> crypy-nanobots.js",
  duplicateLegacyVisualsSuppressedByRuntime: true,
  excludedPaths: excluded,
  pages: pageReport
};
if (apply) {
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");
}
console.log(JSON.stringify({
  mode: apply ? "APPLY" : checkOnly ? "CHECK" : "DRY_RUN",
  totalHtml: report.totalHtmlFilesInRepository,
  publicEligible: report.publicHtmlEligibleForRuntime,
  excludedInternal: report.excludedInternalOrHiddenHtml,
  bees: report.uniqueBeeCount,
  alreadyCoveredBeforeSync: alreadyCovered,
  neededBeforeSync: report.pagesNeedingRuntimeBeforeSync,
  runtimeAdded: added,
  coveredAfterSync: report.pagesCoveredAfterSync,
  missingAfterSync: report.pagesMissingAfterSync,
  unusablePublicHtml: unusableHtml,
  legacySwarmPages: legacyPages,
  legacyInlineBeeInstances: legacyInlineBees,
  homeIndexHtmlModified: false
}, null, 2));
