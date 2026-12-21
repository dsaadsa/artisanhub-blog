/* ============================================================
   utils.js —— 公共工具函数
   ============================================================ */
window.WW = window.WW || {};

WW.utils = (function () {
  'use strict';

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /* 把 {{to}} 模板替换为收礼人名字 */
  function fill(str) {
    return String(str).replace(/\{\{to\}\}/g, WW.config.to);
  }

  /* 扫描 [data-fill] 属性，渲染含模板的静态节点 */
  function fillAll() {
    document.querySelectorAll('[data-fill]').forEach(function (el) {
      el.textContent = fill(el.getAttribute('data-fill'));
    });
  }

  /* 系统是否要求减少动态效果 */
  function reducedMotion() {
    return window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  return { pick: pick, fill: fill, fillAll: fillAll, reducedMotion: reducedMotion, $: $, $$: $$ };
})();
