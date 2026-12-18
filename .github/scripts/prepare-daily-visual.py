"""Enable the daily visual engine on the reviewed public Pages routes only."""
import re
import sys
from pathlib import Path

ROUTES = (
    "home.html", "index2.html",
    "web3.1/CRYPY-ACADEMY/academia.html",
    "web3.1/CRYPY-NEWS/portal-crypy-news.html",
    "web3.1/CRYPY-BEE/NANO-BEE.html",
)
SRC = "/web3.1/assets/js/crypy-dynamic-design.js?v=daily-20261218"
MARK = "data-crypy-daily-public"
TAG = f'<script defer src="{SRC}" {MARK}></script>'

def enroll(root):
    asset = root / SRC.split("?", 1)[0].lstrip("/")
    if not asset.is_file():
        raise SystemExit("Motor de tema diário não publicado.")
    for route in ROUTES:
        target = root / route
        with target.open(encoding="utf-8", newline="") as file:
            original = file.read()
        if TAG in original:
            continue
        if re.search(r'<script\b[^>]*\bsrc=["\'][^"\']*crypy-dynamic-design\.js', original, re.I):
            raise SystemExit(f"{route}: já possui motor visual. Revise antes de duplicar.")
        changed, count = re.subn(r"</head\s*>", lambda match: TAG + match.group(), original, count=1, flags=re.I)
        if count != 1:
            raise SystemExit(f"{route}: cabeçalho não encontrado.")
        target.write_bytes(changed.encode("utf-8"))

if __name__ == "__main__":
    enroll(Path(sys.argv[1]))
