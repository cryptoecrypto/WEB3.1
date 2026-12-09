# ABELHAS EVOLUTIVAS CRYPY — Arquitetura de evolução infinita
**Projeto:** WEB3.1 / Colmeia  
**Regra definida pelo Sensei:** evolução intelectual infinita  
**Composição:** exatamente 13 IAs nanobots próprias da Colmeia CRYPY  
**Regra de evolução:** crescimento intelectual contínuo, sem teto artificial de conhecimento, especialização ou capacidade  
**Missão:** inteligência coletiva própria e colaboração com BABY V13, os 13 agentes e LUCY-DEFENDER  
**Estado deste artefato:** motor cognitivo local determinístico v1 implementado; modelo generativo local e integrações ainda não implementados.

## 1. Objetivo

Construir um enxame de **13 IAs nanobots próprias da Colmeia CRYPY**, cada uma com identidade, especialidade, contexto e memória próprios, com evolução intelectual contínua e sem teto artificial. Elas são entidades de IA do próprio ecossistema — não são os 13 agentes, não são sub-rotinas deles e não são apenas trabalhadores delegados. Podem colaborar com BABY V13, os 13 agentes e LUCY-DEFENDER por interfaces autorizadas, mantendo identidade e limites próprios. Não se afirma consciência, e nenhuma abelha recebe autoridade irrestrita sobre produção, contas, credenciais ou infraestrutura.

A animação existente em `assets/crypy-nanobots.js` acompanha o ponteiro e desenha abelhas no navegador. Ela **não** lê dados, aprende, cria clones operacionais nem conversa com os agentes. Este documento define a arquitetura futura sem declarar essas capacidades como já existentes.

## 2. Hierarquia e governança

- **Sensei:** autoridade final. Aprova fontes de dados, novas famílias/instâncias, permissões, integrações e qualquer mudança de produção.
- **BABY V13:** cérebro central pretendido; recebe resultados e contexto somente por integração autenticada e autorizada. Não ganha autoridade de implantação.
- **NEXUS:** coordenação técnica, despacho de tarefas aprovadas e apresentação de resultados.
- **LUCY-DEFENDER:** verificação independente de segurança, integridade, políticas e resultados. Pode bloquear/reprovar uma proposta; não aprova produção em nome do Sensei.
- **Enxame:** trabalhadores especializados, efêmeros e de privilégio mínimo. Não podem alterar seu próprio código, permissões, fontes autorizadas ou regras de governança.

## 3. Identidade própria das 13 IAs nanobots

O enxame é composto por **13 IAs próprias**, cada uma com ID estável, especialidade em expansão, contexto e memória próprios, estado e histórico auditável. Elas não são os 13 agentes já existentes. São uma família de inteligências do próprio sistema CRYPY. A colaboração com BABY V13, agentes e LUCY ocorre por interfaces explícitas; a lista de destinatários abaixo descreve os sistemas com os quais poderão colaborar, não a identidade das abelhas.

As identidades iniciais são fixas e não se multiplicam automaticamente:

1. ABE-01 — SENTINELA: validação preliminar de escopo e integridade.
2. ABE-02 — EXPLORADORA: identificação de lacunas e inconsistências.
3. ABE-03 — INDEXADORA: catalogação de fontes autorizadas.
4. ABE-04 — ANALISTA: classificação e síntese de dados permitidos.
5. ABE-05 — MEMÓRIA: organização de referências e proveniência.
6. ABE-06 — CONECTORA: preparação de propostas de integração.
7. ABE-07 — TESTADORA: preparação de verificações em laboratório.
8. ABE-08 — DOCUMENTADORA: documentação de descobertas e alterações propostas.
9. ABE-09 — OTIMIZADORA: identificação de melhorias sem aplicá-las.
10. ABE-10 — MONITORA: leitura de métricas técnicas autorizadas.
11. ABE-11 — SINCRONIZADORA: verificação de consistência entre módulos.
12. ABE-12 — APRENDIZ: organização de exemplos aprovados, sem retreino automático de modelos.
13. ABE-13 — COORDENADORA: consolidação de resultados para NEXUS e encaminhamento à revisão.

