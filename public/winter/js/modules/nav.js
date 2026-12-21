/* ============================================================
   modules/nav.js —— 锚点导航 + 音效开关
   · 平滑滚动、滚动时高亮当前分区
   ============================================================ */
window.WW = window.WW || {};

WW.nav = (function () {
  'use strict';

  function init() {
    var links = WW.utils.$$('.nav-link[href^="#"]');

    /* 平滑滚动 */
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var target = document.querySelector(a.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    /* 滚动高亮 */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            links.forEach(function (l) {
              l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id);
            });
          }
        });
      }, { rootMargin: '-35% 0px -55% 0px' });
      links.forEach(function (l) {
        var sec = document.querySelector(l.getAttribute('href'));
        if (sec) io.observe(sec);
      });
    }

    /* 音效开关 */
    var bell = document.getElementById('bellBtn');
    bell.addEventListener('click', function () {
      var on = WW.chime.toggle();
      bell.textContent = on ? '🔔' : '🔕';
      WW.toast.show(on ? '铃声已开 🔔' : '铃声已关 🔕');
    });
  }

  return { init: init };
})();
