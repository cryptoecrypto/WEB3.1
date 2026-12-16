# Performance da colmeia — conexão e lag (Sensei, 2026-12-16)

Qualidade zero padrão, teto liberado só se o FPS aguentar. Sem remover
conteúdo, sem quebrar visual, abelhas/menus RGB/relógio preservados.
Espelho exato não mexido (aguardando enxame certo do Sensei).

## Medido antes (local)

- `densify` preenchia 159.000 pontos (4,85 MB) a cada troca de fonte,
  mesmo com nível inicial de 5.200: ~5,46 ms só de preenchimento +
  upload de 4,85 MB para a GPU (x2 buffers).
- `touch()` reiniciava timer + limpava canvas a cada `pointermove`
  (centenas por segundo): 600 moves = 600 reinícios.
- `enabled()` fazia `new URL` a cada frame; `relayout` media layout a
  cada evento de scroll; escritas de style a cada frame.
- Ponte construía 6.000 pontos mortos do feed antigo a cada foto e
  buscava o catálogo sem cache forçado.

## Depois

- Densify sob demanda: nível 5.200 → 26.000 pontos (0,79 MB, ~0,48 ms);
  sobe só quando o FPS sustenta nível maior, até o teto liberado.
- Touch barato: 600 moves = 37 reagendamentos; ativo continua sumindo
  na hora ao mexer.
- Cache de `enabled()`, relayout via rAF, style só na transição,
  DPR máximo 1,15, crescimento de nível gentil (+3.000) e queda rápida
  (x0,70) contra oscilação de FPS.
- Catálogo com `force-cache`, construção morta removida, script com
  versão nova `?v=home-performance-1` (sem cache velho).

Conta oficial inalterada: 50.834.415. Nanoboots lógicos fechados.
