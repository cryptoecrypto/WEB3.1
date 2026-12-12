# COLMEIA DIGITAL — Cadastro oficial dos cinco grupos RGBPW

**Repositório:** `cryptoecrypto/WEB3.1`  
**Branch de proposta:** `docs/colmeia-rgbpw`  
**Status:** especificação cadastrada para revisão via Pull Request.

## Grupos

| Ordem | Código | Cor | Atuação no ciclo |
|---:|:---:|---|---|
| 1 | R | Red — Vermelho | Janela exclusiva de apresentação/interação |
| 2 | G | Green — Verde | Janela exclusiva de apresentação/interação |
| 3 | B | Blue — Azul | Janela exclusiva de apresentação/interação |
| 4 | P | Purple — Roxo | Janela exclusiva de apresentação/interação |
| 5 | W | White — Branco | Janela exclusiva de apresentação/interação |

## Protocolo de rodízio exclusivo

- Cada grupo recebe uma janela de **13 segundos**.
- A ordem é fixa: **R → G → B → P → W**.
- Um único grupo por vez pode executar apresentação, interação ou atividade ativa.
- Durante a janela de outro grupo, os quatro grupos restantes permanecem visíveis na tela, mas ficam em estado inativo/sem interação. Não iniciam animações interativas, eventos ou processamento concorrente.
- Ao fim dos 13 segundos, o grupo atual é desativado e o próximo é liberado. Não há sobreposição nem ativação antecipada.
- O ciclo completo dura **65 segundos** e reinicia em R.
- A visibilidade dos cinco grupos deve ser preservada durante todo o ciclo; inatividade não significa ocultar, remover ou descarregar a identidade visual do grupo.

## Coordenação

**NEXUS** coordena a sequência, os temporizadores, a exclusividade e a transição entre grupos. NEXUS é o coordenador, não um sexto grupo.

## Regras de preservação e implementação

1. Este cadastro não recria, substitui, renomeia ou remove os enxames, agentes, canvases ou motores existentes.
2. A implementação deve integrar o protocolo aos componentes existentes, sem duplicar loops ou renderizadores.
3. A transição deve cancelar/encerrar a atividade interativa do grupo anterior antes de liberar o seguinte.
4. O estado de visibilidade é independente do estado de atividade: os cinco grupos permanecem apresentados; somente um recebe autorização para interagir.
5. Respeitar os mecanismos de desempenho já existentes, especialmente limites de FPS e otimizações mobile.
6. Não declarar o rodízio como implementado ou testado até a integração no runtime e a validação funcional em desktop e mobile.

## Máquina de estados esperada

Estados por grupo:
- `VISIBLE_INACTIVE`: permanece na tela, sem interação.
- `ACTIVE`: único grupo autorizado a apresentar/interagir durante sua janela de 13 segundos.

Invariante: em qualquer instante, exatamente um grupo pode estar `ACTIVE`; os outros quatro ficam `VISIBLE_INACTIVE`.

## Cronograma do ciclo

| Grupo | Janela |
|---|---|
| R | 00–13 s |
| G | 13–26 s |
| B | 26–39 s |
| P | 39–52 s |
| W | 52–65 s |

Após 65 segundos, reiniciar o ciclo em R.


## Contagem populacional canônica da Colmeia

A coordenação RGBPW não altera a contagem global. A população oficial da Colmeia é:

- **13 grupos independentes**;
- **13 abelhas oficiais por grupo**;
- **23.000 nanoboots por grupo**;
- **23.013 agentes por grupo**;
- **169 abelhas oficiais + 299.000 nanoboots = 299.169 agentes**.

Fórmula: `13 × (13 + 23.000) = 299.169`.

As 13 abelhas de cada grupo já estão incluídas nos 23.013 agentes. Não adicionar líderes extras ao total. Limites de renderização e amostras visuais não representam a população lógica. Consultar `COLMEIA-COUNT-CONTRACT.json` como contrato numérico canônico.
