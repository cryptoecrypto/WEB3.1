import { useState } from "react";
import { Pause, Play, X, Shield, FileBadge, ChevronUp, Eye } from "lucide-react";
import refUrl from "container:///mnt/data/src/assets/84f393f05bd96b5b-photo4436580595541220415.jpeg";

const MENU = [
  { label: "CRYPY GENESIS", target: "genesis" },
  { label: "CRYPYPASTA 13 UNIC DARKNES COLLECTION", target: "complemento" },
  { label: "ESQUADRÃO COLLECT", target: "mural" },
  { label: "COLLECTION-DRAGON SUPER NFT", target: "complemento" },
  { label: "BABY-LOVERS", target: "complemento" },
  { label: "SENSEI COLLECTION UNIC / #001 #002 #003 #004 #005 #006 #007", target: "genesis" },
  { label: "SPECIAL-COLAB", target: "museu" },
];

const GENESIS_NAV = [
  { label: "Explore", target: "genesis" },
  { label: "Sobre", target: "genesis-sobre" },
  { label: "NFTs", target: "genesis-nfts" },
  { label: "Galeria", target: "genesis-galeria" },
  { label: "Museu Digital", target: "museu" },
  { label: "Atividade", target: "genesis-atividade" },
  { label: "Sobre a Coleção", target: "genesis-colecao" },
];

