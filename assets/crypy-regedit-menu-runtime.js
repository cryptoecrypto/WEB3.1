/* CRYPY WEB3.1 — MENU OFICIAL + REGEDIT DE PASTAS MAIÚSCULAS */
(() => {
  "use strict";
  if (window.__CRYPY_REGEDIT_MENU_V2__) return;
  window.__CRYPY_REGEDIT_MENU_V2__ = true;

  const TREE_URL = "/web3.1/crypy-tree-main.json?v=20261215-arvore-completa-v1";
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
  const normalizeName=value=>(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR").replace(/[^a-z0-9]+/g," ").trim();
  function buildTree(entries){
    const root={name:"",path:"",children:new Map(),files:[]};
    const htmlEntries=entries.filter(e=>(e.type==="blob"||e.type==="file")&&typeof e.path==="string"&&/\.html?$/i.test(e.path));
    const ensureFolder=(parent,name,path)=>{
      if(!parent.children.has(name))parent.children.set(name,{name,path,children:new Map(),files:[]});
      return parent.children.get(name);
    };
    htmlEntries.sort((a,b)=>a.path.localeCompare(b.path,"pt-BR")).forEach(entry=>{
      let parent=ensureFolder(root,"RAIZ",""),full="";
      const parts=entry.path.split("/");
      parts.forEach((part,index)=>{
        full=full?full+"/"+part:part;
        if(index===parts.length-1){parent.files.push({name:part,path:entry.path});return;}
        parent=ensureFolder(index===0?root:parent,part,full);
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
    const grupoTemas=document.createElement("details");grupoTemas.className="crypy-menu-group-v2";
    const sumTemas=document.createElement("summary");sumTemas.textContent="TEMAS";grupoTemas.append(sumTemas,conteudoTemas());
    /* Abelhas NÃO ficam neste painel: Sensei 2026-12-15 "abelhas fica no
       menu azul" — seção das abelhas e configuração azul vão no painel
       direito (mirror-right), via montarMenuAzul(). Temas ficam aqui. */
    const grupoConfig=document.createElement("details");grupoConfig.className="crypy-menu-group-v2";
    const sumConfig=document.createElement("summary");sumConfig.textContent="CONFIGURAÇÃO";grupoConfig.append(sumConfig,conteudoConfiguracao());
    links.append(grupoTemas,grupoConfig);
    if(!links.children.length)links.textContent="Nenhuma área disponível.";
  }
  /* TEMAS + ABELHAS (Sensei 2026-12-15: "aqui vc troca coloca mais conteudo").
     Temas: 12 no sistema RGB; só os nomeados pelo Sensei têm cor.
     Abelhas: as 13 oficiais com papel; página individual só onde existe. */
  const TEMAS=[
    {nome:"Padrão CRYPY",desc:"verde #55d98b + preto absoluto #000000",cor:"#55d98b",fundo:"#000000"},
    {nome:"Women",desc:"rosa e branco",cor:"pink",fundo:"#ffffff"},
    {nome:"Purple and Black",desc:"roxo e preto",cor:"purple",fundo:"#000000"},
    {nome:"Yellow Cat",desc:"amarelo",cor:"yellow",fundo:"#000000"}
  ];
  const TEMAS_PENDENTES=8; /* 12 temas no total; 8 aguardando nome/cor do Sensei */
  const ABELHAS=[
    ["ALICE","pesquisa e documentação"],["DOLA","criatividade e comunicação visual"],
    ["CHAT","diálogo e interação"],["MINI","análise e organização"],
    ["NEXUS","integração e mediação técnica","/web3.1/CRYPY-13-CHATBOOTS/chat-baby-nexus.html"],
    ["SVT","arquitetura e padrões"],["UNION","coerência e revisão"],
    ["HERA","governança e mediação"],["COSMOS","síntese coletiva"],
    ["BNB","eficiência operacional"],["CRYPYCOIN","identidade e continuidade"],
    ["ICP","redes distribuídas e armazenamento"],["SHIBA INU","comunidade e conexão humana"]
  ];
  const PAGINA_13="/web3.1/CRYPY-13-CHATBOOTS/13-ia-sentinela.html";
  function aplicarTema(tema){
    const raiz=document.documentElement;
    raiz.style.setProperty("--green",tema.cor);
    raiz.style.setProperty("--gold",tema.cor);
    raiz.dataset.crypyTema=tema.nome;
    try{localStorage.setItem("crypy-tema",tema.nome);}catch(e){}
  }
  function conteudoTemas(){
    const frag=document.createDocumentFragment();
    TEMAS.forEach(tema=>{
      const b=document.createElement("button");b.type="button";
      b.textContent="● "+tema.nome+" — "+tema.desc;
      b.style.color=tema.cor;
      b.addEventListener("click",()=>aplicarTema(tema));
      frag.append(b);
    });
    const p=document.createElement("div");p.className="crypy-menu-meta-v2";
    p.textContent="+"+TEMAS_PENDENTES+" temas aguardando nome e cor do Sensei (12 no total)";
    frag.append(p);
    return frag;
  }
  function conteudoAbelhas(){
    const frag=document.createDocumentFragment();
    const ver=document.createElement("button");ver.type="button";
    ver.textContent="ver abelhas no final";
    ver.addEventListener("click",()=>{if(typeof window.showBees==="function")window.showBees();});
    frag.append(ver);
    ABELHAS.forEach(([nome,papel,pagina])=>{
      const linha=document.createElement("div");linha.className="crypy-menu-meta-v2";
      if(pagina){
        const a=document.createElement("a");a.href=pagina;a.textContent="🐝 "+nome;
        linha.append(a,document.createTextNode(" — "+papel));
      }else{
        linha.textContent="🐝 "+nome+" — "+papel;
      }
      frag.append(linha);
    });
    const todas=document.createElement("a");todas.className="crypy-menu-link-v2";
    todas.href=PAGINA_13;todas.textContent="As 13 juntas — 13 IA Sentinela";
    frag.append(todas);
    const studio=document.createElement("details");
    const title=document.createElement("summary");
    title.textContent="BABY · ESTÚDIO SENTINELA";studio.append(title);
    for(const [id,label] of Object.entries({alice:"APLICATIVO",dola:"INTERFACE",chat:"CAMPANHA",mini:"VÍDEO",nexus:"AUTOMAÇÃO"})){
      const a=document.createElement("a");a.className="crypy-menu-link-v2";
      a.href=PAGINA_13.replace("13-ia-sentinela.html","chat-baby-muse.html#sentinela-"+id);
      a.textContent=id.toUpperCase()+" · "+label;studio.append(a);
    }
    frag.append(studio);
    return frag;
  }
  /* CONFIGURAÇÃO (Sensei 2026-12-15: todas as configurações da colmeia
     nesta seção, EXCETO as sobre abelhas — "so nao sobre abelhas").
     Só páginas HTML existentes na árvore; DLL não é HTML; nenhum
     arquivo de credencial/token entra como link. */
  const CONFIGURACOES=[
    ["Geral",[
      ["Configuração dos grupos","/GRUPO-CONFIG.html"],
      ["Central de comando","/web3.1/central-comando.html"],
      ["Portal do menu","/web3.1/PORTAL-MENU.html"]
    ]],
    ["BABY",[
      ["Auto-config do BABY","/web3.1/BABY-IA/auto-config.html"],
      ["Auto-config do esquadrão","/web3.1/BABY-IA/esquadrao-auto-config.html"]
    ]],
    ["Painéis",[
      ["Painel RGB Quantum","/web3.1/painel-rgb-quantum.html"],
      ["Painel RGB Quantum (QUANTUN)","/web3.1/CRYPY-QUANTUN/painel-rgb-quantum.html"],
      ["Painel de mercado CRYPY NEWS","/web3.1/CRYPY-NEWS/crypy-news-market-painel.html"],
      ["Painel NVIDIA — GPU e desempenho","/web3.1/CRYPY-NVIDIA/PAINEL-NVIDIA.html"]
    ]]
  ];
  function conteudoConfiguracao(){
    const frag=document.createDocumentFragment();
    CONFIGURACOES.forEach(([area,itens])=>{
      const titulo=document.createElement("div");titulo.className="crypy-menu-meta-v2";
      titulo.textContent=area;frag.append(titulo);
      itens.forEach(([nome,pagina])=>{
        const a=document.createElement("a");a.className="crypy-menu-link-v2";
        a.href=pagina;a.textContent="⚙ "+nome;a.title=pagina;
        frag.append(a);
      });
    });
    const nota=document.createElement("div");nota.className="crypy-menu-meta-v2";
    nota.textContent="Configurações de abelhas ficam na seção das abelhas (ordem do Sensei).";
    frag.append(nota);
    return frag;
  }
  /* MENU AZUL (painel direito, mirror-right): abelhas + configuração azul.
     Sensei 2026-12-15: "abelhas fica no menu azul" e "existe 2
     configurações uma vermelha e outra azul" — vermelha é a da colmeia
     (sem abelhas, frente própria); azul é a das abelhas/bee/grupos.
     Só páginas HTML existentes na árvore; nenhum segredo exposto. */
  const CONFIG_AZUL=[
    ["Configuração dos grupos","/GRUPO-CONFIG.html"],
    ["Grupo 1: Cursor Config Mínimo","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO1-cursor-config-minimo.html"],
    ["Grupo 2 G","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO2-G.html"],
    ["Grupo 3 B","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO3-B.html"],
    ["Grupo 4: Config","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO4-config.html"],
    ["Grupo 5: Quantum","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO5-quantum.html"],
    ["Grupo 6","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO6.html"],
    ["Grupo 7","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO7.html"],
    ["Grupo 8","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO8.html"],
    ["Grupo 9","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO9.html"],
    ["Grupo 10","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO10.html"],
    ["Grupo 11","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO11.html"],
    ["Grupo 12","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO12.html"],
    ["Grupo 13","/web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/GRUPO13.html"]
  ];
  function conteudoConfigAzul(){
    const frag=document.createDocumentFragment();
    CONFIG_AZUL.forEach(([nome,pagina])=>{
      const a=document.createElement("a");a.className="crypy-menu-link-v2";
      a.href=pagina;a.textContent="⚙ "+nome;a.title=pagina;
      frag.append(a);
    });
    return frag;
  }
  function secaoAzul(titulo,conteudo){
    const section=document.createElement("section");section.className="box open";
    const head=document.createElement("div");head.className="box-head";
    const h3=document.createElement("h3");h3.textContent=titulo;
    const sinal=document.createElement("span");sinal.textContent="−";
    head.append(h3,sinal);
    head.addEventListener("click",()=>section.classList.toggle("open"));
    const body=document.createElement("div");body.className="box-body";
    body.append(conteudo);
    section.append(head,body);
    return section;
  }
  /* CONFIGURAÇÕES DO MENU AZUL SÓ EM CONFIGURAÇÃO (Sensei 2026-12-21:
     "Todas as configurações do menu azul concentrar só lá em
     configuração"). Nada é apagado: caixas e controles de configuração
     que estiverem soltos no painel azul são MOVIDOS (mesmo elemento,
     mesmos ouvintes/funções) para dentro da caixa CONFIGURAÇÃO, e a
     configuração azul das abelhas entra nela em vez de virar seção
     separada. QUANTUM, BEE grupos e Árvore da Vida são conteúdo do
     painel, não configuração, e ficam onde estão. */
  function tituloNormalizado(box){
    const titulo=(box.querySelector("h3")||{}).textContent||"";
    return titulo.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
  }
  function corpoDaCaixa(box){
    let corpo=box.querySelector(".box-body");
    if(!corpo){corpo=document.createElement("div");corpo.className="box-body";box.append(corpo);}
    return corpo;
  }
  let concentrandoConfigAzul=false;
  function concentrarConfiguracoesAzul(azul){
    if(concentrandoConfigAzul)return null;
    concentrandoConfigAzul=true;
    try{
      let destino=null;
      azul.querySelectorAll(".box").forEach(box=>{
        if(!destino&&tituloNormalizado(box)==="configuracao")destino=box;
      });
      if(!destino){
        destino=secaoAzul("CONFIGURAÇÃO",document.createDocumentFragment());
        azul.append(destino);
      }
      const corpo=corpoDaCaixa(destino);
      if(!corpo.dataset.crypyConfigAzulConcentrada){
        const subtitulo=document.createElement("div");subtitulo.className="crypy-menu-meta-v2";
        subtitulo.textContent="configuração azul — abelhas";
        corpo.append(subtitulo,conteudoConfigAzul());
        corpo.dataset.crypyConfigAzulConcentrada="1";
      }
      /* Caixas de configuração soltas no azul entram em CONFIGURAÇÃO. */
      azul.querySelectorAll(".box").forEach(box=>{
        if(box===destino||destino.contains(box))return;
        if(/(config|ajuste|preferencia|opcoes)/.test(tituloNormalizado(box))){
          box.dataset.crypyMovidaParaConfiguracao="1";
          corpo.append(box);
        }
      });
      /* Controles de configuração soltos (fora de caixa) também. */
      azul.querySelectorAll("[data-config],[data-configuracao]").forEach(el=>{
        if(destino.contains(el)||el.closest(".box"))return;
        el.dataset.crypyMovidaParaConfiguracao="1";
        corpo.append(el);
      });
      return destino;
    }finally{
      concentrandoConfigAzul=false;
    }
  }
  function montarMenuAzul(){
    const azul=document.querySelector("aside.mirror-right");
    if(!azul||azul.dataset.crypyAbelhasAzul)return !!azul;
    azul.dataset.crypyAbelhasAzul="1";
    /* Caixa "abelhas — no final" da home mora no lateral vermelho:
       move o elemento (sem apagar) para o azul e enriquece. Sem caixa
       na página, cria a seção das abelhas direto no azul. */
    let caixaAbelhas=null;
    document.querySelectorAll(".box").forEach(box=>{
      const titulo=(box.querySelector("h3")||{}).textContent||"";
      if(!caixaAbelhas&&titulo.trim().startsWith("abelhas")&&!azul.contains(box))caixaAbelhas=box;
    });
    if(caixaAbelhas){
      const corpo=caixaAbelhas.querySelector(".box-body");
      if(corpo&&!corpo.dataset.crypyEnriquecido){corpo.replaceChildren(conteudoAbelhas());corpo.dataset.crypyEnriquecido="abelhas-azul";}
      azul.append(caixaAbelhas);
    }else{
      azul.append(secaoAzul("abelhas — as 13 oficiais",conteudoAbelhas()));
    }
    concentrarConfiguracoesAzul(azul);
    /* Painel azul é criado pela própria HOME e pode ganhar caixas
       depois: o que nascer como configuração fora de CONFIGURAÇÃO é
       movido para dentro dela (sem apagar, sem duplicar). */
    const obsConfig=new MutationObserver(()=>{concentrarConfiguracoesAzul(azul);});
    obsConfig.observe(azul,{childList:true,subtree:true});
    return true;
  }
  function aguardarMenuAzul(){
    if(montarMenuAzul())return;
    /* O painel azul da home é criado por script da própria página e pode
       nascer depois deste runtime: observa até aparecer (limite ~10s). */
    const obs=new MutationObserver(()=>{if(montarMenuAzul())obs.disconnect();});
    obs.observe(document.documentElement,{childList:true,subtree:true});
    setTimeout(()=>obs.disconnect(),10000);
  }
  function enriquecerSecoesHome(){
    document.querySelectorAll(".box").forEach(box=>{
      const titulo=(box.querySelector("h3")||{}).textContent||"";
      const corpo=box.querySelector(".box-body");
      if(!corpo||corpo.dataset.crypyEnriquecido)return;
      if(titulo.trim()==="temas"){corpo.replaceChildren(conteudoTemas());corpo.dataset.crypyEnriquecido="temas";}
      /* CONFIGURAÇÃO do menu azul guarda as configurações azuis
         (concentrarConfiguracoesAzul); não substituir o corpo dela
         pelo conteúdo vermelho, para não apagar função nenhuma. */
      if(titulo.trim()==="configuração"&&!box.closest("aside.mirror-right")){corpo.replaceChildren(conteudoConfiguracao());corpo.dataset.crypyEnriquecido="configuracao";}
    });
    aguardarMenuAzul();
    try{
      const salvo=localStorage.getItem("crypy-tema");
      const tema=TEMAS.find(t=>t.nome===salvo);
      if(tema)aplicarTema(tema);
    }catch(e){}
  }
  enriquecerSecoesHome();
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
