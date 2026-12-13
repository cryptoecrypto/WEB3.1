# Faltantes reconhecidos exatamente — rodada CRYPY 2026-12-13

**Escopo:** inventário auditável somente leitura. Nada escrito em repositório,
painel nem GitHub alterados, nada apagado, nenhum conteúdo
desconhecido/compactado/binário executado. Nenhum cânone, backend, hospedagem,
token, `App.tsx`, BABY LIVE, workflow ou destino dos 89 decidido aqui.
**MODO REAL:** nenhum faltante sem nome/motivo; família é inferida por
template, não fingida como listagem integral.

**Fontes lidas:** `ligar-ativaveis-2026-12-13/ANALISE.md`, `CONEXOES.md`,
`RELATORIO-EXECUCAO.md`, `build_ativacao.py` e o registro vivo em
`registro-vivo-ativos-dlls-2026-12-13/push/web3.1/INVENTARIO-VIVO/`
(índice + 9 partes de itens, 4.443 itens). A regra de categoria é a mesma de
`build_ativacao.py`: conectado=0, ativável agora=1, decisão Sensei=2,
ponte futura=3, quarentena=4.

**Arquivos desta entrega:**

| Arquivo | Conteúdo |
|---|---|
| `faltantes-itens.json` | Os **269** itens item a item faltantes (80 decisão + 100 ponte futura + 89 quarentena), com repo/caminho/papel/subtipo/extensão/blob/tamanho/estado/motivo exato/próximo passo |
| `faltantes-familia.json` | Os **13.182** faltantes da família NANOBOOTS resumidos em 2 entradas de template (`App.tsx` 6.591 decisão; `legion.dll` 6.591 ponte futura), com intervalos e fórmula |
| `gerar-faltantes.py` | Regenera os dois JSON a partir do registro vivo (somente leitura da fonte) |
| `verificar-faltantes.py` | Validador reproduzível: somas, unicidade dos 269, coerência categoria×papel/extensão e conferência do conjunto exato contra o registro vivo |

Comando de conferência:

```bash
python3 ~/workspace/reconhecer-faltantes-2026-12-13/verificar-faltantes.py
# itens faltantes: 269 (decisao 80, ponte 100, quarentena 89)
# familia faltantes inferidos: 13182 (App.tsx 6591, legion.dll 6591)
# faltam total: 13451 = 6671 + 6691 + 89
# ligados estrutural/declarado: 4150420 | universo: 4163871
# fonte: registro vivo conferido item a item (conjunto exato dos 269)
# RESULTADO: OK
```

## 1. Reconciliação dos 13.451

Universo **4.163.871** = ligadas **4.150.420** + faltam **13.451**.
Faltam **13.451 = 6.671 decisão Sensei + 6.691 ponte futura + 89 quarentena**.

| Camada | Ligadas (estrutural/declarado) | Decisão Sensei | Ponte futura | Quarentena | Faltam | Total |
|---|---:|---:|---:|---:|---:|---:|
| Itens item a item | 4.174 (32 já + 4.142 pontes A–D) | 80 | 100 | 89 | 269 | 4.443 |
| Família NANOBOOTS (inferida) | 257.049 | 6.591 | 6.591 | 0 | 13.182 | 270.231 |
| Nanoboots da home (declarados) | 3.889.197 | 0 | 0 | 0 | 0 | 3.889.197 |
| **Universo** | **4.150.420** | **6.671** | **6.691** | **89** | **13.451** | **4.163.871** |

Honestidade dos níveis (não somar níveis diferentes como se fossem iguais):

- Itens: **conectado-estrutural** (ponteiro repo/caminho/blob/papel conferido;
  22 HD-MATRIZ com código lido são subconjunto dos 4.142, sem dupla contagem).
- Família: **conectado-estrutural-inferido** por template+intervalos+sondas.
- Home: **contagem declarada validada** 13 × 299.169, com 1.200 partículas
  visuais amostradas; não são execuções/processos individuais comprovados.
  A `index.html` da home é 1 dos itens ligados; os 3.889.197 são a camada
  declarada dentro dela, não dupla contagem do item.
