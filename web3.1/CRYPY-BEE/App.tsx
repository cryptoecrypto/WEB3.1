import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Crown, Hexagon, MessageCircle, Save, Sparkles, X, Zap } from 'lucide-react';
import photo2 from 'container:///mnt/data/src/assets/ccbef8b33985bbcc-img-u7535626855270538446-2.jpg';
import photo4 from 'container:///mnt/data/src/assets/9b8a315848936946-img-u7535626855270538446-4.jpg';
import swarmPhoto from 'container:///mnt/data/src/assets/643644e863c05415-img-u7535598247552803521-2.jpg';
import photoBabyBeeGallery from 'container:///mnt/data/src/assets/8179bece7b199b9b-img-u7535598247552803521-3.jpg';
import photoLucy from 'container:///mnt/data/src/assets/48763b02ebca2794-img-u7535598247552803521-6.jpg';
import photoMel from 'container:///mnt/data/src/assets/1134cc5a27674894-img-u7535596311871701974-2.jpg';
import photoViva from 'container:///mnt/data/src/assets/90c7c7e346021970-img-u7535596311871701974-5.jpg';
import photoLua from 'container:///mnt/data/src/assets/326708511c17c588-img-u7535596311871701974-6.jpg';
import photoFlor from 'container:///mnt/data/src/assets/a128e1b7cee26c98-img-u7535596311871701974-1.jpg';
import photoFaisca from 'container:///mnt/data/src/assets/373f5dae625ef813-img-u7535596311871701974-8.jpg';
import photoEco from 'container:///mnt/data/src/assets/0d19fb948cfad858-img-u7535596311871701974-3.jpg';
import photoLia from 'container:///mnt/data/src/assets/6deb703da85d38dc-img-u7535596311871701974-7.jpg';
import photoBit from 'container:///mnt/data/src/assets/db678c5b694f0190-img-u7535596311871701974-4.jpg';
import photoPrisma from 'container:///mnt/data/src/assets/fae4dcaf57915842-img-u7535598247552803521-1.jpg';
import photoNova from 'container:///mnt/data/src/assets/e6187f3533896632-img-u7535598247552803521-5.jpg';
import photoAura from 'container:///mnt/data/src/assets/fca62fbae1edb884-img-u7535598247552803521-4.jpg';
import createdBees from 'container:///mnt/data/src/assets/44a99a0feb613d70-image_20261207_055759.webp';

type Bee = {
  id: number;
  name: string;
  colorName: string;
  specialty: string;
  color: string;
  soft: string;
  role: string;
  greeting: string;
  babyNote: string;
  leader?: boolean;
  codigo: string;
  funcao: string;
  temperamento: string;
  ritmo: string;
};

