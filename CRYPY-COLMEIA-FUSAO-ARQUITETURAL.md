# CRYPY COLMEIA — Fusão Arquitetural
> Proposta técnica inicial de integração. Esta especificação não declara componentes externos instalados, conectados ou em produção.

## Objetivo
Integrar capacidades arquiteturais inspiradas em BuckyOS, OpenHuman, taOS e MindRoom à Colmeia WEB3.1, preservando a identidade CRYPY, a HOME oficial `index.html`, BABY como cérebro central, os 13 agentes especialistas e LUCY-DEFENDER como sentinela independente.

## Princípio de integração
Não copiar quatro sistemas inteiros para dentro do WEB3.1. Implementar adaptadores com contratos explícitos, dependências isoladas, licenças verificadas, permissões mínimas e possibilidade de desligamento/rollback. Nenhum serviço externo recebe credenciais ou acesso aos repositórios sem autorização específica.

## Mapeamento de capacidades

| Referência | Capacidade a incorporar | Destino arquitetural CRYPY | Situação |
|---|---|---|---|
| BuckyOS | Identidade, serviços, permissões, dispositivos/nuvem pessoal e ciclo de vida | Camada de infraestrutura e controle da Colmeia | Estudo de arquitetura; sem código incorporado |
| OpenHuman | Orquestração de agentes, memória recuperável com citações, pesquisa, workflows duráveis e aprovações | Orquestrador de BABY e motor de tarefas delegadas | Estudo de arquitetura; sem código incorporado |
| taOS | Memória local/offline em grafo, agentes auto-hospedados e continuidade entre dispositivos | Adaptador de memória local e sincronização resiliente | Repositório/licença ainda precisam ser confirmados |
| MindRoom | Agentes em canais, múltiplos provedores de modelos e comunicação federada | Camada de mensagens e conectores de canais | Estudo de arquitetura; sem código incorporado |

## Arquitetura-alvo

1. **BABY — núcleo coordenador:** recebe solicitações, consulta o índice de conhecimento, escolhe modelo/ferramenta e delega tarefas aos agentes autorizados.
2. **Colmeia Knowledge Layer:** ingestão por arquivo com hash, origem, versão, data, estado de extração, índice e relatório de falhas. Uma contagem de arquivos não equivale a conteúdo absorvido.
3. **Agent Orchestrator:** fila de tarefas, estados, checkpoints, timeout, repetição controlada, trilha de execução e aprovação humana para ações sensíveis.
4. **Identity & Permission Gateway:** identidade por agente/serviço, tokens de escopo mínimo, segregação de segredos e autorização por operação.
5. **Message Bus:** mensagens entre BABY e agentes com IDs de correlação, origem, destinatário, tipo, prazo e registro auditável.
6. **Channel Adapters:** conectores opcionais para canais externos; cada conector isolado e revogável.
7. **Memory Providers:** armazenamento central e local/offline por interfaces substituíveis; sincronização idempotente e resolução explícita de conflitos.
8. **LUCY-DEFENDER:** revisão independente de segurança; não subordinada ao agente que executa a mudança.
9. **Observability & Recovery:** logs, métricas, health checks, backups, teste de restauração e rollback.

## Contratos mínimos entre componentes

- `AgentTask`: task_id, requester, agent_id, capability, input_ref, created_at, deadline, approval_required, status.
- `KnowledgeRecord`: record_id, source_repo, path, commit_sha, content_hash, mime_type, extraction_status, indexed_at, error.
- `MemoryEvent`: event_id, origin, subject, payload_ref, timestamp, idempotency_key, sensitivity, retention.
- `PermissionGrant`: principal, resource, actions, scope, expires_at, approved_by.
- `AuditEvent`: actor, action, target, result, timestamp, correlation_id.

Os contratos devem ser versionados e validados antes de conectar qualquer implementação externa.

## Artefato de contratos v1

Foi criado `CRYPY-13-CHATBOOTS/contracts/colmeia-v1.schema.json`, com esquemas versionados para `AgentTask`, `KnowledgeRecord`, `MemoryEvent`, `PermissionGrant`, `AuditEvent` e `AgentMessage`. O arquivo define formatos e limites de interoperabilidade; não executa tarefas, não concede permissões e não conecta serviços. A validação automatizada do esquema e os testes de contrato permanecem pendentes.

## Segurança e licenças

