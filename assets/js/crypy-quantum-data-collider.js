/* CRYPY QUANTUM DATA COLLIDER — visualização de fluxo dos índices públicos da Colmeia.
 * Camada decorativa: não lê conteúdo privado, não altera dados e não simula processamento real.
 */
(function () {
  "use strict";
  if (window.__CRYPY_QUANTUM_DATA_COLLIDER__) return;
  window.__CRYPY_QUANTUM_DATA_COLLIDER__ = true;

  var script = document.currentScript;
  var root = script && script.src ? new URL("../../", script.src) : new URL("../../", location.href);
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canvas = document.createElement("canvas");
  canvas.id = "crypy-quantum-data-collider";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;opacity:.48";
  var style = document.createElement("style");
  style.id = "crypy-quantum-data-collider-style";
  style.textContent = [
    "html{background:#020805!important}",
    "body{position:relative;isolation:isolate;background-color:transparent!important}",
    "/* Camada decorativa isolada: nao altera position, z-index ou fluxo dos filhos do body. */",
    "#crypy-quantum-data-collider{z-index:-1!important}",
    "@media(prefers-reduced-motion:reduce){#crypy-quantum-data-collider{opacity:.22}}"
  ].join("");
  (document.head || document.documentElement).appendChild(style);
  (document.body || document.documentElement).prepend(canvas);
  var ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  var width = 0, height = 0, dpr = 1, frame = 0, particles = [], labels = [];
  var baseParticles = Math.min(76, Math.max(28, Math.floor((window.innerWidth * window.innerHeight) / 19000)));
  var maxParticles = baseParticles;
  var frameDelay = 50;
  function syncGraphicsProfile() {
    var api = window.CRYPY_QUANTUM_GRAPHICS;
    var profile = api && api.getProfile ? api.getProfile() : null;
    var budget = profile ? (profile.mode === "economy" ? 0.22 : profile.mode === "quantum" ? 1 : 0.62) : 0.62;
    maxParticles = Math.max(12, Math.min(76, Math.round(baseParticles * budget)));
    frameDelay = profile && profile.mode === "economy" ? 80 : profile && profile.mode === "quantum" ? 33 : 50;
    if (particles.length > maxParticles) particles.length = maxParticles;
    while (particles.length < maxParticles) particles.push(makeParticle());
  }
  window.addEventListener("crypy:graphicsready", syncGraphicsProfile);
  window.addEventListener("crypy:graphicschange", syncGraphicsProfile);
  var palette = ["0,255,136", "91,255,190", "255,208,92", "55,210,255"];
  var random = Math.random;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    baseParticles = Math.min(76, Math.max(28, Math.floor((width * height) / 19000)));
    syncGraphicsProfile();
    particles = Array.from({ length: maxParticles }, makeParticle);
    draw(true);
  }
  function makeParticle() {
    var angle = random() * Math.PI * 2;
    var speed = .18 + random() * .58;
    return {
      x: random() * width, y: random() * height,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      r: .8 + random() * 1.8, hue: palette[Math.floor(random() * palette.length)],
      phase: random() * Math.PI * 2, bit: random() > .5 ? "1" : "0"
    };
  }
  function drawHex(x, y, radius, alpha) {
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 3 * i + Math.PI / 6;
      var px = x + Math.cos(a) * radius, py = y + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = "rgba(0,255,136," + alpha + ")";
    ctx.lineWidth = .7;
    ctx.stroke();
  }
  function draw(staticFrame) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    var spacing = 58;
    var offset = staticFrame ? 0 : (frame * .12) % spacing;
    for (var y = -spacing; y < height + spacing; y += spacing) {
      for (var x = -spacing; x < width + spacing; x += spacing) {
        drawHex(x + ((Math.round(y / spacing) % 2) * spacing / 2), y + offset, 12, .055);
      }
    }
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (!staticFrame) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -8 || p.x > width + 8) p.vx *= -1;
        if (p.y < -8 || p.y > height + 8) p.vy *= -1;
        p.phase += .035;
      }
      for (var j = i + 1; j < particles.length; j++) {
        var q = particles[j], dx = p.x - q.x, dy = p.y - q.y;
        var dist2 = dx * dx + dy * dy;
        if (dist2 < 10500) {
          var alpha = (1 - Math.sqrt(dist2) / 103) * .22;
          ctx.strokeStyle = "rgba(0,255,136," + alpha + ")";
          ctx.lineWidth = .65;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          if (!staticFrame && dist2 < 950 && Math.sin(p.phase + q.phase) > .985) {
            var cx = (p.x + q.x) / 2, cy = (p.y + q.y) / 2;
            var pulse = 2 + 5 * Math.abs(Math.sin(p.phase * 2));
            var gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, pulse * 3);
            gradient.addColorStop(0, "rgba(255,224,120,.32)");
            gradient.addColorStop(1, "rgba(0,255,136,0)");
            ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(cx, cy, pulse * 3, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      ctx.fillStyle = "rgba(" + p.hue + "," + (.35 + .35 * Math.abs(Math.sin(p.phase))) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      if (i % 4 === 0) {
        ctx.font = "10px ui-monospace,monospace";
        ctx.fillStyle = "rgba(0,255,136,.20)";
        ctx.fillText(p.bit, p.x + 5, p.y - 4);
      }
    }
    if (labels.length) {
      ctx.font = "10px ui-monospace,monospace";
      labels.slice(0, 22).forEach(function (label, i) {
        var x = (i * 173 + 26) % Math.max(1, width - 130);
        var y = (i * 97 + 38) % Math.max(1, height - 16);
        ctx.fillStyle = "rgba(110,255,180,.13)";
        ctx.fillText(label.slice(0, 24), x, y);
      });
    }
  }
  function animate() {
    if (document.hidden) { window.requestAnimationFrame(animate); return; }
    frame++;
    draw(false);
    window.setTimeout(function () { window.requestAnimationFrame(animate); }, frameDelay);
  }
  function loadIndex() {
    fetch(new URL("assets/data/crypy-page-index.json", root).href, { cache: "force-cache", credentials: "same-origin" })
      .then(function (response) { if (!response.ok) throw new Error("índice indisponível"); return response.json(); })
      .then(function (data) {
        labels = (Array.isArray(data.pages) ? data.pages : []).map(function (page) {
          return String(page.label || page.path || "").toLocaleUpperCase("pt-BR");
        }).filter(Boolean);
        if (reduced) draw(true);
      })
      .catch(function () { labels = ["CRYPY", "COLMEIA", "WEB3.1", "QUANTUM", "BABY", "NEXUS"]; });
  }
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && reduced) draw(true); });
  resize();
  loadIndex();
  if (reduced) draw(true); else window.requestAnimationFrame(animate);
})();