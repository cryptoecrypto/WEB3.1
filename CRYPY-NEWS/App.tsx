import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowDownRight, ArrowUpRight, Bell, BookOpen, ChevronRight, Clock3, Cpu, ExternalLink, Flame, GraduationCap, Landmark, Play, RefreshCw, ShieldAlert, Sparkles, Users, Zap, Newspaper, Globe2, Gamepad2, Wrench, History, Radio, Search, Home, Menu, X } from "lucide-react";
import studio from "container:///mnt/data/src/assets/2c754e5d0a55a12e-crypy-studio.jpg";
import reporter from "container:///mnt/data/src/assets/ff9f58fdd34ee696-crypy-reporter.jpg";
import reporterVertical from "container:///mnt/data/src/assets/61a118f5a87d6fb5-crypy-reporter-vertical.jpg";
import dolaTerno from "container:///mnt/data/src/assets/9ab7cb1e396732e1-dola-terno.png";
import dolaControle from "container:///mnt/data/src/assets/a269566c4f87af31-dola-controle.png";
import dolaPalco from "container:///mnt/data/src/assets/8025c2f93c5778c3-dola-palco.png";
import dolaEspaco from "container:///mnt/data/src/assets/1410857c196faa19-dola-espaco.png";
import moeda from "container:///mnt/data/src/assets/c4385e1848d60dae-moeda-crypy-web31.jpg";

type SymbolKey = "BTC" | "ETH" | "BNB" | "SOL" | "USDT";
type ChartType = "candles" | "line" | "bars";
type Candle = { open:number; high:number; low:number; close:number };

const basePrice: Record<SymbolKey, number> = { BTC: 74862.23, ETH: 2126.17, BNB: 589.42, SOL: 142.87, USDT: 0.9985 };
const pairName: Record<SymbolKey, string> = { BTC:"BTC / USDT", ETH:"ETH / USDT", BNB:"BNB / USDT", SOL:"SOL / USDT", USDT:"USDT / BRL" };
const changeMap: Record<SymbolKey, {v:string; up:boolean}> = { BTC:{v:"-0.03%",up:false}, ETH:{v:"+0.23%",up:true}, BNB:{v:"+1.12%",up:true}, SOL:{v:"-0.84%",up:false}, USDT:{v:"-0.06%",up:false} };

function mulberry(seed:number){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; } }
function seedFor(s:string){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619);} return Math.abs(h); }
function makeCandles(sym:SymbolKey, refresh:number): Candle[]{
  const rnd=mulberry(seedFor(sym+refresh));
  const out:Candle[]=[]; let price=basePrice[sym]*(0.985+rnd()*0.03);
  for(let i=0;i<48;i++){ const open=price; const drift=(rnd()-0.49)*(sym==="USDT"?0.0006:price*0.006); const close=open+drift; const high=Math.max(open,close)+Math.abs(rnd()-0.5)*(sym==="USDT"?0.0005:price*0.003); const low=Math.min(open,close)-Math.abs(rnd()-0.5)*(sym==="USDT"?0.0005:price*0.003); out.push({open,high,low,close}); price=close; }
  return out;
}
function ma(data:Candle[], period:number, idx:number){ if(idx<period-1) return null; let s=0; for(let i=idx-period+1;i<=idx;i++) s+=data[i].close; return s/period; }
function fmt(v:number, sym:SymbolKey){ return sym==="USDT" ? v.toFixed(4) : v.toLocaleString("pt-BR",{minimumFractionDigits:2, maximumFractionDigits:2}); }

type Section = {
  id:string; slug:string; emoji:string; title:string; desc:string; tag:string; icon:any;
  topics:string[]; destaque:string; artigo:string; tutorial:string[]; alerta:string;
};

