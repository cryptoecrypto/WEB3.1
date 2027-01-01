# CRYPY ACADEMY | Participação em curso livre

Aulas e prova gratuitas. O certificado opcional por aluno, curso e nível só fica disponível depois do registro das cinco atividades e da aprovação em pelo menos quatro questões da prova final. A prova é aberta e não supervisionada. O PDF não atesta carga horária nem confere grau acadêmico. A verificação do laboratório continua separada.

| Nível | Valor do certificado |
| --- | --- |
| Básico | Grátis |
| Médio | Grátis |
| Avançado | R$ 49,00 |
| Sênior (nível interno) | R$ 99,00 |

## Política de estorno dos certificados pagos

Certificados pagos: o consumidor pode solicitar o reembolso integral por arrependimento em até 7 dias corridos, contados da contratação ou do recebimento do certificado, conforme a legislação aplicável. Encerrado esse prazo, não haverá estorno por mero arrependimento. Permanecem assegurados os reembolsos e demais direitos previstos em lei, inclusive em caso de cobrança indevida, falha ou não entrega.

A solicitação deve poder ser realizada pela mesma ferramenta de contratação ou pelo canal de atendimento. Confirmar o recebimento do pedido, conferir a transação original no Santander e registrar o reembolso devido imediatamente, sem nova transferência para outra chave, com trilha de auditoria e proteção contra duplicidade. Não bloquear automaticamente pedidos fora do prazo sem considerar as exceções legais. Não apagar o histórico de estudo. Nenhuma devolução automática está habilitada; implementar e homologar o fluxo efetivo antes de abrir as vendas.

## Ativação pendente

1. Revisar identificação do fornecedor, atendimento, privacidade, cancelamento, direito de arrependimento, devolução e condições fiscais antes da venda. Revisar o nome do último nível para evitar confusão com grau de doutorado.
2. Instalar as dependências e executar `npm run migrate:certificates` como etapa pré-deploy autorizada no PostgreSQL da Academy. A migração é transacional, mantém os registros existentes e detecta tabelas incompatíveis. Conferir persistência e isolamento. Usar um segredo aleatório exclusivo ACADEMY_BRIDGE_TOKEN de pelo menos 32 caracteres no BABY e na Academy via cofre. A ponte na rota /api/member/academy usa a sessão Google da HOME. Entrar novamente após a atualização para que a sessão tenha o e-mail verificado. Não entregar segredos ao navegador.
3. Configurar Gmail API com consentimento offline da conta oficial nos escopos openid, email e https://www.googleapis.com/auth/gmail.send. Usar ACADEMY_MAIL_FROM, ACADEMY_MAIL_CLIENT_ID, ACADEMY_MAIL_CLIENT_SECRET e ACADEMY_MAIL_REFRESH_TOKEN somente no servidor. Após homologação e aprovação, definir ACADEMY_CERTIFICATES=enabled.
4. Confirmar com o Santander a habilitação da API Pix Recebimentos, gestão da chave, suporte à notificação de Pix estático com txid, escopo de consulta, custos, autenticação e caminho versionado da API. O adaptador proposto usa OAuth com Basic, certificado de cliente e GET de Pix por endToEndId. Validar o contrato no ambiente de homologação antes da ativação. O host no módulo é fixo de produção. Não usar dados de produção em testes. Se o banco não aceitar essa modalidade, manter desabilitado até adaptar a cobrança.
5. Configurar no cofre ACADEMY_PIX_KEY, ACADEMY_PIX_NAME, ACADEMY_PIX_CITY, SANTANDER_CLIENT_ID, SANTANDER_CLIENT_SECRET, SANTANDER_CERT_PEM, SANTANDER_KEY_PEM, SANTANDER_KEY_PASSPHRASE se aplicável, SANTANDER_PIX_PATH e SANTANDER_WEBHOOK_TOKEN exclusivo de pelo menos 32 caracteres. Não colocar chaves privadas no repositório. Registrar no banco um gateway que valide o certificado de cliente do Santander, descarte cabeçalhos de autorização externos e encaminhe o POST de eventos para /api/academy/santander/pix com Bearer interno. O gateway não está provisionado. Não expor diretamente o segredo ao banco ou ao navegador.
6. Somente com domínio, gateway, banco e Gmail validados, habilitar SANTANDER_PIX_ACTIVE=enabled. A criação de novas cobranças exige também ACADEMY_PAID_CERTIFICATE_SALES=enabled, separada da conciliação e dos certificados gratuitos. Manter essa variável ausente até autorização explícita, confirmação da elegibilidade da conta e das tarifas, homologação bancária e teste de envio Gmail. O evento sinaliza o crédito. A confirmação vem da consulta independente ao banco. Chave, valor, identificação, data e ausência de devolução precisam coincidir. Conferir em ambiente de teste o QR, o processamento repetido, a entrega e o reembolso. Não há operação de saída da conta implementada.
7. O registro guarda nome e e-mail até o aceite do Gmail. Depois conserva identificador pseudônimo, curso, nível, nota, datas, referência do crédito e ID da mensagem. Definir política de retenção. Estado pending exige conferência de envio antes de qualquer reprocessamento. Para pausar novas vendas, retirar ACADEMY_PAID_CERTIFICATE_SALES (ou definir disabled), mantendo SANTANDER_PIX_ACTIVE e as credenciais válidas para conciliar pedidos já criados. A pausa não cancela Pix já emitidos. Não utilizar conta ou API de produção em testes; confirmação automática em conta pessoa física e gratuidade dependem do Santander. Reverter o código preservando registros.

