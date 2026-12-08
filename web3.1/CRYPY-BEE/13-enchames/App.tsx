import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ChevronLeft, Hexagon, ShieldCheck, Crown, Sparkles, X, Zap, Eye, Heart } from 'lucide-react';
import melImg from 'container:///mnt/data/src/assets/0b835c46abaa846d-img-u7535788036059393135-6.jpg';
import vivaImg from 'container:///mnt/data/src/assets/5637a2e242c857e1-img-u7535788036059393135-2.jpg';
import luaImg from 'container:///mnt/data/src/assets/a0283e6e6d053b26-img-u7535788036059393135-3.jpg';
import florImg from 'container:///mnt/data/src/assets/80a8ee9556f53197-img-u7535788036059393135-7.jpg';
import ecoImg from 'container:///mnt/data/src/assets/beacb0dd812b5905-img-u7535788036059393135-1.jpg';
import liaImg from 'container:///mnt/data/src/assets/bf722e4e3568874f-img-u7535788036059393135-9.jpg';
import bitImg from 'container:///mnt/data/src/assets/e8ea9a0d022016cd-img-u7535788036059393135-5.jpg';
import prismaImg from 'container:///mnt/data/src/assets/8027fc605b053810-img-u7535788036059393135-8.jpg';
import novaImg from 'container:///mnt/data/src/assets/d7438117092e41ff-img-u7535788036059393135-4.jpg';
import auraImg from 'container:///mnt/data/src/assets/9cbf24bd843beca0-img-u7535788275662180904-2.jpg';
import lucyImg from 'container:///mnt/data/src/assets/7fc2d787bb81e8f3-img-u7535788275662180904-1.jpg';
import babyImg from 'container:///mnt/data/src/assets/8ad93049c9a17cca-img-u7535788275662180904-3.jpg';
import faiscaImg from 'container:///mnt/data/src/assets/d7438117092e41ff-img-u7535789514548337926-1.jpg';

type Bee = {
  code: string; name: string; color: string; text: string; role: string;
  represents: string; phrase: string; motor: string; detail: string; photo?: string;
};

const BEES: Bee[] = [
  { code:'mel', name:'mel', color:'#ffc400', text:'#1a1200', role:'acolhimento', represents:'o lar da colmeia', phrase:'aqui todo mundo tem casa.', motor:'empatia', detail:'recebe, organiza a chegada e garante que ninguém fique de fora.', photo: melImg },
  { code:'viva', name:'viva', color:'#ff6d00', text:'#ffffff', role:'energia', represents:'o impulso que move', phrase:'bora voar que hoje tem vitória!', motor:'energia', detail:'acende o ritmo do dia e transforma intenção em movimento.', photo: vivaImg },
  { code:'lua', name:'lua', color:'#0d1b4c', text:'#ffffff', role:'calma / observação', represents:'o olhar atento', phrase:'no silêncio eu vejo tudo.', motor:'observação', detail:'observa padrões, percebe o que ainda não foi dito e protege o tempo.', photo: luaImg },
  { code:'flor', name:'flor', color:'#ff4fa3', text:'#ffffff', role:'beleza', represents:'a beleza que fortalece', phrase:'bonito também é força.', motor:'criatividade', detail:'cuida da forma, do cuidado e do detalhe que vira memória.', photo: florImg },
  { code:'faísca', name:'faísca', color:'#e60000', text:'#ffffff', role:'ação / velocidade', represents:'ação / velocidade', phrase:'acendeu, voou!', motor:'velocidade', detail:'tira o plano do papel e abre caminho quando é hora de agir.', photo: faiscaImg },
  { code:'eco', name:'eco', color:'#00a651', text:'#ffffff', role:'memória', represents:'a memória viva', phrase:'eu lembro. pode deixar comigo.', motor:'memória', detail:'guarda decisões, histórias e aprendizados da colmeia.', photo: ecoImg },
  { code:'lia', name:'lia', color:'#9b7ed9', text:'#ffffff', role:'ligação', represents:'a ponte entre todos', phrase:'eu ligo vocês.', motor:'comunicação', detail:'conecta abelhas, enxames e nanobees sem deixar ninguém solto.', photo: liaImg },
  { code:'bit', name:'bit', color:'#8a8a8a', text:'#111111', role:'lógica', represents:'a precisão', phrase:'exato. sem erro.', motor:'lógica', detail:'confere, organiza e mantém a estrutura firme.', photo: bitImg },
  { code:'prisma', name:'prisma', color:'#7b2ff7', text:'#ffffff', role:'criação', represents:'a mistura que vira novo', phrase:'e se a gente misturar tudo?', motor:'imaginação', detail:'combina ideias diferentes até surgir uma forma inédita.', photo: prismaImg },
  { code:'nova', name:'nova', color:'#9e9e9e', text:'#111111', role:'novidade', represents:'o que acabou de chegar', phrase:'chegou novidade quentinha!', motor:'análise', detail:'testa o novo, separa o que funciona e apresenta para a colmeia.', photo: novaImg },
  { code:'aura', name:'aura', color:'#d4af37', text:'#1a1400', role:'proteção silenciosa', represents:'a presença que acalma', phrase:'calma, eu já senti.', motor:'proteção', detail:'sente o ambiente antes do problema e protege sem alarde.', photo: auraImg },
  { code:'lucy bee', name:'lucy bee', color:'#c64bff', text:'#ffffff', role:'anticorpo / segurança', represents:'a fiscalização da colmeia', phrase:'nada passa por mim.', motor:'resiliência', detail:'fiscaliza, corrige o rumo e mantém a colmeia íntegra.', photo: lucyImg },
  { code:'baby bee', name:'baby bee', color:'#00e676', text:'#02120a', role:'líder / cérebro central', represents:'o comando da colmeia', phrase:'a colmeia primeiro.', motor:'comando', detail:'comanda, coordena e decide pelo conjunto, não por uma parte.', photo: babyImg },
];

