# CRYPY — Motor de Autonomia Contínua (piloto)

**Estado:** protótipo de código em revisão; não implantado, não conectado à Colmeia em produção e não homologado.

## O que este piloto faz
- Mantém um processo servidor ativo e verifica a fila de eventos em ciclos configuráveis.
- Só chama o modelo quando existe evento novo; o ciclo de verificação não gera chamadas vazias.
- No piloto, BABY coordena e encaminha eventos técnicos para NEXUS e eventos de pesquisa/conhecimento para ALICE.
- O resultado final e uma proposta de memória ficam registrados localmente com referência ao evento.
- A memória é proposta, não consolidada automaticamente.
- Não oferece ferramentas para alterar GitHub, publicar conteúdo, movimentar fundos, acessar carteiras ou modificar arquivos da Colmeia.

## O que “aprender continuamente” significa
O piloto recupera resultados anteriores e registra propostas de conhecimento para revisão. Ele não retreina nem altera os pesos do modelo a cada segundo. O ciclo padrão verifica a fila a cada 5 segundos, mas só consome API quando há evento pendente. Ajuste o intervalo conforme carga, custo e latência.

## Requisitos
- Node.js 20+
- Chaves e tokens somente como variáveis de ambiente do servidor.
- `OPENAI_API_KEY`, `OPENAI_MODEL` e `CRYPY_AUTONOMY_TOKEN`.
- Volume persistente para `CRYPY_AUTONOMY_DATA_DIR`.

## Executar
```bash
npm install
OPENAI_API_KEY=... OPENAI_MODEL=... CRYPY_AUTONOMY_TOKEN=... npm start
```

Nunca coloque valores reais de segredo em arquivos, commits, navegador, issues ou logs.

## API
- `GET /health`: saúde básica, sem dados internos.
- `GET /api/status`: estado do motor (requer Bearer token).
- `POST /api/events`: adiciona evento para processamento (requer Bearer token), JSON: `{"text":"...","source":"web3.1"}`.

## Guardrails
- Modo de saída consultiva: respostas e propostas, sem execução de ações externas.
- Nenhuma escrita automática na memória compartilhada curada.
- Sem sincronização Dropbox nesta etapa.
- HD-MATRIZ, backups e arquivos originais não são lidos nem modificados pelo piloto.
- Nenhum merge, deploy, integração com interface ou ativação em produção está incluído.

## Próximas fases
1. Revisar e testar o piloto em ambiente isolado.
2. Configurar segredo e volume persistente no host escolhido.
3. Integrar a Colmeia por adaptador autenticado, com eventos explicitamente permitidos.
4. Homologar memória, Lucy/Sentinela e limites de ações antes de ampliar aos 13 agentes.
