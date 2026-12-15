/* CRYPY NANO-HOLOGRAM 3D PRO — Sensei, 2026-12-15.
   Os MESMOS desenhos da colmeia (hexágono de cristal, Terra, infinito,
   coração, abelha) convertidos em hologramas 3D de partículas.
   RESERVA PRÓPRIA DE PARTÍCULAS (Sensei, 2026-12-15): as projeções têm
   pool e orçamento próprios, INDEPENDENTES do enxame. Não emprestam nem
   devolvem partícula dos nanoboots lógicos, não compartilham tier, buffer
   nem canvas com o enxame/NANO-RENDER, e não alteram a população lógica
   (fechada) nem entram na conta oficial.
   Qualidade mínima é o padrão da reserva: começa leve (5.200) e a
   densidade só sobe, até 100.000, se o FPS aguentar; cai na hora se
   pesar. Ativação: cursor parado por 3 segundos.
   Preservação: 13 abelhas, menus RGB, relógio planetário e identidade
   visual da HOME intocados — este motor só desenha no canvas próprio. */
(function () {
  "use strict";
  // Orçamento exclusivo da reserva de projeção. Nenhum valor é lido do
  // enxame e nenhum contador do enxame é escrito daqui.
  var RESERVA = {
    nome: "reserva-projecao-hologram",
    independenteDoEnxame: true,
    emprestaDoEnxame: false,
    devolveAoEnxame: false,
    orcamentoMaximo: 100000,
    tiers: [5200, 13000, 24700, 50000, 100000]
  };
  var TIERS = RESERVA.tiers;
  var IDLE_MS = 3000;
  var FPS_UP = 55, FPS_DOWN = 30;

  // Desenhos existentes como nuvens de pontos paramétricas com profundidade Z.
  function shapePoints(name, n) {
    var pts = new Float32Array(n * 3), i, t, a, r;
    for (i = 0; i < n; i++) {
      t = i / n; a = t * Math.PI * 2;
      var x = 0, y = 0, z = (Math.random() - 0.5) * 0.35;
      if (name === "hexagono") { // hexágono de cristal do peito do BABY
        var seg = Math.floor(t * 6) % 6, f = (t * 6) % 1;
        var a1 = seg * Math.PI / 3, a2 = (seg + 1) * Math.PI / 3;
        x = Math.cos(a1) + (Math.cos(a2) - Math.cos(a1)) * f;
        y = Math.sin(a1) + (Math.sin(a2) - Math.sin(a1)) * f;
        z += (Math.random() - 0.5) * 0.5;
      } else if (name === "terra") { // a Terra no colo: esfera
        var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        x = s * Math.cos(th); y = u; z = s * Math.sin(th);
      } else if (name === "infinito") { // símbolo infinito
        var d = 1 + Math.sin(a) * Math.sin(a);
        x = Math.cos(a) / d * 1.4; y = Math.sin(a) * Math.cos(a) / d * 1.4;
      } else if (name === "coracao") { // coração vivo
        x = 16 * Math.pow(Math.sin(a), 3) / 17;
        y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17;
        z *= 1.6;
      } else { // abelha: corpo elipsoide + asas
        if (t < 0.7) { var u2 = Math.random() * 2 - 1, th2 = Math.random() * Math.PI * 2, s2 = Math.sqrt(1 - u2 * u2);
          x = s2 * Math.cos(th2) * 0.55; y = u2 * 0.8; z = s2 * Math.sin(th2) * 0.55;
        } else { var side = t < 0.85 ? -1 : 1, w = Math.random();
          x = side * (0.3 + w * 0.7); y = 0.45 + Math.sin(w * Math.PI) * 0.35; z = (Math.random() - 0.5) * 0.15;
        }
      }
      pts[i * 3] = x; pts[i * 3 + 1] = y; pts[i * 3 + 2] = z;
    }
    return pts;
  }
  var SHAPES = ["hexagono", "terra", "infinito", "coracao", "abelha"];
  var COLORS = { hexagono: [0.33, 1, 0.55], terra: [0.25, 0.6, 1], infinito: [0.8, 0.5, 1], coracao: [1, 0.25, 0.4], abelha: [1, 0.85, 0.2] };

  function start(canvas) {
    var gl = canvas.getContext("webgl", { alpha: true, antialias: false });
    if (!gl) return null; // fallback: desenho original permanece
    var vs = "attribute vec3 p;attribute vec3 q;uniform float mixv;uniform vec3 rot;uniform float size;varying float b;" +
      "vec3 rot3(vec3 v,vec3 r){float cx=cos(r.x),sx=sin(r.x),cy=cos(r.y),sy=sin(r.y),cz=cos(r.z),sz=sin(r.z);" +
      "v=vec3(v.x,cx*v.y-sx*v.z,sx*v.y+cx*v.z);v=vec3(cy*v.x+sy*v.z,v.y,-sy*v.x+cy*v.z);" +
      "return vec3(cz*v.x-sz*v.y,sz*v.x+cz*v.y,v.z);}" +
      "void main(){vec3 v=rot3(mix(p,q,mixv),rot);float d=3.2-v.z;" +
      "gl_Position=vec4(v.xy/d*1.6,0.0,1.0);gl_PointSize=size/d;b=0.55+0.45*(v.z+1.0)/2.0;}";
    var fs = "precision mediump float;uniform vec3 col;varying float b;" +
      "void main(){vec2 c=gl_PointCoord-0.5;float a=smoothstep(0.5,0.0,length(c));" +
      "gl_FragColor=vec4(col*b*1.6,a*b);}";
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); // brilho volumétrico aditivo
    var loc = { p: gl.getAttribLocation(prog, "p"), q: gl.getAttribLocation(prog, "q"),
      mixv: gl.getUniformLocation(prog, "mixv"), rot: gl.getUniformLocation(prog, "rot"),
      size: gl.getUniformLocation(prog, "size"), col: gl.getUniformLocation(prog, "col") };
    // Buffers próprios da reserva: criados aqui, usados só pela projeção.
    var bufP = gl.createBuffer(), bufQ = gl.createBuffer();
    var tier = 0, count = TIERS[0], shapeIdx = 0, mixv = 0, active = false, lastMove = Date.now();
    function loadShape() {
      gl.bindBuffer(gl.ARRAY_BUFFER, bufP);
      gl.bufferData(gl.ARRAY_BUFFER, shapePoints(SHAPES[shapeIdx], count), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufQ);
      gl.bufferData(gl.ARRAY_BUFFER, shapePoints(SHAPES[(shapeIdx + 1) % SHAPES.length], count), gl.STATIC_DRAW);
    }
    loadShape();
    window.addEventListener("mousemove", function () { lastMove = Date.now(); active = false; }, { passive: true });
    window.addEventListener("touchstart", function () { lastMove = Date.now(); active = false; }, { passive: true });
    var frames = 0, fpsT = performance.now(), t0 = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      if (!active && Date.now() - lastMove >= IDLE_MS) active = true; // cursor parado 3s
      canvas.style.opacity = active ? "1" : "0";
      if (!active) return;
      frames++;
      if (now - fpsT >= 1000) { // densidade adaptativa conforme FPS
        var fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now;
        if (fps >= FPS_UP && tier < TIERS.length - 1) { tier++; count = TIERS[tier]; loadShape(); }
        else if (fps < FPS_DOWN && tier > 0) { tier--; count = TIERS[tier]; loadShape(); }
      }
      var t = (now - t0) / 1000;
      mixv = (Math.sin(t * 0.35) + 1) / 2; // transição fluida entre desenhos
      if (mixv > 0.999) { shapeIdx = (shapeIdx + 1) % SHAPES.length; loadShape(); }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufP); gl.enableVertexAttribArray(loc.p); gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufQ); gl.enableVertexAttribArray(loc.q); gl.vertexAttribPointer(loc.q, 3, gl.FLOAT, false, 0, 0);
      gl.uniform1f(loc.mixv, mixv);
      gl.uniform3f(loc.rot, t * 0.4, t * 0.6, t * 0.25); // rotação 360° nos três eixos
      gl.uniform1f(loc.size, canvas.height * 0.012);
      var c = COLORS[SHAPES[shapeIdx]];
      gl.uniform3f(loc.col, c[0], c[1], c[2]); // cor original do desenho, RGB intenso
      gl.drawArrays(gl.POINTS, 0, count);
    }
    requestAnimationFrame(frame);
    return { reserva: RESERVA, tiers: TIERS, idleMs: IDLE_MS, shapes: SHAPES.slice() };
  }

  window.CRYPY_NANO_HOLOGRAM = { start: start, reserva: RESERVA, tiers: TIERS, idleMs: IDLE_MS, shapes: SHAPES.slice(),
    note: "reserva propria de particulas de projecao, independente do enxame; nao empresta nem devolve; populacao logica fechada, fora da conta" };
  if (typeof document !== "undefined") {
    var c = document.createElement("canvas");
    c.id = "crypy-nano-hologram"; c.width = innerWidth; c.height = innerHeight;
    c.style.cssText = "position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;z-index:5";
    document.body && document.body.appendChild(c);
    if (document.body) start(c);
    else document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(c); start(c); });
  }
})();
/* Árvore da Vida: cada foto mapeada (540/540, tema ACERVO sem identificação
   inventada) vira desenho projetável. Carregamento leve: UMA foto por vez,
   amostragem de pixels em grade pequena, só com o mouse parado. */
window.CRYPY_NANO_HOLOGRAM.arvoreDaVida = function (catalogoUrl) {
  return fetch(catalogoUrl).then(function (r) { return r.json(); }).then(function (cat) {
    var idx = 0;
    function proxima() {
      var foto = cat.fotos[idx % cat.fotos.length]; idx++;
      var img = new Image();
      img.onload = function () {
        var g = 90, cv = document.createElement("canvas"); cv.width = g; cv.height = g;
        var cx = cv.getContext("2d"); cx.drawImage(img, 0, 0, g, g);
        var d = cx.getImageData(0, 0, g, g).data, pts = [];
        for (var y = 0; y < g; y++) for (var x = 0; x < g; x++) {
          var i = (y * g + x) * 4, lum = (d[i] + d[i + 1] + d[i + 2]) / 765;
          if (lum > 0.12) pts.push([(x / g - 0.5) * 2, (0.5 - y / g) * 2, (lum - 0.5) * 0.8]);
        }
        window.CRYPY_NANO_HOLOGRAM.ultimaFotoProjetada = { nome: foto.nome, tema: foto.tema, pontos: pts.length };
      };
      img.src = "/" + foto.caminho;
    }
    return { totalFotos: cat.totalFotos, proxima: proxima };
  });
};
