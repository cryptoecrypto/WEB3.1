"""Remove baked/fabricated market figures from the Esquadrão Pages artifact."""
import html
import re
import sys
from pathlib import Path

FRAME='l("section",{id:"graficos-sincronizados",className:"mx-auto max-w-7xl px-4 sm:px-6 pb-12",children:l("iframe",{id:"crypy-market-frame",title:"Cotações reais da Binance Spot",src:"/web3.1/CRYPY-NEWS/crypy-news-market-live.html",style:{border:0,width:"100%",height:"min(1050px,90vh)",minHeight:"660px",background:"#071016"}})})'
STATE='''const [spotBanner,setSpotBanner]=J.useState(null);J.useEffect(()=>{
 const receive=event=>{
  const frame=document.getElementById("crypy-market-frame");
  if(!frame||event.origin!==location.origin||event.source!==frame.contentWindow||
     event.data?.type!=="crypy-market-snapshot-v1")return;
  const clean={};
  for(const symbol of ["BTCUSDT","ETHUSDT","USDTBRL"]){
   const row=event.data.quotes?.[symbol];
   if(row&&Number.isFinite(row.price)&&row.price>0&&Number.isFinite(row.change)&&Number.isFinite(row.at)&&
      row.at>=Date.now()-95000&&row.at<=Date.now()+30000)clean[symbol]=row;
  }
  setSpotBanner(clean);
 };
 addEventListener("message",receive);
 return()=>removeEventListener("message",receive);
},[]);'''
MODELS='''O5=[
 {id:"BTC",name:"Bitcoin",pair:"BTCUSDT",unit:"USDT",color:"#FF9F1A",decimals:2},
 {id:"ETH",name:"Ethereum",pair:"ETHUSDT",unit:"USDT",color:"#B46CFF",decimals:2},
 {id:"USDT",name:"Tether",pair:"USDTBRL",unit:"BRL",color:"#2DD4BF",decimals:4}
].map(p=>{
 const v=spotBanner?.[p.pair],fresh=v&&S.getTime()-v.at<=95000;
 const f=new Intl.NumberFormat("pt-BR",{minimumFractionDigits:p.decimals,maximumFractionDigits:p.decimals});
 const time=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",dateStyle:"short",timeStyle:"medium"});
 return {...p,price:fresh?(p.unit==="BRL"?"R$ ":"")+f.format(v.price)+(p.unit==="USDT"?" USDT":""):"—",
 change:fresh?new Intl.NumberFormat("pt-BR",{signDisplay:"exceptZero",maximumFractionDigits:2}).format(v.change)+"% · 24h":
 spotBanner===null?"Consultando Binance…":"Cotação indisponível",at:fresh?time.format(v.at)+" · Brasília":""};
})'''
OLD_IMAGE='l("img",{src:f1,alt:"Fundo CRYPY MARKET NEWS — gráfico de mercado com velas coloridas",className:"absolute inset-0 h-full w-full object-cover","aria-hidden":"true"})'
NEW_ART='l("div",{"aria-hidden":"true",className:"absolute inset-0",style:{background:"radial-gradient(ellipse at 50% 12%,#087345 0%,#0a222a 40%,#080b19 80%)"}})'
CLOCK='children:["● ",l("span",{className:"tabular-nums text-[#00F58A]",children:IA})," · BRASÍLIA AO VIVO"]'
BRAND='children:"CRYPY MARKET NEWS · BINANCE SPOT"'
SNAPSHOT='<div class="crypy-preco-fixo-bar" id="crypy-precos-reais">'
SNAPSHOT_INNER='<div class="crypy-preco-fixo-bar" id="m4-crypy-precos-reais">'

def once(text,a,b):
    if text.count(a)!=1:
        raise SystemExit(f"Âncora do Esquadrão mudou ({text.count(a)}): {a[:100]}")
    return text.replace(a,b,1)

def section(source):
    start=source.index('l("section",{id:"graficos-sincronizados",')
    end=source.index(',l("section",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-6",ref:l5',start)
    return source[:start]+FRAME+source[end:]

def remove_script(source,ident):
    opener='<script id="'+ident+'">'
    if opener not in source:
        return source
    start=source.index(opener)
    end=source.index('</script>',start)+len('</script>')
    return source[:start]+source[end:]

def reset_snapshot(source,anchor):
    if anchor not in source:return source
    i=source.index(anchor); j=source.index('<div style="margin-top:8px;font-size:14px;line-height:1.8">',i)
    k=source.index('</div>',source.index('Snapshot real pesquisado',j))+len('</div>')
    return source[:j]+('<p>As cotações atuais estão no <a href="/web3.1/CRYPY-NEWS/crypy-news-market-live.html">CRYPY Market News</a>. O relógio não é a hora da cotação.</p>')+source[k:]

