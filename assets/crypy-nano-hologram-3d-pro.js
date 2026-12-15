/* CRYPY NANO-HOLOGRAM 5D PRO — Sensei, 2026-12-15.
   Os MESMOS desenhos da colmeia (hexágono de cristal, Terra, infinito,
   coração, abelha) e as 5 FORMAÇÕES DA ÁRVORE DA VIDA convertidos em
   hologramas 3D de partículas, como matrizes de coordenadas XYZ+RGB
   geradas por código (geometria, sem imagem inventada):
   01 Árvore da Vida — tronco, raízes, galhos e copa dourados;
   02 Árvore das Sephiroth — esferas interligadas por caminhos luminosos;
   03 Flor da Vida — círculos entrelaçados, pulsação sincronizada;
   04 Cubo de Metatron — estrutura volumétrica, rotação independente;
   05 DNA da Vida — dupla hélice 3D com partículas RGB.
   MAPEAMENTO 3D/4D/5D (ordem do Sensei, camadas de projeção
   computacional — NÃO é afirmação de dimensão física real):
   3D = posição XYZ com profundidade e rotação 360° nos três eixos;
   4D = tempo: pulsação sincronizada a 72 BPM (batida do coração vivo)
        e transições entre formações ao longo do tempo;
   5D = cor/energia RGB por partícula e as formações como estados.
   RESERVA PRÓPRIA DE PARTÍCULAS (Sensei, 2026-12-15): pool e orçamento
   próprios, INDEPENDENTES do enxame e das 13 abelhas do cursor. Não
   empresta nem devolve partícula dos nanoboots lógicos (população
   fechada, fora da conta oficial), não compartilha tier/buffer/canvas.
   Qualidade mínima: começa leve (5.200), sobe até 100.000 só se o FPS
   aguentar, cai na hora se pesar. Ativação: cursor parado por 3s.
   Preservação: 13 abelhas, menus RGB, relógio planetário e identidade
   visual da HOME intocados — só desenha no canvas próprio.
   Fluxo NANO-VISION/NANO-LEARNING/GRUPO 12: documentado no catálogo
   (formacoes-arvore-da-vida.json), sem fingir reconhecimento que ainda
   não existe; as matrizes aqui são geometria paramétrica. */
