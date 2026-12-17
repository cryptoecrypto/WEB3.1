# Login que salva + espaço de armazenamento de todos os usuários (2026-12-16)

Pergunta do Sensei: "por que a colmeia não está salvando os dados do meu
login? você tem que criar um espaço para armazenamento de todos os usuários".

## Causa (provada)

1. Sessão de membro só em memória no backend: todo deploy/restart deslogava
   todo mundo.
2. Página só conferia a sessão ao clicar em "Entrar"; recarregar mostrava
   "Entrar" de novo.
3. Rota de progresso existia, mas a página nunca a chamava: nada era salvo.

## Correção

- Backend (HD-MATRIZ PR #141, fundida e em produção): sessões persistentes em
  disco (30 dias, só hash do sid) + `POST /api/member/storage`, espaço
  privado por usuário (1 MiB, 200 chaves), isolado pela sessão Google.
- Página (este pacote): `crypy-bee-progresso.js` confere a sessão ao abrir,
  mostra o nome no botão, expõe `window.CRYPY_MEMBER_STORAGE`
  (get/set/delete/list + progresso) e sincroniza o progresso das abelhas
  para a chave `bee-progresso` do espaço do usuário logado (60s e ao sair da
  aba, só quando muda). Sem login, nada é enviado.

## Prova restante

Usuário real (Sensei) entrar com Google no site, recarregar e ver o nome
continuar; progresso salvo no espaço dele. Limite honesto: arquivos do
backend vivem no disco do Railway — volume persistente no `dataDir` ou
sincronização Drive/R2 garantem contra troca de disco em redeploy.