def patch_page(source):
    a=source.index(',O5=[')
    b=source.index(',kc=[',a)
    source=source[:a]+','+MODELS+source[b:]
    source=once(source,'[o,Xn,N]);let La=', '[o,Xn,N]);'+STATE+'let La=')
    source=once(source,OLD_IMAGE,NEW_ART)
    source=once(source,'l("div",{"aria-hidden":"true",className:"min-h-[110px] sm:min-h-[150px]"})','l("h2",{className:"text-center font-display text-xl font-black text-white sm:text-3xl",children:"Cotações de mercado"})')
    a=source.index('id:"crypto-bubbles"')
    b=source.index('id:"graficos-sincronizados"',a)
    chunk=source[a:b]
    chunk=once(chunk,CLOCK,BRAND)
    chunk=once(chunk,'children:p.price}', 'style:{overflowWrap:"anywhere"},"data-market-banner-pair":p.pair,children:p.price}')
    chunk=once(chunk,'children:p.change}),','children:p.change}),p.at&&l("small",{className:"block text-[10px] text-white/80",children:p.at}),')
    chunk=chunk.replace('mt-6 grid grid-cols-3 gap-2 sm:gap-5','mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5')
    source=source[:a]+chunk+source[b:]
    source=section(source)
    source=remove_script(source,'crypy-preco-real')
    # Remove the DOM text replacer (which simulated updating prices); keep clock tick code.
    tag='<script id="crypy-precos-reais-sync">'
    if tag in source:
        a=source.index(tag)+len(tag)
        b=source.index('  function tick(){',a)
        source=source[:a]+'\n(function(){\n'+source[b:]
    source=reset_snapshot(source,SNAPSHOT)
    return source

def prepare(file):
    raw=file.read_bytes().decode("utf-8")
    source=raw.replace("\r\n","\n")
    # The registry embeds a legacy Esquadrão export. Decode only entries with the matching banner.
    spans=[]
    for m in re.finditer(r'<template id="[^"]+">(.*?)</template>',source,re.S):
        body=m[1]
        if 'Fundo CRYPY MARKET NEWS — gráfico de mercado com velas coloridas' in body:
            decoded=html.unescape(body)
            spans.append((m.start(1),m.end(1),html.escape(patch_page(decoded),quote=True)))
        elif 'm4-crypy-precos-reais' in body:
            decoded=html.unescape(body)
            spans.append((m.start(1),m.end(1),html.escape(reset_snapshot(decoded,SNAPSHOT_INNER),quote=True)))
    if not spans:raise SystemExit("Versões internas do Esquadrão não encontradas.")
    for a,b,body in reversed(spans):source=source[:a]+body+source[b:]
    source=patch_page(source)
    if any(marker in source for marker in ("base:75038.16","USDTUSDT","children:k5.map","src:f1,alt:","id=\"crypy-preco-real\"")):
        raise SystemExit("Fonte de preço antiga ainda aparece no Esquadrão.")
    file.write_bytes(source.encode("utf-8"))
    print("Esquadrão: arte sem preços e cartões vinculados ao Market Live.")

def prepare_portal(file):
    source=file.read_text()
    old='J("section",{className:"grid sm:grid-cols-3 gap-3 mt-4","aria-label":"Principais moedas"'
    a=source.index(old)
    b=source.index(',J(on,{})',a)
    # The canonical market iframe already has the same live cards. Do not request a second feed.
    source=source[:a]+source[b+1:]
    backdrop='J("img",{src:nt,alt:"Estúdio PORTAL CRYPY NEWS com bancada verde e telas",className:"absolute inset-0 w-full h-full object-cover"})'
    if source.count(backdrop)!=2:
        raise SystemExit("O fundo editorial do portal mudou.")
    source=source.replace(backdrop,'J("div",{"aria-hidden":"true",className:"absolute inset-0",style:{background:"radial-gradient(ellipse at 72% 25%,#087345 0%,#09251e 35%,#061219 73%)"}})')
    source=once(source,'Atualização contínua • Brasília • Conteúdo educacional','Mercado: Binance Spot • horários da fonte no painel')
    source=once(source,'alt:"Estúdio PORTAL CRYPY NEWS",className:"w-full h-[220px] md:h-[300px] object-cover"',
                'alt:"Arquivo editorial do Estúdio CRYPY NEWS, 25/10/2026. Os números da imagem não são atuais.",className:"w-full h-[220px] md:h-[300px] object-cover"')
    source=once(source,'children:"O estúdio onde tudo acontece"','children:"Arquivo do estúdio · 25/10/2026"')
    source=once(source,'children:"A bancada, o cristal verde e a colmeia por trás do portal."',
                'children:"Imagem de arquivo. Os preços impressos não são cotações atuais."')
    file.write_text(source)
    print("Portal: painel canônico no lugar das cotações fixas do cabeçalho.")

def prepare_editorial(file):
    script = file.with_name("crypy-noticia-baby.js")
    if not script.is_file():
        raise SystemExit("O leitor de notícias do BABY não está no pacote público.")
    source = file.read_bytes()
    marker = b'<script defer src="/web3.1/CRYPY-NEWS/crypy-noticia-baby.js?v=baby-editorial-v1"></script>'
    if marker in source:
        return
    for anchor in (b'id:"noticia-do-dia"', b'id:"principais-noticias"'):
        if anchor not in source:
            raise SystemExit("O quadro editorial do CRYPY NEWS mudou; a integração precisa ser revisada.")
    result, count = re.subn(rb"</head\s*>", lambda match: marker + match.group(), source, count=1, flags=re.I)
    if count != 1:
        raise SystemExit("Não encontrei o cabeçalho do CRYPY NEWS.")
    file.write_bytes(result)


if __name__=="__main__":
    prepare(Path(sys.argv[1]))
    if len(sys.argv)>2:
        portal = Path(sys.argv[2])
        prepare_portal(portal)
        prepare_editorial(portal.with_name("CRYPY NEWS MARKET LIVE.html"))
