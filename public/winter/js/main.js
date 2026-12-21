/* ============================================================
   main.js —— 入口：按依赖顺序点亮所有模块
   ============================================================ */
window.WW = window.WW || {};

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  /* 1. 模板填充（把 {{to}} 换成名字） */
  WW.utils.fillAll();

  /* 2. 基础交互 */
  WW.modal.init();
  WW.toast.show('欢迎 ' + WW.config.to + '，接好这一整个冬天 ❄️', 3200);

  /* 3. 视觉/音效层 */
  WW.sparkles.init();
  WW.snow.init();
  WW.reveal.init();

  /* 4. 业务模块 */
  WW.countdown.init();
  WW.blessings.init();
  WW.buddies.init();
  WW.gift.init();
  WW.checklist.init();
  WW.postcards.init();
  WW.marquee.init();
  WW.easterEgg.init();
  WW.nav.init();

  /* 5. 开发者留言 */
  console.log(
    '%c❄️ ' + WW.config.to + '，送你一整个冬天\n' +
    '%c这里没有 bug，只有祝福。祝你快乐，不止这个冬天 ☃️',
    'font-size:18px;color:#ff7a9a;font-weight:bold;',
    'font-size:13px;color:#a2848f;'
  );
});
