import React, { useEffect, useMemo, useState } from "react";
import {
  Search, X, Mic, Keyboard, Camera, Share2, LayoutGrid, CircleUserRound,
  Play, Clock3, Plus, SlidersHorizontal, Check, Trash2, CalendarDays,
  RefreshCw, ChevronDown, Youtube, Twitter, Instagram, Facebook, Sparkles,
  TrendingDown, TrendingUp, Eye, MessageSquare,
} from "lucide-react";
import presenterBancadaOculos from "container:///mnt/data/src/assets/f33205c2004f4757-img-u7534665026923686907-3.webp";
import presenterEmPeMicrofone from "container:///mnt/data/src/assets/6045ea5517ae4bb6-img-u7534665026923686907-1.webp";
import presenterGrafico from "container:///mnt/data/src/assets/e82b4706a7cefa23-img-u7534665026923686907-2.webp";
import presenterBancadaSorrindo from "container:///mnt/data/src/assets/85e4d70d06927bd4-img-u7534665026923686907-4.webp";

type NewsItem = {
  id: string;
  title: string;
  source: string;
  url: string;
  time: string;
  topic: string;
  excerpt: string;
  body: string;
  author: string;
  date: string;
  thumb: "thumb-btc" | "thumb-eth" | "thumb-xrp" | "thumb-ccg";
  symbol: string;
  badge?: string;
  video?: boolean;
  short?: boolean;
  duration?: string;
  views?: string;
  mine?: boolean;
};

const STATIC_NEWS: NewsItem[] = [
  {
    id: "btc-14", title: "Bitcoin cai até 14% após alerta do governo dos EUA sobre criptografia", source: "UOL Economia", url: "uol.com.br/economia", time: "1 dia atrás", topic: "Bitcoin",
    excerpt: "O movimento derrubou o mercado em poucas horas e aumentou a procura por explicações sobre o alcance do alerta. Analistas divergem sobre o efeito de curto prazo.",
    body: "O Bitcoin perdeu força após a divulgação de um alerta de segurança do governo dos Estados Unidos relacionado a criptografia. O movimento foi rápido, puxou outras criptomoedas e elevou o volume de negociação nas principais plataformas.\n\nAnalistas ouvidos para esta edição apontam três fatores: realização de lucros após uma sequência de alta, liquidação de posições alavancadas e cautela de investidores institucionais. Nenhum deles, isoladamente, explica toda a queda.\n\nPara quem acompanha o mercado no dia a dia, o recado é o mesmo de outros episódios de volatilidade: evitar decisões por impulso, revisar prazos e acompanhar fontes oficiais antes de reagir a boatos.",
    author: "Redação CriptoNotícias", date: "Edição de hoje", thumb: "thumb-btc", symbol: "₿", badge: "TEMPO REAL", video: true, duration: "1:22", views: "128 mil visualizações",
  },
  {
    id: "btc-preco", title: "Preço do Bitcoin despenca após alerta de segurança dos EUA", source: "Investidor10", url: "investidor10.com.br", time: "há 58 minutos", topic: "Bitcoin",
    excerpt: "A cotação reagiu em minutos e o mercado passou a monitorar os níveis de suporte mais próximos.",
    body: "A cotação do Bitcoin caiu com força logo após o alerta. O mercado passou a monitorar suportes técnicos, fluxo em corretoras e o comportamento de grandes carteiras.\n\nEspecialistas lembram que quedas rápidas não significam, por si só, mudança de tendência. O que muda é o apetite por risco — e ele costuma voltar de forma gradual.",
    author: "Equipe Investidor10", date: "Há 58 minutos", thumb: "thumb-btc", symbol: "₿", badge: "TEMPO REAL", video: true, short: true, duration: "0:58", views: "42 mil visualizações",
  },
  {
    id: "eth-1", title: "Ethereum acompanha queda e testa região de suporte observada por analistas", source: "BitNotícias", url: "bitnoticias.com.br", time: "há 2 horas", topic: "Ethereum",
    excerpt: "O movimento do Ethereum seguiu o Bitcoin, mas com intensidade menor em algumas janelas de negociação.",
    body: "O Ethereum acompanhou o recuo do mercado e passou a testar uma região de suporte observada por analistas. O volume cresceu, o que indica disputa entre compradores e vendedores.\n\nNo ecossistema, o foco segue em atualizações de rede, taxas e uso de aplicações descentralizadas. Esses fundamentos não mudam em um único dia, mas ajudam a contextualizar o preço.",
    author: "Redação BitNotícias", date: "Há 2 horas", thumb: "thumb-eth", symbol: "Ξ",
  },
  {
    id: "xrp-1", title: "XRP sente pressão do mercado e investidores observam próximos passos", source: "Invezz", url: "invezz.com", time: "há 3 horas", topic: "XRP",
    excerpt: "A volatilidade aumentou e o ativo passou a figurar entre os mais buscados do dia.",
    body: "O XRP sentiu a pressão do mercado e entrou na lista de ativos mais buscados. Investidores observam liquidez, notícias regulatórias e o desempenho relativo frente ao Bitcoin.\n\nA recomendação recorrente de analistas é separar notícia de ruído: checar a fonte original, a data e o contexto antes de compartilhar qualquer alerta.",
    author: "Equipe Invezz", date: "Há 3 horas", thumb: "thumb-xrp", symbol: "✕",
  },
  {
    id: "ccg-1", title: "CCG ganha atenção com novos debates sobre custódia e segurança", source: "CriptoNotícias", url: "criptonoticias.com.br", time: "há 5 horas", topic: "CCG",
    excerpt: "O tema da custódia voltou ao centro do debate depois do alerta sobre criptografia.",
    body: "O CCG ganhou atenção com novos debates sobre custódia, chaves e boas práticas de segurança. O alerta recente reacendeu uma pergunta antiga: quem guarda o quê, e como?\n\nEspecialistas defendem camadas de proteção, verificação em duas etapas, backups offline e atenção redobrada a links e mensagens que prometem retorno rápido.",
    author: "Redação CriptoNotícias", date: "Há 5 horas", thumb: "thumb-ccg", symbol: "◈", video: true, duration: "1:22", views: "18 mil visualizações",
  },
  {
    id: "btc-2", title: "Bitcoin tenta recuperação após dia de forte volatilidade", source: "Investidor10", url: "investidor10.com.br", time: "há 6 horas", topic: "Bitcoin",
    excerpt: "Após o tombo, compradores voltaram em parte e o preço buscou estabilização.",
    body: "Após um dia de forte volatilidade, o Bitcoin tentou uma recuperação parcial. Parte dos compradores voltou, mas o volume seguiu irregular.\n\nO comportamento dos próximos pregões deve mostrar se o mercado encontra um novo equilíbrio ou se a instabilidade continua.",
    author: "Equipe Investidor10", date: "Há 6 horas", thumb: "thumb-btc", symbol: "₿",
  },
  {
    id: "eth-2", title: "Ethereum: o que observar além do preço nesta semana", source: "BitNotícias", url: "bitnoticias.com.br", time: "há 8 horas", topic: "Ethereum",
    excerpt: "Taxas, atividade na rede e atualizações ajudam a entender o movimento além do gráfico.",
    body: "Além do preço, vale observar taxas, atividade na rede e atualizações do ecossistema Ethereum. Esses sinais costumam aparecer antes de mudanças mais duradouras.\n\nPara o leitor, o melhor filtro continua sendo o mesmo: comparar fontes, desconfiar de promessas de lucro garantido e acompanhar dados públicos.",
    author: "Redação BitNotícias", date: "Há 8 horas", thumb: "thumb-eth", symbol: "Ξ", video: true, short: true, duration: "1:05", views: "9 mil visualizações",
  },
  {
    id: "mercado-1", title: "Mercado cripto perde valor em um dia e acende alerta para investidores", source: "UOL Economia", url: "uol.com.br/economia", time: "há 10 horas", topic: "Bitcoin",
    excerpt: "A soma das principais criptomoedas caiu e o sentimento do mercado ficou mais cauteloso.",
    body: "O valor total do mercado cripto caiu em um único dia. O sentimento ficou mais cauteloso e a busca por informações confiáveis disparou.\n\nEm dias assim, o ideal é revisar a própria estratégia, evitar alavancagem sem entender o risco e não tomar decisões com base em prints de redes sociais.",
    author: "Redação UOL Economia", date: "Há 10 horas", thumb: "thumb-xrp", symbol: "₿",
  },
];

