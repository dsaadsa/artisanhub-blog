/* ============================================================
   modules/easter-egg.js —— 名字彩蛋
   触发方式一：连戳标题里的名字 3 下
   触发方式二：键盘直接敲 yangli（收礼人拼音/名字首字母可自行扩展）
   ============================================================ */
window.WW = window.WW || {};

WW.easterEgg = (function () {
  'use strict';

  var CODE = 'yangli';          // 键盘暗号
  var clicks = 0;
  var lastClick = 0;
  var buf = '';

  function fire() {
    WW.modal.open({
      icon: WW.config.egg.icon,
      text: WW.config.egg.text,
      buttons: [{ label: '💖 好，收到了', main: true }]
    });
    WW.confetti.hearts(46);
    WW.chime.play('jingle');
  }

  function bindNameTag() {
    var tag = document.getElementById('nameTag');
    if (!tag) return;
    tag.addEventListener('click', function () {
      var now = Date.now();
      clicks = (now - lastClick < 1200) ? clicks + 1 : 1;
      lastClick = now;
      if (clicks >= 3) {
        clicks = 0;
        fire();
      } else if (clicks === 1) {
        WW.toast.show('再戳两下试试？👀');
      } else {
        WW.toast.show('就差一下了！✨');
      }
    });
  }

  function bindKeyboard() {
    document.addEventListener('keydown', function (e) {
      if (e.key && e.key.length === 1) {
        buf = (buf + e.key.toLowerCase()).slice(-CODE.length);
        if (buf === CODE) {
          buf = '';
          fire();
        }
      }
    });
  }

  function init() {
    bindNameTag();
    bindKeyboard();
  }

  return { init: init, fire: fire };
})();
