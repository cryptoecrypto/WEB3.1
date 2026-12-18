"""Build nested navigation from Pages' public sparse checkout, never the full repo."""
from collections import defaultdict
from hashlib import file_digest
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import sys
import unicodedata
from urllib.parse import quote, unquote, urlsplit

GREEN = {
    "infinyt": ("CRYPY-INFINYT",), "nft": ("NFT-COLLECTION",),
    "cores": ("ESQUADRÃO-DAS-CORES",), "academy": ("CRYPY-ACADEMY",),
    "biografia": ("BIOGRAFIA",), "news": ("CRYPY-NEWS",),
    "museu": ("MUSEU-DIGITAL", "ALBUM-CRYPY-ARVORE-DA-VIDA"),
    "market": ("ART-FIGURE-MARKETPLACE",), "games": ("CRYPY-GAMES-ARCADE",),
    "social": ("CRYPY-SOCIAL",), "baby": ("BABY-IA", "CRYPY-13-CHATBOOTS"),
    "whitepaper": ("WHITEPAPER", "CRYPY-COIN"), "contato": ("CONTATO",),
}
BLUE = {"Quantum": ("CRYPY-QUANTUN", "CRYPY-QUANTUM"), "Bee": ("CRYPY-BEE", "BEE-GRUPOS")}
RED = ()  # Apenas redes, configurações e 9 INDEX no vermelho.
# Do not promote server surfaces, fixtures, asset copies or the SSD into public navigation.
IGNORED = re.compile(r"(?:^|/|[-_. ])(?:ssd|secret|segredo|private|privado|backup|archive|"
                     r"test|tests|teste|testes|dev|demo|rascunho|mock|fixture|"
                     r"server|bridge|sync|sincronizacao|matriz)(?:$|/|[-_. ])", re.I)
INTERNAL = {"assets", "node_modules", "vendor", "database", "docs", "src", "dist", "build"}
RED_SHORTCUTS = set()  # Notícias e BABY permanecem nas categorias oficiais.
BABY_LINKS = {
    "web3.1/CRYPY-13-CHATBOOTS/baby-ia-agente.html": "BABY IA AGENTE",
    "web3.1/CRYPY-13-CHATBOOTS/chat-baby-muse.html": "BABY CHAT",
}
ALBUM_SENTINELA = re.compile(r"^web3\.1/ALBUM-CRYPY-ARVORE-DA-VIDA/(?:.*/)?13[-_ ]ia[-_ ]sentinela\.html?$", re.I)
MUSE_LABEL = re.compile(r"\bmuse(?:chat)?\b", re.I)

def public_label(text):
    text = re.sub(r"\b(?:chat[ -]+baby[ -]+muse|(?:baby[ -]+)?(?:chat[ -]+muse|muse[ -]*chat|baby[ -]+muse))\b", "BABY CHAT", text, flags=re.I)
    return MUSE_LABEL.sub("BABY", text)

def hidden_rgb(value):
    normalized = "".join(c for c in unicodedata.normalize("NFKD", unquote(str(value)).casefold()) if not unicodedata.combining(c))
    return bool(re.search(r"(?:memory|momory)[\s_.-]*boost|relogio[\s_.-]*mundial|plu(?:guin|gin)s?(?:[\s_.-]*(?:plu(?:guin|gin)s?|tuto(?:rial)?))?", normalized))

def safe(path):
    return (not hidden_rgb(path) and path.suffix.lower() in (".html", ".htm") and
            all(part not in (".", "..") and not part.startswith((".", "_")) and
                part.casefold() not in INTERNAL for part in path.parts) and
            not IGNORED.search(path.as_posix()) and not re.search(r"[\x00-\x1f%?#\\]", str(path)))

