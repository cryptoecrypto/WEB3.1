# Menu — temas e abelhas com conteúdo real

Pedido do Sensei (2026-12-15), vendo o menu ao vivo: as seções "temas"
(tema atual/1/2/3) e "abelhas — no final" (só "ver abelhas no final")
estavam pobres — "aqui vc troca coloca mais conteudo".

## O que entrou
- **Temas:** os 4 nomeados pelo Sensei no sistema RGB de 12 temas —
  Padrão CRYPY (verde #55d98b + preto absoluto #000000), Women
  (rosa/branco), Purple and Black, Yellow Cat — clicáveis, aplicando a
  cor nas variáveis `--green`/`--gold` da página e lembrando a escolha.
  Os outros 8 temas ficam nomeados como pendentes: aguardando nome e
  cor do Sensei, nada inventado.
- **Abelhas:** as 13 oficiais com o papel de cada uma (ALICE, DOLA,
  CHAT, MINI, NEXUS, SVT, UNION, HERA, COSMOS, BNB, CRYPYCOIN, ICP,
  SHIBA INU), botão "ver abelhas no final" preservado, link das 13
  juntas (13 IA Sentinela) e página do NEXUS onde ela existe. Página
  individual das demais não existe com esse nome na árvore — não foi
  inventada.
- O conteúdo entra nas caixas da home (temas/abelhas) quando presentes
  e também como grupos TEMAS / ABELHAS no painel do menu.

## Validação
`validar-temas-abelhas.py`: OK — 4 temas nomeados + 8 pendentes,
13 abelhas, links conferidos na árvore, 0 DLL, 0 saídas externas.
`node --check` OK. Conta oficial inalterada: 50.834.415.
Nanoboots fechados. Nada apagado.

## Ajuste 2026-12-15 — abelhas no menu azul, configuração azul
Sensei: "abelhas fica no menu azul" e "existe 2 configurações uma
vermelha e outra azul". A seção das abelhas saiu do painel do menu e
da caixa do lateral vermelho: o runtime move a caixa "abelhas — no
final" da home para o painel azul (direito, `mirror-right`) e, onde
não há caixa, cria a seção "abelhas — as 13 oficiais" no azul.
Temas ficam onde estavam. No azul entra também a **configuração
azul — abelhas**: configuração dos grupos (`GRUPO-CONFIG.html`) e os
13 grupos bee (Grupo 1 Cursor Config Mínimo, Grupo 4 Config, demais
grupos), nome→página HTML existente na árvore, sem segredo exposto e
sem página inventada. A configuração vermelha (colmeia, sem abelhas)
é frente própria. Nada apagado: a caixa é movida no DOM, arquivos
preservados.
