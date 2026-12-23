/* ============================================================
   toast.js —— 底部轻提示
   ============================================================ */
window.LC = window.LC || {};

LC.toast = (function () {
  'use strict';

  var el, timer = null;

  function show(msg, ms) {
    if (!el) el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { el.classList.remove('show'); }, ms || 2800);
  }

  return { show: show };
})();
