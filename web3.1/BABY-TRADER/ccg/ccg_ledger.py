#!/usr/bin/env python3
"""Ledger CCG do BABY TRADER — moeda interna fictícia da colmeia.

Sem valor real, sem blockchain, sem conversão. Append-only com hash
encadeado, idempotência, tetos de recompensa e auditoria.
Uso:
  python3 ccg_ledger.py gerar-sessao   # gera ledger+ranking da sessão 2026-12-20
  python3 ccg_ledger.py auditar ledger-2026-12-20.json
"""
import hashlib, json, sys
from pathlib import Path

SALDO_INICIAL = 10_000.0
TETO_DIA_RECOMPENSA = 500.0
RECOMPENSAS = {  # tipo: (valor_max, uma_vez_por)
    "quiz": (250.0, "quiz"), "modulo": (100.0, "modulo"),
    "disciplina_sessao": (50.0, "sessao"), "diario_revisado": (25.0, "sessao"),
    "formatura": (1000.0, "vida"),
}
AVISO = "CCG é moeda interna fictícia da colmeia: sem valor real, sem blockchain, sem conversão."


def _hash(prev, entry):
    raw = prev + json.dumps(entry, sort_keys=True, ensure_ascii=False)
    return hashlib.sha512(raw.encode()).hexdigest()


class Ledger:
    def __init__(self):
        self.entries, self.keys, self.saldos = [], set(), {}

    def lancar(self, conta, valor, tipo, origem, chave, data="2026-12-20"):
        if chave in self.keys:
            raise ValueError(f"lançamento duplicado recusado: {chave}")
        if tipo in RECOMPENSAS and valor > RECOMPENSAS[tipo][0]:
            raise ValueError(f"recompensa {tipo} acima do teto {RECOMPENSAS[tipo][0]}")
        if tipo == "transferencia":
            raise ValueError("transferência de CCG proibida (anti-fraude)")
        novo = round(self.saldos.get(conta, 0.0) + valor, 2)
        if novo < 0:
            raise ValueError(f"saldo CCG negativo recusado: {conta}")
        e = {"n": len(self.entries) + 1, "data": data, "conta": conta,
             "valor_ccg": round(valor, 2), "tipo": tipo, "origem": origem,
             "chave": chave, "saldo_apos_ccg": novo}
        e["hash"] = _hash(self.entries[-1]["hash"] if self.entries else "GENESIS", e)
        self.entries.append(e); self.keys.add(chave); self.saldos[conta] = novo
        return e

    def abrir_conta(self, conta):
        return self.lancar(conta, SALDO_INICIAL, "saldo_inicial",
                           "abertura de treino BABY TRADER", f"abertura:{conta}")

    def resultado_sessao(self, conta, retorno_pct, sessao):
        pnl = round(SALDO_INICIAL * retorno_pct / 100.0, 2)
        return self.lancar(conta, pnl, "resultado_simulacao",
                           f"sessão simulada {sessao} ({retorno_pct:+.2f}%)",
                           f"sessao:{sessao}:{conta}")

    def recompensa(self, conta, tipo, valor, origem, chave):
        return self.lancar(conta, valor, tipo, origem, chave)


def auditar(path):
    d = json.load(open(path)); prev, saldos = "GENESIS", {}
    for e in d["lancamentos"]:
        h = e.pop("hash")
        assert _hash(prev, e) == h, f"hash divergente no lançamento {e['n']}"
        saldos[e["conta"]] = round(saldos.get(e["conta"], 0) + e["valor_ccg"], 2)
        assert saldos[e["conta"]] == e["saldo_apos_ccg"], f"saldo divergente {e['n']}"
        prev = h
    print(f"OK: {len(d['lancamentos'])} lançamentos, {len(saldos)} contas, cadeia íntegra.")
    return saldos


def gerar_sessao():
    base = Path(__file__).resolve().parent.parent
    sessao = json.load(open(base / "sessoes/sessao-2026-12-20.json"))
    led = Ledger()
    for r in sessao["ranking"]:
        conta = r["participante"]
        led.abrir_conta(conta)
        led.resultado_sessao(conta, r["retorno_pct_simulado"], "2026-12-20")
        if r["disciplina_pct"] == 100.0:
            led.recompensa(conta, "disciplina_sessao", 50.0,
                           "disciplina 100% na sessão 2026-12-20",
                           f"disciplina:2026-12-20:{conta}")
    out = {"moeda": "CCG", "aviso": AVISO, "saldo_inicial_ccg": SALDO_INICIAL,
           "lancamentos": led.entries}
    (Path(__file__).parent / "ledger-2026-12-20.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=1))
    ranking = [{"posicao": i + 1, "conta": c, "saldo_ccg": s}
               for i, (c, s) in enumerate(sorted(led.saldos.items(), key=lambda x: -x[1]))]
    (Path(__file__).parent / "ranking-ccg.json").write_text(json.dumps(
        {"moeda": "CCG", "aviso": AVISO, "ranking": ranking}, ensure_ascii=False, indent=1))
    for r in ranking:
        print(f"{r['posicao']:>2}. {r['conta']:<38} {r['saldo_ccg']:>10.2f} CCG")
    auditar(Path(__file__).parent / "ledger-2026-12-20.json")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "auditar":
        auditar(sys.argv[2])
    else:
        gerar_sessao()
