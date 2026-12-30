# CRYPY — 13 ChatBoots

Arquitetura unificada dos 13 perfis da Colmeia CRYPY.

## Governança
- Sensei mantém a autoridade humana.
- BABY é o núcleo/orquestrador.
- NEXUS coordena arquitetura técnica, integração e auditoria.
- Cada ChatBoot tem perfil e escopo próprios.
- Memória compartilhada é curada e controlada por permissões.
- HD-MATRIZ e páginas originais permanecem fora do escopo.

## Cinco referências incorporadas como padrões
- CrewAI: papéis, tarefas e memória individual/compartilhada.
- Microsoft AutoGen / Agent Framework: mensagens, equipes e handoffs.
- OpenAI Agents SDK: orquestração, especialistas, guardrails e tracing.
- MetaGPT: fluxo de artefatos e revisão por etapas.
- G-Memory: memória em três níveis.

## Estado real desta entrega
**Implementado:** 13 perfis JSON; catálogo único; roteador determinístico; adaptador de catálogo no BABY; inclusão do catálogo e da arquitetura no indexador local; testes automatizados preparados.

**Ainda pendente:** 13 modelos generativos independentes; backend de inferência; mensageria de produção; armazenamento compartilhado remoto; sincronização com Dropbox; homologação de segurança e testes de navegador.

O catálogo no BABY é roteamento de contexto, não prova de que 13 modelos estão ativos. Nenhuma chave/API secret deve ser colocada no repositório ou no HTML público.


## Barramento de colaboração e relógio mundial
- `collaboration-bus.js` distribui envelopes locais aos 13 perfis cadastrados e registra destinatários, especialista sugerido e revisor.
- O barramento confirma distribuição lógica aos perfis; não executa inferência generativa nem representa 13 modelos externos conectados.
- `world-clock.js` fornece relógios de Paraná/Brasília, UTC, Nova York, Londres, Tóquio e Sydney via `Intl.DateTimeFormat`, usando o relógio do dispositivo.
- Modelos independentes exigem backend seguro, endpoints/provedores, credenciais protegidas e testes reais por agente.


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