const MEMBERS = [
  { name: "ETH LEGENDARY", num: "#04", rarity: "LEGENDARY", desc: "Integrante do Esquadrão CRYPY. Presença de comando na exposição, com marcação de edição lendária dentro da coleção.", trait: "Comando • Edição lendária" },
  { name: "USDT EPIC", num: "#05", rarity: "EPIC", desc: "Integrante do Esquadrão CRYPY. Parte da sequência épica da coleção, exibida como complemento da CRYPYPASTA.", trait: "Sequência épica • Exposição" },
  { name: "ALICE EPIC", num: "#06", rarity: "EPIC", desc: "Integrante do Esquadrão CRYPY. Figura da linha épica, mantida com a identidade visual original da coleção.", trait: "Linha épica • Identidade original" },
  { name: "MINI EPIC", num: "#07", rarity: "EPIC", desc: "Integrante do Esquadrão CRYPY. Versão compacta da linha épica, parte do conjunto complementar.", trait: "Formato compacto • Linha épica" },
  { name: "DOLA RARE", num: "#08", rarity: "RARE", desc: "Integrante do Esquadrão CRYPY. Edição rara dentro do complemento, com posição própria na sequência.", trait: "Edição rara • Sequência" },
  { name: "BABY RARE", num: "#09", rarity: "RARE", desc: "Integrante do Esquadrão CRYPY. Ligado à linha BABY-LOVERS, exibido sem alterar o personagem.", trait: "Linha BABY • Edição rara" },
  { name: "CHAT RARE", num: "#10", rarity: "RARE", desc: "Integrante do Esquadrão CRYPY. Fecha a sequência do complemento, do #04 ao #10.", trait: "Fechamento • Edição rara" },
];

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function App() {
  const [active, setActive] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [genesisActive, setGenesisActive] = useState("Explore");
  const [selected, setSelected] = useState<(typeof MEMBERS)[number] | null>(null);

  const choose = (label: string, target: string) => {
    setActive(label);
    if (target === "topo") window.scrollTo({ top: 0, behavior: "smooth" });
    else scrollToId(target);
  };

  return (
    <div data-safe-area-inset-root className="min-h-screen bg-black text-white overflow-x-clip" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      <div className="mx-auto w-full max-w-[520px] pb-6">
        {/* MENU SUPERIOR */}
        <header data-safe-area-sticky-top className="sticky z-30 bg-black px-4 pt-4 pb-3" style={{ top: "var(--safe-area-inset-top)" }}>
          <nav aria-label="Menu principal" className="grid grid-cols-2 gap-3">
            {MENU.map((item) => (
              <button key={item.label} type="button" aria-pressed={active === item.label} onClick={() => choose(item.label, item.target)}
                className={`flex min-h-[56px] items-center justify-center rounded-full border-2 border-[#FF0000] px-3 py-3 text-center text-[11px] font-bold uppercase leading-[1.25] tracking-[0.04em] text-white transition-colors sm:text-xs ${active === item.label ? "bg-[#220000]" : "bg-black hover:bg-[#220000]"}`}>
                {item.label}
              </button>
            ))}
            <button type="button" aria-pressed={active === "↑ TOPO"} onClick={() => choose("↑ TOPO", "topo")}
              className={`flex min-h-[56px] items-center justify-center rounded-full border-2 border-black px-3 py-3 text-center text-[12px] font-bold uppercase tracking-[0.06em] text-black transition-colors sm:text-sm ${active === "↑ TOPO" ? "bg-[#FF0000] brightness-110" : "bg-[#FF0000] hover:bg-[#FF2222]"}`}>
              <span aria-hidden className="mr-1">↑</span> TOPO
            </button>
          </nav>
        </header>

        {/* FAIXA VERMELHA */}
        <section aria-label="CRYPY — 5 páginas interligadas" className="border-b-[3px] border-black bg-[#FF0000] px-4 py-6 text-center sm:py-7">
          <h1 className="text-[clamp(26px,7vw,36px)] font-bold leading-[1.05] tracking-[0.02em] text-black">CRYPY — 5 PÁGINAS INTERLIGADAS</h1>
          <p className="mx-auto mt-3 max-w-[46ch] text-[13px] font-bold leading-[1.45] text-black sm:text-sm">ESQUADRÃO + CRYPYPASTA + Coleção Completa + Módulo Oficial + NFT-GENESIS — Sem alterar nada</p>
        </section>

        <main className="px-4 pt-5 flex flex-col gap-6">
          {/* MURAL */}
          <section id="mural" className="scroll-mt-32 overflow-hidden rounded-[22px] border-2 border-[#FF0000] bg-black">
            <div className="px-4 pt-6 pb-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-white">ESQUADRÃO CRYPY • COLEÇÃO COMPLETA</p>
              <h2 className="mt-3 text-[clamp(30px,8.5vw,42px)] font-bold uppercase leading-[1.05] tracking-[-0.01em]">
                <span className="text-[#FF0000]">MURAL EM LOOP INFINITO</span>{" "}
                <span aria-hidden className="inline-block align-middle text-[1.15em] leading-none text-white">∞</span>{" "}
                <span className="text-white">• 9 ESQUADRÃO</span>
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-white">Rola sozinho, sem parar — passa o dedo pra pausar</p>
              <button type="button" onClick={() => setPaused((v) => !v)} aria-pressed={paused} className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-[#FF0000] bg-black px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] text-white hover:bg-[#220000]">
                {paused ? (<><Play className="h-4 w-4" aria-hidden /> Continuar loop</>) : (<><Pause className="h-4 w-4" aria-hidden /> Pausar loop</>)}
              </button>
            </div>
            <p className="sr-only">Quatro cards visíveis do Esquadrão: Esquadrão 02/09, guardião com galáxia colorida no peito e olhos vermelhos; Esquadrão 03/09, robô com visor verde e galáxia no peito; abaixo, robô com visor verde e olho vermelho; e alien azul com olhos brilhantes.</p>
            <div className="overflow-hidden px-4 pb-4" aria-label="Mural do Esquadrão em loop infinito" onPointerDown={() => setPaused(true)}>
              <div className="overflow-hidden rounded-[18px] border border-[#FF0000] bg-black">
                <img src={refUrl} alt="Cards do Esquadrão CRYPY — Esquadrão 02/09, Esquadrão 03/09, robô com visor verde e alien azul" className={`block h-[290px] w-full object-cover sm:h-[330px] ${paused ? "" : "mural-pan"}`} style={{ objectPosition: "50% 89.5%" }} />
              </div>
              <p className="mt-3 px-4 text-center text-xs text-white">{paused ? "Loop pausado." : "Loop em movimento contínuo."}</p>
              <p className="mt-1 px-4 text-center text-[11px] leading-relaxed text-white">Foto única do projeto — exibida só aqui, sem duplicar. Não há outra foto sobrando.</p>
            </div>
          </section>

          {/* 1 — GENESIS RECUPERADA */}
          <section id="genesis" className="scroll-mt-32 overflow-hidden rounded-[22px] border-2 border-[#FF0000] bg-black">
            <div className="bg-[#FF0000] px-4 py-5 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-black">SEÇÃO GENESIS RECUPERADA</p>
              <h2 className="mt-2 text-[clamp(28px,8vw,40px)] font-bold uppercase leading-[1.05] text-black">NFT-GENESIS COLLECTION</h2>
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-black">NFT • PRIMEIRA CRIAÇÃO</p>
            </div>

            <div className="px-4 pt-5 pb-5">
              <p id="genesis-sobre" className="scroll-mt-32 text-center text-[14px] leading-relaxed text-white">Primeira NFT da coleção CRYPY, acompanhada do certificado digital fornecido pelo Criador.</p>

              {/* Navegação interna Genesis */}
              <nav aria-label="Navegação da Genesis" className="mt-5 flex flex-wrap justify-center gap-2">
                {GENESIS_NAV.map((n) => (
                  <button key={n.label} type="button" aria-pressed={genesisActive === n.label}
                    onClick={() => { setGenesisActive(n.label); scrollToId(n.target); }}
                    className={`rounded-full border-2 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.06em] ${genesisActive === n.label ? "border-[#FF0000] bg-[#FF0000] text-black" : "border-[#FF0000] bg-black text-white hover:bg-[#220000]"}`}>
                    {n.label}
                  </button>
                ))}
              </nav>

              {/* NFT Genesis + Certificado */}
              <div className="mt-5 flex flex-col gap-4">
                <article className="overflow-hidden rounded-[18px] border-2 border-[#FF0000] bg-black">
                  <div className="flex h-[180px] flex-col items-center justify-center gap-2 bg-[#0a0a0a] px-4 text-center">
                    <Eye className="h-8 w-8 text-[#FF2222]" aria-hidden />
                    <p className="text-sm font-bold uppercase tracking-[0.08em]">NFT Genesis • Aguardando foto</p>
                    <p className="text-xs leading-relaxed text-white">Sem foto sobrando — a única foto do projeto está no Mural e não foi duplicada aqui.</p>
                    <button type="button" onClick={() => scrollToId("mural")} className="mt-1 rounded-full border-2 border-[#FF0000] bg-black px-4 py-2 text-[11px] font-bold uppercase tracking-[0.06em] text-white hover:bg-[#220000]">Ver foto única no Mural</button>
                  </div>
                  <div className="px-4 py-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF2222]">NFT Genesis • #001</p>
                    <h3 className="mt-1 text-xl font-bold uppercase leading-tight">NFT Genesis</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-white">A primeira criação. A origem que abre a coleção CRYPY e apresenta o guardião que abriga a galáxia.</p>
                    <p className="mt-3 inline-flex rounded-full border border-[#FF0000] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em]">Origem • Primeira criação</p>
                  </div>
                </article>

                <article className="rounded-[18px] border-2 border-[#FF0000] bg-black px-4 py-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#FF0000] bg-[#220000]"><FileBadge className="h-5 w-5 text-[#FF2222]" aria-hidden /></span>
                    <div>
                      <h3 className="text-lg font-bold uppercase leading-tight">Certificado Digital</h3>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF2222]">Fornecido pelo Criador</p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-[12px] border border-dashed border-[#FF0000] px-4 py-4 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-white">CRYPY • Certificado</p>
                    <p className="mt-2 text-sm font-bold uppercase">NFT-Genesis Collection</p>
                    <p className="mt-1 text-xs leading-relaxed text-white">Primeira NFT da coleção CRYPY.<br />Acompanhada do certificado digital<br />fornecido pelo Criador.</p>
                    <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF2222]">Coleção CRYPY • Genesis</p>
                  </div>
                </article>
              </div>

              {/* NFTs / Galeria — espaços reservados */}
              <div id="genesis-nfts" className="scroll-mt-32 mt-6">
                <h3 className="text-center text-lg font-bold uppercase tracking-[0.06em]"><span className="text-[#FF2222]">NFTs</span> <span className="text-white">• Galeria</span></h3>
                <p id="genesis-galeria" className="scroll-mt-32 mt-2 text-center text-xs leading-relaxed text-white">Itens da coleção aguardando foto. Nada foi duplicado — cada espaço é único.</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {["02", "03", "04", "05", "06"].map((n) => (
                    <article key={n} className="rounded-[16px] border-2 border-[#FF0000] bg-black px-3 py-4 text-center">
                      <div className="mx-auto flex h-[92px] items-center justify-center rounded-[12px] border border-[#FF0000] bg-[#0a0a0a]">
                        <Eye className="h-6 w-6 text-[#FF2222]" aria-hidden />
                      </div>
                      <h4 className="mt-3 text-[13px] font-bold uppercase leading-tight">Espaço reservado {n}</h4>
                      <p className="mt-1 text-[11px] leading-relaxed text-white">Item da coleção<br />Aguardando foto</p>
                    </article>
                  ))}
                  <div className="col-span-2 rounded-[16px] border-2 border-[#FF0000] bg-[#FF0000] px-4 py-3 text-center">
                    <p className="text-xs font-bold uppercase tracking-[0.08em] text-black">Genesis • 01 ocupada + 05 aguardando foto</p>
                  </div>
                </div>
              </div>

              <div id="genesis-atividade" className="scroll-mt-32 mt-6 rounded-[16px] border-2 border-[#FF0000] bg-black px-4 py-4">
                <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#FF2222]">Atividade</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-white">Exposição da Genesis recuperada, reunida nesta página com o Museu Digital e o Complemento — sem repetir menu, mural ou Esquadrão.</p>
              </div>

              <div id="genesis-colecao" className="scroll-mt-32 mt-4 rounded-[16px] border-2 border-black bg-[#FF0000] px-4 py-4 text-center">
                <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-black">Sobre a Coleção</h3>
                <p className="mt-2 text-[13px] font-bold leading-relaxed text-black">CRYPY — uma coleção, várias portas de entrada. Genesis, Museu e Complemento juntos, na mesma página.</p>
              </div>
            </div>
          </section>

          {/* 2 — MUSEU DIGITAL */}
          <section id="museu" className="scroll-mt-32 overflow-hidden rounded-[22px] border-2 border-[#FF0000] bg-black">
            <div className="px-4 pt-6 pb-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#FF2222]">Museu Digital</p>
              <h2 className="mt-2 text-[clamp(30px,8.5vw,42px)] font-bold uppercase leading-[1.02]">GUARDIÃO<br /><span className="text-[#FF2222]">DO UNIVERSO</span></h2>
              <p className="mt-3 text-[13px] leading-relaxed text-white">Arte visual do universo CRYPY: um guardião tecnológico que abriga uma galáxia e representa a conexão entre seus integrantes.</p>
            </div>
            <div className="px-4 pb-5">
              <article className="overflow-hidden rounded-[18px] border-2 border-[#FF0000] bg-black">
                <div className="flex h-[200px] flex-col items-center justify-center gap-2 bg-[#0a0a0a] px-4 text-center">
                  <Shield className="h-8 w-8 text-[#FF2222]" aria-hidden />
                  <p className="text-sm font-bold uppercase tracking-[0.08em]">Guardião • Aguardando foto</p>
                  <p className="text-xs leading-relaxed text-white">Sem foto sobrando — a única foto do projeto está no Mural e não foi duplicada aqui.</p>
                  <button type="button" onClick={() => scrollToId("mural")} className="mt-1 rounded-full border-2 border-[#FF0000] bg-black px-4 py-2 text-[11px] font-bold uppercase tracking-[0.06em] text-white hover:bg-[#220000]">Ver guardião no Mural</button>
                </div>
                <div className="flex items-center gap-3 px-4 py-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#FF0000] bg-[#220000]"><Shield className="h-5 w-5 text-[#FF2222]" aria-hidden /></span>
                  <div>
                    <h3 className="text-base font-bold uppercase leading-tight">Guardião • Peça do Museu</h3>
                    <p className="text-xs text-white">Personagem intacto • Arte original da coleção</p>
                  </div>
                </div>
              </article>
              <p className="mt-3 text-center text-xs leading-relaxed text-white">O guardião abre a porta do Museu Digital. A galáxia no peito liga cada integrante do Esquadrão.</p>
            </div>
          </section>

          {/* 3 — COMPLEMENTO NFT */}
          <section id="complemento" className="scroll-mt-32 overflow-hidden rounded-[22px] border-2 border-[#FF0000] bg-black">
            <div className="bg-[#FF0000] px-4 py-5 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-black">Complemento • Exposição NFT</p>
              <h2 className="mt-2 text-[clamp(26px,7.5vw,36px)] font-bold uppercase leading-[1.05] text-black">ESQUADRÃO CRYPY<br />— NFT COLLECTION</h2>
            </div>
            <div className="px-4 pt-5 pb-5">
              <p className="text-center text-[14px] leading-relaxed text-white">Conteúdo complementar incorporado à CRYPYPASTA.</p>
              <p className="mt-2 text-center text-xs text-white">7 integrantes • #04 ao #10 • Toque em Ver Detalhes para abrir cada ficha.</p>
              <div className="mt-5 flex flex-col gap-3">
                {MEMBERS.map((m) => (
                  <article key={m.num} className="flex items-center gap-3 rounded-[16px] border-2 border-[#FF0000] bg-black px-3 py-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FF0000] text-sm font-bold text-black">{m.num}</span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[15px] font-bold uppercase leading-tight">{m.name} {m.num}</h3>
                      <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF2222]">{m.rarity}</p>
                      <p className="mt-0.5 truncate text-xs text-white">{m.trait}</p>
                    </div>
                    <button type="button" onClick={() => setSelected(m)} className="shrink-0 rounded-full border-2 border-[#FF0000] bg-black px-3 py-2 text-[11px] font-bold uppercase tracking-[0.06em] text-white hover:bg-[#220000]">Ver Detalhes</button>
                  </article>
                ))}
              </div>
              <div className="mt-4 rounded-[14px] border-2 border-black bg-[#FF0000] px-4 py-3 text-center">
                <p className="text-xs font-bold uppercase tracking-[0.06em] text-black">Complemento • #04 — #10 • Sem duplicar o Esquadrão</p>
              </div>
            </div>
          </section>
        </main>

        {/* ÚNICO Voltar ao Topo no final */}
        <footer className="px-4 pt-2 pb-4 text-center">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="inline-flex items-center gap-2 rounded-full bg-[#FF0000] px-6 py-3 text-sm font-bold uppercase tracking-[0.08em] text-black hover:bg-[#FF2222]">
            <ChevronUp className="h-4 w-4" aria-hidden /> Voltar ao Topo
          </button>
          <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-white">CRYPY • Genesis • Museu • Complemento</p>
        </footer>
      </div>

      {/* MODAL Detalhes */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 sm:items-center" role="presentation" onClick={() => setSelected(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-full max-w-[440px] rounded-[22px] border-2 border-[#FF0000] bg-black p-5 shadow-[0_0_40px_rgba(255,0,0,0.35)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF2222]">Ficha • {selected.rarity}</p>
                <h3 id="modal-title" className="mt-1 text-2xl font-bold uppercase leading-tight">{selected.name} {selected.num}</h3>
              </div>
              <button type="button" aria-label="Fechar detalhes" onClick={() => setSelected(null)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#FF0000] bg-black text-white hover:bg-[#220000]"><X className="h-4 w-4" aria-hidden /></button>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-[14px] border border-[#FF0000] bg-[#0a0a0a] px-4 py-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FF0000] text-sm font-bold text-black">{selected.num}</span>
              <p className="text-[13px] font-bold uppercase leading-snug">{selected.trait}</p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white">{selected.desc}</p>
            <p className="mt-3 text-xs leading-relaxed text-white">Conteúdo complementar incorporado à CRYPYPASTA. Personagem mantido sem alteração.</p>
            <button type="button" onClick={() => setSelected(null)} className="mt-5 w-full rounded-full bg-[#FF0000] py-3 text-sm font-bold uppercase tracking-[0.08em] text-black hover:bg-[#FF2222]">Fechar</button>
          </div>
        </div>
      )}
    </div>
  );
}
