/* ============================================================
   state.js —— 数据状态（localStorage 持久化 + 撤销栈）
   shape: { done: {id:1}, notes: {id:{m,d}}, synced: '快照哈希' }
   ============================================================ */
window.LC = window.LC || {};

LC.state = (function () {
  'use strict';

  var KEY = 'lc-state-v1';
  var s = { done: {}, notes: {}, synced: '' };
  var undoStack = [];      /* [{id, field, before}] */

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        s.done = o.done || {};
        s.notes = o.notes || {};
        s.synced = o.synced || '';
      }
    } catch (e) { /* 损坏则重来 */ }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }

  /* 当前状态的稳定哈希（用于判断是否有未同步改动） */
  function hash() {
    return JSON.stringify({ d: doneIds(), n: s.notes });
  }

  function doneIds() {
    return Object.keys(s.done).map(Number).filter(function (id) { return s.done[id]; }).sort(function (a, b) { return a - b; });
  }

  function isDone(id) { return !!s.done[id]; }

  function setDone(id, val, record) {
    if (record !== false) undoStack.push({ id: id, field: 'done', before: s.done[id] ? 1 : 0 });
    if (val) s.done[id] = 1; else delete s.done[id];
    save();
  }

  function setNote(id, note, record) {
    if (record !== false) undoStack.push({ id: id, field: 'note', before: s.notes[id] ? JSON.parse(JSON.stringify(s.notes[id])) : null });
    if (note && note.m) s.notes[id] = note; else delete s.notes[id];
    save();
  }

  function canUndo() { return undoStack.length > 0; }

  /* 撤销：回退一格，不产生新 undo 记录 */
  function undo() {
    var op = undoStack.pop();
    if (!op) return null;
    if (op.field === 'done') {
      if (op.before) s.done[op.id] = 1; else delete s.done[op.id];
    } else {
      if (op.before) s.notes[op.id] = op.before; else delete s.notes[op.id];
    }
    save();
    return op;
  }

  function markSynced() { s.synced = hash(); save(); }

  function isDirty() { return hash() !== s.synced; }

  function snapshot() { return { version: 1, to: LC.config.to, done: s.done, notes: s.notes, at: new Date().toISOString() }; }

  /* 导入（覆盖式），并记一次同步基准 */
  function restore(o) {
    if (!o || typeof o !== 'object' || (!o.done && !o.items)) return false;
    s.done = {};
    if (o.items) { o.items.forEach(function (id) { s.done[id] = 1; }); }   /* 后台提交格式 */
    else { Object.keys(o.done).forEach(function (id) { if (o.done[id]) s.done[id] = 1; }); }
    s.notes = o.notes || {};
    undoStack = [];
    save();
    return true;
  }

  return {
    load: load, save: save, hash: hash, doneIds: doneIds, isDone: isDone,
    setDone: setDone, setNote: setNote, notes: function () { return s.notes; },
    noteOf: function (id) { return s.notes[id]; },
    canUndo: canUndo, undo: undo, markSynced: markSynced, isDirty: isDirty,
    snapshot: snapshot, restore: restore
  };
})();