// Cores oficiais da Colmeia: amarelo ouro, preto, âmbar / mel, branco cera.
// BABY NÃO muda: foto, cor e card exatamente como estavam.
const BEES: Bee[] = [
  { id: 1, name: 'BABY - LÍDER', colorName: 'Dourada', specialty: 'Liderança', color: '#ffc61a', soft: 'rgba(255,198,26,.22)', role: 'Protetor e calmo, comanda tudo, coordena as outras 12 abelhas e centraliza o contexto da colmeia.', greeting: 'Eu sou a BABY, líder da colmeia. Com calma, eu comando tudo, coordeno as outras 12 abelhas e centralizo o contexto para ninguém se perder.', babyNote: 'BABY lembra: proteger, manter a calma e coordenar as outras 12. Nenhuma abelha fica para trás e o contexto fica centralizado.', leader: true, codigo: 'AB-01', funcao: 'Coordenação geral da colmeia', temperamento: 'Calmo e protetor', ritmo: 'Constante' },
  { id: 2, name: 'LUCY', colorName: 'Ouro claro', specialty: 'Defesa independente', color: '#f5c542', soft: 'rgba(245,197,66,.18)', role: 'Vigilante e séria, defesa independente: analisa o risco e fiscaliza tudo na colmeia.', greeting: 'Colmeia sob vigilância. Analiso cada risco e fiscalizo tudo, com seriedade e brilho dourado.', babyNote: 'BABY pede para LUCY reforçar a vigilância, analisar os riscos e fiscalizar cada acesso.', codigo: 'AB-02', funcao: 'Vigilância e defesa da colmeia', temperamento: 'Séria e vigilante', ritmo: 'Atento' },
  { id: 3, name: 'MEL', colorName: 'Dourada ouro cristal', specialty: 'Memória', color: '#ffcf2e', soft: 'rgba(255,207,46,.18)', role: 'Quietinha, lembra de tudo, guarda cada aprendizado e recupera a memória quando a colmeia precisa.', greeting: 'Sou a MEL. Lembro de tudo. Guardo cada aprendizado e recupero a memória quando você precisar.', babyNote: 'BABY pede para MEL guardar cada aprendizado e deixar a memória fácil de recuperar.', codigo: 'AB-03', funcao: 'Memória da colmeia', temperamento: 'Quietinha e atenta', ritmo: 'Constante' },
  { id: 4, name: 'VIVA', colorName: 'Laranja âmbar cristal', specialty: 'Coordenação', color: '#ff7a00', soft: 'rgba(255,122,0,.18)', role: 'Organizadora, liga uma abelha na outra e faz o planejamento chegar certinho.', greeting: 'Vamos alinhar o voo: eu ligo uma abelha na outra para o planejamento chegar certinho.', babyNote: 'BABY pede para VIVA organizar o planejamento e ligar cada abelha à próxima tarefa.', codigo: 'AB-04', funcao: 'Coordenação do voo', temperamento: 'Organizada', ritmo: 'Rítmico' },
  { id: 5, name: 'LUA', colorName: 'Azul escura cristal', specialty: 'Criação', color: '#2f6df6', soft: 'rgba(47,109,246,.20)', role: 'Criativa e sonhadora, inventa ideia nova toda hora.', greeting: 'Sou a LUA. Tenho uma ideia nova brilhando aqui. Vamos sonhar e transformar imaginação em algo para ver e tocar?', babyNote: 'BABY pede para LUA guardar cada ideia nova com um exemplo e um nome fácil de lembrar.', codigo: 'AB-05', funcao: 'Criação de ideias', temperamento: 'Sonhadora', ritmo: 'Criativo' },
  { id: 6, name: 'FLOR', colorName: 'Rosa com rosas cristal', specialty: 'Comunicação', color: '#ff7eb6', soft: 'rgba(255,126,182,.20)', role: 'Falante e carinhosa, adora conversar e traduz tudo em palavra fácil.', greeting: 'Oi! Sou a FLOR. Adoro conversar. Vou dizer isso com carinho e em palavra fácil, do jeito que todo mundo entende.', babyNote: 'BABY pede para FLOR escutar primeiro, resumir com carinho e só depois responder.', codigo: 'AB-06', funcao: 'Comunicação da colmeia', temperamento: 'Carinhosa e falante', ritmo: 'Leve' },
  { id: 7, name: 'FAÍSCA', colorName: 'Vermelha fogo cristal', specialty: 'Energia', color: '#ff2d20', soft: 'rgba(255,45,32,.20)', role: 'Agitada e elétrica, cuida da energia do enxame e da velocidade do voo.', greeting: 'Bora voar! Sou a FAÍSCA. Vou transformar essa energia em velocidade, com leveza e foco.', babyNote: 'BABY pede para FAÍSCA dividir a energia em blocos curtos e deixar pausas para a colmeia respirar.', codigo: 'AB-07', funcao: 'Energia do enxame', temperamento: 'Agitada e elétrica', ritmo: 'Rápido em blocos curtos' },
  { id: 8, name: 'ECO', colorName: 'Verde cristal', specialty: 'Pesquisa', color: '#22c55e', soft: 'rgba(34,197,94,.20)', role: 'Curiosa e perguntadora, pesquisa, compara e traz a resposta certa.', greeting: 'Sou a ECO. Já estou pesquisando. Vou perguntar, comparar as pistas e trazer a resposta certa.', babyNote: 'BABY pede para ECO registrar a fonte da pista e o que ainda falta verificar.', codigo: 'AB-08', funcao: 'Pesquisa', temperamento: 'Curiosa', ritmo: 'Investigativo' },
  { id: 9, name: 'LIA', colorName: 'Roxa cristal', specialty: 'Tradução', color: '#a855f7', soft: 'rgba(168,85,247,.20)', role: 'Calma e poliglota, traduz e explica sem complicar.', greeting: 'Sou a LIA. Posso dizer isso de outro jeito, sem complicar. Qual idioma, tom ou formato você prefere?', babyNote: 'BABY pede para LIA manter o sentido original e explicar a palavra que mudou de significado.', codigo: 'AB-09', funcao: 'Tradução', temperamento: 'Calma e poliglota', ritmo: 'Suave' },
  { id: 10, name: 'BIT', colorName: 'Azul prateada cristal', specialty: 'Código', color: '#7dd3fc', soft: 'rgba(125,211,252,.20)', role: 'Lógico, preciso e direto: código que nunca quebra.', greeting: 'Sou o BIT. Vamos olhar o código por partes: o que entra, o que sai e onde pode travar — direto e preciso.', babyNote: 'BABY pede para BIT testar um passo de cada vez e registrar o erro com calma.', codigo: 'AB-10', funcao: 'Código', temperamento: 'Lógico e preciso', ritmo: 'Direto' },
  { id: 11, name: 'PRISMA', colorName: 'Ouro', specialty: 'Gráficos', color: '#ffc61a', soft: 'rgba(255,198,26,.15)', role: 'Vaidosa e perfeccionista, cuida dos gráficos, das fotos e do visual.', greeting: 'Sou a PRISMA. Posso transformar isso em um visual perfeito. Que cor, forma e tamanho contam melhor essa história?', babyNote: 'BABY pede para PRISMA usar contraste forte e deixar cada gráfico fácil de ler.', codigo: 'AB-11', funcao: 'Gráficos e visual', temperamento: 'Perfeccionista', ritmo: 'Detalhado' },
  { id: 12, name: 'NOVA', colorName: 'Âmbar', specialty: 'Notícias', color: '#ffb703', soft: 'rgba(255,183,3,.16)', role: 'Apressada e antenada, traz a notícia do dia na hora.', greeting: 'Sou a NOVA. Resumo rápido, na hora: o que mudou, por que importa e o que a colmeia pode fazer agora.', babyNote: 'BABY pede para NOVA separar novidade de boato e avisar com data e contexto.', codigo: 'AB-12', funcao: 'Notícias', temperamento: 'Apressada e antenada', ritmo: 'Rápido' },
  { id: 13, name: 'AURA', colorName: 'Mel claro', specialty: 'Todas as especialidades', color: '#ffe08a', soft: 'rgba(255,224,138,.12)', role: 'Sábia e misteriosa, junta todas as especialidades e resolve.', greeting: 'Sou a AURA, todas as cores juntas. Com sabedoria, junto todas as especialidades e resolvo com você.', babyNote: 'BABY pede para AURA conectar as especialidades e transformar a colmeia inteira em um time só.', codigo: 'AB-13', funcao: 'Integração das especialidades', temperamento: 'Sábia', ritmo: 'Equilibrado' },
];

