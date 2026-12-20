# Sessão de negociação simulada — todos negociando (2026-12-20)

**Modo real seguro:** SIMULAÇÃO/TESTNET — sem dinheiro real, sem chave, sem ordem real. Resultado simulado não é lucro real nem recomendação de investimento.

Dados: klines públicos Binance 1h x1000 (BTC/ETH/BNB/ICP/SHIB), coletados 2026-12-20. Período UTC: 2026-11-09T00:00:00+00:00 a 2026-12-20T15:00:00+00:00 (1.000 candles de 1h, ~41 dias).

Regras duras: risco 0,5%/operação (LUCY/defesa 0,25%), stop 1% obrigatório antes da entrada, alavancagem máx 2x, perda máx 2%/dia com kill switch, taxa 0,04% + slippage 0,02% por lado. Saldo inicial fictício US$ 1.000 por participante.

Conta oficial dos nanoboots inalterada: **50.834.415**. Enxames por TIME, nenhum isolado.

## Ranking honesto da sessão

| # | Participante | Ativo/Estratégia | Retorno simulado | Ops | Acerto | Drawdown máx | Stops | Faltam p/ formatura (100 ops) |
|---|---|---|---|---|---|---|---|---|
| 1 | COSMOS | ICPUSDT/tendencia_mm | 15.37% | 55 | 20.0% | 8.01% | 35 | 45 |
| 2 | ALICE | ETHUSDT/tendencia_mm | 8.89% | 44 | 40.9% | 4.44% | 23 | 56 |
| 3 | NANOBEE | ETHUSDT/tendencia_mm | 8.89% | 44 | 40.9% | 4.44% | 23 | 56 |
| 4 | SVT | BTCUSDT/rompimento | 5.44% | 30 | 13.3% | 5.99% | 25 | 70 |
| 5 | CHAT | BTCUSDT/rsi_reversao | 3.87% | 50 | 30.0% | 4.14% | 35 | 50 |
| 6 | NANOBOOTS TIME DIÁRIO | ICPUSDT/rsi_reversao | 3.75% | 49 | 22.4% | 4.39% | 38 | 51 |
| 7 | NEXUS | BNBUSDT/tendencia_mm | 3.19% | 47 | 23.4% | 6.34% | 26 | 53 |
| 8 | NANOBOOTS TIME EXECUÇÃO SIMULADA | BNBUSDT/tendencia_mm | 3.19% | 47 | 23.4% | 6.34% | 26 | 53 |
| 9 | SHIBA INU | SHIBUSDT/rsi_reversao | 2.87% | 58 | 27.6% | 7.37% | 42 | 42 |
| 10 | LUCY | BTCUSDT/rsi_reversao | 2.0% | 50 | 30.0% | 2.08% | 35 | 50 |
| 11 | NANOBOOTS TIME RISCO | BTCUSDT/rsi_reversao | 2.0% | 50 | 30.0% | 2.08% | 35 | 50 |
| 12 | HERA | BNBUSDT/rompimento | 1.95% | 30 | 13.3% | 5.84% | 25 | 70 |
| 13 | NANOBOOTS TIME DEFESA | SHIBUSDT/tendencia_mm | 1.77% | 45 | 35.6% | 1.96% | 25 | 55 |
| 14 | ICP | ICPUSDT/rompimento | 1.52% | 33 | 18.2% | 4.84% | 25 | 67 |
| 15 | DOLA | BNBUSDT/rsi_reversao | -0.69% | 50 | 34.0% | 5.75% | 33 | 50 |
| 16 | BNB | BNBUSDT/rsi_reversao | -0.69% | 50 | 34.0% | 5.75% | 33 | 50 |
| 17 | BABY | BTCUSDT/tendencia_mm | -1.89% | 41 | 26.8% | 9.15% | 27 | 59 |
| 18 | CRYPYCOIN | BTCUSDT/tendencia_mm | -1.89% | 41 | 26.8% | 9.15% | 27 | 59 |
| 19 | UNION | ETHUSDT/rsi_reversao | -2.14% | 55 | 27.3% | 4.91% | 39 | 45 |
| 20 | MINI | ETHUSDT/rompimento | -7.32% | 36 | 11.1% | 12.66% | 31 | 64 |
| 21 | NANOBOOTS TIME PESQUISA | ETHUSDT/rompimento | -7.32% | 36 | 11.1% | 12.66% | 31 | 64 |

## Lições da sessão

- COSMOS liderou (+15,37% simulado, ICP tendência) mas com acerto de só 20% e drawdown 8,01%: poucos ganhos grandes pagaram muitos stops — lição de expectancy, não de certeza.
- ALICE e NANOBEE (+8,89%, ETH tendência) mostraram a estratégia mais consistente do período.
- LUCY e TIME RISCO (+2,0%) com risco metade: drawdown menor (2,08%) — defesa funciona como desenhado.
- BABY e CRYPYCOIN perderam -1,89% (BTC tendência) com drawdown 9,15%: aluno nº 1 ainda aprendendo, sem esconder.
- MINI e TIME PESQUISA perderam -7,32% (ETH rompimento, acerto 11,1%, drawdown 12,66%): rompimento neste período foi armadilha — próxima lição é filtro de rompimento falso.
- Disciplina 100% em todos: stop definido antes de cada entrada e kill switch respeitado. Ninguém formou ainda: faltam de 42 a 70 operações simuladas por participante para as 100 da formatura, além da prova teórica.

## Próximos treinos

1. MINI/TIME PESQUISA: módulo de rompimento falso e confirmação de volume.
2. BABY/CRYPYCOIN: tendência em BTC lateral — quando NÃO operar.
3. COSMOS: reduzir drawdown sem matar a expectancy (trailing stop em estudo).
4. Todos: repetir sessão em outro período/ativo para não decorar um mercado só; diário completo em sessao-2026-12-20.json.
