/**
 * Интерактивное превью FAB-кнопки AI-примерки (как в amani / la_scarpa / конструкторе).
 */
(function () {
  const ICONS = {
    shopping_bag: {
      label: 'Сумка',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    },
    shirt: {
      label: 'Вешалка',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
    },
    sparkles: {
      label: 'ИИ',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8H4.2l4.9 3.6-1.9 5.8L12 14.6l4.8 3.6-1.9-5.8 4.9-3.6h-5.9z"/><path d="M5 3v4M3 5h4M19 17v4M17 19h4"/></svg>',
    },
  };

  /** Пресеты как в конструкторе / customer-витринах */
  const THEMES = [
    { id: 'streetwear', name: 'Streetwear', color: '#d6ff3f', style: 'outline', bg: '#000000', radius: 28, glow: '0 0 15px rgba(214,255,63,0.25)' },
    { id: 'luxury', name: 'Luxury', color: '#e6c280', style: 'outline', bg: '#12110f', radius: 28, glow: '0 0 15px rgba(230,194,128,0.2)' },
    { id: 'amani', name: 'Amani', color: '#4a342e', style: 'solid', bg: '#4a342e', radius: 28, glow: '0 8px 30px rgba(0,0,0,0.35)' },
    { id: 'scandi', name: 'Scandi', color: '#5f7464', style: 'outline', bg: '#faf6f0', radius: 28, glow: '0 8px 20px rgba(95,116,100,0.2)' },
    { id: 'emerald', name: 'Emerald', color: '#10b981', style: 'solid', bg: '#10b981', radius: 16, glow: '0 0 18px rgba(16,185,129,0.35)' },
    { id: 'neon', name: 'Neon', color: '#f97316', style: 'solid', bg: '#f97316', radius: 8, glow: '0 0 18px rgba(249,115,22,0.4)' },
  ];

  let activeTheme = THEMES[0];
  let activeIcon = 'shopping_bag';

  function renderFab() {
    const fab = document.getElementById('widgetDemoFab');
    const iconWrap = document.getElementById('widgetDemoFabIcon');
    if (!fab || !iconWrap) return;

    const t = activeTheme;
    const iconColor = t.style === 'outline' ? t.color : '#ffffff';

    fab.style.borderRadius = t.radius + 'px';
    fab.style.boxShadow = t.glow;

    if (t.style === 'outline') {
      fab.style.backgroundColor = t.bg;
      fab.style.borderColor = t.color;
      fab.style.color = iconColor;
    } else {
      fab.style.backgroundColor = t.bg;
      fab.style.borderColor = t.color;
      fab.style.color = iconColor;
    }

    iconWrap.innerHTML = ICONS[activeIcon]?.svg || ICONS.shopping_bag.svg;
  }

  function buildColorControls(root) {
    THEMES.forEach(function (theme) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'widget-demo-swatch' + (theme.id === activeTheme.id ? ' active' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', theme.id === activeTheme.id ? 'true' : 'false');
      btn.setAttribute('aria-label', theme.name);
      btn.title = theme.name;
      btn.dataset.themeId = theme.id;

      const dot = document.createElement('span');
      dot.className = 'widget-demo-swatch-dot';
      dot.style.backgroundColor = theme.color;
      if (theme.style === 'outline') {
        dot.style.boxShadow = 'inset 0 0 0 2px ' + theme.bg + ', 0 0 0 1px ' + theme.color;
      }
      btn.appendChild(dot);

      const label = document.createElement('span');
      label.className = 'widget-demo-swatch-label';
      label.textContent = theme.name;
      btn.appendChild(label);

      btn.addEventListener('click', function () {
        activeTheme = theme;
        root.querySelectorAll('.widget-demo-swatch').forEach(function (el) {
          const on = el.dataset.themeId === theme.id;
          el.classList.toggle('active', on);
          el.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderFab();
      });

      root.appendChild(btn);
    });
  }

  function buildIconControls(root) {
    Object.keys(ICONS).forEach(function (key) {
      const meta = ICONS[key];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'widget-demo-icon-btn' + (key === activeIcon ? ' active' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', key === activeIcon ? 'true' : 'false');
      btn.setAttribute('aria-label', meta.label);
      btn.title = meta.label;
      btn.dataset.iconId = key;
      btn.innerHTML = meta.svg;

      btn.addEventListener('click', function () {
        activeIcon = key;
        root.querySelectorAll('.widget-demo-icon-btn').forEach(function (el) {
          const on = el.dataset.iconId === key;
          el.classList.toggle('active', on);
          el.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderFab();
      });

      root.appendChild(btn);
    });
  }

  function initWidgetDemo() {
    const root = document.getElementById('widget-demo');
    if (!root) return;

    const colorsRoot = document.getElementById('widgetDemoColors');
    const iconsRoot = document.getElementById('widgetDemoIcons');
    if (!colorsRoot || !iconsRoot) return;

    buildColorControls(colorsRoot);
    buildIconControls(iconsRoot);
    renderFab();

    const fab = document.getElementById('widgetDemoFab');
    if (fab) {
      fab.addEventListener('click', function () {
        fab.classList.add('widget-demo-fab-pulse');
        window.setTimeout(function () {
          fab.classList.remove('widget-demo-fab-pulse');
        }, 320);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initWidgetDemo);
})();
