(function () {
  var canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var nodes = [];
  var NODE_COUNT = 70;
  var MAX_DIST = 160;
  var ACCENT_RATIO = 0.07;
  var rafId;
  var isDark = true;

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') !== 'light';
  }

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  function spawnNodes() {
    nodes = [];
    for (var i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.5 + 0.8,
        accent: Math.random() < ACCENT_RATIO,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    isDark = getTheme();

    var lineAlphaBase = isDark ? 0.12 : 0.07;
    var nodeAlpha = isDark ? 0.2 : 0.12;
    var accentAlpha = isDark ? 0.65 : 0.5;

    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          var alpha = lineAlphaBase * (1 - dist / MAX_DIST);
          var isAccentLine = a.accent || b.accent;
          if (isAccentLine) {
            ctx.strokeStyle = 'rgba(214,255,63,' + (alpha * 2.5) + ')';
          } else {
            ctx.strokeStyle = isDark
              ? 'rgba(255,255,255,' + alpha + ')'
              : 'rgba(0,0,0,' + alpha + ')';
          }
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      if (n.accent) {
        ctx.fillStyle = 'rgba(214,255,63,' + accentAlpha + ')';
        ctx.shadowColor = 'rgba(214,255,63,0.6)';
        ctx.shadowBlur = 6;
      } else {
        ctx.fillStyle = isDark
          ? 'rgba(255,255,255,' + nodeAlpha + ')'
          : 'rgba(0,0,0,' + nodeAlpha + ')';
        ctx.shadowBlur = 0;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function update() {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < -20) n.x = canvas.width + 20;
      if (n.x > canvas.width + 20) n.x = -20;
      if (n.y < -20) n.y = canvas.height + 20;
      if (n.y > canvas.height + 20) n.y = -20;
    }
  }

  function loop() {
    update();
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function handleResize() {
    resize();
    spawnNodes();
  }

  window.addEventListener('resize', handleResize);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      resize();
      spawnNodes();
      loop();
    });
  } else {
    resize();
    spawnNodes();
    loop();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      loop();
    }
  });
})();
