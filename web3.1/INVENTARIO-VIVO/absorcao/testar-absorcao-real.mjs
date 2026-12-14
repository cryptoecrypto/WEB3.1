// Harness local da Absorção Real do Coração — transporte medido sobre os
// dados REGISTRADOS da colmeia (somente leitura nas fontes; a única escrita
// é em cópia descartável em /tmp e no resultado-harness.json desta pasta).
// Uso: node testar-absorcao-real.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { criarAbsorvedor } = require('./absorcao-real.js');
const dir = path.dirname(fileURLToPath(import.meta.url));

const INDICE = 'registro-ativos-dlls.json';
const DIR_REGISTRO = process.env.CRYPY_INVENTARIO_DIR
  || (fs.existsSync(path.join(dir, '..', INDICE))
    ? path.resolve(dir, '..')
    : '/home/hatch/workspace/registro-vivo-ativos-dlls-2026-12-13/push/web3.1/INVENTARIO-VIVO');

let falhas = 0;
const checagens = [];
function ok(cond, msg) {
  console.log((cond ? 'OK  ' : 'FAIL') + ' ' + msg);
  checagens.push({ ok: !!cond, msg });
  if (!cond) falhas++;
}

// Transporte de arquivo local: lê de verdade, bytes exatos do disco.
function transporteArquivo(baseDir) {
  return async (url) => {
    const caminho = path.join(baseDir, path.basename(url));
    const buf = await fs.promises.readFile(caminho);
    return { texto: buf.toString('utf8'), bytes: buf.byteLength };
  };
}

async function absorverAteConcluir(abs, maxCiclos = 500) {
  const ciclos = [];
  for (let i = 0; i < maxCiclos; i++) {
    const r = await abs.ciclo();
    ciclos.push(r);
    if (r.estado.passagensConcluidas >= 1 && !r.estado.passagemAtiva && r.passagemConcluida) break;
    if (r.erro) break;
  }
  return ciclos;
}

const resultado = { data: '2026-12-13', fonte: DIR_REGISTRO + '/' + INDICE, cenarios: {} };

// ---------- Cenário A: absorção completa dos dados registrados ----------
{
  const indice = JSON.parse(fs.readFileSync(path.join(DIR_REGISTRO, INDICE), 'utf8'));
  const partesItens = indice.partes.filter(p => p.tipo === 'itens');
  const bytesEsperados = fs.statSync(path.join(DIR_REGISTRO, INDICE)).size
    + partesItens.reduce((s, p) => s + fs.statSync(path.join(DIR_REGISTRO, path.basename(p.arquivo))).size, 0);

  const abs = criarAbsorvedor({
    urlIndice: INDICE, transporte: transporteArquivo(DIR_REGISTRO),
    loteMax: 250, orcamentoMs: 1000, intervaloIndiceMs: 0
  });
  const t0 = performance.now();
  const ciclos = await absorverAteConcluir(abs);
  const msTotal = +(performance.now() - t0).toFixed(2);
  const e = abs.estado();
  const maxLote = Math.max(...ciclos.map(c => c.itensLidos));
  const maiorCiclo = ciclos.reduce((a, c) => (c.ms > a.ms ? c : a), ciclos[0]);

  ok(e.itensConhecidos === 4443, `A: itens conhecidos medidos = ${e.itensConhecidos} (esperado 4443)`);
  ok(e.totalNovos === 4443 && e.totalAlterados === 0 && e.totalInalterados === 0,
    `A: novos=${e.totalNovos} alterados=${e.totalAlterados} inalterados=${e.totalInalterados}`);
  ok(e.bytesTransportados === bytesEsperados,
    `A: bytes transportados medidos = ${e.bytesTransportados} (índice + 9 partes de itens = ${bytesEsperados})`);
  ok(maxLote <= 250, `A: maior lote num ciclo = ${maxLote} itens (limite 250)`);
  ok(e.erros === 0 && e.passagensConcluidas === 1, `A: erros=${e.erros} passagens=${e.passagensConcluidas}`);
  ok(ciclos[0].partesIgnoradas === 2, `A: 2 partes gruposDuplicata ignoradas declaradas (não absorvidas como itens)`);

  // Sem mudança: relê o índice (bytes medidos), hash igual, nada reabsorvido.
  const r2 = await abs.ciclo();
  ok(r2.semMudancaIndice === true && r2.itensLidos === 0 && r2.novos === 0,
    `A: re-verificação sem mudança (itensLidos=${r2.itensLidos}, bytes do índice=${r2.bytesTransportados})`);

  // Passagem forçada sobre os mesmos dados: prova item a item = tudo inalterado.
  abs.forcarPassagem();
  let inalterados = 0, novos = 0, alterados = 0, removidos = 0, guarda = 0;
  while (guarda++ < 500) {
    const r = await abs.ciclo();
    inalterados += r.inalterados; novos += r.novos; alterados += r.alterados;
    if (r.passagemConcluida) { removidos = r.removidos; break; }
  }
  ok(inalterados === 4443 && novos === 0 && alterados === 0 && removidos === 0,
    `A: passagem forçada sem mudança: inalterados=${inalterados} novos=${novos} alterados=${alterados} removidos=${removidos}`);

  resultado.cenarios.A_absorcao_registrada = {
    itensConhecidos: e.itensConhecidos, bytesTransportadosPrimeiraPassagem: bytesEsperados,
    ciclosPrimeiraPassagem: ciclos.length, maiorLotePorCiclo: maxLote,
    maiorCicloMs: maiorCiclo.ms, tempoParedeMs: msTotal,
    bytesReverificacaoIndice: r2.bytesTransportados,
    passagemForcada: { inalterados, novos, alterados, removidos }
  };
  console.log(`   A números: ${ciclos.length} ciclos, maior ciclo ${maiorCiclo.ms} ms, parede ${msTotal} ms`);
}

