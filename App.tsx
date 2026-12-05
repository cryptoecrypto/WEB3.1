import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Hexagon, Map as MapIcon, Users, Camera, Zap, Cpu, Eye, Cuboid, Sparkles, Heart, MessageCircle, Share2, Flag, Plus, Play, X, ShieldCheck, Gamepad2, Palette, Leaf, Building2, Landmark, Trophy, Store, TowerControl, Home, Trees } from 'lucide-react';

type PluginKey = string;
type Tab = 'land' | 'kut' | 'shot';
type KutTab = 'feed' | 'perfil' | 'scraps' | 'comunidades' | 'depoimentos';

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
async function api(action: string, args: any) {
  const token = babyApiToken();
  const res = await fetch(babyApiBase() + "/api/memory/records", { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, credentials: 'include', body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.error) throw new Error(json?.error || `Falha na operação (${res.status})`);
  return json.data;
}
function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }

const PLUGINS: {key:string; name:string; desc:string; color:string}[] = [
  {key:'render', name:'Render Core', desc:'Motor principal de renderização', color:'#39ff7a'},
  {key:'ray', name:'Ray-Tracing Lite', desc:'Reflexos e luz simulados', color:'#38b6ff'},
  {key:'gi', name:'Iluminação Global', desc:'Luz que rebate entre superfícies', color:'#ffd84d'},
  {key:'shadow', name:'Sombras Ultra', desc:'Sombras mais nítidas e profundas', color:'#b44dff'},
  {key:'tex8k', name:'Texturas 8K', desc:'Detalhes máximos nas superfícies', color:'#ff4fd8'},
  {key:'aa', name:'Anti-Aliasing', desc:'Bordas mais suaves', color:'#39ff7a'},
  {key:'upscale', name:'Upscaling estilo DLSS', desc:'Modo visual do navegador — não é o DLSS real da NVIDIA', color:'#38b6ff'},
  {key:'motion', name:'Motion Blur', desc:'Desfoque de movimento estilizado', color:'#b44dff'},
  {key:'bloom', name:'Bloom Neon', desc:'Brilho neon nas luzes', color:'#ff4fd8'},
  {key:'particles', name:'Partículas HD', desc:'Faíscas, poeira e brilhos', color:'#ffd84d'},
  {key:'physics', name:'Física', desc:'Movimento e colisão visual', color:'#39ff7a'},
  {key:'audio3d', name:'Áudio 3D', desc:'Som com sensação de direção', color:'#38b6ff'},
  {key:'webxr', name:'VR WebXR', desc:'Sessão imersiva no navegador', color:'#b44dff'},
  {key:'ar', name:'AR', desc:'Camada aumentada sobre o mundo', color:'#ff4fd8'},
  {key:'stereo', name:'Stereo 3D', desc:'Duas vistas lado a lado', color:'#38b6ff'},
  {key:'res8k', name:'Resolução 8K', desc:'Densidade visual máxima', color:'#39ff7a'},
  {key:'hdr', name:'HDR', desc:'Contraste e cores ampliados', color:'#ffd84d'},
  {key:'fps', name:'FPS Boost', desc:'Prioriza fluidez da animação', color:'#39ff7a'},
  {key:'vsync', name:'V-Sync', desc:'Sincroniza quadros com a tela', color:'#38b6ff'},
  {key:'cloud', name:'Cloud Save', desc:'Progresso salvo no banco do app', color:'#b44dff'},
];
const PRESETS: Record<string, string[]> = {
  'Celular': ['render','aa','bloom','particles','cloud'],
  'PC Médio': ['render','gi','shadow','aa','upscale','bloom','particles','physics','audio3d','fps','vsync','cloud'],
  'Ultra 8K': ['render','ray','gi','shadow','tex8k','aa','upscale','motion','bloom','particles','physics','audio3d','res8k','hdr','fps','vsync','cloud'],
  'VR': ['render','ray','gi','shadow','aa','upscale','particles','physics','audio3d','webxr','stereo','hdr','fps','vsync','cloud'],
  'AR': ['render','gi','aa','bloom','particles','physics','audio3d','ar','stereo','hdr','fps','cloud'],
};
const LOT_TYPES = [
  {name:'Residencial', icon:'🏠', color:'#39ff7a'},
  {name:'Comercial', icon:'🏪', color:'#38b6ff'},
  {name:'Arena', icon:'🏟️', color:'#ff4fd8'},
  {name:'Parque', icon:'🌳', color:'#2fd67a'},
  {name:'Museu', icon:'🏛️', color:'#ffd84d'},
  {name:'Academia', icon:'💪', color:'#ff7a3c'},
  {name:'Fazenda', icon:'🌾', color:'#a8e063'},
  {name:'Portal', icon:'🌀', color:'#b44dff'},
];
const BUILDINGS = [
  {name:'Casa', icon:'🏠', color:'#39ff7a'},
  {name:'Loja', icon:'🏪', color:'#38b6ff'},
  {name:'Arena', icon:'🏟️', color:'#ff4fd8'},
  {name:'Museu', icon:'🏛️', color:'#ffd84d'},
  {name:'Jardim', icon:'🌷', color:'#2fd67a'},
  {name:'Torre RGB', icon:'🗼', color:'#b44dff'},
];
type Lot = {id:number; row:number; col:number; name:string; type:string; typeColor:string; price:number; baseOwner:string; icon:string};
function makeLots(): Lot[] {
  const arr: Lot[] = [];
  for(let r=0;r<12;r++) for(let c=0;c<12;c++){
    const t = LOT_TYPES[(r*3+c)%8];
    const id=r*12+c;
    arr.push({id,row:r+1,col:c+1,name:`Lote ${String(r+1).padStart(2,'0')}-${String(c+1).padStart(2,'0')}`,type:t.name,typeColor:t.color,price:140+((r*7+c*13)%18)*45,baseOwner: id%17===0 ? 'Seu' : id%3===0 ? 'Colmeia' : 'Disponível',icon:t.icon});
  }
  return arr;
}
const INITIAL_POSTS = [
  {id:'p1', author:'CryptoëCrypto', handle:'@crypy', color:'#39ff7a', text:'A Colmeia acordou com energia total! Hoje abrimos o Portal do Parque e a Torre RGB ficou linda ao pôr do sol digital.', likes:128, shares:24, reported:false, comments:[{who:'Nina', text:'Eu estava lá! Que visual!'}]},
  {id:'p2', author:'Esquadrão das Cores', handle:'@cores', color:'#ff4fd8', text:'Nova paleta da semana: verde neon + roxo + azul. Qual construção combina mais com essa paleta? Conta pra gente!', likes:96, shares:31, reported:false, comments:[]},
  {id:'p3', author:'CRYPY Academy', handle:'@academy', color:'#38b6ff', text:'Aula de hoje: como escolher um lote, planejar uma construção e cuidar da sua parte da Colmeia. Todo mundo pode começar devagar.', likes:214, shares:48, reported:false, comments:[{who:'Theo', text:'Aprendi muito! Obrigado.'}]},
  {id:'p4', author:'Artcat', handle:'@artcat', color:'#b44dff', text:'Meu novo shot em 8K ficou pronto! Galáxia, neon e um jardim flutuante. Depois me digam o que acharam.', likes:187, shares:52, reported:false, comments:[]},
];
const COMMUNITIES = [
  {name:'Colmeia', desc:'Comunidade principal do universo CRYPY', members:'12,4 mil', color:'#39ff7a', emoji:'🐝'},
  {name:'Esquadrão das Cores', desc:'Cores, paletas, neon e arte digital', members:'8,1 mil', color:'#ff4fd8', emoji:'🎨'},
  {name:'CRYPY Academy', desc:'Aprender, criar e construir juntos', members:'6,7 mil', color:'#38b6ff', emoji:'🎓'},
  {name:'Gamers', desc:'Arenas, partidas e desafios da Colmeia', members:'9,3 mil', color:'#ffd84d', emoji:'🎮'},
  {name:'Artcat', desc:'Arte, shots e mundos em 3D', members:'5,2 mil', color:'#b44dff', emoji:'🐱'},
];
const INITIAL_SHOTS = [
  {id:'s1', title:'Neon na Colmeia', type:'Vídeo', filter:'Neon', views:12400, likes:842, desc:'Um passeio rápido pelas luzes da praça central.', grad:'linear-gradient(135deg,#052e16,#39ff7a,#38b6ff)', emoji:'🌃'},
  {id:'s2', title:'Jardim Flutuante', type:'Fotos', filter:'Galáxia', views:9800, likes:721, desc:'Um jardim que flutua acima do parque, cheio de estrelas.', grad:'linear-gradient(135deg,#2b1055,#b44dff,#ff4fd8)', emoji:'🌸'},
  {id:'s3', title:'Torre RGB em 8K', type:'8K', filter:'RGB', views:18200, likes:1204, desc:'Cada andar da torre muda de cor no ritmo da música.', grad:'linear-gradient(135deg,#021024,#38b6ff,#39ff7a)', emoji:'🗼'},
  {id:'s4', title:'Portal em VR', type:'VR', filter:'Neon', views:15300, likes:986, desc:'Atravessando o portal com sensação de profundidade.', grad:'linear-gradient(135deg,#3b0066,#b44dff,#38b6ff)', emoji:'🌀'},
  {id:'s5', title:'Arena em 3D', type:'3D', filter:'Normal', views:7600, likes:512, desc:'A arena vista por todos os ângulos.', grad:'linear-gradient(135deg,#3a0a2e,#ff4fd8,#ffd84d)', emoji:'🏟️'},
  {id:'s6', title:'Cores da Fazenda', type:'Fotos', filter:'Cores', views:5400, likes:398, desc:'Plantação colorida no fim do dia.', grad:'linear-gradient(135deg,#123300,#a8e063,#ffd84d)', emoji:'🌾'},
  {id:'s7', title:'Museu em Preto e Branco', type:'Vídeo', filter:'Preto e Branco', views:8900, likes:643, desc:'Um olhar clássico para as obras da Colmeia.', grad:'linear-gradient(135deg,#111,#888,#fff)', emoji:'🏛️'},
  {id:'s8', title:'Pôr do sol 8K', type:'8K', filter:'Galáxia', views:21000, likes:1580, desc:'O céu da CRYPY LAND em sua hora mais bonita.', grad:'linear-gradient(135deg,#120033,#ff4fd8,#ffd84d)', emoji:'🌇'},
];
const EXAMPLE_SCRAPS = [
  {name:'Nina', text:'Bem-vindos à Colmeia! Que bom ver todo mundo criando junto. 🐝', at:'Hoje'},
  {name:'Theo', text:'Deixei um scrap no mural do parque. Alguém viu a Torre RGB de noite?', at:'Hoje'},
];
const EXAMPLE_TESTIMONIALS = [
  {name:'Lia', text:'O universo é colorido, leve e fácil de explorar. Adorei montar meu primeiro lote.'},
  {name:'Rafa', text:'A comunidade me ajudou a escolher minha primeira construção. Experiência muito acolhedora.'},
];

