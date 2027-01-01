# CRYPY Academy API

Backend isolado da CRYPY Academy. Não reutiliza nem acessa o backend BABY/HD MATRIZ.

## Rotas
- `GET /health` — healthcheck.
- `GET /api/status` — informa estado sem revelar credenciais.
- `GET /auth/dropbox/start` — inicia OAuth 2.0 com PKCE e acesso offline.
- `GET /auth/dropbox/callback` — valida state, troca code e guarda refresh token no volume.
- `POST /api/dropbox/upload` — upload protegido por Bearer `ACADEMY_SYNC_KEY`; aceita apenas destinos em `/MEMORY-BOOST/`.

## Variáveis Railway
- `APP_ORIGIN=https://cryptoecrypto.github.io/WEB3.1`
- `DROPBOX_APP_KEY` — App Key do app Dropbox da Academy.
- No Dropbox Developers, habilitar o escopo `files.content.write` e cadastrar o Redirect URI exatamente como acima. O fluxo PKCE usa acesso offline e não precisa de App Secret.
- `DROPBOX_REDIRECT_URI=https://crypy-academy-api-production.up.railway.app/auth/dropbox/callback` — registrar exatamente no Dropbox Developers.
- `DROPBOX_TOKEN_FILE=/data/dropbox-token.json`
- `ACADEMY_SYNC_KEY` — segredo aleatório forte, diferente da App Key; necessário para autorizar chamadas de upload.

Nunca inserir App Secret, refresh token ou ACADEMY_SYNC_KEY em HTML, GitHub ou mensagens. O fluxo usa PKCE e não requer App Secret. Montar volume persistente em `/data` antes de autorizar a conta.

## Observações de segurança
- OAuth state aleatório e de uso único, PKCE S256 e token exchange no servidor.
- Refresh token é gravado somente no volume persistente.
- CORS restrito à origem configurada.
- Upload limitado a `/MEMORY-BOOST/`, sem permitir caminhos ascendentes.
- Não há endpoint público para ler token nem para explorar o volume.
- Antes do primeiro upload real, validar o conteúdo e o destino. A rota usa modo `add` para não sobrescrever arquivos existentes.

## Verificação
`npm run check` e `GET /health`.


## Método Colmeia — preparação Pix Santander e certificação (01/01/2027)

Fluxo isolado `/api/metodo/*`, tabelas PostgreSQL `mc_*_v1` criadas somente quando o módulo acadêmico é habilitado. O HTML oficial é separado da área de estudo prática. O servidor valida a identidade Google e o e-mail verificado; piloto com contas Gmail, revisão humana pelo titular autorizado, atividades e prova oficial (20 questões, mínimo 70%, até 3 tentativas). A prova de prática local não vale como aprovação. As quatro tarifas são fixadas no servidor: R$ 39,99 / 49,99 / 129,99 / 499,99. Cartão e parcelamento não implementados nesta etapa.

### Configuração protegida (não definir valores de produção agora)
- `ACADEMY_METHOD_ENABLED=false`, `ACADEMY_METHOD_MODE=off` (padrão, sem chamadas externas).
- `ACADEMY_GOOGLE_CLIENT_ID`: OAuth web com origens autorizadas; `ACADEMY_METHOD_ADMIN_SUB`: identificador Google verificado da conta institucional, não inferir do e-mail.
- `ACADEMY_OFFICIAL_EXAM_BANK_JSON`: JSON privado entregue ao titular separadamente; não incluir no GitHub, no HTML ou em logs.
- `SANTANDER_PIX_CLIENT_ID`, `SANTANDER_PIX_CLIENT_SECRET`, `SANTANDER_PIX_CERT_PEM`, `SANTANDER_PIX_KEY_PEM`: dados fornecidos pelo banco; armazenar como segredos.
- `SANTANDER_PIX_SANDBOX_KEY`: chave exclusiva de homologação fornecida pelo banco.
- `ACADEMY_PIX_WEBHOOK_SECRET`: segredo aleatório URL-safe de 32 a 128 caracteres, não divulgar.
- `ACADEMY_PIX_KEY`: CNPJ empresarial confirmado pelo titular, 70.988.238/0001-52. Verificar recebimento por consulta bancária.
- `ACADEMY_PUBLIC_API_URL=https://crypy-academy-api-production.up.railway.app`.
- `ACADEMY_MAIL_CLIENT_ID`, `ACADEMY_MAIL_CLIENT_SECRET`, `ACADEMY_MAIL_REFRESH_TOKEN`, `ACADEMY_MAIL_FROM=cryptoecryptosubc@gmail.com`: OAuth Gmail com autorização do titular, nunca senha.
- Barreiras de produção, manter ausentes/false até validação: `ACADEMY_METHOD_HOMOLOGATED`, `ACADEMY_PIX_SANDBOX_HOMOLOGATED`, `ACADEMY_CERT_MAIL_HOMOLOGATED`, `ACADEMY_CERT_MAIL_ENABLED`, `ACADEMY_PIX_BANK_CONFIRMED`, `ACADEMY_PIX_FEES_APPROVED`, `ACADEMY_PIX_PRODUCTION_AUTHORIZED`.

