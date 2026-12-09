import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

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
  "CRYPY INFINYT","CRYPY NEWS","ESQUADRÃO DAS CORES","CRYPY ACADEMY",
  "BIOGRAFIA","MUSEU DIGITAL","ART FIGURE / MARKETPLACE","NFT COLLECTION",
  "CRYPY-GAMES-ARCADE","BABY-IA","CRYPY-COIN","CONTATO","WHITE PAPER"
];
if(menuManifest.categoryCount!==13||!Array.isArray(menuManifest.groups)||menuManifest.groups.length!==13) errors.push("Catálogo superior não possui as 13 áreas oficiais.");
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
  if(group.name!==expected[i]) errors.push("Área ausente ou fora de ordem no catálogo oficial: "+expected[i]);
  previous=i;
}
if(menuManifest.total!==total) errors.push("Total do menu superior não confere.");
validateEntries(menuPaths,"Menu superior",true);
const regeditMenuRuntime=fs.readFileSync(path.resolve(root,"../assets/crypy-regedit-menu-runtime.js"),"utf8");
const homeEntry=fs.readFileSync(path.resolve(root,"../dev/baby-chat-widget.js"),"utf8");
const treeManifest=JSON.parse(fs.readFileSync(path.resolve(root,"../crypy-tree-main.json"),"utf8"));
const sharedModules=["crypy-bee-evolution.js","crypy-bee-registry.js","crypy-nanobee-cognition.v1.js","crypy-nanobee-swarm-runtime.v1.js","crypy-hive-life.v1.js","crypy-hive-workers.v1.js","crypy-hive-thought-engine.v1.js","crypy-hive-command-panel.js","crypy-hive-evolution-control.js","crypy-rgb-quantum.js","crypy-temas.js","crypy-settings-hub.js","crypy-mobile-menu.js","crypy-regedit-menu-runtime.js"];
if(sharedModules.some(module=>!nav.includes(module))) errors.push("Navegação global não carrega todos os módulos compartilhados atuais.");
if(!regeditMenuRuntime.includes("crypy-menu-superior-13-html.json")||!regeditMenuRuntime.includes("crypy-tree-main.json")||!regeditMenuRuntime.includes("EXPLORADOR · REGEDIT")||!regeditMenuRuntime.includes("startsUpper")) errors.push("Menu oficial ou árvore REGEDIT não está ligado ao catálogo/manifesto.");
if(!homeEntry.includes("crypy-global-nav.js")||!homeEntry.includes("baby-global-chat.js")) errors.push("Ponto de entrada da HOME não carrega navegação e chat BABY.");
if(treeManifest.schema!=="crypy-web31-tree-v1"||treeManifest.truncated||!Array.isArray(treeManifest.entries)) errors.push("Manifesto da árvore REGEDIT inválido ou incompleto.");
const publicBabyChatUrl="https://baby-site-auth-production.up.railway.app/chat";
if(!babyChat.includes(publicBabyChatUrl)||!rootBabyChat.includes(publicBabyChatUrl)||!legacyBabyChat.includes(publicBabyChatUrl)) errors.push("HOME, widget global e rota legada não apontam para o BABY Chat público.");
if(babyChat.includes("CRYPY-13-CHATBOOTS/chat-global.html")) errors.push("Widget global ainda aponta para o chat legado.");
if(/\/api\/auth\/session|\/api\/baby\/prepare-response|\/api\/baby\/capture/.test(legacyBabyChat)) errors.push("Rota legada ainda contém fluxo de chat protegido por sessão.");
if(!babyKnowledge.includes("crypy-file-index.json")||!babyKnowledge.includes("existing.sourceSha === sourceSha")) errors.push("Indexador BABY não usa inventário público e cache incremental.");
if(!loader.includes("../assets/js/crypy-global-nav.js")) errors.push("Ponte das páginas legadas não carrega a navegação global.");
if(!fs.existsSync(path.join(repoRoot,"index.html"))) errors.push("HOME oficial index.html ausente.");
const indexPages=["index.html","index2.html","index3.html","index4.html","index5.html","index6.html","index7.html","index8.html"];
for(const file of indexPages) if(!fs.existsSync(path.join(repoRoot,file))) errors.push("Índice oficial ausente: "+file);

