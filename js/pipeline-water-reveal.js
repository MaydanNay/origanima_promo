/**
 * Фон секции pipeline: скрыт завесой; у курсора — «водяное» окно;
 * пунктирное поле — постоянное прямоугольное окно в завесе.
 */
(function () {
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function veilColor() {
    const theme = document.documentElement.getAttribute('data-theme');
    return theme === 'light' ? '#e2e2e2' : '#0f0f10';
  }

  function initPipelineWaterReveal() {
    const root = document.getElementById('pipeline');
    const canvas = document.getElementById('pipelineWaterVeil');
    const hint = document.getElementById('pipelineWaterHint');
    const revealWindow = document.getElementById('pipelineRevealWindow');
    if (!root || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let pointer = null;
    let lastPointer = null;
    let trail = [];
    let rafId = null;
    let phase = 'hidden'; // hidden | revealing | fading
    let fadeResetStart = 0;

    const FADE_RESET_MS = 520;

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function paintSolidVeil() {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = veilColor();
      ctx.fillRect(0, 0, width, height);
    }

    function cutRect(x, y, w, h, radius) {
      if (w <= 0 || h <= 0) return;
      const r = Math.min(radius, w / 2, h / 2);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 1)';
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
      ctx.fill();
    }

    function cutWindow(x, y, radius) {
      if (radius <= 0.5) return;
      const g = ctx.createRadialGradient(x, y, radius * 0.12, x, y, radius);
      g.addColorStop(0, 'rgba(0, 0, 0, 1)');
      g.addColorStop(0.45, 'rgba(0, 0, 0, 0.92)');
      g.addColorStop(0.78, 'rgba(0, 0, 0, 0.35)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    function getRevealWindowRect() {
      if (!revealWindow) return null;
      const rootRect = root.getBoundingClientRect();
      const rect = revealWindow.getBoundingClientRect();
      return {
        x: rect.left - rootRect.left,
        y: rect.top - rootRect.top,
        w: rect.width,
        h: rect.height,
      };
    }

    function cutRevealWindow() {
      const rect = getRevealWindowRect();
      if (!rect) return;
      cutRect(rect.x, rect.y, rect.w, rect.h, 10);
    }

    function drawReveal(now, strength) {
      if (!lastPointer || strength <= 0.002) return;

      cutWindow(lastPointer.x, lastPointer.y, 96 * strength);

      trail.forEach(function (p) {
        const age = (now - p.t) / 320;
        if (age < 0.08) return;
        const wobble = Math.sin(age * Math.PI * 3) * 6;
        cutWindow(
          p.x + wobble,
          p.y - wobble * 0.4,
          72 * (1 - age * 0.85) * strength
        );
      });
    }

    function paintVeilWithHoles(now, strength) {
      paintSolidVeil();
      cutRevealWindow();
      if (strength > 0) {
        drawReveal(now, strength);
      }
    }

    function finishHidden() {
      phase = 'hidden';
      pointer = null;
      lastPointer = null;
      trail = [];
      paintVeilWithHoles(performance.now(), 0);
      root.classList.remove('is-active', 'is-fading');
      if (hint) hint.classList.remove('is-hidden');
      rafId = null;
    }

    function render() {
      const now = performance.now();

      if (phase === 'fading') {
        const t = Math.min(1, (now - fadeResetStart) / FADE_RESET_MS);
        const strength = 1 - easeOutCubic(t);
        paintVeilWithHoles(now, strength);

        if (t >= 1) {
          finishHidden();
          return;
        }

        rafId = requestAnimationFrame(render);
        return;
      }

      if (phase === 'revealing' && pointer) {
        lastPointer = { x: pointer.x, y: pointer.y };
        trail.push({ x: pointer.x, y: pointer.y, t: now });
        trail = trail.filter(function (p) {
          return now - p.t < 320;
        });
        paintVeilWithHoles(now, 1);
        rafId = requestAnimationFrame(render);
        return;
      }

      paintVeilWithHoles(now, 0);
      rafId = null;
    }

    function scheduleRender() {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      rafId = requestAnimationFrame(render);
    }

    function refreshVeil() {
      paintVeilWithHoles(performance.now(), phase === 'revealing' ? 1 : 0);
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      finishHidden();
    }

    function activateReveal(p) {
      phase = 'revealing';
      pointer = p;
      lastPointer = { x: p.x, y: p.y };
      root.classList.remove('is-fading');
      root.classList.add('is-active');
      if (hint) hint.classList.add('is-hidden');
      scheduleRender();
    }

    function startFadeReset() {
      if (phase === 'fading' || phase === 'hidden') return;

      if (pointer) {
        lastPointer = { x: pointer.x, y: pointer.y };
      }
      if (!lastPointer) {
        stopLoop();
        return;
      }

      phase = 'fading';
      fadeResetStart = performance.now();
      pointer = null;
      root.classList.remove('is-active');
      root.classList.add('is-fading');
      if (hint) hint.classList.remove('is-hidden');
      scheduleRender();
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = root.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      refreshVeil();
    }

    function localPoint(event) {
      const rect = root.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    }

    function isNoRevealZone(target) {
      return !!(
        target &&
        target.closest &&
        (target.closest('.pipeline-water-no-reveal') ||
          target.closest('.pipeline-reveal-window'))
      );
    }

    function onPointerMove(event) {
      if (isNoRevealZone(event.target)) {
        if (phase === 'revealing') {
          startFadeReset();
        }
        return;
      }

      const p = localPoint(event);
      if (p.x < 0 || p.y < 0 || p.x > width || p.y > height) return;

      activateReveal(p);
    }

    function onPointerLeave() {
      stopLoop();
    }

    if (REDUCED_MOTION) {
      canvas.style.display = 'none';
      if (hint) hint.style.display = 'none';
      root.classList.add('is-revealed');
      return;
    }

    resize();
    requestAnimationFrame(function () {
      refreshVeil();
    });
    window.addEventListener('resize', function () {
      resize();
      if (phase === 'revealing' && pointer) {
        scheduleRender();
      }
    });
    document.addEventListener('pipeline-reveal-window-change', refreshVeil);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerdown', onPointerMove);
    root.addEventListener('pointerleave', onPointerLeave);
  }

  document.addEventListener('DOMContentLoaded', initPipelineWaterReveal);
})();
