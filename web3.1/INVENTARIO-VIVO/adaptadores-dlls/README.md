# Adaptadores web das DLLs em quarentena

Pacote pequeno, sem dependências externas, criado em 2026-12-13 dentro da
tarefa autorizada pelo Sensei: "criar o que precisa para ligar todas" as
DLLs da colmeia.

## MODO REAL — o que isto é e o que não é

- **Adaptador representa a FUNÇÃO, não executa a DLL.** Cada módulo recria em
  código web (JavaScript + APIs do navegador) a função que o binário nativo
  cumpria. Nenhum `.dll`/`.exe` é carregado, emulado ou executado — nem no
  navegador, nem no Linux.
- O **original nativo permanece preservado em quarentena catalogada** no
  inventário vivo. Nada foi apagado para criar este pacote.
- Quando uma API do navegador não existe ou a permissão é negada, o
  adaptador **degrada com motivo declarado** (`{ ok: false, reason: ... }`),
  nunca finge sucesso.
- Escopo declarado na tarefa: 88 arquivos em quarentena/propostos
  (82 `.dll` + 6 `.exe`), quase todos em `CRYPY-NVIDIA/` (DirectX
  `d3dx9_*`/`D3DCompiler_*`, `MLProxy`, `QTSource`, `Stereo*`,
  `StreamControl`, `WMSource`, `DSETUP`/`DXSETUP`), `Windows Photo Viewer/`
  no WEB3.1 (`PhotoBase`, `ImagingDevices`, `ImagingEngine`, `PhotoAcq`,
  `PhotoViewer`) e `Crypy Legends.exe` no LUCY. O mapeamento item→adaptador
  é feito na consolidação do inventário; aqui ficam as famílias e uma
  heurística de nome (`suggestFamilyForFilename`) declarada como sugestão.
- O mapeamento item→adaptador foi consolidado em `mapa-ligacoes-dlls.json`:
  88 itens ligados pela função (82 `.dll` + 6 `.exe`), cada um com repo,
  caminho original, blob, família, adaptador e estado
  `conectado-pela-funcao`. Com isso, `.dll` nomeadas fecham **6.734/6.734**
  e a conta larga `.dll`+`.exe`+`.bin` fecha **6.758/6.758**, no nível
  estrutural-adaptador-web. Os 7 `.cab` seguem em quarentena catalogada,
  fora da conta DLL. Operacional vivo comprovado continua **0** até o
  teste em navegador.

## Famílias

| Família | Módulo | Função web |
| --- | --- | --- |
| `graficos-directx` | `graficos-directx.js` | WebGL2/WebGL com compile/link de shader GLSL + log; fallback canvas 2D; desenho mínimo |
| `midia-captura-stream` | `midia-captura-stream.js` | `mediaDevices` (só sob chamada explícita e permissão), `MediaSource` (checagem de mime), `canvas.captureStream`; degradação honesta |
| `foto-visualizacao` | `foto-visualizacao.js` | Importação local via File API sem upload, metadados básicos, dimensões quando decodifica, viewer mínimo |
| `instalador-pacote` | `instalador-pacote.js` | Manifesto + verificação (tamanho/sha256) + plano de instalação web; não executa setup, não extrai `.cab` |
| `jogo-executavel` | `jogo-executavel.js` | Shell de lançamento web (entrada `.html`) + registro de sessão; não emula nem executa o `.exe` |

`core.js` guarda helpers compartilhados. `registry.js` expõe `FAMILIES`,
`listFamilies()`, `resolveAdapter(family)` (id ou alias; desconhecido →
`null`) e `suggestFamilyForFilename(nome)`. `index.js` é a entrada única.

## Uso

Navegador (módulo ES, qualidade mínima, sem build):

```html
<script type="module">
  import { resolveAdapter, listFamilies } from "./adaptadores-dlls/index.js";
  console.log(listFamilies());
  const graficos = resolveAdapter("directx");
  const adapter = graficos.create(document.querySelector("canvas"));
  console.log(adapter.mode, adapter.drawMinimal());
</script>
```

Node (lógica pura e testes — `package.json` declara `"type": "module"`):

```js
import { resolveAdapter } from "./index.js";
const foto = resolveAdapter("foto-visualizacao").create({});
console.log(foto.parseImageFileMeta({ name: "a.png", size: 2048, type: "image/png" }));
```

## Segurança e limites

- Sem `eval`, sem rede, sem segredos, sem dependências externas.
- Captura de câmera/microfone só acontece em `requestCapture()`, chamada
  explícita, e quem pede permissão é o navegador. Sem contexto seguro ou
  sem permissão, o retorno é falha com motivo.
- Foto importada fica local: URL de objeto revogável, nenhum upload.
- Manifesto de pacote rejeita caminho absoluto e travessia (`..`); arquivo
  nativo (`.exe`, `.dll`, `.cab`, …) é marcado quarentena no plano, nunca
  passo executável.
- Shell de jogo recusa entrada executável e esquema não-web; só lança
  `.html`/`.htm` (ou diretório) e registra a sessão em memória.
- Shaders são GLSL; HLSL/DirectX não é traduzido automaticamente.
- Metadados de foto são os do `File`; EXIF completo não é lido.
- Capacidade detectada ≠ validada ao vivo: os testes locais cobrem a lógica
  pura e as degradações; WebGL/câmera reais só se confirmam no navegador.

## Testes

Testes locais (Node, `node:test`) ficam fora do pacote, em
`testes/adaptadores.test.mjs` na pasta de trabalho da tarefa, e cobrem:
registry/aliases, heurística de nome, validação de shader e plano de render,
plano de captura e degradação sem API, metadados de foto, manifesto/plano/
verificação de pacote (incl. quarentena e caminho inseguro), shell de jogo
(transições e recusa de `.exe`) e varredura de segurança do código
(sem `eval`, sem chamadas de rede).

## Mapa item→adaptador (consolidação)

- `mapa-ligacoes-dlls.json` — 88 ligações item a item: gráficos DirectX 61,
  mídia/captura/codec 18, foto/visualização/aquisição 5, instalador/setup 3,
  jogo/executável 1. Magic confirmado em 2 e pendente em 86; procedência e
  licença pendentes-desconhecidas em todos, sem invenção.
- `verificar-adaptadores.mjs` — validador local sem rede: confere 88 itens,
  82 `.dll` + 6 `.exe`, adaptador resolvível por família, heurística de nome
  coerente, original preservado e `native_executed: false`.

```sh
node verificar-adaptadores.mjs
```
