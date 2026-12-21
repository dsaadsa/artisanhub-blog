/* ============================================================
   modules/progress.js —— 2026 年度进度条
   · 已吃掉百分比 + 俏皮解读 + 距离新年天数
   ============================================================ */
window.WW = window.WW || {};

WW.progress = (function () {
  'use strict';

  var DAY = 86400000;

  function render() {
    var now = new Date();
    var y = now.getFullYear();
    var start = new Date(y, 0, 1);
    var end = new Date(y + 1, 0, 1);
    var pct = (now - start) / (end - start) * 100;

    document.getElementById('ypFill').style.width = pct.toFixed(1) + '%';
    document.getElementById('ypPct').textContent = pct.toFixed(1) + '%';

    var days = Math.max(0, Math.ceil((end - now) / DAY));
    var text;
    if (pct > 95) {
      text = y + ' 已被吃掉 ' + pct.toFixed(1) + '%，剩下的碎渣渣专门用来开心——距离 ' + (y + 1) + ' 还有 ' + days + ' 天 🎆';
    } else if (pct > 80) {
      text = y + ' 进度 ' + pct.toFixed(1) + '%，压轴的好戏都留到后头了（距离新年 ' + days + ' 天）✨';
    } else {
      text = y + ' 已走过 ' + pct.toFixed(1) + '%，距离新年还有 ' + days + ' 天，慢慢来都来得及 🌱';
    }
    document.getElementById('ypText').textContent = text;
  }

  function init() {
    render();
    setInterval(render, 60000);
  }

  return { init: init };
})();
