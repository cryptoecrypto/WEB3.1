// Validador somente leitura do coracao vivo + 23 motores.
// Uso: node verificar-coracao.mjs [caminho-do-nano-coração.html]
// Sem rede, sem escrita. Se o HTML for encontrado (argumento ou raiz do repo),
// reexecuta os 23 ticks do nucleo puro real; senao valida so os registros.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const cor = JSON.parse(fs.readFileSync(path.join(dir, 'coracao-vivo.json'), 'utf8'));
const mot = JSON.parse(fs.readFileSync(path.join(dir, 'motores-coracao.json'), 'utf8'));
let fail = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
ok(cor.arquivos.length === 6, '6 arquivos no grupo de duplicata');
ok(new Set(cor.arquivos.map(a => a.blob)).size === 1 && cor.grupoDuplicata.blobsDistintos === 1, '1 blob unico para as 6 copias');
ok(cor.arquivos.every(a => a.bytes === 203492), '203492 bytes em cada copia');
ok(cor.contaDeclarada.abelhas * cor.contaDeclarada.porAbelha === cor.contaDeclarada.total, '13 x 3889197 = 50559561');
ok(cor.globais.CRPY_CORACAO.total === 50559561 && cor.globais.CRPY_CORACAO.motores === 23, 'global CRPY_CORACAO confere');
ok(cor.historico.length >= 2 && cor.historico[0].total === 3889197, 'historico da home (3889197) preservado, nao apagado');
ok(mot.motores.length === 23, '23 motores registrados');
ok(new Set(mot.motores.map(m => m.id)).size === 23, 'ids dos 23 motores unicos');
ok(mot.motores.every((m, i) => m.n === i + 1 && m.status === 'ativo' && m.tick.executadoLocal === true && !m.tick.erro), '23/23 status ativo e tick local OK no registro');
ok(mot.validacaoLocal.operacionalVivo === 0, 'MODO REAL: operacional vivo = 0 ate teste no navegador');
const htmlPath = process.argv[2] || path.join(dir, '../../../nano-coração.html');
if (fs.existsSync(htmlPath)) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const ini = html.indexOf('var eo=50559561'), fim = html.indexOf('function Mi()');
  ok(ini >= 0 && fim > ini, 'nucleo do coracao encontrado no HTML real');
  const ctx = { console, Math, Array, Float32Array, Object, JSON };
  ctx.window = {}; ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(html.slice(ini, fim) + '\n;globalThis.__x={eo,Pn,Ke,R0,Mr,C0,E0,z0,Mf};', ctx);
  const X = ctx.__x;
  ok(X.eo === 50559561 && X.Pn === 3889197 && X.Ke === 13 && X.R0 === true, 'constantes reais do codigo conferem');
  ok(ctx.window.CRPY_CORACAO.total === 50559561 && ctx.window.CRPY_CORACAO.motores === 23, 'globais reais conferem');
  const motores = X.E0(X.C0());
  ok(motores.length === 23 && motores.every((m, i) => m.id === mot.motores[i].id && m.nome === mot.motores[i].nome), 'catalogo real = registro (ids e nomes, na ordem)');
  let ticksOk = 0;
  for (let i = 0; i < 23; i++) {
    const estado = X.C0(); const antes = JSON.stringify(estado);
    try { X.E0(estado)[i].tick({ beatIndex: 7, elapsed: 7 * X.Mr, phase: 0, envelope: X.Mf(0) }); if (JSON.stringify(estado) !== antes) ticksOk++; }
    catch (e) { console.log('FAIL tick ' + motores[i].id + ': ' + e.message); }
  }
  ok(ticksOk === 23, 'ticks reexecutados do codigo real: ' + ticksOk + '/23');
} else console.log('SKIP HTML real nao encontrado em ' + htmlPath + ' (registro validado; passe o caminho para reexecutar ticks)');
console.log(fail ? fail + ' falha(s)' : 'CORACAO VIVO VALIDADO (local; navegador pendente)');
process.exit(fail ? 1 : 0);
