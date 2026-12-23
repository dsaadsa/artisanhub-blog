/* ============================================================
   sync.js —— 推送本地数据库 / 导出 / 导入 / 复制兜底
   ============================================================ */
window.LC = window.LC || {};

LC.sync = (function () {
  'use strict';

  var statusEl, dotEl;

  function api() {
    var c = LC.config.api;
    if (typeof c === 'string' && c) return c.replace(/\/+$/, '');
    var h = location.hostname;
    if (h === '127.0.0.1' || h === 'localhost' || h === '[::1]') return '';
    return 'http://127.0.0.1:8787';
  }

  function payload() {
    var notes = {};
    LC.state.doneIds().forEach(function (id) {
      var n = LC.state.noteOf(id);
      if (n && n.m) notes[id] = { m: n.m, d: n.d || '' };
    });
    var g = LC.state.game();
    return {
      to: LC.config.to,
      total: LC.items.length,
      items: LC.state.doneIds(),
      notes: notes,
      game: {
        level: LC.game ? LC.game.levelOf(g.xp) + 1 : 1,
        xp: g.xp,
        bestCombo: g.bestCombo,
        bestGame: g.bestGame,
        catches: g.catches,
        games: g.games,
        ach: Object.keys(g.ach).length
      },
      ts: new Date().toISOString(),
      from: 'life-checklist-page'
    };
  }

  function say(text, cls) {
    statusEl.textContent = text;
    statusEl.className = 'foot-mini ' + (cls || '');
  }

  function updateDot() {
    if (!dotEl) return;
    var dirty = LC.state.isDirty();
    dotEl.classList.toggle('dirty', dirty);
    dotEl.title = dirty ? '有未同步的改动' : '与数据库一致';
  }

  function submit(btn) {
    var p = payload();
    if (!p.items.length) { LC.toast.show('一颗星都还没点亮，先点几颗再同步 ✦'); return; }

    var old = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ 同步中…'; }
    say('正在推送到本地数据库…');

    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 4500);

    fetch(api() + '/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p),
      signal: ctl.signal
    }).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (res) {
      LC.state.markSynced();
      updateDot();
      say('✅ 已入库 #' + res.id + '（' + res.count + '/' + res.total + '，含 ' + Object.keys(p.notes).length + ' 条小记忆）· ' +
          new Date().toLocaleString(), 'ok');
      LC.toast.show('📡 同步成功，后台可以看了');
      LC.fx.confetti(26);
    }).catch(function (e) {
      clearTimeout(timer);
      say('⚠️ 连不上后台（' + (e && e.name === 'AbortError' ? '超时' : '网络') + '）——别慌，改动已存在这台设备上', 'bad');
      LC.toast.show('后台没开？继续填不耽误，稍后再同步', 3600);
      offerCopy();
    }).finally(function () {
      if (btn) { btn.disabled = false; btn.textContent = old; }
    });
  }

  /* 失败 / 异地场景：给一份可转发的 JSON */
  function offerCopy() {
    var text = JSON.stringify(payload());
    LC.modal.open({
      icon: '📮',
      title: '后台不在线时的备用通道',
      text: '把下面这段复制发给 TA，后台「📥 导入」粘上就能入库：',
      extraHTML: '<textarea class="memo-input" id="copyBox" rows="5" readonly>' + LC.utils.esc(text) + '</textarea>',
      buttons: [
        {
          label: '📋 复制', main: true, fn: function () {
            var ta = document.getElementById('copyBox');
            ta.select();
            try { document.execCommand('copy'); LC.toast.show('已复制，发过去吧 ✦'); }
            catch (e) { LC.toast.show('手动全选复制一下'); }
          }
        },
        { label: '关闭' }
      ]
    });
  }

  /* ---------- 导出 / 存档 ---------- */
  function exportFile() {
    var blob = new Blob([JSON.stringify(LC.state.snapshot(), null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.download = '人生清单存档-' + LC.utils.today() + '.json';
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    LC.toast.show('存档已下载，记得备份 💾');
  }

  function openImport() {
    LC.modal.open({
      icon: '📥',
      title: '导入存档 / 填报结果',
      text: '选择之前导出的 .json 文件，或把 JSON 直接粘进来（会覆盖当前内容，导入前请先导出备份）',
      extraHTML:
        '<div class="memo-form">' +
          '<textarea class="memo-input" id="impText" rows="5" placeholder=\'{"to":"…","done":{…},"notes":{…}} 或 {"items":[0,1,2]}\'></textarea>' +
          '<label class="memo-check"><input type="file" id="impFile" accept=".json"> ← 或者选文件</label>' +
        '</div>',
      buttons: [
        { label: '📲 导入', main: true, fn: doImport },
        { label: '取消' }
      ]
    });
    var f = document.getElementById('impFile');
    if (f) f.addEventListener('change', function () {
      var file = f.files[0];
      if (!file) return;
      var rd = new FileReader();
      rd.onload = function () { document.getElementById('impText').value = rd.result; LC.toast.show('文件已读入，点「导入」生效'); };
      rd.readAsText(file, 'utf-8');
    });
  }

  function doImport() {
    var txt = document.getElementById('impText').value.trim();
    var box;
    try { box = JSON.parse(txt); }
    catch (e) { LC.toast.show('JSON 没解析成功，检查一下格式？'); return; }
    if (!LC.state.restore(box)) { LC.toast.show('格式不对，找不到 done/items 字段'); return; }
    LC.modal.close();
    LC.render.fullRefresh();
    LC.toast.show('导入成功，共 ' + LC.state.doneIds().length + ' 颗星 ✦');
  }

  function init() {
    statusEl = document.getElementById('syncStatus');
    dotEl = document.getElementById('syncDot');
    updateDot();
    if (!LC.state.isDirty()) say('改动会自动存在这台设备上，不会丢');
    else say('● 有未同步的改动（点上方「📡 同步」推送）');
  }

  return { init: init, submit: submit, exportFile: exportFile, openImport: openImport, updateDot: updateDot, offerCopy: offerCopy };
})();
