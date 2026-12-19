// A árvore usa somente caminhos confirmados na publicação; nada é buscado ao expandir.
function renderRgbTree(rows, mount, makeButton, color) {
  const branches = new Map();
  for (const [folders, title, route] of rows) {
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
    parent.append(makeButton(title, route));
  }
}
function rgbSideButton(title, route) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = title;
  button.dataset.src = route;
  button.addEventListener('click', () => openInside(route));
  return button;
}
function filterBlueRoutes(folders, seen = new Set(), allowed = new Set(rgbCatalogue.existingBlue)) {
  for (let i = 0; i < folders.length;) {
    const [, value] = folders[i];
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
function isBlueSetting(route) {
  return /(?:^|\/)(?:grupo-config|grupo\d+-[^/]*config[^/]*|quantum-bee-control|painel-rgb-quantum|rgb-quantum|processor-quantum|cpu-baby-quantum|comeia-quantum-ia)\.html?$/i.test(route);
}
function collectBlueSettings(folders) {
  const settings = new Map();
  for (const [group, entries] of folders) {
    const selected = [];
    function pick(list, target) {
      const rest = [];
      for (const [label, value] of list) {
        if (label === 'Configurações' && Array.isArray(value)) target.push(...value);
        else if ((label === 'Ajustes da página aberta' && typeof value === 'function') ||
                 (typeof value === 'string' && isBlueSetting(value))) target.push([label,value]);
        else if (Array.isArray(value)) {
          const children = [], keep = pick(value, children);
          if (children.length) target.push([label,children]);
          if (keep.length) rest.push([label,keep]);
        } else rest.push([label,value]);
      }
      return rest;
    }
    entries.splice(0, entries.length, ...pick(entries, selected));
    if (selected.length) settings.set(group, selected);
  }
  return settings;
}
function mountRgbAdditional(blue, redPages, blueSettings) {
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

  `;
  document.head.append(style);
  const generatedSettings = new Map();
  for (const folder of blue.querySelectorAll(':scope > details')) {
    const name = folder.querySelector(':scope > summary').textContent;
    const rows = rgbCatalogue.items.blue[name] || [];
    const pages = rows.filter(([, , route]) => !isBlueSetting(route));
    const settings = rows.filter(([, , route]) => isBlueSetting(route));
    if (pages.length) renderRgbTree(pages.map(([parts,title,path])=>[['Pastas e páginas',...parts],title,path]),
      folder.querySelector(':scope > .blue-branch'), rgbSideButton, 'blue');
    if (settings.length) generatedSettings.set(name, settings);
  }
  const config = document.createElement('details');
  config.dataset.blueConfiguration = '1';
  const head = document.createElement('summary');
  head.textContent = 'CONFIGURAÇÃO';
  const body = document.createElement('div');
  body.className = 'box-body blue-branch';
  for (const group of ['Bee', 'Quantum']) {
    const known = blueSettings.get(group) || [];
    const generated = generatedSettings.get(group) || [];
    if (!known.length && !generated.length) continue;
    const section = document.createElement('details');
    const title = document.createElement('summary');
    title.textContent = group.toUpperCase();
    const mount = document.createElement('div');
    mount.className = 'box-body blue-branch';
    if (known.length) addBlueBranches(known, mount, 2);
    if (generated.length) renderRgbTree(generated,mount,rgbSideButton,'blue');
    section.append(title,mount);
    body.append(section);
  }
  config.append(head,body);
  blue.append(config);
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
