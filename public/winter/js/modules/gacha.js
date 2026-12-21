/* ============================================================
   modules/gacha.js —— 好运扭蛋机
   · 点一下：机器抖 → 扭蛋滚出 → 弹窗开蛋 → 今日运势
   ============================================================ */
window.WW = window.WW || {};

WW.gacha = (function () {
  'use strict';

  var busy = false;
  var MINI_COLORS = ['#ff8fab', '#ffd166', '#7cc6ff', '#8fdc9a', '#ffb14e', '#c39bff'];

  function seedMinis() {
    var dom = document.getElementById('gDom');
    for (var i = 0; i < 9; i++) {
      var m = document.createElement('span');
      m.className = 'mini';
      m.style.background = MINI_COLORS[i % MINI_COLORS.length];
      m.style.left = (8 + Math.random() * 72) + '%';
      m.style.top = (34 + Math.random() * 48) + '%';
      dom.appendChild(m);
    }
  }

  function stars(n) {
    return '⭐'.repeat(n) + '☆'.repeat(5 - n);
  }

  function shake() {
    if (busy) return;
    busy = true;
    var machine = document.getElementById('gacha');
    var cap = document.getElementById('gCapsule');

    machine.classList.remove('shake');
    void machine.offsetWidth;
    machine.classList.add('shake');
    WW.chime.play('pop');

    cap.classList.remove('out');
    void cap.offsetWidth;

    setTimeout(function () {
      cap.classList.add('out');
      WW.chime.play('ding');
    }, 420);

    setTimeout(function () {
      var f = WW.utils.pick(WW.config.fortunes);
      WW.modal.open({
        icon: f.em,
        text: '今日扭蛋：「' + f.title + '」 ' + stars(f.stars) +
              '\n关键词：' + f.kw + ' —— ' + f.tip + '\n（' + WW.config.to + '专属解读，过期不候）',
        buttons: [
          { label: '🎲 再摇一颗', main: true, fn: function () { WW.gacha.shakeNow(); } },
          { label: '😤 就这颗了' }
        ]
      });
      WW.confetti.burst(24);
      WW.chime.play('arpeggio');
      document.getElementById('gResult').textContent =
        '今日关键词：' + f.kw + ' ' + stars(f.stars);
      busy = false;
    }, 1300);
  }

  function init() {
    seedMinis();
    document.getElementById('gBtn').addEventListener('click', shake);
    document.getElementById('gacha').addEventListener('click', function (e) {
      if (e.target.closest('#gBtn')) return;
      shake();
    });
  }

  return {
    init: init,
    shakeNow: function () { busy = false; WW.modal.close(); shake(); }
  };
})();
