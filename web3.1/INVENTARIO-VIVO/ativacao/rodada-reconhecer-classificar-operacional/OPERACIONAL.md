# Validação operacional por amostragem — CRYPY 2026-12-13 (lote 1)

**MODO REAL:** operacional só sobe com prova reproduzível em conteúdo real.
Parse local conta como **operacional-local-parse** (nível próprio, abaixo do
operacional vivo). Amostragem **não** extrapola para milhões. Nada apagado,
main intocada, nenhuma escrita no GitHub nesta frente, nenhum código da
colmeia executado (JS só compilado sem rodar), nenhum binário/compactado/
script Windows tocado.

## Veredito do lote

- Ligados estruturais/declarados: **4.150.420 / 4.163.871** (inalterado).
- **Operacional vivo comprovado (navegador/Actions/backend): 0** (inalterado).
- **Operacional-local-parse comprovado dentro do universo: 9 itens**
  item-a-item = 8 dos 4.142 novos + 1 home `index.html` dos 32.
  Família inferida: **0** sondas concluídas. Home declarada 3.889.197:
  **0** operacional (parse da página não promove a contagem declarada).
- Falhas reais: **2** (`.lng` symlink inválido, abaixo).
- Bloqueio: **429/rate-limit** na leitura GitHub interrompeu o lote no
  11º item do estrato A; parada sem retry, como mandado. O restante da
  amostra ficou **não testado** — nem aprovado, nem reprovado.

## 1. Plano de amostragem (estratificado, determinístico)

- **Semente:** `20261213`. Ordenação de cada pool por
  `sha256("20261213|<repositório>|<caminho>")` crescente — qualquer pessoa
  reproduz a mesma amostra a partir dos JSONs de ativação.
- **Estrato A — itens item-a-item novos (4.142):** 6 por `papelReal`
  (configuração, dado, estilo, mídia, página, registro, script = 42),
  round-robin por `subtipo` dentro do papel (cobre json/json-config/config/
  domínio; json/recurso-idioma; css; mídia; html/payload-renomeado;
  texto/outro; código/teste). Pool restrito a **≤256 KiB** por viabilidade
  de leitura: 3.532 dos 4.142; **610 itens grandes fora do pool** (página
  481, registro 48, mídia 28, estilo 17, script 17, dado 11, configuração 8)
  — lote próprio futuro, não contam como testados.
- **Estrato B — workflows (31 dos 32 já ligados):** 6 primeiros pela mesma
  ordenação; prova = YAML parse + `jobs`/trigger presentes. Não prova
  execução verde no Actions.
- **Estrato C — família NANOBOOTS inferida (257.049):** sondas nas
  fronteiras dos intervalos do resolvedor (1, 2197, 2198, 4394, 4395, 8788)
  × `bio.md` e `BEE-CURSOR.json` (este último deve **não existir** em
  2198–4394, template só-md — ausência esperada também é prova) +
  `vfs-manifest.json` e `bee-cursor-runtime.js` em 1 e 8788 = 16 sondas.
  Cada sonda vale **1 arquivo real**; nunca multiplica pelas cópias inferidas.
- **Estrato D — home:** cópia local real de `index.html` (17.776.116 bytes):
  parse HTML completo + conferência do blob SHA do registro + constantes
  declaradas por regex, sem executar JS e sem navegador.
