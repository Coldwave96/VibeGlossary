/* ============================================================
   custom/registry.js · VibeGlossary 零冲突自定义扩展注册引擎
   加载时机：在全部上游数据 / 图鉴 / 演示 / 图解 / 动画脚本之后，
             在 custom/*.js 与 data.js 之前。
   防冲突策略：
     1. 五大视觉与图鉴扩展（元素 / 风格 / 组件库 / SVG / 动画）强制 `vg-` 命名空间前缀；
        去掉前缀后的裸 ID 或中文名若与上游重合，仅记入 semanticOverlaps 作软告警，永不崩站。
     2. 词条扩展（custom.terms.js）保留自然 ID，若与上游重名则柔和保留自定义版并记入 termConflicts。
   挂载：window.STD_EXT
   ============================================================ */
(function (W) {
  'use strict';

  var PREFIX = 'vg-';

  function hasPrefix(id) {
    return typeof id === 'string' && id.indexOf(PREFIX) === 0 && id.length > PREFIX.length;
  }

  function stripPrefix(id) {
    return hasPrefix(id) ? id.slice(PREFIX.length) : String(id || '');
  }

  function normName(s) {
    return String(s || '').trim().toLowerCase();
  }

  /* ---------- 上游基线快照 ---------- */

  var upTermIds = new Set();
  (W.STD_TERMS || []).forEach(function (t) { if (t && t.id) upTermIds.add(t.id); });

  var upVisualGroupIds = new Set();
  var upVisualItemIds = new Set();
  var upVisualNames = new Set();
  (W.STD_VISUAL_GROUPS || []).forEach(function (g) {
    if (!g) return;
    if (g.id) upVisualGroupIds.add(g.id);
    (g.items || []).forEach(function (it) {
      if (!it) return;
      if (it.id) upVisualItemIds.add(it.id);
      if (it.name) upVisualNames.add(normName(it.name));
    });
  });

  var upStyleIds = new Set();
  var upStyleNames = new Set();
  (W.STD_UI_STYLES || []).forEach(function (s) {
    if (!s) return;
    if (s.id) upStyleIds.add(s.id);
    if (s.name) upStyleNames.add(normName(s.name));
  });

  var upLibIds = new Set();
  var upLibNames = new Set();
  (W.STD_UI_LIBS || []).forEach(function (l) {
    if (!l) return;
    if (l.id) upLibIds.add(l.id);
    if (l.name) upLibNames.add(normName(l.name));
  });

  var upSvgIds = new Set(Object.keys(W.STD_VISUALS || {}));
  var upAnimIds = new Set(Object.keys(W.STD_ANIMS || {}));

  var meta = {
    prefix: PREFIX,
    upstream: {
      terms: upTermIds.size,
      visualGroups: upVisualGroupIds.size,
      visualItems: upVisualItemIds.size,
      uiStyles: upStyleIds.size,
      uiLibs: upLibIds.size,
      visuals: upSvgIds.size,
      anims: upAnimIds.size
    },
    custom: {
      terms: [],
      visualGroups: [],
      visualItems: [],
      uiStyles: [],
      uiLibs: [],
      visuals: [],
      anims: []
    },
    termConflicts: [],
    missingPrefix: [],
    duplicates: [],
    semanticOverlaps: []
  };

  function checkPrefixed(kind, id) {
    if (!hasPrefix(id)) {
      meta.missingPrefix.push(kind + ':' + id);
      return false;
    }
    return true;
  }

  function checkSemantic(kind, id, name, upIdSet, upNameSet) {
    var bare = stripPrefix(id);
    if (bare && upIdSet && upIdSet.has(bare)) {
      meta.semanticOverlaps.push(kind + ':' + id + ' 裸 ID 与上游 ' + bare + ' 重合');
    } else if (name && upNameSet && upNameSet.has(normName(name))) {
      meta.semanticOverlaps.push(kind + ':' + id + ' 名称「' + name + '」与上游重合');
    }
  }

  /* ---------- 1. 词条扩展（自然 ID + 柔和去重覆盖） ---------- */

  function registerTerms(list) {
    if (!Array.isArray(list)) return;
    W.STD_TERMS = W.STD_TERMS || [];
    var idxMap = new Map();
    W.STD_TERMS.forEach(function (t, i) {
      if (t && t.id) idxMap.set(t.id, i);
    });
    list.forEach(function (t) {
      if (!t || !t.id) return;
      meta.custom.terms.push(t.id);
      if (idxMap.has(t.id)) {
        W.STD_TERMS[idxMap.get(t.id)] = t;
        meta.termConflicts.push(t.id);
      } else {
        idxMap.set(t.id, W.STD_TERMS.length);
        W.STD_TERMS.push(t);
      }
    });
  }

  /* ---------- 2. 前端元素图鉴 & Demo 扩展 ---------- */

  var allVisualGroupIds = new Set(upVisualGroupIds);
  var allVisualItemIds = new Set(upVisualItemIds);

  function addVisualGroup(groupObj) {
    if (!groupObj || !groupObj.id) return;
    W.STD_VISUAL_GROUPS = W.STD_VISUAL_GROUPS || [];
    checkPrefixed('visual-group', groupObj.id);
    if (allVisualGroupIds.has(groupObj.id)) {
      meta.duplicates.push('visual-group:' + groupObj.id);
      return;
    }
    var rawItems = Array.isArray(groupObj.items) ? groupObj.items : [];
    var items = [];
    rawItems.forEach(function (it) {
      if (!it || !it.id) return;
      checkPrefixed('visual-item', it.id);
      if (allVisualItemIds.has(it.id)) {
        meta.duplicates.push('visual-item:' + it.id);
        return;
      }
      allVisualItemIds.add(it.id);
      checkSemantic('visual-item', it.id, it.name, upVisualItemIds, upVisualNames);
      items.push(it);
      meta.custom.visualItems.push(it.id);
    });
    allVisualGroupIds.add(groupObj.id);
    meta.custom.visualGroups.push(groupObj.id);
    W.STD_VISUAL_GROUPS.push(Object.assign({}, groupObj, { items: items }));
  }

  function appendVisualItems(groupId, items) {
    if (!groupId || !Array.isArray(items)) return;
    W.STD_VISUAL_GROUPS = W.STD_VISUAL_GROUPS || [];
    var target = null;
    for (var i = 0; i < W.STD_VISUAL_GROUPS.length; i++) {
      if (W.STD_VISUAL_GROUPS[i].id === groupId) { target = W.STD_VISUAL_GROUPS[i]; break; }
    }
    if (!target) {
      meta.duplicates.push('visual-group-missing:' + groupId);
      return;
    }
    items.forEach(function (it) {
      if (!it || !it.id) return;
      checkPrefixed('visual-item', it.id);
      if (allVisualItemIds.has(it.id)) {
        meta.duplicates.push('visual-item:' + it.id);
        return;
      }
      allVisualItemIds.add(it.id);
      checkSemantic('visual-item', it.id, it.name, upVisualItemIds, upVisualNames);
      target.items.push(it);
      meta.custom.visualItems.push(it.id);
    });
  }

  function registerVisualDemos(demoMap) {
    if (!demoMap || typeof demoMap !== 'object') return;
    W.STD_VISUAL_DEMOS = W.STD_VISUAL_DEMOS || {};
    Object.keys(demoMap).forEach(function (key) {
      checkPrefixed('visual-demo', key);
      if (Object.prototype.hasOwnProperty.call(W.STD_VISUAL_DEMOS, key)) {
        meta.duplicates.push('visual-demo:' + key);
        return;
      }
      W.STD_VISUAL_DEMOS[key] = demoMap[key];
    });
  }

  /* ---------- 3. UI 风格图鉴 & 小样构建器装饰器 ---------- */

  var customStyleBuilders = {};
  var origStyleDemoKit = typeof W.STD_STYLE_DEMO_KIT === 'function' ? W.STD_STYLE_DEMO_KIT : null;

  function defaultStyleKit(styleId, mini) {
    return '' +
      '<div class="stl-kit stl--' + styleId + (mini ? ' stl-kit--mini' : '') + '">' +
        '<div class="stl-card">' +
          '<h4 class="stl-title">风格小样</h4>' +
          '<p class="stl-text">同一套组件，换一种风格——气质立刻不同。</p>' +
          '<input class="stl-input" type="text" placeholder="输入框 Input" aria-label="风格小样输入框">' +
          '<div class="stl-actions">' +
            '<button type="button" class="stl-btn stl-btn-primary">主按钮</button>' +
            '<button type="button" class="stl-btn stl-btn-ghost">幽灵按钮</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* 装饰 STD_STYLE_DEMO_KIT：优先查自定义 kitBuilder，未命中回退上游实现 */
  W.STD_STYLE_DEMO_KIT = function (styleId, mini) {
    var builder = customStyleBuilders[styleId];
    if (typeof builder === 'function') return builder(!!mini);
    if (origStyleDemoKit) return origStyleDemoKit(styleId, !!mini);
    return defaultStyleKit(styleId, !!mini);
  };

  function registerUiStyles(list) {
    if (!Array.isArray(list)) return;
    W.STD_UI_STYLES = W.STD_UI_STYLES || [];
    W.STD_STYLE_DEMOS = W.STD_STYLE_DEMOS || {};
    var knownIds = new Set(W.STD_UI_STYLES.map(function (s) { return s && s.id; }).filter(Boolean));
    list.forEach(function (raw) {
      if (!raw || !raw.id) return;
      checkPrefixed('style', raw.id);
      if (knownIds.has(raw.id)) {
        meta.duplicates.push('style:' + raw.id);
        return;
      }
      knownIds.add(raw.id);
      checkSemantic('style', raw.id, raw.name, upStyleIds, upStyleNames);

      var entry = Object.assign({}, raw);
      if (typeof entry.kitBuilder === 'function') {
        customStyleBuilders[entry.id] = entry.kitBuilder;
        delete entry.kitBuilder;
      }
      var demoKey = entry.demo || entry.id;
      entry.demo = demoKey;
      if (!Object.prototype.hasOwnProperty.call(W.STD_STYLE_DEMOS, demoKey)) {
        W.STD_STYLE_DEMOS[demoKey] = function () {
          return W.STD_STYLE_DEMO_KIT(entry.id, false);
        };
      }
      W.STD_UI_STYLES.push(entry);
      meta.custom.uiStyles.push(entry.id);
    });
  }

  /* ---------- 4. UI 组件库图鉴 & 自动重算 Facets ---------- */

  function recomputeLibTags() {
    if (!W.STD_UI_LIB_FACETS) return;
    var libs = W.STD_UI_LIBS || [];
    var counts = {}, order = [];
    libs.forEach(function (l) {
      (l.tags || []).forEach(function (t) {
        if (!counts[t]) { counts[t] = 0; order.push(t); }
        counts[t]++;
      });
    });
    W.STD_UI_LIB_FACETS.tags = order.slice()
      .sort(function (a, b) { return counts[b] - counts[a]; })
      .map(function (t) { return { id: t, label: t, count: counts[t] }; });
  }

  function mergeFacetList(target, incoming) {
    if (!Array.isArray(target) || !Array.isArray(incoming)) return;
    var seen = new Set(target.map(function (f) { return f.id; }));
    incoming.forEach(function (f) {
      if (f && f.id && !seen.has(f.id)) {
        seen.add(f.id);
        target.push(f);
      }
    });
  }

  function registerUiLibs(list, extraFacets) {
    if (!Array.isArray(list)) return;
    W.STD_UI_LIBS = W.STD_UI_LIBS || [];
    W.STD_UI_LIB_FACETS = W.STD_UI_LIB_FACETS || { eco: [], scene: [], pricing: [], tags: [] };
    if (extraFacets) {
      mergeFacetList(W.STD_UI_LIB_FACETS.eco, extraFacets.eco);
      mergeFacetList(W.STD_UI_LIB_FACETS.scene, extraFacets.scene);
    }
    var knownIds = new Set(W.STD_UI_LIBS.map(function (l) { return l && l.id; }).filter(Boolean));
    list.forEach(function (l) {
      if (!l || !l.id) return;
      checkPrefixed('lib', l.id);
      if (knownIds.has(l.id)) {
        meta.duplicates.push('lib:' + l.id);
        return;
      }
      knownIds.add(l.id);
      checkSemantic('lib', l.id, l.name, upLibIds, upLibNames);
      W.STD_UI_LIBS.push(l);
      meta.custom.uiLibs.push(l.id);
    });
    recomputeLibTags();
  }

  /* ---------- 5. SVG 图解 & 概念动画扩展 ---------- */

  function registerVisuals(map) {
    if (!map || typeof map !== 'object') return;
    W.STD_VISUALS = W.STD_VISUALS || {};
    Object.keys(map).forEach(function (id) {
      checkPrefixed('svg', id);
      if (Object.prototype.hasOwnProperty.call(W.STD_VISUALS, id)) {
        meta.duplicates.push('svg:' + id);
        return;
      }
      W.STD_VISUALS[id] = map[id];
      meta.custom.visuals.push(id);
    });
  }

  function registerAnims(map) {
    if (!map || typeof map !== 'object') return;
    W.STD_ANIMS = W.STD_ANIMS || {};
    Object.keys(map).forEach(function (id) {
      checkPrefixed('anim', id);
      if (Object.prototype.hasOwnProperty.call(W.STD_ANIMS, id)) {
        meta.duplicates.push('anim:' + id);
        return;
      }
      W.STD_ANIMS[id] = map[id];
      meta.custom.anims.push(id);
    });
  }

  /* ---------- 独立绘图与动画助手（不依赖上游私有闭包） ---------- */

  function ic(d, extra) {
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>';
  }

  var FONT = 'Segoe UI, PingFang SC, Microsoft YaHei, sans-serif';
  var _vgMarkerSeq = 0;

  var svgKit = {
    svgRoot: function (viewBox, inner) {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + viewBox +
        '" font-family="' + FONT + '" role="img">' + inner + '</svg>';
    },
    box: function (x, y, w, h, label, opts) {
      opts = opts || {};
      var fill = opts.fill || 'var(--surface)';
      var stroke = opts.stroke || 'var(--line-strong)';
      var color = opts.color || 'var(--text)';
      var fs = opts.fs || 14;
      var rx = opts.rx != null ? opts.rx : 8;
      var sw = opts.sw != null ? opts.sw : 1.5;
      var dash = opts.dash ? ' stroke-dasharray="' + opts.dash + '"' : '';
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx +
        '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"' + dash + '/>' +
        (label ? '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + fs * 0.36) +
          '" text-anchor="middle" font-size="' + fs + '" font-weight="' + (opts.weight || 400) +
          '" fill="' + color + '">' + label + '</text>' : '');
    },
    arrowLine: function (x1, y1, x2, y2, opts) {
      opts = opts || {};
      var stroke = opts.stroke || 'var(--accent)';
      var mid = 'vg_m_' + (opts.mid || 'a') + '_' + (++_vgMarkerSeq);
      var both = opts.both ? ' marker-start="url(#' + mid + ')"' : '';
      return '<defs><marker id="' + mid + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
        '<path d="M0 0 L10 5 L0 10 z" fill="' + stroke + '"/></marker></defs>' +
        '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
        '" stroke="' + stroke + '" stroke-width="2" marker-end="url(#' + mid + ')"' + both +
        (opts.dash ? ' stroke-dasharray="6 5"' : '') + '/>';
    },
    txt: function (x, y, s, opts) {
      opts = opts || {};
      return '<text x="' + x + '" y="' + y + '" font-size="' + (opts.fs || 13) +
        '" fill="' + (opts.fill || 'var(--muted)') + '"' +
        (opts.anchor ? ' text-anchor="' + opts.anchor + '"' : '') +
        (opts.weight ? ' font-weight="' + opts.weight + '"' : '') + '>' + s + '</text>';
    }
  };

  var animKit = {
    el: function (stage, cls, html, css) {
      var d = document.createElement('div');
      if (cls) d.className = cls;
      if (html != null) d.innerHTML = html;
      if (css) {
        Object.keys(css).forEach(function (k) {
          if (k.indexOf('--') === 0) d.style.setProperty(k, css[k]);
          else d.style[k] = css[k];
        });
      }
      stage.appendChild(d);
      return d;
    },
    line: function (stage, cls, css) {
      return animKit.el(stage, 'a-line ' + (cls || ''), null, css);
    },
    width: function (stage) {
      return stage.clientWidth || 600;
    }
  };

  W.STD_EXT = {
    PREFIX: PREFIX,
    meta: meta,
    hasPrefix: hasPrefix,
    stripPrefix: stripPrefix,
    registerTerms: registerTerms,
    addVisualGroup: addVisualGroup,
    appendVisualItems: appendVisualItems,
    registerVisualDemos: registerVisualDemos,
    registerUiStyles: registerUiStyles,
    registerUiLibs: registerUiLibs,
    registerVisuals: registerVisuals,
    registerAnims: registerAnims,
    recomputeLibTags: recomputeLibTags,
    ic: ic,
    svgKit: svgKit,
    animKit: animKit
  };
})(window);