// ---------- Cenário B: limite de lote e orçamento (qualidade mínima) ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'absorcao-real-'));
{
  // Cópia descartável de UMA parte real (web31-01, 603 itens) + índice dela.
  const parteNome = 'registro-ativos-dlls-itens-web31-01.json';
  fs.copyFileSync(path.join(DIR_REGISTRO, parteNome), path.join(tmp, parteNome));
  const indiceCopia = { partes: [{ arquivo: 'web3.1/INVENTARIO-VIVO/' + parteNome, tipo: 'itens', quantidade: 603, bytes: fs.statSync(path.join(tmp, parteNome)).size }] };
  fs.writeFileSync(path.join(tmp, INDICE), JSON.stringify(indiceCopia, null, 2));

  const absLote = criarAbsorvedor({ urlIndice: INDICE, transporte: transporteArquivo(tmp), loteMax: 10, orcamentoMs: 1000, intervaloIndiceMs: 0 });
  const ciclos = await absorverAteConcluir(absLote);
  const maxLote = Math.max(...ciclos.map(c => c.itensLidos));
  ok(maxLote <= 10 && absLote.estado().itensConhecidos === 603,
    `B: loteMax=10 respeitado (maior=${maxLote}) em ${ciclos.length} ciclos até 603 itens`);

  const absOrc = criarAbsorvedor({ urlIndice: INDICE, transporte: transporteArquivo(tmp), loteMax: 500, orcamentoMs: 0, intervaloIndiceMs: 0 });
  const lotesOrc = [];
  for (let i = 0; i < 3; i++) lotesOrc.push((await absOrc.ciclo()).itensLidos);
  ok(lotesOrc.every(n => n === 1), `B: orcamentoMs=0 processa 1 item/ciclo (medido: ${lotesOrc.join(',')}) — nunca trava, sempre progride`);
  resultado.cenarios.B_limites = { loteMax10: { ciclos: ciclos.length, maiorLote: maxLote }, orcamento0Lotes: lotesOrc };
}

