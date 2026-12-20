# Plano de passagem para conta real — só depois, só com o Sensei

**Hoje: nada real.** Sem conta, sem chave, sem ordem. Este plano é o portão, não o atalho.

## Critérios objetivos (todos, não um só)
1. **Tempo:** mínimo 30 dias de simulação/testnet rodando com registro diário.
2. **Resultado:** saldo simulado positivo no período **e** drawdown máximo abaixo de 10%.
3. **Disciplina:** zero quebra de regra (stop sempre, perda do dia respeitada, alavancagem ≤ 2x).
4. **Diário completo:** 100% das operações registradas e revisadas semanalmente.
5. **Decisão do Sensei:** ele lê o relatório e aprova explicitamente. Sem aprovação, não passa.

## Se um dia passar: segurança da chave
- Chave API criada pelo Sensei pessoalmente na Binance, **sem permissão de saque**, só leitura + futuros.
- **IP whitelist** ligado (só o servidor da colmeia).
- Segredo só no cofre (Railway/Oracle), **nunca no chat, nunca no código, nunca no GitHub**.
- Começar com valor pequeno que ele aceita perder inteiro sem dor.
- Limites no código, não na promessa: risco 0,5%/operação, perda máxima 2%/dia com kill switch, alavancagem máxima 2x, stop obrigatório em toda ordem.
- Relatório diário no chat: operações, resultado, saldo, qualquer regra encostada.
- Botão de desligar: uma ordem do Sensei para tudo na hora.

## Binance Futures Testnet (próxima etapa de estudo)
A Binance oferece testnet de futuros com saldo fictício para treinar ordens sem dinheiro real. A conta testnet é separada e criada pelo Sensei; as chaves de testnet também vão só para o cofre. Enquanto isso, a simulação local com dados públicos já roda sem chave nenhuma.

## Verdades modo real
- Backtest positivo não garante futuro; o nosso teve estratégias perdendo.
- Taxa, funding e slippage comem resultado — já estimados na simulação.
- Alavancagem alta não é profissionalismo; sobrevivência é.
