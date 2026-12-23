/* ============================================================
   progress.js —— 进度环 / 数字 / 里程碑 / 陪伴句
   ============================================================ */
window.LC = window.LC || {};

LC.progress = (function () {
  'use strict';

  var CIRC = 326.7;
  var prevPct = -1;
  var els = {};

  function buildMilestones() {
    var box = els.milestones;
    box.innerHTML = '';
    LC.config.milestones.forEach(function (m) {
      var el = document.createElement('span');
      el.className = 'ms';
      el.dataset.pct = m.pct;
      el.innerHTML = '<span class="ms-ic">' + m.ic + '</span>' +
                     m.name + ' <b>' + m.pct + '%</b>';
      box.appendChild(el);
    });
  }

  function update(count, total) {
    var pct = total ? Math.round(count / total * 100) : 0;

    els.ring.style.strokeDashoffset = String(CIRC * (1 - pct / 100));
    els.pctNum.textContent = pct;
    els.done.textContent = count;
    els.total.textContent = total;

    /* 陪伴句：取最后一个低于当前进度的档位 */
    var q = LC.config.quotes[0][1];
    LC.config.quotes.forEach(function (pair) { if (pct >= pair[0]) q = pair[1]; });
    if (els.quote.textContent !== q) {
      els.quote.style.opacity = '0';
      setTimeout(function () {
        els.quote.textContent = LC.utils.fill(q);
        els.quote.style.opacity = '1';
      }, 180);
    }

    /* 里程碑点亮 + 首次达成庆祝 */
    LC.utils.$$('.ms', els.milestones).forEach(function (el) {
      var reached = pct >= Number(el.dataset.pct);
      var was = el.classList.contains('reached');
      el.classList.toggle('reached', reached);
      el.querySelector('.ms-ic').textContent = reached ? '🏆' : LC.config.milestones[
        LC.utils.$$('.ms', els.milestones).indexOf(el)].ic;
      if (reached && !was && prevPct >= 0) celebrate(Number(el.dataset.pct));
    });
    prevPct = pct;
  }

  function celebrate(pct) {
    LC.fx.confetti(pct === 100 ? 90 : 42);
    LC.toast.show('🏆 里程碑达成：' + pct + '% —— ' +
      LC.utils.fill('{{to}}') + '的人生又亮了一块！', 3400);
    if (window.LC.sound) LC.sound.play('fanfare');
  }

  function init(count, total) {
    els.ring = document.getElementById('ringFg');
    els.pctNum = document.getElementById('pctNum');
    els.done = document.getElementById('doneCount');
    els.total = document.getElementById('totalCount');
    els.milestones = document.getElementById('milestones');
    els.quote = document.getElementById('quote');
    els.quote.style.transition = 'opacity .18s';
    buildMilestones();
    prevPct = -1;              /* 首屏不庆祝 */
    update(count, total);
  }

  return { init: init, update: update };
})();