const sections: Section[] = [
  { id:"01", slug:"/01-bitcoin-mercado-cripto", emoji:"₿", title:"Bitcoin & Mercado Cripto", desc:"Atualizações, análises e contexto do mercado — sempre com aviso de não recomendação de investimento.", tag:"MERCADO", icon:Flame, topics:["O que é Bitcoin","Halving","ETFs","Como ler o gráfico","Checklist antes de decidir"],
    destaque:"Antes de qualquer número, entenda o contexto: o Bitcoin é uma rede, um protocolo e um ativo digital. O preço é só a parte mais barulhenta da história.",
    artigo:"O mercado não se resume a subir ou descer. Liquidez, notícia, narrativa e tempo de cada pessoa mudam completamente a leitura do mesmo gráfico. Por isso, no PORTAL CRYPY NEWS, contexto vem antes de manchete.",
    tutorial:["Defina o que você quer entender: tecnologia, mercado ou uso.","Leia a fonte original e confira a data.","Observe o gráfico em mais de um período.","Anote o que ainda não entendeu antes de decidir qualquer coisa."],
    alerta:"Desconfie de quem promete lucro rápido com Bitcoin, garante retorno ou pede que você envie moedas para “multiplicar”. Ninguém sério promete resultado." },
  { id:"02", slug:"/02-ethereum-tecnologia", emoji:"⟠", title:"Ethereum & Tecnologia", desc:"Ecossistema ETH, contratos inteligentes, DeFi, Camadas 2 e evolução da rede.", tag:"TECNOLOGIA", icon:Cpu, topics:["O que é Ethereum","Smart contracts","DeFi","Layer 2","Staking"],
    destaque:"O Ethereum é uma plataforma: além de transferir valor, ele permite programas — os contratos inteligentes — que executam regras de forma automática e verificável.",
    artigo:"DeFi, tokens, colecionáveis e aplicativos descentralizados nascem dessa mesma base: código aberto, regras públicas e uma rede que ninguém controla sozinho. Entender a base evita confundir promessa com produto.",
    tutorial:["Entenda primeiro o que é um contrato inteligente.","Depois, veja o que é DeFi e o que ela resolve.","Compare Camada 1 e Camada 2 em custo e velocidade.","Estude staking como conceito antes de pensar em qualquer participação."],
    alerta:"Contrato inteligente não é sinônimo de seguro. Leia, compare e desconfie de promessas de rendimento garantido em DeFi." },
  { id:"03", slug:"/03-stablecoins-economia-digital", emoji:"💵", title:"Stablecoins & Economia Digital", desc:"USDT, paridade, reservas, uso prático e riscos.", tag:"ECONOMIA", icon:Landmark, topics:["O que é stablecoin","USDT paridade","Reservas","Uso prático","Riscos"],
    destaque:"Stablecoin busca manter um valor de referência — geralmente o dólar. A paridade é uma promessa operacional, não uma garantia mágica.",
    artigo:"Reservas, auditoria, liquidez e transparência são o que sustenta — ou enfraquece — a confiança em uma stablecoin. Preço perto de 1,00 não significa ausência de risco.",
    tutorial:["Entenda o que a stablecoin promete lastrear.","Pesquise como são divulgadas as reservas.","Observe a liquidez em diferentes momentos.","Use apenas valores que você entende e pode acompanhar."],
    alerta:"Stablecoin não é conta em dólar e não é investimento sem risco. Desconfie de quem vende “dólar garantido” sem explicar reservas e custódia." },
  { id:"04", slug:"/04-web3-blockchain", emoji:"🌐", title:"Web3 & Blockchain", desc:"Conceitos, protocolos, descentralização e como funciona a nova internet.", tag:"WEB3", icon:Globe2, topics:["O que é Web3","Blockchain explicada","Carteiras","Protocolos"],
    destaque:"Blockchain é um registro compartilhado e difícil de alterar. Web3 é a ideia de uma internet em que você também participa — com identidade, dados e valor.",
    artigo:"Descentralização não é um botão de ligar e desligar: ela varia por rede, por governança e por quem controla as chaves, os servidores e as regras. Pergunte sempre: quem pode mudar isso?",
    tutorial:["Entenda bloco, rede e consenso em linguagem simples.","Aprenda o que é uma carteira e o que ela realmente guarda.","Compare protocolo, aplicativo e interface.","Teste conceitos com valores simbólicos e sem pressa."],
    alerta:"Nenhum suporte verdadeiro pede sua frase-semente. Quem pede chave, senha ou seed quer controlar sua carteira." },
  { id:"05", slug:"/05-inteligencia-artificial", emoji:"🤖", title:"Inteligência Artificial", desc:"BABY I.A., usos práticos, limites, ética e evolução do sistema.", tag:"IA", icon:Sparkles, topics:["Dola AI / BABY I.A.","Usos práticos","Limites","Ética"],
    destaque:"Dola AI / BABY I.A. é a inteligência da bancada: organiza dados, resume o essencial e deixa a mente tranquila para decidir com calma.",
    artigo:"IA acelera pesquisa, escrita e organização — mas pode errar, inventar e repetir vieses. O trabalho humano continua sendo verificar, contextualizar e decidir.",
    tutorial:["Defina a pergunta antes de pedir uma resposta.","Peça fontes e confira cada afirmação importante.","Compare a resposta com outra fonte confiável.","Nunca envie dados sensíveis para uma IA."],
    alerta:"Desconfie de vídeos, áudios e prints “perfeitos demais”. IA também é usada para criar golpes convincentes." },
  { id:"06", slug:"/06-ciberseguranca", emoji:"🔒", title:"Cibersegurança", desc:"Dicas de proteção, golpes comuns, carteiras seguras e boas práticas.", tag:"SEGURANÇA", icon:ShieldAlert, topics:["Seed nunca se compartilha","2FA","Phishing","Carteira segura"],
    destaque:"Segurança começa antes do problema: senha forte, segundo fator, atualização e desconfiança saudável valem mais que qualquer ferramenta.",
    artigo:"A maioria dos golpes não quebra tecnologia — ela engana pessoas. Pressa, medo e promessa de ganho fácil são os três gatilhos mais usados. Se parecer urgente demais, pare.",
    tutorial:["Ative o 2FA em todas as contas importantes.","Use senhas diferentes e um gerenciador.","Confira o endereço do site antes de digitar senha.","Guarde sua seed em papel, fora da internet, e nunca a fotografe."],
    alerta:"Seed nunca se compartilha. Nenhum suporte, sorteio ou “atualização” precisa da sua frase de recuperação." },
  { id:"07", slug:"/07-nfts-jogos-crypy-land", emoji:"🎮", title:"NFTs, Jogos Web3 & CRYPY-LAND", desc:"CCG, economia de jogos, utilidade e projetos do ecossistema.", tag:"MUNDO DIGITAL", icon:Gamepad2, topics:["NFT com utilidade","CRYPY-LAND","CCG","Economia de jogos"],
    destaque:"NFT com utilidade vale pelo que permite fazer — acesso, participação, jogo ou construção — e não só pela imagem que acompanha o token.",
    artigo:"Na CRYPY-LAND, o jogo é também aprendizado: economia, coleção e comunidade se conectam. Antes de qualquer colecionável, entenda as regras do mundo em que ele vive.",
    tutorial:["Entenda o que o NFT representa de fato.","Leia as regras do jogo e da economia.","Compare utilidade prometida com utilidade entregue.","Participe primeiro como visitante e observador."],
    alerta:"Item raro, “drop limitado” e pressão para comprar agora são gatilhos clássicos. Utilidade real se prova com o tempo, não com urgência." },
  { id:"08", slug:"/08-educacao-tutoriais", emoji:"📚", title:"Educação & Tutoriais", desc:"Aulas, guias passo a passo e conteúdo dos cursos CryptoëCrypto.", tag:"APRENDER", icon:GraduationCap, topics:["Trilha iniciante","Glossário","Passo a passo","Cursos"],
    destaque:"Aprender antes de decidir é o primeiro compromisso do projeto. Aqui, o ritmo é de estudo: vocabulário, contexto e revisão.",
    artigo:"Um bom tutorial não pula etapas. Ele mostra o porquê de cada passo, o erro mais comum e como verificar se você realmente entendeu.",
    tutorial:["Comece pela trilha iniciante, sem pular.","Consulte o glossário sempre que um termo travar.","Refaça o passo a passo com calma.","Ensine o que aprendeu para alguém da Colmeia."],
    alerta:"Curso que promete lucro garantido não é educação — é marketing. Educação de verdade mostra risco, limite e contexto." },
  { id:"09", slug:"/09-historia-conceitos", emoji:"🏛", title:"História & Conceitos", desc:"Origem do dinheiro digital, Satoshi, evolução tecnológica e marcos importantes.", tag:"CONCEITOS", icon:BookOpen, topics:["Satoshi","Linha do tempo do dinheiro digital","Marcos"],
    destaque:"O dinheiro digital não nasceu de repente. Ele é o resultado de décadas de criptografia, tentativas, erros e ideias que finalmente se encontraram.",
    artigo:"Satoshi Nakamoto publicou uma proposta, não uma promessa de riqueza. Entender esse contexto ajuda a separar tecnologia, especulação e mito.",
    tutorial:["Comece pela linha do tempo do dinheiro.","Entenda o problema que o Bitcoin tentou resolver.","Compare cada marco com o que mudou na prática.","Volte aos conceitos sempre que uma novidade confundir."],
    alerta:"História reescrita para vender “a próxima grande moeda” é golpe narrativo. Confira datas, fontes e documentos originais." },
  { id:"10", slug:"/10-comunidade-colmeia", emoji:"🤝", title:"Comunidade & Colmeia", desc:"Novidades do ecossistema, integrantes, eventos e conquistas da comunidade.", tag:"COMUNIDADE", icon:Users, topics:["O que é a Colmeia","Eventos","Conquistas","Como participar"],
    destaque:"A Colmeia é a comunidade do PORTAL CRYPY NEWS: ninguém aprende sozinho. Cada dúvida, exemplo e alerta faz o conhecimento circular com mais cuidado.",
    artigo:"Comunidade forte não é torcida — é cuidado mútuo. Perguntar, corrigir com gentileza e compartilhar fonte confiável são as formas mais importantes de participar.",
    tutorial:["Apresente-se e conte o que você quer aprender.","Participe de um evento ou discussão por vez.","Compartilhe fonte, não só opinião.","Ajude quem está chegando agora."],
    alerta:"Grupo que promete “sinal certeiro” ou cobra para “entrar na Colmeia oficial” não é a comunidade — é imitação. Verifique o canal oficial." },
  { id:"11", slug:"/11-criacao-digital-ferramentas", emoji:"🎨", title:"Criação Digital & Ferramentas", desc:"Design, edição de imagem/vídeo, automação e ferramentas úteis.", tag:"CRIAR", icon:Wrench, topics:["Design","Edição de vídeo","Automação","Ferramentas"],
    destaque:"Criar bem é organizar ideia, imagem e som para que a informação chegue clara — sem ruído, sem exagero e sem pressa.",
    artigo:"Ferramenta boa é a que você entende e controla. Automação ajuda, mas não substitui olhar, revisão e responsabilidade sobre o que você publica.",
    tutorial:["Defina a mensagem em uma frase.","Escolha uma ferramenta e aprenda o básico dela.","Crie, revise e peça opinião antes de publicar.","Guarde arquivos e fontes com organização."],
    alerta:"Ferramenta que pede sua senha, sua seed ou acesso total ao dispositivo não é ferramenta — é armadilha." },
  { id:"12", slug:"/12-seguranca-alertas-denuncias", emoji:"⚠", title:"Segurança, Alertas & Denúncias", desc:"Copiadores, golpes, perfis falsos — proteger a comunidade é prioridade.", tag:"ALERTA", icon:Bell, topics:["Como identificar golpe","Perfis falsos","Como denunciar","Checklist de segurança"],
    destaque:"Proteger a comunidade é prioridade. Se algo parece golpe, provavelmente é: pare, verifique e avise outras pessoas.",
    artigo:"Copiadores imitam nome, foto e tom de voz. A diferença está nos detalhes: endereço do canal, histórico, link oficial e comportamento. Golpista tem pressa; canal oficial tem paciência.",
    tutorial:["Print e guarde as evidências sem clicar em links.","Compare o perfil com o canal oficial.","Denuncie na plataforma e avise a comunidade.","Bloqueie e nunca envie valores para “verificar” sua conta."],
    alerta:"Nenhum perfil oficial pede dinheiro, seed ou código por mensagem privada. Se pediu, é falso — denuncie." },
];