export default function App(){
  const [tab, setTab] = useState<Tab>('land');
  const [kutTab, setKutTab] = useState<KutTab>('feed');
  const [plugins, setPlugins] = useState<Record<string, boolean>>(()=>Object.fromEntries(PLUGINS.map(p=>[p.key, ['render','bloom','cloud','fps'].includes(p.key)])));
  const [preset, setPreset] = useState('PC Médio');
  const [fps, setFps] = useState(60);
  const [quality, setQuality] = useState(100);
  const [lots] = useState<Lot[]>(makeLots);
  const [selected, setSelected] = useState<Lot>(()=>makeLots()[42]);
  const [owned, setOwned] = useState<Record<number, boolean>>({});
  const [built, setBuilt] = useState<Record<number, string>>({});
  const [buildingChoice, setBuildingChoice] = useState('Casa');
  const [history, setHistory] = useState<{label:string; amount:number; at:string}[]>([]);
  const [landMsg, setLandMsg] = useState('');
  const [balance, setBalance] = useState(12500);
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [commentDraft, setCommentDraft] = useState<Record<string,string>>({});
  const [joined, setJoined] = useState<string[]>(['Colmeia']);
  const [scraps, setScraps] = useState<any[]>([]);
  const [scrapName, setScrapName] = useState('');
  const [scrapText, setScrapText] = useState('');
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [testiName, setTestiName] = useState('');
  const [testiText, setTestiText] = useState('');
  const [saving, setSaving] = useState('');
  const [saveMsg, setSaveMsg] = useState('');
  const [shots, setShots] = useState<any[]>(INITIAL_SHOTS);
  const [shotFilter, setShotFilter] = useState('Todos');
  const [showShotForm, setShowShotForm] = useState(false);
  const [shotTitle, setShotTitle] = useState('');
  const [shotDesc, setShotDesc] = useState('');
  const [shotFilterChoice, setShotFilterChoice] = useState('Neon');
  const [shotType, setShotType] = useState('Fotos');
  const [openShot, setOpenShot] = useState<any>(null);
  const [shotComment, setShotComment] = useState('');
  const [shotComments, setShotComments] = useState<Record<string, {who:string; text:string}[]>>({});
  const [shotLiked, setShotLiked] = useState<Record<string, boolean>>({});
  const [vrMode, setVrMode] = useState<'off'|'side'|'xr'>('off');
  const [vrMsg, setVrMsg] = useState('');
  const [rotate, setRotate] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0);

  // ===== ENXAME DE ABELHAS =====
  const [swarmOn, setSwarmOn] = useState(true);
  const [beeCount, setBeeCount] = useState(80);
  const [swarmSpeed, setSwarmSpeed] = useState(1);
  const [swarmMode, setSwarmMode] = useState<'calmo' | 'rapido' | 'furioso'>('calmo');
  const [pollen, setPollen] = useState(0);
  const [honey, setHoney] = useState(0);
  const [swarmRecordId, setSwarmRecordId] = useState<string | null>(null);
  const [swarmLoaded, setSwarmLoaded] = useState(false);
  const swarmCanvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: typeof window !== 'undefined' ? window.innerWidth / 2 : 400, y: 200, down: false });
  const queenRef = useRef({ x: typeof window !== 'undefined' ? window.innerWidth / 2 : 400, y: 200 });
  const beesRef = useRef<{ x: number; y: number; vx: number; vy: number; phase: number; size: number }[]>([]);
  const particlesRef = useRef<{ x: number; y: number; vx: number; vy: number; life: number; max: number; size: number }[]>([]);
  const flowersRef = useRef<{ x: number; y: number; phase: number; cool: number }[]>([]);
  const pollenRef = useRef(0);
  const honeyRef = useRef(0);
  const lastFlushedPollen = useRef(0);
  const lastFlushedHoney = useRef(0);
  const lastFlushAt = useRef(0);
  const swarmOnRef = useRef(true);
  const beeCountRef = useRef(80);
  const speedRef = useRef(1);
  const modeRef = useRef<'calmo' | 'rapido' | 'furioso'>('calmo');
  const explosionRef = useRef(0);
  const rainRemainingRef = useRef(0);
  const broadcastRef = useRef<BroadcastChannel | null>(null);
  const suppressSaveRef = useRef(false);

  useEffect(() => { swarmOnRef.current = swarmOn; }, [swarmOn]);
  useEffect(() => { beeCountRef.current = beeCount; }, [beeCount]);
  useEffect(() => { speedRef.current = swarmSpeed; }, [swarmSpeed]);
  useEffect(() => { modeRef.current = swarmMode; }, [swarmMode]);

  function sendSwarmBroadcast(patch: Partial<{ quantidade: number; modo: string; velocidade: number; ligado: boolean }>) {
    const value = { quantidade: patch.quantidade ?? beeCountRef.current, modo: patch.modo ?? modeRef.current, velocidade: patch.velocidade ?? speedRef.current, ligado: patch.ligado ?? swarmOnRef.current, polen: pollenRef.current, mel: honeyRef.current };
    try { broadcastRef.current?.postMessage({ type: 'swarm', value }); } catch { /* sem sincronização entre abas neste navegador */ }
  }
  function pollenRain() { rainRemainingRef.current += 140; }
  function harvestHoney() {
    if (honeyRef.current <= 0) { setSaveMsg('Ainda não há MEL para colher. Passe o enxame perto das flores do canvas para juntar pólen.'); return; }
    const amount = honeyRef.current; honeyRef.current = 0; setHoney(0); lastFlushedHoney.current = 0;
    setSaveMsg(`Você colheu ${amount} MEL da Colmeia! 🍯`);
  }

  useEffect(() => {
    let alive = true;
    try {
      const ch = new BroadcastChannel('CRYPY_HIVE');
      broadcastRef.current = ch;
      ch.onmessage = (ev: MessageEvent) => {
        const v = ev.data?.value;
        if (ev.data?.type !== 'swarm' || !v) return;
        suppressSaveRef.current = true;
        if (typeof v.quantidade === 'number') setBeeCount(Math.min(300, Math.max(10, Math.round(v.quantidade))));
        if (['calmo', 'rapido', 'furioso'].includes(v.modo)) setSwarmMode(v.modo);
        if (typeof v.velocidade === 'number') setSwarmSpeed(v.velocidade);
        if (typeof v.ligado === 'boolean') setSwarmOn(v.ligado);
        if (typeof v.polen === 'number') { pollenRef.current = v.polen; setPollen(v.polen); lastFlushedPollen.current = v.polen; }
        if (typeof v.mel === 'number') { honeyRef.current = v.mel; setHoney(v.mel); lastFlushedHoney.current = v.mel; }
        window.setTimeout(() => { suppressSaveRef.current = false; }, 200);
      };
    } catch { /* BroadcastChannel indisponível */ }
    (async () => {
      try {
        const list: any = await api('records.list', { collection: 'crypy_enxame' });
        if (!alive) return;
        const rec = (list?.records || [])[0];
        if (rec?.value) {
          const v = rec.value;
          suppressSaveRef.current = true;
          if (typeof v.quantidade === 'number') setBeeCount(Math.min(300, Math.max(10, Math.round(v.quantidade))));
          if (['calmo', 'rapido', 'furioso'].includes(v.modo)) setSwarmMode(v.modo);
          if (typeof v.velocidade === 'number') setSwarmSpeed(v.velocidade);
          if (typeof v.ligado === 'boolean') setSwarmOn(v.ligado);
          if (typeof v.polen === 'number') { pollenRef.current = v.polen; setPollen(v.polen); lastFlushedPollen.current = v.polen; }
          if (typeof v.mel === 'number') { honeyRef.current = v.mel; setHoney(v.mel); lastFlushedHoney.current = v.mel; }
          setSwarmRecordId(rec.id);
          window.setTimeout(() => { suppressSaveRef.current = false; }, 200);
        }
      } catch { /* preview sem banco: usa padrões do enxame */ }
      if (alive) setSwarmLoaded(true);
    })();
    return () => { alive = false; try { broadcastRef.current?.close(); } catch { /* noop */ } };
  }, []);

  useEffect(() => {
    if (!swarmLoaded || suppressSaveRef.current) return;
    const t = window.setTimeout(async () => {
      const value = { quantidade: beeCount, modo: swarmMode, velocidade: swarmSpeed, polen: pollen, mel: honey, ligado: swarmOn, atualizado: new Date().toISOString() };
      try {
        if (swarmRecordId) await api('records.replace', { collection: 'crypy_enxame', id: swarmRecordId, value });
        else {
          const created: any = await api('records.create', { collection: 'crypy_enxame', value, idempotency_key: `enxame-${uid()}` });
          if (created?.id) setSwarmRecordId(created.id);
        }
      } catch { /* mantém o enxame na tela mesmo sem salvar */ }
    }, 900);
    return () => window.clearTimeout(t);
  }, [beeCount, swarmMode, swarmSpeed, swarmOn, pollen, honey, swarmLoaded, swarmRecordId]);

  // Loop do enxame no canvas fixo
  useEffect(() => {
    let raf = 0;
    const FLOWER_SPOTS = [[0.08, 0.82], [0.22, 0.16], [0.42, 0.88], [0.62, 0.14], [0.82, 0.84], [0.93, 0.32]];
    const initFlowers = () => {
      flowersRef.current = FLOWER_SPOTS.map(([fx, fy], i) => ({ x: fx * window.innerWidth, y: fy * window.innerHeight, phase: i * 1.1, cool: 0 }));
    };
    const resize = () => {
      const cv = swarmCanvasRef.current; if (!cv) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      cv.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      cv.style.width = `${window.innerWidth}px`;
      cv.style.height = `${window.innerHeight}px`;
      if (flowersRef.current.length === 0) initFlowers();
    };
    resize();
    window.addEventListener('resize', resize);
    const onMove = (e: MouseEvent) => { mouseRef.current.x = e.clientX; mouseRef.current.y = e.clientY; };
    const onDown = (e: MouseEvent) => { mouseRef.current.down = true; mouseRef.current.x = e.clientX; mouseRef.current.y = e.clientY; explosionRef.current = performance.now(); };
    const onUp = () => { mouseRef.current.down = false; };
    const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) { mouseRef.current.x = t.clientX; mouseRef.current.y = t.clientY; } };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchstart', onTouch, { passive: true });

    const drawBee = (ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number, flap: number, isQueen: boolean) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
      const s = isQueen ? 1.9 : size;
      // asas batendo
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.beginPath(); ctx.ellipse(-2 * s, -5 * s, 5.5 * s, (2.2 + flap * 1.6) * s, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-2 * s, 5 * s, 5.5 * s, (2.2 + flap * 1.6) * s, 0.6, 0, Math.PI * 2); ctx.fill();
      // corpo listrado
      ctx.fillStyle = '#ffd84d';
      ctx.beginPath(); ctx.ellipse(0, 0, 7 * s, 4.6 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111';
      ctx.fillRect(-1.5 * s, -4.6 * s, 2.4 * s, 9.2 * s);
      ctx.fillRect(2.5 * s, -4.6 * s, 2.2 * s, 9.2 * s);
      ctx.beginPath(); ctx.arc(7 * s, 0, 2.8 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(8 * s, -1.2 * s, 0.9 * s, 0, Math.PI * 2); ctx.fill();
      if (isQueen) {
        ctx.fillStyle = '#ffd84d'; ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-4 * s, -4.6 * s); ctx.lineTo(-4 * s, -8 * s); ctx.lineTo(-2 * s, -6 * s); ctx.lineTo(0, -8.6 * s); ctx.lineTo(2 * s, -6 * s); ctx.lineTo(4 * s, -8 * s); ctx.lineTo(4 * s, -4.6 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff4fd8';
        ctx.beginPath(); ctx.arc(0, -6.4 * s, 1 * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const cv = swarmCanvasRef.current; if (!cv) return;
      const ctx = cv.getContext('2d'); if (!ctx) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!swarmOnRef.current) return;
      const W = window.innerWidth, H = window.innerHeight;
      const queen = queenRef.current; const mouse = mouseRef.current;
      queen.x += (mouse.x - queen.x) * 0.09; queen.y += (mouse.y - queen.y) * 0.09;
      const modeFactor = modeRef.current === 'calmo' ? 0.7 : modeRef.current === 'rapido' ? 1.3 : 2.0;
      const maxSpeed = 2.3 * speedRef.current * modeFactor;
      const exploding = now - explosionRef.current < 550;
      const holding = mouse.down;

      // ajustar quantidade
      while (beesRef.current.length < beeCountRef.current) {
        beesRef.current.push({ x: queen.x + (Math.random() - 0.5) * 90, y: queen.y + (Math.random() - 0.5) * 90, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, phase: Math.random() * Math.PI * 2, size: 0.8 + Math.random() * 0.45 });
      }
      if (beesRef.current.length > beeCountRef.current) beesRef.current.length = beeCountRef.current;

      // rastro de pólen da rainha
      if (Math.random() < 0.7) particlesRef.current.push({ x: queen.x + (Math.random() - 0.5) * 10, y: queen.y + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 0.5, vy: 0.4 + Math.random() * 0.5, life: 42, max: 42, size: 1.2 + Math.random() * 2.2 });
      // chuva de pólen
      if (rainRemainingRef.current > 0) {
        for (let i = 0; i < 3; i++) { particlesRef.current.push({ x: Math.random() * W, y: -8, vx: (Math.random() - 0.5) * 0.6, vy: 1.2 + Math.random() * 1.6, life: 120, max: 120, size: 1.4 + Math.random() * 2.4 }); }
        rainRemainingRef.current -= 3;
      }
      if (particlesRef.current.length > 500) particlesRef.current.splice(0, particlesRef.current.length - 500);

      // flores + pólen
      flowersRef.current.forEach((f) => {
        if (f.cool > 0) f.cool -= 1;
        const near = beesRef.current.some((b) => Math.hypot(b.x - f.x, b.y - f.y) < 62) || Math.hypot(queen.x - f.x, queen.y - f.y) < 62;
        if (near && f.cool <= 0) {
          f.cool = 80;
          for (let i = 0; i < 10; i++) particlesRef.current.push({ x: f.x, y: f.y - 8, vx: (Math.random() - 0.5) * 1.6, vy: -0.6 - Math.random() * 1.2, life: 55, max: 55, size: 1.4 + Math.random() * 2 });
          pollenRef.current += 1;
          if (pollenRef.current % 20 === 0) honeyRef.current += 1;
        }
      });

      // flocking
      const bees = beesRef.current;
      for (let i = 0; i < bees.length; i++) {
        const b = bees[i];
        let fx = 0, fy = 0, ax = 0, ay = 0, an = 0;
        for (let j = 0; j < bees.length; j++) {
          if (i === j) continue;
          const o = bees[j]; const dx = b.x - o.x, dy = b.y - o.y; const d2 = dx * dx + dy * dy;
          if (d2 < 484 && d2 > 0.01) { const d = Math.sqrt(d2); fx += (dx / d) * 0.22; fy += (dy / d) * 0.22; }
          if (d2 < 3025) { ax += o.vx; ay += o.vy; an += 1; }
        }
        if (an > 0) { fx += (ax / an - b.vx) * 0.045; fy += (ay / an - b.vy) * 0.045; }
        if (holding) {
          const ang = (i / Math.max(1, bees.length)) * Math.PI * 2 + now * 0.0007;
          const tx = queen.x + Math.cos(ang) * 78, ty = queen.y + Math.sin(ang) * 78;
          fx += (tx - b.x) * 0.018; fy += (ty - b.y) * 0.018;
        } else {
          const qx = queen.x - b.x, qy = queen.y - b.y; const qd = Math.hypot(qx, qy) || 1;
          if (qd > 100) { fx += (qx / qd) * 0.16; fy += (qy / qd) * 0.16; }
          else if (qd < 28) { fx -= (qx / qd) * 0.06; fy -= (qy / qd) * 0.06; }
          else { fx += (qx / qd) * 0.03; fy += (qy / qd) * 0.03; }
        }
        if (exploding) { const ex = b.x - queen.x, ey = b.y - queen.y; const ed = Math.hypot(ex, ey) || 1; fx += (ex / ed) * 1.6; fy += (ey / ed) * 1.6; }
        fx += Math.sin(now * 0.004 + b.phase) * 0.07;
        fy += Math.cos(now * 0.0035 + b.phase * 1.3) * 0.07;
        b.vx += fx; b.vy += fy;
        const sp = Math.hypot(b.vx, b.vy) || 1;
        const cap = exploding ? maxSpeed * 2.2 : maxSpeed;
        if (sp > cap) { b.vx = (b.vx / sp) * cap; b.vy = (b.vy / sp) * cap; }
        b.x += b.vx; b.y += b.vy;
        if (b.x < 6) { b.x = 6; b.vx = Math.abs(b.vx); } if (b.x > W - 6) { b.x = W - 6; b.vx = -Math.abs(b.vx); }
        if (b.y < 6) { b.y = 6; b.vy = Math.abs(b.vy); } if (b.y > H - 6) { b.y = H - 6; b.vy = -Math.abs(b.vy); }
      }

      // desenhar flores
      flowersRef.current.forEach((f) => {
        const sway = Math.sin(now * 0.0015 + f.phase) * 3;
        ctx.strokeStyle = '#2fd67a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(f.x, f.y + 16); ctx.quadraticCurveTo(f.x + sway, f.y, f.x + sway, f.y - 14); ctx.stroke();
        const petalColors = ['#ff4fd8', '#ffd84d', '#38b6ff', '#39ff7a', '#ff7a3c', '#b44dff'];
        const pc = petalColors[Math.floor(f.phase) % petalColors.length];
        ctx.fillStyle = pc;
        for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2 + f.phase; ctx.beginPath(); ctx.arc(f.x + sway + Math.cos(a) * 8, f.y - 16 + Math.sin(a) * 8, 6, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#ffd84d'; ctx.beginPath(); ctx.arc(f.x + sway, f.y - 16, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(f.x + sway - 2, f.y - 17, 0.8, 0, Math.PI * 2); ctx.arc(f.x + sway + 2, f.y - 17, 0.8, 0, Math.PI * 2); ctx.fill();
      });

      // desenhar pólen
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);
      particlesRef.current.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        ctx.fillStyle = '#ffd84d'; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;

      // desenhar abelhas e rainha
      bees.forEach((b) => { const flap = Math.abs(Math.sin(now * 0.045 + b.phase)); drawBee(ctx, b.x, b.y, Math.atan2(b.vy, b.vx), b.size, flap, false); });
      const qAngle = Math.atan2(mouse.y - queen.y, mouse.x - queen.x);
      drawBee(ctx, queen.x, queen.y, Number.isFinite(qAngle) ? qAngle : 0, 1, Math.abs(Math.sin(now * 0.05)), true);
      ctx.strokeStyle = 'rgba(255,216,77,0.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(queen.x, queen.y, 24 + Math.sin(now * 0.004) * 3, 0, Math.PI * 2); ctx.stroke();

      if (now - lastFlushAt.current > 400 && (pollenRef.current !== lastFlushedPollen.current || honeyRef.current !== lastFlushedHoney.current)) {
        lastFlushedPollen.current = pollenRef.current; lastFlushedHoney.current = honeyRef.current; lastFlushAt.current = now;
        setPollen(pollenRef.current); setHoney(honeyRef.current);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('mousemove', onMove); window.removeEventListener('mousedown', onDown); window.removeEventListener('mouseup', onUp); window.removeEventListener('touchmove', onTouch); window.removeEventListener('touchstart', onTouch); };
  }, []);

  const activeCount = PLUGINS.filter(p=>plugins[p.key]).length;
  const selectedOwner = owned[selected.id] ? 'Seu' : selected.baseOwner;
  const selectedBuilding = built[selected.id];

  useEffect(()=>{
    let frames=0; let last=performance.now(); let raf=0;
    const loop=(t:number)=>{ frames++; if(t-last>=500){ setFps(Math.round(frames*1000/(t-last))); frames=0; last=t; } raf=requestAnimationFrame(loop); };
    raf=requestAnimationFrame(loop); return ()=>cancelAnimationFrame(raf);
  },[]);
  useEffect(()=>{ setQuality(plugins.fps ? 100 : plugins.res8k ? 92 : 78); },[plugins]);

  // Canvas preview
  useEffect(()=>{
    let raf=0;
    const draw=()=>{
      const cv=canvasRef.current; if(!cv){ raf=requestAnimationFrame(draw); return; }
      const ctx=cv.getContext('2d'); if(!ctx) return;
      const W=cv.width, H=cv.height; ctx.clearRect(0,0,W,H);
      const bg=ctx.createLinearGradient(0,0,0,H); bg.addColorStop(0,'#070a1c'); bg.addColorStop(1,'#0c1230'); ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
      if(rotate) angleRef.current+=0.008;
      const a=angleRef.current; const cx=W/2, cy=H/2+12;
      ctx.save(); ctx.translate(cx,cy); ctx.rotate(a*0.35); ctx.scale(1,0.52);
      // grid
      for(let i=-5;i<=5;i++){ ctx.strokeStyle= plugins.bloom ? 'rgba(57,255,122,.45)' : 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(i*28,-150); ctx.lineTo(i*28,150); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-150,i*28); ctx.lineTo(150,i*28); ctx.stroke(); }
      // buildings
      Object.entries(built).forEach(([id, name])=>{ const n=Number(id); const x=((n%12)-5.5)*24; const y=(Math.floor(n/12)-5.5)*24; const b=BUILDINGS.find(x=>x.name===name); ctx.fillStyle=b?.color||'#fff'; ctx.beginPath(); ctx.arc(x,y,13,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('⬢',x,y+5); });
      ctx.restore();
      ctx.fillStyle='#fff'; ctx.font='700 12px Rajdhani'; ctx.fillText('PREVIEW 3D • GIRE COM O BOTÃO',14,20);
      ctx.fillStyle='#39ff7a'; ctx.fillText(`${Object.keys(built).length} construções visíveis`,14,H-14);
      raf=requestAnimationFrame(draw);
    };
    raf=requestAnimationFrame(draw); return ()=>cancelAnimationFrame(raf);
  },[built, rotate, plugins.bloom]);

  async function reloadAll(){
    try{
      const [s,t,sh,l,c] = await Promise.all([
        api('records.list',{collection:'crypy_scraps'}),
        api('records.list',{collection:'crypy_testimonials'}),
        api('records.list',{collection:'crypy_shots'}),
        api('records.list',{collection:'crypy_land'}),
        api('records.list',{collection:'crypy_communities'}),
      ]);
      setScraps((s?.records||[]).map((r:any)=>r.value));
      setTestimonials((t?.records||[]).map((r:any)=>r.value));
      const savedShots=(sh?.records||[]).map((r:any)=>r.value);
      if(savedShots.length) setShots([...savedShots, ...INITIAL_SHOTS]);
      const landRecs=(l?.records||[]).map((r:any)=>r.value);
      const o:Record<number,boolean>={}; const b:Record<number,string>={}; const h:any[]=[]; let spent=0;
      landRecs.forEach((v:any)=>{ if(v.kind==='buy'){ o[v.lotId]=true; spent+=v.price||0; h.push({label:`Compra — ${v.lotName}`, amount:-(v.price||0), at:v.at||'Registrado'}); } if(v.kind==='build'){ b[v.lotId]=v.building; } });
      if(landRecs.length){ setOwned(o); setBuilt(b); setHistory(h); setBalance(12500-spent); }
      setJoined(['Colmeia', ...(c?.records||[]).map((r:any)=>r.value.name).filter((n:string)=>n!=='Colmeia')]);
    }catch{ /* preview sem banco: mantém exemplos locais */ }
  }
  useEffect(()=>{ reloadAll(); },[]);

  function togglePlugin(key:string){ setPlugins(p=>({...p,[key]:!p[key]})); setPreset('Personalizado'); }
  function applyPreset(name:string){ setPreset(name); const keys=PRESETS[name]||[]; setPlugins(Object.fromEntries(PLUGINS.map(p=>[p.key, keys.includes(p.key)]))); }

  async function buyLot(){
    if(selectedOwner==='Colmeia'){ setLandMsg('Este lote pertence à Colmeia e não está à venda. Escolha um lote Disponível.'); return; }
    if(selectedOwner==='Seu'){ setLandMsg('Este lote já é seu. Agora você pode construir nele.'); return; }
    if(balance < selected.price){ setLandMsg('Saldo demonstrativo insuficiente para este lote.'); return; }
    setSaving('land'); setLandMsg('');
    try{
      await api('records.create',{collection:'crypy_land', value:{kind:'buy', lotId:selected.id, lotName:selected.name, price:selected.price, at:new Date().toLocaleString('pt-BR')}, idempotency_key:`land-buy-${selected.id}-${uid()}`});
      setOwned(o=>({...o,[selected.id]:true})); setBalance(b=>b-selected.price); setHistory(h=>[{label:`Compra — ${selected.name}`, amount:-selected.price, at:new Date().toLocaleString('pt-BR')}, ...h]); setLandMsg(`Parabéns! ${selected.name} agora é seu. Escolha uma construção no painel CONSTRUIR.`);
    }catch(e:any){ setLandMsg(e.message||'Não foi possível salvar a compra.'); }
    setSaving('');
  }
  async function buildOnLot(){
    if(selectedOwner!=='Seu'){ setLandMsg('Para construir, primeiro compre um lote Disponível ou escolha um lote Seu.'); return; }
    setSaving('build');
    try{
      await api('records.create',{collection:'crypy_land', value:{kind:'build', lotId:selected.id, lotName:selected.name, building:buildingChoice, at:new Date().toLocaleString('pt-BR')}, idempotency_key:`land-build-${selected.id}-${buildingChoice}-${uid()}`});
      setBuilt(b=>({...b,[selected.id]:buildingChoice})); setLandMsg(`${buildingChoice} construída em ${selected.name}! Veja no preview 3D.`);
    }catch(e:any){ setLandMsg(e.message||'Não foi possível salvar a construção.'); }
    setSaving('');
  }
  function lotColor(lot:Lot){ if(owned[lot.id]) return '#39ff7a'; if(lot.baseOwner==='Colmeia') return '#b44dff'; return lot.typeColor; }
  function lotOwnerLabel(lot:Lot){ return owned[lot.id] ? 'Seu' : lot.baseOwner; }

  function likePost(id:string){ setLiked(s=>({...s,[id]:!s[id]})); setPosts(ps=>ps.map(p=>p.id===id?{...p, likes:p.likes+(liked[id]?-1:1)}:p)); }
  function addComment(id:string){ const txt=(commentDraft[id]||'').trim(); if(!txt) return; setPosts(ps=>ps.map(p=>p.id===id?{...p, comments:[...p.comments,{who:'Você', text:txt}]}:p)); setCommentDraft(d=>({...d,[id]:''})); }
  function reportPost(id:string){ setPosts(ps=>ps.map(p=>p.id===id?{...p, reported:true}:p)); }

  async function saveScrap(){
    if(!scrapName.trim()||!scrapText.trim()){ setSaveMsg('Escreva seu nome e o scrap antes de enviar.'); return; }
    const value={name:scrapName.trim(), text:scrapText.trim(), at:new Date().toLocaleString('pt-BR')};
    setSaving('scrap'); try{ await api('records.create',{collection:'crypy_scraps', value, idempotency_key:`scrap-${uid()}`}); setScraps(s=>[value,...s]); setScrapName(''); setScrapText(''); setSaveMsg('Scrap salvo no mural da Colmeia!'); }catch(e:any){ setSaveMsg(e.message||'Não foi possível salvar o scrap.'); } setSaving('');
  }
  async function saveTestimonial(){
    if(!testiName.trim()||!testiText.trim()){ setSaveMsg('Escreva seu nome e o depoimento.'); return; }
    const value={name:testiName.trim(), text:testiText.trim(), at:new Date().toLocaleString('pt-BR')};
    setSaving('testi'); try{ await api('records.create',{collection:'crypy_testimonials', value, idempotency_key:`testi-${uid()}`}); setTestimonials(s=>[value,...s]); setTestiName(''); setTestiText(''); setSaveMsg('Depoimento salvo. Obrigado por compartilhar!'); }catch(e:any){ setSaveMsg(e.message||'Não foi possível salvar o depoimento.'); } setSaving('');
  }
  async function toggleCommunity(name:string){
    const isIn=joined.includes(name);
    if(isIn && name==='Colmeia') return;
    setSaving('community');
    try{
      if(isIn){ const list:any=await api('records.list',{collection:'crypy_communities'}); const rec=(list?.records||[]).find((r:any)=>r.value.name===name); if(rec) await api('records.delete',{collection:'crypy_communities', id:rec.id}); setJoined(j=>j.filter(n=>n!==name)); }
      else { await api('records.create',{collection:'crypy_communities', value:{name, at:new Date().toISOString()}, idempotency_key:`comm-${name}-${uid()}`}); setJoined(j=>[...j,name]); }
      setSaveMsg(isIn?`Você saiu de ${name}.`:`Você entrou em ${name}!`);
    }catch(e:any){ setSaveMsg(e.message||'Não foi possível atualizar a comunidade.'); }
    setSaving('');
  }
  async function createShot(){
    if(!shotTitle.trim()){ setSaveMsg('Dê um título para o seu shot.'); return; }
    const value={id:`shot-${uid()}`, title:shotTitle.trim(), type:shotType, filter:shotFilterChoice, views:1, likes:0, desc:shotDesc.trim()||'Um novo shot criado na Colmeia.', grad:'linear-gradient(135deg,#0b3b2e,#39ff7a,#b44dff)', emoji:'✨'};
    setSaving('shot'); try{ await api('records.create',{collection:'crypy_shots', value, idempotency_key:value.id}); setShots(s=>[value,...s]); setShotTitle(''); setShotDesc(''); setShowShotForm(false); setSaveMsg('Shot criado e salvo no grid!'); }catch(e:any){ setSaveMsg(e.message||'Não foi possível salvar o shot.'); } setSaving('');
  }
  async function tryXR(){
    setVrMsg('Verificando suporte a WebXR neste dispositivo…');
    const nav:any=navigator; if(!nav.xr){ setVrMsg('WebXR não disponível neste navegador/dispositivo. VR de verdade precisa de óculos compatível com WebXR.'); return; }
    try{ const supported=await nav.xr.isSessionSupported('immersive-vr'); if(!supported){ setVrMsg('Este dispositivo não oferece sessão VR imersiva. Use o modo 3D lado a lado abaixo.'); return; } setVrMode('xr'); setVrMsg('Sessão VR pronta para iniciar em um dispositivo compatível.'); }catch{ setVrMsg('Não foi possível iniciar a sessão WebXR. Use o modo 3D lado a lado.'); }
  }
  const filteredShots = useMemo(()=> shotFilter==='Todos' ? shots : shotFilter==='Cores' ? shots.filter(s=>['Cores','RGB','Neon','Galáxia'].includes(s.filter)) : shots.filter(s=>s.type===shotFilter || s.filter===shotFilter), [shots, shotFilter]);
  const filteredByType = (type:string)=> shots.filter(s=>s.type===type).length;

  return (
    <div data-safe-area-inset-root style={{boxSizing:'border-box', paddingTop:'var(--safe-area-inset-top)', minHeight:'100vh', background:'var(--bg)'}} className="overflow-x-clip">
      <canvas id="enxame-canvas" ref={swarmCanvasRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 9999 }} />
      {/* TOPO */}
      <header data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-30 border-b border-[#242b4d] bg-[#05060d]/95 backdrop-blur">
        <div className="mx-auto max-w-[1280px] px-3 sm:px-5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl grid place-items-center bg-[#39ff7a] text-black font-display font-black text-xl pulse shrink-0"><Hexagon size={28}/></div>
              <div className="min-w-0">
                <h1 className="font-display font-black leading-[1.05] text-[clamp(17px,4.6vw,30px)] tracking-wide text-white" style={{overflowWrap:'anywhere'}}>CRYPY<span className="neon">-GAME-ENGINE</span></h1>
                <p className="text-[11px] sm:text-xs font-bold tracking-[0.12em] text-[#aab3d6] leading-snug" style={{overflowWrap:'anywhere'}}>O MOTOR QUE RODA CRYPY LAND • CRYPYKUT • CRYPYSHOT</p>
              </div>
            </div>
            <div className="text-right">
              <p><span className="chip inline-block" style={{borderColor:'#39ff7a',color:'#39ff7a',background:'#0d2a18'}}>ENGINE v1.0 • SEMPRE ATIVA</span></p>
              <p className="small mt-1">Modelo demonstrativo • Sem publicação pública</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {['WEB3.1','VR','3D','8K','COLMEIA'].map(b=><span key={b} className="chip" style={{borderColor:'#39ff7a',color:'#39ff7a'}}>{b}</span>)}
            <span className="chip">🐝 Colmeia ativa</span>
          </div>
          {/* Abas */}
          <nav className="grid grid-cols-3 gap-1.5 sm:gap-2 mt-3" aria-label="Produtos CRYPY">
            <button className={`tab-btn ${tab==='land'?'active':''}`} onClick={()=>setTab('land')}><MapIcon className="inline mr-1 align-[-2px]" size={14}/> CRYPY LAND</button>
            <button className={`tab-btn ${tab==='kut'?'active':''}`} onClick={()=>setTab('kut')}><Users className="inline mr-1 align-[-2px]" size={14}/> CRYPYKUT</button>
            <button className={`tab-btn ${tab==='shot'?'active':''}`} onClick={()=>setTab('shot')}><Camera className="inline mr-1 align-[-2px]" size={14}/> CRYPYSHOT</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-3 sm:px-5 pb-10">
        {/* FAIXA PLUGINS */}
        <section className="card mt-4 p-4 sm:p-5" aria-label="Plugins de gráficos">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl flex items-center gap-2"><Cpu className="text-[#39ff7a]"/> PLUGINS DE GRÁFICOS <span className="text-[#38b6ff]">• LIGADOS AO MODELO</span></h2>
              <p className="small mt-1 max-w-[720px]">Cada toggle muda o visual e o comportamento do modelo nesta página. Aviso honesto: VR de verdade precisa de óculos compatível com WebXR e 8K real depende da tela e da placa do dispositivo.</p>
            </div>
            <div className="flex gap-2">
              <div className="card px-4 py-2 text-center"><div className="font-display text-2xl font-black text-[#39ff7a]">{fps} <span className="text-sm">FPS</span></div><div className="small">Medido de verdade</div></div>
              <div className="card px-4 py-2 text-center"><div className="font-display text-2xl font-black text-[#b44dff]">{activeCount}<span className="text-sm text-white">/20</span></div><div className="small">Plugins ligados</div></div>
              <div className="card px-4 py-2 text-center hidden sm:block"><div className="font-display text-2xl font-black text-[#38b6ff]">{quality}%</div><div className="small">Qualidade visual</div></div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="small font-bold pt-2">PRESETS:</span>
            {Object.keys(PRESETS).map(n=><button key={n} onClick={()=>applyPreset(n)} className={`btn ${preset===n?'btn-primary':''}`}>{n}</button>)}
            <button className="btn btn-ghost" onClick={()=>{setPlugins(Object.fromEntries(PLUGINS.map(p=>[p.key,false]))); setPreset('Personalizado');}}>Desligar tudo</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mt-4">
            {PLUGINS.map(p=>(
              <div key={p.key} className="flex items-center justify-between gap-2 rounded-xl border border-[#242b4d] bg-[#0a0d1c] px-3 py-2">
                <div className="min-w-0"><p className="font-bold leading-tight" style={{overflowWrap:'anywhere'}}>{p.name}</p><p className="small leading-tight">{p.desc}</p></div>
                <button aria-label={`${plugins[p.key]?'Desligar':'Ligar'} ${p.name}`} onClick={()=>togglePlugin(p.key)} className={`toggle ${plugins[p.key]?'on':''}`} style={{boxShadow: plugins[p.key]?`0 0 12px ${p.color}`:'none'}} />
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {plugins.bloom && <span className="chip text-[#ff4fd8] border-[#ff4fd8]">✦ Bloom Neon ativo</span>}
            {plugins.res8k && <span className="chip text-[#39ff7a]">⬢ Resolução 8K ativa (visual)</span>}
            {plugins.webxr && <span className="chip text-[#b44dff]">🥽 WebXR ativo</span>}
            {plugins.stereo && <span className="chip text-[#38b6ff]">👓 Stereo 3D ativo</span>}
            {!plugins.render && <span className="chip text-[#ffd84d]">⚠ Render Core desligado — preview em modo leve</span>}
          </div>

          {/* ENXAME DE ABELHAS */}
          <div className="mt-5 rounded-2xl border border-[#ffd84d] bg-[#171204] p-4" aria-label="Controles do enxame de abelhas">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#ffd84d]">🐝 ENXAME DE ABELHAS <span className="text-white text-sm font-bold">• O CURSOR É A ABELHA-RAINHA</span></h3>
                <p className="small mt-1 max-w-[720px]">Mova o mouse e o enxame segue a rainha. Clique para o enxame explodir e voltar. Segure o mouse para o enxame formar um círculo ao redor da rainha. Passe perto das 6 flores do canvas para soltar pólen.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="card px-3 py-2 text-center"><div className="font-display font-black text-[#ffd84d]">ABELHAS: {beeCount}</div><div className="small">no enxame</div></div>
                <div className="card px-3 py-2 text-center"><div className="font-display font-black text-[#ffd84d]">PÓLEN: {pollen}</div><div className="small">coletado</div></div>
                <div className="card px-3 py-2 text-center"><div className="font-display font-black text-[#ffd84d]">MEL: {honey}</div><div className="small">a cada 20 pólen +1</div></div>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 mt-4">
              <label className="font-bold">Quantidade de abelhas — {beeCount}<input type="range" min={10} max={300} step={1} value={beeCount} onChange={(e) => { const v = Number(e.target.value); setBeeCount(v); sendSwarmBroadcast({ quantidade: v }); }} aria-label="Quantidade de abelhas" /></label>
              <label className="font-bold">Velocidade — {swarmSpeed.toFixed(1)}x<input type="range" min={0.5} max={2.5} step={0.1} value={swarmSpeed} onChange={(e) => { const v = Number(e.target.value); setSwarmSpeed(v); sendSwarmBroadcast({ velocidade: v }); }} aria-label="Velocidade do enxame" /></label>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <button className={`btn ${swarmOn ? 'btn-primary' : ''}`} onClick={() => { const next = !swarmOn; setSwarmOn(next); sendSwarmBroadcast({ ligado: next }); }}>🐝 Enxame {swarmOn ? 'ON' : 'OFF'}</button>
              <button className={`btn ${swarmMode === 'calmo' ? 'btn-primary' : ''}`} onClick={() => { setSwarmMode('calmo'); sendSwarmBroadcast({ modo: 'calmo' }); }}>Modo Calmo</button>
              <button className={`btn ${swarmMode === 'rapido' ? 'btn-blue' : ''}`} onClick={() => { setSwarmMode('rapido'); sendSwarmBroadcast({ modo: 'rapido' }); }}>Modo Rápido</button>
              <button className={`btn ${swarmMode === 'furioso' ? 'btn-purple' : ''}`} onClick={() => { setSwarmMode('furioso'); sendSwarmBroadcast({ modo: 'furioso' }); }}>Modo Furioso</button>
              <button className="btn" onClick={pollenRain}>✨ Chuva de Pólen</button>
              <button className="btn" style={{ background: '#ffd84d', color: '#231a00', borderColor: '#ffd84d' }} onClick={harvestHoney}>🍯 COLHER MEL</button>
            </div>
            <p className="small mt-3">Enxame interativo em canvas no navegador — abelhas desenhadas e animadas por código, não são abelhas reais na tela.</p>
          </div>
        </section>

        {saveMsg && <div className="mt-4 rounded-xl border border-[#39ff7a] bg-[#0a2a18] px-4 py-3 font-bold" role="status">{saveMsg} <button className="float-right" onClick={()=>setSaveMsg('')} aria-label="Fechar aviso"><X size={16}/></button></div>}

        {/* ABA LAND */}
        {tab==='land' && (
          <section className="mt-5">
            <div className="grid lg:grid-cols-[1.35fr_.85fr] gap-4 items-start">
              <div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div><p className="text-[#39ff7a] font-bold tracking-widest text-xs">MUNDO • TERRENOS</p><h2 className="font-display font-black text-[clamp(24px,5vw,38px)] leading-none">CRYPY LAND</h2><p className="small mt-1">12 × 12 lotes • Toque em um lote para explorar, comprar e construir.</p></div>
                  <div className="card px-4 py-3 text-right"><p className="small">SEU SALDO DEMONSTRATIVO</p><p className="font-display text-2xl font-black text-[#39ff7a]">{balance.toLocaleString('pt-BR')} <span className="text-sm">CRYPYCOIN</span></p><p className="small">Valores demonstrativos dentro do app</p></div>
                </div>
                <div className="card mt-3 p-3">
                  <div className="flex flex-wrap gap-2 mb-3">{LOT_TYPES.map(t=><span key={t.name} className="chip">{t.icon} {t.name}</span>)}<span className="chip" style={{color:'#b44dff'}}>🟣 Colmeia</span><span className="chip" style={{color:'#39ff7a'}}>🟢 Seu</span></div>
                  <div className="grid grid-cols-12 gap-[4px] sm:gap-1" role="grid" aria-label="Mapa de lotes 12 por 12">
                    {lots.map(lot=>(
                      <button key={lot.id} onClick={()=>setSelected(lot)} className={`lot ${selected.id===lot.id?'selected':''}`} style={{background: lotColor(lot), opacity: lotOwnerLabel(lot)==='Colmeia'?0.78:1}} title={`${lot.name} • ${lot.type} • ${lot.price} CRYPYCOIN • ${lotOwnerLabel(lot)}`} aria-label={`${lot.name}, ${lot.type}, ${lotOwnerLabel(lot)}`}>
                        <span>{lot.icon}</span>
                        {built[lot.id] && <span className="absolute -top-0 -right-0 text-[10px] bg-black/70 rounded-bl-md px-1">⬢</span>}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 mt-3 small"><span>🟣 Roxo = Colmeia</span><span>🟢 Verde forte = Seu lote</span><span>⬢ = Construção pronta</span><span>144 lotes</span></div>
                </div>
                <div className="card mt-3 overflow-hidden">
                  <div className="flex items-center justify-between px-3 pt-3"><h3 className="font-display font-bold">MINI PREVIEW 3D</h3><button className="btn" onClick={()=>setRotate(r=>!r)}>{rotate?'⏸ Pausar giro':'▶ Girar'}</button></div>
                  <canvas ref={canvasRef} width={760} height={300} className="w-full h-[240px] sm:h-[280px] block" aria-label="Preview 3D do terreno com construções" />
                  <p className="small px-3 pb-3">O terreno gira e mostra suas construções como pontos brilhantes. {plugins.ray?'Ray-Tracing Lite deixa o brilho mais intenso.':''}</p>
                </div>
              </div>

              <aside className="space-y-3 lg:sticky lg:top-[210px]">
                <div className="card p-4">
                  <p className="text-[#38b6ff] font-bold text-xs tracking-widest">LOTE SELECIONADO</p>
                  <div className="flex items-center gap-3 mt-2"><span className="text-4xl">{selected.icon}</span><div><h3 className="font-display font-extrabold text-xl leading-tight">{selected.name}</h3><p className="small">{selected.type} • Linha {selected.row} • Coluna {selected.col}</p></div></div>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <div className="rounded-xl bg-[#0a0d1c] border border-[#242b4d] p-3"><p className="small">PREÇO</p><p className="font-display font-bold text-[#ffd84d]">{selected.price} CRYPYCOIN</p></div>
                    <div className="rounded-xl bg-[#0a0d1c] border border-[#242b4d] p-3"><p className="small">DONO</p><p className="font-display font-bold" style={{color: selectedOwner==='Seu'?'#39ff7a':selectedOwner==='Colmeia'?'#b44dff':'#fff'}}>{selectedOwner}</p></div>
                  </div>
                  <p className="small mt-2">Status: <b className="text-white">{selectedOwner==='Disponível'?'Disponível para compra':selectedOwner==='Seu'?'Seu lote — pronto para construir':'Território da Colmeia'}</b>{selectedBuilding?` • Construção: ${selectedBuilding}`:''}</p>
                  {landMsg && <p className="mt-3 rounded-lg bg-[#12172e] border border-[#39ff7a] px-3 py-2 font-bold" role="status">{landMsg}</p>}
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <button className="btn btn-primary" disabled={saving==='land'} onClick={buyLot}>{saving==='land'?'Salvando…':'🛒 Comprar lote'}</button>
                    <button className="btn btn-blue" onClick={()=>document.getElementById('construir')?.scrollIntoView({behavior:'smooth'})}>🔍 Ver detalhes</button>
                  </div>
                </div>

                <div id="construir" className="card p-4">
                  <h3 className="font-display font-bold flex items-center gap-2"><Building2 size={19} className="text-[#ffd84d]"/> PAINEL CONSTRUIR</h3>
                  <p className="small mt-1">Escolha uma construção para {selected.name}. Ela aparece no lote e no preview 3D.</p>
                  <div className="grid grid-cols-3 gap-2 mt-3">{BUILDINGS.map(b=><button key={b.name} onClick={()=>setBuildingChoice(b.name)} className={`rounded-xl border p-2 text-center ${buildingChoice===b.name?'border-[#39ff7a] bg-[#0d2a18]':'border-[#242b4d]'}`}><span className="text-2xl block">{b.icon}</span><span className="text-xs font-bold">{b.name}</span></button>)}</div>
                  <button className="btn btn-purple w-full mt-3" disabled={saving==='build'} onClick={buildOnLot}>{saving==='build'?'Salvando…':`🏗 Construir ${buildingChoice}`}</button>
                  {selectedBuilding && <p className="small mt-2">✅ Neste lote já existe: <b className="text-white">{selectedBuilding}</b></p>}
                </div>

                <div className="card p-4">
                  <h3 className="font-display font-bold flex items-center gap-2"><Trophy size={18} className="text-[#ffd84d]"/> ECONOMIA • HISTÓRICO</h3>
                  {history.length===0 ? <p className="small mt-2">Nenhuma compra registrada ainda. Suas compras aparecem aqui e ficam salvas no banco do app.</p> : <ul className="mt-2 space-y-2">{history.map((h,i)=><li key={i} className="flex justify-between gap-2 border-b border-[#242b4d] pb-2"><span className="font-semibold">{h.label}<span className="small block">{h.at}</span></span><span className="font-bold text-[#ff7a7a]">{h.amount} CC</span></li>)}</ul>}
                  <div className="flex justify-between mt-3 font-bold"><span>Saldo atual</span><span className="text-[#39ff7a]">{balance.toLocaleString('pt-BR')} CRYPYCOIN</span></div>
                </div>
              </aside>
            </div>
          </section>
        )}

        {/* ABA KUT */}
        {tab==='kut' && (
          <section className="mt-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><p className="text-[#ff4fd8] font-bold tracking-widest text-xs">REDE SOCIAL DA COLMEIA</p><h2 className="font-display font-black text-[clamp(24px,5vw,38px)] leading-none">CRYPYKUT</h2><p className="small">Posts de exemplo do universo CRYPY. Nenhum post real de rede social.</p></div>
              <div className="card px-4 py-2 flex gap-4 text-center"><div><p className="font-display font-bold">12,4 mil</p><p className="small">Seguidores</p></div><div><p className="font-display font-bold">843</p><p className="small">Seguindo</p></div><div><p className="font-display font-bold">{posts.length}</p><p className="small">Posts</p></div></div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">{([['feed','Feed'],['perfil','Perfil'],['scraps','Scraps'],['comunidades','Comunidades'],['depoimentos','Depoimentos']] as [KutTab,string][]).map(([k,label])=><button key={k} onClick={()=>setKutTab(k)} className={`btn ${kutTab===k?'btn-primary':''}`}>{label}</button>)}</div>

            {kutTab==='feed' && (
              <div className="grid lg:grid-cols-[1.4fr_.7fr] gap-4 mt-4 items-start">
                <div className="space-y-3">
                  {posts.map(p=>(
                    <article key={p.id} className={`card p-4 ${p.reported?'opacity-75':''}`}>
                      <div className="flex items-start justify-between gap-2"><div className="flex gap-3"><div className="w-11 h-11 rounded-full grid place-items-center font-display font-black text-black shrink-0" style={{background:p.color}}>{p.author[0]}</div><div><p className="font-bold leading-tight">{p.author} <span className="small">{p.handle}</span></p><p className="small">Colmeia • agora</p></div></div><button className="btn !py-1 !px-2 text-xs" onClick={()=>reportPost(p.id)}><Flag size={13}/> {p.reported?'Denunciado':'DENUNCIAR'}</button></div>
                      <p className="mt-3 text-[17px] leading-snug" style={{overflowWrap:'anywhere'}}>{p.text}</p>
                      {p.reported && <p className="mt-2 chip !text-[#ffd84d]">🛡 Este post foi marcado como denunciado e será revisado pelo BABY Moderador.</p>}
                      <div className="flex flex-wrap gap-2 mt-3">
                        <button className={`btn ${liked[p.id]?'btn-primary':''}`} onClick={()=>likePost(p.id)}><Heart size={16} fill={liked[p.id]?'currentColor':'none'}/> Curtir • {p.likes}</button>
                        <button className="btn" onClick={()=>setPosts(ps=>ps.map(x=>x.id===p.id?{...x, shares:x.shares+1}:x))}><Share2 size={16}/> Compartilhar • {p.shares}</button>
                        <span className="btn btn-ghost cursor-default"><MessageCircle size={16}/> {p.comments.length} comentários</span>
                      </div>
                      <div className="mt-3 space-y-2">{p.comments.map((c,i)=><p key={i} className="rounded-lg bg-[#0a0d1c] px-3 py-2"><b>{c.who}:</b> <span style={{overflowWrap:'anywhere'}}>{c.text}</span></p>)}</div>
                      <div className="flex gap-2 mt-2"><input value={commentDraft[p.id]||''} onChange={e=>setCommentDraft(d=>({...d,[p.id]:e.target.value}))} placeholder="Escreva um comentário…" aria-label={`Comentar no post de ${p.author}`}/><button className="btn btn-blue !w-auto shrink-0" onClick={()=>addComment(p.id)}>Enviar</button></div>
                    </article>
                  ))}
                </div>
                <aside className="card p-4 lg:sticky lg:top-[210px]">
                  <h3 className="font-display font-bold flex items-center gap-2"><ShieldCheck className="text-[#39ff7a]"/> BABY MODERADOR</h3>
                  <p className="small mt-2 leading-relaxed">O BABY cuida da Colmeia com carinho e firmeza: ele revisa posts denunciados, protege conversas saudáveis e ajuda quem está começando. Denunciar não apaga ninguém na hora — marca o conteúdo para revisão.</p>
                  <div className="mt-3 rounded-xl bg-[#0d2a18] border border-[#39ff7a] p-3"><p className="font-bold">🤖 BABY diz:</p><p className="small">“Aqui todo mundo pode criar. Se algo incomodar, use DENUNCIAR. A Colmeia cuida.”</p></div>
                  <div className="grid grid-cols-2 gap-2 mt-3 text-center"><div className="rounded-lg bg-[#0a0d1c] p-2"><b>98%</b><p className="small">Conversas saudáveis</p></div><div className="rounded-lg bg-[#0a0d1c] p-2"><b>{posts.filter(p=>p.reported).length}</b><p className="small">Em revisão</p></div></div>
                </aside>
              </div>
            )}

            {kutTab==='perfil' && (
              <div className="card mt-4 p-5">
                <div className="h-28 rounded-2xl" style={{background:'linear-gradient(90deg,#39ff7a,#38b6ff,#b44dff,#ff4fd8)'}} />
                <div className="flex flex-wrap items-end gap-4 -mt-10 px-1"><div className="w-24 h-24 rounded-full border-4 border-[#0b0e1d] grid place-items-center font-display font-black text-4xl text-black floaty" style={{background:'linear-gradient(135deg,#39ff7a,#ffd84d)'}}>C</div><div className="pb-1"><h3 className="font-display font-black text-2xl">CryptoëCrypto</h3><p className="small">@crypy • Guardiã da Colmeia</p></div><div className="ml-auto flex gap-2 pb-1"><button className="btn btn-primary">Seguir</button><button className="btn">Editar perfil</button></div></div>
                <p className="mt-3 text-lg leading-snug">🐝 Construindo mundos coloridos, uma colmeia de cada vez. LAND • KUT • SHOT. Todo mundo é bem-vindo para criar.</p>
                <div className="flex gap-5 mt-3 font-bold"><span>12,4 mil <span className="small">seguidores</span></span><span>843 <span className="small">seguindo</span></span><span>{posts.length} <span className="small">posts</span></span></div>
                <div className="grid sm:grid-cols-2 gap-3 mt-4">{posts.slice(0,2).map(p=><div key={p.id} className="rounded-xl border border-[#242b4d] p-3"><p style={{overflowWrap:'anywhere'}}>{p.text}</p><p className="small mt-2">❤ {p.likes} • ↗ {p.shares}</p></div>)}</div>
              </div>
            )}

            {kutTab==='scraps' && (
              <div className="grid lg:grid-cols-[.8fr_1.2fr] gap-4 mt-4 items-start">
                <div className="card p-4"><h3 className="font-display font-bold">✍️ ESCREVER UM SCRAP</h3><p className="small mt-1">Seu scrap aparece no mural e fica salvo no banco do app.</p><label className="block mt-3 font-bold">Seu nome<input className="mt-1" value={scrapName} onChange={e=>setScrapName(e.target.value)} placeholder="Como quer assinar?"/></label><label className="block mt-3 font-bold">Scrap<textarea className="mt-1" rows={4} value={scrapText} onChange={e=>setScrapText(e.target.value)} placeholder="Deixe um recado para a Colmeia…"/></label><button className="btn btn-primary w-full mt-3" disabled={saving==='scrap'} onClick={saveScrap}>{saving==='scrap'?'Salvando…':'📌 Publicar scrap'}</button></div>
                <div className="space-y-3"><h3 className="font-display font-bold">📌 MURAL DE SCRAPS</h3>{[...scraps, ...EXAMPLE_SCRAPS].map((s,i)=><div key={i} className="card p-4" style={{transform:`rotate(${i%2?0.4:-0.4}deg)`}}><p className="font-bold">💌 {s.name} <span className="small">• {s.at||'Exemplo da Colmeia'}</span></p><p className="mt-1 text-lg leading-snug" style={{overflowWrap:'anywhere'}}>{s.text}</p></div>)}{scraps.length===0 && <p className="small">Os scraps acima são exemplos. O seu será salvo e aparecerá no topo do mural.</p>}</div>
              </div>
            )}

            {kutTab==='comunidades' && (
              <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {COMMUNITIES.map(c=>{ const isIn=joined.includes(c.name); return <article key={c.name} className="card p-4"><div className="flex justify-between"><span className="text-3xl">{c.emoji}</span><span className="chip">{c.members} membros</span></div><h3 className="font-display font-bold mt-2">{c.name}</h3><p className="small">{c.desc}</p><button className={`btn w-full mt-3 ${isIn?'':'btn-primary'}`} disabled={saving==='community'} onClick={()=>toggleCommunity(c.name)}>{isIn?'✓ Você está dentro • Sair':'➕ Entrar'}</button></article>})}
              </div>
            )}

            {kutTab==='depoimentos' && (
              <div className="grid lg:grid-cols-[.8fr_1.2fr] gap-4 mt-4 items-start">
                <div className="card p-4"><h3 className="font-display font-bold">💬 DEIXAR DEPOIMENTO</h3><p className="small">Conte como foi sua experiência na Colmeia.</p><label className="block mt-3 font-bold">Seu nome<input className="mt-1" value={testiName} onChange={e=>setTestiName(e.target.value)} placeholder="Seu nome"/></label><label className="block mt-3 font-bold">Depoimento<textarea className="mt-1" rows={4} value={testiText} onChange={e=>setTestiText(e.target.value)} placeholder="O que você mais gostou?"/></label><button className="btn btn-purple w-full mt-3" disabled={saving==='testi'} onClick={saveTestimonial}>{saving==='testi'?'Salvando…':'Enviar depoimento'}</button></div>
                <div className="space-y-3"><h3 className="font-display font-bold">⭐ DEPOIMENTOS DA COLMEIA</h3>{[...testimonials, ...EXAMPLE_TESTIMONIALS].map((t,i)=><blockquote key={i} className="card p-4"><p className="text-lg leading-snug" style={{overflowWrap:'anywhere'}}>“{t.text}”</p><footer className="small mt-2">— <b className="text-white">{t.name}</b> • {t.at||'Comunidade'}</footer></blockquote>)}</div>
              </div>
            )}
          </section>
        )}

        {/* ABA SHOT */}
        {tab==='shot' && (
          <section className="mt-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><p className="text-[#38b6ff] font-bold tracking-widest text-xs">FOTOS • VÍDEOS CURTOS • VR • 3D • 8K</p><h2 className="font-display font-black text-[clamp(24px,5vw,38px)] leading-none">CRYPYSHOT</h2><p className="small">Shots criados com cores e gradientes — sem fotos externas.</p></div>
              <button className="btn btn-primary !px-5 !py-3" onClick={()=>setShowShotForm(true)}><Plus size={18}/> CRIAR SHOT</button>
            </div>

            <div className="card mt-4 p-3">
              <div className="flex flex-wrap gap-2">{['Todos','Fotos','Vídeos','VR','3D','8K','Cores'].map(f=><button key={f} onClick={()=>setShotFilter(f)} className={`btn ${shotFilter===f?'btn-blue':''}`}>{f}</button>)}</div>
              <div className="flex flex-wrap gap-3 mt-3 small"><span>📸 Fotos: {filteredByType('Fotos')}</span><span>🎬 Vídeos: {filteredByType('Vídeo')}</span><span>🥽 VR: {filteredByType('VR')}</span><span>🧊 3D: {filteredByType('3D')}</span><span>⬢ 8K: {filteredByType('8K')}</span></div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
                {filteredShots.map(s=>(
                  <article key={s.id} className="overflow-hidden rounded-2xl border border-[#242b4d] bg-[#0a0d1c] cursor-pointer hover:-translate-y-1 transition" onClick={()=>{setOpenShot(s); setVrMode('off'); setVrMsg(''); setShots(prev=>prev.map(x=>x.id===s.id?{...x, views:x.views+1}:x));}}>
                    <div className="h-36 grid place-items-center relative" style={{background:s.grad}}><span className="text-5xl drop-shadow-lg">{s.emoji}</span><span className="absolute top-2 left-2 chip !bg-black/60">{s.type}</span><span className="absolute top-2 right-2 chip !bg-black/60">{s.filter}</span><span className="absolute bottom-2 right-2 chip !bg-black/60"><Play size={12}/> Ver</span></div>
                    <div className="p-3"><h3 className="font-bold leading-tight" style={{overflowWrap:'anywhere'}}>{s.title}</h3><p className="small mt-1 line-clamp-2">{s.desc}</p><div className="flex justify-between mt-2 text-sm font-bold"><span>👁 {s.views.toLocaleString('pt-BR')}</span><span className={shotLiked[s.id]?'text-[#ff4fd8]':''}>❤ {s.likes + (shotLiked[s.id]?1:0)}</span><span>💬 {(shotComments[s.id]?.length||0)}</span></div></div>
                  </article>
                ))}
              </div>
              {filteredShots.length===0 && <p className="small mt-3">Nenhum shot neste filtro ainda. Crie o primeiro!</p>}
            </div>

            {showShotForm && (
              <div className="card mt-4 p-4">
                <div className="flex justify-between items-center"><h3 className="font-display font-bold">🎬 EDITOR • CRIAR SHOT</h3><button className="btn" onClick={()=>setShowShotForm(false)}><X size={16}/></button></div>
                <div className="grid sm:grid-cols-2 gap-3 mt-3">
                  <label className="font-bold">Título<input value={shotTitle} onChange={e=>setShotTitle(e.target.value)} placeholder="Ex.: Neon no parque"/></label>
                  <label className="font-bold">Tipo<select value={shotType} onChange={e=>setShotType(e.target.value)}><option>Fotos</option><option>Vídeo</option><option>VR</option><option>3D</option><option>8K</option></select></label>
                  <label className="font-bold sm:col-span-2">Descrição<textarea rows={3} value={shotDesc} onChange={e=>setShotDesc(e.target.value)} placeholder="Conte o que aparece no seu shot…"/></label>
                  <div className="sm:col-span-2"><p className="font-bold mb-2">Filtro</p><div className="flex flex-wrap gap-2">{['Normal','Neon','RGB','Galáxia','Preto e Branco'].map(f=><button key={f} onClick={()=>setShotFilterChoice(f)} className={`btn ${shotFilterChoice===f?'btn-purple':''}`}>{f}</button>)}</div></div>
                </div>
                <div className="mt-3 rounded-2xl h-28 grid place-items-center text-5xl" style={{background: shotFilterChoice==='Neon'?'linear-gradient(90deg,#052e16,#39ff7a,#38b6ff)':shotFilterChoice==='RGB'?'linear-gradient(90deg,#ff4fd8,#38b6ff,#39ff7a)':shotFilterChoice==='Galáxia'?'linear-gradient(90deg,#2b1055,#b44dff,#ff4fd8)':shotFilterChoice==='Preto e Branco'?'linear-gradient(90deg,#111,#888,#eee)':'linear-gradient(90deg,#12172e,#242b4d)'}}>✨<span className="text-base font-bold ml-2 bg-black/50 px-3 py-1 rounded-full">Prévia: {shotFilterChoice}</span></div>
                <button className="btn btn-primary w-full mt-3" disabled={saving==='shot'} onClick={createShot}>{saving==='shot'?'Salvando…':'✨ Publicar shot no grid'}</button>
              </div>
            )}

            <div className="card mt-4 p-4">
              <h3 className="font-display font-bold flex items-center gap-2"><Eye className="text-[#b44dff]"/> MODO VR / 3D</h3>
              <p className="small mt-1">Experimente o shot em destaque. VR de verdade precisa de óculos compatível com WebXR.</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <button className="btn btn-purple" onClick={tryXR}>🥽 VER EM VR (WebXR)</button>
                <button className="btn btn-blue" onClick={()=>{setVrMode(vrMode==='side'?'off':'side'); setVrMsg(vrMode==='side'?'Modo 3D lado a lado desligado.':'Modo 3D lado a lado ativado — duas vistas do mesmo shot.');}}>👓 3D LADO A LADO {vrMode==='side'?'• LIGADO':'• DESLIGADO'}</button>
                <button className="btn" onClick={()=>{setVrMode('off'); setVrMsg('');}}>Sair do modo VR/3D</button>
              </div>
              {vrMsg && <p className="mt-2 font-bold text-[#ffd84d]" role="status">{vrMsg}</p>}
              {vrMode!=='off' && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[0,1].map(i=><div key={i} className="rounded-2xl h-40 grid place-items-center text-5xl relative overflow-hidden" style={{background:'linear-gradient(135deg,#2b1055,#b44dff,#38b6ff)'}}><span>🌀</span><span className="absolute bottom-2 text-xs font-bold bg-black/60 px-2 py-1 rounded-full">{vrMode==='side'?'Olho '+(i+1):'Vista VR'} • Portal</span></div>)}
                </div>
              )}
            </div>
          </section>
        )}

        {/* PLAYER */}
        {openShot && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3" role="dialog" aria-modal="true" aria-label={`Player de ${openShot.title}`}>
            <div className="min-h-full flex items-center justify-center"><div className="card w-full max-w-[760px] overflow-hidden">
              <div className="flex justify-between items-center p-3"><h3 className="font-display font-bold">{openShot.title}</h3><button className="btn" onClick={()=>setOpenShot(null)}><X/> Fechar</button></div>
              <div className={`h-64 sm:h-80 grid place-items-center text-7xl relative ${plugins.stereo?'':''}`} style={{background:openShot.grad}}><span>{openShot.emoji}</span>{vrMode==='side' && <span className="absolute inset-y-0 left-1/2 w-[2px] bg-white/70"/>}<span className="absolute bottom-3 chip !bg-black/60">{openShot.type} • {openShot.filter}</span></div>
              {vrMode==='side' && <p className="small px-4 pt-2">Modo 3D lado a lado ativo para este shot.</p>}
              <div className="p-4"><p className="text-lg leading-snug" style={{overflowWrap:'anywhere'}}>{openShot.desc}</p><p className="small mt-1">👁 {openShot.views.toLocaleString('pt-BR')} visualizações</p>
                <div className="flex gap-2 mt-3"><button className={`btn ${shotLiked[openShot.id]?'btn-primary':''}`} onClick={()=>setShotLiked(s=>({...s,[openShot.id]:!s[openShot.id]}))}>❤ Curtir • {openShot.likes + (shotLiked[openShot.id]?1:0)}</button><button className="btn" onClick={tryXR}>🥽 VER EM VR</button><button className="btn" onClick={()=>{setVrMode(vrMode==='side'?'off':'side');}}>👓 3D lado a lado</button></div>
                <div className="mt-4"><p className="font-bold">Comentários</p>{(shotComments[openShot.id]||[]).map((c,i)=><p key={i} className="mt-2 rounded-lg bg-[#0a0d1c] px-3 py-2"><b>{c.who}:</b> {c.text}</p>)}{(!shotComments[openShot.id]?.length) && <p className="small mt-1">Seja a primeira pessoa a comentar.</p>}<div className="flex gap-2 mt-2"><input value={shotComment} onChange={e=>setShotComment(e.target.value)} placeholder="Comente este shot…"/><button className="btn btn-blue !w-auto" onClick={()=>{ if(!shotComment.trim()) return; setShotComments(s=>({...s,[openShot.id]:[...(s[openShot.id]||[]),{who:'Você', text:shotComment.trim()}]})); setShotComment(''); }}>Enviar</button></div></div>
              </div>
            </div></div>
          </div>
        )}

        <section className="grid sm:grid-cols-3 gap-3 mt-6">
          <div className="card p-4"><Gamepad2 className="text-[#39ff7a]"/><h3 className="font-display font-bold mt-2">JOGAR E EXPLORAR</h3><p className="small">Compre lotes, construa e caminhe pela Colmeia no seu ritmo.</p></div>
          <div className="card p-4"><Palette className="text-[#ff4fd8]"/><h3 className="font-display font-bold mt-2">CRIAR E COMPARTILHAR</h3><p className="small">Scraps, shots, depoimentos e comunidades feitas por quem vive o universo.</p></div>
          <div className="card p-4"><Sparkles className="text-[#38b6ff]"/><h3 className="font-display font-bold mt-2">VER EM 3D / VR</h3><p className="small">Preview 3D, modo lado a lado e tentativa de sessão WebXR.</p></div>
        </section>
      </main>

      <footer className="border-t border-[#242b4d] mt-2">
        <div className="mx-auto max-w-[1280px] px-3 sm:px-5 py-5 flex flex-wrap justify-between gap-3">
          <p className="font-display font-bold" style={{overflowWrap:'anywhere'}}>CRYPY-GAME-ENGINE <span className="text-[#39ff7a]">·</span> <span className="small">Conteúdo demonstrativo.</span></p>
          <p className="small max-w-[680px]">Funcionalidades financeiras e publicação pública só serão anunciadas quando implementadas e testadas. Valores em CRYPYCOIN neste app são demonstrativos.</p>
        </div>
      </footer>
    </div>
  );
}
