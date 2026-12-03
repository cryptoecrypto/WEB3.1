import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const indexOnly = process.argv.includes("--index-only");
const applyChanges = process.argv.includes("--apply") || indexOnly;
const injectNavigation = applyChanges && !indexOnly;
const skip = new Set([".git","node_modules",".baby",".tmp",".cache",".venv","__pycache__","dist","build","coverage","out","target",".next",".vite","crypy-server-bridge","crypy-sync","crypy-13-chatboots","hd-matriz","hd-oculto","hd-knowledge","backup-geral","memory-boost","momory-boost","padrao","pluguin","sincronizacao","web3.1","config","auth","vault","private","secrets","seed","wallet","memoria","memory","backup","backups","credentials","tokens"]);
const protectedNames = new Set(["index.htm","hd-baby-ia.html","hd-babyia.html","hd-memory.html","hd-baby-ia-completo-tudo.html"]);
const protectedPaths = [
  /^crypy-news\/hd-matriz\//i,
  /^crypy-server-bridge\//i,
  /(^|\/)hd-oculto(\/|$)/i,
  /(^|\/)hd-matriz(\/|$)/i
];
const serviceEntrypoints = new Set([
  "crypy-server-bridge/public/index.html",
  "crypy-news/hd-matriz/crypy-server-bridge/public/index.html"
]);
const navAsset = "assets/js/crypy-global-nav.js";
const indexPath = path.join(root,"assets","data","crypy-page-index.json");
const menuManifestPath = path.join(root,"assets","data","crypy-menu-superior-13-html.json");
const fileIndexPath = path.join(root,"assets","data","crypy-file-index.json");
const fileIndexRelative = "assets/data/crypy-file-index.json";

function walk(dir,out=[]) {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    if (entry.isDirectory()) {
      if (!skip.has(entry.name.toLowerCase())) walk(path.join(dir,entry.name),out);
    } else if (entry.isFile() && /\.html?$/i.test(entry.name)) {
      const relative=path.relative(root,path.join(dir,entry.name)).split(path.sep).join("/");
      if (!isHiddenPath(relative)) out.push(relative);
    }
  }
  return out;
}
function walkFiles(dir,out=[]) {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    if (entry.isDirectory()) {
      if (!skip.has(entry.name.toLowerCase())) walkFiles(path.join(dir,entry.name),out);
    } else if (entry.isFile()) {
      const relative=path.relative(root,path.join(dir,entry.name)).split(path.sep).join("/");
      if (relative!==fileIndexRelative) out.push(relative);
    }
  }
  return out;
}
function label(file) {
  const base = path.posix.basename(file).replace(/\\.html?$/i,"");
  const raw = /^index$/i.test(base) ? (file.includes("/") ? "Página Inicial" : "Home") : base.replace(/[-_]+/g," ");
  const acronyms = new Set(["CRYPY","NFT","IA","BABY","WEB3.1","HQ","RGB","CCG","3D"]);
  return raw.split(/\\s+/).map(word=>acronyms.has(word.toUpperCase())?word.toUpperCase():(word.charAt(0).toLocaleUpperCase("pt-BR")+word.slice(1).toLocaleLowerCase("pt-BR"))).join(" ");
}
const menuCategories = [
  {id:"m01",name:"CRYPY Infinyt",folder:"CRYPY-INFINYT",roots:["CRYPY-INFINYT"],rootFiles:[]},
  {id:"m02",name:"NFT Collection",folder:"NFT-COLLECTION",roots:["NFT-COLLECTION"],rootFiles:[]},
  {id:"m03",name:"Esquadrão das Cores",folder:"ESQUADRÃO-DAS-CORES",roots:["ESQUADRÃO-DAS-CORES"],rootFiles:[]},
  {id:"m04",name:"CRYPY Academy",folder:"CRYPY-ACADEMY",roots:["CRYPY-ACADEMY"],rootFiles:[]},
  {id:"m05",name:"Biografia",folder:"BIOGRAFIA",roots:["BIOGRAFIA"],rootFiles:[]},
  {id:"m06",name:"CRYPY News",folder:"CRYPY-NEWS",roots:["CRYPY-NEWS","calendar-infinit","crypy-market-news"],rootFiles:[]},
  {id:"m07",name:"Museu Digital",folder:"MUSEU-DIGITAL",roots:["MUSEU-DIGITAL"],rootFiles:[]},
  {id:"m08",name:"Art Figure Marketplace",folder:"ART-FIGURE-MARKETPLACE",roots:["ART-FIGURE-MARKETPLACE"],rootFiles:[]},
  {id:"m09",name:"CRYPY Games-Arcade",folder:"CRYPY-GAMES-ARCADE",roots:["CRYPY-GAMES-ARCADE"],rootFiles:[]},
  {id:"m10",name:"CRYPY-Social",folder:"CRYPY-SOCIAL",roots:["CRYPY-SOCIAL"],rootFiles:[]},
  {id:"m11",name:"BABY I.A.",folder:"BABY-IA",roots:["BABY-IA"],rootFiles:[]},
  {id:"m12",name:"White Paper / CRYPY Coin",folder:"CRYPY-COIN",roots:["CRYPY-COIN"],rootFiles:[]},
  {id:"m13",name:"Contato",folder:"CONTATO",roots:["CONTATO"],rootFiles:[]},
  {id:"m14",name:"Blog",folder:"BLOG",roots:["BLOG"],rootFiles:[]}
];
function buildMenuManifest(pages) {
  const groups=menuCategories.map(category=>{
    const selected=pages.filter(page=>{
      const rootName=page.path.includes("/")?page.path.split("/")[0]:null;
      if(!((rootName&&category.roots.includes(rootName))||(!rootName&&category.rootFiles.includes(page.path)))) return false;
      if(category.id==="m09") return page.path==="CRYPY-GAMES-ARCADE/CRYPY-MANPAC/crypy-pac-crypyman.html";
      if(category.id==="m12") return /^CRYPY-COIN\/(?:Crypy-Coin\.html|WHITE-PAPER-DUAS-MOEDAS\.html|white-paper\.html)$/i.test(page.path);
      return true;
    });
    const unique=new Map();
    selected.forEach(page=>{
      const rootName=page.path.includes("/")?page.path.split("/")[0]:null;
      const section=rootName?(page.path.split("/").slice(1,-1).join(" / ")||rootName):"RAIZ";
      unique.set(page.path,{path:page.path,label:page.label,section});
    });
    const menuPages=[...unique.values()].sort((a,b)=>a.label.localeCompare(b.label,"pt-BR")||a.path.localeCompare(b.path,"pt-BR"));
    return {id:category.id,name:category.name,folder:category.folder,count:menuPages.length,pages:menuPages};
  });
  return {version:"3.0",generated_at:new Date().toISOString(),categoryCount:groups.length,total:groups.reduce((sum,group)=>sum+group.count,0),groups};
}

