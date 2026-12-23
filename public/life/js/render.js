/* ============================================================
   render.js —— 分区渲染 / 筛选 / 丸子交互（单击点亮、双击记忆）
   ============================================================ */
window.LC = window.LC || {};

LC.render = (function () {
  'use strict';

  var filter = { cat: 'all', q: '', onlyDone: false };
  var root, emptyTip, chipsBox;

  /* ---------- 分类 chips ---------- */
  function buildChips() {
    chipsBox.innerHTML = '';
    var all = [{ key: 'all', name: '全部', emo: '✦' }].concat(
      Object.keys(LC.cats).map(function (k) { return { key: k, name: LC.cats[k][0], emo: LC.cats[k][1] }; })
    );
    all.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'chip cat-' + c.key + (filter.cat === c.key ? ' on' : '');
      b.dataset.cat = c.key;
      b.innerHTML = (c.key === 'all' ? '' : '<i></i>') + c.name + ' <b data-n></b>';
      b.addEventListener('click', function () {
        filter.cat = c.key;
        LC.utils.$$('.chip', chipsBox).forEach(function (el) { el.classList.toggle('on', el.dataset.cat === c.key); });
        renderAll();
      });
      chipsBox.appendChild(b);
    });
  }

  function updateChipCounts() {
    var done = {};
    LC.items.forEach(function (it) { if (LC.state.isDone(it.id)) done[it.c] = (done[it.c] || 0) + 1; });
    LC.utils.$$('.chip', chipsBox).forEach(function (el) {
      var n = el.querySelector('[data-n]');
      if (!n) return;
      if (el.dataset.cat === 'all') n.textContent = Object.keys(done).reduce(function (a, k) { return a + done[k]; }, 0);
      else n.textContent = done[el.dataset.cat] || 0;
    });
  }

  /* ---------- 分区 ---------- */
  function match(it) {
    if (filter.cat !== 'all' && it.c !== filter.cat) return false;
    if (filter.onlyDone && !LC.state.isDone(it.id)) return false;
    if (filter.q && it.t.toLowerCase().indexOf(filter.q) === -1) return false;
    return true;
  }

  function renderAll() {
    root.innerHTML = '';
    var shown = 0;
    var keys = filter.cat === 'all' ? Object.keys(LC.cats) : [filter.cat];

    keys.forEach(function (k) {
      var list = LC.items.filter(function (it) { return it.c === k && match(it); });
      if (!list.length) return;
      shown += list.length;
      var doneN = list.filter(function (it) { return LC.state.isDone(it.id); }).length;

      var block = document.createElement('section');
      block.className = 'sec-block cat-' + k;
      block.innerHTML =
        '<div class="sec-head">' +
          '<span class="sec-dot"></span>' +
          '<span class="sec-emo">' + LC.cats[k][1] + '</span>' +
          '<span class="sec-name">' + LC.cats[k][0] + '</span>' +
          '<div class="sec-bar"><span style="width:' + (list.length ? doneN / list.length * 100 : 0) + '%"></span></div>' +
          '<span class="sec-nums">' + doneN + ' / ' + list.length + '</span>' +
        '</div>';
      var grid = document.createElement('div');
      grid.className = 'pill-grid';
      list.forEach(function (it, i) { grid.appendChild(makePill(it, i)); });
      block.appendChild(grid);
      root.appendChild(block);
    });

    emptyTip.hidden = shown > 0;
    updateChipCounts();
    LC.progress.update(LC.state.doneIds().length, LC.items.length);
    LC.sync.updateDot();
  }

  /* ---------- 丸子 ---------- */
  function makePill(item, idx) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pill enter cat-' + item.c + (LC.state.isDone(item.id) ? ' done' : '');
    b.dataset.id = item.id;
    b.textContent = item.t;
    b.style.animationDelay = Math.min(idx * 18, 400) + 'ms';
    bindPill(b, item);
    return b;
  }

  function bindPill(b, item) {
    var clickTimer = null;
    var holdTimer = null;
    var suppress = false;

    /* 单击 = 点亮/取消；双击 = 编辑记忆（定时器区分） */
    b.addEventListener('click', function () {
      if (suppress) { suppress = false; return; }
      clearTimeout(clickTimer);
      clickTimer = setTimeout(function () { toggle(item, b); }, 240);
    });
    b.addEventListener('dblclick', function () {
      clearTimeout(clickTimer);
      LC.notes.openEditor(item);
    });

    /* 触屏长按 = 记忆 */
    b.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'touch') return;
      suppress = false;
      holdTimer = setTimeout(function () {
        suppress = true;
        LC.notes.openEditor(item);
      }, 550);
    });
    ['pointerup', 'pointermove', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      b.addEventListener(ev, function () { clearTimeout(holdTimer); });
    });
  }

  function toggle(item, el) {
    var now = !LC.state.isDone(item.id);
    LC.state.setDone(item.id, now);
    el.classList.toggle('done', now);
    el.classList.remove('bounce');
    void el.offsetWidth;
    el.classList.add('bounce');
    if (now) LC.fx.sparkAt(el);
    if (now && LC.game) LC.game.onLight(item, el);   /* 🎮 XP/连击/星座线/成就 */

    /* 局部刷新计数（含筛选后隐藏区的进度条） */
    refreshCounts();
    LC.toast.show(now ? '✦ 「' + item.t + '」点亮了' : '「' + item.t + '」暗回去了', 1600);

    if (LC.state.doneIds().length === LC.items.length) {
      LC.fx.confetti(100);
      LC.toast.show('🌌 189 颗星全亮了！别忘了点「📡 同步」把银河存进数据库', 5200);
    }
  }

  /* 只更新计数，不重建 DOM */
  function refreshCounts() {
    Object.keys(LC.cats).forEach(function (k) {
      var block = root.querySelector('.sec-block.cat-' + k);
      if (!block) return;
      var pills = LC.utils.$$('.pill', block);
      var doneN = pills.filter(function (p) { return p.classList.contains('done'); }).length;
      var bar = block.querySelector('.sec-bar > span');
      var nums = block.querySelector('.sec-nums');
      if (bar) bar.style.width = (pills.length ? doneN / pills.length * 100 : 0) + '%';
      if (nums) nums.textContent = doneN + ' / ' + pills.length;
    });
    updateChipCounts();
    LC.progress.update(LC.state.doneIds().length, LC.items.length);
    LC.sync.updateDot();
  }

  /* 弹窗关闭后单点刷新 */
  function refreshPill(id) {
    var el = root.querySelector('.pill[data-id="' + id + '"]');
    if (!el) { fullRefresh(); return; }
    el.classList.toggle('done', LC.state.isDone(id));
    var star = el.querySelector('.memo');
    var has = !!LC.state.noteOf(id);
    if (has && !star) { var s = document.createElement('span'); s.className = 'memo'; s.textContent = '✎'; el.appendChild(s); }
    if (!has && star) star.remove();
    refreshCounts();
  }

  function fullRefresh() { renderAll(); }

  /* 抽签定位：滚动 + 脉冲 */
  function spot(id) {
    var el = root.querySelector('.pill[data-id="' + id + '"]');
    if (!el) {
      filter.cat = 'all'; filter.q = ''; filter.onlyDone = false;
      document.getElementById('searchInput').value = '';
      document.getElementById('onlyDone').checked = false;
      LC.utils.$$('.chip', chipsBox).forEach(function (c) { c.classList.toggle('on', c.dataset.cat === 'all'); });
      renderAll();
      el = root.querySelector('.pill[data-id="' + id + '"]');
    }
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('spot');
    void el.offsetWidth;
    el.classList.add('spot');
  }

  function init() {
    root = document.getElementById('sections');
    emptyTip = document.getElementById('emptyTip');
    chipsBox = document.getElementById('catChips');

    LC.itemsById = {};
    LC.items.forEach(function (it) { LC.itemsById[it.id] = it; });

    buildChips();
    renderAll();

    document.getElementById('searchInput').addEventListener('input', function (e) {
      filter.q = e.target.value.trim().toLowerCase();
      renderAll();
    });
    document.getElementById('onlyDone').addEventListener('change', function (e) {
      filter.onlyDone = e.target.checked;
      renderAll();
    });
  }

  return { init: init, fullRefresh: fullRefresh, refreshPill: refreshPill, spot: spot, renderAll: renderAll };
})();
