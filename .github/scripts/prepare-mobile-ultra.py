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

def baby_hologram(page):
    # The local engines only render. Authenticated publication, server validation
    # and the shared epoch stay in the existing BEEV13 service.
    page = "const babyHeartPilot=new URLSearchParams(location.search).get('beev13-piloto')==='coracao';\n" + page
    pairs = [
        ("let status='Aguardando BABY',detail='',follow=true,lastClock=-1,model=-1,engine=0;",
         "let status='Aguardando BABY',detail='',follow=true,lastClock=-1,model=-1,engine=0;\n let hologramUntil=0;"),
        ("+(detail?' · '+detail:'');",
         "+(detail?' · '+detail:'')+(babyHeartPilot?' · Piloto Coração: '+(hologramUntil>Date.now()?'sincronizado':'aguardando BABY'):'');"),
        ("     if(data.r2===true){",
         "     hologramUntil=0;\n     if(data.r2===true){"),
        ("       if(data.revision>=revision){",
         "       if(data.revision<revision||(data.revision===revision&&epoch&&data.epoch!==epoch))throw Error('stale');\n       if(data.revision>=revision){"),
        ("         remote=c;revision=data.revision;",
         "         remote=c;revision=data.revision;\n         if(data.lucy==='ok'&&data.epoch<=data.now)hologramUntil=Date.now()+85000;"),
        ("     else{status='Modo local · conexão não confirmada';detail='';remote=null}",
         "     else{status='Modo local · conexão não confirmada';detail='';remote=null;hologramUntil=0}"),
        ("   if(!epoch)return null;",
         "   if(!epoch||Date.now()>=hologramUntil)return null;"),
        (" let start=0,offset=0,last=-1,previous=-1,from=null,to=null,ratio=1;",
         " let start=0,offset=0,last=-1,previous=-1,from=null,to=null,ratio=1;"),
        ("   if(state===1&&previous!==1){start=time;offset=last+1;if(offset%6===5)offset++}",
         "   if(state===1&&previous!==1){start=time;offset=last+1;if(offset%6===5)offset++}"),
        ("   if(state===0){from=to=null;return}\n   if(state===3)return;\n   const common=cloudSync.clock(),elapsed=common??Math.max(0,time-start-15),slot=(common===null?offset:0)+Math.floor(elapsed/10);last=slot;",
         "   const common=cloudSync.clock();\n   if(state===0||(babyHeartPilot&&common===null)){from=to=null;activeModel=-1;activeEngine=0;return}\n   if(state===3)return;\n   const elapsed=common??Math.max(0,time-start-15),slot=(common===null?offset:0)+Math.floor(elapsed/10);last=slot;"),
        ("   from=slot===offset||ratio===1?to:get(slot-1);",
         "   from=(babyHeartPilot?slot===0:slot===offset)||ratio===1?to:get(slot-1);"),
        (" let hologramUntil=0;", " let hologramUntil=0,hologramCues=null;"),
        ("     hologramUntil=0;", "     hologramUntil=0;hologramCues=null;"),
        ("         if(data.lucy==='ok'&&data.epoch<=data.now)hologramUntil=Date.now()+85000;", "         const h=data.hologram,first=Math.max(0,Math.floor((data.now-data.epoch)/10000)-1);\n         if(data.lucy==='ok'&&data.epoch<=data.now&&babyHeartPilot&&h?.schema==='crypy.hologram.v1'&&h.pilot==='heart'&&h.revision===data.revision&&h.firstSlot===first&&Array.isArray(h.cues)&&h.cues.length===12&&h.cues.every(cue=>Array.isArray(cue)&&cue.length===2&&(cue[0]===2||cue[0]===-1)&&cue[1]===0)){\n           hologramCues={first,cues:h.cues};hologramUntil=Date.now()+85000;\n         }"),
        ("else{status='Modo local · conexão não confirmada';detail='';remote=null;hologramUntil=0}", "else{status='Modo local · conexão não confirmada';detail='';remote=null;hologramUntil=0;hologramCues=null}"),
        ("   if(!epoch||Date.now()>=hologramUntil)return null;", "   if(!epoch||(babyHeartPilot&&(!hologramCues||Date.now()>=hologramUntil)))return null;"),
        ("   return lastClock\n }}", "   return lastClock\n },cue(slot){return hologramCues?.cues[slot-hologramCues.first]??null}}"),
        ("   if(slot<0||slot%6===5)return null;\n   const order=slot-Math.floor(slot/6),model=order%23,round=Math.floor(order/23);\n   const engine=(round*(53+model*13))%169,key=model*169+engine;", "   const cue=selectHologramCue(slot);\n   if(!cue||cue[0]<0)return null;\n   const [model,engine]=cue,key=model*169+engine;"),
        ("   to=get(slot);activeModel=to?(slot-Math.floor(slot/6))%23:-1;activeEngine=to?Math.floor((slot-Math.floor(slot/6))/23)*(53+activeModel*13)%169:0;", "   const cue=selectHologramCue(slot);\n   to=get(slot);activeModel=to?cue[0]:-1;activeEngine=to?cue[1]:0;"),
    ]
    for before, after in pairs:
        page = swap(page, before, after)
    helper = (
        "function selectHologramCue(slot){ if(babyHeartPilot) return cloudSync.cue(slot);"
        "if(slot<0||slot%6===5) return null; const order=slot-Math.floor(slot/6),model=order%23;"
        "return [model,Math.floor(order/23)*(53+model*13)%169]; }\n"
    )
    return swap(page, "let start=0,offset=0,last=-1,previous=-1,from=null,to=null,ratio=1;", helper+"let start=0,offset=0,last=-1,previous=-1,from=null,to=null,ratio=1;")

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
    raw = baby_hologram(swarm(mod.read_bytes().decode("utf-8"))).encode("utf-8")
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
