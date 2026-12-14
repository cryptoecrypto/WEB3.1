#!/usr/bin/env python3
"""Testes locais da frente consulta — respostas reais dos dados registrados.

Rodar: python3 -m unittest testes_consulta -v
Ao final grava resultados-testes.json (números medidos) ao lado deste arquivo.
"""
import json
import threading
import time
import unittest
import urllib.request
from pathlib import Path

from consulta_colmeia import IndiceColmeia, servir

AQUI = Path(__file__).resolve().parent
MEDICOES = {}


def medir(nome, funcao):
    inicio = time.perf_counter()
    resultado = funcao()
    MEDICOES[nome] = {
        "milissegundos": round((time.perf_counter() - inicio) * 1000, 3),
        "total": resultado.get("total") if isinstance(resultado, dict) else None,
    }
    return resultado


class TestesConsulta(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        inicio = time.perf_counter()
        cls.indice = IndiceColmeia()
        MEDICOES["carga"] = {
            "segundos": round(time.perf_counter() - inicio, 4),
            "bytesLidos": cls.indice.bytes_lidos,
            "arquivosLidos": len(cls.indice.arquivos_lidos),
            "itensIndexados": len(cls.indice.itens),
            "palavrasChaveOcorrencias": len(cls.indice.palavras),
            "fontes": cls.indice.fontes,
            "fontesAusentes": cls.indice.fontes_ausentes,
        }

    @classmethod
    def tearDownClass(cls):
        (AQUI / "resultados-testes.json").write_text(
            json.dumps(MEDICOES, ensure_ascii=False, indent=2), encoding="utf-8")

    def test_contagens_registradas(self):
        stats = self.indice.estatisticas()
        # 4.443 item a item do registro + 6 arquivos do coração vivo.
        self.assertEqual(stats["itensIndexados"], 4449)
        self.assertEqual(stats["porRepositorio"], {
            "cryptoecrypto/HD-MATRIZ": 786,
            "cryptoecrypto/LUCY-DEFENDER": 2023,
            "cryptoecrypto/WEB3.1": 1640,
        })
        self.assertEqual(stats["gruposDuplicata"], 650)
        # 358 (WEB3.1 por módulo) + 17 (HD-MATRIZ) + 11 (LUCY-DEFENDER).
        self.assertEqual(stats["palavrasChaveOcorrencias"], 386)
        self.assertEqual(stats["ligacoesEntreModulos"], 422)  # 34 + 388
        self.assertEqual(stats["motoresCoracao"], 23)
        self.assertEqual(stats["fontesAusentes"], [])

    def test_consulta_por_modulo(self):
        r = medir("modulo web3.1/BABY-IA",
                  lambda: self.indice.por_modulo_consulta("web3.1/BABY-IA", 5))
        self.assertEqual(r["total"], 84)
        for item in r["itens"]:
            self.assertEqual(item["modulo"], "web3.1/BABY-IA")
            self.assertEqual(item["repositorio"], "cryptoecrypto/WEB3.1")
            self.assertTrue(item["caminho"].startswith("web3.1/BABY-IA/"))
            self.assertIn("papelReal", item)
            self.assertIn("evidencias", item)
            self.assertIn("ligacoes", item)

    def test_consulta_por_tema_quarentena(self):
        r = medir("tema quarentena",
                  lambda: self.indice.por_tema("quarentena", 5))
        self.assertEqual(r["total"], 89)
        self.assertTrue(all(i["papelReal"] == "quarentena" for i in r["itens"]))

    def test_tema_nanoboots_marca_inferido_e_declarado(self):
        r = medir("tema nanoboots",
                  lambda: self.indice.por_tema("nanoboots", 5))
        self.assertGreater(r["total"], 0)
        familia = r["familiasInferidas"][0]
        self.assertEqual(familia["familia"], "NANOBOOTS")
        self.assertEqual(familia["totalArquivosInferido"], 270231)
        self.assertIn("NAO e listagem integral", familia["nivelEvidencia"])
        self.assertEqual(r["contaCoracaoDeclarada"]["total"], 50559561)
        self.assertIn("declarada", r["contaCoracaoDeclarada"]["natureza"])

    def test_tema_motor_traz_os_23_registrados(self):
        r = medir("tema motor", lambda: self.indice.por_tema("motor", 5))
        self.assertEqual(len(r["motoresCoracao"]), 23)
        self.assertEqual(r["motoresCoracao"][0]["id"], "motor-01-central-pulso")

    def test_consulta_por_palavra_chave(self):
        r = medir("palavra-chave BABY",
                  lambda: self.indice.por_palavra_chave("BABY", 5))
        self.assertGreater(r["totalPalavrasChave"], 0)
        self.assertGreater(r["totalLigacoesEntreModulos"], 0)
        self.assertGreater(r["total"], 0)
        self.assertTrue(any("baby" in p["palavraChave"].lower()
                            for p in r["palavrasChave"]))

    def test_palavra_chave_com_destino_hd_matriz(self):
        r = medir("palavra-chave mapa",
                  lambda: self.indice.por_palavra_chave("mapa", 10))
        destinos = [p.get("destinoInterno") for p in r["palavrasChave"]]
        self.assertIn("mapa-colmeia.html", destinos)

    def test_item_exato_coracao_dll_e_pagina(self):
        r = medir("item nano-coracao.dll", lambda: self.indice.item_exato(
            "cryptoecrypto/WEB3.1", "nano-coração.dll"))
        self.assertTrue(r["encontrado"])
        # MODO REAL: .dll do coração é payload HTML, não DLL nativa.
        self.assertEqual(r["item"]["papelReal"], "pagina")
        ligacao = r["item"]["ligacoes"][0]
        self.assertEqual(ligacao["totalCaminhos"], 6)
        self.assertEqual(len(ligacao["outrosCaminhos"]), 5)

    def test_busca_bee_dll_com_ligacoes_de_duplicata(self):
        r = medir("buscar bee.dll", lambda: self.indice.buscar("bee.dll", 25))
        self.assertEqual(r["total"], 21)
        self.assertTrue(any(i["ligacoes"] for i in r["itens"]))

    def test_ligacoes_do_modulo(self):
        r = medir("ligacoes web3.1/BABY-IA",
                  lambda: self.indice.ligacoes_do_modulo("web3.1/BABY-IA"))
        self.assertGreater(r["total"], 0)
        for ligacao in r["ligacoes"]:
            self.assertIn("web3.1/BABY-IA",
                          (ligacao["deModulo"], ligacao["paraModulo"]))

    def test_consulta_negativa(self):
        r = medir("negativa xyzzy-inexistente-999",
                  lambda: self.indice.buscar("xyzzy-inexistente-999"))
        self.assertEqual(r["total"], 0)
        self.assertEqual(r["itens"], [])
        r2 = self.indice.por_palavra_chave("xyzzy-inexistente-999")
        self.assertEqual(r2["totalPalavrasChave"], 0)
        r3 = self.indice.item_exato("cryptoecrypto/WEB3.1", "nao-existe.xyz")
        self.assertFalse(r3["encontrado"])

    def test_servico_http_local(self):
        # Sobe o serviço real em thread daemon e consulta via HTTP.
        fio = threading.Thread(
            target=servir, args=(self.indice, 18765), daemon=True)
        fio.start()
        time.sleep(0.3)
        inicio = time.perf_counter()
        with urllib.request.urlopen(
                "http://127.0.0.1:18765/tema?nome=quarentena&limite=2",
                timeout=5) as resposta:
            dados = json.loads(resposta.read().decode("utf-8"))
        MEDICOES["http GET /tema?nome=quarentena"] = {
            "milissegundos": round((time.perf_counter() - inicio) * 1000, 3),
            "total": dados["total"],
        }
        self.assertEqual(dados["total"], 89)
        with urllib.request.urlopen("http://127.0.0.1:18765/stats",
                                    timeout=5) as resposta:
            stats = json.loads(resposta.read().decode("utf-8"))
        self.assertEqual(stats["itensIndexados"], 4449)


if __name__ == "__main__":
    unittest.main(verbosity=2)
