#!/usr/bin/env python3
"""Importar lote de fotos e vídeos da Árvore da Vida sem duplicar arquivos."""
import argparse
import hashlib
import json
import re
import zipfile
from pathlib import Path

ALBUM = Path("web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA")
SUB = "importados-2026-12-17"

def sha(data):
    return hashlib.sha1(("blob %d\0" % len(data)).encode() + data).hexdigest()

def main():
    p = argparse.ArgumentParser()
    p.add_argument("lote", type=Path)
    p.add_argument("--aplicar", action="store_true")
    args = p.parse_args()
    base = ALBUM
    catalog_path = base / "catalogo-arvore-da-vida.json"
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    present = {
        sha(f.read_bytes())
        for f in base.rglob("*")
        if f.is_file() and f.suffix.lower() in
        (".jpg", ".jpeg", ".png", ".webp", ".jfif", ".gif", ".mp4")
    }
    additions = []
    with zipfile.ZipFile(args.lote) as z:
        batch = json.loads(z.read("CATALOGO-NOVO-ACERVO.json"))
        for media_type in ("images", "videos"):
            for entry in batch[media_type]:
                filename = entry["file"]
                if Path(filename).name != filename:
                    raise ValueError("Unsafe filename")
                path = ALBUM / SUB / filename
                payload = z.read(path.as_posix())
                digest = sha(payload)
                if digest != entry["gitBlobSha"]:
                    raise ValueError("Integrity mismatch: " + filename)
                if digest in present:
                    continue
                if path.exists():
                    raise FileExistsError(str(path))
                additions.append((media_type, entry, payload, path))
                present.add(digest)
        print("New images:", sum(t == "images" for t, _, _, _ in additions))
        print("New videos:", sum(t == "videos" for t, _, _, _ in additions))
        if not args.aplicar:
            print("Dry run; use --aplicar to write files")
            return
        for kind, entry, payload, path in additions:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(payload)
        previous = {i.get("gitBlobSha") for i in catalog["items"]}
        ids = [int(m.group(1)) for i in catalog["items"]
               if (m := re.search(r"arvore-vida-(\d+)$", i.get("id", "")))]
        n = max(ids, default=0) + 1
        for kind, entry, _, _ in additions:
            if kind != "images" or entry["gitBlobSha"] in previous:
                continue
            catalog["items"].append({
                "id": f"arvore-vida-{n:04d}",
                "file": entry["src"],
                "src": entry["src"],
                "format": Path(entry["file"]).suffix.lstrip(".").lower(),
                "status": "catalogado",
                "visualIdentification": "pendente",
                "confidence": 0,
                "duplicateOf": None,
                "gitBlobSha": entry["gitBlobSha"]
            })
            previous.add(entry["gitBlobSha"])
            n += 1
        catalog["totalImages"] = len(catalog["items"])
        catalog["uniqueBinaryFiles"] = len(
            {i.get("gitBlobSha") for i in catalog["items"] if i.get("gitBlobSha")}
        )
        catalog["duplicateEntries"] = catalog["totalImages"] - catalog["uniqueBinaryFiles"]
        catalog_path.write_text(
            json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        videos_path = base / "catalogo-videos-arvore-da-vida.json"
        videos = json.loads(videos_path.read_text(encoding="utf-8")) if videos_path.exists() else {"version": 1, "videos": []}
        recorded = {i["gitBlobSha"] for i in videos["videos"]}
        for kind, entry, _, _ in additions:
            if kind == "videos" and entry["gitBlobSha"] not in recorded:
                videos["videos"].append(entry)
                recorded.add(entry["gitBlobSha"])
        videos_path.write_text(json.dumps(videos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        with zipfile.ZipFile(args.lote) as z:
            for suffix in ("index.html", "manifesto.json"):
                path = ALBUM / SUB / suffix
                if not path.exists():
                    path.write_bytes(z.read(path.as_posix()))
        wallpaper = base / "wallpaper.html"
        if wallpaper.exists():
            html = wallpaper.read_text(encoding="utf-8")
            marker = SUB + "/index.html"
            if marker not in html:
                link = '<div style="padding:12px;text-align:center"><a href="' + marker + '" style="color:#00ff88">Novas fotos e vídeos da Árvore da Vida</a></div>'
                html = re.sub(r"(<main\\b[^>]*>)", lambda m: m.group(1) + link, html, count=1, flags=re.I)
                wallpaper.write_text(html, encoding="utf-8")
        print("Local import ready; review git diff and push.")

if __name__ == "__main__":
    main()