// Novas abelhas minúsculas, soltas, independentes, inteligentes, de cristal.
// BABY não muda: foto, cor e card exatamente como estavam.
const BEE_LEVEL = 'LVL 0 → ∞';

type Learning = { id: string; beeId: number; text: string; source: string; createdAt: string };
type ApiResult = { data?: any; error?: string };

async function callApi(action: string, args: Record<string, unknown>) {
  const res = await fetch('actions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action, args }) });
  const json = (await res.json().catch(() => ({}))) as ApiResult;
  if (!res.ok || json.error) throw new Error(json.error || 'A conexão com os registros falhou.');
  return json.data;
}

// Comportamento próprio de cada abelha — só o voo muda, nada de foto, nome ou cor.
const BEHAVIOR_BY_BEE: Record<number, string> = {
  1: 'BABY voa no centro, observa a colmeia inteira e coordena: quando uma abelha precisa, ela se aproxima com calma.',
  2: 'LUCY vigia de longe, circula devagar nas bordas e se afasta quando alguém chega perto.',
  3: 'MEL procura mel: voa baixo, devagar, para em cada cantinho e fareja antes de seguir.',
  4: 'VIVA procura energia: faz voltas rápidas e rítmicas, ligando um lado ao outro da tela.',
  5: 'LUA voa à noite: prefere a parte de cima da tela, flutua devagar e brilha com calma.',
  6: 'FLOR procura flores: desce devagar, para perto de cada canto e se aproxima de quem chega.',
  7: 'FAÍSCA defende: dispara em rajadas curtas, faz curvas rápidas e se afasta num salto.',
  8: 'ECO ecoa: vai e volta no mesmo caminho, repete o trajeto e escuta antes de mudar de direção.',
  9: 'LIA ilumina: flutua suave no meio da tela e se aproxima para clarear o caminho.',
  10: 'BIT calcula: voa em linhas retas, para, recalcula e só então escolhe a próxima direção.',
  11: 'PRISMA refrata: muda de direção em ângulos precisos, como a luz atravessando um cristal.',
  12: 'NOVA busca notícias: cruza a tela depressa, de um lado ao outro, sem ficar parada.',
  13: 'AURA apoia: fica perto do centro, voa equilibrada e se aproxima de quem precisa de ajuda.',
};
// Quem se aproxima do dedo e quem foge — decisão individual, abelha por abelha.
const APPROACHES_FINGER: Record<number, boolean> = { 1: true, 2: false, 3: true, 4: false, 5: false, 6: true, 7: false, 8: false, 9: true, 10: false, 11: false, 12: false, 13: true };
// Velocidade própria (px/s) e altura preferida na tela (0 = topo, 1 = base).
const SPEED_BY_BEE: Record<number, number> = { 1: 16, 2: 22, 3: 14, 4: 28, 5: 12, 6: 18, 7: 34, 8: 20, 9: 15, 10: 24, 11: 17, 12: 32, 13: 16 };
const HEIGHT_BY_BEE: Record<number, number> = { 1: 0.5, 2: 0.3, 3: 0.58, 4: 0.45, 5: 0.22, 6: 0.72, 7: 0.4, 8: 0.6, 9: 0.5, 10: 0.5, 11: 0.35, 12: 0.3, 13: 0.5 };

// Novo estilo para todas, exceto BABY: foto individual de cristal, colorida, bem pequena.
// BABY mantém a foto que já estava. NOVA e AURA também ganham foto individual nova.
const PHOTO_BY_BEE: Record<number, string> = { 2: photoLucy, 3: photoMel, 4: photoViva, 5: photoLua, 6: photoFlor, 7: photoFaisca, 8: photoEco, 9: photoLia, 10: photoBit, 11: photoPrisma, 12: photoNova, 13: photoAura };

// Recorte de cada abelhinha de cristal criada, na ordem em que elas aparecem
// enfileiradas na foto: [início X, fim X] em fração da largura. BABY não usa isso.
const CREATED_BEE_CROP: Record<number, [number, number]> = {
  2: [0.122, 0.186], 3: [0.183, 0.245], 4: [0.243, 0.312], 5: [0.310, 0.375],
  6: [0.373, 0.438], 7: [0.438, 0.500], 8: [0.505, 0.567], 9: [0.575, 0.637],
  10: [0.637, 0.700], 11: [0.700, 0.765], 12: [0.765, 0.812], 13: [0.812, 0.885],
};

function BeePhoto({ bee, variant, className }: { bee: Bee; variant: 'portrait' | 'square'; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let alive = true;
    const img = new Image();
    // BABY mantém exatamente a foto que já estava. As outras 12 usam só
    // o recorte da sua abelhinha de cristal criada — nada das abelhas antigas.
    const src = bee.id === 1 ? photo2 : createdBees;
    img.src = src;
    img.onload = () => {
      if (!alive || !ref.current) return;
      const ctx = ref.current.getContext('2d');
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (!ctx || !w || !h) return;
      const dw = ref.current.width;
      const dh = ref.current.height;
      ctx.clearRect(0, 0, dw, dh);
      const crop = bee.id === 1 ? null : CREATED_BEE_CROP[bee.id];
      if (crop) {
        const cw = (crop[1] - crop[0]) * w;
        const ch = variant === 'portrait' ? cw * (dh / dw) : cw;
        const cx = ((crop[0] + crop[1]) / 2) * w;
        const cy = 0.70 * h;
        const sx = Math.max(0, Math.min(w - cw, cx - cw / 2));
        const sy = Math.max(0, Math.min(h - ch, cy - ch / 2));
        ctx.drawImage(img, sx, sy, cw, ch, 0, 0, dw, dh);
        return;
      }
      const targetRatio = dw / dh;
      const sourceRatio = w / h;
      let sw = w;
      let sh = h;
      if (sourceRatio > targetRatio) { sw = h * targetRatio; } else { sh = w / targetRatio; }
      const sx = (w - sw) / 2;
      const sy = variant === 'portrait' ? Math.max(0, (h - sh) / 2) : Math.max(0, Math.min(h - sh, 0.42 * h - sh / 2));
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
    };
    return () => { alive = false; };
  }, [bee.id, variant]);
  return <canvas ref={ref} width={variant === 'portrait' ? 200 : 160} height={variant === 'portrait' ? 280 : 160} className={className} role="img" aria-label={`Abelha ${bee.name}, de vidro colorida`} style={{ background: bee.soft }} />;
}

