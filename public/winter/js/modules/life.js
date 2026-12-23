/* ============================================================
   modules/life.js —— 人生已完成清单（填报 → 本地数据库）
   · 点一下变粉 = 已完成，localStorage 自动存草稿
   · 「推送填报结果」把清单 POST 到本地 life-checklist-server
   · 后台没开也不慌：草稿在本地，一键重传
   ============================================================ */
window.WW = window.WW || {};

WW.life = (function () {
  'use strict';

  var KEY = 'ww-life-draft';
  var grid, countEl, totalEl, statusEl, submitBtn, resetBtn;
  var items = [];
  var state = {};              /* id -> true/false */

  /* ---------- 工具 ---------- */

  /* 后端地址解析：
     1. config.life.api 显式配置（公网隧道地址也填这里）
     2. 页面本身由后端 /winter/ 托管（hostname 是 127/localhost）→ 同域
     3. 其它情况（GitHub Pages / 本地 file://）→ 默认指向本机 8787 */
  function api() {
    var c = WW.config.life && WW.config.life.api;
    if (typeof c === 'string' && c) return c.replace(/\/+$/, '');
    var h = location.hostname;
    if (h === '127.0.0.1' || h === 'localhost' || h === '[::1]') return '';
    return 'http://127.0.0.1:8787';
  }

  function doneCount() {
    var n = 0;
    for (var k in state) if (state[k]) n++;
    return n;
  }

  function saveDraft() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function loadDraft() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) state = JSON.parse(raw) || {};
    } catch (e) { state = {}; }
  }

  function setStatus(t) {
    if (statusEl) statusEl.textContent = t;
  }

  function refresh() {
    countEl.textContent = doneCount();
  }

  /* ---------- 渲染 ---------- */

  function render() {
    totalEl.textContent = items.length;
    grid.innerHTML = '';

    var frag = document.createDocumentFragment();
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.className = 'life-pill' + (state[it.id] ? ' done' : '');
      b.type = 'button';
      b.textContent = it.t;
      b.dataset.id = it.id;
      b.title = it.t;
      b.addEventListener('click', function () { toggle(it.id, b); });
      frag.appendChild(b);
    });
    grid.appendChild(frag);
    refresh();
  }

  function toggle(id, btn) {
    state[id] = !state[id];
    btn.classList.toggle('done', !!state[id]);
    if (state[id]) {
      WW.chime.play('pop');
      pop(btn);
    }
    saveDraft();
    refresh();

    var n = doneCount();
    if (n === items.length) {
      setStatus('189 件全做完了……这是开了挂的人生啊 🤯');
      WW.confetti.burst(60);
      WW.chime.play('jingle');
    }
  }

  /* 刚点的丸子轻轻弹一下 */
  function pop(el) {
    if (WW.utils.reducedMotion()) return;
    el.classList.remove('bounce');
    void el.offsetWidth;
    el.classList.add('bounce');
  }

  /* ---------- 推送 ---------- */

  function payload() {
    var list = [];
    items.forEach(function (it) { if (state[it.id]) list.push(it.id); });
    return {
      to: WW.config.to,
      from: 'winter-wishes-page',
      items: list,
      total: items.length,
      ts: new Date().toISOString()
    };
  }

  function submit() {
    var body = payload();
    if (!body.items.length) {
      WW.toast.show('一个都还没点呢，先点亮几颗再说 🌸');
      return;
    }
    setStatus('正在推送到本地数据库…');
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ 推送中…';

    var req = new XMLHttpRequest();
    req.open('POST', api() + '/api/submit', true);
    req.timeout = 5000;
    req.setRequestHeader('Content-Type', 'application/json');
    req.onload = function () {
      finish();
      if (req.status >= 200 && req.status < 300) {
        setStatus('✅ 已入库：' + body.items.length + ' 条，后台可以看了');
        WW.confetti.burst(24, ['🌸', '💌', '✨']);
        WW.chime.play('arpeggio');
        WW.toast.show('填报结果已推送到本地数据库 📦');
      } else {
        setStatus('⚠️ 后台返回异常（' + req.status + '），草稿已存本地');
      }
    };
    req.onerror = function () {
      finish();
      setStatus('❌ 连不上本地后台——先在电脑上跑一下 start.bat，再推送一次');
      WW.toast.show('后台没开？草稿在本地丢不了 🌱', 4000);
    };
    req.ontimeout = req.onerror;
    try { req.send(JSON.stringify(body)); }
    catch (e) { req.onerror(); }
  }

  function finish() {
    submitBtn.disabled = false;
    submitBtn.textContent = '📮 推送填报结果';
  }

  function reset() {
    WW.modal.open({
      icon: '🧹',
      text: '要把 ' + doneCount() + ' 个粉丸子全部铲掉，重新来过吗？\n（本地草稿也会一起清掉）',
      buttons: [
        {
          label: '😤 狠心清空', main: true,
          fn: function () {
            state = {};
            saveDraft();
            render();
            setStatus('189 张白纸，等你重新涂粉 🌸');
            WW.modal.close();
          }
        },
        { label: '再想想' }
      ]
    });
  }

  function copyOut() {
    var body = payload();
    body.names = items.filter(function (it) { return state[it.id]; }).map(function (it) { return it.t; });
    var text = JSON.stringify(body);
    function done() {
      WW.toast.show('已复制！发给后台的「导入填报」框也能入库 📋');
      setStatus('结果已复制（' + body.items.length + ' 项）。后台不在线时，这段就是凭证');
      WW.chime.play('ding');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }

  function legacyCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); cb(); } catch (e) { WW.toast.show('复制失败，手动抄抄吧 🙏'); }
    ta.remove();
  }

  function init() {
    grid = document.getElementById('lifeGrid');
    countEl = document.getElementById('lifeCount');
    totalEl = document.getElementById('lifeTotal');
    statusEl = document.getElementById('lifeStatus');
    submitBtn = document.getElementById('lifeSubmit');
    resetBtn = document.getElementById('lifeReset');
    var copyBtn = document.getElementById('lifeCopy');
    items = WW.lifeItems || [];
    if (!grid || !items.length) return;

    loadDraft();
    render();

    submitBtn.addEventListener('click', submit);
    resetBtn.addEventListener('click', reset);
    if (copyBtn) copyBtn.addEventListener('click', copyOut);
  }

  return { init: init };
})();
