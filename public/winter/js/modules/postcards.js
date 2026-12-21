/* ============================================================
   modules/postcards.js —— 明信片墙
   · 随机微旋转的拍立得卡片，点击放大细读
   ============================================================ */
window.WW = window.WW || {};

WW.postcards = (function () {
  'use strict';

  function zoom(p) {
    WW.modal.open({
      icon: p.em,
      text: p.msg,
      buttons: [{ label: '💖 收进钱包夹' }]
    });
    WW.chime.play('pop');
  }

  function init() {
    var grid = document.getElementById('pcGrid');
    WW.config.postcards.forEach(function (p) {
      var d = document.createElement('div');
      d.className = 'polaroid';
      d.style.setProperty('--rot', (Math.random() * 6 - 3).toFixed(1) + 'deg');
      d.innerHTML =
        '<div class="pc-em">' + p.em + '</div>' +
        '<div class="pc-msg">' + WW.utils.fill(p.msg) + '</div>' +
        '<div class="pc-sign">' + WW.utils.fill('—— for {{to}}') + '</div>';
      d.addEventListener('click', function () { zoom(p); });
      grid.appendChild(d);
    });
  }

  return { init: init };
})();
