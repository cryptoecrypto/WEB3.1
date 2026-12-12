# CRYPY — Inventário inicial das configurações dos 13 grupos

Repositório: `cryptoecrypto/WEB3.1`  
Escopo desta etapa: os 13 HTMLs de `BEE-GRUPOS/` na raiz do repositório.  
Meta oficial: 13 grupos × 23.013 agentes = **299.169 agentes**.

## Espelhamento dos arquivos

Os mesmos 13 HTMLs aparecem em três caminhos do repositório: `BEE-GRUPOS/`, `web3.1/BEE-GRUPOS/` e `web3.1/CRYPY-13-CHATBOOTS/BEE-GRUPOS/`. A comparação dos 13 SHAs confirmou que os três conjuntos são cópias byte a byte idênticas no branch `main`; portanto, são 13 fontes únicas espelhadas em três diretórios, não 39 implementações independentes. Esta proposta mantém `BEE-GRUPOS/` como diretório canônico da primeira etapa.

## Regra de integração

- Uma única fonte de configuração global.
- Os 13 motores permanecem independentes e preservam suas funções.
- Configuração global define limites e valores comuns; configuração específica do grupo continua disponível como parâmetro local.
- Não converter orçamento de partículas em contagem lógica de agentes.
- Não adicionar 13 líderes ao total oficial de 299.169.
- Não apagar, substituir ou reformatar os HTMLs originais durante a integração.
- Nenhum controle pode ser declarado aplicado ao motor sem adaptador e teste funcional.

## Inventário por grupo

| Grupo | HTML | Configurações encontradas |
|---:|---|---|
| 1 | GRUPO1-cursor-config-minimo.html | LEGION/SUPER/SAIR DAS 13/VOO SINCRONIZADO/BIG-BANG-BEE; MINIMO/MEDIO/ALTO/NVIDIA; velocidade, tamanho, inatividade, FPS, quantidade de nanobots, holograma/intensidade, núcleo, rastros, aprendizado, evitar repetição, forma, modo de liberação. |
| 2 | GRUPO2.html | Portal COLMEIA e script LEGION-BEE incorporado; contém bundle grande e conteúdo de portal, requer separação cuidadosa dos parâmetros nativos. |
| 3 | GRUPO3.html | Canvas RGB; 13 agentes, 13.000 nanobots, taxa de liberação 1.000, velocidade por grupo, LOD/FPS, mouse e ciclo RGB. |
| 4 | GRUPO4.html | Aplicação/bundle React com dados individuais das abelhas, velocidade, pausa/reação e estados; preservar o modelo nativo. |
| 5 | GRUPO5.html | Sprites das 13 abelhas, tamanho 28 px, velocidade inicial ±0,6 px/frame, mudança aleatória de direção (1%), limite de tela, hover 1,8× e clique. O HTML contém duplicação e bundle incorporado. |
| 6 | GRUPO6.html | NANO-CLOCK/relógio e temporização com bundle visual grande. |
| 7 | GRUPO7.html | Camaleão: leitura/adaptação de cor ambiente, troca e auditoria. |
| 8 | GRUPO8.html | LUCY: sentinela, alertas, estados de ameaça, simulação de defesa e auditoria. |
| 9 | GRUPO9.html | Nano Render: 13 grupos, 23.013 por grupo, total 299.169; níveis econômico/avançado/extremo (2.600/6.500/12.000), microfone, música, pausa, concentração/liberação, bandas de áudio, relógio/data e auditoria. |
| 10 | GRUPO10.html | 13 mini abelhas, 6.000 pontos visuais, agrupar/desagrupar, explodir/concentrar, três escalas, ciclo visual de 2,5 s, mouse/toque e auditoria. |
| 11 | GRUPO11.html | CRYPY-NANO-RENDER: níveis econômico/avançado/extremo, 2.600/6.500/12.000, microfone, música, pausa, concentração/liberação, graves/médios/agudos, relógio/data e auditoria. |
| 12 | GRUPO12.html | Camaleão + polvo: gerar imagem, auto ligado, seis formas, 6.000 partículas, 85% tons da cor predominante/15% brilho, camuflagem, galeria e código. |
| 13 | GRUPO13.html | Calculadora, modo harmônico, aprendizado, nanoboot, auditoria, histórico e visualização de código. |

## Inventário de motores e registros (correção)

| Indicador | Quantidade | Estado / interpretação |
|---|---:|---|
| Grupos oficiais | 13 | Estrutura fixa |
| Abelhas principais | 13 | Identidades da Colmeia |
| Motores previstos por abelha | 13 | Arquitetura/meta declarada |
| Instâncias de motores previstas | **169** | 13 × 13; não significa cadastro ou ativação comprovados |
| Identidades de abelhas no manifesto consultado | 13 | Registros de identidade em `assets/crypy-bee-registry.v1.json` |
| Registros individuais de motor nesse manifesto | **0** | O manifesto contém identidades de abelhas, não IDs de motores |
| Motores ativos verificados | Não auditado | Não inferir atividade a partir de cadastro ou identidade |
| Vínculos/heartbeats de motor verificados | Não auditado | Exige auditoria dos registros e runtime |
| Pastas NANOBOT identificadas anteriormente | 1.578 | Contagem preliminar histórica; não é total definitivo nem contagem de motores |