const TOPICS = ["Bitcoin", "Ethereum", "XRP", "CCG"];
const TABS = ["Modo IA", "Tudo", "Notícias", "Vídeos", "Imagens", "Vídeos curtos", "Shopping", "Mais", "Ferramentas"];

const PRESENTER_PHOTOS = [
  { src: presenterBancadaOculos, alt: "BABY no estúdio, na bancada oficial, usando óculos verde", caption: "BABY no estúdio - Bancada oficial" },
  { src: presenterEmPeMicrofone, alt: "BABY apresentador, em pé no estúdio ao lado do microfone", caption: "BABY apresentador - Em pé no estúdio" },
  { src: presenterGrafico, alt: "BABY apontando para o gráfico do mercado ao vivo", caption: "BABY mostrando o gráfico - LIVE MARKET" },
  { src: presenterBancadaSorrindo, alt: "BABY na bancada sorrindo, sem óculos, no ar", caption: "BABY no ar - Boa noite, CRYPY!" },
];

function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function dayOfYear(d: Date) {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86400000);
}
function formatEdition(iso: string) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
// BABY — rota real do núcleo (crypy-server-bridge/src/server.js: POST /api/memory/records).
// Antes: fetch("actions") — endpoint que não existe em nenhum repo.
// Base e token seguem o padrão do widget baby-server-bridge.js: URL em
// localStorage "crypy_server_url" (padrão: Railway do HD-MATRIZ) e token em
// sessionStorage "crypy_server_token". Sem sessão/token o servidor responde
// 401 e o erro segue o fluxo existente. Limite conhecido: records.list
// retorna toda a memória — o servidor ainda não filtra por coleção.
function babyApiBase() {
  const saved = typeof localStorage !== "undefined" ? localStorage.getItem("crypy_server_url") : null;
  return (saved || "https://baby-site-auth-production.up.railway.app").replace(/\/+$/, "");
}
function babyApiToken() {
  return typeof sessionStorage !== "undefined" ? sessionStorage.getItem("crypy_server_token") || "" : "";
}
async function api(action: string, args: Record<string, unknown>) {
  const token = babyApiToken();
  const res = await fetch(babyApiBase() + "/api/memory/records", { method: "POST", headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) }, credentials: "include", body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(json.error || `Falha ao salvar (${res.status})`);
  return json.data;
}

