# Enxame Bee — a colmeia que vive no seu computador

Um mascote de desktop em Python que usa a arte `comeia.jpg` (a corteira real da sua
imagem) como painel da colmeia, com 10 abelhas neon que voam por cima das janelas,
seguem o mouse e agem sozinhas no modo autônomo.

## Arquivos da pasta

| Arquivo | Função |
| --- | --- |
| `enxame_pet.py` | Programa principal (todo o código, aberto e legível) |
| `comeia.jpg` | Arte da colmeia — **não apague**, deve ficar na mesma pasta |
| `requirements.txt` | Lista de dependências |
| `iniciar.bat` | Atalho de um clique no Windows |
| `executar.sh` | Atalho no Linux/macOS |

## Requisitos

- Python 3.9 ou mais novo, baixado em <https://python.org>. No Windows marque
  **"Add Python to PATH"** durante a instalação.

## Como instalar e rodar

### Windows

1. Abra a pasta `enxame_bee_pet`.
2. Duplo clique em `iniciar.bat`. Na primeira vez ele instala as dependências e
   depois abre a colmeia.

Ou pelo terminal (PowerShell/CMD), dentro da pasta:

```
python -m pip install -r requirements.txt
python enxame_pet.py
```

### macOS / Linux

```
python3 -m pip install -r requirements.txt
python3 enxame_pet.py
```

> No Linux, use uma sessão **X11** no login: o Wayland bloqueia janelas
> transparentes e o controle global do mouse.

## Teclas

| Tecla | Ação |
| --- | --- |
| `F1` | Liga/desliga o modo **SEGUIR o mouse** |
| `F2` | Modo **AUTÔNOMO** (abelhas vagam sozinhas) |
| `C` | Liga/desliga os **cliques automáticos** (começam desligados) |
| `H` | Mostra/oculta o painel da colmeia |
| Duplo clique no painel | Alterna SEGUIR ↔ AUTÔNOMO |
| `Esc` | Fecha o programa |

Não existe botão de fechar no painel (a janela é sem moldura): feche com `Esc`.

## Comportamento

- **Modo SEGUIR**: 2 abelhas-guia perseguem o ponteiro e pairam ao redor dele;
  as demais orbitam a colmeia em círculos.
- **Modo AUTÔNOMO**: cada abelha escolhe destinos aleatórios na tela, pousa na
  colmeia e, às vezes, voa até o cursor para inspecioná-lo.
- Quando os cliques estão **LIGADOS**, a abelha que inspeciona o cursor dá um
  clique esquerdo na tela, com um anel verde marcando o ponto.

## Por que os cliques em sites e links não são automáticos por padrão

Um programa de desktop não consegue distinguir com segurança um link, um botão
"Enviar", um campo de senha ou um anúncio golpe. Cliques aleatórios em páginas
podem enviar formulários, fazer cadastros ou clicar em propagandas sem querer.
Por segurança:

- Os cliques só funcionam depois que você aperta `C` para liberar;
- O programa clica apenas no ponto onde a abelha pousa (o ponteiro já está lá);
- Para **clicar em links de um site específico** com regras seguras, o caminho
  certo é automação de navegador (Playwright ou Selenium) com lista de sites
  permitidos — peça ao Dola para montar essa versão para o site desejado.

## Personalização (topo do `enxame_pet.py`)

- `NUM_ABELHAS` — quantidade de abelhas.
- `CORES` — paleta de cores em hexadecimal.
- `VELOCIDADE_MAX` — velocidade das abelhas-guia.
- `SEGUIR_CURSOR_INICIO` / `CLICAR_AUTOMATICO_INICIO` — estado ao abrir.

## Próximos passos para ficar "inteligente de verdade"

1. **Cérebro com IA**: um modelo de linguagem decide a cada poucos segundos para
   onde cada abelha voa e qual "humor" ela demonstra.
2. **Navegador automático**: Playwright lê os links da página atual e clica só
   nos que estiverem na sua lista de permissões.
3. **Sprites da sua arte**: recortes transparentes das abelhinhas da imagem
   (rembg/IA) no lugar das abelhas desenhadas em código.

## Problemas comuns

- **Painel vazio / sem imagem**: confira se `comeia.jpg` está na mesma pasta do
  `enxame_pet.py`.
- **macOS não clica**: em Ajustes do Sistema → Privacidade e Segurança →
  Acessibilidade, libere o Terminal (ou o Python).
- **Windows com aviso de antivírus**: comum em programas que controlam o mouse;
  o código inteiro está no `.py` para conferir antes de liberar.
- **Linux Wayland**: troque para sessão X11 no login, senão cliques e a
  sobreposição podem não funcionar.
