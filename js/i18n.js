(function () {
  'use strict';

  var LANG_KEY = 'lang';

  var strings = {
    ru: {
      'hero.label.char': 'Концепт персонажа',
      'hero.label.video': 'AI-видео',
      'hero.label.photo': 'Генерация фото',
      'hero.label.social': 'Креатив для соцсетей',
      'hero.label.fashion': 'Модный дизайн',
      'hero.label.product': 'Карточка товара'
    },
    en: {
      'hero.label.char': 'Character Concept',
      'hero.label.video': 'AI Video',
      'hero.label.photo': 'Photo Generation',
      'hero.label.social': 'Social Media Creative',
      'hero.label.fashion': 'Fashion Design',
      'hero.label.product': 'Product Visuals'
    }
  };

  function normalizeLang(lang) {
    if (!lang) return 'ru';
    lang = String(lang).toLowerCase().split('-')[0];
    return lang === 'en' ? 'en' : 'ru';
  }

  function getLang() {
    var params = new URLSearchParams(window.location.search);
    var fromQuery = params.get('lang');
    if (fromQuery === 'en' || fromQuery === 'ru') {
      try { localStorage.setItem(LANG_KEY, fromQuery); } catch (e) {}
      return fromQuery;
    }
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'ru') return saved;
    } catch (e) {}
    return normalizeLang(document.documentElement.getAttribute('lang'));
  }

  function t(key, lang) {
    var bucket = strings[lang || getLang()] || strings.ru;
    return bucket[key] || strings.ru[key] || key;
  }

  function applyI18n(lang) {
    lang = normalizeLang(lang || getLang());
    document.documentElement.setAttribute('lang', lang);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var value = t(key, lang);
      if (!value || value === key) return;

      if (el.hasAttribute('data-i18n-attr')) {
        el.setAttribute(el.getAttribute('data-i18n-attr'), value);
      } else if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = value;
      } else {
        el.textContent = value;
      }
    });
  }

  window.I18n = {
    getLang: getLang,
    t: t,
    apply: applyI18n
  };
})();
