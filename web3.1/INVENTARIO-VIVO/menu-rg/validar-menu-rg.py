#!/usr/bin/env python3
"""Valida o lote do menu RG: destinos do JSON do menu superior contra o
registro vivo local + caminho da arvore no runtime. Somente leitura.
Menu e HTML; .dll nao conta como pagina/destino (correcao do Sensei)."""
import glob, json, os, sys

BASE = os.path.expanduser("~/workspace")
menu = json.load(open(os.path.join(BASE, "menu-rg-2026-12-15/push/web3.1/assets/data/crypy-menu-superior-13-html.json")))
runtime = open(os.path.join(BASE, "menu-rg-2026-12-15/push/assets/crypy-regedit-menu-runtime.js")).read()

paths = set()
for f in glob.glob(os.path.join(BASE, "registro-vivo-ativos-dlls-2026-12-13/push/web3.1/INVENTARIO-VIVO/registro-ativos-dlls-itens-*.json")):
    d = json.load(open(f))
    for it in (d if isinstance(d, list) else d.get("itens") or d.get("items") or []):
        p = it.get("caminho") or it.get("path")
        if p:
            paths.add(p)

ok = quebradas = dll = 0
pendentes = []
for g in menu["groups"]:
    for pg in g["pages"]:
        p = pg["path"]
        if p.lower().endswith(".dll"):
            dll += 1
            continue
        alvo = p.lstrip("/") if p.startswith("/") else "web3.1/" + p
        if alvo in paths:
            ok += 1
        else:
            quebradas += 1
            pendentes.append(alvo)

tree_ok = '"/web3.1/crypy-tree-main.json' in runtime and "web3.1/crypy-tree-main.json" in paths
print(f"menu: ok={ok} quebradas={quebradas} dll={dll} pendentes={pendentes}")
print(f"arvore lateral: {'OK' if tree_ok else 'QUEBRADA'}")
# 1 pendente nomeado conhecido: PENDENTE-ART-FIGURE-HTML
assert dll == 0 and tree_ok and quebradas == 1 and "art-figure.html" in pendentes[0], "lote nao confere"
print("OK: lote valido (1 pendente nomeado declarado, 0 DLL no menu, 0 saidas novas)")
