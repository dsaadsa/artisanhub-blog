/* ============================================================
   constellation.js —— 星座连线：连续点亮时星星之间拉出流星线
   ============================================================ */
window.LC = window.LC || {};

LC.constel = (function () {
  'use strict';

  var svg = null;
  var last = null;          /* 上一颗星坐标 */
  var lastAt = 0;
  var LINK_WINDOW = 6000;   /* 6 秒内继续连点 = 同一串星座 */

  function ensure() {
    if (svg) return svg;
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('id', 'constel');
    svg.innerHTML =
      '<defs><linearGradient id="cgLine" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="var(--g1)"/>' +
      '<stop offset=".5" stop-color="var(--g2)"/>' +
      '<stop offset="1" stop-color="var(--g3)"/>' +
      '</linearGradient></defs>';
    document.body.appendChild(svg);
    return svg;
  }

  function center(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function flash(el) {
    if (LC.utils.reducedMotion() || !el) return;
    ensure();
    var p = center(el);
    var now = Date.now();

    if (last && now - lastAt <= LINK_WINDOW) {
      drawLine(last, p);
    } else {
      /* 新的一串：画个小星点起步 */
      drawStar(p);
    }
    last = p;
    lastAt = now;
  }

  function drawLine(a, b) {
    var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y);
    ln.setAttribute('x2', b.x); ln.setAttribute('y2', b.y);
    ln.setAttribute('class', 'cline');
    var len = Math.hypot(b.x - a.x, b.y - a.y);
    ln.style.strokeDasharray = len;
    ln.style.strokeDashoffset = len;
    svg.appendChild(ln);
    requestAnimationFrame(function () { ln.style.strokeDashoffset = '0'; });
    setTimeout(function () { ln.classList.add('fade'); }, 1300);
    setTimeout(function () { ln.remove(); }, 2200);
  }

  function drawStar(p) {
    var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 3);
    c.setAttribute('class', 'cdot');
    svg.appendChild(c);
    setTimeout(function () { c.remove(); }, 900);
  }

  return { flash: flash };
})();
