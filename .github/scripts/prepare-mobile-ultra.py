"""Apply bounded mobile rendering changes to the Pages artifact, not source HTML."""
from html.parser import HTMLParser
from pathlib import Path
import sys

MOBILE = "(pointer: coarse) and (max-width: 950px), (pointer: coarse) and (max-device-width: 950px)"
SWARM_MARK = "crypyUltraMobile"
STYLE = f'''<style id="crypy-ultra-mobile-v1">
@media {MOBILE} {{
 html,body {{background-attachment:scroll!important}}
 body * {{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}}
 [aria-hidden="true"]:is(.particles,.glow,.scanline,.scanlines,.stars,.starfield,.matrix-rain,.hologram-glow,.decorative),[data-perf-decorative] {{
   animation:none!important;transition:none!important;filter:none!important;box-shadow:none!important;
 }}
}}
</style>'''
# Performance zero: default cosmetic budget across published Colmeia pages.
# Interactive games, media controls, menus, login, and official counts are unchanged.
ZERO_STYLE = '''<style id="crypy-zero-effects-v1">
html{scroll-behavior:auto!important}
body *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
[aria-hidden="true"]:is(.particles,.glow,.scanline,.scanlines,.stars,.starfield,.matrix-rain,.hologram-glow,.decorative),
[data-perf-decorative],.particles,.scanlines,.starfield,.matrix-rain,.hologram-glow {
 animation:none!important;transition:none!important;filter:none!important;box-shadow:none!important;
}
#babyFloatingIcon,#babyFloatingIcon::before,#babyFloatingIcon img.baby-float-photo{
 animation:none!important;transition:none!important;box-shadow:none!important
}
#nano-hologram-pro,canvas[data-crypy-swarm-image],
#root-beev13{display:none!important}
</style>'''
AUTH = {"index.html", "entrada.html", "loguin web3.1.html"}
GAME = "web3.1/CRYPY-BEE/crypy-bee-adventure.html"
QUANTUM = "web3.1/quantum-binarie.html"
# Sensei 2026-12-30: na secao HQs do Esquadrao, o titulo sobrepunha o link
# "CRYPY ACADEMY - ACERVO DE HQs" (classes da caixa fora do CSS compilado do
# bundle, caixa transparente) e faltava uma caixa HISTORY decente no topo
# para as HQs novas, AO LADO da caixa roxa "So para HQs" no topo
# (correcao do Sensei olhando a foto; HISTORY primeira, antes da roxa). Injecao so na pagina com os marcadores.
HQ_HISTORY = '''<style id="crypy-hq-history-style">
a[href="./ACERVO-HQ.html"]{display:block!important;margin-top:1.25rem!important;padding:1rem!important;border:2px solid #ffd21f!important;border-radius:14px!important;background:#143b26!important;color:#caffdb!important;text-align:center!important;font-weight:900!important;text-decoration:none!important;line-height:1.35!important}
#crypy-hq-history{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.15rem;padding:.7rem .4rem;border:2px solid #ffd21f;border-radius:12px;background:linear-gradient(135deg,#2a1660,#143b26);color:#fff;text-align:center}
#crypy-hq-history .hq-history-label{font-weight:900;letter-spacing:.28em;color:#ffd21f;font-size:.8rem}
#crypy-hq-history .hq-history-title{font-family:Bangers,cursive;font-size:clamp(1rem,4vw,1.5rem);line-height:1.05;margin:0}
#crypy-hq-history .hq-history-text{color:#e9e2ff;font-size:.68rem;font-weight:800;line-height:1.25;margin:0}
</style>
<script id="crypy-hq-history-script">
(function(){
 function fix(){
  var titles=[].slice.call(document.querySelectorAll("h2"));
  var h2=titles.filter(function(e){return e.textContent.trim()==="HQs do Esquadrão"})[0];
  if(h2){h2.style.lineHeight="1.05";h2.style.marginBottom=".5rem";h2.style.position="relative";h2.style.zIndex="1";}
  if(!document.getElementById("crypy-hq-history")){
   var btns=[].slice.call(document.querySelectorAll("button"));
   var roxa=btns.filter(function(e){return e.textContent.trim().indexOf("Só para HQs")>=0})[0];
   var nav=roxa&&roxa.closest("nav");
   if(nav){
    nav.style.gridTemplateColumns="repeat(3,minmax(0,1fr))";
    var box=document.createElement("div");box.id="crypy-hq-history";
    box.innerHTML='<div class="hq-history-label">📚 HISTORY</div><div class="hq-history-title">HQs novas</div><p class="hq-history-text">fresquinhas, quadro a quadro</p>';
    nav.insertBefore(box,nav.firstChild);
   }
  }
  return !!h2&&!!document.getElementById("crypy-hq-history");
 }
 if(!fix()){
  var obs=new MutationObserver(function(){if(fix())obs.disconnect()});
  obs.observe(document.documentElement,{childList:true,subtree:true});
  setTimeout(function(){obs.disconnect()},120000);
 }
})();
</script>'''

def hq_history(page):
    if "crypy-hq-history" in page:
        return page
    if page.count("HQs do Esquadrão") != 1 or page.count("ACERVO DE HQs") != 1:
        return page
    if page.count("</body>") != 1:
        return page
    return page.replace("</body>", HQ_HISTORY + "</body>", 1)

# Sensei 2026-12-31: menu COLMEIA NAVEGACAO MOBILE ganha BEE e QUANTUM.
# Destinos reais: CORE-BEE.html (raiz) e web3.1/quantum-binarie.html.
BEE_QUANTUM = """<script id="crypy-bee-quantum-nav">
(function(){
 function fix(){
  if(document.getElementById("crypy-nav-bee"))return true;
  var els=[].slice.call(document.querySelectorAll("nav,div,aside"));
  var nav=els.filter(function(e){var x=e.textContent||"";return x.indexOf("BEE QUEEN")>=0&&x.indexOf("CONFIGURA")>=0&&x.indexOf("BABY LIVE")>=0})[0];
  if(!nav)return false;
  [["crypy-nav-bee","🐝 BEE","/CORE-BEE.html"],["crypy-nav-quantum","⚛️ QUANTUM","/web3.1/quantum-binarie.html"]].forEach(function(it){
   var a=document.createElement("a");a.id=it[0];a.textContent=it[1];a.href=it[2];
   a.style.cssText="display:block;padding:.8rem 1rem;margin:.35rem;border:2px solid #55d98b;border-radius:12px;background:#0a1f14;color:#caffdb;font-weight:900;text-decoration:none;text-align:center";
   nav.appendChild(a);
  });
  return true;
 }
 if(!fix()){var o=new MutationObserver(function(){if(fix())o.disconnect()});o.observe(document.documentElement,{childList:true,subtree:true});setTimeout(function(){o.disconnect()},120000);}
})();
</script>"""

def bee_quantum(page):
    if "crypy-bee-quantum-nav" in page or page.count("</body>") != 1:
        return page
    return page.replace("</body>", BEE_QUANTUM + "</body>", 1)


def swap(page, before, after):
    if page.count(before) != 1:
        raise ValueError("Expected one source marker: " + before[:90])
    return page.replace(before, after, 1)

class FoundHead(Exception):
    pass

