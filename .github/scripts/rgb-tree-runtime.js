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
  `;
  document.head.append(style);
  for (const folder of blue.querySelectorAll(':scope > details')) {
    const name = folder.querySelector(':scope > summary').textContent;
    const rows = rgbCatalogue.items.blue[name];
    if (rows?.length) renderRgbTree(rows.map(([parts,title,path])=>[['Pastas e páginas',...parts],title,path]),
      folder.querySelector(':scope > .blue-branch'), rgbSideButton, 'blue');
  }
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
