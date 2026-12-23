/* ============================================================
   starfall.js —— 小游戏「追流星」：30 秒接流星，金流星点亮人生小事
   ============================================================ */
window.LC = window.LC || {};

LC.starfall = (function () {
  'use strict';

  var ROUND = 30;                 /* 秒 */
  var running = false;
  var overlay = null;
  var hud = {};
  var st = {};

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------- 界面 ---------- */
  function build() {
    overlay = document.createElement('div');
    overlay.id = 'fall';
    overlay.innerHTML =
      '<div class="fall-hud">' +
        '<span>⏱ <b id="fTime">' + ROUND + '</b>s</span>' +
        '<span>✨ <b id="fScore">0</b></span>' +
        '<span id="fCombo"></span>' +
        '<button class="tbtn" id="fQuit">提前收工</button>' +
      '</div>' +
      '<div class="fall-field" id="fField"></div>' +
      '<p class="fall-tip">点住流星就算接住 · 金流星会替你点亮一件人生小事 🌠</p>';
    document.body.appendChild(overlay);
    hud.time = overlay.querySelector('#fTime');
    hud.score = overlay.querySelector('#fScore');
    hud.combo = overlay.querySelector('#fCombo');
    hud.field = overlay.querySelector('#fField');
    overlay.querySelector('#fQuit').addEventListener('click', end);
  }

  /* ---------- 开局 ---------- */
  function start() {
    if (running) return;
    running = true;
    if (!overlay) build();
    overlay.hidden = false;
    overlay.classList.remove('ending');

    st = { score: 0, combo: 0, caught: 0, missed: 0, gold: 0, left: ROUND, t0: Date.now() };
    hud.field.innerHTML = '';
    hud.score.textContent = '0';
    hud.combo.textContent = '';

    tick();
    spawnLoop();
    LC.game.beep(660, 0.15, 'triangle');
  }

  /* 倒计时 */
  function tick() {
    if (!running) return;
    var elapsed = (Date.now() - st.t0) / 1000;
    st.left = Math.max(0, ROUND - elapsed);
    hud.time.textContent = Math.ceil(st.left);
    if (st.left <= 0) { end(true); return; }
    setTimeout(tick, 250);
  }

  /* 掉流星（随时间加速） */
  function spawnLoop() {
    if (!running) return;
    var progress = 1 - st.left / ROUND;           /* 0→1 */
    var gap = rand(520, 820) - progress * 260;    /* 越来越密 */
    spawnStar(progress);
    setTimeout(spawnLoop, Math.max(240, gap));
  }

  function spawnStar(progress) {
    var reduced = LC.utils.reducedMotion();
    var gold = Math.random() < 0.12;
    var s = document.createElement('button');
    s.className = 'fs' + (gold ? ' gold' : '');
    s.textContent = gold ? '🌟' : LC.utils.pick(['✦', '✧', '⋆', '🌠']);
    s.style.left = rand(4, 92) + 'vw';

    var dur = rand(2.6, 3.8) - progress * 0.9;    /* 越来越快 */
    if (!reduced) {
      s.style.setProperty('--fdur', dur + 's');
      s.style.top = '-6vh';
    } else {
      s.style.top = rand(10, 80) + 'vh';          /* 无障碍：原地闪烁版 */
    }

    s.addEventListener('click', function () { catchStar(s, gold); });
    s.addEventListener('animationend', function () { miss(s); });
    hud.field.appendChild(s);

    if (reduced) {
      setTimeout(function () { if (s.isConnected) miss(s); }, 1700);
    }
  }

  /* ---------- 接住 / 错过 ---------- */
  function catchStar(s, gold) {
    if (!running || !s.isConnected) return;
    var r = s.getBoundingClientRect();
    s.remove();
    st.caught++;
    st.combo++;
    var pts = (gold ? 50 : 10) + st.combo * 2;
    st.score += pts;
    hud.score.textContent = st.score;
    hud.combo.textContent = st.combo > 1 ? '×' + st.combo : '';

    sparkXY(r.left + r.width / 2, r.top + r.height / 2);
    LC.game.chime(Math.min(st.combo - 1, 9));

    if (gold) {
      st.gold++;
      LC.game.beep(1568, 0.25, 'triangle', 0.09);
      lightRandom();
    }
  }

  /* 在屏幕坐标处炸一圈小星星（借 fx.sparkAt 需要一个元素） */
  function sparkXY(x, y) {
    var ghost = document.createElement('span');
    ghost.style.cssText = 'position:fixed;left:' + x + 'px;top:' + y + 'px;width:2px;height:2px;pointer-events:none';
    document.body.appendChild(ghost);
    LC.fx.sparkAt(ghost);
    setTimeout(function () { ghost.remove(); }, 60);
  }

  function miss(s) {
    if (s.isConnected) s.remove();
    if (!running) return;
    st.missed++;
    if (st.combo >= 3) {
      /* 断连小惩罚音效 */
      LC.game.beep(300, 0.12, 'sine', 0.05);
    }
    st.combo = 0;
    hud.combo.textContent = '';
  }

  /* 金流星：替她点亮一件随机未完成的小事 */
  function lightRandom() {
    var pool = LC.items.filter(function (it) { return !LC.state.isDone(it.id); });
    if (!pool.length) return;
    var hit = LC.utils.pick(pool);
    LC.state.setDone(hit.id, true);
    LC.render.fullRefresh();
    LC.game.onLight(hit, document.querySelector('.pill[data-id="' + hit.id + '"]'));
    LC.toast.show('🌟 金流星替你点亮了「' + hit.t + '」', 3600);
  }

  /* ---------- 结算 ---------- */
  function end(natural) {
    if (!running) return;
    running = false;
    overlay.classList.add('ending');
    setTimeout(function () { overlay.hidden = true; hud.field.innerHTML = ''; }, 350);

    var g = LC.state.game();
    g.games++;
    g.catches += st.caught;
    var isBest = st.score > (g.bestGame || 0);
    if (isBest) g.bestGame = st.score;
    LC.state.save();

    LC.ach.event('game', { score: st.score });
    LC.game.updateHUD();

    if (natural === true && st.score > 0) LC.fx.confetti(40, ['🌠', '✦', '⭐']);

    LC.modal.open({
      icon: isBest ? '👑' : '🌠',
      title: isBest ? '新纪录！' + st.score + ' 分' : '本局 ' + st.score + ' 分',
      text: '接住 ' + st.caught + ' 颗（金流星 ×' + st.gold + '） · 错过 ' + st.missed + ' 颗\n' +
            '历史最佳：' + g.bestGame + ' 分 · 已挑战 ' + g.games + ' 局' +
            (isBest ? '\n这颗银河最亮的星，记在你名下 ✦' : '\n再玩一局，把手感追回来'),
      buttons: [
        { label: '🎮 再来一局', main: true, fn: function () { LC.modal.close(); setTimeout(start, 400); } },
        { label: '下次一定' }
      ]
    });
  }

  return { start: start, isRunning: function () { return running; }, ROUND: ROUND };
})();