function isProtected(file) {
  const base=path.posix.basename(file).toLowerCase();
  return file==="index.html"||protectedNames.has(base)||protectedPaths.some(pattern=>pattern.test(file));
}
function isSensitive(file) {
  const base=path.posix.basename(file).toLowerCase();
  return /(memoria|memory|fila-sync|manifest|backup|vault|wallet|seed|secret|credential|token|private[-_]?key|auto[-_]?config|(^|[-_])config|(^|[-_])auth)/i.test(base)
    || /(^|\/)\.env(?:\.|$)/i.test(file);
}
function isHiddenPath(file) {
  const segments=file.toLowerCase().split("/");
  if(segments.some(part=>part.startsWith("."))) return true;
  const hiddenSegments=["hd-matriz","hd-oculto","hd-baby","hd-memory","crypy-server-bridge","crypy-sync","crypy-13-chatboots","backup-geral","hd-knowledge","memory-boost","momory-boost","padrao","pluguin","sincronizacao","web3.1"];
  if(segments.some(part=>hiddenSegments.includes(part))) return true;
  const base=path.posix.basename(file).toLowerCase();
  return ["hd-baby-ia.html","hd-babyia.html","hd-memory.html","hd-baby-ia-completo-tudo.html","memory-boost-active.html","memory-boost-baby.html","chatboot-baby-ia.html","chatboot-live.html","relogio-mundial.html","auto-config.html","esquadrao-auto-config.html"].includes(base) || /pluguin|relogio-mundial|memory-boost|momory-boost/i.test(base);
}
function extension(file) {
  const ext=path.posix.extname(file).replace(/^\./,"").toLowerCase();
  return ext||"[sem-extensão]";
}
function buildFileIndex() {
  const allPaths=walkFiles(root).sort();
  const paths=allPaths.filter(file=>!isProtected(file)&&!isSensitive(file)&&!isHiddenPath(file)&&["html","htm","md","txt","js","mjs","css","json","yml","yaml","tsx","svg"].includes(extension(file))&&fs.statSync(path.join(root,file)).size<=900000);
  const records=paths.map(file=>{
    const buffer=fs.readFileSync(path.join(root,file));
    const gitBlobSha=crypto.createHash("sha1").update("blob "+buffer.length+"\0").update(buffer).digest("hex");
    const protectedFile=isProtected(file);
    const sensitive=isSensitive(file);
    const hidden=file.split("/").some(part=>part.startsWith("."));
    return {
      path:file,
      root:file.includes("/")?file.split("/")[0]:"RAIZ",
      extension:extension(file),
      sizeBytes:buffer.length,
      gitBlobSha,
      hidden,
      protected:protectedFile,
      sensitive,
      access:protectedFile?"protegido":sensitive?"restrito":"público",
      syncPolicy:protectedFile||sensitive?"não replicar automaticamente":"catalogar"
    };
  });
  const counts={};
  records.forEach(item=>{counts[item.gitBlobSha]=(counts[item.gitBlobSha]||0)+1;});
  records.forEach(item=>{item.duplicateCount=counts[item.gitBlobSha];});
  const byExtension={};
  records.forEach(item=>{byExtension[item.extension]=(byExtension[item.extension]||0)+1;});
  return {
    version:"1.0",
    hashAlgorithm:"git-sha1",
    generated_at:new Date().toISOString(),
    repository:"cryptoecrypto/WEB3.1",
    branch:"main",
    total:records.length,
    hiddenFiles:0,
    protectedFiles:0,
    restrictedFiles:0,
    publicOnly:true,
    duplicateGroups:Object.values(counts).filter(count=>count>1).length,
    duplicateEntries:records.filter(item=>item.duplicateCount>1).length,
    byExtension,
    exclusions:[".git","node_modules",".baby",".tmp",".cache",".venv","__pycache__","dist","build","coverage","out","target",".next",".vite","crypy-server-bridge","crypy-sync","crypy-13-chatboots","hd-matriz","hd-oculto","hd-knowledge","backup-geral","memory-boost","momory-boost","padrao","pluguin","sincronizacao","web3.1","config","auth","vault","private","secrets","seed","wallet","memoria","memory","backup","backups","credentials","tokens"],
    selfReferenceExcluded:true,
    files:records
  };
}

