'use strict';
const fs=require('fs'), vm=require('vm'), assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||'web3.1/INVENTARIO-VIVO/crypy-inventario-vivo-museus.js','utf8');
const root='https://example.test/web3.1/';
const folder='importados-2026-12-17';
const base=root+'ALBUM-CRYPY-ARVORE-DA-VIDA/';
const catalog=[
 {id:'r1',file:'Bee raiz.jpg',gitBlobSha:'blob-r1',tituloExibicao:'Raiz'},
 {id:'i1',file:folder+'/Abelha São Paulo.jpg',gitBlobSha:'blob-i1'},
 {id:'i2',file:folder+'/Luz 1.jfif',gitBlobSha:'blob-i2'},
 {id:'alias',file:folder+'/copia.jpg',gitBlobSha:'blob-r1'},
 {id:'missing',file:folder+'/missing.webp',gitBlobSha:'blob-missing'},
 ...['../bad.jpg','/bad.jpg','//bad.test/a.jpg','https://bad.test/w.jpg','https:bad.jpg','other/pic.jpg',folder+'/../bad.jpg',folder+'//bad.jpg',folder+'/%2e%2e.jpg',folder+'/bad\\pic.jpg',folder+'/bad.mp4',folder+'/bad\u0000.jpg',folder+'/sub/bad.jpg'].map((file,i)=>({id:'bad'+i,file,gitBlobSha:'bad'+i})),
];
class E {
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.style={};this.events={};this.value='';this._text=''}
 set textContent(v){this._text=v;this.children=[]}
 get textContent(){return this._text}
 set innerHTML(v){this._html=v}
 querySelector(s){return this.nodes?.[s]||null}
 append(...x){this.children.push(...x)}
 appendChild(x){this.children.push(x);return x}
 setAttribute(){}
 addEventListener(k,fn){this.events[k]=fn}
}
const htmlNames=['live.html','mv.html'];
async function run(htmlName,liveListing,context='page'){
 let sourcePage=htmlName==='live.html'?'web3.1/MUSEU-DIGITAL/museu-digital-live.html':'web3.1/MUSEU-DIGITAL/MUSEU DIGITAL-MV.html';
 let page=fs.readFileSync(fs.existsSync(sourcePage)?sourcePage:htmlName,'utf8');
 const tag=page.match(/<script id="crypy-inventario-vivo-museus" src="([^"]+)"/);assert(tag,htmlName+' bridge script');
 const location={href:context==='iframe'?'https://example.test/home.html':root+'MUSEU-DIGITAL/'+(htmlName==='mv.html'?'MUSEU%20DIGITAL-MV.html':'museu-digital-live.html')};
 const events={},consumed=[],calls=[];
 const window={location,addEventListener:(key,fn)=>{(events[key]??=[]).push(fn)},removeEventListener(){},dispatchEvent:ev=>{(events[ev.type]||[]).forEach(fn=>fn(ev))}};
 const document={
  currentScript:{src:new URL(tag[1],root+'MUSEU-DIGITAL/index.html').href},
  head:new E('head'),body:new E('body'),
  getElementById(){return null},
  createElement(t){const e=new E(t);if(t==='section')e.nodes=Object.fromEntries(['#av-grid','#av-count','#av-status','#av-search','#av-prev','#av-next','#av-shuffle','#av-pause'].map(k=>[k,new E(k)]));return e}
 };
 const globals={window,document,URL,CustomEvent:class{constructor(type){this.type=type}},AbortController,
  localStorage:{getItem:()=>null,setItem(){}},setTimeout,clearTimeout,setInterval:()=>123,clearInterval:()=>{},fetch:async(url)=>{
  calls.push(String(url));
  let data=null;
  if(String(url).includes('inventario-vivo.json'))data={};
  else if(String(url).includes('catalogo-arvore-da-vida.json'))data={items:structuredClone(catalog),retiradas:[]};
  else if(String(url).includes('reconhecimento-visual.json'))data={versao:1,porBlob:{'blob-r1':{largura:10,altura:20,orientacao:'vertical'}}};
  else if(String(url).startsWith('https://api.github.com/'))data=liveListing?[{type:'file',name:'Nova raiz.jpg',sha:'new-root'},{type:'file',name:'../listed.jpg',sha:'bad-list'},{type:'dir',name:folder},{type:'file',name:folder+'/not-catalogued.jpg',sha:'unlisted'},{type:'file',name:'video.mp4'}]:null;
  else throw new Error('Unexpected fetch '+url);
  return {ok:data!==null,status:data===null?403:200,json:async()=>data};
 }};
 // Execute the literal event subscription from each existing museum, mocking only React's lifecycle and setState.
 const hook=page.match(/(?:D|Gn)\.useEffect\(\(\)=>\{let sync=\(\)=>[^;]+;window\.addEventListener\("crypy:arvore-acervo",sync\);sync\(\);return\(\)=>window\.removeEventListener\("crypy:arvore-acervo",sync\)\},\[\]\)/);
 assert(hook,'original consumer in '+htmlName);
 const rx={useEffect:fn=>fn()};
 Object.assign(globals,{D:rx,Gn:rx,setTreeItems:items=>consumed.push(items),setAlbum:items=>consumed.push(items)});
 vm.createContext(globals);vm.runInContext(hook[0],globals);
 vm.runInContext(source,globals);
 for(let i=0;i<30&&!window.CRYPY_INVENTARIO_VIVO;i++)await new Promise(r=>setImmediate(r));
 const synced=window.CRYPY_INVENTARIO_VIVO;assert(synced,'sync completed'); assert.equal(consumed.length,2);
 assert.deepEqual(JSON.parse(JSON.stringify(consumed[1])),JSON.parse(JSON.stringify(synced.colecao)));
 return {synced,section:document.body.children[0],calls};
}
(async()=>{
 for(const h of htmlNames)for(const listing of [false,true])for(const context of ['page','iframe']){
  const {synced:s,section,calls}=await run(h,listing,context);
  const get=id=>s.colecao.find(x=>x.id===id);
  assert.equal(get('r1').src,base+'Bee%20raiz.jpg');
  assert.equal(get('i1')?.src,base+folder+'/Abelha%20S%C3%A3o%20Paulo.jpg','nested photo lost');
  assert.equal(get('i2')?.src,base+folder+'/Luz%201.jfif','nested JFIF lost');
  assert.equal(get('r1').aliases.includes(folder+'/copia.jpg'),true);
  assert.equal(get('r1').aliases.includes('alias'),true);
  assert.equal(get('alias'),undefined);
  assert.equal(s.colecao.find(x=>x.id==='r1').name,'Raiz');
  assert.equal(s.reconhecidas,listing?6:5);
  assert.equal(s.fotosUnicas,listing?5:4);
  assert.equal(s.colecao.some(x=>x.id.startsWith('bad')),false);
  assert.equal(s.colecao.some(x=>x.src.includes('bad-list')||x.src.includes('listed.jpg')||x.src.includes('not-catalogued.jpg')||x.src.endsWith('.mp4')),false);
  assert.equal(calls.some(x=>x.endsWith('.mp4')),false);
  let missing=section.nodes['#av-grid'].children.map(card=>card.children[0]).find(img=>img.src===get('missing').src);
  assert(missing);missing.onerror.call(missing);
  assert.equal(missing.style.opacity,'.25');assert.match(missing.alt,/indisponível/);
  let search=section.nodes['#av-search'];search.value='copia.jpg';search.events.input();assert.equal(section.nodes['#av-grid'].children.length,1);assert.equal(section.nodes['#av-grid'].children[0].children[0].src,get('r1').src);
  console.log('PASS',h,listing?'root listing':'fallback catalog',context,s.fotosUnicas,'unique',s.reconhecidas,'files');
 }
})().catch(e=>{console.error(e);process.exit(1)});
