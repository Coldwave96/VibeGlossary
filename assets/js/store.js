/* ============================================================
   store.js · 本地状态（localStorage 安全封装）
   学习标记 / 收藏 / 最近浏览 / 主题
   挂载：window.STD_STORE
   ============================================================ */
(function (W) {
  'use strict';

  var PREFIX = 'std-term:';
  var MAX_RECENT = 8;

  function read(key, fallback) {
    try {
      var v = localStorage.getItem(PREFIX + key);
      return v == null ? fallback : JSON.parse(v);
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* 隐私模式等场景静默降级 */ }
  }

  /* ---------- 主题 ---------- */
  function getTheme() { return read('theme', null); }
  function setTheme(t) { write('theme', t); }

  /* ---------- 已学标记 { id: timestamp } ---------- */
  function getLearned() { return read('learned', {}); }
  function isLearned(id) { return !!getLearned()[id]; }
  function toggleLearned(id) {
    var m = getLearned();
    if (m[id]) { delete m[id]; write('learned', m); return false; }
    m[id] = Date.now();
    write('learned', m);
    return true;
  }
  function learnedCount() { return Object.keys(getLearned()).length; }

  /* ---------- 收藏 [id]（词条 / 风格 / 组件库） ---------- */
  function toggleListItem(key, id) {
    var arr = read(key, []);
    var i = arr.indexOf(id);
    if (i === -1) { arr.unshift(id); write(key, arr); return true; }
    arr.splice(i, 1);
    write(key, arr);
    return false;
  }

  function getFavs() { return read('favs', []); }
  function isFav(id) { return getFavs().indexOf(id) !== -1; }
  function toggleFav(id) { return toggleListItem('favs', id); }

  function getFavStyles() { return read('fav-styles', []); }
  function isFavStyle(id) { return getFavStyles().indexOf(id) !== -1; }
  function toggleFavStyle(id) { return toggleListItem('fav-styles', id); }

  function getFavLibs() { return read('fav-libs', []); }
  function isFavLib(id) { return getFavLibs().indexOf(id) !== -1; }
  function toggleFavLib(id) { return toggleListItem('fav-libs', id); }

  function totalFavCount() {
    return getFavs().length + getFavStyles().length + getFavLibs().length;
  }

  /* ---------- 最近浏览 [id]（最新在前，去重限长） ---------- */
  function getRecent() { return read('recent', []); }
  function pushRecent(id) {
    var arr = getRecent().filter(function (x) { return x !== id; });
    arr.unshift(id);
    if (arr.length > MAX_RECENT) arr.length = MAX_RECENT;
    write('recent', arr);
  }

  /* ---------- 备份导出与恢复 ---------- */
  function exportData() {
    return {
      schema: 'vibeglossary-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      learned: getLearned(),
      favs: getFavs(),
      favStyles: getFavStyles(),
      favLibs: getFavLibs()
    };
  }

  function mergeUniqueStrings(base, incoming) {
    var out = [];
    var seen = {};
    (base || []).concat(incoming || []).forEach(function (item) {
      if (typeof item === 'string' && item && !seen[item]) {
        seen[item] = true;
        out.push(item);
      }
    });
    return out;
  }

  function importData(payload, mode) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return { ok: false, error: '备份文件格式无效' };
    }
    var hasKnown = payload.schema === 'vibeglossary-backup' ||
      'learned' in payload || 'favs' in payload || 'favStyles' in payload || 'favLibs' in payload;
    if (!hasKnown) {
      return { ok: false, error: '未识别到有效的学习进度或收藏字段' };
    }
    var replace = mode === 'replace';

    var nextLearned = replace ? {} : Object.assign({}, getLearned());
    if (payload.learned && typeof payload.learned === 'object' && !Array.isArray(payload.learned)) {
      Object.keys(payload.learned).forEach(function (k) {
        var ts = Number(payload.learned[k]);
        if (!ts || isNaN(ts)) return;
        if (!nextLearned[k] || ts > nextLearned[k]) nextLearned[k] = ts;
      });
    }
    write('learned', nextLearned);

    var nextFavs = mergeUniqueStrings(replace ? [] : getFavs(), Array.isArray(payload.favs) ? payload.favs : []);
    write('favs', nextFavs);

    var nextFavStyles = mergeUniqueStrings(replace ? [] : getFavStyles(), Array.isArray(payload.favStyles) ? payload.favStyles : []);
    write('fav-styles', nextFavStyles);

    var nextFavLibs = mergeUniqueStrings(replace ? [] : getFavLibs(), Array.isArray(payload.favLibs) ? payload.favLibs : []);
    write('fav-libs', nextFavLibs);

    return {
      ok: true,
      counts: {
        learned: Object.keys(nextLearned).length,
        favs: nextFavs.length,
        favStyles: nextFavStyles.length,
        favLibs: nextFavLibs.length
      }
    };
  }

  W.STD_STORE = {
    getTheme: getTheme, setTheme: setTheme,
    isLearned: isLearned, toggleLearned: toggleLearned, learnedCount: learnedCount,
    getFavs: getFavs, isFav: isFav, toggleFav: toggleFav,
    getFavStyles: getFavStyles, isFavStyle: isFavStyle, toggleFavStyle: toggleFavStyle,
    getFavLibs: getFavLibs, isFavLib: isFavLib, toggleFavLib: toggleFavLib,
    totalFavCount: totalFavCount,
    getRecent: getRecent, pushRecent: pushRecent,
    exportData: exportData, importData: importData
  };
})(window);