const chapters = [
  { n:"01", t:"CryptoëCrypto: aprender antes de investir", d:"O primeiro compromisso do projeto foi simples e inegociável: entender antes de decidir. Nada de pressa, nada de promessa. Estudo, vocabulário e contexto." },
  { n:"02", t:"Colmeia: ninguém aprende sozinho", d:"A comunidade virou colmeia. Cada pessoa traz uma dúvida, um exemplo ou um alerta — e o conhecimento passa a circular com mais cuidado." },
  { n:"03", t:"Golpes, copiadores e perfis falsos", d:"O crescimento trouxe imitações. A resposta foi educação: mostrar os sinais, ensinar verificação e proteger quem está chegando agora." },
  { n:"04", t:"Nasce o CRYPY, apresentador de cristal verde", d:"Surge o apresentador de cristal verde, com núcleo galáxia. A informação ganha rosto, ritmo e uma bancada para chamar de sua." },
  { n:"05", t:"Nasce o Dola AI / BABY I.A.", d:"A inteligência da bancada entra em cena para organizar dados, resumir o essencial e deixar a mente tranquila para decidir com calma." },
  { n:"06", t:"CRYPY-WEB 3.1: do conteúdo para o ecossistema", d:"O portal vira ecossistema. Conteúdo, ferramentas e comunidade se conectam — e a CRYPY-LAND começa a ganhar forma." },
  { n:"07", t:"Hoje: o portal com 12 seções + História", d:"Doze seções organizam o jornal. A História mantém a memória viva e mostra por que cada escolha editorial existe." },
  { n:"08", t:"Próximo capítulo: Você", d:"A história continua com quem assiste, pergunta, compartilha aprendizado e ajuda a colmeia a crescer com responsabilidade." },
];

function Clock(){
  const [now,setNow]=useState(new Date());
  useEffect(()=>{ const id=setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(id); },[]);
  const time=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(now);
  const date=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",weekday:"long",day:"2-digit",month:"long",year:"numeric"}).format(now);
  return <div className="text-right"><div className="mono text-[26px] sm:text-4xl font-black text-[#00ff88] leading-none tabular-nums">{time}</div><div className="text-[11px] sm:text-xs text-[#9fc8b3] capitalize mt-1">{date} • Brasília</div></div>
}

type NewsCoin = "BTC" | "ETH" | "USDT" | "BNB" | "ICP" | "SHIBA INU" | "CRYPYCOIN";
const newsCoins: ("TODAS" | NewsCoin)[] = ["TODAS","BTC","ETH","USDT","BNB","ICP","SHIBA INU","CRYPYCOIN"];
const googleNewsUrl = (q:string)=>`https://news.google.com/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
const newsItems: {coin:NewsCoin; title:string; summary:string; source:string; when:string; query:string}[] = [
  {coin:"BTC", title:"O que observar no Bitcoin antes de qualquer manchete", summary:"Guia rápido para separar fato, rumor e especulação: fonte, data, contexto e volume de informação.", source:"PORTAL CRYPY NEWS • Editorial", when:"Hoje", query:"Bitcoin"},
  {coin:"ETH", title:"Ethereum: como ler uma atualização sem cair em promessa", summary:"O que muda na tecnologia, o que muda para quem usa e o que ainda é apenas proposta.", source:"PORTAL CRYPY NEWS • Tecnologia", when:"Hoje", query:"Ethereum"},
  {coin:"USDT", title:"Stablecoins: por que a paridade vira notícia", summary:"Como acompanhar liquidez e confiança sem confundir preço estável com ausência de risco.", source:"PORTAL CRYPY NEWS • Economia Digital", when:"Hoje", query:"Tether USDT stablecoin"},
  {coin:"BNB", title:"BNB: o que acompanhar além do preço", summary:"Rede, uso, taxas e ecossistema. Três perguntas simples para organizar qualquer notícia sobre o ativo.", source:"PORTAL CRYPY NEWS • Mercado", when:"Hoje", query:"BNB criptomoeda"},
  {coin:"ICP", title:"ICP: como entender o projeto em linguagem simples", summary:"A proposta da rede, os usos em discussão e os pontos que ainda geram debate na comunidade.", source:"PORTAL CRYPY NEWS • Web3", when:"Hoje", query:"Internet Computer ICP"},
  {coin:"SHIBA INU", title:"Shiba Inu: meme, comunidade e cuidado com golpes", summary:"Por que moedas com forte apelo comunitário atraem tanto entusiasmo quanto perfis falsos — e como se proteger.", source:"PORTAL CRYPY NEWS • Alerta", when:"Hoje", query:"Shiba Inu"},
  {coin:"CRYPYCOIN", title:"CRYPYCOIN: acompanhe as novidades do ecossistema", summary:"Atualizações do portal, da CRYPY-WEB 3.1 e da CRYPY-LAND, sempre com a marca oficial e verificação.", source:"PORTAL CRYPY NEWS • Ecossistema", when:"Hoje", query:"CRYPYCOIN"},
  {coin:"BTC", title:"Antes de compartilhar: o checklist da Colmeia", summary:"Confira a fonte original, a data e o canal oficial. Se parecer urgente demais, pare e verifique.", source:"PORTAL CRYPY NEWS • Colmeia", when:"Hoje", query:"Bitcoin golpe alerta"},
];
function NewsSection(){
  const [coin,setCoin]=useState<"TODAS" | NewsCoin>("TODAS");
  const [q,setQ]=useState("");
  const [expanded,setExpanded]=useState<number|null>(null);
  const list=newsItems.filter(n=>(coin==="TODAS"||n.coin===coin)&&(q.trim()===""||(n.title+" "+n.summary+" "+n.coin).toLowerCase().includes(q.toLowerCase())));
  const activeQuery=coin==="TODAS" ? "criptomoedas Bitcoin Ethereum" : coin==="SHIBA INU" ? "Shiba Inu" : coin==="CRYPYCOIN" ? "CRYPYCOIN" : coin;
  return <section id="noticias" className="mt-5 rounded-3xl border border-[#173f2b] bg-[#07160f] overflow-hidden">
    <div className="p-5 sm:p-6 pb-0 flex flex-wrap gap-3 items-end justify-between">
      <div><p className="text-[11px] tracking-[0.24em] text-[#00ff88] font-black">ESPAÇO DE NOTÍCIAS • GOOGLE NOTÍCIAS</p><h2 className="display text-3xl sm:text-5xl mt-1">NOTÍCIAS DA <span className="text-[#00ff88]">INTERNET</span></h2><p className="text-[#9fc8b3] text-sm mt-2 max-w-2xl">Filtre por moeda e abra a cobertura atual no Google Notícias. Nesta prévia, o portal não busca notícias sozinho: os botões abrem a pesquisa oficial em uma nova aba.</p></div>
      <a href={googleNewsUrl(activeQuery)} target="_blank" rel="noopener" className="flex items-center gap-2 bg-[#00ff88] text-black px-4 py-2.5 rounded-full text-xs font-black">ABRIR NO GOOGLE NOTÍCIAS <ExternalLink size={14}/></a>
    </div>
    <div className="p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 flex-1">{newsCoins.map(c=><button key={c} onClick={()=>setCoin(c)} className={`shrink-0 px-4 py-2 rounded-full text-xs font-black border ${coin===c?"bg-[#00ff88] text-black border-[#00ff88]":"border-[#214f38] text-[#c9ead6]"}`}>{c}</button>)}</div>
        <label className="flex items-center gap-2 bg-[#03070a] border border-[#214f38] rounded-full px-4 py-2.5 w-full lg:w-[280px]"><Search size={16} className="text-[#9fc8b3]"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar nas notícias..." className="bg-transparent outline-none text-sm w-full placeholder:text-[#7ea793]"/></label>
      </div>
      <div className="grid md:grid-cols-2 gap-3 mt-4">{list.map((n,i)=>{ const open=expanded===i; return <article key={i} className="card rounded-2xl p-4 sm:p-5"><div className="flex items-center justify-between gap-2"><span className="bg-[#00ff88]/15 text-[#00ff88] px-2.5 py-1 rounded-full text-[11px] font-black">{n.coin}</span><span className="text-[11px] text-[#9fc8b3]">{n.when} • {n.source}</span></div><h3 className="font-black text-lg leading-snug mt-3 [overflow-wrap:anywhere]">{n.title}</h3><p className={`text-sm text-[#c9ead6] mt-2 leading-relaxed ${open?"":"line-clamp-2"}`}>{n.summary}</p><div className="flex flex-wrap gap-2 mt-4"><button onClick={()=>setExpanded(open?null:i)} className="text-xs font-bold text-[#00ff88]">{open?"Ver menos":"Ler resumo"}</button><a href={googleNewsUrl(n.query)} target="_blank" rel="noopener" className="flex items-center gap-1 text-xs font-black bg-[#07160f] border border-[#214f38] px-3 py-1.5 rounded-full">VER NO GOOGLE NOTÍCIAS <ExternalLink size={12}/></a></div></article>})}</div>
      {list.length===0 && <p className="mt-4 text-sm text-[#9fc8b3]">Nenhuma notícia encontrada para esse filtro. Tente outro termo ou abra a pesquisa no Google Notícias.</p>}
      <div className="mt-4 grid sm:grid-cols-3 gap-3">{newsCoins.slice(1).map(c=><a key={c} href={googleNewsUrl(c==="SHIBA INU"?"Shiba Inu":c)} target="_blank" rel="noopener" className="card rounded-2xl p-3 flex items-center justify-between hover:border-[#00ff88]"><span><span className="block font-black text-sm">{c}</span><span className="text-[11px] text-[#9fc8b3]">Cobertura no Google Notícias</span></span><ExternalLink size={15} className="text-[#00ff88]"/></a>)}</div>
      <p className="text-[11px] text-[#9fc8b3] mt-4 leading-relaxed">Como funciona: cada botão abre uma pesquisa pronta no Google Notícias, em nova aba. O PORTAL CRYPY NEWS não copia manchetes de outros veículos: use os links para ler a fonte original. Conteúdo educacional — não é recomendação financeira.</p>
    </div>
  </section>
}

