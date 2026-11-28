import React, { useEffect, useMemo, useRef, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, CandlestickChart, ChevronDown, Clock3, Eye, Gauge, LineChart, RefreshCw, Search, TrendingDown, TrendingUp, Volume2, Zap, ZoomIn, ZoomOut } from "lucide-react";

type Candle = { open:number; high:number; low:number; close:number; volume:number; time:string };
type Coin = { symbol:string; pair:string; name:string; base:number; change:number; decimals:number; vol:string };

const COINS: Coin[] = [
  { symbol:"BTC", pair:"BTC/USDT", name:"Bitcoin", base:60115.77, change:3.87, decimals:2, vol:"1,284 BTC" },
  { symbol:"ETH", pair:"ETH/USDT", name:"Ethereum", base:2126.17, change:0.23, decimals:2, vol:"18,402 ETH" },
  { symbol:"BNB", pair:"BNB/USDT", name:"BNB", base:598.42, change:1.84, decimals:2, vol:"842,119 BNB" },
  { symbol:"SOL", pair:"SOL/USDT", name:"Solana", base:142.86, change:-1.12, decimals:2, vol:"2,914,203 SOL" },
  { symbol:"USDT", pair:"USDT/BRL", name:"Tether", base:5.48, change:-0.06, decimals:4, vol:"812,441,200 USDT" },
];
const TIMEFRAMES = ["15m","1H","4H","1D","1S"] as const;
const TYPES = [
  { id:"candles", label:"Candles", icon:CandlestickChart },
  { id:"line", label:"Linha", icon:LineChart },
  { id:"bars", label:"Barras", icon:Activity },
] as const;

