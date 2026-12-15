# Classificação sem executar — desconhecidos, legion.dll e scripts Windows (2026-12-13)

**Regra:** nada executado (desconhecido, legion.dll, compactado, binário ou script Windows),
nada apagado, `main` intocada, **sem escrita no GitHub nesta frente** — pacote local para o
coordenador publicar. Compactados (7) não abertos: seguem decisão do Sensei, fora dos 83.
**Sondas:** 8 blobs lidos somente leitura (`get_file_contents`): legion.dll + 7 pequenos.
A 9ª chamada retornou **429 → parada sem retry** (regra da rodada). O resto é metadado,
extensão, tamanho, blob/gêmeo byte-idêntico e auditoria anterior que leu conteúdo.

## Veredito

- Classificados item a item: **83 desconhecidos + 17 scripts Windows**
  (+ template `legion.dll` da família).
- **Ligáveis estruturalmente agora: 6,667** = 59 desconhecidos
  + 17 Windows (catálogo, execução só em harness Windows)
  + 6,591 `legion.dll` inferidas por template (selo inferido).
  Nível **estrutural/catálogo**; operacional validado continua **0** até a rodada de validação.
- **Não ligáveis ainda: 24** = 18 aguardando 1 sonda segura por blob
  (429 interrompeu) + 6 quarentena proposta (provável nativo Windows).
- Faltando: **13,451 → 6,784** se o coordenador publicar o manifesto
  = decisão Sensei 6.671 + ponte-futura-sonda 18 + quarentena 95 (89 + 6 propostos).

## legion.dll — evidência

Template da família: blob `2db487b6604d…`, 6.142 B, 6.591 cópias **inferidas**.
O mesmo blob existe item a item (HD-MATRIZ/LUCY-DEFENDER/WEB3.1 `legion.dll`) e foi sondado:
mime `text/html`, comentário `colmeia - cursor perfeito`, `<style>` + `<canvas>` + `<script>`
do enxame (BEES mel/viva/…/baby). **É payload HTML-fragmento, não DLL nativa nem binário.**
Ligável por resolvedor de template como fragmento de página, selo inferido — sem inflar:
não foram 6.591 sondas. Operacional pendente: assets relativos (`mel.png` etc.) e render amostrado.

## Como cada grupo foi classificado

- **Gêmeo byte-idêntico de papel texto conhecido** (36): mesmo blob de `.js/.css/.json/.txt`
  já no lote estrutural anterior → payload-texto renomeado; ponteiro, nunca executar como `.dll/.exe/.bin`.
  Papel fino (html×js×css×json) não decidido aqui.
- **Conteúdo lido na auditoria** (bee 7 + legionbee 6 + QUANTUM já nos gêmeos): HTML enxame disfarçado.
- **Sonda direta** (legion 3 + modulo-security 6 + .nvmrc 1 + vazio 1 já nos gêmeos; Windows 11).
- **Windows** (17): shims Node/npm/npx (`.bat/.cmd` sondados, `.ps1` por metadados padrão)
  + `iniciar.bat` instalador de dependências. Catálogo estrutural; executar só em harness Windows
  após análise estática completa — `iniciar.bat` instala dependências, risco nomeado.
- **Aguardando sonda** (18): variantes bee/harmony/grupo/LEGIONBEE.exe, leiame, auto-config,
  shims shell sem extensão. Prováveis texto, mas sem prova não liga (MODO REAL).
- **Quarentena proposta** (6): 5× Windows Photo Viewer + `Crypy Legends.exe` (20 MB, contexto Unity).
  Provável nativo; confirmar magic `MZ` pós-429; destino é decisão do Sensei.

## Item a item

| Grupo | Repo | Caminho | Blob | Bytes | Classe provável | Confiança | Ligável agora | Destino |
|---|---|---|---|---:|---|---|---|---|