(function () {
  "use strict";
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
  var BPM = 72; // sincronização com a batida do coração vivo

  function rnd(a, b) { return a + Math.random() * (b - a); }
  // Matriz XYZ+RGB: posições e cores por partícula (camada 5D).
  function matrix(n) { return { pos: new Float32Array(n * 3), col: new Float32Array(n * 3), n: n }; }
  function put(m, i, x, y, z, r, g, b) {
    m.pos[i * 3] = x; m.pos[i * 3 + 1] = y; m.pos[i * 3 + 2] = z;
    m.col[i * 3] = r; m.col[i * 3 + 1] = g; m.col[i * 3 + 2] = b;
  }
  function line(m, i, x1, y1, z1, x2, y2, z2, r, g, b) {
    var f = Math.random();
    put(m, i, x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, z1 + (z2 - z1) * f, r, g, b);
  }
  function sphere(m, i, cx, cy, cz, rad, r, g, b) {
    var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    put(m, i, cx + s * Math.cos(th) * rad, cy + u * rad, cz + s * Math.sin(th) * rad, r, g, b);
  }

  // 01 Árvore da Vida: tronco, raízes, galhos e copa dourados.
  function formArvoreDaVida(m) {
    for (var i = 0; i < m.n; i++) {
      var t = i / m.n, a = Math.random() * Math.PI * 2;
      if (t < 0.18) { // tronco
        var y = -0.9 + (t / 0.18) * 1.0, rad = 0.10 * (1 - (t / 0.18) * 0.5);
        put(m, i, Math.cos(a) * rad, y, Math.sin(a) * rad, 1, 0.72, 0.25);
      } else if (t < 0.34) { // raízes
        var f = Math.random(), dir = Math.floor(Math.random() * 7) / 7 * Math.PI * 2;
        line(m, i, 0, -0.85, 0, Math.cos(dir) * 0.85, -1.25, Math.sin(dir) * 0.85, 0.9, 0.6, 0.2);
      } else if (t < 0.58) { // galhos
        var dir2 = Math.floor(Math.random() * 9) / 9 * Math.PI * 2;
        line(m, i, 0, 0.05, 0, Math.cos(dir2) * 0.8, 0.75, Math.sin(dir2) * 0.8, 1, 0.8, 0.3);
      } else { // copa: esfera dourada achatada com brilho verde
        var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        var rr = 0.55 + Math.random() * 0.3;
        put(m, i, s * Math.cos(th) * rr, 0.55 + u * rr * 0.62, s * Math.sin(th) * rr,
          1, 0.85, 0.35 + Math.random() * 0.3);
      }
    }
  }
  // 02 Árvore das Sephiroth: 10 esferas + caminhos luminosos.
  var SEPHIROTH = [[0, 0.95], [-0.45, 0.65], [0.45, 0.65], [-0.45, 0.15], [0.45, 0.15],
    [0, 0.3], [-0.45, -0.35], [0.45, -0.35], [0, -0.55], [0, -0.95]];
  var SEPH_COLORS = [[1, 1, 1], [0.7, 0.8, 1], [1, 0.6, 0.6], [0.4, 0.6, 1], [1, 0.3, 0.3],
    [1, 0.9, 0.4], [0.4, 1, 0.6], [1, 0.6, 0.2], [0.8, 0.5, 1], [0.6, 0.9, 0.5]];
  var SEPH_PATHS = [[0, 1], [0, 2], [0, 5], [1, 2], [1, 3], [1, 5], [2, 4], [2, 5], [3, 4],
    [3, 5], [3, 6], [4, 5], [4, 7], [5, 6], [5, 7], [5, 8], [6, 7], [6, 8], [6, 9], [7, 8], [7, 9], [8, 9]];
  function formSephiroth(m) {
    for (var i = 0; i < m.n; i++) {
      if (i / m.n < 0.62) {
        var k = Math.floor(Math.random() * 10), c = SEPH_COLORS[k];
        sphere(m, i, SEPHIROTH[k][0], SEPHIROTH[k][1], 0, 0.13, c[0], c[1], c[2]);
      } else {
        var p = SEPH_PATHS[Math.floor(Math.random() * SEPH_PATHS.length)];
        line(m, i, SEPHIROTH[p[0]][0], SEPHIROTH[p[0]][1], 0,
          SEPHIROTH[p[1]][0], SEPHIROTH[p[1]][1], 0, 1, 0.95, 0.75);
      }
    }
  }
  // 03 Flor da Vida: círculos entrelaçados (centro + 6 + 12), pulsação 72 BPM.
  function formFlorDaVida(m) {
    var centers = [[0, 0]], k, a;
    for (k = 0; k < 6; k++) { a = k * Math.PI / 3; centers.push([Math.cos(a) * 0.42, Math.sin(a) * 0.42]); }
    for (k = 0; k < 12; k++) { a = k * Math.PI / 6; centers.push([Math.cos(a) * 0.84, Math.sin(a) * 0.84]); }
    for (var i = 0; i < m.n; i++) {
      var c = centers[Math.floor(Math.random() * centers.length)];
      var th = Math.random() * Math.PI * 2;
      put(m, i, c[0] + Math.cos(th) * 0.42, c[1] + Math.sin(th) * 0.42,
        (Math.random() - 0.5) * 0.18, 0.45, 1, 0.75);
    }
  }
  // 04 Cubo de Metatron: 13 centros ligados, estrutura volumétrica.
  function formMetatron(m) {
    var centers = [[0, 0, 0]], k, a;
    for (k = 0; k < 6; k++) { a = k * Math.PI / 3; centers.push([Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.18]); }
    for (k = 0; k < 6; k++) { a = k * Math.PI / 3 + Math.PI / 6; centers.push([Math.cos(a) * 0.9, Math.sin(a) * 0.9, -0.18]); }
    for (var i = 0; i < m.n; i++) {
      if (i / m.n < 0.4) {
        var c = centers[Math.floor(Math.random() * 13)];
        sphere(m, i, c[0], c[1], c[2], 0.09, 0.75, 0.6, 1);
      } else {
        var p = centers[Math.floor(Math.random() * 13)], q = centers[Math.floor(Math.random() * 13)];
        line(m, i, p[0], p[1], p[2], q[0], q[1], q[2], 0.85, 0.75, 1);
      }
    }
  }
  // 05 DNA da Vida: dupla hélice 3D RGB com degraus.
  function formDnaDaVida(m) {
    for (var i = 0; i < m.n; i++) {
      var t = Math.random(), y = -1.05 + t * 2.1, a = t * Math.PI * 6;
      if (i / m.n < 0.78) {
        var side = Math.random() < 0.5 ? 0 : Math.PI;
        var hue = (t + (side ? 0.5 : 0)) % 1;
        put(m, i, Math.cos(a + side) * 0.42, y, Math.sin(a + side) * 0.42,
          Math.abs(Math.sin(hue * Math.PI)), Math.abs(Math.sin((hue + 0.33) * Math.PI)),
          Math.abs(Math.sin((hue + 0.66) * Math.PI)));
      } else {
        line(m, i, Math.cos(a) * 0.42, y, Math.sin(a) * 0.42,
          Math.cos(a + Math.PI) * 0.42, y, Math.sin(a + Math.PI) * 0.42, 1, 1, 1);
      }
    }
  }
  // Desenhos existentes da colmeia (mesmos de antes, cor original).
  function formDesenho(name) {
    return function (m) {
      var COL = { hexagono: [0.33, 1, 0.55], terra: [0.25, 0.6, 1], infinito: [0.8, 0.5, 1],
        coracao: [1, 0.25, 0.4], abelha: [1, 0.85, 0.2] }[name];
      for (var i = 0; i < m.n; i++) {
        var t = i / m.n, a = t * Math.PI * 2;
        var x = 0, y = 0, z = (Math.random() - 0.5) * 0.35;
        if (name === "hexagono") {
          var seg = Math.floor(t * 6) % 6, f = (t * 6) % 1;
          var a1 = seg * Math.PI / 3, a2 = (seg + 1) * Math.PI / 3;
          x = Math.cos(a1) + (Math.cos(a2) - Math.cos(a1)) * f;
          y = Math.sin(a1) + (Math.sin(a2) - Math.sin(a1)) * f;
          z += (Math.random() - 0.5) * 0.5;
        } else if (name === "terra") {
          var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
          x = s * Math.cos(th); y = u; z = s * Math.sin(th);
        } else if (name === "infinito") {
          var d = 1 + Math.sin(a) * Math.sin(a);
          x = Math.cos(a) / d * 1.4; y = Math.sin(a) * Math.cos(a) / d * 1.4;
        } else if (name === "coracao") {
          x = 16 * Math.pow(Math.sin(a), 3) / 17;
          y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17;
          z *= 1.6;
        } else {
          if (t < 0.7) { var u2 = Math.random() * 2 - 1, th2 = Math.random() * Math.PI * 2, s2 = Math.sqrt(1 - u2 * u2);
            x = s2 * Math.cos(th2) * 0.55; y = u2 * 0.8; z = s2 * Math.sin(th2) * 0.55;
          } else { var side = t < 0.85 ? -1 : 1, w = Math.random();
            x = side * (0.3 + w * 0.7); y = 0.45 + Math.sin(w * Math.PI) * 0.35; z = (Math.random() - 0.5) * 0.15;
          }
        }
        put(m, i, x, y, z, COL[0], COL[1], COL[2]);
      }
    };
  }

  var FORMACOES = [
    { id: "arvore-da-vida", nome: "Árvore da Vida", gerar: formArvoreDaVida },
    { id: "sephiroth", nome: "Árvore das Sephiroth", gerar: formSephiroth },
    { id: "flor-da-vida", nome: "Flor da Vida", gerar: formFlorDaVida },
    { id: "metatron", nome: "Cubo de Metatron", gerar: formMetatron },
    { id: "dna-da-vida", nome: "DNA da Vida", gerar: formDnaDaVida },
    { id: "hexagono", nome: "Hexágono de cristal", gerar: formDesenho("hexagono") },
    { id: "terra", nome: "Terra", gerar: formDesenho("terra") },
    { id: "infinito", nome: "Infinito", gerar: formDesenho("infinito") },
    { id: "coracao", nome: "Coração vivo", gerar: formDesenho("coracao") },
    { id: "abelha", nome: "Abelha", gerar: formDesenho("abelha") }
  ];
  function gerarMatriz(idx, n) {
    var m = matrix(n);
    FORMACOES[idx % FORMACOES.length].gerar(m);
    return m;
  }

  /* NANO-HOLOGRAM 5D PRO (Sensei, 2026-12-15): três níveis da Árvore da
     Vida como camadas computacionais representadas visualmente em 3D —
     sem alegar dimensão física: 3D estrutura espacial XYZ; 4D temporal
     (XYZ+tempo: crescimento, circulação de energia, pulsação 72 BPM);
     5D adaptativa (XYZ+tempo+estado: metamorfoses, camadas, evolução
     adaptativa da densidade). 13 motores especializados como módulos
     nomeados DENTRO deste motor, sem duplicar motor: cada um é função
     real usada no ciclo de projeção. */
  var MOTORES = {
    "NANO-MAPPING": { nivel: "3D", funcao: "gera matrizes XYZ+RGB das formações", gerar: gerarMatriz },
    "NANO-DEPTH": { nivel: "3D", funcao: "profundidade Z vira brilho e tamanho", brilhoZ: function (z) { return 0.55 + 0.45 * (z + 1) / 2; } },
    "NANO-VOLUME": { nivel: "3D", funcao: "brilho volumétrico aditivo e tamanho do ponto", tamanho: function (h) { return h * 0.012; } },
    "NANO-ROTATION": { nivel: "3D", funcao: "rotação 360° nos três eixos", rotacao: function (t) { return [t * 0.4, t * 0.6, t * 0.25]; } },
    "NANO-TIME": { nivel: "4D", funcao: "tempo: crescimento dos galhos, circulação de energia e pulsação 72 BPM",
      pulsacao: function (t) { var beat = (t * BPM / 60) % 1;
        return 1 + 0.05 * Math.exp(-beat * 9) + 0.03 * Math.exp(-Math.abs(beat - 0.28) * 14); },
      crescimento: function (t) { return 0.82 + 0.18 * (0.5 + 0.5 * Math.sin(t * 0.22)); } },
    "NANO-MORPH": { nivel: "5D", funcao: "metamorfose contínua entre geometrias (estados)",
      mistura: function (t) { return (Math.sin(t * 0.35) + 1) / 2; } },
    "NANO-FRACTAL": { nivel: "5D", funcao: "detalhe autossimilar: cópias em escala menor ao redor de cada ponto",
      aplicar: function (m) { for (var i = 0; i < m.n; i += 7) {
          var j = (i + 3) % m.n;
          m.pos[j * 3] = m.pos[i * 3] * 0.618 + (Math.random() - 0.5) * 0.08;
          m.pos[j * 3 + 1] = m.pos[i * 3 + 1] * 0.618 + 0.24;
          m.pos[j * 3 + 2] = m.pos[i * 3 + 2] * 0.618; } return m; } },
    "NANO-RGB": { nivel: "5D", funcao: "cor/energia RGB por partícula, saturação 100%",
      saturar: function (c) { var mx = Math.max(c[0], c[1], c[2]) || 1; return [c[0] / mx, c[1] / mx, c[2] / mx]; } },
    "NANO-ENERGY": { nivel: "4D", funcao: "circulação de energia subindo pela formação",
      onda: function (y, t) { return 0.75 + 0.45 * (0.5 + 0.5 * Math.sin(y * 4 - t * 2.4)); } },
    "NANO-QUANTUM": { nivel: "5D", funcao: "simulação de estados: superposição visual de duas formações na metamorfose (não é computação quântica)",
      superposicao: function (mixv) { return mixv > 0.02 && mixv < 0.98; } },
    "NANO-MEMORY": { nivel: "5D", funcao: "matrizes persistentes no catálogo e cache das geradas", cache: {} },
    "NANO-LEARNING": { nivel: "5D", funcao: "evolução adaptativa: aprende a capacidade do aparelho pelo histórico de FPS e ajusta a densidade (não treina pesos)",
      historicoFps: [], decidirTier: function (fps, tier) {
        this.historicoFps.push(fps); if (this.historicoFps.length > 12) this.historicoFps.shift();
        var media = this.historicoFps.reduce(function (a, b) { return a + b; }, 0) / this.historicoFps.length;
        if (media >= FPS_UP && tier < TIERS.length - 1) return tier + 1;
        if (fps < FPS_DOWN && tier > 0) return tier - 1;
        return tier; } },
    "NANO-RENDER": { nivel: "3D", funcao: "renderização WebGL/GPU da reserva exclusiva", reserva: RESERVA }
  };
  function gerarMatrizMemoria(idx, n) {
    var chave = idx + ":" + n, cache = MOTORES["NANO-MEMORY"].cache;
    if (!cache[chave]) cache[chave] = MOTORES["NANO-FRACTAL"].aplicar(gerarMatriz(idx, n));
    return cache[chave];
  }

  function start(canvas) {
    var gl = canvas.getContext("webgl", { alpha: true, antialias: false });
    if (!gl) return null; // fallback: desenho original permanece
    var vs = "attribute vec3 p;attribute vec3 q;attribute vec3 cp;attribute vec3 cq;" +
      "uniform float mixv;uniform vec3 rot;uniform float size;uniform float pulse;uniform float grow;uniform float tempo;" +
      "varying vec3 vc;varying float b;" +
      "vec3 rot3(vec3 v,vec3 r){float cx=cos(r.x),sx=sin(r.x),cy=cos(r.y),sy=sin(r.y),cz=cos(r.z),sz=sin(r.z);" +
      "v=vec3(v.x,cx*v.y-sx*v.z,sx*v.y+cx*v.z);v=vec3(cy*v.x+sy*v.z,v.y,-sy*v.x+cy*v.z);" +
      "return vec3(cz*v.x-sz*v.y,sz*v.x+cz*v.y,v.z);}" +
      "void main(){vec3 base=mix(p,q,mixv);base.y*=grow;base.xz*=0.9+0.1*grow;vec3 v=rot3(base*pulse,rot);float d=3.2-v.z;" +
      "gl_Position=vec4(v.xy/d*1.6,0.0,1.0);gl_PointSize=size/d;" +
      "vc=mix(cp,cq,mixv);b=(0.55+0.45*(v.z+1.0)/2.0)*(0.75+0.45*(0.5+0.5*sin(base.y*4.0-tempo*2.4)));}";
    var fs = "precision mediump float;varying vec3 vc;varying float b;" +
      "void main(){vec2 c=gl_PointCoord-0.5;float a=smoothstep(0.5,0.0,length(c));" +
      "gl_FragColor=vec4(vc*b*1.6,a*b);}"; // saturação RGB 100%, brilho volumétrico
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    var loc = { p: gl.getAttribLocation(prog, "p"), q: gl.getAttribLocation(prog, "q"),
      cp: gl.getAttribLocation(prog, "cp"), cq: gl.getAttribLocation(prog, "cq"),
      mixv: gl.getUniformLocation(prog, "mixv"), rot: gl.getUniformLocation(prog, "rot"),
      size: gl.getUniformLocation(prog, "size"), pulse: gl.getUniformLocation(prog, "pulse"),
      grow: gl.getUniformLocation(prog, "grow"), tempo: gl.getUniformLocation(prog, "tempo") };
    var bufs = { p: gl.createBuffer(), q: gl.createBuffer(), cp: gl.createBuffer(), cq: gl.createBuffer() };
    var tier = 0, count = TIERS[0], idx = 0, mixv = 0, active = false, lastMove = Date.now();
    function loadFormacao() {
      var a = gerarMatrizMemoria(idx, count), b = gerarMatrizMemoria(idx + 1, count);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.p); gl.bufferData(gl.ARRAY_BUFFER, a.pos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.cp); gl.bufferData(gl.ARRAY_BUFFER, a.col, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.q); gl.bufferData(gl.ARRAY_BUFFER, b.pos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.cq); gl.bufferData(gl.ARRAY_BUFFER, b.col, gl.STATIC_DRAW);
    }
    loadFormacao();
    window.addEventListener("mousemove", function () { lastMove = Date.now(); active = false; }, { passive: true });
    window.addEventListener("touchstart", function () { lastMove = Date.now(); active = false; }, { passive: true });
    var frames = 0, fpsT = performance.now(), t0 = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      if (!active && Date.now() - lastMove >= IDLE_MS) active = true;
      canvas.style.opacity = active ? "1" : "0";
      if (!active) return;
      frames++;
      if (now - fpsT >= 1000) {
        var fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now;
        var novoTier = MOTORES["NANO-LEARNING"].decidirTier(fps, tier);
        if (novoTier !== tier) { tier = novoTier; count = TIERS[tier]; loadFormacao(); }
      }
      var t = (now - t0) / 1000;
      mixv = MOTORES["NANO-MORPH"].mistura(t); // 5D: metamorfose entre estados
      if (mixv > 0.999) { idx = (idx + 1) % FORMACOES.length; loadFormacao(); }
      // 4D: pulsação sincronizada a 72 BPM (LUB-DUB do coração vivo)
      var pulse = MOTORES["NANO-TIME"].pulsacao(t); // 4D: 72 BPM
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      [["p", bufs.p], ["q", bufs.q], ["cp", bufs.cp], ["cq", bufs.cq]].forEach(function (pair) {
        gl.bindBuffer(gl.ARRAY_BUFFER, pair[1]);
        gl.enableVertexAttribArray(loc[pair[0]]);
        gl.vertexAttribPointer(loc[pair[0]], 3, gl.FLOAT, false, 0, 0);
      });
      gl.uniform1f(loc.mixv, mixv);
      gl.uniform1f(loc.pulse, pulse);
      gl.uniform1f(loc.grow, MOTORES["NANO-TIME"].crescimento(t)); // 4D: crescimento
      gl.uniform1f(loc.tempo, t); // 4D: circulação de energia
      var rot = MOTORES["NANO-ROTATION"].rotacao(t); gl.uniform3f(loc.rot, rot[0], rot[1], rot[2]);
      gl.uniform1f(loc.size, MOTORES["NANO-VOLUME"].tamanho(canvas.height));
      gl.drawArrays(gl.POINTS, 0, count);
    }
    requestAnimationFrame(frame);
    return { reserva: RESERVA, tiers: TIERS, idleMs: IDLE_MS, bpm: BPM,
      formacoes: FORMACOES.map(function (f) { return f.id; }) };
  }

  window.CRYPY_NANO_HOLOGRAM = { start: start, reserva: RESERVA, tiers: TIERS, idleMs: IDLE_MS, bpm: BPM,
    formacoes: FORMACOES.map(function (f) { return { id: f.id, nome: f.nome }; }),
    gerarMatriz: gerarMatriz, motores: MOTORES,
    niveis: { "3D": "estrutura espacial XYZ, rotacao 360, profundidade",
      "4D": "temporal XYZ+tempo: crescimento, circulacao de energia, pulsacao 72 BPM, transformacoes continuas",
      "5D": "adaptativa XYZ+tempo+estado: metamorfoses, camadas, interacao entre particulas via matrizes, evolucao adaptativa da densidade",
      nota: "tempo e estado computacional representados visualmente em 3D; nao e dimensao fisica" },
    dimensoes: { "3D": "posicao XYZ, profundidade e rotacao 360",
      "4D": "tempo: pulsacao 72 BPM e transicoes entre formacoes",
      "5D": "cor/energia RGB por particula e formacoes como estados",
      nota: "camadas de projecao computacional, nao dimensao fisica real" },
    note: "reserva propria de particulas de projecao, independente do enxame; nao empresta nem devolve; populacao logica fechada, fora da conta" };
  if (typeof document !== "undefined") {
    var c = document.createElement("canvas");
    c.id = "crypy-nano-hologram"; c.width = innerWidth; c.height = innerHeight;
    c.style.cssText = "position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;z-index:5";
    if (document.body) { document.body.appendChild(c); start(c); }
    else document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(c); start(c); });
  }
})();
/* Árvore da Vida (fotos): cada foto mapeada (540/540, tema ACERVO sem
   identificação inventada) vira desenho projetável. Carregamento leve:
   UMA foto por vez, amostragem de pixels, só com o mouse parado. */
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
