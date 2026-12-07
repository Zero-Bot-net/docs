(function () {
  'use strict';
  try {
    var t = localStorage.getItem('zb-docs-theme');
    if (t === 'dark' || t === 'light') {
      document.documentElement.setAttribute('data-theme', t);
    }
  } catch (e) { /* storage unavailable: fall back to prefers-color-scheme */ }
})();
