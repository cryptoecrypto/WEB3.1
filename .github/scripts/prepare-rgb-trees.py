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

def html_background(root, route):
    """Fundo real declarado pelo HTML destino (cor/imagem), sem inventar arte."""
    try:
        text=(root/route).read_bytes()[:400000].decode('utf-8','ignore')
    except OSError:
        return {}
    css='\n'.join(re.findall(r'<style[^>]*>(.*?)</style>',text,re.I|re.S))
    inline=' '.join(re.findall(r"<(?:html|body)\b[^>]*\sstyle=[\"']([^\"']+)",text,re.I))
    blocks=[]
    for selector,body in re.findall(r'([^{}]+)\{([^{}]+)\}',css):
        if any(re.fullmatch(r'(?:html|body|:root|html\s+body)', part.strip(), re.I) for part in selector.split(',')):
            blocks.append(body)
    blocks.append(inline)
    # Resolve page-local CSS custom properties instead of inheriting HOME's
    # variables (e.g. the Museu and CRYPYKUT declare background:var(--ink/--bg)).
    variables = {}
    for body in blocks:
        variables.update(re.findall(r'(--[\w-]+)\s*:\s*([^;{}]+)', body))
    def resolve(value):
        for _ in range(4):
            resolved = re.sub(r'var\(\s*(--[\w-]+)\s*(?:,\s*([^()]+))?\)',
                              lambda m: variables.get(m.group(1), m.group(2) or m.group(0)).strip(), value)
            if resolved == value:
                break
            value = resolved
        return value
    color=image=''
    for body in reversed(blocks):
        if not color:
            m=re.search(r'background-color\s*:\s*([^;!]+)',body,re.I)
            if m: color=resolve(m.group(1).strip())
        if not image:
            m=re.search(r'background(?:-image)?\s*:\s*([^;]+)',body,re.I)
            if m:
                value=resolve(m.group(1).strip())
                url=re.search(r"url\(\s*[\"']?([^\"')]+)",value,re.I)
                if url and not url.group(1).startswith(('data:','http:','https:','//')):
                    asset=(Path(route).parent/url.group(1).split('?')[0].split('#')[0]).as_posix()
                    # Normaliza ../ sem sair da raiz servida.
                    parts=[]
                    for part in asset.split('/'):
                        if part=='..':
                            if parts:parts.pop()
                        elif part not in ('','.'):parts.append(part)
                    asset='/'.join(parts)
                    if not (root/asset).is_symlink() and (root/asset).is_file() and (root/asset).stat().st_size<2_000_000 and Path(asset).suffix.lower() in ('.png','.jpg','.jpeg','.webp','.avif','.gif','.svg'):
                        image='url("'+quote(asset,safe="/")+'")'
                if not color:
                    cm=re.search(r'(#[0-9a-f]{3,8}\b|rgba?\([^)]+\)|hsla?\([^)]+\))',value,re.I)
                    if cm:color=cm.group(1)
                if 'gradient(' in value and 'url(' not in value.lower() and len(value)<500:
                    image=value.removesuffix('!important').strip()
        if color and image:break
    if not color:
        m=re.search(r"<meta[^>]+name=[\"']theme-color[\"'][^>]+content=[\"']([^\"']+)",text,re.I)
        if m:color=m.group(1).strip()
    return {k:v for k,v in (('c',color),('i',image)) if v and len(v)<600 and 'expression(' not in v.lower() and 'var(' not in v.lower()}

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
        # Mesmo HTML em pastas diferentes continua em cada pasta do menu;
        # deduplicar só a lista de rotas servidas, nunca apagar a pasta da tela.
        seen.add(digest)
        kept.add(route)
        if route in RED_SHORTCUTS or route in old:
            continue
        for kind, group, folders in routes[route]:
            if kind == "green" and group == "baby":
                if route in BABY_LINKS:
                    items[kind][group].append([[], BABY_LINKS[route], route, html_background(root, route)])
                continue
            title = public_label(labels.get(route) or Path(route).stem.replace("-", " ").replace("_", " "))
            if title.casefold() == "página principal":
                title = "Página principal · " + Path(route).stem.replace("-", " ")
            items[kind][group].append([[public_label(folder) for folder in folders], title, route, html_background(root, route)])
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
        for folders, title, route, *_bg in rows:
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