- **Validado-operacional comprovado: 0** em todas as camadas. Prova viva
  (workflow verde, servidor respondendo, página no navegador) é validação
  futura e pode rebaixar itens hoje estruturais; não entra nos 13.451 porque
  não é faltante de ligação estrutural, é nível de evidência pendente.

## 2. Os 269 itens faltantes (item a item)

Detalhe completo em `faltantes-itens.json` — 269 chaves repo/caminho únicas,
164 blobs únicos (cópias byte-idênticas contam por caminho, identidade
preservada, cânone não decidido; nenhum blob aparece em duas categorias).

| Categoria | Subcategoria | Itens | WEB3.1 | HD-MATRIZ | LUCY-DEFENDER | Blobs únicos da categoria |
|---|---|---:|---:|---:|---:|---:|
| Decisão Sensei (80) | `.tsx` cânone/build React | 73 | 37 | 4 | 32 | — |
| | compactado p/ inspeção interna | 7 | 0 | 0 | 7 | 48 (categoria) |
| Ponte futura (100) | desconhecido p/ classificar | 83 | 25 | 19 | 39 | — |
| | script Windows p/ harness | 17 | 7 | 5 | 5 | 39 (categoria) |
| Quarentena (89) | binário nativo Windows provável | 89 | 6 | 16 | 67 | 77 |
| **Total** | | **269** | **75** | **39** | **155** | **164** |

Composição por extensão:

- Decisão: `.tsx` 73; compactados `.gz` 6 (inclui 2 `.tar.gz`, extensão
  registrada `.gz`) + `.zip` 1, todos LUCY-DEFENDER.
- Ponte futura: desconhecidos `.dll` 52, `.exe` 13, `.bin` 3, sem extensão 15;
  scripts Windows `.bat` 5, `.cmd` 6, `.ps1` 6.
- Quarentena: `.dll` 78, `.cab` 7, `.exe` 4; 82 em
  referência-não-verificada + 7 órfãos aparentes (`d3dx9_25..31.dll` na raiz
  do LUCY-DEFENDER, nomeados um a um no JSON).

Motivo exato e próximo passo de cada item estão no JSON. Em resumo por
subcategoria:

1. **`.tsx` cânone/build (73)** — script `.tsx` sem cânone nem build React
   decididos; não compilar nem escolher cópia. Próximo: decisão do Sensei
   (seção 4.1), depois ponte de build React mínimo isolado.
2. **Compactados (7)** — papel desconhecido, conteúdo interno não
   inspecionado nem executado. Próximo: Sensei autoriza ou não inventário
   interno somente leitura (seção 4.1).
3. **Desconhecidos (83)** — papel desconhecido, não executar até classificar.
   Próximo: ponte de classificação (magic bytes/amostra textual segura),
   reclassificando para ativável, decisão ou quarentena.
4. **Scripts Windows (17)** — `.bat/.cmd/.ps1`, não executar no
   Linux/Railway. Próximo: harness Windows/desktop ou análise estática
   aprovada.
5. **Quarentena (89)** — binário nativo Windows provável, só catálogo,
   proibido no navegador/backend Linux, procedência/licença a confirmar.
   Próximo: revisão LUCY antes de qualquer uso; destino é decisão do Sensei.

## 3. Os 13.182 faltantes da família NANOBOOTS (por template)

Detalhe em `faltantes-familia.json`: **2 entradas de template**, não 13.182
linhas materializadas, porque a evidência é por template+intervalos+sondas
(listagem do pai truncada em 1.000 entradas; intervalos assumem
monotonicidade entre sondas — selo inferido mantido).

Família: `cryptoecrypto/WEB3.1`,
`web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/NANOBOT-{NNNN}/<arquivo>`,
8.788 instâncias inferidas.

| Intervalo de instâncias | Template | Instâncias | Arquivos/instância | Arquivos inferidos |
|---|---|---:|---:|---:|
| 1–2.197 | completo | 2.197 | 40 | 87.880 |
| 2.198–4.394 | só-md (`bio.md`, `memoryboost.md`, `soul.md`) | 2.197 | 3 | 6.591 |
| 4.395–8.788 | completo | 4.394 | 40 | 175.760 |
| **Total** | | **8.788** | | **270.231** |

