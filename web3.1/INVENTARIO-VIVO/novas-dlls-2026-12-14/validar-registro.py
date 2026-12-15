#!/usr/bin/env python3
"""Valida somas e conta do registro de novas DLLs 2026-12-14."""
import json,sys,os
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),"registro-novas-dlls-2026-12-14.json")
r=json.load(open(p)); n=r["novos"]; a=r["alterados"]; c=r["conta"]; erros=[]
def chk(cond,msg):
 if not cond: erros.append(msg)
chk(len(n)==174,f"novos={len(n)} !=174"); chk(len(a)==23,f"alterados={len(a)} !=23")
chk(sum(1 for x in n if x["estado"]=="ligado-estrutural")==171,"ligados !=171")
chk(sum(1 for x in n if x["estado"]=="aguardando-decisao-sensei")==3,"aguardando !=3")
chk(all(x["caminho"].endswith("App.tsx") for x in n if x["estado"]!="ligado-estrutural"),"aguardando nao-App.tsx")
chk(sum(1 for x in n if x["dllNomeada"])==17,"dll novas !=17")
chk(not any(x["quarentena"] or x["binarioNativo"] for x in n),"quarentena/binario novo")
chk(len({(x["repositorio"],x["caminho"]) for x in n})==174,"caminhos duplicados")
d=c["depois"]
chk(d["itemAItem"]==4449+174==4623,"itemAItem")
chk(d["total"]==d["itemAItem"]+270231+50559561==50834415,"total")
chk(d["ligadas"]==50827563+171==50827734,"ligadas")
chk(d["faltam"]==d["total"]-d["ligadas"]==6681,"faltam")
chk(d["dllNomeadas"]=="6751/6751","dllNomeadas"); chk(d["operacionalVivoProvado"]==0,"operacional")
if erros: print("FALHOU:",erros); sys.exit(1)
print("OK: 174 novos (171 ligados + 3 aguardando), 17 DLLs, 23 alterados, total 50834415, ligadas 50827734, faltam 6681")
