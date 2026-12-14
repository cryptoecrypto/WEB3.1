#!/usr/bin/env python3
"""CRYPY — Conhecimento consultável da colmeia (frente consulta, 2026-12-13).

Serviço/índice local leve, só biblioteca padrão do Python 3.
Carrega o inventário vivo (registro de ativos/DLLs em partes), as
palavras-chave auditadas e o coração vivo, e responde consultas por
módulo, tema e palavra-chave com itens reais (repo/caminho/papel/estado/
evidência) e ligações registradas.

MODO REAL: isto é consulta local sobre dados registrados. Não prova
absorção operacional viva, não executa nada da colmeia e não inventa
destino. Família NANOBOOTS e conta do coração são inferidas/declaradas
e vêm marcadas como tal em cada resposta.
"""
import argparse
import json
import os
import sys
import time
import unicodedata
from collections import Counter, defaultdict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

AQUI = Path(__file__).resolve().parent
WORKSPACE = Path.home() / "workspace"

# Fontes prováveis, em ordem: layout local do workspace (2026-12-13) e
# layout publicado no repo WEB3.1 (web3.1/INVENTARIO-VIVO/absorcao/).
CANDIDATOS_INVENTARIO = [
    AQUI.parent,                       # absorcao/ dentro de INVENTARIO-VIVO/
    AQUI / "INVENTARIO-VIVO",
    WORKSPACE / "registro-vivo-ativos-dlls-2026-12-13/push/web3.1/INVENTARIO-VIVO",
]
CANDIDATOS_PALAVRAS = [
    AQUI.parent / "conexoes/palavras-chave.json",
    AQUI / "palavras-chave.json",
    WORKSPACE / "conexoes-palavra-chave-2026-12-13/publicacao/web31-push"
                "/web3.1/INVENTARIO-VIVO/conexoes/palavras-chave.json",
]
CANDIDATOS_CORACAO = [
    AQUI.parent / "coracao",
    AQUI / "coracao",
    WORKSPACE / "coracao-vivo-2026-12-13/push-web31/web3.1/INVENTARIO-VIVO/coracao",
]


def normalizar(texto):
    """Minúsculas sem acento, para casar 'coração' com 'coracao'."""
    texto = unicodedata.normalize("NFKD", str(texto or ""))
    return "".join(c for c in texto if not unicodedata.combining(c)).lower()


def modulo_de(caminho):
    """Módulo DERIVADO do caminho (não é campo registrado no inventário).

    'web3.1/BABY-IA/x.html' -> 'web3.1/BABY-IA'; 'CRYPY-SOCIAL/x' ->
    'CRYPY-SOCIAL'; arquivo na raiz -> '(raiz)'.
    """
    partes = str(caminho).split("/")
    if len(partes) == 1:
        return "(raiz)"
    if partes[0] == "web3.1" and len(partes) > 2:
        return "web3.1/" + partes[1]
    return partes[0]


def _primeiro_existente(candidatos, nome):
    for c in candidatos:
        if c and Path(c).exists():
            return Path(c)
    raise FileNotFoundError(
        f"fonte nao encontrada: {nome}; procurado em: "
        + ", ".join(str(c) for c in candidatos))


