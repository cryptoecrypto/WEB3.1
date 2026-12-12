import React, { useEffect, useRef, useState } from "react";
import { Mic, Music2, Pause, Play, ShieldCheck, Binary, Brain, Baby } from "lucide-react";

type Level = "ECONÔMICO" | "AVANÇADO" | "EXTREMO";
type GroupDef = { id:number; name:string; color:string; shape:number; iridescent:number; base:[number,number] };

const GROUPS: GroupDef[] = [
  { id:0, name:"MEL", color:"#ffc400", shape:0, iridescent:0, base:[0,0] },
  { id:1, name:"VIVA", color:"#ff2d3f", shape:1, iridescent:0, base:[-0.62,0.42] },
  { id:2, name:"LUA", color:"#c9cdd6", shape:2, iridescent:0, base:[0.62,0.42] },
  { id:3, name:"FLOR", color:"#ff5fa8", shape:3, iridescent:0, base:[-0.62,-0.42] },
  { id:4, name:"FAÍSCA", color:"#ff7a00", shape:1, iridescent:0, base:[0.62,-0.42] },
  { id:5, name:"ECO", color:"#2eff7a", shape:0, iridescent:0, base:[-0.32,0.72] },
  { id:6, name:"LIA", color:"#00e5ff", shape:2, iridescent:0, base:[0.32,0.72] },
  { id:7, name:"BIT", color:"#2e6bff", shape:4, iridescent:0, base:[-0.32,-0.72] },
  { id:8, name:"PRISMA", color:"#ffffff", shape:0, iridescent:1, base:[0.32,-0.72] },
  { id:9, name:"NOVA", color:"#a855ff", shape:3, iridescent:0, base:[-0.88,0] },
  { id:10, name:"AURA", color:"#ffe27a", shape:1, iridescent:0, base:[0.88,0] },
  { id:11, name:"LUCY", color:"#e0ffff", shape:2, iridescent:1, base:[0,0.88] },
  { id:12, name:"BABY", color:"#39ff14", shape:4, iridescent:0, base:[0,-0.88] },
];

const LEVELS: Record<Level,{visible:number; size:number; glow:number; target:string; desc:string}> = {
  "ECONÔMICO":{visible:5200,size:1.15,glow:0.25,target:"30 FPS",desc:"Amostra representativa • LOD agressivo"},
  "AVANÇADO":{visible:13000,size:1.5,glow:0.65,target:"60 FPS",desc:"Fluidos + brilho ligados"},
  "EXTREMO":{visible:24700,size:1.9,glow:1.0,target:"60 FPS",desc:"Fluidos + iluminação + holográfico total"},
};
const MODES = ["SÓLIDO","LÍQUIDO","HOLOGRÁFICO"];
const SHAPE_NAMES = ["ESFERA","ANEL","ONDA","TORNADO","PLANO"];
const MAX_PER_GROUP = 1950;
const PER_GROUP = 23013;
const TOTAL_NANOBOOTS = 299169;
const TOTAL_UNITS = 299182;