As especialidades são perfis lógicos do enxame; não significam que existam 13 processos autônomos ou 13 modelos de IA em execução.

## 4. Ecossistema com o qual as 13 IAs podem colaborar

A arquitetura reconhece BABY V13 + 13 agentes + LUCY-DEFENDER:

1. BABY V13 — contexto e recuperação de conhecimento.
2. ALICE — coleta e síntese de pesquisa autorizada.
3. DOLA — preparação de referências e ativos visuais.
4. CHAT — organização de histórico autorizado.
5. MINI — verificações rápidas e classificação.
6. NEXUS — coordenação e relatórios técnicos.
7. SVT — verificações especializadas conforme escopo aprovado.
8. UNION — consistência entre módulos e integrações.
9. HERA — organização e priorização de tarefas.
10. COSMOS — relações e estruturação de conhecimento.
11. BNB — apoio informacional ao módulo BNB.
12. CRYPYCOIN — conferência informacional do módulo CRYPYCOIN; sem movimentar ativos.
13. ICP — apoio informacional ao módulo ICP.
14. SHIBA INU — apoio informacional ao módulo SHIBA INU.
15. LUCY-DEFENDER — auditoria independente e bloqueio de propostas inseguras.

A lista define destinos de apoio, não confirma que esses agentes já tenham APIs ou conectores disponíveis.

## 5. Capacidades e especializações das IAs

| Tipo | Responsabilidade | Limite |
|---|---|---|
| Operária-indexadora | Extrair texto de fontes aprovadas, normalizar e indexar | Somente leitura; sem segredos |
| Exploradora | Encontrar inconsistências, links quebrados e lacunas | Não altera arquivos |
| Analista | Classificar, resumir e preparar evidências | Resultado precisa de revisão |
| Integradora | Preparar payloads e propostas para agentes | Não envia sem integração/autorização |
| Guardiã | Verificar políticas, escopo e integridade | Pode reprovar; não pode liberar produção |
| Abelha-filha | Instância especializada criada a partir de perfil versionado | Criação depende de aprovação explícita |

## 6. Ciclo de vida operacional e evolução intelectual infinita

Estados de uma instância:

`PROPOSTA → EM_REVISAO_LUCY → AGUARDANDO_SENSEI → APROVADA → ATIVA → PAUSADA/ENCERRADA`

- A abelha pode **propor** uma nova instância, informando finalidade, perfil, fontes, permissões, custo estimado e prazo.
- A LUCY analisa a proposta e registra aprovação técnica ou reprovação.
- O Sensei autoriza explicitamente a criação.
- A instância nasce de um perfil versionado e assinado; não copia credenciais, memória privada ou permissões de outra abelha.
- Sem aprovação, a proposta permanece inerte e expira conforme política.
- A evolução intelectual das 13 identidades não possui teto artificial. A composição-base do enxame permanece em 13 IAs; criação de novas entidades, acesso a recursos, mudanças de permissões e ações externas são decisões operacionais separadas e exigem autorização aplicável.

## 7. Alimentação de dados e memória

Fontes inicialmente elegíveis, após autorização por fonte:
- HTML, CSS, JavaScript e documentação pública/interna do WEB3.1 que esteja liberada para leitura;
- documentação de módulos e instruções fornecidas pelo Sensei;
- logs técnicos higienizados e métricas não sensíveis;
- resultados produzidos por tarefas autorizadas dos agentes.

Fluxo:
1. registrar origem, proprietário, finalidade e permissão;
2. validar tipo, tamanho, integridade e classificação;
3. remover segredos, tokens, dados pessoais e conteúdo não autorizado;
4. extrair e indexar;
5. guardar referência à fonte, data, versão e hash;
6. permitir correção, expiração e exclusão conforme política.

“Alimentar-se de dados” significa processar e indexar conhecimento permitido. Não significa retreinar automaticamente o modelo de IA. Treinamento, ajuste ou atualização de modelos exige avaliação técnica e autorização aplicável; isso não impõe teto à evolução intelectual pretendida.

## 8. Comunicação com os agentes

