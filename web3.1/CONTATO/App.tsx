import React, { useState } from 'react';
import { Copy, Check, ShieldAlert, Sparkles, X, Play, Heart, MessageCircle, Users, Star, ChevronRight, Mail, Globe, Github, ShoppingBag, Gamepad2, BookOpen, Palette, Landmark, FileText, Home } from 'lucide-react';
import bgUrl from './assets/f792e3bbc73db66f-img-u7532891018891177191-1.png';

type Tab = 'Reels' | 'Perfil' | 'Scraps' | 'Comunidades' | 'Depoimentos';

const guides = [
  { n: '01', title: 'Como contribuir', text: 'Contribuições úteis incluem revisão de conteúdo, documentação, acessibilidade, testes reproduzíveis, relatos de erros e propostas de melhoria. Informe a página, o navegador, o comportamento observado e os passos para reproduzir o problema.' },
  { n: '02', title: 'Como relatar um problema', text: 'Descreva o que esperava, o que aconteceu, quando ocorreu e qual dispositivo/navegador utilizou. Inclua capturas sem dados pessoais. Não publique tokens de acesso, endereços privados ou segredos.' },
  { n: '03', title: 'Parcerias e propostas', text: 'Uma proposta deve indicar objetivo, benefício para a comunidade, recursos necessários, riscos, dependências, responsável e forma de validação. Propostas financeiras ou comerciais precisam de avaliação específica e não são aprovadas automaticamente.' },
  { n: '04', title: 'Segurança e denúncias', text: 'Se encontrar phishing, abuso, exposição de dados ou conteúdo impróprio, não amplifique o material. Registre o endereço e o contexto sem compartilhar dados sensíveis. Canais formais de denúncia e suporte deverão ser publicados quando estiverem implementados e monitorados.' },
];

const channels = [
  { icon: Globe, kicker: 'Site oficial', title: 'CryptoëCrypto', value: 'www.cryptoecrypto.com.br', href: 'https://www.cryptoecrypto.com.br', note: 'Página principal do projeto.' },
  { icon: Users, kicker: 'Redes sociais', title: 'Facebook', value: 'profile.php?id=61596597954094', href: 'https://www.facebook.com/profile.php?id=61596597954094', note: 'Identificador público informado pelo projeto.' },
  { icon: Users, kicker: 'Redes sociais', title: 'Instagram', value: '@cryptoecryptosubc', href: 'https://www.instagram.com/cryptoecryptosubc', note: 'Acompanhe as publicações do projeto.' },
  { icon: Users, kicker: 'Redes sociais', title: 'X', value: '@cryptosubc', href: 'https://x.com/cryptosubc', note: 'Acompanhe as publicações do projeto.' },
  { icon: Github, kicker: 'Desenvolvimento', title: 'GitHub', value: 'cryptoecrypto / WEB3.1', href: 'https://github.com/cryptoecrypto/WEB3.1', note: 'Repositório do projeto WEB3.1.' },
  { icon: ShoppingBag, kicker: 'Colecionáveis digitais', title: 'OpenSea', value: 'Perfil: CryptoeCrypto · Link curto: r/CryptoeCrypto · Coleção: collection/artccath', href: 'https://opensea.io/CryptoeCrypto', note: 'Coleção Artcat-by-CryptoëCrypto.' },
  { icon: Mail, kicker: 'Contato por e-mail', title: 'Fale com o projeto', value: 'cryptoecryptosubc@gmail.com', href: 'https://mail.google.com/mail/?view=cm&fs=1&to=cryptoecryptosubc@gmail.com', note: 'Ao escrever, descreva o assunto e inclua apenas as informações necessárias para a solicitação.' },
];

const directLinks = [
  { label: 'Site oficial', detail: 'www.cryptoecrypto.com.br', href: 'https://www.cryptoecrypto.com.br' },
  { label: 'Facebook', detail: 'profile.php?id=61596597954094', href: 'https://www.facebook.com/profile.php?id=61596597954094' },
  { label: 'Instagram', detail: '@cryptoecryptosubc', href: 'https://www.instagram.com/cryptoecryptosubc' },
  { label: 'X', detail: '@cryptosubc', href: 'https://x.com/cryptosubc' },
  { label: 'GitHub / WEB3.1', detail: 'cryptoecrypto / WEB3.1', href: 'https://github.com/cryptoecrypto/WEB3.1' },
  { label: 'OpenSea Perfil', detail: 'Perfil: CryptoeCrypto', href: 'https://opensea.io/CryptoeCrypto' },
  { label: 'OpenSea Link curto', detail: 'Link curto: r/CryptoeCrypto', href: 'https://opensea.io/r/CryptoeCrypto' },
  { label: 'OpenSea Coleção Artcat', detail: 'Coleção: collection/artccath', href: 'https://opensea.io/collection/artccath' },
];