// ---------- Cenário C: detecção de mudança em cópia descartável ----------
{
  const parteNome = 'registro-ativos-dlls-itens-web31-01.json';
  const abs = criarAbsorvedor({ urlIndice: INDICE, transporte: transporteArquivo(tmp), loteMax: 200, orcamentoMs: 1000, intervaloIndiceMs: 0 });
  await absorverAteConcluir(abs);
  const antes = abs.estado().itensConhecidos;

  const semMudanca = await abs.ciclo();
  ok(semMudanca.semMudancaIndice === true && semMudanca.novos === 0,
    `C: sem mudança na cópia -> nada novo (conhecidos=${antes})`);

  // Altera SÓ a cópia: 1 item muda de blob, 1 item entra, 1 item sai.
  // Como no registro real, quem publica a parte atualiza o índice
  // (quantidade/bytes) — é isso que o hash do índice detecta.
  const parte = JSON.parse(fs.readFileSync(path.join(tmp, parteNome), 'utf8'));
  const alteradoId = parte.itens[0].repositorio + '::' + parte.itens[0].caminho;
  parte.itens[0] = { ...parte.itens[0], gitBlobSha: '0000000000000000000000000000000000000001', tamanhoBytes: parte.itens[0].tamanhoBytes + 7 };
  const removido = parte.itens.pop();
  parte.itens.push({ repositorio: 'cryptoecrypto/WEB3.1', caminho: 'TESTE-ABSORCAO-REAL/novo-item.md', tamanhoBytes: 13, gitBlobSha: '1111111111111111111111111111111111111111', papelReal: 'registro', estadoConexao: 'referencia-nao-verificada', versaoRegistro: 'TESTE' });
  parte.quantidade = parte.itens.length;
  fs.writeFileSync(path.join(tmp, parteNome), JSON.stringify(parte));
  const indiceCopia = { partes: [{ arquivo: 'web3.1/INVENTARIO-VIVO/' + parteNome, tipo: 'itens', quantidade: parte.itens.length, bytes: fs.statSync(path.join(tmp, parteNome)).size }] };
  fs.writeFileSync(path.join(tmp, INDICE), JSON.stringify(indiceCopia, null, 2));

  let novos = 0, alterados = 0, inalterados = 0, removidos = null, guarda = 0;
  while (guarda++ < 100) {
    const r = await abs.ciclo();
    novos += r.novos; alterados += r.alterados; inalterados += r.inalterados;
    if (r.passagemConcluida) { removidos = r.removidos; break; }
  }
  const e = abs.estado();
  ok(novos === 1 && alterados === 1 && removidos === 1 && inalterados === 601,
    `C: mudança detectada medida: novos=${novos} alterados=${alterados} removidos=${removidos} inalterados=${inalterados}`);
  ok(e.itensConhecidos === 603, `C: conhecidos após mudança = ${e.itensConhecidos} (603 - 1 removido + 1 novo)`);
  ok(e.ultimosEventos.some(ev => ev.tipo === 'alterado' && ev.id === alteradoId),
    `C: evento do item alterado registrado (${alteradoId})`);
  resultado.cenarios.C_mudanca = { novos, alterados, removidos, inalterados, conhecidos: e.itensConhecidos, itemAlterado: alteradoId, itemRemovido: removido.repositorio + '::' + removido.caminho };
}

// ---------- Cenário D: erro de transporte vira medição, não exceção ----------
{
  const abs = criarAbsorvedor({ urlIndice: 'nao-existe.json', transporte: transporteArquivo(tmp), intervaloIndiceMs: 0 });
  const r = await abs.ciclo();
  ok(r.erro !== null && abs.estado().erros === 1 && abs.estado().itensConhecidos === 0,
    `D: índice ausente -> erro medido, sem exceção ("${String(r.erro).slice(0, 60)}...")`);
  resultado.cenarios.D_erro = { erro: r.erro };
}

// ---------- Cenário E: tick do Motor 16 grava medido, preserva declarado ----------
{
  const abs = criarAbsorvedor({ urlIndice: INDICE, transporte: transporteArquivo(tmp), loteMax: 1000, orcamentoMs: 1000, intervaloIndiceMs: 0 });
  const estadoCoracao = { absorvido: 3889197 }; // contador declarado de 1 batida (registro)
  const tick = abs.criarTickMotor16(estadoCoracao);
  let guarda = 0;
  while (guarda++ < 100) { const r = await tick({ beatIndex: guarda }); if (r.passagemConcluida) break; }
  ok(estadoCoracao.absorvido === 603 && estadoCoracao.absorvidoDeclaradoOriginal === 3889197,
    `E: estado.absorvido=${estadoCoracao.absorvido} (medido) e declarado original preservado=${estadoCoracao.absorvidoDeclaradoOriginal}`);
  ok(estadoCoracao.absorcaoMedida && estadoCoracao.absorcaoMedida.bytesTransportados > 0,
    `E: absorcaoMedida com bytes medidos=${estadoCoracao.absorcaoMedida.bytesTransportados}`);
  resultado.cenarios.E_tick_motor16 = { absorvidoMedido: estadoCoracao.absorvido, declaradoPreservado: estadoCoracao.absorvidoDeclaradoOriginal, bytes: estadoCoracao.absorcaoMedida.bytesTransportados };
}

resultado.checagens = checagens;
resultado.falhas = falhas;
fs.writeFileSync(path.join(dir, 'resultado-harness.json'), JSON.stringify(resultado, null, 2) + '\n');
console.log(falhas ? `\n${falhas} FALHA(S)` : '\nABSORÇÃO REAL VALIDADA (harness local; navegador pendente)');
process.exit(falhas ? 1 : 0);
