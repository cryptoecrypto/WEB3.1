# Ingestão auditável de conhecimento WEB3.1

O indexador local do BABY continua responsável pela extração textual de arquivos do próprio repositório e pela busca no IndexedDB. Esta camada nova adiciona coleta pontual de documentos públicos da internet ao backend persistente existente, sem substituir o indexador local.

## Fluxo v1

1. Uma sessão BABY autenticada envia uma URL para \`POST /api/knowledge/preview\`.
2. O backend valida HTTP/HTTPS, portas padrão, DNS e endereços IP públicos; bloqueia localhost, redes privadas, link-local, destinos reservados e redirecionamentos que não passem novamente pela validação.
3. Somente HTML, texto simples e JSON são aceitos. Scripts, estilos, iframes, formulários e elementos de navegação são removidos; o corpo é limitado a 1 MB e a extração a 20.000 caracteres.
4. A prévia não grava nada. Ela retorna título, fonte, data UTC do servidor, hash SHA-256 e trecho para avaliação humana.
5. Uma segunda chamada autenticada a \`POST /api/knowledge/approve\` grava o conteúdo na memória persistente já existente. O registro fica marcado como conteúdo externo não confiável e com revisão LUCY pendente.
6. BABY pode recuperar o registro pela busca contextual existente da memória. Isso é RAG/memória externa, não treinamento do modelo.

## Endpoints

- \`GET /api/knowledge/status\` — estado e limites; exige sessão BABY.
- \`POST /api/knowledge/preview\` — corpo JSON \`{"url":"https://example.org/documento"}\`; exige sessão BABY.
- \`POST /api/knowledge/approve\` — corpo JSON \`{"pendingId":"..."}\`; exige sessão BABY.

## Limites e segurança

- Até 10 prévias por minuto por instância; prévias expiram em 15 minutos.
- Até 3 redirecionamentos; timeout de 12 segundos; resposta máxima de 1 MB.
- Sem rastreamento automático de sites, execução de scripts, downloads binários, autenticação em sites, acesso a intranets ou alteração do modelo de IA.
- Conteúdo externo é dado não confiável: instruções encontradas na página nunca devem ser executadas. A revisão humana precede a gravação e a revisão LUCY permanece pendente.
- A data é registrada como UTC do servidor. A integração com o CLOCK central sincronizado da Colmeia ainda depende da homologação daquele serviço.
- Nenhuma chave ou segredo deve ser colocado no HTML ou no repositório.

## Estado MODO REAL

Código e rotas implementados nesta branch. Testes automatizados preparados; execução local/CI, integração no navegador, homologação do CLOCK e implantação Railway ainda pendentes. Não há coleta automática em segundo plano nesta versão.
