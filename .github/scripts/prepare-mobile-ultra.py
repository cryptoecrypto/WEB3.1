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
    raw = swarm(mod.read_bytes().decode("utf-8")).encode("utf-8")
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
