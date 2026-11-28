# Plano de implementação — agentes, Sentinela e memória

**Estado:** especificação inicial em branch isolada; não representa implementação, ativação ou homologação.
**Base:** `main` do repositório WEB3.1.
**Proteções:** não alterar `main`, HD-MATRIZ, backups, arquivos originais ou segredos. Nenhuma chave de API deve ser armazenada no repositório ou no navegador.

## 1. Identidades das 13 marcas
- Manter as 13 propostas em seus PRs individuais, sem mesclar até revisão e aprovação do Sensei.
- Corrigir inconsistências documentais sem alterar papéis confirmados.
- Preservar como provisórios os papéis de BNB, SHIBA INU, CRYPYCOIN e ICP até confirmação do Sensei.
- Não aplicar logotipos ou mudanças de interface nesta etapa.

## 2. Piloto de agentes — BABY, NEXUS e ALICE
- Implementar primeiro um backend servidor para chamadas ao provedor de IA; credenciais apenas em secret manager/variáveis protegidas do ambiente de execução.
- Separar identidade, instruções, ferramentas permitidas e contexto de cada agente.
- BABY coordena; NEXUS faz coordenação técnica/auditoria; ALICE pesquisa e fundamenta respostas.
- Registrar origem, horário, agente responsável e referências de cada contribuição.
- Não conceder autonomia irrestrita: ações externas, publicação, alterações destrutivas e operações financeiras exigem aprovação humana.
- Critério de avanço: testes unitários, testes de integração e demonstração reproduzível de colaboração entre os três agentes.

## 3. Memória compartilhada
- Definir interface de memória com escopo por agente, permissões explícitas, proveniência, versionamento e trilha de auditoria.
- Separar memória operacional, memória de projeto e dados privados.
- Implementar primeiro em ambiente de teste e com dados sintéticos.
- Planejar integração Dropbox por OAuth 2.0 com PKCE, escopos mínimos e tokens fora do Git.
- Não fazer sincronização destrutiva nem sobrescrever arquivos existentes.
- HD-MATRIZ permanece intocada; qualquer integração deve ser por adaptador externo e não deve escrever nela nesta fase.

## 4. Lucy / MODO SENTINELA
- Definir Lucy como camada transversal de política, observabilidade e resposta autorizada.
- Começar em modo somente leitura: eventos, alertas e evidências; sem bloqueio ou quarentena automáticos.
- Cada evento deve registrar origem, horário, componente, ação observada e resultado.
- Respostas corretivas exigem política explícita, permissão mínima e aprovação humana quando houver impacto externo.
- Validar em ambiente de teste antes de qualquer implantação.

## 5. Expansão para os 13 agentes
- Só após o piloto aprovado, adicionar os demais agentes com perfis separados e permissões mínimas.
- Manter papéis provisórios sinalizados até confirmação do Sensei.
- Testar isolamento de contexto, comunicação, limites de ferramentas e trilhas de auditoria.

## 6. Homologação e liberação
- Testes individuais e integrados; falhas, interrupções e recuperação.
- Verificação de segredos, permissões, logs, backups e rollback.
- Evidências reproduzíveis anexadas ao PR.
- Aprovação explícita do Sensei antes de qualquer merge para `main` ou implantação.

## Critérios de conclusão
Nenhuma etapa será marcada como concluída apenas por documentação. Cada entrega deve ser classificada como: proposta, documentada, implementada, testada, aprovada ou implantada. Não declarar agentes operacionais, Sentinela ativa, memória sincronizada ou sistema homologado sem evidência correspondente.
