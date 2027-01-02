// A árvore usa somente caminhos confirmados na publicação; nada é buscado ao expandir.
function renderRgbTree(rows, mount, makeButton, color) {
  const branches = new Map();
  for (const [folders, title, route, bg] of rows) {
    let parent = mount, prefix = '';
    for (const name of folders) {
      prefix += '/' + name;
      if (!branches.has(prefix)) {
        const folder = document.createElement('details');
        folder.className = 'rgb-content-tree';
        const summary = document.createElement('summary');
        const child = document.createElement('div');
        summary.textContent = name.replace(/[-_]/g, ' ');
        child.className = color === 'blue' ? 'box-body blue-branch rgb-children' : 'rgb-children';
        folder.append(summary, child);
        parent.append(folder);
        branches.set(prefix, child);
      }
      parent = branches.get(prefix);
    }
    const btn=makeButton(title, route); applyHtmlBackground(btn,bg); parent.append(btn);
  }
}
function rgbSideButton(title, route, bg) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = title;
  button.dataset.src = route;
  button.addEventListener('click', () => openInside(route));
  return button;
}

// Retângulo = escrita sobre o fundo declarado pelo HTML de destino.
function applyHtmlBackground(el,bg){
  if(!el||!bg||typeof bg!=='object')return;
  if(bg.c)el.style.setProperty('--html-bg-color',bg.c);
  if(bg.i)el.style.setProperty('--html-bg-image',bg.i);
  if(bg.c||bg.i)el.classList.add('rgb-html-bg');
}
function decorateGreenBackgrounds(){
  const keys=['infinyt','nft','cores','academy','biografia','news','museu','market','games','social','baby','whitepaper','contato'];
  const byRoute=new Map();
  for(const rows of Object.values(rgbCatalogue.items.green||{}))for(const row of rows)if(row[3])byRoute.set(row[2],row[3]);
  document.querySelectorAll('#green-folder-tree>details').forEach((folder,i)=>{
    const rows=rgbCatalogue.items.green[keys[i]]||[];
    const summary=folder.querySelector(':scope>summary');
    if(summary) {
      applyHtmlBackground(summary,rgbCatalogue.greenBackgrounds?.[keys[i]] || rows.find(r=>r[3]&&(r[3].c||r[3].i))?.[3]);
      summary.classList.add('rgb-html-bg');
    }
  });
  document.querySelectorAll('#green-folder-tree :is(button,a)[data-src]').forEach(el=>applyHtmlBackground(el,byRoute.get(el.dataset.src)));
  document.querySelectorAll('#green-folder-tree .rgb-content-tree>summary').forEach(summary=>{
    const btn=summary.parentElement.querySelector('button[data-src]');
    if(btn)applyHtmlBackground(summary,byRoute.get(btn.dataset.src));
  });
}
// Quadros de notícias BABY/R: um embaixo do outro, texto horizontal legível.
function stackNewsBoards(){
  const selector='[class*="news" i],[id*="news" i],[data-news],[class*="noticia" i],[id*="noticia" i],[class*="ticker" i],[id*="ticker" i],[class*="headline" i],[id*="headline" i]';
  const roots=document.querySelectorAll('.layout>aside, #green-menu-header');
  for(const root of roots){
    const found=[...(root.matches(selector)?[root]:[]),...root.querySelectorAll(selector)];
    for(const el of found){
      // Botões de menu que apenas apontam para NEWS não são quadros.
      if(el.matches('button,a,summary'))continue;
      el.classList.add('rgb-news-stack');
      for(const child of el.children){
        if(!child.matches('button,a,summary'))child.classList.add('rgb-news-board');
      }
    }
  }
}

