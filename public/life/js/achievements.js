/* ============================================================
   achievements.js —— 成就系统：定义 / 判定 / 弹窗成就墙
   ============================================================ */
window.LC = window.LC || {};

LC.ach = (function () {
  'use strict';

  /* id: { ic, name, desc, test(evt, g) }  evt: 'light' | 'note' | 'level' | 'game' | 'nightOwl' | 'import' */
  var DEFS = {
    first:    { ic: '✦',  name: '第一颗星',   desc: '点亮人生中的第一件小事',
                test: function (e) { return e.type === 'light'; } },
    ten:      { ic: '🔟', name: '十连亮',     desc: '同一天点亮 10 件事',
                test: function (e, g) { return e.type === 'light' && g.litToday.n >= 10; } },
    combo8:   { ic: '⚡', name: '连击大师',   desc: '单串连击达到 ×8',
                test: function (e) { return e.type === 'light' && e.combo >= 8; } },
    rainbow:  { ic: '🌈', name: '分区制霸',   desc: '任意分类 100% 完成',
                test: function (e) { return e.type === 'light' && e.catFull; } },
    hundred:  { ic: '💯', name: '百星银河',   desc: '累计点亮 100 件事',
                test: function (e) { return e.type === 'light' && e.total >= 100; } },
    diarist:  { ic: '🗃️', name: '记忆收藏家', desc: '写下 5 条一行小记忆',
                test: function (e, g) { return e.type === 'note' && Object.keys(g.notes).length >= 5; } },
    hunter:   { ic: '🌠', name: '流星猎人',   desc: '完成一局追流星挑战',
                test: function (e) { return e.type === 'game'; } },
    sharp:    { ic: '🎯', name: '眼疾手快',   desc: '追流星单局得分 ≥ 300',
                test: function (e) { return e.type === 'game' && e.score >= 300; } },
    nightowl: { ic: '🦉', name: '深夜拾星',   desc: '在凌晨 5 点前点亮一颗星',
                test: function (e) { return e.type === 'nightOwl'; } },
    galaxy:   { ic: '🌌', name: '整片银河',   desc: '189 件全部点亮（隐藏成就）', hidden: true,
                test: function (e) { return e.type === 'light' && e.total >= LC.items.length; } }
  };

  var noteCountGuard = null;

  /* 统一事件入口 */
  function event(type, data) {
    var g = LC.state.game();
    var e = Object.assign({ type: type }, data || {});
    if (type === 'light') e.total = LC.state.doneIds().length;
    if (type === 'note') e = { type: 'note' };

    var got = [];
    Object.keys(DEFS).forEach(function (id) {
      if (g.ach[id]) return;
      try {
        if (DEFS[id].test(e, { litToday: g.litToday, notes: LC.state.notes() })) {
          if (LC.state.unlockAch(id)) got.push(id);
        }
      } catch (err) {}
    });

    got.forEach(function (id, i) {
      setTimeout(function () {
        LC.fx.confetti(24, ['🏅', '✦', '⭐']);
        LC.toast.show('🏅 成就解锁：' + DEFS[id].ic + '「' + DEFS[id].name + '」', 3800);
        LC.game.beep(988, 0.12, 'triangle');
        setTimeout(function () { LC.game.beep(1319, 0.2, 'triangle'); }, 120);
      }, 400 + i * 900);
    });
    if (got.length) LC.game.updateHUD();
  }

  /* 成就墙弹窗 */
  function openWall() {
    var g = LC.state.game();
    var ids = Object.keys(DEFS);
    var got = ids.filter(function (id) { return g.ach[id]; }).length;

    var html = '<div class="ach-grid">';
    ids.forEach(function (id) {
      var a = DEFS[id];
      var on = !!g.ach[id];
      if (!on && a.hidden) {
        html += '<div class="ach lock"><span class="ach-ic">❓</span><b>隐藏成就</b><p>解锁条件保密 🤫</p></div>';
      } else {
        html += '<div class="ach' + (on ? '' : ' lock') + '"><span class="ach-ic">' + a.ic + '</span>' +
                '<b>' + a.name + '</b><p>' + a.desc + '</p>' +
                (on ? '<time>' + new Date(g.ach[id]).toLocaleDateString() + ' 达成</time>' : '') + '</div>';
      }
    });
    html += '</div>';

    LC.modal.open({
      icon: '🏅',
      title: '成就墙 ' + got + ' / ' + ids.length,
      text: got === ids.length ? '全成就达成……你连游戏都开了通关成就' : '每颗星星都可能藏着一枚勋章',
      extraHTML: html
    });
  }

  /* 记忆保存的钩子（notes.js 调用） */
  function onNoteSaved() { event('note', null); }

  return { event: event, openWall: openWall, onNoteSaved: onNoteSaved, DEFS: DEFS };
})();
