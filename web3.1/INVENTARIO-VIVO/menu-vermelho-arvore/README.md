# Menu vermelho em árvore — árvore completa

Pedido do Sensei (2026-12-15): colocar todo o menu vermelho em árvore, pois muitas HTMLs não apareciam por não estar em árvore.

## Diagnóstico (MODO REAL)
- Árvore antiga (`web3.1/crypy-tree-main.json`, gerada em 2026-12-06): 316 HTMLs.
- Runtime antigo escondia quase tudo: só pasta com inicial maiúscula fora do menu superior e nome fora do menu — apenas **2 de 316** apareciam na árvore.
- Universo atual com evidência: **437 HTMLs** (428 do registro vivo 2026-12-13 + 9 novos de 2026-12-14), em 91 pastas. **129 estavam fora da árvore antiga.**

## O que muda
- `crypy-tree-main.json` regenerado com as 437 HTMLs e suas pastas.
- Runtime sem os filtros que escondiam: toda pasta entra, arquivo da raiz entra em RAIZ, nome repetido no menu superior também aparece na árvore.
- Menu é só HTML: nenhuma DLL entra como página. Nada apagado, nenhuma página inventada.

## Pendentes nomeados
8 caminhos da árvore antiga sem registro atual (provável renomeação) ficaram fora para não criar link quebrado; decisão do Sensei se voltam. Lista no corpo da PR.
Conta oficial inalterada: 50.834.415. Nanoboots fechados.
