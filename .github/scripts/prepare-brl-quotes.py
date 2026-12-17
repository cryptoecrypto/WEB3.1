"""Correct legacy BRL panels on the existing Pages publication, not source HTML."""
import hashlib
import re
from html import escape
from pathlib import Path
import sys

FILES=(
 "index.html",
 "GRUPO-CONFIG.html",
 "web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO2-G.html",
 "web3.1/BEE-GRUPOS/GRUPO2.html",
 "web3.1/CRYPY-13-CHATBOOTS/BEE-GRUPOS/GRUPO2.html",
)
OP='''function op(){
 const [rows,setRows]=ct.useState(null),[msg,setMsg]=ct.useState(""),[now,setNow]=ct.useState(Date.now);
 ct.useEffect(()=>{
  let active=true,timer,ctrl,blocked=0;
  const list=["BTCBRL","ETHBRL","USDTBRL","BNBBRL","SHIBBRL"];
  async function load(){
   if(!active)return;
   if(document.hidden||Date.now()<blocked){timer=setTimeout(load,30000);return;}
   ctrl=new AbortController();
   const deadline=setTimeout(()=>ctrl.abort(),18000);
   try{
    const u=new URL("https://data-api.binance.vision/api/v3/ticker/24hr");
    u.searchParams.set("symbols",JSON.stringify(list));u.searchParams.set("type","MINI");
    const r=await fetch(u,{cache:"no-store",signal:ctrl.signal,credentials:"omit"});
    if(r.status===429||r.status===418){
     const h=r.headers.get("Retry-After"),v=h===null?NaN:Number(h);
     const after=Number.isFinite(v)?v*1000:Date.parse(h)-Date.now();
     blocked=Date.now()+Math.max(120000,Number.isFinite(after)?after:0);
     throw new Error("rate-limit");
    }
    if(!r.ok)throw new Error("indisponivel");
    const v=await r.json();
    if(!Array.isArray(v))throw new Error("indisponivel");
    const at=Date.now();
    const valid=v.filter(x=>list.includes(x?.symbol)&&Number.isFinite(Number(x.lastPrice))&&Number(x.lastPrice)>0&&
      Number.isSafeInteger(x.closeTime)&&x.closeTime>=at-120000&&x.closeTime<=at+30000);
    if(active){setRows(Object.fromEntries(valid.map(x=>[x.symbol,x])));setNow(at);setMsg(valid.length?"":"Cotação indisponível.");}
   }catch(e){
    if(active){setRows({});setMsg(e.message==="rate-limit"?"Limite da Binance. Atualização em pausa.":"Cotação indisponível.");}
   }finally{
    clearTimeout(deadline);
    if(active)timer=setTimeout(load,Math.max(30000,blocked-Date.now()));
   }
  }
  load();
  const clock=setInterval(()=>setNow(Date.now()),1000);
  return()=>{active=false;clearTimeout(timer);clearInterval(clock);ctrl?.abort();};
 },[]);
 const fmt=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:8});
 const clock=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",dateStyle:"short",timeStyle:"medium"});
 const fresh=Object.values(rows??{}).some(x=>x.closeTime>=now-120000);
 return a("div",{className:"grid gap-3","data-brl-live-panel":"1",children:[
  S("p",{role:"status",children:msg||(rows===null?"Consultando Binance Spot…":fresh?"Binance Spot · cotações em reais · horário de Brasília":"Cotação indisponível.")}),
  ...["BTC","ETH","USDT","BNB","ICP","SHIB"].map(t=>{
   const x=rows?.[t+"BRL"],current=x&&x.closeTime>=now-120000;
   return a("div",{className:"panel p-4 flex flex-wrap items-center justify-between gap-3",children:[
    S("strong",{children:t+"/BRL"}),
    S("span",{"data-brl-symbol":t,children:t==="ICP"?"Par ICP/BRL indisponível":
      rows===null?"Consultando…":current?fmt.format(Number(x.lastPrice))+" · "+clock.format(x.closeTime):"Cotação indisponível"})
   ]},t);
  }),
  S("a",{href:"/web3.1/CRYPY-NEWS/crypy-news-market-live.html",children:"Abrir o painel de mercado da Colmeia"})
 ]});
}'''

def patch(s):
    encoded='s:&quot;BTC&quot;,n:&quot;Bitcoin&quot;,p:&quot;R$ 512.480,00' in s
    def esc(q):
        return escape(q,quote=True).replace('&#x27;','&#39;') if encoded else q
    def one(text,a,b):
        if text.count(a)!=1:
            raise ValueError("Âncora do painel BRL mudou: "+a[:80])
        return text.replace(a,b,1)
    start='LU=['+esc('{s:"BTC",n:"Bitcoin",p:"R$ 512.480,00"')
    a=s.index(start)
    b=s.index('],Vp=',a)+2
    if s.count(start)!=1:
        raise ValueError("Painel BRL duplicado")
    s=s[:a]+s[b:]
    a=s.index('function op(){return S('+esc('"div"')+',')
    b=s.index('function GS(){',a)
    # Keep one-line syntax for inline and escaped script containers.
    s=s[:a]+esc(" ".join(x.strip() for x in OP.splitlines()))+s[b:]
    a=s.index('children:LU.map((k)'+esc('=>a("div"')+',')
    end=esc(']},k.s))')
    b=s.index(end,a)+len(end)
    if '88%' not in s[a:b]:raise ValueError("Renderizador legado mudou")
    s=s[:a]+'children:S(op,{})'+s[b:]
    for old,new in (
        ('INDEX 02 — PREÇOS REAIS','INDEX 02 — COTAÇÕES EM BRL'),
        ('PREÇOS REAIS ','COTAÇÕES EM BRL '),
        ('Leitura A — Força','Leitura A — Cotações em BRL'),
        ('children:"REAIS"','children:"EM BRL"'),
        ('com preços reais Binance.','com cotação Binance Spot em BRL quando disponível.')
    ):
        s=s.replace(esc(old),esc(new))
    if 'LU.map' in s or 'R$ 512.480,00' in s or s.count('data-brl-live-panel')!=1:
        raise ValueError("Ainda há cotação BRL fixa")
    return s

def run(root,verify=False):
    for route in FILES:
        file=root/route
        source=file.read_bytes().decode('utf-8')
        if verify:
            # HOME splits its signed-in modules during the Pages build.
            if route == 'index.html' and 'id="crypy-home-bundles"' in source:
                loader = re.search(r'<script type="module" id="crypy-home-bundles">([\s\S]*?)</script>', source)
                names = re.findall(r'\./assets/(crypy-home-root(?:-beev13)?-([a-f0-9]{16})\.js)', loader[1] if loader else '')
                if len(names) != 2 or not names[0][0].startswith('crypy-home-root-') or not names[1][0].startswith('crypy-home-root-beev13-'):
                    raise ValueError('Módulos da HOME não encontrados no carregador de entrada.')
                if names[0][0].startswith('crypy-home-root-beev13-'):
                    raise ValueError('Módulo principal da HOME não encontrado.')
                for name, digest in names:
                    raw = (root / 'assets' / name).read_bytes()
                    if hashlib.sha256(raw).hexdigest()[:16] != digest:
                        raise ValueError('Módulo da HOME não corresponde à versão publicada: ' + name)
                    source += raw.decode('utf-8')
            if 'data-brl-live-panel' not in source or 'R$ 512.480,00' in source:
                raise ValueError("Página BRL não corrigida: "+route)
        else:
            file.write_bytes(patch(source).encode('utf-8'))
        print(route)

if __name__=='__main__':
    run(Path(sys.argv[1]),verify='--verify' in sys.argv)
