from profiles import *
import time
pool=concurrent.futures.ThreadPoolExecutor(max_workers=5)
pending={}; results={}
while True:
 for sha in list(bysha):
  if sha not in pending and sha not in results and (Path('pixels')/sha).exists():pending[sha]=pool.submit(ocr_file,sha)
 for sha,f in list(pending.items()):
  if f.done():
   try: results[sha]=f.result()[1]
   except Exception:results[sha]=[]
   del pending[sha]
 print(len(results),len(pending),flush=True)
 Path('ocr-progress.json').write_text(json.dumps(results))
 if len(results)==len(bysha):break
 if Path('missing.json').exists() and not pending and len(results)==len(list(Path('pixels').iterdir())):break
 time.sleep(5)
pool.shutdown()
