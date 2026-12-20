/* CRYPY NEWS vivo — fonte unica (Sensei, 2026-12-20).
   Manchetes: backend /api/crypy-news. Precos/graficos: CoinGecko publico.
   Quadro + widgets de graficos abaixo, layout celular sem sobreposicao,
   qualidade zero, cache honesto com horario. Nunca inventa numero. */
(function(){
"use strict";
if(window.__CRYPY_NEWS_LIVE__)return;window.__CRYPY_NEWS_LIVE__=true;
const API='https://baby-site-auth-production.up.railway.app';
const COINS=[
 {sym:'BTC',id:'bitcoin',name:'Bitcoin',ico:'₿',bg:'#f7931a'},
 {sym:'ETH',id:'ethereum',name:'Ethereum',ico:'Ξ',bg:'#627eea'},
 {sym:'USDT',id:'tether',name:'Tether',ico:'₮',bg:'#26a17b'},
 {sym:'BNB',id:'binancecoin',name:'BNB',ico:'◆',bg:'#f0b90b'},
 {sym:'ICP',id:'internet-computer',name:'Internet Computer',ico:'∞',bg:'#29abe2'},
 {sym:'SHIB',id:'shiba-inu',name:'Shiba Inu',ico:'🐕',bg:'#ffa409'}];
let cur='brl',data=null,at=0,coin='bitcoin',range=1,pts=[],chartAt=0;const cache={};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=(v,sym)=>v==null||!isFinite(v)?'—':(cur==='brl'?'R$ ':'US$ ')+Number(v).toLocaleString(cur==='brl'?'pt-BR':'en-US',{minimumFractionDigits:sym==='SHIB'?8:2,maximumFractionDigits:sym==='SHIB'?8:2});
const pct=v=>v==null||!isFinite(v)?'—':(v>=0?'▲ +':'▼ -')+Math.abs(v).toFixed(2).replace('.',',')+'%';
const style=document.createElement('style');style.textContent=`
.cnl{box-sizing:border-box;width:100%;max-width:760px;margin:12px auto;padding:14px;background:#050805;color:#eafff2;border:1.5px solid #2ee66b;border-radius:18px;font:400 14px/1.45 system-ui,sans-serif}
.cnl *{box-sizing:border-box}.cnl h2{margin:0;font-size:22px}.cnl .sub{color:#9db8a8;font-size:12px;margin:4px 0 10px;overflow-wrap:anywhere}
.cnl .tools{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.cnl button{min-height:44px;padding:7px 13px;border:1px solid #315942;border-radius:999px;background:#0b120d;color:#cfe8d8;font:inherit;font-weight:800;cursor:pointer}
.cnl button[aria-pressed="true"]{background:#2ee66b;color:#04140a}
.cnl .hero{border:1px solid #2ee66b;border-radius:16px;padding:14px;background:#07130b}
.cnl .big{font-size:clamp(30px,9vw,44px);font-weight:900;overflow-wrap:anywhere}
.cnl .rows{display:grid;gap:8px;margin-top:10px}
.cnl .row{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;text-align:left;border-radius:14px}
.cnl .ico{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:900}
.cnl .nm{font-weight:900;overflow-wrap:anywhere}.cnl .val{text-align:right;min-width:92px}.cnl .val b{display:block;overflow-wrap:anywhere}
.cnl .pos{color:#2ee66b}.cnl .neg{color:#ff5d5d}
.cnl .widgets{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:12px}
.cnl .widget{border:1px solid #1e3327;border-radius:14px;padding:10px;background:#070d09;min-width:0}
.cnl svg{display:block;width:100%;height:auto}
.cnl .chart{border:1px solid #2ee66b;border-radius:16px;padding:12px;background:#07130b;margin-top:12px}
.cnl .stats{display:flex;gap:12px;flex-wrap:wrap;color:#9db8a8;font-size:12px;margin-top:8px}.cnl .stats b{color:#fff}
.cnl .news{display:grid;gap:8px;margin-top:12px}.cnl .news article{border:1px solid #1e3327;border-radius:12px;padding:10px;background:#070d09}
.cnl .news a{color:#eafff2;text-decoration:none;font-weight:800}.cnl .meta{color:#9db8a8;font-size:11px}
@media(max-width:430px){.cnl{padding:10px;border-radius:14px}.cnl .row{grid-template-columns:42px minmax(0,1fr)}.cnl .val{grid-column:2;text-align:left;display:flex;gap:10px}}
`;document.head.appendChild(style);
const root=document.createElement('section');root.className='cnl';root.setAttribute('aria-label','CRYPY NEWS ao vivo');
root.innerHTML=`<h2>📰 CRYPY NEWS · AO VIVO</h2><p class="sub" data-note>Carregando fonte viva…</p>
<div class="tools"><button data-cur="brl" aria-pressed="true">R$ Real</button><button data-cur="usd" aria-pressed="false">US$ Dólar</button><button data-refresh>↻ Atualizar</button></div>
<div class="hero" data-hero>Carregando preços reais…</div><div class="rows" data-rows></div>
<div class="chart"><b data-chart-title>Gráfico</b> <span class="sub" data-read>Toque no gráfico.</span>
<div class="tools" data-coins></div><div class="tools" data-ranges><button data-range="1" aria-pressed="true">24h</button><button data-range="7" aria-pressed="false">7d</button><button data-range="30" aria-pressed="false">30d</button></div>
<svg data-svg viewBox="0 0 640 260" role="img" aria-label="Gráfico interativo"></svg><div class="stats" data-stats></div></div>
<div class="widgets" data-widgets aria-label="Widgets de gráficos por moeda"></div>
<div class="news" data-news></div>
<p class="sub">Informativo e educativo — nunca recomendação de investimento. Conhecimento que Protege! 👶💚</p>`;
function mount(){
  const slot=document.querySelector('[data-crypy-news-live]');
  if(slot){slot.replaceWith(root);return}
  const red=[...document.querySelectorAll('nav,aside,header,div')].find(e=>/menu/i.test(e.className||'')&&/vermelho|red|rg/i.test(e.className||''));
  if(red&&red.parentNode){red.parentNode.insertBefore(root,red.nextSibling);return}
  document.body.insertBefore(root,document.body.firstChild);
}
if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
const $=s=>root.querySelector(s);
function spark(prices,up){
  if(!prices||prices.length<2)return'';
  const min=Math.min(...prices),max=Math.max(...prices),rg=(max-min)||1;
  const p=prices.filter((_,i)=>i%Math.max(1,Math.floor(prices.length/40))===0);
  return `<svg viewBox="0 0 150 34" aria-hidden="true"><polyline fill="none" stroke="${up?'#2ee66b':'#ff5d5d'}" stroke-width="2" points="${p.map((v,i)=>((i/(p.length-1))*148+1).toFixed(1)+','+(32-((v-min)/rg)*30).toFixed(1)).join(' ')}"/></svg>`;
}
function render(){
  if(!data)return;const b=data.bitcoin||{},ch=b[cur+'_24h_change'];
  $('[data-hero]').innerHTML=`<div class="nm">₿ Bitcoin BTC · #${esc(b.rank||1)} do mundo</div><div class="big">${esc(money(b[cur],'BTC'))}</div><div>24h <b class="${ch>=0?'pos':'neg'}">${esc(pct(ch))}</b></div>`;
  $('[data-rows]').innerHTML=COINS.map(c=>{const d=data[c.id]||{},x=d[cur+'_24h_change'];
    return `<button class="row" data-coin="${c.id}"><span class="ico" style="background:${c.bg}">${c.ico}</span><span class="nm">${esc(c.name)} <small>${c.sym}</small></span><span class="val"><b>${esc(money(d[cur],c.sym))}</b><span class="${x>=0?'pos':'neg'}">${esc(pct(x))}</span></span></button>`}).join('');
  $('[data-widgets]').innerHTML=COINS.map(c=>{const d=data[c.id]||{},x=d[cur+'_24h_change'];
    return `<div class="widget"><b>${c.sym}</b> <span class="${x>=0?'pos':'neg'}">${esc(pct(x))}</span><div>${esc(money(d[cur],c.sym))}</div>${spark(d.spark,x>=0)}</div>`}).join('');
  $('[data-note]').textContent='Mercado ao vivo · CoinGecko · preço de '+new Date(at).toLocaleTimeString('pt-BR')+' · manchetes CRYPY NEWS';
}
async function prices(force){
  if(!force&&at&&Date.now()-at<15000)return;
  try{
    const ids=COINS.map(c=>c.id).join(',');
    const get=async c=>{const r=await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency='+c+'&ids='+ids+'&price_change_percentage=24h,7d&sparkline=true');if(!r.ok)throw 0;return r.json()};
    const [brl,usd]=await Promise.all([get('brl'),get('usd')]);data={};
    for(const r of brl)data[r.id]={brl:r.current_price,brl_24h_change:r.price_change_percentage_24h_in_currency,rank:r.market_cap_rank,spark:(r.sparkline_in_7d||{}).price||[]};
    for(const r of usd)Object.assign(data[r.id]||(data[r.id]={}),{usd:r.current_price,usd_24h_change:r.price_change_percentage_24h_in_currency});
    at=Date.now();try{localStorage.setItem('crypy-news-live-cache',JSON.stringify({at,data}))}catch(e){}
  }catch(e){
    if(!data){try{const c=JSON.parse(localStorage.getItem('crypy-news-live-cache')||'null');if(c){data=c.data;at=c.at}}catch(_){}}
    if(data)$('[data-note]').textContent='API ocupada — último preço real em cache de '+new Date(at).toLocaleTimeString('pt-BR')+', sem inventar.';
  }
  render();
}
function draw(){
  const c=COINS.find(x=>x.id===coin)||COINS[0];
  $('[data-chart-title]').textContent='Gráfico · '+c.name+' ('+c.sym+')';
  root.querySelectorAll('[data-coins] button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.coin===coin)));
  root.querySelectorAll('[data-ranges] button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.range)===range)));
  const svg=$('[data-svg]');
  if(!pts.length){svg.innerHTML='';$('[data-stats]').textContent='Gráfico indisponível agora — sem inventar dado.';return}
  const vals=pts.map(p=>p[1]),min=Math.min(...vals),max=Math.max(...vals),rg=(max-min)||1;
  const X=i=>24+(i/(pts.length-1))*592,Y=v=>18+(1-(v-min)/rg)*204;
  const line=pts.map((p,i)=>X(i).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ');
  const up=vals.at(-1)>=vals[0],col=up?'#2ee66b':'#ff5d5d';let grid='';
  for(let g=0;g<=4;g++)grid+=`<line x1="24" x2="616" y1="${18+g*51}" y2="${18+g*51}" stroke="#1e3327"/>`;
  svg.innerHTML=grid+`<polygon fill="${col}" opacity=".14" points="24,222 ${line} 616,222"/><polyline fill="none" stroke="${col}" stroke-width="3" points="${line}"/><circle data-dot r="6" fill="#fff" stroke="${col}" stroke-width="3" cx="${X(pts.length-1)}" cy="${Y(vals.at(-1))}"/>`;
  const chg=vals[0]?((vals.at(-1)/vals[0])-1)*100:0;
  $('[data-stats]').innerHTML=`<span>Atual <b>${esc(money(vals.at(-1),c.sym))}</b></span><span>Mín <b>${esc(money(min,c.sym))}</b></span><span>Máx <b>${esc(money(max,c.sym))}</b></span><span>Variação <b class="${chg>=0?'pos':'neg'}">${esc(pct(chg))}</b></span><span>CoinGecko · ${esc(new Date(chartAt).toLocaleTimeString('pt-BR'))}</span>`;
}
async function chart(force){
  const key=coin+'|'+cur+'|'+range,old=cache[key];
  if(!force&&old&&Date.now()-old.at<300000){pts=old.pts;chartAt=old.at;draw();return}
  try{
    const r=await fetch('https://api.coingecko.com/api/v3/coins/'+coin+'/market_chart?vs_currency='+cur+'&days='+range);
    if(!r.ok)throw 0;const d=await r.json();let p=(d.prices||[]).filter(x=>x&&isFinite(x[1]));
    if(p.length>160){const s=Math.ceil(p.length/160);p=p.filter((_,i)=>i%s===0||i===p.length-1)}
    if(p.length<2)throw 0;pts=p;chartAt=Date.now();cache[key]={at:chartAt,pts};
    try{localStorage.setItem('crypy-chart-'+key,JSON.stringify(cache[key]))}catch(e){}
  }catch(e){
    let o=old;if(!o){try{o=JSON.parse(localStorage.getItem('crypy-chart-'+key)||'null')}catch(_){}}
    if(o&&o.pts){pts=o.pts;chartAt=o.at}else pts=[];
  }
  draw();
}
async function news(){
  try{
    const r=await fetch(API+'/api/crypy-news');if(!r.ok)throw 0;const d=await r.json();
    $('[data-news]').innerHTML=(d.items||[]).slice(0,12).map(it=>{
      let url=null;try{const u=new URL(it.link);if(u.protocol==='https:')url=u.href}catch(e){}
      return `<article>${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(it.title)}</a>`:`<b>${esc(it.title)}</b>`}<div class="meta">${esc(it.source||'')} · ${esc(new Date(it.publishedAt).toLocaleString('pt-BR'))}</div><p>${esc(it.summary||'')}</p></article>`;
    }).join('');
  }catch(e){$('[data-news]').innerHTML='<article>Manchetes indisponíveis agora — tenta atualizar.</article>'}
}
$('[data-coins]').innerHTML=COINS.map(c=>`<button data-coin="${c.id}" aria-pressed="${c.id===coin}">${c.sym}</button>`).join('');
root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.cur){cur=b.dataset.cur;root.querySelectorAll('[data-cur]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.cur===cur)));render();chart()}
  else if(b.dataset.coin){coin=b.dataset.coin;chart()}
  else if(b.dataset.range){range=Number(b.dataset.range);chart()}
  else if(b.hasAttribute('data-refresh')){prices(true);chart(true);news()}
});
$('[data-svg]').addEventListener('pointermove',e=>{
  if(!pts.length)return;const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;
  const i=Math.max(0,Math.min(pts.length-1,Math.round(((x*640)-24)/592*(pts.length-1)))),p=pts[i];
  const vals=pts.map(q=>q[1]),min=Math.min(...vals),max=Math.max(...vals),rg=(max-min)||1,dot=root.querySelector('[data-dot]');
  if(dot){dot.setAttribute('cx',24+(i/(pts.length-1))*592);dot.setAttribute('cy',18+(1-(p[1]-min)/rg)*204)}
  $('[data-read]').textContent=new Date(p[0]).toLocaleString('pt-BR')+' · '+money(p[1],(COINS.find(c=>c.id===coin)||{}).sym);
});
prices();chart();news();
setInterval(()=>{if(!document.hidden){prices();news()}},60000);
window.CRYPY_NEWS_LIVE={refresh:()=>{prices(true);chart(true);news()},source:'CoinGecko + /api/crypy-news'};
})();
/* Layout final Sensei: menu G verde superior sem alteracao; menu vermelho
   -> quadro CRYPY NEWS -> widgets de graficos (modulo acima); menu B azul
   lado direito -> abaixo das fotos da Arvore da Vida, grafico NANOMARKT. */
(function(){
"use strict";
function place(){
  if(document.querySelector('[data-nanomarkt-live]'))return;
  const blue=[...document.querySelectorAll('nav,aside,section,div')].find(e=>/azul|blue|menu-b/i.test(e.className||'')&&/menu/i.test(e.className||''));
  const tree=[...document.querySelectorAll('img,figure,section,div')].find(e=>/arvore|tree|vida/i.test((e.className||'')+' '+(e.alt||'')));
  const anchor=tree||blue;if(!anchor||!anchor.parentNode)return;
  const box=document.createElement('section');
  box.setAttribute('data-nanomarkt-live','');
  box.style.cssText='box-sizing:border-box;width:100%;max-width:760px;margin:12px auto;padding:14px;background:#050805;color:#eafff2;border:1.5px solid #29abe2;border-radius:18px;font:400 14px/1.45 system-ui,sans-serif';
  box.innerHTML='<h2 style="margin:0;font-size:20px">📈 NANOMARKT · gráfico sincronizado</h2><p style="color:#9db8a8;font-size:12px">Mesma fonte viva CoinGecko do CRYPY NEWS · BTC 24h · toque no gráfico</p><svg viewBox="0 0 640 240" style="display:block;width:100%;height:auto;background:#050805;border:1px solid #1e3327;border-radius:12px" role="img" aria-label="Gráfico NANOMARKT"></svg><div data-nm-stats style="color:#9db8a8;font-size:12px;margin-top:8px">Carregando dados reais…</div>';
  anchor.parentNode.insertBefore(box,anchor.nextSibling);
  fetch('https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=brl&days=1')
   .then(r=>{if(!r.ok)throw 0;return r.json()})
   .then(d=>{let p=(d.prices||[]).filter(x=>x&&isFinite(x[1]));
     if(p.length>140){const s=Math.ceil(p.length/140);p=p.filter((_,i)=>i%s===0||i===p.length-1)}
     if(p.length<2)throw 0;
     const vals=p.map(x=>x[1]),min=Math.min(...vals),max=Math.max(...vals),rg=(max-min)||1;
     const line=p.map((x,i)=>(24+(i/(p.length-1))*592).toFixed(1)+','+(16+(1-(x[1]-min)/rg)*196).toFixed(1)).join(' ');
     const up=vals.at(-1)>=vals[0],col=up?'#2ee66b':'#ff5d5d';
     box.querySelector('svg').innerHTML='<polygon fill="'+col+'" opacity=".14" points="24,212 '+line+' 616,212"/><polyline fill="none" stroke="'+col+'" stroke-width="3" points="'+line+'"/>';
     const chg=((vals.at(-1)/vals[0])-1)*100;
     box.querySelector('[data-nm-stats]').textContent='BTC R$ '+vals.at(-1).toLocaleString('pt-BR',{minimumFractionDigits:2})+' · mín R$ '+min.toLocaleString('pt-BR',{minimumFractionDigits:2})+' · máx R$ '+max.toLocaleString('pt-BR',{minimumFractionDigits:2})+' · '+(chg>=0?'▲ +':'▼ -')+Math.abs(chg).toFixed(2).replace('.',',')+'% · CoinGecko '+new Date().toLocaleTimeString('pt-BR');
   })
   .catch(()=>{box.querySelector('[data-nm-stats]').textContent='Gráfico NANOMARKT indisponível agora — sem inventar dado.'});
}
if(document.body)place();else document.addEventListener('DOMContentLoaded',place);
setTimeout(place,1500);
})();
