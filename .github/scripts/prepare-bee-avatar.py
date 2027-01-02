#!/usr/bin/env python3
"""Mirror the approved Bee pet animation in the existing NANOBEE avatar only.

The original repository HTML and embedded official image remain unchanged.
The build transforms exactly one avatar node in the public artifact and
verifies both copied assets and preservation of all unrelated output bytes.
"""
import hashlib
from pathlib import Path
import sys

REL = Path("web3.1/NANOBEE")
FILES = {
    "bee-avatar-neutral.webp": "d04a1ddb11793472b0ea118a6e6a1b3e7e0b0971008066b87355eec6dbee6068",
    "bee-avatar-idle.webp": "67247588d269d7798a3c8db4360f949442c5ff3e605a71b3734774ad8bd9486f",
}
ORIGINAL = b'M("img",{src:BEE_AVATAR_OFICIAL,alt:"NANO BEE \xe2\x80\x94 avatar oficial aprovado pelo Sensei",className:"block h-auto w-full object-cover",style:{transform:"scale(0.9)"}})'
MIRROR = b'K("picture",{className:"block",children:[M("source",{media:"(prefers-reduced-motion: no-preference)",type:"image/webp",srcSet:"./bee-avatar-idle.webp"}),M("img",{src:"./bee-avatar-neutral.webp",alt:"NANO BEE \xe2\x80\x94 avatar oficial aprovado pelo Sensei",width:192,height:208,loading:"lazy",decoding:"async",style:{display:"block",width:"min(100%,384px)",height:"auto",margin:"0 auto",objectFit:"contain"},onError:e=>{const img=e.currentTarget;if(img.dataset.beeOriginalFallback==="1")return;img.dataset.beeOriginalFallback="1";const source=img.parentElement.querySelector("source");if(source)source.srcset="";img.src=BEE_AVATAR_OFICIAL;}})]})'


def verify_assets(dest: Path) -> None:
    for name, digest in FILES.items():
        data = (dest / name).read_bytes()
        if not (data[:4] == b"RIFF" and data[8:12] == b"WEBP"):
            raise ValueError(f"Not a WebP asset: {name}")
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f"Unexpected Bee sprite bytes: {name}")


def transform(data: bytes) -> bytes:
    if data.count(b'var BEE_AVATAR_OFICIAL="data:image/webp;base64,') != 1:
        raise ValueError("Original official Bee avatar must stay present")
    if data.count(ORIGINAL) == 1 and data.count(MIRROR) == 0:
        result = data.replace(ORIGINAL, MIRROR, 1)
        if result.replace(MIRROR, ORIGINAL, 1) != data:
            raise ValueError("Non-avatar changes detected")
        return result
    if data.count(ORIGINAL) == 0 and data.count(MIRROR) == 1:
        return data  # idempotent rerun
    raise ValueError("Expected one unique official avatar node; refusing broad replacement")


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: prepare-bee-avatar.py <published-directory>")
    dest = Path(sys.argv[1]) / REL
    verify_assets(dest)
    page = dest / "NANOBEE.html"
    original = page.read_bytes()
    patched = transform(original)
    if patched != original:
        page.write_bytes(patched)
    if transform(page.read_bytes()) != patched:
        raise ValueError("Bee avatar verification failed")
    print("NANOBEE: approved 6-frame Bee idle loop, neutral reduced-motion image, lazy loading and original fallback verified.")


if __name__ == "__main__":
    main()
