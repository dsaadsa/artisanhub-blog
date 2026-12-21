/* ============================================================
   modules/gift.js —— 拆礼物：随机贺词 + 彩带 + 上行琶音
   ============================================================ */
window.WW = window.WW || {};

WW.gift = (function () {
  'use strict';

  function open() {
    WW.modal.open({
      icon: '🎁✨',
      text: WW.utils.pick(WW.config.gifts),
      buttons: [
        { label: '🎁 再拆一个', main: true, fn: open },
        {
          label: '💖 收下啦，超喜欢',
          fn: function () {
            WW.modal.close();
            WW.toast.show('已签收！祝' + WW.config.to + '这个冬天甜度超标 🍬');
          }
        }
      ]
    });
    WW.confetti.burst(36);
    WW.chime.play('arpeggio');
  }

  function init() {
    document.getElementById('giftBtn').addEventListener('click', open);
  }

  return { init: init, open: open };
})();
