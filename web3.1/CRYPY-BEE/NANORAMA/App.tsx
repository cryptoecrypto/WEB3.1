import React, { useEffect, useRef, useState } from "react";
import { Download, Video, Zap, ZapOff, Save, Camera } from "lucide-react";

type Quality = "Performance" | "Equilibrado" | "Qualidade" | "Ultra";
type Mode = "dourado" | "rgb" | "arco-iris" | "verde" | "azul" | "rosa" | "pb";
type Filter = "imagem" | "video" | "todos";

type Settings = {
  r:number; g:number; b:number; hue:number; brightness:number;
  size:number; speed:number; balance:number; quality:Quality; mode:Mode;
  glow:boolean; trail:boolean; sway:boolean; auto:boolean;
};

const DEFAULTS: Settings = { r:255,g:215,b:0,hue:48,brightness:100,size:0.5,speed:1,balance:30,quality:"Equilibrado",mode:"dourado",glow:true,trail:true,sway:true,auto:false };
const QUALITY_COUNT: Record<Quality, number> = { Performance:700, Equilibrado:1200, Qualidade:2000, Ultra:2800 };
const MODES: {id:Mode;label:string}[] = [
  {id:"dourado",label:"DOURADO"},{id:"rgb",label:"RGB LIVRE"},{id:"arco-iris",label:"ARCO-ÍRIS"},{id:"verde",label:"VERDE"},{id:"azul",label:"AZUL"},{id:"rosa",label:"ROSA"},{id:"pb",label:"P&B"},
];

async function api(action:string, args:any){
  const res = await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,args})});
  const json = await res.json().catch(()=>({}));
  if(!res.ok || json.error) throw new Error(json.error || `Falha ${res.status}`);
  return json.data;
}

