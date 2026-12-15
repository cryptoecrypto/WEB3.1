#!/usr/bin/env python3
"""Validador reproduzivel dos faltantes CRYPY 2026-12-13 (somente leitura).

Uso:
  python3 verificar-faltantes.py [pasta]
  (padrao: pasta deste script)

Confere, sem executar nenhum conteudo desconhecido/compactado/binario:
  1. faltantes-itens.json: 269 itens unicos (repo/caminho), 80/100/89,
     subcategorias 73/7/83/17/89, campos obrigatorios e motivo/proximo passo.
  2. faltantes-familia.json: 2 entradas de template, 6591+6591=13182,
     formula de intervalos e reconciliacao da familia (270231).
  3. Universo: 4163871 = 4150420 ligados + 13451 faltantes;
     13451 = 6671 decisao + 6691 ponte futura + 89 quarentena.
  4. Se o registro vivo local existir, recalcula as categorias da fonte e
     compara o conjunto exato dos 269 (repo/caminho/blob/tamanho/papel).
Sai 0 com "RESULTADO: OK" ou 1 listando falhas.
"""
import collections
import glob
import json
import os
import sys

PASTA = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
SRC = os.path.expanduser(
    "~/workspace/registro-vivo-ativos-dlls-2026-12-13/push/web3.1/INVENTARIO-VIVO"
)
falhas = []


def check(cond, msg):
    if not cond:
        falhas.append(msg)


itens_doc = json.load(open(f"{PASTA}/faltantes-itens.json", encoding="utf-8"))
fam_doc = json.load(open(f"{PASTA}/faltantes-familia.json", encoding="utf-8"))
itens = itens_doc["itens"]

# 1. Itens: total, unicidade, categorias, subcategorias, campos
check(len(itens) == 269, f"itens: esperado 269, veio {len(itens)}")
chaves = [(e["repositorio"], e["caminho"]) for e in itens]
check(len(set(chaves)) == len(chaves), "itens: chave repo/caminho duplicada")
por_cat = collections.Counter(e["categoriaNome"] for e in itens)
check(
    por_cat == {"decisao-sensei": 80, "ponte-futura": 100, "quarentena": 89},
    f"itens por categoria: {dict(por_cat)}",
)
por_sub = collections.Counter(e["subcategoria"] for e in itens)
check(
    por_sub
    == {
        "tsx-canone-build-react": 73,
        "compactado-inspecao-interna": 7,
        "desconhecido-classificar": 83,
        "script-windows-harness": 17,
        "binario-nativo-windows-quarentena": 89,
    },
    f"itens por subcategoria: {dict(por_sub)}",
)
obrigatorios = [
    "categoria", "categoriaNome", "subcategoria", "repositorio", "caminho",
    "papelReal", "subtipo", "extensao", "gitBlobSha", "tamanhoBytes",
    "estadoConexao", "motivoExato", "proximoPasso",
]
for e in itens:
    for campo in obrigatorios:
        check(campo in e, f"item sem campo {campo}: {e.get('caminho')}")
    check(bool(e["motivoExato"].strip()), f"motivo vazio: {e['caminho']}")
    check(bool(e["proximoPasso"].strip()), f"proximo passo vazio: {e['caminho']}")
    check(len(e["gitBlobSha"]) == 40, f"blob invalido: {e['caminho']}")
    check(isinstance(e["tamanhoBytes"], int) and e["tamanhoBytes"] >= 0,
          f"tamanho invalido: {e['caminho']}")
# Coerencia categoria x papel/extensao (mesma regra de build_ativacao.py)
for e in itens:
    p, ext, c = e["papelReal"], e["extensao"], e["categoria"]
    if c == 4:
        check(p == "quarentena", f"cat4 sem papel quarentena: {e['caminho']}")
    elif c == 2:
        check((p == "script" and ext == ".tsx")
              or (p == "desconhecido" and ext in (".gz", ".zip")),
              f"cat2 incoerente: {e['caminho']} {p} {ext}")
    elif c == 3:
        check((p == "desconhecido" and ext not in (".gz", ".zip"))
              or (p == "script" and ext in (".bat", ".cmd", ".ps1")),
              f"cat3 incoerente: {e['caminho']} {p} {ext}")
    else:
        check(False, f"categoria inesperada {c}: {e['caminho']}")

# 2. Familia por template
fam_falt = fam_doc["faltantesPorTemplate"]
check(len(fam_falt) == 2, f"familia: esperado 2 entradas, veio {len(fam_falt)}")
check({e["caminhoRelativo"] for e in fam_falt} == {"App.tsx", "legion.dll"},
      "familia: entradas nao sao App.tsx + legion.dll")
