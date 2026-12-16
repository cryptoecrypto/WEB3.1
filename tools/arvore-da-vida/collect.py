import json, subprocess, concurrent.futures, hashlib, pathlib, urllib.parse, time
p=pathlib.Path('pixels'); records=json.loads(pathlib.Path('catalogo-arvore-da-vida.json').read_text())['items']
U={a['gitBlobSha']:a for a in reversed(records)}
bases=['https://www.cryptoecrypto.com.br/web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA/','https://raw.githubusercontent.com/cryptoecrypto/WEB3.1/306105c495486bacae352e1962ec420e9b0730ba/web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA/']
def get(pair):
 sha,r=pair; dest=p/sha
 if dest.is_file():return None
 for base in bases:
  z=subprocess.run(['curl','-fLsS','--max-time','16',base+urllib.parse.quote(r['file'],safe='')],capture_output=True)
  if z.returncode==0 and hashlib.sha1(f'blob {len(z.stdout)}\0'.encode()+z.stdout).hexdigest()==sha:
   dest.write_bytes(z.stdout);return None
 return [r['id'],r['file'],z.stderr.decode(errors='replace')[:120]]
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=9) as ex:
  failed=[]
  for i,r in enumerate(ex.map(get,U.items()),1):
   if r:failed.append(r)
   if i%50==0: print(i,'/',len(U),'pending',len(failed),flush=True)
 pathlib.Path('missing.json').write_text(json.dumps(failed,ensure_ascii=False));print(len(U),len(failed),flush=True)
