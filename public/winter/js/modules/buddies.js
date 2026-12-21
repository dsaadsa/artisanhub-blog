/* ============================================================
   modules/buddies.js —— 可戳的圣诞帽吉祥物
   · 挤压弹跳 + 星星迸发 + 专属台词 + 联动祝福卡
   ============================================================ */
window.WW = window.WW || {};

WW.buddies = (function () {
  'use strict';

  var SPARK_CHARS = ['✨', '⭐', '💖', '❄️'];

  function burst(el) {
    for (var i = 0; i < 6; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      s.textContent = SPARK_CHARS[i % SPARK_CHARS.length];
      s.style.setProperty('--sx', (Math.random() * 90 - 45) + 'px');
      s.style.setProperty('--sy', (Math.random() * -70 - 10) + 'px');
      el.appendChild(s);
      setTimeout(function (node) {
        return function () { node.remove(); };
      }(s), 700);
    }
  }

  function poke(buddy) {
    var key = buddy.dataset.key;
    var blessKey = buddy.dataset.bless || key;
    buddy.classList.remove('pop');
    void buddy.offsetWidth;          // 重启动画
    buddy.classList.add('pop');
    burst(buddy);
    WW.toast.show(WW.utils.fill(WW.utils.pick(WW.config.poke[key])));
    WW.chime.play('ding');
    WW.blessings.show(blessKey);
  }

  function init() {
    WW.utils.$$('.buddy').forEach(function (buddy) {
      buddy.addEventListener('click', function () { poke(buddy); });
    });
  }

  return { init: init };
})();