class Labels(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.section = None
        self.href = None
        self.name = []
        self.labels = {}
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "section":
            self.section = attrs.get("id")
        if tag == "a" and self.section in GREEN:
            u = urlsplit(attrs.get("href", ""))
            if u.path and not (u.netloc or u.scheme or u.query or u.fragment or u.path.startswith("/")):
                self.href = "web3.1/" + unquote(u.path)
                self.name = []

    def handle_data(self, data):
        if self.href:
            self.name.append(data)

    def handle_endtag(self, tag):
        if tag == "section":
            self.section = None
        if tag == "a" and self.href:
            self.labels[self.href] = "".join(self.name).strip()
            self.href = None

def catalog(root, source):
    labels = Labels((root / "web3.1/MENU-HTML.html").read_text()).labels
    # Match the existing blue destinations, including root-level compatibility links.
    block = source.split("const blueFolders = [", 1)[1].split("function addBlueBranches", 1)[0]
    old_blue = dict(re.findall(r'"([^"\n]+)",\s*"([^"\n]+\.html?)"', block, re.I))
    priority = {route: i for i, route in enumerate(dict.fromkeys([*BABY_LINKS, *sorted(RED_SHORTCUTS), *old_blue.values(), *labels]))}
    routes = defaultdict(list)
    groups = {d: ("green", k, len(v) > 1) for k, v in GREEN.items() for d in v}
    groups.update({d: ("blue", k, True) for k, v in BLUE.items() for d in v})
    groups.update({d: ("red", "more", True) for d in RED})
    old = set(old_blue.values())

    for top, (kind, group, show_top) in groups.items():
        base = root / "web3.1" / top
        if not base.is_dir():
            continue
        for file in base.rglob("*"):
            if file.is_symlink() or not file.is_file():
                continue
            p = file.relative_to(root)
            if not safe(p) or not file.stat().st_size:
                continue
            route = p.as_posix()
            if ALBUM_SENTINELA.fullmatch(route):
                continue
            rel = p.parts[2:]
            folders = list(rel[:-1])
            if (show_top and kind != "blue") or (kind == "blue" and top == "BEE-GRUPOS"):
                folders.insert(0, top)
            routes[p.as_posix()].append((kind, group, folders))
    # Arquivos HTML do nível web3.1 também pertencem a QUANTUM ou BEE.
    for file in (root / "web3.1").iterdir():
        if not file.is_file() or not safe(file.relative_to(root)) or not file.stat().st_size:
            continue
        title = file.name.upper()
        if re.search(r"QUANTUM|COLISOR|BINARIE|PROCESSOR", title):
            kind = "Quantum"
        elif re.search(r"BEE|^GRUPO\d|HOLOGRAMA|^NANO|LEGIONS|CONCENTRADOS", title):
            kind = "Bee"
        else:
            continue
        routes[file.relative_to(root).as_posix()].append(("blue", kind, []))
    for route in old:
        p = Path(route)
        if safe(p) and (root / p).is_file() and (root / p).stat().st_size and route not in routes:
            routes[route].append(("blue", "Bee", []))
    for route in RED_SHORTCUTS:
        if (root / route).is_file():
            routes.setdefault(route, [])

    seen = set()
    kept = set()
    items = {k: defaultdict(list) for k in ("green", "blue", "red")}
    def order(route):
        return (priority.get(route, 99999), route.casefold(), route)
    for route in sorted(routes, key=order):
        if hidden_rgb(route) or hidden_rgb(labels.get(route, '')):
            continue
        with (root / route).open("rb") as file:
            digest = file_digest(file, "sha256").digest()
        if digest in seen:
            continue
        seen.add(digest)
        kept.add(route)
        if route in RED_SHORTCUTS or route in old:
            continue
        for kind, group, folders in routes[route]:
            if kind == "green" and group == "baby":
                if route in BABY_LINKS:
                    items[kind][group].append([[], BABY_LINKS[route], route])
                continue
            title = public_label(labels.get(route) or Path(route).stem.replace("-", " ").replace("_", " "))
            if title.casefold() == "página principal":
                title = "Página principal · " + Path(route).stem.replace("-", " ")
            items[kind][group].append([[public_label(folder) for folder in folders], title, route])
    assert [r[2] for r in items["green"]["baby"]] == list(BABY_LINKS), "Destinos oficiais BABY ausentes"
    return {"items": items, "existingBlue": sorted(kept & old),
            "routes": sorted(kept), "socialLive": "web3.1/BABY-IA/BABY LIVE.html" in kept}

def once(source, old, new):
    if source.count(old) != 1:
        raise SystemExit("Ponto de integração RGB mudou: " + old[:90])
    return source.replace(old, new, 1)

def update_directory(root, sections):
    html = root / "web3.1/MENU-HTML.html"
    source = html.read_text()
    for key, rows in sections.items():
        tree = {"children": {}, "links": []}
        for folders, title, route in rows:
            level = tree
            for name in folders:
                level = level["children"].setdefault(name, {"children": {}, "links": []})
            rel = route.removeprefix("web3.1/")
            level["links"].append((title, rel))
        def render(node):
            branches = ['<li><details><summary>' + escape(name.replace("-", " ")) +
                        '</summary>' + render(child) + '</details></li>'
                        for name, child in node["children"].items()]
            pages = ['<li><a href="' + quote(route, safe="/") + '">' + escape(title) + '</a></li>'
                     for title, route in node["links"]]
            return '<ul class="files">' + "".join(pages + branches) + '</ul>'
        pattern = r'(<section id="' + re.escape(key) + r'"[^>]*><h2>.*?</h2>).*?(</section>)'
        def replace_section(match):
            count = len(rows)
            header = re.sub(r'data-count="\d+"', 'data-count="' + str(count) + '"', match[1])
            header = re.sub(r'<small>\(\d+\)</small>', '<small>(' + str(count) + ')</small>', header)
            return header + render(tree) + match[2]
        source, count = re.subn(pattern, replace_section, source, flags=re.S)
        if count != 1:
            raise SystemExit("Seção do catálogo mudou: " + key)
    html.write_text(source)

def dress_rgb(src, newline):
    """Style the existing RGB menus without editing their catalogs or routes."""
    src = once(src, "  greenHeader.append(tree);", """  const greenDock=document.createElement('details');
  greenDock.id='green-menu-dock';
  const greenToggle=document.createElement('summary');
  greenToggle.textContent='MENU G';
  greenToggle.setAttribute('aria-controls',tree.id);
  greenDock.append(greenToggle,tree);
  greenHeader.append(greenDock);
  greenDock.addEventListener('toggle',()=>{
    if(!greenDock.open)for(const branch of tree.querySelectorAll('details[open]'))branch.open=false;
  });
  greenDock.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.defaultPrevented&&greenDock.open){
      e.preventDefault();greenDock.open=false;greenToggle.focus({preventScroll:true});
    }
  });""".replace("\n",newline))
    css = """<style id="crypy-rgb-gamer">
:root{--rgb-hud-font:system-ui,sans-serif}
#green-menu-header{--hud:#8ffc76;--hud-line:#336c31;--hud-fill:#112418;
  background:linear-gradient(155deg,#102317 0%,#08100f 55%,#111b16 100%);border-bottom:1px solid var(--hud-line)}
body>.layout>aside:not(.mirror-right){--hud:#ff858d;--hud-line:#793c49;--hud-fill:#2b141d}
body>.layout>aside.mirror-right{--hud:#86ccff;--hud-line:#305e8c;--hud-fill:#112840}
#green-menu-dock{text-align:center}
#green-menu-header #green-menu-dock>summary{display:inline-flex;align-items:center;gap:12px;margin:5px auto 0;
  min-height:32px;padding:3px 14px;box-sizing:border-box;cursor:pointer;list-style:none;
  color:var(--hud);font:800 12px/1.2 var(--rgb-hud-font);letter-spacing:.13em;
  border:1px solid var(--hud-line);border-left:3px solid var(--hud);border-radius:2px 9px 2px 9px;background:var(--hud-fill)}
#green-menu-dock>summary::-webkit-details-marker{display:none}
#green-menu-dock>summary::after{content:'+';font-size:15px}
#green-menu-dock[open]>summary::after{content:'−'}
#green-menu-header #green-menu-dock:not([open]) #green-folder-tree{display:none}
#green-menu-header #green-folder-tree :is(summary,button),
body>.layout>aside :is(.box-head,.box-body button,details>summary,.blue-tree button,.mobile-menu-toggle){
  box-sizing:border-box;border:1px solid var(--hud-line)!important;border-left:3px solid var(--hud)!important;
  border-radius:2px 8px 2px 8px!important;
  background:linear-gradient(115deg,var(--hud-fill),#0a1016 83%)!important;
  color:#eef4f7!important;font-family:var(--rgb-hud-font);
}
body>.layout>aside>.box{background:#0a1016!important;border-color:var(--hud-line)!important;border-radius:5px}
body>.layout>aside .box-body{background:#0a1016!important}
body>.layout>aside .box-head :is(h3,span){color:var(--hud)!important}
#green-menu-header #green-folder-tree :is(summary,button):hover,
body>.layout>aside :is(.box-head,.box-body button,details>summary,.blue-tree button,.mobile-menu-toggle):hover{
  border-color:var(--hud)!important;color:#fff!important;
}
#green-menu-header #green-folder-tree button.on,body>.layout>aside :is(.box-body button,.blue-tree button).on{
  border-color:var(--hud)!important;color:#fff!important;
  box-shadow:inset 0 -2px var(--hud);
}
#green-menu-header :is(summary,button):focus-visible,
body>.layout>aside :is(summary,button,[role=button]):focus-visible{outline:2px solid var(--hud);outline-offset:2px}
@media(pointer:coarse){#green-menu-header #green-menu-dock>summary{min-height:40px}}
</style>"""
    marker = '<header id="green-menu-header">'
    return once(src, marker, css.replace("\n",newline)+newline+marker)


def prepare(root, home):
    with home.open(encoding="utf-8", newline="") as f:
        source = f.read()
    if '\r\n' in source:
        # Match anchors without rewriting unrelated source bytes.
        newline = '\r\n'
    else:
        newline = '\n'
    data = catalog(root, source)
    manifest = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    helper = (Path(__file__).parent / "rgb-tree-runtime.js").read_text()
    src = once(source, "const greenHeader=document.getElementById('green-menu-header');",
               "const rgbCatalogue=" + manifest + ";" + newline + helper.replace("\n", newline) +
               "const greenHeader=document.getElementById('green-menu-header');")
    begin = src.index("  const catalogueURL=new URL('web3.1/MENU-HTML.html'")
    end = src.index("  function followGreen(route)", begin)
    src = src[:begin] + src[end:]
    begin = src.index("    let loaded=false,loading=false;", src.index("homeFolderIds.forEach"))
    end = begin + re.search(r"  \}\);\r?\n\}\r?\nconst nav=document", src[begin:]).start()
    src = src[:begin] + """    branch.addEventListener('toggle',()=>{
      if(!branch.open || links.dataset.loaded)return;
      links.dataset.loaded='1';
      const rows=rgbCatalogue.items.green[folder]||[];
      if(rows.length){
        status.remove();
        renderRgbTree(rows,links,action,'green');
      }else if(folder==='social' && rgbCatalogue.socialLive){
        status.textContent='Os outros apps ainda não têm páginas públicas na Colmeia.';
        links.append(action('Abrir atalhos do Social','panel:social'));
      }else{
        status.textContent='Ainda não há páginas públicas nesta pasta.';
      }
    });
""".replace("\n",newline) + src[end:]
    src, count = re.subn(r"    view\.scrollIntoView\(\{block:'start',behavior:'instant'\}\);(?=\r?\n  \}\r?\n  function action)",
                        "    if(!route.startsWith('panel:'))view.scrollIntoView({block:'start',behavior:'instant'});", src)
    if count != 1:
        raise SystemExit("Seleção do menu verde mudou.")
    a = src.index("const social=[[")
    b = a + re.search(r"\{\r?\n  const themeBox=", src[a:]).start()
    src = src[:a] + """const se=document.getElementById('social');
se.closest('.box').querySelector('h3').textContent='social';
if(rgbCatalogue.socialLive)renderRgbTree([[['Canais ao vivo'],'BABY LIVE','web3.1/BABY-IA/BABY LIVE.html']],se,rgbSideButton,'red');
else se.textContent='Ainda não há páginas públicas nesta pasta.';
""".replace("\n",newline) + src[b:]
    anchor = "addBlueBranches(blueFolders,blueTree,0);"
    src = once(src, anchor, """filterBlueRoutes(blueFolders);
const blueSettings=collectBlueSettings(blueFolders);
addBlueBranches(blueFolders,blueTree,0);
mountRgbAdditional(blueTree,nav,blueSettings);""".replace("\n",newline))
    src = once(src, "crypy-temas.js?v=configuracao-rgb-1",
               "crypy-temas.js?v=arvores-rgb-20261217-baby")
    src = dress_rgb(src, newline)
    home.write_bytes(src.encode("utf-8"))
    # Atualiza menus usando somente HTMLs incluídos no Pages; impede links 404.
    sections = {key: data["items"]["green"].get(key, []) for key in GREEN}
    for name, key in (("Quantum", "quantum"), ("Bee", "bee")):
        rows = list(data["items"]["blue"].get(name, []))
        recorded = {route for _, _, route in rows}
        for route in data["existingBlue"]:
            if not route.startswith("web3.1/") or route in recorded:
                continue
            path = Path(route)
            parts = path.parts
            quantum = parts[1] == "CRYPY-QUANTUN" or "QUANTUM" in path.name.upper() or "COLISOR" in path.name.upper()
            bee = parts[1] in ("CRYPY-BEE", "BEE-GRUPOS") or "BEE" in path.name.upper()
            if (name == "Quantum" and quantum) or (name == "Bee" and bee and not quantum):
                rows.append((list(parts[1:-1]), path.stem.replace("-", " ").replace("_", " "), route))
                recorded.add(route)
        sections[key] = rows
    update_directory(root, sections)
    print("Rotas RGB únicas:", len(data["routes"]))

def verify(site):
    source = (site / "index.html").read_text()
    data = json.JSONDecoder().raw_decode(source.split("const rgbCatalogue=", 1)[1])[0]
    if data["items"]["green"]["baby"] != [[[], label, route] for route, label in BABY_LINKS.items()]:
        raise SystemExit("O menu BABY I.A. deve ter somente os dois atalhos oficiais.")
    if any(ALBUM_SENTINELA.fullmatch(route) for route in data["routes"]):
        raise SystemExit("Atalho 13 IA SENTINELA não deve aparecer no Álbum.")
    if any(hidden_rgb(route) for route in data["routes"]):
        raise SystemExit("Rota oculta reapareceu no menu RGB.")
    missing = [route for route in data["routes"] if not (site / route).is_file() or not (site / route).stat().st_size]
    if missing:
        raise SystemExit("Destinos RGB ausentes no Pages: " + ", ".join(missing))
    print("Rotas RGB conferidas no artefato:", len(data["routes"]))

mode, directory = sys.argv[1:]
root = Path(directory)
if mode == "prepare":
    prepare(root, root / "index.html")
elif mode == "verify":
    verify(root)
else:
    raise SystemExit("Modo inválido")
