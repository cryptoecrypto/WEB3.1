/* CRYPY WEB3.1 — recuperação do MENU e REGEDIT (somente pastas com inicial maiúscula) */
(() => {
  "use strict";
  if (window.__CRYPY_REGEDIT_MENU_V1__) return;
  window.__CRYPY_REGEDIT_MENU_V1__ = true;

  const TREE_URL = "/crypy-tree-main.json?v=20261207-regedit1";
  const MENU_URL = "/web3.1/assets/data/crypy-menu-superior-13-html.json?v=20261207-regedit1";
  const style = document.createElement("style");
  style.textContent = `
    #crypy-nav-launcher{position:fixed;right:16px;top:16px;z-index:2147483000;display:flex;gap:8px}
    .crypy-nav-btn{border:1px solid #00ff88;border-radius:10px;background:#06110c;color:#eafff2;padding:10px 14px;font:800 11px/1.2 system-ui;letter-spacing:.12em;box-shadow:0 0 18px #00ff8840;cursor:pointer}
    #crypy-regedit-panel,#crypy-main-menu-panel{position:fixed;z-index:2147482999;top:64px;bottom:16px;width:min(340px,calc(100vw - 28px));overflow:auto;background:#050b08f5;color:#eafff2;border:1px solid #00ff8877;border-radius:14px;box-shadow:0 18px 60px #000c;padding:14px;font:12px/1.45 system-ui;display:none}
    #crypy-regedit-panel{left:14px}#crypy-main-menu-panel{right:14px}
    .crypy-panel-title{color:#00ff88;font-weight:900;letter-spacing:.13em;margin:2px 0 12px}
    .crypy-tree-row{display:flex;align-items:center;gap:7px;padding:6px 4px;border-bottom:1px solid #ffffff12}
    .crypy-tree-toggle{width:22px;height:22px;border:1px solid #286b48;border-radius:5px;background:#0b1b12;color:#9dffc2;cursor:pointer}
    .crypy-tree-name{color:#eafff2;text-align:left;background:none;border:0;font:700 11px system-ui;cursor:pointer;overflow-wrap:anywhere}
    .crypy-tree-children{margin-left:15px;border-left:1px solid #286b48;padding-left:7px}
    .crypy-tree-empty{color:#8eb59d;padding:10px 4px}
    .crypy-menu-link{display:block;color:#eafff2;text-decoration:none;padding:10px 8px;margin:5px 0;border:1px solid #245b3b;border-radius:8px;background:#0b1b12;font-weight:800}
    .crypy-menu-link:hover,.crypy-tree-name:hover{color:#00ff88}
    @media(max-width:767px){#crypy-nav-launcher{top:auto;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));flex-direction:column}.crypy-nav-btn{padding:11px 13px}#crypy-regedit-panel,#crypy-main-menu-panel{top:12px;bottom:140px;width:min(340px,calc(100vw - 24px))}}
  `;
  document.head.appendChild(style);

  const launcher = document.createElement("div");
  launcher.id = "crypy-nav-launcher";
  launcher.innerHTML = '<button class="crypy-nav-btn" id="crypy-menu-open" type="button">MENU</button><button class="crypy-nav-btn" id="crypy-tree-open" type="button">REGEDIT · ÁRVORE</button>';
  const menu = document.createElement("aside");
  menu.id = "crypy-main-menu-panel";
  menu.innerHTML = '<div class="crypy-panel-title">COLMEIA · MENU PRINCIPAL</div><div id="crypy-menu-links">Carregando menu…</div>';
  const tree = document.createElement("aside");
  tree.id = "crypy-regedit-panel";
  tree.innerHTML = '<div class="crypy-panel-title">EXPLORADOR · REGEDIT</div><div id="crypy-tree-content">Carregando pastas…</div>';
  document.body.append(launcher, menu, tree);

  const closePanels = () => { menu.style.display = "none"; tree.style.display = "none"; };
  document.getElementById("crypy-menu-open").addEventListener("click", () => {
    const open = menu.style.display !== "block"; closePanels(); menu.style.display = open ? "block" : "none";
  });
  document.getElementById("crypy-tree-open").addEventListener("click", () => {
    const open = tree.style.display !== "block"; closePanels(); tree.style.display = open ? "block" : "none";
  });

  const startsUpper = value => {
    const first = Array.from(value || "")[0] || "";
    return first !== first.toLocaleLowerCase("pt-BR") && first === first.toLocaleUpperCase("pt-BR");
  };
  function buildTree(entries) {
    const root = {name:"", path:"", children:new Map()};
    const dirs = entries.filter(e => e.type === "tree" && typeof e.path === "string").sort((a,b)=>a.path.localeCompare(b.path,"pt-BR"));
    dirs.forEach(entry => {
      const parts = entry.path.split("/");
      let visibleParent = root;
      let full = "";
      parts.forEach(part => {
        full = full ? full + "/" + part : part;
        if (!startsUpper(part)) return;
        if (!visibleParent.children.has(part)) visibleParent.children.set(part,{name:part,path:full,children:new Map()});
        visibleParent = visibleParent.children.get(part);
      });
    });
    return root;
  }
  function renderNodes(parent, container) {
    const nodes = Array.from(parent.children.values()).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
    if (!nodes.length) { container.innerHTML = '<div class="crypy-tree-empty">Nenhuma subpasta com inicial maiúscula</div>'; return; }
    nodes.forEach(node => {
      const row = document.createElement("div"); row.className = "crypy-tree-row";
      const toggle = document.createElement("button"); toggle.className = "crypy-tree-toggle"; toggle.type = "button"; toggle.textContent = node.children.size ? "+" : "·";
      const name = document.createElement("button"); name.className = "crypy-tree-name"; name.type = "button"; name.textContent = node.name; name.title = node.path;
      const children = document.createElement("div"); children.className = "crypy-tree-children"; children.style.display = "none";
      toggle.addEventListener("click",()=>{const open=children.style.display==="none";children.style.display=open?"block":"none";toggle.textContent=open?"−":"+";});
      name.addEventListener("click",()=>{if(node.children.size)toggle.click();});
      row.append(toggle,name); container.append(row);
      if(node.children.size){container.append(children);renderNodes(node,children);}
    });
  }
  Promise.all([
    fetch(TREE_URL,{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Árvore HTTP "+r.status);return r.json();}),
    fetch(MENU_URL,{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Menu HTTP "+r.status);return r.json();})
  ]).then(([treeData,menuData])=>{
    const treeRoot=buildTree(treeData.entries||[]);
    renderNodes(treeRoot,document.getElementById("crypy-tree-content"));
    const links=document.getElementById("crypy-menu-links");links.innerHTML="";
    (menuData.groups||[]).forEach(group=>{
      const page=(group.pages||[]).find(p=>p&&p.path);
      const a=document.createElement("a");a.className="crypy-menu-link";a.textContent=group.name||group.folder||"PORTAL";
      if(page)a.href="/web3.1/"+page.path.replace(/^\/+/, "");
      else a.href="/web3.1/"+(group.folder||"");
      links.append(a);
    });
    if(!links.children.length)links.textContent="Nenhuma categoria disponível.";
  }).catch(error=>{
    document.getElementById("crypy-tree-content").textContent="Falha ao carregar árvore: "+error.message;
    document.getElementById("crypy-menu-links").textContent="Falha ao carregar menu: "+error.message;
    window.__CRYPY_REGEDIT_MENU_ERROR__=String(error);
  });
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closePanels();});
})();