SOCIAL_JSON = Path("web3.1/SOCIAL/crypy-social-catalog.json")
SOCIAL_LABELS = ("CRYPYKUT", "CRYPY-LAND", "CRYPY-SHOTS", "CRYPY-CONECT",
                 "BABY LIVE", "BLOCKLAND-BANK", "CRYPY QUEEN", "CRYPY-BEE-ADVENTURE", "NANOBEE")

def social_content(root):
    doc = json.loads((root / SOCIAL_JSON).read_text(encoding="utf-8"))
    groups = doc["groups"]
    if doc.get("version") != 2 or tuple(g["label"] for g in groups) != SOCIAL_LABELS:
        raise SystemExit("O menu SOCIAL deve conter as nove pastas oficiais.")
    routes = set()
    def render(node):
        label = node["label"]
        if not label or label != label.upper():
            raise SystemExit("Rótulo SOCIAL deve estar em caixa alta.")
        if "route" in node:
            route = node["route"]
            p = Path(route)
            if (not route.startswith("web3.1/") or not safe(p) or not (root / p).is_file()
                    or route in routes or re.search(r"c[oó]nect|blockland", route, re.I)):
                raise SystemExit("Rota SOCIAL indisponível, duplicada ou restrita: " + route)
            routes.add(route)
            return ("<button type=\"button\" data-src=\"" + escape(route, quote=True) +
                    "\" data-social-route>" + escape(label) + "</button>")
        note = node["note"]
        cards = node.get("editorial", [])
        if label in (*SOCIAL_LABELS, "CRYPY-LEGENDS") and len(cards) != 3:
            raise SystemExit("Conteúdo editorial incompleto para " + label)
        editorial = "".join(
            '<p><strong>' + escape(card["title"]) + '</strong><br>' +
            escape(card["body"]) + '</p>' for card in cards
        )
        if editorial and label == "CRYPY-CONECT":
            editorial = ('<section data-social-editorial aria-label="Observação pública">'
                         '<h4>OBSERVAÇÃO PÚBLICA</h4>' + editorial + '</section>')
        elif editorial:
            editorial = ('<details class="rgb-content-tree" data-social-editorial>'
                         '<summary>GUIA E DESAFIOS</summary>'
                         '<div class="rgb-social-branch">' + editorial + '</div></details>')
        return ("<details class=\"rgb-content-tree\" data-social-folder><summary>" + escape(label) +
                "</summary><div class=\"rgb-social-branch\">" +
                ("<p class=\"rgb-social-status\">" + escape(note) + "</p>" if note else "") +
                "".join(map(render, node["items"])) + editorial + "</div></details>")
    for restricted in (3, 5):
        if groups[restricted]["items"]:
            raise SystemExit("Área restrita não pode ter atalho público.")
    return "".join(map(render, groups)), routes

