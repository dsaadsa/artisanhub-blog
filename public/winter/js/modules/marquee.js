/* ============================================================
   modules/marquee.js —— 底部跑马灯
   ============================================================ */
window.WW = window.WW || {};

WW.marquee = (function () {
  'use strict';

  function init() {
    var items = WW.config.marqueeItems;
    var line = items.join('　·　') + '　·　';
    document.getElementById('tickerTrack').textContent = line + line;
  }

  return { init: init };
})();
