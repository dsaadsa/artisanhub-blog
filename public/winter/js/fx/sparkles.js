/* ============================================================
   fx/sparkles.js —— 背景星光闪烁
   ============================================================ */
window.WW = window.WW || {};

WW.sparkles = (function () {
  'use strict';

  function init() {
    if (WW.utils.reducedMotion()) return;
    var box = document.getElementById('sparkles');
    for (var j = 0; j < 16; j++) {
      var t = document.createElement('span');
      t.className = 'tw';
      t.textContent = '✦';
      t.style.left = (Math.random() * 100) + '%';
      t.style.top = (Math.random() * 55) + '%';
      t.style.fontSize = (10 + Math.random() * 14) + 'px';
      t.style.animationDuration = (1.6 + Math.random() * 2.4) + 's';
      t.style.animationDelay = (-Math.random() * 3) + 's';
      box.appendChild(t);
    }
  }

  return { init: init };
})();
