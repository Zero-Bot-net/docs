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
  function closeNav() {
    root.classList.remove('nav-open');
    if (navBtn) navBtn.setAttribute('aria-expanded', 'false');
  }
  if (navBtn) {
    navBtn.addEventListener('click', function () {
      var open = root.classList.toggle('nav-open');
      navBtn.setAttribute('aria-expanded', String(open));
    });
  }

  var nav = document.getElementById('site-nav');
  if (nav) {
    nav.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') closeNav();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });

  // Contents rail: mark the heading the reader is looking at.
  var toc = document.querySelector('.toc');
  if (toc) {
    var items = {};
    var headings = [];
    Array.prototype.forEach.call(toc.querySelectorAll('a'), function (a) {
      var id = decodeURIComponent(a.getAttribute('href').slice(1));
      items[id] = a.parentNode;
    });
    Array.prototype.forEach.call(document.querySelectorAll('article h2[id], article h3[id]'), function (h) {
      headings.push(h);
    });
    var setActive = function (id) {
      Array.prototype.forEach.call(toc.querySelectorAll('li'), function (li) {
        li.classList.remove('active');
      });
      if (items[id]) items[id].classList.add('active');
    };
    if (headings.length && 'IntersectionObserver' in window) {
      var visible = {};
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting;
        });
        for (var i = 0; i < headings.length; i++) {
          if (visible[headings[i].id]) { setActive(headings[i].id); return; }
        }
      }, { rootMargin: '-72px 0px -68% 0px', threshold: 0 });
      headings.forEach(function (h) { io.observe(h); });
    }
    toc.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') {
        setActive(decodeURIComponent(e.target.getAttribute('href').slice(1)));
      }
    });
  }

  // The "Search" button at the top of the Contents rail opens the same Pagefind
  // dialog as the top bar's own trigger (which is hidden on wide screens).
  var railSearch = document.getElementById('rail-search');
  if (railSearch) {
    var trigger = document.querySelector('pagefind-modal-trigger');
    if (trigger) {
      railSearch.addEventListener('click', function () {
        var button = trigger.querySelector('button') || trigger;
        if (button && typeof button.click === 'function') button.click();
      });
    } else {
      railSearch.hidden = true;
    }
  }

  // A copy button on every fenced block.
  Array.prototype.forEach.call(document.querySelectorAll('article pre'), function (pre) {
    var frame = document.createElement('div');
    frame.className = 'code-frame';
    pre.parentNode.insertBefore(frame, pre);
    frame.appendChild(pre);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    var reset = function () {
      btn.textContent = 'Copy';
      btn.removeAttribute('data-copied');
    };
    var done = function () {
      btn.textContent = 'Copied';
      btn.setAttribute('data-copied', 'true');
      window.setTimeout(reset, 1600);
    };
    btn.addEventListener('click', function () {
      var code = pre.querySelector('code') || pre;
      var text = code.textContent || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
        return;
      }
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (err) { /* ignore */ }
      document.body.removeChild(ta);
    });
    frame.appendChild(btn);
  });
})();
