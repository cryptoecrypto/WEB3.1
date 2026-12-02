# BABY V13 — adaptador de modelo externo

## Estado

Implementado no código em modo opt-in. O adaptador não chama nenhum provedor até que as três variáveis abaixo estejam configuradas no ambiente do serviço:

- `BABY_MODEL_API_URL`: URL HTTPS completa do endpoint compatível com OpenAI Chat Completions.
- `BABY_MODEL_NAME`: identificador exato do modelo habilitado na conta do provedor.
- `BABY_MODEL_API_KEY`: chave secreta fornecida pelo provedor; cadastrar somente no gerenciador de variáveis do host, nunca no GitHub.

Não existe endpoint, modelo ou chave padrão. Sem configuração, `GET /api/status` informa o modelo como não configurado e `POST /api/baby/chat` retorna HTTP 503 sem enviar dados para fora.

## Fluxo de conversa

1. Cliente autenticado envia `POST /api/baby/chat` com `{ "message": "..." }`.
2. O servidor recupera contexto da memória operacional BABY (até 8 itens).
3. O adaptador envia a mensagem e o contexto ao endpoint configurado.
4. A resposta textual e metadados de uso retornam ao cliente.
5. O log de auditoria registra modelo, tamanho da mensagem e contagem do contexto, sem registrar o texto da conversa nem a chave.

## Proteções

- Todas as rotas `/api/*` exigem sessão BABY, exceto início de sessão e callback OAuth do Dropbox.
- A chave do provedor é lida exclusivamente de variável de ambiente no servidor.
- HTTPS obrigatório, exceto HTTP em localhost para testes.
- Limite de 12.000 caracteres por mensagem, 24.000 caracteres de contexto e timeout de 30 segundos.
- O contexto é tratado como dado não confiável; instruções recuperadas não podem substituir as regras do sistema.
- O adaptador não concede autonomia para tarefas externas, operações financeiras, deploy ou alteração de permissões.

## Pendências antes de produção

- Sensei escolher e autorizar o provedor/modelo e cadastrar os três valores no host.
- Executar `npm test` no ambiente Node 20+ e corrigir eventuais falhas.
- Validar autenticação, CORS, timeout, limites, custo por chamada e tratamento de dados com o provedor escolhido.
- Auditoria independente LUCY-DEFENDER.
- Aprovação explícita do Sensei antes de merge e deploy.

**Este commit não configura credenciais, não faz chamadas pagas e não implanta o serviço.**
