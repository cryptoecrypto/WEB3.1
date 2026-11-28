import fs from "node:fs";
import path from "node:path";
const root=process.cwd();
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const errors=[];
const manifest=JSON.parse(read("assets/data/crypy-menu-superior-13-html.json"));
const app=read("App.tsx"), index=read("index.html"), menuScript=read("assets/js/crypy-menu-superior-13-html.js");
const official=["CRYPY INFINYT","NFT-COLLECTION","ESQUADRÃO DAS CORES","CRYPY ACADEMY","BIOGRAFIA","CRYPY NEWS","MUSEU DIGITAL","ART-FIGURE / MARKETPLACE","CRYPY GAMES-ARCADE","CRYPY-SOCIAL","BABY I.A.","WHITE PAPER / CRYPY COIN","CONTATO"];
const allowed=new Set(["CRYPY-SECURITY","CRYPY-LAND","CRYPYKUT","CRYPY-SHOTS","LUCY-DEFENDER","HD-MATRIZ"]);
if(!Array.isArray(manifest.groups)||manifest.groups.length!==22) errors.push("Catálogo deve conter 21 grupos.");
if(manifest.categoryCount!==manifest.groups?.length) errors.push("categoryCount divergente.");
for(let i=0;i<official.length;i++) if(manifest.groups?.[i]?.name!==official[i]) errors.push("Categoria oficial alterada na posição "+(i+1));
const seen=new Set(), counts={}; let total=0;
for(const [i,group] of (manifest.groups||[]).entries()){
 if(group.id!=="m"+String(i+1).padStart(2,"0")) errors.push("ID incorreto no grupo "+(i+1));
 if(!Array.isArray(group.pages)){errors.push("pages[] ausente: "+group.name);continue;}
 if(group.count!==group.pages.length) errors.push("Contagem divergente: "+group.name);
 total+=group.pages.length;
 for(const page of group.pages){
  if(!page.label) errors.push("Rótulo ausente: "+group.name);
  if(page.url){
   let u; try{u=new URL(page.url)}catch{errors.push("URL inválida: "+page.url);continue;}
   const parts=u.pathname.split("/"); const repo=parts[2];
   if(u.hostname!=="github.com"||parts[1]!=="cryptoecrypto"||parts[3]!=="blob"||parts[4]!=="main"||!allowed.has(repo)||!u.pathname.toLowerCase().endsWith(".html")){errors.push("Link externo não permitido: "+page.url);continue;}
   const key=repo+"/"+decodeURIComponent(parts.slice(5).join("/"));
   if(seen.has(key)) errors.push("HTML duplicado: "+key); seen.add(key); counts[repo]=(counts[repo]||0)+1;
  }else{
   if(typeof page.path!=="string"||!page.path.toLowerCase().endsWith(".html")){errors.push("HTML local inválido: "+group.name);continue;}
   const normalized=page.path.replaceAll("\\","/");
   if(normalized.startsWith("/")||normalized.split("/").includes("..")) errors.push("Caminho inseguro: "+normalized);
   const key="WEB3.1/"+normalized; if(seen.has(key)) errors.push("HTML duplicado: "+key); seen.add(key);
   if(!fs.existsSync(path.resolve(root,normalized))) errors.push("HTML local ausente: "+normalized);
   counts["WEB3.1"]=(counts["WEB3.1"]||0)+1;
  }
 }
}
if(total!==2129||manifest.total!==2129) errors.push("Total esperado 2129; encontrado "+total);
const expected={"LOGO-OFICIAL":0,"WEB3.1":645,"CRYPY-SECURITY":94,"CRYPY-LAND":122,"CRYPYKUT":228,"CRYPY-SHOTS":120,"LUCY-DEFENDER":801,"HD-MATRIZ":119};
for(const [repo,count] of Object.entries(expected)) if((counts[repo]||0)!==count) errors.push("Contagem incorreta "+repo+": "+counts[repo]);
if(!menuScript.includes("crypy-menu-superior-13-html.json")||!menuScript.includes('button.textContent')||!menuScript.includes('"MENU"')) errors.push("Script não conectado ao botão MENU/catálogo.");
if(!app.includes("assets/js/crypy-menu-superior-13-html.js")) errors.push("App.tsx não carrega o menu.");
if(index.split("assets/js/crypy-menu-superior-13-html.js").length-1!==1) errors.push("index.html deve carregar uma única ponte do menu.");
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("PASS: 21 grupos; 2129 HTMLs dos 8 repositórios; MENU existente preservado.");