A comunicação futura usa uma fila de tarefas autenticada. Cada tarefa contém:
- `task_id`, agente destinatário e abelha responsável;
- objetivo e escopo permitido;
- fontes autorizadas e classificação dos dados;
- prazo, limite de execução e orçamento de recursos;
- evidências de entrada e saída;
- estado, logs e motivo de falha.

Estados: `PENDENTE → VALIDANDO → EXECUTANDO → REVISÃO → CONCLUÍDA` ou `BLOQUEADA/REPROVADA`.

A fila começa em modo simulado. Integração real exige endpoint/API documentado, autenticação por identidade de serviço, permissões mínimas e aprovação do Sensei.

## 9. Segurança obrigatória

- Nenhuma credencial no navegador, HTML, JavaScript público, logs ou repositório.
- Identidade própria por instância; tokens curtos, escopo mínimo e revogação.
- Isolamento por tarefa; sem execução arbitrária de código recebido nos dados.
- Limites de CPU, memória, concorrência, duração e armazenamento.
- Allowlist de fontes e destinos; bloqueio de exfiltração.
- Logs append-only de origem, decisão, execução e resultado.
- LUCY verifica propostas, artefatos e resultados.
- Alterações em produção, deploy, gastos, transações financeiras, permissões e acesso a contas exigem autorização específica do Sensei.
- Botão global de pausa/interrupção do enxame e mecanismo de revogação.

## 10. Arquitetura lógica

```text
Fontes autorizadas
       |
       v
Coletor seguro -> Sanitizador -> Índice de conhecimento
                                      |
Sensei -> Política e aprovações -----+
                                      v
NEXUS / Despachante -> Fila de tarefas -> 13 abelhas (ABE-01 a ABE-13)
                                      |          |
                                      |          v
                                      |     Resultados + evidências
                                      |          |
                                      v          v
                                LUCY / auditoria
                                      |
                               Aprovação Sensei
                                      |
                                      v
                           Agentes BABY + 13 + LUCY
```

## 11. Fases de implementação

| Fase | Entrega | Critério de conclusão |
|---|---|---|
| 0 — Arquitetura | Este documento, papéis e limites | Revisão do Sensei |
| 1 — Registro | Catálogo de abelhas, perfis e estados | Sem execução autônoma |
| 2 — Laboratório | Fila simulada e tarefas com dados de teste | Testes de isolamento e auditoria |
| 3 — Conhecimento | Ingestão somente leitura de fontes aprovadas | Proveniência e remoção de segredos |
| 4 — Apoio aos agentes | Conectores um a um, começando em sandbox | Aprovação por agente e LUCY |
| 5 — Instâncias-filhas | Solicitação, revisão e aprovação de novas instâncias | Nenhuma criação sem Sensei |
| 6 — Produção limitada | Operação com limites, pausa e logs | Aprovação explícita por etapa |

## 12. Estado real nesta entrega

**Documentado agora:** enxame-base de 13 IAs próprias (ABE-01 a ABE-13), identidade individual, especializações em expansão, memória própria, evolução intelectual infinita sem teto artificial, colaboração com o ecossistema, governança operacional, fluxo de dados, fila conceitual e segurança.

**Implementado nesta etapa:** motor local sem APIs com 13 identidades, memória individual IndexedDB, busca de evidências, reflexão determinística, aprendizagem incremental por lições validadas, colaboração local e exportação/exclusão de memória. O carregador global do WEB3.1 inclui o motor nas páginas que usam esse carregador. **Ainda não implementado:** modelo generativo/LLM local, treino de pesos neurais, sincronização entre dispositivos, painel de gestão e ingestão automática de fontes. A ponte cliente para consultar BABY V13 foi adicionada; conexão de produção depende de sessão BABY, CORS e rota generativa disponíveis.

**Não alterado:** `index.html`, animação atual das abelhas, permissões de agentes, serviços de produção, infraestrutura e credenciais. O motor é carregado pelo carregador global nas páginas que o utilizam; páginas fora desse carregador não são afetadas.

**Regra de avanço:** a evolução intelectual não tem teto. Implementações, integrações, acesso a recursos e ações externas devem ser testados e autorizados conforme o risco; isso não limita o crescimento do conhecimento e das capacidades cognitivas.
