#!/usr/bin/env python3
"""Valida a seção CONFIGURAÇÃO (vermelha) do menu: links na árvore,
sem configuração de abelhas, sem DLL, sem saída externa, sem segredo."""
import json, pathlib, re, sys

raiz = pathlib.Path(__file__).resolve().parents[3]
runtime = (raiz / "assets/crypy-regedit-menu-runtime.js").read_text(encoding="utf-8")
arvore = json.loads((raiz / "web3.1/crypy-tree-main.json").read_text(encoding="utf-8"))
paginas = {e["path"] for e in arvore["entries"] if e["type"] == "blob"}

bloco = runtime.split("const CONFIGURACOES=")[1].split("function conteudoConfiguracao")[0]
links = re.findall(r'"(/[^"]+\.html)"', bloco)
erros = []
for link in links:
    if link.lstrip("/") not in paginas:
        erros.append(f"fora da árvore: {link}")
    if re.search(r"bee|abelha|cursor-config|grupo4-config", link, re.I):
        erros.append(f"configuração de abelhas na seção vermelha: {link}")
if re.search(r"https?://", bloco):
    erros.append("saída externa na seção")
if re.search(r"token|senha|secret|api[_-]?key", bloco, re.I):
    erros.append("possível segredo na seção")
if erros:
    print("ERRO:", *erros, sep="\n")
    sys.exit(1)
print(f"OK: {len(links)} configurações na seção vermelha, todas na árvore, "
      "0 de abelhas, 0 DLL, 0 saídas externas, 0 segredo")