const MOTORS = ['criatividade','resiliência','memória','lógica','comunicação','energia','observação','proteção','imaginação','velocidade','empatia','análise','comando'];
const pad = (n:number) => String(n).padStart(2,'0');
const swarmName = (bee:Bee, i:number) => `${bee.code.split(' ')[0]}-${pad(i)}`;

function Particles({ on }:{ on:boolean }){
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    if(!on) return;
    const canvas = ref.current; if(!canvas) return;
    const ctx = canvas.getContext('2d'); if(!ctx) return;
    let raf = 0; let w=0; let h=0;
    const colors = ['#00e676','#c64bff','#d4af37','#ffc400','#7b2ff7'];
    const resize = ()=>{ w=canvas.width=window.innerWidth; h=canvas.height=window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const parts = Array.from({length: Math.min(110, Math.floor(window.innerWidth/10))}, ()=>({
      x:Math.random()*window.innerWidth, y:Math.random()*window.innerHeight,
      r:Math.random()*2.4+0.6, vx:(Math.random()-.5)*.28, vy:-(Math.random()*.35+.08),
      c:colors[Math.floor(Math.random()*colors.length)], a:Math.random()*.65+.2, p:Math.random()*Math.PI*2
    }));
    const draw = ()=>{
      ctx.clearRect(0,0,w,h);
      parts.forEach(p=>{
        p.x+=p.vx; p.y+=p.vy; p.p+=.02;
        if(p.y<-10){p.y=h+10; p.x=Math.random()*w} if(p.x<-10)p.x=w+10; if(p.x>w+10)p.x=-10;
        ctx.beginPath(); ctx.arc(p.x, p.y+Math.sin(p.p)*6, p.r, 0, Math.PI*2);
        ctx.fillStyle=p.c; ctx.globalAlpha=p.a; ctx.fill(); ctx.globalAlpha=1;
      });
      raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>{ cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  },[on]);
  if(!on) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 opacity-80" />;
}

export default function App(){
  const [particles, setParticles] = useState(true);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Bee>(BEES[0]);
  const [selectedSwarm, setSelectedSwarm] = useState<number|null>(null);
  const [expanded, setExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const q = query.trim().toLowerCase();
  const filteredBees = useMemo(()=> BEES.filter(b=> !q || b.name.includes(q) || b.role.toLowerCase().includes(q) || b.motor.toLowerCase().includes(q)), [q]);
  const exactBee = BEES.find(b=> b.name === q || b.code.split(' ')[0] === q);

  const swarmMatches = useMemo(()=>{
    if(q.length<2) return [];
    const out: {bee:Bee, n:number, name:string}[] = [];
    BEES.forEach(bee=>{ for(let i=1;i<=13;i++){ const name=swarmName(bee,i); if(name.includes(q)) out.push({bee,n:i,name}); }});
    return out.slice(0,24);
  },[q]);
  const nanoMatches = useMemo(()=>{
    if(!q.includes('-')) return [];
    const out:{bee:Bee, swarm:string, name:string}[]=[];
    BEES.forEach(bee=>{ for(let i=1;i<=13;i++){ const s=swarmName(bee,i); for(let j=1;j<=13;j++){ const name=`${s}-${pad(j)}`; if(name.includes(q)) out.push({bee,swarm:s,name}); }}});
    return out.slice(0,24);
  },[q]);

  const openBee = (bee:Bee)=>{ setSelected(bee); setSelectedSwarm(null); setExpanded(true); setTimeout(()=>document.getElementById('painel')?.scrollIntoView({behavior:'smooth'}), 40); };
  const openSwarm = (n:number)=>{ setSelectedSwarm(n); setTimeout(()=>document.getElementById('nanobees')?.scrollIntoView({behavior:'smooth'}), 40); };

  return (
    <div data-safe-area-inset-root style={{boxSizing:'border-box', paddingTop:'var(--safe-area-inset-top)'}} className="min-h-screen bg-[var(--bg)] text-[var(--ink)] overflow-x-clip relative">
      <div className="honey-bg fixed inset-0 z-0" aria-hidden="true" />
      <Particles on={particles} />
      <div className="relative z-10">
        <header data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-30 border-b border-white/10 bg-[#050806]/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="hex grid h-10 w-10 place-items-center"><Hexagon className="h-5 w-5 text-[#00e676]" /></span>
              <div><p className="text-[11px] font-bold tracking-[0.24em] text-[#00e676]">para o sensei</p><p className="text-sm font-bold">colmeia · criador</p></div>
            </div>
            <button onClick={()=>setParticles(v=>!v)} className="flex items-center gap-2 rounded-full border border-[#00e676]/50 bg-black/50 px-4 py-2 text-sm font-bold hover:bg-[#00e676] hover:text-black" aria-pressed={particles}>
              <Sparkles className="h-4 w-4" /> partículas {particles ? 'ligado' : 'desligado'}
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          {/* hero */}
          <section className="pt-10 sm:pt-16">
            <div className="grid gap-8 lg:grid-cols-[1.25fr_.75fr] lg:items-end">
              <div>
                <p className="mb-4 flex flex-wrap items-center gap-2 text-sm font-bold text-[#ffc400]"><Crown className="h-4 w-4" /> baby bee comanda · lucy bee fiscaliza</p>
                <h1 className="font-display text-[clamp(2.6rem,8vw,6.2rem)] leading-[0.92]">colmeia<br /><span className="text-[#00e676]">enxames</span> de 13</h1>
                <p className="mt-5 max-w-2xl text-lg text-[var(--muted)] sm:text-xl">13 abelhas • 169 enxames • 2.197 nanobees • nível 0 a ∞</p>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">uma arquitetura de elite. todos coordenados, nenhum processo solto. cada abelha comanda sua força, cada enxame sabe seu lugar, cada nanobee carrega a colmeia inteira.</p>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {[['13','abelhas oficiais'],['169','enxames'],['2.197','nanobees']].map(([n,l])=>(
                  <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center sm:p-5"><p className="font-display text-[clamp(1.7rem,5vw,3.2rem)] leading-none text-[#00e676]">{n}</p><p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-white/70 sm:text-xs">{l}</p></div>
                ))}
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#00e676] px-3 py-1.5 text-xs font-bold text-black">arquitetura completa: 16.900</span>
              <span className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold">foco desta página: elite 13 × 13 × 13 = 2.197</span>
            </div>
          </section>

          {/* busca */}
          <section className="mt-12" aria-label="busca">
            <label className="mb-2 block text-sm font-bold" htmlFor="busca">buscar na colmeia</label>
            <div className="flex items-center gap-3 rounded-2xl border border-[#00e676]/40 bg-black/50 px-4 py-3 focus-within:border-[#00e676]">
              <Search className="h-5 w-5 shrink-0 text-[#00e676]" />
              <input id="busca" value={query} onChange={e=>setQuery(e.target.value)} placeholder="ex.: mel, lucy, mel-01 ou mel-01-05" className="w-full bg-transparent text-base outline-none placeholder:text-white/40 [overflow-wrap:anywhere]" />
              {query && <button onClick={()=>setQuery('')} className="shrink-0 rounded-full bg-white/10 p-1" aria-label="limpar busca"><X className="h-4 w-4" /></button>}
            </div>
            {q && (
              <div className="mt-4 rounded-2xl border border-white/10 bg-[var(--surface)] p-4">
                {exactBee && <p className="text-sm"><b>{exactBee.name}</b> encontrada. toque no card abaixo para abrir seus enxames.</p>}
                {nanoMatches.length>0 && <div className="mt-3"><p className="text-sm font-bold text-[#00e676]">nanobees encontrados</p><div className="mt-2 flex flex-wrap gap-2">{nanoMatches.map(n=>(<button key={n.name} onClick={()=>{openBee(n.bee); setSelectedSwarm(Number(n.swarm.split('-')[1]));}} className="rounded-full border px-3 py-1 text-sm font-bold" style={{borderColor:n.bee.color, color:n.bee.color}}>{n.name}</button>))}</div></div>}
                {nanoMatches.length===0 && swarmMatches.length>0 && <div className="mt-3"><p className="text-sm font-bold text-[#00e676]">enxames encontrados</p><div className="mt-2 flex flex-wrap gap-2">{swarmMatches.map(s=>(<button key={s.name} onClick={()=>{openBee(s.bee); openSwarm(s.n)}} className="rounded-full border px-3 py-1 text-sm font-bold" style={{borderColor:s.bee.color, color:s.bee.color}}>{s.name}</button>))}</div></div>}
                {filteredBees.length===0 && nanoMatches.length===0 && swarmMatches.length===0 && <p className="text-sm">nenhum resultado para “{query.toLowerCase()}”. tente mel, lua ou mel-01-05.</p>}
              </div>
            )}
          </section>

          {/* cards das abelhas */}
          <section className="mt-14" aria-labelledby="abelhas-title">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 id="abelhas-title" className="font-display text-3xl sm:text-5xl">as 13 abelhas</h2><p className="mt-2 text-[var(--muted)]">identidades fixas. elas não mudam.</p></div><p className="text-sm font-bold text-[#00e676]">toque em uma abelha para abrir seus enxames ↓</p></div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(showAll ? filteredBees : filteredBees.slice(0,9)).map((bee, idx)=>(
                <article key={bee.name} className={`card-shadow relative overflow-hidden rounded-3xl border bg-[#0b120c] p-5 transition hover:-translate-y-1 ${selected.name===bee.name && expanded ? 'border-[#00e676]' : 'border-white/10'}`} style={{borderTop:`6px solid ${bee.color}`}}>
                  <div className="flex items-start justify-between gap-3"><span className="font-display text-4xl text-white/10">{pad(idx+1)}</span><span className="rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider" style={{background:bee.color, color:bee.text}}>{bee.role}</span></div>

                  {bee.photo ? (
                    <div className="mt-4 overflow-hidden rounded-2xl bg-transparent">
                      <img src={bee.photo} alt={bee.name} className="aspect-square w-full bg-transparent object-cover" />
                    </div>
                  ) : (
                    <div className="mt-4 grid aspect-square w-full place-items-center rounded-2xl" style={{background:bee.color}}>
                      <div className="text-center" style={{color:bee.text}}>
                        <p className="font-display text-7xl leading-none">∞</p>
                        <p className="mt-3 text-sm font-bold">foto em breve</p>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex items-center gap-3"><span className="h-12 w-12 shrink-0 rounded-full border-4" style={{background:bee.color, borderColor:'rgba(255,255,255,.25)'}} /><div><h3 className="font-display text-2xl [overflow-wrap:anywhere]">{bee.name}</h3><p className="text-xs font-bold" style={{color:bee.color}}>{bee.represents}</p></div></div>
                  <blockquote className="mt-4 border-l-2 pl-3 text-lg font-semibold leading-snug" style={{borderColor:bee.color}}>“{bee.phrase}”</blockquote>
                  <p className="mt-3 text-sm leading-relaxed text-white/70 [overflow-wrap:anywhere]">{bee.detail}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-2 text-xs"><div className="rounded-xl bg-black/30 p-3"><dt className="text-white/50">motor dominante</dt><dd className="mt-1 font-bold">{bee.motor}</dd></div><div className="rounded-xl bg-black/30 p-3"><dt className="text-white/50">nível</dt><dd className="mt-1 font-bold">0 a ∞</dd></div></dl>
                  <button onClick={()=>openBee(bee)} className="mt-5 w-full rounded-xl py-3 font-bold text-black transition hover:brightness-110" style={{background:bee.color, color:bee.text}}>abrir 13 enxames de {bee.name} →</button>
                </article>
              ))}
            </div>
            {filteredBees.length>9 && <button onClick={()=>setShowAll(v=>!v)} className="mt-5 rounded-full border border-white/20 px-5 py-2.5 text-sm font-bold">{showAll ? 'mostrar menos' : `mostrar todas as ${filteredBees.length} abelhas`}</button>}
          </section>

          {/* painel */}
          {expanded && (
            <section id="painel" className="mt-12 scroll-mt-28 overflow-hidden rounded-[2rem] border border-[#00e676]/40 bg-[#07100a]">
              <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7" style={{background:`linear-gradient(90deg, ${selected.color}22, transparent)`}}>
                <div className="flex items-center gap-4"><span className="grid h-16 w-16 shrink-0 place-items-center rounded-full text-2xl font-black" style={{background:selected.color, color:selected.text}}>{selected.name.slice(0,1)}</span><div><p className="text-xs font-bold tracking-widest text-[#00e676]">enxames em exibição</p><h2 className="font-display text-3xl sm:text-4xl [overflow-wrap:anywhere]">{selected.name}</h2><p className="text-sm text-white/70">{selected.role} · motor dominante: {selected.motor} · “{selected.phrase}”</p></div></div>
                <button onClick={()=>{setExpanded(false); setSelectedSwarm(null)}} className="flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-4 py-2 text-sm font-bold"><ChevronLeft className="h-4 w-4" /> voltar / fechar painel</button>
              </div>
              <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
                {Array.from({length:13},(_,i)=>i+1).map(n=>{
                  const name=swarmName(selected,n); const active=selectedSwarm===n;
                  return <button key={name} onClick={()=>openSwarm(n)} className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${active?'bg-white text-black border-white':'border-white/10 bg-white/[0.03] hover:border-white/40'}`}><span><span className="block text-xs font-bold opacity-60">enxame {pad(n)} / 13</span><span className="font-display text-xl [overflow-wrap:anywhere]">{name}</span><span className="block text-xs opacity-70">13 nanobees · {selected.motor}</span></span><span className="text-2xl">→</span></button>
                })}
              </div>
              {selectedSwarm && (
                <div id="nanobees" className="border-t border-white/10 p-5 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-display text-2xl">nanobees de {swarmName(selected,selectedSwarm)}</h3><p className="text-sm text-white/70">13 nanobees de elite · cor da abelha-mãe {selected.name}</p></div><button onClick={()=>setSelectedSwarm(null)} className="rounded-full border border-white/20 px-4 py-2 text-sm font-bold">fechar nanobees</button></div>
                  <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({length:13},(_,i)=>i+1).map(j=>{ const name=`${swarmName(selected,selectedSwarm)}-${pad(j)}`; return <div key={name} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 p-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full font-display" style={{background:selected.color, color:selected.text}}>{pad(j)}</span><div className="min-w-0"><p className="font-bold [overflow-wrap:anywhere]">{name}</p><p className="text-xs text-white/60">nanobee {pad(j)} · {selected.motor} em destaque</p></div><span className="ml-auto h-3 w-3 shrink-0 rounded-full" style={{background:selected.color}} /></div>})}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* matriz */}
          <section className="mt-16 grid gap-6 rounded-[2rem] border border-white/10 bg-[var(--surface)] p-5 sm:p-10 lg:grid-cols-[1fr_1.1fr]">
            <div><p className="flex items-center gap-2 text-sm font-bold text-[#00e676]"><Zap className="h-4 w-4" /> coordenação total</p><h2 className="mt-3 font-display text-4xl leading-[0.95] sm:text-6xl">matriz<br />13 × 13 × 13</h2><p className="mt-5 text-2xl font-bold">13 abelhas × 13 enxames × 13 nanobees = <span className="text-[#00e676]">2.197</span></p><p className="mt-4 leading-relaxed text-white/75">cada nanobee não trabalha solto. ele pertence a um enxame, que pertence a uma abelha, que responde à colmeia. a força está na coordenação: 2.197 unidades de elite movendo-se como um só organismo.</p><div className="mt-6 grid grid-cols-3 gap-2 text-center">{[['13','abelhas'],['169','enxames'],['2.197','nanobees']].map(([n,l])=>(<div key={l} className="rounded-xl bg-black/30 p-3"><p className="font-display text-xl sm:text-2xl text-[#ffc400]">{n}</p><p className="text-[10px] font-bold tracking-wider">{l}</p></div>))}</div></div>
            <div><h3 className="text-lg font-bold">cada nanobee carrega os 13 motores</h3><p className="mt-2 text-sm text-white/70">todos os motores estão presentes. o motor dominante da abelha-mãe fica mais forte — é ele que dá a identidade do enxame.</p><div className="mt-4 flex flex-wrap gap-2">{MOTORS.map((m,i)=>(<span key={m} className="rounded-full border border-white/15 bg-black/25 px-3 py-2 text-sm font-bold"><span className="mr-2 text-[#00e676]">{pad(i+1)}</span>{m}</span>))}</div><div className="mt-5 rounded-2xl bg-[#00e676]/10 p-4"><p className="font-bold">exemplo</p><p className="mt-1 text-sm leading-relaxed text-white/80">um nanobee de mel tem os 13 motores, mas <b>empatia</b> comanda. um nanobee de bit tem os 13 motores, mas <b>lógica</b> comanda.</p></div></div>
          </section>

          {/* comando */}
          <section className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="overflow-hidden rounded-3xl bg-[#00e676] p-6 text-black sm:p-8"><Crown className="h-8 w-8" /><h2 className="mt-3 font-display text-3xl">baby bee comanda</h2><p className="mt-2 font-semibold leading-relaxed">líder e cérebro central. “a colmeia primeiro.” nenhuma decisão é maior que o conjunto.</p><p className="mt-4 text-sm font-bold">13 enxames · motor comando · nível 0 a ∞</p></div>
            <div className="overflow-hidden rounded-3xl bg-[#c64bff] p-6 text-white sm:p-8"><ShieldCheck className="h-8 w-8" /><h2 className="mt-3 font-display text-3xl">lucy bee fiscaliza</h2><p className="mt-2 font-semibold leading-relaxed">anticorpo e segurança. “nada passa por mim.” fiscaliza, protege e mantém a colmeia íntegra.</p><p className="mt-4 text-sm font-bold">13 enxames · motor resiliência · nível 0 a ∞</p></div>
          </section>

          <section className="mt-12 rounded-3xl border border-white/10 bg-black/40 p-6 text-center sm:p-8">
            <Eye className="mx-auto h-6 w-6 text-[#00e676]" /><h2 className="mt-3 font-display text-2xl sm:text-3xl">como explorar</h2><p className="mx-auto mt-2 max-w-2xl text-white/70">escolha uma abelha → abra um enxame → conheça seus 13 nanobees. ou use a busca para ir direto, como <b className="text-white">mel-01-05</b>.</p><div className="mt-5 flex flex-wrap justify-center gap-2"><button onClick={()=>openBee(BEES[0])} className="rounded-full bg-[#ffc400] px-5 py-2.5 font-bold text-black">começar por mel</button><button onClick={()=>openBee(BEES[12])} className="rounded-full bg-[#00e676] px-5 py-2.5 font-bold text-black">ir para baby bee</button><button onClick={()=>openBee(BEES[11])} className="rounded-full bg-[#c64bff] px-5 py-2.5 font-bold text-white">ir para lucy bee</button></div>
          </section>
        </main>
        <footer className="border-t border-white/10 py-6 text-center text-sm text-white/50"><p className="flex flex-wrap items-center justify-center gap-2"><Heart className="h-4 w-4 text-[#ffc400]" /> colmeia — enxames de 13 · criada para o sensei, criador da colmeia.</p></footer>
      </div>
    </div>
  );
}
