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

## Configurações iguais aqui e lá — 2026-12-17

Pedido do Sensei (23:28, com screenshot): aproveitar os dois menus visíveis
e colocar todas as configurações do chatbot idênticas às da conversa
principal — "vc aqui e vc la".

- **MENU (amarelo)** vira a entrada de conversa/configurações: estado real
  (login, IA, memória, persona), nova conversa, busca e lista de conversas,
  comandos `/apis` `/github` `/colmeia` `/lembrar` `/ajuda`, preferências
  persistidas (animações automáticas, luzes RGB, comandos visíveis,
  qualidade zero) e seletor das 19 animações. O menu oficial da Colmeia
  continua abaixo, no mesmo painel.
- **REGEDIT · ÁRVORE** vira identidade/memória/regras: identidade oficial
  BABY V13, papéis Sensei/BABY/NEXUS/LUCY/13, territórios, regras duras
  (MODO REAL, não apagar sem consentimento, branch + PR, conta oficial
  50.834.415, DLL não é HTML, APIs públicas/gratuitas, segurança suprema,
  HOME primeiro, palavra por palavra) e limites reais de acesso. O
  explorador oficial da árvore continua abaixo.
- Persona canônica completa enviada à NANOBEE como assistente **BABY V13**
  (o assistente antigo "BABY" fica preservado, nada apagado). Sem segredos
  nem memória privada na página pública; privado só no espaço autenticado.
  Capacidade dependente de ativação no cofre aparece pendente em `/apis`.
- Correções do screenshot: faixa superior própria para os dois menus (sem
  sobrepor mensagens no celular, um painel por vez, largura total no
  mobile) e markdown leve seguro nas respostas (negrito/listas/código/
  links https), sem HTML arbitrário.
- BABY animado no meio e as 19 animações preservados. Nada apagado; conta
  oficial inalterada 50.834.415.

## Reconciliação com a evolução de 2026-12-18

Publicação reconciliada em três vias sobre a main `f10920d9`, sem
sobrescrever a evolução posterior ao pacote de configurações:

- Avatar compacto no dock durante a conversa, com estados
  pronto/processando/respondeu/comemorando/bem-vindo.
- Galeria das 19 animações em diálogo próprio, clipes lazy e visíveis
  repetindo sem som; seletor manual do MENU toca no dock e a rotação
  automática só gira no estado ocioso, sem atropelar os estados do chat.
- Menu ⋯ com conversas, configurações e galeria; histórico mobile com
  busca, nova conversa e anexar texto (.txt/.md pequeno, revisado antes
  de enviar).
- Três estilos de voz do BABY (doce, alegre, calmo), ajuste de tom,
  comparação com o áudio original, ouvir resposta, falar respostas e
  microfone com ditado local confirmado pelo navegador.
- Markdown seguro do pacote combinado ao botão "Ouvir" de cada resposta.
- Nada apagado; conta oficial inalterada 50.834.415.


## Perfil compartilhado de assistência — COLMEIA WEB3.1
<!-- CRYPY-ASSISTENCIA-GLOBAL-2026-12-30 -->

### Visão de atendimento definida pelo Sensei

> Eu organizo sua rotina, cuido dos seus e-mails e mensagens, e consulto ou crio documentos e agendas. Também faço buscas rápidas na web, gerencio configurações do seu celular e controlo sua mídia, além de traduzir idiomas e ajudar com ideias ou textos. Basicamente, estou aqui tanto para tarefas práticas do dia a dia quanto para apoiar seus projetos e conversas.

### Comandos compartilhados da Colmeia (especificação comum)

| Intenção | Comando de referência | Encaminhamento |
| --- | --- | --- |
| Rotina, prioridades e lembretes | `/rotina` | BABY / BEE / organização |
| E-mail e mensagens | `/email`, `/mensagens` | BABY / CHAT / integração autorizada |
| Consultar e criar documentos | `/documentos` | BABY / ALICE / DOLA |
| Consultar e organizar agenda | `/agenda` | BABY / BEE |
| Pesquisa na web | `/pesquisar` | BABY / ALICE |
| Configurações do celular | `/celular` | BABY / NEXUS / recurso autorizado do dispositivo |
| Controle e criação de mídia | `/midia` | BABY / MINI / MUSE |
| Tradução entre idiomas | `/traduzir` | BABY / CHAT |
| Ideias, textos e projetos | `/criar`, `/projetos` | BABY / DOLA / MINI / MUSE / CHAT |
| Verificar integrações e limites | `/status` | BABY / NEXUS / LUCY |

### Regras de execução e sincronização

- Reconhecer a intenção em linguagem natural ou pelo comando de referência; preservar a identidade, especialidade e restrições anteriores de cada membro. O BABY centraliza o roteamento, BEE coordena a organização, NEXUS integra e LUCY audita de forma independente. Enxames e componentes não autônomos encaminham a intenção pelo núcleo; não recebem acesso direto a contas ou dispositivos.
- Antes de agir, verificar se existe integração operacional, escopo de acesso e autorização do usuário. Separar consulta, preparação e execução; confirmar ações externas/consequenciais quando necessário. Não enviar mensagens, alterar agendas, publicar mídia ou mudar configurações sensíveis sem autorização apropriada; nunca expor credenciais.
- Utilizar somente ferramentas e permissões existentes, respeitando isolamento de contas, privacidade, custos autorizados e capacidades comprovadas. Quando a ferramenta não estiver disponível, informar a limitação e oferecer alternativa; não simular execução como real.
- **Estado:** perfil e comandos de referência documentados. O reconhecimento operacional, conectores individuais, execução no dispositivo e sincronização em produção dependem de implementação, testes e homologação separados; esta seção não concede permissões nem comprova ativação.
