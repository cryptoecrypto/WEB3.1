import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outputDir = path.join(root, "artifacts");
const outputPath = path.join(outputDir, "web31-html-audit.json");
const skipDirs = new Set([".git", "node_modules", "dist", "build", "coverage", ".next", ".vite"]);
const sameSiteHosts = new Set(["cryptoecrypto.com.br", "www.cryptoecrypto.com.br"]);
const htmlFiles = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) walk(path.join(dir, entry.name));
    } else if (entry.isFile() && /\.html?$/i.test(entry.name)) {
      htmlFiles.push(path.relative(root, path.join(dir, entry.name)).split(path.sep).join("/"));
    }
  }
}
function existsCaseSensitive(target) {
  if (fs.existsSync(target)) return true;
  const parent = path.dirname(target);
  const base = path.basename(target);
  if (!fs.existsSync(parent) || !fs.statSync(parent).isDirectory()) return false;
  return fs.readdirSync(parent).includes(base);
}
function resolveLocalReference(sourceFile, rawValue) {
  const raw = rawValue.trim().replace(/&amp;/g, "&");
  if (!raw || raw.startsWith("#") || /^(?:data:|blob:|javascript:|mailto:|tel:|sms:|about:)/i.test(raw)) return null;
  if (/[{}<>]|^(?:\{\{|<%|\$\{)/.test(raw)) return null;
  let url;
  try {
    url = new URL(raw, "https://cryptoecrypto.com.br/" + sourceFile);
  } catch {
    return { invalid: true, raw };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!sameSiteHosts.has(url.hostname.toLowerCase())) {
    if (/^https?:\/\//i.test(raw)) return null;
  }
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return { invalid: true, raw }; }
  if (!pathname || pathname === "/") pathname = "/index.html";
  const relative = pathname.replace(/^\/+/, "");
  let target = path.resolve(root, relative);
  if (!target.startsWith(root + path.sep) && target !== root) return { invalid: true, raw };
  if (pathname.endsWith("/")) target = path.join(target, "index.html");
  if (path.extname(target) === "" && fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, "index.html");
  }
  return { target, fragment: url.hash ? decodeURIComponent(url.hash.slice(1)) : "", raw };
}
function attrValues(html) {
  const values = [];
  const tags = html.matchAll(/<(?:a|area|link|script|img|source|video|audio|iframe|form|input|object|embed|track)\b[^>]*>/gi);
  const attrNames = ["href", "src", "poster", "data-src", "action", "formaction"];
  for (const tag of tags) {
    for (const name of attrNames) {
      const re = new RegExp("\\b" + name + "\\s*=\\s*([\"'])(.*?)\\1", "i");
      const match = tag[0].match(re);
      if (match) values.push({ name, value: match[2] });
    }
  }
  return values;
}

walk(root);
htmlFiles.sort();
const findings = [];
let totalReferences = 0;
let localReferences = 0;
let externalReferences = 0;
let brokenReferences = 0;
let malformedHtml = 0;

for (const file of htmlFiles) {
  let html;
  try { html = fs.readFileSync(path.join(root, file), "utf8"); }
  catch (error) {
    findings.push({ severity: "error", type: "read-error", file, detail: error.message });
    continue;
  }

  const lower = html.toLowerCase();
  if (!/<html\b/i.test(html) || !/<\/html\s*>/i.test(html)) {
    malformedHtml++;
    findings.push({ severity: "warning", type: "html-shell", file, detail: "Tag <html> ausente ou sem fechamento" });
  }
  if (html.includes("\u0000")) {
    malformedHtml++;
    findings.push({ severity: "error", type: "nul-byte", file, detail: "Arquivo contém byte NUL" });
  }

  const ids = new Set();
  for (const match of html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)) {
    if (ids.has(match[1])) findings.push({ severity: "warning", type: "duplicate-id", file, detail: match[1] });
    ids.add(match[1]);
  }

  for (const ref of attrValues(html)) {
    totalReferences++;
    const resolved = resolveLocalReference(file, ref.value);
    if (!resolved) {
      if (/^https?:\/\//i.test(ref.value)) externalReferences++;
      continue;
    }
    if (resolved.invalid) {
      brokenReferences++;
      findings.push({ severity: "error", type: "invalid-reference", file, attribute: ref.name, value: ref.value });
      continue;
    }
    localReferences++;
    if (!existsCaseSensitive(resolved.target)) {
      brokenReferences++;
      findings.push({
        severity: "error",
        type: "missing-local-reference",
        file,
        attribute: ref.name,
        value: ref.value,
        resolved: path.relative(root, resolved.target).split(path.sep).join("/")
      });
    } else if (resolved.fragment && path.resolve(resolved.target) === path.resolve(root, file) && !ids.has(resolved.fragment)) {
      findings.push({ severity: "warning", type: "missing-local-fragment", file, value: ref.value, fragment: resolved.fragment });
    }
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  repository: "cryptoecrypto/WEB3.1",
  branch: process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME || "local",
  commit: process.env.GITHUB_SHA || null,
  scope: "Read-only audit. No repository files are modified.",
  totals: {
    htmlFiles: htmlFiles.length,
    references: totalReferences,
    localReferences,
    externalReferences,
    brokenLocalReferences: brokenReferences,
    htmlShellWarningsAndErrors: malformedHtml,
    findings: findings.length,
    errors: findings.filter(x => x.severity === "error").length,
    warnings: findings.filter(x => x.severity === "warning").length
  },
  files: htmlFiles,
  findings
};

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report.totals, null, 2));
console.log("Relatório: artifacts/web31-html-audit.json");
console.log("Auditoria somente leitura; nenhum HTML foi alterado.");