function BeeArt({ bee, large = false }: { bee: Bee; large?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border-2 bg-black/50 ${large ? (bee.leader ? 'h-40 w-32 sm:h-48 sm:w-36' : 'h-16 w-12 sm:h-20 sm:w-14') : bee.leader ? 'h-32 w-24 sm:h-36 sm:w-28' : 'h-10 w-8 sm:h-12 sm:w-10'} ${bee.leader ? 'leader-art' : ''}`} style={{ borderColor: bee.color, boxShadow: `0 0 22px ${bee.soft}` }}>
      <BeePhoto bee={bee} variant="portrait" className="block h-full w-full" />
      {bee.leader && <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-[#ffc61a] px-2 py-0.5 text-[10px] font-black text-black"><Crown size={11} /> LÍDER</span>}
    </div>
  );
}

type SoloState = {
  x: number; y: number; angle: number; speed: number;
  nextTurnAt: number; pauseUntil: number; reactUntil: number; lastReactAt: number;
  reactAngle: number; wasActive: boolean;
};

function FlyingSwarm({ onBeeTap, activeBeeId }: { onBeeTap: (bee: Bee, x: number, y: number) => void; activeBeeId: number | null }) {
  const dotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const soloRef = useRef<SoloState[]>([]);
  const pointerRef = useRef({ x: -9999, y: -9999, seen: false });
  const activeRef = useRef<number | null>(activeBeeId);
  activeRef.current = activeBeeId;

  useEffect(() => {
    const now = performance.now();
    if (soloRef.current.length === 0) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      soloRef.current = BEES.map((bee, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        // Posição inicial espalhada: cada uma já nasce longe da outra.
        const x = ((col + 0.5) / 4) * w + (Math.random() - 0.5) * 110;
        const y = ((row + 0.5) / 4) * h + (Math.random() - 0.5) * 90;
        return {
          x: Math.max(28, Math.min(w - 28, x)),
          y: Math.max(60, Math.min(h - 28, y)),
          angle: Math.random() * Math.PI * 2,
          speed: SPEED_BY_BEE[bee.id] ?? 18,
          nextTurnAt: now + 1200 + Math.random() * 2800,
          pauseUntil: 0,
          reactUntil: 0,
          lastReactAt: 0,
          reactAngle: 0,
          wasActive: false,
        };
      });
    }

    const onPointer = (e: PointerEvent) => { pointerRef.current = { x: e.clientX, y: e.clientY, seen: true }; };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerdown', onPointer, { passive: true });

    let raf = 0;
    let last = performance.now();
    const tick = (tNow: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (tNow - last) / 1000));
      last = tNow;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const pointer = pointerRef.current;
      BEES.forEach((bee, i) => {
        const s = soloRef.current[i];
        const el = dotRefs.current[i];
        if (!s || !el) return;
        const isActive = activeRef.current === bee.id;
        if (isActive) {
          // Só ela para e olha: as outras continuam no loop normalmente.
          s.wasActive = true;
          s.pauseUntil = tNow + 200;
          const look = Math.sin(tNow / 260) * 7;
          el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -50%) rotate(${look}deg) scale(2.6)`;
          el.style.zIndex = '30';
          return;
        }
        if (s.wasActive) {
          // Ela volta a voar sozinha: nova direção própria, sem puxar ninguém.
          s.wasActive = false;
          s.angle = Math.random() * Math.PI * 2;
          s.pauseUntil = tNow + 350;
          s.nextTurnAt = tNow + 1000 + Math.random() * 2000;
          s.lastReactAt = tNow;
        }
        el.style.zIndex = bee.leader ? '10' : '1';
        // Dedo perto: só a abelha mais perto reage. As demais nem percebem.
        let nearest = true;
        if (pointer.seen) {
          let best = Infinity;
          BEES.forEach((other, j) => { const o = soloRef.current[j]; if (o) best = Math.min(best, Math.hypot(o.x - pointer.x, o.y - pointer.y)); });
          const dist = Math.hypot(s.x - pointer.x, s.y - pointer.y);
          nearest = dist === best;
        }
        if (pointer.seen && nearest) {
          const dist = Math.hypot(s.x - pointer.x, s.y - pointer.y);
          if (dist < 120 && tNow - s.lastReactAt > 900 && tNow > s.reactUntil) {
            const away = Math.atan2(s.y - pointer.y, s.x - pointer.x);
            // Inteligente: umas fogem, outras se aproximam — cada uma do seu jeito.
            s.reactAngle = APPROACHES_FINGER[bee.id] ? away + Math.PI : away;
            s.reactUntil = tNow + 650;
            s.lastReactAt = tNow;
            s.pauseUntil = 0;
          }
        }
        const reacting = tNow < s.reactUntil;
        const pausing = !reacting && tNow < s.pauseUntil;
        if (!pausing) {
          if (reacting) {
            s.angle = s.reactAngle;
          } else if (tNow > s.nextTurnAt) {
            // Direção própria: vira sozinha, às vezes pausa sozinha.
            const turn = bee.id === 11 ? (Math.random() > 0.5 ? Math.PI / 3 : -Math.PI / 3) : (Math.random() - 0.5) * 2.2;
            s.angle += turn;
            s.nextTurnAt = tNow + 1400 + Math.random() * 2600;
            if (Math.random() < 0.35) s.pauseUntil = tNow + 700 + Math.random() * 1500;
          }
          const speed = reacting ? s.speed * 2.1 : s.speed;
          // Altura preferida puxa de leve: LUA em cima, FLOR embaixo, sem travar ninguém.
          const preferredY = h * (HEIGHT_BY_BEE[bee.id] ?? 0.5);
          const steer = Math.max(-0.35, Math.min(0.35, (preferredY - s.y) / Math.max(1, h) * 2));
          const effectiveAngle = s.angle + steer;
          s.x += Math.cos(effectiveAngle) * speed * dt;
          s.y += Math.sin(effectiveAngle) * speed * dt;
          // Quica sozinha na borda e segue em outra direção.
          if (s.x < 26) { s.x = 26; s.angle = Math.PI - s.angle; }
          if (s.x > w - 26) { s.x = w - 26; s.angle = Math.PI - s.angle; }
          if (s.y < 58) { s.y = 58; s.angle = -s.angle; }
          if (s.y > h - 26) { s.y = h - 26; s.angle = -s.angle; }
        }
        const wobble = Math.sin(tNow / 1000 * 1.4 + i * 1.15) * 1.2;
        const tilt = pausing ? 0 : Math.max(-8, Math.min(8, Math.cos(s.angle) * 4));
        const scale = reacting ? 1.35 : 1;
        el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -50%) rotate(${tilt}deg) translateY(${wobble}px) scale(${scale})`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  return (
    <div aria-hidden="false" className="swarm pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      {BEES.map((bee, i) => (
        <button
          key={bee.id}
          type="button"
          ref={(el) => { dotRefs.current[i] = el; }}
          className={`swarm-dot ${bee.leader ? 'leader-dot' : ''}`}
          aria-label={`Tocar na abelha ${bee.name}, I.A. de ${bee.specialty}, ${BEE_LEVEL}${bee.leader ? ', líder da colmeia' : ''}`}
          title={`${bee.name} · ${bee.specialty} · ${BEE_LEVEL}${bee.leader ? ' · Líder da colmeia' : ''} · ${BEHAVIOR_BY_BEE[bee.id] ?? ''}`}
          style={{ left: 0, top: 0, width: bee.leader ? 18 : 12, aspectRatio: '1 / 1', color: bee.color, zIndex: bee.leader ? 10 : 1 } as React.CSSProperties}
          onClick={(e) => { onBeeTap(bee, e.clientX, e.clientY); }}
        >
          <span className="relative block h-full w-full overflow-visible" aria-hidden="true">
            {!bee.leader && <span className="absolute -left-[3px] -top-[2px] h-[5px] w-[6px] rotate-[-28deg] rounded-[50%] bg-white/85" />}
            {!bee.leader && <span className="absolute -right-[3px] -top-[2px] h-[5px] w-[6px] rotate-[28deg] rounded-[50%] bg-white/85" />}
            <span className="block h-full w-full overflow-hidden rounded-full border-2 bg-black/60" style={{ borderColor: bee.color }}>
              <BeePhoto bee={bee} variant="square" className="block h-full w-full" />
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [learnings, setLearnings] = useState<Learning[]>([]);
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState<Bee | null>(null);
  const [mode, setMode] = useState<'talk' | 'baby'>('talk');
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<{ from: string; text: string }[]>([]);
  const [learningText, setLearningText] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [filter, setFilter] = useState('Todas');
  const [tappedBee, setTappedBee] = useState<{ bee: Bee; x: number; y: number } | null>(null);

  useEffect(() => {
    if (!tappedBee) return;
    const timer = window.setTimeout(() => setTappedBee(null), 3400);
    return () => window.clearTimeout(timer);
  }, [tappedBee]);
  const loadLearnings = async () => {
    try {
      const data = await callApi('records.list', { collection: 'abelhas-aprendizados', limit: 100 });
      const rows = (data?.records || []).map((r: any) => ({ id: r.id, beeId: Number(r.value?.beeId), text: String(r.value?.text || ''), source: String(r.value?.source || 'Aprendizado'), createdAt: String(r.value?.createdAt || r.created_at || '') })).filter((x: Learning) => x.text);
      setLearnings(rows.sort((a: Learning, b: Learning) => b.createdAt.localeCompare(a.createdAt)));
      setLoadError('');
    } catch (e) { setLoadError('Os aprendizados salvos não puderam ser carregados agora.'); }
  };

  useEffect(() => { loadLearnings(); }, []);

  const byBee = useMemo(() => {
    const map = new Map<number, Learning[]>();
    learnings.forEach((l) => { if (!map.has(l.beeId)) map.set(l.beeId, []); map.get(l.beeId)!.push(l); });
    return map;
  }, [learnings]);

  const filtered = useMemo(() => filter === 'Todas' ? BEES : BEES.filter((b) => b.specialty === filter), [filter]);
  const specialties = useMemo(() => ['Todas', ...Array.from(new Set(BEES.map((b) => b.specialty)))], []);

  function openBee(bee: Bee, nextMode: 'talk' | 'baby') {
    setSelected(bee);
    setMode(nextMode);
    setChat([{ from: bee.name, text: nextMode === 'baby' ? bee.babyNote : bee.greeting }]);
    setMessage('');
    setLearningText(nextMode === 'baby' ? bee.babyNote : '');
    setSaveNote('');
  }

  function handleBeeTap(bee: Bee, x: number, y: number) {
    setTappedBee({ bee, x, y });
  }

  function sendMessage() {
    if (!selected || !message.trim()) return;
    const text = message.trim();
    const reply = text.includes('?')
      ? `${selected.name}: Boa pergunta. Pela minha especialidade em ${selected.specialty.toLowerCase()}, eu começaria pelo passo mais simples e registraria o que aprendemos.`
      : `${selected.name}: Entendi. Vou usar minha especialidade em ${selected.specialty.toLowerCase()} para ajudar nisso — e podemos guardar o aprendizado para a colmeia.`;
    setChat((old) => [...old, { from: 'Você', text }, { from: selected.name, text: reply }]);
    setMessage('');
  }

  async function saveLearning(source: string) {
    if (!selected || !learningText.trim() || saving) return;
    setSaving(true); setSaveNote('');
    const value = { beeId: selected.id, text: learningText.trim(), source, createdAt: new Date().toISOString() };
    try {
      await callApi('records.create', { collection: 'abelhas-aprendizados', value, idempotency_key: `abelha-${selected.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` });
      await loadLearnings();
      setSaveNote('Aprendizado guardado na colmeia.');
      setLearningText('');
    } catch (e) { setSaveNote('Não foi possível guardar agora. Tente novamente.'); }
    setSaving(false);
  }

  return (
    <div data-safe-area-inset-root style={{ boxSizing: 'border-box', paddingTop: 'var(--safe-area-inset-top)' }} className="min-h-screen bg-[var(--bg)] text-[var(--text)] overflow-x-clip">
      <FlyingSwarm onBeeTap={handleBeeTap} activeBeeId={tappedBee?.bee.id ?? null} />
      {tappedBee && (
        <div className="fixed z-[80] w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-[118%] rounded-3xl border bg-[var(--panel)] p-4 shadow-2xl" style={{ left: `${Math.min(Math.max(tappedBee.x, 170), typeof window !== 'undefined' ? window.innerWidth - 170 : tappedBee.x)}px`, top: `${Math.max(tappedBee.y, 190)}px`, borderColor: tappedBee.bee.color }}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-sm font-black tracking-wide" style={{ color: tappedBee.bee.color }}>{tappedBee.bee.name}</p>
              <p className="mt-1 text-sm leading-snug [overflow-wrap:anywhere]"><span className="font-bold">Cor:</span> {tappedBee.bee.colorName}</p>
              <p className="text-sm leading-snug [overflow-wrap:anywhere]"><span className="font-bold">Função:</span> {tappedBee.bee.funcao}</p>
              <p className="mt-2 text-sm leading-relaxed [overflow-wrap:anywhere]">{BEHAVIOR_BY_BEE[tappedBee.bee.id]}</p>
            </div>
            <button onClick={() => setTappedBee(null)} aria-label="Fechar ficha da abelha" className="rounded-full border border-white/20 p-1.5"><X size={14} /></button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => { openBee(tappedBee.bee, 'talk'); setTappedBee(null); }} className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--gold)] px-3 py-2 text-xs font-bold text-black"><MessageCircle size={14} /> Falar com ela</button>
            <button onClick={() => { openBee(tappedBee.bee, 'baby'); setTappedBee(null); }} className="flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold" style={{ borderColor: tappedBee.bee.color, color: tappedBee.bee.color }}><Bot size={14} /> Consultar BABY</button>
            <button onClick={() => setTappedBee(null)} className="flex items-center justify-center gap-1.5 rounded-full border border-white/20 px-3 py-2 text-xs font-bold">Voltar a voar</button>
          </div>
          <p className="mt-2 text-[11px] text-[var(--muted)]">Só ela parou. As outras continuam voando sozinhas. Ela volta a voar em alguns segundos.</p>
        </div>
      )}
      <header data-safe-area-sticky-top style={{ top: 'var(--safe-area-inset-top)' }} className="sticky z-20 border-b border-[var(--line)] bg-[#070400]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--gold)] text-black"><Hexagon size={21} /></span><div><p className="font-display text-[13px] font-bold tracking-[.2em] text-[var(--gold)]">COLMEIA WEB3.1</p><p className="text-xs text-[var(--muted)]">13 abelhas • 13 especialidades • um enxame só</p></div></div>
          <nav className="flex flex-wrap items-center gap-2 text-sm"><a href="#abelhas" className="rounded-full border border-[var(--line)] px-3 py-1.5 hover:border-[var(--gold)]">Abelhas</a><a href="#galeria" className="rounded-full border border-[var(--line)] px-3 py-1.5 hover:border-[var(--gold)]">Galeria</a><a href="#ficha-tecnica" className="rounded-full border border-[var(--line)] px-3 py-1.5 hover:border-[var(--gold)]">Ficha técnica</a><a href="#como-funciona" className="rounded-full border border-[var(--line)] px-3 py-1.5 hover:border-[var(--gold)]">Como funciona</a></nav>
        </div>
      </header>

      <main className="hive-pattern relative z-[1]">
        <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-9">
          <div className="overflow-hidden rounded-[28px] border border-[var(--line)] bg-black shadow-[0_0_70px_rgba(255,198,26,.12)]">
            <div className="relative"><img src={swarmPhoto} alt="Enxame completo: BABY líder, LUCY rainha e 10 abelhas pequenas da Colmeia" className="h-[250px] w-full object-cover sm:h-[420px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-8"><p className="mb-2 inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-3 py-1 text-xs font-bold text-black"><Zap size={14} /> ENXAME ATIVO</p><h1 className="font-display max-w-4xl text-[clamp(1.9rem,6vw,4.4rem)] font-black leading-[.95] text-[var(--gold)] drop-shadow-[0_0_24px_rgba(255,198,26,.45)]">13 ABELHAS NANOBOTS<br />COLMEIA WEB3.1</h1><p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">Cada abelha tem uma cor e uma missão. Fale com ela, consulte a BABY e guarde o que o enxame aprender.</p><a href="#abelhas" className="mt-4 inline-block rounded-full bg-[var(--gold)] px-4 py-2 text-sm font-bold text-black">Ver as abelhas</a></div>
            </div>
          </div>
          {loadError && <p className="mt-4 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">{loadError}</p>}
        </section>

        <section id="galeria" className="mx-auto max-w-7xl px-4 pb-2 sm:px-6">
          <div className="overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--panel)]">
            <div className="grid gap-0 md:grid-cols-2">
              <img src={photoBabyBeeGallery} alt="BABY BEE verde, versão guardada na galeria do enxame" className="h-64 w-full object-cover sm:h-80 md:h-full" />
              <div className="flex flex-col justify-center p-5 sm:p-7">
                <h2 className="font-display text-2xl font-bold sm:text-3xl">Galeria do enxame</h2>
                <p className="mt-3 font-display text-lg font-bold text-[#8be28b] [overflow-wrap:anywhere]">BABY BEE · Verde</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">Versão guardada na galeria do enxame. O card principal da BABY líder continua exatamente igual, sem troca.</p>
                <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-bold text-black"><Sparkles size={14} /> BABY líder · Dourada · Coordenação geral da colmeia</p>
              </div>
            </div>
          </div>
        </section>

        <section id="como-funciona" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="grid gap-3 md:grid-cols-3">
            {[['1 · Escolha a abelha', 'Use a cor e a especialidade para encontrar a ajuda certa.'], ['2 · Fale com ela', 'Faça uma pergunta e veja a resposta pensada para a missão dela.'], ['3 · Guarde o aprendizado', 'O que a BABY ensinar fica salvo no card da abelha.']].map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4"><p className="font-display text-sm font-bold text-[var(--gold)]">{t}</p><p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{d}</p></div>
            ))}
          </div>
        </section>

        <section id="abelhas" className="relative overflow-hidden px-4 pb-8 sm:px-6">
          <img src={photo4} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg)] via-black/55 to-[var(--bg)]" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-display text-2xl font-bold sm:text-3xl">O enxame</h2><p className="mt-1 text-sm text-[var(--muted)]">13 cards. Escolha pela cor, pelo nome ou pela especialidade.</p></div><label className="text-sm text-[var(--muted)]">Filtrar por especialidade<select value={filter} onChange={(e) => setFilter(e.target.value)} className="ml-2 rounded-full border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-white">{specialties.map((s) => <option key={s}>{s}</option>)}</select></label></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((bee) => {
              return (
                <article key={bee.id} className="bee-card flex flex-col overflow-hidden rounded-3xl border bg-[var(--panel)]">
                  <div className="flex items-start justify-between gap-2 p-4 pb-0"><span className="font-display text-4xl font-black text-white/15">{String(bee.id).padStart(2, '0')}</span><span className="flex flex-wrap justify-end gap-1">{bee.leader && <span className="inline-flex items-center gap-1 rounded-full bg-[#ffc61a] px-2.5 py-1 text-[11px] font-black text-black"><Crown size={12} /> LÍDER DA COLMEIA</span>}<span className="rounded-full px-3 py-1 text-xs font-bold text-black" style={{ background: bee.color }}>{bee.colorName}</span></span></div>
                  <div className="mx-auto -my-1 grid place-items-center"><BeeArt bee={bee} /></div>
                  <div className="flex flex-1 flex-col p-4 pt-1">
                    <h3 className="font-display text-lg font-bold tracking-wide [overflow-wrap:anywhere]">{bee.name}</h3>
                    <p className="mt-1 text-sm leading-snug text-white/85 [overflow-wrap:anywhere]">{bee.colorName}</p>
                    <p className="mt-1 text-sm leading-snug text-white/85 [overflow-wrap:anywhere]">{bee.funcao}</p>
                    <div className="mt-4 grid grid-cols-2 gap-2"><button onClick={() => openBee(bee, 'talk')} className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--gold)] px-3 py-2.5 text-xs font-bold text-black"><MessageCircle size={15} /> Falar com ela</button><button onClick={() => openBee(bee, 'baby')} className="flex items-center justify-center gap-1.5 rounded-full border px-3 py-2.5 text-xs font-bold" style={{ borderColor: bee.color, color: bee.color }}><Bot size={15} /> Consultar BABY</button></div>
                  </div>
                </article>
              );
            })}
          </div>
          </div>
        </section>

        <section id="ficha-tecnica" className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Ficha técnica</h2>
            </div>
            <span className="rounded-full border border-[var(--gold)] px-3 py-1.5 text-xs font-bold text-[#ffe9a8]">13 fichas · Colmeia Web3.1</span>
          </div>
          <ul className="overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--panel)]">
            {BEES.map((bee, index) => (
              <li key={bee.id} className={`flex items-center gap-3 px-4 py-3 ${index > 0 ? 'border-t border-white/5' : ''}`}>
                <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border-2 bg-black/50" style={{ borderColor: bee.color }}><BeePhoto bee={bee} variant="square" className="block h-full w-full" /></span>
                <p className="min-w-0 flex-1 text-sm leading-snug [overflow-wrap:anywhere]"><span className="font-display font-bold tracking-wide">{bee.name}</span><span className="text-white/60"> · </span><span className="text-white/85">{bee.colorName} · {bee.funcao}</span></p>
                <span className="hidden shrink-0 font-display text-xs font-black text-white/15 sm:block">{String(bee.id).padStart(2, '0')}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {selected && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 p-4 pt-[max(1rem,var(--safe-area-inset-top))] backdrop-blur-sm">
          <div className="min-h-full flex items-center justify-center">
            <div className="w-full max-w-2xl overflow-hidden rounded-3xl border bg-[var(--panel)] shadow-2xl" style={{ borderColor: selected.color }}>
              <div className="flex items-start justify-between gap-4 p-5" style={{ background: selected.soft }}><div className="flex items-center gap-4"><BeeArt bee={selected} large /><div><p className="font-display text-sm text-[var(--muted)]">{String(selected.id).padStart(2, '0')} · {selected.colorName}</p><h2 className="font-display text-2xl font-black">{selected.name}</h2><p className="font-bold" style={{ color: selected.color }}>{selected.specialty}</p></div></div><button onClick={() => setSelected(null)} aria-label="Fechar conversa" className="rounded-full border border-white/20 p-2"><X size={18} /></button></div>
              <div className="flex gap-2 border-b border-[var(--line)] px-5 pt-2"><button onClick={() => setMode('talk')} className={`rounded-t-lg px-3 py-2 text-sm font-bold ${mode === 'talk' ? 'bg-[var(--gold)] text-black' : 'text-[var(--muted)]'}`}>Falar com ela</button><button onClick={() => { setMode('baby'); setLearningText(selected.babyNote); }} className={`rounded-t-lg px-3 py-2 text-sm font-bold ${mode === 'baby' ? 'bg-[var(--gold)] text-black' : 'text-[var(--muted)]'}`}>Consultar BABY</button></div>
              <div className="space-y-4 p-5">
                <p className="rounded-2xl border border-[var(--line)] bg-black/25 p-3 text-sm leading-snug [overflow-wrap:anywhere]"><span className="font-bold">{selected.name}</span> · {selected.colorName} · {selected.funcao}</p>
                <div className="rounded-2xl border border-[var(--line)] bg-black/25 p-3"><p className="flex items-center gap-2 text-xs font-bold text-[#ffe9a8]"><Sparkles size={14} /> Aprendizados guardados: {(byBee.get(selected.id) || []).length}</p>{(byBee.get(selected.id) || []).length === 0 ? <p className="mt-2 text-xs text-[var(--muted)]">Nenhum aprendizado guardado ainda.</p> : <ul className="mt-2 space-y-2">{(byBee.get(selected.id) || []).map((l) => <li key={l.id} className="border-t border-white/5 pt-2 text-xs leading-relaxed text-white/80 [overflow-wrap:anywhere]"><span className="text-[var(--muted)]">{l.source} · </span>{l.text}</li>)}</ul>}</div>
                <div className="max-h-64 space-y-3 overflow-y-auto pr-1">{chat.map((c, i) => <div key={i} className={`max-w-[88%] rounded-2xl px-3 py-2 text-sm leading-relaxed [overflow-wrap:anywhere] ${c.from === 'Você' ? 'ml-auto bg-white/10' : 'bg-black/30'}`}><strong>{c.from}:</strong> {c.text}</div>)}</div>
                {mode === 'talk' && <div className="flex gap-2"><input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(); }} placeholder={`Escreva para ${selected.name}…`} className="min-w-0 flex-1 rounded-full border border-[var(--line)] bg-black/30 px-4 py-2.5 text-sm" /><button onClick={sendMessage} className="rounded-full bg-[var(--gold)] px-4 py-2.5 text-sm font-bold text-black">Enviar</button></div>}
                <div><label className="mb-2 block text-sm font-bold">Guardar aprendizado {mode === 'baby' ? 'da BABY' : 'desta conversa'}</label><textarea value={learningText} onChange={(e) => setLearningText(e.target.value)} rows={3} placeholder="O que esta abelha aprendeu?" className="w-full rounded-2xl border border-[var(--line)] bg-black/30 p-3 text-sm leading-relaxed [overflow-wrap:anywhere]" /><div className="mt-2 flex flex-wrap items-center gap-3"><button disabled={saving || !learningText.trim()} onClick={() => saveLearning(mode === 'baby' ? 'BABY' : 'Conversa')} className="flex items-center gap-2 rounded-full bg-[var(--gold)] px-4 py-2 text-sm font-bold text-black disabled:opacity-50"><Save size={15} /> {saving ? 'Guardando…' : 'Guardar aprendizado'}</button>{saveNote && <span className="text-sm text-[#ffe9a8]">{saveNote}</span>}</div></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
