from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
import io,json,re,numpy as np,subprocess,os,csv,concurrent.futures
catalog=json.loads(Path('catalogo-arvore-da-vida.json').read_text())['items']
bysha={x['gitBlobSha']:x for x in reversed(catalog)}
byname={x['file']:x for x in catalog}
seeds={
 'ALICE':['8a893a49-0f23-4d1b-b159-319dbd53f844.webp','alice-nft.jpeg','meme-alice.jpeg'],
 'BABY':['934307300_2208753436454219_9073100260000850186_n.webp','baby avatar.jpeg','baby2.png','baby3.png','baby4.png','baby13jpeg.webp'],
 'NEXUS':['NEXUS.webp','nexus.jpeg','nexus-nft.jpeg','meme-nexus.jpeg'],
 'MINI':['mini.jpeg','mini-nft.jpeg','meme-mini.jpeg'],
 'CHAT':['chat.jpeg','chat-nft.jpeg','meme-chat.jpeg'],
 'DOLA':['1b26942d-2bd9-46d6-a3df-91a334f3bbd3.webp','dola-nft.jpeg','meme-dola.jpeg'],
 'LEGION BEE':['legion bee.jpeg'],
 'BTC':['avatarbtc.jpeg','BTC.webp'],
 'ETH':['avatareth.jpeg','ETH.webp'],
 'BNB':['avatarbnb.jpeg','BNB.webp','BNB EVOLUTION.webp'],
 'ICP':['avataricp.jpeg','ICP.webp'],
 'SHIBA INU':['avatarshiba-inu.jpeg'],
 'USDT':['avatarusdt.jpeg'],
 'CRYPY COIN':['avatarcrypy-coin.webp','CRYPY COIN.jpg','CRYPY COIN.webp','CCG.jpg']
}
refs={byname[name]['gitBlobSha']:(label,name) for label,names in seeds.items() for name in names if name in byname}
N=32
k=np.arange(N)
D=np.cos((np.pi/N)*np.arange(8)[:,None]*(k+.5))
D[0]*=2**-.5
def open_image(p):
 with Image.open(p) as im:
  frame=ImageOps.exif_transpose(im)
  return frame.convert('RGBA')
def rgb_for_view(rgba):
 base=Image.new('RGBA',rgba.size,(127,127,127,255));base.alpha_composite(rgba)
 return base.convert('RGB')
def matrix(im):
 return np.array(im.resize((N,N),Image.Resampling.LANCZOS),dtype=np.float32)/255
def features(a):
 gray=a@np.array([.299,.587,.114])
 z=(D@gray@D.T).reshape(-1)[1:]
 return z>np.median(z)
def metadata(im,a):
 thumb=im.copy();thumb.thumbnail((128,128))
 q=thumb.quantize(colors=6,method=Image.Quantize.MEDIANCUT)
 pal=q.getpalette();counts=sorted(q.getcolors(),reverse=True)
 colors=['#%02x%02x%02x'%tuple(pal[3*i:3*i+3]) for n,i in counts[:4] if n>=.045*thumb.width*thumb.height]
 return {'largura':im.width,'altura':im.height,'orientacao':'quadrada' if im.width==im.height else 'horizontal' if im.width>im.height else 'vertical','paleta':colors}
ocr_tokens=['LEGION BEE','CRYPY COIN','SHIBA INU','ALICE','DOLA','NEXUS','BABY','ETH','BTC','BNB','ICP','USDT']
def ocr(im):
 im=ImageOps.grayscale(im); im.thumbnail((1250,1250))
 buf=io.BytesIO(); im.save(buf,format='PNG')
 try:
  r=subprocess.run(['tesseract','stdin','stdout','-l','eng','--psm','11','tsv'],input=buf.getvalue(),capture_output=True,timeout=9,env={**os.environ,'OMP_THREAD_LIMIT':'1'})
  table=csv.DictReader(io.StringIO(r.stdout.decode('utf-8','replace')),delimiter='\t')
  lines={}
  for row in table:
   w=re.sub(r'[^A-Z0-9-]','', (row.get('text') or '').upper())
   if not w or float(row.get('conf') or '-1')<85:continue
   lines.setdefault(tuple(row.get(k) for k in ('block_num','par_num','line_num')),[]).append(w)
  texts=[' '.join(x) for x in lines.values()]
  return [k for k in ocr_tokens if any(re.search(r'(?<![A-Z0-9])'+re.escape(k)+r'(?![A-Z0-9])',t) for t in texts)]
 except (OSError,ValueError,subprocess.TimeoutExpired):return []
