(function () {
  'use strict';
  var root = document.documentElement;

  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t === 'dark' || t === 'light') return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      themeBtn.setAttribute('aria-pressed', String(next === 'dark'));
      try { localStorage.setItem('zb-docs-theme', next); } catch (e) { /* ignore */ }
    });
  }

  var navBtn = document.getElementById('nav-toggle');
  if (navBtn) {
    navBtn.addEventListener('click', function () {
      var open = root.classList.toggle('nav-open');
      navBtn.setAttribute('aria-expanded', String(open));
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('nav-open')) {
      root.classList.remove('nav-open');
      if (navBtn) navBtn.setAttribute('aria-expanded', 'false');
    }
  });
})();
