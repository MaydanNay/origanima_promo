/**
 * Header glass — body-level fixed blur layers.
 * Bypasses Chromium/Yandex bug where backdrop-filter inside fixed header fails.
 */
(function () {
  'use strict';

  var portal = null;
  var pairs = [];

  function isGlassTheme() {
    var t = document.documentElement.getAttribute('data-theme');
    return t === 'light' || t === 'dark';
  }

  function getHosts() {
    var header = document.querySelector('.site-header');
    if (!header) return [];
    return [
      header.querySelector('.brand'),
      header.querySelector('.top-nav'),
      header.querySelector('.header-right .theme-toggle-btn')
    ].filter(Boolean);
  }

  function ensurePortal() {
    if (portal) return portal;
    portal = document.createElement('div');
    portal.id = 'header-glass-portal';
    portal.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(portal, document.body.firstChild);
    return portal;
  }

  function build() {
    ensurePortal();
    portal.innerHTML = '';
    pairs = [];

    getHosts().forEach(function (host) {
      var layer = document.createElement('div');
      layer.className = 'header-glass-layer';
      if (host.classList.contains('theme-toggle-btn')) {
        layer.classList.add('header-glass-layer--toggle');
      }
      portal.appendChild(layer);

      host.addEventListener('mouseenter', function () {
        layer.classList.add('is-hover');
      });
      host.addEventListener('mouseleave', function () {
        layer.classList.remove('is-hover');
      });

      pairs.push({ host: host, layer: layer });

      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(sync).observe(host);
      }
    });
  }

  function sync() {
    if (!pairs.length) return;

    pairs.forEach(function (pair) {
      var host = pair.host;
      var layer = pair.layer;
      var cs = window.getComputedStyle(host);

      if (!isGlassTheme() || cs.display === 'none' || cs.visibility === 'hidden') {
        layer.style.display = 'none';
        return;
      }

      var rect = host.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) {
        layer.style.display = 'none';
        return;
      }

      layer.style.display = 'block';
      layer.style.top = rect.top + 'px';
      layer.style.left = rect.left + 'px';
      layer.style.width = rect.width + 'px';
      layer.style.height = rect.height + 'px';
      layer.style.borderRadius = cs.borderRadius;
    });
  }

  function init() {
    build();
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    window.addEventListener('load', sync);

    new MutationObserver(function () {
      build();
      sync();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(sync);
    }

    /* Re-sync while header entrance animation runs */
    var n = 0;
    (function tick() {
      sync();
      if (++n < 90) requestAnimationFrame(tick);
    })();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.HeaderGlass = { sync: sync, rebuild: build };
})();
