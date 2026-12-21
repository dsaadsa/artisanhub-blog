/* ============================================================
   modules/modal.js —— 通用弹窗（礼物 / 明信片 / 彩蛋共用）
   ============================================================ */
window.WW = window.WW || {};

WW.modal = (function () {
  'use strict';

  /* open({ icon, text, buttons:[{label, main, fn}] })
     按钮不带 fn 时默认关闭弹窗 */
  function open(opts) {
    document.getElementById('mIcon').textContent = opts.icon || '🎁';
    document.getElementById('mText').textContent = WW.utils.fill(opts.text || '');

    var box = document.getElementById('mBtns');
    box.innerHTML = '';
    var btns = (opts.buttons && opts.buttons.length) ? opts.buttons : [{ label: '好呀' }];
    btns.forEach(function (b) {
      var el = document.createElement('button');
      el.textContent = WW.utils.fill(b.label);
      if (b.main) el.className = 'main';
      el.addEventListener('click', function () {
        if (b.fn) b.fn(); else close();
      });
      box.appendChild(el);
    });

    document.getElementById('modal').classList.add('open');
  }

  function close() {
    document.getElementById('modal').classList.remove('open');
  }

  function isOpen() {
    return document.getElementById('modal').classList.contains('open');
  }

  function init() {
    document.getElementById('modalClose').addEventListener('click', close);
    document.getElementById('modal').addEventListener('click', function (e) {
      if (e.target === this) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  return { open: open, close: close, isOpen: isOpen, init: init };
})();
