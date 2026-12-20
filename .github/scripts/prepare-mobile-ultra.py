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
AUTH = {"index.html", "entrada.html", "loguin web3.1.html"}
GAME = "web3.1/CRYPY-BEE/crypy-bee-adventure.html"
QUANTUM = "web3.1/quantum-binarie.html"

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
        self.end = None

    def handle_starttag(self, tag, attrs):
        if tag == "head":
            self.head = True
        elif tag == "body":
            raise FoundHead

    def handle_endtag(self, tag):
        if tag == "head" and self.head:
            self.end = self.getpos()
            raise FoundHead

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
    line, column = parser.end
    offset = 0
    for _ in range(line - 1):
        offset = page.index("\n", offset) + 1
    offset += column
    return page[:offset] + STYLE + page[offset:]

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
function createHomeSwarmShow(drawGroup1, group1Colors, steerGroup1, patternOffset){
 const source='/web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA/';
 const pick=(rows,previous,rng=Math.random)=>{const rest=rows.filter(x=>x!==previous);return (rest.length?rest:rows)[Math.floor(rng()*(rest.length||rows.length))]};
 const art=createCursorDrawings(patternOffset);
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let dismissAt=-Infinity,shield=null,artRoot=null,artOrder=[],lastArt=null,shieldPointer=false,paintKey=null;
 const agents=group1Colors.map((color,k)=>({x:0,y:0,vx:0,vy:0,g:1,color,size:k>=11?3:1.5,slot:k}));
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
     const leave=()=>{dismissAt=performance.now();dismissArt()};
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
 function frame(ctx,now,t,x,y,w,h,seen,age,prefs){
   if(!seen){dismissArt();return false}
   age=Math.min(age,now-dismissAt);
   const idleMs=prefs.idleSeconds*1000;
   moving=age<idleMs;
   if(moving){
     if(!wasMoving){startedAt=now;slot=-1;current=null;for(const a of agents){a.x=x;a.y=y;a.vx=a.vy=0}}
     dismissArt();
     ctx.clearRect(0,0,w,h);
     if(ctx.canvas.dataset.crypyArtDrawing)delete ctx.canvas.dataset.crypyArtDrawing;
     if(!prefs.cursor){wasMoving=false;return false}
     if(now>=nextFetch)void refresh(now);
     const cycle=Math.floor((now-startedAt)/4500);
     const item=now<goodUntil&&knowledge.length?knowledge[cycle%knowledge.length]:null;
     let applied=false;
     ctx.save();ctx.globalAlpha=1;
     for(const a of agents){
       steerGroup1(a,x,y,w,h,prefs.speed);
       if(item){
         const offset=patternOffset(a.slot,a.slot*.37,t,{tipo:item.pattern,amp:4,freq:.41,rot:0,fase:0});
         if(Number.isFinite(offset.x+offset.y)){
           drawGroup1(ctx,{...a,x:a.x+offset.x,y:a.y+offset.y},prefs.size);applied=true;continue;
         }
       }
       drawGroup1(ctx,a,prefs.size);
     }
     ctx.restore();
     const proof=applied?item.sourceGroup+':'+item.pattern+':'+revision:'';
     if(ctx.canvas.dataset.crypyGroup1Pattern!==proof)ctx.canvas.dataset.crypyGroup1Pattern=proof;
     label(applied?'PADRÃO '+(item.pattern+1)+' · GRUPO '+item.sourceGroup+' → GRUPO 1 · v'+revision:'CURSOR GRUPO 1 · SEM PADRÃO COMPARTILHADO APLICADO');
   }else{
     if(ctx.canvas.dataset.crypyGroup1Pattern)ctx.canvas.dataset.crypyGroup1Pattern='';
     if(!onHomePortal()||reduced.matches){dismissArt();return false}
     ensureArt(ctx);
     const turn=Math.floor(Math.max(0,age-idleMs)/13000);
     if(slot!==turn){
       slot=turn;
       current={art:nextArt(),photo:turn%2===1};
       if(current.photo&&!photoJob){photoJob=loadPhoto(current).finally(()=>{photoJob=null})}
     }
     const pic=current?.picture, radius=Math.min(w*.39,h*.37,370);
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
   }
   wasMoving=moving;
   return true;
 }
 function mountBluePreview(){
   const element=document.querySelector('[data-home-tree-preview]');
   const panel=element?.closest('.mirror-right');
   const preview=element?.querySelector('canvas'),ctx=preview?.getContext('2d');
   if(!panel||!ctx||typeof IntersectionObserver!=='function')return;
   const status=element.querySelector('output');
   const toggle=panel.querySelector('.mobile-menu-toggle');
   let visible=false,enabled=false,scene=null,timer=0,anim=0,shown=null;
   const open=()=>panel.classList.contains('mobile-expanded')||
     (toggle&&getComputedStyle(toggle).display==='none'&&!panel.classList.contains('mobile-collapsed'));
   const active=()=>!document.hidden&&visible&&open();
   function fill(){
     ctx.fillStyle='#050b15';ctx.fillRect(0,0,preview.width,preview.height);
   }
   const extent=Math.min(preview.width,preview.height)-10;
   const x0=(preview.width-extent)/2,y0=(preview.height-extent)/2;
   function raster(photo,alpha=1){
     if(!photo)return;
     ctx.globalAlpha=alpha;ctx.drawImage(photo.picture,x0,y0,extent,extent);ctx.globalAlpha=1;
   }
   function cloud(photo,scatter,opacity){
     if(!photo?.dots)return;
     ctx.globalAlpha=opacity;
     let i=0;
     for(const [x,y,d,color] of photo.dots){
       const a=(++i)*2.399963;
       ctx.fillStyle=color;
       ctx.fillRect(x0+(x+Math.cos(a)*scatter*.39)*extent,y0+(y+Math.sin(a)*scatter*.33)*extent,
         Math.max(.55,d*extent),Math.max(.55,d*extent));
     }
     ctx.globalAlpha=1;
   }
   function transition(next){
     cancelAnimationFrame(anim);
     const prev=shown;
     if(reduced.matches){fill();raster(next);shown=next;return}
     const start=performance.now();
     let last=-Infinity;
     function step(now){
       if(!active()||scene!==next)return;
       const p=Math.min(1,(now-start)/850);
       if(p<1)anim=requestAnimationFrame(step);
       if(p<1&&now-last<1000/24-1)return;
       last=now;fill();
       if(p<.5&&prev){
         const k=p*2;
         raster(prev,Math.max(0,1-k*3));
         cloud(prev,k*k,1-k*.8);
       }else{
         const k=prev?Math.max(0,p*2-1):p;
         cloud(next,(1-k)*(1-k),Math.min(1,.28+k*1.2));
         if(k>.68)raster(next,(k-.68)/.32);
       }
       if(p===1)shown=next;
     }
     anim=requestAnimationFrame(step);
   }
   async function show(){
     timer=0;
     if(!active())return;
     if(photoJob){timer=setTimeout(show,500);return}
     const next={preview:true};scene=next;
     status.textContent='Montando a foto…';
     photoJob=loadPhoto(next,()=>scene===next&&active()).finally(()=>{photoJob=null});
     await photoJob;
     if(scene!==next||!active())return;
     if(next.picture){
       transition(next);
       status.textContent='Foto do álbum em partículas';
     }else status.textContent='Foto indisponível no momento.';
     if(!reduced.matches&&!photoStopped)timer=setTimeout(show,13000);
   }
   function sync(){
     const next=active();
     if(next===enabled)return;
     enabled=next;
     if(next){element.dataset.active='';void show();return}
     delete element.dataset.active;
     clearTimeout(timer);cancelAnimationFrame(anim);timer=0;anim=0;scene=null;
   }
   new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting===true;sync()},
     {root:panel,threshold:.1}).observe(element);
   new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['class']});
   document.addEventListener('visibilitychange',sync);
   window.addEventListener('resize',sync,{passive:true});
 }
 mountBluePreview();
 return {frame,invalidate(){paintKey=null},dismissArt};
}
"""
def home_show(page, root):
    import re
    original = (root/GROUP1).read_text(encoding="utf-8")
    colors = re.search(r"var OFF=(\[[^\n]+\]);", original)
    draw = re.search(r"function drawBee\(a\)\{\n[\s\S]*?\n\}", original)
    flight = re.search(r"var sp2=a.g===1\?0.25:a.g===2\?1:3;[\s\S]*?a.y\+=a.vy\*sp2\*speedMul;", original)
    offset = re.search(r"function offsetPadrao\(slot,fase,t,p\)\{[\s\S]*?\n  \}(?=\nvar AMBIENTES=)", page)
    if not (colors and draw and flight and offset):
        raise ValueError("Expected the original GRUPO 1 draw, movement and BEEV13 pattern function")
    renderer = draw.group().replace("function drawBee(a){","function drawGroup1(ctx,a,sizeMul){")
    adapter = "function steerGroup1(a,mx,my,W,H,speedMul){"+flight.group()+"if(a.x<10||a.x>W-10)a.vx*=-1;if(a.y<10||a.y>H-10)a.vy*=-1;}"
    bridge = (root / Path(GROUP1).parent / "grupo12-desenhos-bridge.js").read_text(encoding="utf-8")
    geometry = re.search(r"function shape\(type,t,params\)\{[\s\S]*?\n \}(?=\n function create\(options)", bridge)
    mesh = re.search(r"function mesh\(model\)\{[\s\S]*?\n \}(?=\n function hologram\(elapsed)", bridge)
    if not geometry or not mesh:
        raise ValueError("Expected original GRUPO 12 drawing geometry")
    frozen = "const originalG12Geometry=(()=>{const TAU=2*Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));"+geometry.group()+";return shape})();\n"
    frozen += "const originalG12Mesh=(()=>{const meshCache=new Map();"+mesh.group().replace("6000", "72")+";return mesh})();\n"
    page = frozen + CURSOR_DRAWINGS + HOME_SHOW + renderer + "\n" + adapter + "\n" + offset.group().replace("function offsetPadrao(", "function group1PatternOffset(", 1) + "\nconst homeSwarmShow=createHomeSwarmShow(drawGroup1," + colors.group(1) + ".map(x=>x.c),steerGroup1,group1PatternOffset);\n" + page
    return minimal_home(page)

# Use the original Group 1 primitive and the existing art controller, without
# starting the independent swarm solver or mounting the legacy sprite layers.
MINIMAL_LOOP = r"""
HA.useEffect(()=>{
 const canvas=A.current, ctx=canvas?.getContext('2d',{alpha:true});
 if(!ctx)return;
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
   if(painted){ctx.clearRect(0,0,w,h);painted=false}
   delete canvas.dataset.crypyArtDrawing;
 }
 function resize(){
   w=window.innerWidth;h=window.innerHeight;
   canvas.style.width=w+'px';canvas.style.height=h+'px';
   canvas.width=w;canvas.height=h;
   homeSwarmShow.invalidate();
 }
 function render(now){
   raf=0;
   if(document.hidden)return;
   raf=requestAnimationFrame(render);
   if(now-last<1000/30-1)return;
   last=now;
   if(beeSkills.state.paused){clear();return}
   const p=c.current;
   const draw=homeSwarmShow.frame(ctx,now,now/1000,p.x,p.y,w,h,p.seen,now-p.lastMove,prefs);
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
 return()=>{cancelAnimationFrame(raf);clear();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visible);window.removeEventListener('crypy:home-group1-config',change)};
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
    update(root/"home.html", lambda s: minimize_home_html(swap(s, mod.name, new.name)))
    mod.unlink()  # Only the generated duplicate; source HTML stays untouched.
    update(root/GAME,game)
    update(root/QUANTUM,quantum)
    count = 0
    for p in sorted(root.rglob("*")):
        rel = p.relative_to(root).as_posix().lower()
        if not p.is_file() or p.is_symlink() or p.suffix.lower() not in {".html",".htm"} or rel in AUTH:
            continue
        try:
            count += update(p, paint)
        except UnicodeDecodeError:
            print("Skipped non-UTF8:", rel)
    if count < 3 or b'crypy-ultra-mobile-v1' not in (root/"home.html").read_bytes():
        raise ValueError("Missing mobile policy in main site")
    print(f"Mobile paint policy applied to {count} published HTML documents; login excluded.")

if __name__ == "__main__":
    apply(Path(sys.argv[1]))