| desconhecido | HD-MATRIZ | `CRYPY-13-CHATBOOTS/SSD-BABY/modulo-security` | `18c675c6e7b4` | 362 | texto-registro/config tipo .gitignore (seguranca) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `CRYPY-13-CHATBOOTS/memory-boost/memory-boost/leiame` | `c70878e6517c` | 7,409 | texto-registro provavel (leiame/readme) | alta (nome) sem sonda | não | ponte-futura-sonda |
| desconhecido | HD-MATRIZ | `CRYPY-13-CHATBOOTS/modulo-security` | `18c675c6e7b4` | 362 | texto-registro/config tipo .gitignore (seguranca) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `CRYPY-13-CHATBOOTS/padrao/auto-config` | `0eb1229a9cd8` | 5,369 | texto/config provavel (auto-config) | media-alta | não | ponte-futura-sonda |
| desconhecido | HD-MATRIZ | `QUANTUM-COLIDER.bin` | `792dd64ee990` | 21,838 | payload-texto-renomeado QUANTUM-COLIDER | alta (auditoria + gemeos) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `QUANTUM-COLIDER.dll` | `792dd64ee990` | 21,838 | payload-texto-renomeado QUANTUM-COLIDER | alta (auditoria + gemeos) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `QUANTUM-COLIDER.exe` | `792dd64ee990` | 21,838 | payload-texto-renomeado QUANTUM-COLIDER | alta (auditoria + gemeos) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `SSD-BABY/modulo-security` | `18c675c6e7b4` | 362 | texto-registro/config tipo .gitignore (seguranca) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `bee.dll` | `2acd96eb06c2` | 4,448 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `cf-web-system` | `8b137891791f` | 1 | registro-vazio (1 byte, so newline) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `crypy-server-bridge/.nvmrc` | `b8ffd70759fb` | 8 | configuracao (.nvmrc, versao Node) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `crypy-server/legacy/crypy-server-bridge` | `8b137891791f` | 1 | registro-vazio (1 byte, so newline) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `crypy-server/tooling/node-shims/npm` | `027dc9d128d2` | 2,073 | script-shell shim npm provavel (sem extensao) | alta (caminho) sem sonda | não | ponte-futura-sonda |
| desconhecido | HD-MATRIZ | `crypy-server/tooling/node-shims/npx` | `b8619ee9c5e3` | 2,073 | script-shell shim npx provavel (sem extensao) | alta (caminho) sem sonda | não | ponte-futura-sonda |
| desconhecido | HD-MATRIZ | `legion.dll` | `2db487b6604d` | 6,142 | payload-html-fragmento enxame (style/canvas/script) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `legionbee.dll` | `4892a3974d22` | 3,861 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `memory-boost/leiame` | `c70878e6517c` | 7,409 | texto-registro provavel (leiame/readme) | alta (nome) sem sonda | não | ponte-futura-sonda |
| desconhecido | HD-MATRIZ | `modulo-security` | `18c675c6e7b4` | 362 | texto-registro/config tipo .gitignore (seguranca) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | HD-MATRIZ | `padrao/auto-config` | `0eb1229a9cd8` | 5,369 | texto/config provavel (auto-config) | media-alta | não | ponte-futura-sonda |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/01-CRYPYKUT/bee.dll` | `2acd96eb06c2` | 4,448 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/02-CRYPY-SHOTS/bee.dll` | `2acd96eb06c2` | 4,448 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/03-CRYPY-LAND/BLOCKLAND-BANK/BANK-CRYPY-WHITE-ROCK.dll` | `06333f68599d` | 284,435 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/03-CRYPY-LAND/BLOCKLAND-BANK/BANK-CRYPY-WHITE-ROCK.exe` | `06333f68599d` | 284,435 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/03-CRYPY-LAND/BLOCKLAND-BANK/BLOCKLAND.dll` | `1eb31f523794` | 219,962 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/03-CRYPY-LAND/BLOCKLAND-BANK/BLOCKLAND.exe` | `1eb31f523794` | 219,962 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/03-CRYPY-LAND/BLOCKLAND-BANK/MINERADOR-BLOCKLAND.dll` | `9bfce3d0d782` | 387,104 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/03-CRYPY-LAND/BLOCKLAND-BANK/MINERADOR-BLOCKLAND.exe` | `9bfce3d0d782` | 387,104 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/03-CRYPY-LAND/BLOCKLAND-BANK/bee.dll` | `f5bc2474f62a` | 3,874 | payload-texto provavel (variante bee.dll) | media-alta | não | ponte-futura-sonda |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/03-CRYPY-LAND/bee.dll` | `2acd96eb06c2` | 4,448 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/04-SOCIAL-CRYPYKUT/bee.dll` | `2acd96eb06c2` | 4,448 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/BABY LIVE/BABY LIVE MODERADOR.dll` | `1219f9eee09a` | 20,653,422 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/BABY LIVE/bee.dll` | `f5bc2474f62a` | 3,874 | payload-texto provavel (variante bee.dll) | media-alta | não | ponte-futura-sonda |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/BLOCKLAND-BANK/BANK-CRYPY-WHITE-ROCK.dll` | `06333f68599d` | 284,435 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/BLOCKLAND-BANK/BANK-CRYPY-WHITE-ROCK.exe` | `06333f68599d` | 284,435 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/BLOCKLAND-BANK/BLOCKLAND.dll` | `1eb31f523794` | 219,962 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/BLOCKLAND-BANK/BLOCKLAND.exe` | `1eb31f523794` | 219,962 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/BLOCKLAND-BANK/MINERADOR-BLOCKLAND.dll` | `9bfce3d0d782` | 387,104 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/BLOCKLAND-BANK/MINERADOR-BLOCKLAND.exe` | `9bfce3d0d782` | 387,104 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/CRYPY QUEEN/bee.dll` | `f5bc2474f62a` | 3,874 | payload-texto provavel (variante bee.dll) | media-alta | não | ponte-futura-sonda |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/CRYPY-ACADEMY/bee.dll` | `f5bc2474f62a` | 3,874 | payload-texto provavel (variante bee.dll) | media-alta | não | ponte-futura-sonda |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/CRYPY-BEE-ADVENTURE/bee.dll` | `f5bc2474f62a` | 3,874 | payload-texto provavel (variante bee.dll) | media-alta | não | ponte-futura-sonda |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/CRYPY-BEE-ADVENTURE/crypy-bee-adventure.dll` | `d2bea653eba2` | 9,423,292 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/CRYPY-BEE-ADVENTURE/crypy-bee-adventure.exe` | `d2bea653eba2` | 9,423,292 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/CRYPY-LEGENDS/Crypy Legends.exe` | `cf9501e31dd7` | 20,142,836 | binario-nativo-windows provavel (jogo Crypy Legends) | media | não | quarentena-proposta |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/LOGUIN-ATAVAR.dll` | `2308d9ea267c` | 1,393,216 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/LOGUIN.dll` | `e84488d88f07` | 1,240,621 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/bee.dll` | `2acd96eb06c2` | 4,448 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `CRYPY-SOCIAL/legionbee.dll` | `4892a3974d22` | 3,861 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `PAINEL-DE-CONTROLE/NUCLEO GAMER.dll` | `38b96b88b1e4` | 240,659 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `PAINEL-DE-CONTROLE/bee.dll` | `f5bc2474f62a` | 3,874 | payload-texto provavel (variante bee.dll) | media-alta | não | ponte-futura-sonda |
| desconhecido | LUCY-DEFENDER | `QUANTUM-COLIDER.bin` | `792dd64ee990` | 21,838 | payload-texto-renomeado QUANTUM-COLIDER | alta (auditoria + gemeos) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `QUANTUM-COLIDER.dll` | `792dd64ee990` | 21,838 | payload-texto-renomeado QUANTUM-COLIDER | alta (auditoria + gemeos) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `QUANTUM-COLIDER.exe` | `792dd64ee990` | 21,838 | payload-texto-renomeado QUANTUM-COLIDER | alta (auditoria + gemeos) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `bee.dll` | `2acd96eb06c2` | 4,448 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `control-bee (1).dll` | `59753ce0df7a` | 10,675,393 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `harmony.dll` | `cfdea20caa89` | 4,983 | payload-texto provavel (harmony.dll) | media | não | ponte-futura-sonda |
| desconhecido | LUCY-DEFENDER | `legion.dll` | `2db487b6604d` | 6,142 | payload-html-fragmento enxame (style/canvas/script) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | LUCY-DEFENDER | `legionbee.dll` | `4892a3974d22` | 3,861 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `control-bee (1).dll` | `59753ce0df7a` | 10,675,393 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `grupo.dll` | `4ed9d76bb39b` | 1,478 | desconhecido (grupo.dll) | baixa | não | ponte-futura-sonda |
| desconhecido | WEB3.1 | `harmony.dll` | `cfdea20caa89` | 4,983 | payload-texto provavel (harmony.dll) | media | não | ponte-futura-sonda |
| desconhecido | WEB3.1 | `web3.1/CRYPY-13-CHATBOOTS/Windows Photo Viewer/ImagingDevices.exe` | `1ac771a9eccb` | 96,192 | binario-nativo-windows provavel (Windows Photo Viewer) | media-alta | não | quarentena-proposta |
| desconhecido | WEB3.1 | `web3.1/CRYPY-13-CHATBOOTS/Windows Photo Viewer/ImagingEngine.dll` | `f154b40e2fb4` | 1,905,152 | binario-nativo-windows provavel (Windows Photo Viewer) | media-alta | não | quarentena-proposta |
| desconhecido | WEB3.1 | `web3.1/CRYPY-13-CHATBOOTS/Windows Photo Viewer/PhotoAcq.dll` | `63e1896d0ff4` | 1,638,912 | binario-nativo-windows provavel (Windows Photo Viewer) | media-alta | não | quarentena-proposta |
| desconhecido | WEB3.1 | `web3.1/CRYPY-13-CHATBOOTS/Windows Photo Viewer/PhotoBase.dll` | `4c69204c0085` | 37,888 | binario-nativo-windows provavel (Windows Photo Viewer) | media-alta | não | quarentena-proposta |
| desconhecido | WEB3.1 | `web3.1/CRYPY-13-CHATBOOTS/Windows Photo Viewer/PhotoViewer.dll` | `8bb468579e94` | 1,532,928 | binario-nativo-windows provavel (Windows Photo Viewer) | media-alta | não | quarentena-proposta |
| desconhecido | WEB3.1 | `web3.1/CRYPY-13-CHATBOOTS/modulo-security` | `18c675c6e7b4` | 362 | texto-registro/config tipo .gitignore (seguranca) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/CRYPY-BEE/BEE-CURSOR/GRUPO9.dll` | `62e73d12fbd6` | 232,730 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/CRYPY-BEE/BEE-CURSOR/LEGIONBEE.dll` | `f57a6ba1320c` | 219,479 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/CRYPY-BEE/BEE-CURSOR/LEGIONBEE.exe` | `91f1d2d902ad` | 219,481 | payload-texto provavel (LEGIONBEE.exe) | media-alta | não | ponte-futura-sonda |
| desconhecido | WEB3.1 | `web3.1/CRYPY-BEE/BEE-CURSOR/NANO-SOND/GRUPO9.dll` | `62e73d12fbd6` | 232,730 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/CRYPY-BEE/BEE-CURSOR/legion-infinit.dll` | `ea417fa2eb0f` | 1,779,239 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/CRYPY-BEE/NANO-SOND/GRUPO9.dll` | `62e73d12fbd6` | 232,730 | payload-texto-renomeado (pagina/payload; papel fino html/js/css/json nao decidido) | alta | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/CRYPY-BEE/bee.dll` | `f5bc2474f62a` | 3,874 | payload-texto provavel (variante bee.dll) | media-alta | não | ponte-futura-sonda |
| desconhecido | WEB3.1 | `web3.1/CRYPY-BEE/legion.dll` | `2db487b6604d` | 6,142 | payload-html-fragmento enxame (style/canvas/script) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/QUANTUM-COLIDER.bin` | `792dd64ee990` | 21,838 | payload-texto-renomeado QUANTUM-COLIDER | alta (auditoria + gemeos) | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/QUANTUM-COLIDER.dll` | `792dd64ee990` | 21,838 | payload-texto-renomeado QUANTUM-COLIDER | alta (auditoria + gemeos) | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/QUANTUM-COLIDER.exe` | `792dd64ee990` | 21,838 | payload-texto-renomeado QUANTUM-COLIDER | alta (auditoria + gemeos) | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/bee.dll` | `f5bc2474f62a` | 3,874 | payload-texto provavel (variante bee.dll) | media-alta | não | ponte-futura-sonda |
| desconhecido | WEB3.1 | `web3.1/crypy-server-bridge/legionbee.dll` | `4892a3974d22` | 3,861 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/crypy-sync/legionbee.dll` | `4892a3974d22` | 3,861 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/modulo-security` | `18c675c6e7b4` | 362 | texto-registro/config tipo .gitignore (seguranca) | alta (sonda direta) | SIM | ligavel-estrutural |
| desconhecido | WEB3.1 | `web3.1/sincronizacao/legion.dll` | `4892a3974d22` | 3,861 | payload-html/js enxame disfarcado de .dll | alta (auditoria leu conteudo) | SIM | ligavel-estrutural |
| script-windows | HD-MATRIZ | `crypy-server/tooling/node-shims/nodevars.bat` | `cbe2d9a514e6` | 702 | script-windows-batch shim Node (nodevars) | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |
| script-windows | HD-MATRIZ | `crypy-server/tooling/node-shims/npm.cmd` | `1a02e83ac365` | 538 | script-windows-cmd shim npm | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |
| script-windows | HD-MATRIZ | `crypy-server/tooling/node-shims/npm.ps1` | `2f994488c665` | 1,700 | script-windows-powershell shim npm (provavel) | media-alta (metadados) | SIM | ligavel-estrutural-catalogo |
| script-windows | HD-MATRIZ | `crypy-server/tooling/node-shims/npx.cmd` | `0f02d2dc4985` | 538 | script-windows-cmd shim npx | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |
| script-windows | HD-MATRIZ | `crypy-server/tooling/node-shims/npx.ps1` | `bf6752a3c1da` | 1,700 | script-windows-powershell shim npx (provavel) | media-alta (metadados) | SIM | ligavel-estrutural-catalogo |
| script-windows | LUCY-DEFENDER | `crypy-server/tooling/node-shims/nodevars.bat` | `cbe2d9a514e6` | 702 | script-windows-batch shim Node (nodevars) | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |
| script-windows | LUCY-DEFENDER | `crypy-server/tooling/node-shims/npm.cmd` | `1a02e83ac365` | 538 | script-windows-cmd shim npm | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |
| script-windows | LUCY-DEFENDER | `crypy-server/tooling/node-shims/npm.ps1` | `2f994488c665` | 1,700 | script-windows-powershell shim npm (provavel) | media-alta (metadados) | SIM | ligavel-estrutural-catalogo |
| script-windows | LUCY-DEFENDER | `crypy-server/tooling/node-shims/npx.cmd` | `0f02d2dc4985` | 538 | script-windows-cmd shim npx | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |
| script-windows | LUCY-DEFENDER | `crypy-server/tooling/node-shims/npx.ps1` | `bf6752a3c1da` | 1,700 | script-windows-powershell shim npx (provavel) | media-alta (metadados) | SIM | ligavel-estrutural-catalogo |
| script-windows | WEB3.1 | `iniciar.bat` | `061d33c5a409` | 188 | script-windows-batch inicializacao/instalador de dependencias | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |
| script-windows | WEB3.1 | `web3.1/CRYPY-NEWS/hd-matriz/crypy-server/tooling/node-shims/nodevars.bat` | `cbe2d9a514e6` | 702 | script-windows-batch shim Node (nodevars) | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |
| script-windows | WEB3.1 | `web3.1/CRYPY-NEWS/hd-matriz/crypy-server/tooling/node-shims/npm.cmd` | `1a02e83ac365` | 538 | script-windows-cmd shim npm | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |
| script-windows | WEB3.1 | `web3.1/CRYPY-NEWS/hd-matriz/crypy-server/tooling/node-shims/npm.ps1` | `2f994488c665` | 1,700 | script-windows-powershell shim npm (provavel) | media-alta (metadados) | SIM | ligavel-estrutural-catalogo |
| script-windows | WEB3.1 | `web3.1/CRYPY-NEWS/hd-matriz/crypy-server/tooling/node-shims/npx.cmd` | `0f02d2dc4985` | 538 | script-windows-cmd shim npx | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |
| script-windows | WEB3.1 | `web3.1/CRYPY-NEWS/hd-matriz/crypy-server/tooling/node-shims/npx.ps1` | `bf6752a3c1da` | 1,700 | script-windows-powershell shim npx (provavel) | media-alta (metadados) | SIM | ligavel-estrutural-catalogo |
| script-windows | WEB3.1 | `web3.1/iniciar.bat` | `061d33c5a409` | 188 | script-windows-batch inicializacao/instalador de dependencias | alta (sonda direta) | SIM | ligavel-estrutural-catalogo |

Detalhe completo (evidência, motivo, próximo passo, ponteiro) em `classificacao.json`;
ligáveis separados em `ligaveis-manifesto.json`; somas reproduzíveis em `verificar-classificacao.py`.
