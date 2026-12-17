# Chat BABY estilo Muse — 2026-12-16

Pedido do Sensei: página completa de chatbot igual ao modelo Muse, com o BABY
animado no meio, usando a imagem enviada por ele
(`934307300_2208753436454219_9073100260000850186_n.webp`, personagem
preservado; cópia leve 640×960 embutida na página, qualidade zero).

Página: `web3.1/CRYPY-13-CHATBOOTS/chat-baby-muse.html`

- Layout Muse: conversas à esquerda, BABY animado no centro
  (flutua, fala ao responder, comemora, faíscas verdes), painel BABY/SOUL/
  MEMÓRIA à direita, compositor embaixo. Menus da colmeia preservados
  (runtime oficial carregado).
- Chat ligado de verdade: login Google (mesmo fluxo da HOME) →
  assistente BABY na NANOBEE (`/api/member/nanobee`) → inteligência
  NVIDIA provada em produção (`inference.state: tested`).
- Conversas salvas no espaço privado do usuário
  (`/api/member/storage`, chave `baby-chat-muse`); sem login, só neste
  aparelho e o chat pede login — nada inventado.
- Status da IA ao vivo via `/api/ai/status`, sem fingir conexão.
- Nada apagado; conta oficial inalterada 50.834.415.

## Animações do BABY (19, qualidade zero, lazy)

Seletor na página + rotação automática a cada 12s; trabalhando/comemorando
trocam sozinhas. Cada animação é um arquivo leve em
`web3.1/CRYPY-13-CHATBOOTS/baby-anim/<nome>.js` (320px, 10fps, sem áudio),
carregado só quando toca — a página abre leve.

- 6 novas da foto enviada: nova-1…nova-6
- Tamagotchi/dançando: dancando, com-fome, comendo, doente, dormindo,
  evoluindo, feliz, triste
- Variantes do avatar atual: parado, trabalhando, criando, comemorando,
  acordando