## Evidência local

Executar node academy-check.cjs na pasta da Academy e npm test em backend. Verificar também os testes da ponte no HD-MATRIZ. Testes isolados com interfaces e provedores simulados, sem comprovação de tráfego financeiro, entrega real ou validação em aparelho Android.

Em 29/12/2026, o token OAuth da conta oficial foi renovado e o Gmail aceitou um PDF demonstrativo marcado TESTE (HTTP 200, SENT); a entrega e a visualização foram confirmadas no Android. Esse teste direto não substitui a homologação do fluxo aluno → BABY → Academy → PostgreSQL → Gmail. Manter novos certificados pagos desabilitados até a homologação Santander.

## Recuperação do envio

Uma rejeição explícita do endpoint de envio Gmail (HTTP 400/401/403, corpo estruturado e motivo de erro reconhecido como entrada, autenticação ou permissão) devolve o pedido à situação de certificado liberado, preservando identidade, registro e pagamento. O aluno autenticado pode tentar novamente quando a causa estiver resolvida, sem novo Pix. Não há repetição automática de envios. Limites 429 (e 403 de cota), timeouts, 5xx, resposta incompleta e falha de gravação após aceite permanecem em conferência (pending). Não liberar nem reenviar automaticamente.

Cada PDF tem um registro estável usado também no cabeçalho Message-ID: `<academy-REGISTRO@cryptoecrypto.com.br>`. O atendimento autorizado deve conferir na conta emissora os Enviados (busca `rfc822msgid:academy-REGISTRO@cryptoecrypto.com.br`, destinatário, horário e registro do PDF; o provedor pode modificar o cabeçalho). Uma busca sem resultado não comprova ausência de envio. Somente registrar aceite com evidência positiva ou, após conferência independente da rejeição definitiva, liberar nova tentativa por manutenção autorizada. Não ampliar escopos Gmail nem expor dados do aluno para automatizar essa conferência. Antes de produção, validar a duração do OAuth, renovar segredos expostos pelo titular e homologar a recuperação com conta de teste. Referência oficial: https://developers.google.com/workspace/gmail/api/guides/handle-errors

## Consolidação com Método Colmeia
Este documento trata dos certificados de participação dos 27 cursos, não dos valores/avaliações oficiais do Método Colmeia. O adaptador legado agora recusa pagamentos enquanto não houver autorização individual de produção, homologação do banco, tarifas aceitas e a chave CNPJ empresarial informada pelo titular em formato de 14 dígitos. Os flags adicionais estão no README. Não alterar registros de pedidos anteriores nem reatribuir destinos. Nenhuma cobrança ou devolução foi executada.
