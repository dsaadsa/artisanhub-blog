/* ============================================================
   fx/lights.js —— 英雄区顶部圣诞灯串
   · SVG 悬链线 + 沿曲线分布的彩灯泡
   · 灯泡可点击，按音阶发出小铃音
   ============================================================ */
window.WW = window.WW || {};

WW.lights = (function () {
  'use strict';

  var COLORS = ['#ff8fab', '#ffd166', '#7cc6ff', '#8fdc9a', '#ff9a56', '#c39bff'];
  var SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 1046.5];
  var COUNT = 15;
  var box, lastW = 0;

  /* 二次贝塞尔取点 */
  function bez(t, w, h) {
    var p0 = [0, 12], p1 = [w / 2, h - 6], p2 = [w, 12];
    var x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
    var y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
    return [x, y];
  }

  function build() {
    var w = box.clientWidth;
    var h = 74;
    if (w < 50) return;
    box.innerHTML = '';
    box.style.height = h + 'px';

    /* 电线 */
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.style.position = 'absolute';
    svg.style.left = '0';
    svg.style.top = '0';
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    /* 与 bez() 使用同一条二次曲线，灯泡才挂在电线上 */
    path.setAttribute('d', 'M0,12 Q' + (w / 2) + ',' + (h - 6) + ' ' + w + ',12');
    path.setAttribute('stroke', '#e3b980');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');
    svg.appendChild(path);
    box.appendChild(svg);

    /* 灯泡 */
    for (var i = 0; i < COUNT; i++) {
      var t = (i + 1) / (COUNT + 1);
      var pt = bez(t, w, h);
      var c = COLORS[i % COLORS.length];
      var b = document.createElement('span');
      b.className = 'bulb';
      b.style.left = pt[0] + 'px';
      b.style.top = (pt[1] + 4) + 'px';
      b.style.background = c;
      b.style.color = c;
      b.style.animationDelay = (i * 0.18) + 's';
      (function (idx, el) {
        el.addEventListener('click', function () {
          WW.chime.note(SCALE[idx % SCALE.length], 0, 0.5);
          el.classList.remove('blink-once');
          void el.offsetWidth;
          el.classList.add('blink-once');
        });
      })(i, b);
      box.appendChild(b);
    }
  }

  function init() {
    box = document.getElementById('lights');
    if (!box) return;
    build();
    lastW = box.clientWidth;
    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (Math.abs(box.clientWidth - lastW) > 40) {
          lastW = box.clientWidth;
          build();
        }
      }, 250);
    });
  }

  return { init: init };
})();
