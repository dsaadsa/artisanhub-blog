/* ============================================================
   modules/easter-egg.js —— 名字彩蛋
   触发一：连戳标题里的名字 3 下
   触发二：键盘敲 yangli（专属贺卡）
   触发三：非输入状态敲 xue（局部暴雪 6 秒）
   ============================================================ */
window.WW = window.WW || {};

WW.easterEgg = (function () {
  'use strict';

  var CODE = 'yangli';
  var SNOW_CODE = 'xue';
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

  function blizzard() {
    WW.toast.show('❄️❄️❄️ 暴雪警告！请抱紧身边的小雪人');
    var box = document.getElementById('snow');
    var made = [];
    for (var i = 0; i < 46; i++) {
      var f = document.createElement('span');
      f.className = 'flake';
      f.textContent = ['❄', '❅', '❆'][i % 3];
      f.style.left = (Math.random() * 100) + '%';
      f.style.fontSize = (14 + Math.random() * 22) + 'px';
      f.style.opacity = '0.95';
      f.style.animationDuration = (3.5 + Math.random() * 3) + 's';
      f.style.animationDelay = (Math.random() * 2) + 's';
      f.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
      box.appendChild(f);
      made.push(f);
    }
    WW.chime.play('arpeggio');
    setTimeout(function () { made.forEach(function (n) { n.remove(); }); }, 9000);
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
    var inField = function (e) {
      var t = e.target;
      return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
    };
    document.addEventListener('keydown', function (e) {
      if (!e.key || e.key.length !== 1) return;
      buf = (buf + e.key.toLowerCase()).slice(-10);
      if (buf.indexOf(CODE) !== -1) {
        buf = '';
        fire();
        return;
      }
      if (!inField(e) && buf.slice(-SNOW_CODE.length) === SNOW_CODE) {
        buf = '';
        blizzard();
      }
    });
  }

  function init() {
    bindNameTag();
    bindKeyboard();
  }

  return { init: init, fire: fire };
})();