const cognitionSource=fs.readFileSync(path.join(repoRoot,"assets","crypy-nanobee-cognition.v1.js"),"utf8");
const hivePanelSource=fs.readFileSync(path.join(repoRoot,"assets","crypy-hive-command-panel.js"),"utf8");
const cognitionContext={window:{}};
vm.runInNewContext(cognitionSource,cognitionContext,{timeout:5000});
const cognition=cognitionContext.window.CRYPY_NANOBEE_COGNITION;
if(!cognition||typeof cognition.motorMatrix!=="function"||typeof cognition.runMotor!=="function") {
  errors.push("Motor suite das nanobees não foi exposta pelo núcleo cognitivo.");
} else {
  const matrix=cognition.motorMatrix();
  const motorStatus=cognition.motorStatus();
  const expectedBees=["MEL","VIVA","LUA","FLOR","FAÍSCA","ECO","LIA","BIT","PRISMA","NOVA","AURA","LUCY","BABY"];
  const actualBees=cognition.identities().map(bee=>bee.name);
  const expectedMotors=["creativity","resilience","memory","learning","reasoning","planning","perception","communication","collaboration","adaptation","verification","security","evolution"];
  if(JSON.stringify(actualBees)!==JSON.stringify(expectedBees)) errors.push("As 13 identidades oficiais não estão na ordem definida.");
  if(matrix.length!==13||matrix.some(row=>row.motors.length!==13||row.motorCount!==13)) errors.push("Nem todas as 13 abelhas possuem 13 instâncias de motores.");
  if(motorStatus.baseBeeMotorInstances!==169||motorStatus.totalInstances!==30927||motorStatus.registeredInstances!==30927) errors.push("A matriz deve registrar 169 combinações base e 30.927 atribuições lógicas (2.379 unidades × 13 motores).");
  if(matrix.some(row=>JSON.stringify(row.motors.map(m=>m.id))!==JSON.stringify(expectedMotors))) errors.push("Catálogo de motores incompleto ou fora da ordem oficial.");
  if(!hivePanelSource.includes("hive.motorMatrix()")||!hivePanelSource.includes("hive.runMotor")) errors.push("Painel da Colmeia não exibe/testa os motores individuais.");
  if(!nav.includes("20261207-motors169-v1")) errors.push("Carregador global não atualizou o cache dos 169 motores.");
  if(!errors.length) {
    let executed=0;
    for(const bee of matrix) {
      for(const motor of bee.motors) {
        const next=matrix[(matrix.indexOf(bee)+1)%matrix.length];
        const result=await cognition.runMotor(bee.beeId,motor.id,{
          question:"Teste local do motor "+motor.name+" para "+bee.beeName,
          goal:"Teste de planejamento e análise",text:"Teste local sem segredo",
          error:"falha simulada controlada",outcome:"teste local concluído",
          maxRetries:1,idempotent:true,
          evidence:[{source:"teste automatizado local",approved:true,confidence:0.95}],
          authorized:true,toBeeId:next.beeId,source:"teste automatizado local"
        });
        if(!result) throw new Error("Motor sem retorno: "+bee.beeName+"/"+motor.id);
        executed++;
      }
    }
    if(executed!==169) errors.push("Teste funcional executou "+executed+" motores em vez de 169.");
    else console.log("PASS: 13 abelhas × 13 motores = 169 instâncias; 169 testes locais concluídos.");
  }
}

const rootHome=fs.readFileSync(path.join(repoRoot,"index.html"),"utf8");
if(!rootHome.includes("cryptoecrypto.github.io/WEB3.1/dev/baby-chat-widget.js")) errors.push("HOME oficial não referencia o ponto de entrada global existente.");

if(errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("PASS: "+pageIndex.total+" páginas públicas; "+fileIndex.total+" arquivos públicos; "+total+" HTMLs nas 13 áreas oficiais; HDs e módulos internos excluídos; HOME, REGEDIT, árvore de pastas maiúsculas, navegação global e BABY conectados.");
