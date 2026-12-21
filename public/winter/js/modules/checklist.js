/* ============================================================
   modules/checklist.js —— 冬日小事清单
   · 点击打勾，localStorage 自动存档
   · 全部完成：彩带 + 迷你《铃儿响叮当》
   ============================================================ */
window.WW = window.WW || {};

WW.checklist = (function () {
  'use strict';

  var STORE_KEY = 'ww-winter-checklist';
  var state = [];

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) { /* 无痕模式等场景静默 */ }
  }

  function update(party) {
    var total = state.length;
    var done = state.filter(Boolean).length;
    document.getElementById('barFill').style.width = (done / total * 100) + '%';

    var note = document.getElementById('listNote');
    if (done === total) {
      note.textContent = '🎉 全部完成！冬天的 KPI 超额达标，' + WW.config.to + '真棒！';
      if (party) {
        WW.confetti.burst(50);
        WW.chime.play('jingle');
      }
    } else {
      note.textContent = '已完成 ' + done + '/' + total + ' —— 还差 ' + (total - done) + ' 件小事';
    }
  }

  function toggle(i, li) {
    state[i] = !state[i];
    li.classList.toggle('checked', state[i]);
    save();
    WW.chime.play('pop');
    var allDone = state.every(Boolean);
    update(true);
    if (allDone) WW.toast.show('清单全部点亮！✨');
  }

  function init() {
    var items = WW.config.checklist;
    var stored = load();
    state = items.map(function (_, i) {
      return !!(stored && stored[i]);
    });

    var box = document.getElementById('checkList');
    items.forEach(function (item, i) {
      var li = document.createElement('div');
      li.className = 'li' + (state[i] ? ' checked' : '');
      li.innerHTML =
        '<span class="box">✓</span>' +
        '<span class="li-emoji">' + item.emoji + '</span>' +
        '<span class="li-text">' + WW.utils.fill(item.text) + '</span>';
      li.addEventListener('click', function () { toggle(i, li); });
      box.appendChild(li);
    });

    update(false); // 恢复存档时不放礼花
  }

  return { init: init };
})();
