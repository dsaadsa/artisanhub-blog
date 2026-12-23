/* ============================================================
   main.js —— 入口：主题 / 文案 / 模块装配 / 按钮绑定
   ============================================================ */
window.LC = window.LC || {};

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  /* ---------- 主题 ---------- */
  var html = document.documentElement;
  var themeBtn = document.getElementById('themeBtn');

  function syncThemeIcon() {
    themeBtn.textContent = html.dataset.theme === 'night' ? '🌙' : '☀️';
    themeBtn.title = html.dataset.theme === 'night' ? '换到白昼模式' : '换到星夜模式';
  }
  themeBtn.addEventListener('click', function () {
    html.dataset.theme = html.dataset.theme === 'night' ? 'day' : 'night';
    try { localStorage.setItem('lc-theme', html.dataset.theme); } catch (e) {}
    syncThemeIcon();
    LC.toast.show(html.dataset.theme === 'night' ? '🌌 极光夜已上线' : '☀️ 白昼纸感已上线');
  });
  syncThemeIcon();

  /* ---------- 文案填充 ---------- */
  document.getElementById('heroSub').textContent = LC.utils.fill(LC.config.heroSub);
  document.getElementById('footLine').textContent = LC.utils.fill(LC.config.footLine);
  document.title = '✦ 人生已完成清单 · ' + LC.config.to;

  /* ---------- 模块装配 ---------- */
  LC.modal.init();
  LC.state.load();
  LC.game.init();            /* 🎮 需要先于 render（onLight 钩子） */
  LC.progress.init(LC.state.doneIds().length, LC.items.length);
  LC.render.init();          /* 内部会刷一次 progress */
  LC.sync.init();

  /* ---------- 工具栏动作 ---------- */
  document.getElementById('btnSync').addEventListener('click', function () { LC.sync.submit(this); });
  document.getElementById('btnDice').addEventListener('click', function () { LC.dice.roll(); });
  document.getElementById('btnFall').addEventListener('click', function () { LC.starfall.start(); });
  document.getElementById('btnAch').addEventListener('click', function () { LC.ach.openWall(); });
  document.getElementById('btnExport').addEventListener('click', function () { LC.sync.exportFile(); });
  document.getElementById('btnImport').addEventListener('click', function () { LC.sync.openImport(); });

  var undoBtn = document.getElementById('btnUndo');
  function refreshUndo() { undoBtn.disabled = !LC.state.canUndo(); }
  undoBtn.addEventListener('click', function () {
    var op = LC.state.undo();
    if (!op) return;
    var it = LC.itemsById[op.id];
    LC.render.fullRefresh();
    refreshUndo();
    LC.toast.show('↩︎ 已撤销「' + (it ? it.t : op.id) + '」的' + (op.field === 'note' ? '记忆改动' : '点亮改动'));
  });

  /* 每次状态变化后让撤销按钮保持准确（简单起见：监听点击冒泡） */
  document.getElementById('sections').addEventListener('click', function () {
    setTimeout(refreshUndo, 60);
  });
  refreshUndo();

  /* ---------- 彩蛋：品牌星连点 10 下 → 银河模式 ---------- */
  var taps = 0, tapT = null;
  document.querySelector('.brand-mark').addEventListener('click', function () {
    taps++;
    clearTimeout(tapT);
    tapT = setTimeout(function () { taps = 0; }, 1500);
    if (taps >= 10) {
      taps = 0;
      document.body.classList.toggle('galaxy');
      LC.fx.confetti(60, ['✦', '✧', '⋆', '🌟']);
      LC.toast.show(document.body.classList.contains('galaxy')
        ? '🌌 银河模式：星星加班营业中' : '银河已打烊，回到普通夜空');
    }
  });

  /* ---------- 开发者留言 ---------- */
  console.log(
    '%c✦ ' + LC.config.to + ' 的人生星图 🎮\n%c双击丸子写小记忆 · 🌠 追流星挑战 · 连点 10 下左上角的星进入银河模式',
    'font-size:16px;color:#9d8cff;font-weight:bold;',
    'font-size:12px;color:#9da8c8;'
  );
});
