# Ponte BABY V13 ↔ Colmeia: 13 agentes + 13 nanobots + LUCY

**Backend central identificado:** Railway project `CRYPY-BABY-Backend`, service `baby-site-auth`, production. Em 2026-12-07 o serviço estava `live` e seu deployment mais recente reportado pelo Railway estava `SUCCESS`.

## Arquitetura efetiva

- BABY V13 é o núcleo central de inteligência e memória.
- 13 agentes oficiais são orquestrados pelo `AgentOrchestrator` do backend HD-MATRIZ.
- 13 nanobots são identidades próprias da Colmeia. Cada uma consulta o modelo central BABY com sua especialidade e grava a resposta na sua memória local individual.
- LUCY-DEFENDER permanece defesa independente. O backend a declara como autoridade de defesa, mas não foi identificado um endpoint próprio de inferência LUCY; nenhuma resposta da LUCY é simulada.

## Rotas BABY identificadas no código do backend HD-MATRIZ

- `POST /api/baby/prepare-response`: recupera contexto da memória BABY.
- `POST /api/nvidia/chat`: inferência central no provedor configurado no servidor. A chave permanece no ambiente Railway; o backend limita o modelo ao Free Endpoint autorizado e não usa fallback pago.
- `POST /api/baby/capture`: captura conversa para a memória operacional BABY.
- `GET /api/agents/status`: estado do catálogo e motores dos agentes.
- `POST /api/agents/plan`: planejamento/roteamento sem executar modelos.
- `POST /api/agents/run`: execução real de 1 a 3 agentes por chamada; exige `CRYPY_AGENT_EXECUTION_ENABLED=true` e `confirmCost:true`.
- `GET /api/bridge/status` e eventos: barramento global de metadados entre repositórios; não transporta texto arbitrário de solicitações.

## Funções no motor WEB3.1

```js
const hive = window.CRYPY_NANOBEE_COGNITION;
await hive.connectBaby();
await hive.askBee("abe-04", "Analise esta questão.");
await hive.askAllBees("Analise esta questão.");
await hive.planAgents("Analise esta questão.");
// Execução real exige confirmação explícita e até 3 IDs:
await hive.runAgents("Analise esta questão.", ["alice"], { confirmCost: true });
```

`consultRecipient("alice", pergunta)` faz plano pelo orquestrador BABY sem executar modelo. Com `{confirmCost:true}`, executa somente o agente solicitado. `consultRecipient("lucy-defender", pergunta)` informa honestamente que não há endpoint próprio identificado.

## Autenticação e privacidade

- A ponte do navegador usa cookie de sessão BABY com `credentials: include`; não coloca tokens, senhas ou chaves em JavaScript público.
- Exige sessão BABY válida e origem WEB3.1 na allowlist CORS do backend.
- O motor consulta BABY; a chamada do modelo ao provedor é feita no servidor, nunca diretamente pelo browser.
- Respostas das nanobots são guardadas no IndexedDB local do navegador. Não sincronizam automaticamente entre dispositivos.
- Execução dos 13 agentes pode incorrer em consumo de provedor; por isso o método exige confirmação explícita e respeita o limite do backend.
- A perspectiva de segurança produzida pelo modelo central não é auditoria da LUCY.

## Estado MODO REAL

**Código da ponte:** implementado no WEB3.1 e testado com respostas simuladas de endpoints.  
**Backend:** serviço Railway confirmado live/deploy SUCCESS; código-fonte atual inclui as rotas e o orquestrador descritos.  
**Conexão autenticada de navegador:** ainda não testada com uma sessão BABY real neste ambiente.  
**LUCY:** endpoint próprio ainda não identificado.  
**Execução dos agentes:** não disparada nesta etapa; depende do gate de execução e confirmação de custo.


## Fluxo coordenado aplicado

A versão atual do motor também oferece:

- `askBee(id, pergunta)`: recupera até cinco memórias locais da própria abelha, inclui esse contexto na consulta central BABY e guarda a resposta na memória individual.
- `analyzeHive(pergunta, { confirmBeeInference: true })`: executa análise sequencial pelas 13 especialidades, gera planejamento para os 13 agentes oficiais sem disparar a execução deles e declara explicitamente que LUCY ainda não recebeu a solicitação.
- `shareValidatedLesson(origem, destino, lição, { authorized: true })`: compartilha uma lição entre memórias locais somente com autorização explícita.
- `collaborate(...)`: mecanismo de colaboração local entre abelhas, sem rede externa.

### Limites operacionais

- A análise coordenada pode gerar até 13 consultas ao modelo central; por isso exige `confirmBeeInference: true` antes de iniciar.
- A consulta aos agentes oficiais nesta etapa é somente planejamento. Execução continua separada, limitada pelo backend e pela confirmação explícita.
- A LUCY não é simulada nem declarada conectada. Sua ponte independente permanece pendente.
- Memória das abelhas permanece no armazenamento local do navegador e não sincroniza automaticamente entre dispositivos.
- A análise não autoriza alterações de produção, deploys ou movimentações externas.


