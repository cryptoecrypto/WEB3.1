# Academia TRADER da Colmeia — BABY TRADER 👶💚📈

**Conhecimento que Protege.** Estudo primeiro, simulação depois, dinheiro real só com critério e decisão do Sensei.
Isto é educação. Não é recomendação de investimento, não promete lucro. Futuros/swap podem zerar a conta.

## Trilha (um bloco de cada vez)

### 1. O mercado
Preço sobe e desce porque compradores e vendedores disputam. Gráfico de candles: abertura, máxima, mínima, fechamento. Timeframe maior = menos ruído. Liquidez: quanto mais gente negociando, mais fácil entrar e sair.

### 2. Futuros e swap perpétuo
Contrato que acompanha o preço sem você ter a moeda. **Long** ganha se subir, **short** ganha se cair. Swap perpétuo não vence; tem **funding rate**, taxa periódica entre long e short que pode comer o lucro de quem fica posicionado.

### 3. Alavancagem e margem
Alavancagem multiplica exposição: 10x com 100 USDT controla 1.000 USDT — ganho e perda multiplicam igual. Margem é a garantia travada. **Regra da colmeia: começar no máximo 2x.** Profissional não é quem usa mais alavancagem, é quem sobrevive.

### 4. Liquidação
Se a perda consome a margem, a corretora fecha sua posição à força e você perde a garantia. Quanto maior a alavancagem, mais perto fica o preço de liquidação. Stop antes da liquidação, sempre.

### 5. Stop loss obrigatório
Preço de saída automática se der errado. Sem stop, uma vela ruim vira desastre. Na simulação: stop de 1% contra a entrada, sem exceção, sem "esperar voltar".

### 6. Tamanho de posição
Primeiro decide quanto pode perder, depois o tamanho: `quantidade = risco em USDT ÷ distância do stop`. Na colmeia: risco de **0,5% do saldo por operação**. Assim, 10 perdas seguidas custam ~5%, não a conta.

### 7. Gestão de risco (regras duras)
- Perda máxima do dia: **2%** → kill switch, para tudo até amanhã.
- Stop em toda operação. Alavancagem inicial máxima **2x**.
- Sem aumentar posição em perda (nada de martingale).
- Sem operar cansado, com raiva ou para "recuperar".
- Cada operação registrada no diário, ganhando ou perdendo.

### 8. Estratégias simples e auditáveis (as da simulação)
- **Tendência (médias móveis 9/21):** segue o fluxo; sofre em mercado lateral.
- **Rompimento (24h):** entra quando rompe máxima/mínima do dia; acerta pouco, mas quando acerta anda longe.
- **RSI reversão:** compra saída da sobrevenda, vende saída da sobrecompra; sofre em tendência forte.
Nenhuma é mágica. O backtest honesto está no README — teve estratégia perdendo, e isso é a lição.

### 9. Psicologia
Medo e ganância são os verdadeiros adversários. Plano escrito antes, execução sem improvisar, revisão depois. Quem quebra a regra uma vez "porque tinha certeza" está treinando para quebrar na pior hora.

### 10. Diário de operações
Data, ativo, lado, entrada, stop, saída, motivo, resultado, o que aprendeu. Sem diário não há evolução — só memória seletiva.

## Formatura para pensar em real
Ver `PLANO-PASSAGEM-REAL.md`. Resumo: tempo mínimo de simulação, resultado e drawdown dentro do limite, regras nunca quebradas — e decisão final do Sensei.
