/* ============================================================
   utils.js —— 公共小工具
   ============================================================ */
window.LC = window.LC || {};

LC.utils = (function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function fill(tpl) {
    return String(tpl).replace(/\{\{to\}\}/g, LC.config.to);
  }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  return { $: $, $$: $$, reducedMotion: reducedMotion, esc: esc, fill: fill, pick: pick, today: today };
})();
