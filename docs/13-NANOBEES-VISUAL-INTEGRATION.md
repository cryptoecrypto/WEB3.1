# 13 nanobees visuais — integração WEB3.1

## Ativos verificados
As 13 imagens individuais estão em `assets-bee/bee1.jpeg` até `assets-bee/bee13.jpeg`. Embora tenham extensão histórica `.jpeg`, a assinatura dos arquivos é WebP; o runtime busca os bytes e cria blobs com MIME `image/webp` antes de exibi-los.

| Arquivo | Personagem |
|---|---|
| bee1.jpeg | MEL |
| bee2.jpeg | VIVA |
| bee3.jpeg | LUA |
| bee4.jpeg | FLOR |
| bee5.jpeg | FAÍSCA |
| bee6.jpeg | ECO |
| bee7.jpeg | LIA |
| bee8.jpeg | BIT |
| bee9.jpeg | PRISMA |
| bee10.jpeg | NOVA |
| bee11.jpeg | AURA |
| bee12.jpeg | LUCY |
| bee13.jpeg | BABY |

Também existem composições coletivas `COMEIA-BEE.jpeg` e `legion bee.jpeg`, além de uma captura de referência `Sem título.png`.

## Comportamento implementado
- As 13 personagens usam suas fotografias, em vez de cinco desenhos SVG genéricos.
- O enxame acompanha o mouse no desktop e o toque em dispositivos móveis.
- A personagem selecionada na galeria ocupa o centro; as demais orbitam com suavização e expansão durante o clique/toque.
- O painel mantém os 12 cursores e acrescenta uma galeria das 13 personagens.
- O botão global permite desligar e religar o enxame.
- Respeita `prefers-reduced-motion` e pausa a animação quando a página fica oculta.
- O motor visual não declara cognição independente: o motor cognitivo BABY continua separado.

## Cobertura dos nove índices raiz
`index.html` permanece sem alteração. O caminho legado do chat é resolvido por `dev/baby-chat-widget.js`. Os índices `index2.html` a `index8.html` já apontam para `dev/micro-clock.js`, agora resolvido pela ponte raiz. `index9.html` passa a carregar a mesma ponte.

## Limites
A integração depende de os arquivos de imagem e scripts estarem publicados no mesmo site/origem. A verificação por CI confirma estrutura e referências; a validação visual final precisa ser feita no domínio publicado em desktop e celular.