class IndiceColmeia:
    """Índice em memória sobre os registros locais. Somente leitura."""

    def __init__(self, dir_inventario=None, arq_palavras=None, dir_coracao=None):
        inicio = time.perf_counter()
        self.bytes_lidos = 0
        self.arquivos_lidos = []
        self.fontes_ausentes = []

        dir_inv = Path(dir_inventario) if dir_inventario else _primeiro_existente(
            CANDIDATOS_INVENTARIO, "inventario vivo")
        arq_pal = Path(arq_palavras) if arq_palavras else _primeiro_existente(
            CANDIDATOS_PALAVRAS, "palavras-chave.json")
        try:
            dir_cor = Path(dir_coracao) if dir_coracao else _primeiro_existente(
                CANDIDATOS_CORACAO, "coracao vivo")
        except FileNotFoundError:
            dir_cor = None
            self.fontes_ausentes.append("coracao vivo (coracao-vivo.json)")

        self.itens = []            # itens item a item (inventário + coração)
        self.grupos = {}           # grupoDuplicata -> registro do grupo
        self.familias = []         # famílias inferidas (NANOBOOTS)
        self.motores = []          # 23 motores do coração (registrados)
        self.palavras = []         # palavras-chave normalizadas dos 3 repos
        self.ligacoes_modulos = [] # ligações existentes/propostas entre módulos
        self.conta_coracao = None  # conta DECLARADA, não materializada

        self._carregar_inventario(dir_inv)
        self._carregar_palavras(arq_pal)
        if dir_cor:
            self._carregar_coracao(dir_cor)
        self._indexar()
        self.tempo_carga_s = time.perf_counter() - inicio
        self.fontes = {
            "inventario": str(dir_inv),
            "palavrasChave": str(arq_pal),
            "coracao": str(dir_cor) if dir_cor else None,
        }

    # ---------- carga ----------
    def _ler_json(self, caminho):
        dados = Path(caminho).read_bytes()
        self.bytes_lidos += len(dados)
        self.arquivos_lidos.append(str(caminho))
        return json.loads(dados.decode("utf-8"))

    def _carregar_inventario(self, dir_inv):
        indice = self._ler_json(dir_inv / "registro-ativos-dlls.json")
        self.contagens_registro = indice.get("contagens", {})
        for parte in indice.get("partes", []):
            # 'arquivo' no índice é o caminho no repo; local é o basename.
            local = dir_inv / os.path.basename(parte["arquivo"])
            dados = self._ler_json(local)
            if parte.get("tipo") == "itens":
                for bruto in dados.get("itens", []):
                    self.itens.append(self._item(bruto, nivel="registrado"))
            elif parte.get("tipo") == "gruposDuplicata":
                for grupo in dados.get("gruposDuplicata", []):
                    self.grupos[grupo["grupo"]] = grupo
        for familia in indice.get("familias", []):
            self.familias.append(familia)

    @staticmethod
    def _item(bruto, nivel):
        return {
            "repositorio": bruto.get("repositorio"),
            "caminho": bruto.get("caminho"),
            "modulo": modulo_de(bruto.get("caminho", "")),
            "papelReal": bruto.get("papelReal"),
            "subtipo": bruto.get("subtipo"),
            "estadoConexao": bruto.get("estadoConexao"),
            "presenca": bruto.get("presenca"),
            "extensao": bruto.get("extensao"),
            "tamanhoBytes": bruto.get("tamanhoBytes"),
            "gitBlobSha": bruto.get("gitBlobSha"),
            "tagsAuditoria": bruto.get("tagsAuditoria", []),
            "evidencias": bruto.get("evidencias", []),
            "grupoDuplicata": bruto.get("grupoDuplicata"),
            "nivelEvidencia": nivel,
        }

    def _carregar_palavras(self, arq_pal):
        dados = self._ler_json(arq_pal)
        self.totais_auditoria = dados.get("totaisAuditoria", {})
        repos = dados.get("repositorios", {})

        web = repos.get("cryptoecrypto/WEB3.1", {})
        for modulo, palavras in (web.get("palavrasChavePorModulo") or {}).items():
            for palavra in palavras:
                self.palavras.append({
                    "palavraChave": palavra,
                    "repositorio": "cryptoecrypto/WEB3.1",
                    "modulo": modulo,
                    "origem": "palavrasChavePorModulo (auditoria de conexoes)",
                })
        for de, para in web.get("ligacoesExistentesEntreModulos") or []:
            self.ligacoes_modulos.append({
                "deModulo": de, "paraModulo": para,
                "repositorio": "cryptoecrypto/WEB3.1",
                "tipo": "existente-registrada",
            })
        for proposta in web.get("ligacoesPropostasPorPalavraChave") or []:
            self.ligacoes_modulos.append({
                "deModulo": proposta.get("deModulo"),
                "paraModulo": proposta.get("paraModulo"),
                "palavraChave": proposta.get("palavraChave"),
                "evidenciaOrigem": proposta.get("evidenciaOrigem"),
                "evidenciaHrefAtual": proposta.get("evidenciaHrefAtual"),
                "classeAtual": proposta.get("classeAtual"),
                "destinoProposto": proposta.get("destinoProposto"),
                "repositorio": "cryptoecrypto/WEB3.1",
                "tipo": "proposta-por-palavra-chave (nao aplicada aqui)",
            })

        hd = repos.get("cryptoecrypto/HD-MATRIZ", {})
        for entrada in hd.get("palavrasChaveParaDestino") or []:
            self.palavras.append({
                "palavraChave": entrada.get("palavra_chave"),
                "repositorio": "cryptoecrypto/HD-MATRIZ",
                "destinoInterno": entrada.get("destino_interno"),
                "existeNoRegistro": entrada.get("existe_no_registro"),
                "evidencia": entrada.get("evidencia"),
                "origem": "palavrasChaveParaDestino (auditoria de conexoes)",
            })

        lucy = repos.get("cryptoecrypto/LUCY-DEFENDER", {})
        for entrada in lucy.get("palavrasChave") or []:
            self.palavras.append({
                "palavraChave": entrada.get("palavra"),
                "repositorio": "cryptoecrypto/LUCY-DEFENDER",
                "evidencia": entrada.get("evidencia"),
                "proposta": entrada.get("proposta"),
                "origem": "palavrasChave (auditoria de conexoes)",
            })

    def _carregar_coracao(self, dir_cor):
        coracao = self._ler_json(dir_cor / "coracao-vivo.json")
        self.conta_coracao = coracao.get("contaDeclarada")
        ja_indexados = {(i["repositorio"], i["caminho"]) for i in self.itens}
        for arquivo in coracao.get("arquivos", []):
            chave = (coracao.get("repo"), arquivo.get("caminho"))
            if chave in ja_indexados:
                continue
            self.itens.append({
                "repositorio": coracao.get("repo"),
                "caminho": arquivo.get("caminho"),
                "modulo": modulo_de(arquivo.get("caminho", "")),
                "papelReal": "pagina",
                "subtipo": "payload-html-renomeado (coracao vivo)",
                "estadoConexao": "registrado-no-coracao-vivo",
                "presenca": f"main {coracao.get('commitNaLeitura', '')[:8]}",
                "extensao": "." + str(arquivo.get("extensao", "")).lstrip("."),
                "tamanhoBytes": arquivo.get("bytes"),
                "gitBlobSha": arquivo.get("blob"),
                "tagsAuditoria": ["coracao-vivo", "nanoboots"],
                "evidencias": [arquivo.get("verificacaoNestaTarefa"),
                               coracao.get("papelReal")],
                "grupoDuplicata": (coracao.get("grupoDuplicata") or {}).get("id"),
                "nivelEvidencia": "registrado (coracao-vivo.json)",
            })
        motores = self._ler_json(dir_cor / "motores-coracao.json")
        self.motores = motores.get("motores", [])
        self.validacao_motores = motores.get("validacaoLocal", {})

    def _indexar(self):
        self.por_modulo = defaultdict(list)
        self.por_chave = {}
        for item in self.itens:
            self.por_modulo[normalizar(item["modulo"])].append(item)
            self.por_chave[(item["repositorio"], item["caminho"])] = item
            item["_busca"] = normalizar(" ".join(str(x) for x in [
                item["repositorio"], item["caminho"], item["modulo"],
                item["papelReal"], item["subtipo"], item["estadoConexao"],
                item["extensao"], " ".join(item["tagsAuditoria"])]))
            item["_tema"] = normalizar(" ".join(str(x) for x in [
                item["papelReal"], item["subtipo"], item["extensao"],
                item["caminho"], " ".join(item["tagsAuditoria"])]))
        for palavra in self.palavras:
            palavra["_busca"] = normalizar(palavra.get("palavraChave"))

    # ---------- consultas ----------
    @staticmethod
    def _publico(item, ligacoes=None):
        saida = {k: v for k, v in item.items() if not k.startswith("_")}
        if ligacoes is not None:
            saida["ligacoes"] = ligacoes
        return saida

    def ligacoes_do_item(self, item, limite=10):
        """Ligações reais registradas: grupo de duplicata (mesmo blob)."""
        grupo_id = item.get("grupoDuplicata")
        grupo = self.grupos.get(grupo_id)
        if not grupo:
            if grupo_id:  # ex.: grupo do coração, fora das partes de duplicata
                irmaos = [self._publico(i) for i in self.itens
                          if i.get("grupoDuplicata") == grupo_id
                          and i is not item][:limite]
                return [{"tipo": "mesmo-blob-grupo-duplicata", "grupo": grupo_id,
                         "totalCaminhos": len(irmaos) + 1, "outrosCaminhos": irmaos}]
            return []
        outros = [c for c in grupo.get("caminhos", [])
                  if not (c.get("repositorio") == item["repositorio"]
                          and c.get("caminho") == item["caminho"])][:limite]
        return [{
            "tipo": "mesmo-blob-grupo-duplicata",
            "grupo": grupo_id,
            "gitBlobSha": grupo.get("gitBlobSha"),
            "totalCaminhos": grupo.get("totalCaminhos"),
            "outrosCaminhos": outros,
            "canonicoProposto": grupo.get("canonicoProposto"),
            "canonicoEstado": grupo.get("canonicoEstado"),
        }]

    def buscar(self, termo, limite=20):
        """Busca livre em repo/caminho/módulo/papel/subtipo/tags."""
        alvo = normalizar(termo)
        achados = [i for i in self.itens if alvo in i["_busca"]]
        return self._resposta("buscar", termo, achados, limite)

    def por_modulo_consulta(self, modulo, limite=20, repositorio=None):
        achados = [i for i in self.por_modulo.get(normalizar(modulo), [])
                   if not repositorio or i["repositorio"] == repositorio]
        return self._resposta("modulo", modulo, achados, limite)

    def por_tema(self, tema, limite=20):
        """Tema = papel/subtipo/tags/extensão/caminho (derivado, declarado)."""
        alvo = normalizar(tema)
        achados = [i for i in self.itens if alvo in i["_tema"]]
        extras = {}
        if "motor" in alvo:
            extras["motoresCoracao"] = self.motores
        if "nanoboot" in alvo:
            extras["familiasInferidas"] = [self._familia_publica(f)
                                           for f in self.familias]
            extras["contaCoracaoDeclarada"] = self.conta_coracao
        return self._resposta("tema", tema, achados, limite, extras)

    def por_palavra_chave(self, termo, limite=20):
        alvo = normalizar(termo)
        palavras = [{k: v for k, v in p.items() if not k.startswith("_")}
                    for p in self.palavras if alvo in p["_busca"]]
        ligacoes = [l for l in self.ligacoes_modulos
                    if alvo in normalizar(l.get("palavraChave") or "")]
        itens = [i for i in self.itens if alvo in i["_busca"]]
        resposta = self._resposta("palavra-chave", termo, itens, limite)
        resposta["palavrasChave"] = palavras[:limite]
        resposta["totalPalavrasChave"] = len(palavras)
        resposta["ligacoesEntreModulos"] = ligacoes[:limite]
        resposta["totalLigacoesEntreModulos"] = len(ligacoes)
        return resposta

    def ligacoes_do_modulo(self, modulo, limite=50):
        alvo = normalizar(modulo)
        achadas = [l for l in self.ligacoes_modulos
                   if normalizar(l.get("deModulo")) == alvo
                   or normalizar(l.get("paraModulo")) == alvo]
        return {"consulta": "ligacoes-modulo", "termo": modulo,
                "total": len(achadas), "ligacoes": achadas[:limite]}

    def item_exato(self, repositorio, caminho):
        item = self.por_chave.get((repositorio, caminho))
        if not item:
            return {"consulta": "item", "encontrado": False,
                    "repositorio": repositorio, "caminho": caminho}
        return {"consulta": "item", "encontrado": True,
                "item": self._publico(item, self.ligacoes_do_item(item))}

    @staticmethod
    def _familia_publica(familia):
        return {
            "familia": familia.get("familia"),
            "repositorio": familia.get("repositorio"),
            "modulo": familia.get("modulo"),
            "padraoCaminho": familia.get("padraoCaminho"),
            "totalInstanciasInferido": familia.get("totalInstanciasInferido"),
            "totalArquivosInferido": familia.get("totalArquivosInferido"),
            "intervalos": familia.get("intervalos"),
            "nivelEvidencia": familia.get("nivelEvidencia") or "inferido por template",
            "nota": familia.get("nota"),
        }

    def _resposta(self, tipo, termo, achados, limite, extras=None):
        resposta = {
            "consulta": tipo,
            "termo": termo,
            "total": len(achados),
            "mostrando": min(len(achados), limite),
            "itens": [self._publico(i, self.ligacoes_do_item(i, limite=5))
                      for i in achados[:limite]],
        }
        if extras:
            resposta.update(extras)
        return resposta

    def estatisticas(self):
        return {
            "itensIndexados": len(self.itens),
            "porRepositorio": dict(Counter(i["repositorio"] for i in self.itens)),
            "porPapelReal": dict(Counter(i["papelReal"] for i in self.itens)),
            "porEstadoConexao": dict(Counter(i["estadoConexao"] for i in self.itens)),
            "modulosDerivados": len({i["modulo"] for i in self.itens}),
            "gruposDuplicata": len(self.grupos),
            "palavrasChaveOcorrencias": len(self.palavras),
            "palavrasChaveDistintas": len({normalizar(p.get("palavraChave"))
                                           for p in self.palavras}),
            "ligacoesEntreModulos": len(self.ligacoes_modulos),
            "motoresCoracao": len(self.motores),
            "familiasInferidas": [self._familia_publica(f) for f in self.familias],
            "contaCoracaoDeclarada": self.conta_coracao,
            "bytesLidos": self.bytes_lidos,
            "arquivosLidos": len(self.arquivos_lidos),
            "tempoCargaSegundos": round(self.tempo_carga_s, 4),
            "fontes": self.fontes,
            "fontesAusentes": self.fontes_ausentes,
            "modoReal": ("consulta local sobre dados registrados; modulo/tema "
                         "sao derivados do caminho/tags; familia NANOBOOTS e "
                         "inferida e conta do coracao e declarada; nada aqui "
                         "prova absorcao operacional viva"),
        }


