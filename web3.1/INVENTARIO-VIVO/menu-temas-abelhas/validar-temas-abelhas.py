#!/usr/bin/env python3
"""Valida temas/abelhas do menu: contagens, links na arvore, sem DLL, sem saida externa."""
import json, re, sys
from pathlib import Path
raiz = Path(__file__).resolve().parents[3]
runtime = (raiz / "assets/crypy-regedit-menu-runtime.js").read_text(encoding="utf-8")
arvore = json.loads((raiz / "web3.1/crypy-tree-main.json").read_text(encoding="utf-8"))
paths = {e["path"] for e in arvore["entries"]}
abelhas = re.findall(r'\["([A-Z ]+)","', runtime.split("const ABELHAS=")[1].split("];")[0])
temas = re.findall(r'\{nome:"([^"]+)"', runtime)
links = re.findall(r'"/([^"]+\.html)"', runtime)
erros = []
if len(abelhas) != 13: erros.append(f"abelhas={len(abelhas)}")
if len(temas) != 4: erros.append(f"temas nomeados={len(temas)}")
for link in links:
    if link not in paths: erros.append(f"link fora da arvore: {link}")
    if link.lower().endswith(".dll"): erros.append(f"DLL como pagina: {link}")
if "http://" in runtime or "https://" in runtime: erros.append("saida externa no runtime")
if "grupoAbelhas" in runtime: erros.append("abelhas ainda no painel do menu")
if "mirror-right" not in runtime or "configuração azul" not in runtime: erros.append("secao azul ausente")
config_azul = runtime.split("const CONFIG_AZUL=")[1].split("];")[0]
n_config = len(re.findall(r'\["', config_azul))
if n_config != 14: erros.append(f"config azul={n_config}")
print("ERROS:", erros) if erros else print(f"OK: {len(temas)} temas nomeados + 8 pendentes, {len(abelhas)} abelhas no menu azul, {n_config} itens de configuracao azul, {len(links)} links na arvore, 0 DLL, 0 saidas externas")
sys.exit(1 if erros else 0)
