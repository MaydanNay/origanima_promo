(function () {
  const THEME_KEY = 'theme';

  function getInitialTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-logo-light][data-logo-dark]').forEach(function (img) {
      img.src = theme === 'light' ? img.getAttribute('data-logo-light') : img.getAttribute('data-logo-dark');
    });

    document.querySelectorAll('[data-pipeline-bg-light][data-pipeline-bg-dark]').forEach(function (img) {
      img.src = theme === 'light'
        ? img.getAttribute('data-pipeline-bg-light')
        : img.getAttribute('data-pipeline-bg-dark');
    });

    var btn = document.getElementById('themeToggle');
    var btnMobile = document.getElementById('themeToggleMobile');
    var pressed = theme === 'light' ? 'true' : 'false';
    if (btn) btn.setAttribute('aria-pressed', pressed);
    if (btnMobile) btnMobile.setAttribute('aria-pressed', pressed);
  }

  function initThemeToggle() {
    function toggleTheme() {
      var current = document.documentElement.getAttribute('data-theme') || getInitialTheme();
      var next = current === 'light' ? 'dark' : 'light';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    }

    ['themeToggle', 'themeToggleMobile'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', toggleTheme);
    });
  }

  function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const menu = document.getElementById('mobileMenu');
    if (!hamburger || !menu) return;

    hamburger.addEventListener('click', function () {
      menu.classList.toggle('open');
      document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  function initNavHighlight() {
    var page = document.body.getAttribute('data-page');
    if (page === 'pricing' || page === 'features' || page === 'business' || page === 'nodes') return;

    const links = document.querySelectorAll('.top-nav a, .mobile-menu-links a');
    const sections = ['features']
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    if (!sections.length) return;

    function updateActive() {
      let current = 'features';
      sections.forEach(function (section) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 120) current = section.id;
      });

      links.forEach(function (link) {
        const href = link.getAttribute('href') || '';
        var isHome = href === 'index.html' || href === './';
        var isSection = href === '#' + current
          || href === 'index.html#' + current
          || href.endsWith('#' + current);

        if (isHome) {
          link.classList.toggle('active', current === 'features');
        } else {
          link.classList.toggle('active', isSection);
        }
      });
    }

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
  }

  function formatPrice(value) {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  }

  function initBillingToggle() {
    var wrap = document.getElementById('billingToggle');
    if (!wrap) return;

    var buttons = wrap.querySelectorAll('button[data-billing]');
    var priceValues = document.querySelectorAll('.price-value[data-monthly]');

    function setBilling(mode) {
      buttons.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-billing') === mode);
      });

      priceValues.forEach(function (el) {
        var amount = el.getAttribute(mode === 'yearly' ? 'data-yearly' : 'data-monthly');
        var num = el.querySelector('.price-number');
        if (num && amount) num.textContent = formatPrice(amount);
      });

      document.querySelectorAll('.price-period').forEach(function (el) {
        var card = el.closest('.price-card');
        if (card && card.getAttribute('data-plan') === 'free') return;
        el.textContent = mode === 'yearly' ? 'в месяц при оплате за год' : 'в месяц';
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setBilling(btn.getAttribute('data-billing'));
      });
    });
  }

  function initReveal() {
    const items = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('visible'); });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      const parentMap = new Map();

      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const el = entry.target;
          const parent = el.parentElement || document.body;
          if (!parentMap.has(parent)) {
            parentMap.set(parent, []);
          }
          parentMap.get(parent).push(el);
          observer.unobserve(el);
        }
      });

      parentMap.forEach(function (siblings) {
        // Sort siblings based on viewport position to stagger from top-to-bottom & left-to-right
        siblings.sort(function (a, b) {
          const rectA = a.getBoundingClientRect();
          const rectB = b.getBoundingClientRect();
          return (rectA.top - rectB.top) || (rectA.left - rectB.left);
        });

        siblings.forEach(function (el, index) {
          if (!el.style.transitionDelay) {
            el.style.transitionDelay = (index * 80) + 'ms';
          }
          requestAnimationFrame(function () {
            el.classList.add('visible');
            setTimeout(function () {
              el.style.transitionDelay = '';
            }, 1000 + (index * 80));
          });
        });
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    items.forEach(function (el) { observer.observe(el); });
  }

  function initPreloader() {
    var preloader = document.getElementById('preloader');
    if (!preloader) {
      document.body.classList.add('app-loaded');
      return;
    }
    function hidePreloader() {
      setTimeout(function () {
        document.body.classList.add('app-loaded');
        preloader.classList.add('hidden');
        setTimeout(function () {
          if (preloader.parentNode) {
            preloader.parentNode.removeChild(preloader);
          }
        }, 500);
      }, 500);
    }
    if (document.readyState === 'complete') {
      hidePreloader();
    } else {
      window.addEventListener('load', hidePreloader);
    }
  }

  function initAppLinks() {
    const appUrl = (document.body.getAttribute('data-app-url') || 'https://app.origanima.com').replace(/\/$/, '');
    document.querySelectorAll('[data-app-link]').forEach(function (el) {
      const path = el.getAttribute('data-app-link') || '/';
      el.setAttribute('href', appUrl + path);
    });
  }

  function initScrollIndicator() {
    var indicator = document.createElement('div');
    indicator.className = 'scroll-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.innerHTML =
      '<div class="scroll-indicator__track">' +
      '<div class="scroll-indicator__thumb"></div>' +
      '</div>';
    document.body.appendChild(indicator);

    var track = indicator.querySelector('.scroll-indicator__track');
    var thumb = indicator.querySelector('.scroll-indicator__thumb');
    var dragging = false;

    function getMetrics() {
      var scrollHeight = document.documentElement.scrollHeight;
      var clientHeight = document.documentElement.clientHeight;
      var maxScroll = Math.max(0, scrollHeight - clientHeight);
      var trackHeight = track.clientHeight;
      var minThumb = window.innerWidth <= 768 ? 44 : 56;
      var thumbHeight = Math.max(minThumb, Math.round((clientHeight / scrollHeight) * trackHeight));
      var maxThumbTop = Math.max(0, trackHeight - thumbHeight);
      return {
        maxScroll: maxScroll,
        trackHeight: trackHeight,
        thumbHeight: thumbHeight,
        maxThumbTop: maxThumbTop,
      };
    }

    function scrollToThumbTop(thumbTop, metrics) {
      var ratio = metrics.maxThumbTop > 0 ? thumbTop / metrics.maxThumbTop : 0;
      window.scrollTo(0, ratio * metrics.maxScroll);
    }

    function update() {
      if (document.body.style.overflow === 'hidden') {
        indicator.classList.remove('is-visible');
        indicator.classList.add('is-hidden');
        return;
      }

      indicator.classList.remove('is-hidden');
      var metrics = getMetrics();

      if (metrics.maxScroll <= 0) {
        indicator.classList.remove('is-visible');
        return;
      }

      indicator.classList.add('is-visible');
      if (dragging) return;

      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var thumbTop = metrics.maxThumbTop > 0
        ? (scrollTop / metrics.maxScroll) * metrics.maxThumbTop
        : 0;

      thumb.style.height = metrics.thumbHeight + 'px';
      thumb.style.transform = 'translateY(' + thumbTop + 'px)';
    }

    track.addEventListener('pointerdown', function (event) {
      if (event.target === thumb) return;

      var metrics = getMetrics();
      var rect = track.getBoundingClientRect();
      var thumbTop = event.clientY - rect.top - metrics.thumbHeight / 2;
      thumbTop = Math.max(0, Math.min(metrics.maxThumbTop, thumbTop));
      scrollToThumbTop(thumbTop, metrics);
      update();
    });

    thumb.addEventListener('pointerdown', function (event) {
      dragging = true;
      thumb.classList.add('is-dragging');
      thumb.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    thumb.addEventListener('pointermove', function (event) {
      if (!dragging) return;

      var metrics = getMetrics();
      var rect = track.getBoundingClientRect();
      var thumbTop = event.clientY - rect.top - metrics.thumbHeight / 2;
      thumbTop = Math.max(0, Math.min(metrics.maxThumbTop, thumbTop));
      thumb.style.height = metrics.thumbHeight + 'px';
      thumb.style.transform = 'translateY(' + thumbTop + 'px)';
      scrollToThumbTop(thumbTop, metrics);
    });

    function endDrag() {
      dragging = false;
      thumb.classList.remove('is-dragging');
      update();
    }

    thumb.addEventListener('pointerup', endDrag);
    thumb.addEventListener('pointercancel', endDrag);

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
  }

  function initFeaturesAnimation() {
    const targets = document.querySelectorAll('.feat-observe');
    if (!targets.length || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    targets.forEach(function (el) { observer.observe(el); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (window.I18n) window.I18n.apply();
    var initial = getInitialTheme();
    if (!localStorage.getItem(THEME_KEY)) {
      localStorage.setItem(THEME_KEY, initial);
    }
    applyTheme(localStorage.getItem(THEME_KEY) || initial);
    initPreloader();
    initThemeToggle();
    initMobileMenu();
    initNavHighlight();
    initBillingToggle();
    initReveal();
    initFeaturesAnimation();
    initAppLinks();
    initScrollIndicator();
  });
})();
