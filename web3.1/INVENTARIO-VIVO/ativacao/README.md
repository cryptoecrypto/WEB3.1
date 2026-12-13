# Ativação da colmeia — pontes A–G 👶💚

Autorizado pelo Sensei em 2026-12-13 ("autorizado pode aplicar").
Regra do Sensei: **só vale ligando TODAS que existem na colmeia.**
MODO REAL: número só com evidência, nada inflado.

## Níveis de evidência (não misturar)

| Nível | O que prova | Quantidade |
|---|---|---:|
| conectado-estrutural-validado | ponteiro repo/caminho/blob/papel conferido item a item no registro vivo | 4.174 itens (32 anteriores + 4.142 novos; inclui as 22 HD-MATRIZ com código lido, subconjunto sem dupla contagem) |
| conectado-estrutural-inferido | família NANOBOOTS por template/intervalos, selo inferido mantido | 257.049 |
| contagem-declarada-validada | nanoboots da home 13 × 299.169; **não** são execuções individuais | 3.889.197 |
| validado-operacional | prova viva (execução, resposta, navegador) | **0 comprovados nesta rodada** |

Total ligado (estrutural/declarado): **4.150.420** de **4.163.871**.
Faltam **13.451** = 6.671 decisão do Sensei + 6.691 ponte futura + 89 quarentena (só catálogo).

## Pontes

- **A** consumidor/validador do registro + ponteiros — 4.142 itens (`ativacao-itens-*.json`, `verificar-ativacao.py`)
- **B** dados/config/registro/estilo/mídia consumidos pelo registro — 1.830 itens
- **C** catálogo de páginas/payloads por ponteiro, fora do menu do NEXUS — 1.507 itens; payload renomeado abre como página, nunca como script/style/JSON
- **D** harness de scripts/testes (manifest da bancada) — 805 itens; produção de backend continua decisão do Sensei
- **E** resolvedor NANOBOOTS por template — 257.049 inferidos (`nanoboots-resolver.json`)
- **F** validação fechada da home — 3.889.197 declarados (`home-nanoboots.json`)
- **G** refresh de evidência dos 32 + 22 HD-MATRIZ (`evidencias-32-e-22.json`)

## Honestidade

Estrutural validado **não** é operacional: parse de conteúdo, import em
sandbox, página aberta no navegador e workflow verde são a próxima
validação; item que falhar lá é rebaixado com motivo. Cânone GRUPO4×GRUPO5,
`App.tsx`, backend/hospedagem/token/orçamento/OAuth e destino dos binários
**não** foram decididos aqui. Nada apagado, originais intactos, main
intocada. Reversão: remover esta pasta `ativacao/`.

Validar: `python3 verificar-ativacao.py` (somente leitura).