# ---------- HTTP (somente leitura, qualidade mínima) ----------
def servir(indice, porta):
    rotas = {
        "/stats": lambda q: indice.estatisticas(),
        "/buscar": lambda q: indice.buscar(q.get("q", [""])[0],
                                           int(q.get("limite", ["20"])[0])),
        "/modulo": lambda q: indice.por_modulo_consulta(
            q.get("nome", [""])[0], int(q.get("limite", ["20"])[0]),
            q.get("repo", [None])[0]),
        "/tema": lambda q: indice.por_tema(q.get("nome", [""])[0],
                                           int(q.get("limite", ["20"])[0])),
        "/palavra-chave": lambda q: indice.por_palavra_chave(
            q.get("q", [""])[0], int(q.get("limite", ["20"])[0])),
        "/ligacoes": lambda q: indice.ligacoes_do_modulo(q.get("modulo", [""])[0]),
        "/item": lambda q: indice.item_exato(q.get("repo", [""])[0],
                                             q.get("caminho", [""])[0]),
    }

    class Manipulador(BaseHTTPRequestHandler):
        def do_GET(self):
            url = urlparse(self.path)
            funcao = rotas.get(url.path)
            if not funcao:
                corpo = {"erro": "rota desconhecida", "rotas": sorted(rotas)}
                codigo = 404
            else:
                corpo, codigo = funcao(parse_qs(url.query)), 200
            dados = json.dumps(corpo, ensure_ascii=False).encode("utf-8")
            self.send_response(codigo)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(dados)))
            self.end_headers()
            self.wfile.write(dados)

        def log_message(self, *args):
            pass

    servidor = ThreadingHTTPServer(("127.0.0.1", porta), Manipulador)
    print(f"consulta colmeia em http://127.0.0.1:{porta}/stats "
          f"({len(indice.itens)} itens indexados)", file=sys.stderr)
    servidor.serve_forever()


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inventario", help="pasta do inventário vivo")
    parser.add_argument("--palavras", help="arquivo palavras-chave.json")
    parser.add_argument("--coracao", help="pasta do coração vivo")
    parser.add_argument("--limite", type=int, default=20)
    sub = parser.add_subparsers(dest="comando", required=True)
    sub.add_parser("stats")
    for nome in ("buscar", "modulo", "tema", "palavra-chave", "ligacoes"):
        p = sub.add_parser(nome)
        p.add_argument("termo")
    p = sub.add_parser("item")
    p.add_argument("repositorio")
    p.add_argument("caminho")
    p = sub.add_parser("servir")
    p.add_argument("--porta", type=int, default=8765)
    args = parser.parse_args(argv)

    indice = IndiceColmeia(args.inventario, args.palavras, args.coracao)
    if args.comando == "servir":
        servir(indice, args.porta)
        return 0
    inicio = time.perf_counter()
    if args.comando == "stats":
        resposta = indice.estatisticas()
    elif args.comando == "buscar":
        resposta = indice.buscar(args.termo, args.limite)
    elif args.comando == "modulo":
        resposta = indice.por_modulo_consulta(args.termo, args.limite)
    elif args.comando == "tema":
        resposta = indice.por_tema(args.termo, args.limite)
    elif args.comando == "palavra-chave":
        resposta = indice.por_palavra_chave(args.termo, args.limite)
    elif args.comando == "ligacoes":
        resposta = indice.ligacoes_do_modulo(args.termo)
    else:
        resposta = indice.item_exato(args.repositorio, args.caminho)
    resposta["tempoConsultaSegundos"] = round(time.perf_counter() - inicio, 4)
    print(json.dumps(resposta, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
