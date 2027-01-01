"""Repair confirmed legacy public menu URLs in built Pages HTML; no private-route promotion."""
from pathlib import Path
from urllib.parse import quote
from html import escape
import sys

ROOT = Path(sys.argv[1])
C = "web3.1/"
ESQ = C+"ESQUADRÃO-DAS-CORES/hq-collection/esquadrao-das-cores.html"
ART = C+"ART-FIGURE-MARKETPLACE/ESQUADRÃO.html"
targets = {
 "infinyt": C+"CRYPY-INFINYT/INFINIT.html",
 "nft": C+"NFT-COLLECTION/nft-hub.html",
 "cores": ESQ,
 "academy": C+"CRYPY-ACADEMY/academia.html",
 "bio": C+"BIOGRAFIA/BIOGRAFIA.html",
 "museu": C+"MUSEU-DIGITAL/museu-digital-live.html",
 "art": ART,
 "games": C+"CRYPY-GAMES-ARCADE/crypy-games-desafios.html",
 "social": C+"SOCIAL/01-CRYPYKUT/SOCIAL-CRYPYKUT/CRYPYKUT.1-INICIO.html",
 "baby": C+"BABY-IA/baby-home.html",
 "coin": C+"CRYPY-COIN/Crypy-Coin.html",
 "whitepaper": C+"WHITEPAPER/WHITEPAPER.html",
 "contato": C+"CONTATO/CONTATO.html",
 "news": C+"CRYPY-NEWS/portal-crypy-news.html",
 "home": "home.html",
}
def url(path):
 return "/"+quote(path,safe="/")
def assert_target(path):
 f=ROOT/path
 if not f.is_file() or f.stat().st_size<100:
  raise SystemExit("Destino ausente/vazio: "+path)
 return url(path)
def repair(file,mapping):
 p=ROOT/file
 before=p.read_bytes()
 after=before
 for old,target in mapping.items():
  new=assert_target(target)
  # Replace only exact quoted URL strings, including serialized React HTML.
  pairs=[('"'+old+'"','"'+new+'"'),("'"+old+"'","'"+new+"'"),
         ("&quot;"+old+"&quot;","&quot;"+new+"&quot;"),
         ("&#39;"+old+"&#39;","&#39;"+new+"&#39;")]
  count=0
  for a,b in pairs:
   a,b=a.encode(),b.encode()
   count+=after.count(a);after=after.replace(a,b)
  if not count:raise SystemExit("Atalho confirmado não encontrado: "+file+" / "+old)
  print("FIX",file,old,new,count)
 p.write_bytes(after)
 if p.read_bytes()!=after:raise SystemExit("Falha de gravação "+file)
index2 = dict(zip(
 ("01-infinyt","02-nft-collection","03-esquadrao","04-academy","05-biografia","06-museu","07-marketplace","08-games","09-social","10-baby-ia","11-coin","12-whitepaper","13-contato"),
 ("infinyt","nft","cores","academy","bio","museu","art","games","social","baby","coin","whitepaper","contato")
))
repair("index2.html",{**{"./dev/"+k+"/principal/index.html":targets[v] for k,v in index2.items()},"./CRYPY-ART-FIGURE-ONIUM-COLECAO.html":ART})
art = dict(zip(
 ("01-infynyt","02-nft","03-esquadrao/principal","04-academy","05-biografia","06-museu","07-art-figure","08-games","09-crypykut","10-baby","11-coin","12-news","13-portal"),
 ("infinyt","nft","cores","academy","bio","museu","art","games","social","baby","coin","news","home")
))
repair(ART,{"./dev/"+k+"/index.html":targets[v] for k,v in art.items()})
repair("index5.html",{"./esquadrao-das-cores/esquadrao.html":ESQ})
aliases={
 C+"ART-FIGURE-MARKETPLACE/ART-FIGURE-INFINIT.html":ART,
 C+"CRYPY-BEE/BEE-CURSOR/GRUPO2 G.html":C+"CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO2-G.html",
 C+"CRYPY-BEE/BEE-CURSOR/GRUPO4 N.html":C+"CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO4-config.html",
 C+"ESQUADRÃO-DAS-CORES/13 SENTINELAS.html":ESQ,
 C+"ESQUADRÃO-DAS-CORES/TEAM SENTILENA.html":ESQ,
}
for source,dest in aliases.items():
 p=ROOT/source
 if p.read_bytes().strip():
  raise SystemExit("Alias não está vazio; não sobrescrever: "+source)
 target=escape(assert_target(dest),quote=True)
 p.write_text('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>COLMEIA WEB3.1 · Redirecionando</title><meta http-equiv="refresh" content="0;url='+target+'"><link rel="canonical" href="'+target+'"></head><body><p>Esta página foi conectada ao destino oficial. <a href="'+target+'">Abrir na Colmeia</a></p></body></html>',encoding="utf-8")
 print("ALIAS",source,dest)
