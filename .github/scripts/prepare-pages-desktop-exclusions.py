#!/usr/bin/env python3
"""Exclude only the eight verified desktop PE files from a *built* Pages tree.

No source path is changed. Fail closed if bytes, links, or scope change.
"""
import argparse
import hashlib
import json
from pathlib import Path
from urllib.parse import quote

PREFIX = "web3.1/CRYPY-13-CHATBOOTS/Windows Photo Viewer/"
EXPECTED = {
    "ImagingDevices.exe": "3b08281fa642225f812960aa29a2a3d9a7b0156e454a8efc1fa9b6f6cd7dd46e",
    "PhotoBase.dll": "6c385e16f5aff3f9b30f2b0e96c39a85bb084fcd2e9046210e83111ee2e0ef66",
    "ImagingEngine.dll": "1160360f25d5d1e263c7eadf03240b251b1dcb4263cb2afcf431619a08346d0e",
    "PhotoAcq.dll": "87217b2c0d1c52e7eff0d7b3ec71c8f3c6db0e8000c9c0abba83a93f5ba61405",
    "PhotoViewer.dll": "fa046bd6ace96bf5a780e172d79ab4cb2e698decda17fa9cbc127a467f40f4e7",
    "pt-BR/PhotoAcq.dll.mui": "c88a57b85c51b5465eac9087cd51c4940e973228ab4d541266e9893373032853",
    "pt-BR/ImagingDevices.exe.mui": "e44823b592687e67e40f7ff41b75f3b5c2a5c7fd16ee666cd8f91e1b42576c55",
    "pt-BR/PhotoViewer.dll.mui": "79ac0cdf1eace97b19bcc1e32d397f7dc6f9b1481d312c225cf8b4eae6fbd5a5",
}
TARGETS = {PREFIX + p: h for p, h in EXPECTED.items()}
LABELS = {"Windows Photo Viewer", "Windows%20Photo%20Viewer", "Windows+Photo+Viewer", "Windows\\u0020Photo\\u0020Viewer"}
for p in TARGETS:
    LABELS.update((p, Path(p).name, quote(p), quote(p, safe="")))
TERMS = sorted({s.lower().encode(enc) for s in LABELS for enc in ("utf-8", "utf-16le", "utf-16be")})
def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()
def snapshot(root):
    result = {}
    for path in sorted(root.rglob("*")):
        if path.is_symlink():
            raise SystemExit("Unexpected symlink in Pages output")
        if path.is_file():
            result[path.relative_to(root).as_posix()] = (path.stat().st_size, digest(path))
    return result
def validate_targets(source, staged, before):
    present = set(before).intersection(TARGETS)
    if present != set(TARGETS):
        raise SystemExit("Desktop allowlist changed or incomplete; review before publishing")
    for rel, sha in TARGETS.items():
        src = source / rel
        dst = staged / rel
        if src.is_symlink() or not src.is_file() or digest(src) != sha or before[rel][1] != sha:
            raise SystemExit("Desktop file changed: " + rel)
        with dst.open("rb") as f:
            if f.read(2) != b"MZ":
                raise SystemExit("Expected desktop PE file: " + rel)
def verify_text_references(staged, before):
    # All final output bytes, including generated HTML/JS/catalogue/manifest routes.
    # Never interpret or execute binaries; do not print private file contents.
    for rel in before:
        if rel in TARGETS:
            continue
        data = (staged / rel).read_bytes().lower()
        if any(ref in data for ref in TERMS):
            raise SystemExit("Reference to desktop file in built resource: " + rel)
def run(source, staged, dry_run=False):
    source = source.resolve()
    staged = staged.resolve()
    if staged.name != "_site" or staged.parent != source or staged == source or not staged.is_dir():
        raise SystemExit("Only the repository's generated _site tree may be changed")
    before = snapshot(staged)
    validate_targets(source, staged, before)
    verify_text_references(staged, before)
    saved = sum(before[p][0] for p in TARGETS)
    total = sum(size for size, _ in before.values())
    if dry_run:
        print(f"DRY_RUN FINAL_SITE_BYTES={total} POSSIBLE_SAVINGS={saved} FILES={len(before)}")
        return
    for rel in TARGETS:
        (staged / rel).unlink()
    after = snapshot(staged)
    expected = {rel: value for rel, value in before.items() if rel not in TARGETS}
    if after != expected:
        raise SystemExit("Output outside desktop allowlist changed")
    for rel, sha in TARGETS.items():
        if digest(source / rel) != sha:
            raise SystemExit("Source file changed unexpectedly")
    print(f"DESKTOP_EXCLUDED_FILES={len(TARGETS)} DESKTOP_EXCLUDED_BYTES={saved}")
    print(f"PRE_EXCLUSION_SITE_BYTES={total} FINAL_SITE_BYTES={sum(size for size, _ in after.values())} FILES={len(after)}")
    # Content proof for every retained path; no file contents exposed.
    manifest = json.dumps(after, sort_keys=True, separators=(",",":")).encode("utf-8")
    print("RETAINED_MANIFEST_SHA256=" + hashlib.sha256(manifest).hexdigest())
if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--source", type=Path, default=Path("."))
    p.add_argument("--staged", type=Path, default=Path("_site"))
    p.add_argument("--dry-run", action="store_true")
    args = p.parse_args()
    run(args.source, args.staged, args.dry_run)