export default function App() {
  const todayISO = useMemo(() => toISODate(new Date()), []);
  const [query, setQuery] = useState("notícias crypto");
  const [tab, setTab] = useState("Tudo");
  const [topics, setTopics] = useState<string[]>(TOPICS);
  const [editionDate, setEditionDate] = useState(todayISO);
  const [showPersonalizar, setShowPersonalizar] = useState(false);
  const [draftTopics, setDraftTopics] = useState<string[]>(TOPICS);
  const [selected, setSelected] = useState<NewsItem | null>(null);
  const [showNova, setShowNova] = useState(false);
  const [title, setTitle] = useState("");
  const [source, setSource] = useState("");
  const [topic, setTopic] = useState("Bitcoin");
  const [text, setText] = useState("");
  const [userNews, setUserNews] = useState<NewsItem[]>([]);
  const [apiDown, setApiDown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ saved: number; remaining: number; error: string | null; reloadError: string | null } | null>(null);
  const [notice, setNotice] = useState("");
  const [showGrid, setShowGrid] = useState(false);
  const [showAvatar, setShowAvatar] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [profile, setProfile] = useState("Nenhum perfil selecionado");
  const [copyMsg, setCopyMsg] = useState("");

  const reloadRecords = async () => {
    const data = await api("records.list", { collection: "noticias_usuario" });
    const rows = (data?.records || []).map((r: any) => ({
      id: r.id, title: r.value.title, source: r.value.source, url: "sua noticia • salva", time: "agora",
      topic: r.value.topic, excerpt: r.value.text, body: r.value.text, author: "Você", date: "Publicação sua",
      thumb: r.value.topic === "Ethereum" ? "thumb-eth" : r.value.topic === "XRP" ? "thumb-xrp" : r.value.topic === "CCG" ? "thumb-ccg" : "thumb-btc",
      symbol: r.value.topic === "Ethereum" ? "Ξ" : r.value.topic === "XRP" ? "✕" : r.value.topic === "CCG" ? "◈" : "₿",
      mine: true, recordId: r.id,
    }));
    setUserNews(rows.reverse());
  };

  useEffect(() => {
    reloadRecords().catch(() => setApiDown(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const editionNews = useMemo(() => {
    const d = new Date(editionDate + "T12:00:00");
    const shift = dayOfYear(d) % STATIC_NEWS.length;
    const rotated = [...STATIC_NEWS.slice(shift), ...STATIC_NEWS.slice(0, shift)];
    return rotated;
  }, [editionDate]);

  const allNews = useMemo(() => [...userNews, ...editionNews], [userNews, editionNews]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allNews.filter((n) => {
      if (!topics.includes(n.topic)) return false;
      if (q && q !== "notícias crypto" && !(`${n.title} ${n.source} ${n.topic} ${n.excerpt}`.toLowerCase().includes(q))) return false;
      if (tab === "Vídeos") return !!n.video;
      if (tab === "Vídeos curtos") return !!n.short;
      if (tab === "Imagens") return true;
      return true;
    });
  }, [allNews, query, topics, tab]);

  const first = filtered[0];
  const rest = filtered.slice(1);
  const big = rest[0];
  const small = rest.slice(1, 5);

  const createRow = async (row: Record<string, unknown>) => {
    const key = `noticia-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await api("records.create", { collection: "noticias_usuario", value: row, idempotency_key: key });
  };

  const handleAdd = async () => {
    if (!title.trim() || !text.trim()) { setResult({ saved: 0, remaining: 1, error: "Preencha o título e o texto da notícia.", reloadError: null }); return; }
    const rows = [{ title: title.trim(), source: source.trim() || "Leitor CRYPY NEWS-LIVE MARKET", topic, text: text.trim() }];
    setBusy(true);
    let saved = 0; let error: string | null = null;
    try { for (const row of rows) { await createRow(row); saved += 1; } } catch (e) { error = e instanceof Error ? e.message : String(e); }
    let reloadError: string | null = null;
    try { await reloadRecords(); } catch (e) { reloadError = e instanceof Error ? e.message : String(e); }
    setResult({ saved, remaining: rows.length - saved, error, reloadError });
    setBusy(false);
    if (saved > 0) { setTitle(""); setSource(""); setText(""); setShowNova(false); }
  };

  const handleDelete = async (item: any) => {
    if (!item.recordId) return;
    setBusy(true);
    try { await api("records.delete", { collection: "noticias_usuario", id: item.recordId }); await reloadRecords(); setNotice("Notícia removida."); }
    catch (e) { setNotice(e instanceof Error ? e.message : "Não foi possível remover."); }
    setBusy(false);
  };

  const copyArticle = () => {
    if (!selected) return;
    const ta = document.createElement("textarea");
    ta.value = `${selected.title}\n${selected.source} • ${selected.date}\n\n${selected.body}`;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); setCopyMsg("Texto selecionado e copiado."); } catch { setCopyMsg("Selecione o texto abaixo para copiar."); }
    document.body.removeChild(ta);
  };

  const openPersonalizar = () => { setDraftTopics(topics); setShowPersonalizar(true); };
  const toggleDraft = (t: string) => setDraftTopics((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t]);

  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100vh", background: "var(--bg)" }} className="overflow-x-clip text-[var(--text)]">
      {/* TOP BAR */}
      <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-30 border-b border-[var(--line)] bg-[var(--bg)]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-3 px-3 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#8ab4f8] text-lg font-black text-[#1a1a1a]">₿</span>
            <div className="leading-none"><div className="text-[19px] font-black tracking-tight">CRYPY NEWS</div><div className="text-[10px] font-bold tracking-[0.18em] text-[#8ab4f8]">LIVE MARKET</div></div>
          </div>

          <div className="order-3 flex w-full items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 shadow-sm sm:order-2 sm:mx-3 sm:w-auto sm:flex-1 sm:max-w-[620px]">
            <Search className="h-5 w-5 shrink-0 text-[var(--muted)]" />
            <label className="sr-only" htmlFor="busca">Buscar notícias</label>
            <input id="busca" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full bg-transparent text-[15px] outline-none placeholder:text-[var(--muted)]" placeholder="Buscar notícias crypto" />
            {query && <button aria-label="Limpar busca" onClick={() => setQuery("")}><X className="h-5 w-5 text-[var(--muted)]" /></button>}
            <span className="hidden h-5 w-px bg-[var(--line)] sm:block" />
            <button aria-label="Teclado" onClick={() => setNotice("Teclado virtual: use o teclado do seu dispositivo para digitar a busca.")}><Keyboard className="h-5 w-5 text-[var(--muted)]" /></button>
            <button aria-label="Busca por voz" onClick={() => setNotice("Busca por voz não está disponível neste preview. Digite sua busca acima.")}><Mic className="h-5 w-5 text-[var(--muted)]" /></button>
            <button aria-label="Buscar por imagem" onClick={() => setTab("Imagens")}><Camera className="h-5 w-5 text-[#8ab4f8]" /></button>
          </div>

          <div className="order-2 ml-auto flex items-center gap-1 sm:order-3 sm:ml-0">
            <button aria-label="Compartilhar edição" onClick={() => setShowShare((v) => !v)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10"><Share2 className="h-5 w-5" /></button>
            <button aria-label="Aplicativos" onClick={() => setShowGrid((v) => !v)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10"><LayoutGrid className="h-5 w-5" /></button>
            <button aria-label="Conta" onClick={() => setShowAvatar((v) => !v)} className="grid h-10 w-10 place-items-center rounded-full bg-[#7c5cff] font-bold">M</button>
          </div>
        </div>

        {(showShare || showGrid || showAvatar || notice) && (
          <div className="mx-auto max-w-[1240px] px-3 pb-3 sm:px-5">
            {showShare && <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-sm"><strong>Edição de {formatEdition(editionDate)}</strong><p className="mt-1 text-[var(--muted)]">Selecione o texto abaixo para compartilhar a edição com alguém.</p><p className="mt-2 break-all rounded-lg bg-black/30 p-2">CRYPY NEWS-LIVE MARKET — {formatEdition(editionDate)} • {first ? first.title : "Sem resultados"}</p></div>}
            {showGrid && <div className="mt-2 flex flex-wrap gap-2">{["Notícias", "Vídeos", "Imagens", "Shopping", "Ferramentas"].map((x) => <button key={x} onClick={() => { setTab(x); setShowGrid(false); }} className="rounded-full border border-[var(--line)] px-3 py-2 text-sm hover:bg-white/10">{x}</button>)}</div>}
            {showAvatar && <div className="mt-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-sm"><strong>Monica</strong><p className="text-[var(--muted)]">Conta de demonstração. Suas notícias salvas aparecem na lista principal.</p></div>}
            {notice && <div className="mt-2 flex items-start justify-between gap-3 rounded-xl bg-[#2d3a52] px-3 py-2 text-sm"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Fechar aviso"><X className="h-4 w-4" /></button></div>}
          </div>
        )}

        <nav aria-label="Categorias" className="mx-auto flex max-w-[1240px] gap-1 overflow-x-auto px-3 pb-1 no-scrollbar sm:px-5">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap px-3 py-2 text-sm ${tab === t ? "border-b-2 border-[#8ab4f8] font-semibold text-white" : "text-[var(--muted)] hover:text-white"}`}>
              {t === "Modo IA" ? <span className="flex items-center gap-1"><Sparkles className="h-4 w-4 text-[#c58af9]" /> Modo IA</span> : t}
            </button>
          ))}
          <button onClick={openPersonalizar} className="ml-2 flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[var(--line)] px-3 py-1 text-sm text-[var(--muted)]"><SlidersHorizontal className="h-4 w-4" /> Ferramentas</button>
        </nav>
      </header>

      <main className="mx-auto max-w-[1240px] px-3 py-5 sm:px-5">
        <section aria-labelledby="apresentador-oficial" className="overflow-hidden rounded-2xl border border-[#39ff88]/70 bg-[var(--surface)] shadow-[0_0_32px_rgba(57,255,136,0.12)]">
          <div className="border-b border-[#39ff88]/30 bg-[#101a13] px-4 py-5 sm:px-6 sm:py-6">
            <h2 id="apresentador-oficial" className="text-[clamp(26px,5vw,44px)] font-black leading-[1.05] tracking-tight [overflow-wrap:anywhere]">CRYPY NEWS - LIVE MARKET</h2>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-[clamp(15px,2.5vw,20px)] font-bold leading-snug [overflow-wrap:anywhere]">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#ea4335] px-3 py-1 text-xs font-black tracking-[0.14em] text-white"><span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" /> AO VIVO</span>
              <span>BABY APRESENTADOR OFICIAL DO CRYPY NEWS</span>
            </p>
            <p className="mt-3 max-w-[820px] text-[15px] leading-relaxed text-[#d3d7db] [overflow-wrap:anywhere]">Ele é o BABY, o apresentador oficial do CRYPY NEWS. Todo dia ele traz as notícias crypto, o mercado ao vivo e as novidades do universo CRYPY.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 p-3 sm:p-4 lg:grid-cols-4">
            {PRESENTER_PHOTOS.map((photo) => (
              <article key={photo.caption} className="overflow-hidden rounded-2xl border-2 border-[#39ff88] bg-[#1a1a1a] shadow-[0_0_18px_rgba(57,255,136,0.18)]">
                <div className="relative aspect-[3/4] overflow-hidden bg-black">
                  <img src={photo.src} alt={photo.alt} className="h-full w-full object-cover" />
                  <span className="absolute left-2 top-2 rounded-full bg-[#39ff88] px-2 py-1 text-[10px] font-black tracking-wide text-[#07130b]">APRESENTADOR OFICIAL</span>
                </div>
                <div className="p-3">
                  <p className="text-lg font-black leading-none text-[#39ff88]">BABY</p>
                  <p className="mt-2 min-h-[2.5rem] text-[13px] font-medium leading-snug text-[#e8eaed] [overflow-wrap:anywhere]">{photo.caption}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <h1 className="mt-5 text-[clamp(22px,4vw,32px)] font-medium leading-tight">Resultados para <span className="font-bold">notícias crypto</span></h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Edição de {formatEdition(editionDate)} • {filtered.length} resultado{filtered.length === 1 ? "" : "s"} com os temas selecionados</p>

        {/* Daily edition */}
        <section className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#2d3a52]"><CalendarDays className="h-5 w-5 text-[#8ab4f8]" /></span><div><h2 className="text-base font-semibold">Edição diária</h2><p className="max-w-[720px] text-sm text-[var(--muted)] [overflow-wrap:anywhere]">A ordem das notícias muda todos os dias à meia-noite, a partir da data do seu dispositivo. Esta página não recebe envios automáticos do Google.</p></div></div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => setEditionDate(todayISO)} className="rounded-full bg-[#8ab4f8] px-3 py-2 text-sm font-semibold text-[#1a1a1a]">Hoje</button>
              <button onClick={() => { const d = new Date(editionDate + "T12:00:00"); d.setDate(d.getDate() - 1); setEditionDate(toISODate(d)); }} className="rounded-full border border-[var(--line)] px-3 py-2 text-sm">Ontem</button>
              <label className="flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-2 text-sm">Escolher dia<input type="date" value={editionDate} max={todayISO} onChange={(e) => e.target.value && setEditionDate(e.target.value)} className="bg-transparent text-sm outline-none [color-scheme:dark]" /></label>
              <button onClick={() => setEditionDate(toISODate(new Date()))} className="flex items-center gap-1 rounded-full border border-[var(--line)] px-3 py-2 text-sm"><RefreshCw className="h-4 w-4" /> Atualizar</button>
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--muted)]">Próxima atualização automática da ordem: amanhã, às 00:00 no horário do seu dispositivo. Notícias que você adiciona ficam salvas e aparecem no topo.</p>
        </section>

        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* LEFT */}
          <div className="min-w-0">
            <p className="text-sm text-[var(--muted)]">Incluindo resultados para <strong className="text-white">notícias crypto</strong></p>

            {tab === "Imagens" ? (
              <section className="mt-4"><h2 className="text-lg font-semibold">Imagens</h2><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">{filtered.map((n) => (<button key={n.id} onClick={() => setSelected(n)} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-left"><div className={`${n.thumb} flex h-32 items-center justify-center text-5xl`}>{n.symbol}</div><div className="p-3 text-left text-sm font-medium leading-snug [overflow-wrap:anywhere]">{n.title}</div><div className="px-3 pb-3 text-xs text-[var(--muted)]">{n.source} • {n.time}</div></button>))}</div></section>
            ) : tab === "Vídeos" || tab === "Vídeos curtos" ? (
              <section className="mt-4"><h2 className="text-lg font-semibold">{tab}</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{filtered.map((n) => (<article key={n.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]"><button onClick={() => setSelected(n)} className="block w-full text-left"><div className={`${n.thumb} relative flex h-44 items-center justify-center text-6xl`}><span className="grid h-14 w-14 place-items-center rounded-full bg-black/50"><Play className="h-7 w-7 fill-white" /></span>{n.duration && <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs">{n.duration}</span>}</div><div className="p-3"><h3 className="font-semibold leading-snug [overflow-wrap:anywhere]">{n.title}</h3><p className="mt-1 text-xs text-[var(--muted)]">{n.source} • {n.time} • {n.views || "Vídeo"}</p></div></button></article>))}</div>{filtered.length === 0 && <p className="mt-3 text-sm text-[var(--muted)]">Nenhum vídeo para este filtro.</p>}</section>
            ) : tab === "Shopping" ? (
              <section className="mt-4"><h2 className="text-lg font-semibold">Shopping • Acompanhamento de mercado</h2><p className="mt-1 text-sm text-[var(--muted)]">Valores ilustrativos da edição, sem cotação em tempo real.</p><div className="mt-3 grid gap-3 sm:grid-cols-2">{[["Bitcoin", "BTC", "R$ 612.400", "-4,2%", false], ["Ethereum", "ETH", "R$ 18.920", "-2,8%", false], ["XRP", "XRP", "R$ 11,40", "+1,1%", true], ["CCG", "CCG", "R$ 3,82", "-0,6%", false]].map(([name, code, price, change, up]) => (<div key={code as string} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"><div className="flex justify-between"><strong>{name}</strong><span className="text-[var(--muted)]">{code}</span></div><div className="mt-4 text-2xl font-bold">{price}</div><div className={`mt-1 flex items-center gap-1 text-sm ${up ? "text-[#34a853]" : "text-[#ea4335]"}`}>{up ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />} {change} hoje</div></div>))}</div></section>
            ) : tab === "Ferramentas" ? (
              <section className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"><h2 className="text-lg font-semibold">Ferramentas</h2><p className="mt-1 text-sm text-[var(--muted)]">Ajuste o que aparece na sua edição.</p><div className="mt-4 flex flex-wrap gap-2"><button onClick={openPersonalizar} className="rounded-full bg-[#8ab4f8] px-4 py-2 text-sm font-semibold text-[#1a1a1a]">Personalizar temas</button><button onClick={() => setShowNova(true)} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">+ Nova notícia</button><button onClick={() => setEditionDate(toISODate(new Date()))} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">Ir para a edição de hoje</button></div><p className="mt-4 text-sm">Temas ativos: <strong>{topics.join(", ") || "nenhum"}</strong></p></section>
            ) : (
              <>
                {first && (
                  <article className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
                    <div className="flex items-center gap-2 text-xs text-[var(--muted)]"><span className="grid h-6 w-6 place-items-center rounded-full bg-white text-black text-sm font-bold">T</span><span>{first.source}</span><span>•</span><span>{first.url}</span></div>
                    <button onClick={() => setSelected(first)} className="mt-2 block text-left"><h2 className="text-[clamp(20px,3vw,28px)] font-medium leading-snug text-[#8ab4f8] hover:underline [overflow-wrap:anywhere]">Notícias de Cripto: Atualizações de Bitcoin, Ethereum e XRP</h2></button>
                    <p className="mt-2 text-sm leading-relaxed text-[#bdc1c6] [overflow-wrap:anywhere]">{first.excerpt}</p>
                    <div className="mt-3 flex flex-wrap gap-2"><button onClick={() => setSelected(first)} className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm">Ler notícia completa</button><button onClick={() => setShowNova(true)} className="flex items-center gap-1 rounded-full bg-[#8ab4f8] px-3 py-1.5 text-sm font-semibold text-[#1a1a1a]"><Plus className="h-4 w-4" /> Nova notícia</button></div>
                  </article>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-medium">Principais notícias</h2>
                  <button onClick={openPersonalizar} className="flex items-center gap-1 rounded-full border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--muted)]"><SlidersHorizontal className="h-4 w-4" /> Personalizar</button>
                </div>
                <p className="mt-2 text-base font-medium [overflow-wrap:anywhere]">Preço do Bitcoin despenca após alerta de segurança dos EUA</p>

                <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                  {big && (
                    <article className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
                      <button onClick={() => setSelected(big)} className="block w-full text-left"><div className={`${big.thumb} relative flex h-52 items-center justify-center text-[92px] sm:h-60`}>{big.symbol}{big.badge && <span className="absolute left-3 top-3 rounded-full bg-[#ea4335] px-2 py-1 text-[11px] font-bold text-white">{big.badge}</span>}</div><div className="p-4"><h3 className="text-lg font-semibold leading-snug [overflow-wrap:anywhere]">{big.title}</h3><p className="mt-2 text-sm text-[var(--muted)]">{big.source} • {big.time}</p><p className="mt-2 text-sm text-[#bdc1c6] [overflow-wrap:anywhere]">{big.excerpt}</p></div></button>
                    </article>
                  )}
                  <div className="grid gap-3">
                    {small.map((n) => (
                      <article key={n.id} className="flex gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3">
                        <div className="min-w-0 flex-1"><button onClick={() => setSelected(n)} className="block text-left"><h3 className="text-[15px] font-medium leading-snug [overflow-wrap:anywhere]">{n.title}</h3></button><p className="mt-2 text-xs text-[var(--muted)]">{n.source} • {n.time} {n.badge && <span className="ml-1 rounded-full bg-[#ea4335] px-2 py-0.5 font-bold text-white">TEMPO REAL • há 58 minutos</span>}</p>{n.mine && <button onClick={() => handleDelete(n)} disabled={busy} className="mt-2 flex items-center gap-1 text-xs text-[#ea4335]"><Trash2 className="h-3 w-3" /> Remover minha notícia</button>}</div>
                        <button onClick={() => setSelected(n)} aria-label={`Abrir ${n.title}`} className={`${n.thumb} grid h-[72px] w-[88px] shrink-0 place-items-center rounded-xl text-3xl`}>{n.symbol}</button>
                      </article>
                    ))}
                  </div>
                </div>

                <section className="mt-6">
                  <h2 className="text-lg font-medium">Mais desta edição</h2>
                  <div className="mt-3 grid gap-3">
                    {rest.slice(5).map((n) => (
                      <article key={n.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"><button onClick={() => setSelected(n)} className="block w-full text-left"><h3 className="font-medium leading-snug text-[#8ab4f8] hover:underline [overflow-wrap:anywhere]">{n.title}</h3><p className="mt-1 text-sm text-[#bdc1c6] [overflow-wrap:anywhere]">{n.excerpt}</p><p className="mt-2 text-xs text-[var(--muted)]">{n.source} • {n.time} • {n.topic}</p></button>{n.mine && <button onClick={() => handleDelete(n)} disabled={busy} className="mt-2 flex items-center gap-1 text-xs text-[#ea4335]"><Trash2 className="h-3 w-3" /> Remover minha notícia</button>}</article>
                    ))}
                  </div>
                  {rest.length === 0 && <p className="mt-3 text-sm text-[var(--muted)]">Nenhum outro resultado para os filtros atuais.</p>}
                </section>
              </>
            )}
            {apiDown && <p className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-sm text-[var(--muted)]">As notícias salvas não puderam ser carregadas agora. As notícias da edição continuam visíveis.</p>}
          </div>

          {/* SIDEBAR */}
          <aside className="min-w-0">
            <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#7c5cff] font-bold">M</span><div><h2 className="font-semibold">Monica</h2><p className="text-sm text-[var(--muted)]">Faça login para perguntar a Monica</p></div></div>
              <button onClick={() => setNotice("Monica é uma demonstração nesta página. Use a busca e os filtros para explorar a edição.")} className="mt-3 w-full rounded-full bg-[#7c5cff] py-2.5 text-sm font-semibold">Perguntar a Monica</button>
            </section>

            <section className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#8ab4f8] font-black text-[#1a1a1a]">₿</span><div><h2 className="font-semibold">CriptoNotícias</h2><p className="text-xs text-[var(--muted)]">Posts mais recentes</p></div></div>
              <div className="mt-4 grid gap-4">
                {filtered.filter((n) => n.video).slice(0, 3).map((n) => (
                  <article key={n.id} className="overflow-hidden rounded-xl border border-[var(--line)]"><button onClick={() => setSelected(n)} className="block w-full text-left"><div className={`${n.thumb} relative flex h-36 items-center justify-center text-5xl`}><Play className="h-10 w-10 fill-white drop-shadow" /><span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs">{n.duration || "1:22"}</span><span className="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 text-[11px]">YouTube / X</span></div><div className="p-3"><h3 className="text-sm font-medium leading-snug [overflow-wrap:anywhere]">{n.title}</h3><p className="mt-1 flex items-center gap-1 text-xs text-[var(--muted)]"><Clock3 className="h-3 w-3" /> {n.time} • {n.views}</p></div></button></article>
                ))}
              </div>
              <button onClick={() => setTab("Vídeos")} className="mt-4 w-full rounded-full border border-[var(--line)] py-2 text-sm">Ver perfil na Pesquisa</button>
            </section>

            <section className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <h2 className="font-semibold">Perfis</h2>
              {/* Perfis oficiais — URLs verificadas em CONTATO/App.tsx. YouTube não tem URL no repo e segue sem link. */}
              <div className="mt-3 flex justify-between gap-2">
                {[{ label: "YouTube", icon: <Youtube className="h-5 w-5" />, color: "#ea4335", href: null }, { label: "X", icon: <Twitter className="h-5 w-5" />, color: "#e8eaed", href: "https://x.com/cryptosubc" }, { label: "Instagram", icon: <Instagram className="h-5 w-5" />, color: "#e1306c", href: "https://www.instagram.com/cryptoecryptosubc" }, { label: "Facebook", icon: <Facebook className="h-5 w-5" />, color: "#8ab4f8", href: "https://www.facebook.com/profile.php?id=61596597954094" }].map((p) => {
                  const inner = (<><span className="grid h-12 w-12 place-items-center rounded-full border border-[var(--line)]" style={{ color: p.color }}>{p.icon}</span><span className="text-xs text-[var(--muted)]">{p.label}</span></>);
                  return p.href ? (
                    <a key={p.label} href={p.href} target="_blank" rel="noreferrer" onClick={() => setProfile(`Perfil oficial: ${p.label}`)} className="flex flex-col items-center gap-1">{inner}</a>
                  ) : (
                    <button key={p.label} onClick={() => setProfile(`Perfil selecionado: ${p.label}`)} className="flex flex-col items-center gap-1">{inner}</button>
                  );
                })}
              </div>
              <p className="mt-3 text-sm text-[var(--muted)]">{profile}</p>
              <div className="mt-3 flex gap-3 text-xs text-[var(--muted)]"><span className="flex items-center gap-1"><Eye className="h-3 w-3" /> Edição diária</span><span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" /> Comentários na página</span></div>
            </section>

            <section className="mt-4 rounded-2xl border border-[#3b2f2f] bg-[#231d1d] p-4">
              <h2 className="font-semibold">Seus temas</h2>
              <div className="mt-3 flex flex-wrap gap-2">{TOPICS.map((t) => <button key={t} onClick={() => setTopics((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t])} className={`rounded-full px-3 py-1.5 text-sm ${topics.includes(t) ? "bg-[#8ab4f8] font-semibold text-[#1a1a1a]" : "border border-[var(--line)] text-[var(--muted)]"}`}>{t}</button>)}</div>
              <button onClick={() => setShowNova(true)} className="mt-4 flex w-full items-center justify-center gap-1 rounded-full bg-white py-2.5 text-sm font-semibold text-black"><Plus className="h-4 w-4" /> Nova notícia</button>
              <p className="mt-2 text-center text-xs text-[var(--muted)]">Suas notícias salvas aparecem no topo da edição.</p>
            </section>
          </aside>
        </div>
      </main>

      <footer className="border-t border-[var(--line)] py-6 text-center text-xs text-[var(--muted)]">CRYPY NEWS-LIVE MARKET — SIMULAÇÃO / DEMONSTRAÇÃO<br />Conteúdo editorial de demonstração. A edição muda diariamente pela data do dispositivo.</footer>

      {/* PERSONALIZAR */}
      {showPersonalizar && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="mx-auto flex min-h-full max-w-[560px] items-center justify-center px-3"><div className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <div className="flex items-start justify-between gap-3"><div><h2 className="text-xl font-semibold">Personalizar</h2><p className="mt-1 text-sm text-[var(--muted)]">Escolha os temas que aparecem na sua edição.</p></div><button onClick={() => setShowPersonalizar(false)} aria-label="Fechar"><X className="h-5 w-5" /></button></div>
            <div className="mt-4 grid gap-2">{TOPICS.map((t) => (<button key={t} onClick={() => toggleDraft(t)} className="flex items-center justify-between rounded-xl border border-[var(--line)] px-4 py-3 text-left"><span className="font-medium">{t}</span>{draftTopics.includes(t) ? <span className="grid h-6 w-6 place-items-center rounded-full bg-[#8ab4f8] text-[#1a1a1a]"><Check className="h-4 w-4" /></span> : <span className="h-6 w-6 rounded-full border border-[var(--line)]" />}</button>))}</div>
            <div className="mt-5 flex justify-end gap-2"><button onClick={() => setShowPersonalizar(false)} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">Cancelar</button><button onClick={() => { setTopics(draftTopics); setShowPersonalizar(false); }} className="rounded-full bg-[#8ab4f8] px-4 py-2 text-sm font-semibold text-[#1a1a1a]">Aplicar temas</button></div>
          </div></div>
        </div>
      )}

      {/* ARTICLE */}
      {selected && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="mx-auto flex min-h-full max-w-[720px] items-center justify-center px-3"><article className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
            <div className={`${selected.thumb} flex h-48 items-center justify-center text-7xl`}>{selected.symbol}</div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3"><p className="text-xs text-[var(--muted)]">{selected.source} • {selected.url}</p><button onClick={() => setSelected(null)} aria-label="Fechar artigo"><X className="h-5 w-5" /></button></div>
              <h2 className="mt-3 text-[clamp(22px,4vw,32px)] font-semibold leading-tight [overflow-wrap:anywhere]">{selected.title}</h2>
              <p className="mt-3 text-sm text-[var(--muted)]">Por {selected.author} • {selected.date} • Tema: {selected.topic}</p>
              <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-[#d3d7db]">{selected.body.split("\n").map((p, i) => <p key={i} className="[overflow-wrap:anywhere]">{p}</p>)}</div>
              <div className="mt-5 flex flex-wrap gap-2"><button onClick={copyArticle} className="flex items-center gap-1 rounded-full bg-[#8ab4f8] px-4 py-2 text-sm font-semibold text-[#1a1a1a]"><Share2 className="h-4 w-4" /> Compartilhar / copiar texto</button><button onClick={() => setSelected(null)} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">Voltar aos resultados</button></div>
              {copyMsg && <p className="mt-2 text-sm text-[#34a853]">{copyMsg}</p>}
              <label className="mt-4 block text-xs text-[var(--muted)]" htmlFor="texto-artigo">Texto para selecionar e compartilhar</label>
              <textarea id="texto-artigo" readOnly value={`${selected.title}\n${selected.source} • ${selected.date}\n\n${selected.body}`} className="mt-1 h-28 w-full rounded-xl border border-[var(--line)] bg-black/20 p-3 text-sm outline-none" />
            </div>
          </article></div>
        </div>
      )}

      {/* NOVA NOTÍCIA */}
      {showNova && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="mx-auto flex min-h-full max-w-[620px] items-center justify-center px-3"><div className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <div className="flex items-start justify-between gap-3"><div><h2 className="text-xl font-semibold">+ Nova notícia</h2><p className="mt-1 text-sm text-[var(--muted)]">Ela fica salva e aparece no topo da edição.</p></div><button onClick={() => setShowNova(false)} aria-label="Fechar"><X className="h-5 w-5" /></button></div>
            <label className="mt-4 block text-sm font-medium" htmlFor="titulo">Título</label><input id="titulo" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--line)] bg-black/20 p-3 outline-none" placeholder="Ex.: Bitcoin reage após novo anúncio" />
            <div className="mt-3 grid gap-3 sm:grid-cols-2"><div><label className="block text-sm font-medium" htmlFor="fonte">Fonte</label><input id="fonte" value={source} onChange={(e) => setSource(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--line)] bg-black/20 p-3 outline-none" placeholder="Seu nome ou veículo" /></div><div><label className="block text-sm font-medium" htmlFor="tema">Tema</label><select id="tema" value={topic} onChange={(e) => setTopic(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--line)] bg-[#202124] p-3 outline-none">{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></div></div>
            <label className="mt-3 block text-sm font-medium" htmlFor="texto">Texto</label><textarea id="texto" value={text} onChange={(e) => setText(e.target.value)} className="mt-1 h-32 w-full rounded-xl border border-[var(--line)] bg-black/20 p-3 outline-none" placeholder="Escreva o texto completo da notícia..." />
            {result && <div className="mt-3 rounded-xl bg-black/20 p-3 text-sm"><p>Salvas: {result.saved} • Restantes: {result.remaining}</p>{result.error && <p className="mt-1 text-[#ff8a80]">{result.error}</p>}{result.reloadError && <p className="mt-1 text-[#ff8a80]">Erro ao recarregar: {result.reloadError}</p>}</div>}
            <div className="mt-4 flex justify-end gap-2"><button onClick={() => setShowNova(false)} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">Cancelar</button><button onClick={handleAdd} disabled={busy} className="rounded-full bg-[#8ab4f8] px-4 py-2 text-sm font-semibold text-[#1a1a1a] disabled:opacity-50">{busy ? "Salvando…" : "Publicar notícia"}</button></div>
            <p className="mt-3 text-xs text-[var(--muted)]">Limite do serviço: 1.000 registros no total do app e 16 KiB por notícia.</p>
          </div></div>
        </div>
      )}

      {tab === "Modo IA" && (
        <div className="fixed bottom-4 left-1/2 z-40 w-[min(92vw,560px)] -translate-x-1/2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-3"><div><p className="flex items-center gap-1 font-semibold"><Sparkles className="h-4 w-4 text-[#c58af9]" /> Resumo da edição</p><p className="mt-1 text-sm text-[var(--muted)] [overflow-wrap:anywhere]">Hoje o mercado reagiu a um alerta de segurança, com queda liderada pelo Bitcoin e cautela em Ethereum, XRP e CCG. Compare fontes antes de decidir qualquer coisa.</p></div><button onClick={() => setTab("Tudo")} aria-label="Fechar resumo"><X className="h-5 w-5" /></button></div>
          <button onClick={() => { setTab("Notícias"); }} className="mt-3 rounded-full bg-[#8ab4f8] px-4 py-2 text-sm font-semibold text-[#1a1a1a]">Ver todas as notícias</button>
        </div>
      )}
    </div>
  );
}