const gmailComposeHref = 'https://mail.google.com/mail/?view=cm&fs=1&to=cryptoecryptosubc@gmail.com';

const footerAreas = [
  { label: 'CRYPY INFINYT', icon: Sparkles }, { label: 'NFT COLLECTION', icon: Palette }, { label: 'ESQUADRÃO DAS CORES', icon: Palette },
  { label: 'CRYPY ACADEMY WEB3.1', icon: BookOpen }, { label: 'BIOGRAFIA CRYPY', icon: BookOpen }, { label: 'MUSEU DIGITAL', icon: Landmark },
  { label: 'ART-FIGURE / MARKETPLACE', icon: ShoppingBag }, { label: 'CRYPY GAMES ARENA', icon: Gamepad2 },
  { label: 'CRYPYKUT', icon: Users }, { label: 'BABY I.A. CENTRO DE CONHECIMENTO', icon: Sparkles },
  { label: 'WHITE PAPER CRYPY', icon: FileText }, { label: 'CONTATO CRYPY', icon: Home },
];

const reels = [
  { title: 'A colmeia acorda', tag: 'MUNDO CRYPY', time: '0:42', likes: '1.2 mil' },
  { title: 'Cores que contam histórias', tag: 'ESQUADRÃO DAS CORES', time: '0:58', likes: '986' },
  { title: 'Um museu dentro do jogo', tag: 'MUSEU DIGITAL', time: '1:04', likes: '743' },
  { title: 'Pergunta da BABY', tag: 'CENTRO DE CONHECIMENTO', time: '0:37', likes: '1.5 mil' },
];

