// BABY TRADER — avaliação em simulação com dados reais (klines Binance salvos em ../dados)
// Estratégia de treino: cruzamento de médias 9/21 no 1h, long e short,
// risco de 1% por operação, stop de 2%, alvo de 4% (2R), taxa 0,05% por lado,
// slippage 0,02% por lado. Sem dinheiro real, sem ordem real.
const fs = require('fs');
const path = require('path');

function backtest(file) {
  const klines = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dados', file), 'utf8'));
  const closes = klines.map(k => parseFloat(k[4]));
  const ma = (i, n) => closes.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n;
  let capital = 1000, peak = 1000, maxDD = 0;
  const trades = [];
  let pos = null;
  for (let i = 21; i < closes.length; i++) {
    const fast = ma(i, 9), slow = ma(i, 21), fastPrev = ma(i - 1, 9), slowPrev = ma(i - 1, 21);
    const price = closes[i];
    if (pos) {
      const move = (price - pos.entry) / pos.entry * pos.dir;
      if (move <= -0.02 || move >= 0.04 || i === closes.length - 1) {
        const gross = Math.max(-0.02, Math.min(0.04, move));
        const costs = 0.0014; // taxas + slippage, ida e volta
        const rMultiple = (gross - costs) / 0.02;
        const pnl = capital * 0.01 * rMultiple;
        capital += pnl;
        trades.push({ dir: pos.dir > 0 ? 'long' : 'short', r: +rMultiple.toFixed(2), pnl: +pnl.toFixed(2) });
        peak = Math.max(peak, capital);
        maxDD = Math.max(maxDD, (peak - capital) / peak);
        pos = null;
      }
    } else if (fastPrev <= slowPrev && fast > slow) pos = { dir: 1, entry: price };
    else if (fastPrev >= slowPrev && fast < slow) pos = { dir: -1, entry: price };
  }
  const wins = trades.filter(t => t.r > 0).length;
  const expectancyR = trades.length ? trades.reduce((a, t) => a + t.r, 0) / trades.length : 0;
  return {
    arquivo: file, candles: closes.length, operacoes: trades.length,
    win_rate: trades.length ? +(wins / trades.length * 100).toFixed(1) + '%' : '—',
    expectancy_R: +expectancyR.toFixed(3),
    capital_simulado_final: +capital.toFixed(2),
    drawdown_maximo: +(maxDD * 100).toFixed(2) + '%',
    disciplina: 'stop definido antes em 100% das operações (regra do motor)'
  };
}

for (const f of ['ETHUSDT-1h-1000.json', 'BNBUSDT-1h-1000.json']) {
  try { console.log(JSON.stringify(backtest(f), null, 2)); }
  catch (e) { console.log(f, 'erro:', e.message); }
}
console.log('Veredito honesto: resultado de treino em ~42 dias de dados. Formatura exige >=100 operações, expectancy positiva após custos e disciplina >=90%.');
