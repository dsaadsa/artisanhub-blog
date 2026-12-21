/* ============================================================
   modules/countdown.js —— 冬日三连实时倒计时
   · 英雄区：日级徽章（就是今天 / 还有 N 天 / 已收进回忆）
   · 倒计时区：秒级翻牌（天/时/分/秒），今天高亮，过去变绿
   ============================================================ */
window.WW = window.WW || {};

WW.countdown = (function () {
  'use strict';

  var DAY = 86400000;
  var cards = {};   // key -> { el, timeEl }

  function midnights(target, today) {
    return Math.round((target - today) / DAY);
  }

  function targetDate(e) {
    var now = new Date();
    return new Date(now.getFullYear(), e.month, e.day);
  }

  function dayDiff(e) {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return midnights(targetDate(e), today);
  }

  /* ---------- 顶部徽章（日级） ---------- */
  function renderChips() {
    var chipMap = { dongzhi: 'chip-dz', pingan: 'chip-pa', shengdan: 'chip-sd' };
    WW.config.events.forEach(function (e) {
      var d = dayDiff(e);
      var state;
      if (d === 0) state = '<b>就是今天</b> 🎉';
      else if (d > 0 && d <= 90) state = '还有 <b>' + d + '</b> 天';
      else if (d > 90) state = '明年见 ⏳';
      else state = '<b>已收进回忆</b> ✓';
      document.getElementById(chipMap[e.key]).innerHTML =
        e.emoji + ' ' + e.name + ' · ' + state;
    });
  }

  /* ---------- 倒计时卡片（秒级） ---------- */
  function buildCards() {
    var grid = document.getElementById('cdGrid');
    WW.config.events.forEach(function (e) {
      var card = document.createElement('div');
      card.className = 'cd-card';
      card.innerHTML =
        '<div class="cd-em">' + e.emoji + '</div>' +
        '<div class="cd-name">' + e.name + '</div>' +
        '<div class="cd-note">' + WW.utils.fill(e.note) + '</div>' +
        '<div class="cd-time"></div>';
      grid.appendChild(card);
      cards[e.key] = { el: card, timeEl: card.querySelector('.cd-time') };
    });
  }

  function unit(v, label) {
    return '<span class="cd-unit"><b>' + v + '</b><small>' + label + '</small></span>';
  }

  function renderCards() {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    WW.config.events.forEach(function (e) {
      var c = cards[e.key];
      if (!c) return;
      var diff = midnights(targetDate(e), today);
      c.el.classList.toggle('today', diff === 0);
      c.el.classList.toggle('done', diff < 0);

      if (diff === 0) {
        c.timeEl.innerHTML = '<span class="cd-state now-today">🎉 就是今天！</span>';
      } else if (diff < 0) {
        c.timeEl.innerHTML = '<span class="cd-state">✓ 已完成</span>';
      } else if (diff > 90) {
        c.timeEl.innerHTML = '<span class="cd-state">明年见 🍂</span>';
      } else {
        var ms = targetDate(e) - now;
        var d = Math.floor(ms / DAY);
        var h = Math.floor(ms % DAY / 3600000);
        var m = Math.floor(ms % 3600000 / 60000);
        var s = Math.floor(ms % 60000 / 1000);
        c.timeEl.innerHTML =
          unit(d, '天') + unit(h, '时') + unit(m, '分') + unit(s, '秒');
      }
    });
  }

  function init() {
    buildCards();
    renderChips();
    renderCards();
    setInterval(function () {
      renderCards();
      renderChips();
    }, 1000);
  }

  return { init: init };
})();
