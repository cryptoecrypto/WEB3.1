/* CRYPY WEB3.1 — MENU OFICIAL + REGEDIT DE PASTAS MAIÚSCULAS */
(() => {
  "use strict";
  if (window.__CRYPY_REGEDIT_MENU_V2__) return;
  window.__CRYPY_REGEDIT_MENU_V2__ = true;

  const TREE_URL = "/crypy-tree-main.json?v=20261209-tree-menu-dedup-v1";
  const MENU_URL = "/web3.1/assets/data/crypy-menu-superior-13-html.json?v=20261209-tree-menu-dedup-v1";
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
    .crypy-hive-dashboard-v1{margin:14px 0 4px;padding-top:12px;border-top:1px solid #8b741f}
    .crypy-hive-dashboard-title-v1{color:#ffe16a;font-weight:900;letter-spacing:.1em;font-size:12px;margin:0 0 10px}
    .crypy-hive-widget-v1{border:1px solid #63531b;border-radius:9px;margin:8px 0;background:#0b100b;overflow:hidden}
    .crypy-hive-widget-v1>summary{cursor:pointer;color:#ffe16a;padding:9px 10px;font-weight:900;font-size:10px;letter-spacing:.05em}
    .crypy-hive-widget-body-v1{padding:8px}
    .crypy-hive-chart-grid-v1{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
    .crypy-hive-chart-v1{min-width:0;border:1px solid #23412f;border-radius:7px;overflow:hidden;background:#050b08}
    .crypy-hive-chart-v1 strong{display:block;padding:6px 7px;color:#9dffc2;font-size:9px;letter-spacing:.06em}
    .crypy-hive-chart-v1 iframe{display:block;width:100%;height:142px;border:0;background:#050b08}
    .crypy-hive-news-v1{display:grid;gap:7px}
    .crypy-hive-news-item-v1{display:block;padding:8px;border:1px solid #263d2d;border-radius:7px;color:#eafff2;text-decoration:none;font:11px/1.4 system-ui,sans-serif}
    .crypy-hive-news-item-v1 small{display:block;color:#9db6a5;margin-top:4px;font-size:9px}
    .crypy-hive-shortcuts-v1{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
    .crypy-hive-shortcuts-v1 a{display:block;padding:8px 7px;border:1px solid #3c3518;border-radius:7px;background:#111208;color:#eafff2;text-decoration:none;font-size:10px;font-weight:700}
    .crypy-hive-shortcuts-v1 a:hover,.crypy-hive-news-item-v1:hover{border-color:#00ff88;color:#00ff88}
    .crypy-hive-museum-v1{display:grid;gap:8px}
    .crypy-hive-museum-v1 iframe{width:100%;height:260px;border:1px solid #263d2d;border-radius:7px;background:#050b08}
    .crypy-hive-note-v1{font:10px/1.4 system-ui,sans-serif;color:#91a99a}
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
  const normalizeName=value=>(value||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLocaleLowerCase("pt-BR").replace(/[^a-z0-9]+/g," ").trim();
  function buildTree(entries,menuData){
    const root={name:"",path:"",children:new Map(),files:[]};
    const menuWords=new Set((menuData.groups||[]).flatMap(group=>[
      group.name,group.folder,...(group.pages||[]).map(page=>page.label||page.path.split("/").pop().replace(/\\.html?$/i,""))
    ]).filter(Boolean).map(normalizeName));
    const hidden=/(^|\\/)[^/]*(?:memory-boost|momory-boost|hd-baby|hd-memory|relogio-mundial|hd-matriz|ssd-baby|crypy-server-bridge|crypy-server|node_modules|\\.git)[^/]*(?:\\/|$)/i;
    const htmlEntries=entries.filter(e=>(e.type==="blob"||e.type==="file")&&typeof e.path==="string"&&/\\.html?$/i.test(e.path)&&!hidden.test(e.path));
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
          const label=part.replace(/\\.html?$/i,"");
          if(visibleParent!==root&&!menuWords.has(normalizeName(label)))visibleParent.files.push({name:part,path:entry.path});
          return;
        }
        if(startsUpper(part)&&!menuWords.has(normalizeName(part)))visibleParent=ensureFolder(visibleParent,part,full);
      });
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
        const a=document.createElement("a");a.className="crypy-menu-link-v2";a.href=page.path.startsWith("/")?page.path:"/web3.1/"+page.path.split("/").map(encodeURIComponent).join("/");
        a.textContent=page.label||page.path.split("/").pop();a.title=page.path;details.append(a);
      });
      const meta=document.createElement("div");meta.className="crypy-menu-meta-v2";meta.textContent=pages.length+" páginas HTML";details.append(meta);
      links.append(details);
    });
    if(!links.children.length)links.textContent="Nenhuma área disponível.";
    const dashboard=document.createElement("section");
    dashboard.className="crypy-hive-dashboard-v1";
    dashboard.innerHTML=`
      <div class="crypy-hive-dashboard-title-v1">CENTRAL DE WIDGETS CRYPY</div>
      <details class="crypy-hive-widget-v1" open>
        <summary>04 GRÁFICOS · MERCADO AO VIVO</summary>
        <div class="crypy-hive-widget-body-v1">
          <div class="crypy-hive-chart-grid-v1">
            <div class="crypy-hive-chart-v1"><strong>BTC / USDT</strong><iframe title="Gráfico Bitcoin BTC USDT" loading="lazy" referrerpolicy="no-referrer" src="https://www.tradingview.com/widgetembed/?symbol=BINANCE%3ABTCUSDT&interval=60&theme=dark&style=1&locale=br&hide_top_toolbar=true&hide_legend=true&saveimage=0&hide_side_toolbar=true&allow_symbol_change=false&details=false&hotlist=false&calendar=false"></iframe></div>
            <div class="crypy-hive-chart-v1"><strong>ETH / USDT</strong><iframe title="Gráfico Ethereum ETH USDT" loading="lazy" referrerpolicy="no-referrer" src="https://www.tradingview.com/widgetembed/?symbol=BINANCE%3AETHUSDT&interval=60&theme=dark&style=1&locale=br&hide_top_toolbar=true&hide_legend=true&saveimage=0&hide_side_toolbar=true&allow_symbol_change=false&details=false&hotlist=false&calendar=false"></iframe></div>
            <div class="crypy-hive-chart-v1"><strong>BNB / USDT</strong><iframe title="Gráfico BNB USDT" loading="lazy" referrerpolicy="no-referrer" src="https://www.tradingview.com/widgetembed/?symbol=BINANCE%3ABNBUSDT&interval=60&theme=dark&style=1&locale=br&hide_top_toolbar=true&hide_legend=true&saveimage=0&hide_side_toolbar=true&allow_symbol_change=false&details=false&hotlist=false&calendar=false"></iframe></div>
            <div class="crypy-hive-chart-v1"><strong>SOL / USDT</strong><iframe title="Gráfico Solana SOL USDT" loading="lazy" referrerpolicy="no-referrer" src="https://www.tradingview.com/widgetembed/?symbol=BINANCE%3ASOLUSDT&interval=60&theme=dark&style=1&locale=br&hide_top_toolbar=true&hide_legend=true&saveimage=0&hide_side_toolbar=true&allow_symbol_change=false&details=false&hotlist=false&calendar=false"></iframe></div>
          </div>
          <div class="crypy-hive-note-v1">Dados e gráficos fornecidos pelo TradingView. Ativos iniciais: BTC, ETH, BNB e SOL.</div>
        </div>
      </details>
      <details class="crypy-hive-widget-v1" open>
        <summary>NOTÍCIAS · FONTES DA INTERNET</summary>
        <div class="crypy-hive-widget-body-v1"><div id="crypy-hive-news-feed-v1" class="crypy-hive-news-v1"><div class="crypy-hive-note-v1">Carregando notícias…</div></div></div>
      </details>
      <details class="crypy-hive-widget-v1">
        <summary>MUSEU DIGITAL · ACERVO</summary>
        <div class="crypy-hive-widget-body-v1"><div class="crypy-hive-museum-v1">
          <a class="crypy-menu-link-v2" href="/web3.1/MUSEU-DIGITAL/museu-digital-live.html">ABRIR MUSEU DIGITAL LIVE</a>
          <a class="crypy-menu-link-v2" href="/web3.1/MUSEU-DIGITAL/MUSEU%20DIGITAL-MV.html">ABRIR MUSEU DIGITAL MV</a>
          <div class="crypy-hive-note-v1">A prévia usa o endereço oficial do Museu Digital, sem duplicar nem mover o acervo.</div>
          <iframe title="Prévia do Museu Digital" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" src="/web3.1/MUSEU-DIGITAL/museu-digital-live.html"></iframe>
        </div></div>
      </details>
      <details class="crypy-hive-widget-v1">
        <summary>FERRAMENTAS CRYPY · ACESSO RÁPIDO</summary>
        <div class="crypy-hive-widget-body-v1"><div class="crypy-hive-shortcuts-v1">
          <a href="/web3.1/CRYPY-QUANTUN/colisor-quantum.html">COLISOR QUANTUM</a>
          <a href="/web3.1/CRYPY-QUANTUN/painel-rgb-quantum.html">PAINEL RGB QUANTUM</a>
          <a href="/web3.1/CRYPY-NEWS/crypy-news-market-painel.html">PAINEL DE MERCADO</a>
          <a href="/web3.1/CRYPY-NEWS/grafico-7-ativos.html">GRÁFICO 7 ATIVOS</a>
          <a href="/web3.1/BABY-IA/centro.html">CENTRO BABY-IA</a>
          <a href="/web3.1/BABY-IA/SSD-QUANTUM.html">SSD QUANTUM</a>
          <a href="/web3.1/CRYPY-COIN/Crypy-Coin.html">CRYPY-COIN</a>
          <a href="/web3.1/CRYPY-COIN/white-paper.html">WHITE PAPER</a>
        </div></div>
      </details>`;
    links.append(dashboard);
    const feed=document.getElementById("crypy-hive-news-feed-v1");
    const rss="https://news.google.com/rss/search?q=(cripto+OR+blockchain+OR+bitcoin+OR+ethereum)&hl=pt-BR&gl=BR&ceid=BR:pt-419";
    const fallback=()=>{feed.innerHTML='<a class="crypy-hive-news-item-v1" href="https://news.google.com/search?q=criptomoedas&hl=pt-BR&gl=BR&ceid=BR%3Apt-419" target="_blank" rel="noopener noreferrer">Abrir notícias de criptomoedas no Google News<small>Feed externo indisponível nesta conexão</small></a>';};
    fetch("https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(rss),{mode:"cors"})
      .then(response=>{if(!response.ok)throw Error("Feed HTTP "+response.status);return response.json();})
      .then(data=>{
        const items=(data.items||[]).slice(0,6);
        if(!items.length)throw Error("Feed sem notícias");
        feed.replaceChildren();
        items.forEach(item=>{
          const a=document.createElement("a");a.className="crypy-hive-news-item-v1";a.href=item.link||"https://news.google.com/";a.target="_blank";a.rel="noopener noreferrer";
          const title=document.createElement("span");title.textContent=item.title||"Notícia";a.append(title);
          const meta=document.createElement("small");meta.textContent=[item.author||item.source||"Fonte externa",item.pubDate||""].filter(Boolean).join(" · ");a.append(meta);feed.append(a);
        });
      }).catch(fallback);
  }
  Promise.all([
    fetch(TREE_URL,{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Árvore HTTP "+r.status);return r.json();}),
    fetch(MENU_URL,{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Menu HTTP "+r.status);return r.json();})
  ]).then(([treeData,menuData])=>{
    renderNodes(buildTree(treeData.entries||[],menuData),document.getElementById("crypy-tree-content-v2"));
    renderMenu(menuData);
    window.__CRYPY_REGEDIT_MENU_STATUS__={tree:"loaded",menu:"loaded",folders:(treeData.entries||[]).filter(e=>e.type==="tree").length,htmlFiles:(treeData.entries||[]).filter(e=>(e.type==="blob"||e.type==="file")&&/\.html?$/i.test(e.path||"")).length,areas:(menuData.groups||[]).length};
  }).catch(error=>{
    document.getElementById("crypy-tree-content-v2").textContent="Falha ao carregar árvore: "+error.message;
    document.getElementById("crypy-menu-links-v2").textContent="Falha ao carregar menu: "+error.message;
    window.__CRYPY_REGEDIT_MENU_ERROR__=String(error);
  });
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closePanels();});
})();
