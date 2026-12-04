/* CRYPY COLMEIA PERFORMANCE CORE v1
 * Safe progressive enhancements: no content removal, no source-image replacement.
 */
(() => {
  'use strict';
  if (window.__CRYPY_PERFORMANCE_CORE__) return;
  window.__CRYPY_PERFORMANCE_CORE__ = true;

  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = !!(connection && connection.saveData);
  const slowNetwork = !!(connection && /^(slow-2g|2g)$/.test(connection.effectiveType || ''));
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Let the browser decode images asynchronously and defer images below the first viewport.
  const prepareImages = () => {
    const viewport = window.innerHeight || 800;
    document.querySelectorAll('img').forEach((img) => {
      if (!img.complete && !img.hasAttribute('loading') && img.getBoundingClientRect().top > viewport * 1.25) {
        img.loading = 'lazy';
      }
      if (!img.hasAttribute('decoding')) img.decoding = 'async';
    });
    document.querySelectorAll('iframe').forEach((frame) => {
      if (!frame.hasAttribute('loading')) frame.loading = 'lazy';
    });
  };

  if ('requestIdleCallback' in window) {
    requestIdleCallback(prepareImages, { timeout: 1800 });
  } else {
    window.addEventListener('load', () => setTimeout(prepareImages, 250), { once: true });
  }

  // Warm only same-origin HTML pages when the visitor shows intent.
  const warmed = new Set();
  const warmPage = (anchor) => {
    if (!anchor || saveData || slowNetwork) return;
    let url;
    try { url = new URL(anchor.href, location.href); } catch (_) { return; }
    if (url.origin !== location.origin || url.search || url.hash || !/\.html?$/i.test(url.pathname)) return;
    if (url.href === location.href || warmed.has(url.href)) return;
    warmed.add(url.href);
    const hint = document.createElement('link');
    hint.rel = 'prefetch';
    hint.href = url.href;
    hint.as = 'document';
    document.head.appendChild(hint);
  };
  document.addEventListener('pointerover', (event) => {
    const anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (anchor) warmPage(anchor);
  }, { passive: true });
  document.addEventListener('focusin', (event) => {
    const anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (anchor) warmPage(anchor);
  });

  // Respect reduced-motion preferences without changing the page's visual design.
  if (reducedMotion) document.documentElement.classList.add('crypy-reduced-motion');

  // Register a conservative static-asset cache. HTML and API responses are never cached.
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !saveData) {
    const register = () => navigator.serviceWorker.register('/dev/crypy-performance-sw.js', { scope: '/' })
      .catch((error) => console.warn('[CRYPY performance] Service worker unavailable:', error));
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }
})();