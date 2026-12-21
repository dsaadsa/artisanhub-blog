/* ============================================================
   modules/blessings.js —— 祝福卡：四类主题 + 随机 + 打字机
   ============================================================ */
window.WW = window.WW || {};

WW.blessings = (function () {
  'use strict';

  var current = null;

  function show(key) {
    var list = WW.config.blessings[key];
    if (!list || !list.length) return;
    var b = WW.utils.pick(list);
    current = b;

    document.getElementById('bIcon').textContent = b.icon;
    document.getElementById('bTag').textContent = b.tag;
    WW.typewriter.run(document.getElementById('bText'), WW.utils.fill(b.text));

    /* 高亮当前分类按钮 */
    WW.utils.$$('#wish button[data-key]').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.key === key);
    });

    WW.chime.play('pop');
  }

  function random() {
    var keys = Object.keys(WW.config.blessings);
    show(WW.utils.pick(keys));
  }

  function last() { return current; }

  function init() {
    WW.utils.$$('#wish button[data-key]').forEach(function (btn) {
      btn.addEventListener('click', function () { show(btn.dataset.key); });
    });
    document.getElementById('btnRandom').addEventListener('click', random);
    show('dongzhi');
  }

  return { init: init, show: show, random: random, last: last };
})();
