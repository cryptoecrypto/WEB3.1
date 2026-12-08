/* CRYPY WEB3.1 — MENU OFICIAL + REGEDIT DE PASTAS MAIÚSCULAS */
(() => {
  "use strict";
  if (window.__CRYPY_REGEDIT_MENU_V2__) return;
  window.__CRYPY_REGEDIT_MENU_V2__ = true;

  const TREE_URL = "/crypy-tree-main.json?v=20261207-tree-visibility-v1";
  const MENU_URL = "/web3.1/assets/data/crypy-menu-superior-13-html.json?v=20261207-folder-access-v2";
  const style = document.createElement("style");
  style.textContent = `
    #crypy-nav-launcher-v2{position:fixed;left:16px;right:16px;top:12px;z-index:2147483000;display:flex;justify-content:flex-start;gap:10px;flex-wrap:wrap}
    .crypy-nav-btn-v2{border:1px solid #00ff88;border-radius:10px;background:#06110c;color:#eafff2;padding:10px 14px;font:900 11px/1.2 Michroma,system-ui,sans-serif;letter-spacing:.1em;box-shadow:0 0 18px #00ff8840;cursor:pointer}
    #crypy-menu-open-v2{background:#f5c400;color:#090909;border-color:#ffe56a;box-shadow:0 0 20px #f5c40055}
    #crypy-regedit-panel-v2,#crypy-main-menu-panel-v2{position:fixed;z-index:2147482999;top:68px;bottom:86px;overflow:auto;background:#050b08f5;color:#eafff2;border:1px solid #00ff8877;border-radius:14px;box-shadow:0 18px 60px #000c;padding:14px;font:12px/1.45 Michroma,system-ui,sans-serif;display:none;backdrop-filter:blur(12px)}
    #crypy-regedit-panel-v2{left:14px;width:clamp(250px,25vw,390px);max-width:calc(100vw - 110px)}#crypy-main-menu-panel-v2{left:calc(clamp(250px,25vw,390px) + 28px);right:86px;width:auto;border-color:#f5c40099}
    .crypy-panel-title-v2{color:#00ff88;font-weight:900;letter-spacing:.12em;margin:2px 0 12px}
    #crypy-main-menu-panel-v2 .crypy-panel-title-v2{color:#ffe16a}
    .crypy-tree-row-v2{display:flex;align-items:center;gap:7px;padding:5px 4px;border-bottom:1px solid #ffffff12}
    .crypy-tree-toggle-v2{width:23px;height:23px;border:1px solid #286b48;border-radius:5px;background:#0b1b12;color:#9dffc2;cursor:pointer}
    .crypy-tree-name-v2{color:#eafff2;text-align:left;background:none;border:0;font:700 11px Michroma,system-ui,sans-serif;cursor:pointer;overflow-wrap:anywhere}
    .crypy-tree-children-v2{margin-left:15px;border-left:1px solid #286b48;padding-left:7px}
    .crypy-tree-empty-v2{color:#8eb59d;padding:10px 4px}
    .crypy-tree-file-v2{display:block;color:#a8e8c0;text-decoration:none;padding:6px 8px;margin:3px 0 3px 12px;border-left:1px solid #286b48;font:10px/1.4 system-ui,sans-serif;overflow-wrap:anywhere}
    .crypy-tree-file-v2:hover{color:#00ff88;text-decoration:underline}
    .crypy-menu-group-v2{border:1px solid #7a671c;border-radius:8px;margin:6px 0;background:#171406}
    .crypy-menu-group-v2>summary{cursor:pointer;color:#ffe16a;padding:9px;font-weight:900;letter-spacing:.04em}
    .crypy-menu-link-v2{display:block;color:#eafff2;text-decoration:none;padding:8px 10px;margin:4px 7px;border:1px solid #3c3518;border-radius:7px;background:#0b100b;font-weight:700;overflow-wrap:anywhere}
    .crypy-menu-link-v2:hover,.crypy-tree-name-v2:hover{color:#00ff88}
    .crypy-menu-meta-v2{font-size:10px;color:#91a99a;padding:5px 8px}
    @media(max-width:767px){
      #crypy-nav-launcher-v2{left:8px;right:8px;top:8px;bottom:auto;gap:6px;flex-direction:row}
      .crypy-nav-btn-v2{padding:9px 10px;font-size:9px}
      #crypy-regedit-panel-v2,#crypy-main-menu-panel-v2{top:58px;bottom:calc(82px + env(safe-area-inset-bottom,0px));width:calc(50vw - 14px);min-width:0;max-width:none;padding:9px}
      #crypy-regedit-panel-v2{left:8px;right:auto}
      #crypy-main-menu-panel-v2{right:8px;left:auto}
      .crypy-tree-name-v2{font-size:9px}
      .crypy-menu-link-v2{font-size:10px;padding:7px}
    }
    @media(max-width:380px){
      #crypy-regedit-panel-v2,#crypy-main-menu-panel-v2{width:calc(50vw - 12px);padding:7px}
      .crypy-panel-title-v2{font-size:10px}
    }
  `;
  document.head.appendChild(style);

  const launcher=document.createElement("div");
  launcher.id="crypy-nav-launcher-v2";
  launcher.innerHTML='<button class="crypy-nav-btn-v2" id="crypy-menu-open-v2" type="button">MENU</button><button class="crypy-nav-btn-v2" id="crypy-tree-open-v2" type="button">REGEDIT · ÁRVORE</button>';
  const menu=document.createElement("aside");
  menu.id="crypy-main-menu-panel-v2";
  menu.innerHTML='<div class="crypy-panel-title-v2">COLMEIA · 13 ÁREAS OFICIAIS</div><div id="crypy-menu-links-v2">Carregando menu…</div>';
  const tree=document.createElement("aside");
  tree.id="crypy-regedit-panel-v2";
  tree.innerHTML='<div class="crypy-panel-title-v2">EXPLORADOR · REGEDIT</div><div id="crypy-tree-content-v2">Carregando pastas…</div>';
  document.body.append(launcher,menu,tree);

  const closePanels=()=>{menu.style.display="none";tree.style.display="none";};
  document.getElementById("crypy-menu-open-v2").addEventListener("click",()=>{menu.style.display=menu.style.display==="block"?"none":"block";});
  document.getElementById("crypy-tree-open-v2").addEventListener("click",()=>{tree.style.display=tree.style.display==="block"?"none":"block";});

  const startsUpper=value=>{
    const first=Array.from(value||"")[0]||"";
    return first!==first.toLocaleLowerCase("pt-BR")&&first===first.toLocaleUpperCase("pt-BR");
  };
  function buildTree(entries){
    const root={name:"",path:"",children:new Map(),files:[]};
    const hidden=/(^|\\/)(memory-boost|hd-baby|hd-memory|relogio-mundial|node_modules|\\.git)(\\/|$)/i;
    const hiddenTopFolders=new Set([
      "BABY-IA","BIOGRAFIA","CONTATO","CRYPY-13-CHATBOOTS","CRYPY-COIN",
      "CRYPY-GAMES-ARCADE","CRYPY-LEGENDS","ESQUADRÃO-DAS-CORES","NFT-COLLECTION"
    ]);
    const normalize=value=>String(value||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLocaleUpperCase("pt-BR");
    const albumPrefix="web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA/";
    const artPrefix="web3.1/ART-FIGURE-MARKETPLACE/";
    const artAllowed=new Set(["art-figure-esquadrao-sentinela.html","art-figure.html","ESQUADRÃO.html"].map(normalize));
    const isHiddenFolder=path=>path.split("/").some(part=>hiddenTopFolders.has(normalize(part)));
    const isAllowedSpecialPage=path=>{
      if(path.startsWith(albumPrefix))return normalize(path.slice(albumPrefix.length))===normalize("wallpaper.html");
      if(path.startsWith(artPrefix))return artAllowed.has(normalize(path.slice(artPrefix.length)));
      return true;
    };
    const htmlEntries=entries.filter(e=>(e.type==="blob"||e.type==="file")&&typeof e.path==="string"&&/\\.html?$/i.test(e.path)&&!hidden.test(e.path)&&!isHiddenFolder(e.path)&&isAllowedSpecialPage(e.path));
    const ensureFolder=(parent,name,path)=>{
      if(!parent.children.has(name))parent.children.set(name,{name,path,children:new Map(),files:[]});
      return parent.children.get(name);
    };
    htmlEntries.sort((a,b)=>a.path.localeCompare(b.path,"pt-BR")).forEach(entry=>{
      let visibleParent=root,full="";
      const parts=entry.path.split("/");
      parts.forEach((part,index)=>{
        full=full?full+"/"+part:part;
        if(index===parts.length-1){
          if(visibleParent!==root)visibleParent.files.push({name:part,path:entry.path});
          return;
        }
        if(startsUpper(part))visibleParent=ensureFolder(visibleParent,part,full);
      });
    });
    const indexFolder=ensureFolder(root,"INDEX PRINCIPAIS","");
    ["index.html","index2.html","index3.html","index4.html","index5.html","index6.html","index7.html","index8.html","index9.html"].forEach(name=>{
      if(!indexFolder.files.some(file=>file.path===name))indexFolder.files.push({name,path:name});
    });
    return root;
  }
  function renderNodes(parent,container){
    const nodes=Array.from(parent.children.values()).sort((a,b)=>a.name==="INDEX PRINCIPAIS"?-1:b.name==="INDEX PRINCIPAIS"?1:a.name.localeCompare(b.name,"pt-BR"));
    if(!nodes.length){container.innerHTML='<div class="crypy-tree-empty-v2">Nenhuma pasta com inicial maiúscula neste nível</div>';return;}
    nodes.forEach(node=>{
      const row=document.createElement("div");row.className="crypy-tree-row-v2";
      const hasContent=node.children.size>0||node.files.length>0;
      const toggle=document.createElement("button");toggle.className="crypy-tree-toggle-v2";toggle.type="button";toggle.textContent=hasContent?"+":"·";toggle.disabled=!hasContent;
      const name=document.createElement("button");name.className="crypy-tree-name-v2";name.type="button";name.textContent="📁 "+node.name;name.title=node.path;
      const children=document.createElement("div");children.className="crypy-tree-children-v2";children.style.display="none";
      node.files.sort((a,b)=>a.name.localeCompare(b.name,"pt-BR")).forEach(file=>{
        const link=document.createElement("a");link.className="crypy-tree-file-v2";
        link.href="/"+file.path.split("/").map(encodeURIComponent).join("/");
        link.textContent="📄 "+file.name;link.title=file.path;children.append(link);
      });
      toggle.addEventListener("click",()=>{const open=children.style.display==="none";children.style.display=open?"block":"none";toggle.textContent=open?"−":"+";});
      name.addEventListener("click",()=>{if(hasContent)toggle.click();});
      row.append(toggle,name);container.append(row);
      if(hasContent){container.append(children);if(node.children.size)renderNodes(node,children);}
    });
  }
  function renderMenu(data){
    const links=document.getElementById("crypy-menu-links-v2");links.replaceChildren();
    (data.groups||[]).forEach(group=>{
      const details=document.createElement("details");details.className="crypy-menu-group-v2";
      const summary=document.createElement("summary");summary.textContent=group.name||group.folder||"ÁREA";details.append(summary);
      const pages=(group.pages||[]).filter(page=>page&&page.path&&/\.html?$/i.test(page.path));
      pages.forEach(page=>{
        const a=document.createElement("a");a.className="crypy-menu-link-v2";a.href="/web3.1/"+page.path.split("/").map(encodeURIComponent).join("/");
        a.textContent=page.label||page.path.split("/").pop();a.title=page.path;details.append(a);
      });
      const meta=document.createElement("div");meta.className="crypy-menu-meta-v2";meta.textContent=pages.length+" páginas HTML";details.append(meta);
      links.append(details);
    });
    if(!links.children.length)links.textContent="Nenhuma área disponível.";
  }
  Promise.all([
    fetch(TREE_URL,{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Árvore HTTP "+r.status);return r.json();}),
    fetch(MENU_URL,{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Menu HTTP "+r.status);return r.json();})
  ]).then(([treeData,menuData])=>{
    renderNodes(buildTree(treeData.entries||[]),document.getElementById("crypy-tree-content-v2"));
    renderMenu(menuData);
    window.__CRYPY_REGEDIT_MENU_STATUS__={tree:"loaded",menu:"loaded",folders:(treeData.entries||[]).filter(e=>e.type==="tree").length,htmlFiles:(treeData.entries||[]).filter(e=>(e.type==="blob"||e.type==="file")&&/\.html?$/i.test(e.path||"")).length,areas:(menuData.groups||[]).length};
  }).catch(error=>{
    document.getElementById("crypy-tree-content-v2").textContent="Falha ao carregar árvore: "+error.message;
    document.getElementById("crypy-menu-links-v2").textContent="Falha ao carregar menu: "+error.message;
    window.__CRYPY_REGEDIT_MENU_ERROR__=String(error);
  });
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closePanels();});
})();
