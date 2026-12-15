#!/usr/bin/env python3
"""Valida somas da classificacao. Somente leitura local."""
import json, os, collections
OUT=os.path.dirname(os.path.abspath(__file__))
d=json.load(open(OUT+"/classificacao.json")); m=json.load(open(OUT+"/ligaveis-manifesto.json"))
rows=d['itens']; c=d['contagens']; erros=[]
def chk(cond,msg):
    if not cond: erros.append(msg)
chk(len(rows)==100,"total !=100")
chk(sum(r['grupo']=='desconhecido' for r in rows)==83,"desconhecidos !=83")
chk(sum(r['grupo']=='script-windows' for r in rows)==17,"windows !=17")
chk(len({(r['repositorio'],r['caminho']) for r in rows})==100,"duplicado repo/caminho")
chk(not any(r['extensao'] in ('.gz','.zip') for r in rows),"compactado entrou")
lig=[r for r in rows if r['ligavelEstruturalAgora']]
chk(len(lig)==76,"ligaveis item !=76")
chk(len(m['itens'])==76,"manifesto !=76")
chk(all(r['ponteiro'] and r['ponteiro']['gitBlobSha']==r['gitBlobSha'] for r in lig),"ponteiro/blob divergente")
chk(not any(r['destino'].startswith('quarentena') for r in lig),"quarentena no manifesto")
chk(sum(r['destino']=='ponte-futura-sonda' for r in rows)==18,"sonda !=18")
chk(sum(r['destino']=='quarentena-proposta' for r in rows)==6,"quarentena proposta !=6")
chk(c['ligaveisTotalComLegion']==59+17+6591,"soma ligaveis")
chk(c['faltandoDepoisSePublicarManifesto']==13451-6667==6671+18+95,"soma faltando")
chk(d['legionFamilia']['gitBlobSha']=="2db487b6604db9e3ab944819e27ccee7224b8e40","blob legion")
chk(any(r['gitBlobSha']==d['legionFamilia']['gitBlobSha'] for r in rows),"legion item a item ausente")
print("destinos:",dict(collections.Counter(r['destino'] for r in rows)))
print("confiancas:",dict(collections.Counter(r['confianca'] for r in rows)))
print("contagens:",json.dumps(c,ensure_ascii=False))
if erros:
    print("FALHOU:",erros); raise SystemExit(1)
print("OK: 83+17 classificados, 76 ligaveis item a item + 6591 legion inferidas = 6667; faltando 13451 -> 6784 (6671 decisao + 18 sonda + 95 quarentena)")
