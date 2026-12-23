/* ============================================================
   modal.js —— 通用弹窗（图标/标题/正文/自定义区/按钮组）
   ============================================================ */
window.LC = window.LC || {};

LC.modal = (function () {
  'use strict';

  var root, mIcon, mTitle, mText, mExtra, mBtns, onClose = null;

  function open(opt) {
    if (!root) init();
    mIcon.textContent = opt.icon || '✦';
    mTitle.textContent = opt.title || '';
    mText.textContent = opt.text || '';
    mText.hidden = !opt.text;
    mExtra.innerHTML = opt.extraHTML || '';
    mExtra.hidden = !opt.extraHTML;
    mBtns.innerHTML = '';
    (opt.buttons || [{ label: '好' }]).forEach(function (b) {
      var el = document.createElement('button');
      el.className = 'tbtn' + (b.main ? ' main' : '');
      el.textContent = b.label;
      el.addEventListener('click', function () { if (b.fn) b.fn(); else close(); });
      mBtns.appendChild(el);
    });
    onClose = opt.onClose || null;
    root.hidden = false;
    var focusEl = mExtra.querySelector('input, textarea') || mBtns.querySelector('.main');
    if (focusEl) setTimeout(function () { focusEl.focus(); }, 80);
  }

  function close() {
    if (!root) return;
    root.hidden = true;
    var cb = onClose; onClose = null;
    if (cb) cb();
  }

  function isOpen() { return root && !root.hidden; }

  function init() {
    root = document.getElementById('modal');
    mIcon = document.getElementById('mIcon');
    mTitle = document.getElementById('mTitle');
    mText = document.getElementById('mText');
    mExtra = document.getElementById('mExtra');
    mBtns = document.getElementById('mBtns');

    document.getElementById('modalX').addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) close();
    });
  }

  return { init: init, open: open, close: close, isOpen: isOpen,
           extra: function () { if (!mExtra) mExtra = document.getElementById('mExtra'); return mExtra; } };
})();
