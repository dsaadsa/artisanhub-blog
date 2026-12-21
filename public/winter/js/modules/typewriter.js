/* ============================================================
   modules/typewriter.js —— 打字机效果
   ============================================================ */
window.WW = window.WW || {};

WW.typewriter = (function () {
  'use strict';

  var timer = null;

  function run(el, text, speed) {
    clearInterval(timer);
    el.textContent = '';
    var i = 0;
    timer = setInterval(function () {
      el.textContent = text.slice(0, ++i);
      if (i >= text.length) clearInterval(timer);
    }, speed || 36);
  }

  return { run: run };
})();
