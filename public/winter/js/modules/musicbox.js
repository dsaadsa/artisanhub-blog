/* ============================================================
   modules/musicbox.js —— 圣诞八音盒
   · WebAudio 旋律 + 灯珠同步点亮 + 曲柄转动
   ============================================================ */
window.WW = window.WW || {};

WW.musicbox = (function () {
  'use strict';

  var playing = false;

  function renderLamps(len) {
    var box = document.getElementById('mLamps');
    box.innerHTML = '';
    for (var i = 0; i < len; i++) {
      var l = document.createElement('span');
      l.className = 'lamp';
      box.appendChild(l);
    }
  }

  function play(trackIdx) {
    if (playing) return;
    var track = WW.config.musicBox.tracks[trackIdx];
    if (!track) return;

    playing = true;
    var box = document.getElementById('mbox');
    box.classList.add('playing');

    renderLamps(track.seq.length);
    var lamps = WW.utils.$$('#mLamps .lamp');
    var onTimers = [];

    var totalMs = WW.chime.melody(track.seq, WW.config.musicBox.bpm, function (idx) {
      var l = lamps[idx];
      if (!l) return;
      l.classList.add('on');
      onTimers.push(setTimeout(function () { l.classList.remove('on'); }, 420));
    });

    setTimeout(function () {
      playing = false;
      box.classList.remove('playing');
    }, totalMs + 300);
  }

  function init() {
    renderLamps(16);
    document.getElementById('mbTrack0').addEventListener('click', function () { play(0); });
    document.getElementById('mbTrack1').addEventListener('click', function () { play(1); });
  }

  return { init: init, play: play };
})();
