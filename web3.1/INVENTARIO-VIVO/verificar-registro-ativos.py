#!/usr/bin/env python3
"""Verificador somente leitura do Registro Vivo de Ativos e DLLs.

Confere, sem alterar nada:
  1. estrutura, contagens, papeis e estados do registro;
  2. grupos de duplicata recomputados por gitBlobSha e canonico proposto;
  3. quarentena de binarios nativos (carregamento proibido);
  4. ponteiro/contagens no inventario central (opcional);
  5. registro x listagens de repositorio (opcional, --listagens arquivo.json).

Formato de --listagens: {repo: {head, complete, visitedDirs, queueDirs,
entries: [{path,type,size,sha}]}}. Referencia quebrada = item declarado
presente ausente/divergente na listagem, canonico fora do grupo, ponteiro
central divergente ou candidato ativo descoberto sem registro. Escopo nao
percorrido e declarado, nunca tratado como ausencia provada.

O registro pode vir em arquivo unico ou em formato "partes": o indice
registro-ativos-dlls.json guarda metadados/contagens e a lista "partes"
(itens por repositorio + gruposDuplicata, cada parte abaixo de ~850 KB);
o verificador le e junta as partes antes de conferir. Parte ausente,
quantidade ou bytes divergentes do declarado no indice sao erro.

Uso:
  python3 verificar-registro-ativos.py registro-ativos-dlls.json \
      [inventario-vivo.json] [--listagens listagens.json]
"""
import collections
import json
import pathlib
import re
import sys

PAPEIS = {"pagina", "script", "dado", "configuracao", "registro",
          "quarentena", "estilo", "midia", "desconhecido"}
ESTADOS = {"conectado", "orfao-aparente", "referencia-nao-verificada"}
ACTIVE_EXT = {".html", ".htm", ".js", ".mjs", ".cjs", ".ts", ".tsx",
              ".jsx", ".css", ".json", ".yml", ".yaml", ".toml", ".ini",
              ".py", ".sh", ".bat", ".cmd", ".ps1", ".dll", ".exe",
              ".bin", ".cab", ".dat", ".lic", ".lng", ".thmx",
              ".template", ".gz", ".zip", ".xml", ".svg", ".txt", ".md"}


def ext_of(path):
    name = path.rsplit("/", 1)[-1]
    if name == ".env.example":
        return ".env.example"
    return "." + name.rsplit(".", 1)[-1].lower() if "." in name[1:] else ""


