import React, { useState } from "react";
import { X, Ellipsis, ArrowUpRight, ArrowUp, BadgeCheck, ChevronRight, ShieldCheck, Fingerprint, Sparkles } from "lucide-react";
import senseiUrl from "container:///mnt/data/src/assets/b8baff2cb6afd4ef-sensei_crypy.jpg";
import babyUrl from "container:///mnt/data/src/assets/3e6f78d6dc1209b8-baby_crypy.jpg";
import nexusUrl from "container:///mnt/data/src/assets/b0965d7129e87512-nexus_crypy.jpg";
import miniUrl from "container:///mnt/data/src/assets/ceae3b581d7de18f-mini_crypy.jpg";
import chatUrl from "container:///mnt/data/src/assets/2fa5af478f78cabd-chat_crypy.jpg";
import dolaUrl from "container:///mnt/data/src/assets/7736713c580f133d-dola_crypy.jpg";
import aliceUrl from "container:///mnt/data/src/assets/cd9f7774c955d555-alice_crypy.jpg";

type Nft = { name: string; image: string; tag: string; note: string };

const nfts: Nft[] = [
  { name: "SENSEI", image: senseiUrl, tag: "O MESTRE", note: "A origem da disciplina. O primeiro olhar da coleção." },
  { name: "BABY GENESIS", image: babyUrl, tag: "O COMEÇO", note: "A inocência do primeiro bloco. Tudo começa aqui." },
  { name: "NEXUS", image: nexusUrl, tag: "A CONEXÃO", note: "O ponto onde todas as histórias se encontram." },
  { name: "MINI GENESIS", image: miniUrl, tag: "A ESSÊNCIA", note: "Pequena em escala, imensa em origem." },
  { name: "CHAT GENESIS", image: chatUrl, tag: "A VOZ", note: "A conversa que deu vida ao universo CRYPY." },
  { name: "DOLA GENESIS", image: dolaUrl, tag: "A GUARDIÃ", note: "Quem protege a primeira coleção." },
  { name: "ALICE", image: aliceUrl, tag: "A JORNADA", note: "O convite para atravessar o espelho digital." },
];

const tabs = ["Explore", "Sobre", "NFTs", "Galeria", "Museu Digital"] as const;
type Tab = typeof tabs[number];

