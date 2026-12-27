/* Horizontal one-screen portfolio navigation */
(function () {
  'use strict';

  var track = document.getElementById('main');
  var panels = track ? Array.prototype.slice.call(track.querySelectorAll('.panel')) : [];
  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menuBtn');
  var currentPage = document.getElementById('currentPage');
  var prevBtn = document.getElementById('prevPanel');
  var nextBtn = document.getElementById('nextPanel');
  var activeIndex = 0;
  var ticking = false;
  var wheelLocked = false;

  // A shared light/dark theme preference for the home and project detail pages.
  var themeToggle = document.getElementById('themeToggle');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (_) {}
    if (themeToggle) {
      var label = theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
    }
    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content', theme === 'dark' ? '#111a2b' : '#ffffff');
  }
  if (themeToggle) {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    themeToggle.addEventListener('click', function () {
      var nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  function panelIndexFromHash() {
    var id = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : 'top';
    var element = document.getElementById(id);
    if (!element) return 0;
    var panel = element.classList && element.classList.contains('panel') ? element : element.closest('.panel');
    var index = panels.indexOf(panel);
    return index < 0 ? 0 : index;
  }

  function goToPanel(index, updateHash) {
    if (!track || !panels.length) return;
    index = Math.max(0, Math.min(panels.length - 1, index));
    var target = panels[index];
    track.scrollTo({ left: target.offsetLeft, behavior: 'smooth' });
    if (updateHash !== false && target.id && history.replaceState) {
      history.replaceState(null, '', '#' + target.id);
    }
    closeMenu();
  }

  function closeMenu() {
    if (!nav || !menuBtn) return;
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', '메뉴 열기');
  }

  function updatePageState() {
    if (!track || !panels.length) return;
    activeIndex = Math.max(0, Math.min(panels.length - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth))));
    if (currentPage) currentPage.textContent = String(activeIndex + 1).padStart(2, '0');
    if (prevBtn) prevBtn.disabled = activeIndex === 0;
    if (nextBtn) nextBtn.disabled = activeIndex === panels.length - 1;
    document.body.classList.toggle('contact-active', activeIndex === panels.length - 1);
    if (nav) {
      nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.classList.toggle('on', link.getAttribute('href') === '#' + panels[activeIndex].id);
      });
    }
    ticking = false;
  }

  if (track && panels.length) {
    // Restore the panel addressed by a deep link, including links from project detail pages.
    var initialIndex = panelIndexFromHash();
    track.scrollLeft = panels[initialIndex].offsetLeft;
    updatePageState();

    track.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updatePageState();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    // Convert vertical mouse-wheel motion into horizontal panel movement on desktop.
    track.addEventListener('wheel', function (event) {
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && Math.abs(event.deltaY) > 5) {
        event.preventDefault();
        if (wheelLocked) return;
        wheelLocked = true;
        goToPanel(activeIndex + (event.deltaY > 0 ? 1 : -1));
        window.setTimeout(function () { wheelLocked = false; }, 680);
      }
    }, { passive: false });

    // Keyboard navigation.
    window.addEventListener('keydown', function (event) {
      var tag = event.target && event.target.tagName ? event.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault(); goToPanel(activeIndex + 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault(); goToPanel(activeIndex - 1);
      } else if (event.key === 'Home') {
        event.preventDefault(); goToPanel(0);
      } else if (event.key === 'End') {
        event.preventDefault(); goToPanel(panels.length - 1);
      }
    });

    // Intercept in-page links so they move the horizontal track rather than the document.
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        var href = link.getAttribute('href');
        if (!href || href === '#') return;
        var id = decodeURIComponent(href.slice(1));
        var element = document.getElementById(id);
        if (!element) return;
        var panel = element.classList.contains('panel') ? element : element.closest('.panel');
        var index = panels.indexOf(panel);
        if (index >= 0) {
          event.preventDefault();
          goToPanel(index);
        }
      });
    });

    window.addEventListener('resize', function () {
      track.scrollLeft = panels[activeIndex].offsetLeft;
      updatePageState();
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { goToPanel(activeIndex - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goToPanel(activeIndex + 1); });

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu();
    });
  }
})();