def examine(sha):
 im=rgb_for_view(open_image(Path('pixels')/sha))
 a=matrix(im); h=features(a)
 return sha,metadata(im,a),a,h
def ocr_file(sha):
 return sha,ocr(rgb_for_view(open_image(Path('pixels')/sha)))
def contact(c,output):
 if not c:return
 w=150; h=154
 sheet=Image.new('RGB',(w*8,h*((len(c)+7)//8)),(21,26,29)); draw=ImageDraw.Draw(sheet)
 for i,(sha,label) in enumerate(c):
  x=w*(i%8);y=h*(i//8)
  im=rgb_for_view(open_image(Path('pixels')/sha)); im.thumbnail((144,120))
  sheet.paste(im,(x+(w-im.width)//2,y))
  draw.text((x+4,y+122),bysha[sha]['id'][-4:]+' '+label[:17],fill='white')
  draw.text((x+4,y+137),bysha[sha]['file'][:22],fill='#b7ffe0')
 sheet.save(output)
def matches(samples):
 R=[(sha,a,h,*refs[sha]) for sha,n,a,h in samples if sha in refs]
 approved=json.loads(Path("review.json").read_text()) if Path("review.json").exists() else {};out={}; candidates=[]
 for sha,n,a,h in samples:
  if sha in refs:
   label,reference=refs[sha];out[sha]=dict(rotulo=label,referencia=reference,metodo='referencia-nomeada')
   continue
  M=[]
  for r,b,g,label,ref in R:
   d=int(np.count_nonzero(h!=g))
   e=float(np.mean(np.abs(a-b)))
   if d<=12 and e<=.103:
    M.append((d/63+e,d,e,r,label,ref))
  M.sort()
  if not M:continue
  best=M[0]
  candidates.append((sha,best[4],best[3],best[1],round(best[2],4)))
  if approved.get(bysha[sha]['id'])==bysha[best[3]]['id']:
   out[sha]=dict(rotulo=best[4],referencia=best[5],metodo='composicao-correspondente',distanciaVisual=best[1])
 return out,candidates
if __name__=='__main__':
 import sys
 seen=[s for s in bysha if (Path('pixels')/s).exists()]
 if '--seeds' in sys.argv:contact([(s,label) for s,(label,name) in refs.items() if s in seen],'referencias.jpg');raise SystemExit
 samples=[examine(s) for s in seen]
 detected,candidates=matches(samples)
 Path('candidates.json').write_text(json.dumps(candidates,ensure_ascii=False,indent=2))
 for i in range(0,len(candidates),24):
  contact([z for s,label,r,d,e in candidates[i:i+24] for z in [(s,f'{label} ({d})'),(r,'REFERÊNCIA')]],f'pares-{i//24}.jpg')
 if '--draft' in sys.argv: print(len(seen),len(detected),len(candidates));raise SystemExit
 if len(seen)!=len(bysha):raise SystemExit(f'cobertura incompleta {len(seen)}/{len(bysha)}')
 # Os pares acima indicam a mesma composição, não reconhecimento facial ou do personagem em outra pose.
 if '--ocr-cache' in sys.argv:
  L=json.loads(Path('ocr-progress.json').read_text())
  if set(L)!=set(seen): raise SystemExit('OCR ainda incompleto')
 elif '--ocr' in sys.argv:
  with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:L=dict(ex.map(ocr_file,seen))
 else:L={}
 profiles={sha:{**n,**({'correspondencia':detected[sha]} if sha in detected else {}),**({'textoDetectado':L[sha]} if L.get(sha) else {})} for sha,n,_,_ in samples}
 summary={'arquivosCatalogados':len(catalog),'imagensAnalisadas':len(profiles),'referenciasNomeadas':len(refs),'composicoesCorrespondentes':len(detected)-len(refs),'comTextoDetectado':sum(bool(z) for z in L.values())}
 data={'versao':1,'fonte':'Árvore da Vida; bytes confirmados por Git blob SHA','metodo':'Pixels EXIF-normalizados, dimensões e quantização RGB; seleção de candidatos pHash + diferença média RGB e revisão visual dos pares, com referências nomeadas no álbum. OCR opcional de rótulos visíveis; não atribui identidade. Sem reconhecimento facial.','resumo':summary,'porBlob':profiles}
 Path('reconhecimento-visual.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n');print(summary)