function filterBlueRoutes(folders, seen = new Set(), allowed = new Set(rgbCatalogue.existingBlue)) {
  for (let i = 0; i < folders.length;) {
    const [label, value] = folders[i];
    // Sensei 2026-12-21: no menu azul fica somente a pasta BEE GRUPOS do
    // catálogo; a lista duplicada "Grupos (13)" sai deste menu. Ocultar
    // aqui não apaga arquivo nem rota: os grupos seguem em BEE GRUPOS.
    if (Array.isArray(value) && String(label).trim().toUpperCase() === 'GRUPOS (13)') {
      folders.splice(i, 1);
      continue;
    }
    if (Array.isArray(value)) filterBlueRoutes(value, seen, allowed);
    if ((typeof value === 'string' && (seen.has(value) || !allowed.has(value))) ||
        (Array.isArray(value) && !value.length)) {
      folders.splice(i, 1);
    } else {
      if (typeof value === 'string') seen.add(value);
      i++;
    }
  }
}
// A configuração visual pertence ao navegador. Nenhum dado vai para o servidor.
const homeBeeConfigKey = 'crypy-home-group1-settings-v1';
const homeBeeDefaults = Object.freeze({ speed: 1, size: 1, idleSeconds: 3, cursor: true });
function readHomeBeeConfig() {
  let raw;
  try { raw = JSON.parse(localStorage.getItem(homeBeeConfigKey)); } catch {}
  const bounded = (name, low, high, step) => {
    const value = raw?.[name];
    return typeof value === 'number' && Number.isFinite(value)
      ? Math.round(Math.min(high, Math.max(low, value)) * step) / step : homeBeeDefaults[name];
  };
  return { speed: bounded('speed', .2, 3, 10), size: bounded('size', .5, 3, 10),
    idleSeconds: bounded('idleSeconds', 1, 10, 1), cursor: raw?.cursor !== false };
}
function mountHomeBeeSettings(mount) {
  mount.classList.add('home-bee-settings');
  mount.innerHTML = `
     <p>GRUPO 1 · MODO MÍNIMO<br><small>Vale nesta HOME e fica salvo neste navegador.</small></p>
     <label>VELOCIDADE <output data-value="speed"></output>
       <input name="speed" type="range" min="0.2" max="3" step="0.1"></label>
     <label>TAMANHO <output data-value="size"></output>
       <input name="size" type="range" min="0.5" max="3" step="0.1"></label>
     <label>PAUSA ANTES DOS DESENHOS <output data-value="idleSeconds"></output>
       <input name="idleSeconds" type="range" min="1" max="10" step="1"></label>
     <label><input name="cursor" type="checkbox"> MOSTRAR CURSOR</label>
     <button type="button" data-bee-reset>RESTAURAR PADRÃO</button>`;
  let prefs = readHomeBeeConfig();
  const fields = [...mount.querySelectorAll('input')];
  const labels = {speed:'×',size:'×',idleSeconds:' s'};
  const paint = () => {
    for (const field of fields) {
      if (field.type === 'checkbox') field.checked = prefs.cursor;
      else {
        field.value = prefs[field.name];
        mount.querySelector('[data-value="'+field.name+'"]').value =
          prefs[field.name].toLocaleString('pt-BR') + labels[field.name];
      }
    }
  };
  const announce = () => window.dispatchEvent(new CustomEvent('crypy:home-group1-config',{detail:{...prefs}}));
  const save = () => { try {localStorage.setItem(homeBeeConfigKey, JSON.stringify(prefs));} catch {} };
  mount.addEventListener('input', event => {
    const field=event.target;if(!fields.includes(field))return;
    prefs[field.name]=field.type==='checkbox'?field.checked:field.valueAsNumber;
    paint();announce();
  });
  mount.addEventListener('change', save);
  mount.querySelector('[data-bee-reset]').addEventListener('click', () => {
    prefs={...homeBeeDefaults};paint();save();announce();
  });
  window.addEventListener('storage', event => {
    if(event.key===homeBeeConfigKey||event.key===null){prefs=readHomeBeeConfig();paint();announce();}
  });
  paint();
}

