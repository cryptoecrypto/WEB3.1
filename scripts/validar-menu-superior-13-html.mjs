import fs from "node:fs";
import path from "node:path";

const root=process.cwd();
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const manifest=JSON.parse(read("assets/data/crypy-menu-superior-13-html.json"));
const script=read("assets/js/crypy-menu-superior-13-html.js");
const nav=read("assets/js/crypy-global-nav.js");
const loader=read("dev/micro-clock.js");
const expected=[
  "CRYPY INFINYT","NFT-COLLECTION","ESQUADRÃO DAS CORES","CRYPY ACADEMY",
  "BIOGRAFIA","CRYPY NEWS","MUSEU DIGITAL","ART-FIGURE / MARKETPLACE",
  "CRYPY GAMES-ARCADE","CRYPY-SOCIAL","BABY I.A.",
  "WHITE PAPER / CRYPY COIN","CONTATO","BLOG"
];
const hidden=[
  "hd-matriz","hd-oculto","hd-baby","hd-memory","crypy-server-bridge",
  "crypy-sync","crypy-13-chatboots","backup-geral","hd-knowledge",
  "memory-boost","momory-boost","padrao","pluguin","sincronizacao",
  "web3.1","config","auth","vault","private","secrets","seed","wallet",
  "memoria","memory","backup","backups","credentials","tokens"
];
const errors=[];
if(manifest.categoryCount!==14||!Array.isArray(manifest.groups)||manifest.groups.length!==14) errors.push("O catálogo não contém exatamente 14 categorias.");
const seen=new Set();
let total=0;
(manifest.groups||[]).forEach((group,index)=>{
  if(group.id!=="m"+String(index+1).padStart(2,"0")) errors.push("ID ou ordem incorreta na categoria "+(index+1));
  if(group.name!==expected[index]) errors.push("Nome incorreto na categoria "+(index+1)+": "+group.name);
  if(!Array.isArray(group.pages)) { errors.push("Lista HTML ausente em "+group.name); return; }
  if(group.count!==group.pages.length) errors.push("Contagem incorreta em "+group.name);
  total+=group.pages.length;
  for(const page of group.pages) {
    const file=page&&page.path;
    if(typeof file!=="string"||!/\.(?:html|htm)$/i.test(file)) { errors.push("Entrada não HTML em "+group.name); continue; }
    const normalized=file.replace(/\\/g,"/");
    const segments=normalized.toLowerCase().split("/");
    if(normalized.startsWith("/")||segments.includes("..")||segments.some(part=>hidden.includes(part))) errors.push("Caminho privado/inseguro: "+normalized);
    if(/^(?:hd-baby-ia|hd-babyia|hd-memory|hd-baby-ia-completo-tudo|memory-boost-active|memory-boost-baby|chatboot-baby-ia|chatboot-live|relogio-mundial|auto-config|esquadrao-auto-config)\.html?$/i.test(segments[segments.length-1])||/(?:pluguin|relogio-mundial|memory-boost|momory-boost)/i.test(segments[segments.length-1])) errors.push("Página restrita no menu: "+normalized);
    if(seen.has(normalized)) errors.push("HTML duplicado no menu: "+normalized);
    seen.add(normalized);
    const target=path.resolve(root,normalized);
    if(!target.startsWith(root+path.sep)||!fs.existsSync(target)) errors.push("HTML não encontrado: "+normalized);
  }
});
if(total!==manifest.total) errors.push("Total do catálogo não confere: "+total+" vs "+manifest.total);
if(!script.includes("crypy-menu-superior-13-html.json")) errors.push("Script não carrega o catálogo.");
if(!script.includes('textContent = String(index + 1).padStart(2, "0")')) errors.push("Script não apresenta as 14 categorias numeradas.");
if(!script.includes('button.textContent')||!script.includes('"MENU"')) errors.push("Script não está ligado ao botão MENU.");
if(!nav.includes("crypy-menu-superior-13-html.js")) errors.push("Navegação global não carrega o menu superior.");
if(!loader.includes("../assets/js/crypy-global-nav.js")) errors.push("Ponte de navegação das páginas legadas ausente.");
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("PASS: 14 categorias oficiais; "+total+" HTMLs existentes, sem duplicatas ou destinos privados; botão MENU ligado ao catálogo.");