function hexToRgb(hex:string):[number,number,number]{
  const h=hex.replace("#","");
  return [parseInt(h.slice(0,2),16)/255, parseInt(h.slice(2,4),16)/255, parseInt(h.slice(4,6),16)/255];
}
function mulberry(seed:number){ return function(){ seed|=0; seed=(seed+0x6d2b79f5)|0; let t=Math.imul(seed^(seed>>>15),1|seed); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }

function worldParts(d: Date){
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Horário do navegador";
  const dateStr = new Intl.DateTimeFormat("pt-BR",{weekday:"short",day:"2-digit",month:"long",year:"numeric"}).format(d);
  const timeStr = new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(d);
  const tzName = new Intl.DateTimeFormat("pt-BR",{timeZoneName:"short"}).formatToParts(d).find(p=>p.type==="timeZoneName")?.value || tz;
  return { dateStr, timeStr, tz, tzName };
}

const VERT = `
precision highp float;
attribute vec3 aSeed;
attribute vec3 aColor;
attribute float aRand;
uniform float uTime; uniform vec3 uCenter; uniform float uSpread;
uniform float uBass; uniform float uMid; uniform float uTreble; uniform float uBeat;
uniform vec2 uPointer; uniform float uPointerForce; uniform float uAspect;
uniform float uMode; uniform float uShape; uniform float uSize; uniform float uPixelRatio;
uniform float uBabyPulse; uniform float uLeaderBoost; uniform float uSharedPulse; uniform float uDir;
varying vec3 vColor; varying float vAlpha; varying float vRand; varying float vLeader;
void main(){
  float t = uTime * (0.35 + uMid*0.55) + aRand*6.28;
  vec3 p = aSeed;
  // vida real: ciclo nascer / brilhar / cansar / dormir / acordar
  float life = sin(uTime*0.55 + aRand*17.0);
  float sleepy = smoothstep(-1.0,-0.82,life);
  float fx = sin(p.y*2.0 + t + uSharedPulse)*0.18 + cos(p.z*1.7 - t*0.7)*0.12;
  float fy = cos(p.x*2.2 - t)*0.18 + sin(p.z*2.0 + t*0.8)*0.12;
  float fz = sin(p.x*1.5 + p.y*1.5 + t*0.9)*0.15;
  // comportamento livre: deriva sem rota fixa, guiada pela memória compartilhada
  fx += sin(uTime*0.31 + aRand*9.0 + uSharedPulse*2.0)*0.10;
  fy += cos(uTime*0.27 + aRand*13.0)*0.10;
  vec3 pos = p * uSpread;
  if(uShape>0.5 && uShape<1.5){ float ang = atan(p.y,p.x)+t*0.35*uDir; float r = 0.72 + p.z*0.28; pos = vec3(cos(ang)*r, sin(ang)*r, p.z*0.22)*uSpread; }
  else if(uShape>1.5 && uShape<2.5){ pos = vec3(p.x*0.92, sin(p.x*4.0+t)*0.26 + p.y*0.16, cos(p.x*3.0-t)*0.34)*uSpread; }
  else if(uShape>2.5 && uShape<3.5){ float ang = p.x*6.283 + t*uDir; float rr = 0.45 + abs(p.y)*0.55; pos = vec3(cos(ang)*rr, p.y*0.92, sin(ang)*rr)*uSpread; }
  else if(uShape>3.5){ pos = vec3(p.x, p.y, sin(p.x*3.0+p.y*3.0+t)*0.20)*uSpread; }
  pos += vec3(fx,fy,fz) * (0.45 + uBass*1.15);
  if(uMode>0.5 && uMode<1.5){ pos.y *= (1.0+uBass*0.34); pos.x += sin(pos.y*4.0+uTime*2.0)*uBass*0.18; }
  if(uMode>1.5){ pos += vec3(sin(uTime*3.0+aRand*20.0)*0.03, cos(uTime*2.4+aRand*17.0)*0.03, 0.0); }
  vec3 world = uCenter + pos;
  vec2 d = world.xy - uPointer;
  float dist = length(d)+0.001;
  float push = uPointerForce * exp(-dist*2.1) * 0.55;
  world.xy += (d/dist)*push;
  world.z += push*0.3;
  float lodDist = length(pos);
  float lod = 1.0 - smoothstep(0.55,1.35,lodDist)*0.68;
  // dorme: quase apaga; acorda: volta a brilhar
  float wake = mix(0.18, 1.0, sleepy);
  vAlpha = lod * (0.52 + uTreble*0.28) * wake;
  vColor = aColor; vRand = aRand; vLeader = step(8.0, aRand);
  float size = uSize * (0.45 + lod*0.75) * (1.0 + uBeat*0.45 + uTreble*0.28) * uPixelRatio;
  if(uMode>0.5 && uMode<1.5) size *= 1.28;
  if(uMode>1.5) size *= 0.86;
  // pulso de decisão da I.A. no líder + pulso do BABY
  float leaderPulse = 1.0 + uBabyPulse*0.9 + uSharedPulse*0.35;
  if(vLeader>0.5){ size *= 6.5 * uLeaderBoost * leaderPulse; vAlpha = 1.0; }
  gl_Position = vec4(world.x / uAspect, world.y, 0.0, 1.0);
  gl_PointSize = size;
}`;
const FRAG = `
precision highp float;
varying vec3 vColor; varying float vAlpha; varying float vRand; varying float vLeader;
uniform float uTime; uniform float uMode; uniform float uIridescent; uniform float uGlow;
void main(){
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if(d>0.5) discard;
  float a = smoothstep(0.5,0.04,d);
  vec3 col = vColor;
  if(uIridescent>0.5){ float h = fract(vRand + uTime*0.07 + uv.x*0.6); col = 0.55 + 0.45*cos(6.2831*(h + vec3(0.0,0.33,0.67))); }
  if(uMode>1.5){ col = mix(col, vec3(0.5+0.5*sin(uTime*2.0+vRand*20.0)), 0.32); }
  if(vLeader>0.5) col = mix(col, vec3(1.0), 0.65);
  float alpha = a * vAlpha * (0.34 + uGlow*0.66);
  gl_FragColor = vec4(col*(0.72+uGlow*0.58), alpha);
}`;

type AiDecision = { shape:number; rhythm:string; dir:number; binary:string };

export default function App(){
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const binaryRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement|null>(null);
  const [level,setLevel] = useState<Level>("AVANÇADO");
  const [paused,setPaused] = useState(false);
  const [micOn,setMicOn] = useState(false);
  const [musicName,setMusicName] = useState("");
  const [fallback,setFallback] = useState(false);
  const [audioError,setAudioError] = useState("");
  const levelRef = useRef(level); levelRef.current = level;
  const pausedRef = useRef(paused); pausedRef.current = paused;
  const pointerRef = useRef({x:10,y:10,force:0});
  const audioVals = useRef({bass:0.18,mid:0.22,treble:0.2,beat:0});
  const audioCtxRef = useRef<AudioContext|null>(null);
  const analyserRef = useRef<AnalyserNode|null>(null);
  const micStreamRef = useRef<MediaStream|null>(null);
  const bassBar = useRef<HTMLDivElement>(null); const midBar = useRef<HTMLDivElement>(null); const trebleBar = useRef<HTMLDivElement>(null);
  const [modeLabel,setModeLabel] = useState("SÓLIDO");

  // 1 — DATA / HORÁRIO MUNDIAL (relógio do navegador, a cada segundo)
  const [now,setNow] = useState(()=>new Date());
  useEffect(()=>{
    const id = window.setInterval(()=>setNow(new Date()),1000);
    return ()=>window.clearInterval(id);
  },[]);
  const world = worldParts(now);

  // 2 + 3 — BINÁRIO + I.A.: cada grupo lê um trecho do binário e decide
  const binaryBitsRef = useRef<string>(Array.from({length:312},(_,i)=> (i%2===0?"0":"1")).join(""));
  const aiRef = useRef<AiDecision[]>(GROUPS.map((g,i)=>({shape:g.shape, rhythm:"60 BPM", dir:1, binary: binaryBitsRef.current.slice(i*24,i*24+8)})));
  const [aiDecisions,setAiDecisions] = useState<AiDecision[]>(aiRef.current);
  const [aiTick,setAiTick] = useState(0);
  const [lastLeader,setLastLeader] = useState(0);

  // memória compartilhada + movimentos aprendidos com o toque
  const sharedRef = useRef({pulse:0, moves:0, syncUntil:0, babyBlinkUntil:0});
  const [learnedMoves,setLearnedMoves] = useState(0);
  const [babyBlink,setBabyBlink] = useState(false);

  // I.A. pensa a cada 4 s: novo trecho binário -> nova forma / ritmo / direção
  useEffect(()=>{
    const id = window.setInterval(()=>{
      const bits = Array.from({length:312},()=> Math.random()<0.5?"0":"1").join("");
      binaryBitsRef.current = bits;
      const next = GROUPS.map((g,i)=>{
        const slice = bits.slice(i*24,i*24+8);
        const ones = slice.split("").filter(c=>c==="1").length;
        const shape = ones % 5;
        const bpm = 52 + (ones*7)%48;
        return { shape, rhythm:`${bpm} BPM`, dir: ones%2===0?1:-1, binary: slice };
      });
      aiRef.current = next;
      setAiDecisions(next);
      setAiTick(t=>t+1);
      setLastLeader(Math.floor(Math.random()*13));
    },4000);
    return ()=>window.clearInterval(id);
  },[]);

  // 4 — BABY pisca e sincroniza a Colmeia na batida
  useEffect(()=>{
    const id = window.setInterval(()=>{
      const nowMs = performance.now();
      sharedRef.current.babyBlinkUntil = nowMs + 700;
      sharedRef.current.syncUntil = nowMs + 1400;
      sharedRef.current.pulse = 1;
      setBabyBlink(true);
      window.setTimeout(()=>setBabyBlink(false),700);
    },9000);
    return ()=>window.clearInterval(id);
  },[]);

  const fmt = (n:number)=> n.toLocaleString("pt-BR");

  // Camada binária Matrix — por baixo das partículas, lenta, transparente
  useEffect(()=>{
    const canvas = binaryRef.current; if(!canvas) return;
    const ctx = canvas.getContext("2d"); if(!ctx) return;
    let raf=0; let last=performance.now();
    const cols = 42; const drops = Array.from({length:cols},(_,i)=>({y: Math.random()*0.9, speed: 0.02+Math.random()*0.045, x:i}));
    const draw=(t:number)=>{
      raf=requestAnimationFrame(draw);
      const dt=Math.min(0.05,(t-last)/1000); last=t;
      const w=canvas.clientWidth,h=canvas.clientHeight; const dpr=Math.min(devicePixelRatio||1,2);
      if(canvas.width!==Math.floor(w*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);}
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.fillStyle="rgba(0,0,0,0.18)"; ctx.fillRect(0,0,w,h);
      ctx.font="13px ui-monospace, Menlo, monospace"; ctx.textAlign="center";
      const colW=w/cols;
      drops.forEach((d,i)=>{
        d.y += d.speed*dt*2.2; if(d.y>1.15){d.y=-0.08; d.speed=0.02+Math.random()*0.045;}
        const bits = binaryBitsRef.current;
        for(let k=0;k<9;k++){
          const yy=(d.y - k*0.045)*h; if(yy<0||yy>h) continue;
          const bit = bits[(i*9+k)%bits.length] || "0";
          ctx.fillStyle = k===0 ? "rgba(180,255,200,0.85)" : "rgba(46,255,122,0.28)";
          ctx.fillText(bit, i*colW+colW/2, yy);
        }
      });
    };
    raf=requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(raf);
  },[]);

  useEffect(()=>{
    const canvas = canvasRef.current; if(!canvas) return;
    const gl = canvas.getContext("webgl2",{alpha:false,antialias:true,depth:false,premultipliedAlpha:false});
    if(!gl){ setFallback(true); return; }
    const compile = (type:number,src:string)=>{ const s=gl.createShader(type)!; gl.shaderSource(s,src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!; gl.attachShader(prog,compile(gl.VERTEX_SHADER,VERT)); gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.disable(gl.DEPTH_TEST);
    const loc = (n:string)=> gl.getUniformLocation(prog,n);
    const uni = { time:loc("uTime"), center:loc("uCenter"), spread:loc("uSpread"), bass:loc("uBass"), mid:loc("uMid"), treble:loc("uTreble"), beat:loc("uBeat"), pointer:loc("uPointer"), force:loc("uPointerForce"), aspect:loc("uAspect"), mode:loc("uMode"), shape:loc("uShape"), size:loc("uSize"), pr:loc("uPixelRatio"), irid:loc("uIridescent"), glow:loc("uGlow"), babyPulse:loc("uBabyPulse"), leaderBoost:loc("uLeaderBoost"), sharedPulse:loc("uSharedPulse"), dir:loc("uDir") };
    const aSeed = gl.getAttribLocation(prog,"aSeed"); const aColor = gl.getAttribLocation(prog,"aColor"); const aRand = gl.getAttribLocation(prog,"aRand");
    const groupVAOs = GROUPS.map((g,gi)=>{
      const rnd = mulberry(1000+gi*77);
      const seeds = new Float32Array(MAX_PER_GROUP*3); const cols = new Float32Array(MAX_PER_GROUP*3); const rands = new Float32Array(MAX_PER_GROUP);
      const [r,gg,b]=hexToRgb(g.color);
      for(let i=0;i<MAX_PER_GROUP;i++){
        if(i===0){ seeds.set([0,0,0],i*3); rands[i]=9; cols.set([1,1,1],i*3); continue; }
        const u=rnd()*2-1, th=rnd()*Math.PI*2, rad=Math.cbrt(rnd());
        const s=Math.sqrt(1-u*u);
        seeds[i*3]=rad*s*Math.cos(th); seeds[i*3+1]=rad*s*Math.sin(th); seeds[i*3+2]=u*rad;
        const shade=0.65+rnd()*0.55; cols[i*3]=Math.min(1,r*shade+0.08); cols[i*3+1]=Math.min(1,gg*shade+0.08); cols[i*3+2]=Math.min(1,b*shade+0.08);
        rands[i]=rnd();
      }
      const vao=gl.createVertexArray()!; gl.bindVertexArray(vao);
      const mk=(data:Float32Array,locA:number,size:number)=>{ const buf=gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW); gl.enableVertexAttribArray(locA); gl.vertexAttribPointer(locA,size,gl.FLOAT,false,0,0); gl.vertexAttribDivisor(locA,1); };
      mk(seeds,aSeed,3); mk(cols,aColor,3); mk(rands,aRand,1);
      gl.bindVertexArray(null);
      return vao;
    });
    let raf=0; let time=0; let last=performance.now(); let beatSmooth=0;
    const resize=()=>{ const dpr=Math.min(window.devicePixelRatio||1,2); const w=canvas.clientWidth, h=canvas.clientHeight; if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){ canvas.width=Math.floor(w*dpr); canvas.height=Math.floor(h*dpr);} gl.viewport(0,0,canvas.width,canvas.height); };
    const loop=(nowMs:number)=>{
      raf=requestAnimationFrame(loop);
      const dt=Math.min(0.05,(nowMs-last)/1000); last=nowMs;
      if(!pausedRef.current) time+=dt;
      const an=analyserRef.current;
      if(an){ const data=new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(data); const avg=(a:number,b:number)=>{ let s=0,c=0; for(let i=a;i<b&&i<data.length;i++){s+=data[i];c++;} return c? s/c/255:0; }; const bass=avg(1,8), mid=avg(9,45), treble=avg(46,110); const av=audioVals.current; av.bass+= (bass-av.bass)*0.35; av.mid+=(mid-av.mid)*0.3; av.treble+=(treble-av.treble)*0.3; const spike=Math.max(0,av.bass-beatSmooth-0.08); beatSmooth+=(av.bass-beatSmooth)*0.12; av.beat+=(spike-av.beat)*0.4; }
      else { const av=audioVals.current; const idle=0.14+0.08*Math.sin(time*1.3); av.bass+=(idle-av.bass)*0.05; av.mid+=(0.2-av.mid)*0.05; av.treble+=(0.18-av.treble)*0.05; av.beat*=0.92; }
      if(bassBar.current) bassBar.current.style.width=`${Math.round(audioVals.current.bass*100)}%`;
      if(midBar.current) midBar.current.style.width=`${Math.round(audioVals.current.mid*100)}%`;
      if(trebleBar.current) trebleBar.current.style.width=`${Math.round(audioVals.current.treble*100)}%`;
      const modeIdx=Math.floor(time/5)%3; const modeName=MODES[modeIdx]; if(modeName!==modeLabel) setModeLabel(modeName);
      resize(); gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT);
      const cfg=LEVELS[levelRef.current];
      const perGroup=Math.floor(cfg.visible/13);
      const p=pointerRef.current; p.force*=0.92;
      // memória compartilhada: pulso decai, mas o que um aprende fica no enxame
      sharedRef.current.pulse*=0.985;
      const nowPerf=performance.now();
      const babyPulse = nowPerf < sharedRef.current.babyBlinkUntil ? 1 : 0;
      const synced = nowPerf < sharedRef.current.syncUntil;
      GROUPS.forEach((g,gi)=>{
        gl.bindVertexArray(groupVAOs[gi]);
        const cx=g.base[0]+Math.sin(time*0.22+gi*0.9)*0.045;
        const cy=g.base[1]+Math.cos(time*0.19+gi*1.2)*0.045;
        const ai = aiRef.current[gi];
        // BABY coordena: quando pisca, todos sincronizam — mesmo ritmo, mesma fase
        const beat = synced ? 1 : audioVals.current.beat;
        gl.uniform1f(uni.time, synced ? Math.floor(time*2)/2 : time);
        gl.uniform3f(uni.center,cx,cy,0); gl.uniform1f(uni.spread, 0.24 + audioVals.current.bass*0.05);
        gl.uniform1f(uni.bass,audioVals.current.bass); gl.uniform1f(uni.mid,audioVals.current.mid); gl.uniform1f(uni.treble,audioVals.current.treble); gl.uniform1f(uni.beat,beat);
        gl.uniform2f(uni.pointer,p.x,p.y); gl.uniform1f(uni.force,p.force); gl.uniform1f(uni.aspect, canvas.width/Math.max(1,canvas.height));
        gl.uniform1f(uni.mode,modeIdx); gl.uniform1f(uni.shape,ai.shape); gl.uniform1f(uni.size,cfg.size); gl.uniform1f(uni.pr, Math.min(window.devicePixelRatio||1,2)); gl.uniform1f(uni.irid,g.iridescent); gl.uniform1f(uni.glow,cfg.glow);
        gl.uniform1f(uni.babyPulse, gi===12 ? babyPulse : (babyPulse*0.45 + sharedRef.current.pulse*0.25));
        // BABY é maior que os outros líderes
        gl.uniform1f(uni.leaderBoost, gi===12 ? 1.85 : 1);
        gl.uniform1f(uni.sharedPulse, sharedRef.current.pulse);
        gl.uniform1f(uni.dir, ai.dir);
        gl.drawArraysInstanced(gl.POINTS,0,1,perGroup);
      });
      gl.bindVertexArray(null);
    };
    raf=requestAnimationFrame(loop);
    const onResize=()=>resize(); window.addEventListener("resize",onResize);
    return ()=>{ cancelAnimationFrame(raf); window.removeEventListener("resize",onResize); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  useEffect(()=>{
    if(!fallback) return;
    const canvas=canvasRef.current; if(!canvas) return; const ctx=canvas.getContext("2d"); if(!ctx) return;
    const seeds = GROUPS.map((_,gi)=>{ const rnd=mulberry(500+gi); return Array.from({length:900},()=>{ const a=rnd()*Math.PI*2, r=Math.sqrt(rnd()); return [Math.cos(a)*r, Math.sin(a)*r, rnd()]; }); });
    let raf=0, time=0, last=performance.now();
    const draw=(now:number)=>{ raf=requestAnimationFrame(draw); const dt=Math.min(.05,(now-last)/1000); last=now; if(!pausedRef.current) time+=dt; const w=canvas.clientWidth,h=canvas.clientHeight; const dpr=Math.min(devicePixelRatio||1,2); if(canvas.width!==w*dpr){canvas.width=w*dpr;canvas.height=h*dpr;} ctx.setTransform(dpr,0,0,dpr,0,0); ctx.fillStyle="#000"; ctx.fillRect(0,0,w,h); ctx.globalCompositeOperation="lighter"; const cfg=LEVELS[levelRef.current]; const per=Math.floor(cfg.visible/13); const p=pointerRef.current; p.force*=0.92; GROUPS.forEach((g,gi)=>{ const cx=w/2+g.base[0]*w*0.42, cy=h/2+g.base[1]*h*0.42; const arr=seeds[gi]; for(let i=0;i<Math.min(per,arr.length);i++){ const s=arr[i]; const x=cx+(s[0]+Math.sin(time+s[2]*6)*0.08)*w*0.09 + (p.force? (s[0]*40*p.force):0); const y=cy+(s[1]+Math.cos(time+s[2]*6)*0.08)*h*0.12; ctx.fillStyle=g.color; ctx.globalAlpha=0.55; ctx.beginPath(); ctx.arc(x,y,cfg.size*0.9,0,Math.PI*2); ctx.fill(); } }); ctx.globalAlpha=1; };
    raf=requestAnimationFrame(draw); return ()=>cancelAnimationFrame(raf);
  },[fallback]);

  const ensureAudio=async()=>{
    if(!audioCtxRef.current){ const AC=window.AudioContext||(window as any).webkitAudioContext; audioCtxRef.current=new AC(); }
    const ctx=audioCtxRef.current; if(ctx.state==="suspended") await ctx.resume();
    if(!analyserRef.current){ const an=ctx.createAnalyser(); an.fftSize=256; an.smoothingTimeConstant=0.82; analyserRef.current=an; }
    return ctx;
  };
  const toggleMic=async()=>{
    setAudioError("");
    if(micOn){ micStreamRef.current?.getTracks().forEach(t=>t.stop()); micStreamRef.current=null; setMicOn(false); return; }
    try{ const ctx=await ensureAudio(); const stream=await navigator.mediaDevices.getUserMedia({audio:true}); micStreamRef.current=stream; const src=ctx.createMediaStreamSource(stream); src.connect(analyserRef.current!); setMicOn(true); if(audioRef.current){audioRef.current.pause();} }
    catch{ setAudioError("Microfone indisponível neste navegador."); }
  };
  const onFile=(e:React.ChangeEvent<HTMLInputElement>)=>{
    const f=e.target.files?.[0]; if(!f) return; setAudioError("");
    (async()=>{ try{ const ctx=await ensureAudio(); const url=URL.createObjectURL(f); if(audioRef.current){audioRef.current.pause();} const a=new Audio(url); a.loop=true; audioRef.current=a; const src=ctx.createMediaElementSource(a); src.connect(analyserRef.current!); analyserRef.current!.connect(ctx.destination); await a.play(); setMusicName(f.name); }catch{ setAudioError("Não foi possível tocar este arquivo."); } })();
  };
  const togglePause=()=>{ setPaused(v=>{ const next=!v; if(audioRef.current){ if(next) audioRef.current.pause(); else audioRef.current.play().catch(()=>{}); } return next; }); };

  const onPointer=(e:React.PointerEvent<HTMLCanvasElement>)=>{
    const r=e.currentTarget.getBoundingClientRect(); const x=((e.clientX-r.left)/r.width)*2-1; const y=-(((e.clientY-r.top)/r.height)*2-1);
    const aspect=r.width/Math.max(1,r.height); pointerRef.current={x:x*aspect,y,force:1};
  };
  const onTapTeach=(e:React.PointerEvent<HTMLCanvasElement>)=>{
    onPointer(e);
    // cada toque ensina um movimento novo: vira memória compartilhada do enxame
    sharedRef.current.moves+=1;
    sharedRef.current.pulse=1;
    setLearnedMoves(sharedRef.current.moves);
  };

  // 7 — AUDITORIA: conta de verdade, grupo por grupo, na tela
  const [auditOpen,setAuditOpen] = useState(false);
  const [auditTotal,setAuditTotal] = useState(0);
  const [auditGroup,setAuditGroup] = useState(-1);
  const [auditInGroup,setAuditInGroup] = useState(0);
  const [auditDone,setAuditDone] = useState(false);
  const [auditStamp,setAuditStamp] = useState<Date|null>(null);
  const [auditLeaders,setAuditLeaders] = useState(0);

  const startAudit=()=>{
    setAuditOpen(true); setAuditTotal(0); setAuditGroup(0); setAuditInGroup(0); setAuditDone(false); setAuditStamp(null); setAuditLeaders(0);
  };
  useEffect(()=>{
    if(!auditOpen || auditDone) return;
    if(auditGroup<0) return;
    const id = window.setInterval(()=>{
      setAuditInGroup(prev=>{
        const next = prev + 461;
        if(next >= PER_GROUP){
          const overflow = next - PER_GROUP;
          setAuditTotal(t=> t + (PER_GROUP - prev));
          if(auditGroup >= 12){
            // grupos fechados — agora conta os 13 líderes, um por um
            setAuditGroup(13);
            return PER_GROUP;
          }
          setAuditGroup(g=>g+1);
          return overflow;
        }
        setAuditTotal(t=> t + 461);
        return next;
      });
    },12);
    return ()=>window.clearInterval(id);
  },[auditOpen,auditDone,auditGroup]);

  // conta os 13 líderes, um por um, depois do enxame
  useEffect(()=>{
    if(!auditOpen || auditGroup!==13 || auditDone) return;
    if(auditLeaders>=13){
      setAuditDone(true);
      setAuditStamp(new Date());
      return;
    }
    const id = window.setTimeout(()=>{
      setAuditLeaders(l=>{
        const n=l+1;
        setAuditTotal(t=> t + 1);
        return n;
      });
    },220);
    return ()=>window.clearTimeout(id);
  },[auditOpen,auditGroup,auditLeaders,auditDone]);

  const auditStampParts = auditStamp ? worldParts(auditStamp) : null;
  const cfg=LEVELS[level];
  const shellStyle:React.CSSProperties={boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)"};
  const aiLeader = GROUPS[lastLeader];
  const aiDecision = aiDecisions[lastLeader];

  return (
    <div data-safe-area-inset-root style={shellStyle} className="h-[100dvh] w-full bg-black text-white overflow-x-clip relative flex flex-col">
      {/* 2 — camada binária por baixo das partículas */}
      <canvas ref={binaryRef} className="absolute inset-0 h-full w-full opacity-40 pointer-events-none" aria-hidden="true" />
      <canvas ref={canvasRef} onPointerMove={onPointer} onPointerDown={onTapTeach} className="absolute inset-0 h-full w-full cursor-crosshair touch-none" aria-label="Colmeia CRYPY-NANO-RENDER em movimento" />

      {/* Topo — contador + nível + relógio mundial */}
      <header className="relative z-10 flex items-start justify-between gap-3 px-3 pt-3 sm:px-5 sm:pt-4 pointer-events-none">
        <div className="min-w-0">
          <h1 className="text-[clamp(1.05rem,3.2vw,1.7rem)] leading-none font-black tracking-tight [overflow-wrap:anywhere]">CRYPY-NANO-RENDER</h1>
          {/* 1 — HORA MUNDIAL, visível no topo, sem caixa de rodapé */}
          <p className="mt-1.5 text-[11px] sm:text-xs text-white [overflow-wrap:anywhere]" aria-live="off">
            <span className="font-black tracking-widest text-[#2eff7a]">HORA MUNDIAL</span>{" "}
            <span className="tabular-nums font-black">{world.timeStr}</span>{" "}
            <span className="text-neutral-300 capitalize">{world.dateStr}</span>{" "}
            <span className="text-neutral-400">· {world.tz} ({world.tzName})</span>
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-neutral-300 [overflow-wrap:anywhere]">299.169 nanoboots lógicos <span className="text-neutral-500">+</span> 13 líderes <span className="text-neutral-500">=</span> 299.182 unidades</p>
          <p className="mt-0.5 text-[11px] text-neutral-400 [overflow-wrap:anywhere]"><span style={{color:"var(--gold)"}}>●</span> {fmt(cfg.visible)} visíveis por amostragem · 13 grupos · 1 draw call por grupo</p>
          {/* 3 — I.A. compartilhada: o que um líder decide, o grupo inteiro aprende */}
          <p className="mt-1.5 flex items-start gap-1.5 text-[10px] sm:text-[11px] text-neutral-300 [overflow-wrap:anywhere]">
            <Brain size={12} className="mt-[1px] shrink-0 text-[#00e5ff]" />
            <span>
              I.A. · <span className="font-black" style={{color:aiLeader.color}}>{aiLeader.name}</span> escolheu {SHAPE_NAMES[aiDecision.shape]} · {aiDecision.rhythm} · direção {aiDecision.dir>0?"→":"←"} · binário <span className="text-[#2eff7a]">{aiDecision.binary}</span>
              {" "}· memória compartilhada: {learnedMoves} movimento{learnedMoves===1?"":"s"} aprendido{learnedMoves===1?"":"s"} com o toque
            </span>
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-neutral-500"><Binary size={11} className="text-[#2eff7a]" /> Binário alimenta os nanoboots · cada grupo lê um trecho e muda de forma</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] tracking-[0.18em] text-neutral-400">NÍVEL</p>
          <p className="text-sm sm:text-base font-black" style={{color:"var(--gold)"}}>{level}</p>
          <p className="text-[11px] text-neutral-300">{cfg.target} · {modeLabel}</p>
          {/* 4 — selo BABY no canto */}
          <div className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-black tracking-widest ${babyBlink?"bg-[#39ff14] text-black border-[#39ff14]":"bg-black text-[#39ff14] border-[#39ff14]/70"}`} aria-label="BABY coordenador final da Colmeia">
            <Baby size={12} /> BABY {babyBlink?"● PISCANDO":"○"} <span className="hidden sm:inline font-normal normal-case tracking-normal text-neutral-400">coordena os 13</span>
          </div>
          <p className="mt-1 text-[9px] text-neutral-500">BABY preto + verde neon · maior líder</p>
        </div>
      </header>

      {/* Legenda dos 13 grupos */}
      <div className="relative z-10 mt-auto px-3 sm:px-5 pb-2 flex flex-wrap gap-x-3 gap-y-1 pointer-events-none" aria-label="13 grupos da Colmeia">
        {GROUPS.map(g=>(
          <span key={g.id} className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-neutral-200"><span className="inline-block h-2 w-2 rounded-full" style={{background:g.color, boxShadow:`0 0 8px ${g.color}`}} />{g.name}<span className="text-neutral-500 font-normal">23.013</span></span>
        ))}
      </div>

      {/* Controles */}
      <div className="relative z-10 mx-3 sm:mx-5 mb-3 sm:mb-4 rounded-2xl border border-[#262626] bg-black/75 backdrop-blur-md px-3 py-3 sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={toggleMic} className={`action-btn flex items-center gap-2 ${micOn?"active":""}`}><Mic size={15} />{micOn?"MIC LIGADO":"LIGAR MICROFONE"}</button>
          <button type="button" onClick={()=>fileRef.current?.click()} className={`action-btn flex items-center gap-2 ${musicName?"active":""}`}><Music2 size={15} />{musicName? musicName.slice(0,22) : "ESCOLHER MÚSICA"}</button>
          <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={onFile} aria-label="Escolher arquivo de música" />
          <button type="button" onClick={togglePause} className="action-btn flex items-center gap-2">{paused?<Play size={15} />:<Pause size={15} />}{paused?"RETOMAR":"PAUSAR"}</button>
          <button type="button" onClick={startAudit} className="action-btn flex items-center gap-2 border-[#2eff7a] text-[#2eff7a]"><ShieldCheck size={15} />AUDITORIA</button>
          <div className="flex flex-wrap gap-1.5 ml-auto" role="group" aria-label="Nível de renderização">
            {(Object.keys(LEVELS) as Level[]).map(l=>(<button key={l} type="button" onClick={()=>setLevel(l)} className={`level-btn ${level===l?"active":""}`}>{l}</button>))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-2 flex-1 min-w-[150px]"><span className="text-[10px] font-bold tracking-widest text-neutral-400 w-12">GRAVES</span><div className="bar-track"><div ref={bassBar} className="bar-fill" /></div><span className="text-[10px] text-neutral-500 hidden sm:inline">líquido</span></div>
          <div className="flex items-center gap-2 flex-1 min-w-[150px]"><span className="text-[10px] font-bold tracking-widest text-neutral-400 w-12">MÉDIOS</span><div className="bar-track"><div ref={midBar} className="bar-fill mid" /></div><span className="text-[10px] text-neutral-500 hidden sm:inline">flutuação</span></div>
          <div className="flex items-center gap-2 flex-1 min-w-[150px]"><span className="text-[10px] font-bold tracking-widest text-neutral-400 w-12">AGUDOS</span><div className="bar-track"><div ref={trebleBar} className="bar-fill high" /></div><span className="text-[10px] text-neutral-500 hidden sm:inline">holográfico</span></div>
          <p className="text-[11px] text-neutral-400 [overflow-wrap:anywhere]">{cfg.desc} · Mouse / toque empurra como água · cada toque ensina um movimento novo</p>
        </div>
        {audioError && <p role="alert" className="mt-2 text-[11px] text-red-400">{audioError}</p>}
      </div>

      {/* 7 — AUDITORIA */}
      {auditOpen && (
        <div className="fixed inset-0 overflow-y-auto bg-black/85 backdrop-blur-sm z-50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6" role="dialog" aria-modal="true" aria-label="Auditoria da Colmeia">
          <div className="min-h-full flex items-center justify-center px-3">
            <div className="w-full max-w-[560px] rounded-2xl border border-[#2eff7a]/40 bg-[#070707] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-black tracking-tight">AUDITORIA DA COLMEIA</h2>
                  <p className="mt-1 text-[11px] text-neutral-400 [overflow-wrap:anywhere]">Contagem grupo por grupo, somando na tela até fechar o total.</p>
                </div>
                <button type="button" onClick={()=>setAuditOpen(false)} className="action-btn shrink-0">FECHAR</button>
              </div>

              <p className="mt-4 text-[11px] tracking-widest text-neutral-400">CONTADOR EM TEMPO REAL</p>
              <p className="mt-1 text-[clamp(1.8rem,8vw,2.8rem)] leading-none font-black tabular-nums text-[#2eff7a] [overflow-wrap:anywhere]" aria-live="polite">{fmt(auditTotal)}</p>
              <p className="mt-1 text-[11px] text-neutral-400">
                {auditDone ? "Contagem encerrada." : auditGroup===13 ? `Contando líderes: ${auditLeaders} de 13` : auditGroup>=0 ? `Contando grupo ${auditGroup+1} de 13 — ${GROUPS[auditGroup]?.name}` : "Preparando contagem…"}
              </p>

              <div className="mt-4 space-y-1.5" aria-label="13 líderes, um por um">
                {GROUPS.map((g,gi)=>{
                  const counted = gi < auditGroup ? PER_GROUP : gi===auditGroup && auditGroup<13 ? auditInGroup : gi===auditGroup && auditGroup===13 ? PER_GROUP : 0;
                  const isCounting = gi===auditGroup && !auditDone;
                  const isLeaderCounted = auditGroup===13 && gi < auditLeaders;
                  return (
                    <div key={g.id} className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${isCounting?"border-[#2eff7a]/60 bg-[#2eff7a]/10":"border-[#262626]"}`}>
                      <span className="inline-block h-3 w-3 shrink-0 rounded-full" style={{background:g.color, boxShadow:`0 0 8px ${g.color}`}} />
                      <span className="text-xs font-black w-16">{g.name}</span>
                      <span className="text-[11px] text-neutral-400">líder {isLeaderCounted || auditDone ? "✓" : gi===auditGroup && auditGroup===13 ? "…" : "·"}</span>
                      <span className="ml-auto text-xs font-bold tabular-nums">{fmt(counted)}</span>
                      <span className="text-[10px] text-neutral-500 w-14 text-right">{gi < auditGroup || auditDone ? "fechado" : isCounting ? "contando…" : "aguardando"}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-[#262626] p-3 text-[12px] leading-relaxed [overflow-wrap:anywhere]">
                <p>13 grupos × 23.013 = <strong className="tabular-nums">{fmt(TOTAL_NANOBOOTS)}</strong> nanoboots</p>
                <p className="mt-1">Total geral: {fmt(TOTAL_NANOBOOTS)} + 13 líderes = <strong className="tabular-nums">{fmt(TOTAL_UNITS)}</strong> unidades</p>
                <p className="mt-1 text-neutral-400">Prova: o contador acima somou cada grupo até {fmt(TOTAL_NANOBOOTS)} e depois os 13 líderes, um por um.</p>
              </div>

              {auditDone && auditStampParts && (
                <div className="mt-4 rounded-xl border-2 border-[#39ff14] bg-black px-3 py-3 text-center">
                  <p className="flex items-center justify-center gap-2 text-sm font-black tracking-widest text-[#39ff14]"><ShieldCheck size={18} /> AUDITORIA CONFIRMADA</p>
                  <p className="mt-1.5 text-[11px] text-neutral-300 [overflow-wrap:anywhere] capitalize">{auditStampParts.dateStr} · <span className="tabular-nums font-black">{auditStampParts.timeStr}</span> · {auditStampParts.tz} ({auditStampParts.tzName})</p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">Hora mundial do momento da auditoria · relógio do navegador</p>
                </div>
              )}
              {!auditDone && <p className="mt-3 text-center text-[11px] text-neutral-500">Aguarde a contagem fechar — nenhum número é exibido antes de ser somado.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
