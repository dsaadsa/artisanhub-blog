/* ============================================================
   fx/chime.js —— WebAudio 铃铛音效（零音频文件）
   音色：正弦波 + 指数衰减，模拟小铜铃
   ============================================================ */
window.WW = window.WW || {};

WW.chime = (function () {
  'use strict';

  var ctx = null;
  var enabled = true;

  function ensureCtx() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    if (!ctx) ctx = new A();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /* 单个铃声：频率 freq，延迟 delay 秒，音量 vol，时长 dur 秒 */
  function bell(freq, delay, vol, dur) {
    var a = ensureCtx();
    if (!a) return;
    var t = a.currentTime + (delay || 0);
    var osc = a.createOscillator();
    var gain = a.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.8));
    osc.connect(gain);
    gain.connect(a.destination);
    osc.start(t);
    osc.stop(t + (dur || 0.8) + 0.05);
  }

  /* 预置音色包 */
  var TRACKS = {
    /* 轻点 */
    pop:  function () { bell(660, 0, 0.14, 0.22); },
    /* 双音叮当 */
    ding: function () { bell(880, 0, 0.18, 0.5); bell(1318.5, 0.09, 0.12, 0.45); },
    /* 上行琶音：拆礼物 */
    arpeggio: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        bell(f, i * 0.13, 0.2, 1.0);
      });
    },
    /* 迷你铃儿响叮当：彩蛋 / 清单达成 */
    jingle: function () {
      [[659, 0], [659, 0.16], [659, 0.32], [523, 0.48], [659, 0.64],
       [784, 0.8], [880, 0.96], [784, 1.2]].forEach(function (n) {
        bell(n[0], n[1], 0.17, 0.5);
      });
    }
  };

  function play(name) {
    if (!enabled) return;
    var track = TRACKS[name] || TRACKS.pop;
    try { track(); } catch (e) { /* 音频不可用时静默 */ }
  }

  function toggle() {
    enabled = !enabled;
    if (enabled) play('ding');
    return enabled;
  }

  return { play: play, toggle: toggle, isOn: function () { return enabled; } };
})();
