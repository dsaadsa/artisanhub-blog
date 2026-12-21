/* ============================================================
   modules/snowman.js —— 雪人传话机
   · 把你说的一句话，翻译成品味祝福，配雪花喷口特效
   ============================================================ */
window.WW = window.WW || {};

WW.snowman = (function () {
  'use strict';

  function puff() {
    var stage = document.getElementById('smStage');
    for (var i = 0; i < 8; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      s.textContent = ['❄️', '❅', '✻'][i % 3];
      s.style.left = '60%';
      s.style.top = '40%';
      s.style.setProperty('--sx', (20 + Math.random() * 70) + 'px');
      s.style.setProperty('--sy', (-Math.random() * 80 - 10) + 'px');
      stage.appendChild(s);
      setTimeout(function (n) { return function () { n.remove(); }; }(s), 750);
    }
  }

  function speak() {
    var input = document.getElementById('smInput');
    var text = input.value.trim() || '祝' + WW.config.to + '天天开心';
    var full = WW.utils.pick(WW.config.snowman.opens) +
               '“' + text + '”' +
               WW.utils.fill(WW.config.snowman.ends ? WW.utils.pick(WW.config.snowman.ends) : '……完毕。') ;

    var stage = document.getElementById('smStage');
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
    puff();
    WW.chime.play('ding');

    WW.typewriter.run(document.getElementById('smBubble'), full, 32);
    input.value = '';
  }

  function init() {
    document.getElementById('smBtn').addEventListener('click', speak);
    document.getElementById('smInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') speak();
    });
  }

  return { init: init };
})();
