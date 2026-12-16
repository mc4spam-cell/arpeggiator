// Système multilingue d'Arpeggiator. Copié de Harmonie, STORE propre à ce projet.
// API : window.i18n.t(key), .setLang(code), .LANGS, .lang, .apply(root), .isRTL().
// Les éléments statiques utilisent data-i18n="clé" ou data-i18n-attr="attr:clé,…".
// Les scripts applicatifs écoutent window.addEventListener('langchange', …).

(() => {
  'use strict';

  const LANGS = [
    { code: 'fr', flag: '🇫🇷', name: 'Français' },
    { code: 'en', flag: '🇬🇧', name: 'English' },
    { code: 'es', flag: '🇪🇸', name: 'Español' },
    { code: 'de', flag: '🇩🇪', name: 'Deutsch' },
  ];
  const RTL = new Set();
  const STORE = 'arpeggiator.lang';
  const FALLBACK = 'en';
  const DEFAULT = 'fr';

  const DICT = {};
  window.__i18nAdd = (code, obj) => { DICT[code] = Object.assign(DICT[code] || {}, obj); };

  let current = DEFAULT;
  try {
    let saved = localStorage.getItem(STORE);
    if (!saved) { // migration arpegiator → arpeggiator
      const old = localStorage.getItem('arpegiator.lang');
      if (old) { localStorage.setItem(STORE, old); localStorage.removeItem('arpegiator.lang'); saved = old; }
    }
    if (saved && LANGS.find(l => l.code === saved)) current = saved;
  } catch (e) { /* stockage indisponible */ }

  function t(key, ...args) {
    let s = (DICT[current] && DICT[current][key])
         || (DICT[FALLBACK] && DICT[FALLBACK][key])
         || key;
    for (let i = 0; i < args.length; i++) s = s.replace('%' + (i + 1), args[i]);
    return s;
  }

  function apply(root) {
    (root || document).querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    (root || document).querySelectorAll('[data-i18n-attr]').forEach(el => {
      for (const pair of el.getAttribute('data-i18n-attr').split(',')) {
        const [attr, key] = pair.split(':').map(s => s.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      }
    });
  }

  function setLang(code) {
    if (!LANGS.find(l => l.code === code)) return;
    current = code;
    try { localStorage.setItem(STORE, code); } catch (e) { /* stockage indisponible */ }
    document.documentElement.lang = code;
    document.documentElement.dir = RTL.has(code) ? 'rtl' : 'ltr';
    apply();
    window.dispatchEvent(new Event('langchange'));
  }

  window.i18n = {
    LANGS,
    get lang() { return current; },
    setLang, t, apply,
    isRTL: () => RTL.has(current),
  };

  const init = () => {
    document.documentElement.lang = current;
    document.documentElement.dir = RTL.has(current) ? 'rtl' : 'ltr';
    apply();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
