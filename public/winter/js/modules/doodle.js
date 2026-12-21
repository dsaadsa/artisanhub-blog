/* ============================================================
   modules/doodle.js —— 雪地画板
   · emoji 图章画笔，按住拖拽 = 下雪轨迹
   · 支持清空、下载成品
   ============================================================ */
window.WW = window.WW || {};

WW.doodle = (function () {
  'use strict';

  var canvas, ctx;
  var brush = '❄️';
  var size = 30;
  var drawing = false;
  var lastStamp = 0;

  function fit() {
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    var img = null;
    if (canvas.width > 0) {                 /* 保留已画内容 */
      try { img = ctx.getImageData(0, 0, canvas.width, canvas.height); } catch (e) {}
    }
    canvas.width = rect.width * dpr;
    canvas.height = 280 * dpr;
    ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    canvas.style.height = '280px';
    if (img) {
      /* 尺寸变化后旧像素图可能错位，简单重绘居中 */
      try { ctx.putImageData(img, 0, 0); } catch (e) {}
    }
  }

  function stamp(x, y) {
    var rot = (Math.random() * 0.8 - 0.4);
    var s = size * (0.7 + Math.random() * 0.6);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.font = s + 'px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(brush, 0, 0);
    ctx.restore();
  }

  function pos(e) {
    var rect = canvas.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }

  function bind() {
    canvas.addEventListener('pointerdown', function (e) {
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      var p = pos(e);
      stamp(p[0], p[1]);
      WW.chime.play('pop');
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var now = Date.now();
      if (now - lastStamp < 50) return;   /* 节流 */
      lastStamp = now;
      var p = pos(e);
      stamp(p[0], p[1]);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      canvas.addEventListener(ev, function () { drawing = false; });
    });
  }

  function initBrushes() {
    var box = document.getElementById('brushes');
    WW.config.doodleBrushes.forEach(function (b, i) {
      var btn = document.createElement('button');
      btn.className = 'brush' + (i === 0 ? ' active' : '');
      btn.textContent = b;
      btn.addEventListener('click', function () {
        brush = b;
        WW.utils.$$('.brush').forEach(function (el) { el.classList.remove('active'); });
        btn.classList.add('active');
        WW.chime.play('pop');
      });
      box.appendChild(btn);
    });
  }

  function init() {
    canvas = document.getElementById('doodlePad');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    fit();
    initBrushes();
    bind();

    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(fit, 300);
    });

    document.getElementById('doodleClear').addEventListener('click', function () {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      WW.toast.show('雪面已铲平，请重新作案 ❄️');
      WW.chime.play('pop');
    });

    document.getElementById('doodleSave').addEventListener('click', function () {
      var a = document.createElement('a');
      a.download = '给' + WW.config.to + '的雪画.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
      WW.toast.show('画好啦！记得附上三件套：饺子、苹果、圣诞树 🎄');
    });
  }

  return { init: init };
})();
