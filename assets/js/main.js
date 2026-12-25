/* ============================================================
   main.js · 应用入口：主题 / 侧栏 / 搜索下拉 / 移动端抽屉 / 启动路由
   ============================================================ */
(function (W) {
  'use strict';

  var esc = W.STD_UTIL.esc, debounce = W.STD_UTIL.debounce;

  /* ---------------- 主题 ---------------- */

  function applyTheme(theme, persist) {
    var root = document.documentElement;
    var dark = theme === 'dark';
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    var btn = document.getElementById('themeBtn');
    if (btn) btn.setAttribute('aria-pressed', String(dark));
    if (persist) W.STD_STORE.setTheme(dark ? 'dark' : 'light');
  }

  function initTheme() {
    var saved = W.STD_STORE.getTheme();
    if (saved) { applyTheme(saved, false); return; }
    var preferDark = W.matchMedia && W.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(preferDark ? 'dark' : 'light', false);
  }

  function initThemeBtn() {
    var btn = document.getElementById('themeBtn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var dark = document.documentElement.getAttribute('data-theme') !== 'dark';
      applyTheme(dark ? 'dark' : 'light', true);
    });
  }

  /* ---------------- 侧栏 ---------------- */

  var currentActiveKey = null;

  function renderSidebar(activeKey) {
    currentActiveKey = activeKey;
    var D = W.STD_DATA;
    var sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    var counts = D.catCounts();
    var totalLearned = W.STD_STORE.learnedCount();
    var favCount = W.STD_STORE.totalFavCount();
    var CI = W.STD_UTIL.CAT_ICONS || {};
    var fallbackIcon = W.STD_UTIL.ICONS.book || '';

    var html =
      '<p class="side-label">个人</p><nav class="side-list">' +
        '<a class="side-link' + (activeKey === 'favs' ? ' active' : '') + '" href="#/favs" title="查看已收藏词条">' +
          W.STD_UTIL.ICONS.star + '<span>我的收藏</span>' +
          (favCount ? '<span class="side-count">' + favCount + '</span>' : '') +
        '</a>' +
      '</nav>' +
      '<p class="side-label" style="margin-top:var(--s5)">图鉴</p><nav class="side-list">' +
        '<a class="side-link' + (activeKey === 'visuals' ? ' active' : '') + '" href="#/visuals" title="常见界面元素的呈现效果速查">' +
          W.STD_UTIL.ICONS.eye + '<span>前端元素图鉴</span>' +
        '</a>' +
        '<a class="side-link' + (activeKey === 'styles' ? ' active' : '') + '" href="#/styles" title="主流 UI 视觉风格与 AI 沟通句式">' +
          W.STD_UTIL.ICONS.palette + '<span>UI 风格图鉴</span>' +
        '</a>' +
        '<a class="side-link' + (activeKey === 'libs' ? ' active' : '') + '" href="#/libs" title="主流 UI 组件库选型与 AI 技术栈声明">' +
          W.STD_UTIL.ICONS.package + '<span>UI 库图鉴</span>' +
        '</a>' +
      '</nav>' +
      '<p class="side-label" style="margin-top:var(--s5)">分类导航</p><nav class="side-list">';

    D.cats.forEach(function (cat) {
      html +=
        '<a class="side-link' + (activeKey === 'c:' + cat.id ? ' active' : '') +
        '" href="#/c/' + encodeURIComponent(cat.id) + '" style="--dot:' + esc(cat.color) + '">' +
          '<span class="side-ico">' + (CI[cat.icon] || fallbackIcon) + '</span>' + esc(cat.name) +
          '<span class="side-count">' + (counts[cat.id] || 0) + '</span>' +
        '</a>';
    });
    html += '</nav>';

    html +=
      '<div class="side-progress">' +
        '<span>学习进度 ' + totalLearned + ' / ' + D.terms.length + '</span>' +
        '<div class="side-progress-bar"><div class="side-progress-fill" style="width:' +
          (D.terms.length ? Math.round(totalLearned / D.terms.length * 100) : 0) + '%"></div></div>' +
      '</div>';

    sidebar.innerHTML = html;
  }

  /* ---------------- 移动端抽屉 ---------------- */

  function initDrawer() {
    var sidebar = document.getElementById('sidebar');
    var btn = document.getElementById('menuBtn');
    var scrim = document.getElementById('scrim');
    if (!sidebar || !btn || !scrim) return;

    function close() {
      sidebar.classList.remove('open');
      scrim.classList.remove('show');
      btn.setAttribute('aria-expanded', 'false');
    }
    btn.addEventListener('click', function () {
      var open = sidebar.classList.toggle('open');
      scrim.classList.toggle('show', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    scrim.addEventListener('click', close);
    sidebar.addEventListener('click', function (e) {
      if (e.target.closest('a')) close();
    });
  }

  /* ---------------- 搜索下拉 ---------------- */

  var searchInputEl = null;
  var searchPopEl = null;

  function renderPop(res, query) {
    var pop = searchPopEl || document.getElementById('searchPop');
    if (!pop) return;
    if (!query) { closePop(); return; }

    var counts = res && res.counts ? res.counts : { total: 0 };
    if (!counts.total) {
      pop.innerHTML =
        '<div class="search-empty">没有直接匹配，按 <kbd>Enter</kbd> 进入全文搜索页</div>';
    } else {
      var parts = [];
      var first = true;
      function cls() {
        var c = first ? ' active' : '';
        first = false;
        return c;
      }

      if (res.terms && res.terms.length) {
        parts.push('<p class="search-group-label">词条</p>');
        res.terms.forEach(function (r) {
          var t = r.term, cat = W.STD_DATA.getCategory(t.cat);
          parts.push(
            '<div class="search-item' + cls() + '" role="option" data-href="#/t/' + esc(encodeURIComponent(t.id)) + '">' +
              '<span class="t-zh">' + W.STD_SEARCH.highlight(t.zh, query) + '</span>' +
              '<span class="t-en">' + W.STD_SEARCH.highlight(t.en, query) + '</span>' +
              '<span class="t-sum">' + esc(cat ? cat.name : '') + '</span>' +
            '</div>'
          );
        });
      }

      if (res.visuals && res.visuals.length) {
        parts.push('<p class="search-group-label">前端元素图鉴</p>');
        res.visuals.forEach(function (r) {
          var href = '#/visuals/' + encodeURIComponent(r.group.id) + '/' + encodeURIComponent(r.item.id);
          parts.push(
            '<div class="search-item' + cls() + '" role="option" data-href="' + esc(href) + '">' +
              '<span class="t-zh">' + W.STD_SEARCH.highlight(r.item.name, query) + '</span>' +
              '<span class="t-en">' + W.STD_SEARCH.highlight(r.item.en, query) + '</span>' +
              '<span class="t-sum">' + esc(r.group.name) + '</span>' +
            '</div>'
          );
        });
      }

      if (res.styles && res.styles.length) {
        parts.push('<p class="search-group-label">UI 风格图鉴</p>');
        res.styles.forEach(function (r) {
          var href = '#/styles/' + encodeURIComponent(r.style.id);
          parts.push(
            '<div class="search-item' + cls() + '" role="option" data-href="' + esc(href) + '">' +
              '<span class="t-zh">' + W.STD_SEARCH.highlight(r.style.name, query) + '</span>' +
              '<span class="t-en">' + W.STD_SEARCH.highlight(r.style.en, query) + '</span>' +
              '<span class="t-sum">风格</span>' +
            '</div>'
          );
        });
      }

      if (res.libs && res.libs.length) {
        parts.push('<p class="search-group-label">UI 库图鉴</p>');
        res.libs.forEach(function (r) {
          var href = '#/libs/' + encodeURIComponent(r.lib.id);
          parts.push(
            '<div class="search-item' + cls() + '" role="option" data-href="' + esc(href) + '">' +
              '<span class="t-zh">' + W.STD_SEARCH.highlight(r.lib.name, query) + '</span>' +
              '<span class="t-en">' + W.STD_SEARCH.highlight((r.lib.ecosystems || []).join(' / '), query) + '</span>' +
              '<span class="t-sum">' + esc(r.lib.scenario || '组件库') + '</span>' +
            '</div>'
          );
        });
      }

      parts.push(
        '<div class="search-item search-item-all" role="option" data-href="#/s/' + esc(encodeURIComponent(query)) + '">' +
          '查看全部 ' + counts.total + ' 条搜索结果 →' +
        '</div>'
      );

      pop.innerHTML = parts.join('');
    }
    pop.classList.add('open');
    var input = searchInputEl || document.getElementById('searchInput');
    if (input) input.setAttribute('aria-expanded', 'true');
  }

  function closePop() {
    var pop = searchPopEl || document.getElementById('searchPop');
    if (pop) pop.classList.remove('open');
    var input = searchInputEl || document.getElementById('searchInput');
    if (input) input.setAttribute('aria-expanded', 'false');
  }

  function moveActive(dir) {
    var pop = searchPopEl || document.getElementById('searchPop');
    if (!pop || !pop.classList.contains('open')) return -1;
    var items = Array.prototype.slice.call(pop.querySelectorAll('.search-item'));
    if (!items.length) return -1;
    var idx = items.findIndex(function (el) { return el.classList.contains('active'); });
    items[idx >= 0 ? idx : 0].classList.remove('active');
    idx = (idx + dir + items.length) % items.length;
    items[idx].classList.add('active');
    items[idx].scrollIntoView({ block: 'nearest' });
    return idx;
  }

  function initSearch() {
    var input = document.getElementById('searchInput');
    var pop = document.getElementById('searchPop');
    searchInputEl = input;
    searchPopEl = pop;
    if (!input) return;

    var onType = debounce(function () {
      var q = input.value.trim();
      if (!q) { closePop(); return; }
      renderPop(W.STD_SEARCH.searchAll(q), q);
    }, 120);

    input.addEventListener('input', onType);

    input.addEventListener('keydown', function (e) {
      var open = pop && pop.classList.contains('open');

      if (e.key === 'ArrowDown') { e.preventDefault(); moveActive(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveActive(-1); }
      else if (e.key === 'Enter') {
        var q = input.value.trim();
        if (!q) return;
        var active = open && pop.querySelector('.search-item.active');
        var href = active && active.getAttribute('data-href');
        if (href) {
          W.location.hash = href;
        } else {
          W.location.hash = '#/s/' + encodeURIComponent(q);
        }
        input.blur();
        closePop();
      } else if (e.key === 'Escape') {
        input.value = '';
        input.blur();
        closePop();
      }
    });

    /* 点击选择结果 */
    if (pop) {
      pop.addEventListener('mousedown', function (e) {
        var item = e.target.closest('.search-item');
        if (!item) return;
        e.preventDefault(); // 避免 input blur 先触发
        var href = item.getAttribute('data-href');
        if (href) W.location.hash = href;
        input.value = '';
        closePop();
      });
    }

    /* 点击外部关闭 */
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.header-search')) closePop();
    });

    /* 全局 “/” 与 Ctrl+K / Cmd+K 聚焦搜索 */
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && String(e.key || '').toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
        input.select();
        return;
      }
      var tag = (e.target.tagName || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') {
        e.preventDefault();
        input.focus();
        input.select();
      }
    });
  }

  /* ---------------- 启动 ---------------- */

  function boot() {
    initTheme();
    initThemeBtn();
    initDrawer();
    initSearch();

    var loc = W.location || {};
    var isLocal = loc.protocol === 'file:' || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
    if (isLocal && W.STD_DATA && W.STD_DATA.validate) {
      var problems = W.STD_DATA.validate();
      if (problems.length) {
        console.warn('[standard-term] 数据完整性问题 ' + problems.length + ' 条：');
        problems.slice(0, 20).forEach(function (p) { console.warn(' -', p); });
      }
    }

    var container = document.getElementById('view');

    W.STD_ROUTER.init(container, function (route) {
      var activeKey = null;
      if (route.name === 'category') activeKey = 'c:' + route.id;
      else if (route.name === 'term') {
        var t = W.STD_DATA.termMap.get(route.id);
        if (t) activeKey = 'c:' + t.cat;
      } else if (route.name === 'favs') {
        activeKey = 'favs';
      } else if (route.name === 'visualIndex' || route.name === 'visualGroup') {
        activeKey = 'visuals';
      } else if (route.name === 'styleIndex' || route.name === 'styleDetail') {
        activeKey = 'styles';
      } else if (route.name === 'libIndex' || route.name === 'libDetail') {
        activeKey = 'libs';
      }
      renderSidebar(activeKey);
    });
  }

  W.STD_APP = {
    refreshSidebar: function () { renderSidebar(currentActiveKey); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
