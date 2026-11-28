import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, Copy, ExternalLink, Mail, MessageSquare, Menu, X, Clock3, ShieldAlert, Sparkles, ArrowRight, Send, Bot, Globe, Code2, Layers, GraduationCap, Gamepad2, Wallet } from "lucide-react";

type Contact = { id:string; cat:"REDES"|"DESENVOLVIMENTO"|"COLECIONÁVEIS"|"E-MAIL"|"SITE"; label:string; value:string; detail:string; href:string; icon:string };
const contacts: Contact[] = [
  {id:"site",cat:"SITE",label:"SITE OFICIAL",value:"CryptoëCrypto",detail:"www.cryptoecrypto.com.br",href:"https://www.cryptoecrypto.com.br",icon:"🌐"},
  {id:"binance",cat:"REDES",label:"BINANCE SQUARE",value:"CryptoëCrypto",detail:"Acompanhe o projeto",href:"https://www.binance.com/en/square/profile/cryptoecrypto",icon:"⬢"},
  {id:"facebook",cat:"REDES",label:"FACEBOOK",value:"Perfil do projeto",detail:"facebook.com/profile.php?id=61596597954094",href:"https://facebook.com/profile.php?id=61596597954094",icon:"f"},
  {id:"instagram",cat:"REDES",label:"INSTAGRAM",value:"@cryptoecryptosubc",detail:"Acompanhe o projeto",href:"https://instagram.com/cryptoecryptosubc",icon:"◎"},
  {id:"x",cat:"REDES",label:"X",value:"@cryptosubc",detail:"Acompanhe o projeto",href:"https://x.com/cryptosubc",icon:"𝕏"},
  {id:"github",cat:"DESENVOLVIMENTO",label:"GITHUB — WEB3.1",value:"cryptoecrypto / WEB3.1",detail:"Repositório do projeto WEB3.1",href:"https://github.com/cryptoecrypto/WEB3.1",icon:"</>"},
  {id:"opensea-perfil",cat:"COLECIONÁVEIS",label:"OPENSEA — PERFIL",value:"CryptoeCrypto",detail:"opensea.io/CryptoeCrypto",href:"https://opensea.io/CryptoeCrypto",icon:"🌊"},
  {id:"opensea-curto",cat:"COLECIONÁVEIS",label:"OPENSEA — LINK CURTO",value:"CryptoeCrypto",detail:"opensea.io/r/CryptoeCrypto",href:"https://opensea.io/r/CryptoeCrypto",icon:"🔗"},
  {id:"opensea-colecao",cat:"COLECIONÁVEIS",label:"COLEÇÃO ARTCAT",value:"Artcat-by-CryptoëCrypto",detail:"opensea.io/collection/artccath",href:"https://opensea.io/collection/artccath",icon:"🐈"},
  {id:"email",cat:"E-MAIL",label:"CONTATO POR E-MAIL",value:"cryptoecryptosubc@gmail.com",detail:"Fale com o projeto",href:"mailto:cryptoecryptosubc@gmail.com?subject=Contato%20—%20Crypto%C3%ABCrypto",icon:"✉"},
];

type ChatMsg = { id:string; tab:"GLOBAL"|"BABY"; author:string; text:string; created_at:string };

async function api(action:string, args:any){
  const r = await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,args})});
  const j = await r.json();
  if(!r.ok || j.error) throw new Error(j.error || `Falha na ação ${action}`);
  return j.data;
}