class Head(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.head = False
        self.start = None
        self.start_length = 0
        self.end = None

    def handle_starttag(self, tag, attrs):
        if tag == "head":
            self.head = True
            self.start = self.getpos()
            self.start_length = len(self.get_starttag_text())
        elif tag == "body":
            raise FoundHead

    def handle_endtag(self, tag):
        if tag == "head" and self.head:
            self.end = self.getpos()
            raise FoundHead


# Sensei 2027-01-01: maior resolucao em TODOS os HTMLs, chatbot incluido.
# Injecao no deploy sobre cada HTML servido (login incluido nesta camada):
# foto/avatar nitidos (sem pixelated forcado, exceto pixel-art declarada),
# thumbnail conhecida sobe pra fonte grande, canvas com smoothing alto e
# DPR ate 3 (retina 2x/3x), fotos ate 1920px (economia de dados mantem 1). Nada apagado, layout intacto.
HIRES = r"""<style id="crypy-hires-v1">
img:not(.pixel-art):not([data-pixel]){image-rendering:auto}
canvas{image-rendering:auto}
.baby-hero,.baby-video,[data-baby-img]{image-rendering:auto}
</style>
<script id="crypy-hires-script">
(function(){
 if(window.__CRYPY_HIRES__)return;window.__CRYPY_HIRES__=true;
 var saveData=!!(navigator.connection&&navigator.connection.saveData);
 window.__CRYPY_DPR__=saveData?1:Math.min(window.devicePixelRatio||1,3);
 try{
  var orig=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(){
   var ctx=orig.apply(this,arguments);
   if(ctx&&'imageSmoothingEnabled' in ctx){ctx.imageSmoothingEnabled=true;try{ctx.imageSmoothingQuality='high'}catch(e){}}
   return ctx;
  };
 }catch(e){}
 function up(u){
  if(!u||u.indexOf('data:')===0||u.indexOf('blob:')===0)return u;
  var v=u;
  v=v.replace(/=w\d+(-h\d+)?(?=[&#]|$)/,'=w1920');
  v=v.replace(/([?&])s=\d+/,'$1s=512');
  v=v.replace(/\/thumb\/([^?#]+)\/\d+px-([^/?#]+)/,'/$1');
  v=v.replace(/\/(thumb|small)\//,'/large/');
  v=v.replace(/([?&])(w|width)=\d+/,'$1$2=1920');
  return v;
 }
 function fix(img){
  if(!img||img.dataset.crypyHires)return;img.dataset.crypyHires='1';
  if(!img.getAttribute('decoding'))img.decoding='async';
  var src=img.getAttribute('src');
  if(src){var big=up(src);if(big!==src)img.src=big;}
  var ss=img.getAttribute('srcset');
  if(ss){var big2=ss.split(',').map(function(part){var t=part.trim().split(/\s+/);t[0]=up(t[0]);return t.join(' ')}).join(', ');if(big2!==ss)img.srcset=big2;}
  if(!img.getAttribute('sizes')&&img.srcset)img.sizes='100vw';
 }
 function scan(root){(root||document).querySelectorAll('img').forEach(fix);}
 function start(){
  scan(document);
  var obs=new MutationObserver(function(muts){
   muts.forEach(function(m){
    if(m.type==='attributes'&&m.target.tagName==='IMG'){delete m.target.dataset.crypyHires;fix(m.target);}
    m.addedNodes&&m.addedNodes.forEach(function(n){
     if(n.tagName==='IMG')fix(n);
     else if(n.querySelectorAll)scan(n);
    });
   });
  });
  obs.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset']});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
</script>"""

def hires(page):
    if "crypy-hires-v1" in page:
        return page
    if page.count("</head>") == 1:
        return page.replace("</head>", HIRES + "</head>", 1)
    if page.count("</body>") == 1:
        return page.replace("</body>", HIRES + "</body>", 1)
    return page

def paint(page):
    parser = Head()
    # Feed the opening incrementally so the byte-heavy body isn't parsed.
    try:
        for i in range(0, len(page), 16384):
            parser.feed(page[i:i+16384])
            if i >= 1048576:
                break
    except FoundHead:
        pass
    if parser.end is None:
        return page
    def position(pos):
        line, column = pos
        offset = 0
        for _ in range(line - 1):
            offset = page.index("\n", offset) + 1
        return offset + column
    offset = position(parser.end)
    opening = position(parser.start) + parser.start_length
    # Insert the marker before head scripts can initialize optional overlays.
    return page[:opening] + ZERO_STYLE + page[opening:offset] + STYLE + page[offset:]

def swarm(page):
    page = swap(page, "let a=0,r=0,i=0,d=1,z=()=>", f'const {SWARM_MARK}=matchMedia("{MOBILE}");let a=0,r=0,i=0,d=1,z=()=>')
    page = swap(page, "d=Math.min(1.5,window.devicePixelRatio||1)",f"d=Math.min({SWARM_MARK}.matches?1:1.5,window.devicePixelRatio||1)")
    page = swap(page, "Kt.drawStep=[1,3,2,1][beeSkills.settings.profile];let vu=", f"Kt.drawStep=[1,3,2,1][beeSkills.settings.profile];if({SWARM_MARK}.matches)Kt.drawStep=Math.max(3,Kt.drawStep);let vu=")
    return swap(page, "function nanoLight(px,py,alpha,base,owner){",f"function nanoLight(px,py,alpha,base,owner){{if({SWARM_MARK}.matches){{I.globalAlpha=alpha;I.fillStyle=base;I.fillRect(px-CA,py-CA,bt,bt);return}}")

# Curated paths are committed HOME assets. Build fails if the original cursor
# source or the HOME bundle drifts, rather than silently changing the swarm.
GROUP1 = "web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO1-cursor-config-minimo.html"
CURSOR_DRAWINGS = r"""
// Catálogo de geometrias estáticas extraídas dos HTMLs originais.
// Nenhum modo de voo, canvas, temporizador, página ou componente dos grupos é importado.
function createCursorDrawings(patternOffset){
 const tau=2*Math.PI, presets=[], max=420;
 const add=(name,make,color='#ffe08b',count=72)=>presets.push({name,make,color,count});
 const group12Params={arms:5,twist:.38,phase:.61,rotation:0,scale:.8};
 const ring=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
 // G1 newShape(): os três desenhos reais; os nomes aleatórios não são silhuetas.
 add('BIG BANG · CÍRCULOS',(i,u)=>ring(u*tau,40+(i%5)*45));
 add('BIG BANG · RAIOS',(i)=>ring(i%12/12*tau,30+(Math.floor(i/12)%6)*40));
 add('BIG BANG · ESPIRAL',(i)=>ring(i*.618,20+(i%80)*3));
 // G3 offsetPadrao(), função já presente na HOME: contornos determinísticos, sem voar.
 for(const type of [0,1,2,3,4,5,6,7,9,10,11,19]){
    add('CURVA RGB · '+(type+1),(i,u)=>{
       const a=patternOffset(0,u*tau,0,{tipo:type,amp:1,freq:.41,rot:0,fase:0});
       return [a.x,a.y];
    });
 }
 // G5 Anel Acelerador original, com posições igualmente distribuídas.
 add('ANEL ACELERADOR',(i,u)=>[42*Math.cos(u*tau),44*Math.sin(u*tau)]);
 // G6 NANO-CLOCK: geometria estática de disco e anéis, não o relógio.
 add('DISCO PLANETÁRIO',(i,u)=>ring(i*2.399963,Math.sqrt(u)*.94));
 add('SATURNO',(i,u)=>i<36?ring(i*2.399963,Math.sqrt(u*2)*.67):[1.1*Math.cos(u*2*tau),.32*Math.sin(u*2*tau)]);
 add('ANÉIS CENTRAIS',(i)=>ring((i%24)*tau/24,[.07,.13,.19][Math.floor(i/24)]));
 // G7/G8 silhuetas (mesma receita com a LUCY maior) e G10/G11 corpo, asas, cabeça.
 const bee=(cfg,i)=>{
    const a=i*2.399963, r=Math.sqrt(((i*37)%max+.5)/max);
    return i<34?[Math.cos(a)*cfg[0]*r,Math.sin(a)*cfg[1]*r]:
      i<62?[(i<48?-1:1)*cfg[2]+Math.cos(a)*cfg[3]*r,-cfg[4]+Math.sin(a)*cfg[5]*r]:
      [cfg[6]+Math.cos(a)*cfg[7]*r,cfg[8]+Math.sin(a)*cfg[9]*r];
 };
 for(const [name,cfg] of [['ABELHA CAMALEÃO',[.9,.6,.6,.4,.7,.2,.85,.25,0,.25]],
   ['MINI ABELHA',[.8,.55,.6,.4,.7,.2,.85,.25,0,.25]],
   ['NANO RENDER',[.045,.032,.032,.022,.038,.012,.048,.012,-.006,.012]]]){
    add(name,i=>bee(cfg,i));
 }
 // G9: sementes esféricas do original e posições do shader em t=0, sem força e sem WebGL.
 function renderSeed(seed){return()=>{seed|=0;seed=seed+1831565813|0;let n=Math.imul(seed^seed>>>15,1|seed);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}
 const rg=renderSeed(1000), sphere=Array.from({length:72},()=>{
    const j=rg()*2-1,a=rg()*tau,m=Math.cbrt(rg()),g=Math.sqrt(1-j*j);rg();rg();
    return [m*g*Math.cos(a),m*g*Math.sin(a),j*m];
 });
 for(const [index,name] of ['ESFERA','ANEL','ONDA','TORNADO','PLANO'].entries()){
    add('RENDER · '+name,i=>{
       const [x,y,z]=sphere[i],a=Math.atan2(y,x),r=.72+z*.28;
       if(index===1)return [Math.cos(a)*r,Math.sin(a)*r];
       if(index===2)return [x*.92,Math.sin(x*4)*.26+y*.16];
       if(index===3)return [Math.cos(x*6.283)*(.45+Math.abs(y)*.55),y*.92];
       // Plano usa a projeção levemente inclinada para preservar o relevo z.
       if(index===4)return [x,y*Math.cos(.32)-Math.sin(x*3+y*3)*.20*Math.sin(.32)];
       return [x,y];
    });
 }
 // G12: shape() é copiada do bridge original na compilação, sem a rotina que aciona rede/memória.
 for(let i=0;i<12;i++){
    add('NANOGRAMA · '+(i+1),(_,u)=>{
       const p=originalG12Geometry(i,u,group12Params);return [p.x,p.y];
    });
 }
 // G12 bridge: malhas originais em XYZ, projetadas congeladas no mesmo plano de câmera.
 for(let model=0;model<13;model++){
    add('HOLOGRAMA · '+(model+1),i=>{
      const [x,y,z]=originalG12Mesh(model)[i];
      const ct=Math.cos(.32),st=Math.sin(.32),Y=y*ct-z*st,D=y*st+z*ct,p=3.8/(3.8-D);
      return [x*p,-Y*p];
    });
 }
 // G12 gerar() — GALÁXIA, ONDA e COLMEIA. Sem texto ou botões desenhados.
 const seed=renderSeed(12),g12Seeds=Array.from({length:max},()=>[seed()*6.28,Math.sqrt(seed())]);
 add('CAMALEÃO · GALÁXIA',i=>{const [a,r]=g12Seeds[i];return [Math.cos(a)*r*380,Math.sin(a)*r*260]},'#00FFFF',max);
 add('CAMALEÃO · ONDA',i=>{const [a,r]=g12Seeds[i];return [Math.cos(a+1)*r*380,Math.sin(a*2)*r*200]},'#39AFFF',max);
 add('CAMALEÃO · COLMEIA',i=>{const [a,r]=g12Seeds[i];return [Math.cos(a)*r*300,Math.sin(a)*r*300]},'#00FFAA',max);
 // G13: só os 13 centros do desenho de fundo; nenhuma expressão ou histórico da calculadora.
 add('HARMONIA · 13 CENTROS',(i)=>ring(i%13/13*6.28,.38));
 let current=-1, path=null, ink='#ffe08b';
 function prepare(index){
    if(current===index)return;
    current=index;
    const p=new Path2D(),shape=presets[index],n=shape.name==='HARMONIA · 13 CENTROS'?13:shape.count;ink=shape.color;
    const points=Array.from({length:n},(_,i)=>shape.make(i,(i+.5)/n));
    let bound=0;
    for(const [x,y] of points)bound=Math.max(bound,Math.abs(x),Math.abs(y));
    const scale=1/(bound||1);
    for(const [x,y] of points)if(Number.isFinite(x+y)){const d=n>100?.012:.019;p.rect(x*scale-d/2,y*scale-d/2,d,d);}
    path=p;
 }
 function draw(ctx,x,y,radius,index){
    if(typeof Path2D==='undefined')return '';
    const n=(index%presets.length+presets.length)%presets.length;
    prepare(n);
    ctx.save();ctx.translate(x,y);ctx.scale(radius,radius);
    ctx.globalAlpha=.97;ctx.fillStyle=ink;ctx.fill(path);ctx.restore();
    return presets[n].name;
 }
 return {draw,length:presets.length};
}
"""

HOME_SHOW = r"""
function createHomeSwarmShow(realCursor, patternOffset){
 const source='/web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA/';
 const pick=(rows,previous,rng=Math.random)=>{const rest=rows.filter(x=>x!==previous);return (rest.length?rest:rows)[Math.floor(rng()*(rest.length||rows.length))]};
 const art=createCursorDrawings(patternOffset);
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let resumePointer=null,dismissAt=-Infinity,shield=null,artRoot=null,artOrder=[],lastArt=null,shieldPointer=false,paintKey=null;
 let moving=false,wasMoving=false, knowledge=[],revision=-1,goodUntil=0,startedAt=0,nextFetch=0,loading=false,patternStopped=false,slot=-1,current=null,previousPhoto=null, photos=null,photoJob=null,catalogJob=null, photoStopped=false, status=null,lastStatus='',save=null;
 function valid(d){
  return d?.schema==='crypy.swarm-patterns.v1'&&d.baby===true&&d.lucy==='ok'&&d.r2===true&&Number.isSafeInteger(d.revision)&&d.revision>=revision&&Array.isArray(d.patterns)&&d.patterns.length<=260&&
   new Set(d.patterns.map(p=>p?.sourceGroup+':'+p?.pattern)).size===d.patterns.length&&d.patterns.every(p=>Number.isInteger(p?.sourceGroup)&&p.sourceGroup>=1&&p.sourceGroup<=13&&Number.isInteger(p.pattern)&&p.pattern>=0&&p.pattern<20);
 }
 async function refresh(now){
   if(document.hidden||loading||patternStopped||now<nextFetch)return;
   loading=true;nextFetch=now+120000;
   try{
    const r=await fetch('https://baby-site-auth-production.up.railway.app/api/beev13/patterns',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(7000)});
    if(r.status===429){patternStopped=true;throw Error('rate limit')}
    if(!r.ok)throw Error('http');
    const d=await r.json();if(!valid(d))throw Error('schema');
    revision=d.revision;knowledge=d.patterns.filter(p=>p.sourceGroup!==1);goodUntil=now+150000;
   }catch{goodUntil=0}finally{loading=false}
 }
 async function readPhotos(){
   if(photos)return photos;
   if(photoStopped)return [];
   const r=await fetch(source+'catalogo-arvore-da-vida.json',{credentials:'omit',signal:AbortSignal.timeout(7000)});
   if(r.status===429){photoStopped=true;return []}
   if(!r.ok)throw Error('catalog');
   const d=await r.json();
   if(d?.sourceDirectory!==source.slice(1)||!Array.isArray(d.items)||d.items.length>2500)throw Error('catalog');
   photos=[...new Set(d.items.filter(p=>p&&p.duplicateOf==null&&typeof p.src==='string'&&p.src.length<=220&&/^[^/%?#\\]+\.(jpe?g|png|webp|avif)$/i.test(p.src)&&!/[\x00-\x1f]/.test(p.src)).map(p=>p.src))];
   return photos;
 }
 function label(text){
   if(!status){
     const shell=document.getElementById('bee-skills'),output=document.createElement('output');
     if(!shell)return;
     const d=document.createElement('details'), summary=document.createElement('summary');
     summary.textContent='GRUPO 1 · APRESENTAÇÕES';
     d.append(summary,output);status=output;
     save=document.createElement('button');save.type='button';save.textContent='Salvar foto holográfica';save.hidden=true;
     save.onclick=()=>{if(!current?.picture)return;const picture=current.picture;picture.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='arvore-da-vida-holograma.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)},'image/png')};
     d.append(save);shell.prepend(d);
   }
   if(text!==lastStatus){lastStatus=text;status.textContent=text;}
   save.hidden=!current?.picture;
 }
 async function loadPhoto(scene,isCurrent=()=>current===scene){
   try{
     if(!catalogJob)catalogJob=readPhotos().catch(()=>{catalogJob=null;return []});
     const entries=await catalogJob;
     if(!isCurrent())return; if(!entries.length){scene.error=true;return}
     const name=pick(entries,previousPhoto),img=new Image();img.decoding='async';
     img.src=source+encodeURIComponent(name);
     await img.decode();
     if(!isCurrent())return;
     previousPhoto=name;
     const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),n=92;
     c.width=c.height=n; const scale=Math.min(n/img.naturalWidth,n/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
     g.drawImage(img,(n-w)/2,(n-h)/2,w,h);
     const data=g.getImageData(0,0,n,n).data;
     const out=document.createElement('canvas');out.width=out.height=n*5;
     const ctx=out.getContext('2d'), dots=scene.preview?[]:null;
     for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2){
       const i=(y*n+x)*4;if(data[i+3]<180)continue;
       const r=data[i],g=data[i+1],b=data[i+2],lum=(r*.21+g*.72+b*.07)/255;
       if(lum<.075&&((x+y)%6))continue;
       ctx.fillStyle='rgb('+Math.round(r*.77+30)+' '+Math.round(g*.78+20)+' '+Math.round(b*.78+52)+')';
       const d=1.8+lum*4.3;ctx.fillRect(x*5+(8-d)/2,y*5+(8-d)/2,d,d);
       if(dots&&(x/2+3*(y/2))%5===0)dots.push([(x+.8)/n,(y+.8)/n,d/(n*5),ctx.fillStyle]);
     }
     scene.picture=out;scene.dots=dots;
   }catch{if(isCurrent())scene.error=true}
 }
 function dismissArt(){
   paintKey=null;
   if(artRoot)delete artRoot.dataset.crypyArtOnly;
   if(shield&&!shieldPointer)shield.hidden=true;
 }
 function ensureArt(ctx){
   if(!shield){
     const css=document.createElement('style');
     css.textContent='#root-beev13[data-crypy-art-only]{z-index:2147482998!important}#root-beev13[data-crypy-art-only] .bee-holo-wrap{visibility:hidden!important}';
     document.head.append(css);
     shield=document.createElement('div');
     shield.hidden=true;shield.setAttribute('aria-hidden','true');
     shield.style.cssText='position:fixed;inset:0;z-index:2147482999;pointer-events:auto;touch-action:manipulation';
     const leave=e=>{dismissAt=performance.now();if(Number.isFinite(e?.clientX+e?.clientY))resumePointer={x:e.clientX,y:e.clientY,time:dismissAt};dismissArt()};
     shield.addEventListener('pointerdown',e=>{
       shieldPointer=true;
       try{shield.setPointerCapture(e.pointerId)}catch{}
       leave();e.stopPropagation();e.preventDefault();
     });
     const finish=e=>{
       if(!shieldPointer)return;
       e.stopPropagation();e.preventDefault();
       setTimeout(()=>{shieldPointer=false;dismissArt()},0);
     };
     shield.addEventListener('pointerup',finish);
     shield.addEventListener('pointercancel',finish);
     shield.addEventListener('lostpointercapture',()=>{shieldPointer=false;dismissArt()});
     shield.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();shieldPointer=false;dismissArt()});
     shield.addEventListener('pointermove',leave,{passive:true});
     shield.addEventListener('wheel',leave,{passive:true});
     document.addEventListener('keydown',e=>{if(!shield.hidden){dismissAt=performance.now();dismissArt()}},true);
     document.body.append(shield);
   }
   artRoot=ctx.canvas.closest('#root-beev13');if(artRoot)artRoot.dataset.crypyArtOnly='';
   if(shield.hidden)shield.hidden=false;
 }
 function onHomePortal(){
   if(document.querySelector('.layout > aside.mobile-expanded, #green-menu-dock[open], [data-blue-configuration][open]:focus-within, [data-home-tree-preview][data-active]'))return false;
   const view=document.getElementById('view'),src=view?.getAttribute('src');
   return !document.querySelector('dialog[open]')&&(!view||!src||view.hasAttribute('srcdoc')||src==='about:blank');
 }
 function nextArt(){
   if(!artOrder.length)artOrder=Array.from({length:art.length},(_,i)=>i);
   const n=pick(artOrder,lastArt);artOrder=artOrder.filter(x=>x!==n);lastArt=n;
   return n;
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){shieldPointer=false;dismissArt();current=null;slot=-1;wasMoving=false}});
 function frame(ctx,flight,now,t,x,y,w,h,seen,age,prefs){
   age=Math.min(age,now-dismissAt);
   if(!seen){x=w/2;y=h/2}
   moving=!seen||age<prefs.idleSeconds*1000;
   if(moving&&!wasMoving)startedAt=now;
   if(seen&&prefs.cursor&&now>=nextFetch)void refresh(now);
   const prevArt=ctx.canvas.dataset.crypyArtDrawing;
   const idle=!moving&&!reduced.matches;
   if(idle&&onHomePortal()){
     ensureArt(ctx);
     const turn=Math.floor(Math.max(0,age-prefs.idleSeconds*1000)/13000);
     if(slot!==turn||!current){
       slot=turn;
       current={art:nextArt(),photo:turn%2===1};
       if(current.photo&&!photoJob){photoJob=loadPhoto(current).finally(()=>{photoJob=null})}
     }
     const pic=current?.picture,radius=Math.min(w*.39,h*.37,370);
     const key=turn+':'+w+':'+h+':'+ctx.canvas.width+':'+ctx.canvas.height+':'+Boolean(pic);
     if(paintKey!==key){
       ctx.save();ctx.globalAlpha=1;ctx.fillStyle='#05070a';ctx.fillRect(0,0,w,h);
       if(pic)ctx.drawImage(pic,w/2-radius,h/2-radius,radius*2,radius*2);
       const visible=pic?'ÁRVORE DA VIDA':art.draw(ctx,w/2,h/2,radius,current?.art??0);
       ctx.restore();
       ctx.canvas.dataset.crypyArtDrawing=visible;
       paintKey=key;
     }
     label(pic?'ÁRVORE DA VIDA · FOTO HOLOGRÁFICA':'DESENHO HOLOGRÁFICO');
   }else{
     if(prevArt){ctx.clearRect(0,0,w,h);delete ctx.canvas.dataset.crypyArtDrawing}
     dismissArt();
     if(moving){slot=-1;current=null}
   }

   // The old still-art canvas retains its render cache. The 13 bees and
   // their returning units use a separate transparent layer, on the same tick.
   flight.clearRect(0,0,w,h);
   const cycle=Math.floor(Math.max(0,now-startedAt)/4500);
   const item=seen&&now<goodUntil&&knowledge.length?knowledge[cycle%knowledge.length]:null;
   let applied=false;
   const shared=item?(a)=>{
     const v=patternOffset(a.slot,a.slot*.37,t,{tipo:item.pattern,amp:4,freq:.41,rot:0,fase:0});
     if(Number.isFinite(v.x+v.y)){applied=true;return v;}
     return {x:0,y:0};
   }:null;
   if(prefs.cursor)realCursor.draw(flight,now,t,x,y,w,h,prefs,shared,idle);
   else realCursor.suspend(flight);
   const proof=applied?item.sourceGroup+':'+item.pattern+':'+revision:'';
   if(ctx.canvas.dataset.crypyGroup1Pattern!==proof)ctx.canvas.dataset.crypyGroup1Pattern=proof;
   if(!prevArt&&moving)label(applied?'PADRÃO '+(item.pattern+1)+' · GRUPO '+item.sourceGroup+' → GRUPO 1 · v'+revision:'CURSOR GRUPO 1 · 13 ABELHAS');
   wasMoving=moving;
   return !!h2&&!!document.getElementById("crypy-hq-history");
 }
 return {frame,invalidate(){paintKey=null},dismissArt,takePointer(){const p=resumePointer;resumePointer=null;return p}};
}
"""
# Atlas copies of the 13 original PAINEL REAL photos, rasterized at the
# existing cursor size. Digests prevent silently using art from a different panel.
REAL_FOTOS_SHA256 = "c518dfbdbead46f16c11ea16793fdfbb0f6230305f978d0eaeaea13e66c0159e"
REAL_SPRITE = "iVBORw0KGgoAAAANSUhEUgAAAaAAAAAcCAYAAAAnSWvjAACPkklEQVR42sz9d3xUVRc3jq59zpneZzKTZDJJJj2kAgm9DB2ko05UighiUDQqoqKiz2SsINIRTESaoJJREUQIzRCalIROCqT3ZHqv55z7R0CRB33ue3/vvZ97/pJjZr6z6l5r7b3XAvjnBz38QqfTYf/y90DTNKJpGv3T5/9PHvoRn6fpf/9Omob/a/hFOfmMopx8xoPvynQ6gu7lwSN5U6LV4vS/8KgoP5/x9eMvvV00Ll/0TzT+mzxKtFr8f/L/f/zN/wneo77///vy/2eM/0P8/6u0//8Y/9/oR/+38XU6wPJzchj//yH//2f4/8tH/T/Rw/8z//f/VA/+G+th+mmgEf0Azv9d/Ec6ZfQIGaF/8L//bz3EX84NsOt+9TACR2O8Iczw+a/1t3UAmB6Auv/Her2euu84EQD9sBIjhKgHf27ZZg0/EOT1n7j08GmaBoTQ3z/zd+cKWLU9aiSDQCMRwr5Fv7U0PIzzwOcRPIRPw/3v/4sfZToNP0AE+k/84I//ib9hUgEz6DGOxBCRbff49yy+XNz1sBGM1utD/8TI+7z5F2OifW43R8KSeaxEow8ewcN/e7RaLZZnMJD/xH8AQAghGgDI/0+MXaPT4DZzS38K8GFAogM3t95tABoQoAf5j/6R/0D/if/nmyVlGr7LjvXfPbPs9MPf9fCTn5PP6OZzeBzfezEstq5lV7ne9jDOv+ID/TA+rFq4TSDgRyQv2Ti1kgYaIUD/iJ+Tn8/ArawkRNGxDAxVnDVsMv6f4f8X/VCg2yDExOF9Nyx9+jTQNAL0j/ioKD+HaOpwD/UAkeP3Y3u+On7D+Jdq/298nU73sP1BwYaBwnaeuu/Pi0r+Vf/1eqB1uqnkwmjeEBaTMcrvC5ZuP3j6qk4HmF7/l/3fw0cP/65/wKdLNuv4Di/0X/SW/n/an04DuE0QO4CgYDAC+P6Lw81d/yf8fwCf/v9E/ycVbGDazOwROFM6ggzR317Yg+p6nfhfMvvLxv/+/tH0I7pz2VFeDekdMnr9zBP/Q/+QVlvCCCMDwzwe74sUUFu+LV1crtPpsAf9yn3679v/g9/3SPzVR3ktNsgZ9MnE0zT93/bxd/8CeA1fEcvhhxJJP11TWWxt+S8+/7f86L8bwN9j6iWb0/gg5aRvmV158Z/sH9PpAAMAugVPzBJysH6BEGz1BX34konR6XoA6sGso2TrgjRAOKBHCF+vB+rWmeUxN8+uSAAAWDY+XnGsvJ0j4IduAQB64HehhxcuAKBNVGyWgIUG+APoa6fD431nbEw8AqAfpKjuqE4BGPYI5QcMAdAVRfNibux9Kf5P/IvtHAGXfhj/UVENLUb+TDGLm4l76WJwg0Wr1eI6jQbX6XSYTqfDtAD4jffW637/avPY6QtTBPciD6TT6TBaR2Ovvv9c0rkPVq69/e6mDwEAHsqEaACA1/budTz7/cbNr5WW+h+gAQEArEqRCdZnKMLvK9h9uu//7Nz2du61FfOG3yrRMe/xHz2UGdLVusXqiy/OnK/TaIiHF+eD+TncRzOgl/9OV3c2zmYMADKwkwwwbKnzUmX3FOZPnK0nPo7CHsl/HQYI6JXHl8d8frJX/vEvxiuOHWvnMNiMW/8jGkYAAA5WpFxICrO/v/jpTY8i3XkvgvsbzrWjdQqapvH/Cj7oXodQsv5MzPFvLsXff+eJbvWGSdS18O8KgAEAMB38DAInhpnd6Hec63CmaZfwH8bZ+ev5qH/GB3rt3kPxew+d+RPfr2R7MT5269/ygfv652pnpwkoUToTE34dHpBYQKdDD+vIjq3fq2maxuAh+d93VN8dq1QeOn78T/wMNunNpG237jmHf8UnG85miziM4QEvvd1HUtjT04al6/VAPxjRHiq7GHEP+xH2r6e+PVym+v7wyQQAgLmzhijOlF/kCMXCf5X/ffsPCmKyuBgaSIXIXXTQ53x5bKrsYTp/3rki4d4/H0l/5dnvlOdKN6b2VhtyGI/I6v6R/qBPlcXiiTOtbtsGu8eMUqZvSek1w7/oX73hdNo9q3wk/bsOtsf8fLg7AQAgacqvUXPu+PheMnD9Ifof8n+98hwa1yehtv3i7yev7cy73XLu18fHbxym1+vpB7OuquNVMoQhQAC0TqfDir44GLZ37xlJibYE1+v11Mr8lTE73yuJAgCYOuxgTOERu5gk6H/1v/fsHzpU8gyeABvBcQhOx0dau+5lO3+jc8Phd+U0XfJnhWXN0qUcXX7+n35ledG8mI++z0+4r38hBsfPkjLu/hv//yTOHyT5oSB59LNfG7vvAKfW5wMOAEAhAlRSAjgNgJTsrpfL1w/aW/3LQsHW5TPUR1fP5dG0DtMXFtI/vRQxwHTx12/C2K0xNADiD2XbPjPUmYa+cMxyL2Sg7yub7gHc+4/DG+S4vL79+hOtHecwk9Hu9z0QSvWWlVzXT792+o2RmyqKdNzNS0bH/vLWdEGZTkN8+CGiVjw+OtZ944oOLLXZAADJcRLrZ6V1pqHLLvyFfw9Xq4U/mVhVVdXrAANuvs3rPvTapb0OfZUhCA1WvkQanarX60Gv11Mzn8mXWLubZ7d13FqXqx6uMmgNGE3TWGF6OkJ6RAmcdFRV3dWcJmtD9L8pu0ajIXTw34uTJ8Lsff1WT/c9DaHvL/I0ANzSaZme8+e9QiBf7bzQtPiXVasEOp0GL9PpiDKNhjDkabHnJ0yQWhvqZ3K5eAo0AfFg4FCo+9/lkEAoyAwGAydubm2xVn1TZan5tsb6J/vv8b+drMlftm3m5oqKIu78dTPUupIlfJrWYYWFhbR20fi4O3WVK0iZPRYAYFw/ibXuszrTN5N65Q8I6HvKjuAB/t9/8BC4vj1bcxYBog2GPPJBIy8p6VX6tluW+Ts+OvSfo7uv8V6fszZyzZoSzj2HDHO1SxPrqus+4JJCdS/RgPR6fShPn+F6RLT2X/zwue2k22o5Xle6yV++a5evyrDF8zC+0WZ+Ye3X339cUVHBnf/aZ2rd5s18mqaxwkJAM596NqHlbo2O5HDUvfCAihcvDq57Ic9yPyJ9wJmhB6JqGgCgqWWY2f5H9t7VB8879eXlIXgg8i0pKcEAAIWzgwWfrdlekr/yuKisTIfTNI20JSV4YWEhPWvSrAFV5y9tc1IoBQCQwWDAFi+uDOp77Q90AKhgUiLrn0q/do+HAyH3/m9+/b273YXf9voCjN60shDdox/ZHc53v/7W8OPRa9d4ulWblCUl5zllZWXEhx9+SH26ev0Aa3u7gWByk2maRiMmZVo3GUpNeS8s67U/9Kf9I+0jysQUIJY/GDiy7libxWnpDjiCNsV9odF0r72Ei8m3Sncu++nWrRL+Pfoxmi7BP/zwQ+rj12f1b7l+8jCbcObqtGnM5MipdHFlZejB0vU9+0faR+ifz+djWTzOw1WGFyzIfLOT8LXL7lnPPfppFIXLX977ydm93357Qbhu/lb10dVHeb3yL6SXzfp0gOl89XYIEckAgPomyyy/s/2myZvyjHA/W7m32D1YXquqMiAAgO7OLnFHTxM4vWaPw9UtsFgb+gIAfehQJ07TNFqzdA2n7JdjJdte3/J56ZpS6fEffuDF2CPyY9rDHssz5JEb567J9vXYt3osHfkAADGEz1Jhj+8Zqp9kuY+v1ZbgD+NDYa9dBJ2Yw9Hp+bV8V7PPoIfAg9mK9p79N9mvvznv/d3PDtZqOUt0Gr4xtepJyDQ/e0+eCI90ZAfCzBkAAHmGPKx4cWVw3aQLlj+zp798EvpbBEIDoDWzE0Z/OS/+600zlTL9E/FjC2clFOh0Ouy+sO4r7a6XYsb9tmr4e3+LTFcD78Ay6Wcrc+BRexuoTKchPl+iiQAAIHD0XxEQDYC2Ph4zbM/TMZ9t1sr5K6fEDfx8Wtxcmqb/S1mOLNaof9LnT3nw3dxw4Oknpv7tnTYtjXn/syUlWnzHaxoxAAD+0NJ3Xzn3Tnlh3I/TX1m3e/xc3seavMGFo5+aB4Bg7+zX40u0y0UAADGZrPj3p01LP762aP7faNBq+bvmvfTG/PkDIkbkp0Y+uF9FA6AynY64H8ngD4Wi93iFdgyQR2zPCn9qjQo4upwc7jpNivqvvaO/Irm9b+SH7dEvHf2wARVoBqr+aV/sQXFsSOx1Qg9FoGiQLiNryIfpa3KWx4tyX83KGPJ6xhSaptH9COmvtHpy7MfFS2c9+E41GDizXh40/sF3adq/+K/T6YjJb/bK/+FI/B5f0OIxq9MWj121NH/cctHC0StiF43+ML33//29prz+3QPhRatL/ibr8ePn8ubPeGMmAOD/sPATr83QiQEA8qcWcR+1rzL62ffTx+cXfqDRLuGPfOq1Ppp5b47T6XQYPFT3X7XpO+XqL79+/MF3kxInsWbkPT/twZL233SspASfoVsnBgCYVLCB9XAdH4BGK7OPpL869MRHadoy/qBnnksaOe/tPg/Sf9+m5s1bqln6n80v/I1AlYrz3LQn3psSM1zyX/gIoKzsz71L0E09yH3UvsYH88cP+yh/0hfL5o7nPa+dMDBfO35+r/3/fbHQf7Z2xtbte959qDzM/2jl2s8LFhTI7/NUq01j3v+sTldGvPjii4pHy79X/9Y/m5y1Zk7SluXaeJH+iT6DdHlpHz9o//ftacObk2fs2bzs/b/jD+asWjprzYqnEqIBAJZrx4n++n4ts2ilVlSyRst59MY2jQHQaEz+idEzXyzbNmP+fvGQuYahw5/5dkkv/X9G/AgAQLfgm3Gffbhv+d/Kx1PzucueXvXZ8nit6C+ZPrC9UELj617bIQYAwHAm/HcGRCP9/MvD5o/b7EuKnkQPScunF0woeoemaaTR6Ij7fmpS4kDh+uc2T97yxpb3vn+jdOjuV980/PjRR1s3Pb9D+/70wk82zt0d11vV+pvOIpqmMZ1Gx+71v8xH8n/4m4oszfLIdwAAxT0N4cNfjcp6cI+HpgG99NJwSf6y8YOemacdDgAwXzMg4jXt0L4AADvKNOyPNo6Pe2f2bMnDe/UlJVpcMz+W3av/f/c/6N4PAL0eqB3Pxw+TSnmvGa2h6rqL1etX3gTrhoJJLIutO7PKl3i1pKSERghRewuHLJCo+qWOH6YY3NLSyLhwucPMZWFrZr119FRRUT5j8eLi4H3lLizUA0K9deQtc+MzGsyB3RwWfuWpbN6S9MKq4P3ISK8H6runo8YopJxnu530XVdV/ebFlWCvyM9hnLG64m09EfVw6hSlR4j6aEneyCixePSC4dxcS08XbD/ttNHA2PL29l/+KNNpiNH68tB9/FGgx0brIQQAsGW6OqXd5S/ic7DLCbmiFVp9VbC3zNdbn/15asEEhVA8u85uvHPpt582bgGj68DsN4exgmT1JMM6y/066r4Vn86XKSISMrP7aazdHcya27dqAFE7ZurfPY3uLfUPpub3mb17ysKMeotpi4jFqluaOfwl2PRqAAH6s8z4bVZ4upjHmOmgsbJ1F1ouvaIBPDMlh8wtrgzed2R5eXnkh2+82E/sC05dEh42sKOzk/7aYq1hR4ftXLFmR1VFUT4j9x7/7+fQJYOBo70A/uIcwAEUqf4AhJulPacKy4FEcC8z0QM18pPMESKp4AWPOXi3ov3yZvtWsOYX5TNutd6K9/f4G5aPW07l5eWRL7z31GMR0TFDhk+KHNza0cq4dKy7GQFnS5H+m0u6Mh2hH63/k/+n4BRWfk8eucuyMtxm10YWj3E5SYN/YNBWBQH9xf+Xx6zqLxBKn/MEfbc2/vbjboByX1F+EeN2p1fayT5n0mq1kJeXRy5/5bMxMrFi2ORRszQtLa34yXO/NWE4/uXq4uUVZboyYrR+9J/4cAowfXnv75k7fhmPTyr6B+hgEuFo+baosiiEAAHodAj0emrsQv0QjkSaH/L7bly+cmab+fxBZ35REeNuZU8MFRlqPlVYSCGEqNeXfzRGLI8YNnrcOE1zczNefupkE4/J/Gbjqg/O5hcVMYoXLw7+RT9g5ff2Doc9sSQd8cVjcaCsLpblh8riohDcj4z1emqs9vgQy8DuF2l7Tc21j7/ZANDp0enKiEOdd1Bl8eLgff179423x6dL4gdNHBY77Qpxl7p6tLuOL/AWvfLO2rNFRUWMxQ/gp+urUB707h3qdDrMeS5mKA9a+npQ/Y4vjn/rQYDo+/szn+ZPmhCmCJvdZnTdrT7zy1ZDFViKiooY18+VJRu9ZE1JSQmFEKJXbdg2L1ypyhw+KDvb4XDQ127ctra3dX3zwdtLTvwXfno6ysvLIwEALZs7Pt3i9GwUsBiV/frEfvBc4S7/g/a/dnbSuKhI/rweu7+ro6t7x2eHzDU0XYK/PWM9d/XB806apjGEELVelz9XGRWTO2Z0bj+z2cK4dKGi0x+giha9vf7Yg/pP0zoMoV772/3ZhGxbUw/cvtu1SsRl3ho1nrnisdfqAoWgQ6Dr3d+Z+8q5MeES2aI6t7n6QBW+AUoHOzYUHGY1tFzpI7YFb6WfKqTzECLfW/7NrCSFMvuxoYNHNxvNzENnLrS5CP/mdZ89X/5f9FelozxDHgkAoJn7a4bT3rKbzRNeyXhz7kvFORDSocI/8Q2vd+R2eO/+6Ah56n4tT3j8Ul2yQ6ctYbq81dlrDlGVxS/2H8ik2vuRIl408tY/p+QlRoalhtE3q6tphMt0IgLzOdyCm/PXzjr6MP463VZ1T60oqanbuJLPFV4fn/vci9pCCCKE/sxMxhVGDeKLua+Ak9f++9lrqxzHwKIr0xDNlVTkzjfPtH6xYt5wN+3mOUIsZVsj8ihmm5n8FumTnX8EbvLDPF08NkYqZTFtr7279VcECCiaRqNGAV5eDqEVq5fF1rvuBju8l9NRCEW5XJF7KyMrSbTqqbgRy/c1ntFp05h6Q1Vg97IsXlCq4bKQfQnJFHw//80v7yyblZUREc7rcVXXeRau0fW9cvqPn+12hzw9ogekMZlw7bYZEpOY5pS+/eZx4t45sk+n4RubTZKXd95u3bvq8SQc5z3PQKxfTvx68NnLLcGX1BLMbNiUFI2GXvBu1yoyFxp6blbkAyO3GIK/LEwRUIo+TD9izDUG4OCrawyNn81IUYeF4Q7HbYf3jZ2vx36748q+VqM3azK/Bvgp2XDgNgXDVNauzIEpC3njNpd+uSSNh8x+ycv76luLl42PE/PCniQQlJeXHl1wqZt+MVaEzN9vTY5GQy94/zzhptERo8v1oV+mvyXgp4u5dpL9TIPHc+CtzR80AkJQsm8fDgAwRB4z4Nq5cz95XAGlWiGB6NRUuFpxBaIi5EaZOvo51fiyUoMhHYEBIM+QR+bk5zPekca/xADq4pljpxb81HR7cY48KvDjrHlKtLLA/FcmBnieAcgyTSy7KiJFLmbxZtNs4vDcYsNNWqfDDFVVxO3bt6HwyxXxm3cf2tdosmYNbGsH9ZD+sN/ugjE+p3HCqJw5UPDZicr8fKLBaqXyDAZ69+plHGFD22KLyXJtoeF4GQDQq1JkAjHf7FtcCcH4lfGZDe803EzTpTGr9FWB6duGCvqxclCPzb1AhAt/XblkfcOg17LV4cpYc11Fnf+bordTf9178SdjpzNRpOyB1IRMuHrBBikDiO4BA7MXDJYvKc37UsPrsrolZz6oaF20URsn4yqfDLkCpwynf11or/W/yIsgjOtPDFflIUNg0YiNcdvOvNqo05QR+vLRIZ22hBmI7JCIGWGzMTb1y1ufPNuoyy/igjWIGW6XB87+VJJSvOvrkk5jZ2pCRDrExETBH1fLoG/K4O7BOQOfixvJL9XN38HuMXVxtv72rvWjRRvj+GERsyxmY+X1201XDp5f7Zw99N3RHIp5/ZsLekvWok3JN7YV3MnJL2JUFi8OapZs5meoBCzAYB6L8B9e+2b+nTHPvhelTo93XKho9f9a9F7KN19tKzF2d6QqwmTQp08qXLh4GZLS0i2aUSPm9I0LL9XqNvO7enySM1vfbF20uiROSARnWXu6Kq/V1HOu7t9SOuzpN8YTCK6Wf7/W9GAmnmcwkGmbdfzXOuwCZljmfBdD8nNBweN38vOLGJGRLkFr6+3gN59siC3as3F/d5slkc/KBuWYcOi4fB7UqmGWicNlc/jJuaX0vn24AQDy8vJIXdrKmOFvC/O5qO3MshV3T19oM3gLRz+5gM1yHX+ntLTtw+fGZf5n54mbOq2WqTcYAttWLRTUoBE8iUjwlKWn8eCaD95qfO6ZZ5IiYmNN9adO+dYcPp546tSFEhaBp6rCpSASi6G+sRnkCpmJycDm5GT0Of5l4cu8zh6z5JOt+1pXrHglThIz+AkBL/zo0eI3ltxsd74YJ+c6vn1DGxWep3f9GYlrNIS+vDz0y1tDBc0oThSujnmutb359FuffHf6vTkjIscvGmPcufMUUbj0lT7Vt+9+bzY5UuKUXIhUp8Ctm3dAHSsxJWRmPysIH3FkydyxMs00qS0vz0DOHJsqm/PkzAVOF33lzMGdT19uCbwQL8WCK7XyyLT3aszFY/aPyP991hmttoRpMOQFdLpb/FhnqUQiTXqizdV9uGBl/p1FMz9NHiSTm6puV3lXbF2RWXKo7IDT6otIiU4BWXoklJ2tgEHqGPOYoYnzmKniI5uW7OP7zC7Jm/sWthYVFCWwVerHOR53+ftnaxc67pYuFkamB0ct/FJZvBiZDOOO5WpPTKhYs7SEs2xdnver14r2idmSUUqV/FsH3vHJ1CVzrC9O0WX0y/C1hoXCHvdZXFubjS0sthiDSExOJw3pg9qsbQAuF+AhkZ/ERM8HWJ4jtdfYvA8OvNy669X1MRF9c5caG20L7ja1i4pLt0FqVC48O2515IIv+F0jlonizqyxN2rmx7LLdzX7Zr6r+ZnNxUen9lGun//ER6viUJxv9jvDJViQE4jkc8ZSmLWwRxh699xS1YVxv1xfjt+Nehe7wgW71NQQE89vEgSkn1y5AuW+yIqwXzc2dn+8ZmlUUGV/ubGp+0WfzX+u5LMT0zQvxYzzs21XLqxzWLAKqvE8AIDeUBVACMGza264zV1tOWFsb2FWvP9SWcmyeWv237iVFCf36suNLntn64qMeLc8Se3ym0PhJFeRSA0eNzbQJwGXnSm7vYkGGsUrXf6Xd95uLT2gS8zql7wvUQ7LTV3dw+R8zDoujQf947g9NWcwAgCguaenGgAgtxiCAAhmbq91Gp2hWF7Aun64mqw4unHB3HcP1DYlqtIDyy60easv1H/cV2TKyg7r9DewIkgiMpacNqlvIDuKjLh8qXElAoxWyCHw8r76ts2fLkkcnBW/J5Hn+7y71TxSwsctI9RM6Kdk2OCMlXiwVDi6XB/CEIKZB1c7zzc0DojgcteNS0i8fGTVtulA06CFNDwvL49sv3OrMFkapVRLIv00YpAcnpDKHjEykNY3S95SXb0WIT2l7a2BkiWffp24NVNzZoA6cYPF7hghYXDNk9VpMEypbgeWOPhgqp5nALIoJ4cxurzZ56MYkWK3ZWUO23PyzDuzXk/Q6wXacRJaX1UVuHDs95V9nZ1ZgzGHxxcrBH68jJ43NsefTofkP96s+xhhGF1uvUHkGQxkyfLZ6ZnG5vMSl3GN0+kcfSCDp/h5gGJIghB7IhIiGTQAivY2VAMAVOmrAggQHFx03tnS5ooLMDzrOQm+y6t+fGfexQ3Xm1JkYVBlqAo0XGn9UB5HJwrivX6gxKRMGk1OmTY8oE5khp89fmslQohOUygCZz6oaNWV6BIzBiTtgTDP551mk4YtxMyR2SJQJPO6Dx6zMQAAosaYmwEA9OWjQ/n5RQy9IS8QcHrUECDWxkoSLu9cc2iuvnixJ31wf7KqyhA4ffbEqsSItNQ4eZLf67eQYimHnDlrRiAlKTX8+PlDawAAjVKrQ1t/e9f69eaSxNwRQ/YI2cI1RnvnqHBclvnejO0TI8RRg8SCBD8AjW5EmeoAACqLFwcxhKB8yysuo9Uc6wnR64SR8Zc//O7w3N93f9qeHpcWqjLoA2Vl5atE0epUQWyCP8hgklKFgnzyyZmBhIR4aemR42sAACTKwf4zW99s0+0+kJiVHreH4InXmMzWkVw+n/vEe0WPieWRY0AgAKAflL+BzM/P51a9ondRHFkKD0efcRz2S4Zv/5hbXLw4ODQhw799+3bnkd+Pro7z9E+kOjP9VTwLlSiso2YMVwXIQWrprlNXN9M0jQzQmylu3t2SmPtun+/TIhkrIgXY4AuTYid9uGnm1MHJdRkSjpFEAEA2Bqt77d8QAECwaPl2Z9BuS8aBXt+/X+7l9Tt/nrvz++/vqlT9g4YLF7wVFTc+j1AqUxlctj9I0SRCiFTHxwYS1LFhLR3GTxBCtCJ9VOCTrfta13xdkpgzdu4eqVSx+k7D3UliLuEekKyENJWk/W5j69/KNPry3ix55urzTprBVEtZ8NGYIWnlxR/NPvXp3jMev1Eo3LWrPOgw93yWHMdLiVEx/Z4ARbJ5QmrAiOGBxCR1WM3Vik00DUhA+qm38gyMdxeNLni7YE5Nokq82uN2ThRxwdE/lg9Jkaxumx+jAQCJZcHzAAAGQ14AQwj0+gxXoyeUBhS2bmB8/0sHt5yet+2X9+4k9ksMrLuwzttWX1s4PDotIkOS4u+maRKXsKlpM4cGspISZQePVW6igUaDs+P9b+5b2Fqy+UBi+tBB+5QC1efdJttICU9sTkkdDSr1gG6vGWigaURLbFcBAJaty/MCADjclnouh61gMyXLGEj5x/Fdp5O/+k1/K0WZ1F8eJov0+kwdEWI1ZKmfJYkMDbInZEP88McpEgS01dzRIwvnqFLiwjM+OPBy6y5dcbIyJ7dEzJC8TgEuQiEmDFAPg+SorC4eLxSggUZn+PZmAIDyXc0+AAC/H7vK5jPEJBEq/OZ73enNB95J/G7lWauEj+OA+/o4zVQVJ4Tb5vwaWsq5kNol9sd2pU/OsURw0op66i1XcJwcOHlyGuPXjY3GLYfekVDxzp0cOf0uhgcldp9VNUYnHUiE+/uwhKwA0L0VWVRRlENcrXQv6zT7NSwavYrF5YRkfHQ1TBgQRUWLIciVLx48dXXxL9vemC70Ne9PSbTTts5WnB2VASyGGCL7jAFP+y+hjuYQ4aAkHwx4cvvH9dd0yc4O03Gb0RFjNfspu5d+RtF1tSw8QrBYymXuiVt6sWmcVis6bjA4KvNziFqPdVGHLTCJjXlfkvZ7IuAzNt6J5FMShYIFQbF8wZBFu3ae/GrJSKKr9Wgs28joaGjFwjJTEU6IQJk7Bqjb+0MNnSRBilSv9V2yZ+Pp4nnJLDJ03G9zxvRYKcrmoZ5Wuq+dUkhEy/gsemfqZ3dqaBp6TzLmFxPb2i+92eG0jgyjGfnEgFSvkCbqhEyOiCPk00gkzBv9yuwf96/ZPFnodP2aHZtDN1Rdx8OT0oElxEHRPw28Ha0hS1sr0ezyrxj+4rxPL20rSfE4HMfcVmsMonGqwdj1zPQQ5wSwhCsYgLZHbnnjtk6nwwr1ero4J4cQcUxTQghZpDziok+RobLaTRcUpD8sIVoKRj73Bc3q/dtOrFk60H7l1s/xTou4rdvOyxqWfNPpoOKTxwzjdRw8Rd+mCSSIUiwbufbbTW1fPBVn7fIebWkwqv3+UJAID38GrleWMxkw109RB2Zc6m68f5wzvyiHUddKLnH2+EYjJrU0N2ac10Gbb7BklDwyUggKLj//1dEbvl5nWDEq4Gv/javEWNdrarH4hFQkYQhhaN9RUN96JNTdEiIQQ7jsxcfWri2++E6y0e87bjSbYxzGAEU54WlTRF0Zg2a/zpQR2/Y9Vt40WKvlXDCU+HSaU7hDcGWGK2ADvkN8OHdGCvtmU1NtGF8hjwiXASYI5s9+adLXu74s0XhNgaMR/CTiRs1tLDMtFeEcDDJyE6Gj0Rpq62gmaJx+95lXxq8s3VuW6nHTR43dzpjO7m6KxjzTTFX+a3Jp1Hyf12tY+esLdfdKf5BfVEHUXzr4itPSPR4TcF+YOXWO6+rVC3UcviBMFaMEKQdf/MaTY4q/2F0y3mHzHeJHKLHa6mo8KT0NyVkEaHKz4Or126G2LiPBYqIPlsye+fHPpy8mNxg9xztM9pjubhNFBfxPWNtt54QxUYtJb2D/T5/n3wadDqML9fTGVycxCa853+zCmDdNgm1DJg+TMRHnsrWTlIoj1cDmc5574YXHd32zc8tjgm7skMrbQX1nuUHYxj4POQ4C5sWrwA5/hG42hREYq+eD6U+++PG2b0tSwMc5xgmaYtxyNokB95lFt66UfRF56b2hPbU7hv6n4aZWq+UYDAZvRVE+49AV05Jui200BwsWRI1b4e6ytjeGSSVCeZgEEE0uWDBr3M7dPx0dE0T4sYRYFZhMJkwqlyERiwkREQpwOW0ho8lOdHb3rNBOGfPpt0fOprAZ6JjVao9p6zJRbofjmQTLgVMCoeqNcDbzmwnLi+5OKihgHdm4KVC8OIfwBn3Pmp3ByTwUWoonj8HDhIxqlYJPxKrD8MvX63bOef3rBQd268dH8AKHouMjsdamNlwRHYNYbBmEx2aAras2ZOtpJ6xu0OVOKPjw2zXzB6elJf0RCCKwGB10j8U5X9T0+2FgMd8iwLdz+tpe+0cIIL+IJu5eO/im09I9ksFTvqiL7nQ2OKFRJlYJo8JF4MWci8e/MLH4xw0/Toticn6J4aTSl25a8NpsFSSKGTArnQftTfZQa2sH4SLIDybOHfDxtd8uJnuczONd3a6YbpOboinn05cdCacipBHL/ALpzrVvsmvuH82vKKIZ35/5aXlbT0//4Vn887THvZLHEgXjI6VsiVLa1sENjOLeasaChPmIy04yMqLGxNS1euiazASUncqBgWEk3Xy1Ht25erUzIhr3RHKk44+0e+jcuMQzPidSXatu9iOMwZJy2W+GemL4PInopyc+i7x1r6QLCAN61LLYhT2NrsGjR48obapzGJi8YFCZwGPFqiJbkD1i4ptPflbz3n/GftLRQHklY7kjq2+1jx8zLtvUUeUV9c0czPA7A/8p3VNKDhoUNvidd36cfsd0WHis5pezndaezPqbVj9FMlhiMfuFZtcFHpfDPrn/9bZb9xcgcH83TrnhQFP7L5dMkKlin/3mTNeI4ncePybnBccqFCGSKZFgZiJpKGo9vyDk8LxY39wajFdzGd1NrRAdpwZxpBq6mmvI5JRYjIge/MeBE3enDUiXXBcz/KrmBlPA5WcGlf3kSZrHijv/3DSflMi64Y1C5eXlPveqfsovz1naD9ywQ6aCeeqrSz2jt70w9rcwzDlJJaNDhFwK3ZKUocEb156jHc5X6ps7g4lhBKO90wqJiRHACVdBY21DKFEtJSIGDjn3Q2nHY8P6MirlDH9SQ4M9YPJxgn0GqpNy5/0dv0tQFzIYgKRX/aLUH97TvuvWBRitSvx++/VTs796fvnptJjYYXaXg2ILhSTO4Q7zk475jrr6ApvZFUyKUDNa2u9AdKwa+Ao5dLY3k8q4aFyalXmx9eDpcbRaWQmhQHLQ6wuYHK6gSMxL1B3aZ66srAw+sD9EAwBtGJ2QLibwx8cfv/PR/NhY9kevDkRl5Z37ZB7vFBYDSEGklOySySczOs1p0pBPSfX0XI5OCZddv2s7nZ4UNbrNF9TbbzX+nJwUF2aLV6d1+ruGRgXpCmRxJBMBf0CkFDKrjP4B3Hi4dn9/7MHnrbPTlef3NbZXn+gEaTz357rfWp54+sNZB3FJYIpMxQ3J+HxCwIwcYL3Z+JwtaC+4U18XjIgSMJrr2iAhIQ5iI6OhtrE2lJWVTGRED7hYdPPc+P5K9U22IBRbX9cZCLrwYFaiKumNx9b/yf/EgkRW1I0osry8PPT6tM3pIi5Pq9+3oFCT8pS6/M6+puXPbf6Ji4lmhiskIb6MSTDDiIH11Xee89j8r7Q2dwZjI9WM2uYqSE3sAxFRYdBwty2UnpaFqzOkZw+dqZySGa24ycf4sXX17QGH1+OZOHVI/IipWdZHHVJ467tK5dlfdrVXXyyDMJX667pzv+Y/vmztAQZfMi1cIQ4KBWxCLGUNtN68+ZzRGXylvqklGB6jYvTU3oSklBRQq5Rws7YxlJ7dF89KUF74+seyaf0HZV9jcfiqhsaWgMvpCSTGhqfoF83seOQF5edyMsVi1jNPrT//Xg5M5VbCIc8H7636SUDALKvHFwqTSeghQ5NHnDx9Zp7AS7/i77kUpGJNjLLbcdCHNxhGhVHQZsRIQXY6lpRLXjpbTY8Xu9oqgiQj2cnAA1EMBpUe6UjImVnQ8feTgDoEoKcqt+mUu3+/1F56+Q4kRYpPHDpdOX7pp18dE/H5Y2MiFSEGhwndpp6hEWLRfJvDU9DS3BKMjY5keBx2kMgUIJUIoLu7i0xISMLkMvHFTYd+njAybdANIYepbm5qC1ic7qAkTJj0xrwn/pT/pEmTWAKBgDYYDIHKTeOUB0+3th+7boE0Jfc0njxx3OB47Ei4gDlGKmMF+TIx84efzx5Qq1WZajkzvqmpmYpVK7DuTjMoo5QgiYyDruY7VEqiGoUEyS2ff7ZqzoL5s76XCliq1hYj6XIHvYgI9Xt88ab6Rx5SOUYry3d+1X79/I+gSBh2+s7JDzVrX/36aDhLPi4yjEmChI91+OxDUcD3ssCHPdtY1RJSKpKIyw4TJMTHQ0QkC6402chBqbFYdBz/ouHo+fGZsTGVCoyZ3NTcFbD6qGDftIgkzbzcB+gvYAkEXSGDwUBWbqOVW37d3P57xQHITh55ZnyfaEk4X5zB5UCQIeQxnEA20xzhQKz79O9eBzfd0y2iJCI5dtfbDurkZFAnKqG2roeK4ngwaZSt5ts/VP2zVN7KCL6wj8tk8pN+xLIGg10vfjo1GiEU+hO/tCtkAANZQmv4K5+u66w75+ErUtCarOF9EwELzhDLCB9PwGZjJLd59JDHMg9t3P4CE+e5lZP5130uchoEiZ1EkD9GKVTGl/9efUghxPrJ+ALNcWHF/H6CtBMiGXOQqdvkt1kCrJAfVZV8cCqdpv9+FYigAVB7kPaLOXTb6GypKjGSK1dhXQRLxP6cxcTHW10eikXZcZq+9pPDbKpvrOuC3MFZeGddLfAYDAg4bUBKXBCXEI+uXLiFFF1mVkZc1k9Bb0DVYvb5eXwOK0Cw1mseK+78pKCvPEkasMtBTv18wyLPgnbjKQDk4BL+MC605ap5qlQFWwmXeoAQcTZwAU02ue0YC9wEbrlpsDkdzadO1cDjUzNwvztAM1xm0lzbiTJjFBgdG44On6iBCYDwvgmq70JOX1K11+8XMJksLpNTnDuvuPPbgoHCPn7S64zk04fOt4oinIl2Guoo4PL8Mia7dXhsSvQQVWLs9uunILNP2ieEL1RKk4hCIZIVspgNVlt7c1NzOwzsPxjvaroLDocVrGY2iCIVoI5OQTeuXgSZyUjgYbJfiQCZ7PL5/AqugMUXy9YPW7awq2hqPleinYpup0HowUu9vwPpokIhomNOWlqNOTjrdu3N7bKw+HXMnuC0YMBPmU02NsPp+o5gMlZ7GlpKJFGRRcG7lje9Jo/trr+picHid2dHS6eFOhvnNga8wwQc7ECbj04mQoFACg+YzhD1+6nD5bUDxmjpEi3gtw1A9258AgU0IPwS5meLUHN0X1msIkmYWsdtwSPEilUujm2ax+rHKK8X68ZqfwSbufnCjWYYMK4v3lR1mwYEZLepE/HEQkyWrsaOl12B9jgjpCQk/WRzemMpk9+PszksRpC5/o3H1nfO2TBJWMM2evkdfDrQbRUZFUYbACAeg+0KkQH2d29dzG3qaZhRXrvvg1iV4lOHHR63Ou24K4hhZAdlcLgczTW32mBE9iT8TsstmsMQkHaTC/EYUiw1cgB+9kwZau6WsRJkkT+5bSjWFuj2M1kcloCg1o+YmmUtmLRBKPVaPDCqkEqvMvRuDtM0wvdf8nME4rvq9JwkZWxCRt25X0EVIf/Y5ofpdrsT9/l8mMlKGDzdxubahjboM2oK3llVSdM4k+w0WxEmCseYmSOJE6cPQ/tdKabul/O9xeVXhYzNfoLBZon4wfX6RTM7pr7xRVinS2CPt0oo0AIY8vJIGgD9IuXaCNoj3P/tnFGHGmPHpx6qWcWQqj51GrsfZ+BBzOtw4dev3PqJtJsafqqj4J3JC3Bn129wlWaCRXAHFAM4EGGZh0pO7EF3mgUQq8r8ye1EyRwe+N3WIKvTY1z/7Evvduh0ZQRAIaRXKWgALdzbHEchht8v4uKt2cmq6KSosJhDpyuBz2Wu5nD4480WO8YT8AiSIgzdPebm+oZGSMrsj7e2NgMe8gANNBBMBjBFkejq9RsoJlKOMqPSf/L6g2qH1ezHWGwWJxBc/8a8Jzo36AqE7E6/tyOylq6/QYr8cNsGAIgDtF/CJ9qy4gSq1GhR5NLi4tCAT5//msWTjHV4AriPdtPjR2bOaKhvgZu3jDBs2BDsRsUlCAbdYMYDABQFyUlq7OLFSwCMu8pxowaWIWAwOrucJIfNIZrajLbF7+9o7T2UdAo7BQDKThdaXFwZBJpGrP3g5/OlrZnpQ6JVMf3Ca6UluIjn+4JgsiZYgyEKLD4cKNgX8vjaj9Z0wdjMAdgdsxNEFAU2uwOc0kRg8pTo2JlLaGALwYgSRvzqtuHJjb4OP5ctYIWYgfWaebmdn2i/kQdgkB3SjFTLxWPCTmeEA4CmQgzwi7mS1kHpQ6ITwzNwqQJ9ToVYO/0UhiMKhbwuFBvGofa3dHkDDWYvPTJjONR6/eA1dUK3OQidEjZ4Q2porD5KJ3cZfcNTE4+5TdDHTjpCHp+PyWNLIDJSXPD2sM85a5aeDzmu+IMW1zHh3cQIB9wF6soJD4snpbui+nAT5SkoccT4zOWXzlVPDoT8bL4PBS0hY+yZG78doTDOOlukt8tbF/hQrJC+ZTkmaAW554BR2fYEt79jc0uTaa29IbpxwOS0fW5TYJDXhAXdTpLFIFh0vCJmyZQXHFzOOG8IoIpsOJGDVRZXBvFCGpCob6Nnbl/4ceiAlKnVLd5Ei4+Zvrz43Kqn8kZxeQQ5XCSPoDw+WsxCLnXN7Q5IUYZQ/xwFkBgPZJEiiAjnAs7koNo6M4ikAiVLGKvmCcJCBO1jBhji/VPzv1mSnl6FSBcJz+krfHHlzdSlmh7HpToLWQiA2Ec6PK/0wX4aOlA9tcEYSsyW4Mlv/XB19dwnh3FYAe8IgVxKeYMgFYJHXV3dTaeHIWzooBhUfbUDEwlZWObgaBT0h7AOkw/CRJiKIY5IZgokJBcCDDviVEZOjpkfFfVYMI5Ti41ZW+nfWd5M/dFgdffi0wgdSfB8lDbqp1G5Q6acb6vrmyUOj31x19q1YweO5sbIZMNpNpsyezxSCU2rm5tqITcqAWVn5gCDZkJsfDIoRGIQsJmovrUeuAyekhLI1AwRn4wUCBgtVuuZ5kmDnvs1MhJyv14bMFSVk+Xl5fT3Kz6Knjd4JD/1fLkrvslmG+INVbGlwm/9GH6m9pbdiBE9doY0ghPPYeQwBXyy0+UXSqlAH2ubbTuPpvqygoFXfcHgNWaQfCZWxJroIXBRkBDtwVie5wM0a1SAyQlGERRhxlkVLW5q0fmYAd2FJQYqIw+ocgC6vPzeUb1CQGdVNZ64x7nf9+3fZ7q53p3CdbPSf/3ixJoJs8dy/Mg/QimKpCg/Q+pj2tUtN1tofjiBYgaEIwzjYLJ4GSZRi5GMEKCeu0bAojkqAS82IVwgC3lxF5MR5BzeMH9bPgBAV7wDnZh/wt9c3ky1VXS7jVVGEoBGZ6pzbGFEyg2hhHvkVnPFzDBetPTLHwu3PzFTy2ECf4g8TE4HQpQU0aBuaKqmoyTJqE9UNuKwBFiUPBZTiCIRS0jTDR23kEQgjeKJpAlCoTCEaIyJCwL7X9U983IhFNLHHefQysPvBcvL9bShytBLv74Qnd2n8qQMf/yH1JxBMzub67IFitjkX4s+3DTl6blYiMEfIZWH0f5gUIowXN1ZfR2ECiWo+o9AJEeCiWISsLDoeCRnUl5r7VWKiIyL5YrkCeESfiiIcCYHD+1f++qcl6vS04Fh96MTa1/yV1VlUFWGXvxCGlCfSS32SdGcW0y5/AfSa2vsaQ56N27beG7KmCdwjpCtYbFjSIvZKQ4Ti2Kbb9yG1FgfisoZBT6PBBiyZFDlRoC3qwtd7W6EiMgIFSfIS0B8AclgiBgOAv1e9MG055eCkNIXLqDKRzdThqqqP+mnaUCqvmc9s3Jjfho6aMDUO+2WRLVSnrxl88Yvpj4zl4MzWSOkMjFFAiYNUaDuaWmAyGgVio5PBF8IQCiTA08khQiZAFnaGyFAsFVcgSRBwueQNMIZHo/zzNsvPL0AAGiGMIgKPvvSX17eTN2oaXBXVRlJmgakGNTomd9X+OOgXPXUO23uhOxoQdoft6q2K1Wqx1XKMAlfIKFDJIOS8kNwp7oOJaml0D8tHAQ8DsQnJUJsbAQwOGK4e7cNVAoClypTcS5PROEYiYw2R/DatZsFfrz5dnLyKHqBfhdZXt5MHars7D2dWliITqYhjyDntZ/mDB081dxwLZFl7E7/cvcrK5+ZMZuDkGgEI1xGuUhSKgxSMc2NdyEuPBNlKDMBUTyQ8WQQL5aBVEIjS905kAvClZhAppaIEcnCCIYHnGeefXPicwCFkAp16OVdo3yjy+Ooa3VnPXV1l0iaLkSqvsgzst/Sn6YN7De1tbM6u7LK6B48NPaQzwcjWfIw5A9j0bYuV4yUwYo0tdehcEUKihXGABMJQcgRgIrFBJUCkK/xPBJI4iNIXBojkDMohYiDAn6aZMmwz4eEru1wMeXY4vVTPKMXxFGXWs566iyXSCgEdDahw5M2i/4hs3/sDGMLDDvy8ynHG2/mf9LS2jmNK2RxIrgq0mSzqEHoz9j99pn3UsaFT2Hwg5vocEcMhNsLONHBF7wdRDh9lbkeG+B8HseYo+ViOpjWLw53mLyuyIi4Fwqf3npw3NRk1q6XK3xVGUB13uM/rtcDzJ69IL4s/tNu1vUdT19vcqlkPESsWDzLLOcx50XEh0s5/DCGNySkfR47RCvZ6HZ1D/Q098DxShcEXAEIY3vgUpUVaK4A5NEJQLFjKKFAhEvDxCE8gMPlI99nPb4o4VDzKQ+dUV5F3t4zOXZSCnerwIsdmd7pCs6ePTv27dQdXakVX86+3OxWSbjAe+epie2sgHdhVKpCKpDKGb4Qk3I7bHRaLDvQ02k713b1jq+FkHzMjZJ1cbpbYswk40KAzQmThMtZAaGKEov4mFguIgMBbrD7cnfCSwzFb0ctVnTkUh15dc3gqCf7cP+j8BLnJ3a/FdBq58UUzx7fJTxQOue3hqqocA6Xt/r517ulHM5zwogwKZvBYvgomvIHg6CWilBjyx3oaGuC001V0GpqAykDwGLsAHeABkFUPAT5PErC5eNCPjeEAwpS5yvT0j7T/VqiLcHTtGmoEEbhTF7wGIPH9SeePXlpxoynortS+vjCGm+FzzrdvO7JaP5kaUT0bClbMoAXKZTIwuTMAFdE2Z1OMYuHRjQ7Xe8yEBzuDJc3uOURFgLHb5rCxNucjo65TBZ3iidcRSr4XEIhYXkxpszudgdiQqkHDo3aosX0VVX03qnJYU8ni7MNd6xtoAeYPHthbGTPf8w3zbtnd9ywRbGFGPOZpU+00AAv9ImPkohFcgby8imz10zLU0UBW52pwtVttAdt6FMvTRpFlEvt7fGf8Ao5cmFEJEcKSkosFeJKkTCEk8zQD2U/ZHFcgkN4bQN26VIdueDQ2PjE6dIXqtI7/4ByPT11an6MJF5m6brb8lR1x7UoPlskXvbcf5oZtGBRanK0mM/ns/xkkPJ6fLRKrvR32ur+6LG30zZ/19t+2tXOEGBJ7oDxO5oEbnhUTBiTT5BCAY+QyyUh0s+AIyVnko+zfi6NxHlY6aXSUFHByYSJWbPzD1/59rweED1u3qsxkQGw1rbUPd1WXxvF4XK5TxUUNgDOfTE9MVzME4lZwRBFeVxuOlwdT3fdrsBCxtaagN3yttjvtAmCjkRkbd0TkCq5IoUqnM3ASL5YTMTIJSG/H8G+o+eTY9ufPtJguQB1lwaHXtpyKD5l9DOv3BSFzunzqqhXtCPiLrHjXGVWlnTHmn1vh7OeYxW8+uT4iNjERVIGX8KT8JkED6dJ0gfRYjZcr25Ejbd64I+KA2C2kCDrjoCz1XdBLGZCYkImYEKaEsp4uEzGCGUl0P6xv19Jy1/69qFRhaPwXeW7qI8XX416PP7xJw5X7bmm1wNMnfdqzLnByzrhzK45lXVGVRgP581f+nk7g8VdGKsMk/KEYobPF6BcDicIZWHI2tEGXpsZzJ2tQNAkhPGYYOpsgy5XAERhEYDjOMUXCnGxgBuiSDz428mzSZTHcoTHi8RKS0vJkuLVcWMG9PmgyxEqW7y4k3z88dmxO0MzjMqek8/caHGpZDxgP6WdfVsi4mvVSWoGixeG+4IERtN+FBXOhGs3GsEfwKC2yQIuTwCYDBZcuX4X2EwAmTIegBlOi4R8TCDkUEEfTYVJIs25sexuAUWaDpRfD51YMyZqYhr/3bAw/I/KOW8GtfNWxqx4Vtmx76frc27cOauS8MNYqxe8284DwcK4RLEUFwoZzlCI8riDEClToqqmqxBwdcHx2vNg8gdBLQtCZU0F0DgGYco4wPkMSiTh45FCZggPMIPnf7mQ/iq275ChWUGPrsogz604GTs+edRWGRZ+ZPri6cH8eStjZu1Wdhz89PK8q82XlE+OGJXNATw5MTOSxxbwMHeIRiTlp3xBJsRyhain5Ta02zuhwXgd2HwKGJQJ6O4akArlEJDH00wRg+YEjBjb342ik9QBZ3cors6IvyGQhramjMjy/rH8iHpi4rgtkp7wI5VvVgbHTdXGDPG+Zi2v3z+3ptyuTOoXOcIZdGZlJEXyY6NVfJefQFSIolykNXz4U1HJ5B++N51B9g8uq/+y38yqczTQt8XWyC9D2V2vcCSCUWIURQbNXbi3sxNjEWEes59OH/BYWsOXb/5aqwMdmrCcDEsZLxle8Ut3PQEAwOFgbtnl1eHJqdz1/RIIvc3p/bjDSV6XyOh+ch4TWtsaQmxSjCTqFJzHkkJzixeaWhugqTUAFqMVkJsGM8hhRl4ykPx+EAwxaNJlDAkEIiLIZKQzBRw9Qnpqh06DAQBYu7zZikhpQ3HldR8AAJvNDmqr1oiSwolN/WI4H3aZvVvbXN47GeG87CgeG7V0dAZxUoBFJ8SBjJCwz9NMR/BW4823tbyvnn+thpk9GnpMfJ8vZ2TGEFKRSQcpJh3yWCk+n0soWBDn43POof/oqR3zNQgAgPBj6fJIUWDNjTteAAAhzvQPLr3M6q+I2ZQZHqPrcFvWd7qsl9MVKVl8CsN67KaQjMdBJEeJcSkJNHS1QVNrM9xqaQAMYcBxu8CFYzBlypMQFMogGArStM8VooFDJEYokzs72lbrALD4cVZMm18YgsJCynCgdkreNYMRAICiPAGLRUhG4nD03LCowiar97CXG3uEDnpacFuQZbJ0h4RCCZIow0gp8PpWS3mToTmwdVRXuzuqsqKBBjj5/dDo1Mwk1QhQxtMsjEMRHgdIEcUNeV3ZOBP/TK8HCjQ9BAAAA0MyAsPFfxZiGaS/xbkpXJrLW61MERe6jN6tdpvnZphSmMmTMbHW9oYQMKQoQZ2A2GIfuxm4dZfvnu7AC6ii8rhmauS7UBjGivf304wYKSSSaRRkUA6PieJH8gmCz0xnc1l6vV5Pzdf18h9nMNVyhTQET/feD0OI7W/yGInhiixdtDzxE6vLuJWiApVUCLK4DDHe3N5M0hCk42JjEBNnsFkNcK2utr1y66HCbxBS7n1z1ttunA/dAwf1n07wWXSIoumQOxhi88QEDr50FotV+LZeTy3VrsEAANiEQMUXUe77vbSoIPitHg8jPC1JF5mQ+rHX2r05FPTcxNj8LLZIgRsbG0JYKAjqhGSMy2NgBIR+MNbdrhk2vP+PB3/45WRsjKoZiSJcfYaOfoLN4tIYGaRJlyOEi1UExuGlMwisUK9H1Pz5OgQAwGdxo3kCpg3u9fajAPPGW62oPjPt5IRVyzewSpnnPBbfbUlkSzqbJcY7vOZQVBgPgSgKEyXEIZvVQpLGO7jRaIWA7TzYkAvMXgKmjHseWCIpWH1GOuDqCon4QKQz8LSrJs4qhBBdpisDAIBGTkidIpLw/hQ/zfCFla4LS4oTr0mOj/7YZrGt63Y4atTSsGyZVI7aOzpDDBxHarUa43DZUH78KPTcrQGn3Q6dLQ3g6IkCN4nBkFHjgc3hQTAUpP0ud0geKSf8UpRsNvZ8+L5eT+l62wuB1+EcGB2lslT2dioADgcFct3XuOoI1qY0teQzq8O3vbq+3jh48AA+l8XFjcZOkkWwcYE8BsTxcujpcUJNdQ3cqu8ENkFBTx8VeEkejJ08BliiRAiFEPJ4PXS4lE8qw8NZ3d3WBuUw/xW50dN7GdwfyIyJkjqL19/0AgDgTLZ/5VenVFnRU9Ykx2R/1O2xrLKYGmsIVVq2gCVFrq72kBAjEBEXh4kIHMyd16G17jx0NXdCW2sTyB0x0EP5YOKMZ4COVALy2emQwx1iy6QEk8dNRtyuj9F7emrH/B0YAEAwEMhOUEY3PPPNQi8AAMlk+9fPLFVNVE5dmxTR531/yNPFFStGszA+ODqMIQiSoJDKMCKci5z1JFw4/TOQNAOiJBnQersTKuxXgMskYdLjz4K8TzxydzQhdosXpH1kpNts5UikcWqPy/Hxrit7HQA0guDxrHhVTENx5wIvAAASs3xVnsuENIVYmaNGH2GEbyeGseczRSy5zdkedHtwJJJLkDiaH7S3NTxTD+6fSz8686NW+yRuMBguAQDkvZA+IE4S9Zg0Np1kIRHUnW8iwe1HESNkkp4aiy1E0pe1oEV6vZ58e/+QJC6XoX6wmyn93ITc6J3HKlv3vpQh6XLzuLW3L/RMeGq2Ji4+fD2fSaY7LF4QSJhQc+0SHDjeBBhNQne3BeJiBZCdGQsCiQhGjEwEjB0NrZ0c4HNpoKlgd0Oz7Z2pL23Yc+KbOcmkBTVPfGuP+9Hdp4GxuBKC516MV1w1s7FXGqrMZdpnBsnY8C2fjam7ulygiuDB3Rt3mq63Op7vtOOtKVersegBrFFEkjqZ4Eb06Z8tG+FjK3iNFjYScilgMJG1pdX79ujlxduObxqbTPmM7RPfuuH+14avJbeYKC8jAADYyZXbBzNoeruYz0txuj0ghRBcqzgLJ+qrgSQpaOnsgMSYGBiUkwlsxIQUeRRExqdBhz8EQFMQ8LitrpD3rYnvvPzN/Xse/6slzuGBUmE1xg0CAPTp3zdH6kMbeDjq7w2GQMzDQ7RI+nLp6SuV1R3u1q8aGnp+SIrKxlJin2GJhPx+UtEQnM/q3+ChgenzABsPmdwYY9nQzT/uPjQ7U+IJpjr+6Tdkz9eIr+8qt805PFBovugVlupvtr33S34uh8fZyeDg6aYuD0TJBWC901hffavlA6+XbD1TVdnx+NQ+KVFhqdN62nxzRmlShaREBi3dJPB5ONDgNxvbXe9+smXdjjeXPxXrCLk7i6cf8vyPjsLYqULARutR6CudIVcklO/gsgQZPd0mkMh5UN9W01h3p3aB2++x3Lnd6Z40fvRgsYz9uNlumqoZMYbFZgqgvcsCYoEAgkGvqaW9Zdmr+rzd+3VlahtA1wL9aN+/4S9dU8K53tYqtZ/+rmfMS59lC/ncnSwWM72t2wzRERJwNty8evPalfVBr6/hyrnTzdO1T46XR0XPsJqNE0eOHMXycMKgucsOQpEAaDJg7G5tf3PVyzN3v118IJ1Do0b94umPpH/wYC3nwgWDd+7qZbw9b69xAw3Y+Z3P5HLZg75vcvSL7/QbISmCAV2t19ouX7/+1R83695vb+pgxaVkoLQBWSDlsUAz9QlQsFnQc7MJxH2EYOtwWqi7jUunvL1097Lx5xR8scimN2QEHt2MMo1pMFQF9n42W3KhnsvbtG1b5+df/zA4Qqn+hifgp5gsDpBL+NDVfBcOH/wFKJIES08nxKpjIC09E0QSKYwdNRLcJAENHWYQCnhAhoKmjubmt7bNnbq34PufYxodxk794sX/Kv/DBQOFkzdddgDQ+H9emvzF+NHDXlUq5ZjZ4qXlYVxUe7cOSo+Ugd/jhObWLkhJVkFOvzRg8qUwZPhI4PKE0NxiAR6HABYKQOmJ8wd1HxTNHqnV+tIMBto2I1u44cB128O4kyYVsEpLN/kPvXRIYjJd4/5meL/rqU8ODFZI5N+yRNK4TnMQlAo2VDXdgSOlPwJy2qHLbANVcjKkJPQBtoAP48ZpADFEUNfhgQgmDpyQ09rc0bp8w7IJOz7ZcDKWbXF35uofLf9JiQWs0rpN/quvXRWX1f0izRozZjKHw/iEJ5MJOzo9QOIESAg3+H1N8MOhn+HOnQZQSSJBGR0LDqcJImOUMHv+U+CxSaDdEwLzyd9ALuUDKz7VaXF5d4dzQ5+HCJ9l9Ct57kc2bL13GX2VMUVwc6WNGjTxWVGbpbtYImNMMZu8AARAV1UndJ21gSZTMen6t1fOGYxG17THs4dFsqV4Wooiy4ukm7olFpAlRYGx9jbw5RxAHPnxRKXy2abmc0xjT9Cy5ZVy1381gtRq05jDIwKoq4Uz0Me0VoSa2YxNl+ocAADFK0bEpfcdHI9wTGOrq3hjw84LXCaPBf95PgZJxCEIi8sFbmQfWPNRETS0UPTS2SqynTXhK0bQ8fvFG81Vy1cbaovycxgJQ9MVOI3Moxfs8gMArdNq+J1WF158otKu06YxhSDEvW5HitniqKVYTtaGcrsNAOCbZcPTshPTU2icHGCta3j6969+nyAcEIeNyuJ9Hcn0ZIjUahEnMQuvP3n4463nsOlLhnEzO1Ujd7JJz3lziDg1Y9mWuhIt4DLNaJXb6DBO11d6AYDeUJDIOns5DDNcuOC9z4f3R05J/Pj0b3U6jYYFo0aF9Hp9aOXy5aKhkWkjCAoN7qi/+taJSxeZXQE/vDXpGRCESSAiKxn4PA6s3vgFMEMB+rFBw0gLW7YdgsHfTSh0Nm/ZS+1lOh0xWq8PnXpDPx5cwa5RxR/ffKg7LgIAWDNYxV52oc0LAIjW6RDS66kKuoJBv/H5eK/D9RRwCN7IzQef/HBQep8pccJ3hDi4marYabLYONXl/aVvAFe4n8nBP7ZHqpwhU/f5LjG3LH/T/jYdABY9PYUnZNV6ROEjYmQyT3euvtLzYNsc4WAhHmwJZgXNwVt23E4237sXMH/rDHW2OiPRR4XGOnpapu5Y//20caM06vBs3lcUwxU2IGWgLDU6GT7UbYSu5iA96sk4UhQ1/Escs59qqjLd2PrGjoac/BzGiFkxYdYui3XXgnI/ANAanYbtr/KjC4Ze/k+aVMAUBXmxXSFWQ3n5X13HV8xeHZs7akBMwEeP6uxun733h2+f7N9/oLJfcu4GHMcj+mQnSFSx4aD/TA+NLQ103qTnAtJI6XrKHzzfaqutWK4v6NBqtbg2sUAKzC57nj4vcL9dzF/dgWk0f34h64bHr8K8lg6T0081l+/yAQA8pduqHpCakOCmmRpPV9O0rYWvjp34+LN9o/sOWINoij8kKzUxJSEedO++A11dPfSIx2YGpAnp6/xuz8WW2qrr2z55tVGrLcGTpnAiGDTfrF/QuwDqdDSm1//Zvbi3acUjOmbPG7Yy5um5mSleoEd5fJULv12nG/qEdm4GMnG+blLbw+Kyl2BPKDPQqi+KoMZroF/Ie5xkBPoVxarv/lFpd5+d++QHzSXaErzSKuFbrQ2e4sr7t/T/wtdqtUyVCnB3u3twhwe7mOM8ROnLwQcA8M6naxIT03JTMCZjkN9mXvrTnp18kqLoBYtfRFKRAGKjo0AsFMCG9RvBbDLRTz41m2y3ur/BMDhTV1t7ceV7r9Tl5+czRkycFRZydFkXLFjQa//z57OramuR4cIF771OCPRLEzL7l7eRN6uqqgIAAMtmxSuAHz4xMT7+tZgoeX82l6DXFv2GEQQDXs+fCAQTB3VyP5BHxcPmL9ZCe4cZns3T0Heb7NDe1lbndLr39Vg7t08eMKjjomVT8F5nbwQANF2ixUd92YPKy8tDWq2WqYLBuNPDyMWQudLvbKJ23ZP/1y992Sdt4GBlT5AeR5lbC9bs2c3l8Sl4ZcYyRLP5kJgdBapIHny8eh009VjoFybPIM0EZ5fAFyyrb6u49Prq1+8W5RcxUlNjwig72zpaP9oPAPSO+Tr24doqZLhg8N7H99lDg510z6UEMT+oN+gDu9bviolnxmsdiA4PYczR7trTORV3rkOAZKKnNXMggAFEJ8mBwQTYvm838EUYZIYnQQeuonpuHgaeEFvb74nXNo0Yn9BSUVQe2VDTbctbl+cDAHqNdinnQmsbGC4YvDn5OYxIAAbHWuk3GIBO0wJRZYAAAMDynXPmskXMMLfNN/bWzzciaGto/+Ah0cdckZx8WkSxhQHZNCGtELXervpYyBaIezymOZKRyRcsF+7eooB5sXjD4Z8BAHS/TFeC1W7RLyj33d97RAhoovcSVlXAAADvavvWtEFb4IkZQwcPmyE3Ykmq6rw8Q+PWjxmBIQnyV6qNDobb7YXYCITU8TzwAwtCOB8YdC1wwQidTT6o64jFEjJNaXWdPV9X/GZo3KHTsA9XGanFz+1uv29UC6cPVVZ5BbHcYNPV+5dgAQA+m5LZ3BbdFng6KqfPqL6EZaZ4UgvS66s2bODXj6WJmX42dfmgA1pWcJzPpsaGjaQIPjDlkgCbbMBFnvaIrmvBFXf6ZB5MSzWHWQOs0hn5W9p2zNewb3uMlP6Vsua/jmAPFJY3KpSZLGfdvSPR6EO9nsLdqF2n0yHfuSoW+9Sp0L2Fw16U/8aFnNTM2a4ghdV0dVBpkbEoIz4DBdkYcDhi4LAIiEAEHLlxFTJSM7BIllTdabNcyft4eXtFUREjZ3F+CEAPOMXqUAll5rnjx/OeZT0rg0PQ8mCjzOjotgBcANj7TI5sZ9MvIVqncyCUGzysm3Q2HciPvBR5DgBgmjDACuPQeeCj2HwIAqupFgQuC5Z7/GrTkXnjfJmkKc4upYp8w/Z3VvjzGbnFxSE4WOvshTrTuHD6UEHBpEnCTaWlDgCAKkNVAAwAw1/KvBPvT/VRud1DB29K7E41Da/Tv6Rv0m3gW+gU1ksUEWwSt4E5FGYdJFEpUjBCAGw+J2QM1EOXpxOvr3dBX2McJs/oSvG0erZu3bujtWBDAevk2ZP0+sf2/3kEdfhLUyTkXZaElWb+k/7S0k1+rUbXUV5eSH4wP2IYRhDdoGpr0Ovfav4i4gu3IizjdYwmb1yuP1ozbsDMPuHiqD4EEwMWYoX8NkAuSwhrbm6CDlMLoYqKHNDjsexZri/oKCqqYCxenBs0gOH+eAOYr9GxX31sIw0A/vvtsnbtAt/4ucs6jxuKvDM/+m5Y9oRxln6BuTV6PWoS6b5wRabmvgRMZk2/OAkVEEXF8CTyvhiTCRRHSHaYHdBmcWFtddXQ1zacUBBoAJPt2rmtdFfbfXwwwJ/6P3ThW4Lfry0RA0Drg/LXFQLSA9Bff/L7MJGc26FtP9KM9O+0ZLz1ljW8J2OJPyg6efypt0wF3bZEYXwovCZZFsBdCG/w+KDCxwHTzW64m0FjokRe2tEbCevXLZvRXFFUxMhdnBcEAPuf2Y5Gy//j2gLJfXyDwRAAAHhWO+WO0+kM1IzZMmTeRLI73v9Knf49VKfbsKEnOrbvnO7OdqbLZqZkUTFYXFIKUGQQ/DQCJocLTCYBNTVV0NLaiomUMeqmOzfXrnzvlTqdbge7s3MzOe+Jv65AzJw5U3bJTsk8LFbD/TZgvU4JtQ4fzqHHZ6b3wTngembIMLOz46hh12XrkD7xo3OMFjvpsNuxrBQJ9M2KAz+FgCviAYvpByZyQPWtG9A8OIWKCBPi5842dG/47sIHVw6/K6+7WEc/uPgs0Wj48763cRUKhfkv+g2wYNKGGrsg3T9OGTdyUMII40vRz1chPar+hPjENCZ9/PPXursYrpCdTsEjsYzYPtAUwsFEMEFO8sDvZkFrwx1o6u7AMuNS492B9s9fX/363cMbDrN2FO2gFxcb/qR/xKz3Ir83OaKHsNKuPIi/eMzHd1pJvn+IQDmieNEO6/zX518DgDUHVx55NVbCjiizWOk7XU4UxZRBtKoPtHv8UB2gIVMhB7sZoLauAaTDFHRsdDwiwxJctlD7mhHjE7p0Wh0/d7HmT3zthKXS806fKoPVU9V7CbsyCADB+4vCyNGT0sdPZlnFTX1b9M/p97zzbd4AkYJ+duLi7I1Lp36389j5u/DmN7NWBQKuMYQIgxAV6Lzd4959zHC48Z1PZwrECne2Mwb7YtOyw2W9rd50oJ+p//MKwPi5WbxRz8UxAA7YHtkl+aeVA1VcpoR87I2jnYbPn84iaH/Z4D6UdNXum3Rnu5NWKdgo6LaiYZk8SIhlQ2W1FepNcjrg8oBfqIQN745Ep8530e0OfPKC9/aUlmi1+Cm4zZGnyX2+KgZPFMZf1eBAH2/bu7/tH9JwFUfKCY3Wl3ftfX9KEssbODk6moquqrr7n7tu0SkeHhrB8lga3O7Q9rQoFodDunddIhNqhUyypUcQG/f8MMFHv1+1eBvcjOmL1x88UaLV4rfhNn6qR04NFAU5Mrnk83Yf85NNvfgIAOixY8fKpFKpzXCvRHU/a/lm8btp4TLZ6X7qaNnKY/vprupa6BMejhSIBQkqFQglYrC4bHSj1Qo1DU00OyUOfbxwCfrjfCVZ09E84+XiNb89eOdn3tiZsrTIiM/q3c4PJxCBzkeVxDbMGSgMBTDCYbhgS31+XArf4i6P5jMYtJOeWOtz0gwastXI2+1wUd4ARkzhBpz1dTwpYuJUa0tCLuNFpquksrHTa5cKZzyx88hxujeyhjytFkuDHg5B8D9sC8Garwy/dTxqJtGcDRqVKFIR2pJn6Hq9eFG6E6wnkhJFER1X295s9NEXGExyLO61Xgt63AXSMOa45loLuP0ScDntdBQeCws+HoPKL9eFSDNzUvHru05qtVoc0m7jPSCnvMDhhmHsT8l29MnR4r8Wpb9VA+bviJCIWPTrG2d3r317Z7rPA2XJCYnyLlfHkju3qu8w2aycoI24jnPRHIlYMK+m/hbYvTbwet0UL4yNdC99jk6XX6QdVOc03fqXf9NqS3BJwwkscmok2XqVy5NwBcsDePfnm/YWOuERM1q0n5dEcLlc2PXK1K7Fq79N8/nI02kpcTJH1R9LbtuwegaHmYv5nadCdst7EQr5lLt374AjhIPHbqbCeTjKX7EKnbp4LeTpaZ2+49OlRzQ6HcGsd7HE/kG+BsltlpwtKgz1dK4/8cPnnQ/i38/KSj4+H4VDkHrifU3nyiXvp3MkYSfiUqQRZvvVpZU3UROLyU+iLFcpOkR/4RMMJl28G7i9EdG420mDWIAK316CTl5qJ22h6zM+emPVb/n5+QwJVHKtAJ6urmy2QBShd9rtXxw8+GXno8oxi1Z+qxKHS0JfLJja9eHa4nSawf194MAcRemPe6Gq5i4lDlciggqi3Jx+EBUVCdevXoV2o4N22q0QLhVAwZsrUOnJ06TF1DHpk7eXnNDpdITDUcW4ciUtmJ5uZBMI21Lf6S787ecdDf898wzQsqfSVTKFxLdi01mj/pWpj2WnqX/u3zeRtW7HKehprUMZ8WLw+HyQnBALcQkqaGtrhuYWBxjNTnATSlijX0RdvVSBXatpmf/yf3bsvs9XrVaLq/3tXEImXWH2wRfF3x8yPdL/Ffyk4gq45GOfPtb53YeGdI+PXT4oPV22+rdvoKO+iVaJw4AdIFF42kgQx6uh5fZFMHa1A3iddEDBhTUv/wddLKsgu2wd019ZN+dwibbknv8BSpQQzeEJ+OscHXW63wzvtz8Kv+TVkhicLwimxQtcf9SZDybK40cxCDN8X/kznPu9AuQEG2KiYsj4qERcFB0JtXduU3U1VZjd74T+YwbB4snPUfU1jcgVwE65OuufWbTttZ7C5wpZVZ70YATTz+MLiM9c5p7CTYbXjP81cA4BXVA8SSXgcMhP5+3vXLhu2nKGJLhS4AKwXeG9tG37T19pdBri68IsfPm7p58EFwyQeOhdzguh2xExY5FJ0h4TOwi/bHVZmymRpOTrAsMnWq0Wl4xrwCI7ppIXLRcZbD6s8Pio9cfWHbP+a5v+It1ULo+GK8owIqXD1BM019/B1UnxWLcL4IeDVyBThUGKmgPdPjZkpccDhAi4eaGS6j95LCVjswmjGcwx8RF9DtzeZIbOHLa+uNLz2oxsMc4OU6zdd/LOwwPvHn7KdBqix0ycjRIRg0zGTk9PU2tRVJz6CS+OHBf3XZmYFoeNjQvnTlHGEIfqOUn/cbtxddXZazf7TR+aLWUw8C4n0R2RxMw61r3flA5pRJ6+KvDOlEwJwZdEfLzvdPX9TgDfz31jKBNnU0/s+vQiAqDXjXk+/LWT23oKp03jjO0/4SIFVEaTtydobmvG1FwF3hF0hQ6UnyRSwiPoPuposAYDKFYRB0zAoe7OVSr38VkUy0IRGEWZ3QFXn8c+W2G6l3PSS7VaKY/kyT7+eefd/zmAUKdlllS0lstZ+EBxeFh++7nai95I5iGumHN86r6LLwAA2j8oJTYiQAu7E2WvWo2uZ57z8cKuDErY5mxp1NppsFNiYszpEw11wufb/Ho9UPlTc7hynkz2yb5jrfT/GIpXVqYjtt249odQzs5FTV5PR09dsahP7AymH/ec/PHYLFESm1aHS97pqiO1yX1TiJCA4N4ou0jmjZtGmcIohsMS7Okbw8t47eIOszY9jTDkVQWGvjVUwMD54eUrj9XdU3j4pyFiZWVlxOm9jX8IBaJco78hWHenwZ2iTmcSTOzaqYvHno0SxvGFYdIPOy0NE/skZOIQYhLXblwix04ZhbODCrBZbeak1Jg+t187aQYtEHqDPpA/VccNUYR8++EPmh81WOxh/G2/37kglEj78pzNNcaOtkOBiLRnOViw9dZvPzwtDY8ThCklL3W0ti6I7z/M5cd5sjvnjpCPTRxPubhRDKvNZY5PkvVZcfuieWonsA8V6z2TCjawAnZn2O+732//F/x7ZSIa/8+pry/I5ZDrCt0MdTZ39ciVuUKK1dPacOrSixJ//yhjsiRV7C5/X64cgQXZImi6coOalBdHkWQccafLZFb34aee+OWENS2imaffdMkxqaCAJXIyFPt2rm19xGC3v/27hKbx6o17LvBF0twoMRG0dbfhLS4GFvI74cTBfZCZkQlRSiUYzRZIzs4BizMItK2dGjdhLNXQ5SAsJlMPzgtmXvr1V3OaRMLSFxd7Fi6cLiCICEVxcXH9v+FrtVq8f1inUJ2QdlWtCoutM3mp5ppbWN/UGNrpC6Bvvv8dkmNlkJKkApPdBzlZCcDEmXDxwjkY/NhcWsYm6a62Hqy9o7XvzTO36uWj0gN6vSHwvHawVMDgidd/d7LxUUPVHnxu6XTM096cy3JRWFYbdAct9c24ShSDGd2t8Nvv30Ns9CCIjIkBm70Z+ib2BQwk0FVVSSVNHUnJPALCbHeaB6dKU7+/86sFqtIJvSEvMHz2FgmXgYcf27W45hHy/9uwv+3vHjgg4kVNJwPmgDzKx3RafLBm42bgCdiACwFSozMgq18/uNF0DdqvtYDdaoWpYx6DmIxo8DuwIJ8TzzA7jb/jNd9MuM2dzNDvWuDTatdIhThb9c0PL9/oHcvwz4M0F2+fPMNi8f0i4mAk8zaPdrtl79VzL2+LNKW6/bntrIPLzzsn6SYJubgnPMZCuxrpAAuFU874n0dwW/veHc7KCO4WS1kvbH72wM75OzTsXQvKfVptGtMtl0sPbynvAgCEPap9fFF+PgMAEOblTWJizJRQ0O03m7ohOi4J44VF36qraWmMi2DDbQuPvtrBpFNiuBBwmEyCsPCavv37YXU372IhhPmpACmrqTYv0OuBgsgMaubMaY//5o/03l98CnvbRqOH5wOV6TQEAKD6VoaGQWKDnF4/nGkIImlU0hRcLMNdZteWyBRxglkcZfex2SevGFmF9fUmNVcm6kzvm97/1OUO3AcY4MFQ+N3r3mf1eqD+qErHn5jxxNCVv92wfbzvdPWDNAcoiouhEAYA9H80OgKlc20IITomInUijrCMgNfl7+jsgUSuAufI5LVyKvhFbkr6l13BAGp2uSEqUmVDQbeJK5bdyorPxm5eqsBwJh3gMNgyk9OzAAHQhc89x8qbNTd7ncFg+fjnnXeL5xSots95ZcSjhrPdGxGBvr9iGs7w04NtfrJjd525Lx7J2chismgPwVi3e3wWb3dWOFfmt7udAk6qPYgqZDxO7XcM7++1NPNHksV2hyzeMGcX+VzbkLaAXk/TkyZNSig+VOn5ZN+x1oc64z80JKuX/9uu39IECMil7UFoqephsmOVT4t5Qtxt6lmnVkZxpJyoHESzqweMUO4Vc6jvJUJpXZ/h2filS9UMtgfRnhCpuFTjex70QLX+kY6PfuqpoedXn3eVrzxWp/lraB79qPEJAACnv6/X0BSR6w3ZoamtjpEQkSIWCLg9ZkvPj/IwtYgr4KiApi4P7z/qe4VIviU8XFHZN20IfvP2jTYGh3LRQVxWdbtuoR70lCXCgsZPWxRXfEjv6V18/nlKnEZXRgAA2nq4ZgIJvBzktVOmjrYaIjZngkgkCvmMbcWRsdF8toQbFQqGqgYNGf61nMcwyGTSWwmDJuDXr1QyWKQH/AFKVnW99XnQ66lOUAY1T+TnCrrOhnoXn38b0lbCAAD0YWXpVD5flEuSDrhT10FIwwYo2UJ2T4cx8GVmHDbSGd9YE8vquNsvS1Dv8HmbMWb0hYQBQ7FT5+8SIpaVYpJ8WV0T+aLBYCDTpY/51izQzI2/cZKxb+fa1vuzuR7l+HT36L+08uupGMbIZaGgv+5ODZiCbEwqk1R1N9V0xKkToKm1lW5ubqITE+MhYDfZZGHiu9yIBOzcmbPAxmk/SSKF20Q/ZTAYyHpBEpr41OJR27cfdN1ffGj60Y5Xp9XwAQBY/Bgtn8FT+SkUbGrqglR1BLB4AlRVfQeilJHQ7QhATaMJVFGRYLOaAGMwoF9mFn3zyhWSwtkhJs6gWSzZvC3lVW5XPYvxxPQncr8xXLCs/+5kg0ajwR+Bf8//9NJ/2Df8MR8WlkXSdn9TQx2oeEpMJOLdaWmpbg8PT4JGezPd0FkNSeo0cNnNLoGA0xydNBi7WXGFoBh+0kUKZAdvOxbr9XqqStWKz5jxxtCz3y2x9S4+j6a/RFuC0UCjL94onemm5dNbOnsos7uTUXH7Cnnq1HlIik6CaZqJ/iHZGSeVYkGQDT6YOH7I5fwXXgjGRSVCc087nDl9DjptNkZzuzFo9orGdMYtfUK/a0Fw9vRlIw2GZZbexQcQTRc+MvjR6XRYSYkW72n1FGJMmgQ7qo0TKZ+yx1cnCNnMvmx+68iwcwDPLx88LcHrKVDUEhHAYjxOcRlCJsa53T73jzkCCh0K+nyOng7fJ0UV+YxdC8r9Y6ZNCzcYqgL3Fx8AAOydeQNkDzuB/KKiEADQbL5Aw+TJobW5kxXBZTOkcf1+73LTO7MTmdK7JppS8zwQiZnRgQs+qv+AJDbw2N+I4vv+HitlYZaWOpYfF4MvwJqg1WpxZSeLZDDYF6O8XpKme2vdCAG9RjuY/XAWNKpwFAUANJvDmygUhUF1h++oC5ikUBUNbV7Yzad889QJ3G5wh+6gLpPay1AuH5Qd6efK2Vvk/bJOEzyB/+ztnlY/IQIgpKN0Oh2WKpGEAhSjXqvN+3MKLAKgN0yaxJr/3foTs3Z+fh4AoEpRhVmk0iAAgJQnGtNptkF9SxMrlsFlyOJTT4VM3QekAunoWcOHbRVjzKssl/+mPEr+0sDhw5hqFuOwODG1LJonw7obWpmN7d2AhfAJAADpnilBPEi26zQaggYaERTi0AgP6DS9czIeNEB5Tw8CAEhi4Y8niSVwxeIr73I45wT54kixKvIVb5Mjtd7i47BTRvpGXusytsjlDSlMlo5SSEsEEZFek9unONFu/0MiEECMiJdVYgDqu+dHZA6TYqEHp0ACAD1h6WDpw/I/de+3+Ln4JK5CBt2Njj8CQNiVUckdlJHawWHC61GxMpzuDp3tabvr9Vn551MzYqdEC9lfqRPSyxFT7Kq53tFFM7ngx/CRWq0WjxYCiRCq12q1GACg8vLyECCg50zSCf/bBkb1Hg/G+RPDZCpo6mq6RFN0T0JSnxNe0lbEYUqe6RPbx2PzmdscNlfQ4rUfS0lPfjwsgv1dbELMqSh5rOF2Tc0pDBMAopgjdTodluHPoFg01v3XSOXe/9DMf038TwloiCMZjUtioK255WqX1fmYUCQOcAKmrQQi3hLKIgjK1nG9q62txx/0nc3ISJ+lFmE7VerEkyRTYL5x/WZ9kBBCkOKO1Ol0WA4AAOZvM/yFT/9T9lU46jYFAPTUxIujhiT7oLa19QoZEtiUqpQztN31TQLdb24Xb+QRficePBIMj2jpTFs7dWxsmDRcVMJRxRzHkNh37I86a1gMAekRjrE6nQ6D9HTSH6BrAxxcDEAjvb5X5i/Pmyf7hyyAZrM4Ywi2EDrb21lMjoARpoz5nfSYdmZk9ee1tTZTyrAwJBHyUXlZGTVo0CBmgkKwTSpX/M4TSom2ljaWn8QhSMI4nU6HJfBjgziF12i1Wuz+lNXeUQwa4mH8wpJTboPBQMkksoE8gQyvuN7EYABgHFE03L5T70iIj4eWbgcwMQAGRsGpi3WQnjMUWjraKYZQidgEQVRcvs70AQexuLK+Oh2ggEQSYtCM1vvD08rLy0MIAf3yzE//a/KqMX0UDQC0hxc2JihNhQvVdaxgiGAI45LL/XTd94Mz+vO7re1UIoOPBJgCyq6WUSPGajB5GCqSJqqP0Qwhda660W8lIsBBSMfrdDpM4taEKCrUq//37A8hRC+doJM+iH87TYsQIJoWyycgYTwEgOUHjG4KhgR7jW4rrZBxwORppnsC9nd6jEZPa2O799yl08u7nc0OVVQYNHW30w09tlCHyXbFyWQDWxYFhIg/HgAoNldRB/cmPN/HH7owRfAg7VqtFtPr9dTB5lAfCuP1dZopvMfsP1Zht9glfKlYSRIOnAbL9oPn3bgChYE0BD1dqN1uxkHtInG5RFHJZcsmd4bbv3HYaSkJbOXZsx2DAAAFBFTgoUyXxgJO7wvv5aVPu/8jCiYlst6f0z+GpgGJ5Yq9IYx9EhelnGgz029qFn45/tKZq3IRsonCuCGquRvQ2VoWeK3dlMxXyb9y6mzE6JbN4612mOpjqo+zhdwqqUL0lcFgIDsiI0mJ12t9WVFOFxb2/oBvC9LSrB7rlA8mJ8yg/zyRB3jh4/vDAACJo5W/uBmc86romJb+8fLHaCGnf0dLz/mA1TFY0NGd+eYfnTXfnYOPRjmumlO8dfwTx2/FVjsZj8UriBEJyUlHWRL+bVE4/zu9Xk99V1tL0/Rd548GA1l4bwrgz/mJCQ1+Wr1w6FDBfcdsMBgC6UbgHp5UwAK++CeMwz3PEMqOt1tMb60Ymjy+sf5OnMtqG9Rh7Y5dEJWqUQZhvKuhM4DaOoTd7U3pI0v3THA53VNphvAXjlB0SyqVfqkFwFvhD+adzjt2fXl5CGiAhd9vvBtqrmkJ4mLZqnEpSgBAG+YMFAIAGBUKmgYAdpTwVxeX80d2hMw6WSke2YpRA6oamm9TFFWlr7xjeure/tHzP524hje1lDbXtJ6e+dPRMSMZpv39xKLr4ihJdUwifzcCoFVc6Hxf090BAFB4bwpn0cSYSJ/XPWloQcroByMxMYj5QANSKeT7GD7ihKSP6lpCbviYWD4+tOZ6FXKYXE5foMtJyhl2HBuxPTKhrbS+5brszMmLKltXaDxfxRoVnhJ7JJwvuNInSbHOYDCQBkgL2V0upyHNQOvuTWgd9mGfdET6+8wdvyzj71HoKQoAkDoubA+FgoeSo/ufTFb1HSvsM2FSe5vxosPpHNDV05VScqzo+p4Tq1chH/tGW4NFdfL3c/L8/0we43F6tyjlcXUcAVYRFx27Xq/XU4uLFwedTj/VO2K9EAEAvDerKJIkiZQRzywd+KADFNtO8bVaLa6ScktYlOdERFK/PxKzB+YI0/jDr16sEFis5rtUyGG0S/pZ2rCYX5RRspNVt6tEJ4+URqxaNGGCKDJiqLJPzi9CPqNSHR+5Tq/XU8XFi4Plhl1durS0++OiYObLuuRHLn2j7t2P4jsMdspRpk7IupTWJ2NMzUX/xLbqawRTeXPwFT8l6wf76wYG1+380GXfx7h5l75ZuT/2XfOFSTyCM0auyvjVLuPd4MrIIr1eT51YtQq7UWdp4YDXeP/o39y5y3hOn2Xxc09N0T44fKzJdooPAEgq4JRQIe95xGAfb2lreXPxrOHjr129LpSIxSKZVEzV1d2Bs+f/gIDPSwmFAu65s6djX8kbPb6rq2uen0ZlHA5+IzYueoter6eqqgwk5m1xpKWl3V9s6LXvzI43Vlo0ix9LHnZ/NplWC/grswZKAQCau9p9AYRX8fn8Oz1d7TdKfj32jNXiLBKyCWAQKGQ2WqDmTgt0dfeQUpYf7Dbv4UPHTow3djWtI3DGLcCQzes1X9PrgerqOkn/8OsP3QaDgbyfeex9PTPe5bdqF05eNuWvRUCHXdhfKNGBDhOKoQRI23mhNO445rG+/fTS7DE3rlxlEUgmcnDDyfruNrhVdQZMZi/F9Eu5p/44E6d9JX1SOIaPCZPHH5QJgjXRIvIrvV5PVVYWg89ncZUYSijd/RH3i7emeTHXhILJb42+j1+oB1I3p0DIx+o/4QbvTh+Yq0xrbm/L5wb9lNXiIN0Bh4UiuUYZM3MqjYlIwKXeCPbgQZ2NDpnFbSUDXgwlK6Nsg7RvjlBKfQPEjI5ZSxbKXwcA2tlUYaX1f2U9OxdtTmfzGdzxy7Lk92VvMJRQmvkatlQsNfJ5gjIeT9AsjmK5sVDXddstz2dBd0iAu6EJAKjiZX/suP6Zcwst9LhCTv/vbndA3lnpW8ZvCb0dJuIw+FJhq5jPL1/42qRrAECd/e43q04H2H39f1qXokTatDRmRGIgXXqw7jp/bhbH1WonLRxGmAWkjr2llxwP28ZXL6VMw/yWAx6bk9pzOxzHGTiMVbSR40fIcA/Jnz/l47u7i4ryGcXFHQyN/GbK2tLmq+89kfUBwrl/NBLxldr+bv6sNw+0Lpw+VDAozDq28rrtGFfCSbsabLg2lZnFumu5ERCxZOwBUWM89zfoHzwye+ql9D49zT26gNF+eTPef8s0sYnvqm6RzRom/cGEs9dN/rZpV0VRPuPEiUou7jNK3/q1pVE/I/t1CmdeuetX3ByXYApbuPHi3fypOdwJcsvQJ3c0nnhNM75vliqtz/N7N3wPAOjE068qurFgYM53W20PR2cbtU9PoSnqoMPhvP7B8SMDXtNoBNwQvnZwVvqzvqB39lPbtpX8eadk9JTsdWW/XddPeVILGLND52ivhPLeY8harZY5K4RrZu//4fjSwSrO2gttvp3zNaKmXeWOhzPCsh0a9uh7xxfLZmSrXYijqLCyrujLy0P35qiQpdOHjmLZbdbR5VXXAAAr0WmJMz+fV2y62d62csbgTAIYtjcPnGmtWD5OlLvqhF2j0RAFgs7Ez5R36hmBlFRWbEQ1GI3s8i1VLo1Ww/cyvdilvX/Jf+CcROGlvXWOeZ9nDCFtxKgmS52NtMl/lqnCkKWlPiM9M+a9IAHf7X732rb8oqlcz50W1Nrml5fvq20aUzDsdRbOOevsYdWnTPUyv5n9e/fQhUMFeLx56Jn3a49qNUv4hvItLm2almmoMgT+bV9sw7Jv065U3bjhcXuPSNyBx1lD07Fbp85mjBoyfg+LYH7wzpbnftTlF3EPVVYG5bg7vPTS3raFk/WjEU6Y24NdtWPDRone2vNET05OPmNMVGb26oMFlf0eXxIjNMvbrbl81o01b7kHa7UcVg+XLr93FBcAIH6cVtRwwmB/7r1V/XGPW2PqbnHaOtw/CFKi2aaG1vSMjOQP/BTa/u3Gj7/T6Yq4lZW/gjGIKy4ePdA0au5bc3CEVUl9OTciJ7DCNr4wo1ujXcLnRyX2+239G2ce3gN5Z0qmBJE48VnpNePD9P+gWzn4TGfHGav5zlcW92Nv9udckp6jYezUDHU+Gw/sKdCvLi7TlBFvjnqTaT3niWo4UX332SeeTo9hkZjfdaNp/9h1gbrXJvs1Gg0RFzc80n1pfzeKj8igObLrcgDOFoPBpdFq+Uwbiz5+/L/v7L2l3zBazMFOumw99L5fjmCA4TBy8AByxMjhuNPlzXt9yQIDTdMoHSFGzmPD1d8eOXtn0Zy81wEYF5oCvOrRE0axV7wwu3v69OmCgSrGmLu3K46yWCy1VXTnbokBqMU5OQQrHk/iciWe8vOngwTPGxicrcG/2FXeAwBU8XuTZ3iC8Avld5AHz3XhNGAwOIkVGjw0h6BDwecef2PvLp1uPhvqupl2b6uGwWG3M0P4JADq1Cf7Kv7InxrJKT7U6dEOHswZmmwcf/R80tEIdUJyOPBboiVsshzSvTbbRXYgwPc/eB3g/vPNvA+nNhIRB20uki6t+A7DGQRMiBlBZg0eiDPczfOeW/fynsMFG1jVl7/HWugk9YaL31Y/8+TGZ0kq2BqgGm7Mj8/hzlq7sDUtTct8u9/oSZtqvjmSw89JSOekN+ICC+MVg951zx68ANDr/w60JL626fOrt6ra+Y8NiD8GCiXqNvXUsknRUxHhCqzH3VHE4bPe8xnN5JmKZjRkQLpvyqBRk9et21Fl6NphXDD5i2eAiTos9I3rTydoBM+sXdiak5PPeDN94Ohndi86lqZNY6ZDOsmKqWXvWXPD/eBeHE2XMBHKC8x4LjcaR2wGN+hw+f0CNoCy3fCjgdQ+OSAiaHEG49L6ZZhsdbdsLLYQul14/1+vNtR/qonf81553fB5uRo2V9xx/KvjdYXfPi7XP7u/R6vV4oz+12IxQ1VVYNPBuqvSRZlKpsQT0pc3+zYeuduuELiIovwcRsGkRKFOB9hnszMlJSVaHGexLYEQA3EFfMTlMmiCwaS9JJdq7iZoXpjCCQAgsVvH5o1R4OWlzbe+/+SJsQw2q5bkyRoWZNzFrjltnd++N24wl8AG3XDK64srOz3rTzRUvJWWKWDinlBxJQRXnzc7b/ec4ug0GmK+JpaNEKJ3LxvP0+k0hDVIcgkupwkPE0W9Ku8WquQEJUhWijoYklLE5SKdTofdbTOPQ+ps6q1fW5p++USbxuQRjQRX3KrNbaObr7Mbv3t/dDoL8Uee6Iw20zSNMD9qieGLv/ntrVXrAIAe98PG7jnfbbWWLNHxaJpGJVotXjQ1n7thUgFLzZP0sCkMYxJE+sH8fEkEn49oDDViXtqkVKppAIASnY5JA6B1Zb9d3zCpgBUExjUnm1FfmjiKu6GggLnn5eWZcicMLA+QdgCAdRfavAiAXrCr3KbWaJi0ToeVaWLZdyYlsso0sWzLH1RaiTaNWabRENYAk+kzOWKjnJ0jv500UJjur2eszIkX+r3+eJtAkLBt4VABAFC39YbQppvtbQcWjYiTsZkhgZCFvp2UKPyVfcJ5/KWx8TksKvJ3p8hWWQzBCztrbzKULh4nJRAEAHBJXH4ynGSm6dKYqqUqDgCgxOgIXKPTEODm4S6H/2mpRNqXFwcQSUoCAjE/AgGvXcyUuwAAhCHR8AR+Ciqvq21fvDFvGIuNdfK5ks4ErYuuqyXNi4pn9BUgTg6rIb73GGz5FlfBpA1CCUdCP3gxj9bR2IaCwyydTocVTCpgabUleHtXuxCjGDiTyZiY0neAgGltIVRh8dlOh4tm8DAEQKNQyJObHSVil17a27ZXV5bKxJkoQAds42IGC+5WH7Xueud4cqqcFd7qqekAAPrqz1uaGY+l8zwBZggAYGJamp8ZnYFrS0rwrLnLeAA06pOUgGm1JbjHG2TarJZXuDzRSIEymg1OAL6A2y8UCETJJNIAAI3sInx4XM544uLRA00FG37px+OJ7hIcvCusf1DYeWyP6Y2ig6k4gaXZO6u6//sQGMDK327aPiu9ZgIMg3y6iHEvO2fqdDqM6Q9DfJYMcTySEU/0ucEDOQ8igszEELKqBEKpBwBgf/bpfnapnGw4UX13+4qb0SkMCc7D7Fg7+RzR7+yO0DvazYkqjjQiZL7BMlRVBUoO/X4lTRaS4RHOe/KX+BUKGtfpdMT8+fPZWq0Wf+mddyQ6nY5g8tj+EBlENMIQi8MBgiDA4/PRRpMFWFwWAgD48Iutk4YvX8759sjZO598+V0WMHnNFIvVOSoJuIE9ReZNH7+Vy+dwNLVmonpXebOv+NidGoOhdzpvcWVlsAtia51NraY/7ng6xqYPZNGk1VlUlI+X6TSEQintIhAJgDExgsECwBjg8YXAbnOCJCKS1Gq1eHjIP9QiTfI7QgmnBuakYUweq5ZiSy1Fb2hkkTnJgT0fPpYpkhNjbzukNaV1pf6dJ7682SBpcDEalH6DIY88fnyNe5QiHaNpGlXkFzEAaKSbr2NrtSU4LlU4RBiOFEwHYnMFgDG5QJNmcLr9wA2L8dFAI7tQqWFNfAPfcHFP9bbXv8sVopCHEaaoeTZqLHzX2ty95/2SzIwYVf9yb8utysrKYHF5cY1lkCVo7Om9e2Uo3+LSzd/B0OnKCHpNC2fbwb3bGxpMfJU4jPbjwfOUW0jTyHyTwDEZjmF8DsN21+sUt5vcNiwpIhZBgGq3ulpejOD3dex8dW+OiIUFuWzR3bzwCURNa3N3yfKSzAwJL+ectfouAKAqQ1XAGl/JNwU8ob/tyyIA1DvNFmiEK3FXZLPTiQIBrssBAPDU9Gw1m6IjGVLMaXWaGzAHl6S7PN2Yiu8HnQ72vFdet/LgvBiekOPEady1aNsQiX7efqNu/0S1k98pbfcpWwiaBlSIAGGAuOFddaH8nByGIS8dtbU6vHEy2YiUeN5Oni0qa8F35Vb47iZ88IQ6JCLN4CUYiMNkI0AIvBQw+JgdOjqMDI1Gw85721AKOsDyJ6b2BYJeVKibvBgl6x2jPh4xMN3taUlIl784dzixGE0u9d/H95CkIGtQlFMr6IePa2jAFpdXutbO9Y7pTyt29J8TnvnsmuMOAIAjc2I6upva7BhBMCvCYlj8HjcGFgftB0uuX8y7ri/SUwBwBACgQJOoEomwKe/snb0ZoWXecx8O6TdoqL0tPk724jNDWW+iyaX+rQBo3YVjluzouCSEZBk09A6JLhw1Cj9xsdOf15t5kSVaXQgXBJIvdly1IFcABFzu7UrrWUerVcyKpFltzqALY7qt3adf/iKZ23mnEQGATqtl+gSY+uPt39cCAMzK16XePn++/o28xc+OZCr+E7NumffByPez2cMllqDfV3hqJzNMouCdMflGA3A2qxvZCc8erwrM12jY6VVNjqDJeDrgBmNVWhoh4ZBEcWWDfXtyxA0rInxUyihqyWRGhH7AqJ5VV48LXB5vwqIfKk4iBPTpmanJsouJXTF9PM8uUzd9HlXc6QEaEBQC4mAE22GJcmfN5fLkLHmodG2paeoH4zQgUO7ss7pPxndvHbcCAOSvTa3vCrQZgn4QEpb+wmYf5fYJ7QwngiiXRYp0Oh2mf1l/DLSAZyemRCujZUO+KvjPRoQyAnk/jekvVLnbpSn4oqgXQq/r0cnQfdoRg+ZE8iM9AAAajY5YPmoU+dSZN6cghG1L5STGbSrVewA2wZLHV3R6PC5LuES18ULtebwHp8hUPL5VwBSbTUaLDQDRn2yH0wAA2nHLRcAIjHxqzNMlo5fG2fov2t83sk9fTMAS5S8a9Mb7o/VxvnsnkYAiWewoaZa7DgAd6lTilXsWu8dyP5oUwRXtUb/1edzB1SutAABPPfdGewihnxBFN5l9PRgeEAQ5TLoNZ3HaHA6nGQDR69+AYwAAuTNeiuaI+ZoXPl7xzUw5cr64/teMYL+pGFuieHFE/rJ39KPjfI86/aYt0WKGPAM5uXD547xlvm8O60yxk/VhDgCAN155xtraJsF5/uiL+es/t9A0wEujFrU6g+pAR5vEpNMAod+ou1yiLcHzdIMwgU06fCjacjx1DzLNHj+yrwSNuyMUpE6aIXi5OM+AAvftj2DQghEjBObz53MYOQBQvHevY9HrK8bgYtWOwVnZqcuW5VkBAF56R9eF+fwhAqMxHCMoDAMIhYIIQn66p8dMZ40fz9P9v9q68v8oq3P/vMvMvO/sM1kmyySZLIQQSEISkggBJmENgkiURAWUgm3oRRG4SK3VdhqtLFKrlLo0pVqFupCryKKEosAAZW0kYQmQdbLPvs+8+/veH1hs7+f+Bd/POZ/zPOc53+f7fM/W9ccAAOqWLctVapQ1f/nwww8QBGE/3PXLCq6mnMvJNf10YZl5Y/7DGxm41wj7dzXm+kI38lk/yby22lqHK5S7Dby6dt26llEAgF//ZLZWLYuDALgkw3EJxwChWQZQLgg9twfI1tYvpUKb9Ywx7teGOddsr9/yq4q6vMUPN37k+eQX02dM9lM9OeX69SszsM3Imiv0XXwJkFZEaIVWAUBCmppa8PH276RXGseWsQi+99uVx7If/rg5DAAw/8lNPgosfEiQoyBhAooiSExSSJiISZ7xMQoBRII34AQASDarTZ2RlDRrpjl1X8GLtd5nthyvqk+d6MhPTHtxatX056Y0N0bvL/3eULAIAIjNegobv/GZYPIFFv1B1fPpWLRbHURCkGXEEWXiDy03uhMiWoPSpCZpVm9gCJ9XJjqHe8VBVx9YC6qlMI1+6QrdKpo6SzXVnDK5dHXtjM+R+uxgw5YTFQihHppgSnxxa/7S56a8Vxu9T72JlERonL3Ru/FnxWtqasRvew4+jMSRj3Q/V06O+9j44buM1D0XiU5YWZfnl3kw377zd1iArmGr1Yrb7e18eVM5J/ecVtZtyONwOUz/5W+Kvqk1vRfd8sj0KRv2V/IyM70msbbnzf3PuHgcQe42g2Dvte7CwkI5m5mEtLS2Ma+uqlzmj0R+oybkZlcI2fTaGmsvCAK4grFJOVkgjQVQyZKsivOiFKaChMOYrk3417ixXikIo7v/e2kcDTLEHZXX9NRLXz31+wODMgCAb/423nmtt1d4YmVO301EjUsA7AP8lq4hAECtViu6rr2de31F6WyWjr6kUsggKpKN21bNHGE43tjmieumZ6Flfg51GEjFzzERD/mCkdN6swYbRHSZ1gpzytM1qTo+zhgdHhdf+/wXu5Z+2qFpaADs8BlXP/Fdf2R0uWX4G4RXAQCDIIgkgYQgrcgoAIwGnnzWFFi0iupKTo6tKZ6MLa9+bULn+IDsKns7ob8n4MhRyiym7CwxHouNjfsnzkGVoiRn6V55SkrMLUqZve5LPxgjKahksyHrT13JZUNjrqamJllLSws3qBDIuaXzt19sO3bGqEpC/s0NQQIAMKr1zLqWozQASH+Zo9GVyKhZEZS4OcA5l79UN/1aOhrOTqnI0SUba24PiaCEof4SBDSGhhL1PzJnVukLfMPTTl29WWDBsaV7/vHFf7GkcPZfbrgVq6+YsLsuMLh/WDXQ0t7O7R4LXfTL8PspTwIA6QhcclmtVtxgMQhte9qYxS/PnsVEIy/LlSSBDkrrGzbVDXDAo47r4TSzqdgc5sEj6OQbRb14gx/OuppdYu4ao4XKIxePjWzc8YQ3ysSNQ6NBzFb//u/31Z1QAABcOtzXNegY5L3WgmH1JbkCAPj7a//jkU0PXgN2ezN/Ok9rTNSpOYphDo8gjuqmpS/zSpkqQstoYWJx3tcen4vSC+nTk+QY6wr1jRVlTbqD4hocALCXVm/PoFhO5hh0xVa+urDlASW6t74DAOD5Oe90yBIE5P4QKgDAyVcefYDf3rKOe/SlPUVsLDpZhuNnY+7AgoU/tWGkMcHBBp18YVbquNMZ8hIcsU4mI/qDI5EbqUn6AQ5RqMFqxV9p/Hnq7a7buZ4w5Xpz9bx3AAADAPhg0yM3AQAGXvirHac70f9HhiwBABTeLEQAACxCbz8qV3321vU9iY31jZlsmGVF2oSlZQZHCJYKr1Q9mxfFojJBcjrI1Ny+FHYM+/hMObJhwwxF455GBgCgAZo/+/H/qVc77uH86cGNdz/+9nzdB84GDNp/4Nrb2+HJ57ZO8wYir+rUJHv12vdPrP7ZcxGR4xR9t/uMMx8qA+e4E81KTwOaoSASo0Ct0/PekbFsJsCbt7yxSxYe92REQkHP5meW/fEvOxrkAABfHzxzOySTUVUD3b0kAdiD4uM/H4FIbTPCr6uvLuElZhuBEROcodieTY2zulUK7NaYL/568ZRsMRAIodlJCHCCBDQj4CyZKfi8keVLZpTe8A/pQlGPc6EMl5H7v7q+PO0rIgQA8MybF843AGBVT0Rj34miQgJgEAAJ+Q8RHCK1tAAHANBs+dOYRkEeuSQ5EhvrdxRGUITvjfQk4Bk44naH0KTsGSjLxmDA2w15eBQwgaqELOv36ytrcD5AGo046Vr4yvy37zrdAPrl6b23W9pbI28tfj3OyDAFANyzxfmPHZCa7bU8AMC2JW97VYAdcEUZszIprUhhpNwdl1QF2aXyF4eCiU1mUtPhjLKJ525THQtKCyk/7QSW8KMpxomdDlfHDykG/cC8X8279IDKP9Zyq7mrldr98BvxmBz5N3yAk38cuH/+Ebvdzpc9l0yaKTIp4BG+RiVRmT8zabB6TZ2279MxIsOQNknu1Fw4mzdEojHQFkeLxTWPlS0J0sNXNBPLnaRbLIEEhYdE0wwv1u374j7+W49c6AIAsaIp5QKmkt11w965dobmu6vD3Ia6Sm1ygqJslsZV37TQNJWJ08+rSWJyPM5iLC+N4gr8ToQSSqpLiF9OzqCQwWH+jIdL7pMTylGTkTiYKHMVp5pN8+6MAu3zRmaGo+wiGYpYKwszvSQveOeVpenoKdWxr9rb+ZqSjPZTzDW6sQvEvWtnaA5fHea2rJqvmphsmDhT75/5s+rkomiUWSGXy5dG4zzBcuKIMZG8GYjw5QVJsl1Zilj6KE0cH+B0M2OifDJOEtEqffwmq9C95mZkQb87VOMP0aWYhJVPK0iJIRzqNqmyQUUKbHOXhy/LMQ4zAQjaB0P87ro6xUO9T/OrrauJRVPMGrVCjeWmWdgCWpY64B+cYpLwMkmnLx3x+YIKOj4+b86c/bkJxlS303VimBOGaQxy5YiUkqXXV5HGxPozNwePZidpN2w4f2bkqTlziiZyiipH78Cdx0pmmxPVmm9kDH/eTY/uI1UiN6WrUdxdV6do6+0VmsrLZc1H7dy2ijTjiuyEfDzgr62uzv6tToF+0tsfDpBqkgEJ8hOV6g1Jcs3lG263OMxBQRxVUEaS5NM5Voij6J9jLDM8SYvmZ6jxeq+fH5mQoJygNRC9lin6wAufXeABAOofnTS45Wg32wwAqz+yEp2HBoX5W+areKDLiARqaumqjKKYP76cUBB1TJDWYAI6qFXrroWCVFlepmG7gqTS/QHkFBdRlAgUVqjSynmVKsySSv0LMT/S5/IGpkfD/AIUQ2dZis1OlUrns0y16FO1qVTvgV5u+nO1V8pGT7F2O0irrTaic9DOr5q/RZWTXaadljc7ZUnJ0wWxOG+QIJYPwPk4mh0yJZj9DMWxmblpf8IxYnowFPyCFtjbITZYqyJ1FCahWgHEjcbkzDNOjxNXCMoEg0azyFJc2tHQtVDMmL9EWZ8xQ7IP2sVF09be3t76U7YZmmG17SOi035IsDasVycVzTLlVNVVFC1cMYONUxUyRKwO+3yZoiTdUSeZ+qVohMhJ1/8eBG6GPyp8Ew6FlBIbTTQkGFgCk5IwXL4RDUP70NBQFkUzOpDQKTnFM9yrH1sQolNLkovMlVxv72W+dMXcgbNvrGcA7opBNtRNTaoozNHnWyzqyrIq+YjnPXpmWrk24tEkxIeu9VC824WKpAIVaK6kNOcTkzwlJI9wn49IbB/D0IjZoM5EQupcnTHxMTocuejzxhInFk5jcnPz9StWvEvb7R+LdrtdkkBCmqEZbDYbarfbJQCArVvXamSyYrSkpJycJMWKK8rK5ixdtKgwGIoskXBFTTQYVKEC06NTqYf94Vhx7bx5O4sm5aG9ff1do95gjwTov7Q6ff+EvLwCi8WSc/NO37mAx59CxyklDXhlUVG5BxHR0NSaqWoRgD9x4gQzubC8eziOUV1dXcJHNitxyD4oNC1Zopyap8p7ZNr7C9bOS6vh2fjmBKOunImzSChKpwiAB+OM8HjtnOm5ubnpSHfPQCAQw10SphAVKCekpyYQBZMm5Xb3j9QKFFWpkMuK5XI8x5CstyuT9dElFRmIvfMnYhfYRWtRWifjSgnVDg6Ke9fu1Ry+epibv2qXKtPyUFnhQ2uEwpnPZ0+sWYfT452qIfe1y9F4EGFQUSdxVFJ1Vc32RFKb4hsfOhQA7iyKsuNJCE2YCbUmMWNCKUrRZ0VM0NA0FxijRtDpxbPVS55aQH+eu1mVzJHCtf4TbFFG2QCmxpz2Lruwd+tezeHzh7lVq3apcsxVeXOmNuLWaWtyah56Bg+EeqRr7kvnDIqCw9lZuX9z+OlTVUVVf05N1AeGegc6eyledPjCg0qRkSboVTpzSn7BmGfkFIZSsTM3tF+6PC60qng2OaE0iyktfVkToxm4OnyenpxR+gC/bneeorfNL4AECDQDQANg82cUWwJDgQkpJi1iMWqvMpQwIshAGRnhciUuKVVP6B391AAPNM6hCE6nKmM0gpoiw2GYo1fj6dkZhgntHt+FZK28LHuKya+pSGHHlzQBnLZL0AywpGni4KFX7rAAAHh2JD0OAFKQ0Mi0EL4llyGJA278TX8M18so7F1UkpYHOOR3Hxw4d6fYBEfmTp6cTYcCAdoXeZPQZIoIcGQsEkE6ukL+2Ub/0xYDfvD6AO60JEEFI6I74yxX7qf5G9NT0BcZ+nx3U1P5+1tb2mP3FHdabSQ9BgCSOyoSPAfjGrVMMRaDtV4GqyAFrAUFbK4riu3+7ftn+gHgdNuG6qDootVDt7wfqgsTvuZRTtIBw31yuCdmXZJcYFbw54ci4i09ws4VRHwTzyP2sYDEzZ3Ir8Xl6lsSwCnkaP8QAICtzqj1t1VFAdpAlRzHmWElnZiSXDgW9GaNOcfOmLSq0c6OjlulixdvRTWKvhtfHorxPNfNUrFzzED39k+uXh0DALBZH07p6e0PlCelrJxpTqVcI8M7flG5aHHUxaAXRm5eEykZY04iVeevXnn8nYvHf7g/a/A/T2UUXM//Qze0AeA5akU5NDEpxPdKOcojHo367LEfAjtiNJdgLkjsMknSYLsjep2XqW8owN99WZE01nq49TIASN/W1Sk++qqNr19cu3FYMn6BebyTZDIcvLjcj0iIYKfOj6w/bUXeXTA5wz0iuda1tLPr7lUlFkcNC2CXVLSKiGLRPo0SibA+5FExjIY4Dv6G4vhcVuRs+3ccdJlMprOTN1aicYEZu3Zr6GBRSVUrFacIJcbzl8/2MBWViVmEmr/uHGc6NCauFOHQbWxcekTOMDcM01WPCXy8x2aD75sbfxQaWGqABTsApuRloodiRQUhSijIQOBRbyQ8LEgw1HpyT9f96mznxA+/DfpiR66c7TicVMILbW3Um6dsv4W3D++7WjazQq+T66N7T7470FT/u1SJE2Ssk05sLjzuetX4fG2ckUcaGg6ca25tZJvv44ODBQAJ5xAFL+NoEbCQxDKFQEdG3AH/cRTFFkpS+ItDu3b6AYDY+Oudx8OxSF/n6e7vhNUrzwq3bxI5KCtcuXXncnVxCanUqHx3HL72/EkWbTQUncNzPNHc3Iw+bvuwmqJZb6HGdrFt40YGYOODkntPW4fn2YYFRkHiZaORSMySuCuBUVxQoxBTMESC4fjRQ+MAMN5UXq6kYvELDI9cPNtO/eNo+1/jAABla59krl8/di0hdemmRZU5Qytf3hGw2Wxo3/k+ruvSe/mbFzQ4kwQCQb5HfACA3P8MEQCgwhGJ77K3CsuWPa2S0bIBjJQSBUyu1yqV3zjGfS5RgjKJI3Ye+PydODQc+HapgXzI4/LQFB36hS433yUnSAk84yn9A0P9pSVTKooKs8c/eGv7zdUbN+rcLjrAsBw7St2S5yYufZJIyeuylZef6+rqCrS2tgor6yq1DqiJAtglCqdIKUb41PK4YyyEr49xiJZx0+9jAM8SuGrx2wf/eXFuRUHCLBT5NOT3jNMR13tOtvQ2KXlV0yxKw7DD8YwxOaNKpya/crr9vclawgqAvCAwzOP+CP0JqYsWNf/kUESMFdpf+fyG68f8o40BgMQKUZJAUFcYlSsVjDfHHPUmJEnUbQ9mCX58qpkBAOnpgmUJoaqZtyAcOon1920/ceNzFwDAvqbfpV4aoefK87AnCo1kaNun2zoAABoe2kyG49QExSUXq9WocvrzUpMb9AdOv9Xa2AUAYCu0ybUObRwAJCEYJVGEZygZqRT5eKaaHtdgMfcdw5R5IW9gnfj+fhCskDVCTvvViDcS/qfgOHPky8HOfQAAL5U36IY8RKSkIh2VBQtf9yMR58kbr7qenLE2jYpGs+QxOc5pR5IVWRPzGtIPHPkRv0EO/lau7R4TsvmtBtLjcaeHvAGBJFSx61f9g1oc1xz/tN2LICCVWLNiFZZJi70xrvfvf/+/ArWugeebljGu6/6TFQ3l8cuvH+Wynl1wiqOZXINCgc0/fzCEvVBp0Niy3C3rfoz//wUoKJ+58LdU7gAAAABJRU5ErkJggg=="
REAL_RENDERER = r"""
function realPanelCursor(offsetDoPadrao,spriteUrl){
 const BEE=546,NANO=13182,HOT=13,N=BEE+NANO,BINS=144,D=320;
 let artImage=null,state=null,lastBucket=-1,pattern=null;
 const create=()=>{
   const raster=document.createElement('canvas');raster.width=raster.height=D;
   const layer=raster.getContext('2d'), pixels=layer.createImageData(D,D);
   const xy=()=>new Float32Array(N);
   const speed=xy(), sx=xy(),sy=xy(), bin=new Uint8Array(N);
   const leaders=Array.from({length:HOT},(_,slot)=>({slot,fase:Math.random()*Math.PI*2}));
   for(let j=0;j<N;j++){
     const bee=j<BEE,i=bee?j:j-BEE, group=bee?Math.floor(i/182):i%3;
     const a=Math.random()*Math.PI*2,r=(bee?60:40)+Math.random()*(bee?220:300);
     speed[j]=[.25,1,3][group]; sx[j]=Math.cos(a)*r*.4;sy[j]=Math.sin(a)*r*.4;
     const phase=(j*.37+a)%(Math.PI*2);bin[j]=Math.floor(phase/(Math.PI*2)*BINS);
   }
   return {raster,layer,pixels,leaders,speed,sx,sy,bin,x:xy(),y:xy(),vx:xy(),vy:xy(),fromX:xy(),fromY:xy(),
     ox:new Float32Array(BINS),oy:new Float32Array(BINS),hx:0,hy:0,phase:"held",phaseStart:0};
 };
 function reset(x,y){
   if(!state)state=create();
   if(!artImage){artImage=new Image();artImage.decoding='async';artImage.src=spriteUrl;}
   const q=state;q.hx=x;q.hy=y;q.x.fill(x);q.y.fill(y);q.vx.fill(0);q.vy.fill(0);q.phase="held";
 }
 function shape(t){
   const bucket=Math.floor(t);
   if(bucket!==lastBucket){
     lastBucket=bucket;const old=pattern?.tipo??-1;
     const chosen=Math.floor(Math.random()*11);
     pattern={tipo:chosen>=old&&old>=0?chosen+1:old<0?Math.floor(Math.random()*12):chosen,
       amp:20+Math.floor(Math.random()*180),freq:.5+Math.random()*3.5,
       rot:Math.floor(Math.random()*360),fase:Math.floor(Math.random()*360)};
   }
   return pattern;
 }
 function draw(ctx,now,t,tx,ty,w,h,prefs,shared,released){
   if(!state)reset(tx,ty);
   const q=state,p=shape(t),scale=Math.min(1,Math.min(w,h)/690);
   const gain=Math.min(.34,.08*prefs.speed), pull=Math.min(.5,.18*prefs.speed);
   q.hx+=(tx-q.hx)*gain;q.hy+=(ty-q.hy)*gain;
   const loaded=artImage?.complete&&artImage.naturalWidth===13*32;
   const icon=(x,y,i,s,alpha)=>{
     ctx.globalAlpha=alpha;
     if(loaded)ctx.drawImage(artImage,i*32,0,32,28,x-s/2,y-s*.44,s,s*.88);
     else{ctx.fillStyle='#b0aa7e';ctx.fillRect(x-s/4,y-s/5,s/2,s*.4)}
   };
   for(let j=0;j<HOT;j++){
     const a=q.leaders[j],o=offsetDoPadrao(a,t,p),shift=shared?.(a)||{x:0,y:0};
     const x=q.hx+o.x*.08+Math.sin(t*2.1+a.fase)*4+shift.x;
     const y=q.hy+o.y*.08+Math.cos(t*2.6+a.fase)*3+shift.y;
     q.x[j]+=(x-q.x[j])*pull;q.y[j]+=(y-q.y[j])*pull;
   }
   if(released&&q.phase!=='released'){
     if(q.phase==='held')for(let j=HOT;j<N;j++){q.x[j]=q.x[j%HOT];q.y[j]=q.y[j%HOT]}
     q.vx.fill(0);q.vy.fill(0);q.phase='released';q.phaseStart=now;
   }else if(!released&&q.phase==='released'){
     q.fromX.set(q.x);q.fromY.set(q.y);q.phase='absorbing';q.phaseStart=now;
   }

   const returning=q.phase==='absorbing';
   const step=returning?Math.min(1,(now-q.phaseStart)/720):0;
   const gathered=returning?1-Math.pow(1-step,2):0;
   const opacity=returning?1-step:Math.min(1,(now-q.phaseStart+40)/460);
   const diffuse=q.phase!=='held';
   if(diffuse){
     const x0=q.hx-D/2,y0=q.hy-D/2,dt=.55*prefs.speed;
     const img=q.pixels.data;img.fill(0);
     if(!returning)for(let k=0;k<BINS;k++){
       const v=offsetDoPadrao({slot:0,fase:k/BINS*Math.PI*2},t,p);
       q.ox[k]=v.x;q.oy[k]=v.y;
     }
     for(let j=HOT;j<N;j++){
       const h=j%HOT;
       if(returning){
         q.x[j]=q.fromX[j]+(q.x[h]-q.fromX[j])*gathered;
         q.y[j]=q.fromY[j]+(q.y[h]-q.fromY[j])*gathered;
       }else{
         const k=q.bin[j],x=q.x[h]+(q.ox[k]+q.sx[j])*scale,y=q.y[h]+(q.oy[k]+q.sy[j])*scale;
         const u=q.speed[j];
         q.vx[j]=(q.vx[j]+(x-q.x[j])*.01)*.88;
         q.vy[j]=(q.vy[j]+(y-q.y[j])*.01)*.88;
         q.x[j]+=q.vx[j]*u*dt;q.y[j]+=q.vy[j]*u*dt;
       }
       if(j<BEE||opacity<=0)continue;
       const x=Math.floor(q.x[j]-x0),y=Math.floor(q.y[j]-y0);
       if(x>=0&&x<D&&y>=0&&y<D){const k=(y*D+x)*4;img[k]=136;img[k+1]=136;img[k+2]=136;img[k+3]=255}
     }
     if(step===1)q.phase='held';
     if(opacity>0){
       q.layer.putImageData(q.pixels,0,0);
       ctx.save();ctx.globalAlpha=opacity;ctx.imageSmoothingEnabled=false;ctx.drawImage(q.raster,x0,y0);ctx.restore();
       ctx.save();ctx.imageSmoothingEnabled=true;
       for(let j=HOT;j<BEE;j++)icon(q.x[j],q.y[j],j%13,(j%13>=11?13:10)*prefs.size*scale,.37*opacity);
       ctx.restore();
     }
   }
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.textAlign='center';ctx.textBaseline='middle';
   for(let j=0;j<HOT;j++){
     const s=(j>=11?12:9)*prefs.size;
     icon(q.x[j],q.y[j],j,s,1);
     ctx.fillStyle='#fff';ctx.font='bold '+Math.max(4,Math.floor(s*.45))+'px Arial';ctx.fillText('∞',q.x[j],q.y[j]+1);
   }
   ctx.restore();
   const data=ctx.canvas.dataset;
   if(data.crypyRealSwarm!=='546:13182')data.crypyRealSwarm='546:13182';
   if(data.crypyRealSwarmPhase!==q.phase)data.crypyRealSwarmPhase=q.phase;
   if(data.crypyRealSwarmHosts!=='13')data.crypyRealSwarmHosts='13';
 }
 return {draw,suspend(ctx){
   state=null;
   delete ctx.canvas.dataset.crypyRealSwarmPhase;
   delete ctx.canvas.dataset.crypyRealSwarmHosts;
 }};
}
"""
def home_show(page, root):
    import base64
    import re
    from hashlib import sha256
    original = (root/GROUP1).read_text(encoding="utf-8")
    if "<title>PAINEL REAL" not in original:
        raise ValueError("Expected the original GRUPO 1 PAINEL REAL")
    panel = original.split("<title>PAINEL REAL",1)[1]
    sources = panel.split("var FOTOS = ",1)[1].split("var OFICIAIS",1)[0]
    sprites = re.findall(r"img:'data:image/png;base64,([A-Za-z0-9+/=]+)'", sources)
    if len(sprites)!=13 or sha256(b"".join(base64.b64decode(x,validate=True) for x in sprites)).hexdigest()!=REAL_FOTOS_SHA256:
        raise ValueError("Rebuild the sprite atlas from the 13 original photos")
    raw=base64.b64decode(REAL_SPRITE,validate=True)
    atlas="grupo1-painel-real-"+sha256(raw).hexdigest()[:16]+".png"
    (root/"assets"/atlas).write_bytes(raw)
    real_offset=re.search(r"function offsetDoPadrao\(a,t,padrao\)\{[\s\S]*?\n\}(?=\nvar hosts)",panel)
    offset=re.search(r"function offsetPadrao\(slot,fase,t,p\)\{[\s\S]*?\n  \}(?=\nvar AMBIENTES=)", page)
    if not (real_offset and offset):
        raise ValueError("Expected original PAINEL REAL formations and HOME patterns")
    bridge = (root / Path(GROUP1).parent / "grupo12-desenhos-bridge.js").read_text(encoding="utf-8")
    geometry = re.search(r"function shape\(type,t,params\)\{[\s\S]*?\n \}(?=\n function create\(options)", bridge)
    mesh = re.search(r"function mesh\(model\)\{[\s\S]*?\n \}(?=\n function hologram\(elapsed)", bridge)
    if not geometry or not mesh:
        raise ValueError("Expected original GRUPO 12 drawing geometry")
    frozen = "const originalG12Geometry=(()=>{const TAU=2*Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));"+geometry.group()+";return shape})();\n"
    frozen += "const originalG12Mesh=(()=>{const meshCache=new Map();"+mesh.group().replace("6000", "72")+";return mesh})();\n"
    original_page=page
    shared=offset.group().replace("function offsetPadrao(", "function group1PatternOffset(", 1)
    page=frozen+CURSOR_DRAWINGS+HOME_SHOW+REAL_RENDERER+real_offset.group()+"\n"+shared+"\n"
    page+='const homeSwarmShow=createHomeSwarmShow(realPanelCursor(offsetDoPadrao,"./assets/'+atlas+'"),group1PatternOffset);\n'
    page+=original_page
    return minimal_home(page)

# Use the original Group 1 primitive and the existing art controller, without
# starting the independent swarm solver or mounting the legacy sprite layers.
MINIMAL_LOOP = r"""
HA.useEffect(()=>{
 // Sensei 2026-12-23: enxame GRUPO 1 no cursor, configuração existente,
 // sem reconfigurar quantidade, cores ou comportamento.
 const canvas=A.current, ctx=canvas?.getContext('2d',{alpha:true});
 if(!ctx)return;
 const spriteLayer=document.createElement('canvas'), flight=spriteLayer.getContext('2d',{alpha:true});
 if(!flight)return;
 spriteLayer.dataset.crypyGroup1Flight='';
 spriteLayer.setAttribute('aria-hidden','true');
 spriteLayer.style.cssText='position:absolute;inset:0;z-index:2;pointer-events:none;display:block';
 canvas.after(spriteLayer);
 canvas.dataset.crypyGroup1Mode='minimo';
 let w=0,h=0,raf=0,last=-Infinity,painted=false;
 const read=()=>typeof readHomeBeeConfig==='function'?readHomeBeeConfig():{speed:1,size:1,idleSeconds:3,cursor:true};
 let prefs=read();
 const change=event=>{
   const detail=event.detail;
   const bounded=(v,a,b,d)=>typeof v==='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;
   prefs={speed:bounded(detail?.speed,.2,3,1),size:bounded(detail?.size,.5,3,1),
     idleSeconds:bounded(detail?.idleSeconds,1,10,3),cursor:detail?.cursor!==false};
   c.current.lastMove=performance.now();
 };
 function clear(){
   homeSwarmShow.dismissArt();
   if(painted){ctx.clearRect(0,0,w,h);flight.clearRect(0,0,w,h);painted=false}
   delete canvas.dataset.crypyArtDrawing;
 }
 function resize(){
   w=window.innerWidth;h=window.innerHeight;
   canvas.style.width=w+'px';canvas.style.height=h+'px';
   canvas.width=w;canvas.height=h;spriteLayer.width=w;spriteLayer.height=h;
   homeSwarmShow.invalidate();
 }
 function render(now){
   raf=0;
   if(document.hidden)return;
   raf=requestAnimationFrame(render);
   if(now-last<1000/30-1)return;
   last=now;
   if(beeSkills.state.paused){clear();return}
   const p=c.current,handoff=homeSwarmShow.takePointer();
   if(handoff&&handoff.time>=p.lastMove){p.x=handoff.x;p.y=handoff.y;p.seen=true;p.lastMove=handoff.time}
   const draw=homeSwarmShow.frame(ctx,flight,now,now/1000,p.x,p.y,w,h,p.seen,now-p.lastMove,prefs);
   if(!draw){clear();return}
   painted=true;
 }
 function visible(){
   cancelAnimationFrame(raf);raf=0;
   if(document.hidden){clear();return}
   last=-Infinity;
   raf=requestAnimationFrame(render);
 }
 resize();visible();
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',visible);
 window.addEventListener('crypy:home-group1-config',change);
 return()=>{cancelAnimationFrame(raf);clear();spriteLayer.remove();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visible);window.removeEventListener('crypy:home-group1-config',change)};
},[])
"""

def minimal_home(page):
    # Both markers are tied to the published HOME bundle; fail closed on drift.
    start = "HA.useEffect(()=>{R.current=ca(cA)},[]),HA.useEffect(()=>{let S=A.current;"
    end = '},[]),bp("div",{"data-safe-area-inset-root"'
    if page.count(start) != 1 or page.count(end) != 1:
        raise ValueError("Expected one legacy HOME animation lifecycle")
    left = page.index(start)
    right = page.index(end, left) + len("},[])")
    page = page[:left] + MINIMAL_LOOP + page[right:]
    sprites = ',Ll.map((S,I)=>dj("div",'
    tail = ']})}N2.createRoot(document.getElementById("root-beev13"))'
    if page.count(sprites) != 1 or page.count(tail) != 1:
        raise ValueError("Expected one legacy HOME sprite layer")
    left = page.index(sprites)
    right = page.index(tail, left)
    page = page[:left] + page[right:]
    # The old solver rasterized ten embedded references on mount. Only the
    # Group 1 art controller now requests the current Tree of Life image.
    return swap(page, "HA.useEffect(()=>{qr()},[]),", "")

def externalize_home_images(page, assets):
    """Keep large original bitmaps reachable, but out of the initial script."""
    import base64
    import re
    from hashlib import sha256
    pattern = re.compile(r'(?<=")data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/=]{32768,})(?=")')
    def asset(match):
        payload = base64.b64decode(match[2], validate=True)
        ext = "jpg" if match[1] == "jpeg" else match[1]
        name = "home-bee-" + sha256(payload).hexdigest()[:20] + "." + ext
        (assets / name).write_bytes(payload)
        return "./assets/" + name
    return pattern.sub(asset, page)


def minimize_home_html(page):
    import re
    # The drawings are compiled into the Group 1 controller. The older
    # bridge stays in the repo and on its own pages, but not on the HOME.
    atlas = re.compile(
        r'<!-- crypy-grupo12-home-bridge-v1 -->\s*<script src="'
        r'web3\.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/grupo12-desenhos-bridge\.js'
        r'\?v=home-vidro-1"></script>'
    )
    page, count = atlas.subn("", page)
    if count != 1:
        raise ValueError("Expected one legacy HOME drawing bridge")
    # Sensei photo 2026-12-21 20:06: HOME fully black on Android. The heavy
    # HOME modules (header/menus) waited for window load + 1500 ms, leaving a
    # black screen. Launch them as soon as the DOM is ready, with one retry,
    # so the HOME is never a black page waiting on a timer.
    delayed = "const start=()=>setTimeout(launch,1500);"
    if page.count(delayed) < 1:
        raise ValueError("Expected the delayed HOME module loader")
    page = page.replace(delayed, "const start=()=>launch();")
    page = page.replace(
        "if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});",
        "if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',start,{once:true});else start();")
    page = page.replace(
        "const launch=()=>import('./assets/",
        "let crypyHomeTries=0;const launch=()=>import('./assets/")
    # One automatic retry if a module import fails, instead of staying black.
    import re as _re
    page, retries = _re.subn(
        r"\.catch\(e=>console\.error\('HOME module',e\)\)",
        ".catch(e=>{console.error('HOME module',e);if(++crypyHomeTries<3)setTimeout(launch,1000)})",
        page)
    if retries < 1:
        raise ValueError("Expected the HOME module import catch")
    return page


def game(page):
    page = swap(page,"const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});",f'const crypyUltra=matchMedia("{MOBILE}").matches;let lastRender=-Infinity;const renderer=new THREE.WebGLRenderer({{antialias:!crypyUltra,alpha:false}});')
    page = page.replace("Math.min(devicePixelRatio,1.7)","Math.min(devicePixelRatio,crypyUltra?1:1.7)")
    page = swap(page,"renderer.shadowMap.enabled=true","renderer.shadowMap.enabled=!crypyUltra")
    page = swap(page,"sun.castShadow=true","sun.castShadow=!crypyUltra")
    return swap(page,"renderer.render(scene,camera)","if(!crypyUltra||elapsed-lastRender>=1/30-.001){lastRender=elapsed;renderer.render(scene,camera)}")

def quantum(page):
    page = swap(page,"let quality=1,avg=9",f'const crypyUltra=matchMedia("{MOBILE}");\nconst qualityCeiling=()=>crypyUltra.matches?.42:(matchMedia("(pointer:coarse)").matches?.65:1);\nlet quality=qualityCeiling(),avg=9')
    page = swap(page,"Math.sqrt(850000/(w*h))","Math.sqrt((crypyUltra.matches?260000:850000)/(w*h))")
    page = swap(page,"Math.min(quality,matchMedia('(pointer: coarse)').matches?.65:1)","Math.min(quality,qualityCeiling())")
    page = swap(page,"Math.min(matchMedia('(pointer:coarse)').matches?.65:1,quality+.04)","Math.min(qualityCeiling(),quality+.04)")
    return swap(page,"1000/(quality<.73?30:MAX_FPS)","1000/(crypyUltra.matches?24:(quality<.73?30:MAX_FPS))")

def update(path, transform):
    original = path.read_bytes()
    page = original.decode("utf-8")
    updated = transform(page)
    if updated != page:
        path.write_bytes(updated.encode("utf-8"))
        return True
    return False

def apply(root):
    # Locate the one generated HOME module with the BEE animation, even when
    # content hashes change. Never retarget the login or unrelated JavaScript.
    modules = [p for p in (root/"assets").glob("home-mobile-*.js") if "function nanoLight(px,py,alpha,base,owner)" in p.read_text(encoding="utf-8")]
    if len(modules) != 1:
        raise ValueError("Expected exactly one generated HOME bee module")
    # Content-addressed output: don't mutate a URL already cached by visitors.
    from hashlib import sha256
    mod = modules[0]
    raw = externalize_home_images(home_show(mod.read_bytes().decode("utf-8"), root), mod.parent).encode("utf-8")
    new = mod.with_name("home-mobile-" + sha256(raw).hexdigest()[:16] + ".js")
    new.write_bytes(raw)
    def disable_home_swarm(s):
        # Sensei 2026-12-30: o enxame BEEV13 cobria todo o conteudo da HOME.
        # Nao lancar o modulo do enxame na HOME (arquivos e codigo preservados;
        # conteudo, menus, relogio, painel e neve nao sao tocados).
        s = minimize_home_html(swap(s, mod.name, new.name))
        before = "import('./assets/" + new.name + "')"
        if s.count(before) != 1:
            raise ValueError("Expected one HOME swarm module import")
        return s.replace(before, "Promise.resolve()", 1)
    update(root/"home.html", disable_home_swarm)
    mod.unlink()  # Only the generated duplicate; source HTML stays untouched.
    update(root/GAME,game)
    update(root/QUANTUM,quantum)
    # Leave the original static BABY portrait and chat interaction; don't
    # download/loop background MP4s when graphics are zero.
    update(root/"web3.1/assets/js/baby-floating-icon.js", lambda s: swap(s,
        '  if (reduced || saveData || mobile) return;',
        '  if (document.getElementById("crypy-zero-effects-v1") || reduced || saveData || mobile) return;'))
    nano = root / Path(GROUP1).parent
    # Gate automatic decorative projections in the staged assets, without
    # altering the original group definitions or their population metadata.
    update(nano/"nano-hologram-pro.js", lambda s: swap(s,
        ' if(started||!o?.view||typeof o.source!=="function")return;',
        ' if(root.document?.getElementById("crypy-zero-effects-v1"))return;\n if(started||!o?.view||typeof o.source!=="function")return;'))
    def zero_bridge(s):
        s = swap(s, ' let previewTries=0;const previewTimer=root.setInterval?.(',
            ' let previewTries=0;const previewTimer=root.document?.getElementById("crypy-zero-effects-v1")?null:root.setInterval?.(')
        # Support both the original bridge and the live-album bridge. Each
        # variant must match exactly; never silently leave decorative loops on.
        old_album = ' if(isHome())void loadAlbum();\n if(isHome()){'
        live_album = ' if(isHome()){\n  void loadAlbum();'
        guarded_home = ' if(isHome()&&!root.document?.getElementById("crypy-zero-effects-v1")){'
        if s.count(old_album) == 1:
            s = swap(s, old_album,
                ' if(isHome()&&!root.document?.getElementById("crypy-zero-effects-v1"))void loadAlbum();\n' + guarded_home)
        elif s.count(live_album) == 1:
            s = swap(s, live_album, guarded_home + '\n  void loadAlbum();')
            projector = ' if(isHome()){\n  const script=root.document.createElement("script");\n  script.src=new URL("nano-hologram-pro.js'
            s = swap(s, projector,
                guarded_home + '\n  const script=root.document.createElement("script");\n  script.src=new URL("nano-hologram-pro.js')
        else:
            raise ValueError("Unknown GROUP 12 album bridge; zero policy must be reviewed")
        return s
    update(nano/"grupo12-desenhos-bridge.js", zero_bridge)
    count = 0
    for p in sorted(root.rglob("*")):
        rel = p.relative_to(root).as_posix().lower()
        if not p.is_file() or p.is_symlink() or p.suffix.lower() not in {".html",".htm"}:
            continue
        try:
            if rel in AUTH:
                count += update(p, hires)
            else:
                count += update(p, lambda s: hires(bee_quantum(hq_history(paint(s)))))
        except UnicodeDecodeError:
            print("Skipped non-UTF8:", rel)
    if count < 3 or b'crypy-ultra-mobile-v1' not in (root/"home.html").read_bytes() or b'crypy-zero-effects-v1' not in (root/"home.html").read_bytes():
        raise ValueError("Missing mobile policy in main site")
    print(f"Mobile paint + hires policy applied to {count} published HTML documents; hires includes login.")

if __name__ == "__main__":
    apply(Path(sys.argv[1]))
