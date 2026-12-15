# HOME oficial — área central + holograma (2026-12-15)

Regra do Sensei: parar de criar projeto novo, concluir o pendente
direto na HOME oficial preservando 13 abelhas, nanoboots, relógio
planetário e menus RGB. Só conta concluído com código gravado,
publicado e testado no site.

## Frente 1 — Área central

Diagnóstico confirmado: o centro é `main > iframe#view`, a home vive
no `srcdoc` e o documento da home também está colado fora do iframe
(`#root`/`#root-beev13`), então o hero aparecia em toda página aberta.

Correção sem reescrever a HOME gigante (14,8 MB, risco de HTTP 413 e
de reverter #322/#323/#324): módulo no fim de
`grupo12-desenhos-bridge.js`, script que a HOME já carrega. Quando o
`#view` ganha `src` (página aberta), `body.crypy-conteudo-aberto`
esconde `#root`/`#root-beev13`/`#beesBox` e o iframe ocupa toda a
altura central. Voltar para a home (`srcdoc`) restaura o hero.
Nenhum elemento removido; menus/abelhas/relógio preservados.

Validação local: `node --check` OK; simulação com DOM falso —
home `aberto=false`, página aberta `aberto=true` com rolagem,
volta para home `aberto=false`.

## Frente 2 — Holograma na HOME (verificação)

O motor da PR #326 (`assets/crypy-nano-hologram-3d-pro.js`) **não**
está carregado na HOME — e não deve ser ligado por cima, porque a
HOME já tem o projetor oficial ligado e ativo no código:

- A HOME carrega `grupo12-desenhos-bridge.js`, que no carregamento
  injeta `nano-hologram-pro.js` e chama
  `CRYPY_PROJETOR_NANO.start({view, source: proSource})`.
- `nano-hologram-pro.js`: WebGL/GPU, reserva exclusiva até 100.000
  partículas adaptativa por FPS (começa leve), ativação com cursor
  parado por 3 segundos, sincronização 72 BPM, níveis 3D/4D/5D,
  Árvore da Vida, álbum de fotos, tokens BTC/ETH/USDT e 13 modelos
  geométricos do GRUPO 12. Status consultável em
  `CRYPY_PROJETOR_NANO.status()`.
- Desenhos reais no código: 12 fórmulas de desenho (`shape` 0–11),
  13 modelos geométricos (`mesh` 0–12) e 13 paletas — as combinações
  modelo×paleta são 169. Não foram encontrados "23 desenhos" como
  conjunto nomeado; nada foi inventado.
- Expansão até 1 milhão: não aplicada. Teto atual 100.000 adaptativo;
  subir exige validação de desempenho no navegador.

Conta oficial inalterada: 50.834.415. Nanoboots lógicos fechados.
Teste real no site após merge, com o Sensei.

## Bônus de 1 minuto (Sensei, 2026-12-15)

Após 1 minuto de projeção ativa, o projetor libera mais 13.000
partículas visuais da reserva exclusiva, somando ao nível atual sem
passar do teto de 100.000, uma vez por ativação. A queda automática
por FPS continua mandando. Regra validada localmente por simulação:
59s sem bônus, 60s +13.000, sem repetir, teto respeitado e queda
por FPS aplicada depois do bônus. População lógica fechada intocada.
