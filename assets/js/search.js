/* ============================================================
   search.js · 轻量评分搜索 + 高亮
   匹配范围：中文 / English / 别名 / 标签 / 一句话定义 / 讲解正文 / 示例句
   规则：多关键词取 AND（每个词都需命中至少一个字段），按累计分排序。
   挂载：window.STD_SEARCH
   ============================================================ */
(function (W) {
  'use strict';

  var DATA = null;
  function d() {
    if (!DATA) DATA = W.STD_DATA;
    return DATA;
  }

  function tokenize(q) {
    return String(q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  }

  function lowStr(v) {
    return v == null || v === '' ? '' : String(v).toLowerCase();
  }

  function joinLow(arr) {
    return arr && arr.length ? arr.join('\n').toLowerCase() : '';
  }

  /** 通用多字段 AND 评分器：对预构建的小写字段表打分，前缀命中加权 1.5x */
  function scoreFields(fields, tokens, bonus) {
    var total = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var best = 0;
      for (var j = 0; j < fields.length; j++) {
        var hay = fields[j][0];
        if (!hay) continue;
        var idx = hay.indexOf(tok);
        if (idx === -1) continue;
        var w = fields[j][1];
        var sc = idx === 0 ? w * 1.5 : w;
        if (sc > best) best = sc;
      }
      if (best === 0) return 0; // AND 语义
      total += best;
    }
    return total + (bonus || 0);
  }

  function runIndexedSearch(tokens, index, wrapHit) {
    if (!tokens.length || !index.length) return [];
    var out = [];
    for (var i = 0; i < index.length; i++) {
      var entry = index[i];
      var s = scoreFields(entry.fields, tokens, entry.bonus);
      if (s > 0) out.push(wrapHit(entry, s));
    }
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }

  var LEVEL_BONUS = { core: 6, common: 3, advanced: 0 };

  /* ---------- 惰性预建小写索引（消除每次按键的重复拼接与 toLowerCase） ---------- */

  var termIdxCache = { src: null, len: -1, entries: [] };
  function getTermIndex() {
    var terms = d().terms;
    if (termIdxCache.src === terms && termIdxCache.len === terms.length) return termIdxCache.entries;
    var entries = terms.map(function (t) {
      var badSay = ((t.talk && t.talk.bad) || []).map(function (b) { return b.say; });
      return {
        term: t,
        bonus: LEVEL_BONUS[t.level] || 0,
        fields: [
          [lowStr(t.zh), 100],
          [lowStr(t.en), 90],
          [lowStr(t.id), 85],
          [joinLow(t.aliases), 75],
          [joinLow(t.tags), 60],
          [lowStr(t.summary), 45],
          [joinLow(t.talk && t.talk.good), 18],
          [joinLow(badSay), 14],
          [joinLow(t.plain), 10]
        ]
      };
    });
    termIdxCache = { src: terms, len: terms.length, entries: entries };
    return entries;
  }

  var visualIdxCache = { src: null, count: -1, entries: [] };
  function getVisualIndex() {
    var groups = W.STD_VISUAL_GROUPS;
    if (!groups) return [];
    var count = 0;
    for (var i = 0; i < groups.length; i++) count += (groups[i].items || []).length;
    if (visualIdxCache.src === groups && visualIdxCache.count === count) return visualIdxCache.entries;
    var entries = [];
    groups.forEach(function (g) {
      (g.items || []).forEach(function (it) {
        entries.push({
          item: it,
          group: g,
          bonus: 0,
          fields: [
            [lowStr(it.name), 100],
            [lowStr(it.en), 90],
            [joinLow(it.aliases), 80],
            [lowStr(it.desc), 40]
          ]
        });
      });
    });
    visualIdxCache = { src: groups, count: count, entries: entries };
    return entries;
  }

  var styleIdxCache = { src: null, len: -1, entries: [] };
  function getStyleIndex() {
    var styles = W.STD_UI_STYLES;
    if (!styles) return [];
    if (styleIdxCache.src === styles && styleIdxCache.len === styles.length) return styleIdxCache.entries;
    var entries = styles.map(function (s) {
      return {
        style: s,
        bonus: 0,
        fields: [
          [lowStr(s.name), 100],
          [lowStr(s.en), 90],
          [joinLow(s.aliases), 80],
          [joinLow(s.represents), 55],
          [joinLow(s.features), 45],
          [lowStr(s.summary), 40]
        ]
      };
    });
    styleIdxCache = { src: styles, len: styles.length, entries: entries };
    return entries;
  }

  var libIdxCache = { src: null, len: -1, entries: [] };
  function getLibIndex() {
    var libs = W.STD_UI_LIBS;
    if (!libs) return [];
    if (libIdxCache.src === libs && libIdxCache.len === libs.length) return libIdxCache.entries;
    var entries = libs.map(function (l) {
      return {
        lib: l,
        bonus: 0,
        fields: [
          [lowStr(l.name), 100],
          [joinLow(l.aliases), 85],
          [joinLow(l.tags), 70],
          [joinLow(l.ecosystems), 55],
          [lowStr(l.scenario), 45],
          [lowStr(l.designLanguage), 40],
          [lowStr(l.summary), 40]
        ]
      };
    });
    libIdxCache = { src: libs, len: libs.length, entries: entries };
    return entries;
  }

  /** @returns {Array<{term:object, score:number}>} 相关度降序 */
  function search(query) {
    return runIndexedSearch(tokenize(query), getTermIndex(), function (e, s) {
      return { term: e.term, score: s };
    });
  }

  /** 图鉴元素检索：标准名 / 英文 / 别名 / 描述，与词条搜索同样 AND 语义、按累计分排序 */
  function searchVisuals(query) {
    return runIndexedSearch(tokenize(query), getVisualIndex(), function (e, s) {
      return { item: e.item, group: e.group, score: s };
    });
  }

  /** UI 风格图鉴检索：标准名 / 英文 / 别名 / 代表产品 / 特征 / 一句话简介 */
  function searchStyles(query) {
    return runIndexedSearch(tokenize(query), getStyleIndex(), function (e, s) {
      return { style: e.style, score: s };
    });
  }

  /** UI 库图鉴检索：库名 / 别名 / 标签 / 生态 / 场景 / 设计语言 */
  function searchLibs(query) {
    return runIndexedSearch(tokenize(query), getLibIndex(), function (e, s) {
      return { lib: e.lib, score: s };
    });
  }

  /** 将 text 中命中的片段包上 <mark>（安全转义后输出） */
  function highlight(text, query) {
    var esc = W.STD_UTIL.esc;
    var raw = String(text == null ? '' : text);
    if (!query) return esc(raw);
    var tokens = Array.isArray(query) ? query : tokenize(query);
    if (!tokens.length) return esc(raw);

    var low = raw.toLowerCase();
    var ranges = [];
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var from = 0, idx;
      while ((idx = low.indexOf(tok, from)) !== -1) {
        ranges.push([idx, idx + tok.length]);
        from = idx + tok.length;
      }
    }
    if (!ranges.length) return esc(raw);

    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    for (var j = 0; j < ranges.length; j++) {
      var r = ranges[j];
      var last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
      else merged.push([r[0], r[1]]);
    }

    var out = '', pos = 0;
    for (var k = 0; k < merged.length; k++) {
      var mr = merged[k];
      out += esc(raw.slice(pos, mr[0])) + '<mark>' + esc(raw.slice(mr[0], mr[1])) + '</mark>';
      pos = mr[1];
    }
    out += esc(raw.slice(pos));
    return out;
  }

  /** 无结果时的推荐：核心词条优先随机取样（局部 Fisher-Yates 洗牌） */
  function suggestions(n) {
    var terms = d().terms;
    var core = terms.filter(function (t) { return t.level === 'core'; });
    var pool = (core.length ? core : terms).slice();
    var count = Math.min(n || 6, pool.length);
    for (var i = 0; i < count; i++) {
      var j = i + Math.floor(Math.random() * (pool.length - i));
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return pool.slice(0, count);
  }

  /** 聚合检索：词条 + 前端元素 + UI 风格 + UI 库（某维度 limit<=0 时跳过该维度扫描） */
  function searchAll(query, limits) {
    var lim = {
      terms: (limits && limits.terms != null) ? limits.terms : 6,
      visuals: (limits && limits.visuals != null) ? limits.visuals : 3,
      styles: (limits && limits.styles != null) ? limits.styles : 3,
      libs: (limits && limits.libs != null) ? limits.libs : 3
    };
    var tokens = tokenize(query);
    var allTerms = lim.terms > 0 ? runIndexedSearch(tokens, getTermIndex(), function (e, s) { return { term: e.term, score: s }; }) : [];
    var allVisuals = lim.visuals > 0 ? runIndexedSearch(tokens, getVisualIndex(), function (e, s) { return { item: e.item, group: e.group, score: s }; }) : [];
    var allStyles = lim.styles > 0 ? runIndexedSearch(tokens, getStyleIndex(), function (e, s) { return { style: e.style, score: s }; }) : [];
    var allLibs = lim.libs > 0 ? runIndexedSearch(tokens, getLibIndex(), function (e, s) { return { lib: e.lib, score: s }; }) : [];
    return {
      terms: allTerms.slice(0, lim.terms),
      visuals: allVisuals.slice(0, lim.visuals),
      styles: allStyles.slice(0, lim.styles),
      libs: allLibs.slice(0, lim.libs),
      counts: {
        terms: allTerms.length,
        visuals: allVisuals.length,
        styles: allStyles.length,
        libs: allLibs.length,
        total: allTerms.length + allVisuals.length + allStyles.length + allLibs.length
      }
    };
  }

  W.STD_SEARCH = { search: search, searchVisuals: searchVisuals, searchStyles: searchStyles, searchLibs: searchLibs, searchAll: searchAll, highlight: highlight, suggestions: suggestions, tokenize: tokenize };
})(window);