export default function App(){
  const [settings,setSettings]=useState<Settings>(DEFAULTS);
  const settingsRef=useRef(settings); settingsRef.current=settings;
  const [engine,setEngine]=useState(1);
  const engineRef=useRef(1); engineRef.current=engine;
  const [filter,setFilter]=useState<Filter>("todos");
  const [recording,setRecording]=useState(false);
  const [saveMsg,setSaveMsg]=useState("");
  const [fps,setFps]=useState(30);
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const wrapRef=useRef<HTMLDivElement>(null);
  const recorderRef=useRef<MediaRecorder|null>(null);
  const chunksRef=useRef<Blob[]>([]);

  // Load saved settings (shared records)
  useEffect(()=>{
    api("records.list",{collection:"nanoboot_settings",limit:1}).then((d:any)=>{
      const last = d?.records?.[d.records.length-1];
      if(last?.value && typeof last.value==="object"){
        const merged={...DEFAULTS,...last.value};
        setSettings(merged);
      }
    }).catch(()=>{});
  },[]);

  // Auto cycle
  useEffect(()=>{
    if(!settings.auto) return;
    const id=setInterval(()=> setEngine(e=> e>=100?1:e+1), 2600);
    return ()=>clearInterval(id);
  },[settings.auto]);

  // Render loop — 30 FPS, 1200 visible points representing 100000
  useEffect(()=>{
    let raf=0; let last=0; let frames=0; let fpsTime=performance.now();
    const draw=(now:number)=>{
      raf=requestAnimationFrame(draw);
      if(now-last < 1000/30) return;
      last=now;
      const canvas=canvasRef.current; const wrap=wrapRef.current;
      if(!canvas||!wrap) return;
      const dpr=Math.min(1.5, window.devicePixelRatio||1);
      const w=wrap.clientWidth, h=wrap.clientHeight;
      if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){ canvas.width=Math.floor(w*dpr); canvas.height=Math.floor(h*dpr); }
      const ctx=canvas.getContext("2d"); if(!ctx) return;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const s=settingsRef.current;
      const eng=engineRef.current;
      const t=now/1000 * s.speed;
      const cx=w/2, cy=h/2;
      const radius=Math.min(w,h)*0.38;
      const swayX=s.sway? Math.sin(t*0.7)* s.balance*0.6 : 0;
      const swayY=s.sway? Math.cos(t*0.5)* s.balance*0.4 : 0;
      if(s.trail){ ctx.fillStyle="rgba(0,0,0,0.18)"; ctx.fillRect(0,0,w,h); }
      else ctx.clearRect(0,0,w,h);
      const count=QUALITY_COUNT[s.quality];
      const isVideo=eng>50;
      const pointSize=Math.max(0.5, s.size*2.2);
      const alpha=Math.min(1, s.brightness/100);
      // deterministic scatter so 1200 points overlap like 100k
      for(let i=0;i<count;i++){
        const seed=i*127.1;
        const u=i/count;
        let x=0,y=0;
        if(!isVideo){
          const e=(eng-1)%50;
          const turns=1+ (e%6)*0.5;
          const petals=3+ (e%8);
          const a=u*Math.PI*2*turns + Math.sin(u*6+e)*0.35;
          const shape=e%10;
          let rr=radius;
          if(shape===0) rr=radius;
          else if(shape===1){ // heart
            const th=u*Math.PI*2; x=16*Math.pow(Math.sin(th),3); y=13*Math.cos(th)-5*Math.cos(2*th)-2*Math.cos(3*th)-Math.cos(4*th); x=x/16*radius*1.15; y=-y/16*radius*1.15;
          } else if(shape===2){ // star
            const th=u*Math.PI*2; const r2=radius*(0.45+0.55*Math.abs(Math.cos(th*2.5))); x=Math.cos(th)*r2; y=Math.sin(th)*r2;
          } else if(shape===3) rr=radius*(0.15+0.85*u);
          else if(shape===4){ // flower
            const th=u*Math.PI*2; const r2=radius*(0.55+0.4*Math.cos(th*petals)); x=Math.cos(th)*r2; y=Math.sin(th)*r2;
          } else if(shape===5){ // grid / diamond
            const gx=((i*37)%32)/32-0.5, gy=((i*53)%32)/32-0.5; x=gx*radius*1.7; y=gy*radius*1.7;
          } else if(shape===6){ // infinity
            const th=u*Math.PI*2; x=Math.cos(th)/(1+Math.sin(th)*Math.sin(th))*radius*1.05; y=Math.sin(th)*Math.cos(th)/(1+Math.sin(th)*Math.sin(th))*radius*1.05;
          } else if(shape===7){ // wave circle
            const th=u*Math.PI*2; const r2=radius*(0.82+0.18*Math.sin(th*6+e)); x=Math.cos(th)*r2; y=Math.sin(th)*r2;
          } else if(shape===8){ // spiral flower
            const th=u*Math.PI*2*3; const r2=radius*u*(0.7+0.3*Math.sin(th)); x=Math.cos(th)*r2; y=Math.sin(th)*r2;
          } else { // crescent / ring
            const th=u*Math.PI*2; const r2=radius*(0.88+0.12*Math.sin(th*3)); x=Math.cos(th)*r2 + radius*0.18; y=Math.sin(th)*r2;
          }
          if(shape!==1 && shape!==2 && shape!==4 && shape!==5 && shape!==6 && shape!==7 && shape!==8 && shape!==9){
            x=Math.cos(a)*rr; y=Math.sin(a)*rr;
          }
          // jitter / overlap
          x += Math.sin(seed)*radius*0.045; y += Math.cos(seed*1.3)*radius*0.045;
        } else {
          const v=(eng-51)%50;
          const mode=v%10;
          const a=u*Math.PI*2;
          if(mode===0){ const r2=radius*(0.3+0.6*Math.abs(Math.sin(t*0.8+u*3))); x=Math.cos(a+t)*r2; y=Math.sin(a+t)*r2; }
          else if(mode===1){ x=Math.cos(a)*radius*0.9 + Math.sin(t*2+u*9)*22; y=Math.sin(a*2+t)*radius*0.5; }
          else if(mode===2){ const r2=radius*(0.2+0.7*u); x=Math.cos(a*3+t*1.4)*r2; y=Math.sin(a*3+t*1.4)*r2; }
          else if(mode===3){ x=(u-0.5)*radius*1.8; y=Math.sin(u*12+t*3)*radius*0.55 + Math.cos(u*5-t)*14; }
          else if(mode===4){ const r2=radius*(0.55+0.35*Math.sin(t+u*6)); x=Math.cos(a*5+t)*r2; y=Math.sin(a*5+t)*r2; }
          else if(mode===5){ x=Math.cos(a+t)*radius*(0.7+0.3*Math.sin(t*2)); y=Math.sin(a-t)*radius*(0.7+0.3*Math.cos(t*2)); }
          else if(mode===6){ const r2=radius*Math.abs(Math.sin(t*0.6+u*Math.PI)); x=Math.cos(a)*r2; y=Math.sin(a)*r2; }
          else if(mode===7){ x=(Math.sin(a*2+t)*0.8+Math.cos(a+t)*0.3)*radius; y=(Math.cos(a*3-t)*0.8)*radius; }
          else if(mode===8){ x=Math.cos(a*4+t*2)*radius*0.85; y=Math.sin(a*4-t*2)*radius*0.85 + Math.sin(t*3+u*10)*18; }
          else { x=(u-0.5)*radius*1.6 + Math.sin(t+u*8)*26; y=(Math.random()-0.5)*4 + Math.cos(u*7-t*2)*radius*0.7; }
          x += Math.sin(seed+t)*8; y += Math.cos(seed*1.7-t)*8;
        }
        let rC=s.r,gC=s.g,bC=s.b;
        if(s.mode==="arco-iris"){ const hue=(s.hue + i*0.22 + t*22)%360; const c=`hsla(${hue},100%,${55+ (s.brightness-100)*0.15}%,${alpha})`; ctx.fillStyle=c; }
        else if(s.mode==="verde"){ ctx.fillStyle=`rgba(0,${180+ (i%60)},80,${alpha})`; }
        else if(s.mode==="azul"){ ctx.fillStyle=`rgba(60,${100+(i%80)},255,${alpha})`; }
        else if(s.mode==="rosa"){ ctx.fillStyle=`rgba(255,${80+(i%90)},190,${alpha})`; }
        else if(s.mode==="pb"){ const v2=150+(i%105); ctx.fillStyle=`rgba(${v2},${v2},${v2},${alpha})`; }
        else if(s.mode==="dourado"){ ctx.fillStyle=`rgba(255,${200+(i%55)},${(i%35)},${alpha})`; }
        else { ctx.fillStyle=`rgba(${rC},${gC},${bC},${alpha})`; }
        if(s.glow) ctx.shadowBlur=6; else ctx.shadowBlur=0;
        if(s.mode!=="arco-iris" && s.mode!=="dourado" && s.mode!=="verde" && s.mode!=="azul" && s.mode!=="rosa" && s.mode!=="pb") ctx.shadowColor=`rgb(${rC},${gC},${bC})`;
        else ctx.shadowColor="#ffd700";
        ctx.fillRect(cx+x+swayX, cy+y+swayY, pointSize, pointSize);
      }
      frames++; const now2=performance.now();
      if(now2-fpsTime>=1000){ setFps(Math.round(frames*1000/(now2-fpsTime))); frames=0; fpsTime=now2; }
    };
    raf=requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(raf);
  },[]);

  const patch=(p:Partial<Settings>)=>{ setSettings(s=>({...s,...p})); setSaveMsg(""); };
  const visibleEngines = Array.from({length:100},(_,i)=>i+1).filter(n=> filter==="todos" ? true : filter==="imagem" ? n<=50 : n>50);

  const saveSettings=async()=>{
    setSaveMsg("Salvando…");
    try{
      await api("records.create",{collection:"nanoboot_settings",value:settingsRef.current,idempotency_key:`nanoboot-${Date.now()}`});
      setSaveMsg("Salvo");
    }catch(e){ setSaveMsg(e instanceof Error? e.message : "Falha ao salvar"); }
  };

  const exportPNG=()=>{
    const c=canvasRef.current; if(!c) return;
    c.toBlob(b=>{ if(!b) return; const url=URL.createObjectURL(b); const a=document.createElement("a"); a.href=url; a.download="nanoboot.png"; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); },"image/png");
  };

  const toggleVideo=()=>{
    const c=canvasRef.current; if(!c) return;
    if(recording){
      recorderRef.current?.stop(); return;
    }
    try{
      const stream=(c as any).captureStream(30);
      const rec=new MediaRecorder(stream,{mimeType:"video/webm"});
      chunksRef.current=[];
      rec.ondataavailable=(e)=>{ if(e.data.size) chunksRef.current.push(e.data); };
      rec.onstop=()=>{
        const blob=new Blob(chunksRef.current,{type:"video/webm"});
        const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="nanoboot.webm"; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
        setRecording(false);
      };
      rec.start(); recorderRef.current=rec; setRecording(true);
    }catch{ setSaveMsg("Gravação não suportada neste navegador"); }
  };

  const slider=(label:string,value:number,min:number,max:number,step:number,onChange:(v:number)=>void,unit="")=>(
    <label className="block">
      <span className="flex justify-between text-[11px] tracking-wider text-neutral-400"><span>{label}</span><span className="text-white">{value}{unit}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))} aria-label={label} />
    </label>
  );

  return (
    <div data-safe-area-inset-root style={{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)"}} className="h-[100dvh] w-full bg-black text-white flex flex-col overflow-x-clip">
      {/* TOP */}
      <header data-safe-area-sticky-top style={{top:"var(--safe-area-inset-top)"}} className="sticky z-20 shrink-0 border-b border-neutral-800 bg-black px-2 py-2 sm:px-3">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[13px] sm:text-[15px] font-bold tracking-[0.12em] text-[#ffd700] whitespace-nowrap">NANOBOOT 100MIL <span className="text-white">TAMANHO 0.5</span></h1>
          <span className="text-[10px] border border-neutral-700 px-1.5 py-0.5 text-neutral-300">{fps} FPS • 100000 • {QUALITY_COUNT[settings.quality]} VISÍVEIS</span>
          <div className="flex flex-wrap gap-1.5 ml-auto">
            <button onClick={()=>setFilter("imagem")} className={`px-2.5 py-1.5 text-[11px] font-bold border ${filter==="imagem"?"bg-[#ffd700] text-black border-[#ffd700]":"border-neutral-700"}`}>50 IMAGEM</button>
            <button onClick={()=>setFilter("video")} className={`px-2.5 py-1.5 text-[11px] font-bold border ${filter==="video"?"bg-[#ffd700] text-black border-[#ffd700]":"border-neutral-700"}`}>50 VÍDEO</button>
            <button onClick={()=>setFilter("todos")} className={`px-2.5 py-1.5 text-[11px] font-bold border ${filter==="todos"?"bg-[#ffd700] text-black border-[#ffd700]":"border-neutral-700"}`}>100 TODOS</button>
            <button onClick={exportPNG} className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold bg-white text-black"><Camera size={13}/> GERAR IMAGEM</button>
            <button onClick={toggleVideo} className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold ${recording?"bg-red-600 text-white":"bg-[#ffd700] text-black"}`}><Video size={13}/> {recording?"PARAR VÍDEO":"GERAR VÍDEO"}</button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        {/* CANVAS */}
        <main className="flex-1 min-h-[52dvh] lg:min-h-0 relative flex flex-col min-w-0">
          <div ref={wrapRef} className="flex-1 relative bg-black overflow-hidden">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full block" aria-label={`Motor ${engine} de 100`} />
            <div className="absolute left-2 top-2 z-10 flex items-center gap-2">
              <span className="bg-black/80 border border-[#ffd700] px-2 py-1 text-[12px] font-bold text-[#ffd700]">MOTOR {engine} / 100</span>
              <span className="bg-black/80 border border-neutral-700 px-2 py-1 text-[11px]">{engine<=50?"IMAGEM":"VÍDEO"}</span>
            </div>
            <div className="absolute right-2 top-2 z-10 bg-black/80 border border-neutral-700 px-2 py-1 text-[11px]">MOTOR {String(engine).padStart(3,"0")}</div>
          </div>

          {/* BOTTOM MENU 1-100 */}
          <nav aria-label="Motores 1 a 100" className="shrink-0 border-t border-neutral-800 bg-black p-2">
            <div className="max-h-[112px] overflow-y-auto pr-1">
              <div className="flex flex-wrap gap-1">
                {visibleEngines.map(n=>(
                  <button key={n} onClick={()=>setEngine(n)} aria-pressed={engine===n}
                    className={`h-8 min-w-[38px] px-1 text-[12px] font-bold border ${engine===n?"bg-[#ffd700] text-black border-[#ffd700]":"border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-500"}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </nav>
        </main>

        {/* SIDE PANEL */}
        <aside className="w-full lg:w-[272px] shrink-0 border-t lg:border-t-0 lg:border-l border-neutral-800 bg-[#0a0a0a] overflow-y-auto">
          <div className="p-3 space-y-4">
            <div>
              <p className="text-[11px] font-bold tracking-widest text-[#ffd700] mb-2">CONTROLE</p>
              <div className="space-y-3">
                {slider("R",settings.r,0,255,1,v=>patch({r:v}))}
                {slider("G",settings.g,0,255,1,v=>patch({g:v}))}
                {slider("B",settings.b,0,255,1,v=>patch({b:v}))}
                {slider("MATIZ",settings.hue,0,360,1,v=>patch({hue:v}),"°")}
                {slider("BRILHO",settings.brightness,0,200,1,v=>patch({brightness:v}),"%")}
                {slider("TAMANHO",settings.size,0.1,3,0.1,v=>patch({size:v}))}
                {slider("VELOCIDADE",settings.speed,0,3,0.1,v=>patch({speed:v}))}
                {slider("BALANÇO",settings.balance,0,100,1,v=>patch({balance:v}))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-widest text-neutral-400 mb-2">ADAPTAÇÃO DE COR</p>
              <div className="flex flex-wrap gap-1.5">
                {MODES.map(m=>(
                  <button key={m.id} onClick={()=>patch({mode:m.id})} aria-pressed={settings.mode===m.id}
                    className={`px-2 py-1.5 text-[10px] font-bold border ${settings.mode===m.id?"bg-[#ffd700] text-black border-[#ffd700]":"border-neutral-700 text-neutral-300"}`}>{m.label}</button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-widest text-neutral-400 mb-2">QUALIDADE</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(["Performance","Equilibrado","Qualidade","Ultra"] as Quality[]).map(q=>(
                  <button key={q} onClick={()=>patch({quality:q})} aria-pressed={settings.quality===q}
                    className={`px-2 py-2 text-[11px] font-bold border ${settings.quality===q?"bg-white text-black border-white":"border-neutral-700 text-neutral-300"}`}>{q}</button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[12px]">
              {([["glow","BRILHO"],["trail","RASTRO"],["sway","BALANÇO"],["auto","AUTO"]] as const).map(([k,label])=>(
                <label key={k} className="flex items-center gap-2 border border-neutral-800 px-2 py-2 cursor-pointer">
                  <input type="checkbox" checked={settings[k]} onChange={e=>patch({[k]:e.target.checked} as any)} /> {label}
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button onClick={()=>patch({glow:true,trail:true,sway:true,auto:true})} className="flex items-center justify-center gap-1 bg-[#ffd700] text-black px-2 py-2.5 text-[11px] font-bold"><Zap size={14}/> ATIVAR TUDO</button>
              <button onClick={()=>patch({glow:false,trail:false,sway:false,auto:false})} className="flex items-center justify-center gap-1 border border-neutral-700 px-2 py-2.5 text-[11px] font-bold"><ZapOff size={14}/> DESATIVAR TUDO</button>
            </div>
            <button onClick={saveSettings} className="w-full flex items-center justify-center gap-2 bg-white text-black px-3 py-3 text-[12px] font-bold"><Save size={15}/> SALVAR</button>
            {saveMsg && <p role="status" className="text-[11px] text-center text-neutral-300 [overflow-wrap:anywhere]">{saveMsg}</p>}
            <button onClick={exportPNG} className="w-full flex items-center justify-center gap-2 border border-neutral-700 px-3 py-2.5 text-[11px] font-bold"><Download size={14}/> BAIXAR PNG DO CANVAS</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
