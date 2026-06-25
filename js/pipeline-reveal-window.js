(function () {
  function initPipelineRevealWindow() {
    var root = document.getElementById('pipeline');
    var side = document.querySelector('.pipeline-reveal-side');
    var frame = document.getElementById('pipelineRevealWindow');
    if (!root || !side || !frame) return;

    var resizeHandle = frame.querySelector('.pipeline-reveal-window__resize');
    if (!resizeHandle) return;

    var MIN_W = 108;
    var MIN_H = 88;
    var mode = null;
    var pointerId = null;
    var startX = 0;
    var startY = 0;
    var startLeft = 0;
    var startTop = 0;
    var startW = 0;
    var startH = 0;

    function notifyChange() {
      document.dispatchEvent(new CustomEvent('pipeline-reveal-window-change'));
    }

    function rootSize() {
      return {
        width: root.clientWidth,
        height: root.clientHeight,
      };
    }

    function framePosition() {
      var rootRect = root.getBoundingClientRect();
      var frameRect = frame.getBoundingClientRect();
      return {
        left: frameRect.left - rootRect.left,
        top: frameRect.top - rootRect.top,
        width: frameRect.width,
        height: frameRect.height,
      };
    }

    function clampFrame(left, top, width, height) {
      var bounds = rootSize();
      var maxW = Math.max(MIN_W, bounds.width - 4);
      var maxH = Math.max(MIN_H, bounds.height - 4);

      width = Math.max(MIN_W, Math.min(width, maxW));
      height = Math.max(MIN_H, Math.min(height, maxH));
      left = Math.max(0, Math.min(left, bounds.width - width));
      top = Math.max(0, Math.min(top, bounds.height - height));

      frame.style.left = left + 'px';
      frame.style.top = top + 'px';
      frame.style.width = width + 'px';
      frame.style.height = height + 'px';
      notifyChange();
    }

    function applyDefaultLayout() {
      var rootRect = root.getBoundingClientRect();
      var sideRect = side.getBoundingClientRect();
      var sideLeft = sideRect.left - rootRect.left;
      var sideTop = sideRect.top - rootRect.top;
      var sideWidth = sideRect.width;
      var sideHeight = sideRect.height;

      if (sideWidth < MIN_W || sideHeight < MIN_H) return;

      var width = Math.round(sideWidth * 0.92);
      var height = Math.round(sideHeight * 0.72);
      var left = sideLeft + sideWidth - width + 10;
      var top = sideTop - 10;
      clampFrame(left, top, width, height);
    }

    function scheduleDefaultLayout() {
      applyDefaultLayout();
      requestAnimationFrame(function () {
        applyDefaultLayout();
      });
    }

    function onResize() {
      var pos = framePosition();
      clampFrame(pos.left, pos.top, pos.width, pos.height);
    }

    function onPointerMove(event) {
      if (!mode || event.pointerId !== pointerId) return;

      var dx = event.clientX - startX;
      var dy = event.clientY - startY;

      if (mode === 'drag') {
        clampFrame(startLeft + dx, startTop + dy, startW, startH);
        return;
      }

      if (mode === 'resize') {
        clampFrame(startLeft, startTop, startW + dx, startH + dy);
      }
    }

    function endInteraction() {
      if (!mode) return;
      mode = null;
      pointerId = null;
      frame.classList.remove('is-dragging', 'is-resizing');
      notifyChange();
    }

    function beginInteraction(event, nextMode) {
      var pos = framePosition();
      mode = nextMode;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startLeft = pos.left;
      startTop = pos.top;
      startW = pos.width;
      startH = pos.height;

      frame.classList.toggle('is-dragging', nextMode === 'drag');
      frame.classList.toggle('is-resizing', nextMode === 'resize');
      frame.setPointerCapture(event.pointerId);
      event.preventDefault();
    }

    frame.addEventListener('pointerdown', function (event) {
      if (event.target === resizeHandle) return;
      beginInteraction(event, 'drag');
    });

    resizeHandle.addEventListener('pointerdown', function (event) {
      event.stopPropagation();
      beginInteraction(event, 'resize');
    });

    frame.addEventListener('pointermove', onPointerMove);
    resizeHandle.addEventListener('pointermove', onPointerMove);
    frame.addEventListener('pointerup', endInteraction);
    frame.addEventListener('pointercancel', endInteraction);
    resizeHandle.addEventListener('pointerup', endInteraction);
    resizeHandle.addEventListener('pointercancel', endInteraction);

    window.addEventListener('resize', onResize);
    scheduleDefaultLayout();
  }

  document.addEventListener('DOMContentLoaded', initPipelineRevealWindow);
})();