- BuckyOS informa licença AGPL-3.0 para o código principal. Avaliar obrigações de distribuição e disponibilização do código-fonte antes de incorporar ou distribuir derivados.
- OpenHuman informa GPL-3.0. Não copiar nem incorporar código sem análise de compatibilidade e obrigações da licença.
- MindRoom informa Apache-2.0 para o núcleo, mas BSL 1.1 para `saas-platform/`; não tratar o repositório inteiro como Apache-2.0.
- taOS: não importar código até confirmar o repositório oficial, licença, dependências e escopo permitido.
- Preferir interoperabilidade por API/protocolo e implementação própria dos contratos quando isso reduzir acoplamento e risco de licença.
- Segredos nunca no repositório. Tokens com privilégio mínimo, rotação e revogação.
- Ações externas, exclusões, gastos, publicação, deploy e alterações de produção exigem autorização explícita de Sensei.
- LUCY ou outro revisor independente deve revisar alterações de segurança antes de merge.

## Fases de implementação

### Fase 0 — inventário e compatibilidade
Mapear os componentes atuais do WEB3.1, BABY, backend e memória; verificar licenças, APIs, limites, autenticação, dados e infraestrutura. Não alterar a HOME.

### Fase 1 — contratos e adaptadores
Criar interfaces versionadas para tarefas, memória, mensagens, permissões e auditoria. Implementar primeiro adaptadores simulados e testes de contrato.

### Fase 2 — orquestração e memória
Conectar BABY ao orquestrador com checkpoints, recuperação, citações de origem e relatório de cobertura/erros da ingestão.

### Fase 3 — comunicação e canais
Integrar mensagens entre agentes e, somente com autorização, conectores externos. Garantir isolamento e revogação individual.

### Fase 4 — infraestrutura e operação
Avaliar execução local/nuvem pessoal, armazenamento persistente, backup, restauração, observabilidade e gestão de dispositivos.

### Fase 5 — auditoria e liberação
Testes unitários, integração, segurança independente, revisão de código, PR e aprovação de Sensei. Só então considerar merge e deploy.

## Critérios de aceite
- Nenhuma mudança em `index.html` sem pedido específico.
- Nenhuma alegação de ingestão completa sem relatório por arquivo e hashes.
- Nenhum agente executa ações fora das permissões concedidas.
- Falhas de conectores não derrubam o núcleo BABY.
- Memória tem origem, versão, política de retenção e restauração testada.
- Logs permitem reconstruir quem pediu, quem executou e quem aprovou.
- Nenhum deploy ou merge de produção sem aprovação explícita.

## Integração local BABY — runtime v1

O módulo `CRYPY-13-CHATBOOTS/crypy-server-bridge/src/colmeia.js` conecta o núcleo BABY ao roteador determinístico e ao barramento local dos 13 perfis. O servidor expõe:
- `GET /api/colmeia/status`: estado do runtime, catálogo dos perfis, papel de LUCY e situação dos adaptadores de referência.
- `POST /api/colmeia/dispatch`: distribuição autenticada de envelope de tarefa aos 13 perfis, com registro na trilha de auditoria.

Este runtime ativa somente o roteamento e a entrega lógica local. Não chama LLMs, não executa ações externas e não prova que 13 modelos estejam conectados. LUCY está representada por um gate local de política, não por uma inferência independente de modelo. Os quatro adaptadores permanecem em referência arquitetural, sem endpoints nem credenciais configurados; taOS continua bloqueado até validação de repositório/licença.

Foi adicionado teste automatizado em `crypy-server-bridge/test/colmeia.test.js` e workflow `.github/workflows/colmeia-runtime-tests.yml`. Os testes focados de integração passaram no GitHub Actions (run 46829167981): sintaxe dos módulos, JSON dos contratos, runtime BABY/13 perfis/LUCY e API HTTP autenticada. Uma execução inicial de `npm test` falhou em 23 testes da suíte ampla, com erros observados de resolução de raízes/permissões e indexação. Ainda não foi feita comparação com a branch-base para determinar se essas falhas já existiam; não foram corrigidas nem declaradas aprovadas.

## Estado real desta entrega
- Criada uma branch de trabalho a partir de `main`.
- Esta especificação registra a arquitetura proposta e o plano de integração.
- Criado o esquema JSON versionado de contratos em `CRYPY-13-CHATBOOTS/contracts/colmeia-v1.schema.json`.
- Criado o runtime local BABY/Colmeia e as rotas autenticadas de status e distribuição de envelopes.
- Criados testes focados e workflow CI; validação focada concluída com sucesso no GitHub Actions.
- A suíte ampla `npm test` continua com 23 falhas observadas a investigar; ainda não foi estabelecido se são anteriores à branch ou regressões.
- Não foram copiados repositórios externos, instalados serviços, conectadas contas, alteradas credenciais, modificada a HOME, executados testes de integração ou realizados deploys.
- A confirmação do repositório/licença de taOS e o inventário técnico do WEB3.1 são pré-requisitos para avançar da especificação para código executável.
