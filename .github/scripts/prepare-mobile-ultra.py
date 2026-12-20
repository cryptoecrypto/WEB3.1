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
HOME_SHOW = r"""
function createHomeSwarmShow(drawGroup1, group1Colors, steerGroup1, patternOffset){
 const source='/web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA/';
 const groups='/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/';
 const swarms=['CURSOR MÍNIMO','PORTAL','OVERLAY RGB','FICHAS AB','QUÂNTICO V13','NANO-CLOCK','CAMALEÃO','DEFESA','REACT','ENXAME BÁSICO','VANILLA','IMAGENS','CALCULADORA'];
 const files=['GRUPO1-cursor-config-minimo.html','GRUPO2-G.html','GRUPO3-B.html','GRUPO4-config.html','GRUPO5-quantum.html',...Array.from({length:8},(_,i)=>'GRUPO'+(i+6)+'.html')];
 const pick=(rows,previous,rng=Math.random)=>{const rest=rows.filter(x=>x!==previous);return (rest.length?rest:rows)[Math.floor(rng()*(rest.length||rows.length))]};
 const agents=group1Colors.map((color,k)=>({x:0,y:0,vx:0,vy:0,g:1,color,size:k>=11?3:1.5,slot:k}));
 let moving=false,wasMoving=false, knowledge=[],revision=-1,goodUntil=0,startedAt=0,nextFetch=0,loading=false,patternStopped=false,slot=-1,current=null,previousGroup=null,previousPhoto=null,groupBag=[], firstIsPhoto=true, photos=null,photoJob=null,catalogJob=null, photoStopped=false, status=null,lastStatus='',link=null,save=null,originalFrame=null;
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
 function label(text,group){
   if(!status){
     const shell=document.getElementById('bee-skills'),output=document.createElement('output');
     if(!shell)return;
     const d=document.createElement('details'), summary=document.createElement('summary');
     summary.textContent='GRUPO 1 · APRESENTAÇÕES';
     d.append(summary,output);status=output;link=document.createElement('a');link.textContent='Abrir enxame original';link.hidden=true;
     save=document.createElement('button');save.type='button';save.textContent='Salvar foto holográfica';save.hidden=true;
     save.onclick=()=>{if(!current?.picture)return;const picture=current.picture;picture.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='arvore-da-vida-holograma.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)},'image/png')};
     d.append(link,save);shell.prepend(d);
   }
   if(text!==lastStatus){lastStatus=text;status.textContent=text;}
   link.hidden=!group; if(group)link.href=groups+files[group-1];
   save.hidden=!current?.picture;
 }
 async function loadPhoto(scene){
   try{
     if(!catalogJob)catalogJob=readPhotos().catch(()=>{catalogJob=null;return []});
     const entries=await catalogJob;
     if(current!==scene)return; if(!entries.length){scene.error=true;return}
     const name=pick(entries,previousPhoto),img=new Image();img.decoding='async';
     img.src=source+encodeURIComponent(name);
     await img.decode();
     if(current!==scene)return;
     previousPhoto=name;
     const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),n=92;
     c.width=c.height=n; const scale=Math.min(n/img.naturalWidth,n/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
     g.drawImage(img,(n-w)/2,(n-h)/2,w,h);
     const data=g.getImageData(0,0,n,n).data;
     const out=document.createElement('canvas');out.width=out.height=n*5;
     const ctx=out.getContext('2d');
     for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2){
       const i=(y*n+x)*4;if(data[i+3]<180)continue;
       const r=data[i],g=data[i+1],b=data[i+2],lum=(r*.21+g*.72+b*.07)/255;
       if(lum<.075&&((x+y)%6))continue;
       ctx.fillStyle='rgb('+Math.round(r*.77+30)+' '+Math.round(g*.78+20)+' '+Math.round(b*.78+52)+')';
       const d=1.8+lum*4.3;ctx.fillRect(x*5+(8-d)/2,y*5+(8-d)/2,d,d);
     }
     scene.picture=out;
   }catch{if(current===scene)scene.error=true}
 }
 function closeOriginal(){if(originalFrame){originalFrame.remove();originalFrame=null}}
 function openOriginal(scene){
   closeOriginal();
   const el=document.createElement('iframe');
   el.id='crypy-swarm-presentation';el.title='Apresentação original do enxame '+scene.group;
   el.referrerPolicy='no-referrer';
   el.setAttribute('sandbox','allow-scripts allow-same-origin');
   el.tabIndex=-1;
   el.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:min(78vw,900px);height:min(62dvh,640px);border:1px solid #ffc400;box-shadow:0 0 26px #0009;border-radius:14px;background:#07070f;z-index:20;pointer-events:none';
   el.src=groups+files[scene.group-1];
   document.body.append(el);originalFrame=el;
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){closeOriginal();current=null;slot=-1;wasMoving=false}});
 function frame(ctx,now,t,x,y,w,h,seen,age){
   if(!seen)return false;
   moving=age<3000;
   if(moving){
     if(!wasMoving){closeOriginal();startedAt=now;slot=-1;current=null;for(const a of agents){a.x=x;a.y=y;a.vx=a.vy=0}}
     if(now>=nextFetch)void refresh(now);
     const cycle=Math.floor((now-startedAt)/4500);
     const item=now<goodUntil&&knowledge.length?knowledge[cycle%knowledge.length]:null;
     let applied=false;
     ctx.save();ctx.globalAlpha=1;
     for(const a of agents){
       steerGroup1(a,x,y,w,h);
       if(item){
         const offset=patternOffset(a.slot,a.slot*.37,t,{tipo:item.pattern,amp:4,freq:.41,rot:0,fase:0});
         if(Number.isFinite(offset.x+offset.y)){
           drawGroup1(ctx,{...a,x:a.x+offset.x,y:a.y+offset.y});applied=true;continue;
         }
       }
       drawGroup1(ctx,a);
     }
     ctx.restore();
     const proof=applied?item.sourceGroup+':'+item.pattern+':'+revision:'';
     if(ctx.canvas.dataset.crypyGroup1Pattern!==proof)ctx.canvas.dataset.crypyGroup1Pattern=proof;
     label(applied?'PADRÃO '+(item.pattern+1)+' · GRUPO '+item.sourceGroup+' → GRUPO 1 · v'+revision:'CURSOR GRUPO 1 · SEM PADRÃO COMPARTILHADO APLICADO',null);
   }else{
     if(ctx.canvas.dataset.crypyGroup1Pattern)ctx.canvas.dataset.crypyGroup1Pattern='';
     const turn=Math.floor(Math.max(0,age-3000)/13000);
     if(slot!==turn){
        if(slot===-1)firstIsPhoto=Math.random()<.5;
        slot=turn;
        if((slot%2===0)===firstIsPhoto){closeOriginal();current={type:'photo'};if(!photoJob){photoJob=loadPhoto(current).finally(()=>{photoJob=null})}else current.error=true}
        else{
          if(!groupBag.length)groupBag=swarms.map((_,i)=>i+1);
          const group=pick(groupBag,previousGroup);
          groupBag=groupBag.filter(n=>n!==group);previousGroup=group;current={type:'swarm',group};openOriginal(current);
        }
     }
     const s=current;
     if(s?.type==='photo'){
       const pic=s.picture;
       if(pic){
         const z=Math.min(w*.69,h*.57,430);
         ctx.save();ctx.globalAlpha=.94;ctx.drawImage(pic,(w-z)/2,(h-z)/2,z,z);ctx.restore();
       }
       label(pic?'ÁRVORE DA VIDA · FOTO HOLOGRÁFICA':s.error?'ÁRVORE DA VIDA · FOTO INDISPONÍVEL':'ÁRVORE DA VIDA · CARREGANDO FOTO',null);
     }else if(s?.type==='swarm'){
       label('ENXAME '+s.group+' · '+swarms[s.group-1],s.group);
     }
   }
   wasMoving=moving;
   return true;
 }
 return {frame};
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
    renderer = draw.group().replace("function drawBee(a){","function drawGroup1(ctx,a){const sizeMul=1;")
    adapter = "function steerGroup1(a,mx,my,W,H){const speedMul=1;"+flight.group()+"if(a.x<10||a.x>W-10)a.vx*=-1;if(a.y<10||a.y>H-10)a.vy*=-1;}"
    page = HOME_SHOW + renderer + "\n" + adapter + "\n" + offset.group().replace("function offsetPadrao(", "function group1PatternOffset(", 1) + "\nconst homeSwarmShow=createHomeSwarmShow(drawGroup1," + colors.group(1) + ".map(x=>x.c),steerGroup1,group1PatternOffset);\n" + page
    return swap(page, """if(pA!==0){nanoLayer(1,.45+.22*skill.beat);nanoLayer(0,1)}
beeSkills.radar(I,vu,Yu,v);atlas.project(I,pA,Z,kA,vu,Yu,v,R.current);""", """if(!homeSwarmShow.frame(I,PA,Z,c.current.x,c.current.y,r,i,c.current.seen,PA-c.current.lastMove)){
 if(pA!==0){nanoLayer(1,.45+.22*skill.beat);nanoLayer(0,1)}
 atlas.project(I,pA,Z,kA,vu,Yu,v,R.current);
}
beeSkills.radar(I,vu,Yu,v);""")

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
    raw = home_show(swarm(mod.read_bytes().decode("utf-8")), root).encode("utf-8")
    new = mod.with_name("home-mobile-" + sha256(raw).hexdigest()[:16] + ".js")
    new.write_bytes(raw)
    update(root/"home.html", lambda s: swap(s, mod.name, new.name))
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
