# Motor de Pensamento e Comunicação da Colmeia

## Objetivo
Permitir que BABY V13 raciocine por meio do modelo central e distribua mensagens de conhecimento entre clientes autenticados da Colmeia. "Pensamento" é uma inferência computacional transformada em mensagem estruturada; não é telepatia ou telecinese literal.

## Implementação nesta branch
- `assets/crypy-hive-thought-engine.v1.js` implementa conexão autenticada ao stream persistente `/api/bridge/stream`, publicação de mensagens `thought.message` e distribuição por destinatários.
- `thinkAndShare` consulta BABY por meio da identidade de abelha escolhida e publica a resposta no barramento.
- O painel possui controles explícitos para ligar o canal e pensar/compartilhar. O usuário confirma antes de uma consulta que pode consumir cota.
- O cliente WEB3.1 recebe mensagens dirigidas a `ALL`, `WEB3.1` ou `BABY` e as apresenta no painel.
- Mensagens recebidas não são executadas como comandos nem gravadas automaticamente como memória. O consumidor deve decidir o que fazer.

## Segurança e limites
- Requer sessão BABY autenticada e CORS permitido.
- Texto limitado a 6.000 caracteres; padrões conhecidos de credenciais são bloqueados no cliente e no backend.
- O barramento é persistente e usa SSE; o navegador reconecta automaticamente.
- O código desta branch integra o cliente WEB3.1. Outros repositórios só participam como consumidores de pensamento quando carregarem um cliente/subscritor compatível; heartbeat de GitHub Actions não significa que um agente autônomo esteja ouvindo.
- LUCY-DEFENDER continua independente e não recebe autoridade de escrita/execução por esta ponte.
- A troca é entre sistemas por software; não existe telecinese literal.
- O canal e o painel só estarão ativos em produção depois de revisão, merge e deploy do backend e do cliente.

## MODO REAL
A validação de sintaxe/fluxo deve ser feita em branch. Não declarar comunicação em produção até teste com sessão real, dois clientes simultâneos e confirmação de entrega/recebimento no stream.