function mountRgbAdditional(blue, redPages) {
  const style = document.createElement('style');
  style.textContent = `
    #green-folder-tree .green-folder-branch:not([data-loaded]){min-height:2rem}
    :is(#green-folder-tree,.blue-tree,.layout>aside) .rgb-content-tree{min-width:0}
    :is(#green-folder-tree,.blue-tree,.layout>aside) .rgb-content-tree>summary{cursor:pointer;padding:7px;overflow-wrap:anywhere;font-size:11px;font-weight:650;text-transform:uppercase}
    .rgb-content-tree .rgb-children{margin:1px 0 4px 5px;padding:3px 0 3px 7px;border-left:1px solid currentColor;display:grid;gap:4px;min-width:0}
    .rgb-children button{text-transform:uppercase}
    #green-folder-tree .rgb-content-tree>summary{background:#12230f;border-radius:5px;border:1px solid #386235}
    .layout>aside:not(.mirror-right) .rgb-content-tree>summary{background:#2a0e15;border:1px solid #9e384a;border-radius:6px}
    :is(#green-folder-tree,.layout>aside) .rgb-content-tree>summary:focus-visible{outline:2px solid currentColor;outline-offset:1px}
    /* MUSE: same unobtrusive cards and rounded controls as BABY chat.
       RGB identity stays separate; no navigation or expanded-state rules change. */
    #green-folder-tree{--muse-rgb-line:#386235;--muse-rgb-accent:#b4ffad;--muse-rgb-panel:#101b12}
    .layout>aside:not(.mirror-right){--muse-rgb-line:#71333d;--muse-rgb-accent:#ffbfc5;--muse-rgb-panel:#1b1114}
    .layout>aside.mirror-right{--muse-rgb-line:#315978;--muse-rgb-accent:#a9dcff;--muse-rgb-panel:#111b24}
    #green-folder-tree :is(summary,button,a),body>.layout>aside :is(.box-head,.box-body button,.box-body a,.blue-tree summary,.blue-tree button,.blue-tree a,#red-configuration summary){
      border-radius:12px; border-color:var(--muse-rgb-line);background-color:var(--muse-rgb-panel);
      color:var(--muse-rgb-accent);font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;
      font-weight:650;text-transform:uppercase;letter-spacing:.015em;overflow-wrap:anywhere;
      background-image:linear-gradient(125deg,var(--hud-tint,transparent),transparent 75%)!important;
      box-shadow:none;padding-block:9px;
    }
    #green-folder-tree :is(summary,button,a):focus-visible,body>.layout>aside :is(.box-head,.box-body button,.box-body a,.blue-tree summary,.blue-tree button,#red-configuration summary):focus-visible{outline:2px solid var(--muse-rgb-accent)!important;outline-offset:1px!important}
    @media(pointer:coarse){#green-folder-tree :is(summary,button,a),body>.layout>aside :is(.box-head,.box-body button,.blue-tree summary,.blue-tree button,#red-configuration summary){min-height:44px}}

    /* HOME RGB: desktop e mobile compartilham as rotas, não as dimensões. */
    @media (min-width:901px) and (pointer:fine), (min-width:1101px){
      html .layout>aside>.mobile-menu-toggle{display:none!important}
      html .layout>aside{overflow-x:hidden;overscroll-behavior:contain}
      html .layout>main{min-width:0}
    }
    @media (max-width:900px), (pointer:coarse) and (max-width:1100px){
      html .layout>aside{
        top:var(--green-menu-offset,88px)!important;
        height:max(0px,calc(100dvh - var(--green-menu-offset,88px)))!important;
        overscroll-behavior:contain;
        padding-top:56px!important;
      }
      /* Bordas R/B fechadas mais largas, até o limite da borda do relógio:
         a trilha cresce com a tela e o centro (relógio) encolhe junto,
         então a borda interna encosta no relógio sem cobrir nem cortar. */
      html .layout{--rb-rail:clamp(60px,18vw,88px)}
      html .layout>aside:not(.mobile-expanded){
        width:var(--rb-rail)!important;min-width:var(--rb-rail)!important;
        max-width:var(--rb-rail)!important;flex-basis:var(--rb-rail)!important;
        box-sizing:border-box!important;
      }
      html .layout>aside:not(.mirror-right):not(.mobile-expanded){
        border-right:4px solid #e5484d!important;
        box-shadow:inset -12px 0 20px rgb(229 72 77/.38)!important;
      }
      html .layout>aside.mirror-right:not(.mobile-expanded){
        border-left:4px solid #3e9be9!important;
        box-shadow:inset 12px 0 20px rgb(62 155 233/.38)!important;
      }
      html .layout>aside>.mobile-menu-toggle{
        left:4px!important;right:4px!important;width:calc(var(--rb-rail) - 8px)!important;
        min-width:44px!important;min-height:44px!important;height:44px!important;top:5px!important;
      }
      html .layout>aside.mobile-expanded>.mobile-menu-toggle{width:calc(100% - 4px)!important}
      html .layout>main{margin-inline:var(--rb-rail)!important;width:calc(100% - (var(--rb-rail) * 2))!important;min-width:0}

      /* B/R expandidos: painel legível sem cobrir o relógio nem sair da tela. */
      html .layout>aside.mobile-expanded{
        width:min(86vw,340px)!important;min-width:min(86vw,340px)!important;
        max-width:min(86vw,340px)!important;flex-basis:min(86vw,340px)!important;
        z-index:40!important;overflow-y:auto!important;overflow-x:hidden!important;
        box-shadow:0 12px 34px rgb(0 0 0/.65);
      }
      html .layout>aside.mirror-right.mobile-expanded{right:0!important;left:auto!important}
      html .layout>aside:not(.mirror-right).mobile-expanded{left:0!important;right:auto!important}
      html .layout>main{margin-inline:var(--rb-rail)!important;width:calc(100% - (var(--rb-rail) * 2))!important;max-width:calc(100vw - (var(--rb-rail) * 2))!important}
      html .layout>main :is(iframe,canvas){max-width:100%!important;height:auto}
      /* Trilha fechada não vira coluna de notícia vertical. */
      html .layout>aside:not(.mobile-expanded) :is([class*="news" i],[class*="noticia" i],[class*="ticker" i],[class*="headline" i]){
        display:none!important;
      }
      #green-menu-header #green-menu-dock[open] #green-folder-tree{
        max-height: min(55dvh,520px);overflow-y:auto;overflow-x:hidden;
        overscroll-behavior:contain;padding-inline:4px;
      }
      #green-menu-header #green-menu-dock #green-folder-tree>details[open]{grid-column:1/-1}
      #green-menu-header #green-menu-dock #green-folder-tree .green-folder-branch{
        position:static;transform:none;width:100%;max-height:min(32dvh,300px);
        margin-top:4px;overflow:auto;overscroll-behavior:contain;
      }
    }


    /* Fundo do HTML destino atrás da escrita do retângulo (menu G e árvores). */
    .rgb-html-bg{
      background-color:var(--html-bg-color,var(--muse-rgb-panel,#101b12))!important;
      background-image:linear-gradient(180deg,rgb(0 0 0/.28),rgb(0 0 0/.58)),var(--html-bg-image,none)!important;
      background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;
      color:#fff!important;text-shadow:0 1px 3px #000,0 0 8px rgb(0 0 0/.75);
    }
    /* Override older HUD selectors (including open/hover) without intercepting touch. */
    #green-menu-header #green-folder-tree :is(summary,button,a).rgb-html-bg {
      background-color:var(--html-bg-color,#101b12)!important;
      background-image:linear-gradient(180deg,rgb(0 0 0/.48),rgb(0 0 0/.72)),var(--html-bg-image,none)!important;
      background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;
      color:#fff!important;text-shadow:0 1px 3px #000;
    }
    #green-folder-tree>details>summary.rgb-html-bg{min-height:44px}
    @media(max-width:900px),(pointer:coarse) and (max-width:1100px){
      #green-menu-header #green-menu-dock #green-folder-tree>details {
        display:block!important;min-width:0;position:relative!important;
      }
      #green-menu-header #green-menu-dock #green-folder-tree>details>summary{
        block-size:auto!important;height:auto!important;min-height:44px!important;
        box-sizing:border-box;position:relative!important;
      }
      #green-menu-header #green-menu-dock #green-folder-tree>details:not([open])>.green-folder-branch{display:none!important}
      #green-menu-header #green-menu-dock #green-folder-tree>details[open]>.green-folder-branch{
        display:grid!important;position:static!important;transform:none!important;max-width:100%!important;
        box-sizing:border-box;float:none!important;overflow:auto;
      }
    }
    /* Notícias: quadros empilhados igual menu R, nunca texto vertical cortado. */
    .rgb-news-stack{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important;width:100%!important;max-width:100%!important;writing-mode:horizontal-tb!important}
    .rgb-news-board{display:block!important;width:100%!important;max-width:100%!important;box-sizing:border-box;writing-mode:horizontal-tb!important;white-space:normal!important;overflow-wrap:anywhere;word-break:normal!important}
    .layout>aside :is([class*="ticker" i],[class*="marquee" i],[class*="headline" i]){writing-mode:horizontal-tb!important;white-space:normal!important;overflow-wrap:anywhere;word-break:normal!important}
    /* Relógio/painel central nunca cortado pelas trilhas R/B. */
    .layout>main{min-width:0;overflow:hidden}
    .layout>main :is(iframe,canvas,img,video){max-width:100%!important}
    #view{width:100%!important;max-width:100%!important;box-sizing:border-box}

    /* Achados do teste da HOME (2027-01-02): nada sobreposto.
       Drawer expandido opaco, itens em fluxo normal um embaixo do outro,
       notícia nunca estreita/vertical e botão de conta sem invadir o título. */
    #member-open{max-width:min(44vw,220px)!important;overflow:hidden!important;
      text-overflow:ellipsis!important;white-space:nowrap!important;box-sizing:border-box!important}
    #member-open img{flex:none}
    #green-menu-header{position:relative;z-index:10001}
    #green-menu-header #green-menu-dock[open] #green-folder-tree{
      position:relative;background:#050a05;box-shadow:0 14px 34px rgb(0 0 0/.72)}
    @media (max-width:900px), (pointer:coarse) and (max-width:1100px){
      html .layout>aside.mobile-expanded{
        background:#05080d!important;isolation:isolate;z-index:10000!important;
        padding-inline:8px!important;box-sizing:border-box!important}
      html .layout>aside:not(.mirror-right).mobile-expanded{background:#0d0508!important}
      html .layout>aside.mirror-right.mobile-expanded{background:#050b14!important}
      html .layout>aside.mobile-expanded>*{max-width:100%!important;box-sizing:border-box!important}
      html .layout>aside.mobile-expanded :is(.box,.box-body,.blue-tree,details,section,figure,div){
        min-width:0!important;max-width:100%!important;box-sizing:border-box!important}
      html .layout>aside.mobile-expanded :is(summary,button,a,.box-head):not(.mobile-menu-toggle){
        position:static!important;transform:none!important;float:none!important;
        display:flex!important;align-items:center!important;gap:6px;
        width:100%!important;max-width:100%!important;min-width:0!important;
        margin:4px 0!important;box-sizing:border-box!important;
        white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.3!important}
      html .layout>aside.mobile-expanded :is(ul,ol){display:grid!important;gap:4px;
        width:100%!important;max-width:100%!important;margin:4px 0!important;padding:0!important;
        list-style:none!important;box-sizing:border-box!important}
      html .layout>aside.mobile-expanded li{position:static!important;transform:none!important;
        width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
      /* Trilha fechada: notícia some por completo (nunca coluna estreita). */
      html .layout>aside:not(.mobile-expanded) :is(.rgb-news-stack,.rgb-news-board,[data-news],
        [class*="news" i],[id*="news" i],[class*="noticia" i],[id*="noticia" i],
        [class*="ticker" i],[id*="ticker" i],[class*="headline" i],[id*="headline" i],
        [class*="marquee" i],[id*="marquee" i]):not(button):not(a):not(summary){
        display:none!important}
      /* Menu aberto: quadros de notícia largos, um embaixo do outro. */
      html .layout>aside.mobile-expanded .rgb-news-stack{
        display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important;
        width:100%!important;min-width:0!important;max-width:100%!important}
      html .layout>aside.mobile-expanded .rgb-news-board{
        display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;
        padding:8px!important;box-sizing:border-box!important;text-align:left!important}
    }

    .mirror-right .blue-tree details[open] > .blue-branch{display:block}
    .mirror-right .blue-tree details:not([open]) > .blue-branch{display:none}
    .mirror-right .blue-tree .home-bee-settings{min-width:0;color:#dceeff}
    .home-bee-settings p,.home-bee-settings label{font:650 12px/1.35 system-ui,sans-serif;overflow-wrap:anywhere}
    .home-bee-settings label{display:block;margin:9px 0}
    .home-bee-settings :is(input,output){accent-color:#69bfff}
    .home-bee-settings input[type=range]{display:block;width:100%;margin:5px 0}
    .blue-tree [data-home-tree-preview]{margin:8px 0;padding:8px;border:1px solid #315978;border-radius:9px;background:#071321;color:#c4e7ff;text-align:center;font:650 11px/1.45 system-ui,sans-serif}
    .blue-tree [data-home-tree-preview] canvas{display:block;width:100%;height:auto;background:#050b15;margin:5px auto;border-radius:5px}
    .home-bee-settings output{font-variant-numeric:tabular-nums;color:#8dd2ff}
  `;
  document.head.append(style);
  decorateGreenBackgrounds(); stackNewsBoards();
  new MutationObserver(()=>{decorateGreenBackgrounds();stackNewsBoards();}).observe(document.body,{childList:true,subtree:true});
  // Em telas estreitas, abrir uma lateral recolhe a outra. No desktop,
  // os dois painéis fixos continuam independentes.
  const compactRgb=matchMedia('(max-width:900px), (pointer:coarse) and (max-width:1100px)');
  document.addEventListener('click',event=>{
    if(!compactRgb.matches)return;
    const toggle=event.target instanceof Element && event.target.closest('.layout>aside>.mobile-menu-toggle');
    const active=toggle?.closest('aside');
    if(!active?.classList.contains('mobile-expanded'))return;
    for(const other of document.querySelectorAll('.layout>aside.mobile-expanded')){
      if(other!==active)other.querySelector(':scope > .mobile-menu-toggle')?.click();
    }
  });
  for (const folder of blue.querySelectorAll(':scope > details')) {
    const name = folder.querySelector(':scope > summary').textContent;
    const nameLabel=folder.querySelector(':scope > summary');
    nameLabel.setAttribute('translate','no');
    nameLabel.textContent=name.toUpperCase();
    const rows = rgbCatalogue.items.blue[name] || [];
    if (rows.length) renderRgbTree(rows.map(([parts,title,path])=>[['Pastas e páginas',...parts],title,path]),
      folder.querySelector(':scope > .blue-branch'), rgbSideButton, 'blue');
  }
  const config = document.createElement('details');
  config.dataset.blueConfiguration = '1';
  const head = document.createElement('summary');
  head.textContent = 'CONFIGURAÇÃO';
  const body = document.createElement('div');
  body.className = 'box-body blue-branch';
  const section = document.createElement('details');
  const title = document.createElement('summary');
  title.textContent = 'BEE';
  title.setAttribute('translate','no');
  const mount = document.createElement('div');
  mount.className = 'box-body blue-branch';
  mountHomeBeeSettings(mount);
  section.append(title,mount);
  body.append(section);
  config.append(head,body);
  const preview=document.createElement('figure');
  preview.dataset.homeTreePreview='';
  preview.innerHTML=`<figcaption>ÁRVORE DA VIDA</figcaption>
    <canvas width="272" height="150" aria-label="Foto da Árvore da Vida formada por partículas" role="img"></canvas>
    <output role="status">Prévia do álbum</output>`;
  // Mantém o álbum no DOM para os módulos existentes, sem item visível no menu azul.
  preview.hidden=true;
  preview.setAttribute('aria-hidden','true');
  preview.style.setProperty('display','none','important');
  blue.append(preview,config);
  document.querySelector('#red-general-settings [data-rgb-group-config]')?.remove();
  const rows = rgbCatalogue.items.red.more;
  if (rows?.length) renderRgbTree(rows.map(([parts,title,path])=>[['Mais páginas',...parts],title,path]),
    redPages, rgbSideButton, 'red');
  for (const head of redPages.closest('aside').querySelectorAll(':scope > .box > .box-head')) {
    head.tabIndex = 0;
    head.setAttribute('role','button');
    const reflect=()=>head.setAttribute('aria-expanded',String(head.parentElement.classList.contains('open')));
    reflect();
    head.addEventListener('click',()=>queueMicrotask(reflect));
    head.addEventListener('keydown',event=>{
      if (event.key==='Enter' || event.key===' ') { event.preventDefault(); head.click(); }
    });
  }
}

 // Hide only navigation entries, including static and asynchronously inserted shortcuts.
 function hideRgbAuxiliaryEntries(){
   const hidden = value => /(?:memory|momory)[\s_.-]*boost|relogio[\s_.-]*mundial|plu(?:guin|gin)s?(?:[\s_.-]*(?:plu(?:guin|gin)s?|tuto(?:rial)?))?/i.test(String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,''));
   for(const el of document.querySelectorAll('#green-folder-tree :is(button,a,summary), #green-menu-header :is(button,a,summary), .blue-tree :is(button,a,summary), .layout>aside :is(button,a,summary)')){
     if(!hidden(el.textContent) && !hidden(el.dataset.src) && !hidden(el.getAttribute('href')))continue;
     const node=el.tagName==='SUMMARY'?el.parentElement:el;
     if(!node.hidden){node.hidden=true;node.style.setProperty('display','none','important');}
   }
 }
 function startRgbAuxiliaryFilter(){
   hideRgbAuxiliaryEntries();
   let queued=false;
   new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;hideRgbAuxiliaryEntries();});}}).observe(document.body,{childList:true,subtree:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startRgbAuxiliaryFilter,{once:true});else startRgbAuxiliaryFilter();
