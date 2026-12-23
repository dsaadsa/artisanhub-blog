/* ============================================================
   fx.js —— 彩带 / 星光爆发（纯 DOM，零依赖）
   ============================================================ */
window.LC = window.LC || {};

LC.fx = (function () {
  'use strict';

  function layer() { return document.getElementById('fx'); }

  /* 从顶部撒 n 片星光彩带 */
  function confetti(n, chars) {
    if (!layer() || LC.utils.reducedMotion()) return;
    var set = chars || LC.config.confettiChars;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'conf';
      s.textContent = LC.utils.pick(set);
      s.style.left = (Math.random() * 100) + 'vw';
      s.style.fontSize = (11 + Math.random() * 15) + 'px';
      s.style.opacity = String(0.65 + Math.random() * 0.35);
      s.style.setProperty('--fd', (1.2 + Math.random() * 1.6) + 's');
      s.style.setProperty('--fx', (Math.random() * 160 - 80) + 'px');
      s.style.setProperty('--fr', (Math.random() * 540 - 270) + 'deg');
      s.style.animationDelay = (Math.random() * 0.5) + 's';
      layer().appendChild(s);
      setTimeout(function (el) { return function () { el.remove(); }; }(s), 3400);
    }
  }

  /* 在某个元素中心炸一圈小星星 */
  function sparkAt(el) {
    if (!layer() || !el || LC.utils.reducedMotion()) return;
    var r = el.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    for (var i = 0; i < 6; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      s.textContent = LC.utils.pick(['✦', '✧', '⋆', '·']);
      s.style.left = cx + 'px';
      s.style.top = cy + 'px';
      var ang = Math.PI * 2 * i / 6 + Math.random() * 0.6;
      var dist = 26 + Math.random() * 26;
      s.style.setProperty('--sx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--sy', Math.sin(ang) * dist + 'px');
      s.style.color = LC.utils.pick(['var(--g1)', 'var(--g2)', 'var(--g3)']);
      layer().appendChild(s);
      setTimeout(function (n) { return function () { n.remove(); }; }(s), 850);
    }
  }

  return { confetti: confetti, sparkAt: sparkAt };
})();