const files=walk(root).sort();
const pages=[];
let updated=0,planned=0,already=0,repaired=0,preserved=0,invalid=0,excluded=0;
for(const file of files) {
  if(serviceEntrypoints.has(file)){excluded++;continue;}
  const absolute=path.join(root,file);
  const html=fs.readFileSync(absolute,"utf8");
  if(!/<(?:!doctype\s+html|html\b|body\b)/i.test(html)||html.includes("\u0000")){invalid++;continue;}
  pages.push({path:file,label:label(file),group:file.includes("/")?file.split("/")[0]:"RAIZ"});
  if(isProtected(file)){preserved++;continue;}

  const directory=path.posix.dirname(file);
  let source=path.posix.relative(directory==="."?"":directory,navAsset);
  if(!source.startsWith("."))source="./"+source;
  const tag='<script src="'+source+'" defer></script>';
  const navTag=/<script\b(?=[^>]*\bsrc=["'][^"']*crypy-global-nav\.js(?:\?[^"']*)?["'])[^>]*>\s*<\/script>/gi;
  const matches=html.match(navTag)||[];
  const srcMatch=matches.length===1?matches[0].match(/\bsrc=["']([^"']+)["']/i):null;
  if(matches.length===1 && srcMatch && srcMatch[1]===source){
    already++;
    continue;
  }
  let clean=html.replace(navTag,"");
  const next=/<\/body\s*>/i.test(clean)
    ? clean.replace(/<\/body\s*>/i,tag+"\n</body>")
    : /<\/html\s*>/i.test(clean)
      ? clean.replace(/<\/html\s*>/i,tag+"\n</html>")
      : clean+"\n"+tag+"\n";
  if(injectNavigation){fs.writeFileSync(absolute,next,"utf8");updated++;if(matches.length)repaired++;}
  else{planned++;if(matches.length)repaired++;}
}
pages.sort((a,b)=>a.group.localeCompare(b.group,"pt-BR")||a.label.localeCompare(b.label,"pt-BR")||a.path.localeCompare(b.path,"pt-BR"));
if(applyChanges){
  fs.mkdirSync(path.dirname(indexPath),{recursive:true});
  fs.writeFileSync(indexPath,JSON.stringify({version:"2.2",generated_at:new Date().toISOString(),total:pages.length,pages},null,2)+"\n");
}
const menuManifest=buildMenuManifest(pages);
if(applyChanges){
  fs.mkdirSync(path.dirname(menuManifestPath),{recursive:true});
  fs.writeFileSync(menuManifestPath,JSON.stringify(menuManifest,null,2)+"\n");
}
const fileIndex=buildFileIndex();
if(applyChanges){
  fs.writeFileSync(fileIndexPath,JSON.stringify(fileIndex,null,2)+"\n");
}
console.log("Modo:",indexOnly?"ÍNDICES (sem alterar HTML)":applyChanges?"APLICAÇÃO":"SIMULAÇÃO (padrão)",
  "| páginas catalogadas:",pages.length,
  "| atualizadas:",updated,
  "| alterações planejadas:",planned,
  "| já sincronizadas:",already,
  "| corrigidas por caminho:",repaired,
  "| preservadas:",preserved,
  "| entradas de servidor excluídas:",excluded,
  "| inválidas:",invalid,
  "| HTMLs no menu:",menuManifest.total,"| arquivos no inventário:",fileIndex.total,
  "| ocultos:",fileIndex.hiddenFiles,
  "| protegidos:",fileIndex.protectedFiles,
  "| restritos:",fileIndex.restrictedFiles,
  "| grupos duplicados:",fileIndex.duplicateGroups,"| entradas duplicadas:",fileIndex.duplicateEntries);