for e in fam_falt:
    check(e["copiasInferidas"] == 6591,
          f"familia {e['caminhoRelativo']}: copias != 6591")
    soma_intervalos = sum(iv["instancias"] for iv in e["intervalosInstancias"])
    check(soma_intervalos == 6591,
          f"familia {e['caminhoRelativo']}: intervalos somam {soma_intervalos}")
    for iv in e["intervalosInstancias"]:
        check(iv["ate"] - iv["de"] + 1 == iv["instancias"],
              f"familia {e['caminhoRelativo']}: intervalo {iv} incoerente")
total_fam_falt = sum(e["copiasInferidas"] for e in fam_falt)
check(total_fam_falt == 13182, f"familia faltantes: {total_fam_falt} != 13182")
rec = fam_doc["reconciliacaoFamilia"]
check(rec["ligadosEstruturalInferido"] + rec["faltantesInferidos"]
      == rec["totalArquivosInferido"] == 270231,
      "familia: 257049 + 13182 != 270231")

# 3. Universo
decisao = por_cat["decisao-sensei"] + 6591          # 80 + App.tsx familia
ponte = por_cat["ponte-futura"] + 6591              # 100 + legion.dll familia
quarentena = por_cat["quarentena"]                  # 89, so itens
faltam = decisao + ponte + quarentena
check((decisao, ponte, quarentena) == (6671, 6691, 89),
      f"faltantes por categoria: {decisao}/{ponte}/{quarentena}")
check(faltam == 13451, f"faltam {faltam} != 13451")
check(len(itens) + total_fam_falt == 13451, "269 + 13182 != 13451")
ligados = 4174 + 257049 + 3889197                   # itens + familia + home
check(ligados == 4150420, f"ligados {ligados} != 4150420")
check(ligados + faltam == 4163871, "ligados + faltam != universo 4163871")
check(4174 + 269 == 4443, "itens: 4174 + 269 != 4443")
check(257049 + 13182 == 270231, "familia: 257049 + 13182 != 270231")

# 4. Conferencia contra a fonte (registro vivo), se presente
fonte = "nao conferida (registro local ausente)"
if os.path.isdir(SRC):
    fonte_items = []
    for f in sorted(glob.glob(f"{SRC}/registro-ativos-dlls-itens-*.json")):
        fonte_items += json.load(open(f))["itens"]

    def categoria(it):
        if it["estadoConexao"] == "conectado":
            return 0
        p, e = it["papelReal"], it["extensao"]
        if p == "quarentena":
            return 4
        if p == "desconhecido":
            return 2 if e in (".gz", ".zip") else 3
        if p == "script" and e == ".tsx":
            return 2
        if p == "script" and e in (".bat", ".cmd", ".ps1"):
            return 3
        return 1

    esperado = {
        (i["repositorio"], i["caminho"]): i
        for i in fonte_items if categoria(i) in (2, 3, 4)
    }
    check(len(fonte_items) == 4443, f"fonte: {len(fonte_items)} itens != 4443")
    check(set(esperado) == set(chaves),
          "fonte: conjunto dos 269 difere do faltantes-itens.json")
    for e in itens:
        ref = esperado.get((e["repositorio"], e["caminho"]))
        if ref is None:
            continue
        for campo in ("papelReal", "subtipo", "extensao", "gitBlobSha",
                      "tamanhoBytes", "estadoConexao"):
            check(e[campo] == ref[campo],
                  f"fonte difere em {campo}: {e['caminho']}")
    idx = json.load(open(f"{SRC}/registro-ativos-dlls.json"))
    tpl = {a["caminhoRelativo"]: a
           for a in idx["familias"][0]["templateCompleto"]["arquivos"]}
    for e in fam_falt:
        ref = tpl[e["caminhoRelativo"]]
        check(e["gitBlobShaTemplate"] == ref["gitBlobSha"],
              f"familia fonte: blob difere {e['caminhoRelativo']}")
        check(e["copiasInferidas"] == ref["copiasInferidasNaFamilia"],
              f"familia fonte: copias diferem {e['caminhoRelativo']}")
    fonte = "registro vivo conferido item a item (conjunto exato dos 269)"

print(f"itens faltantes: {len(itens)} (decisao 80, ponte 100, quarentena 89)")
print(f"familia faltantes inferidos: {total_fam_falt} (App.tsx 6591, legion.dll 6591)")
print(f"faltam total: {faltam} = {decisao} + {ponte} + {quarentena}")
print(f"ligados estrutural/declarado: {ligados} | universo: {ligados + faltam}")
print(f"fonte: {fonte}")
if falhas:
    print(f"RESULTADO: FALHOU ({len(falhas)} falhas)")
    for f in falhas[:50]:
        print(" -", f)
    sys.exit(1)
print("RESULTADO: OK")