def collapse_rgb_defaults(src, newline):
    src = once(src, "  greenHeader.append(tree);", ("""  const greenDock=document.createElement('details');
  greenDock.id='green-menu-dock';
  const greenToggle=document.createElement('summary');
  greenToggle.textContent='MENU G';
  greenToggle.setAttribute('aria-label','Menu verde');
  greenDock.append(greenToggle,tree);
  greenHeader.append(greenDock);
  greenDock.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&greenDock.open&&!tree.querySelector('details[open]')){
      e.preventDefault();greenDock.open=false;greenToggle.focus();
    }
  },true);
  const greenDockStyle=document.createElement('style');
  greenDockStyle.textContent=`
    #green-menu-dock{text-align:center}
    #green-menu-dock>summary{display:inline-flex;align-items:center;gap:10px;min-height:36px;padding:4px 14px;color:#b4ffad;background:#0b180b;border:1px solid #36a02b;border-radius:10px;cursor:pointer;font-weight:700}
    #green-menu-dock>summary::-webkit-details-marker{display:none}
    #green-menu-dock>summary::after{content:'+'}
    #green-menu-dock[open]>summary::after{content:'−'}
    #green-menu-dock:not([open]) #green-folder-tree{display:none}
    #green-menu-dock>summary:focus-visible{outline:2px solid #84ff75;outline-offset:2px}
    @media(pointer:coarse){#green-menu-dock>summary{min-height:44px}}
    /* A consistent HUD edge in each lane, without changing its colors or routes. */
    #green-menu-dock>summary,.layout>aside>.mobile-menu-toggle{
      letter-spacing:.04em;border-radius:10px;
      box-shadow:inset 0 1px 0 rgb(255 255 255 / .18),0 3px 10px rgb(0 0 0 / .45);
    }
    .layout>aside>.mobile-menu-toggle{font-weight:750}
    #green-menu-dock #green-folder-tree>details>summary{align-items:center;line-height:1.25}
    #green-menu-dock #green-folder-tree .green-folder-branch{
      grid-template-columns:minmax(0,1fr);border-radius:10px;
      box-shadow:0 8px 22px rgb(0 0 0 / .55);
    }
    #green-menu-dock #green-folder-tree .green-folder-branch :is(button,summary,a){
      min-inline-size:0;max-inline-size:100%;box-sizing:border-box;
      white-space:normal;overflow-wrap:anywhere;line-height:1.3;
    }
    @media(max-width:900px),(pointer:coarse) and (max-width:1100px){
      #green-menu-dock{--rgb-rail-gap:clamp(39px,10vw,48px)}
      #green-menu-dock[open] #green-folder-tree{
        box-sizing:border-box;display:grid;align-items:stretch;
        grid-template-columns:repeat(auto-fit,minmax(min(100%,105px),1fr));
        inline-size:100%;padding-inline:var(--rgb-rail-gap);gap:5px;
      }
      #green-menu-dock #green-folder-tree>details>summary{
        box-sizing:border-box;block-size:100%;min-block-size:44px;min-inline-size:0;
        padding:6px 7px;white-space:normal;overflow-wrap:anywhere;
        word-break:normal;font-size:11px;
      }
      #green-menu-dock #green-folder-tree>details>summary::after{flex:0 0 auto}
      #green-menu-dock #green-folder-tree .green-folder-branch{
        box-sizing:border-box;width:min(440px,calc(100vw - 2 * var(--rgb-rail-gap)));
        max-height:min(52dvh,max(72px,calc(100dvh - var(--green-menu-offset) - 8px)));
        overscroll-behavior:contain;
      }
    }
  `;
  document.head.append(greenDockStyle);
""").rstrip().replace("\n",newline))
    src = once(src, "    openInside(route);", ("""    greenDock.open=false;
    greenToggle.focus({preventScroll:true});
    syncGreenHeight();
    openInside(route);""").replace("\n",newline))
    src = once(src, ("    if(!panel) return;\n    panel.classList.add('mobile-collapsed');").replace("\n",newline), ("""    if(!panel) return;
    panel.querySelectorAll('.box.open').forEach(box=>box.classList.remove('open'));
    panel.querySelectorAll('details[open]').forEach(branch=>branch.open=false);
    panel.classList.add('mobile-collapsed');""").replace("\n",newline))
    return src