- **Estrato E — artefatos locais fora do universo:** 16 JSONs da ativação
  (PR #300) + 13 JSONs do registro vivo (Ponte 1) parseados localmente.
  Provam que os artefatos das pontes são consumíveis; **não somam** ao universo.
- **Critério de aprovação por item:** conteúdo real obtido (leitura GitHub
  somente leitura ou disco local) **e** `sha1("blob <len>\0"+conteúdo)`
  igual ao `gitBlobSha` do registro **e** parse real do formato
  (JSON/YAML/HTML/CSS/JS compile-only/mídia PIL/texto UTF-8 estrito).
  Divergência de SHA ou erro de parse = falha com motivo, item rebaixado
  do nível operacional (estrutural permanece até decisão).
- **Execução:** `validar_amostra.py` (nesta pasta), sequencial, timeout
  90 s/item na leitura e 20 s no parse JS, parada imediata em 429.

## 2. Resultado por estrato

| Estrato | Amostra | Operacional-local-parse | Falhou | Não testado |
|---|---:|---:|---:|---:|
| A itens (4.142) | 42 | **8** | **2** | 32 (429) |
| B workflows (31) | 6 | 0 | 0 | 6 (429) |
| C família (sondas) | 16 | 0 | 0 | 16 (429) |
| D home (1 dos 32) | 1 | **1** | 0 | 0 |
| E artefatos locais (fora do universo) | 29 | 29 | 0 | 0 |

Não testados do universo inteiro após o lote: 4.174 itens item-a-item
ligados − 9 comprovados − 2 falhos = **4.163 itens sem prova operacional**;
família 257.049 e home declarada 3.889.197 integralmente sem prova operacional.

### Aprovados com prova (conteúdo real + SHA confere + parse)

| Item | Método | Prova resumida |
|---|---|---|
| HD-MATRIZ `crypy-server-bridge/nexus-openapi.yaml` | yaml.safe_load | 4.591 B, SHA `5ba4788a…` confere, chaves openapi/paths/servers/security |
| WEB3.1 `web3.1/CRYPY-13-CHATBOOTS/CNAME` | UTF-8 estrito | 24 B, SHA `1309078c…`, 1 linha (domínio) |
| WEB3.1 `web3.1/CRYPY-NEWS/hd-matriz/crypy-server/package.json` | json.loads | 947 B, SHA `6dcb0bb0…`, mapa com 10 chaves |
| LUCY-DEFENDER `CRYPY-SOCIAL/workflows/crypy-13-chatboots-tests.yml` | yaml.safe_load | 1.400 B, SHA `e7cac193…`, trigger + 1 job (fora de `.github/workflows`, não roda no Actions — só parse) |
| WEB3.1 `CNAME` | UTF-8 estrito | 24 B, mesmo blob `1309078c…` (duplicata preservada) |
| WEB3.1 `web3.1/BABY-IA/momory-boost/Manifest.json` | json.loads | 492 B, SHA `61330be6…`, 8 chaves |
| LUCY-DEFENDER `CRYPY-SOCIAL/04-SOCIAL-CRYPYKUT/memory-boost/Fila-Sync.json` | json.loads | 457 B, SHA `bc097ba6…`, 7 chaves |
| HD-MATRIZ `CRYPY-13-CHATBOOTS/chatboots/baby/profile.json` | json.loads | 1.380 B, SHA `502ba6a5…`, 12 chaves |
| WEB3.1 `index.html` (home, estrato D) | html.parser + regex | 17.776.116 B, SHA `c72e08e2…` confere com o registro; 2 documentos compostos, 14 `<script>`, 0 `<canvas>` estático (canvas nasce via JS), `3889197`×6, `299169`×31, `fetch(`×5 — constantes declaradas presentes, **sem** prova de render/FPS |

### Falhas (rebaixadas do operacional, com motivo)

| Item | Motivo |
|---|---|
| WEB3.1 `web3.1/CRYPY-NVIDIA/German.lng` | Conector: blob `629c6e75…` "is not a valid internal symbolic link target" — o arquivo é um **symlink** no git, não conteúdo de idioma consumível por esta via |
| LUCY-DEFENDER `CRYPY-NVIDIA/Dutch.lng` | Idem, blob `151447a4…` symlink inválido |

Achado: os `.lng` (87 nos 4.142) foram classificados estruturalmente como
"dado/recurso-idioma", mas ao menos os 2 amostrados são symlinks. **Não**
se afirma que os 87 falham — exige lote de conferência de `mode` na árvore.
Até lá, nenhum `.lng` deve subir de nível, e o papel real dos 87 merece revisão.

### Bloqueio exato

Item `reports/hash-inventory/CRYPY-SHOTS.json` (LUCY-DEFENDER) retornou
**429/rate-limit**; pela regra da rodada o lote parou sem retry. Por isso
estilo, mídia, página, registro, script/teste, workflows e família ficaram
sem nenhuma prova neste lote. Retomar é lote novo, com a mesma amostra
determinística (os 32+6+16 não testados já estão listados em
`operacional.json`), respeitando janela de rate-limit.

## 3. O que NÃO pode ser extrapolado

1. 8/10 itens testados do estrato A **não** promovem os 4.142, nem os
   papéis configuração/dado como um todo (amostra ≤256 KiB, 2 papéis só).
2. Parse local ≠ operacional vivo: nenhuma página foi aberta em navegador,
   nenhum workflow foi visto verde, nenhum backend respondeu. **Vivo = 0.**
3. Home parseada ≠ 3.889.197 nanoboots operacionais; continua contagem
   declarada com 1.200 partículas visuais declaradas.
4. Família continua inferida: 0 sondas concluídas, 257.049 sem prova nova.
5. Artefatos locais (29) estão fora do universo; não inflam o total.

## 4. Próximos lotes e critérios de promoção no painel

Ordem sugerida (cada lote: mesma semente, lista prévia, parada em 429):

1. **Retomada A/B/C** — os 54 não testados já sorteados, em janelas curtas
   (≤15 leituras/janela) para não bater rate-limit de novo.
2. **Lote `.lng`/symlinks** — conferir `mode` dos 87 `.lng` (e demais itens
   com blob de symlink) por listagem de árvore; reclassificar papel real.
3. **Lote grandes (>256 KiB, 610 itens)** — leitura por faixa/hash quando
   possível; páginas payload-renomeado (112) só parse HTML, nunca executar.
4. **Lote scripts/testes** — compile-only primeiro (já no plano); execução
   só de testes conhecidos, sandbox sem rede/segredos, timeout, e só com
   autorização específica — teste verde é nível acima do parse.
5. **Lote páginas no navegador** (frente com browser) — abrir amostra,
   console sem erro fatal, screenshot; é o que cria operacional vivo de página.
6. **Lote workflows verdes** — ler runs recentes dos 31 (somente leitura);
   verde recente = operacional vivo do workflow; sem run = só parse.
7. **Lote família reforçado** — fronteiras + sorteio interno dos intervalos;
   cada sonda conta 1; selo "inferido" só cai com listagem integral ou
   resolvedor validado contra a árvore real.
8. **Lote home vivo** — navegador: FPS/render, destinos dos 5 `fetch`,
   partículas reais vs 1.200 declaradas.

**Critérios de promoção no painel (níveis separados, nunca somar):**

- `operacional-local-parse`: conteúdo real + SHA confere + parse do formato.
  Sobe item a item, só os testados. Hoje: **9**.
- `operacional-local-execucao`: script/teste conhecido executado em sandbox
  sem rede/segredos com resultado registrado. Hoje: **0**.
- `validado-operacional` (vivo): prova no ambiente real — página no
  navegador, workflow verde, backend respondendo. Hoje: **0**.
- Falha em qualquer lote rebaixa o item do nível tentado com motivo
  registrado; estrutural só cai por decisão do Sensei ou reclassificação
  aprovada (caso `.lng`).
- Painel deve mostrar os três níveis lado a lado com denominadores
  próprios (itens / família / home declarada), sem percentual sobre
  4.163.871 que misture parse de 9 itens com milhões declarados.

## Arquivos

- `OPERACIONAL.md` — este relatório.
- `operacional.json` — contagens + resultado item a item (prova, método, motivo).
- `resultados-amostra.json` — saída bruta do validador.
- `validar_amostra.py` / `finalizar.py` — reprodução do lote.
