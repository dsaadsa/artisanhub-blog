/* ============================================================
   fx/snow.js —— 飘雪引擎
   · 随机大小/速度/漂移的雪花
   · 其中若干片是「幸运雪花」，可以点住，掉一句小祝福
   ============================================================ */
window.WW = window.WW || {};

WW.snow = (function () {
  'use strict';

  var FLAKE_CHARS = ['❄', '❅', '❆', '✻', '•'];
  var COUNT = 55;       // 雪花总数
  var CATCH_COUNT = 12; // 可点击的幸运雪花数

  function randomFlake(i, catchable) {
    var f = document.createElement('span');
    f.className = 'flake' + (catchable ? ' catch' : '');
    f.textContent = FLAKE_CHARS[i % FLAKE_CHARS.length];
    f.style.left = (Math.random() * 100) + '%';
    f.style.fontSize = (8 + Math.random() * 16) + 'px';
    f.style.opacity = (0.45 + Math.random() * 0.55).toFixed(2);
    f.style.animationDuration = (9 + Math.random() * 13) + 's';
    f.style.animationDelay = (-Math.random() * 20) + 's';
    f.style.setProperty('--dx', (Math.random() * 140 - 70) + 'px');
    if (catchable) f.title = '点住我！';
    return f;
  }

  function bindCatch(f) {
    f.addEventListener('click', function (e) {
      e.stopPropagation();
      f.classList.remove('catch');
      f.classList.add('caught');
      f.style.pointerEvents = 'none';
      WW.toast.show('🌨️ ' + WW.utils.fill(WW.utils.pick(WW.config.shortBlessings)));
      WW.chime.play('pop');
      setTimeout(function () { f.remove(); }, 500);
    });
  }

  function init() {
    if (WW.utils.reducedMotion()) return;
    var box = document.getElementById('snow');
    var catchIdx = {};
    while (Object.keys(catchIdx).length < CATCH_COUNT) {
      catchIdx[Math.floor(Math.random() * COUNT)] = true;
    }
    for (var i = 0; i < COUNT; i++) {
      var f = randomFlake(i, !!catchIdx[i]);
      if (catchIdx[i]) bindCatch(f);
      box.appendChild(f);
    }
  }

  return { init: init };
})();
