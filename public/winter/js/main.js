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
  WW.toast.show('欢迎 ' + WW.config.to + '，接好这一整个冬天 ❄️（这次有十一个模块！）', 3600);

  /* 3. 视觉/音效层 */
  WW.sparkles.init();
  WW.snow.init();
  WW.lights.init();
  WW.reveal.init();

  /* 4. 时间模块 */
  WW.countdown.init();
  WW.progress.init();

  /* 5. 祝福与礼物 */
  WW.blessings.init();
  WW.buddies.init();
  WW.gift.init();

  /* 6. 玩乐区 */
  WW.gacha.init();
  WW.musicbox.init();
  WW.cocoa.init();
  WW.balloons.init();
  WW.snowman.init();
  WW.doodle.init();

  /* 7. 记录与展示 */
  WW.checklist.init();
  WW.life.init();
  WW.postcards.init();
  WW.marquee.init();

  /* 8. 全局交互 */
  WW.easterEgg.init();
  WW.nav.init();

  /* 9. 开发者留言 */
  console.log(
    '%c❄️ ' + WW.config.to + '，送你一整个冬天\n' +
    '%c这里没有 bug，只有祝福。彩蛋：连戳名字 3 下 / 键盘敲 yangli / 敲 xue',
    'font-size:18px;color:#ff7a9a;font-weight:bold;',
    'font-size:13px;color:#a2848f;'
  );
});
