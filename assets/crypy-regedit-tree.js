/* CRYPY WEB3.1 — REGEDIT: espelho seletivo de diretórios maiúsculos e páginas HTML.
 * Navegação somente leitura; carrega diretórios sob demanda pela API pública do GitHub.
 */
(function(){
 "use strict";
 if(window.__CRYPY_REGEDIT_TREE_V1__)return;
 window.__CRYPY_REGEDIT_TREE_V1__=true;
 var OWNER="cryptoecrypto",REPO="WEB3.1",REF="main",API="https://api.github.com/repos/"+OWNER+"/"+REPO+"/contents/";
 function upper(name){return /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(String(name||""));}
 function html(name){return /\.html?$/i.test(String(name||""));}
 function el(tag,attrs,text){var n=document.createElement(tag);Object.keys(attrs||{}).forEach(function(k){if(k==="class")n.className=attrs[k];else n.setAttribute(k,attrs[k]);});if(text!==undefined)n.textContent=text;return n;}
 var style=el("style",{});style.textContent=
 "#crypy-regedit-open{position:fixed;left:12px;top:76px;z-index:2147483004;border:1px solid #d6ff70;border-radius:10px;background:#07120cf2;color:#eaffdf;padding:10px 12px;font:800 11px Michroma,Oxanium,sans-serif;box-shadow:0 8px 24px #0009;cursor:pointer}"+
 "#crypy-regedit-panel{position:fixed;left:12px;top:120px;bottom:14px;z-index:2147483004;width:min(310px,calc(100vw - 24px));display:none;flex-direction:column;border:1px solid #8dff72;border-radius:14px;background:#050b07f5;color:#eaffdf;box-shadow:0 16px 48px #000c;backdrop-filter:blur(16px);overflow:hidden;font:12px/1.4 Oxanium,system-ui,sans-serif}"+
 "#crypy-regedit-panel[data-open=true]{display:flex}"+
 "#crypy-regedit-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px;border-bottom:1px solid #ffffff24;color:#caff9c;font:800 11px Michroma,Oxanium,sans-serif}"+
 "#crypy-regedit-close{border:1px solid #567a48;border-radius:7px;background:#102116;color:#fff;padding:5px 8px;cursor:pointer}"+
 "#crypy-regedit-tree{min-height:0;overflow:auto;padding:8px;overscroll-behavior:contain}"+
 ".crypy-regedit-node{display:block;width:100%;padding:7px 8px;margin:2px 0;border:1px solid transparent;border-radius:7px;background:transparent;color:#dfffea;text-align:left;font:600 11px Oxanium,system-ui;cursor:pointer;overflow-wrap:anywhere}"+
 ".crypy-regedit-node:hover{border-color:#6c9c53;background:#102116}"+
 ".crypy-regedit-children{padding-left:14px;border-left:1px solid #31533c;margin-left:8px}"+
 ".crypy-regedit-meta{padding:8px;color:#9ab394;font-size:10px}"+
 ".crypy-regedit-file{color:#bde7ff}"+
 "@media(max-width:600px){#crypy-regedit-open{left:8px;top:58px;padding:8px 10px}#crypy-regedit-panel{left:8px;top:104px;bottom:8px;width:calc(100vw - 16px)}}";
 (document.head||document.documentElement).append(style);
 var open=el("button",{id:"crypy-regedit-open","type":"button","aria-expanded":"false"},"▸ EXPLORADOR · REGEDIT");
 var panel=el("section",{id:"crypy-regedit-panel","data-open":"false","aria-label":"Árvore seletiva do WEB3.1"});
 var head=el("div",{id:"crypy-regedit-head"});head.append(el("strong",{},"WEB3.1 · PASTAS MAIÚSCULAS"));var close=el("button",{id:"crypy-regedit-close","type":"button"},"FECHAR ×");head.append(close);
 var tree=el("div",{id:"crypy-regedit-tree"});tree.append(el("p",{class:"crypy-regedit-meta"},"Aguardando abertura da árvore…"));panel.append(head,tree);document.body.append(open,panel);
 function setOpen(v){panel.dataset.open=String(v);open.setAttribute("aria-expanded",String(v));if(v&&!tree.dataset.loaded)loadDir("",tree,true);}
 open.addEventListener("click",function(){setOpen(panel.dataset.open!=="true")});close.addEventListener("click",function(){setOpen(false)});
 document.addEventListener("keydown",function(e){if(e.key==="Escape")setOpen(false)});
 function fetchDir(path){
  var url=API+(path?path.split("/").map(encodeURIComponent).join("/"):"")+"?ref="+encodeURIComponent(REF);
  return fetch(url,{headers:{"Accept":"application/vnd.github+json"}}).then(function(r){if(!r.ok)throw new Error(r.status===403?"Limite temporário da API do GitHub.":"GitHub respondeu HTTP "+r.status);return r.json()});
 }
 function loadDir(path,host,isRoot){
  host.replaceChildren(el("p",{class:"crypy-regedit-meta"},"Carregando "+(path||"raiz")+"…"));
  fetchDir(path).then(function(items){
   if(!Array.isArray(items))throw new Error("Resposta de diretório inválida.");
   host.replaceChildren();var visible=items.filter(function(item){return item.type==="dir"?upper(item.name):item.type==="file"&&html(item.name)});
   visible.sort(function(a,b){if(a.type!==b.type)return a.type==="dir"?-1:1;return a.name.localeCompare(b.name,"pt-BR")});
   if(!visible.length){host.append(el("p",{class:"crypy-regedit-meta"},"Nenhuma pasta maiúscula ou página HTML neste nível."));return}
   visible.forEach(function(item){
    if(item.type==="dir"){
     var wrap=el("div",{}),button=el("button",{type:"button",class:"crypy-regedit-node","aria-expanded":"false"},"▸ "+item.name),children=el("div",{class:"crypy-regedit-children"});
     button.addEventListener("click",function(){var expanded=button.getAttribute("aria-expanded")==="true";button.setAttribute("aria-expanded",String(!expanded));button.textContent=(expanded?"▸ ":"▾ ")+item.name;if(expanded){children.hidden=true;return}children.hidden=false;if(!children.dataset.loaded){children.dataset.loaded="true";loadDir(item.path,children,false)}});
     children.hidden=true;wrap.append(button,children);host.append(wrap);
    }else{
     var file=el("a",{class:"crypy-regedit-node crypy-regedit-file",href:item.html_url,target:"_blank",rel:"noopener noreferrer"},"▤ "+item.name);host.append(file);
    }
   });
   if(isRoot)tree.dataset.loaded="true";
  }).catch(function(error){host.replaceChildren(el("p",{class:"crypy-regedit-meta"},"Falha ao carregar: "+error.message));if(isRoot)tree.dataset.loaded="false"});
 }
})();
