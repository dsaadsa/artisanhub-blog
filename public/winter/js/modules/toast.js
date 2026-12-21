/* ============================================================
   modules/toast.js —— 底部轻提示
   ============================================================ */
window.WW = window.WW || {};

WW.toast = (function () {
  'use strict';

  var timer = null;

  function show(msg, ms) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () {
      el.classList.remove('show');
    }, ms || 2600);
  }

  return { show: show };
})();
