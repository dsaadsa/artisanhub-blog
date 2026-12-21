/* ============================================================
   fx/reveal.js —— 滚动出场（IntersectionObserver）
   ============================================================ */
window.WW = window.WW || {};

WW.reveal = (function () {
  'use strict';

  function init() {
    var targets = WW.utils.$$('.reveal');
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  }

  return { init: init };
})();
