#!/usr/bin/env python3
"""Validador somente leitura das pontes A-G. Uso:
  python3 verificar-ativacao.py [dir INVENTARIO-VIVO]   (padrao: pasta pai de ativacao/)
Recomputa a classificacao a partir do registro vivo e confere item a item:
ponteiro repo/caminho/blob, papel, ponte, nivel; nenhum item de decisao (2),
ponte futura (3) ou quarentena (4) pode entrar como ligado. Falha => exit 1
e o item deve ser rebaixado com motivo. Nao prova execucao operacional."""
import json, glob, os, sys, collections

BASE = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AT = os.path.join(BASE, 'ativacao') if os.path.basename(BASE) != 'ativacao' else BASE
if not os.path.isdir(AT):
    AT = os.path.dirname(os.path.abspath(__file__))

def categoria(it):
    if it['estadoConexao'] == 'conectado': return 0
    p, e = it['papelReal'], it['extensao']
    if p == 'quarentena': return 4
    if p == 'desconhecido': return 2 if e in ('.gz', '.zip') else 3
    if p == 'script' and e == '.tsx': return 2
    if p == 'script' and e in ('.bat', '.cmd', '.ps1'): return 3
    return 1

def ponte(it):
    return {'pagina': 'C', 'script': 'D'}.get(it['papelReal'], 'B')

items = []
for f in sorted(glob.glob(os.path.join(BASE, 'registro-ativos-dlls-itens-*.json'))):
    items += json.load(open(f))['itens']
idx = json.load(open(os.path.join(BASE, 'registro-ativos-dlls.json')))
manifest = json.load(open(os.path.join(AT, 'ativacao-manifest.json')))

falhas = []
cats = collections.Counter(categoria(i) for i in items)
esperado = {0: 32, 1: 4142, 2: 80, 3: 100, 4: 89}
if dict(cats) != esperado:
    falhas.append(f'categorias divergem: {dict(cats)} != {esperado}')

registro = {(i['repositorio'], i['caminho']): i for i in items}
ligados = []
for parte in manifest['partes']['ativacaoItens']:
    doc = json.load(open(os.path.join(AT, os.path.basename(parte['arquivo']))))
    if doc['quantidade'] != parte['quantidade'] or len(doc['itens']) != parte['quantidade']:
        falhas.append(f"quantidade diverge em {parte['arquivo']}")
    ligados += doc['itens']

vistos = set()
for e in ligados:
    k = (e['repositorio'], e['caminho'])
    if k in vistos: falhas.append(f'duplicado {k}')
    vistos.add(k)
    it = registro.get(k)
    if it is None:
        falhas.append(f'ponteiro nao resolve no registro: {k}'); continue
    if categoria(it) != 1:
        falhas.append(f'item fora do lote ativavel entrou como ligado: {k} cat={categoria(it)}')
    if e['gitBlobSha'] != it['gitBlobSha'] or e['ponteiro']['gitBlobSha'] != it['gitBlobSha']:
        falhas.append(f'blob diverge: {k}')
    if e['papelReal'] != it['papelReal'] or e['ponte'] != ponte(it):
        falhas.append(f'papel/ponte diverge: {k}')
    if e['nivel'] != 'conectado-estrutural-validado':
        falhas.append(f'nivel invalido: {k}')

ativaveis = {k for k, i in registro.items() if categoria(i) == 1}
if vistos != ativaveis:
    falhas.append(f'cobertura: faltam {len(ativaveis - vistos)}, sobram {len(vistos - ativaveis)}')

# Familia (E) e home (F)
res = json.load(open(os.path.join(AT, 'nanoboots-resolver.json')))
cont = collections.Counter()
for a in res['arquivosTemplate']: cont[a['categoria']] += a['copiasInferidasNaFamilia']
if dict(cont) != {1: 257049, 2: 6591, 3: 6591}:
    falhas.append(f'familia diverge: {dict(cont)}')
home = json.load(open(os.path.join(AT, 'home-nanoboots.json')))
if home['abelhas'] * home['nanobootsPorAbelhaDeclarado'] != home['totalDeclarado'] != 3889197:
    falhas.append('home diverge')

total_ligado = 32 + len(ligados) + 257049 + 3889197
faltam = 4163871 - total_ligado
if faltam != 13451 or manifest['faltam']['total'] != faltam:
    falhas.append(f'aritmetica nao fecha: ligado={total_ligado} faltam={faltam}')

rel = {'resultado': 'OK' if not falhas else 'FALHA', 'falhas': falhas[:50],
       'itensRegistro': len(items), 'categorias': {str(k): v for k, v in sorted(cats.items())},
       'ligadosEstruturalItemAItem': 32 + len(ligados), 'novosPonteA': len(ligados),
       'porPonte': dict(collections.Counter(e['ponte'] for e in ligados)),
       'familiaInferido': 257049, 'homeDeclarado': 3889197,
       'totalLigadoEstruturalDeclarado': total_ligado, 'faltam': faltam,
       'validadoOperacionalComprovado': 0,
       'nota': 'estrutural validado != operacional; conteudo/execucao/navegador = proxima validacao, '
               'item que falhar la e rebaixado com motivo'}
print(json.dumps(rel, ensure_ascii=False, indent=1))
sys.exit(0 if not falhas else 1)