### Sequência de homologação
1. Aguardar Santander confirmar habilitação, contrato e ausência de custo dentro dos limites desejados; nunca presumir gratuidade.
2. Verificar orçamento do Railway/PostgreSQL existente antes de iniciar serviço ou configurar variáveis. Validar migração e transações reais em ambiente isolado.
3. Validar OAuth Google com duas contas distintas, segregação, administração e fluxo no Android. Carregar banco oficial protegido.
4. Habilitar somente `sandbox` com credenciais de homologação; testar OAuth/mTLS, campos obrigatórios da cobrança, QR/copia e cola, consulta do pagamento (txid, chave destinatária, valor, status, E2E, devoluções), autenticação e registro do webhook conforme contrato Santander. A rota de webhook trata a notificação como indicação para consultar o banco, nunca como prova. O registro do webhook no banco não é automatizado. Os formatos exatos da API dependem da homologação real.
5. Verificar simulação de pagamento, duplicidade, concorrência, falhas, expiração, devolução. Sandbox nunca emite certificado oficial.
6. Homologar Gmail com envio controlado autorizado e PDF, confirmar conta remetente, destinatário verificado e consulta pública limitada. Em caso de envio ambíguo, revisar manualmente (sem reenvio automático). Requer consumidor/operador para revisar estados pendentes e reconciliação; sem tarefa paga ou worker novo. Reconsulta bancária pode revogar certificado após devolução; não inicia devoluções. Não há regeneração automática de cobrança vencida.
7. Somente após aprovação explícita do titular e todos os testes, confirmar as barreiras, ativar produção e realizar publicação controlada. Nenhum pagamento, envio ou ativação real ocorreu nesta preparação.

### Testes locais
`npm run check && npm test` — 12 testes locais, incluindo consultas e notificações Santander simuladas, duplicidade, valor divergente, bloqueio de certificado no sandbox, prova, PDF e módulo desligado sem acesso a banco/serviços. Não substituem homologação real de PostgreSQL, Santander, Google/Gmail ou Android.

### Revalidação 01/01/2027
14 testes locais aprovados: acrescentada verificação RSA real com JWKS fictício e transporte Gmail fictício (OAuth, MIME/PDF e rejeição de erro do provedor). Corrigida resposta de autenticação para JWT com JSON nulo e bloqueada mudança de nível/saída durante operações assíncronas na interface. Conta Gmail institucional retornou mensagem de teste na caixa INBOX/SENT via conector, independente do runtime da Academy. Não confirma OAuth Gmail do servidor. Navegador local não iniciou (binário Chromium ausente), PostgreSQL Railway permanece SLEEPING e nenhuma configuração/ativação foi aplicada. Android e testes reais de integração continuam pendentes.

### Consolidação de 01/01/2027 — currículo geral + Método Colmeia
Mantém as duas trilhas (27 cursos / 135 atividades e Método Colmeia de 13 módulos / 39 aulas); a interface principal atual mantém biblioteca, HQ, progresso, filtros, navegação e tema atual. O portal legado de participação e o Método Colmeia possuem rotas, tabelas, critérios e preços separados. A migração legada é explícita (`npm run migrate:certificates`), nunca executada nesta rodada. `npm run check && npm test && npm run check:catalog`: 97 testes locais + 61 combinações do catálogo; sintaxe de seis HTMLs aprovada. Os testes de banco em memória usam SQLite/adaptação ou mocks, não PostgreSQL Railway.
O Pix de ambos permanece desligado. O fluxo legado exige agora adicionalmente `ACADEMY_PIX_BANK_CONFIRMED=true`, `ACADEMY_PIX_FEES_APPROVED=true`, `ACADEMY_PIX_PRODUCTION_AUTHORIZED=true`, `ACADEMY_PIX_SANDBOX_HOMOLOGATED=true`, `ACADEMY_LEGACY_PIX_HOMOLOGATED=true` e a chave CNPJ empresarial em 14 dígitos. O Método Colmeia mantém suas barreiras independentes. Não reaproveitar pedidos com destino antigo; reconciliação manual se houver histórico. Nenhuma flag foi definida. Não publique antes de testar o bridge #227, sessões A/B, migração real do Postgres, dependências do runtime, Android e Gmail OAuth. 