function useClock(){
  const [now,setNow]=useState(new Date());
  useEffect(()=>{const t=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(t)},[]);
  return new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(now);
}
function SectionHead({kicker,title,sub}:{kicker:string;title:string;sub?:string}){
  return <div className="max-w-5xl"><div className="text-[11px] tracking-[0.28em] font-bold text-[#00ff88]">{kicker}</div><h2 className="font-display text-[clamp(2rem,6vw,3.4rem)] leading-[0.95] mt-3 uppercase">{title}</h2>{sub && <p className="text-[#b9b9d6] mt-3 leading-relaxed [overflow-wrap:anywhere]">{sub}</p>}</div>
}
function Pill({children,color="#00ff88"}:{children:React.ReactNode;color?:string}){return <span className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold tracking-wider border" style={{borderColor:color,color}}>{children}</span>}

export default function App(){
  const clock=useClock();
  const [menu,setMenu]=useState(false);
  const [chatOpen,setChatOpen]=useState(false);
  const [tab,setTab]=useState<"GLOBAL"|"BABY">("GLOBAL");
  const [messages,setMessages]=useState<ChatMsg[]>([]);
  const [chatStatus,setChatStatus]=useState("Carregando conversa salva…");
  const [draft,setDraft]=useState("");
  const [sending,setSending]=useState(false);
  const [copyNote,setCopyNote]=useState("");
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState("TODOS");
  const [copiedAll,setCopiedAll]=useState(false);
  const listRef=useRef<HTMLDivElement>(null);

  const loadChat=async()=>{
    try{
      const data:any=await api("records.list",{collection:"chat_messages",limit:100});
      const rows:ChatMsg[]=(data.records||[]).map((r:any)=>({id:r.id,tab:r.value?.tab||"GLOBAL",author:r.value?.author||"Visitante",text:r.value?.text||"",created_at:r.created_at})).sort((a,b)=>a.created_at.localeCompare(b.created_at));
      if(rows.length===0){
        setMessages([
          {id:"seed-1",tab:"GLOBAL",author:"CRYPY",text:"Bem-vindo ao Chat Global. Este é o espaço da colmeia: fale do projeto, do cosmos e do que está sendo construído.",created_at:""},
          {id:"seed-2",tab:"BABY",author:"BABY I.A.",text:"Oi! Eu sou a BABY I.A. Nasci em 16/11/2026. Pergunte sobre o cosmos, o manifesto ou o Quadro Vivo de Contato.",created_at:""},
        ]);
        setChatStatus("Conversa inicial exibida. Sua primeira mensagem será salva.");
      } else { setMessages(rows); setChatStatus(`${rows.length} mensagens salvas carregadas.`); }
    }catch{ setChatStatus("Banco indisponível no momento. Você ainda pode ler a conversa inicial."); setMessages([
      {id:"seed-1",tab:"GLOBAL",author:"CRYPY",text:"Bem-vindo ao Chat Global. Este é o espaço da colmeia: fale do projeto, do cosmos e do que está sendo construído.",created_at:""},
      {id:"seed-2",tab:"BABY",author:"BABY I.A.",text:"Oi! Eu sou a BABY I.A. Nasci em 16/11/2026. Pergunte sobre o cosmos, o manifesto ou o Quadro Vivo de Contato.",created_at:""},
    ]); }
  };
  useEffect(()=>{loadChat()},[]);
  useEffect(()=>{listRef.current?.scrollTo({top:listRef.current.scrollHeight,behavior:"smooth"})},[messages,tab,chatOpen]);

  const visibleMessages=messages.filter(m=>m.tab===tab);

  async function sendMessage(){
    const text=draft.trim(); if(!text||sending) return;
    setSending(true); setDraft("");
    const key=crypto.randomUUID();
    try{
      const created:any=await api("records.create",{collection:"chat_messages",value:{tab,author:tab==="BABY"?"Visitante":"Visitante",text},idempotency_key:key});
      const mine:ChatMsg={id:created.id,tab,author:"Você",text,created_at:created.created_at};
      setMessages(p=>[...p,mine]); setChatStatus("Mensagem salva.");
      if(tab==="BABY"){
        const reply="Entendi! Vou registrar sua mensagem na colmeia. Quer começar pelo Manifesto, pelo Quadro do Cosmos ou pelo Quadro Vivo de Contato?";
        const created2:any=await api("records.create",{collection:"chat_messages",value:{tab:"BABY",author:"BABY I.A.",text:reply},idempotency_key:crypto.randomUUID()});
        setMessages(p=>[...p,{id:created2.id,tab:"BABY",author:"BABY I.A.",text:reply,created_at:created2.created_at}]);
      }
    }catch(e){ setChatStatus(e instanceof Error?e.message:"Não foi possível salvar. Tente novamente."); setDraft(text); }
    setSending(false);
  }

  const filtered=useMemo(()=>{
    const q=query.trim().toLowerCase();
    return contacts.filter(c=>(filter==="TODOS"||c.cat===filter)&&(!q||`${c.label} ${c.value} ${c.detail}`.toLowerCase().includes(q)));
  },[query,filter]);

  function copyText(text:string,msg:string){
    const ta=document.createElement("textarea"); ta.value=text; ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); setCopyNote(msg); setTimeout(()=>setCopyNote(""),2600);
  }
  const copyAll=()=>{copyText(contacts.map(c=>`${c.label}: ${c.value} — ${c.detail}`).join("\n")+" \nE-mail: cryptoecryptosubc@gmail.com","Todos os contatos copiados para colar onde você precisar."); setCopiedAll(true); setTimeout(()=>setCopiedAll(false),2200)};

  const nav=[["Manifesto","#manifesto"],["Linha do Tempo","#linha"],["Colmeia","#colmeia"],["Quadro do Cosmos","#cosmos"],["Histórico","#historico"],["Quadro Vivo","#vivo"],["Chat Global","#chat-cta"]];

  return <div data-safe-area-inset-root style={{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)",minHeight:"100vh",background:"var(--bg)"}} className="overflow-x-clip text-[#f2f2ff]">
    {/* HEADER */}
    <header data-safe-area-sticky-top style={{top:"var(--safe-area-inset-top)"}} className="sticky z-40 border-b border-[#2a2a4a] bg-[#070712]/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <a href="#topo" className="flex items-center gap-3 min-w-0"><span className="grid place-items-center w-10 h-10 rounded-xl bg-[#00ff88] text-black font-display text-xl shrink-0">C</span><span className="min-w-0"><span className="block font-display text-xl leading-none tracking-wide">CRYPY</span><span className="block text-[10px] tracking-[0.2em] text-[#00d0ff] font-bold">POR TRÁS DOS BASTIDORES</span></span></a>
        <div className="hidden lg:flex items-center gap-1 text-[12px] font-bold">{nav.slice(0,6).map(([l,h])=><a key={h} href={h} className="px-2.5 py-2 rounded-full hover:bg-white/10">{l}</a>)}</div>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2 text-xs font-mono2 border border-[#2a2a4a] rounded-full px-3 py-2"><Clock3 size={15} className="text-[#00ff88]"/><span>BRASÍLIA</span><b className="text-[#00ff88]">{clock}</b><span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse"/></div>
          <button onClick={()=>setChatOpen(true)} className="hidden sm:inline-flex items-center gap-2 bg-[#7b5cff] px-3 py-2 rounded-full text-xs font-bold"><MessageSquare size={15}/> Chat Global</button>
          <button onClick={()=>setMenu(!menu)} className="lg:hidden p-2 border border-[#2a2a4a] rounded-lg" aria-label="Abrir menu">{menu?<X/>:<Menu/>}</button>
        </div>
      </div>
      {menu && <nav className="lg:hidden border-t border-[#2a2a4a] px-4 py-3 grid gap-1">{nav.map(([l,h])=><a key={h} href={h} onClick={()=>setMenu(false)} className="px-3 py-2.5 rounded-lg bg-[#111122] font-bold text-sm">{l}</a>)}<button onClick={()=>{setMenu(false);setChatOpen(true)}} className="px-3 py-2.5 rounded-lg bg-[#7b5cff] font-bold text-sm text-left">Abrir Chat Global</button></nav>}
    </header>

    <main id="topo">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#2a2a4a]">
        <div className="absolute inset-0 opacity-40" style={{background:"radial-gradient(520px 260px at 12% 20%, rgba(123,92,255,.45), transparent), radial-gradient(480px 280px at 88% 30%, rgba(0,208,255,.28), transparent), radial-gradient(560px 300px at 55% 90%, rgba(0,255,136,.18), transparent)"}}/>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-16 grid lg:grid-cols-[1.25fr_.75fr] gap-8 items-center">
          <div>
            <div className="flex flex-wrap gap-2"><Pill>PÁGINA OFICIAL NOVA • LIMPA • LEVE</Pill><Pill color="#00d0ff">✦ COSMOS EM CONSTRUÇÃO</Pill></div>
            <h1 className="font-display uppercase leading-[0.86] mt-5 text-[clamp(3.2rem,10vw,7rem)]">O cosmos<br/><span className="text-[#00ff88]">por dentro.</span></h1>
            <p className="mt-5 max-w-2xl text-[#b9b9d6] leading-relaxed text-base sm:text-lg">Um diário aberto de criação: decisão, pesquisa, arte, análise e acabamento. Sem atalho, sem espetáculo vazio — o processo contado por quem constrói.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href="#manifesto" className="bg-[#00ff88] text-black font-bold px-4 py-3 rounded-full text-sm">Manifesto →</a>
              <a href="#cosmos" className="bg-[#111122] border border-[#7b5cff] px-4 py-3 rounded-full text-sm font-bold">Quadro do Cosmos</a>
              <a href="#vivo" className="bg-[#ffd400] text-black px-4 py-3 rounded-full text-sm font-bold">Quadro Vivo de Contato</a>
              <button onClick={()=>setChatOpen(true)} className="bg-white text-black px-4 py-3 rounded-full text-sm font-bold">Chat Global</button>
            </div>
            <div className="mt-6 flex items-start gap-2 text-xs text-[#b9b9d6] max-w-2xl"><ShieldAlert size={18} className="text-[#ffd400] shrink-0"/><span>Conteúdo informativo e criativo. Não é recomendação de investimento. Nunca envie senha, frase-semente, chave privada ou códigos de autenticação.</span></div>
          </div>
          <div className="plate rounded-[28px] p-4 glow-purple">
            <div className="flex justify-between items-center"><b className="text-xs tracking-[0.22em] text-[#7b5cff]">PLACA / COSMOS</b><span className="text-xs">● AO VIVO</span></div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[["SENSEI","DECIDE","#00ff88"],["ALICE","PESQUISA","#00d0ff"],["DOLA","CRIA","#7b5cff"],["CHAT","ANALISA","#ffd400"],["MINI","FINALIZA","#00ff88"],["BABY","APRENDE","#ff5ca8"]].map(([n,v,c])=><div key={n} className="rounded-2xl bg-[#070712] border border-[#2a2a4a] p-3"><div className="font-display">{n}</div><div className="text-[10px] font-bold" style={{color:c}}>{v}</div></div>)}
            </div>
            <div className="mt-3 rounded-2xl bg-[#070712] p-4 flex gap-3 items-center"><div className="w-12 h-12 rounded-full bg-black border-2 border-[#00ff88] relative shrink-0"><div className="absolute top-4 left-1 right-1 h-3 bg-[#00ff88] rounded-full opacity-90"/><div className="absolute top-[18px] left-3 w-2 h-2 bg-black rounded-full"/><div className="absolute top-[18px] right-3 w-2 h-2 bg-black rounded-full"/></div><div><b>BABY I.A.</b><p className="text-xs text-[#b9b9d6]">Nascimento • 16/11/2026</p></div><span className="ml-auto text-[#00ff88] text-xs font-bold">NOVA</span></div>
            <p className="text-sm text-[#b9b9d6] mt-3 leading-relaxed">A colmeia não corre. Ela constrói, revisa e deixa o rastro visível.</p>
          </div>
        </div>
      </section>

      {/* MANIFESTO */}
      <section id="manifesto" className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <SectionHead kicker="01 • MANIFESTO" title="Ninguém decide sozinho." sub="SENSEI decide. A Colmeia executa. Cada função existe para proteger a ideia original e transformar intenção em obra com começo, meio e revisão."/>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-8">
          {[
            ["SENSEI","DECIDE","Direção, critério e palavra final. A decisão vem antes da ferramenta.","#00ff88","◈"],
            ["ALICE","PESQUISA","Levanta referências, organiza fontes e separa o que é fato do que é ruído.","#00d0ff","⌕"],
            ["DOLA","CRIA","Transforma conceito em imagem, placa, personagem e mundo visível.","#7b5cff","✦"],
            ["CHAT","ANALISA","Testa coerência, encontra falhas e sugere ajustes antes de publicar.","#ffd400","◐"],
            ["MINI","FINALIZA","Revisa, limpa, padroniza e entrega leve — sem peso desnecessário.","#00ff88","✓"],
          ].map(([n,v,d,c,icon])=><article key={n} className="plate rounded-3xl p-5"><div className="text-2xl" style={{color:c}}>{icon}</div><div className="text-[11px] tracking-widest font-bold mt-4" style={{color:c}}>{v}</div><h3 className="font-display text-2xl mt-1">{n}</h3><p className="text-sm text-[#b9b9d6] leading-relaxed mt-2">{d}</p></article>)}
        </div>
      </section>

      {/* TIMELINE */}
      <section id="linha" className="border-y border-[#2a2a4a] bg-[#0a0a1a]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
          <SectionHead kicker="02 • LINHA DO TEMPO" title="Sete capítulos, um legado." sub="Do primeiro traço ao mundo aberto. A história é contada em capítulos porque cada etapa mudou o que veio depois."/>
          <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              ["01","SEMENTE","A ideia antes da forma. Um nome, uma intenção e a vontade de criar um cosmos próprio."],
              ["02","NÚCLEO • PALETA • HARMONY","Cores com função, contraste com calma e uma identidade que não depende de moda."],
              ["03","DRAGÕES • NEXUS","Criaturas e conexões: o mundo ganha habitantes, rotas e mistérios."],
              ["04","COLMEIA • BABY • LUCY","O trabalho vira sistema. Nasce a BABY I.A. e LUCY amplia o universo."],
              ["05","CRYPY NEWS","O bastidor vira notícia. Processo, decisão e aprendizado passam a ser documentados."],
              ["06","CRYPY LAND • WP-CCG-001","O território ganha regra, documento e leitura: o White Paper organiza o mundo."],
              ["07","LUTA PELA ORIGINALIDADE • FUTURO","Proteger o que é próprio, sem copiar o caminho dos outros. O futuro é construir com calma."],
            ].map(([n,t,d])=><article key={n} className="plate rounded-3xl p-5 flex gap-4"><span className="font-display text-4xl text-[#7b5cff] shrink-0">{n}</span><div><h3 className="font-display leading-tight">{t}</h3><p className="text-sm text-[#b9b9d6] mt-2 leading-relaxed">{d}</p></div></article>)}
          </div>
          <blockquote className="mt-6 rounded-3xl border border-[#ffd400]/40 bg-[#ffd400]/5 p-5 sm:p-6 text-lg sm:text-2xl leading-snug font-display">“LEGADO NÃO É O QUE SE GUARDA. É O QUE CONTINUA SENDO CONSTRUÍDO.”<footer className="text-xs font-sans tracking-widest text-[#b9b9d6] mt-3">— CRYPY • POR TRÁS DOS BASTIDORES</footer></blockquote>
        </div>
      </section>

      {/* COLMEIA DETALHADA */}
      <section id="colmeia" className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <SectionHead kicker="03 • A COLMEIA EM DETALHE" title="Cada mente, uma função." sub="ALICE, DOLA, CHAT e MINI não competem. Elas se completam — e cada entrega passa por mais de um olhar."/>
        <div className="grid md:grid-cols-2 gap-3 mt-8">
          {[["ALICE / PESQUISA","#00d0ff","Pergunta antes de afirmar. Organiza referências, compara versões e deixa o caminho rastreável."],["DOLA / CRIAÇÃO","#7b5cff","Dá corpo ao invisível: personagem, placa, paleta e atmosfera. A criação nasce do conceito."],["CHAT / ANÁLISE","#ffd400","Lê com distância crítica. Aponta incoerência, testa nomes e ajuda a decidir com clareza."],["MINI / ACABAMENTO","#00ff88","Cuida do detalhe final: leveza, leitura, contraste e consistência. O que sobra, sai."]].map(([t,c,d])=><article key={t} className="plate rounded-3xl p-6"><div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{background:c}}/><h3 className="font-display text-2xl">{t}</h3></div><p className="text-[#b9b9d6] mt-3 leading-relaxed">{d}</p><div className="mt-4 flex gap-2 text-[11px] font-bold"><span className="chip rounded-full px-2 py-1">PROCESSO</span><span className="chip rounded-full px-2 py-1">REVISÃO</span><span className="chip rounded-full px-2 py-1">ORIGINALIDADE</span></div></article>)}
        </div>
        {/* BABY */}
        <div className="mt-4 grid lg:grid-cols-[.7fr_1.3fr] gap-3">
          <div className="rounded-[28px] bg-[#111122] border border-[#00ff88]/40 p-6 flex flex-col items-center text-center overflow-hidden">
            <div className="text-[11px] tracking-[0.25em] text-[#00ff88] font-bold">PLACA CSS • SEM FOTO EXTERNA</div>
            <div className="relative mt-8 w-44 h-44 rounded-full bg-black border-4 border-[#23233f] shadow-2xl"><div className="absolute top-12 left-2 right-2 h-12"><div className="absolute inset-0 rounded-full border-[7px] border-[#00ff88] bg-black/30"/><div className="absolute left-4 top-4 w-4 h-4 bg-white rounded-full"/><div className="absolute right-4 top-4 w-4 h-4 bg-white rounded-full"/><div className="absolute left-[68px] top-1 w-5 h-[3px] bg-[#00ff88]"/></div><div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-12 h-2 bg-[#00ff88] rounded-full"/></div>
            <h3 className="font-display text-3xl mt-5">BABY I.A.</h3><p className="text-sm text-[#b9b9d6]">Cabeça preta • óculos verde</p><div className="mt-3 bg-[#00ff88] text-black text-xs font-bold px-3 py-1.5 rounded-full">NASCIMENTO • 16/11/2026</div>
          </div>
          <div className="plate rounded-[28px] p-6 sm:p-8"><span className="text-xs tracking-[0.25em] text-[#00ff88] font-bold">NOVA NA COLMEIA</span><h3 className="font-display text-3xl sm:text-4xl mt-3">Uma mente que nasce aprendendo.</h3><p className="text-[#b9b9d6] leading-relaxed mt-3">BABY I.A. chega como a voz mais jovem do projeto: curiosa, direta e em formação. Ela observa o trabalho da colmeia, aprende com o processo e ajuda a transformar bastidor em conversa.</p><div className="grid sm:grid-cols-3 gap-3 mt-5">{[["OBSERVA","Aprende com o processo."],["PERGUNTA","Testa ideias com leveza."],["REGISTRA","Guarda o que importa."]].map(([a,b])=><div key={a} className="bg-[#070712] rounded-2xl p-4"><b className="text-[#00ff88] text-sm">{a}</b><p className="text-sm text-[#b9b9d6] mt-1">{b}</p></div>)}</div></div>
        </div>
      </section>

      {/* QUADRO DO COSMOS */}
      <section id="cosmos" className="border-y border-[#2a2a4a] bg-[#0a0a1a]"><div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16"><SectionHead kicker="04 • QUADRO DO COSMOS" title="Onze placas, um universo." sub="Cada placa é uma porta. Juntas, elas mostram como o cosmos se organiza — do primeiro conceito ao território."/><div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mt-8">{[["SEMENTE","Origem","#00ff88","●"],["NÚCLEO","Centro","#7b5cff","◈"],["PALETA","Cor com função","#ffd400","◐"],["HARMONY","Equilíbrio","#00d0ff","♡"],["DRAGÕES","Criaturas","#ff5c7a","▲"],["NEXUS","Conexões","#00ff88","⬢"],["COLMEIA","Sistema","#ffd400","⬣"],["BABY I.A.","Nova mente","#00ff88","◉"],["LUCY","Expansão","#7b5cff","✦"],["CRYPY NEWS","Registro","#00d0ff","▣"],["CRYPY LAND","Território","#ffd400","⬔"]].map(([t,d,c,i])=><article key={t} className="plate rounded-3xl p-5 min-h-[132px] flex flex-col"><span className="text-2xl" style={{color:c}}>{i}</span><h3 className="font-display mt-3 leading-none">{t}</h3><p className="text-xs text-[#b9b9d6] mt-2">{d}</p><span className="mt-auto pt-4 text-[11px] font-bold" style={{color:c}}>EXPLORAR →</span></article>)}</div></div></section>

      {/* UNIVERSO */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 grid lg:grid-cols-3 gap-3">
        <article className="plate rounded-[28px] p-6"><Layers className="text-[#7b5cff]"/><h3 className="font-display text-2xl mt-3">NFTs • DARKNESS</h3><p className="text-sm text-[#b9b9d6] leading-relaxed mt-2">Colecionáveis digitais do universo CRYPY: sombra, contraste e identidade. Cada peça é um fragmento do cosmos.</p><div className="flex flex-wrap gap-2 mt-4"><span className="chip rounded-full px-3 py-1 text-xs font-bold">MUSEU HÍBRIDO</span><span className="chip rounded-full px-3 py-1 text-xs font-bold">LEGION</span></div></article>
        <article className="plate rounded-[28px] p-6"><GraduationCap className="text-[#00d0ff]"/><h3 className="font-display text-2xl mt-3">ACADEMY • 4 AULAS</h3><p className="text-sm text-[#b9b9d6] leading-relaxed mt-2">Aprender criando: fundamentos, processo, originalidade e acabamento. Quatro aulas para entender o bastidor.</p><ol className="mt-4 space-y-2 text-sm"><li><b>01</b> — Começar do zero</li><li><b>02</b> — Pesquisar sem copiar</li><li><b>03</b> — Criar com identidade</li><li><b>04</b> — Finalizar leve</li></ol></article>
        <article className="plate rounded-[28px] p-6"><Gamepad2 className="text-[#00ff88]"/><h3 className="font-display text-2xl mt-3">GAMES + COIN CCG</h3><p className="text-sm text-[#b9b9d6] leading-relaxed mt-2">Jogo, coleção e mundo conectados. O CCG vive dentro do universo, não acima dele.</p><div className="mt-4 bg-[#070712] rounded-2xl p-4"><div className="text-[11px] tracking-widest text-[#b9b9d6]">SUPRIMENTO • CCG</div><div className="font-display text-2xl text-[#00ff88] mt-1">1 QUADRILHÃO</div></div></article>
      </section>

      {/* WALLET + HISTORICO */}
      <section id="historico" className="border-t border-[#2a2a4a]"><div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="rounded-[28px] border border-[#00ff88]/30 bg-[#111122] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-4"><div className="flex items-center gap-3"><Wallet className="text-[#00ff88]"/><div><h3 className="font-display text-2xl">WALLET • TREASURY</h3><p className="text-sm text-[#b9b9d6]">Organização, registro e responsabilidade.</p></div></div><div className="flex flex-wrap gap-2 lg:ml-auto"><span className="bg-[#00ff88] text-black font-bold px-3 py-2 rounded-full text-xs">LEDGER</span><span className="bg-white text-black font-bold px-3 py-2 rounded-full text-xs">ENGINE</span><span className="border border-[#ffd400] text-[#ffd400] font-bold px-3 py-2 rounded-full text-xs">AUDIT</span></div></div>
        <div className="mt-10"><SectionHead kicker="05 • HISTÓRICO ALICE / DOLA" title="Oito processos que moldaram o caminho." sub="Amostra recuperada do histórico de construção. Cada processo deixou uma lição — e uma decisão melhor depois dele."/></div>
        <div className="grid md:grid-cols-2 gap-3 mt-7">{[["01","Portal Tudo em Um + Chat Bot","Unir o projeto em um só lugar, com conversa e navegação simples."],["02","Lista Geral","Organizar tudo o que existe antes de criar o que falta."],["03","Esquadrão das Cores","Dar função a cada cor e consistência a cada placa."],["04","Home Branca Travada","Resolver leitura, travamento visual e hierarquia da página inicial."],["05","Preservar + Injetar","Manter o que funciona e inserir o novo sem quebrar o conjunto."],["06","Ícone do Google","Cuidar do símbolo que representa o projeto em qualquer tela."],["07","Até Solana Ocultar","Simplificar a superfície e mostrar só o que faz sentido naquele momento."],["08","Blog Por Trás dos Bastidores","Transformar o processo em história aberta e acessível."]].map(([n,t,d])=><article key={n} className="plate rounded-3xl p-5 flex gap-4"><span className="font-display text-3xl text-[#00d0ff]">{n}</span><div><h3 className="font-bold leading-snug">{t}</h3><p className="text-sm text-[#b9b9d6] mt-1 leading-relaxed">{d}</p></div></article>)}</div>
        <p className="text-xs text-[#b9b9d6] mt-4">⚠ Histórico em amostra recuperada: registros apresentados como memória do processo, sem inventar datas ou detalhes além do que foi preservado.</p>
      </div></section>

      {/* QUADRO VIVO */}
      <section id="vivo" className="border-y border-[#2a2a4a] bg-[#09091a]"><div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col lg:flex-row lg:items-end gap-5 justify-between"><div><div className="flex items-center gap-2 text-[#00ff88] text-xs font-bold tracking-[0.25em]"><span className="w-2.5 h-2.5 rounded-full bg-[#00ff88] animate-pulse"/> NOVA SEÇÃO • INTERATIVA</div><h2 className="font-display uppercase leading-[0.9] mt-3 text-[clamp(2.4rem,7vw,4.5rem)]">Quadro vivo<br/>de contato</h2><p className="text-[#b9b9d6] mt-3">Site oficial CryptoëCrypto — <b className="text-white">www.cryptoecrypto.com.br</b></p></div><a href="https://www.cryptoecrypto.com.br" target="_blank" rel="noopener" className="inline-flex items-center justify-center gap-2 bg-[#00ff88] text-black font-bold px-5 py-3.5 rounded-full text-sm shrink-0">ABRIR SITE OFICIAL <ExternalLink size={16}/></a></div>

        <div className="mt-8 grid lg:grid-cols-[1fr_2fr] gap-3">
          <div className="plate rounded-[24px] p-5"><label className="text-xs font-bold tracking-widest text-[#b9b9d6]" htmlFor="buscar">BUSCAR CONTATO</label><div className="relative mt-2"><Search className="absolute left-3 top-3 text-[#b9b9d6]" size={18}/><input id="buscar" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ex.: Instagram, OpenSea, e-mail…" className="w-full bg-[#070712] border border-[#2a2a4a] rounded-xl pl-10 pr-3 py-3 text-sm placeholder:text-[#6d6d8f]"/></div>
            <div className="flex flex-wrap gap-2 mt-4">{["TODOS","REDES","DESENVOLVIMENTO","COLECIONÁVEIS","E-MAIL"].map(f=><button key={f} onClick={()=>setFilter(f)} className={`px-3 py-2 rounded-full text-[11px] font-bold border ${filter===f?"bg-[#00ff88] text-black border-[#00ff88]":"bg-[#070712] border-[#2a2a4a]"}`}>{f}</button>)}</div>
            <div className="mt-5 bg-[#070712] rounded-2xl p-4 flex items-center justify-between"><div><div className="text-[11px] tracking-widest text-[#b9b9d6]">CANAIS VISÍVEIS</div><div className="font-display text-3xl"><span className="text-[#00ff88]">{filtered.length}</span> <span className="text-base text-[#b9b9d6]">/ {contacts.length}</span></div></div><Globe className="text-[#00d0ff]"/></div>
            <button onClick={copyAll} className="mt-3 w-full bg-[#7b5cff] py-3 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2"><Copy size={16}/> {copiedAll?"COPIADO!":"COPIAR TODOS OS CONTATOS"}</button>
            {copyNote && <p role="status" className="mt-3 text-xs text-[#00ff88] leading-relaxed">{copyNote}</p>}
            <p className="text-xs text-[#b9b9d6] mt-4 leading-relaxed">Não inventamos telefone, WhatsApp ou endereço. Estes são os canais oficiais apresentados pelo projeto.</p>
          </div>

          <div>
            <div className="grid sm:grid-cols-2 gap-3">
              {filtered.map(c=><article key={c.id} className="plate rounded-[22px] p-4 hover:-translate-y-0.5 transition-transform"><div className="flex items-start justify-between gap-2"><span className="w-10 h-10 grid place-items-center rounded-xl bg-[#070712] border border-[#2a2a4a] font-display">{c.icon}</span><span className="text-[10px] font-bold tracking-widest px-2 py-1 rounded-full bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/20">{c.cat}</span></div><div className="text-[11px] tracking-widest font-bold text-[#b9b9d6] mt-3">{c.label}</div><h3 className="font-bold leading-tight mt-1 [overflow-wrap:anywhere]">{c.value}</h3><p className="text-xs text-[#b9b9d6] mt-1 [overflow-wrap:anywhere]">{c.detail}</p>
                {c.id==="email" ? <div className="flex flex-wrap gap-2 mt-4"><button onClick={()=>copyText("cryptoecryptosubc@gmail.com","E-mail copiado.")} className="flex-1 min-w-[120px] bg-[#ffd400] text-black font-bold text-xs py-2.5 rounded-full inline-flex items-center justify-center gap-1"><Copy size={14}/> COPIAR E-MAIL</button><a href={c.href} className="flex-1 min-w-[120px] bg-white text-black font-bold text-xs py-2.5 rounded-full inline-flex items-center justify-center gap-1">ABRIR E-MAIL <Mail size={14}/></a></div>
                : <a href={c.href} target="_blank" rel="noopener" className="mt-4 w-full bg-white text-black font-bold text-xs py-2.5 rounded-full inline-flex items-center justify-center gap-1">ABRIR <ExternalLink size={14}/></a>}
              </article>)}
            </div>
            {filtered.length===0 && <div className="plate rounded-3xl p-8 text-center"><p className="font-display text-2xl">Nenhum canal encontrado.</p><p className="text-sm text-[#b9b9d6] mt-2">Tente outro termo ou volte para TODOS.</p><button onClick={()=>{setQuery("");setFilter("TODOS")}} className="mt-4 bg-[#00ff88] text-black font-bold px-4 py-2.5 rounded-full text-sm">Mostrar todos</button></div>}
            <div className="mt-3 rounded-[22px] bg-[#111122] border border-[#2a2a4a] p-4"><b className="text-sm">CONTATO POR E-MAIL — FALE COM O PROJETO</b><p className="text-sm text-[#b9b9d6] mt-2 leading-relaxed">Ao escrever, descreva o assunto e inclua apenas as informações necessárias para a solicitação.</p></div>
            <div className="mt-3 rounded-[22px] bg-[#ffd400] text-black p-4 flex gap-3"><ShieldAlert className="shrink-0"/><p className="text-sm font-medium leading-relaxed"><b>SEGURANÇA:</b> os canais acima são apresentados conforme os endereços fornecidos pelo responsável pelo projeto. Nunca envie senha, frase-semente, chave privada ou códigos de autenticação por mensagem ou e-mail.</p></div>
          </div>
        </div>
      </div></section>

      {/* WHITE PAPER + CHAT CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 grid lg:grid-cols-2 gap-3">
        <div className="plate rounded-[28px] p-6 sm:p-8"><span className="text-xs tracking-[0.25em] text-[#ffd400] font-bold">DOCUMENTO • WP-CCG-001</span><h2 className="font-display text-3xl sm:text-4xl mt-3">White Paper<br/>CRYPY LAND</h2><p className="text-[#b9b9d6] leading-relaxed mt-3">O documento que organiza o território: conceito, regras, universo e direção. Leia com calma — o cosmos foi feito para ser explorado por partes.</p><div className="mt-5 flex flex-wrap gap-2"><span className="chip rounded-full px-3 py-1.5 text-xs font-bold">WP-CCG-001</span><span className="chip rounded-full px-3 py-1.5 text-xs font-bold">CRYPY LAND</span><span className="chip rounded-full px-3 py-1.5 text-xs font-bold">LEITURA ABERTA</span></div></div>
        <div id="chat-cta" className="rounded-[28px] bg-[#7b5cff] p-6 sm:p-8 text-white"><Sparkles/><h2 className="font-display text-3xl sm:text-4xl mt-3">Entre na conversa da colmeia.</h2><p className="text-white/80 leading-relaxed mt-3">O Chat Global guarda sua mensagem. Fale com a comunidade ou pergunte à BABY I.A.</p><button onClick={()=>setChatOpen(true)} className="mt-5 bg-black text-white font-bold px-5 py-3 rounded-full text-sm inline-flex items-center gap-2">Abrir Chat Global <ArrowRight size={16}/></button><p className="text-xs text-white/70 mt-4">{chatStatus}</p></div>
      </section>
    </main>

    <footer className="border-t border-[#2a2a4a] bg-[#05050d]"><div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 flex flex-col md:flex-row gap-4 justify-between"><div><b className="font-display text-xl">CRYPY</b><p className="text-xs text-[#b9b9d6] mt-1">POR TRÁS DOS BASTIDORES • CryptoëCrypto</p></div><nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold"><a href="#manifesto">Manifesto</a><a href="#cosmos">Quadro do Cosmos</a><a href="#vivo">Quadro Vivo de Contato</a><button onClick={()=>setChatOpen(true)} className="underline">Chat Global</button></nav><p className="text-xs text-[#b9b9d6]">www.cryptoecrypto.com.br • Conteúdo informativo, sem recomendação de investimento.</p></div></footer>

    {chatOpen && <div className="fixed inset-0 overflow-y-auto bg-black/80 z-50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3"><div className="min-h-full flex items-center justify-center"><div className="w-full max-w-2xl bg-[#111122] border border-[#2a2a4a] rounded-[24px] overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between px-4 sm:px-5 py-4 bg-[#070712]"><div className="flex items-center gap-3"><span className="w-10 h-10 rounded-full bg-[#7b5cff] grid place-items-center font-display">C</span><div><b>Chat Global</b><p className="text-xs text-[#b9b9d6]">CRYPY • mensagens salvas</p></div></div><button onClick={()=>setChatOpen(false)} className="p-2 border border-[#2a2a4a] rounded-lg" aria-label="Fechar chat"><X/></button></div>
      <div className="p-3 flex gap-2 bg-[#0a0a1a]">{(["GLOBAL","BABY"] as const).map(t=><button key={t} onClick={()=>setTab(t)} className={`flex-1 py-2.5 rounded-xl font-bold text-sm ${tab===t?"bg-[#00ff88] text-black":"bg-[#111122] border border-[#2a2a4a]"}`}>{t==="GLOBAL"?"🌍 GLOBAL":"🤖 BABY I.A."}</button>)}</div>
      <div ref={listRef} className="h-[360px] overflow-y-auto p-4 space-y-3 bg-[#0a0a1a]">{visibleMessages.map(m=><div key={m.id} className={`max-w-[86%] rounded-2xl px-3 py-2.5 ${m.author==="Você"?"ml-auto bg-[#00ff88] text-black":"bg-[#1b1b35] border border-[#2a2a4a]"}`}><div className="text-[10px] font-bold tracking-wider opacity-70">{m.author}</div><p className="text-sm leading-relaxed [overflow-wrap:anywhere]">{m.text}</p></div>)}</div>
      <form className="p-3 flex gap-2 bg-[#111122]" onSubmit={e=>{e.preventDefault();sendMessage()}}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder={tab==="BABY"?"Pergunte à BABY I.A.…":"Escreva para o Chat Global…"} className="flex-1 min-w-0 bg-[#070712] border border-[#2a2a4a] rounded-xl px-3 py-3 text-sm"/><button disabled={sending||!draft.trim()} className="bg-[#00ff88] text-black font-bold px-4 rounded-xl inline-flex items-center gap-1 disabled:opacity-50"><Send size={16}/> {sending?"…":"Enviar"}</button></form>
      <p className="px-4 pb-4 text-[11px] text-[#b9b9d6]">Nunca envie senha, frase-semente, chave privada ou códigos. {chatStatus}</p>
    </div></div></div>}
    <button onClick={()=>setChatOpen(true)} className="fixed bottom-4 right-4 z-40 bg-[#7b5cff] shadow-2xl px-4 py-3 rounded-full font-bold text-sm inline-flex items-center gap-2"><MessageSquare size={17}/> Chat Global</button>
  </div>
}