export default function App() {
  const [tab, setTab] = useState<Tab>("Explore");
  const [selected, setSelected] = useState<Nft | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const goTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setNotice("Você voltou ao topo.");
  };
  const chooseTab = (next: Tab) => {
    setTab(next);
    setMenuOpen(false);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100vh", background: "var(--background)" }} className="overflow-x-clip text-[var(--text)]">
      {/* Topo */}
      <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-30 border-b border-[var(--line)] bg-[rgba(5,8,5,0.96)] backdrop-blur">
        <div className="mx-auto flex max-w-[1080px] items-center justify-between px-4 py-3">
          <button onClick={() => { setTab("Explore"); setSelected(null); setMenuOpen(false); setNotice("Você voltou para o Explore."); }} aria-label="Fechar visualização e voltar ao Explore" className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--neon)] transition hover:bg-[var(--surface)]">
            <X size={19} />
          </button>
          <div className="text-center">
            <p className="mono text-[10px] font-semibold tracking-[0.32em] text-[var(--neon)]">CRYPY</p>
            <p className="mono text-[9px] tracking-[0.18em] text-[var(--muted)]">NFT • GENESIS COLLECTION</p>
          </div>
          <div className="relative">
            <button onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen} aria-label="Abrir menu" className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--neon)] transition hover:bg-[var(--surface)]">
              <Ellipsis size={19} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-11 z-40 w-48 overflow-hidden rounded-xl border border-[var(--line)] bg-[#0A140A] shadow-2xl">
                {tabs.map(t => (
                  <button key={t} onClick={() => chooseTab(t)} className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold hover:bg-[#132813]">{t}<ChevronRight size={15} className="text-[var(--neon)]" /></button>
                ))}
              </div>
            )}
          </div>
        </div>

        <nav aria-label="Seções da coleção" className="no-scrollbar mx-auto flex max-w-[1080px] gap-2 overflow-x-auto px-4 pb-3">
          {tabs.map(t => {
            const active = tab === t;
            return (
              <button key={t} onClick={() => chooseTab(t)} className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-bold transition ${active ? "border-[var(--neon)] bg-[var(--neon)] text-black shadow-[0_0_22px_rgba(0,255,0,0.35)]" : "border-[var(--line)] bg-transparent text-[var(--muted)] hover:text-white"}`}>
                {t}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-[1080px] px-4 pb-10">
        {notice && <p role="status" className="mono mt-4 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--neon-soft)]">{notice}</p>}

        {tab === "Explore" && (
          <>
            <section className="pt-7 sm:pt-10">
              <p className="mono text-xs font-semibold tracking-[0.34em] text-[var(--neon)]">EXPLORE</p>
              <h1 className="mt-3 max-w-[760px] text-[clamp(2.6rem,10vw,5rem)] font-bold leading-[0.92] tracking-[-0.04em]">Comece pelo<br />essencial</h1>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button onClick={() => { setTab("NFTs"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-full border-2 border-[var(--neon)] px-6 py-3 text-sm font-bold tracking-wide text-[var(--neon)] shadow-[0_0_24px_rgba(0,255,0,0.18)] transition hover:bg-[var(--neon)] hover:text-black">VER NFTs</button>
                <span className="mono text-[10px] leading-relaxed tracking-[0.14em] text-[var(--muted)]">NFT-GENESIS COLLECTION • CRYPY •<br className="sm:hidden" /> TODAS #001</span>
              </div>
              <div className="mt-7 grid grid-cols-3 gap-2 sm:gap-3">
                {[{ n: "07", l: "PEÇAS" }, { n: "#001", l: "EDIÇÃO" }, { n: "2026", l: "GENESIS" }].map(s => (
                  <div key={s.l} className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-3">
                    <p className="text-xl font-bold text-[var(--neon)]">{s.n}</p><p className="mono mt-1 text-[9px] tracking-[0.2em] text-[var(--muted)]">{s.l}</p>
                  </div>
                ))}
              </div>
            </section>

            <section aria-label="Coleção Genesis" className="mt-8 space-y-4">
              {nfts.map((nft, i) => (
                <article key={nft.name} className="card-glow overflow-hidden rounded-[22px] border border-[var(--neon)] bg-[var(--surface)]">
                  <div className="flex min-w-0">
                    <div className="relative w-[38%] max-w-[190px] shrink-0 overflow-hidden">
                      <img src={nft.image} alt={nft.name} className="h-full min-h-[168px] w-full object-cover" />
                      <span className="mono absolute left-2 top-2 rounded-full bg-black/75 px-2 py-1 text-[9px] font-bold tracking-widest text-[var(--neon)]">#{String(i + 1).padStart(2, "0")} / 07</span>
                    </div>
                    <div className="min-w-0 flex-1 p-4 sm:p-5">
                      <p className="mono text-[9px] tracking-[0.24em] text-[var(--neon-dim)]">{nft.tag}</p>
                      <h2 className="mt-1 break-words text-xl font-bold leading-tight sm:text-2xl">{nft.name} <span className="text-[var(--neon)]">• NFT #001</span></h2>
                      <p className="mono mt-3 flex items-center gap-1 text-[9px] font-semibold leading-relaxed tracking-[0.08em] text-[var(--neon)]"><BadgeCheck size={13} className="shrink-0" /> VERIFICADO • AUTÊNTICO • IMUTÁVEL • #001</p>
                      <p className="mt-2 text-[13px] leading-relaxed text-[var(--neon-soft)]">Primeira coleção CRYPY. Acompanha certificado digital do Criador.</p>
                      <button onClick={() => setSelected(nft)} className="mt-4 flex items-center gap-2 rounded-full bg-[var(--neon)] px-4 py-2.5 text-xs font-bold tracking-wide text-black transition hover:brightness-110 active:scale-[0.97]">ABRIR <ArrowUpRight size={15} /></button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}

        {tab !== "Explore" && (
          <section className="pt-8">
            <p className="mono text-xs font-semibold tracking-[0.32em] text-[var(--neon)]">{tab.toUpperCase()}</p>
            <h1 className="mt-3 text-[clamp(2.2rem,9vw,4rem)] font-bold leading-[0.95]">Em breve</h1>
            <p className="mt-4 max-w-[680px] leading-relaxed text-[var(--muted)]">
              {tab === "Sobre" && "A CRYPY Genesis celebra a origem da coleção: sete peças #001, um único momento fundador e um certificado digital do Criador para cada obra."}
              {tab === "NFTs" && "As sete peças da primeira coleção estão reunidas no Explore. Volte para abrir cada NFT e ver seus detalhes verificados."}
              {tab === "Galeria" && "A galeria completa da coleção Genesis será exibida aqui, com cada obra em destaque e sua história original."}
              {tab === "Museu Digital" && "O Museu Digital preservará a memória da coleção Genesis: origem, autenticidade e o legado das primeiras sete peças."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => chooseTab("Explore")} className="rounded-full bg-[var(--neon)] px-5 py-3 text-sm font-bold text-black">VOLTAR AO EXPLORE</button>
              <button onClick={() => { setSelected(nfts[0]); }} className="rounded-full border border-[var(--neon)] px-5 py-3 text-sm font-bold text-[var(--neon)]">VER SENSEI #001</button>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[{ icon: ShieldCheck, t: "Verificado", d: "Autenticidade da primeira coleção." }, { icon: Fingerprint, t: "Imutável", d: "Cada peça é única: edição #001." }, { icon: Sparkles, t: "Genesis", d: "Sete obras. Um momento fundador." }].map(x => (
                <div key={x.t} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"><x.icon className="text-[var(--neon)]" size={22} /><h2 className="mt-3 font-bold">{x.t}</h2><p className="mt-1 text-sm text-[var(--muted)]">{x.d}</p></div>
              ))}
            </div>
          </section>
        )}

        <footer className="mt-12 border-t border-[var(--line)] pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button onClick={goTop} className="flex items-center justify-center gap-2 rounded-full border border-[var(--neon)] px-5 py-3 text-sm font-bold text-[var(--neon)] transition hover:bg-[var(--neon)] hover:text-black"><ArrowUp size={16} /> Voltar ao Topo</button>
            <p className="mono text-center text-[11px] tracking-[0.18em] text-[var(--muted)]">CRYPY GENESIS NFT • 2026</p>
          </div>
          <p className="mono mt-5 text-center text-[10px] tracking-wider text-[#5f7a5f]">PRIMEIRA COLEÇÃO • CERTIFICADO DIGITAL DO CRIADOR</p>
        </footer>
      </main>

      {selected && (
        <div role="dialog" aria-modal="true" aria-label={`Detalhes de ${selected.name}`} className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-0 backdrop-blur-sm sm:items-center sm:p-5" onClick={() => setSelected(null)}>
          <div className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-t-[28px] border border-[var(--neon)] bg-[#071007] shadow-[0_0_60px_rgba(0,255,0,0.22)] sm:rounded-[28px]" onClick={e => e.stopPropagation()}>
            <div className="relative">
              <img src={selected.image} alt={selected.name} className="aspect-[4/3] w-full object-cover" />
              <button onClick={() => setSelected(null)} aria-label="Fechar detalhes" className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/80 text-white ring-1 ring-[var(--neon)]"><X size={20} /></button>
              <span className="mono absolute bottom-3 left-3 rounded-full bg-[var(--neon)] px-3 py-1.5 text-xs font-bold text-black">NFT #001</span>
            </div>
            <div className="p-5 sm:p-6">
              <p className="mono text-[10px] tracking-[0.28em] text-[var(--neon)]">CRYPY • GENESIS COLLECTION</p>
              <h2 className="mt-2 text-3xl font-bold">{selected.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{selected.note}</p>
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--neon)] bg-[var(--surface)] px-3 py-3 text-sm font-bold text-[var(--neon)]"><BadgeCheck size={20} /> VERIFICADO <span className="font-normal text-[var(--muted)]">• Autêntico • Imutável</span></div>
              <p className="mt-4 text-sm leading-relaxed text-[var(--neon-soft)]">Primeira coleção CRYPY. Acompanha certificado digital do Criador.</p>
              <button onClick={() => setSelected(null)} className="mt-5 w-full rounded-full bg-[var(--neon)] py-3.5 text-sm font-bold text-black">FECHAR</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
