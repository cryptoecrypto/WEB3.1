# APIs da colmeia — verificação 2026-12-16

Conta oficial inalterada: 50.834.415. Nada apagado. Sem segredo neste registro.
Regra: somente API pública e gratuita.

## Conectadas provadas no site/backend (6 famílias)

1. API própria BABY no Railway — `/health` 200 e `/api/hive/evolution` 200 ao vivo.
2. Google OAuth/sessão do membro — `/api/member/session` 200 com origem do site; progresso/NANOBEE/conhecimento 401 sem login (rota no ar e protegida).
3. GitHub API pública — listagem da Árvore da Vida 200 (museus/holograma absorvem foto nova).
4. Binance data-api pública — ticker 24h 200 (painéis de mercado/preço ao vivo).
5. CoinGecko API pública — ping 200 (DATA HUB/preços, fallback).
6. GitHub MCP do BABY/Muse — status conectado e leituras/escritas aprovadas nos repos.

## Conectadas provadas via conectores do BABY, fora do site (5)

7. Google Drive — conectado, progresso salvo e pastas criadas em 2026-12-16. Backend do site ainda sem credencial OAuth no Railway.
8. Dropbox — conectado somente leitura (Lembrança). Backend do site: rota protegida, credencial não provada.
9. Cloudflare — conector conectado. R2 do backend: rota protegida, credencial não provada.
10. Instagram — conectado, publicação exige aprovação do Sensei.
11. Facebook — perfil conectado, publicação exige aprovação; Pages sem consentimento profissional.

Total provado: 11 famílias de API, sendo 6 no site/backend/repos e 5 via conectores do BABY.

## Implementadas no backend, protegidas, credencial/ativação não provada

- NEXUS status/consult/requests — 401 sem token.
- LUCY status/integrity/evidence — 423 desligada até flag+token no Railway.
- Storage sync Drive+R2+Railway — 401 sem sessão; credenciais/pastas pendentes no cofre.
- NANOBEE assistentes/conhecimento — rotas no ar; inferência real exige usuário logado e endpoint gratuito ativo.
- records.* GRUPO5, agents/providers run, NVIDIA NIM, Gemini imagens, Dropbox backend, memória, bridge, CCG, sincronização de repositórios, config global — rotas de status respondem 401 sem sessão; existência da rota não prova credencial do provedor.

## Planejadas / sem API pública

- DOLA app: sem API pública; modelos ByteDance via BytePlus/Volcano, decisão do Sensei dentro da regra pública/gratuita.
- CUDA/TensorRT/DLSS/Nsight: não são APIs HTML; equivalente web WebGPU/WebGL.
- SLH-DSA/híbrida pós-quântica e AES-256: arquitetura documentada, aguardando biblioteca/cofre.
- Threads, Kwai, TikTok, CRYPY Connect: sem caminho real conectado.

## Escopo e limites

Verificação somente leitura em 2026-12-16: probes ao vivo no backend Railway, APIs públicas Binance/CoinGecko/GitHub, status GitHub MCP e código local dos pacotes recentes. `search_code` retornou 0/incompleto e não foi usado como prova de ausência. Nenhum 429 nesta rodada. Ausência vale só para o escopo verificado; HTMLs gigantes e travessias pendentes seguem na auditoria automática.
