# Absorção Real do Coração — motor 16 com transporte medido

Frente da **Ponte da Absorção Real** (autorizada pelo Sensei em 2026-12-13).
Trabalho **somente local**: nada publicado, main intocada, nada apagado,
nenhum binário nativo executado.

## O problema (MODO REAL)

O coração vivo (`nano-coração.*`, registrado na PR #303) tem 23 motores com
ticks validados localmente (23/23). Mas o **Motor 16 — Absorção** ("puxa dados
da colmeia a cada batida") hoje só soma um contador declarado no estado local
(`absorvido += 3.889.197` por batida): sem rede, sem leitura, sem medição.
O núcleo não tem `fetch`/`WebSocket`/`localStorage` (registro em
`coracao-vivo.json` / `motores-coracao.json`).

## A entrega

| Arquivo | O que é |
| --- | --- |
| `absorcao-real.js` | Módulo acoplável, sem dependências, qualidade mínima. Não reescreve a página do coração. |
| `testar-absorcao-real.mjs` | Harness local automatizado sobre os dados registrados (somente leitura nas fontes). |
| `resultado-harness.json` | Saída medida da última execução do harness. |
| `pagina-teste-local.html` | Página mínima para provar o módulo no navegador via HTTP local. |
| `README.md` | Este documento. |

### Como o módulo absorve de verdade

1. **Lê o índice do inventário** (`registro-ativos-dlls.json`) por fetch
   relativo configurável no navegador, ou por transporte injetado no harness
   (arquivo local). A re-verificação do índice respeita
   `intervaloIndiceMs` (padrão 60 s) para não martelar a rede a cada batida.
2. **Hash do índice** (FNV-1a do texto): se não mudou, o ciclo termina
   medindo só os bytes do índice — nada é reabsorvido à toa.
3. Se mudou (ou é a 1ª leitura), enfileira as **partes de itens** listadas no
   índice e absorve **uma parte por vez**, processando no máximo
   `loteMax` itens por ciclo (padrão **64**) e respeitando `orcamentoMs`
   (padrão **4 ms**) de processamento por batida — qualidade mínima, sem travar.
4. Cada item é classificado por identidade (`repositório::caminho`) e
   impressão digital (`gitBlobSha`/versão + tamanho + papel + estado):
   **novo, alterado ou inalterado**. Ao fim de uma passagem completa **sem
   erros**, itens que sumiram contam como **removidos**; passagem com erro
   **não declara remoção** (ausência não provada).
5. Tudo é **medido e exposto** em `estado()` e no retorno de cada `ciclo()`:
   itens lidos, bytes transportados (bytes exatos do corpo lido), ms por
   ciclo, novos/alterados/inalterados/removidos, erros, progresso.
   Erro de transporte vira medição (`erro`/`ultimoErro`), nunca exceção na batida.
   Ciclo concorrente é ignorado e contado (`ciclosIgnorados`) — proteção
   contra sobreposição, no espírito do Motor 23.

Limitação honesta do desenho: mudança numa parte **sem** atualizar o índice
(quantidade/bytes) não é detectada pela re-verificação barata do índice —
quem publica a parte precisa atualizar o índice (é assim que o registro vivo
já funciona). `forcarPassagem()` existe para provar item a item mesmo assim.

## O que foi medido (harness local, 2026-12-13)

Fonte real registrada:
`registro-vivo-ativos-dlls-2026-12-13/push/web3.1/INVENTARIO-VIVO/registro-ativos-dlls.json`
(índice de 55.723 bytes, 11 partes: 9 de itens = 4.443 itens; 2 de
`gruposDuplicata` declaradas como ignoradas nesta frente, não absorvidas
como itens).

- **Absorção completa:** 4.443 itens conhecidos, 4.443 novos, 0 alterados,
  **6.174.648 bytes transportados** (índice + 9 partes, conferido byte a byte
  contra o disco), 0 erros. Com `loteMax=250`: 22 ciclos, maior lote 250,
  maior ciclo ≈18–19 ms, parede ≈92–112 ms (tempos variam por execução;
  os exatos de cada rodada ficam em `resultado-harness.json`). Com a configuração padrão
  (`loteMax=64`, `orcamentoMs=4`): 82 ciclos (≈68 s a 72 BPM), maior ciclo
  26,18 ms (ciclo que baixa+parseia uma parte de ~850 KB), soma 115,96 ms.
- **Sem mudança:** re-verificação lê só o índice (55.723 bytes), hash igual,
  0 itens reabsorvidos. Passagem forçada sobre os mesmos dados:
  4.443 inalterados, 0 novos, 0 alterados, 0 removidos.
- **Limites (qualidade mínima):** `loteMax=10` nunca passou de 10 itens/ciclo
  (61 ciclos até 603 itens de uma parte); `orcamentoMs=0` processou exatamente
  1 item/ciclo — nunca trava, sempre progride.
- **Mudança detectada** (cópia descartável em `/tmp`, original intacto):
  1 item com blob alterado, 1 item novo, 1 item removido →
  medido `novos=1, alterados=1, removidos=1, inalterados=601`, com evento
  registrado do item alterado.
- **Erro:** índice ausente → erro medido e contado, sem exceção.
- **Tick do Motor 16:** `estado.absorvido` passou a ser o número medido
  (603 na cópia de teste) e o contador declarado original (3.889.197) ficou
  preservado em `estado.absorvidoDeclaradoOriginal`.

Reproduzir: `node testar-absorcao-real.mjs` (sai ≠ 0 se qualquer checagem falhar).

## Como integrar na página do coração (sem reescrevê-la)

A página do coração continua como está. O módulo entra **ao lado** dela e
substitui só a fonte do número de absorção:

```html
<!-- depois do script do coração; caminho relativo conforme o layout publicado -->
<script src="web3.1/INVENTARIO-VIVO/coracao/absorcao-real.js"></script>
<script>
  var absorvedor = window.CRPY_ABSORCAO_REAL.criarAbsorvedor({
    urlIndice: 'web3.1/INVENTARIO-VIVO/registro-ativos-dlls.json',
    loteMax: 64, orcamentoMs: 4, intervaloIndiceMs: 60000,
    aoCiclo: function (r, e) {
      // exibir o MEDIDO onde hoje aparece o declarado, por exemplo:
      // elemento.textContent = e.itensConhecidos + ' itens absorvidos (medido)';
    }
  });
  absorvedor.iniciar(833); // 72 BPM
</script>
```

Se um dia o estado interno do coração for acessível à integração, o tick
pronto é `absorvedor.criarTickMotor16(estadoDoCoracao)`: ele dispara o ciclo
sem bloquear a batida, grava `estado.absorvido = itensConhecidos` (medido),
preserva o declarado em `estado.absorvidoDeclaradoOriginal` e anexa
`estado.absorcaoMedida`. **Não** trocar o tick dentro do código minificado do
coração sem o Sensei ver e aprovar no navegador (como a ALICE).

## Limites MODO REAL — o que isto NÃO prova

- **Harness local ≠ navegador.** Os números acima são de Node lendo arquivos
  locais. Fetch real, parse e renderização no navegador ainda não foram
  validados (operacional vivo continua **0** até o Sensei abrir e aprovar).
- **Absorção de dados do inventário ≠ 50 milhões de processos.** O módulo
  absorve os 4.443 itens registrados do inventário. A conta declarada de
  50.559.561 nanoboots (13 × 3.889.197) continua sendo conta declarada do
  coração; este módulo não a infla nem a transforma em execução.
- As 2 partes `gruposDuplicata` (650 grupos) **não** foram absorvidas nesta
  frente — declaradas como ignoradas no resultado, para uma frente decidir.
- A família NANOBOOTS inferida (270.231 arquivos por template) também não
  entra aqui: só itens item-a-item do registro.
- Baixar+parsear uma parte de ~850 KB é o ciclo mais caro medido
  (17–26 ms local). No navegador, rede e aparelho mudam esse número;
  partes menores ou NDJSON são otimização futura, não promessa atual.

## O que falta para validar no navegador

1. Servir `~/workspace` por HTTP local e abrir `pagina-teste-local.html`;
   conferir os contadores subindo em lotes e o progresso até 4.443.
2. Repetir com a rede do navegador limitada (DevTools) e em celular —
   qualidade mínima precisa valer no aparelho fraco.
3. Só depois, com o Sensei vendo e aprovando: acoplar na página do coração
   e decidir onde o número medido aparece (ao lado do declarado, sem apagar
   o declarado).

## Caminho sugerido no repo (quando o Sensei aprovar publicar)

- `web3.1/INVENTARIO-VIVO/coracao/absorcao-real.js` (ao lado de
  `coracao-vivo.json` / `motores-coracao.json` da PR #303)
- `web3.1/INVENTARIO-VIVO/coracao/testar-absorcao-real.mjs` (adaptando os
  caminhos das fontes para o layout do repo)
- branch + PR draft empilhada, main intocada, nada apagado — como nas pontes
  anteriores.

Um bloco de cada vez. 👶💚 Conhecimento que Protege.
