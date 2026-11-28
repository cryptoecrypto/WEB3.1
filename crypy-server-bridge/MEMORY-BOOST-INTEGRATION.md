# MEMORY BOOST — integração operacional BABY

Esta integração conecta a interface MEMORY BOOST ao backend persistente do BABY. Ela preserva os arquivos legados e importa `Memorias.json` somente quando o armazenamento operacional ainda não existe.

## Componentes

- `src/operational-memory.js`: CRUD persistente, recuperação contextual, histórico de conversas, fila, manifesto e backups versionados.
- `src/dropbox-memory-sync.js`: OAuth 2.0 com PKCE, renovação de token, armazenamento criptografado AES-256-GCM e backup aditivo no Dropbox.
- `src/baby.js`: disponibiliza recuperação contextual ao orquestrador BABY.
- `src/server.js`: API autenticada, sessão HttpOnly e rotas de memória/Dropbox.
- `memory-boost/App.tsx`: usa a API do BABY para listar, gravar, editar, excluir, recuperar contexto e sincronizar.

O HD-MATRIZ não é gravado por estes endpoints. O armazenamento operacional fica no volume persistente configurado para o backend.

## Variáveis obrigatórias no servidor

Configure no painel do host, nunca no HTML, GitHub ou frontend:

| Variável | Finalidade |
|---|---|
| `CRYPY_DATA_DIR` | Diretório no volume persistente |
| `CRYPY_MEMORY_ACCESS_PASSWORD` | Senha longa para criar sessão de acesso |
| `CRYPY_SECRET_ENCRYPTION_KEY` | Segredo aleatório usado para criptografar tokens OAuth |
| `DROPBOX_APP_KEY` | App key do aplicativo Dropbox |
| `DROPBOX_REDIRECT_URI` | URL pública terminada em `/api/dropbox/callback` |
| `DROPBOX_APP_SECRET` | Opcional para o fluxo PKCE, se exigido pelo app Dropbox |
| `CRYPY_MEMORY_CORS_ORIGIN` | Origem exata da interface web, se ela estiver em domínio diferente |

`CRYPY_MEMORY_API_TOKEN` é uma alternativa opcional para clientes backend que usem Bearer token. Não coloque esse valor no frontend.

Gere valores fortes e exclusivos para a senha e a chave de criptografia. Se a chave de criptografia for perdida, o token Dropbox salvo criptografado não poderá ser recuperado; será necessário autorizar novamente.

## Fluxo

1. A interface solicita a senha e recebe um cookie HttpOnly de sessão (8 horas). Se estiver em outro domínio, configure `CRYPY_MEMORY_CORS_ORIGIN` com a origem exata e `VITE_BABY_API_URL` no build do frontend.
2. A API lista e grava memórias no volume persistente.
3. A consulta contextual busca memórias e conversas anteriores antes de apresentar os resultados.
4. O endpoint de captura permite ao chatbot BABY registrar pares de pergunta/resposta, sem guardar conteúdo com aparência de credenciais.
5. O backup local cria um arquivo versionado e acrescenta um evento à linha do tempo.
6. A conexão Dropbox usa PKCE; o refresh token é criptografado no volume do backend.
7. A sincronização envia um pacote versionado, sem sobrescrever backups anteriores. A restauração mescla por ID e preserva registros locais.

## Rotas principais

- `POST /api/auth/session`
- `POST /api/baby/prepare-response` para recuperar memórias e conversas antes da resposta do chatbot
- `POST /api/baby/capture` para registrar o par pergunta/resposta após o chatbot responder
- `POST /api/memory/records` com ações `records.list/create/replace/delete`, `memory.context`, `memory.capture`, `memory.backup`, `memory.sync`, `memory.restore`, `memory.timeline`, `dropbox.status`
- `GET /api/memory/context?q=...`
- `GET /api/memory/status`
- `GET /api/dropbox/connect`
- `GET /api/dropbox/callback`

## Limites de homologação

O código está na branch principal, mas a integração não fica ativa em produção até que as variáveis sejam configuradas no host, o servidor seja implantado e sejam executados testes reais de login, gravação após reinício, OAuth, upload e restauração Dropbox. A captura de conversas precisa ser chamada pelo chatbot que produz as respostas; a rota está disponível, mas não pode registrar conversas de um chatbot que ainda não esteja ligado a ela.
