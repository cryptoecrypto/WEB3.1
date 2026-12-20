"""Attach a common navigation portal at build time; do not rewrite sealed sources."""
from pathlib import Path
import os, sys
ROOT=Path(sys.argv[1] if len(sys.argv)>1 else ".").resolve()
BASE=Path("web3.1/CRYPY-QUANTUN")
pages=[BASE/p for p in (
    "CRYPY-QUANTUM.html","colisor-quantum.html","binarie-colisor.html",
    "painel-rgb-quantum.html","rgb-quantum.htm","sinergia-quantum.html")]
pages += [Path("web3.1")/p for p in ("QUANTUM-COLIDER.html","colisor-quantum.html","PROCESSOR-QUANTUM.html")]
for rel in pages:
    path=ROOT/rel
    if not path.is_file(): raise SystemExit(f"Missing collider: {rel}")
    data=path.read_bytes()
    if b'data-crypy-fusion-bridge' in data: continue
    src=os.path.relpath(ROOT/BASE/"FUSAO-PORTAL.js",path.parent)
    tag=f'<script type="module" data-crypy-fusion-bridge src="{src}"></script>\n'.encode()
    pos=data.lower().rfind(b"</body>")
    if pos<0: raise SystemExit(f"Missing body end: {rel}")
    path.write_bytes(data[:pos]+tag+data[pos:])
    print(f"Fusion link: {rel}")
