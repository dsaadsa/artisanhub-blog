/* ============================================================
   modules/balloons.js —— 许愿气球
   · 写愿望 → 气球升空动画 → localStorage 存档
   ============================================================ */
window.WW = window.WW || {};

WW.balloons = (function () {
  'use strict';

  var STORE_KEY = 'ww-winter-wishes';
  var COLORS = ['🎈', '🎈'];

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
    catch (e) { return []; }
  }

  function save(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list.slice(-20))); }
    catch (e) { /* 静默 */ }
  }

  function renderChips(list) {
    var box = document.getElementById('wishChips');
    box.innerHTML = '';
    list.slice(-8).reverse().forEach(function (w) {
      var d = document.createElement('span');
      d.className = 'wish-chip';
      d.textContent = '🎈 ' + (w.length > 12 ? w.slice(0, 12) + '…' : w);
      box.appendChild(d);
    });
    document.getElementById('wishCount').textContent = list.length
      ? '已有 ' + list.length + ' 个愿望升空（最近 8 个在下面的小票上）'
      : '天空还空着，第一个愿望由你点货';
  }

  function release(text) {
    var sky = document.getElementById('sky');
    var b = document.createElement('div');
    b.className = 'balloon';
    b.textContent = WW.utils.pick(COLORS);
    b.style.left = (12 + Math.random() * 76) + '%';
    b.style.setProperty('--sway', (Math.random() * 120 - 60) + 'px');
    b.style.setProperty('--tilt', (Math.random() * 24 - 12) + 'deg');
    b.style.setProperty('--dur', (8 + Math.random() * 4) + 's');

    var tag = document.createElement('small');
    tag.textContent = text;
    b.appendChild(tag);

    sky.appendChild(b);
    setTimeout(function () { b.remove(); }, 12500);
  }

  function fly() {
    var input = document.getElementById('wishInput');
    var text = input.value.trim();
    if (!text) {
      WW.toast.show('先写点什么嘛，空白气球飞不高的 🎈');
      input.focus();
      return;
    }
    release(text);
    var list = load();
    list.push(text);
    save(list);
    renderChips(list);
    input.value = '';
    WW.toast.show('愿望已升空！' + WW.config.to + ' 记得抬头看 ✨');
    WW.chime.play('arpeggio');
  }

  function init() {
    renderChips(load());
    document.getElementById('wishBtn').addEventListener('click', fly);
    document.getElementById('wishInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') fly();
    });
  }

  return { init: init };
})();
