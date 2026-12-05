/* CRYPY QUANTUM GRAPHICS — adaptive capability layer.
 * Detects browser APIs and device constraints; never installs drivers or claims
 * NVIDIA/RTX/DLSS unless a compatible service explicitly provides them.
 */
(function () {
  "use strict";
  if (window.__CRYPY_QUANTUM_GRAPHICS__) return;
  window.__CRYPY_QUANTUM_GRAPHICS__ = true;

  var nav = window.navigator || {};
  var root = document.documentElement;
  var connection = nav.connection || nav.mozConnection || nav.webkitConnection || {};
  var reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var coarsePointer = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  var width = Math.max(window.innerWidth || 0, document.documentElement.clientWidth || 0);
  var mobile = coarsePointer && width < 900;
  var cores = Number(nav.hardwareConcurrency) || 0;
  var memory = Number(nav.deviceMemory) || 0;
  var saveData = !!connection.saveData;
  var slowNetwork = /^(slow-2g|2g)$/.test(String(connection.effectiveType || "").toLowerCase());
  var modeRank = { economy: 0, performance: 1, quantum: 2 };
  var mode = "economy";
  var ceiling = "economy";
  var api = "cpu";
  var gpuVendor = "unknown";
  var gpuRenderer = "unknown";
  var webgpuAvailable = false;
  var webglAvailable = false;
  var rafFps = null;
  var lowWindows = 0;
  var highWindows = 0;
  var rafId = 0;
  var frameCount = 0;
  var sampleStart = 0;

  function inspectWebGL() {
    var canvas = document.createElement("canvas");
    var gl = null;
    try {
      gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
        canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
      if (!gl) return { available: false, vendor: "unknown", renderer: "unknown" };
      var ext = gl.getExtension("WEBGL_debug_renderer_info");
      var vendor = ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
      var renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      var result = { available: true, vendor: String(vendor || "unknown"), renderer: String(renderer || "unknown") };
      var lose = gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext();
      return result;
    } catch (_) {
      return { available: false, vendor: "unknown", renderer: "unknown" };
    }
  }

  var webgl = inspectWebGL();
  webglAvailable = webgl.available;
  if (webglAvailable) {
    gpuVendor = webgl.vendor;
    gpuRenderer = webgl.renderer;
    api = "webgl";
  }

  function isSoftwareRenderer(value) {
    return /(swiftshader|llvmpipe|software raster|microsoft basic render)/i.test(String(value || ""));
  }

  function classify() {
    if (saveData || slowNetwork || reducedMotion || mobile || cores && cores <= 2 || memory && memory <= 2) {
      return "economy";
    }
    if ((!webglAvailable && !webgpuAvailable) || (webglAvailable && isSoftwareRenderer(gpuRenderer))) return "economy";
    if (cores >= 8 && memory >= 8 && webgpuAvailable) return "quantum";
    if (cores >= 6 && memory >= 4) return "performance";
    if (cores >= 4 && memory >= 4 && !mobile) return "performance";
    return "economy";
  }

  function profile() {
    return {
      mode: mode,
      maxMode: ceiling,
      api: api,
      webgpu: webgpuAvailable,
      webgl: webglAvailable,
      gpuVendor: gpuVendor,
      gpuRenderer: gpuRenderer,
      deviceClass: mobile ? "mobile" : "desktop-or-tablet",
      hardwareConcurrency: cores || null,
      deviceMemoryGB: memory || null,
      saveData: saveData,
      reducedMotion: reducedMotion,
      rafCadenceFps: rafFps
    };
  }

  function applyMode(next, reason) {
    if (!modeRank.hasOwnProperty(next)) return;
    if (modeRank[next] > modeRank[ceiling]) next = ceiling;
    if (mode === next) return;
    mode = next;
    var values = {
      economy: { scale: "0.72", particles: "0.22", shadows: "0", glow: "0.38", texture: "0.60" },
      performance: { scale: "0.90", particles: "0.62", shadows: "0.60", glow: "0.78", texture: "0.86" },
      quantum: { scale: "1", particles: "1", shadows: "1", glow: "1", texture: "1" }
    }[mode];
    root.dataset.crypyGraphicsMode = mode;
    root.style.setProperty("--crypy-render-scale", values.scale);
    root.style.setProperty("--crypy-particle-budget", values.particles);
    root.style.setProperty("--crypy-shadow-quality", values.shadows);
    root.style.setProperty("--crypy-glow-quality", values.glow);
    root.style.setProperty("--crypy-texture-quality", values.texture);
    window.dispatchEvent(new CustomEvent("crypy:graphicschange", {
      detail: { profile: profile(), reason: reason || "capability-detection" }
    }));
  }

  function lowerMode() {
    if (modeRank[mode] > 0) applyMode(modeRank[mode] === 2 ? "performance" : "economy", "runtime-pressure");
  }

  function raiseMode() {
    if (modeRank[mode] < modeRank[ceiling]) applyMode(modeRank[mode] === 0 ? "performance" : "quantum", "sustained-headroom");
  }

  function monitorFrames(now) {
    if (document.hidden || reducedMotion) {
      rafId = 0;
      return;
    }
    frameCount++;
    if (!sampleStart) sampleStart = now;
    if (now - sampleStart >= 5000) {
      rafFps = Math.round(frameCount * 1000 / (now - sampleStart));
      frameCount = 0;
      sampleStart = now;
      if (rafFps < 38) {
        lowWindows++;
        highWindows = 0;
        if (lowWindows >= 2) { lowerMode(); lowWindows = 0; }
      } else if (rafFps >= 54) {
        highWindows++;
        lowWindows = 0;
        if (highWindows >= 6) { raiseMode(); highWindows = 0; }
      } else {
        lowWindows = 0;
        highWindows = 0;
      }
      window.dispatchEvent(new CustomEvent("crypy:graphicsmetrics", { detail: profile() }));
    }
    rafId = window.requestAnimationFrame(monitorFrames);
  }

  function startMonitor() {
    if (!rafId && !document.hidden && !reducedMotion && typeof window.requestAnimationFrame === "function") {
      sampleStart = 0;
      frameCount = 0;
      rafId = window.requestAnimationFrame(monitorFrames);
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      startMonitor();
    }
  });

  ceiling = classify();
  mode = "economy";
  applyMode(ceiling, "initial-capability-detection");

  if (nav.gpu && typeof nav.gpu.requestAdapter === "function") {
    nav.gpu.requestAdapter({ powerPreference: mobile ? "low-power" : "high-performance" })
      .then(function (adapter) {
        if (!adapter) return;
        webgpuAvailable = true;
        api = "webgpu";
        var info = adapter.info || {};
        if (info.vendor) gpuVendor = String(info.vendor);
        if (info.architecture) gpuRenderer = String(info.architecture);
        ceiling = classify();
        if (modeRank[ceiling] > modeRank[mode]) applyMode(ceiling, "webgpu-adapter-detected");
        window.dispatchEvent(new CustomEvent("crypy:graphicsready", { detail: profile() }));
      })
      .catch(function () {
        window.dispatchEvent(new CustomEvent("crypy:graphicsready", { detail: profile() }));
      });
  }

  if (!root.dataset.crypyGraphicsMode) {
    root.dataset.crypyGraphicsMode = mode;
    root.style.setProperty("--crypy-render-scale", "0.72");
    root.style.setProperty("--crypy-particle-budget", "0.22");
    root.style.setProperty("--crypy-shadow-quality", "0");
    root.style.setProperty("--crypy-glow-quality", "0.38");
    root.style.setProperty("--crypy-texture-quality", "0.60");
  }

  window.CRYPY_QUANTUM_GRAPHICS = Object.freeze({
    getProfile: profile,
    refresh: function () {
      ceiling = classify();
      if (modeRank[mode] > modeRank[ceiling]) applyMode(ceiling, "manual-refresh");
      else if (modeRank[mode] < modeRank[ceiling]) applyMode(ceiling, "manual-refresh");
      return profile();
    }
  });

  startMonitor();
  window.dispatchEvent(new CustomEvent("crypy:graphicsready", { detail: profile() }));
})();
