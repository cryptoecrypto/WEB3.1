/* CRYPY BEE-CURSOR runtime bridge.
 * Loads the committed App.tsx and asset manifest, transpiles TSX in-browser,
 * then mounts the existing React swarm into the HOME's dedicated root.
 */
(function () {
  "use strict";
  var ROOT_ID = "crypy-bee-cursor-root";
  var BASE = "/web3.1/CRYPY-BEE/BEE-CURSOR/";
  var root = document.getElementById(ROOT_ID);
  if (!root || root.dataset.beeRuntimeState === "mounted" || root.dataset.beeRuntimeState === "loading") return;
  root.dataset.beeRuntimeState = "loading";

  function loadScript(src, test) {
    if (test()) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[data-bee-runtime-src="' + src + '"]');
      if (existing) {
        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", reject, { once: true });
        return;
      }
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.dataset.beeRuntimeSrc = src;
      script.onload = resolve;
      script.onerror = function () { reject(new Error("Falha ao carregar dependência: " + src)); };
      document.head.appendChild(script);
    });
  }

  function fail(error) {
    root.dataset.beeRuntimeState = "error";
    console.error("[BEE-CURSOR] Não foi possível iniciar o enxame:", error);
  }

  loadScript("/web3.1/CRYPY-5G/crypy-5g-client.js", function () { return !!window.Crpy5G; })
  .catch(function (error) { console.warn("[CRYPY-5G] Camada de conectividade indisponível; enxame seguirá sem ela:", error); })
  .then(function () {
    return loadScript("https://unpkg.com/react@18.3.1/umd/react.production.min.js", function () { return !!window.React; });
  })
  .then(function () {
    return loadScript("https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js", function () { return !!window.ReactDOM; });
  }).then(function () {
    return loadScript("https://unpkg.com/@babel/standalone@7.26.10/babel.min.js", function () { return !!window.Babel; });
  }).then(function () {
    return Promise.all([
      fetch(BASE + "vfs-manifest.json", { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error("Manifesto BEE-CURSOR indisponível: HTTP " + r.status);
        return r.json();
      }),
      fetch(BASE + "App.tsx", { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error("App.tsx BEE-CURSOR indisponível: HTTP " + r.status);
        return r.text();
      })
    ]);
  }).then(function (results) {
    var manifest = results[0];
    var source = results[1];
    var assets = Object.create(null);
    manifest.forEach(function (entry) {
      if (entry && entry.path && entry.file && entry.file.href) {
        assets[entry.path.split("/").pop()] = entry.path.indexOf("assets/") === 0 ? BASE + entry.path : entry.file.href;
      }
    });

    source = source.replace(/^import\s+\{\s*useEffect,\s*useRef,\s*useState\s*\}\s+from\s+"react";\s*$/m,
      "const { useEffect, useRef, useState } = React;");
    source = source.replace(/^import\s+(\w+)\s+from\s+"container:\/\/\/mnt\/data\/src\/assets\/([^"]+)";\s*$/gm,
      function (_match, variable, filename) {
        var url = assets[filename];
        if (!url) throw new Error("Imagem ausente no manifesto BEE-CURSOR: " + filename);
        return "const " + variable + " = " + JSON.stringify(url) + ";";
      });
    source = source.replace(/^export\s+default\s+function\s+App\s*\(/m, "function App(");

    if (/^import\s/m.test(source)) throw new Error("O App.tsx contém imports que o runtime ainda não resolve.");
    if (!/function App\s*\(/.test(source)) throw new Error("Não foi possível localizar o componente App.");

    var compiled = Babel.transform(source, {
      sourceType: "script",
      presets: [["typescript", { allExtensions: true, isTSX: true }], ["react", { runtime: "classic" }]]
    }).code;
    var factory = new Function("React", "ReactDOM", compiled + "\nreturn App;");
    var App = factory(window.React, window.ReactDOM);
    window.ReactDOM.createRoot(root).render(window.React.createElement(App));
    root.dataset.beeRuntimeState = "mounted";
    root.dataset.beeRuntimeVersion = "2026-12-08";
    console.info("[BEE-CURSOR] Runtime montado a partir do App.tsx oficial.");
  }).catch(fail);
})();