Faltantes: só existem no template completo.

| Arquivo do template | Papel/subtipo | Blob do template | Tamanho | Cópias inferidas | Categoria |
|---|---|---|---:|---:|---|
| `App.tsx` | script/código | `bdd36aaf8914b76181b6c7730c32e71427d51fee` | 53.373 B | 6.591 | decisão Sensei |
| `legion.dll` | desconhecido/não-executar-até-classificar | `2db487b6604db9e3ab944819e27ccee7224b8e40` | 6.142 B | 6.591 | ponte futura |

Fórmula de cada um: instâncias de template completo =
(2.197−1+1) + (8.788−4.395+1) = 2.197 + 4.394 = **6.591**, 1 arquivo desse
nome por instância. Total da família faltante: 6.591 + 6.591 = **13.182**.
Conferência: 257.049 ligados inferidos + 13.182 = 270.231.

Armadilha de contagem registrada: `bio.md`/`memoryboost.md`/`soul.md`
aparecem nos dois templates com `copiasInferidasNaFamilia=8788` (total da
família: 6.591 completo + 2.197 só-md). Somar `templateCompleto` +
`templateSoMd` direto duplicaria esses 3 arquivos; o correto é contar só o
template completo (como `build_ativacao.py`) ou usar os intervalos. Nenhum
faltante vem do template só-md.

## 4. Decisões exatas do Sensei

### 4.1 Barreira primária — contadas nos 6.671

1. **Cânone e build dos `.tsx` — 6.664** (73 itens + 6.591 `App.tsx` da
   família). Decisão exata: qual cópia `.tsx` é canônica por módulo e se
   entra build React mínimo isolado agora ou se ficam como fonte registrada.
   Sem isso, não compilar nem escolher cópia.
2. **Inspeção dos 7 compactados** (LUCY-DEFENDER). Decisão exata: autorizar
   inventário interno somente leitura, sem executar conteúdo. Sem
   autorização, permanecem desconhecidos.

### 4.2 Decisões sobrepostas — NÃO somáveis aos 13.451

Estes pontos bloqueiam comportamento completo de itens já contados como
ligados estruturais (ou dos 32 já ligados), mas **não** são faltantes
adicionais: somá-los inflaria o total, porque os mesmos itens já estão
contados uma vez na camada deles. Contagens abaixo se sobrepõem entre si.

- **Backend canônico + hospedagem oficial** (`crypy-server-bridge` ×
  `crypy-server`; Railway × Render): comportamento de 19 `server.js`,
  19 `package.json`, 14 `render.yaml` e painéis que chamam API.
- **Persistência/autenticação do `records.*` do GRUPO5**: 61 caminhos
  GRUPO4/GRUPO5/quantum-bee-control catalogados; salvar de verdade exige
  backend, onde persistir, auth/token e limites.
- **Cânone GRUPO4 × GRUPO5**: identidade/hierarquia exibida; ponteiro
  preserva os dois lados, nada decidido aqui.
- **Token NEXUS, worker, provedor/modelo e orçamento**: comunicação
  autenticada e execução de agentes (sair do 423) exigem token no ambiente,
  teto de custo e autorização expressa.
- **BABY LIVE backend/OAuth/regras**: 1.219 caminhos com
  `BABY LIVE`/`CRYPY-SOCIAL` no nome — maioria catalogável, **não** são
  1.219 bloqueados.
- **Cópias canônicas em geral**: 650 grupos de duplicata, 3.751 caminhos em
  grupos, 3.101 itens com `canonicoProposto` apontando para outro caminho
  (118 deles entre os 269 faltantes). Proposta não é decisão.
- **PWA/service worker e menu**: 160 caminhos com `manifest`
  (case-insensitive) validáveis; ligar PWA/menu é NEXUS + decisão do Sensei.
- **Workflows que escrevem/deployam**: os 31 workflows ligados
  estruturalmente precisam de decisão sobre quais podem escrever/deployar;
  nenhum deploy novo sem aprovação.
