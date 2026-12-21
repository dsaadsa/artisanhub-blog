/* ============================================================
   modules/cocoa.js —— 热可可实验室
   · 基底/小料/隐藏配方 三组单选，现调专属特调
   ============================================================ */
window.WW = window.WW || {};

WW.cocoa = (function () {
  'use strict';

  var sel = { base: 0, top: 0, secret: 0 };

  function chips(container, list, group) {
    var box = document.getElementById(container);
    list.forEach(function (item, i) {
      var b = document.createElement('button');
      b.className = 'chip-pick';
      b.textContent = (item.em ? item.em + ' ' : '') + item.name;
      if (sel[group] === i) b.classList.add('active');
      b.addEventListener('click', function () {
        sel[group] = i;
        WW.utils.$$('.chip-pick', box).forEach(function (el) { el.classList.remove('active'); });
        b.classList.add('active');
        WW.chime.play('pop');
      });
      box.appendChild(b);
    });
  }

  function brew() {
    var cfg = WW.config.cocoa;
    var base = cfg.bases[sel.base];
    var top = cfg.toppings[sel.top];
    var secret = cfg.secrets[sel.secret];

    /* 杯子换装 + 小料漂浮 */
    var cup = document.getElementById('cCup');
    WW.utils.$$('.float', cup).forEach(function (n) { n.remove(); });
    cup.textContent = '';
    cup.insertAdjacentText('afterbegin', base.em);
    for (var i = 0; i < top.floats; i++) {
      var f = document.createElement('span');
      f.className = 'float';
      f.textContent = top.em;
      f.style.left = (18 + Math.random() * 60) + '%';
      f.style.top = (-8 - Math.random() * 18) + 'px';
      f.style.animationDelay = (Math.random() * 1.5) + 's';
      cup.appendChild(f);
    }

    /* 蒸汽 */
    ['#st1', '#st2', '#st3'].forEach(function (id) {
      var s = document.querySelector(id);
      s.classList.remove('go');
      void s.offsetWidth;
      s.classList.add('go');
    });

    var name = '「' + WW.utils.pick(cfg.adjectives) + ' · ' +
               base.name + '配' + top.name + '」';
    var line = name + ' 调制完成！' + WW.utils.fill('内含' + secret.name + '×1。') +
               WW.utils.pick(cfg.effects);
    WW.typewriter.run(document.getElementById('cResult'), line, 30);

    WW.confetti.burst(18, ['☕', '🤍', '🍫', '⭐', '🍬']);
    WW.chime.play('ding');
  }

  function init() {
    var cfg = WW.config.cocoa;
    chips('cBase', cfg.bases, 'base');
    chips('cTop', cfg.toppings, 'top');
    chips('cSecret', cfg.secrets, 'secret');
    document.getElementById('cBtn').addEventListener('click', brew);
  }

  return { init: init };
})();
