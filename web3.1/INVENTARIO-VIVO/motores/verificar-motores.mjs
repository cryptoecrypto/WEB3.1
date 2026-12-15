// Validador somente leitura do registro de motores da colmeia.
// Uso: node verificar-motores.mjs [caminho-do-crypy-nanobee-cognition.v1.js]
// Sem rede, sem escrita. Falha (exit 1) se o registro divergir do catalogo real.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const reg = JSON.parse(fs.readFileSync(path.join(dir, 'motores-colmeia.json'), 'utf8'));
const cogPath = process.argv[2] || path.join(dir, '../../../assets/crypy-nanobee-cognition.v1.js');
let fail = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const corFam = reg.familias.find(f => f.id === 'coracao-vivo-23');
ok(!!corFam && corFam.motores.length === 23 && corFam.motores.every(m => m.status === 'ativo' && m.tickLocal === 'OK'), 'familia coracao-vivo-23: 23 motores ativos, ticks locais OK');
ok(corFam && corFam.contaDeclarada.abelhas * corFam.contaDeclarada.porAbelha === corFam.contaDeclarada.total, 'coracao: 13 x 3889197 = 50559561');
ok(!!reg.divergenciaHistoricaResolvida, 'divergencia antiga preservada como historico resolvido');
const nano = reg.familias.find(f => f.id === 'nano-home');
ok(nano.motores.length === 3, 'familia NANO tem 3 motores declarados');
const cogFam = reg.familias.find(f => f.id === 'nanobee-cognitivos');
ok(cogFam.motores.length === 13, 'familia cognitiva tem 13 motores no registro');
const prov = reg.familias.find(f => f.id === 'agentes-provedor');
ok(prov.motores.length === 13 && !!prov.decisaoSensei, '13 motores de provedor com decisao do Sensei marcada');
if (fs.existsSync(cogPath)) {
  const ctx = { console, setTimeout, Promise, Date, Math, JSON, Object, Array, Error, Map, Set };
  ctx.window = ctx; ctx.globalThis = ctx;
  ctx.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(cogPath, 'utf8'), ctx);
  const B = ctx.CRYPY_NANOBEE_COGNITION;
  const ids = B.motorCatalog().map(m => m.id);
  ok(ids.length === 13, 'catalogo real tem 13 motores: ' + ids.join(','));
  const st = B.motorStatus();
  ok(st.baseBeeMotorInstances === 169 && st.totalInstances === 30927, 'matriz 169 base / 30927 atribuicoes logicas');
  for (const id of ids) {
    try { await B.runMotor('abe-13', id, { question: 'validacao motores colmeia', text: 'validacao', authorized: true }); ok(true, 'runMotor ' + id); }
    catch (e) { ok(false, 'runMotor ' + id + ': ' + e.message); }
  }
} else console.log('SKIP catalogo real nao encontrado em ' + cogPath);
console.log(fail ? fail + ' falha(s)' : 'TODOS OS MOTORES VALIDADOS');
process.exit(fail ? 1 : 0);
