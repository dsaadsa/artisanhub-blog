/* ============================================================
   dice.js —— 人生抽签：从还没点亮的星星里随机捞一颗
   ============================================================ */
window.LC = window.LC || {};

LC.dice = (function () {
  'use strict';

  function roll() {
    var pool = LC.items.filter(function (it) { return !LC.state.isDone(it.id); });

    if (!pool.length) {
      LC.modal.open({
        icon: '🌌',
        title: '没有暗着的星星了',
        text: '189 件全部点亮——这份清单配得上一场烟花。\n要不打开后台看看你的"人生星图"？',
        buttons: [{ label: '👀 知道了', main: true }]
      });
      return;
    }

    var hit = LC.utils.pick(pool);
    var cat = LC.cats[hit.c];

    LC.modal.open({
      icon: '🎲',
      title: LC.utils.pick(LC.config.diceLines),
      text: '「' + hit.t + '」\n分类：' + cat[1] + ' ' + cat[0] + ' · 已点亮的同类 ' +
            LC.items.filter(function (i) { return i.c === hit.c && LC.state.isDone(i.id); }).length + ' / ' +
            LC.items.filter(function (i) { return i.c === hit.c; }).length + ' 件',
      buttons: [
        { label: '✨ 就是它了', main: true, fn: function () { LC.modal.close(); light(hit); } },
        { label: '🎲 再抽一次', fn: function () { LC.modal.close(); setTimeout(roll, 160); } },
        { label: '这次先不了' }
      ]
    });
  }

  /* "就是它了"：不直接点亮，而是导航过去——留给当事人亲手点亮的仪式感 */
  function light(item) {
    LC.render.spot(item.id);
    LC.toast.show('已带你找到「' + item.t + '」——准备好了就亲手点亮它 ✦', 4200);
    var el = document.querySelector('.pill[data-id="' + item.id + '"]');
    if (el && !LC.utils.reducedMotion()) {
      setTimeout(function () { LC.fx.sparkAt(el); }, 700);
    }
  }

  return { roll: roll };
})();