## Ponte bidirecional BABY ↔ Colmeia — extensão em branch

A extensão no WEB3.1 acrescenta três métodos ao motor cognitivo:

- `shareLessonWithBaby(beeId, lesson, { authorized: true })`: envia uma síntese/ lição da abelha para `POST /api/baby/capture`.
- `exchangeBeeKnowledge(beeId, question, { authorized: true })`: consulta BABY com a identidade especializada, grava a resposta na memória local da abelha e devolve a síntese ao BABY.
- `exchangeAllBees(question, { authorized: true, confirmBeeInference: true })`: executa o ciclo sequencial para as 13 identidades; exige confirmação porque pode realizar até 13 inferências no modelo central e 13 capturas na memória operacional BABY.

Fluxo de conhecimento:
1. A abelha consulta `POST /api/baby/prepare-response`; BABY entrega contexto recuperado.
2. O núcleo central gera a resposta sob a especialidade solicitada.
3. A resposta é guardada na memória local da abelha.
4. Com autorização explícita, uma síntese sem a pergunta original é enviada a `POST /api/baby/capture`, com a identidade da abelha no campo `source`.
5. O BABY registra a captura na memória operacional, com evento e trilha de auditoria; capturas futuras podem entrar no contexto recuperado.

Controles: sessão BABY autenticada via cookie `credentials: include`; origem WEB3.1 precisa estar autorizada no CORS; envio bloqueia padrões conhecidos de credenciais/segredos; nenhuma chave é colocada no JavaScript público. A troca em lote é sequencial e não dispara os 13 agentes externos. Não treina pesos do modelo. A extensão está em branch/PR e não é considerada produção ativa até merge, deploy e teste com sessão real.

## Painel visual de comando da Colmeia

A Central de Configurações inclui agora a seção **Comando da Colmeia**, com:
- verificação do servidor e da sessão BABY V13;
- campo de solicitação e consulta individual de cada uma das 13 abelhas;
- análise coordenada das 13 abelhas, mediante confirmação antes de até 13 consultas ao modelo;
- planejamento dos 13 agentes oficiais sem executar os agentes;
- identificação explícita da LUCY como integração pendente, sem simular revisão;
- indicadores de memórias locais e chamadas feitas pelo motor;
- retorno técnico em painel de evidências.

O painel é carregado pelo script global, mas aparece dentro da seção de configurações já existente. A interface adapta-se a desktop e mobile. Código JavaScript validado sintaticamente; ainda requer teste visual em navegador e sessão autenticada real.


## Ciclo coordenado da Colmeia inteira — extensão em branch

O método `exchangeWholeColony(pergunta, opções)` e o botão **CICLO COMPLETO · BABY + 13 AGENTES + 13 ABELHAS** foram acrescentados ao painel:

1. Verifica servidor BABY e sessão autenticada.
2. Executa a troca bidirecional sequencial das 13 identidades de abelha: BABY fornece contexto, cada identidade recebe resposta do modelo central, atualiza sua memória local e devolve uma síntese à memória operacional BABY.
3. Executa os 13 agentes oficiais em cinco lotes (máximo de três agentes por chamada, conforme o contrato do backend) e captura os resultados dos lotes na memória operacional BABY.
4. Retorna os resultados por lote, incluindo falhas individuais.
5. Mantém LUCY-DEFENDER como sentinela independente. Como ainda não foi localizado um endpoint/consumidor autenticado próprio, a chamada informa a integração pendente e não simula conexão, revisão ou aprovação.

**Confirmações exigidas:** o botão pede confirmação antes de iniciar; o método exige `confirmWholeColony: true`, `authorized: true` e `confirmCost: true`. O ciclo pode realizar até 13 consultas das abelhas e executar os 13 agentes oficiais, além das capturas de memória. Não inicia sozinho ao carregar a página.

**Limites MODO REAL:** esta é uma rodada coordenada sob demanda, não uma transmissão contínua em tempo real. A memória local individual das abelhas continua restrita ao navegador/origem; os resultados dos agentes e lições das abelhas retornam à memória operacional BABY. Os 2.379 endereços/unidades e 30.927 atribuições lógicas de motores permanecem na topologia compartilhada: esta função não dispara 2.379 inferências independentes nem cria 30.927 processos de IA. O canal persistente para sincronização contínua e a integração própria da LUCY ainda precisam ser implementados e testados.

A função está na branch de desenvolvimento desta PR. Foi validada por teste de fluxo com endpoints simulados: 13 respostas de abelhas, cinco lotes dos 13 agentes e 18 capturas de memória simuladas; isso comprova o encadeamento do código, não a comunicação real com Railway. A função não está ativa na `main` nem em produção até revisão, merge e validação de sessão real no navegador.
