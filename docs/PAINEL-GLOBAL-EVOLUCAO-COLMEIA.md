# Painel Global de Evolução e Controle da Colmeia

## Variável única compartilhada pelas 13 abelhas

Nome exato no ambiente Railway do BABY:

`CRYPY_NANOBOTS_GLOBAL`

Formato recomendado (JSON em uma única linha):

`{"schema_version":"1.0.0","enabled":true,"scope":"CRYPY_WEB31_HIVE","bee_ids":["abe-01","abe-02","abe-03","abe-04","abe-05","abe-06","abe-07","abe-08","abe-09","abe-10","abe-11","abe-12","abe-13"],"features":{"registry":true,"local_cognition":true,"virtual_colony":true,"memory_metrics":true,"memory_export":true,"baby_session_bridge":true,"persistent_sync":false},"policy":{"shared_config":true,"individual_identity":true,"individual_memory":true,"least_privilege":true,"production_changes_require_sensei_approval":true,"autonomous_code_execution":false,"autonomous_replication":false}}`

Esta variável é configuração comum, não é token. Não colocar chaves, senhas, cookies ou tokens nela. Segredos de autenticação, caso necessários ao backend, permanecem em variáveis secretas separadas e nunca são enviados ao navegador.

## O que o painel lê hoje

- Registro oficial com as 13 identidades, ordem, papéis, permissões, estado cadastrado, motor, escopo de memória e ativos visuais.
- Estatísticas reais expostas pelo motor cognitivo local: total de memórias, distribuição por abelha e chamadas BABY observadas nesta sessão do runtime.
- Estado de conexão e autenticação do BABY somente após executar o health-check e verificar a sessão, usando as rotas já existentes `/health` e `/api/auth/session`.
- Histórico remoto e sincronização persistente ficam explicitamente bloqueados até o backend BABY disponibilizar e autenticar as rotas correspondentes. O painel não simula essas operações.
- Exportação do pacote de memórias locais existente no navegador.

## O que não deve ser confundido com ativação

- Cadastro ou presença visual não comprova agente autônomo ativo.
- As 13 identidades compartilham o modelo central BABY para inferência; não são 13 modelos LLM independentes.
- A memória atual é local ao navegador/IndexedDB; exportar não é sincronizar com o servidor.
- Reprodução/clone de novas instâncias permanece proposta sujeita a revisão e aprovação.
- A variável global ainda precisa ser validada no ambiente BABY e lida por uma rota autenticada do backend antes de ser considerada sincronizada. A simples presença de uma variável no Railway não comprova que o runtime a consome.

## Arquivos

- `assets/crypy-hive-evolution-control.js`: painel e colmeia virtual.
- `assets/crypy-hive-evolution-control.css`: interface responsiva desktop/mobile.
- `web3.1/assets/js/crypy-global-nav.js`: carregamento global dos recursos.
