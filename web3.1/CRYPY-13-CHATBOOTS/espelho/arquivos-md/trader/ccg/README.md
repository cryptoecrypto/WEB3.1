# CCG no BABY TRADER 👶💚🪙

Pedido do Sensei em 2026-12-20: "Colocar a CCG tambem".

## O que é a CCG aqui
- **CCG é a moeda interna fictícia da colmeia.** Sem valor real, sem
  blockchain, sem conversão para dinheiro, cripto ou qualquer bem.
  Não se compra, não se vende, não se saca.
- No BABY TRADER ela é o **saldo de treino**: todo agente, enxame de
  nanoboots e usuário começa com **10.000 CCG** (saldo inicial histórico
  da colmeia) e negocia só em simulação/testnet.
- Resultado de sessão simulada entra em CCG: retorno % da sessão sobre
  os 10.000 CCG iniciais. Perder na simulação perde CCG de treino —
  é a lição, sem machucar bolso nenhum.

## Recompensas de treino (teto e anti-farm)
| Conquista | CCG | Regra |
|---|---|---|
| Quiz do curso aprovado | até **250** | proporcional à nota; 1x por quiz por conta, com espera de 7 dias para repetir |
| Módulo do curso concluído | 100 | 1x por módulo (8 módulos) |
| Sessão simulada com disciplina 100% | 50 | 1x por sessão registrada |
| Diário completo revisado | 25 | 1x por sessão |
| Formatura (≥100 ops + prova teórica) | 1.000 | 1x na vida da conta |
| Teto diário de recompensas | 500/dia | acima disso, registra sem creditar |

Recompensa nunca vem de "lucro prometido": vem de estudo, disciplina e
diário — comportamento de profissional, não aposta.

## Ledger auditável
- `ccg_ledger.py` — motor: contas, lançamentos append-only com hash
  encadeado (cada lançamento carrega o hash do anterior), chave de
  idempotência (repetir o mesmo lançamento não duplica), saldo nunca
  negativo por recompensa/ajuste, transferência entre contas proibida
  por padrão (anti-fraude/mercado paralelo).
- `ledger-2026-12-20.json` — ledger real da primeira sessão: 21 contas
  (BABY, as 13, LUCY, NANOBEE e 5 enxames TIME de nanoboots), saldo
  inicial, resultado da sessão em CCG e recompensa de disciplina.
- `ranking-ccg.json` — ranking por saldo CCG, gerado do ledger.
- Auditoria: `python3 ccg_ledger.py auditar ledger-2026-12-20.json`
  confere a cadeia de hashes e recalcula todos os saldos.

## Regras anti-fraude
1. Lançamento só com origem registrada (sessão, quiz, módulo, formatura)
   e chave única — duplicado é recusado.
2. Sem transferência entre usuários/agentes; CCG não circula como moeda.
3. Tetos por conquista e por dia; quiz com espera entre tentativas.
4. Ledger append-only: corrigir é lançar estorno referenciando o
   lançamento original, nunca apagar/editar (regra da colmeia).
5. LUCY audita a cadeia; divergência de hash congela recompensas até
   revisão do Sensei/NEXUS.
6. Saldo CCG não compra vantagem em negociação real futura nem vira
   critério de dinheiro real — formatura e risco mandam, CCG celebra.

## Estado honesto (MODO REAL)
- Implementado e testado localmente: motor, ledger da sessão de
  2026-12-20, ranking e auditoria.
- Painel: trecho pronto em `painel-ccg-snippet.html` para a próxima
  publicação — o painel atual está publicando agora e não foi tocado.
- Usuário logado: conta CCG por usuário entra no espaço privado do
  membro quando ligar ao backend; aqui o modelo já prevê `usuario:<id>`.