- **Destino dos 89 em quarentena**: manter catalogados, mover para
  release/artefato ou aposentar (nunca apagar sem consentimento), com
  procedência/licença confirmadas. Os 89 já estão contados na quarentena;
  esta decisão não soma de novo.

## 5. Pontes futuras nomeadas — os 6.691

| Ponte futura | Quantidade | O que faz |
|---|---:|---|
| Classificação de desconhecidos | 83 itens + 6.591 `legion.dll` = 6.674 | Magic bytes/amostra textual segura, classificar papel real, mover para ativável/decisão/quarentena; nunca executar para descobrir |
| Harness Windows | 17 scripts `.bat/.cmd/.ps1` | Bancada Windows/desktop ou análise estática aprovada |
| Build React dos `.tsx` | após decisão 4.1.1 (6.664) | Build mínimo isolado da cópia canônica escolhida — não soma além da decisão |
| Adaptador `POST /actions` (`records.*`) | após backend/hospedagem/auth | Persistência real do GRUPO5 — sobreposição, não soma |
| Worker NEXUS com gate/teto | após token/orçamento | Fila com aprovação/timeout/idempotência — sobreposição |
| Backend/OAuth BABY LIVE | após decisão | Rede social com backend real — sobreposição |
| PWA mínimo | após decisão/NEXUS | Service worker leve — sobreposição |

## 6. Divergências e ressalvas encontradas

Nenhuma divergência de soma: todas as contagens do contexto obrigatório
conferem com as fontes (universo, ligadas, 13.451 = 6.671 + 6.691 + 89,
camadas 4.174/4.443, 257.049/270.231, 3.889.197/3.889.197, operacional 0).
Ressalvas de nomenclatura/evidência, registradas para não inflar:

1. **Os 73 itens `.tsx` não são todos `App.tsx`:** 69 `App.tsx`,
   2 `App2.tsx`, 1 `Studio.tsx`, 1 `App(1).tsx` (44 blobs únicos). As fontes
   chamam o lote de "App.tsx"; o motivo exato é cânone/build `.tsx`. Só na
   família o nome é exatamente `App.tsx` nas 6.591 cópias inferidas.
2. **Compactados `.tar.gz` registrados com extensão `.gz`** (2 dos 7): a
   classificação de decisão vale pela extensão registrada; o nome completo
   está no JSON.
3. **Template só-md duplicaria na soma ingênua** (seção 3): `copiasInferidas`
   8.788 dos 3 `.md` já é o total da família.
4. **Rótulo "ligadas e validadas" acima da evidência** (CONEXOES.md seção 2):
   das 32 originais, 23 sem conteúdo lido e 0 com prova viva nesta
   verificação local. O nível honesto é conectado-estrutural; operacional
   comprovado continua 0. Isso não muda os 13.451, muda o selo das ligadas.
5. **Evidências a refrescar** (CONEXOES.md seção 4): `server.js` HD citado
   com 66.838 B vs 66.967 B no registro; "39 módulos" vs 39 arquivos
   `src/*.js` no total; evidência dos itens workflow HD contradiz as
   conexões que dizem 8 lidos. Não afetam a contagem dos faltantes.
6. **Escopo declarado, não universo provado:** travessia WEB3.1 parcial
   (diretório NANOBOOTS possivelmente truncado) e família inferida por
   monotonicidade entre sondas. Ausência fora do escopo registrado não é
   provada; os 13.451 são exatos **dentro do registro vivo atual**.

## 7. Próximo passo por bloco (sem executar nada aqui)

- **Decisão (6.671):** Sensei decide cânone/build `.tsx` e inspeção dos 7
  compactados; decisões sobrepostas da seção 4.2 destravam comportamento,
  sem mudar a soma.
- **Ponte futura (6.691):** classificação dos 83 desconhecidos + template
  `legion.dll` e harness Windows dos 17, sem executar conteúdo.
- **Quarentena (89):** manter catálogo, revisão LUCY, Sensei decide destino.
- **Evidência:** validação operacional por amostragem/lotes das ligadas,
  rebaixando falhas com motivo — pode mover itens de volta para faltantes,
  com nome e motivo, nunca em silêncio.