function mulberry(seed:number){
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hashStr(s:string){ let h=2166136261; for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function formatBRL(n:number, d=2){ return n.toLocaleString("pt-BR",{minimumFractionDigits:d, maximumFractionDigits:d}); }
function generateCandles(coin:Coin, tf:string, seed:number):Candle[]{
  const rnd = mulberry(hashStr(coin.symbol+tf+seed));
  const volFactor = tf==="15m"?0.004: tf==="1H"?0.008: tf==="4H"?0.014: tf==="1D"?0.026:0.09;
  const out:Candle[] = [];
  let price = coin.base * (0.94 + rnd()*0.06);
  for(let i=0;i<90;i++){
    const open = price;
    const drift = (rnd()-0.47) * volFactor * price;
    const close = Math.max(0.01, open + drift);
    const high = Math.max(open,close) + rnd()*volFactor*price*0.65;
    const low = Math.min(open,close) - rnd()*volFactor*price*0.65;
    const volume = 20 + rnd()*180 + Math.abs(close-open)/price*9000;
    const hh = String(8 + Math.floor(i* (tf==="15m"?0.25:1)) % 16).padStart(2,"0");
    const mm = tf==="15m" ? String((i*15)%60).padStart(2,"0") : "00";
    out.push({open,high,low,close,volume,time:`${hh}:${mm}`});
    price = close;
  }
  return out;
}
function ma(data:Candle[], period:number){
  if(data.length<period) return null;
  return data.slice(-period).reduce((s,c)=>s+c.close,0)/period;
}
function fmtPrice(v:number, d:number){ return `$${v.toLocaleString("pt-BR",{minimumFractionDigits:d, maximumFractionDigits:d})}`; }

export default function App(){
  const [now,setNow] = useState(new Date());
  const [coin,setCoin] = useState(COINS[0]);
  const [type,setType] = useState<"candles"|"line"|"bars">("candles");
  const [tf,setTf] = useState<string>("1H");
  const [showMA,setShowMA] = useState({7:true,25:true,99:false});
  const [upColor,setUpColor] = useState("#00ff88");
  const [downColor,setDownColor] = useState("#ff3b5c");
  const [zoom,setZoom] = useState(1);
  const [seed,setSeed] = useState(7);
  const [cross,setCross] = useState<{x:number;y:number}|null>(null);
  const [hoverIdx,setHoverIdx] = useState<number|null>(null);
  const [lastUpdate,setLastUpdate] = useState(new Date());
  const [menu,setMenu] = useState("HOME");

  useEffect(()=>{ const id=setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(id); },[]);

  const candles = useMemo(()=>generateCandles(coin,tf,seed),[coin,tf,seed]);
  const visibleCount = Math.max(18, Math.min(90, Math.round(52 / zoom)));
  const visible = useMemo(()=>candles.slice(-visibleCount),[candles,visibleCount]);
  const last = visible[visible.length-1];
  const first = visible[0];
  const change = ((last.close-first.close)/first.close)*100;
  const max = Math.max(...visible.map(c=>c.high));
  const min = Math.min(...visible.map(c=>c.low));
  const volume = visible.reduce((s,c)=>s+c.volume,0);
  const ma7 = ma(candles,7), ma25 = ma(candles,25), ma99 = ma(candles,99);
  const hover = hoverIdx!==null ? visible[hoverIdx] : null;

  const orderBook = useMemo(()=>{
    const rnd = mulberry(hashStr(coin.symbol+String(seed)+tf));
    const asks = Array.from({length:7},(_,i)=>({price:last.close*(1+0.0004*(i+1)+rnd()*0.0003), qty:0.12+rnd()*1.8, total:0})).reverse();
    const bids = Array.from({length:7},(_,i)=>({price:last.close*(1-0.0004*(i+1)-rnd()*0.0003), qty:0.12+rnd()*1.8, total:0}));
    let a=0; asks.forEach(r=>{a+=r.qty; r.total=a;});
    let b=0; bids.forEach(r=>{b+=r.qty; r.total=b;});
    return {asks,bids, maxTotal:Math.max(...asks.map(r=>r.total),...bids.map(r=>r.total))};
  },[coin,seed,tf,last.close]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size,setSize] = useState({w:720,h:430});
  useEffect(()=>{
    const el=wrapRef.current; if(!el) return;
    const ro=new ResizeObserver(()=>setSize({w:el.clientWidth,h:Math.max(340, el.clientWidth<520?360:430)}));
    ro.observe(el); return ()=>ro.disconnect();
  },[]);

  useEffect(()=>{
    const canvas=canvasRef.current; if(!canvas) return;
    const dpr=window.devicePixelRatio||1;
    canvas.width=size.w*dpr; canvas.height=size.h*dpr;
    const ctx=canvas.getContext("2d"); if(!ctx) return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,size.w,size.h);
    const padL=10, padR=76, padT=16, padB=28;
    const chartH=size.h*0.74, volH=size.h*0.14, volTop=chartH+10;
    const allHigh=Math.max(...visible.map(c=>c.high));
    const allLow=Math.min(...visible.map(c=>c.low));
    const pad=(allHigh-allLow)*0.08 || 1;
    const top=allHigh+pad, bottom=allLow-pad;
    const y=(v:number)=>padT+((top-v)/(top-bottom))*chartH;
    const maxVol=Math.max(...visible.map(c=>c.volume));
    const slot=(size.w-padL-padR)/visible.length;
    const bw=Math.max(3, Math.min(18, slot*0.62));

    // grid
    ctx.strokeStyle="rgba(255,255,255,0.055)"; ctx.lineWidth=1; ctx.font="10px JetBrains Mono, monospace";
    for(let i=0;i<=4;i++){ const yy=padT+chartH*i/4; ctx.beginPath(); ctx.moveTo(padL,yy); ctx.lineTo(size.w-padR,yy); ctx.stroke(); ctx.fillStyle="#728d82"; ctx.textAlign="left"; ctx.fillText(fmtPrice(top-(top-bottom)*i/4, coin.decimals), size.w-padR+6, yy+3); }
    for(let i=0;i<visible.length;i+=Math.ceil(visible.length/6)){ const xx=padL+slot*i+slot/2; ctx.fillStyle="#5f7a6e"; ctx.textAlign="center"; ctx.fillText(visible[i].time, xx, size.h-8); }

    // volume
    visible.forEach((c,i)=>{
      const x=padL+slot*i+(slot-bw)/2; const h=Math.max(2,(c.volume/maxVol)*volH);
      ctx.fillStyle=c.close>=c.open?upColor+"55":downColor+"55"; ctx.fillRect(x, volTop+volH-h, bw, h);
    });
    ctx.fillStyle="#5f7a6e"; ctx.textAlign="left"; ctx.fillText("VOLUME", padL, volTop+volH+18);

    // MA lines
    const drawMA=(period:number,color:string)=>{
      ctx.beginPath(); let started=false;
      visible.forEach((_,i)=>{
        const globalIdx=candles.length-visible.length+i;
        if(globalIdx<period-1) return;
        const v=candles.slice(globalIdx-period+1,globalIdx+1).reduce((s,c)=>s+c.close,0)/period;
        const x=padL+slot*i+slot/2; const yy=y(v);
        if(!started){ctx.moveTo(x,yy); started=true;} else ctx.lineTo(x,yy);
      });
      ctx.strokeStyle=color; ctx.lineWidth=1.4; ctx.stroke();
    };
    if(showMA[7]) drawMA(7,"#00c8ff");
    if(showMA[25]) drawMA(25,"#ffcc00");
    if(showMA[99]) drawMA(99,"#a78bfa");

    // candles / line / bars
    if(type==="line"){
      ctx.beginPath();
      visible.forEach((c,i)=>{ const x=padL+slot*i+slot/2; const yy=y(c.close); i===0?ctx.moveTo(x,yy):ctx.lineTo(x,yy); });
      ctx.strokeStyle=upColor; ctx.lineWidth=2; ctx.stroke();
      ctx.lineTo(padL+slot*(visible.length-1)+slot/2, padT+chartH); ctx.lineTo(padL,padT+chartH); ctx.closePath();
      const grad=ctx.createLinearGradient(0,padT,0,padT+chartH); grad.addColorStop(0,upColor+"33"); grad.addColorStop(1,upColor+"00"); ctx.fillStyle=grad; ctx.fill();
      // redraw line on top
      ctx.beginPath(); visible.forEach((c,i)=>{ const x=padL+slot*i+slot/2; const yy=y(c.close); i===0?ctx.moveTo(x,yy):ctx.lineTo(x,yy); }); ctx.strokeStyle=upColor; ctx.lineWidth=2; ctx.stroke();
    } else {
      visible.forEach((c,i)=>{
        const x=padL+slot*i+(slot-bw)/2; const cx=x+bw/2; const up=c.close>=c.open; const col=up?upColor:downColor;
        ctx.strokeStyle=col; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(cx,y(c.high)); ctx.lineTo(cx,y(c.low)); ctx.stroke();
        if(type==="candles"){ ctx.fillStyle=col; ctx.fillRect(x, Math.min(y(c.open),y(c.close)), bw, Math.max(1.5, Math.abs(y(c.open)-y(c.close)))); }
        else { ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(x, y(c.open)); ctx.lineTo(cx,y(c.open)); ctx.moveTo(cx,y(c.close)); ctx.lineTo(x+bw,y(c.close)); ctx.stroke(); }
      });
    }

    // current price
    const cy=y(last.close);
    ctx.setLineDash([5,5]); ctx.strokeStyle="#ffffff"; ctx.globalAlpha=.65; ctx.beginPath(); ctx.moveTo(padL,cy); ctx.lineTo(size.w-padR,cy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=1;
    ctx.fillStyle=last.close>=first.close?upColor:downColor; ctx.fillRect(size.w-padR, cy-10, 68, 20); ctx.fillStyle="#03100a"; ctx.font="700 11px JetBrains Mono"; ctx.textAlign="center"; ctx.fillText(last.close.toFixed(coin.decimals), size.w-padR+34, cy+4);

    // crosshair
    if(cross && hoverIdx!==null){
      const cx=padL+slot*hoverIdx+slot/2;
      ctx.setLineDash([4,4]); ctx.strokeStyle="rgba(255,255,255,.45)"; ctx.beginPath(); ctx.moveTo(cx,padT); ctx.lineTo(cx,padT+chartH); ctx.moveTo(padL,cross.y); ctx.lineTo(size.w-padR,cross.y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle="#fff"; ctx.fillRect(size.w-padR, cross.y-10, 68, 20); ctx.fillStyle="#03100a"; ctx.fillText((top-(cross.y-padT)/chartH*(top-bottom)).toFixed(coin.decimals), size.w-padR+34, cross.y+4);
      ctx.fillStyle="#0a1a17"; ctx.fillRect(cx-24, size.h-20, 48, 16); ctx.fillStyle="#fff"; ctx.fillText(visible[hoverIdx].time, cx, size.h-8);
    }
  },[size,visible,candles,type,showMA,upColor,downColor,cross,hoverIdx,coin,last,first]);

  const onMouse=(e:React.MouseEvent<HTMLCanvasElement>)=>{
    const r=e.currentTarget.getBoundingClientRect(); const x=e.clientX-r.left; const y=e.clientY-r.top;
    const slot=(size.w-86)/visible.length; const idx=Math.floor((x-10)/slot);
    setCross({x,y}); setHoverIdx(idx>=0 && idx<visible.length ? idx : null);
  };
  const selectCoin=(c:Coin)=>{ setCoin(c); setSeed(s=>s+1); setLastUpdate(new Date()); };
  const refresh=()=>{ setSeed(s=>s+11); setLastUpdate(new Date()); };
  const brasilia = new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(now);
  const dateBR = new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",weekday:"long",day:"2-digit",month:"long"}).format(now);

  const shellStyle = {boxSizing:"border-box" as const, paddingTop:"var(--safe-area-inset-top)"};
  return (
    <div data-safe-area-inset-root style={shellStyle} className="min-h-screen bg-[#03070a] text-[#eafff3] overflow-x-clip">
      {/* TOP */}
      <header data-safe-area-sticky-top style={{top:"var(--safe-area-inset-top)"}} className="sticky z-40 border-b border-[#122a22] bg-[#03070a]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-3 px-3 py-3 sm:px-5">
          <a href="#topo" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-[#00ff88] text-base font-black text-black">C</span>
            <span className="leading-none"><span className="block text-[19px] font-black tracking-tight">CRYPY <span className="text-[#00ff88]">MARKET NEWS</span></span><span className="mono mt-1 block text-[9px] tracking-[0.24em] text-[#8aa89b]">INFORMAÇÃO • MERCADO • WEB3</span></span>
          </a>
          <nav className="ml-auto flex items-center gap-1 sm:gap-2" aria-label="Menu principal">
            {["HOME","AO VIVO","SINCRONIZADO"].map(m=>(
              <button key={m} onClick={()=>setMenu(m)} className={`rounded-full px-3 py-2 text-[11px] font-bold tracking-wider sm:px-4 ${menu===m?"bg-[#00ff88] text-black":"text-[#b8d0c6] hover:bg-[#0a1a17]"}`}>{m}{m==="AO VIVO" && <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-red-500 align-middle"/>}</button>
            ))}
          </nav>
        </div>
        <div className="overflow-hidden border-t border-[#122a22] py-1.5"><div className="ticker-track flex w-max gap-8 whitespace-nowrap mono text-[11px] text-[#8aa89b]"><span>BTC $74,862.23 ▼ -0.03% &nbsp;•&nbsp; ETH $2,126.17 ▲ +0.23% &nbsp;•&nbsp; USDT $0.9985 ▼ -0.06% &nbsp;•&nbsp; SOL $142.86 ▲ +1.24% &nbsp;•&nbsp; BNB $598.42 ▲ +1.84% &nbsp;&nbsp;</span><span aria-hidden="true">BTC $74,862.23 ▼ -0.03% &nbsp;•&nbsp; ETH $2,126.17 ▲ +0.23% &nbsp;•&nbsp; USDT $0.9985 ▼ -0.06% &nbsp;•&nbsp; SOL $142.86 ▲ +1.24% &nbsp;•&nbsp; BNB $598.42 ▲ +1.84% &nbsp;&nbsp;</span></div></div>
      </header>

      <main id="topo" className="mx-auto max-w-[1360px] px-3 pb-10 sm:px-5">
        {/* BANNER */}
        <section className="relative mt-4 overflow-hidden rounded-2xl border border-[#17352a] bg-[#071016] px-4 py-6 sm:px-7 sm:py-8">
          <div className="pointer-events-none absolute inset-0 opacity-25" style={{background:"radial-gradient(520px 180px at 85% 0%, #00ff88 0%, transparent 65%), radial-gradient(420px 180px at 0% 100%, #00c8ff 0%, transparent 55%)"}}/>
          <div className="relative flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-[760px]">
              <p className="mono text-[11px] tracking-[0.28em] text-[#00ff88]">● CRYPY: MARKET NEWS</p>
              <h1 className="mt-3 text-[clamp(28px,5vw,58px)] font-black leading-[0.95] tracking-tight">ANÁLISE • MERCADO<br/><span className="text-[#00ff88]">INFORMAÇÃO EM TEMPO REAL</span></h1>
              <p className="mt-3 max-w-[620px] text-sm leading-relaxed text-[#b8d0c6] [overflow-wrap:anywhere]">O painel da comunidade para ler o mercado com calma: gráfico configurável, livro de ordens e médias móveis — tudo simulado para estudo.</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-[#17352a] bg-[#03070a]/80 px-3 py-2"><span className="pulse-dot h-2.5 w-2.5 rounded-full bg-[#00ff88]"/><span className="mono text-xs font-bold">AO VIVO • {dateBR}</span></div>
          </div>
        </section>

        {/* TOP CARDS */}
        <section aria-label="Principais moedas" className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {s:"BTC", price:"$74,862.23", v:"-0.03%", down:true, sub:"Bitcoin • 24h"},
            {s:"ETH", price:"$2,126.17", v:"+0.23%", down:false, sub:"Ethereum • 24h"},
            {s:"USDT", price:"$0.9985", v:"-0.06%", down:true, sub:"Tether • 24h"},
          ].map(c=>(
            <article key={c.s} className="rounded-2xl border border-[#122a22] bg-[#071016] p-4">
              <div className="flex items-center justify-between"><span className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#00ff88]/15 text-xs font-black text-[#00ff88]">{c.s[0]}</span><span className="font-extrabold">{c.s}</span><span className="text-xs text-[#8aa89b]">{c.sub}</span></span><span className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold ${c.down?"bg-[#ff3b5c]/15 text-[#ff7d91]":"bg-[#00ff88]/15 text-[#00ff88]"}`}>{c.down?<ArrowDownRight size={14}/>:<ArrowUpRight size={14}/>} {c.v}</span></div>
              <p className="mono mt-4 text-[clamp(22px,4vw,30px)] font-bold tracking-tight">{c.price}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#122a22]"><div className={`h-full ${c.down?"bg-[#ff3b5c]":"bg-[#00ff88]"}`} style={{width:c.down?"42%":"64%"}}/></div>
            </article>
          ))}
        </section>

        {/* SYNC */}
        <section className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div><p className="mono text-[11px] tracking-[0.22em] text-[#00ff88]">PAINEL SINCRONIZADO</p><h2 className="mt-1 text-[clamp(20px,3.5vw,32px)] font-black tracking-tight">GRÁFICOS SINCRONIZADOS COM O RELÓGIO</h2></div>
          <div className="flex items-center gap-3 rounded-2xl border border-[#122a22] bg-[#071016] px-4 py-3"><Clock3 className="text-[#00ff88]" size={22}/><div><p className="mono text-[26px] font-bold leading-none tabular-nums">{brasilia}</p><p className="mt-1 text-[11px] text-[#8aa89b]">Horário de Brasília • atualiza a cada segundo</p></div><span className="ml-1 hidden rounded-full bg-[#00ff88]/15 px-2 py-1 text-[10px] font-bold text-[#00ff88] sm:block">SINCRONIZADO</span></div>
        </section>
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#ffcc00]/35 bg-[#ffcc00]/10 px-3 py-2.5 text-[13px] text-[#ffe37d]"><span aria-hidden="true">⚠</span><p className="[overflow-wrap:anywhere]"><strong>Simulação visual educacional.</strong> Não é cotação real. Não é recomendação financeira.</p></div>

        {/* NEW CHART */}
        <section aria-label="Gráfico configurável" className="mt-5 overflow-hidden rounded-2xl border border-[#17352a] bg-[#050d0a] shadow-[0_20px_60px_rgba(0,0,0,.45)]">
          {/* header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#122a22] bg-[#071016] px-3 py-3 sm:px-5">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[#00ff88] font-black text-black">C</span><div><p className="text-[13px] font-black tracking-wide sm:text-base">CRYPY NEWS <span className="text-[#00ff88]">• GRÁFICO REAL • COMEIA • WEB3</span></p><p className="mono text-[10px] tracking-[0.18em] text-[#8aa89b]">PAR ATIVO • DADOS SIMULADOS PARA ESTUDO</p></div></div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#00ff88]/50 bg-[#00ff88]/10 px-2.5 py-1.5 text-[10px] font-bold text-[#00ff88]">● DADOS ILUSTRATIVOS • SEM CHAVE • SEM RISCO</span>
              <button onClick={refresh} className="flex items-center gap-1.5 rounded-full bg-[#00ff88] px-3 py-2 text-xs font-black text-black hover:brightness-110"><RefreshCw size={14}/> Atualizar agora</button>
            </div>
          </div>

          {/* pair hero */}
          <div className="flex flex-wrap items-end justify-between gap-4 px-3 py-4 sm:px-5">
            <div className="flex flex-wrap items-end gap-3 sm:gap-5">
              <div><p className="mono text-[11px] tracking-[0.2em] text-[#8aa89b]">{coin.pair} <span className="text-[#00ff88]">● AO VIVO</span></p><p className="mono mt-1 text-[clamp(30px,6vw,48px)] font-bold leading-none tracking-tight">{fmtPrice(last.close, coin.decimals)}</p></div>
              <span className={`mb-1 flex items-center gap-1 rounded-full px-2.5 py-1.5 text-sm font-bold ${change>=0?"bg-[#00ff88]/15 text-[#00ff88]":"bg-[#ff3b5c]/15 text-[#ff7d91]"}`}>{change>=0?<TrendingUp size={16}/>:<TrendingDown size={16}/>} {change>=0?"+":""}{change.toFixed(2)}%</span>
            </div>
            <dl className="flex flex-wrap gap-4 sm:gap-7">
              {[["MÁX",fmtPrice(max,coin.decimals)],["MÍN",fmtPrice(min,coin.decimals)],["VOLUME",`${formatBRL(volume,0)} ${coin.symbol}`]].map(([k,v])=>(
                <div key={k}><dt className="mono text-[10px] tracking-widest text-[#8aa89b]">{k}</dt><dd className="mono mt-1 text-sm font-bold [overflow-wrap:anywhere]">{v}</dd></div>
              ))}
              <div><dt className="mono text-[10px] tracking-widest text-[#8aa89b]">ATUALIZADO</dt><dd className="mono mt-1 text-sm font-bold">{new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(lastUpdate)}</dd></div>
            </dl>
          </div>

          {/* controls */}
          <div className="mx-3 rounded-xl border border-[#122a22] bg-[#071016] p-3 sm:mx-5">
            <div className="grid gap-3 lg:grid-cols-[1.2fr_1fr_1fr]">
              <fieldset><legend className="mono mb-1.5 text-[10px] tracking-widest text-[#8aa89b]">TIPO</legend><div className="flex flex-wrap gap-1.5">{TYPES.map(t=><button key={t.id} onClick={()=>setType(t.id)} className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold ${type===t.id?"bg-[#00ff88] text-black":"bg-[#03070a] text-[#b8d0c6] border border-[#17352a]"}`}><t.icon size={14}/>{t.label}</button>)}</div></fieldset>
              <fieldset><legend className="mono mb-1.5 text-[10px] tracking-widest text-[#8aa89b]">TIMEFRAME</legend><div className="flex flex-wrap gap-1.5">{TIMEFRAMES.map(t=><button key={t} onClick={()=>setTf(t)} className={`rounded-lg px-3 py-2 text-xs font-bold ${tf===t?"bg-white text-black":"bg-[#03070a] text-[#b8d0c6] border border-[#17352a]"}`}>{t}</button>)}</div></fieldset>
              <fieldset><legend className="mono mb-1.5 text-[10px] tracking-widest text-[#8aa89b]">MÉDIAS MÓVEIS</legend><div className="flex flex-wrap gap-3">{([7,25,99] as const).map(p=><label key={p} className="flex cursor-pointer items-center gap-1.5 text-xs font-bold"><input type="checkbox" checked={showMA[p]} onChange={e=>setShowMA(s=>({...s,[p]:e.target.checked}))} className="h-4 w-4 accent-[#00ff88]"/> MA({p})</label>)}</div></fieldset>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#122a22] pt-3">
              <label className="flex items-center gap-2 text-xs font-bold">Cor alta <input aria-label="Cor das velas de alta" type="color" value={upColor} onChange={e=>setUpColor(e.target.value)}/><span className="mono text-[#8aa89b]">{upColor}</span></label>
              <label className="flex items-center gap-2 text-xs font-bold">Cor baixa <input aria-label="Cor das velas de baixa" type="color" value={downColor} onChange={e=>setDownColor(e.target.value)}/><span className="mono text-[#8aa89b]">{downColor}</span></label>
              <div className="ml-auto flex items-center gap-1.5"><span className="mono mr-1 text-[10px] tracking-widest text-[#8aa89b]">ZOOM</span><button onClick={()=>setZoom(z=>Math.max(0.6,z-0.25))} className="flex items-center gap-1 rounded-lg border border-[#17352a] bg-[#03070a] px-2.5 py-2 text-xs font-bold"><ZoomOut size={14}/> - Zoom</button><span className="mono min-w-[42px] text-center text-xs">{Math.round(zoom*100)}%</span><button onClick={()=>setZoom(z=>Math.min(2.2,z+0.25))} className="flex items-center gap-1 rounded-lg bg-[#00ff88] px-2.5 py-2 text-xs font-black text-black"><ZoomIn size={14}/> + Zoom</button></div>
            </div>
            <p className="mt-2 text-[11px] text-[#8aa89b]">Mova o mouse sobre o gráfico para usar o crosshair. {hover?`Vela ${hover.time} • abertura ${fmtPrice(hover.open,coin.decimals)} • fechamento ${fmtPrice(hover.close,coin.decimals)}`:"Passe o mouse para inspecionar uma vela."}</p>
          </div>

          {/* 3 columns */}
          <div className="grid gap-3 p-3 sm:p-5 lg:grid-cols-[220px_minmax(0,1fr)_220px]">
            {/* order book */}
            <aside className="order-2 rounded-xl border border-[#122a22] bg-[#071016] p-3 lg:order-1">
              <div className="flex items-center justify-between"><h3 className="text-xs font-black tracking-wider">LIVRO DE ORDENS</h3><Gauge size={15} className="text-[#00ff88]"/></div>
              <p className="mono mt-1 text-[10px] text-[#8aa89b]">VENDAS • COMPRAS • SPREAD</p>
              <div className="mt-3 space-y-1">
                {orderBook.asks.map((r,i)=><div key={i} className="relative overflow-hidden rounded px-1 py-1.5"><span className="absolute inset-y-0 right-0 bg-[#ff3b5c]/12" style={{width:`${(r.total/orderBook.maxTotal)*100}%`}}/><span className="relative flex justify-between mono text-[11px]"><span className="text-[#ff7d91]">{r.price.toFixed(coin.decimals)}</span><span className="text-[#b8d0c6]">{r.qty.toFixed(2)}</span></span></div>)}
                <div className="rounded-lg bg-[#00ff88]/10 px-2 py-2.5 text-center"><p className="mono text-base font-bold text-[#00ff88]">{fmtPrice(last.close,coin.decimals)}</p><p className="text-[10px] text-[#8aa89b]">PREÇO CENTRAL • SPREAD 0.08%</p></div>
                {orderBook.bids.map((r,i)=><div key={i} className="relative overflow-hidden rounded px-1 py-1.5"><span className="absolute inset-y-0 right-0 bg-[#00ff88]/12" style={{width:`${(r.total/orderBook.maxTotal)*100}%`}}/><span className="relative flex justify-between mono text-[11px]"><span className="text-[#00ff88]">{r.price.toFixed(coin.decimals)}</span><span className="text-[#b8d0c6]">{r.qty.toFixed(2)}</span></span></div>)}
              </div>
              <div className="mt-3 border-t border-[#122a22] pt-2 text-[11px] text-[#8aa89b]">Profundidade simulada para estudo. Sem execução real.</div>
            </aside>

            {/* chart */}
            <div className="order-1 lg:order-2">
              <div className="flex items-center justify-between px-1 pb-2"><span className="flex items-center gap-1.5 text-xs font-bold"><Eye size={14} className="text-[#00ff88]"/> {coin.pair} • {tf} • {visible.length} velas</span><span className="mono text-[11px] text-[#8aa89b]">{coin.name}</span></div>
              <div ref={wrapRef} className="overflow-hidden rounded-xl border border-[#122a22] bg-[#03070a]">
                <canvas ref={canvasRef} onMouseMove={onMouse} onMouseLeave={()=>{setCross(null); setHoverIdx(null);}} style={{width:"100%", height:size.h, display:"block", cursor:"crosshair"}} aria-label={`Gráfico de ${coin.pair} no timeframe ${tf}`}/>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">{showMA[7] && <span className="rounded bg-[#00c8ff]/15 px-2 py-1 text-[10px] font-bold text-[#7adfff]">— MA(7)</span>}{showMA[25] && <span className="rounded bg-[#ffcc00]/15 px-2 py-1 text-[10px] font-bold text-[#ffdd55]">— MA(25)</span>}{showMA[99] && <span className="rounded bg-[#a78bfa]/15 px-2 py-1 text-[10px] font-bold text-[#c4b5fd]">— MA(99)</span>}<span className="rounded bg-white/5 px-2 py-1 text-[10px] text-[#8aa89b]">Cores: alta {upColor} • baixa {downColor}</span></div>
            </div>

            {/* coins */}
            <aside className="order-3 rounded-xl border border-[#122a22] bg-[#071016] p-3">
              <div className="flex items-center justify-between"><h3 className="text-xs font-black tracking-wider">MOEDAS</h3><Search size={15} className="text-[#8aa89b]"/></div>
              <p className="mono mt-1 text-[10px] text-[#8aa89b]">CLIQUE PARA TROCAR O PAR</p>
              <div className="mt-3 space-y-2">
                {COINS.map(c=>{
                  const active=c.symbol===coin.symbol;
                  return <button key={c.symbol} onClick={()=>selectCoin(c)} aria-pressed={active} className={`w-full rounded-xl border px-3 py-3 text-left transition ${active?"border-[#00ff88] bg-[#00ff88]/10 shadow-[0_0_0_1px_#00ff88]":"border-[#122a22] bg-[#03070a] hover:border-[#24473a]"}`}>
                    <span className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-black ${active?"bg-[#00ff88] text-black":"bg-white/10 text-white"}`}>{c.symbol[0]}</span><span><span className="block text-sm font-extrabold">{c.symbol} <span className="text-[10px] font-medium text-[#8aa89b]">/ {c.pair.split("/")[1]}</span></span><span className="block text-[11px] text-[#8aa89b]">{c.name}</span></span></span><span className={`text-xs font-bold ${c.change>=0?"text-[#00ff88]":"text-[#ff7d91]"}`}>{c.change>=0?"▲":"▼"} {Math.abs(c.change).toFixed(2)}%</span></span>
                    <span className="mono mt-2 block text-sm font-bold [overflow-wrap:anywhere]">{fmtPrice(c.base,c.decimals)}</span>
                    <span className="mt-1 block text-[10px] text-[#8aa89b]">Vol. {c.vol} {active?"• SELECIONADO":""}</span>
                  </button>;
                })}
              </div>
              <p className="mt-3 rounded-lg bg-[#03070a] p-2 text-[11px] leading-relaxed text-[#8aa89b]">A troca gera novas velas, novo livro de ordens e novas médias.</p>
            </aside>
          </div>

          {/* MA cards */}
          <div className="grid gap-3 px-3 pb-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-4">
            {[
              {label:"MA(7)", value:ma7, hint:"Curto prazo • 7 velas", color:"#00c8ff"},
              {label:"MA(25)", value:ma25, hint:"Médio prazo • 25 velas", color:"#ffcc00"},
              {label:"MA(99)", value:ma99, hint:"Longo prazo • 99 velas", color:"#a78bfa"},
              {label:"VOLUME", value:volume, hint:"Soma das velas visíveis", color:"#00ff88"},
            ].map(card=>(
              <article key={card.label} className="rounded-xl border border-[#122a22] bg-[#071016] p-4"><div className="flex items-center justify-between"><p className="mono text-[11px] tracking-widest text-[#8aa89b]">{card.label}</p><Volume2 size={15} style={{color:card.color}}/></div><p className="mono mt-2 text-[clamp(18px,3vw,24px)] font-bold [overflow-wrap:anywhere]">{card.label==="VOLUME"?`${formatBRL(card.value||0,0)} ${coin.symbol}`:card.value?fmtPrice(card.value,coin.decimals):"—"}</p><p className="mt-1 text-[11px] text-[#8aa89b]">{card.hint}</p>{card.label!=="VOLUME" && card.value && <p className={`mt-2 text-xs font-bold ${last.close>=(card.value||0)?"text-[#00ff88]":"text-[#ff7d91]"}`}>Preço {last.close>=(card.value||0)?"acima":"abaixo"} da média • {Math.abs(((last.close-(card.value||0))/(card.value||1))*100).toFixed(2)}%</p>}</article>
            ))}
          </div>
        </section>

        <footer className="mt-6 rounded-2xl border border-[#122a22] bg-[#071016] p-4 text-center text-sm leading-relaxed text-[#b8d0c6]">
          <p className="[overflow-wrap:anywhere]">Para trocar a moeda, clique na lista à direita. Para trocar o visual, use <strong className="text-white">Tipo / Timeframe / MA / Cores</strong> acima — tudo sem recarregar a página.</p>
          <p className="mt-2 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#8aa89b]"><span className="flex items-center gap-1"><Zap size={12} className="text-[#00ff88]"/> CRYPY MARKET NEWS</span><span>•</span><span>Conteúdo educacional</span><span>•</span><span>Simulação visual</span><span>•</span><span>Sem recomendação financeira</span></p>
          <p className="mono mt-3 text-[10px] tracking-widest text-[#5f7a6e]">COMEIA • WEB3 • {new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"long",year:"numeric"}).format(now).toUpperCase()}</p>
        </footer>
      </main>
    </div>
  );
}
