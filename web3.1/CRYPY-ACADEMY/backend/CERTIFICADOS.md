# CRYPY ACADEMY | Certificados de trilha autônoma

A versão fica desligada por padrão. A matrícula formal, a revisão do laboratório e os simulados por nível são independentes. A trilha autônoma usa cinco módulos autodeclarados e quatro respostas corretas entre cinco. O conteúdo é aberto e o gabarito pode ser consultado no cliente. A prova não é supervisionada. O certificado não atesta tempo de estudo ou grau acadêmico.

## Ativação após revisão

1. Conferir o serviço crypy-academy-api no Railway, o diretório de build e a origem do portal. Instalar as dependências de backend/package.json e executar npm test e npm run check. Validar o custo e a cota antes do uso real.
2. Com autorização para alterar o banco, aplicar awards.sql no Postgres da Academy. Validar primeiro numa base de teste. O registro contém identificador pseudônimo do aluno, curso, data, UUID, estado e recibo Gmail. Restringir acesso e definir retenção conforme a política da instituição.
3. No Google Cloud, registrar cliente web de login do aluno com as origens HTTPS do portal. Configurar ACADEMY_GOOGLE_CLIENT_ID. O servidor exige e-mail Google verificado do Gmail ou Workspace. Não conceder permissão de envio aos alunos.
4. Ativar a API Gmail no projeto da Academy. Em cliente separado, a conta oficial deve autorizar OAuth com acesso offline e escopos openid, email e https://www.googleapis.com/auth/gmail.send. Guardar ACADEMY_MAIL_CLIENT_ID, ACADEMY_MAIL_CLIENT_SECRET, ACADEMY_MAIL_REFRESH_TOKEN e ACADEMY_MAIL_FROM somente nas variáveis protegidas do serviço. O remetente deve ser o endereço principal verificado. Não usar credenciais do BABY ou do Gmail de alunos.
5. Após aprovação, definir ACADEMY_CERTIFICATES=enabled. Conferir /api/academy/config, a entrada pelo Google, o PDF e o registro numa conta de teste autorizada. Testar nota insuficiente, entrega e repetição no celular. Não confundir aceite do provedor com chegada à caixa de entrada.
6. Se houver falha após a reserva no banco, o registro permanece pending. Conferir manualmente a pasta de enviados pelo destinatário, data e código do PDF antes de qualquer reconciliação. Não repetir de forma automática. Para desativar, desligar ACADEMY_CERTIFICATES e preservar registros. Para reverter o código, restaurar a revisão anterior sem remover a tabela.

## Verificação local

O teste de backend usa banco, identidade Google e transporte simulados. A verificação de interface em ambiente isolado usa elementos simulados e executa o script da matriz nas combinações válidas de área, curso e nível. Nenhuma credencial ou entrega externa é necessária.
