import fs from "node:fs";
import path from "node:path";

const root=process.cwd();
const repoRoot=path.resolve(root,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const readJson=file=>JSON.parse(read(file));
const errors=[];
const pageIndex=readJson("assets/data/crypy-page-index.json");
const fileIndex=readJson("assets/data/crypy-file-index.json");
const menuManifest=readJson("assets/data/crypy-menu-superior-13-html.json");
const nav=read("assets/js/crypy-global-nav.js");
const menuScript=read("assets/js/crypy-menu-superior-13-html.js");
const runtime=read("assets/js/crypy-global-runtime.js");
const dynamic=read("assets/js/crypy-dynamic-design.js");
const calendar=read("assets/js/crypy-3d-calendar.js");
const babyChat=read("assets/js/baby-global-chat.js");
const rootBabyChat=read("dev/baby-chat-widget.js");
const legacyBabyChat=read("CRYPY-13-CHATBOOTS/chat-global.html");
const babyKnowledge=read("assets/js/baby-knowledge-sync.js");
const loader=read("dev/micro-clock.js");
const protectedSegments=[
  "hd-matriz","hd-oculto","hd-baby","hd-memory","crypy-server-bridge",
  "crypy-sync","crypy-13-chatboots","backup-geral","hd-knowledge",
  "memory-boost","momory-boost","padrao","pluguin","sincronizacao",
  "web3.1","config","auth","vault","private","secrets","seed","wallet",
  "memoria","memory","backup","backups","credentials","tokens"
];
function safePublicPath(value) {
  if(typeof value!=="string"||!value.trim()) return false;
  const normalized=value.replace(/\\/g,"/");
  if(normalized.startsWith("/")||normalized.split("/").includes("..")) return false;
  const segments=normalized.toLowerCase().split("/");
  if(segments.some(part=>protectedSegments.includes(part))) return false;
  const base=segments[segments.length-1];
  if(/^(?:hd-baby-ia|hd-babyia|hd-memory|hd-baby-ia-completo-tudo|memory-boost-active|memory-boost-baby|chatboot-baby-ia|chatboot-live|relogio-mundial|auto-config|esquadrao-auto-config)\.html?$/i.test(base)||/(?:pluguin|relogio-mundial|memory-boost|momory-boost)/i.test(base)) return false;
  return true;
}
function validateEntries(entries,label,extensionCheck) {
  const seen=new Set();
  for(const item of entries||[]) {
    const file=typeof item==="string"?item:item.path;
    if(!safePublicPath(file)) { errors.push(label+" contém caminho privado/inseguro: "+file); continue; }
    if(extensionCheck&&!/\.(?:html|htm)$/i.test(file)) errors.push(label+" contém arquivo que não é HTML: "+file);
    if(seen.has(file)) errors.push(label+" contém caminho duplicado: "+file);
    seen.add(file);
    const target=path.resolve(root,file);
    if(!target.startsWith(root+path.sep)||!fs.existsSync(target)) errors.push(label+" aponta para arquivo ausente: "+file);
  }
  return seen.size;
}
if(!Array.isArray(pageIndex.pages)||pageIndex.total!==pageIndex.pages.length) errors.push("Índice público de páginas inválido.");
validateEntries(pageIndex.pages,"Índice público",true);
if(!fileIndex.publicOnly||!Array.isArray(fileIndex.files)||fileIndex.total!==fileIndex.files.length) errors.push("Inventário público de arquivos inválido.");
for(const item of fileIndex.files||[]) {
  if(item.access!=="público"||item.protected||item.sensitive||!safePublicPath(item.path)) errors.push("Inventário contém arquivo não público: "+item.path);
  if(!fs.existsSync(path.resolve(root,item.path))) errors.push("Inventário aponta para arquivo ausente: "+item.path);
}
const expected=[
  "CRYPY INFINYT","NFT-COLLECTION","ESQUADRÃO DAS CORES","CRYPY ACADEMY",
  "BIOGRAFIA","CRYPY NEWS","MUSEU DIGITAL","ART-FIGURE / MARKETPLACE",
  "CRYPY GAMES-ARCADE","CRYPY-SOCIAL","BABY I.A.",
  "WHITE PAPER / CRYPY COIN","CONTATO","BLOG"
];
if(menuManifest.categoryCount!==14||!Array.isArray(menuManifest.groups)||menuManifest.groups.length!==14) errors.push("Catálogo superior não possui 14 categorias.");
let previous=-1,total=0;
const menuPaths=[];
for(let i=0;i<(menuManifest.groups||[]).length;i++) {
  const group=menuManifest.groups[i];
  if(group.id!=="m"+String(i+1).padStart(2,"0")) errors.push("ID/ordem incorreta na categoria "+(i+1));
  if(group.name!==expected[i]) errors.push("Nome incorreto na categoria "+(i+1)+": "+group.name);
  if(!Array.isArray(group.pages)) { errors.push("Páginas ausentes em "+group.name); continue; }
  if(group.count!==group.pages.length) errors.push("Contagem incorreta em "+group.name);
  total+=group.pages.length;
  menuPaths.push(...group.pages);
  const at=nav.indexOf('label:"'+expected[i]+'"');
  if(at<0||at<=previous) errors.push("Categoria ausente ou fora de ordem na navegação: "+expected[i]);
  previous=at;
}
if(menuManifest.total!==total) errors.push("Total do menu superior não confere.");
validateEntries(menuPaths,"Menu superior",true);
if(!nav.includes("crypy-nanobots.js")||!nav.includes("crypy-bee-evolution.js")||!nav.includes("crypy-nanobee-cognition.v1.js")||!nav.includes("crypy-hive-command-panel.js")||!nav.includes("crypy-rgb-quantum.js")||!nav.includes("crypy-temas.js")||!nav.includes("crypy-settings-hub.js")||!nav.includes("crypy-mobile-menu.js")) errors.push("Navegação global não carrega todos os módulos compartilhados declarados.");
if(!menuScript.includes("crypy-menu-superior-13-html.json")||!menuScript.includes('textContent = String(index + 1).padStart(2, "0")')||!menuScript.includes('button.textContent')) errors.push("Menu superior não está ligado ao botão MENU e ao catálogo.");
if(!runtime.includes("baby-global-chat.js")) errors.push("Runtime global não carrega o chat BABY.");
if(!dynamic.includes("crypy-design-calendar.json")) errors.push("Design diário não está ligado ao calendário.");
if(!calendar.includes("crypy-events-calendar.json")) errors.push("Calendário global não está ligado aos eventos.");
const publicBabyChatUrl="https://baby-site-auth-production.up.railway.app/chat";
if(!babyChat.includes(publicBabyChatUrl)||!rootBabyChat.includes(publicBabyChatUrl)||!legacyBabyChat.includes(publicBabyChatUrl)) errors.push("HOME, widget global e rota legada não apontam para o BABY Chat público.");
if(babyChat.includes("CRYPY-13-CHATBOOTS/chat-global.html")) errors.push("Widget global ainda aponta para o chat legado.");
if(/\/api\/auth\/session|\/api\/baby\/prepare-response|\/api\/baby\/capture/.test(legacyBabyChat)) errors.push("Rota legada ainda contém fluxo de chat protegido por sessão.");
if(!babyKnowledge.includes("crypy-file-index.json")||!babyKnowledge.includes("existing.sourceSha === sourceSha")) errors.push("Indexador BABY não usa inventário público e cache incremental.");
if(!loader.includes("../assets/js/crypy-global-nav.js")) errors.push("Ponte das páginas legadas não carrega a navegação global.");
if(!fs.existsSync(path.join(repoRoot,"index.html"))) errors.push("HOME oficial index.html ausente.");
const indexPages=["index.html","index2.html","index3.html","index4.html","index5.html","index6.html","index7.html","index8.html"];
for(const file of indexPages) if(!fs.existsSync(path.join(repoRoot,file))) errors.push("Índice oficial ausente: "+file);
for(const file of indexPages) if(!nav.includes('file:"'+file+'"')) errors.push("Navegação não lista o índice: "+file);
if(!nav.includes('name:"LUCY",desc:"PDF de LUCY não localizado neste repositório",empty:true')) errors.push("A reserva de LUCY deve ser exibida sem link quebrado.");


const rootBeeRuntime=fs.readFileSync(path.join(repoRoot,"assets","crypy-nanobots.js"),"utf8");
const rootBeeCss=fs.readFileSync(path.join(repoRoot,"assets","crypy-nanobots.css"),"utf8");
const rootMicroClock=fs.readFileSync(path.join(repoRoot,"dev","micro-clock.js"),"utf8");
const rootHomeShim=fs.readFileSync(path.join(repoRoot,"dev","baby-chat-widget.js"),"utf8");
if(!nav.includes("crypy-nanobots.js")||!nav.includes("crypy-nanobots.css")) errors.push("Navegação global não carrega o enxame visual de nanobees.");
if(!rootBeeRuntime.includes("bee13.jpeg")||!rootBeeRuntime.includes("crypy-bee-gallery")||!rootBeeRuntime.includes("pointermove")||!rootBeeRuntime.includes("touchmove")) errors.push("Runtime não contém as 13 fotos, galeria e interação desktop/mobile.");
if(!rootBeeCss.includes(".crypy-bee-choice")||!rootBeeCss.includes("@media(max-width:600px)")) errors.push("Estilos responsivos da galeria de abelhas ausentes.");
if(!rootMicroClock.includes("../web3.1/assets/js/crypy-global-nav.js")) errors.push("Ponte raiz micro-clock não carrega o runtime global.");
if(!rootHomeShim.includes("../web3.1/assets/js/crypy-global-nav.js")||!rootHomeShim.includes("../web3.1/dev/baby-chat-widget.js")) errors.push("Ponte da HOME não preserva o chat e não carrega o enxame global.");
for(let i=1;i<=13;i++){
  const imagePath=path.join(repoRoot,"assets-bee","bee"+i+".jpeg");
  if(!fs.existsSync(imagePath)){errors.push("Foto da nanobee ausente: bee"+i+".jpeg");continue;}
  const bytes=fs.readFileSync(imagePath);
  if(bytes.toString("ascii",0,4)!=="RIFF"||bytes.toString("ascii",8,12)!=="WEBP") errors.push("Formato inesperado na foto bee"+i+".jpeg; esperado WebP.");
}
const officialHome=fs.readFileSync(path.join(repoRoot,"index.html"),"utf8");
if(!officialHome.includes("/dev/baby-chat-widget.js")) errors.push("HOME oficial deixou de carregar o widget/ponte global.");
for(let i=2;i<=8;i++){
  const html=fs.readFileSync(path.join(repoRoot,"index"+i+".html"),"utf8");
  if(!html.includes("./dev/micro-clock.js")) errors.push("Índice raiz "+i+" não carrega a ponte global.");
}
const pdfIndexWrapper=fs.readFileSync(path.join(repoRoot,"index9.html"),"utf8");
if(!pdfIndexWrapper.includes('./dev/micro-clock.js')) errors.push("Wrapper do índice PDF 9 não carrega a ponte global.");

if(errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("PASS: "+pageIndex.total+" páginas públicas; "+fileIndex.total+" arquivos públicos; "+total+" HTMLs no menu de 14 categorias; HDs e módulos internos excluídos; navegação, 8 índices HTML + wrapper PDF, 13 fotos WebP das nanobees, desktop/mobile, reserva LUCY, runtime, design, calendário e BABY conectados.");