function ChartPanel(){
  const [sym,setSym]=useState<SymbolKey>("BTC");
  const [type,setType]=useState<ChartType>("candles");
  const [zoom,setZoom]=useState(1);
  const [refresh,setRefresh]=useState(0);
  const [tick,setTick]=useState(0);
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const candles=useMemo(()=>makeCandles(sym,refresh),[sym,refresh]);
  const live=useMemo(()=>{ const arr=[...candles]; const last={...arr[arr.length-1]}; const rnd=mulberry(seedFor(sym+refresh+tick)); const delta=(rnd()-0.48)*(sym==="USDT"?0.0004:basePrice[sym]*0.0009); last.close=Math.max(0.0001,last.close+delta); last.high=Math.max(last.high,last.close); last.low=Math.min(last.low,last.close); arr[arr.length-1]=last; return arr; },[candles,sym,refresh,tick]);
  const last=live[live.length-1];
  const ch=changeMap[sym];
  useEffect(()=>{ const id=setInterval(()=>setTick(t=>t+1),1000); return ()=>clearInterval(id); },[]);
  useEffect(()=>{
    const canvas=canvasRef.current; if(!canvas) return;
    const dpr=window.devicePixelRatio||1; const w=canvas.clientWidth||760; const h=canvas.clientHeight||360;
    canvas.width=w*dpr; canvas.height=h*dpr; const ctx=canvas.getContext("2d"); if(!ctx) return; ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h); ctx.fillStyle="#040d08"; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="#123a27"; ctx.lineWidth=1; for(let i=1;i<5;i++){ const y=(h/5)*i; ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
    const visible=Math.max(10,Math.floor(48/zoom)); const data=live.slice(-visible);
    const all=data.flatMap(c=>[c.high,c.low]); const min=Math.min(...all), max=Math.max(...all); const pad=(max-min)*0.12||1;
    const y=(v:number)=> 18+((max+pad-v)/(max-min+2*pad))*(h-48);
    const x=(i:number)=> 12+i*((w-28)/Math.max(1,data.length-1));
    const bw=Math.min(22, (w/data.length)*0.55);
    if(type==="line"||type==="bars"){
      ctx.strokeStyle="#00ff88"; ctx.lineWidth=2; ctx.beginPath(); data.forEach((c,i)=>{ const px=x(i), py=y(c.close); i?ctx.lineTo(px,py):ctx.moveTo(px,py); }); ctx.stroke();
      if(type==="bars"){ data.forEach((c,i)=>{ ctx.strokeStyle=c.close>=c.open?"#00ff88":"#ff4d6d"; ctx.beginPath(); ctx.moveTo(x(i),y(c.low)); ctx.lineTo(x(i),y(c.high)); ctx.stroke(); }); }
      ctx.fillStyle="#00ff88"; data.forEach((c,i)=>{ ctx.beginPath(); ctx.arc(x(i),y(c.close),2.4,0,Math.PI*2); ctx.fill(); });
    } else {
      data.forEach((c,i)=>{ const up=c.close>=c.open; ctx.strokeStyle=up?"#00ff88":"#ff4d6d"; ctx.fillStyle=up?"#00ff88":"#ff4d6d"; ctx.beginPath(); ctx.moveTo(x(i),y(c.high)); ctx.lineTo(x(i),y(c.low)); ctx.stroke(); const top=y(Math.max(c.open,c.close)), bot=y(Math.min(c.open,c.close)); ctx.fillRect(x(i)-bw/2,top,bw,Math.max(1.5,bot-top)); });
    }
    const drawMA=(period:number,color:string)=>{ ctx.strokeStyle=color; ctx.lineWidth=1.4; ctx.setLineDash([4,4]); ctx.beginPath(); let started=false; data.forEach((_,i)=>{ const global=live.length-data.length+i; const v=ma(live,period,global); if(v==null) return; const px=x(i), py=y(v); started?ctx.lineTo(px,py):ctx.moveTo(px,py); started=true; }); ctx.stroke(); ctx.setLineDash([]); };
    drawMA(7,"#ffd166"); drawMA(25,"#7cc7ff"); drawMA(99,"#c39bff");
    ctx.fillStyle="#00ff88"; ctx.font="bold 12px monospace"; ctx.fillText(`${sym} • ${fmt(last.close,sym)}`,12,14);
  },[live,sym,type,zoom,last]);

  const orders=useMemo(()=>{ const rnd=mulberry(seedFor(sym+refresh+tick)); const asks=[]; const bids=[]; for(let i=0;i<6;i++){ const ask=last.close+(i+1)*(sym==="USDT"?0.0002:last.close*0.0007)*(0.9+rnd()*0.2); const bid=last.close-(i+1)*(sym==="USDT"?0.0002:last.close*0.0007)*(0.9+rnd()*0.2); asks.push({price:ask,qty:0.2+rnd()*2.4}); bids.push({price:bid,qty:0.2+rnd()*2.4}); } return {asks:asks.reverse(),bids}; },[last,sym,refresh,tick]);

  return <section id="ao-vivo" className="mt-5 rounded-2xl overflow-hidden border border-[#173f2b] bg-[#050d09]">
    <div className="flex flex-wrap items-end justify-between gap-3 px-4 sm:px-6 pt-5">
      <div><p className="text-[11px] tracking-[0.24em] text-[#00ff88] font-bold">● AO VIVO • SIMULAÇÃO EDUCACIONAL</p><h2 className="display text-3xl sm:text-5xl mt-1">GRÁFICO <span className="text-[#00ff88]">SINCRONIZADO</span></h2><p className="text-[#9fc8b3] text-sm mt-1">O gráfico acompanha o relógio de Brasília. Os valores são uma simulação visual, não cotação real.</p></div><Clock/>
    </div>
    <div className="px-3 sm:px-5 pb-4 pt-4 flex flex-wrap gap-2 items-center">
      <div className="flex bg-[#07160f] border border-[#214f38] rounded-full p-1">{(["candles","line","bars"] as ChartType[]).map(t=><button key={t} onClick={()=>setType(t)} className={`px-3 py-1.5 rounded-full text-xs font-bold ${type===t?"bg-[#00ff88] text-black":"text-[#c9ead6]"}`}>{t==="candles"?"Candles":t==="line"?"Linha":"Barras"}</button>)}</div>
      <div className="flex items-center gap-1"><button onClick={()=>setZoom(z=>Math.max(0.7,z-0.25))} className="chip w-9 h-9 rounded-full font-black">−</button><span className="mono text-xs px-1">ZOOM {zoom.toFixed(2)}×</span><button onClick={()=>setZoom(z=>Math.min(2.4,z+0.25))} className="chip w-9 h-9 rounded-full font-black">+</button></div>
      <button onClick={()=>{setRefresh(r=>r+1); setTick(0);}} className="flex items-center gap-2 bg-[#00ff88] text-black px-4 h-9 rounded-full text-xs font-black"><RefreshCw size={15}/> ATUALIZAR</button>
      <div className="mono text-[11px] flex gap-3 ml-auto"><span className="text-[#ffd166]">MA(7) {fmt(ma(live,7,live.length-1)??0,sym)}</span><span className="text-[#7cc7ff]">MA(25) {fmt(ma(live,25,live.length-1)??0,sym)}</span><span className="text-[#c39bff]">MA(99) —</span></div>
    </div>
    <div className="grid lg:grid-cols-[220px_1fr_180px] border-t border-[#173f2b]">
      <div className="p-4 border-b lg:border-b-0 lg:border-r border-[#173f2b] order-2 lg:order-1">
        <p className="text-xs font-black tracking-widest text-[#9fc8b3]">LIVRO DE ORDENS</p>
        <div className="mono text-[11px] mt-3"><div className="flex justify-between text-[#9fc8b3]"><span>Preço</span><span>Qtd.</span></div>
          <div className="mt-2 space-y-1">{orders.asks.map((o,i)=><div key={i} className="flex justify-between text-[#ff7d95]"><span>{fmt(o.price,sym)}</span><span>{o.qty.toFixed(3)}</span></div>)}</div>
          <div className="my-2 py-2 border-y border-[#173f2b] text-center text-sm font-black text-[#00ff88]">{fmt(last.close,sym)} <span className={ch.up?"text-[#00ff88]":"text-[#ff4d6d]"}>{ch.v}</span></div>
          <div className="space-y-1">{orders.bids.map((o,i)=><div key={i} className="flex justify-between text-[#00ff88]"><span>{fmt(o.price,sym)}</span><span>{o.qty.toFixed(3)}</span></div>)}</div>
        </div><p className="text-[11px] text-[#9fc8b3] mt-4">Vendas em vermelho. Compras em verde. Ilustração educacional.</p>
      </div>
      <div className="p-3 sm:p-4 order-1 lg:order-2 min-w-0"><canvas ref={canvasRef} className="w-full h-[300px] sm:h-[360px] rounded-xl border border-[#173f2b] block"/><div className="flex justify-between mono text-[10px] text-[#9fc8b3] mt-2"><span>48 PERÍODOS • {pairName[sym]}</span><span>MÉDIA MÓVEL: 7 / 25 / 99</span></div></div>
      <div className="p-4 border-t lg:border-t-0 lg:border-l border-[#173f2b] order-3">
        <p className="text-xs font-black tracking-widest text-[#9fc8b3]">MOEDAS</p><p className="text-[11px] text-[#9fc8b3] mt-1">Toque para trocar o par.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2 mt-3">{(Object.keys(basePrice) as SymbolKey[]).map(k=><button key={k} onClick={()=>{setSym(k); setRefresh(r=>r+1);}} className={`rounded-xl border p-2 sm:p-3 text-left min-w-0 ${sym===k?"bg-[#00ff88] text-black border-[#00ff88]":"border-[#214f38] bg-[#07160f]"}`}><div className="font-black text-sm">{k}</div><div className={`mono text-[9px] sm:text-[10px] leading-tight [overflow-wrap:anywhere] ${sym===k?"text-black/70":"text-[#9fc8b3]"}`}>{fmt(k===sym?last.close:basePrice[k],k)}</div><div className={`text-[10px] font-bold [overflow-wrap:anywhere] ${changeMap[k].up?"text-[#00ff88]":"text-[#ff4d6d]"} ${sym===k?"!text-black":""}`}>{changeMap[k].v}</div></button>)}</div>
      </div>
    </div>
  </section>
}

function SubfolderMenu({onHome,onGo,onHistoria,active}:{onHome:()=>void; onGo:(id:string)=>void; onHistoria:()=>void; active?:string}){
  return <nav aria-label="12 subpastas do PORTAL CRYPY NEWS" className="card rounded-3xl p-4 sm:p-5">
    <p className="text-[11px] tracking-[0.22em] font-black text-[#00ff88]">PORTAL CRYPY NEWS • MENU</p>
    <p className="text-xs text-[#9fc8b3] mt-1">12 subpastas • cada uma é uma página própria.</p>
    <div className="mt-4 space-y-1">
      <button onClick={onHome} className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-bold hover:bg-[#07160f]"><Home size={16} className="text-[#00ff88]"/> Home</button>
      {sections.map(s=><button key={s.id} onClick={()=>onGo(s.id)} className={`w-full flex items-start gap-2 rounded-xl px-3 py-2.5 text-left ${active===s.id?"bg-[#00ff88] text-black":"hover:bg-[#07160f]"}`}><span className="text-lg leading-none shrink-0">{s.emoji}</span><span className="min-w-0"><span className={`block text-[11px] mono ${active===s.id?"text-black/70":"text-[#00ff88]"}`}>{s.id} • {s.slug}</span><span className="block text-sm font-bold leading-tight [overflow-wrap:anywhere]">{s.title}</span></span><ChevronRight size={15} className="ml-auto shrink-0 mt-1"/></button>)}
      <button onClick={onHistoria} className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-bold hover:bg-[#07160f]"><History size={16} className="text-[#00ff88]"/> 13ª Seção • História</button>
    </div>
    <p className="mt-4 rounded-xl bg-[#03070a] border border-[#ffd16666] px-3 py-2 text-[11px] text-[#ffd166] leading-relaxed">Conteúdo educacional. Não é recomendação financeira.</p>
  </nav>
}

function SectionPage({section,onHome,onGo,onHistoria}:{section:Section; onHome:()=>void; onGo:(id:string)=>void; onHistoria:()=>void}){
  const others = sections.filter(s=>s.id!==section.id);
  return <main className="max-w-[1280px] mx-auto px-3 sm:px-6 pb-16">
    <div className="flex flex-wrap items-center gap-2 mt-5">
      <button onClick={onHome} className="flex items-center gap-2 text-sm text-[#9fc8b3] hover:text-[#00ff88]"><ArrowLeft size={17}/> Voltar para Home</button>
      <span className="text-[#214f38]">•</span><span className="mono text-xs text-[#9fc8b3] [overflow-wrap:anywhere]">PORTAL CRYPY NEWS {section.slug}</span>
    </div>
    <div className="grid lg:grid-cols-[300px_1fr] gap-4 mt-4 items-start">
      <aside className="lg:sticky lg:top-[132px]"><SubfolderMenu onHome={onHome} onGo={onGo} onHistoria={onHistoria} active={section.id}/></aside>
      <div className="min-w-0">
        <div className="rounded-3xl border border-[#173f2b] overflow-hidden bg-[#07160f]">
          <div className="p-5 sm:p-9">
            <div className="flex flex-wrap items-center gap-2"><span className="chip rounded-full px-3 py-1 text-[11px] tracking-[0.2em] text-[#00ff88] font-bold">SUBPASTA {section.id} • {section.tag}</span><span className="mono text-xs text-[#9fc8b3]">{section.slug}</span></div>
            <div className="flex items-start gap-3 mt-4"><span className="text-5xl sm:text-6xl leading-none shrink-0" aria-hidden="true">{section.emoji}</span><h1 className="display text-4xl sm:text-6xl leading-[0.95] [overflow-wrap:anywhere]">{section.title}</h1></div>
            <p className="text-[#c9ead6] text-base sm:text-lg max-w-3xl mt-4">{section.desc} Aqui, o ritmo é de aprendizado: contexto primeiro, decisão depois.</p>
            <p className="mt-4 text-xs bg-[#03070a] border border-[#ffd16666] text-[#ffd166] rounded-xl px-3 py-2 inline-block">Conteúdo educacional. Não é recomendação financeira. Não é recomendação de investimento.</p>
            <div className="mt-5 flex flex-wrap gap-2"><span className="text-xs font-black tracking-widest text-[#9fc8b3] w-full">NESTA SUBPASTA</span>{section.topics.map(t=><span key={t} className="chip rounded-full px-3 py-1.5 text-xs font-bold">{t}</span>)}</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <article className="card rounded-3xl p-5 sm:p-6"><p className="text-[#00ff88] text-xs font-black tracking-widest">DESTAQUE</p><h2 className="text-2xl font-black mt-2 leading-tight">O que observar nesta subpasta</h2><p className="text-[#c9ead6] mt-2 leading-relaxed">{section.destaque}</p><div className="mt-4 flex gap-2 flex-wrap"><span className="chip rounded-full px-3 py-1 text-xs">Fonte</span><span className="chip rounded-full px-3 py-1 text-xs">Contexto</span><span className="chip rounded-full px-3 py-1 text-xs">Cautela</span></div></article>
          <article className="card rounded-3xl p-5 sm:p-6"><p className="text-[#00ff88] text-xs font-black tracking-widest">ARTIGO 01</p><h2 className="text-2xl font-black mt-2 leading-tight">Informação primeiro. Decisão depois.</h2><p className="text-[#c9ead6] mt-2 leading-relaxed">{section.artigo}</p></article>
          <article className="card rounded-3xl p-5 sm:p-6"><p className="text-[#ffd166] text-xs font-black tracking-widest">TUTORIAL</p><h2 className="text-2xl font-black mt-2 leading-tight">Passo a passo, sem pular etapas</h2><ol className="text-[#c9ead6] mt-3 space-y-2 list-decimal pl-5">{section.tutorial.map((t,i)=><li key={i}>{t}</li>)}</ol></article>
          <article className="card rounded-3xl p-5 sm:p-6 border-[#ff4d6d66]"><p className="text-[#ff4d6d] text-xs font-black tracking-widest">ALERTA</p><h2 className="text-2xl font-black mt-2 leading-tight">Desconfie do que parece urgente demais</h2><p className="text-[#c9ead6] mt-2 leading-relaxed">{section.alerta}</p><button onClick={()=>onGo("12")} className="mt-4 bg-[#ff4d6d] text-white px-4 py-2 rounded-full text-xs font-black">IR PARA ALERTAS • SUBPASTA 12</button></article>
        </div>

        <div className="card rounded-3xl p-5 sm:p-6 mt-4"><h3 className="text-xl font-black">Conteúdo desta subpasta</h3><ul className="mt-3 grid sm:grid-cols-2 gap-2">{section.topics.map((t,i)=><li key={t} className="flex gap-2 text-sm text-[#c9ead6]"><span className="mono text-[#00ff88] font-black">{section.id}.{i+1}</span><span className="[overflow-wrap:anywhere]">{t}</span></li>)}</ul></div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3"><h3 className="text-xl font-black">Explorar as outras 11 subpastas</h3><div className="flex gap-2"><button onClick={onHome} className="border border-[#214f38] px-4 py-2 rounded-full text-xs font-black">HOME</button><button onClick={onHistoria} className="bg-[#00ff88] text-black px-4 py-2 rounded-full text-xs font-black">HISTÓRIA • 13ª SEÇÃO</button></div></div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">{others.map(s=><button key={s.id} onClick={()=>onGo(s.id)} className="card rounded-2xl p-4 text-left"><span className="text-2xl" aria-hidden="true">{s.emoji}</span><span className="block mono text-[#00ff88] text-xs mt-2">{s.id} • {s.slug}</span><span className="block font-bold mt-1 leading-tight [overflow-wrap:anywhere]">{s.title}</span><span className="block text-xs text-[#9fc8b3] mt-1">Entrar na subpasta →</span></button>)}</div>
        <p className="mt-4 text-xs text-[#9fc8b3]">Você está em PORTAL CRYPY NEWS {section.slug}. Use o menu lateral para ir para Home, qualquer uma das 12 subpastas ou a História.</p>
      </div>
    </div>
  </main>
}

function HistoryPage({onHome,onGo}:{onHome:()=>void; onGo:(id:string)=>void}){
  return <main className="max-w-[1280px] mx-auto px-3 sm:px-6 pb-16">
    <button onClick={onHome} className="mt-5 flex items-center gap-2 text-sm text-[#9fc8b3] hover:text-[#00ff88]"><ArrowLeft size={17}/> Voltar para Home</button>
    <div className="mt-4 rounded-[28px] overflow-hidden border border-[#173f2b] relative min-h-[360px] sm:min-h-[430px]"><img src={studio} alt="Estúdio PORTAL CRYPY NEWS com bancada verde e telas" className="absolute inset-0 w-full h-full object-cover"/><div className="absolute inset-0 bg-gradient-to-t from-[#03070a] via-[#03070a66] to-transparent"/><div className="relative p-5 sm:p-9 pt-32 sm:pt-48"><span className="bg-[#00ff88] text-black text-[11px] font-black tracking-[0.2em] px-3 py-1 rounded-full">13ª SEÇÃO • HISTÓRIA • PORTAL CRYPY NEWS</span><h1 className="display text-4xl sm:text-6xl leading-[0.95] mt-3">A HISTÓRIA DO<br/><span className="text-[#00ff88]">PORTAL CRYPY NEWS</span></h1><p className="max-w-2xl text-[#d7f7e5] mt-3">Uma história sobre aprender antes de decidir — e sobre uma colmeia que cresce quando compartilha conhecimento com responsabilidade.</p></div></div>
    <div className="grid md:grid-cols-2 gap-4 mt-4">{chapters.map(c=><article key={c.n} className="card rounded-3xl p-5 sm:p-6 flex gap-4"><span className="display text-4xl text-[#00ff88] shrink-0">{c.n}</span><div><h2 className="font-black text-xl leading-tight">{c.t}</h2><p className="text-[#c9ead6] mt-2 leading-relaxed">{c.d}</p></div></article>)}</div>
    <h2 className="display text-3xl sm:text-4xl mt-12">PERSONAGENS</h2>
    <div className="grid md:grid-cols-2 gap-4 mt-4">
      <article className="card rounded-3xl overflow-hidden"><img src={reporter} alt="CRYPY, apresentador de cristal verde, na bancada" className="w-full h-[290px] object-cover"/><div className="p-5"><h3 className="text-2xl font-black">CRYPY</h3><p className="text-[#00ff88] font-bold mt-1">“Informação primeiro. Decisão depois.”</p><p className="text-[#c9ead6] mt-2">Apresentador de cristal verde, com núcleo galáxia. Transforma temas complexos em conversa clara e calma.</p></div></article>
      <article className="card rounded-3xl overflow-hidden"><img src={dolaTerno} alt="Dola AI, inteligência da bancada" className="w-full h-[290px] object-cover"/><div className="p-5"><h3 className="text-2xl font-black">Dola AI / BABY I.A.</h3><p className="text-[#00ff88] font-bold mt-1">“Dados organizados, mente tranquila.”</p><p className="text-[#c9ead6] mt-2">A inteligência da bancada. Organiza dados, resume o essencial e ajuda a manter o foco no que realmente importa.</p></div></article>
    </div>
    <div className="card rounded-3xl p-5 sm:p-6 mt-4 grid md:grid-cols-[180px_1fr] gap-5 items-center"><img src={moeda} alt="Moeda CRYPY-WEB 3.1" className="w-full md:w-[180px] h-[160px] object-cover rounded-2xl"/><div><p className="text-xs font-black tracking-widest text-[#ffd166]">ECOSSISTEMA</p><h3 className="text-2xl font-black mt-1">Moeda CRYPY-WEB 3.1</h3><p className="text-[#c9ead6] mt-2">O símbolo da passagem do conteúdo para o ecossistema: aprender, criar, participar e construir a CRYPY-LAND com a comunidade.</p></div></div>
    <h2 className="display text-3xl sm:text-4xl mt-12">GALERIA DO ESTÚDIO</h2><p className="text-[#9fc8b3] text-sm mt-1">A bancada, os bastidores e os personagens que dão vida ao portal.</p>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
      {[{src:reporterVertical,alt:"CRYPY repórter em retrato vertical"},{src:dolaControle,alt:"Dola AI na sala de controle"},{src:dolaPalco,alt:"Dola AI no palco do estúdio"},{src:dolaEspaco,alt:"Dola AI em cenário espacial"}].map((im,i)=><figure key={i} className="rounded-2xl overflow-hidden border border-[#173f2b] bg-[#07160f]"><img src={im.src} alt={im.alt} className="w-full h-[250px] sm:h-[300px] object-cover"/><figcaption className="p-3 text-xs text-[#c9ead6]">{im.alt}</figcaption></figure>)}
    </div>
    <h2 className="display text-3xl sm:text-4xl mt-12">CONTINUAR EXPLORANDO</h2>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">{sections.slice(0,4).map(s=><button key={s.id} onClick={()=>onGo(s.id)} className="card rounded-2xl p-4 text-left"><span className="text-2xl">{s.emoji}</span><span className="block mono text-[#00ff88] text-xs mt-2">{s.id}</span><span className="block font-bold mt-1 leading-tight">{s.title}</span></button>)}</div>
  </main>
}

export default function App(){
  const [page,setPage]=useState<string>("home");
  const [query,setQuery]=useState("");
  const [menuOpen,setMenuOpen]=useState(false);
  const go=(p:string)=>{ setPage(p); setMenuOpen(false); window.scrollTo({top:0,behavior:"smooth"}); };
  const filtered=sections.filter(s=>s.title.toLowerCase().includes(query.toLowerCase())||s.desc.toLowerCase().includes(query.toLowerCase())||s.id.includes(query)||s.slug.includes(query.toLowerCase()));
  const activeSection=sections.find(s=>s.id===page);
  return <div data-safe-area-inset-root style={{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)"}} className="min-h-[100dvh] bg-[#03070a] text-[#eafff3] overflow-x-clip">
    <header data-safe-area-sticky-top style={{top:"var(--safe-area-inset-top)"}} className="sticky z-40 bg-[#03070a]/95 backdrop-blur border-b border-[#173f2b]">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 h-[64px] flex items-center gap-2 sm:gap-3">
        <button onClick={()=>setMenuOpen(v=>!v)} className="lg:hidden w-9 h-9 grid place-items-center rounded-full border border-[#214f38]" aria-label={menuOpen?"Fechar menu das 12 subpastas":"Abrir menu das 12 subpastas"}>{menuOpen?<X size={18}/>:<Menu size={18}/>}</button>
        <button onClick={()=>go("home")} className="flex items-center gap-2 min-w-0"><span className="w-9 h-9 rounded-lg bg-[#00ff88] text-black grid place-items-center font-black text-lg">C</span><span className="display leading-none text-left"><span className="block text-[19px] sm:text-[22px]">PORTAL <span className="text-[#00ff88]">CRYPY NEWS</span></span><span className="hidden sm:block text-[9px] tracking-[0.28em] text-[#9fc8b3]">ANÁLISE • MERCADO • INFORMAÇÃO</span></span></button>
        <nav className="ml-auto flex items-center gap-1 sm:gap-2 text-[12px] sm:text-sm font-bold"><button onClick={()=>go("home")} className="px-2 sm:px-3 py-2 rounded-full hover:text-[#00ff88]">HOME</button><button onClick={()=>{go("home"); setTimeout(()=>document.getElementById("noticias")?.scrollIntoView({behavior:"smooth"}),120);}} className="px-2 sm:px-3 py-2 rounded-full hover:text-[#00ff88] flex items-center gap-1"><Newspaper size={14}/> NOTÍCIAS</button><button onClick={()=>go("home")} className="hidden sm:flex px-2 sm:px-3 py-2 rounded-full text-[#00ff88] items-center gap-1"><Radio size={14}/> AO VIVO</button><button onClick={()=>go("historia")} className="hidden md:flex px-3 py-2 rounded-full hover:text-[#00ff88] items-center gap-1"><History size={15}/> HISTÓRIA</button></nav>
      </div>
      <div className="border-t border-[#173f2b]"><div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-2 flex gap-2 overflow-x-auto no-scrollbar text-[11px] sm:text-xs font-bold">{sections.map(s=><button key={s.id} onClick={()=>go(s.id)} className={`shrink-0 px-3 py-1.5 rounded-full border ${page===s.id?"bg-[#00ff88] text-black border-[#00ff88]":"border-[#214f38] hover:border-[#00ff88] hover:text-[#00ff88]"}`}><span className="mr-1">{s.emoji}</span>{s.id} • {s.title}</button>)}<button onClick={()=>go("historia")} className="shrink-0 px-3 py-1.5 rounded-full bg-[#00ff88] text-black">HISTÓRIA</button></div></div>
      {menuOpen && <div className="lg:hidden border-t border-[#173f2b] max-h-[60vh] overflow-y-auto p-3"><SubfolderMenu onHome={()=>go("home")} onGo={(id)=>go(id)} onHistoria={()=>go("historia")} active={page}/></div>}
    </header>

    {page==="home" && <main className="max-w-[1280px] mx-auto px-3 sm:px-6 pb-16">
      <section className="mt-4 grid lg:grid-cols-[1.25fr_0.75fr] rounded-[28px] overflow-hidden border border-[#173f2b] bg-[#07160f]">
        <div className="p-5 sm:p-9"><span className="inline-flex items-center gap-2 bg-[#00ff88]/15 border border-[#00ff88]/40 text-[#00ff88] px-3 py-1 rounded-full text-[11px] font-black tracking-widest"><Zap size={13}/> PORTAL CRYPY NEWS • EM TEMPO REAL</span><h1 className="display text-[42px] leading-[0.9] sm:text-[72px] mt-5">PORTAL<br/><span className="text-[#00ff88]">CRYPY NEWS</span></h1><p className="text-base sm:text-xl text-[#c9ead6] mt-4 max-w-xl">ANÁLISE • MERCADO • INFORMAÇÃO EM TEMPO REAL. Informação primeiro. Decisão depois. Explore as 12 subpastas abaixo.</p><div className="flex flex-wrap gap-2 mt-6"><button onClick={()=>document.getElementById("ao-vivo")?.scrollIntoView({behavior:"smooth"})} className="bg-[#00ff88] text-black px-5 py-3 rounded-full font-black text-sm flex items-center gap-2"><Play size={16}/> VER AO VIVO</button><button onClick={()=>go("historia")} className="border border-[#00ff88] text-[#00ff88] px-5 py-3 rounded-full font-black text-sm">CONHECER A HISTÓRIA</button><button onClick={()=>document.getElementById("noticias")?.scrollIntoView({behavior:"smooth"})} className="border border-[#214f38] text-[#c9ead6] px-5 py-3 rounded-full font-black text-sm">NOTÍCIAS DA INTERNET</button></div><div className="mt-6 flex items-center gap-2 text-sm text-[#9fc8b3]"><Clock3 size={16}/> Atualização contínua • Brasília • Conteúdo educacional</div></div>
        <div className="relative min-h-[260px]"><img src={studio} alt="Estúdio PORTAL CRYPY NEWS com bancada verde e telas" className="absolute inset-0 w-full h-full object-cover"/><div className="absolute inset-0 bg-gradient-to-r from-[#07160f] to-transparent"/><div className="absolute bottom-4 left-4 right-4 flex gap-2"><span className="bg-black/70 backdrop-blur px-3 py-2 rounded-full text-xs font-bold">● ESTÚDIO CRYPY</span><span className="bg-[#00ff88] text-black px-3 py-2 rounded-full text-xs font-black">NO AR</span></div></div>
      </section>

      <section className="grid sm:grid-cols-3 gap-3 mt-4" aria-label="Principais moedas">
        {[{s:"BTC",p:"$74,862.23",v:"▼ -0.03%",up:false},{s:"ETH",p:"$2,126.17",v:"▲ +0.23%",up:true},{s:"USDT",p:"$0.9985",v:"▼ -0.06%",up:false}].map(c=><article key={c.s} className="card rounded-2xl p-4 flex items-center justify-between"><div><p className="text-xs tracking-widest text-[#9fc8b3] font-bold">{c.s} / USDT</p><p className="mono text-2xl sm:text-3xl font-black mt-1">{c.p}</p></div><span className={`flex items-center gap-1 text-sm font-black ${c.up?"text-[#00ff88]":"text-[#ff4d6d]"}`}>{c.up?<ArrowUpRight size={18}/>:<ArrowDownRight size={18}/>} {c.v}</span></article>)}
      </section>

      <ChartPanel/>
      <div className="mt-3 rounded-xl border border-[#ffd16666] bg-[#ffd1660d] px-4 py-3 text-xs sm:text-sm text-[#ffd166] flex gap-2"><Newspaper className="shrink-0" size={18}/><p><b>Aviso:</b> Simulação visual educacional. Não é cotação real. Não é recomendação financeira. Não é recomendação de investimento.</p></div>
      <NewsSection/>

      <section className="mt-12"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[#00ff88] text-xs font-black tracking-[0.24em]">13ª SEÇÃO</p><h2 className="display text-4xl sm:text-5xl mt-1">HISTÓRIA</h2></div><button onClick={()=>go("historia")} className="text-sm font-bold text-[#00ff88] flex items-center gap-1">Ver os 8 capítulos <ChevronRight size={16}/></button></div>
        <div className="grid md:grid-cols-3 gap-4 mt-5">
          <button onClick={()=>go("historia")} className="card rounded-3xl overflow-hidden text-left md:row-span-2"><img src={studio} alt="Estúdio PORTAL CRYPY NEWS" className="w-full h-[220px] md:h-[300px] object-cover"/><div className="p-5"><h3 className="text-2xl font-black">O estúdio onde tudo acontece</h3><p className="text-[#c9ead6] mt-2">A bancada, o cristal verde e a colmeia por trás do portal.</p></div></button>
          <button onClick={()=>go("historia")} className="card rounded-3xl overflow-hidden text-left"><img src={dolaTerno} alt="Dola AI" className="w-full h-[170px] object-cover"/><div className="p-4"><h3 className="font-black text-lg">Dola AI</h3><p className="text-sm text-[#9fc8b3]">Dados organizados, mente tranquila.</p></div></button>
          <button onClick={()=>go("historia")} className="card rounded-3xl overflow-hidden text-left"><img src={reporter} alt="CRYPY apresentador" className="w-full h-[170px] object-cover"/><div className="p-4"><h3 className="font-black text-lg">CRYPY</h3><p className="text-sm text-[#9fc8b3]">Informação primeiro. Decisão depois.</p></div></button>
          <button onClick={()=>go("historia")} className="card rounded-3xl overflow-hidden text-left md:col-span-2"><div className="grid sm:grid-cols-[170px_1fr]"><img src={moeda} alt="Moeda CRYPY-WEB 3.1" className="w-full h-[150px] sm:h-full object-cover"/><div className="p-5"><h3 className="font-black text-lg">Moeda CRYPY-WEB 3.1</h3><p className="text-sm text-[#c9ead6] mt-1">Do conteúdo para o ecossistema — e para a CRYPY-LAND.</p><span className="inline-block mt-3 text-xs font-black text-[#00ff88]">ABRIR HISTÓRIA →</span></div></div></button>
        </div>
      </section>

      <section className="mt-14" id="subpastas"><div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3"><div><p className="text-[#00ff88] text-xs font-black tracking-[0.24em]">EXPLORE O PORTAL • 12 SUBPASTAS</p><h2 className="display text-4xl sm:text-5xl mt-1">EXPLORE AS 12 SEÇÕES</h2><p className="text-sm text-[#9fc8b3] mt-2">Cada card abre a página da subpasta: /01 a /12.</p></div><label className="flex items-center gap-2 bg-[#07160f] border border-[#214f38] rounded-full px-4 py-2.5 w-full sm:w-[300px]"><Search size={17} className="text-[#9fc8b3]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar subpasta..." className="bg-transparent outline-none text-sm w-full placeholder:text-[#7ea793]"/></label></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5">{filtered.map(s=>{ const Icon=s.icon; return <article key={s.id} className="section-btn card rounded-3xl p-5 flex flex-col"><div className="flex justify-between items-start"><span className="flex items-center gap-2"><span className="text-3xl leading-none" aria-hidden="true">{s.emoji}</span><span className="mono text-[#00ff88] font-black">{s.id}</span></span><span className="w-10 h-10 rounded-xl bg-[#00ff88]/15 grid place-items-center text-[#00ff88]"><Icon size={20}/></span></div><p className="mono text-[11px] text-[#9fc8b3] mt-3 [overflow-wrap:anywhere]">{s.slug}</p><h3 className="font-black text-xl leading-tight mt-1 [overflow-wrap:anywhere]">{s.title}</h3><p className="text-sm text-[#9fc8b3] mt-2 leading-relaxed flex-1">{s.desc}</p><div className="flex flex-wrap gap-1.5 mt-3">{s.topics.slice(0,3).map(t=><span key={t} className="chip rounded-full px-2 py-0.5 text-[11px]">{t}</span>)}</div><button onClick={()=>go(s.id)} className="mt-4 bg-[#00ff88] text-black px-4 py-2.5 rounded-full text-xs font-black self-start">ENTRAR NA SUBPASTA →</button></article>})}</div>
        {filtered.length===0 && <p className="mt-5 text-[#9fc8b3]">Nenhuma subpasta encontrada. Tente outro termo.</p>}
      </section>
    </main>}

    {page==="historia" && <HistoryPage onHome={()=>go("home")} onGo={(id)=>go(id)}/>}
    {activeSection && <SectionPage section={activeSection} onHome={()=>go("home")} onGo={(id)=>go(id)} onHistoria={()=>go("historia")}/>}
    <footer className="border-t border-[#173f2b] bg-[#020503]"><div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-8 flex flex-col sm:flex-row gap-4 justify-between"><div><p className="display text-xl">PORTAL <span className="text-[#00ff88]">CRYPY NEWS</span></p><p className="text-xs text-[#9fc8b3] mt-1">Informação primeiro. Decisão depois.</p></div><p className="text-xs text-[#9fc8b3] max-w-md leading-relaxed">Conteúdo educacional. Simulação visual. Não é cotação real, não é recomendação financeira e não é recomendação de investimento.</p></div></footer>
  </div>
}
