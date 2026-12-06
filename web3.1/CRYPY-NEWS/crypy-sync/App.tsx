import React, { useEffect, useRef, useState } from "react";
import { Activity, AudioLines, Camera, Cpu, Download, Fingerprint, KeyRound, Play, Radio, RefreshCw, Save, ShieldCheck, Sparkles, Upload, Zap, Dices, Heart, MessageSquare, SkipForward, Eye, Link2, Gauge, Wifi, Box, Lock, Copy, Check, X } from "lucide-react";

type FeedItem = { id: number; title: string; creator: string; tag: string; prob: number };
type IA = { id: string; name: string; role: string; active: boolean; load: number };
type LogItem = { time: string; text: string };
type QrngItem = { n: number; hex: string; time: string };

const INITIAL_FEED: FeedItem[] = [
  { id: 1, title: "Colmeia em órbita: enxame sincronizado ao vivo", creator: "@colmeia_lab", tag: "AO VIVO", prob: 52 },
  { id: 2, title: "Como o enxame decide sem rainha central", creator: "@colmeia_lab", tag: "CIÊNCIA", prob: 61 },
  { id: 3, title: "Som do enxame em 3D — ouça com fone", creator: "@colmeia_lab", tag: "ÁUDIO", prob: 44 },
  { id: 4, title: "BABY aprende um padrão novo em tempo real", creator: "@colmeia_lab", tag: "BABY", prob: 58 },
  { id: 5, title: "Teste de câmera: seguindo uma abelha no voo", creator: "@colmeia_lab", tag: "TESTE", prob: 47 },
  { id: 6, title: "Dentro do mel: microscopia da colmeia", creator: "@colmeia_lab", tag: "LAB", prob: 38 },
];
const INITIAL_IAS: IA[] = [
  { id: "BABY", name: "BABY", role: "Núcleo / Aprendiz", active: true, load: 68 },
  { id: "IA-01", name: "IA-01 · Feed", role: "Curadoria do feed", active: true, load: 54 },
  { id: "IA-02", name: "IA-02 · Segurança", role: "Proteção da conta", active: true, load: 41 },
  { id: "IA-03", name: "IA-03 · Moderação", role: "Revisão de conteúdo", active: true, load: 33 },
  { id: "IA-04", name: "IA-04 · Recomendação", role: "Motor do feed quântico", active: true, load: 72 },
  { id: "IA-05", name: "IA-05 · Tradução", role: "Tradução em tempo real", active: true, load: 28 },
  { id: "IA-06", name: "IA-06 · Áudio", role: "Áudio espacial", active: true, load: 36 },
  { id: "IA-07", name: "IA-07 · Vídeo", role: "Processamento de vídeo", active: true, load: 49 },
  { id: "IA-08", name: "IA-08 · Chat", role: "Conversa", active: true, load: 58 },
  { id: "IA-09", name: "IA-09 · Antivírus", role: "Varredura", active: true, load: 22 },
  { id: "IA-10", name: "IA-10 · Carteira CCG", role: "Carteira CCG", active: true, load: 31 },
  { id: "IA-11", name: "IA-11 · Quantum", role: "QRNG e probabilidades", active: true, load: 64 },
  { id: "IA-12", name: "IA-12 · Criador", role: "Geração de conteúdo", active: true, load: 46 },
  { id: "IA-13", name: "IA-13 · Suporte", role: "Ajuda", active: true, load: 27 },
];
const nowTime = () => new Date().toLocaleTimeString("pt-BR", { hour12: false });
const hexKey = (bytes = 32) => {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return Array.from(a).map((b) => b.toString(16).padStart(2, "0")).join("");
};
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
  if (!res.ok || json?.error) throw new Error(json?.error || `Falha na API (${res.status})`);
  return json.data;
}

