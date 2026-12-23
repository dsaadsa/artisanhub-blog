/* ============================================================
   game.js —— 游戏引擎：XP / 等级称号 / 连击 / 音效 / HUD
   ============================================================ */
window.LC = window.LC || {};

LC.game = (function () {
  'use strict';

  /* 等级门槛与称号 */
  var LEVELS = [
    { xp: 0,    title: '人间新手',  ic: '🌑' },
    { xp: 100,  title: '拾星者',    ic: '🌒' },
    { xp: 250,  title: '夜游者',    ic: '🌓' },
    { xp: 450,  title: '星座画师',  ic: '🌔' },
    { xp: 700,  title: '追光人',    ic: '🌕' },
    { xp: 1000, title: '逐月客',    ic: '🌖' },
    { xp: 1400, title: '星河领航',  ic: '🌗' },
    { xp: 1900, title: '银河流浪者', ic: '🌘' },
    { xp: 2500, title: '星云造梦师', ic: '🌌' },
    { xp: 3200, title: '银河主宰',  ic: '👑' }
  ];

  var COMBO_WINDOW = 3500;   /* ms：这个节奏内连点算连击 */
  var combo = 0;
  var lastLightAt = 0;
  var comboHideTimer = null;

  /* ---------- 音效（WebAudio 小合成器） ---------- */
  var actx = null;
  function audio() {
    if (!actx) {
      try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
    }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }

  function beep(freq, dur, type, gain) {
    var a = audio();
    if (!a || LC.utils.reducedMotion()) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.08, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + (dur || 0.15));
    o.connect(g); g.connect(a.destination);
    o.start(); o.stop(a.currentTime + (dur || 0.15) + 0.02);
  }

  /* 音阶：连击越高音越亮 */
  var SCALE = [523, 587, 659, 784, 880, 988, 1109, 1245, 1480, 1760];
  function chime(step) {
    beep(SCALE[Math.min(step, SCALE.length - 1)] || 660, 0.18, 'triangle', 0.07);
  }

  /* ---------- 等级计算 ---------- */
  function levelOf(xp) {
    var lv = 0;
    LEVELS.forEach(function (l, i) { if (xp >= l.xp) lv = i; });
    return lv;
  }

  function addXp(n, why) {
    var g = LC.state.game();
    var before = levelOf(g.xp);
    g.xp += n;
    var after = levelOf(g.xp);
    if (after > before) {
      g.level = after;
      LC.state.save();
      levelUp(after);
    } else {
      LC.state.save();
    }
    updateHUD();
    return n;
  }

  function levelUp(lv) {
    var L = LEVELS[lv];
    LC.fx.confetti(55);
    LC.toast.show(L.ic + ' 升级！你现在是「' + L.title + '」', 4200);
    beep(660, 0.12, 'triangle'); setTimeout(function () { beep(880, 0.16, 'triangle'); }, 110);
    setTimeout(function () { beep(1320, 0.3, 'triangle'); }, 240);
    if (LC.ach) LC.ach.event('level', lv);
  }

  /* ---------- 点亮事件（render 的钩子） ---------- */
  function onLight(item, el) {
    var now = Date.now();
    combo = (now - lastLightAt <= COMBO_WINDOW) ? combo + 1 : 1;
    lastLightAt = now;

    var g = LC.state.game();
    if (combo > g.bestCombo) { g.bestCombo = combo; }
    LC.state.bumpToday();

    var xp = 10 + (combo - 1) * 5;
    var catFull = checkCatFull(item);
    if (catFull) xp += 25;

    addXp(xp);
    floatText(el, '+' + xp + (combo > 1 ? ' ×' + combo : ''));
    chime(combo - 1);

    /* 连击显示 */
    if (combo >= 2) {
      var c = document.getElementById('comboTag');
      c.textContent = '⚡ COMBO ×' + combo;
      c.classList.add('on');
      clearTimeout(comboHideTimer);
      comboHideTimer = setTimeout(function () { c.classList.remove('on'); combo = 0; }, COMBO_WINDOW);
    }

    /* 星座连线 */
    if (LC.constel) LC.constel.flash(el);
    /* 成就判定 */
    if (LC.ach) {
      LC.ach.event('light', { item: item, combo: combo, catFull: catFull });
      if (new Date().getHours() < 5 && new Date().getHours() >= 0) LC.ach.event('nightOwl', {});
    }
    updateHUD();
  }

  function checkCatFull(cat) {
    var all = LC.items.filter(function (i) { return i.c === cat.c; });
    var full = all.every(function (i) { return LC.state.isDone(i.id); });
    if (full) {
      LC.toast.show('🌈 「' + LC.cats[cat.c][0] + '」分区全收集！XP +25', 3600);
    }
    return full;
  }

  /* 星星上飘出的 +XP 小字 */
  function floatText(el, txt) {
    if (!el || LC.utils.reducedMotion()) return;
    var r = el.getBoundingClientRect();
    var s = document.createElement('span');
    s.className = 'xp-float';
    s.textContent = txt;
    s.style.left = (r.left + r.width / 2) + 'px';
    s.style.top = (r.top - 4) + 'px';
    document.getElementById('fx').appendChild(s);
    setTimeout(function () { s.remove(); }, 1100);
  }

  /* ---------- HUD ---------- */
  function updateHUD() {
    var g = LC.state.game();
    var lv = levelOf(g.xp);
    var L = LEVELS[lv];
    var next = LEVELS[lv + 1];
    var pct = next ? Math.round((g.xp - L.xp) / (next.xp - L.xp) * 100) : 100;

    document.getElementById('hudLv').textContent = L.ic + ' Lv.' + (lv + 1);
    document.getElementById('hudTitle').textContent = L.title;
    document.getElementById('hudBarFill').style.width = pct + '%';
    document.getElementById('hudBarTip').textContent = next ? g.xp + ' / ' + next.xp + ' XP' : g.xp + ' XP · 满级';
    document.getElementById('hudScore').textContent = '✦ ' + g.xp;
    var a = document.getElementById('hudAch');
    if (a) a.textContent = '🏅 ' + Object.keys(g.ach).length;
  }

  function init() {
    updateHUD();
    /* 读档恢复历史等级 */
    var g = LC.state.game();
    g.level = levelOf(g.xp);
  }

  return {
    init: init, onLight: onLight, addXp: addXp, updateHUD: updateHUD,
    levelOf: levelOf, LEVELS: LEVELS, beep: beep, chime: chime,
    resetCombo: function () { combo = 0; }
  };
})();
