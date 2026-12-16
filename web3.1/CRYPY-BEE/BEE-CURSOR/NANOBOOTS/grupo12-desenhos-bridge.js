/* CRYPY GRUPO 12 — ponte de desenho procedural para nanoField/BEEV13.
   Usa pontos existentes; não cria novas abelhas nem altera o relógio.
   Requer somente o navegador, sem rede ou novas dependências. */
(function(root){
 "use strict";
 const PALETTES=["#FFD700","#FF2D2D","#E8E8E8","#FF69B4","#FF8C00","#00FF7F","#00FFFF","#2D7DFF","#FF00FF","#9B30FF","#FFC300","#00FFAA","#00FF41"];

 // NANO-RANDOM (Sensei, 2026-12-16): motor exclusivo de aleatoriedade.
 // Ordem dos desenhos aleatoria, sem padrao: saco embaralhado (shuffle-bag)
 // nao repete item ate esgotar o conjunto; semente do relogio+cripto do navegador.
 const nanoRandom=(()=>{
  let seed=(Date.now()^0x9e3779b9)>>>0;
  try{const a=new Uint32Array(1);root.crypto.getRandomValues(a);seed^=a[0]}catch{}
  const bags=new Map();
  function rng(){seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}
  function pick(name,n){ // indice 0..n-1 sem repetir ate esgotar
   let bag=bags.get(name);
   if(!bag||bag.n!==n||!bag.items.length){
    const items=Array.from({length:n},(_,i)=>i);
    for(let i=n-1;i>0;i--){const j=Math.floor(rng()*(i+1));[items[i],items[j]]=[items[j],items[i]]}
    bag={n,items};bags.set(name,bag);
   }
   return bag.items.pop();
  }
  function shuffle(list){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  return {rng,pick,shuffle};
 })();
 root.CRYPY_NANO_RANDOM={motor:"NANO-RANDOM",aleatorio:true,semPadrao:true,pick:nanoRandom.pick,shuffle:nanoRandom.shuffle};
 let lastExternal=null,externalAt=0;
 const expectedOrigin=root.location&&root.location.origin;
 const now=()=>root.performance&&typeof root.performance.now==="function"?root.performance.now():Date.now();
 async function fetchBounded(url,{asJSON=false,...options}={}){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{const response=await root.fetch(url,{...options,signal:controller.signal});
   if(!response.ok)throw Error("HTTP "+response.status);
   return await (asJSON?response.json():response.text());
  }finally{clearTimeout(timer)}
 }
 // PERFORMANCE V13: não inicia trabalho de rede quando a página está oculta.
 function networkReady(){return !root.document?.hidden&&root.navigator?.onLine!==false}
 async function decodeBounded(img,url){
  let timer;
  try{
   img.decoding="async";
   img.src=url;
   await Promise.race([img.decode(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Timeout de imagem")),15000)})]);
  }catch(error){img.removeAttribute("src");throw error}
  finally{clearTimeout(timer)}
 }
 function readFrame(d){
  if(!d||d.type!=="CRYPY_GRUPO12_DESENHO"||d.version!==1||d.source!=="GRUPO12"||
     !Number.isSafeInteger(d.image)||d.image<1||d.logicalPopulation!==299169||
     !Array.isArray(d.points)||d.points.length!==6000)return null;
  const points=new Array(d.points.length);
  for(let i=0;i<d.points.length;i++){
   const p=d.points[i];
   // The current 900×600 generators can extend up to 45px beyond the crop.
   if(!Array.isArray(p)||p.length!==3||!Number.isFinite(p[0])||!Number.isFinite(p[1])||
      p[0]<-64||p[0]>964||p[1]<-64||p[1]>664||typeof p[2]!=="string"||!/^#[0-9a-f]{6}$/i.test(p[2]))return null;
   points[i]=Object.freeze([p[0],p[1],p[2]]);
  }
  return Object.freeze({type:d.type,version:d.version,source:d.source,image:d.image,logicalPopulation:d.logicalPopulation,points:Object.freeze(points)});
 }
 if(expectedOrigin&&expectedOrigin!=="null"&&typeof BroadcastChannel!=="undefined"){
  try{const channel=new BroadcastChannel("crypy-grupo12-desenhos");
   channel.onmessage=function(event){
    if(event.origin!==expectedOrigin)return;
    const frame=readFrame(event.data);
    if(frame){lastExternal=frame;externalAt=now()}
   };
  }catch(e){}
 }
 // Álbum original: leitura local, uma fotografia por vez, sem criar partículas.
 let albumFrame=null, albumPro=null, albumBusy=false, albumNext=0, albumFiles=[], albumIndex=0, albumId=0;
 let lastMove=now();
 const scriptUrl=root.document&&root.document.currentScript&&root.document.currentScript.src;
 if(scriptUrl&&root.addEventListener)root.addEventListener("pointermove",()=>{lastMove=now()},{passive:true});
 async function loadAlbum(){
  if(!scriptUrl||albumBusy||now()<albumNext||!networkReady())return;
  albumBusy=true;
  try{
   const base=new URL("../../../ALBUM-CRYPY-ARVORE-DA-VIDA/",scriptUrl);
   if(!albumFiles.length){
    const catalog=await fetchBounded(new URL("catalogo-arvore-da-vida.json",base),{asJSON:true,cache:"force-cache"});
    albumFiles=Array.from(new Set(catalog.items.filter(v=>v&&!v.duplicateOf&&typeof v.file==="string"&&!/[\\/]/.test(v.file)&&/\.(jpg|jpeg|png|webp|gif|jfif)$/i.test(v.file)).map(v=>v.file)));
    if(!albumFiles.length)throw Error("album vazio");
   }
   const file=albumFiles[nanoRandom.pick("album",albumFiles.length)]; // ordem aleatoria, sem padrao
   const img=new root.Image();
   await decodeBounded(img,new URL(encodeURIComponent(file),base).href);
   // ESPELHO EXATO (Sensei, 2026-12-15): grade fina 160x100, uma foto por vez,
   // cor da particula = cor media real do pixel amostrado, sem recolorir.
   const canvas=root.document.createElement("canvas");
   canvas.width=160;canvas.height=100;
   const ctx=canvas.getContext("2d",{willReadFrequently:true});
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
   const scale=Math.min(160/img.naturalWidth,100/img.naturalHeight);
   const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
   ctx.drawImage(img,(160-w)/2,(100-h)/2,w,h);
   const pixels=ctx.getImageData(0,0,160,100).data,photo=[];
   for(let i=0;i<16000;i++){
    const k=i*4;
    if(pixels[k+3]<128)continue;
    const color="#"+[pixels[k],pixels[k+1],pixels[k+2]].map(v=>v.toString(16).padStart(2,"0")).join("");
    // Escala uniforme nos dois eixos: forma e proporcao fieis a foto original.
    photo.push([(i%160-79.5)/80,(49.5-Math.floor(i/160))/80,color]);
   }
   ++albumId; // albumFrame do feed antigo nao e mais construido (performance)
   if(photo.length)albumPro={key:"arvore-da-vida:"+albumId,kind:"photo",exact:true,points:photo,file,
    label:"Árvore da Vida · espelho exato · "+file};
   albumNext=now()+8000;
  }catch(e){albumNext=now()+8000}
  finally{albumBusy=false}
 }
 // HOLOGRAM 3D PRO: malhas de pontos paramétricas, projeção perspectiva e RGB por profundidade.
 let holoFrame=null,holoTick=-1,holoModel=-1,holoMesh=[];
 const meshCache=new Map();
 function mesh(model){
  if(meshCache.has(model))return meshCache.get(model);
  const result=Array.from({length:6000},(_,i)=>{
   const u=(i+.5)/6000,a=i*2.399963229728653,b=2*Math.PI*((i*0.61803398875)%1);
   const z=2*u-1,r=Math.sqrt(1-z*z),c=Math.cos(a),s=Math.sin(a);
   switch(model){
    case 0:return [r*c,z,r*s];
    case 1:return [(.72+.28*Math.cos(b))*c,.28*Math.sin(b),(.72+.28*Math.cos(b))*s];
    case 2:return [.75*Math.cos(a),z,.75*Math.sin(a)];
    case 3:return [(1-u)*c,2*u-1,(1-u)*s];
    case 4:return [u*c,.18*Math.sin(a*3),u*s];
    case 5:return [.7*c,z,.7*s*Math.cos(b)];
    case 6:return [r*c*(.8+.2*Math.cos(5*a)),z,r*s*(.8+.2*Math.cos(5*a))];
    case 7:return [Math.sin(a)*(1+.25*Math.cos(b))*.7,.25*Math.sin(b),Math.cos(2*a)*.7];
    case 8:return [Math.cos(a)*(.65+.25*Math.cos(b)),Math.sin(a)*(.65+.25*Math.cos(b)),.25*Math.sin(b)];
    case 9:return [r*c,z,r*s*.35];
    case 10:return [Math.cos(a)*u,Math.sin(a)*u,z*.3];
    case 11:return [Math.sin(a)*.8,Math.sin(2*a)*.7,Math.cos(b)*.4];
    default:return [r*c,z,r*s*(.65+.35*Math.sin(7*a))];
   }
  });
  meshCache.set(model,result);return result;
 }
 function hologram(elapsed){
  const tick=Math.floor(elapsed/50),model=Math.floor(elapsed/8000)%13;
  if(holoFrame&&tick===holoTick)return holoFrame;
  if(model!==holoModel){holoMesh=mesh(model);holoModel=model}
  holoTick=tick;
  const a=elapsed*.00055,c=Math.cos(a),s=Math.sin(a),ct=Math.cos(.32),st=Math.sin(.32);
  const points=holoMesh.map(([x,y,z],i)=>{
   const X=x*c+z*s,Z=z*c-x*s,Y=y*ct-Z*st,D=y*st+Z*ct;
   const p=3.8/(3.8-D),h=(i/6000+elapsed*.00008+D*.13+2)%1;
   const light=.55+.45*Math.max(0,Math.min(1,(D+1.4)/2.8));
   const rgb=[0,4,2].map(k=>Math.round(255*light*(.18+.82*Math.max(0,Math.min(1,Math.abs((h*6+k)%6-3)-1)))).toString(16).padStart(2,"0")).join("");
   return [450+X*205*p,300+Y*205*p,"#"+rgb];
  });
  holoFrame=readFrame({type:"CRYPY_GRUPO12_DESENHO",version:1,source:"GRUPO12",image:model+1,logicalPopulation:299169,points});
  return holoFrame;
 }
 // Token holograms: use the project's original token artwork, not generic shapes.
 let tokenMesh=null,tokenKey="",tokenBusy=false,tokenRetry=0,tokenFrame=null,tokenTick=-1;
 const tokenMeshCache=new Map();
 async function loadToken(key){
  if(tokenMeshCache.has(key)){tokenMesh=tokenMeshCache.get(key);tokenKey=key;tokenTick=-1;return}
  if(tokenBusy||now()<tokenRetry||!networkReady())return;
  tokenBusy=true;
  try{
   const base=new URL("../../../ALBUM-CRYPY-ARVORE-DA-VIDA/",scriptUrl);
   const img=new root.Image();await decodeBounded(img,new URL(key==="USDT"?"avatarusdt.jpeg":key+".webp",base).href);
   const canvas=root.document.createElement("canvas");canvas.width=100;canvas.height=100;
   const ctx=canvas.getContext("2d",{willReadFrequently:true});
   const scale=Math.min(100/img.naturalWidth,100/img.naturalHeight);
   const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
   ctx.drawImage(img,(100-w)/2,(100-h)/2,w,h);
   const data=ctx.getImageData(0,0,100,100).data,mesh=[];
   for(let i=0;i<10000;i++){
    const k=i*4,x=(i%100-49.5)/50,y=(Math.floor(i/100)-49.5)/50;
    if(data[k+3]<128||x*x+y*y>1)continue;
    mesh.push([x,y,"#"+[data[k],data[k+1],data[k+2]].map(v=>v.toString(16).padStart(2,"0")).join("")]);
   }
   if(!mesh.length)throw Error("token vazio");
   tokenMeshCache.set(key,mesh);tokenMesh=mesh;tokenKey=key;tokenTick=-1;
  }catch(e){tokenRetry=now()+3000}
  finally{tokenBusy=false}
 }
 function tokenHologram(elapsed){
  const key=["BTC","ETH","USDT"][Math.floor(elapsed/8000)%4%3];
  if(tokenKey!==key){void loadToken(key);return tokenFrame}
  const tick=Math.floor(elapsed/50);
  if(tokenFrame&&tokenTick===tick)return tokenFrame;
  tokenTick=tick;
  const a=elapsed*.0008,c=Math.cos(a),s=Math.sin(a);
  const points=Array.from({length:6000},(_,i)=>{
   const [x,y,color]=tokenMesh[Math.floor(i*tokenMesh.length/6000)];
   const z=i%2?.045:-.045,D=z*c-x*s,p=4/(4-D);
   return [450+(x*c+z*s)*220*p,300+y*220*p,color];
  });
  tokenFrame=readFrame({type:"CRYPY_GRUPO12_DESENHO",version:1,source:"GRUPO12",image:1+["BTC","ETH","USDT"].indexOf(key),logicalPopulation:299169,points});
  return tokenFrame;
 }
 // Universal projection for original album and incoming generator frames.
 let projectedSource=null,projectedTick=-1,projectedFrame=null;
 function projectFrame(frame,time){
  if(!frame)return null;
  const tick=Math.floor(time/50);
  if(frame===projectedSource&&tick===projectedTick)return projectedFrame;
  const a=time*.00055,co=Math.cos(a),si=Math.sin(a);
  const points=frame.points.map(([px,py,color],i)=>{
   const x=(px-450)*.72,y=(py-300)*.72,z=(i%2?1:-1)*9;
   const depth=z*co-x*si,p=1500/(1500-depth);
   return [450+(x*co+z*si)*p,300+y*p,color];
  });
  projectedSource=frame;projectedTick=tick;
  projectedFrame=readFrame({...frame,points});
  return projectedFrame;
 }
 // Piloto NANO-BEE → Grupo 12. Um padrão confirmado por navegador; sem servidor.
 const pendingKey="crypy:bee:g12:pending:v1", savedKey="crypy:bee:g12:confirmed:v1";
 const maxMemoryBytes=260000;
 const g12Path=(url)=>url.pathname.endsWith("/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO12.html");
 const isPilotGroup=()=>{try{const url=new URL(root.location.href);return g12Path(url)&&url.searchParams.get("memoria")==="1"}catch{return false}};
 const isBee=()=>root.location?.pathname?.endsWith("/CRYPY-BEE/NANO-BEE.html");
 const isHome=()=>typeof scriptUrl==="string"&&!!root.document?.getElementById("view")&&/\/(?:index\.html)?$/.test(root.location.pathname);
 function getStorage(key){const v=root.localStorage.getItem(key);return v&&v.length<=maxMemoryBytes?v:null}
 function validOffer(offer){
  if(!offer||offer.schema!==1||offer.publisher!=="NANO-BEE"||offer.recipient!=="GRUPO12"||
     !/^[0-9a-f-]{36}$/.test(offer.id||"")||!Number.isSafeInteger(offer.createdAt)||offer.createdAt<1||
     !/^[0-9a-f]{64}$/.test(offer.digest||""))return null;
  const frame=readFrame(offer.frame);if(!frame)return null;
  return {schema:1,publisher:"NANO-BEE",recipient:"GRUPO12",id:offer.id,createdAt:offer.createdAt,digest:offer.digest,frame};
 }
 async function hashOffer(offer){
  const wire=JSON.stringify([offer.id,offer.createdAt,offer.frame]);
  const result=await root.crypto.subtle.digest("SHA-256",new TextEncoder().encode(wire));
  return Array.from(new Uint8Array(result),x=>x.toString(16).padStart(2,"0")).join("");
 }
 const parse=value=>{try{return JSON.parse(value)}catch{return null}};
 async function verified(offer){
  const record=validOffer(offer);
  return record&&await hashOffer(record)===record.digest?record:null;
 }
 function setExact(key,text){
  if(text.length>maxMemoryBytes)throw new Error("Padrão maior que o limite local.");
  root.localStorage.setItem(key,text);
  if(getStorage(key)!==text)throw new Error("O navegador não confirmou a gravação.");
 }
 async function register(frame){
  if(!isBee())throw new Error("Este registro precisa vir da NANO-BEE.");
  frame=readFrame(frame);if(!frame)throw new Error("Grupo 12 não forneceu os 6.000 pontos válidos.");
  const offer={schema:1,publisher:"NANO-BEE",recipient:"GRUPO12",id:root.crypto.randomUUID(),createdAt:Date.now(),frame};
  offer.digest=await hashOffer(offer);
  setExact(pendingKey,JSON.stringify(offer));
  return offer.id;
 }
 async function receive(id){
  if(!isPilotGroup())throw new Error("Recebimento restrito ao Grupo 12 do piloto.");
  const wire=getStorage(pendingKey), offered=await verified(parse(wire));
  if(!offered||offered.id!==id||getStorage(pendingKey)!==wire)throw new Error("Versão inválida ou substituída antes do recebimento.");
  const receipt={recipient:"GRUPO12",receivedAt:Math.max(Date.now(),offered.createdAt),digest:offered.digest,id:offered.id,points:offered.frame.points.length};
  setExact(savedKey,JSON.stringify({offer:offered,receipt}));
  if(getStorage(pendingKey)===wire)root.localStorage.removeItem(pendingKey);
  return receipt;
 }
 async function restored(){
  const saved=parse(getStorage(savedKey));
  if(!saved)return null;
  const r=saved.receipt, record=await verified(saved.offer);
  if(!record||!r||r.id!==record.id||r.digest!==record.digest||r.recipient!=="GRUPO12"||r.points!==6000||
     !Number.isSafeInteger(r.receivedAt)||r.receivedAt<record.createdAt)return null;
  return {record,receipt:r};
 }
 let remembered=null,replayedId=null,check=0;
 async function hydrate(){
  const current=++check;
  try{const saved=await restored();if(current===check)remembered=saved?.record??null}
  catch{if(current===check)remembered=null}
 }
 if(isHome()){
  void hydrate();
  root.addEventListener("storage",e=>{if(e.key===savedKey||e.key===null)void hydrate()});
 }
 const memory=Object.freeze({register,receive,restored,lastReplay:()=>replayedId});
 const getExternal=()=>{
  // Modelo antigo pontilhado excluido por autorizacao do Sensei (2026-12-15):
  // os desenhos vivem no painel holografico; o nanoField nao recebe mais o feed pontilhado.
  return null;
  const idle=now()-lastMove;
  if(scriptUrl&&idle>=3000){
   const elapsed=idle-3000;
   if(remembered&&remembered.id!==replayedId){
    const restoredFrame=projectFrame(remembered.frame,elapsed);
    if(restoredFrame){replayedId=remembered.id;return restoredFrame}
   }
   // Alterna hologramas e fotografias originais, sem perder o álbum.
   if(Math.floor(elapsed/8000)%4===3){void loadAlbum();if(albumFrame)return projectFrame(albumFrame,elapsed)}
   return tokenHologram(elapsed)||hologram(elapsed);
  }
  return idle>=3000&&lastExternal&&now()-externalAt<15000?projectFrame(lastExternal,idle-3000):null;
 };
 // Original sources for the separate GPU projection; the legacy bridge is left intact.
 let proMesh=null,proModel=-1,proSavedId=null,proSavedUntil=0;
 // Árvore da Vida: uma geometria autoral, sem incorporar imagens externas.
 // Cada amostra traz XYZ, cor, ordem de ramificação e camada da copa/raízes.
 let treePoints=null;
 function lifeTree(){
  if(treePoints)return treePoints;
  const rng=random(0x51da103c),points=[],gold=["#fdbd4b","#ffe7a0","#ffc86a","#e08532","#fff1bf"];
  const mix=(a,b,t)=>a+(b-a)*t;
  const xyz=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t));
  const rays=13,angle=2*Math.PI/rays;
  function tube(a,b,width,tip,n,wAxis,vAxis){
   const v=b.map((q,i)=>q-a[i]),vLen=Math.hypot(...v)||1;
   const n0=v.map(x=>x/vLen),ref=Math.abs(n0[1])>.85?[1,0,0]:[0,1,0];
   const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
   const n1=cross(n0,ref),l=Math.hypot(...n1);
   for(let i=0;i<3;i++)n1[i]/=l;
   const n2=cross(n0,n1);
   for(let i=0;i<n;i++){
    const t=(i+rng())/n,az=rng()*Math.PI*2,co=Math.cos(az),si=Math.sin(az);
    const r=mix(width,tip,t)*Math.sqrt(rng());
    const p=xyz(a,b,t).map((k,j)=>k+r*(n1[j]*co+n2[j]*si));
    points.push([...p,gold[i%gold.length],wAxis*(.52+.48*t)+.19*co,vAxis+.22*si]);
   }
  }
  const joints=[[0,-.63,0],[-.038,-.24,.025],[.025,.06,-.015],[0,.36,.015],[.018,.76,.035]];
  for(let j=0;j<4;j++)tube(joints[j],joints[j+1],.109-j*.019,.082-j*.018,260,0,.1*j);
  for(let i=0;i<rays;i++){
   const az=i*angle+.08*rng(),x=Math.cos(az),z=.71*Math.sin(az),wAxis=Math.sin(az),vAxis=Math.cos(az);
   const rootTip=[x*(.52+.41*rng()),-.94+.08*rng(),z*(.63+.22*rng())];
   const knuckle=[rootTip[0]*.48,-.76,rootTip[2]*.47];
   tube(joints[0],knuckle,.045,.028,32,wAxis,-.6+vAxis*.25);
   tube(knuckle,rootTip,.024,.004,52,wAxis,-.72+vAxis*.18);
   const stem=joints[1+i%3],elbow=[x*(.30+.13*rng()),.38+.18*rng(),z*.39];
   const end=[x*(.66+.20*rng()),.60+.25*rng(),z*(.70+.22*rng())];
   tube(stem,elbow,.046,.031,50,wAxis,vAxis*.4);
   tube(elbow,end,.031,.009,70,wAxis,vAxis*.52);
   for(let j=0;j<3;j++){
    const leafAngle=az+(j-1)*.48,side=.75+.19*rng();
    const leaf=[side*Math.cos(leafAngle),.70+.22*rng(),side*.65*Math.sin(leafAngle)];
    tube(xyz(elbow,end,.56+j*.14),leaf,.015,.002,34,wAxis,vAxis*.62);
    for(let k=0;k<57;k++){
     const u=2*rng()-1,b=rng()*Math.PI*2,r=.18*Math.cbrt(rng()),d=Math.sqrt(1-u*u);
     points.push([leaf[0]+r*d*Math.cos(b),leaf[1]+r*u,leaf[2]+r*d*Math.sin(b),gold[(j+k+1)%gold.length],
                  .73*wAxis+.36*u,.74*vAxis+.39*Math.sin(b)]);
    }
   }
  }
  return treePoints=points;
 }
 function treeMode(cycle){
  const phase=cycle,step=Math.min(2,Math.floor(phase/4000));
  const fade=Math.max(0,Math.min(1,(phase%4000)/780));
  return {key:"arvore-modelo",kind:"tree",points:lifeTree(),name:"Árvore da Vida",
          mode:3+step,four:step===0?0:step===1?fade:1,five:step===2?fade:0,age:step===1?phase%4000:4000};
 }
 const atlasKey="crypy:nano:atlas-step:v1";
 let atlas=null,atlasBlock=-1,atlasOutput=null,atlasStep=0;
 function registerProjectionAtlas(provider){
  if(typeof provider!=="function"||!isHome()||atlas)return;
  atlas=provider;
  try{const v=Number(root.localStorage.getItem(atlasKey));if(Number.isInteger(v)&&v>=0&&v<3887)atlasStep=v}catch{}
 }
 function atlasDrawing(block){
  if(!atlas)return null;
  if(block!==atlasBlock){
   const model=nanoRandom.pick("atlas-modelo",23),variant=nanoRandom.pick("atlas-variante",169),points=atlas(model,variant);
   atlasBlock=block;
   atlasOutput=Array.isArray(points)&&points.length>0?{key:"atlas:"+model+":"+variant,kind:"atlas",points,label:"Desenho "+(model+1)+"/23 · Variação "+(variant+1)+"/169"}:null;
   if(atlasOutput)atlasStep++; // sem padrao sequencial: NANO-RANDOM decide
  }
  return atlasOutput;
 }

 // NANOGRAMA / NANOGRAMA2 — fontes originais para o MESMO projetor do cursor.
 // Não injeta outro canvas, iframe ou enxame; só fornece geometrias ao GPU projector.
 const nanoPath=scriptUrl?new URL("../../NANORAMA/NANOGRAMA.html",scriptUrl):null;
 let nanoImages=null,nanoLoading=false,nanoError="",nanoPhoto=null,nanoPhotoId=-1,nanoRetry=0;
 let nano2Sequence=-1,nano2Cache=null;
 function photoSample(img,id){
   const canvas=root.document.createElement("canvas");
   canvas.width=160;canvas.height=100;
   const cx=canvas.getContext("2d",{willReadFrequently:true});
   if(!cx)return null;
   const scale=Math.min(160/img.naturalWidth,100/img.naturalHeight);
   const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
   cx.clearRect(0,0,160,100);
   cx.drawImage(img,(160-dw)/2,(100-dh)/2,dw,dh);
   const rgba=cx.getImageData(0,0,160,100).data,pts=[];
   for(let y=0;y<100;y++)for(let x=0;x<160;x++){
     const i=(y*160+x)*4,r=rgba[i],g=rgba[i+1],b=rgba[i+2];
     // Mesmo critério cromático de NANOGRAMA: preservar só os pixels visíveis.
     if(rgba[i+3]<128||(r+g+b)/3<8)continue;
     pts.push([(x-79.5)/80,(49.5-y)/80,
       "#"+[r,g,b].map(v=>v.toString(16).padStart(2,"0")).join("")]);
   }
   return pts.length?{key:"nanograma:imagem:"+id,kind:"photo",exact:true,
      file:"NANOGRAMA.html",label:"NANOGRAMA · IMAGEM "+(id+1)+"/15",points:pts}:null;
 }
 async function loadNanoImages(){
   if(nanoImages||nanoLoading||!nanoPath||now()<nanoRetry||!networkReady())return;
   nanoLoading=true;
   try{
     const html=await fetchBounded(nanoPath,{cache:"force-cache"}),images=[];
     const re=/<img\s+id="f(\d+)"\s+src="(data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+)"/g;
     let match;
     while((match=re.exec(html))!==null){
       const id=Number(match[1]);
       if(id>=0&&id<15)images[id]=match[2];
     }
     if(images.filter(Boolean).length!==15)throw Error("15 imagens originais não encontradas");
     nanoImages=images;
   }catch(error){nanoError=String(error?.message||error);nanoImages=null;nanoRetry=now()+15000}
   finally{nanoLoading=false}
 }
 let nanoSlot=-1;
 function nanoPhotoSource(elapsed){
   if(!nanoImages){void loadNanoImages();return null}
   const slot=Math.floor(elapsed/8000);
   if(slot!==nanoSlot){nanoSlot=slot;nanoPhotoId=-2}
   const id=nanoPhotoId>=0?nanoPhotoId:nanoRandom.pick("nanograma",15);
   if(id!==nanoPhotoId){
     nanoPhotoId=id;nanoPhoto=null;
     const img=new root.Image();
     img.onload=()=>{if(nanoPhotoId===id)try{nanoPhoto=photoSample(img,id)}catch(e){nanoError=String(e)}};
     img.onerror=()=>{nanoError="Imagem NANOGRAMA "+id+" indisponível"};
     img.src=nanoImages[id];
   }
   return nanoPhoto;
 }
 // Porta as 50 formas estáticas e 50 formas animadas do NANOGRAMA2
 // para um atlas tridimensional único, sem instanciar a app React original.
 let nano2Slot=-1;
 function nano2Drawing(elapsed){
   const slot=Math.floor(elapsed/8000);
   if(slot!==nano2Slot){nano2Slot=slot;nano2Sequence=nanoRandom.pick("nanograma2",100)}
   const sequence=nano2Sequence;
   if(sequence===nano2Sequence&&nano2Cache)return nano2Cache;
   const engine=sequence+1,video=engine>50,m=(engine-1)%50;
   const pts=[],count=3600,TAU=Math.PI*2,petals=3+m%8,turns=1+m%6*.5;
   for(let i=0;i<count;i++){
     const u=(i+.5)/count,a=u*TAU,t=u*TAU*turns,mode=m%10;
     let x=0,y=0,rad=1;
     if(!video){
       if(mode===1){x=Math.pow(Math.sin(a),3);
         y=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16}
       else if(mode===2){rad=.45+.55*Math.abs(Math.cos(a*2.5));x=Math.cos(a)*rad;y=Math.sin(a)*rad}
       else if(mode===3){rad=.15+.85*u;x=Math.cos(t)*rad;y=Math.sin(t)*rad}
       else if(mode===4){rad=.55+.4*Math.cos(a*petals);x=Math.cos(a)*rad;y=Math.sin(a)*rad}
       else if(mode===5){x=((i*37)%32)/16-1;y=((i*53)%32)/16-1}
       else if(mode===6){x=Math.cos(a)/(1+Math.sin(a)**2);y=Math.sin(a)*Math.cos(a)/(1+Math.sin(a)**2)}
       else if(mode===7){rad=.82+.18*Math.sin(a*6+m);x=Math.cos(a)*rad;y=Math.sin(a)*rad}
       else if(mode===8){rad=u*(.7+.3*Math.sin(a*3));x=Math.cos(a*3)*rad;y=Math.sin(a*3)*rad}
       else if(mode===9){rad=.88+.12*Math.sin(a*3);x=Math.cos(a)*rad+.18;y=Math.sin(a)*rad}
       else{x=Math.cos(t);y=Math.sin(t)}
     }else{
       if(mode===0){rad=.3+.6*Math.abs(Math.sin(u*3+m));x=Math.cos(a)*rad;y=Math.sin(a)*rad}
       else if(mode===1){x=Math.cos(a)*.9+.1*Math.sin(u*9);y=Math.sin(a*2)*.5}
       else if(mode===2){rad=.2+.7*u;x=Math.cos(a*3)*rad;y=Math.sin(a*3)*rad}
       else if(mode===3){x=(u-.5)*1.8;y=Math.sin(u*12)*.55}
       else if(mode===4){rad=.55+.35*Math.sin(u*6);x=Math.cos(a*5)*rad;y=Math.sin(a*5)*rad}
       else if(mode===5){x=Math.cos(a)*(.7+.3*Math.sin(u*2));y=Math.sin(a)*(.7+.3*Math.cos(u*2))}
       else if(mode===6){rad=Math.abs(Math.sin(u*Math.PI));x=Math.cos(a)*rad;y=Math.sin(a)*rad}
       else if(mode===7){x=Math.sin(a*2)*.8+Math.cos(a)*.3;y=Math.cos(a*3)*.8}
       else if(mode===8){x=Math.cos(a*4)*.85;y=Math.sin(a*4)*.85}
       else{x=(u-.5)*1.6+.1*Math.sin(u*8);y=Math.cos(u*7)*.7}
     }
     const z=.14*Math.sin(a*3+mode)+.08*Math.cos(a*5+engine);
     const hue=(engine*31+i*.19)%360,cc=(hue/60),chroma=.85,v=.99,xx=chroma*(1-Math.abs(cc%2-1));
     const rgb=cc<1?[chroma,xx,0]:cc<2?[xx,chroma,0]:cc<3?[0,chroma,xx]:cc<4?[0,xx,chroma]:cc<5?[xx,0,chroma]:[chroma,0,xx];
     const color="#"+rgb.map(n=>Math.round(255*(n+v-chroma)).toString(16).padStart(2,"0")).join("");
     pts.push([x*.83,y*.83,z,color]);
   }
   nano2Sequence=sequence;
   return nano2Cache={key:"nanograma2:motor:"+engine,kind:"atlas",
     label:"NANOGRAMA2 · MOTOR "+engine+"/100",points:pts};
 }
 root.CRYPY_NANOGRAMA_CURSOR={
   status:()=>({integrado:true,fonte:"NANOGRAMA.html + NANOGRAMA2.html",
     imagensCarregadas:nanoImages?.filter(Boolean).length||0,
     imagemAtual:nanoPhotoId+1,motorAtual:nano2Sequence+1,erro:nanoError})
 };

 // Geracao procedural em nanoboots (NANO-RANDOM): imagem gerada e sequencia
 // tipo video (quadros morphando) sem arquivo, qualidade zero.
 let procSlot=-1,procSeed=0,procCache=null,procFrame=-1;
 function proceduralSource(elapsed){
  const slot=Math.floor(elapsed/8000),frame=Math.floor(elapsed/480);
  if(slot!==procSlot){procSlot=slot;procSeed=Math.floor(nanoRandom.rng()*1e9);procFrame=-1}
  if(frame===procFrame&&procCache)return procCache;
  procFrame=frame;
  const r=random(procSeed),type=Math.floor(r()*12),type2=Math.floor(r()*12);
  const params={arms:2+Math.floor(r()*12),twist:r()*6.283,phase:r()*6.283+elapsed*.0006,rotation:r()*6.283,scale:.62+r()*.3};
  const palette=PALETTES[nanoRandom.pick("paleta",PALETTES.length)],mix=.25+r()*.5,pts=[];
  for(let i=0;i<3600;i++){
   const u=(i+.5)/3600,a=shape(type,u,params),b=shape(type2,u,params);
   pts.push([a.x+(b.x-a.x)*mix,(a.y+(b.y-a.y)*mix),.14*Math.sin(u*18.8+elapsed*.001),palette]);
  }
  return procCache={key:"procedural:"+procSeed+":"+frame,kind:"atlas",label:"",points:pts};
 }

 // Registro revisado: descreve uploads, sem carregar nem executar seus HTMLs.
 // Os índices abaixo são SOMENTE malhas pré-existentes de mesh().
 const recognizedData=[
   {
     "id": "concentrados",
     "name": "CONCENTRADOS.html",
     "role": "movimento",
     "description": "Concentração, absorção e reinjeção.",
     "models": [
       0,
       2,
       10
     ],
     "source": "web3.1/CRYPY-BEE/BEE-GRUPOS/CONCENTRADOS.html",
     "blob": "c4cf4c5a006c703a4c5e49cceef6fc0ae646b08b"
   },
   {
     "id": "grupo3d-4d-5d",
     "name": "GRUPO3D-4D-5D.html",
     "role": "formacao",
     "description": "Camadas visuais e objetos holográficos.",
     "models": [
       1,
       7,
       11
     ],
     "source": "web3.1/CRYPY-BEE/BEE-GRUPOS/GRUPO3D-4D-5D.html",
     "blob": "f0f0273be6c4b7e94d6442dd67609854f3c5cf14"
   },
   {
     "id": "hologramas",
     "name": "HOLOGRAMAS.html",
     "role": "formacao",
     "description": "Projeção geométrica que acompanha o toque.",
     "models": [
       6,
       1,
       9
     ],
     "source": "web3.1/CRYPY-BEE/BEE-GRUPOS/HOLOGRAMAS.html",
     "blob": "446ea6c754e5f146073370b516ec5b0f6080d8b6"
   },
   {
     "id": "legions",
     "name": "LEGIONS.html",
     "role": "movimento",
     "description": "Onda, jorro e fita; o microfone não é usado na prévia.",
     "models": [
       11,
       2,
       8
     ],
     "source": "web3.1/CRYPY-BEE/BEE-GRUPOS/LEGIONS.html",
     "blob": "a590aca85db66ce5b9be02046348c2ac3608b645"
   },
   {
     "id": "nano-reader",
     "name": "NANO READER.html",
     "role": "leitura",
     "description": "Painel de leitura, relógio e auditoria; sem motor para prévia.",
     "models": [],
     "source": "web3.1/CRYPY-BEE/BEE-GRUPOS/NANO READER.html",
     "blob": "62e73d12fbd605c08c2b2a93e1627991eee2eac8"
   }
 ];
 const modelLimit=13,visitMillis=15000;
 const knownNames=Object.freeze({"concentrados":"CONCENTRADOS.html","grupo3d-4d-5d":"GRUPO3D-4D-5D.html","hologramas":"HOLOGRAMAS.html","legions":"LEGIONS.html","nano-reader":"NANO READER.html"});
 function validateProfiles(entries){
  if(!Array.isArray(entries)||entries.length!==Object.keys(knownNames).length)throw Error("Catálogo BEE inválido");
  const seen=new Set();
  return Object.freeze(entries.map(e=>{
   if(!e||!Object.hasOwn(knownNames,e.id)||seen.has(e.id)||e.name!==knownNames[e.id]||
      e.source!=="web3.1/CRYPY-BEE/BEE-GRUPOS/"+e.name||!/^([0-9a-f]{40})$/.test(e.blob)||
      typeof e.description!=="string"||e.description.length<1||e.description.length>160||
      !["movimento","formacao","leitura"].includes(e.role)||
      (e.id==="nano-reader")!==(e.role==="leitura")||
      !Array.isArray(e.models)||e.models.length!==(e.role==="leitura"?0:3)||
      new Set(e.models).size!==e.models.length||
      !e.models.every(n=>Number.isInteger(n)&&n>=0&&n<modelLimit))throw Error("Perfil BEE inválido");
   seen.add(e.id);
   return Object.freeze({id:e.id,name:e.name,source:e.source,blob:e.blob,role:e.role,description:e.description,
    models:Object.freeze(e.models.slice())});
  }));
 }
 const recognized=validateProfiles(recognizedData);
 let groupPreview=null;
 function previewGroup(id){
  if(!isHome()||root.document.hidden||root.document.getElementById("view").getAttribute("src"))return false;
  const p=recognized.find(x=>x.id===id);
  if(!p||!p.models.length)return false;
  groupPreview={profile:p,at:now()};
  return true;
 }
 function groupPreviewSource(){
  if(!groupPreview)return null;
  const age=now()-groupPreview.at;
  if(age>=visitMillis){groupPreview=null;return null}
  const p=groupPreview.profile,step=Math.min(p.models.length-1,Math.max(0,Math.floor((age-3000)/4000)));
  return {key:"bee-grupo:"+p.id+":"+step,kind:"mesh",points:mesh(p.models[step])};
 }
 Object.defineProperty(root,"CRYPY_BEE_GROUP_PROFILES",{value:Object.freeze({
  schema:1, profiles:recognized, preview:previewGroup,
  active:()=>groupPreview&&now()-groupPreview.at<visitMillis?groupPreview.profile.id:null
 }),writable:false,configurable:false});
 function mountGroupProfiles(view){
  const doc=root.document;
  if(!view?.parentNode||doc.getElementById("crypy-bee-group-profiles"))return;
  const box=doc.createElement("details");box.id="crypy-bee-group-profiles";
  box.style.cssText="padding:0.6em;margin:.5em;color:#d9edff;border:1px solid #31566d;border-radius:.5em;font:inherit";
  const summary=doc.createElement("summary");summary.textContent="BEE • 5 módulos reconhecidos";box.append(summary);
  const intro=doc.createElement("p");intro.textContent="Prévia com o projetor da HOME; não executa os arquivos enviados nem muda a contagem do enxame.";box.append(intro);
  const status=doc.createElement("p");status.setAttribute("role","status");
  const list=doc.createElement("ul");
  for(const p of recognized){
   const item=doc.createElement("li");item.textContent=p.name+" — "+p.description+" ";
   if(p.models.length){
    const btn=doc.createElement("button");btn.type="button";btn.textContent="Prévia";
    btn.setAttribute("aria-label","Prévia de "+p.name);
    btn.addEventListener("click",()=>{
     if(previewGroup(p.id)){
      status.textContent="Prévia armada: "+p.name+". Deixe o cursor parado por 3 segundos.";
      view.scrollIntoView({block:"start",behavior:"instant"});
     }
    });
    item.append(btn);
   }
   list.append(item);
  }
  box.append(list,status);
  view.after(box);
  const sync=()=>{box.hidden=Boolean(view.getAttribute("src"));if(box.hidden)groupPreview=null;};
  new MutationObserver(sync).observe(view,{attributes:true,attributeFilter:["src","srcdoc"]});
  sync();
 }
 let orderCycle=-1,orderKinds=[];
 function proSource(elapsed){
  const group=groupPreviewSource();if(group)return group;
  // Ordem ALEATORIA sem padrao (Sensei): cada ciclo embaralha as fontes.
  const cycle=Math.floor(elapsed/64000),slot=Math.floor((elapsed%64000)/8000);
  if(cycle!==orderCycle){orderCycle=cycle;orderKinds=nanoRandom.shuffle(["nano","nano2","tree","album","token","atlas","mesh","procedural"])}
  if(remembered&&proSavedId!==remembered.id){proSavedId=remembered.id;proSavedUntil=now()+8000}
  if(remembered&&now()<proSavedUntil)return {key:"memoria:"+remembered.id,kind:"frame",points:remembered.frame.points};
  if(lastExternal&&now()-externalAt<15000)return {key:"g12:"+externalAt,kind:"frame",points:lastExternal.points};
  const kind=orderKinds[slot];
  if(kind==="nano"){const n=nanoPhotoSource(elapsed);if(n)return n}
  else if(kind==="nano2")return nano2Drawing(elapsed);
  else if(kind==="tree")return treeMode((elapsed%64000)%12000);
  else if(kind==="album"){void loadAlbum();if(albumPro)return albumPro}
  else if(kind==="token"){
   const key=["BTC","ETH","USDT"][nanoRandom.pick("token",3)];
   if(tokenKey===key&&tokenMesh)return {key,kind:"token",points:tokenMesh};
   void loadToken(key);
  }
  else if(kind==="atlas"){const a=atlasDrawing(cycle*8+slot);if(a)return a}
  else if(kind==="procedural")return proceduralSource(elapsed);
  const model=nanoRandom.pick("geometria",13);
  if(proModel!==model){proModel=model;proMesh=mesh(model)}
  return {key:"geometria:"+model,kind:"mesh",points:proMesh};
 }
 const TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function random(seed){let a=seed>>>0;return ()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
 function shape(type,t,params){
  const theta=t*TAU,arms=params.arms,twist=params.twist,phase=params.phase;
  let x=0,y=0;
  switch(type%12){
   case 0:x=Math.cos(theta);y=Math.sin(theta);break; // órbita
   case 1:x=Math.sin(theta*arms+phase)*Math.cos(theta);y=Math.sin(theta*arms+phase)*Math.sin(theta);break; // flor
   case 2:{let r=.15+.85*t;x=r*Math.cos(theta*arms+phase);y=r*Math.sin(theta*arms+phase);break} // espiral
   case 3:x=Math.sin(theta*arms+phase);y=Math.sin(theta*(arms-1)+twist);break; // Lissajous
   case 4:{let r=1+.26*Math.cos(theta*arms+phase);x=r*Math.cos(theta);y=r*Math.sin(theta);break} // estrela
   case 5:{let a=theta*arms;x=Math.cos(a)*(.5+.5*Math.cos(theta));y=Math.sin(a)*(.5+.5*Math.cos(theta));break}
   case 6:{let a=theta; x=16*Math.sin(a)**3/18;y=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/18;break} // coração
   case 7:x=Math.cos(theta)+.28*Math.cos(theta*(arms+1)+phase);y=Math.sin(theta)-.28*Math.sin(theta*(arms+1)+phase);break;
   case 8:x=Math.cos(theta*arms)*Math.cos(theta);y=Math.cos(theta*arms)*Math.sin(theta);break;
   case 9:{let a=(t*arms)%1*TAU;let ring=Math.floor(t*arms)%arms; x=(ring%4-1.5)*.35+Math.cos(a)*.2;y=(Math.floor(ring/4)-1)*.4+Math.sin(a)*.2;break}
   case 10:x=Math.sin(theta*2+phase)*Math.cos(theta*arms);y=Math.sin(theta*2+phase)*Math.sin(theta*arms);break;
   default:x=Math.cos(theta)+.24*Math.cos(theta*arms+phase);y=Math.sin(theta)+.24*Math.sin(theta*arms+phase);
  }
  const c=Math.cos(params.rotation),s=Math.sin(params.rotation);return {x:clamp((x*c-y*s)*params.scale,-1.5,1.5),y:clamp((x*s+y*c)*params.scale,-1.5,1.5)}
 }
 function create(options={}){
  const limit=clamp(options.memoryLimit||64,8,256);
  const duration=Math.max(3,Number(options.duration)||8);
  const memory=[],known=new Set();
  let current=null,started=0,id=0;
  function generate(seed=(Date.now()^((id+1)*2654435761))>>>0){
   const r=random(seed);let candidate;
   for(let n=0;n<20;n++){
    const p={arms:2+Math.floor(r()*12),twist:r()*TAU,phase:r()*TAU,rotation:r()*TAU,scale:.6+r()*.32};
    const a=Math.floor(r()*12),b=Math.floor(r()*12);
    const mix=r()*.75;
    const key=[a,b,p.arms,Math.round(p.twist*10),Math.round(p.phase*10),Math.round(mix*100)].join("-");
    if(!known.has(key)||n===19){candidate={id:++id,seed,type:a,secondary:b,mix,params:p,palette:Math.floor(r()*PALETTES.length),key};break}
   }
   known.add(candidate.key);memory.push(candidate);
   current=candidate;started=typeof performance!=="undefined"?performance.now()/1000:0;
   while(memory.length>limit){const old=memory.shift();known.delete(old.key)}
   return candidate
  }
  function select(time){
   if(!current){current=generate();started=time}
   if(time-started>=duration){current=generate();started=time}
   return current
  }
  function target(index,total,time,out){
   // Modelo antigo de desenho pontilhado excluido (autorizacao do Sensei):
   // o nanoField vira campo ambiente rolando; os desenhos vivem no holograma.
   const u=(index+.5)/Math.max(1,total);
   const x=((u*7.13)%2)-1+Math.sin(time*.32+u*6.28)*.08;
   const y=((u*11.37)%2)-1+Math.cos(time*.23+u*6.28)*.06;
   const color=PALETTES[index%PALETTES.length];
   if(out){out.x=x;out.y=y;out.color=color;return out}
   return {x,y,color}
  }
  function state(){return {current:current?{id:current.id,seed:current.seed,type:current.type,secondary:current.secondary,color:PALETTES[current.palette]}:null,learned:memory.length,capacity:limit,duration,logicalPopulation:299169,renderedPopulation:"reutiliza partículas já existentes",memoryMode:"sessão"}}
  return {target,state,generate,history:()=>memory.slice(),palette:PALETTES.slice()}
 }
 root.CRYPY_GRUPO12_DESENHOS={create,shape,palette:PALETTES.slice(),getExternal,memory,registerProjectionAtlas};
 if(isHome()){
  const script=root.document.createElement("script");
  script.src=new URL("nano-hologram-pro.js?v=bee-group-profiles-1",scriptUrl).href;
  script.onload=()=>{
   const view=root.document.getElementById("view");
   root.CRYPY_PROJETOR_NANO?.start({view,source:proSource});
   mountGroupProfiles(view);
  };
  root.document.head.append(script);
 }
})(typeof window!=="undefined"?window:globalThis);


/* CRYPY ÁREA CENTRAL (Sensei, 2026-12-15): o hero é só da home.
   Página aberta no iframe#view (atributo src) ocupa o centro e o hero
   colado fora do iframe (#root/#root-beev13/#beesBox) some; voltar
   para a home (srcdoc) restaura. Menus RGB, 13 abelhas, nanoboots e
   relógio preservados: só CSS + observação, nada removido. */
(function(root){
 "use strict";
 var doc=root.document;
 if(!doc)return;
 function init(){
  var view=doc.getElementById("view");
  if(!view||doc.getElementById("crypy-area-central"))return;
  var style=doc.createElement("style");
  style.id="crypy-area-central";
  style.textContent=
   "body.crypy-conteudo-aberto #root,"+
   "body.crypy-conteudo-aberto #root-beev13,"+
   "body.crypy-conteudo-aberto #beesBox{display:none!important}"+
   "body.crypy-conteudo-aberto canvas:not(#nano-hologram-pro){display:none!important}"+
   "body.crypy-conteudo-aberto main>iframe#view{height:calc(100vh - 8px)!important;min-height:calc(100vh - 8px)}";
  doc.head.appendChild(style);
  function sync(){
   var open=view.hasAttribute("src")&&!!view.getAttribute("src");
   doc.body.classList.toggle("crypy-conteudo-aberto",open);
   if(open&&view.scrollIntoView)view.scrollIntoView({block:"start",behavior:"instant"});
  }
  new MutationObserver(sync).observe(view,{attributes:true,attributeFilter:["src","srcdoc"]});
  sync();
  root.CRYPY_AREA_CENTRAL={sync:sync,aberto:function(){return doc.body.classList.contains("crypy-conteudo-aberto")}};
 }
 if(doc.readyState==="loading")doc.addEventListener("DOMContentLoaded",init);
 else init();
})(typeof window!=="undefined"?window:globalThis);