**Regra de contabilidade:** separar sempre (1) motores previstos, (2) motores cadastrados com ID próprio, (3) motores ativos com heartbeat recente e (4) motores testados. Não somar as 13 identidades da Colmeia, os 15 destinatários do registro de apoio, orçamentos de partículas ou pastas NANOBOT como se fossem registros de motores. O manifesto atual de abelhas não é um registro de motores.

## Auditoria numérica e bloqueio de resposta (12/12/2026)

Padrão canônico: **13 grupos × 23.013 agentes = 299.169 agentes**; **13 abelhas principais × 13 motores = 169 motores previstos**. O total oficial não adiciona 13 líderes novamente. Orçamento de partículas continua separado da contagem lógica.

| Grupo | Resultado da leitura do HTML | Estado do manifesto |
|---:|---|---|
| 1 | Modos legados 8.977 e 13.728 | BLOQUEADO — divergência |
| 2 | Modelos legados 8.977 e 13.728 | BLOQUEADO — divergência |
| 3 | Sem declaração legível suficiente da contagem lógica | PENDENTE |
| 4 | Sem declaração legível suficiente da contagem lógica | PENDENTE |
| 5 | Sem declaração legível suficiente da contagem lógica | PENDENTE |
| 6 | Declara 23.013 no núcleo; total global não comprovado | PENDENTE |
| 7 | Rotina soma 23.013 × 13 = 299.169 | APROVADO POR DECLARAÇÃO |
| 8 | Rotina soma 23.013 × 13 = 299.169 | APROVADO POR DECLARAÇÃO |
| 9 | Exibe 299.182 ao somar 13 líderes | BLOQUEADO — divergência |
| 10 | Auditoria exibe 299.182 | BLOQUEADO — divergência |
| 11 | Cabeçalho/auditoria exibem 299.182 | BLOQUEADO — divergência |
| 12 | Declara 299.169 como população lógica | APROVADO POR DECLARAÇÃO |
| 13 | Exibe 299.182 como total geral | BLOQUEADO — divergência |

### Gate de resposta — cobertura parcial

Foi criado o manifesto `assets/crypy-hive-group-gate.v1.json` e o verificador `assets/crypy-hive-group-gate.v1.js`. A proteção fail-closed foi inserida em 10 dos 13 HTMLs da pasta canônica `BEE-GRUPOS/`: grupos 1, 3, 4 e 7–13. Os grupos 2, 5 e 6 são bundles grandes e a atualização falhou no conector; permanecem sem gate. As cópias espelhadas também não foram atualizadas. Portanto, **a regra ainda não está garantida em todos os arquivos**.

Os grupos 7, 8 e 12 estão liberados apenas pela consistência das declarações lidas; isso não comprova execução real de 23.013 instâncias. Os grupos pendentes e divergentes permanecem bloqueados nos HTMLs em que o gate foi instalado. Testes em navegador, heartbeat, vínculos de motor e execução real ainda não foram validados.

## Conflitos que não podem ser apagados

1. **RGBPW:** `COLMEIA-RGBPW.md` registra 13 s por grupo/65 s por ciclo; a decisão mais recente aprovada pelo usuário é 37,8 s por grupo/189 s por ciclo. A decisão mais recente é o padrão; a especificação antiga fica registrada como divergência histórica.
2. **Contagem:** alguns HTMLs exibem 299.182 ao somar 13 líderes. O total oficial permanece 299.169; líderes não são adicionados novamente.
3. **Partículas:** valores 2.600, 6.000, 6.500, 12.000, 13.000 e 13.182 são parâmetros de renderização/representação em motores diferentes, não uma nova contagem oficial de agentes.
4. **Bundles grandes:** grupos 2, 4, 5, 6 e 9 contêm bundles incorporados/artefatos grandes. Não reformatar nem substituir esses arquivos durante a primeira integração.

## Arquivos adicionados nesta etapa

- `assets/crypy-hive-global-config.js`: API de configuração, persistência local e evento `CRYPY_HIVE_CONFIG_CHANGE`.
- `BEE-GRUPOS/PAINEL-CONFIG-GLOBAL.html`: painel de leitura/edição do padrão global.
- `BEE-GRUPOS/INVENTARIO-CONFIGURACOES-13-GRUPOS.md`: inventário e divergências.

## Estado real

A API e o painel fornecem o contrato global e permitem editar/salvar o padrão no navegador. **Os 13 motores ainda precisam receber adaptadores individuais** para consumir e aplicar cada parâmetro; até essa etapa e seus testes, não declarar sincronização operacional concluída.