def main(argv):
    args = [a for a in argv[1:] if not a.startswith("--")]
    listings_path = None
    if "--listagens" in argv:
        i = argv.index("--listagens")
        if i + 1 >= len(argv):
            print(__doc__)
            return 2
        listings_path = argv[i + 1]
        args = [a for a in argv[1:i] if not a.startswith("--")]
    if len(args) not in (1, 2):
        print(__doc__)
        return 2
    reg_path = pathlib.Path(args[0])
    reg = json.loads(reg_path.read_text(encoding="utf-8"))
    errors = []
    warnings = []

    if reg.get("partes"):
        itens_juntos = []
        grupos_juntos = []
        for parte in reg["partes"]:
            nome = str(parte.get("arquivo", "")).rsplit("/", 1)[-1]
            parte_path = reg_path.parent / nome
            if not parte_path.is_file():
                errors.append(f"parte ausente: {parte.get('arquivo')}")
                continue
            raw = parte_path.read_bytes()
            if parte.get("bytes") != len(raw):
                errors.append(f"parte com bytes divergentes: {nome} "
                              f"indice={parte.get('bytes')} real={len(raw)}")
            dados = json.loads(raw.decode("utf-8"))
            if dados.get("tipo") != parte.get("tipo"):
                errors.append(f"parte com tipo divergente: {nome}")
            if parte.get("tipo") == "itens":
                if dados.get("repositorio") != parte.get("repositorio"):
                    errors.append(f"parte com repositorio divergente: {nome}")
                sub = dados.get("itens", [])
                itens_juntos.extend(sub)
            elif parte.get("tipo") == "gruposDuplicata":
                sub = dados.get("gruposDuplicata", [])
                grupos_juntos.extend(sub)
            else:
                errors.append(f"parte com tipo desconhecido: {nome}")
                continue
            if parte.get("quantidade") != len(sub) or dados.get("quantidade") != len(sub):
                errors.append(f"parte com quantidade divergente: {nome} "
                              f"indice={parte.get('quantidade')} real={len(sub)}")
        reg["itens"] = itens_juntos
        reg["gruposDuplicata"] = grupos_juntos

    items = reg.get("itens", [])

    keys = [(x.get("repositorio"), x.get("caminho")) for x in items]
    if len(keys) != len(set(keys)):
        errors.append("repo+caminho duplicado no registro")
    for x in items:
        for field in ("repositorio", "caminho", "papelReal", "estadoConexao",
                      "presenca", "versaoRegistro", "historico"):
            if not x.get(field):
                errors.append(f"campo obrigatorio vazio {field}: {x.get('repositorio')}:{x.get('caminho')}")
        if x.get("papelReal") not in PAPEIS:
            errors.append(f"papel invalido {x.get('papelReal')}: {x.get('caminho')}")
        if x.get("estadoConexao") not in ESTADOS:
            errors.append(f"estado invalido {x.get('estadoConexao')}: {x.get('caminho')}")
        if x.get("papelReal") == "quarentena":
            seg = x.get("seguranca", {})
            if "proibido" not in str(seg.get("carregamento", "")):
                errors.append(f"quarentena sem proibicao de carregamento: {x.get('caminho')}")

    counts = reg.get("contagens", {})
    real = {
        "totalItens": len(items),
        "porRepositorio": dict(collections.Counter(x["repositorio"] for x in items)),
        "porPapelReal": dict(collections.Counter(x["papelReal"] for x in items)),
        "porEstadoConexao": dict(collections.Counter(x["estadoConexao"] for x in items)),
        "porPresenca": dict(collections.Counter(x["presenca"] for x in items)),
        "quarentena": sum(1 for x in items if x["papelReal"] == "quarentena"),
        "dllExeBin": sum(1 for x in items if x.get("extensao") in {".dll", ".exe", ".bin"}),
    }
    for field, value in real.items():
        if counts.get(field) != value:
            errors.append(f"contagem divergente {field}: registro={counts.get(field)} real={value}")

    by_blob = collections.defaultdict(list)
    for x in items:
        if x.get("gitBlobSha"):
            by_blob[x["gitBlobSha"]].append(x)
    expected_groups = {blob: members for blob, members in by_blob.items() if len(members) > 1}
    groups = reg.get("gruposDuplicata", [])
    if counts.get("gruposDuplicata") != len(groups) or len(groups) != len(expected_groups):
        errors.append("numero de grupos de duplicata divergente")
    if counts.get("caminhosEmGruposDuplicata") != sum(len(v) for v in expected_groups.values()):
        errors.append("caminhos em grupos de duplicata divergente")
    group_by_blob = {g.get("gitBlobSha"): g for g in groups}
    for blob, members in expected_groups.items():
        g = group_by_blob.get(blob)
        if not g:
            errors.append(f"grupo ausente para blob {blob}")
            continue
        member_keys = {(m["repositorio"], m["caminho"]) for m in members}
        group_keys = {(p["repositorio"], p["caminho"]) for p in g.get("caminhos", [])}
        if member_keys != group_keys:
            errors.append(f"grupo {g.get('grupo')} nao bate com itens do blob")
        canon = g.get("canonicoProposto", {})
        if (canon.get("repositorio"), canon.get("caminho")) not in member_keys:
            errors.append(f"canonico proposto fora do grupo {g.get('grupo')}")
        for m in members:
            if m.get("grupoDuplicata") != g.get("grupo"):
                errors.append(f"item sem grupo correto: {m['repositorio']}:{m['caminho']}")


    # Familias parametrizadas (ex.: NANOBOOTS): aritmetica template x intervalos
    family_patterns=[]
    for fam in reg.get("familias", []):
        if fam.get("padraoCaminhoRegex"):
            family_patterns.append(re.compile(fam["padraoCaminhoRegex"]))
        inst = sum(i.get("instancias", 0) for i in fam.get("intervalos", []))
        files = sum(i.get("arquivosInferidos", 0) for i in fam.get("intervalos", []))
        if inst != fam.get("totalInstanciasInferido"):
            errors.append(f"familia {fam.get('familia')}: instancias divergentes")
        if files != fam.get("totalArquivosInferido"):
            errors.append(f"familia {fam.get('familia')}: arquivos inferidos divergentes")
        for iv in fam.get("intervalos", []):
            if iv.get("ate", 0) - iv.get("de", 0) + 1 != iv.get("instancias"):
                errors.append(f"familia {fam.get('familia')}: intervalo nao fecha")
            if iv.get("instancias", 0) * iv.get("arquivosPorInstancia", 0) != iv.get("arquivosInferidos"):
                errors.append(f"familia {fam.get('familia')}: arquivos do intervalo divergentes")
        for f in fam.get("templateCompleto", {}).get("arquivos", []):
            if f.get("papelReal") not in PAPEIS or not f.get("gitBlobSha"):
                errors.append(f"familia {fam.get('familia')}: arquivo de template invalido {f.get('caminhoRelativo')}")
    fam_counts = counts.get("familiaNanoboots")
    if reg.get("familias") and fam_counts:
        fam = reg["familias"][0]
        if fam_counts.get("instanciasInferidas") != fam.get("totalInstanciasInferido"):
            errors.append("contagens.familiaNanoboots.instanciasInferidas divergente")
        if fam_counts.get("arquivosInferidos") != fam.get("totalArquivosInferido"):
            errors.append("contagens.familiaNanoboots.arquivosInferidos divergente")

    for repo, scope in reg.get("escopo", {}).items():
        if scope.get("travessia") != "completa":
            warnings.append(
                f"{repo}: travessia {scope.get('travessia')}; "
                f"{len(scope.get('escopoNaoPercorrido', []))} diretorios na fila; "
                f"{len(scope.get('diretoriosPossivelmenteTruncados', []))} diretorios com listagem possivelmente truncada; "
                "ausencia fora do escopo nao e provada")

    if len(args) == 2:
        inv = json.loads(pathlib.Path(args[1]).read_text(encoding="utf-8"))
        pointer = inv.get("registroAtivosDlls", {})
        if pointer.get("arquivo") != "web3.1/INVENTARIO-VIVO/registro-ativos-dlls.json":
            errors.append("ponteiro do inventario central ausente ou divergente")
        if reg.get("partes"):
            if pointer.get("formato") != "partes":
                errors.append("ponteiro central sem formato partes")
            if pointer.get("partes") != [p.get("arquivo") for p in reg["partes"]]:
                errors.append("lista de partes do inventario central diverge do indice")
        if pointer.get("contagens") != counts:
            errors.append("contagens do inventario central divergem do registro")
        if pointer.get("escopo") != reg.get("escopo"):
            errors.append("escopo do inventario central diverge do registro")

    if listings_path:
        listings = json.loads(pathlib.Path(listings_path).read_text(encoding="utf-8"))
        by_key = {(x["repositorio"], x["caminho"]): x for x in items}
        for repo, listing in listings.items():
            entries = {e["path"]: e for e in listing.get("entries", []) if e.get("type") == "file"}
            for path, entry in entries.items():
                if any(pat.match(path) for pat in family_patterns):
                    continue  # coberto pela familia parametrizada
                if ext_of(path) in ACTIVE_EXT and (repo, path) not in by_key:
                    errors.append(f"candidato ativo sem registro: {repo}:{path}")
            for x in [i for i in items if i["repositorio"] == repo]:
                if not str(x.get("presenca", "")).startswith("confirmado"):
                    continue
                entry = entries.get(x["caminho"])
                if entry is None:
                    errors.append(f"referencia quebrada (ausente na listagem): {repo}:{x['caminho']}")
                elif entry.get("sha") != x.get("gitBlobSha") or entry.get("size") != x.get("tamanhoBytes"):
                    errors.append(f"referencia divergente blob/tamanho: {repo}:{x['caminho']}")
            if not listing.get("complete"):
                warnings.append(f"{repo}: listagem parcial; {len(listing.get('queueDirs', []))} diretorios nao percorridos")

    print(f"itens: {len(items)} | grupos duplicata: {len(groups)} | "
          f"quarentena: {real['quarentena']} | dll/exe/bin: {real['dllExeBin']}")
    for warning in warnings:
        print("AVISO:", warning)
    for error in errors:
        print("ERRO:", error)
    print("RESULTADO:", "OK" if not errors else f"DIVERGENCIA ({len(errors)} erros)")
    return 0 if not errors else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