export default function App() {
  const [copied, setCopied] = useState<string | null>(null);
  const [crypykut, setCrypykut] = useState(false);
  const [tab, setTab] = useState<Tab>('Reels');
  const [secret, setSecret] = useState(false);
  const [gmailSteps, setGmailSteps] = useState(false);
  const [activeArea, setActiveArea] = useState('CONTATO CRYPY');
  const [scrap, setScrap] = useState('');
  const [scraps, setScraps] = useState([
    { from: 'Visitante da colmeia', text: 'Cheguei pela página de contato e adorei o mapa de conhecimento. Qual área devo explorar primeiro?' },
    { from: 'Explorador iniciante', text: 'Deixando um registro de visita: o Esquadrão das Cores me fez querer aprender mais sobre o universo.' },
  ]);

  const copyText = (value: string, key: string) => {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); setCopied(key); window.setTimeout(() => setCopied(null), 2200); } catch { setCopied(null); }
    document.body.removeChild(ta);
  };

  const sendScrap = () => {
    if (!scrap.trim()) return;
    setScraps([{ from: 'Você · rascunho local', text: scrap.trim() }, ...scraps]);
    setScrap('');
  };

  const tabs: Tab[] = ['Reels', 'Perfil', 'Scraps', 'Comunidades', 'Depoimentos'];

  return (
    <div data-safe-area-inset-root="true" className="relative min-h-screen overflow-x-clip bg-[#040806] text-[#eafff3]" style={{ boxSizing: 'border-box', paddingTop: 'var(--safe-area-inset-top)' }}>
      <div className="fixed inset-0 -z-0" aria-hidden="true">
        <img src={bgUrl} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[#020704]/[0.72]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#020704]/70 via-transparent to-[#020704]" />
        <div className="hex-grid absolute inset-0 opacity-40" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1180px] px-4 sm:px-6 lg:px-8">
        {/* TOPO */}
        <header className="pb-10 pt-8 sm:pt-12">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#00ff88]/50 bg-[#00ff88]/10 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-[#00ff88]">CONTEÚDO EDITORIAL</span>
            <span className="rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-bold tracking-[0.2em]">WEB3.1</span>
            <span className="rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-bold tracking-[0.2em]">VERSÃO 1.0</span>
          </div>
          <p className="mt-7 text-xs font-bold tracking-[0.3em] text-[#00ff88]">CRYPTOËCRYPTO / CRYPY · ÁREA 12</p>
          <h1 className="font-display neon-glow mt-3 text-[clamp(2.4rem,8vw,5.2rem)] font-black leading-[0.92] tracking-tight">CONTATO<br />CRYPY</h1>
          <p className="mt-5 max-w-3xl text-xl font-semibold leading-snug text-white sm:text-2xl">Encontre caminhos para conhecer, acompanhar e contribuir com o projeto.</p>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#c5ded0] sm:text-lg">Esta página reúne os canais oficiais informados pelo projeto para contato, acompanhamento e descoberta. Não há formulário conectado a um serviço de atendimento nesta versão. Não envie credenciais, chaves privadas, documentos pessoais ou informações financeiras por canais públicos.</p>

          <div className="mt-8 grid gap-3 border-y border-[#00ff88]/25 py-5 sm:grid-cols-3">
            <div><p className="text-[11px] font-bold tracking-[0.2em] text-[#00ff88]">PROPÓSITO</p><p className="mt-1 font-semibold">Conexões oficiais e participação responsável</p></div>
            <div><p className="text-[11px] font-bold tracking-[0.2em] text-[#00ff88]">PRINCÍPIO</p><p className="mt-1 font-semibold">Utilidade, segurança e transparência</p></div>
            <div><p className="text-[11px] font-bold tracking-[0.2em] text-[#00ff88]">CONEXÃO</p><p className="mt-1 font-semibold">Parte de uma colmeia com 12 áreas</p></div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#canais" className="rounded-full bg-[#00ff88] px-5 py-3 text-sm font-black tracking-wide text-[#03150b]">VER CANAIS OFICIAIS</a>
            <button onClick={() => setCrypykut(true)} className="rounded-full border border-[#00ff88] px-5 py-3 text-sm font-black tracking-wide text-[#00ff88]">ABRIR CRYPYKUT ↗</button>
          </div>
        </header>

        {/* 01-04 */}
        <section aria-labelledby="guias" className="py-8">
          <div className="mb-5 flex items-end justify-between gap-4"><h2 id="guias" className="font-display text-2xl font-extrabold sm:text-3xl">COMECE POR AQUI</h2><span className="hidden text-sm font-bold tracking-[0.2em] text-[#00ff88] sm:block">01 — 04</span></div>
          <div className="grid gap-4 md:grid-cols-2">
            {guides.map((g) => (
              <article key={g.n} className="card-shadow rounded-2xl border border-[#00ff88]/25 bg-[#07130d]/90 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4"><span className="font-display text-4xl font-black text-[#00ff88]">{g.n}</span><ChevronRight className="text-[#00ff88]" size={22} /></div>
                <h3 className="font-display mt-4 text-lg font-bold">{g.title}</h3>
                <p className="mt-2 leading-relaxed text-[#c5ded0]">{g.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* MAPA */}
        <section className="grid gap-4 py-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="rounded-2xl border border-white/15 bg-black/55 p-6 sm:p-8">
            <p className="text-xs font-bold tracking-[0.25em] text-[#00ff88]">MAPA DE CONHECIMENTO</p>
            <h2 className="font-display mt-3 text-3xl font-extrabold leading-tight">O QUE ESTA ÁREA<br />ORGANIZA</h2>
            <p className="mt-3 text-[#c5ded0]">Use este mapa como um roteiro. Cada item aponta para uma forma de participar com clareza e cuidado.</p>
            <button onClick={() => document.getElementById('canais')?.scrollIntoView({ behavior: 'smooth' })} className="mt-5 rounded-full border border-[#00ff88] px-4 py-2 text-sm font-bold text-[#00ff88]">Ir para os canais ↓</button>
          </div>
          <ul className="grid content-stretch gap-2">
            {['Contribuições técnicas e editoriais', 'Relatos de erros reproduzíveis', 'Propostas de parceria com escopo claro', 'Orientações de segurança e privacidade', 'Canais oficiais e perfis públicos listados nesta página'].map((item, i) => (
              <li key={item} className="flex items-center gap-3 rounded-xl border border-[#00ff88]/20 bg-[#07130d]/90 px-4 py-3"><span className="font-display text-sm font-black text-[#00ff88]">0{i + 1}</span><span className="font-semibold">{item}</span></li>
            ))}
          </ul>
        </section>

        {/* CANAIS */}
        <section id="canais" className="py-10">
          <p className="text-xs font-bold tracking-[0.25em] text-[#00ff88]">CANAIS OFICIAIS · CRYPTOËCRYPTO / CRYPY</p>
          <h2 className="font-display mt-3 text-3xl font-extrabold sm:text-4xl">Conecte-se com o CRYPY</h2>
          <p className="mt-3 max-w-3xl text-lg text-[#c5ded0]">Use os endereços abaixo para conhecer o projeto, acompanhar as publicações e entrar em contato. Confira sempre o domínio e o perfil antes de compartilhar informações.</p>
          <p className="mt-3 text-sm text-[#8fb0a0]">Toque no endereço para abrir direto na rede, em nova aba — ou use COPIAR para colar onde precisar.</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {channels.map((c, idx) => {
              const Icon = c.icon;
              const key = `${c.title}-${idx}`;
              const isCopied = copied === key;
              return (
                <article key={key} className="card-shadow flex flex-col rounded-2xl border border-[#00ff88]/25 bg-[#07130d]/95 p-5">
                  <div className="flex items-center gap-2 text-[11px] font-black tracking-[0.2em] text-[#00ff88]"><Icon size={16} /><span>{c.kicker.toUpperCase()}</span></div>
                  <h3 className="font-display mt-3 text-xl font-bold">{c.title}</h3>
                  <a href={c.href} target="_blank" rel="noopener" title={`Abrir ${c.title} em nova aba`} className="mt-3 block min-h-[52px] break-words rounded-lg bg-black/50 px-3 py-3 font-mono text-sm leading-relaxed text-[#7dffc0] underline decoration-[#00ff88]/50 underline-offset-4 transition hover:bg-black/70 hover:text-white [overflow-wrap:anywhere]">{c.value} ↗</a>
                  <p className="mt-3 flex-1 text-[#c5ded0]">{c.note}</p>
                  <button onClick={() => copyText(c.value, key)} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-black tracking-wide ${isCopied ? 'bg-white text-black' : 'bg-[#00ff88] text-[#03150b]'}`}>
                    {isCopied ? <><Check size={18} /> COPIADO!</> : <><Copy size={18} /> COPIAR</>}
                  </button>
                </article>
              );
            })}
          </div>
          {copied && <p role="status" className="mt-3 rounded-lg border border-[#00ff88]/40 bg-black/60 px-3 py-2 text-sm font-bold text-[#00ff88]">Endereço copiado. Cole-o com atenção e confira antes de enviar qualquer mensagem.</p>}

          <div className="mt-6 rounded-2xl border border-[#00ff88]/35 bg-[#07130d]/95 p-5 sm:p-6">
            <p className="text-[11px] font-black tracking-[0.25em] text-[#00ff88]">CANAIS OFICIAIS · ACESSO RÁPIDO</p>
            <h3 className="font-display mt-2 text-2xl font-extrabold">LINKS DIRETOS — CLIQUE E VAI DIRETO</h3>
            <p className="mt-2 leading-relaxed text-[#c5ded0]">Cada botão abaixo usa o mesmo endereço já exibido nos canais acima. Clique para abrir direto na rede correspondente, em nova aba.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {directLinks.map((link) => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener" className="group flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-left transition hover:border-[#00ff88]/60 hover:bg-black/70">
                  <span className="min-w-0">
                    <span className="block font-display font-bold text-white">{link.label}</span>
                    <span className="mt-1 block break-words font-mono text-xs leading-relaxed text-[#7dffc0] [overflow-wrap:anywhere]">{link.detail}</span>
                  </span>
                  <span aria-hidden="true" className="shrink-0 rounded-full bg-[#00ff88] px-3 py-1 text-xs font-black text-[#03150b]">ABRIR ↗</span>
                </a>
              ))}
            </div>
            <p className="mt-4 text-sm text-[#8fb0a0]">Confira sempre o domínio e o perfil antes de compartilhar informações.</p>
          </div>

          <div className="mt-4 rounded-2xl border border-[#00ff88]/35 bg-[#07130d]/95 p-5 sm:p-6">
            <p className="text-[11px] font-black tracking-[0.25em] text-[#00ff88]">CANAIS OFICIAIS · E-MAIL</p>
            <h3 className="font-display mt-2 text-2xl font-extrabold">CONECTAR COM GMAIL — CONEXÃO REAL</h3>
            <p className="mt-3 max-w-3xl leading-relaxed text-[#c5ded0]">Conecte seu Gmail para escrever para o projeto sem sair da sua conta. A conexão real é feita pelo seu provedor de e-mail, fora desta página.</p>
            <p className="mt-3 break-words font-mono text-sm text-[#7dffc0] [overflow-wrap:anywhere]">Destinatário: cryptoecryptosubc@gmail.com</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={gmailComposeHref} target="_blank" rel="noopener" className="rounded-full bg-[#00ff88] px-5 py-3 text-sm font-black tracking-wide text-[#03150b]">ABRIR GMAIL PARA ESCREVER ↗</a>
              <button onClick={() => setGmailSteps(!gmailSteps)} aria-expanded={gmailSteps} className="rounded-full border border-[#00ff88] px-5 py-3 text-sm font-black tracking-wide text-[#00ff88]">{gmailSteps ? 'OCULTAR PASSO A PASSO' : 'CONECTAR GMAIL'}</button>
            </div>
            {gmailSteps && (
              <ol className="mt-5 grid gap-3 rounded-xl border border-white/10 bg-black/40 p-4 sm:p-5">
                <li className="flex gap-3"><span className="font-display font-black text-[#00ff88]">1</span><span className="leading-relaxed">Conectar sua conta Gmail no seu app / navegador.</span></li>
                <li className="flex gap-3"><span className="font-display font-black text-[#00ff88]">2</span><span className="leading-relaxed">Autorizar o acesso.</span></li>
                <li className="flex gap-3"><span className="font-display font-black text-[#00ff88]">3</span><span className="leading-relaxed">Voltar aqui e clicar em Abrir Gmail para escrever.</span></li>
              </ol>
            )}
            <div className="mt-5 flex gap-3 rounded-xl border border-[#ffd35c]/50 bg-[#1a1300]/70 p-4">
              <ShieldAlert className="shrink-0 text-[#ffd35c]" size={24} />
              <p className="leading-relaxed text-[#ffe9a8]"><strong>Aviso:</strong> nunca envie senha, frase-semente, chave privada ou código de autenticação por mensagem ou e-mail.</p>
            </div>
          </div>

          <div className="mt-5 flex gap-3 rounded-2xl border-2 border-[#ffd35c]/60 bg-[#1a1300]/80 p-5">
            <ShieldAlert className="shrink-0 text-[#ffd35c]" size={30} />
            <div><h3 className="font-display font-bold text-[#ffd35c]">AVISO DE SEGURANÇA</h3><p className="mt-1 leading-relaxed">Os canais acima são apresentados conforme os endereços fornecidos pelo responsável pelo projeto. Nunca envie senha, frase-semente, chave privada ou códigos de autenticação por mensagem ou e-mail.</p></div>
          </div>
        </section>

        {/* CRYPYKUT */}
        <section className="overflow-hidden rounded-3xl border border-[#00ff88]/35 bg-[#04120b]/95">
          <div className="grid lg:grid-cols-[1.2fr_1fr]">
            <div className="p-6 sm:p-9">
              <p className="text-xs font-bold tracking-[0.25em] text-[#00ff88]">EXPERIÊNCIA INTERATIVA · DENTRO DE CONTATO</p>
              <h2 className="font-display mt-4 text-3xl font-black leading-tight sm:text-4xl">CRYPYKUT<br /><span className="text-[#00ff88]">Reels + Comunidade</span></h2>
              <p className="mt-4 text-lg leading-relaxed text-[#c5ded0]">Abra a experiência CRYPYKUT sem sair da área de Contato. O protótipo reúne Reels temáticos, BABY Moderador, perfil, scraps, comunidades e depoimentos.</p>
              <button onClick={() => setCrypykut(true)} className="mt-6 rounded-full bg-[#00ff88] px-6 py-3 font-black text-[#03150b]">ABRIR CRYPYKUT ↗</button>
              <p className="mt-3 text-sm text-[#8fb0a0]">Conteúdo de exemplo do universo CRYPY. Nenhum contato real é criado aqui.</p>
            </div>
            <div className="grid grid-cols-2 gap-2 bg-black/30 p-4 sm:p-5">
              {reels.slice(0, 4).map((r) => (
                <button key={r.title} onClick={() => { setCrypykut(true); setTab('Reels'); }} className="group rounded-xl border border-white/10 bg-[#0a1f14] p-3 text-left">
                  <span className="flex h-16 items-center justify-center rounded-lg bg-[#00ff88]/15 text-[#00ff88]"><Play size={28} /></span>
                  <span className="mt-2 block text-[11px] font-bold tracking-wider text-[#00ff88]">{r.tag}</span>
                  <span className="block font-bold leading-tight">{r.title}</span>
                  <span className="mt-1 block text-xs text-[#8fb0a0]">{r.time} · {r.likes} curtidas</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CAMADA AVANÇADA */}
        <section className="py-12">
          <p className="text-xs font-bold tracking-[0.25em] text-[#00ff88]">CAMADA AVANÇADA · PADRÃO PROFISSIONAL</p>
          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"><h2 className="font-display max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl">Visão sênior e critérios de excelência</h2><span className="shrink-0 rounded-full border border-white/20 px-3 py-1 text-xs font-bold tracking-widest">GOVERNANÇA · SUPORTE · INCIDENTES</span></div>
          <div className="mt-6 rounded-2xl border border-[#00ff88]/30 bg-[#07130d]/95 p-6">
            <p className="font-black tracking-wide text-[#00ff88]">FOCO</p>
            <p className="mt-2 text-lg leading-relaxed">Governança de atendimento, suporte e resposta a incidentes. Um canal oficial de contato deve informar quem recebe a mensagem, para qual finalidade, em quanto tempo se espera responder, como os dados serão tratados e como escalar um incidente. Um endereço ou formulário só deve ser anunciado como operacional depois de testado e monitorado.</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {[
              { t: 'Classificação de solicitações', d: 'Separar suporte técnico, relato de segurança, privacidade, parceria, imprensa e contribuição comunitária. Cada categoria deve ter prioridade, responsável, dados mínimos necessários e prazo-alvo. Solicitações urgentes de segurança não devem ficar misturadas a mensagens gerais.' },
              { t: 'Relato técnico reproduzível', d: 'Incluir página afetada, horário e fuso, navegador e versão, dispositivo, passos para reproduzir, resultado esperado, resultado observado e captura sem dados pessoais. Não anexar tokens, cookies, chaves privadas, documentos ou dados de terceiros.' },
              { t: 'Proteção e transparência', d: 'Publicar canais somente após verificar domínio e controle de acesso. Definir retenção, acesso interno e exclusão de dados. Nunca solicitar seed phrase, senha ou chave privada. Informar claramente quando um canal ainda está em implantação e não prometer atendimento que não existe.' },
            ].map((x) => (
              <article key={x.t} className="rounded-2xl border border-white/15 bg-black/50 p-5"><h3 className="font-display font-bold">{x.t}</h3><p className="mt-2 leading-relaxed text-[#c5ded0]">{x.d}</p></article>
            ))}
          </div>
          <p className="mt-5 rounded-xl bg-black/50 px-4 py-3 text-sm leading-relaxed text-[#c5ded0]"><strong className="text-white">Estado:</strong> conteúdo editorial e diretrizes de referência. A publicação deste conteúdo não declara que os processos, serviços ou controles descritos já estejam implementados.</p>
        </section>

        {/* SEGREDO */}
        <section className="relative overflow-hidden rounded-3xl border border-[#00ff88]/40 bg-[#00ff88] p-6 text-[#03150b] sm:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="text-xs font-black tracking-[0.3em]">SEGREDO DA COLMEIA</p><h2 className="font-display mt-2 text-3xl font-black leading-tight sm:text-4xl">Uma surpresa<br />espera por você</h2><p className="mt-2 font-semibold">Explore uma camada extra de conhecimento desta área.</p></div>
            <button onClick={() => setSecret(!secret)} className="shrink-0 rounded-full bg-[#03150b] px-6 py-4 font-black text-[#00ff88]">{secret ? 'OCULTAR SURPRESA' : 'REVELAR SURPRESA ✨'}</button>
          </div>
          {secret && (
            <div className="mt-6 rounded-2xl bg-[#03150b] p-5 text-[#eafff3]">
              <p className="flex gap-2 font-bold"><Sparkles className="shrink-0 text-[#00ff88]" /> Uma boa contribuição começa com uma evidência reproduzível.</p>
              <p className="mt-2 leading-relaxed text-[#c5ded0]">Isso ajuda a equipe a corrigir o problema sem expor dados de quem reportou.</p>
            </div>
          )}
        </section>

        {/* RODAPÉ */}
        <footer className="border-t border-[#00ff88]/25 py-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xl"><p className="font-display text-2xl font-black">CRYPY</p><p className="mt-2 leading-relaxed text-[#c5ded0]">Conteúdo informativo. Funcionalidades financeiras, publicação pública, autenticação e serviços externos só serão anunciados quando implementados e testados.</p></div>
            <div className="rounded-xl border border-[#00ff88]/30 bg-black/50 px-4 py-3 text-sm"><span className="font-bold text-[#00ff88]">ÁREA ATIVA:</span> <span className="font-black">{activeArea}</span><p className="mt-1 text-[#8fb0a0]">Navegação visual dentro da página. Esta é a área de Contato.</p></div>
          </div>
          <nav aria-label="Áreas da colmeia" className="mt-7 flex flex-wrap gap-2">
            {footerAreas.map((a) => {
              const Icon = a.icon; const active = a.label === 'CONTATO CRYPY';
              return <button key={a.label} onClick={() => { setActiveArea(a.label); if (active) window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold tracking-wide ${active ? 'border-[#00ff88] bg-[#00ff88] text-[#03150b]' : 'border-white/20 bg-black/40 text-[#d8eee2] hover:border-[#00ff88]/60'}`}><Icon size={14} />{a.label}{active && <span>• ATUAL</span>}</button>;
            })}
          </nav>
          <p className="mt-7 text-xs tracking-[0.2em] text-[#8fb0a0]">CRYPTOËCRYPTO · CONTATO CRYPY · WEB3.1 · VERSÃO 1.0</p>
        </footer>
      </div>

      {/* CRYPYKUT */}
      {crypykut && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Experiência CRYPYKUT">
          <div className="mx-auto flex min-h-full w-full max-w-[980px] items-start justify-center px-3 sm:px-5">
            <div className="w-full overflow-hidden rounded-3xl border border-[#00ff88]/40 bg-[#07130d] shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-[#00ff88]/25 bg-[#04120b] p-4 sm:p-5">
                <div><p className="text-[11px] font-black tracking-[0.25em] text-[#00ff88]">DENTRO DE CONTATO · PROTÓTIPO</p><h2 className="font-display mt-1 text-2xl font-black">CRYPYKUT <span className="text-[#00ff88]">· Reels + Comunidade</span></h2><p className="mt-1 text-sm text-[#c5ded0]">BABY Moderador presente. Conteúdo de exemplo do universo CRYPY.</p></div>
                <button onClick={() => setCrypykut(false)} aria-label="Fechar CRYPYKUT" className="rounded-full border border-white/25 p-2"><X /></button>
              </div>

              <div className="flex flex-wrap gap-2 border-b border-white/10 p-3 sm:p-4" role="tablist" aria-label="Abas do CRYPYKUT">
                {tabs.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-black ${tab === t ? 'bg-[#00ff88] text-[#03150b]' : 'bg-white/10 text-white'}`}>{t}</button>)}
              </div>

              <div className="max-h-none p-4 sm:p-6">
                {tab === 'Reels' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {reels.map((r) => (
                      <article key={r.title} className="rounded-2xl border border-white/10 bg-black/40 p-4"><div className="flex h-32 items-center justify-center rounded-xl bg-[#00ff88]/15 text-[#00ff88]"><Play size={40} /></div><p className="mt-3 text-xs font-black tracking-widest text-[#00ff88]">{r.tag}</p><h3 className="font-display font-bold">{r.title}</h3><p className="text-sm text-[#8fb0a0]">{r.time} · {r.likes} curtidas</p><div className="mt-3 flex gap-3 text-sm font-bold"><span className="flex items-center gap-1"><Heart size={16} className="text-[#00ff88]" /> Curtir</span><span className="flex items-center gap-1"><MessageCircle size={16} /> Comentar</span></div></article>
                    ))}
                    <p className="sm:col-span-2 rounded-xl bg-black/30 p-3 text-sm text-[#c5ded0]">Exemplo editorial: os Reels aqui representam temas do universo CRYPY, sem reproduzir mídia de rede social.</p>
                  </div>
                )}
                {tab === 'Perfil' && (
                  <div className="grid gap-4 md:grid-cols-[180px_1fr]">
                    <div className="rounded-2xl bg-[#00ff88] p-5 text-center text-[#03150b]"><div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#03150b] font-display text-3xl font-black text-[#00ff88]">C</div><p className="font-display mt-3 font-black">CRYPY</p><p className="text-sm font-bold">Guardião da colmeia</p></div>
                    <div><h3 className="font-display text-xl font-bold">Sobre o perfil</h3><p className="mt-2 leading-relaxed text-[#c5ded0]">Um espaço de exemplo para apresentar o projeto, seus temas e sua forma de participar: aprender, criar, revisar e cuidar da comunidade.</p><div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded-xl bg-black/40 p-3"><p className="font-display font-black text-[#00ff88]">12</p><p className="text-xs">Áreas</p></div><div className="rounded-xl bg-black/40 p-3"><p className="font-display font-black text-[#00ff88]">04</p><p className="text-xs">Caminhos</p></div><div className="rounded-xl bg-black/40 p-3"><p className="font-display font-black text-[#00ff88]">01</p><p className="text-xs">Colmeia</p></div></div><p className="mt-4 rounded-xl border border-[#00ff88]/30 p-3 text-sm"><strong>BABY Moderador:</strong> “Vamos manter a conversa acolhedora, com evidências e sem dados pessoais.”</p></div>
                  </div>
                )}
                {tab === 'Scraps' && (
                  <div>
                    <label className="text-sm font-bold" htmlFor="scrap">Escreva um scrap de exemplo (apenas nesta tela)</label>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row"><input id="scrap" value={scrap} onChange={(e) => setScrap(e.target.value)} placeholder="Deixe uma mensagem de visita…" className="min-w-0 flex-1 rounded-full border border-white/20 bg-black/40 px-4 py-3 text-white placeholder:text-[#8fb0a0]" /><button onClick={sendScrap} className="rounded-full bg-[#00ff88] px-5 py-3 font-black text-[#03150b]">ENVIAR SCRAP</button></div>
                    <div className="mt-4 grid gap-3">{scraps.map((s, i) => <article key={i} className="rounded-2xl border border-white/10 bg-black/40 p-4"><p className="font-bold text-[#00ff88]">{s.from}</p><p className="mt-1 leading-relaxed [overflow-wrap:anywhere]">{s.text}</p></article>)}</div>
                  </div>
                )}
                {tab === 'Comunidades' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[{ n: 'Colmeia Criativa', d: 'Ideias, rascunhos e trocas sobre o universo CRYPY.', m: '1.240 membros' }, { n: 'Revisores da Colmeia', d: 'Revisão de conteúdo, acessibilidade e testes reproduzíveis.', m: '386 membros' }, { n: 'Esquadrão das Cores', d: 'Cores, personagens e histórias visuais do projeto.', m: '912 membros' }, { n: 'Academia Aberta', d: 'Perguntas, conceitos e caminhos de aprendizagem.', m: '658 membros' }].map((c) => <article key={c.n} className="rounded-2xl border border-white/10 bg-black/40 p-4"><div className="flex items-center justify-between"><h3 className="font-display font-bold">{c.n}</h3><Users className="text-[#00ff88]" /></div><p className="mt-2 text-[#c5ded0]">{c.d}</p><p className="mt-2 text-sm text-[#8fb0a0]">{c.m} · exemplo</p></article>)}
                  </div>
                )}
                {tab === 'Depoimentos' && (
                  <div className="grid gap-3">
                    {[{ q: 'A página de contato me ajudou a entender por onde começar, sem pressa e sem expor meus dados.', a: 'Visitante da colmeia' }, { q: 'O modelo de relato reproduzível deixou meu retorno muito mais claro para quem vai ler.', a: 'Participante de testes' }, { q: 'Gostei de ver segurança e participação no mesmo lugar, com linguagem direta.', a: 'Leitor da colmeia' }].map((d) => <figure key={d.q} className="rounded-2xl border border-[#00ff88]/25 bg-black/40 p-5"><div className="flex gap-1 text-[#ffd35c]">{[1, 2, 3, 4, 5].map((s) => <Star key={s} size={16} fill="currentColor" />)}</div><blockquote className="mt-3 text-lg leading-relaxed">“{d.q}”</blockquote><figcaption className="mt-2 text-sm font-bold text-[#00ff88]">— {d.a} · depoimento de exemplo</figcaption></figure>)}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 p-4"><p className="text-sm text-[#8fb0a0]">Você continua na página Contato. Feche para voltar aos canais oficiais.</p><button onClick={() => setCrypykut(false)} className="rounded-full bg-[#00ff88] px-5 py-2 font-black text-[#03150b]">VOLTAR PARA CONTATO</button></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
