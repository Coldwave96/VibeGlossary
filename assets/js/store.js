/* ============================================================
   store.js · 本地状态（localStorage 安全封装）
   学习标记 / 收藏 / 最近浏览 / 主题
   挂载：window.STD_STORE
   ============================================================ */
(function (W) {
  'use strict';

  var PREFIX = 'std-term:';
  var MAX_RECENT = 8;
  var LIST_KEYS = { favs: true, 'fav-styles': true, 'fav-libs': true };

  /* 内存缓存：避免首页/分类页渲染时对 localStorage 产生 N+1 同步读取与重复 JSON.parse */
  var cache = {};
  var setCache = {};

  function readRaw(key, fallback) {
    if (Object.prototype.hasOwnProperty.call(cache, key)) return cache[key];
    var val = fallback;
    try {
      var v = localStorage.getItem(PREFIX + key);
      if (v != null) val = JSON.parse(v);
    } catch (e) { val = fallback; }
    cache[key] = val;
    if (LIST_KEYS[key]) {
      setCache[key] = new Set(Array.isArray(val) ? val : []);
    }
    return val;
  }

  function write(key, value) {
    cache[key] = value;
    if (LIST_KEYS[key]) {
      setCache[key] = new Set(Array.isArray(value) ? value : []);
    }
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* 隐私模式等场景静默降级 */ }
  }

  /* 跨标签页同步：其他标签页修改本地存储时失效对应缓存键 */
  if (typeof W.addEventListener === 'function') {
    W.addEventListener('storage', function (e) {
      if (!e || !e.key) {
        cache = {};
        setCache = {};
        return;
      }
      if (e.key.indexOf(PREFIX) === 0) {
        var k = e.key.slice(PREFIX.length);
        delete cache[k];
        delete setCache[k];
      }
    });
  }

  /* ---------- 主题 ---------- */
  function getTheme() { return readRaw('theme', null); }
  function setTheme(t) { write('theme', t); }

  /* ---------- 已学标记 { id: timestamp } ---------- */
  function getLearnedMap() {
    var m = readRaw('learned', {});
    return (m && typeof m === 'object' && !Array.isArray(m)) ? m : {};
  }
  function isLearned(id) { return !!getLearnedMap()[id]; }
  function toggleLearned(id) {
    var m = Object.assign({}, getLearnedMap());
    if (m[id]) { delete m[id]; write('learned', m); return false; }
    m[id] = Date.now();
    write('learned', m);
    return true;
  }
  function learnedCount() { return Object.keys(getLearnedMap()).length; }

  /* ---------- 收藏 [id]（词条 / 风格 / 组件库） ---------- */
  function readList(key) {
    var arr = readRaw(key, []);
    return Array.isArray(arr) ? arr : [];
  }
  function hasListItem(key, id) {
    readList(key);
    return !!(setCache[key] && setCache[key].has(id));
  }
  function toggleListItem(key, id) {
    var arr = readList(key).slice();
    var i = arr.indexOf(id);
    if (i === -1) { arr.unshift(id); write(key, arr); return true; }
    arr.splice(i, 1);
    write(key, arr);
    return false;
  }

  function getFavs() { return readList('favs').slice(); }
  function isFav(id) { return hasListItem('favs', id); }
  function toggleFav(id) { return toggleListItem('favs', id); }

  function getFavStyles() { return readList('fav-styles').slice(); }
  function isFavStyle(id) { return hasListItem('fav-styles', id); }
  function toggleFavStyle(id) { return toggleListItem('fav-styles', id); }

  function getFavLibs() { return readList('fav-libs').slice(); }
  function isFavLib(id) { return hasListItem('fav-libs', id); }
  function toggleFavLib(id) { return toggleListItem('fav-libs', id); }

  function totalFavCount() {
    return readList('favs').length + readList('fav-styles').length + readList('fav-libs').length;
  }

  /* ---------- 最近浏览 [id]（最新在前，去重限长） ---------- */
  function getRecent() { return readList('recent').slice(); }
  function pushRecent(id) {
    var arr = readList('recent').filter(function (x) { return x !== id; });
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
      learned: Object.assign({}, getLearnedMap()),
      favs: getFavs(),
      favStyles: getFavStyles(),
      favLibs: getFavLibs()
    };
  }

  function mergeUniqueStrings(base, incoming) {
    var out = [];
    var seen = new Set();
    (base || []).concat(incoming || []).forEach(function (item) {
      if (typeof item === 'string' && item && !seen.has(item)) {
        seen.add(item);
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

    var nextLearned = replace ? {} : Object.assign({}, getLearnedMap());
    if (payload.learned && typeof payload.learned === 'object' && !Array.isArray(payload.learned)) {
      Object.keys(payload.learned).forEach(function (k) {
        var ts = Number(payload.learned[k]);
        if (!ts || isNaN(ts)) return;
        if (!nextLearned[k] || ts > nextLearned[k]) nextLearned[k] = ts;
      });
    }
    write('learned', nextLearned);

    var nextFavs = mergeUniqueStrings(replace ? [] : readList('favs'), Array.isArray(payload.favs) ? payload.favs : []);
    write('favs', nextFavs);

    var nextFavStyles = mergeUniqueStrings(replace ? [] : readList('fav-styles'), Array.isArray(payload.favStyles) ? payload.favStyles : []);
    write('fav-styles', nextFavStyles);

    var nextFavLibs = mergeUniqueStrings(replace ? [] : readList('fav-libs'), Array.isArray(payload.favLibs) ? payload.favLibs : []);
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
