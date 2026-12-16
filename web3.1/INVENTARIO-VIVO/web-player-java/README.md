# Web Player + Java — ativação real (2026-12-16)

Pedido do Sensei: ativar web player e Java.

## Auditoria do existente

- `web3.1/CRYPY-NVIDIA/` na main: pacote nativo preservado, incluindo
  `StereoPlayer.exe`, `StereoProcessor.dll`, `QTSource.dll`,
  `StreamControl.dll`, `WMSource.dll` e `MLProxy.dll`. Binário nativo não
  roda no navegador; segue em quarentena catalogada, original preservado.
- `LUCY-DEFENDER/CRYPY-NVIDIA/directx/`: 58 arquivos listados, 54 `.dll`
  DirectX + `PAINEL-GAMER` em 4 formatos. DLL DirectX não é HTML e não
  executa no navegador; equivalente web é WebGPU/WebGL.
- Busca indexada não achou web player nem applet/JAR no escopo consultado
  (índice de busca não prova ausência fora do escopo).
- Regra já registrada na colmeia: página HTML não instala DirectX/Java;
  detecta, orienta e testa, runtime só por site oficial.

## O que foi ativado

- `WEB-PLAYER.html` + `crypy-web-player.js`: player HTML5 real para arquivo
  local (não sai do aparelho) ou URL direta escolhida pelo visitante.
  Qualidade zero: `preload="none"`, sem autoplay, altura sugerida até 480p,
  controles nativos, velocidade, PiP e tela cheia quando o aparelho suporta.
  Compatibilidade de codecs/MediaSource/WebCodecs medida no aparelho, sem
  número inventado.
- `JAVA.html`: detecção honesta de sinais legados (`javaEnabled`, plugin,
  mime applet). Navegador moderno não executa applet/NPAPI; nenhum Java é
  fingido nem instalado pela página. Equivalente web é o player HTML5 +
  WebAssembly quando disponível.
- `java/CrypyJavaCheck.java`: verificador Java desktop/backend sem
  dependências, somente leitura, sem rede e sem instalar nada, para ambiente
  real com JDK/JRE fora do navegador.

## Limites

- Codec que o navegador não suporta não toca; a página nomeia o erro.
- Java real exige JDK/JRE no desktop/backend; esta entrega não instala
  runtime nem declara Java instalado no visitante.
- Conta oficial inalterada: 50.834.415. Nada apagado.
