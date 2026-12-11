(() => {
  "use strict";
  if (window.__CRYPY_MOBILE_MENU_V1__) return;
  window.__CRYPY_MOBILE_MENU_V1__ = true;

  const items = [
    { label: "INDEX 1 · HOME", icon: "⌂", href: "/index.html" },
    { label: "INDEX 2", icon: "▦", href: "/index2.html" },
    { label: "INDEX 3", icon: "▦", href: "/index3.html" },
    { label: "INDEX 4", icon: "▦", href: "/index4.html" },
    { label: "INDEX 5", icon: "▦", href: "/index5.html" },
    { label: "INDEX 6", icon: "▦", href: "/index6.html" },
    { label: "INDEX 7", icon: "▦", href: "/index7.html" },
    { label: "INDEX 8", icon: "▦", href: "/index8.html" },
    { label: "INDEX 9", icon: "▦", href: "/index9.html" },
    { label: "BABY LIVE", icon: "✺", href: "/web3.1/BABY-IA/BABY%20LIVE.html" },
    { label: "CRYPY-BEE-ADVENTURE", icon: "🐝", href: "/web3.1/CRYPY-BEE/crypy-bee-adventure.html" },
    { label: "BEE QUEEN", icon: "♛", href: "/web3.1/CRYPY-BEE/COMEIA-BEE-WEB3.1.html" },
    { label: "EVOLUÇÃO DAS ABELHAS", icon: "🐝", action: "evolution" },
    { label: "CONFIGURAÇÕES", icon: "⚙", action: "settings" },
    { label: "PERFORMANCE DAS ABELHAS", icon: "⚡", action: "performance" }
  ];


  const style = document.createElement("style");
  style.id = "crypy-mobile-menu-style";
  style.textContent = `
    @media(min-width:768px){
      #crypy-mobile-menu-root{display:block;position:fixed;inset:0;z-index:2147482500;pointer-events:none;font-family:"Segoe UI",system-ui,sans-serif}
      #crypy-mobile-menu-trigger{pointer-events:auto;position:fixed;top:18px;right:22px;min-height:42px;padding:0 16px;border:1px solid #00ff41;border-radius:12px;background:#07130df2;color:#eafff3;box-shadow:0 10px 35px #000a,0 0 16px #00ff4122;font-size:11px;font-weight:900;letter-spacing:.08em;display:flex;align-items:center;gap:9px;cursor:pointer}
      #crypy-mobile-menu-trigger .crypy-mobile-menu-mark{color:#00ff41;font-size:19px}
      #crypy-mobile-menu-sheet{pointer-events:auto;position:fixed;top:70px;right:22px;left:auto;bottom:auto;width:min(480px,calc(100vw - 44px));max-height:min(78vh,720px);overflow:auto;padding:16px;border:1px solid #00ff41;border-radius:18px;background:linear-gradient(145deg,#111d28f5,#06110cf7);color:#eafff3;box-shadow:0 24px 70px #000c,0 0 28px #00ff4118;backdrop-filter:blur(22px);transform:translateY(-8px) scale(.98);opacity:0;visibility:hidden;transition:opacity .18s ease,transform .18s ease,visibility .18s}
      #crypy-mobile-menu-root[data-open="true"] #crypy-mobile-menu-sheet{opacity:1;visibility:visible;transform:translateY(0) scale(1)}
      #crypy-mobile-menu-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 14px}
      #crypy-mobile-menu-head strong{font-size:12px;letter-spacing:.14em;color:#00ff41}
      #crypy-mobile-menu-close{border:1px solid #28523b;border-radius:9px;background:#10221b;color:inherit;padding:7px 11px;font-weight:800;cursor:pointer}
      #crypy-mobile-menu-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
      .crypy-mobile-menu-item{min-width:0;min-height:82px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:10px 7px;border:1px solid #29483a;border-radius:12px;background:#101e19;color:#eafff3;font-size:10px;font-weight:900;line-height:1.25;text-align:center;overflow-wrap:anywhere;cursor:pointer;transition:transform .14s,border-color .14s,background .14s}
      .crypy-mobile-menu-item:hover{transform:translateY(-2px);border-color:#00ff41;background:#142b20}
      .crypy-mobile-menu-item .menu-icon{font-size:24px;line-height:1;color:#00ff41}
      #crypy-mobile-menu-note{margin:12px 2px 0;color:#91b9a0;font-size:10px;line-height:1.4;text-align:center}
      #crypy-bee-performance{display:none;margin-top:12px;padding:14px;border:1px solid #00ff41;border-radius:14px;background:linear-gradient(145deg,#101d29f2,#07130df5);box-shadow:inset 0 1px 0 #ffffff12}
      #crypy-bee-performance[data-open="true"]{display:block}
      #crypy-bee-performance h3{margin:0 0 10px;color:#00ff41;font-size:11px;letter-spacing:.1em}
      #crypy-bee-profiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .crypy-bee-profile{min-height:58px;border:1px solid #334b5e;border-radius:10px;background:#172535;color:#eaf4ff;font-size:10px;font-weight:900;text-align:left;padding:9px;cursor:pointer}
      .crypy-bee-profile[aria-pressed="true"]{border-color:#00ff41;background:#0c2b20;box-shadow:inset 0 0 0 1px #00ff4155}
      .crypy-bee-profile small{display:block;margin-top:4px;color:#9fb4c6;font-size:9px;font-weight:500}
    }

    #crypy-mobile-menu-root{display:none}
    @media(max-width:767px){
      #crypy-mobile-menu-root{display:block;position:fixed;inset:auto 0 0;z-index:2147482500;pointer-events:none;font-family:system-ui,sans-serif}
      #crypy-mobile-menu-trigger{pointer-events:auto;position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));min-height:48px;padding:0 13px;border:1px solid var(--crypy-accent,#00ff88);border-radius:999px;background:var(--crypy-panel,#07130d);color:var(--crypy-text,#eafff3);box-shadow:0 8px 30px #000b,0 0 18px color-mix(in srgb,var(--crypy-accent,#00ff88) 28%,transparent);font-size:11px;font-weight:900;letter-spacing:.06em;cursor:pointer;display:flex;align-items:center;gap:9px}
      #crypy-mobile-menu-trigger .crypy-mobile-menu-mark{color:var(--crypy-accent,#00ff88);font-size:22px;line-height:1}
      #crypy-mobile-menu-sheet{pointer-events:auto;position:fixed;left:10px;right:10px;bottom:calc(76px + env(safe-area-inset-bottom,0px));width:auto;max-width:520px;margin:0 auto;max-height:min(70dvh,620px);overflow:auto;padding:12px;border:1px solid var(--crypy-accent,#00ff88);border-radius:20px;background:color-mix(in srgb,var(--crypy-panel,#07130d) 96%,black);color:var(--crypy-text,#eafff3);box-shadow:0 18px 60px #000d;backdrop-filter:blur(18px);transform:translateY(12px);opacity:0;visibility:hidden;transition:opacity .18s ease,transform .18s ease,visibility .18s}
      #crypy-mobile-menu-root[data-open="true"] #crypy-mobile-menu-sheet{opacity:1;visibility:visible;transform:translateY(0)}
      #crypy-mobile-menu-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px}
      #crypy-mobile-menu-head strong{font-size:12px;letter-spacing:.13em;color:var(--crypy-accent,#00ff88)}
      #crypy-mobile-menu-close{border:1px solid var(--crypy-line,#245b38);border-radius:9px;background:var(--crypy-surface,#10221b);color:inherit;padding:7px 11px;font-weight:800}
      #crypy-mobile-menu-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
      .crypy-mobile-menu-item{min-width:0;min-height:74px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:9px 5px;border:1px solid var(--crypy-line,#245b38);border-radius:13px;background:var(--crypy-surface,#10221b);color:var(--crypy-text,#eafff3);font-size:10px;font-weight:900;line-height:1.25;text-align:center;overflow-wrap:anywhere;word-break:normal;cursor:pointer;transition:transform .14s,border-color .14s,background .14s}
      .crypy-mobile-menu-item:active{transform:scale(.96);border-color:var(--crypy-accent,#00ff88)}
      .crypy-mobile-menu-item .menu-icon{font-size:23px;line-height:1;color:var(--crypy-accent,#00ff88)}
      #crypy-mobile-menu-note{margin:11px 2px 0;color:var(--crypy-muted,#91b9a0);font-size:10px;line-height:1.4;text-align:center}
      #crypy-bee-performance{display:none;margin-top:10px;padding:12px;border:1px solid var(--crypy-accent,#00ff88);border-radius:14px;background:linear-gradient(145deg,#101d29f2,#07130df5);box-shadow:inset 0 1px 0 #ffffff12}
      #crypy-bee-performance[data-open="true"]{display:block}
      #crypy-bee-performance h3{margin:0 0 9px;color:var(--crypy-accent,#00ff88);font-size:11px;letter-spacing:.1em}
      #crypy-bee-profiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
      .crypy-bee-profile{min-height:52px;border:1px solid #334b5e;border-radius:10px;background:#172535;color:#eaf4ff;font-size:10px;font-weight:900;text-align:left;padding:8px;cursor:pointer}
      .crypy-bee-profile[aria-pressed="true"]{border-color:#00ff88;background:#0c2b20;box-shadow:inset 0 0 0 1px #00ff8855}
      .crypy-bee-profile small{display:block;margin-top:4px;color:#9fb4c6;font-size:9px;font-weight:500}

      @media(max-width:360px){#crypy-mobile-menu-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.crypy-mobile-menu-item{min-height:68px}}
    }
    @media(max-width:767px){#crypy-hive-evolution-launcher,#crypy-settings-open{display:none!important}}
    @media(prefers-reduced-motion:reduce){#crypy-mobile-menu-sheet,.crypy-mobile-menu-item{transition:none!important}}
  `;
  document.head.append(style);

  const root = document.createElement("div");
  root.id = "crypy-mobile-menu-root";
  root.dataset.open = "false";
  root.innerHTML = `
    <button id="crypy-mobile-menu-trigger" type="button" aria-expanded="false" aria-controls="crypy-mobile-menu-sheet">
      <span class="crypy-mobile-menu-mark" aria-hidden="true">☰</span><span>MENU</span>
    </button>
    <section id="crypy-mobile-menu-sheet" role="dialog" aria-label="Menu mobile WEB3.1" aria-modal="false">
      <div id="crypy-mobile-menu-head"><strong>COLMEIA · NAVEGAÇÃO MOBILE</strong><button id="crypy-mobile-menu-close" type="button">FECHAR ×</button></div>
      <nav id="crypy-mobile-menu-grid" aria-label="Menus principais"></nav>
      <section id="crypy-bee-performance" data-open="false" aria-label="Performance das Abelhas">
        <h3>PERFORMANCE · COLMEIA</h3>
        <div id="crypy-bee-profiles">
          <button class="crypy-bee-profile" type="button" data-bee-profile="minimum" aria-pressed="true">MÍNIMO<small>Máxima performance · efeitos reduzidos</small></button>
          <button class="crypy-bee-profile" type="button" data-bee-profile="medium" aria-pressed="false">MÉDIO<small>Efeitos moderados</small></button>
          <button class="crypy-bee-profile" type="button" data-bee-profile="high" aria-pressed="false">ALTO<small>RGB completo</small></button>
          <button class="crypy-bee-profile" type="button" data-bee-profile="nvidia-top" aria-pressed="false">NVIDIA TOP<small>Efeitos gráficos máximos</small></button>
        </div>
      </section>
      <p id="crypy-mobile-menu-note">Menu central da HOME · toque para abrir e recolher · navegação dentro da Colmeia</p>
    </section>`;
  document.body.append(root);

  const trigger = root.querySelector("#crypy-mobile-menu-trigger");
  const sheet = root.querySelector("#crypy-mobile-menu-sheet");
  const grid = root.querySelector("#crypy-mobile-menu-grid");

  function setOpen(open) {
    root.dataset.open = String(open);
    trigger.setAttribute("aria-expanded", String(open));
  }
  function visible(el) {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  }
  function findTarget(labels) {
    const candidates = Array.from(document.querySelectorAll("button,a,[role='button']"))
      .filter(el => !root.contains(el) && visible(el));
    for (const label of labels) {
      const exact = candidates.find(el => (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase() === label.toUpperCase());
      if (exact) return exact;
      const partial = candidates.find(el => {
        const text = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
        return text.includes(label.toUpperCase()) && text.length < 180;
      });
      if (partial) return partial;
    }
    return null;
  }
  function openPortalTree() {
    const target = findTarget(["EXPLORADOR · REGEDIT", "EXPLORADOR REGEDIT", "REGEDIT", "ÁRVORE DA COLMEIA", "ÁRVORE"]);
    if (target) { target.click(); return true; }
    return false;
  }
  function openSecurity() {
    const link = Array.from(document.querySelectorAll("a"))
      .find(el => visible(el) && /lucy[-_ ]?defender|lucy/i.test((el.innerText || "") + " " + (el.getAttribute("href") || "")));
    if (link) { link.click(); return true; }
    const target = findTarget(["LUCY-DEFENDER", "LUCY", "SEGURANÇA"]);
    if (target) { target.click(); return true; }
    return openPortalTree();
  }
  function runItem(item) {
    if (item.href) { window.location.assign(item.href); return true; }
    if (item.action === "performance") {
      const panel = root.querySelector("#crypy-bee-performance");
      if (panel) {
        panel.dataset.open = panel.dataset.open !== "true" ? "true" : "false";
        return true;
      }
      return false;
    }
    if (item.action === "evolution") {
      const launcher = document.getElementById("crypy-hive-evolution-launcher");
      if (launcher) { launcher.click(); return true; }
      return false;
    }
    if (item.action === "themes" || item.action === "settings") {
      const settings = document.getElementById("crypy-settings-open");
      const panel = document.getElementById("crypy-settings-hub");
      if (settings && panel) {
        if (panel.dataset.open !== "true") settings.click();
        if (item.action === "themes") {
          const leaf = panel.querySelector('[data-settings-item="themes"]');
          if (leaf) leaf.click();
        }
        return true;
      }
      return false;
    }
    if (item.action === "portals") return openPortalTree();
    if (item.action === "security") return openSecurity();
    const target = findTarget(item.targets || []);
    if (target) { target.click(); return true; }
    return openPortalTree();
  }

  items.forEach(item => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "crypy-mobile-menu-item";
    button.innerHTML = '<span class="menu-icon" aria-hidden="true"></span><span class="menu-label"></span>';
    button.querySelector(".menu-icon").textContent = item.icon;
    button.querySelector(".menu-label").textContent = item.label;
    button.addEventListener("click", () => {
      const ok = runItem(item);
      if (item.action === "performance") {
        if (!ok) root.querySelector("#crypy-mobile-menu-note").textContent = "Painel de performance indisponível nesta tela.";
        return;
      }
      setOpen(false);
      if (!ok) {
        const note = root.querySelector("#crypy-mobile-menu-note");
        note.textContent = item.label + " — atalho não localizado nesta tela; use PORTAIS para abrir pelo REGEDIT.";
      }
    });
    grid.append(button);
  });

  const profileButtons = Array.from(root.querySelectorAll("[data-bee-profile]"));
  const savedProfile = (() => { try { return localStorage.getItem("crypy.bee.performance.profile") || "minimum"; } catch { return "minimum"; } })();
  profileButtons.forEach(button => {
    const active = button.dataset.beeProfile === savedProfile;
    button.setAttribute("aria-pressed", String(active));
    button.addEventListener("click", () => {
      const profile = button.dataset.beeProfile;
      try { localStorage.setItem("crypy.bee.performance.profile", profile); } catch { /* armazenamento opcional */ }
      profileButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      window.dispatchEvent(new CustomEvent("crypy:bee-performance-change", { detail: { profile } }));
      const note = root.querySelector("#crypy-mobile-menu-note");
      note.textContent = "PERFIL APLICADO: " + button.textContent.replace(/\s+/g, " ").trim();
    });
  });
  trigger.addEventListener("click", () => setOpen(root.dataset.open !== "true"));
  root.querySelector("#crypy-mobile-menu-close").addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", event => { if (event.key === "Escape") setOpen(false); });
  document.addEventListener("click", event => {
    if (root.dataset.open === "true" && !root.contains(event.target)) setOpen(false);
  });
})();