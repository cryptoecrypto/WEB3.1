# Sincronização dos dois museus — 2026-12-16

Pedido do Sensei: o Museu MV estava com poucas fotos e precisa absorver
as fotos do Museu Digital / Árvore da Vida. Sincronizar os dois museus.

## Auditoria (main `94706bbb`, leitura fresca)

- Os dois museus já carregam o mesmo script compartilhado
  `web3.1/INVENTARIO-VIVO/crypy-inventario-vivo-museus.js` e já ouvem o
  evento `crypy:arvore-acervo` com `window.CRYPY_INVENTARIO_VIVO.colecao`:
  o MV alimenta os 12 quadros do hall + miniaturas dessa coleção (rotação
  de 15 s) e o Museu Digital mescla a coleção com os assets próprios.
- Fonte única: catálogo da Árvore da Vida + listagem viva da pasta
  `web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA` (absorção automática de foto nova,
  cache de 10 min, fallback para o catálogo). Inventário vivo registra
  544 arquivos catalogados, 519 imagens únicas por conteúdo, 25 cópias
  preservadas sem repetição. Identificação só com referência; sem
  referência fica ACERVO/sem identidade confirmada. Nenhuma foto inventada.
- Causa das poucas fotos no MV: os caminhos do inventário e do catálogo
  eram relativos à página (`../INVENTARIO-VIVO/...`, `../ALBUM-...`).
  Aberto dentro da HOME (iframe/srcdoc, location na raiz), o caminho
  quebrava, a coleção nunca chegava e os quadros ficavam "Espaço
  reservado".

## Correção

- Caminhos nascem do próprio script (`document.currentScript.src`), com
  candidatos em ordem: pasta do script → relativo à página → absoluto
  `/web3.1/...`. O primeiro que responder define a base do álbum, então
  as URLs das fotos também nascem certas em qualquer contexto.
- Mesma fonte nos dois museus, qualidade mínima preservada: 12 fotos por
  página, lazy + async, rotação pausável de 15 s.
- Versão do script nos dois HTMLs: `?v=museus-sync-1` (sem cache velho).

## Validação local

- `node --check` no script: OK.
- Harness de resolução de caminhos (página direta e dentro da HOME):
  2/2 OK — no contexto da HOME o caminho antigo apontava para
  `/INVENTARIO-VIVO/...` (inexistente) e o novo aponta para
  `/web3.1/INVENTARIO-VIVO/...`.
- Diff mínimo: 1 script + 1 linha de versão em cada HTML. Nada apagado,
  conta oficial inalterada.

## Pendente

Publicação em branch + PR e teste no site (MV com quadros cheios,
miniaturas e galeria; Museu Digital idem) quando a cota do GitHub
voltar — a leitura de 2026-12-16 bateu HTTP 429 e a frente parou sem
insistir, pela regra.
