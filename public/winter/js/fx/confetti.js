/* ============================================================
   fx/confetti.js —— 彩带/小表情爆炸
   ============================================================ */
window.WW = window.WW || {};

WW.confetti = (function () {
  'use strict';

  var CHARS = ['🎉', '❄️', '⭐', '🎁', '💝', '🍬', '⛄', '💖'];

  function burst(n, emojiSet) {
    var box = document.getElementById('confetti');
    var chars = emojiSet || CHARS;
    for (var i = 0; i < (n || 36); i++) {
      var c = document.createElement('span');
      c.className = 'conf';
      c.textContent = WW.utils.pick(chars);
      c.style.left = (Math.random() * 100) + '%';
      c.style.fontSize = (14 + Math.random() * 16) + 'px';
      c.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      c.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      c.style.animationDuration = (2.2 + Math.random() * 1.4) + 's';
      c.style.animationDelay = (Math.random() * 0.5) + 's';
      box.appendChild(c);
      setTimeout(function (node) {
        return function () { node.remove(); };
      }(c), 4300);
    }
  }

  /* 爱心雨（彩蛋专用） */
  function hearts(n) {
    burst(n || 30, ['💖', '💌', '✨', '🍬']);
  }

  return { burst: burst, hearts: hearts };
})();
