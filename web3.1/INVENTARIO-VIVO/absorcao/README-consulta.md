# CRYPY — Conhecimento consultável da colmeia (frente consulta)

Índice/serviço **local e somente leitura** sobre o inventário vivo, as
palavras-chave auditadas e o coração vivo. Só biblioteca padrão do
Python 3, sem dependências externas, qualidade mínima. Nasceu na Ponte
da Absorção Real (2026-12-13, autorização do Sensei).

> **MODO REAL:** isto é consulta local provada sobre dados registrados.
> Não é absorção operacional viva, não executa nada da colmeia e não
> inventa destino nem item.

## Como rodar

```bash
cd frente-consulta
python3 consulta_colmeia.py stats
python3 consulta_colmeia.py modulo "web3.1/BABY-IA"
python3 consulta_colmeia.py tema quarentena
python3 consulta_colmeia.py palavra-chave BABY
python3 consulta_colmeia.py buscar bee.dll
python3 consulta_colmeia.py ligacoes "web3.1/BABY-IA"
python3 consulta_colmeia.py item cryptoecrypto/WEB3.1 "nano-coração.dll"
python3 consulta_colmeia.py --limite 5 tema nanoboots
```

Serviço HTTP local (somente leitura, 127.0.0.1):

```bash
python3 consulta_colmeia.py servir --porta 8765
# GET /stats  /buscar?q=bee.dll  /modulo?nome=web3.1/BABY-IA
# GET /tema?nome=quarentena  /palavra-chave?q=BABY
# GET /ligacoes?modulo=web3.1/BABY-IA  /item?repo=...&caminho=...
```

Testes (gravam `resultados-testes.json` com os números medidos):

```bash
python3 -m unittest testes_consulta -v
```

## Fontes lidas (nada inventado)

Por padrão o índice procura, nesta ordem: as pastas locais do workspace
de 2026-12-13 e o layout publicado no repo (ver abaixo). Dá para apontar
outras fontes com `--inventario`, `--palavras` e `--coracao`.

| Fonte | O que entra |
| --- | --- |
| `registro-ativos-dlls.json` + 9 partes de itens + 2 de duplicata | 4.443 itens item a item (HD-MATRIZ 786 · LUCY-DEFENDER 2.023 · WEB3.1 1.634), 650 grupos de duplicata, família NANOBOOTS |
| `conexoes/palavras-chave.json` | 386 ocorrências de palavra-chave (358 WEB3.1 por módulo + 17 HD-MATRIZ com destino + 11 LUCY-DEFENDER), 422 ligações entre módulos (34 existentes + 388 propostas) |
| `coracao/coracao-vivo.json` + `motores-coracao.json` | 6 arquivos `nano-coração.*`, conta declarada, 23 motores registrados |

Total indexado: **4.449 itens** (4.443 + 6 do coração). Cada resposta traz
repo, caminho, módulo, papel real, subtipo, estado de conexão, presença,
blob, tags, evidências, nível de evidência e ligações (grupo de
duplicata = mesmo blob; ligações entre módulos existentes/propostas).

## Números medidos (2026-12-13, máquina local)

- Carga: **15 arquivos, 7.442.338 bytes lidos, ~0,26 s**.
- Consultas: módulo `web3.1/BABY-IA` → 84 itens (~0,07 ms); tema
  `quarentena` → 89 (~0,7 ms); palavra-chave `BABY` → 746 itens +
  palavras/ligações (~2,7 ms); busca `bee.dll` → 21 (~1,4 ms);
  consulta negativa → 0 (~0,7 ms); HTTP `GET /tema?nome=quarentena`
  → 89 (~32 ms na primeira chamada).
- Testes: **12/12 verdes** (`testes_consulta.py`), incluindo negativa e
  HTTP real. Tempos variam por máquina; os da última rodada ficam em
  `resultados-testes.json`.

## Limites MODO REAL — registrado × derivado × inferido × declarado

- **Registrado:** itens, papel, estado, presença, evidências, grupos de
  duplicata, palavras-chave e ligações vêm dos arquivos-fonte, sem
  alteração. Estado de conexão predominante é
  `referencia-nao-verificada` (4.381 de 4.449) — consultar não é validar
  ao vivo; validação operacional viva segue **0**.
- **Derivado (declarado):** `modulo` não é campo do inventário — é
  derivado do caminho (`web3.1/BABY-IA/...` → `web3.1/BABY-IA`, raiz →
  `(raiz)`); `tema` casa papel/subtipo/tags/extensão/caminho.
- **Inferido:** família NANOBOOTS (8.788 instâncias / 270.231 arquivos)
  é registrada por template + intervalos, **não** é listagem integral —
  a resposta carrega esse nível de evidência e não materializa as cópias.
- **Declarado:** conta do coração (50.559.561 = 13 × 3.889.197) é conta
  declarada no código, não objetos materializados. Os 6 `nano-coração.*`
  são 1 payload HTML (papel `pagina`), inclusive o `.dll` — não é DLL
  nativa. Os 23 motores têm ticks validados localmente (harness), sem
  teste de navegador.
- **Propostas não aplicadas:** as 388 ligações por palavra-chave são
  propostas da auditoria; este índice só as expõe, não conserta link.
- Se uma fonte faltar, o índice declara em `fontesAusentes` (coração) ou
  falha nomeando onde procurou (inventário/palavras-chave).

## Arquivos prontos para publicar

Caminho sugerido no repo **WEB3.1**: `web3.1/INVENTARIO-VIVO/absorcao/`
(o código já resolve as fontes nesse layout: inventário na pasta pai,
`../conexoes/palavras-chave.json`, `../coracao/`).

- `consulta_colmeia.py` — índice + CLI + serviço HTTP local.
- `testes_consulta.py` — 12 testes sobre os dados registrados.
- `README.md` — este arquivo.
- `resultados-testes.json` — números da última rodada local (opcional;
  é gerado de novo a cada rodada de testes).

Publicação = branch + PR draft com aprovação do Sensei; nada aqui toca
a main nem apaga arquivo.
