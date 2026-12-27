/* Inventário Vivo CRYPY: fonte única do álbum nos dois museus. */
(function () {
  "use strict";
  if (document.getElementById("crypy-arvore-vida-gallery")) return;

  /* Sincronização dos dois museus (2026-12-16): os caminhos nascem do
     próprio script, não da página. Dentro da HOME (iframe/srcdoc) o
     location muda e o caminho relativo antigo quebrava, deixando o
     Museu MV só com os quadros vazios. Candidatos em ordem: pasta do
     script, relativo à página e caminho absoluto do site. */
  var SCRIPT_SRC = (document.currentScript && document.currentScript.src) || "";
  function candidatos(relScript, relPagina, absoluto) {
    var urls = [];
    function add(u) { try { var h = new URL(u, window.location.href).href; if (urls.indexOf(h) < 0) urls.push(h); } catch (e) { /* ignora */ } }
    if (SCRIPT_SRC) add(new URL(relScript, SCRIPT_SRC).href);
    add(relPagina);
    add(absoluto);
    return urls;
  }
  var INVENTARIO_URLS = candidatos(
    "inventario-vivo.json",
    "../INVENTARIO-VIVO/inventario-vivo.json",
    "/web3.1/INVENTARIO-VIVO/inventario-vivo.json"
  );
  var PADRAO = {
    albumDir: "web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA",
    albumBase: "../ALBUM-CRYPY-ARVORE-DA-VIDA/",
    catalogo: "catalogo-arvore-da-vida.json",
    fotosPorPagina: 12,
    rotacaoSegundos: 15
  };
  var CACHE_KEY = "crypy-inventario-vivo-museus:v2";
  var CACHE_MS = 10 * 60 * 1000;
  var EXT = /\.(jpe?g|png|webp|gif|avif)$/i;
  var IMPORT_FOLDER = "importados-2026-12-17";
  /* Somente nomes literais da raiz ou fotos explicitamente catalogadas
     neste lote. Não seguir URLs, diretórios arbitrários ou travessia. */
  function fotoDoAlbum(file, allowImport) {
    if (typeof file !== "string" || !file || /[\\\x00-\x1f\x7f]/.test(file) ||
        /^\s*[a-z][a-z0-9+.-]*:/i.test(file) || /%(?:2e|2f|5c|00)/i.test(file)) return false;
    var parts = file.split("/");
    if (parts.some(function (part) { return !part || part === "." || part === ".."; })) return false;
    if (parts.length === 1) return EXT.test(file);
    return allowImport && parts.length === 2 && parts[0] === IMPORT_FOLDER &&
      (EXT.test(parts[1]) || /\.jfif$/i.test(parts[1]));
  }
  function urlDaFoto(file) {
    return new URL(file.split("/").map(encodeURIComponent).join("/"), albumBase).href;
  }

  var style = document.createElement("style");
  style.textContent = "#crypy-arvore-vida-gallery{box-sizing:border-box;position:relative;z-index:50;padding:clamp(18px,4vw,42px);background:#020a05;color:#eafff3;border-top:1px solid #00ff4155;font-family:system-ui,sans-serif}#crypy-arvore-vida-gallery *{box-sizing:border-box}#crypy-arvore-vida-gallery .av-wrap{max-width:1400px;margin:auto}#crypy-arvore-vida-gallery h2{color:#00ff41;font-size:clamp(22px,4vw,34px);margin:0 0 8px}#crypy-arvore-vida-gallery .av-sub{color:#9bb9a2;margin:0 0 18px;font-size:13px}#crypy-arvore-vida-gallery .av-controls{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:14px 0}#crypy-arvore-vida-gallery button,#crypy-arvore-vida-gallery input{background:#07130b;color:#eafff3;border:1px solid #00ff4166;border-radius:9px;padding:10px 13px}#crypy-arvore-vida-gallery button{cursor:pointer}#crypy-arvore-vida-gallery button:disabled{opacity:.4;cursor:not-allowed}#crypy-arvore-vida-gallery input{flex:1;min-width:190px}#crypy-arvore-vida-gallery .av-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}#crypy-arvore-vida-gallery .av-card{min-width:0;background:#07130b;border:1px solid #00ff4138;border-radius:12px;overflow:hidden}#crypy-arvore-vida-gallery .av-card img{display:block;width:100%;height:clamp(130px,19vw,240px);object-fit:contain;background:#000}#crypy-arvore-vida-gallery .av-meta{padding:10px}#crypy-arvore-vida-gallery .av-name{font-size:12px;overflow-wrap:anywhere;color:#eafff3;margin:0 0 5px}#crypy-arvore-vida-gallery .av-state{font-size:10px;color:#00ff41;margin:0}#crypy-arvore-vida-gallery .av-count{font-size:12px;color:#a8c5ad;margin-left:auto}@media(max-width:900px){#crypy-arvore-vida-gallery .av-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:620px){#crypy-arvore-vida-gallery .av-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}#crypy-arvore-vida-gallery .av-card img{height:155px}#crypy-arvore-vida-gallery .av-controls button{padding:9px 10px}}";
  document.head.appendChild(style);

  var section = document.createElement("section");
  section.id = "crypy-arvore-vida-gallery";
  section.innerHTML = '<div class="av-wrap"><h2>ÁRVORE DA VIDA — ACERVO VISUAL</h2>' +
    '<p class="av-sub">Inventário Vivo CRYPY · Bloco 01 Museus. Arquivos originais preservados, nomes das duplicatas pesquisáveis sem repetir a imagem. Foto nova na Árvore é absorvida automaticamente. A leitura dos pixels mostra dimensões, orientação e cores. Nomes só aparecem quando há uma referência; fotos sem referência ficam sem identificação.</p>' +
    '<div class="av-controls"><input id="av-search" type="search" placeholder="Buscar por título, identificação ou arquivo" aria-label="Buscar fotos">' +
    '<button id="av-prev" type="button">← Anterior</button><button id="av-next" type="button">Próximas fotos →</button>' +
    '<button id="av-shuffle" type="button">Embaralhar</button><button id="av-pause" type="button">Pausar rotação</button>' +
    '<span class="av-count" id="av-count">Consultando inventário vivo…</span></div>' +
    '<div class="av-grid" id="av-grid"></div><p class="av-sub" id="av-status" role="status" aria-live="polite"></p></div>';
  document.body.appendChild(section);

  var grid = section.querySelector("#av-grid"), count = section.querySelector("#av-count"),
      status = section.querySelector("#av-status"), search = section.querySelector("#av-search"),
      prev = section.querySelector("#av-prev"), next = section.querySelector("#av-next"),
      shuffle = section.querySelector("#av-shuffle"), pause = section.querySelector("#av-pause");

  var cfg = PADRAO, albumBase = new URL(PADRAO.albumBase, window.location.href);
  var all = [], fileCount = 0, filtered = [], order = [], cursor = 0, paused = false, timer = null, cycle = 1;
  var totalNaPasta = null, fonte = "catálogo", leitura = null;

  function shuffled(items) {
    var a = items.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function normalizeSearch(value) {
    return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("pt-BR");
  }
  function reset() {
    var q = normalizeSearch(search.value.trim());
    filtered = all.filter(function (x) {
      var p = x.visual || {};
      return !q || normalizeSearch([x.file,x.id,x.tituloExibicao,p.orientacao,p.correspondencia?.rotulo].concat(p.textoDetectado || [],x.aliases || []).join(" ")).indexOf(q) >= 0;
    });
    order = shuffled(filtered); cursor = 0; cycle = 1; render();
  }
  function render() {
    var pageSize = cfg.fotosPorPagina || 12;
    var visible = order.slice(cursor, cursor + pageSize);
    grid.textContent = "";
    visible.forEach(function (item) {
      var card = document.createElement("article"); card.className = "av-card";
      var img = document.createElement("img");
      img.loading = "lazy"; img.decoding = "async";
      img.alt = item.tituloExibicao || item.visual?.correspondencia?.rotulo || ("Foto da Árvore da Vida — " + item.id);
      img.src = item.url;
      img.onload = function () { card.dataset.imagem = "carregada"; };
      img.onerror = function () { this.alt = "Imagem indisponível: " + item.file; this.style.opacity = ".25"; };
      var meta = document.createElement("div"); meta.className = "av-meta";
      var name = document.createElement("p"); name.className = "av-name";
      name.textContent = item.tituloExibicao || item.visual?.correspondencia?.rotulo || item.file;
      name.title = item.id + " · " + item.file;
      if (item.tituloExibicao) {
        var editorial = document.createElement("small");
        editorial.className = "av-sub";
        editorial.textContent = "Título da galeria";
        name.append(" · ", editorial);
      }
      var label = document.createElement("p"); label.className = "av-state";
      label.textContent = item.origem === "pasta-viva"
        ? "FOTO NOVA ABSORVIDA · ACERVO"
        : (item.duplicateOf
          ? "DUPLICATA PRESERVADA"
          : "ARQUIVO CATALOGADO");
      var visual = document.createElement("p");
      visual.className = "av-sub av-visual";
      visual.style.margin = "7px 0 2px";
      var v = item.visual;
      if (v) {
        var ref = v.correspondencia;
        var dimension = v.largura + " × " + v.altura + " · " + v.orientacao;
        visual.textContent = (ref ? ref.rotulo + " · " +
          (ref.metodo === "referencia-nomeada" ? "referência do álbum" : "correspondência visual revisada") + " · " :
          "Sem identidade confirmada · ") + dimension +
          (v.textoDetectado?.length ? " · Texto visível: " + v.textoDetectado.join(", ") : "");
        visual.title = ref ? "Referência: " + ref.referencia : "Análise de pixels sem atribuir personagem.";
        var palette = document.createElement("span");
        palette.setAttribute("aria-label", "Cores predominantes");
        (v.paleta || []).filter(function (c) { return /^#[0-9a-f]{6}$/i.test(c); }).forEach(function (c) {
          var chip = document.createElement("span");
          chip.title = c;
          chip.style.cssText = "display:inline-block;width:12px;height:12px;border-radius:3px;margin:4px 4px 0 0;border:1px solid #fff5;background:" + c;
          palette.appendChild(chip);
        });
        meta.append(name,label,visual,palette);
      } else {
        visual.textContent = "Leitura visual pendente";
        meta.append(name,label,visual);
      }
      card.append(img, meta); grid.appendChild(card);
    });
    count.textContent = all.length + " fotos únicas · " + fileCount + " arquivos catalogados" +
      (totalNaPasta !== null ? " / " + totalNaPasta + " na raiz (listagem ao vivo)" : "") +
      " · " + filtered.length + " na busca · " +
      (filtered.length ? Math.min(cursor + 1, filtered.length) : 0) + "–" +
      Math.min(cursor + visible.length, filtered.length) + " · ciclo " + cycle;
    prev.disabled = cursor === 0;
    next.disabled = filtered.length <= pageSize;
    if (filtered.length && !status.dataset.fixo) {
      status.textContent = "Fonte: " + fonte + ". Exibição aleatória sem repetir o mesmo arquivo até percorrer o conjunto.";
    } else if (!filtered.length) {
      status.textContent = "Nenhuma foto corresponde à busca.";
    }
  }
  function advance() {
    var pageSize = cfg.fotosPorPagina || 12;
    if (!filtered.length) return;
    if (cursor + pageSize < order.length) { cursor += pageSize; }
    else { order = shuffled(filtered); cursor = 0; cycle++; }
    render();
  }
  prev.addEventListener("click", function () { cursor = Math.max(0, cursor - (cfg.fotosPorPagina || 12)); render(); });
  next.addEventListener("click", advance);
  shuffle.addEventListener("click", function () { order = shuffled(filtered); cursor = 0; cycle++; render(); });
  search.addEventListener("input", reset);
  pause.addEventListener("click", function () {
    paused = !paused;
    pause.textContent = paused ? "Retomar rotação" : "Pausar rotação";
    if (timer) clearInterval(timer);
    timer = paused ? null : setInterval(advance, (cfg.rotacaoSegundos || 15) * 1000);
  });
  window.addEventListener("pagehide", function () { if (timer) clearInterval(timer); }, { once: true });

  function lerCache() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (c && Date.now() - c.ts < CACHE_MS && c.listagem) return c.listagem;
    } catch (e) { /* sem cache, segue */ }
    return null;
  }
  function gravarCache(listagem) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), listagem: listagem })); } catch (e) { /* segue sem cache */ }
  }
  function buscarJson(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }
  /* Tenta cada candidato até um responder; devolve {data, url}. */
  function buscarJsonMulti(urls) {
    var i = 0;
    function tentar() {
      if (i >= urls.length) return Promise.reject(new Error("nenhum caminho respondeu"));
      var url = urls[i++];
      return buscarJson(url).then(function (data) { return { data: data, url: url }; }, tentar);
    }
    return tentar();
  }
  window.CRYPY_MUSEUS_SYNC = { inventarioUrls: INVENTARIO_URLS, candidatos: candidatos };

  function conectar() {
    // 1) Consulta o inventário central (caminhos/contagens oficiais do bloco).
    return buscarJsonMulti(INVENTARIO_URLS).then(function (res) { var inv = res.data;
      var bloco = inv && inv.blocos && inv.blocos.museus;
      var arvore = bloco && bloco.arvoreDaVida;
      if (arvore) {
        if (arvore.pasta) cfg.albumDir = arvore.pasta.replace(/\/$/, "");
        if (arvore.catalogoArquivo) cfg.catalogo = arvore.catalogoArquivo;
        if (arvore.baseRelativaMuseus) cfg.albumBase = arvore.baseRelativaMuseus;
      }
      var q = bloco && bloco.qualidadeMinima;
      if (q) {
        if (q.fotosPorPagina) cfg.fotosPorPagina = q.fotosPorPagina;
        if (q.rotacaoSegundos) cfg.rotacaoSegundos = q.rotacaoSegundos;
      }
      return inv;
    }).catch(function () { return null; }).then(function (inv) {
      // 2) Catálogo detalhado da Árvore (registro por foto, ids oficiais).
      // Mesma fonte nos dois museus; albumBase nasce do caminho que respondeu.
      var catalogoUrls = candidatos(
        "../ALBUM-CRYPY-ARVORE-DA-VIDA/" + cfg.catalogo,
        cfg.albumBase + cfg.catalogo,
        "/web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA/" + cfg.catalogo
      );
      var catalogoPromise = buscarJsonMulti(catalogoUrls).then(function (res) {
        albumBase = new URL(".", res.url);
        return res.data;
      });
      var resultUrl = new URL("reconhecimento-visual.json?v=arvore-pixels-1",
        catalogoUrls[0]);
      var visualController = new AbortController();
      var visualTimeout = setTimeout(function () { visualController.abort(); }, 6500);
      var visualPromise = fetch(resultUrl.href, { cache: "no-cache", signal: visualController.signal })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (doc) { return doc?.versao === 1 && doc.porBlob ? doc : null; })
        .catch(function () { return null; })
        .finally(function () { clearTimeout(visualTimeout); });
      return Promise.all([catalogoPromise,visualPromise]).then(function (loaded) {
        var data = loaded[0]; leitura = loaded[1];
        var itens = Array.isArray(data.items) ? data.items : [];
        itens.forEach(function (it) { it.origem = "catalogo"; });
        var retiradas = Array.isArray(data.retiradas) ? data.retiradas : [];
        var removidos = new Set(retiradas.flatMap(function (x) { return [x?.file,x?.gitBlobSha].filter(Boolean); }));
        return { inv: inv, itens: itens, removidos: removidos, duplicatas: data.duplicateEntries || 0 };
      });
    }).then(function (base) {
      // 3) Listagem viva da pasta: absorve foto nova automaticamente.
      var cache = lerCache();
      var apiUrl = "https://api.github.com/repos/cryptoecrypto/WEB3.1/contents/" +
        cfg.albumDir.split("/").map(encodeURIComponent).join("/") + "?ref=main";
      var controller = new AbortController();
      var timeout = setTimeout(function () { controller.abort(); }, 4000);
      var promessa = cache ? Promise.resolve(cache)
        : fetch(apiUrl, { signal: controller.signal, headers: { "Accept": "application/vnd.github+json" } })
            .then(function (r) { return r.ok ? r.json() : null; })
            .catch(function () { return null; });
      return promessa.then(function (listagem) {
        clearTimeout(timeout);
        if (Array.isArray(listagem) && !cache) gravarCache(listagem);
        var vistos = new Set(base.itens.map(function (it) { return it.file; }));
        var novas = 0;
        if (Array.isArray(listagem)) {
          var fotos = listagem.filter(function (f) {
            return f && f.type === "file" && fotoDoAlbum(f.name, false) && !base.removidos.has(f.name) && !base.removidos.has(f.sha);
          });
          totalNaPasta = fotos.length;
          fotos.forEach(function (f) {
            if (vistos.has(f.name)) return;
            vistos.add(f.name);
            novas++;
            base.itens.push({
              id: "acervo-" + (f.sha || encodeURIComponent(f.name)) + "-" + novas, file: f.name, src: f.name,
              format: (f.name.split(".").pop() || "").toLowerCase(),
              status: "absorvida-pasta-viva", visualIdentification: "pendente",
              confidence: 0, duplicateOf: null, gitBlobSha: f.sha || null,
              origem: "pasta-viva"
            });
          });
          fonte = "inventário vivo + pasta ao vivo" + (cache ? " (cache de 10 min)" : "");
        } else {
          fonte = "inventário vivo + catálogo (listagem ao vivo indisponível agora)";
        }
        var byContent = new Map();
        var originals = base.itens.filter(function (it) {
          return it && fotoDoAlbum(it.file, it.origem === "catalogo");
        });
        var titles = new Map(originals.filter(function (it) {
          return it.gitBlobSha && it.tituloExibicao;
        }).map(function (it) { return [it.gitBlobSha,it.tituloExibicao]; }));
        originals.forEach(function (it) {
          var key = it.gitBlobSha || it.duplicateOf || it.id || it.file;
          var existing = byContent.get(key);
          if (existing) {
            existing.aliases.push(it.file, it.id);
            return;
          }
          byContent.set(key, Object.assign({}, it, {
            url: urlDaFoto(it.file),
            tituloExibicao: titles.get(it.gitBlobSha) || null,
            aliases: [],
            visual: it.gitBlobSha ? leitura?.porBlob[it.gitBlobSha] || null : null
          }));
        });
        fileCount = originals.length;
        all = Array.from(byContent.values());
        var colecao = all.map(function (it) {
          return {
            id: it.id, name: it.tituloExibicao || it.visual?.correspondencia?.rotulo || it.file.replace(/\.[^.]+$/, ""), gitBlobSha: it.gitBlobSha,
            aliases: [it.id, it.file].concat(it.aliases), src: it.url,
            group: "ÁRVORE DA VIDA", tags: ["ÁRVORE DA VIDA", "ACERVO"], era: "Árvore da Vida",
            confidence: null, visual: it.visual,
            note: it.visual?.correspondencia ?
              it.visual.correspondencia.rotulo + " · " + (it.visual.correspondencia.metodo === "referencia-nomeada" ?
                "Referência nomeada no álbum" : "Correspondência revisada com referência do álbum") :
              it.visual ? "Imagem analisada por pixels · sem identidade confirmada" : "Leitura visual pendente"
          };
        });
        window.CRYPY_INVENTARIO_VIVO = {
          bloco: "01-museus", reconhecidas: fileCount, totalNaPasta: totalNaPasta,
          fotosUnicas: colecao.length, fotosNovasAbsorvidas: novas, fonte: fonte,
          itens: originals, colecao: colecao,
          leituraVisual: {
            identificadas: colecao.filter(function (x) { return !!x.visual?.correspondencia; }).length,
            titulosDaGaleria: all.filter(function (x) { return !!x.tituloExibicao; }).length,
            imagensAnalisadas: colecao.filter(function (x) { return !!x.visual; }).length,
            referencias: colecao.filter(function (x) { return x.visual?.correspondencia?.metodo === "referencia-nomeada"; }).length,
            correspondencias: colecao.filter(function (x) { return x.visual?.correspondencia?.metodo === "composicao-correspondente"; }).length
          }
        };
        window.dispatchEvent(new CustomEvent("crypy:arvore-acervo"));
        reset();
        status.dataset.fixo = "1";
        status.textContent = fileCount + " arquivos catalogados · " + colecao.length +
          " fotos únicas · " + (fileCount - colecao.length) +
          " cópias preservadas, sem repetição. " + window.CRYPY_INVENTARIO_VIVO.leituraVisual.imagensAnalisadas +
          " imagens analisadas por pixels · " + window.CRYPY_INVENTARIO_VIVO.leituraVisual.identificadas +
          " com referência ou correspondência confirmada · " + window.CRYPY_INVENTARIO_VIVO.leituraVisual.titulosDaGaleria +
          " com título da galeria. Fonte: " + fonte + ".";
        if (!paused) timer = setInterval(advance, (cfg.rotacaoSegundos || 15) * 1000);
      });
    }).catch(function (error) {
      count.textContent = "Inventário indisponível";
      status.textContent = "Não foi possível consultar o inventário vivo dos museus: " + error.message;
    });
  }
  conectar();
})();
