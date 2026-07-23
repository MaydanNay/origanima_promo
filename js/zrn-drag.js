(function () {
  var root = document.getElementById('zrNodes');
  if (!root) return;

  var gi = root.querySelector('.zrn-gi');
  var svg = root.querySelector('.zrn-svg');
  if (!gi || !svg) return;

  var nodes = {};
  root.querySelectorAll('[data-node]').forEach(function (el) {
    nodes[el.getAttribute('data-node')] = el;
  });

  var wires = Array.prototype.slice.call(svg.querySelectorAll('.zrn-wire'));
  var dragging = null;
  var pad = 8;

  root.querySelectorAll('.zrn-wrap img').forEach(function (img) {
    img.setAttribute('draggable', 'false');
  });

  function port(nodeEl, side, yRatio) {
    var card = nodeEl.querySelector('.zrn-card') || nodeEl;
    var x = nodeEl.offsetLeft + card.offsetLeft + (side === 'right' ? card.offsetWidth : 0);
    var y = nodeEl.offsetTop + card.offsetTop + card.offsetHeight * yRatio;
    return { x: x, y: y };
  }

  function curve(x1, y1, x2, y2) {
    var dx = Math.max(Math.abs(x2 - x1) * 0.45, 48);
    if (x2 < x1) dx = -dx;
    return 'M ' + x1 + ',' + y1 + ' C ' + (x1 + dx) + ',' + y1 + ' ' + (x2 - dx) + ',' + y2 + ' ' + x2 + ',' + y2;
  }

  function updateWires() {
    wires.forEach(function (g) {
      var from = nodes[g.getAttribute('data-from')];
      var to = nodes[g.getAttribute('data-to')];
      if (!from || !to) return;

      var fy = parseFloat(g.getAttribute('data-fy')) || 0.5;
      var ty = parseFloat(g.getAttribute('data-ty')) || 0.5;
      var a = port(from, 'right', fy);
      var b = port(to, 'left', ty);

      var path = g.querySelector('path');
      if (path) path.setAttribute('d', curve(a.x, a.y, b.x, b.y));

      var cFrom = g.querySelector('circle[data-end="from"]');
      var cTo = g.querySelector('circle[data-end="to"]');
      if (cFrom) {
        cFrom.setAttribute('cx', a.x);
        cFrom.setAttribute('cy', a.y);
      }
      if (cTo) {
        cTo.setAttribute('cx', b.x);
        cTo.setAttribute('cy', b.y);
      }
    });
  }

  function clientToGi(clientX, clientY) {
    var rect = gi.getBoundingClientRect();
    var sx = gi.offsetWidth / Math.max(rect.width, 1);
    var sy = gi.offsetHeight / Math.max(rect.height, 1);
    return {
      x: (clientX - rect.left) * sx,
      y: (clientY - rect.top) * sy
    };
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function isMobileChain() {
    return window.matchMedia('(max-width: 768px)').matches;
  }

  function onPointerDown(e) {
    if (e.button != null && e.button !== 0) return;
    if (isMobileChain()) return;
    if (!root.classList.contains('is-visible')) return;

    var wrap = e.currentTarget;
    wrap.classList.add('is-dragging');
    wrap.style.animation = 'none';
    wrap.style.opacity = '1';
    root.classList.add('zrn-wires-ready');

    var pt = clientToGi(e.clientX, e.clientY);
    dragging = {
      el: wrap,
      ox: pt.x - wrap.offsetLeft,
      oy: pt.y - wrap.offsetTop,
      pointerId: e.pointerId
    };

    try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (!dragging || dragging.el !== e.currentTarget) return;
    var pt = clientToGi(e.clientX, e.clientY);
    var el = dragging.el;
    var maxX = gi.offsetWidth - el.offsetWidth - pad;
    var maxY = gi.offsetHeight - el.offsetHeight - pad;
    var x = clamp(pt.x - dragging.ox, pad, Math.max(pad, maxX));
    var y = clamp(pt.y - dragging.oy, pad, Math.max(pad, maxY));
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    updateWires();
  }

  function onPointerUp(e) {
    if (!dragging || dragging.el !== e.currentTarget) return;
    dragging.el.classList.remove('is-dragging');
    try { dragging.el.releasePointerCapture(dragging.pointerId); } catch (err) { /* noop */ }
    dragging = null;
  }

  Object.keys(nodes).forEach(function (id) {
    var el = nodes[id];
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);
  });

  function markReady() {
    updateWires();
    root.classList.add('zrn-wires-ready');
  }

  updateWires();

  if (root.classList.contains('is-visible')) {
    setTimeout(markReady, 900);
  } else {
    var mo = new MutationObserver(function () {
      if (root.classList.contains('is-visible')) {
        mo.disconnect();
        setTimeout(markReady, 900);
      }
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  window.addEventListener('resize', updateWires, { passive: true });
})();