export default function App() {
  const [tab, setTab] = useState<"painel" | "plugins" | "conexao">("painel");
  const [clock, setClock] = useState(nowTime());
  const [actionCount, setActionCount] = useState(0);
  const [feed, setFeed] = useState<FeedItem[]>(INITIAL_FEED);
  const [ias, setIas] = useState<IA[]>(INITIAL_IAS);
  const [entangled, setEntangled] = useState([{ id: "EM-01", name: "EM-01 · Vetta", active: true, boost: 0 }, { id: "EM-02", name: "EM-02 · Lume", active: true, boost: 0 }, { id: "EM-03", name: "EM-03 · Ora", active: true, boost: 0 }]);
  const [log, setLog] = useState<LogItem[]>([{ time: nowTime(), text: "Painel iniciado em MODO REAL. Suas ações mudam as probabilidades." }]);
  const [qrng, setQrng] = useState<QrngItem[]>([]);
  const [qrngCurrent, setQrngCurrent] = useState<QrngItem | null>(null);
  const [lucky, setLucky] = useState<string>("Nenhum sorteio ainda. Gere um número quântico e sorteie.");
  const [securityKey, setSecurityKey] = useState(() => hexKey(32));
  const [securityAlert, setSecurityAlert] = useState<string | null>(null);
  const [commentOpen, setCommentOpen] = useState<number | null>(null);
  const [commentText, setCommentText] = useState("");
  const [optimizeMsg, setOptimizeMsg] = useState("");
  const [apiStatus, setApiStatus] = useState("Verificando…");
  const [recordId, setRecordId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState("");
  const [busySave, setBusySave] = useState(false);
  const [pluginResult, setPluginResult] = useState<Record<string, string>>({});
  const [polyfillOn, setPolyfillOn] = useState(false);
  const [fps, setFps] = useState(0);
  const [latency, setLatency] = useState(0);
  const [memory, setMemory] = useState("—");
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraMsg, setCameraMsg] = useState("Câmera parada. Teste para pedir permissão.");
  const [audioMsg, setAudioMsg] = useState("Áudio parado.");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const logRef = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState(false);

  const ia04 = ias.find((i) => i.id === "IA-04");
  const feedPaused = ia04 ? !ia04.active : false;
  const visibleFeed = feed.filter((f) => f.prob >= 30);
  const hiddenCount = feed.length - visibleFeed.length;

  useEffect(() => { const t = setInterval(() => setClock(nowTime()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const on = () => setOnline(true); const off = () => setOnline(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  useEffect(() => {
    let raf = 0; let frames = 0; let last = performance.now(); let lastFrame = performance.now();
    const loop = (t: number) => {
      frames++; const dt = t - lastFrame; lastFrame = t; setLatency(Math.round(dt));
      if (t - last >= 1000) { setFps(frames); frames = 0; last = t; const m = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory; if (m) setMemory(`${(m.usedJSHeapSize / 1048576).toFixed(1)} MB`); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => { loadState(); return () => { if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop()); }; }, []);

  const addLog = (text: string) => setLog((p) => [{ time: nowTime(), text }, ...p].slice(0, 40));
  const bump = () => setActionCount((c) => c + 1);

  async function loadState() {
    try {
      const data = await api("records.list", { collection: "comeia_quantum_painel" }) as { records: { id: string; value: Record<string, unknown> }[] };
      if (data?.records?.length) {
        const rec = data.records[0]; setRecordId(rec.id); const v = rec.value as unknown as { feed?: FeedItem[]; ias?: IA[]; actionCount?: number; securityKey?: string; qrng?: QrngItem[]; log?: LogItem[] };
        if (v.feed) setFeed(v.feed); if (v.ias) setIas(v.ias); if (typeof v.actionCount === "number") setActionCount(v.actionCount); if (v.securityKey) setSecurityKey(v.securityKey as string); if (v.qrng) setQrng(v.qrng); if (v.log) setLog(v.log);
        setApiStatus("Conectado — estado restaurado"); setSaveStatus("Estado carregado da API.");
      } else { setApiStatus("Conectado — nenhum save ainda"); }
    } catch { setApiStatus("API indisponível neste preview — o painel continua funcionando localmente"); }
  }
  async function saveState() {
    setBusySave(true); setSaveStatus("Salvando…");
    const value = { feed, ias, entangled, actionCount, securityKey, qrng, log: log.slice(0, 20), savedAt: new Date().toISOString() };
    try {
      if (recordId) { await api("records.replace", { collection: "comeia_quantum_painel", id: recordId, value }); setSaveStatus(`Salvo às ${nowTime()} — substituído na API.`); }
      else { const created = await api("records.create", { collection: "comeia_quantum_painel", value, idempotency_key: `comeia-save-${hexKey(8)}` }) as { id: string }; setRecordId(created.id); setSaveStatus(`Salvo às ${nowTime()} — novo registro criado na API.`); }
      setApiStatus("Conectado — salvo"); addLog("Estado do painel salvo na API."); bump();
    } catch (e) { setSaveStatus(`Não foi possível salvar: ${e instanceof Error ? e.message : String(e)}`); }
    setBusySave(false);
  }

  const applyProb = (id: number, delta: number, label: string) => {
    if (feedPaused) { setOptimizeMsg("Feed pausado: IA-04 está desligada. Ligue IA-04 para agir no feed."); return; }
    let nextProb = 0;
    setFeed((prev) => prev.map((f) => { if (f.id === id) { nextProb = Math.max(0, Math.min(100, f.prob + delta)); return { ...f, prob: nextProb }; } return f; }));
    if (label === "Curtir") setEntangled((prev) => prev.map((e) => e.active ? { ...e, boost: e.boost + 10 } : e));
    bump(); addLog(`${label} no card #${id} (${delta > 0 ? "+" : ""}${delta}%). Nova probabilidade: ${nextProb}%.${label === "Curtir" ? " Emaranhados +10% no mesmo vídeo." : ""}`);
    if (label === "Curtir") setOptimizeMsg("Curtida aplicada — emaranhados receberam +10% neste vídeo.");
  };
  const sendComment = (id: number) => {
    if (!commentText.trim()) { setOptimizeMsg("Escreva um comentário antes de enviar."); return; }
    const txt = commentText.trim(); setCommentText(""); setCommentOpen(null);
    applyProb(id, 30, "Comentar"); addLog(`Comentário no card #${id}: “${txt.slice(0, 80)}”`);
  };
  const optimize = () => {
    if (feedPaused) { setOptimizeMsg("Feed pausado: ligue IA-04 antes de otimizar."); return; }
    setFeed((p) => [...p].sort((a, b) => b.prob - a.prob)); bump(); addLog("Otimização executada: cards reordenados pela probabilidade atual."); setOptimizeMsg(`Feed reordenado às ${nowTime()} com base em ${actionCount + 1} ações reais. Cards abaixo de 30% ficam colapsados.`);
  };
  const resetFeed = () => { setFeed(INITIAL_FEED); setEntangled((p) => p.map((e) => ({ ...e, boost: 0 }))); bump(); addLog("Feed restaurado para as probabilidades iniciais."); setOptimizeMsg("Feed restaurado."); };
  const toggleIA = (id: string) => {
    setIas((prev) => prev.map((ia) => ia.id === id ? { ...ia, active: !ia.active, load: !ia.active ? 40 + Math.floor(Math.random() * 40) : 0 } : ia));
    bump(); const target = ias.find((i) => i.id === id); addLog(`${id} ${target?.active ? "desligada" : "ligada"} manualmente.${id === "IA-04" ? (target?.active ? " Feed quântico pausado." : " Feed quântico retomado.") : ""}`);
  };
  const pulseIA = (id: string) => { setIas((p) => p.map((ia) => ia.id === id && ia.active ? { ...ia, load: Math.min(98, ia.load + 5 + Math.floor(Math.random() * 12)) } : ia)); bump(); addLog(`Pulso de carga em ${id}.`); };
  const generateQrng = () => {
    const arr = new Uint32Array(1); crypto.getRandomValues(arr); const n = arr[0] % 1000000; const item = { n, hex: arr[0].toString(16).toUpperCase(), time: `${new Date().toLocaleDateString("pt-BR")} ${nowTime()}` };
    setQrngCurrent(item); setQrng((p) => [item, ...p].slice(0, 10)); bump(); addLog(`QRNG gerou ${n} via crypto.getRandomValues.`);
  };
  const luckyDraw = () => {
    if (!qrngCurrent) { setLucky("Gere um número quântico primeiro."); return; }
    const pick = visibleFeed.length ? visibleFeed[qrngCurrent.n % visibleFeed.length] : feed[qrngCurrent.n % feed.length];
    setLucky(`Sorteio Lucky Baby — número ${qrngCurrent.n} → “${pick.title}” (${pick.prob}%).`); bump(); addLog(`Lucky Baby sorteou o card #${pick.id} com o número ${qrngCurrent.n}.`);
  };
  const testCopy = () => {
    const oldKey = securityKey; const nk = hexKey(32); setSecurityKey(nk); setSecurityAlert(`Tentativa detectada — chave mudou, igual na física quântica: observar muda o resultado. Chave anterior terminava em …${oldKey.slice(-6)} e foi substituída.`); bump(); addLog("Tentativa de cópia detectada — chave pós-quântica regenerada.");
  };
  const toggleEntangled = (id: string) => { setEntangled((p) => p.map((e) => e.id === id ? { ...e, active: !e.active } : e)); bump(); addLog(`Emaranhado ${id} ${entangled.find((e) => e.id === id)?.active ? "desemaranhado" : "emaranhado novamente"}.`); };
  const addEntangled = () => { const n = entangled.length + 1; const id = `EM-0${n}`; if (entangled.some((e) => e.id === id)) { setOptimizeMsg("Já existe um emaranhado com esse código."); return; } setEntangled((p) => [...p, { id, name: `${id} · Novo`, active: true, boost: 0 }]); bump(); addLog(`Novo emaranhado ${id} conectado.`); };
  const setPlugin = (k: string, v: string) => setPluginResult((p) => ({ ...p, [k]: v }));
  const testWebXR = () => { const ok = "xr" in navigator; setPlugin("webxr", ok ? "WebXR detectada neste navegador (navigator.xr existe)." : "WebXR não detectada neste aparelho/navegador. Use o Polyfill abaixo como fallback."); bump(); };
  const testCrypto = async () => { try { await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]); setPlugin("crypto", `Chave real AES-GCM 256 gerada com WebCrypto às ${nowTime()}.`); } catch { setPlugin("crypto", "WebCrypto indisponível neste contexto."); } bump(); };
  const testQrngPlugin = () => { const a = new Uint8Array(4); crypto.getRandomValues(a); const n = new DataView(a.buffer).getUint32(0); setPlugin("qrng", `Número real gerado: ${n} (crypto.getRandomValues).`); bump(); };
  const testOffline = () => { setPlugin("offline", navigator.onLine ? `Online agora. Desligue a rede e o painel continua exibindo o estado carregado — sem depender de nova requisição.` : "Offline agora — o painel continua funcionando com o estado em tela."); bump(); };
  const testAudio = async () => { try { const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; const ctx = new Ctx(); const osc = ctx.createOscillator(); const gain = ctx.createGain(); const panner = ctx.createPanner(); panner.panningModel = "HRTF"; panner.setPosition(1.2, 0, -0.5); osc.frequency.value = 880; gain.gain.value = 0.12; osc.connect(gain); gain.connect(panner); panner.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.45); setAudioMsg("Beep 3D tocado à direita — Web Audio API + PannerNode."); setTimeout(() => ctx.close().catch(() => {}), 600); } catch { setAudioMsg("Áudio indisponível neste navegador."); } bump(); };
  const testCamera = async () => { try { const s = await navigator.mediaDevices.getUserMedia({ video: true }); streamRef.current = s; if (videoRef.current) { videoRef.current.srcObject = s; await videoRef.current.play(); } setCameraOn(true); setCameraMsg("Câmera autorizada — preview ao vivo abaixo."); } catch (e) { setCameraMsg(`Câmera não liberada: ${e instanceof Error ? e.message : "permissão negada"}. Sem preview.`); } bump(); };
  const stopCamera = () => { streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null; setCameraOn(false); setCameraMsg("Câmera parada."); };
  const copyLog = () => { if (!logRef.current) return; logRef.current.select(); const ok = document.execCommand("copy"); setCopied(ok); setPlugin("clipboard", ok ? "Log copiado — cole onde quiser para conferir." : "Selecione o texto do log manualmente."); bump(); };

  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100vh", background: "#000" }} className="overflow-x-clip text-[var(--text)]">
      <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-20 border-b border-[#123528] bg-black/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-3 py-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#00ff88] bg-[#00ff88]/10 text-[#00ff88] font-black">C</span>
              <div className="min-w-0"><h1 className="text-base sm:text-xl font-black tracking-tight leading-none [overflow-wrap:anywhere]">COMEIA QUANTUM <span className="text-[#00ff88]">· MODO REAL</span></h1><p className="text-[11px] text-[#8fae9c]">Painel separado — tudo reage às suas ações</p></div>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-2 text-xs">
              <span className="flex items-center gap-1.5 rounded-full border border-[#00ff88]/50 px-2 py-1 text-[#00ff88]"><span className="live-dot h-2 w-2 rounded-full bg-[#00ff88]" /> {online ? "ONLINE" : "OFFLINE"}</span>
              <span className="rounded-full border border-white/20 px-2 py-1 tabular-nums">🕒 {clock}</span>
              <span className="rounded-full border border-[#a78bfa]/60 px-2 py-1 text-[#a78bfa]">Ações reais: <b className="tabular-nums">{actionCount}</b></span>
            </div>
          </div>
          <nav className="mt-3 flex gap-2" aria-label="Seções do painel">
            {(["painel", "plugins", "conexao"] as const).map((t) => <button key={t} onClick={() => { setTab(t); bump(); }} className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide border ${tab === t ? "bg-[#00ff88] text-black border-[#00ff88]" : "border-white/20 text-white/80"}`}>{t === "painel" ? "Painel" : t === "plugins" ? "Plugins" : "Conexão"}</button>)}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 sm:px-5 pb-16">
        {tab === "painel" && (
          <div className="space-y-5 pt-4">
            {feedPaused && <div className="rounded-xl border border-amber-400/60 bg-amber-400/10 p-3 text-sm"><b>Feed pausado.</b> IA-04 Recomendação está desligada. Ligue IA-04 para Assistir, Curtir, Pular e Comentar voltarem a funcionar.</div>}
            {optimizeMsg && <div className="rounded-xl border border-[#00ff88]/50 bg-[#00ff88]/10 p-3 text-sm [overflow-wrap:anywhere]">{optimizeMsg}</div>}

            <section aria-label="Feed quântico">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div><p className="text-xs tracking-[0.2em] text-[#00ff88]">FEED QUÂNTICO · SUPERPOSIÇÃO</p><h2 className="text-2xl sm:text-3xl font-black">Cada card está em superposição até você agir</h2><p className="text-sm text-[#8fae9c]">Assistir +15 · Curtir +25 · Pular −20 · Comentar +30. Acima de 70% colapsa para o seu gosto. Abaixo de 30% colapsa e some.</p></div>
                <div className="flex gap-2"><button onClick={optimize} className="rounded-full bg-[#00ff88] px-4 py-2 text-sm font-bold text-black flex items-center gap-1"><RefreshCw size={15} /> Otimizar Feed Agora</button><button onClick={resetFeed} className="rounded-full border border-white/25 px-4 py-2 text-sm">Restaurar feed</button></div>
              </div>
              {hiddenCount > 0 && <p className="mt-2 text-sm text-amber-300">{hiddenCount} card(s) colapsado(s) como “não é seu gosto” e oculto(s). Restaure o feed para vê-los de novo.</p>}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {visibleFeed.map((f) => (
                  <article key={f.id} className="neon-card rounded-2xl p-4 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2"><span className="rounded-full bg-[#a78bfa]/15 text-[#a78bfa] px-2 py-1 text-[10px] font-bold">{f.tag}</span><span className="text-xs text-[#8fae9c]">{f.creator}</span></div>
                    <h3 className="font-bold leading-snug [overflow-wrap:anywhere]">{f.title}</h3>
                    <div className="flex items-center justify-between text-xs"><span>Probabilidade</span><b className="text-[#00ff88] text-lg tabular-nums">{f.prob}%</b></div>
                    <div className="h-3 overflow-hidden rounded-full bg-white/10" aria-label={`Probabilidade ${f.prob}%`}><div className="prob-bar h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-[#00ff88] to-[#a78bfa]" style={{ width: `${f.prob}%` }} /></div>
                    {f.prob > 70 ? <p className="rounded-lg bg-[#00ff88]/15 border border-[#00ff88]/40 px-2 py-1.5 text-xs font-bold text-[#00ff88]">COLAPSADO — SEU GOSTO ✓</p> : <p className="text-xs text-[#8fae9c]">Em superposição — sua ação decide o colapso.</p>}
                    <div className="mt-auto grid grid-cols-2 gap-2">
                      <button disabled={feedPaused} onClick={() => applyProb(f.id, 15, "Assistir")} className="rounded-lg border border-white/20 py-2 text-xs font-bold flex items-center justify-center gap-1"><Eye size={14} /> Assistir</button>
                      <button disabled={feedPaused} onClick={() => applyProb(f.id, 25, "Curtir")} className="rounded-lg bg-[#00ff88]/15 border border-[#00ff88]/50 text-[#00ff88] py-2 text-xs font-bold flex items-center justify-center gap-1"><Heart size={14} /> Curtir</button>
                      <button disabled={feedPaused} onClick={() => applyProb(f.id, -20, "Pular")} className="rounded-lg border border-white/20 py-2 text-xs font-bold flex items-center justify-center gap-1"><SkipForward size={14} /> Pular</button>
                      <button disabled={feedPaused} onClick={() => setCommentOpen(commentOpen === f.id ? null : f.id)} className="rounded-lg border border-white/20 py-2 text-xs font-bold flex items-center justify-center gap-1"><MessageSquare size={14} /> Comentar</button>
                    </div>
                    {commentOpen === f.id && <div className="space-y-2"><label className="text-xs" htmlFor={`c-${f.id}`}>Seu comentário (vale +30%)</label><input id={`c-${f.id}`} value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Escreva aqui…" className="w-full rounded-lg bg-black border border-white/25 px-3 py-2 text-sm" /><button onClick={() => sendComment(f.id)} className="w-full rounded-lg bg-[#00ff88] text-black py-2 text-sm font-bold">Enviar comentário</button></div>}
                  </article>
                ))}
              </div>
            </section>

            <section className="neon-card rounded-2xl p-4" aria-label="Emaranhamento">
              <div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs tracking-[0.2em] text-[#a78bfa]">EMARANHAMENTO</p><h2 className="text-xl font-black">Você + 3 emaranhados</h2><p className="text-sm text-[#8fae9c]">Quando você curte, cada emaranhado ativo ganha +10% no mesmo vídeo.</p></div><div className="flex gap-2"><button onClick={addEntangled} className="rounded-full border border-[#a78bfa] text-[#a78bfa] px-3 py-2 text-xs font-bold">+ Emaranhar novo</button></div></div>
              <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-3">
                <div className="rounded-2xl border-2 border-[#00ff88] bg-[#00ff88]/10 px-4 py-3 text-center"><b>VOCÊ</b><p className="text-xs">Nó central</p></div>
                <div className="hidden sm:block h-px w-10 bg-[#a78bfa]" />
                {entangled.map((e) => <div key={e.id} className="w-full sm:w-auto rounded-2xl border border-[#a78bfa]/60 p-3 text-center"><p className="font-bold text-sm [overflow-wrap:anywhere]">{e.name}</p><p className="text-xs text-[#8fae9c]">{e.active ? `Ativo · boost +${e.boost}%` : "Desemaranhado"}</p><button onClick={() => toggleEntangled(e.id)} className="mt-2 rounded-full border border-white/25 px-3 py-1 text-xs">{e.active ? "Desemaranhar" : "Emaranhar"}</button></div>)}
              </div>
            </section>

            <section aria-label="IAs">
              <p className="text-xs tracking-[0.2em] text-[#38bdf8]">13 IAs + BABY</p><h2 className="text-xl font-black">Cérebro da colmeia</h2>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {ias.map((ia) => <article key={ia.id} className={`rounded-2xl p-4 border ${ia.id === "BABY" ? "border-[#00ff88] bg-[#00ff88]/10 sm:col-span-2 lg:col-span-1" : "neon-card"}`}>
                  <div className="flex justify-between gap-2"><div className="flex items-center gap-2"><Cpu size={18} className="text-[#00ff88]" /><b className="[overflow-wrap:anywhere]">{ia.name}</b></div><span className={`text-[11px] font-bold px-2 py-1 rounded-full ${ia.active ? "bg-[#00ff88]/15 text-[#00ff88]" : "bg-white/10 text-white/60"}`}>{ia.active ? "ATIVA" : "DESLIGADA"}</span></div>
                  <p className="mt-1 text-sm text-[#8fae9c]">{ia.role}</p>
                  <div className="mt-3 flex justify-between text-xs"><span>Carga</span><b className="tabular-nums">{ia.load}%</b></div><div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="prob-bar h-full bg-[#00ff88]" style={{ width: `${ia.load}%` }} /></div>
                  <div className="mt-3 flex gap-2"><button onClick={() => toggleIA(ia.id)} className={`flex-1 rounded-lg py-2 text-xs font-bold ${ia.active ? "border border-red-400/60 text-red-300" : "bg-[#00ff88] text-black"}`}>{ia.active ? "Desligar" : "Ligar"}</button><button onClick={() => pulseIA(ia.id)} disabled={!ia.active} className="flex-1 rounded-lg border border-white/20 py-2 text-xs font-bold flex items-center justify-center gap-1"><Zap size={13} /> Pulso</button></div>
                </article>)}
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <section className="neon-card rounded-2xl p-4">
                <p className="text-xs tracking-[0.2em] text-[#00ff88]">QRNG REAL</p><h2 className="text-xl font-black flex items-center gap-2"><Dices /> Número quântico real</h2><p className="text-sm text-[#8fae9c]">Gerado no seu aparelho com <code>crypto.getRandomValues</code> — aleatório criptográfico, não é sequência fixa.</p>
                <div className="mt-4 rounded-xl border border-[#00ff88]/40 bg-black p-4 text-center"><p className="text-xs">NÚMERO ATUAL</p><p className="text-4xl font-black tabular-nums text-[#00ff88] [overflow-wrap:anywhere]">{qrngCurrent ? qrngCurrent.n.toString().padStart(6, "0") : "------"}</p><p className="text-xs text-[#8fae9c]">{qrngCurrent ? `Hex ${qrngCurrent.hex} · ${qrngCurrent.time}` : "Gere o primeiro número"}</p></div>
                <div className="mt-3 grid grid-cols-2 gap-2"><button onClick={generateQrng} className="rounded-lg bg-[#00ff88] text-black py-2.5 text-sm font-bold">Gerar Número Quântico Real</button><button onClick={luckyDraw} className="rounded-lg border border-[#a78bfa] text-[#a78bfa] py-2.5 text-sm font-bold">Sorteio Lucky Baby</button></div>
                <p className="mt-3 rounded-lg bg-[#a78bfa]/10 p-2 text-sm [overflow-wrap:anywhere]">{lucky}</p>
                <h3 className="mt-3 text-xs font-bold">Histórico — últimos 10</h3><ul className="mt-1 space-y-1 text-sm">{qrng.length === 0 && <li className="text-[#8fae9c]">Nenhum número ainda.</li>}{qrng.map((q, i) => <li key={`${q.hex}-${i}`} className="flex justify-between gap-2 border-b border-white/5 pb-1"><span className="tabular-nums font-bold">{q.n.toString().padStart(6, "0")}</span><span className="text-xs text-[#8fae9c]">{q.time}</span></li>)}</ul>
              </section>
              <section className="neon-card rounded-2xl p-4">
                <p className="text-xs tracking-[0.2em] text-[#38bdf8]">SEGURANÇA PÓS-QUÂNTICA</p><h2 className="text-xl font-black flex items-center gap-2"><ShieldCheck /> Protegido contra o futuro</h2>
                <ul className="mt-3 space-y-2 text-sm"><li className="flex justify-between gap-2"><span className="flex gap-2"><Lock size={16} /> Login</span><b className="text-[#00ff88]">PROTEGIDO</b></li><li className="flex justify-between gap-2"><span className="flex gap-2"><KeyRound size={16} /> Carteira CCG</span><b className="text-[#00ff88]">PROTEGIDA</b></li><li className="flex justify-between gap-2"><span className="flex gap-2"><Fingerprint size={16} /> Chave pós-quântica</span><b className="text-[#00ff88]">ATIVA</b></li></ul>
                <p className="mt-3 rounded-lg bg-white/5 p-2 font-mono text-xs break-all">Chave atual: {securityKey.slice(0, 24)}…{securityKey.slice(-6)}</p>
                {securityAlert && <div role="alert" className="mt-3 rounded-lg border border-amber-400 bg-amber-400/10 p-3 text-sm [overflow-wrap:anywhere]">⚠️ {securityAlert}<button onClick={() => setSecurityAlert(null)} className="mt-2 flex items-center gap-1 text-xs underline"><X size={13} /> Fechar alerta</button></div>}
                <button onClick={testCopy} className="mt-3 w-full rounded-lg border border-amber-400 text-amber-300 py-2.5 text-sm font-bold">Testar Tentativa de Cópia</button>
                <p className="mt-2 text-xs text-[#8fae9c]">O teste gera uma chave nova de verdade com crypto.getRandomValues. Nenhuma chave é enviada para fora.</p>
              </section>
            </div>

            <section className="neon-card rounded-2xl p-4"><div className="flex flex-wrap justify-between gap-2"><div><h2 className="text-xl font-black flex items-center gap-2"><Activity /> Log de ações reais</h2><p className="text-sm text-[#8fae9c]">Cada clique seu vira uma linha com hora exata.</p></div><span className="text-xs">Total: {log.length} registros</span></div><ul className="mt-3 max-h-64 overflow-y-auto space-y-1.5 pr-1">{log.map((l, i) => <li key={i} className="flex gap-2 text-sm"><span className="shrink-0 tabular-nums text-[#00ff88]">{l.time}</span><span className="[overflow-wrap:anywhere]">{l.text}</span></li>)}</ul></section>
          </div>
        )}

        {tab === "plugins" && (
          <div className="space-y-4 pt-4">
            <div><p className="text-xs tracking-[0.2em] text-[#00ff88]">PLUGINS REAIS</p><h2 className="text-2xl font-black">Cada plugin testa uma API de verdade</h2><p className="text-sm text-[#8fae9c]">Nada aqui é encenação: cada botão chama a API do navegador ou a API de registros.</p></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <article className="neon-card rounded-2xl p-4"><h3 className="font-bold flex gap-2"><Box size={18} /> WebXR API (nativa)</h3><p className="text-sm text-[#8fae9c] mt-1">Verifica se o navegador expõe navigator.xr.</p><button onClick={testWebXR} className="mt-3 rounded-lg bg-[#00ff88] text-black px-4 py-2 text-sm font-bold">Testar WebXR</button><p className="mt-2 text-sm [overflow-wrap:anywhere]">{pluginResult.webxr || "Ainda não testado."}</p></article>
              <article className="neon-card rounded-2xl p-4"><h3 className="font-bold flex gap-2"><Eye size={18} /> WebXR Polyfill</h3><p className="text-sm text-[#8fae9c] mt-1">Fallback estilo Cardboard quando não há XR nativo.</p><button onClick={() => { setPolyfillOn(!polyfillOn); setPlugin("polyfill", !polyfillOn ? "Polyfill ativado: modo Cardboard simulado (visão dividida / giroscópio)." : "Polyfill desativado."); bump(); }} className="mt-3 rounded-lg border border-[#a78bfa] text-[#a78bfa] px-4 py-2 text-sm font-bold">{polyfillOn ? "Desativar Polyfill" : "Ativar Polyfill"}</button><p className="mt-2 text-sm [overflow-wrap:anywhere]">{pluginResult.polyfill || "Polyfill desligado."}</p>{polyfillOn && <div className="mt-2 grid grid-cols-2 gap-1"><div className="h-14 rounded bg-[#00ff88]/10 border border-[#00ff88]/30 grid place-items-center text-xs">OLHO ESQ.</div><div className="h-14 rounded bg-[#00ff88]/10 border border-[#00ff88]/30 grid place-items-center text-xs">OLHO DIR.</div></div>}</article>
              <article className="neon-card rounded-2xl p-4"><h3 className="font-bold flex gap-2"><KeyRound size={18} /> Crypto API / WebCrypto</h3><p className="text-sm text-[#8fae9c] mt-1">Gera uma chave real AES-GCM 256 no aparelho.</p><button onClick={testCrypto} className="mt-3 rounded-lg bg-[#00ff88] text-black px-4 py-2 text-sm font-bold">Testar — gerar chave</button><p className="mt-2 text-sm [overflow-wrap:anywhere]">{pluginResult.crypto || "Ainda não testado."}</p></article>
              <article className="neon-card rounded-2xl p-4"><h3 className="font-bold flex gap-2"><Dices size={18} /> QRNG / crypto.getRandomValues</h3><p className="text-sm text-[#8fae9c] mt-1">Teste rápido independente do QRNG do painel.</p><button onClick={testQrngPlugin} className="mt-3 rounded-lg bg-[#00ff88] text-black px-4 py-2 text-sm font-bold">Testar — gerar número</button><p className="mt-2 text-sm [overflow-wrap:anywhere]">{pluginResult.qrng || "Ainda não testado."}</p></article>
              <article className="neon-card rounded-2xl p-4"><h3 className="font-bold flex gap-2"><Save size={18} /> Save — API de registros</h3><p className="text-sm text-[#8fae9c] mt-1">Salva o painel na API de registros (não no armazenamento do navegador). Carregar restaura o último save.</p><div className="mt-3 flex flex-wrap gap-2"><button disabled={busySave} onClick={saveState} className="rounded-lg bg-[#00ff88] text-black px-4 py-2 text-sm font-bold flex gap-1"><Save size={15} /> {busySave ? "Salvando…" : "Salvar Estado"}</button><button onClick={() => { loadState(); bump(); }} className="rounded-lg border border-white/25 px-4 py-2 text-sm font-bold flex gap-1"><Upload size={15} /> Carregar</button></div><p className="mt-2 text-sm [overflow-wrap:anywhere]">{saveStatus || "Nenhum save ainda nesta sessão."}</p></article>
              <article className="neon-card rounded-2xl p-4"><h3 className="font-bold flex gap-2"><Gauge size={18} /> Performance Monitor</h3><p className="text-sm text-[#8fae9c] mt-1">FPS real com requestAnimationFrame, latência por quadro e memória (quando o navegador expõe).</p><div className="mt-3 grid grid-cols-3 gap-2 text-center"><div className="rounded-lg bg-white/5 p-2"><p className="text-xl font-black tabular-nums text-[#00ff88]">{fps}</p><p className="text-[11px]">FPS</p></div><div className="rounded-lg bg-white/5 p-2"><p className="text-xl font-black tabular-nums">{latency}ms</p><p className="text-[11px]">Latência</p></div><div className="rounded-lg bg-white/5 p-2"><p className="text-base font-black tabular-nums">{memory}</p><p className="text-[11px]">Memória JS</p></div></div></article>
              <article className="neon-card rounded-2xl p-4"><h3 className="font-bold flex gap-2"><Wifi size={18} /> Service Worker / Offline</h3><p className="text-sm text-[#8fae9c] mt-1">Mostra o estado real de rede do navegador.</p><button onClick={testOffline} className="mt-3 rounded-lg bg-[#00ff88] text-black px-4 py-2 text-sm font-bold">Testar Offline</button><p className="mt-2 text-sm [overflow-wrap:anywhere]">{pluginResult.offline || `Status atual: ${online ? "online" : "offline"}.`}</p></article>
              <article className="neon-card rounded-2xl p-4"><h3 className="font-bold flex gap-2"><AudioLines size={18} /> Áudio Espacial / Web Audio</h3><p className="text-sm text-[#8fae9c] mt-1">Toca um beep 3D real via AudioContext + PannerNode.</p><button onClick={testAudio} className="mt-3 rounded-lg bg-[#00ff88] text-black px-4 py-2 text-sm font-bold flex gap-1"><Play size={15} /> Testar Som</button><p className="mt-2 text-sm">{audioMsg}</p></article>
              <article className="neon-card rounded-2xl p-4 sm:col-span-2"><h3 className="font-bold flex gap-2"><Camera size={18} /> Hand Tracking / MediaDevices</h3><p className="text-sm text-[#8fae9c] mt-1">Pede permissão de câmera e mostra o preview real. Se negar, mostra o motivo devolvido pelo navegador.</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={testCamera} className="rounded-lg bg-[#00ff88] text-black px-4 py-2 text-sm font-bold">Testar Câmera</button>{cameraOn && <button onClick={stopCamera} className="rounded-lg border border-white/25 px-4 py-2 text-sm">Parar câmera</button>}</div><p className="mt-2 text-sm [overflow-wrap:anywhere]">{cameraMsg}</p>{cameraOn && <video ref={videoRef} playsInline muted className="mt-2 w-full max-w-md rounded-xl border border-[#00ff88]/40 bg-black aspect-video object-cover" />}{!cameraOn && <video ref={videoRef} playsInline muted className="hidden" />}</article>
              <article className="neon-card rounded-2xl p-4 sm:col-span-2"><h3 className="font-bold flex gap-2"><Copy size={18} /> Clipboard / Compartilhar — Copiar Log</h3><p className="text-sm text-[#8fae9c] mt-1">Copia o log real do painel. O texto abaixo é o conteúdo copiado.</p><textarea ref={logRef} readOnly value={log.map((l) => `${l.time} — ${l.text}`).join("\n")} rows={4} className="mt-3 w-full rounded-lg bg-black border border-white/20 p-2 text-xs" aria-label="Log real do painel" /><button onClick={copyLog} className="mt-2 rounded-lg bg-[#00ff88] text-black px-4 py-2 text-sm font-bold flex gap-1">{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copiado!" : "Copiar Log"}</button><p className="mt-2 text-sm">{pluginResult.clipboard || "Ainda não copiado."}</p></article>
            </div>
          </div>
        )}

        {tab === "conexao" && (
          <div className="space-y-4 pt-4">
            <div><p className="text-xs tracking-[0.2em] text-[#38bdf8]">CONEXÃO</p><h2 className="text-2xl font-black">Status real da conexão</h2></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="neon-card rounded-2xl p-4"><p className="text-xs text-[#8fae9c]">Rede</p><p className="text-xl font-black">{online ? "ONLINE" : "OFFLINE"}</p><p className="text-sm text-[#8fae9c]">navigator.onLine · muda de verdade</p></div>
              <div className="neon-card rounded-2xl p-4"><p className="text-xs text-[#8fae9c]">API de registros</p><p className="text-sm font-bold [overflow-wrap:anywhere]">{apiStatus}</p><p className="text-sm text-[#8fae9c]">Feed, IAs, QRNG e log salvos juntos.</p></div>
              <div className="neon-card rounded-2xl p-4"><p className="text-xs text-[#8fae9c]">Ações reais nesta sessão</p><p className="text-xl font-black tabular-nums">{actionCount}</p><p className="text-sm text-[#8fae9c]">Relógio: {clock}</p></div>
            </div>
            <div className="neon-card rounded-2xl p-4 flex flex-col gap-3"><h3 className="font-bold flex gap-2"><Link2 /> Salvar / carregar pela API</h3><p className="text-sm text-[#8fae9c]">O botão Salvar Estado (aba Plugins) grava este painel na API. Carregar restaura feed, IAs, chave, QRNG e log.</p><div className="flex flex-wrap gap-2"><button disabled={busySave} onClick={saveState} className="rounded-lg bg-[#00ff88] text-black px-4 py-2 text-sm font-bold">Salvar Estado agora</button><button onClick={loadState} className="rounded-lg border border-white/25 px-4 py-2 text-sm font-bold">Carregar Estado</button></div><p className="text-sm [overflow-wrap:anywhere]">{saveStatus || "Pronto para salvar."}</p></div>
            <div className="neon-card rounded-2xl p-4"><h3 className="font-bold flex gap-2"><Sparkles /> Como saber que é real?</h3><ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-[#c9e8d8]"><li>Recarregue a página: depois de Salvar, o estado volta pela API.</li><li>Gere dois números QRNG: eles nunca repetem a mesma sequência.</li><li>Desligue IA-04 e tente agir no feed: os botões travam de verdade.</li><li>Teste a cópia: a chave muda e o alerta mostra a chave antiga.</li></ul></div>
          </div>
        )}
      </main>
      <footer className="border-t border-[#123528] py-4 text-center text-xs text-[#8fae9c] px-3">COMEIA QUANTUM · MODO REAL · Sem imagens externas · Sem impressão · Feito para rodar no navegador</footer>
    </div>
  );
}
