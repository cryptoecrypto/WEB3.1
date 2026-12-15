# Menu RG — nomes ligados às pastas (2026-12-15)

Pedido do Sensei: conectar o menu RG — R vermelho lateral esquerdo, G verde
superior. Esclarecimento dele: "é só HTML; no menu vermelho tem os nomes e é
só colocar a pasta correspondente". Correção dele: "as DLLs não são os
HTMLs" — menu é HTML/CSS/JS; arquivo `.dll` é outra família e não conta como
página nem como destino de menu.

## Onde o menu vive (evidência)

- **G verde superior:** `assets/crypy-regedit-menu-runtime.js` — launcher fixo
  no topo (`top:12px`), botão verde `#00ff88`; itens do JSON
  `web3.1/assets/data/crypy-menu-superior-13-html.json` (13 grupos/nomes,
  102 páginas HTML, 0 DLL), hrefs `/web3.1/<pasta>/<página>`.
- **Lateral esquerdo:** painel REGEDIT do mesmo runtime (`left:14px`), hoje
  verde `#00ff88`, alimentado pela árvore `crypy-tree-main.json`. **Menu
  vermelho não foi localizado** em nenhum arquivo legível do escopo
  percorrido (registro integral dos 3 repos + listagens ao vivo + leitura dos
  runtimes/temas). Candidatos e escopo no relatório da frente. Repintar o
  lateral de vermelho é decisão do Sensei — não feito aqui.
- `web3.1/assets/js/crypy-menu-superior-13-html.js` está desativado desde
  2026-12-06; `web3.1/PORTAL-MENU.html` é portal com header verde.

## O que foi conectado neste lote

0. **Runtime não carregava:** `assets/crypy-regedit-menu-runtime.js` no
   repositório tem escapes duplicados nos regex (`\\/` etc., blob conferido
   byte a byte) e falha de sintaxe — o menu nem abre. Corrigidos os escapes;
   `node --check` OK no pacote.
1. **Árvore do lateral:** o runtime buscava `/crypy-tree-main.json` na raiz,
   onde o arquivo não existe; corrigido para `/web3.1/crypy-tree-main.json`,
   onde ele existe. Sem isso o painel lateral fica sem os nomes/pastas.
2. **Nome → pasta (2 correções):**
   - `CRYPY-BEE/BEE-WEB3.1.html` → `BEE-WEB3.1.html` (página existe em
     `web3.1/BEE-WEB3.1.html`; na pasta CRYPY-BEE só há `.css/.dll/.js/.json`
     — a `.dll` é DLL, não página).
   - `ART-FIGURE-MARKETPLACE/art-figure-esquadrao-sentinela.html` →
     `ART-FIGURE-MARKETPLACE/ART -FIGURE-ESQUADÃO SENTINELA.html` (mesma
     pasta, mesmas palavras-chave; variante gráfica — confirmar com o Sensei).
3. **99 de 102 itens já encontravam a pasta/página** e não foram tocados.

## Pendente nomeado (sem inventar destino)

- `PENDENTE-ART-FIGURE-HTML`: item `ART-FIGURE-MARKETPLACE/art-figure.html`
  sem página correspondente nos 3 repos do registro. Sensei decide: página
  nova, outro destino ou retirar o item (nada apagado sem consentimento).
- Identidade do R vermelho: confirmar se o lateral é o painel REGEDIT
  repintado de vermelho; páginas grandes (home, index2/3/5/7/8) ilegíveis
  pelo conector podem conter o vermelho original.

## Divergência registrada (conta não muda)

O modelo anterior de contagem tratava payload HTML renomeado como DLL
ligada. Pela correção do Sensei, DLL ≠ HTML: neste lote, menu = 102 páginas
HTML e 0 DLL. A conta oficial do painel (total 50.834.415 · ligadas
50.827.734 · faltam 6.681) **não foi alterada** — reconciliar o modelo é
decisão do Sensei. Nanoboots seguem fechados.

Validação local: `validar-menu-rg.py` nesta pasta (0 quebradas novas,
0 saídas não permitidas introduzidas; 1 pendente nomeado declarado).
Operacional vivo comprovado continua 0 até teste no navegador.
