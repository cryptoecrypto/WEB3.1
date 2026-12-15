#!/usr/bin/env python3
"""Verificador do Inventário Vivo — Bloco 01 MUSEUS (somente leitura).

Confere três fontes sem apagar nem alterar nada:
  1. listagem da pasta da Árvore da Vida (GitHub Contents API ou lista de nomes);
  2. catálogo detalhado catalogo-arvore-da-vida.json;
  3. registro central inventario-vivo.json (contagens oficiais do bloco).

Uso:
  python3 verificar-inventario.py <listagem.json> <catalogo.json> [inventario-vivo.json]

Saída: total na pasta, no catálogo, reconhecidas, faltando, quebradas e
divergências de contagem com o inventário. Código de saída 0 só se estiver
100% reconhecido, sem quebradas e com contagens batendo.
"""
import json
import re
import sys

IMG = re.compile(r"\.(jpe?g|png|webp|gif)$", re.I)


def nomes_listagem(d):
    if isinstance(d, dict):
        d = d.get("itens") or d.get("photos") or []
    out = []
    for it in d:
        if isinstance(it, str):
            out.append(it)
        elif isinstance(it, dict) and it.get("type") != "dir":
            n = it.get("name") or it.get("arquivo") or it.get("file") or ""
            if n and IMG.search(n):
                out.append(n)
    return out


def itens_catalogo(d):
    if isinstance(d, dict):
        return d.get("items") or d.get("itens") or d.get("photos") or []
    return d if isinstance(d, list) else []


def main():
    if len(sys.argv) not in (3, 4):
        print(__doc__)
        return 2
    with open(sys.argv[1], encoding="utf-8") as f:
        pasta = nomes_listagem(json.load(f))
    with open(sys.argv[2], encoding="utf-8") as f:
        catalogo = json.load(f)
    itens = itens_catalogo(catalogo)
    nomes_cat = [(it.get("file") or it.get("arquivo") or it.get("name") or "")
                 for it in itens if isinstance(it, dict)]
    pset = {n.lower() for n in pasta}
    cset = {n.lower() for n in nomes_cat if n}
    faltando = sorted(n for n in pasta if n.lower() not in cset)
    quebradas = sorted(n for n in nomes_cat if n and n.lower() not in pset)
    reconhecidas = len(pset & cset)
    print(f"na pasta: {len(pasta)} | no catalogo: {len(nomes_cat)} | "
          f"reconhecidas: {reconhecidas} "
          f"({100.0 * reconhecidas / max(1, len(pasta)):.1f}%)")
    print(f"faltando no catalogo ({len(faltando)}):")
    for n in faltando:
        print("  -", n)
    print(f"quebradas - no catalogo, fora da pasta ({len(quebradas)}):")
    for n in quebradas:
        print("  -", n)

    ok = not faltando and not quebradas and reconhecidas == len(pasta)
    if isinstance(catalogo, dict) and catalogo.get("totalImages") != len(nomes_cat):
        print(f"DIVERGENCIA: catalogo declara totalImages="
              f"{catalogo.get('totalImages')} mas tem {len(nomes_cat)} itens")
        ok = False
    if len(sys.argv) == 4:
        with open(sys.argv[3], encoding="utf-8") as f:
            inv = json.load(f)
        arvore = inv["blocos"]["museus"]["arvoreDaVida"]
        for campo, real in (("totalFotos", len(pasta)),):
            if arvore.get(campo) != real:
                print(f"DIVERGENCIA: inventario declara {campo}="
                      f"{arvore.get(campo)} mas a pasta tem {real}")
                ok = False
        for museu in inv["blocos"]["museus"]["museus"]:
            g = museu["galeriaArvoreDaVida"]
            if g["reconhecidas"] != reconhecidas or g["totalNaPasta"] != len(pasta):
                print(f"DIVERGENCIA: inventario declara {museu['id']} "
                      f"{g['reconhecidas']}/{g['totalNaPasta']} mas o real e "
                      f"{reconhecidas}/{len(pasta)}")
                ok = False
        print("inventario conferido: contagens do bloco Museus x pasta x catalogo")
    print("RESULTADO:", "OK 100%" if ok else "DIVERGENCIA ENCONTRADA")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
