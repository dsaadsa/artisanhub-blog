/* ============================================================
   notes.js —— 一行小记忆（双击丸子打开）
   ============================================================ */
window.LC = window.LC || {};

LC.notes = (function () {
  'use strict';

  function openEditor(item) {
    var old = LC.state.noteOf(item.id) || {};
    var done = LC.state.isDone(item.id);

    LC.modal.open({
      icon: item.t,
      title: '给「' + item.t + '」写一行小记忆',
      extraHTML:
        '<div class="memo-form">' +
          '<label>这行记忆会和你一起被存档 ✦</label>' +
          '<input class="memo-input" id="memoM" maxlength="60" placeholder="例：2024 年的第一场雪，长白山" value="' + LC.utils.esc(old.m || '') + '">' +
          '<label>日期（记得哪天就写，记不得就空着）</label>' +
          '<input class="memo-date" id="memoD" type="date" value="' + LC.utils.esc(old.d || '') + '">' +
          '<label class="memo-check"><input type="checkbox" id="memoDone"' + (done ? ' checked' : '') + '> 这件事我已经完成过</label>' +
        '</div>',
      buttons: [
        { label: '💾 存好', main: true, fn: save },
        old.m ? { label: '🗑 删掉记忆', fn: remove } : null,
        { label: '算了' }
      ].filter(Boolean),
      onClose: function () { LC.render.refreshPill(item.id); }
    });

    function save() {
      var m = document.getElementById('memoM').value.trim();
      var d = document.getElementById('memoD').value;
      LC.state.setNote(item.id, m ? { m: m, d: d } : null);
      var isChecked = document.getElementById('memoDone').checked;
      if (isChecked !== done) LC.state.setDone(item.id, isChecked);
      LC.modal.close();
      LC.toast.show(m ? '小记忆收进抽屉了 🗃️' : '记忆已清空');
      LC.fx.sparkAt(document.querySelector('.pill[data-id="' + item.id + '"]'));
      LC.render.fullRefresh();
      if (LC.ach) LC.ach.onNoteSaved();
    }

    function remove() {
      LC.state.setNote(item.id, null);
      LC.modal.close();
      LC.toast.show('这条记忆被风吹走了 🍃');
      LC.render.fullRefresh();
    }
  }

  /* 汇总某条目的记忆（导出/详情备用） */
  function list() {
    var out = [];
    Object.keys(LC.state.notes()).forEach(function (id) {
      var it = LC.itemsById[Number(id)];
      var n = LC.state.noteOf(Number(id));
      if (it && n && n.m) out.push({ t: it.t, m: n.m, d: n.d || '' });
    });
    return out.sort(function (a, b) { return (b.d || '').localeCompare(a.d || ''); });
  }

  return { openEditor: openEditor, list: list };
})();