def prepare(root, home):
    with home.open(encoding="utf-8", newline="") as f:
        source = f.read()
    if '\r\n' in source:
        # Match anchors without rewriting unrelated source bytes.
        newline = '\r\n'
    else:
        newline = '\n'
    data = catalog(root, source)
    # Use the actual representative page for each official menu; empty metadata
    # is not a background. SOCIAL uses only its already-validated public routes.
    social_html, social_routes = social_content(root)
    green_backgrounds = {}
    for key in GREEN:
        rows = data["items"]["green"].get(key, [])
        green_backgrounds[key] = next((row[3] for row in rows if len(row) > 3 and row[3]), {})
    if not green_backgrounds["social"]:
        for route in sorted(social_routes, key=lambda route: ("CRYPYKUT" not in route, route)):
            bg = html_background(root, route)
            if bg:
                green_backgrounds["social"] = bg
                break
    data["greenBackgrounds"] = green_backgrounds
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
    src = src[:a] + ("""const se=document.getElementById('social');
se.closest('.box').classList.remove('open');
se.closest('.box').querySelector('h3').textContent='SOCIAL';
se.innerHTML=SOCIAL_HTML;
for (const button of se.querySelectorAll('[data-social-route]')) {
  button.addEventListener('click',()=>openInside(button.dataset.src));
}
""".replace("SOCIAL_HTML", json.dumps(social_html, ensure_ascii=True).replace("<", r"\u003c"))).replace("\n",newline) + src[b:]
    anchor = "addBlueBranches(blueFolders,blueTree,0);"
    src = once(src, anchor, """filterBlueRoutes(blueFolders);
addBlueBranches(blueFolders,blueTree,0);
mountRgbAdditional(blueTree,nav);""".replace("\n",newline))
    src = once(src, "crypy-temas.js?v=configuracao-rgb-1",
               "crypy-temas.js?v=menu-palavras-20261221-2")
    src = collapse_rgb_defaults(src, newline)
    home.write_bytes(src.encode("utf-8"))
    # Atualiza menus usando somente HTMLs incluídos no Pages; impede links 404.
    sections = {key: data["items"]["green"].get(key, []) for key in GREEN}
    for name, key in (("Quantum", "quantum"), ("Bee", "bee")):
        rows = list(data["items"]["blue"].get(name, []))
        recorded = {row[2] for row in rows}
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
    if [row[:3] for row in data["items"]["green"]["baby"]] != [[[], label, route] for route, label in BABY_LINKS.items()]:
        raise SystemExit("O menu BABY I.A. deve ter somente os dois atalhos oficiais.")
    if set(data.get("greenBackgrounds", {})) != set(GREEN):
        raise SystemExit("Mapa de fundos dos 13 menus incompleto.")
    backgrounds = list(data["greenBackgrounds"].values())
    backgrounds += [row[3] for groups in data["items"].values()
                    for rows in groups.values() for row in rows if len(row) > 3]
    for bg in backgrounds:
        for asset in re.findall(r'url\("([^"]+)"\)', bg.get("i", "")):
            if not (site / unquote(asset)).is_file():
                raise SystemExit("Imagem de fundo RGB ausente no Pages: " + asset)
    if any(ALBUM_SENTINELA.fullmatch(route) for route in data["routes"]):
        raise SystemExit("Atalho 13 IA SENTINELA não deve aparecer no Álbum.")
    if any(hidden_rgb(route) for route in data["routes"]):
        raise SystemExit("Rota oculta reapareceu no menu RGB.")
    missing = [route for route in data["routes"] if not (site / route).is_file() or not (site / route).stat().st_size]
    if missing:
        raise SystemExit("Destinos RGB ausentes no Pages: " + ", ".join(missing))
    _, social_routes = social_content(site)
    print("Rotas RGB conferidas no artefato:", len(data["routes"]), "mais atalhos de SOCIAL:", len(social_routes))

mode, directory = sys.argv[1:]
root = Path(directory)
if mode == "prepare":
    prepare(root, root / "index.html")
elif mode == "verify":
    verify(root)
else:
    raise SystemExit("Modo inválido")
