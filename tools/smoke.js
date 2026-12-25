#!/usr/bin/env node
/**
 * standard-term · 运行时冒烟测试
 * 用法：node tools/smoke.js
 * 在 Node 中模拟浏览器环境加载 全部数据 → 聚合层 → 搜索引擎 → 应用启动链路。
 * 职责边界：字段完整性与 Schema 校验由 tools/validate.js 负责，
 * 本脚本聚焦运行时行为、视图渲染、交互状态、扩展挂载以及品牌/署名守护。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const runtime = require('./runtime');
const ROOT = runtime.ROOT;

function makeEl(id) {
  return {
    id, _html: '',
    get innerHTML() { return this._html; },
    set innerHTML(v) { this._html = String(v); },
    textContent: '',
    value: '',
    dataset: {},
    style: {},
    classList: {
      _s: new Set(),
      add(c) { this._s.add(c); },
      remove(c) { this._s.delete(c); },
      toggle(c, f) { if (f === undefined) f = !this._s.has(c); f ? this._s.add(c) : this._s.delete(c); return f; },
      contains(c) { return this._s.has(c); }
    },
    attributes: {},
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return this.attributes[k] != null ? this.attributes[k] : null; },
    addEventListener() {}, removeEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    closest() { return null; },
    appendChild() {}, remove() {},
    focus() {}, select() {}, blur() {}, scrollIntoView() {}
  };
}

const els = {};
const documentStub = {
  readyState: 'complete',
  documentElement: { setAttribute() {}, getAttribute() { return null; } },
  body: makeEl('body'),
  getElementById(id) { return els[id] || (els[id] = makeEl(id)); },
  createElement() { return makeEl('dyn'); },
  addEventListener() {},
  removeEventListener() {}
};

const W = runtime.createWindow({
  location: { hash: '' },
  scrollTo() {},
  addEventListener() {},
  removeEventListener() {},
  matchMedia() { return { matches: false }; },
  navigator: {},
  localStorage: {
    _m: {},
    getItem(k) { return this._m[k] != null ? this._m[k] : null; },
    setItem(k, v) { this._m[k] = String(v); },
    removeItem(k) { delete this._m[k]; }
  },
  document: documentStub
});

const LOAD_FAILS = [];
function load(rel) {
  const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  try {
    // eslint-disable-next-line no-new-func
    new Function('window', 'document', 'localStorage', 'navigator', code)(W, documentStub, W.localStorage, W.navigator);
  } catch (e) {
    LOAD_FAILS.push(rel + ' → ' + e.message);
  }
}

runtime.getScriptList({ includeDemos: true, includeSite: true, includeAppCore: false })
  .concat(['assets/js/util.js', 'assets/js/store.js', 'assets/js/data.js',
           'assets/js/search.js', 'assets/js/components.js', 'assets/js/views.js', 'assets/js/router.js'])
  .forEach(load);

let failures = 0;
function assert(cond, msg) {
  if (cond) { console.log('  ok - ' + msg); }
  else { failures++; console.log('  FAIL - ' + msg); }
}

console.log('\nstandard-term 冒烟测试');
console.log('='.repeat(46));

/* ---------- 1. 脚本加载与核心数据索引 ---------- */
assert(LOAD_FAILS.length === 0, '全部脚本加载无异常' + (LOAD_FAILS.length ? '（失败: ' + LOAD_FAILS.join('; ') + '）' : ''));

const D = W.STD_DATA;
assert(W.STD_CATEGORIES && W.STD_CATEGORIES.length === 10, '10 个分类已注册');
assert(D && D.terms.length >= 520, '词条总数 >= 520（实际 ' + (D ? D.terms.length : 0) + '）');

if (D) {
  const stats = D.stats();
  assert(stats.svg > 0 && W.STD_VISUALS && Object.keys(W.STD_VISUALS).length >= stats.svg,
    'SVG 图解统计与注册一致（' + stats.svg + ' 处引用）');
  assert(stats.anim > 0 && W.STD_ANIMS && Object.keys(W.STD_ANIMS).length >= stats.anim,
    '动画统计与注册一致（' + stats.anim + ' 处引用）');

  const daily = D.dailyTerm();
  assert(daily && D.termMap.has(daily.id), '每日一词返回有效词条');

  const blSample = D.terms.find(t => (t.related || []).length < 6 && D.backlinksOf(t).length > 0);
  assert(!!blSample && D.relatedOf(blSample).length > (blSample.related || []).length &&
         D.relatedOf(blSample).every(r => D.termMap.has(r.id)),
         'relatedOf 可解析并用反向关联自动补全');

  const backendList = D.termsOf('backend');
  const firstNb = D.neighborsOf(backendList[0]);
  const lastNb = D.neighborsOf(backendList[backendList.length - 1]);
  assert(firstNb.prev === null && firstNb.next === backendList[1] &&
         lastNb.next === null && lastNb.prev === backendList[backendList.length - 2],
         'neighborsOf 首尾边界与相邻索引准确');

  assert(['vibe-coding', 'context-engineering', 'agent-harness', 'focus-trap', 'xss', 'rbac', 'monorepo']
    .every(id => D.termMap.has(id)), '原创扩展代表词条已注册');
  assert(['llm', 'mcp', 'component'].every(id => D.termMap.get(id).talk.good.length >= 2),
    'custom.overrides.js 已为高频词条补厚 talk.good');
}

/* ---------- 2. 搜索引擎与高亮 ---------- */
console.log('  --- 搜索引擎 ---');
assert(W.STD_SEARCH.search('闭包').some(r => r.term.id === 'closure'), '中文搜索「闭包」命中 closure');
assert(W.STD_SEARCH.search('idempotency').length >= 1, '英文搜索 idempotency 命中');
assert(W.STD_SEARCH.search('http-cache-headers').some(r => r.term.id === 'http-cache-headers'), 'ID 检索 http-cache-headers 命中');
assert(W.STD_SEARCH.search('焦点陷阱').some(r => r.term.id === 'focus-trap') &&
       W.STD_SEARCH.search('XSS').some(r => r.term.id === 'xss'), '扩展词条中英文检索命中');
assert(W.STD_SEARCH.search('不存在的词xyzzy').length === 0, '无结果查询安全返回空');
assert(W.STD_SEARCH.highlight('闭包是作用域的产物', '闭包').includes('<mark>'), '高亮标记正常输出');

const sa = W.STD_SEARCH.searchAll('毛玻璃');
assert(sa.visuals.length >= 1 && sa.styles.length >= 1 && sa.counts.total >= 2, 'searchAll「毛玻璃」跨模块命中');
const saStyleOnly = W.STD_SEARCH.searchAll('毛玻璃', { terms: 0, visuals: 0, styles: 5, libs: 0 });
assert(saStyleOnly.styles.length >= 1 && saStyleOnly.counts.terms === 0 && saStyleOnly.counts.visuals === 0,
  'searchAll limit=0 跳过对应维度扫描');

/* ---------- 3. 三大图鉴渲染、筛选与检索 ---------- */
console.log('  --- 三大图鉴 ---');
try {
  // 前端元素图鉴
  const VG = W.STD_VISUAL_GROUPS || [];
  const basicsGroup = VG.find(g => g.id === 'basics');
  assert(VG.length >= 10 && VG.reduce((n, g) => n + g.items.length, 0) >= 74, '前端元素图鉴已加载完整数据');
  assert(W.STD_VIEWS.visuals().html.includes('前端可视化标准术语'), '前端元素总览页可渲染');
  const grp = W.STD_VIEWS.visualGroup('basics');
  assert(grp && (grp.html.match(/class="vs-item"/g) || []).length === basicsGroup.items.length,
    '元素分组页渲染全量 ' + basicsGroup.items.length + ' 项');
  assert(W.STD_VIEWS.visualGroup('nope') === null, '未知元素分组安全返回 null');
  assert(W.STD_SEARCH.searchVisuals('走马灯')[0].item.id === 'carousel' &&
         W.STD_SEARCH.searchVisuals('Toggle').some(r => r.item.id === 'switch'),
         '元素图鉴中英文别名检索准确');
  assert(W.STD_VIEWS.term('button').html.includes('#/visuals/basics/button'), '词条详情含前端元素图鉴反链');

  // UI 风格图鉴
  const ST = W.STD_UI_STYLES || [];
  const sIdx = W.STD_VIEWS.styles();
  assert(ST.length >= 18 && (sIdx.html.match(/class="sty-card"/g) || []).length === ST.length,
    'UI 风格列表页渲染全部 ' + ST.length + ' 张卡片');
  assert((sIdx.html.match(/data-cmp-id="/g) || []).length === ST.length, '风格列表含全部并排对比按钮');
  const glass = W.STD_VIEWS.style('glassmorphism');
  assert(glass && glass.html.includes('stl-kit') && glass.html.includes('backdrop-filter') &&
         glass.html.includes('data-copy') && glass.html.includes('act-copy-ai') &&
         glass.html.includes('#/visuals/effects/glassmorphism') && glass.html.includes('#/t/glassmorphism') &&
         glass.html.includes('#/styles/liquid-glass'),
         '风格详情页小样、复制按钮与三向互链完整');
  assert(W.STD_VIEWS.style('nope') === null, '未知风格安全返回 null');
  assert(W.STD_SEARCH.searchStyles('毛玻璃')[0].style.id === 'glassmorphism' &&
         W.STD_SEARCH.searchStyles('Bento').some(r => r.style.id === 'bento-grid'),
         'UI 风格中英文搜索命中');

  // UI 库图鉴
  const LB = W.STD_UI_LIBS || [];
  const FILTER = W.STD_UI_LIB_FILTER;
  const headlessRes = FILTER({ eco: ['headless'] });
  const expectedHeadless = LB.filter(l => l.cats.eco.includes('headless')).length;
  assert(headlessRes.length > 0 && headlessRes.length === expectedHeadless &&
         headlessRes.some(l => l.id === 'radix-ui'),
         '库筛选生态=无头与数据完全一致（' + headlessRes.length + ' 个）');
  const dataFreeRes = FILTER({ scene: ['data'], pricing: ['free'] });
  assert(dataFreeRes.length > 0 &&
         dataFreeRes.every(l => l.cats.scene.includes('data') && l.pricing === 'free') &&
         dataFreeRes.some(l => l.id === 'ant-design'),
         '库组合筛选（数据密集 × 免费）AND 语义准确');
  assert(FILTER({ tags: ['大厂出品'] }).every(l => l.tags.includes('大厂出品')), '库标签筛选准确');
  assert(FILTER({}).length === LB.length, '空筛选条件返回全量 ' + LB.length + ' 个库');

  const lIdx = W.STD_VIEWS.libs();
  assert(LB.length >= 19 && (lIdx.html.match(/class="lib-card"/g) || []).length === LB.length,
    'UI 库列表页渲染全部 ' + LB.length + ' 张卡片');
  assert((lIdx.html.match(/data-cmp-id="/g) || []).length === LB.length && lIdx.html.includes('lib-view'),
    '库列表页含并排对比按钮与筛选容器');
  const wireframeCount = LB.filter(l => l.skin === 'wireframe').length;
  assert(wireframeCount >= 5 && (lIdx.html.match(/stl--wireframe/g) || []).length === wireframeCount &&
         lIdx.html.includes('--lib-accent') && lIdx.html.includes('stl-kit--lib'),
         '库小样差异化（线框皮肤 + 品牌色令牌）正常');
  const shadcn = W.STD_VIEWS.lib('shadcn-ui');
  assert(shadcn && shadcn.html.includes('stl-kit') && shadcn.html.includes('#/styles/minimalism') &&
         shadcn.html.includes('act-copy-ai') && shadcn.html.includes('target="_blank"') && shadcn.html.includes('rel="noopener"'),
         '库详情页小样、风格互链、复制按钮与官网外链完整');
  assert(W.STD_VIEWS.lib('radix-ui').html.includes('线框示意'), '无头库详情含线框说明文案');
  assert(W.STD_VIEWS.lib('nope') === null, '未知库安全返回 null');
  assert(W.STD_SEARCH.searchLibs('腾讯')[0].lib.id === 'tdesign' &&
         W.STD_SEARCH.searchLibs('NextUI').some(r => r.lib.id === 'heroui'),
         'UI 库中文与曾用名检索准确');

  /* 第一波素材扩充回归断言 */
  const totalVisualItems = VG.reduce((n, g) => n + g.items.length, 0);
  assert(totalVisualItems >= 90, '前端元素总数 >= 90（实际 ' + totalVisualItems + '）');
  assert(VG.find(g => g.id === 'vg-ai-ui').items.length === 8, 'vg-ai-ui AI 交互分组含 8 个元素');
  assert(W.STD_VIEWS.visualGroup('vg-ai-ui').html.includes('vd-vg-diff') &&
         W.STD_VIEWS.visualGroup('vg-ai-ui').html.includes('vd-vg-approve'),
         '新增 AI 交互标本可渲染');
  assert(W.STD_SEARCH.searchVisuals('分段控制器').some(r => r.item.id === 'vg-segmented-control') &&
         W.STD_SEARCH.searchVisuals('右键上下文菜单').some(r => r.item.id === 'vg-context-menu'),
         '追加到上游分组的 vg- 元素可搜索命中');

  assert(ST.length >= 26, 'UI 风格总数 >= 26（实际 ' + ST.length + '）');
  assert(W.STD_VIEWS.style('vg-aurora-mesh').html.includes('stl--vg-aurora-mesh') &&
         W.STD_VIEWS.style('vg-blueprint-tech').html.includes('stl--vg-blueprint-tech') &&
         W.STD_VIEWS.style('vg-cyberpunk-hud').html.includes('stl--vg-cyberpunk-hud'),
         '新增 UI 风格详情与皮肤可渲染');
  assert(W.STD_SEARCH.searchStyles('极光').some(r => r.style.id === 'vg-aurora-mesh'), '搜索「极光」命中 vg-aurora-mesh');

  assert(LB.length >= 28, 'UI 组件库总数 >= 28（实际 ' + LB.length + '）');
  assert(FILTER({ eco: ['svelte'] }).some(l => l.id === 'vg-bits-ui'), '新生态筛选桶 svelte 命中 Bits UI');
  assert(FILTER({ eco: ['mobile'] }).some(l => l.id === 'vg-vant'), '新生态筛选桶 mobile 命中 Vant');
  assert(FILTER({ scene: ['marketing'] }).some(l => l.id === 'vg-magic-ui') &&
         FILTER({ scene: ['marketing'] }).some(l => l.id === 'vg-aceternity-ui'),
         '新场景筛选桶 marketing 命中 Magic UI 与 Aceternity UI');
} catch (e) {
  failures++;
  console.log('  FAIL - 三大图鉴检查异常: ' + e.message);
}

/* ---------- 4. 站点品牌与署名守护（合规硬断言，勿删） ---------- */
console.log('  --- 站点品牌与署名 ---');
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
assert(indexHtml.includes('VibeGlossary'), 'index.html 已替换为本站品牌名');
assert(!/ewri\.site|bilibili\.com|jianshu\.com/.test(indexHtml), 'index.html 不含上游作者的个人站点外链');
assert(!/assets\/js\/(stats|feedback)\.js/.test(indexHtml), 'index.html 未引入已移除的统计 / 反馈脚本');
assert(indexHtml.includes('Shrbuz (2026)') && indexHtml.includes('CC BY-SA 4.0'), 'index.html 保留上游署名与 CC BY-SA 4.0 许可声明');
assert(indexHtml.includes('theme-vibe.css') && indexHtml.includes('vibe-ext.css') &&
       indexHtml.includes('custom-gallery.css') && indexHtml.includes('custom/registry.js') &&
       indexHtml.includes('custom.terms.js') && indexHtml.includes('custom.overrides.js') &&
       indexHtml.includes('og:title'),
       'index.html 已引入品牌主题、扩展样式、注册表、扩展数据与 OG 元标签');
assert(W.STD_SITE && W.STD_SITE.name, 'site.js 品牌配置已加载');
assert(W.STD_VIEWS.home().title === W.STD_SITE.name, '首页标题取自 site.js');
const aboutHtml = W.STD_VIEWS.about().html;
assert(aboutHtml.includes('CC BY-SA 4.0') && aboutHtml.includes('galleries.json') &&
       aboutHtml.includes(W.STD_PATHS.length + ' 条'),
       '关于页含 CC BY-SA 4.0 许可、galleries.json 与路线说明');

/* ---------- 5. 路由解析、启动链路与状态持久化 ---------- */
console.log('  --- 路由、启动链路与本地存储 ---');
try {
  // 路由解析与异常 URL 容错
  W.location.hash = '#/visuals/basics/button';
  const rVis = W.STD_ROUTER.parseHash();
  assert(rVis.name === 'visualGroup' && rVis.group === 'basics' && rVis.item === 'button', '图鉴三级路由解析正确');
  W.location.hash = '#/styles/glassmorphism';
  assert(W.STD_ROUTER.parseHash().name === 'styleDetail', '风格详情路由解析正确');
  W.location.hash = '#/libs/shadcn-ui';
  assert(W.STD_ROUTER.parseHash().name === 'libDetail', '库详情路由解析正确');
  W.location.hash = '#/s/%E0%A4%A';
  assert(W.STD_ROUTER.parseHash().name === 'search', '非法百分号编码 hash 不抛异常');
  W.location.hash = '';

  // 真实执行 main.js boot
  load('assets/js/main.js');

  const sb = els.sidebar ? els.sidebar._html : '';
  assert(sb.includes('我的收藏') && sb.includes('前端元素图鉴') &&
         sb.includes('UI 风格图鉴') && sb.includes('UI 库图鉴') &&
         sb.includes('分类导航') && sb.includes('编程基础'),
         '侧栏导航各入口与分类渲染完整');

  // 主要视图直链渲染 + 挂载
  W.location.hash = '#/c/frontend';
  W.STD_ROUTER.refresh();
  assert((els.view._html || '').includes('cat-filter-panel'), '分类页渲染多维组合筛选条');

  W.location.hash = '#/t/closure';
  W.STD_ROUTER.refresh();
  assert((els.view._html || '').includes('act-copy-ai'), '词条详情页含「复制给 AI」按钮');

  W.location.hash = '#/visuals/basics/invalid"id';
  W.STD_ROUTER.refresh();
  assert((els.view._html || '').includes('vs-item'), '图鉴直链遇到非法元素 ID 安全降级不报错');

  W.location.hash = '#/s/' + encodeURIComponent('毛玻璃');
  W.STD_ROUTER.refresh();
  assert((els.view._html || '').includes('vs-match') && (els.view._html || '').includes('UI 风格图鉴'),
    '搜索结果页同时展示元素与风格命中分区');

  // router cleanup 生命周期校验
  let cleaned = 0;
  const origHome = W.STD_VIEWS.home;
  W.STD_VIEWS.home = function () {
    return { title: 't', html: '<p>x</p>', mount: function () { return function () { cleaned++; }; } };
  };
  W.location.hash = '';
  W.STD_ROUTER.refresh();
  W.STD_VIEWS.home = origHome;
  W.location.hash = '#/about';
  W.STD_ROUTER.refresh();
  assert(cleaned === 1, 'router 切换视图时调用上一视图 cleanup');

  // 首页恢复
  W.location.hash = '';
  W.STD_ROUTER.refresh();
  assert((els.view._html || '').includes('分类浏览') && (els.view._html || '').includes('图鉴速查'),
    '首页视图恢复正常');

  // 三类收藏、内存缓存一致性与 JSON 导入导出
  W.STD_STORE.toggleFav('closure');
  W.STD_STORE.toggleFavStyle('glassmorphism');
  W.STD_STORE.toggleFavLib('shadcn-ui');
  W.STD_STORE.toggleLearned('closure');
  assert(W.STD_STORE.totalFavCount() === 3 && W.STD_STORE.isFav('closure') &&
         W.STD_STORE.isLearned('closure') && W.STD_STORE.learnedCount() === 1,
         '三类收藏与学习进度写入及缓存读取一致');

  W.location.hash = '#/favs';
  W.STD_ROUTER.refresh();
  const favHtml = els.view._html || '';
  assert(favHtml.includes('favCopyPrompt') && favHtml.includes('storeExportBtn') &&
         favHtml.includes('storeImportInput') && favHtml.includes('收藏的词条') &&
         favHtml.includes('收藏的 UI 风格') && favHtml.includes('收藏的 UI 组件库'),
         '收藏页渲染三类分区、Prompt 组装台与备份控件');

  const exported = W.STD_STORE.exportData();
  assert(exported && exported.schema === 'vibeglossary-backup' && Array.isArray(exported.favs), 'store.exportData 结构合法');
  assert(W.STD_STORE.importData({ bad: 1 }).ok === false, 'store.importData 拒绝非法备份');
  const merged = W.STD_STORE.importData({
    schema: 'vibeglossary-backup',
    learned: { 'vibe-coding': Date.now() },
    favs: ['vibe-coding'],
    favStyles: ['bento-grid'],
    favLibs: ['ant-design']
  }, 'merge');
  assert(merged.ok && W.STD_STORE.isLearned('closure') && W.STD_STORE.isLearned('vibe-coding') &&
         W.STD_STORE.isFav('closure') && W.STD_STORE.isFav('vibe-coding') &&
         W.STD_STORE.isFavStyle('bento-grid') && W.STD_STORE.isFavLib('ant-design'),
         'store.importData merge 模式合并保留旧数据');
  const replaced = W.STD_STORE.importData({
    schema: 'vibeglossary-backup',
    learned: { 'vibe-coding': Date.now() },
    favs: ['vibe-coding'],
    favStyles: [],
    favLibs: []
  }, 'replace');
  assert(replaced.ok && !W.STD_STORE.isLearned('closure') && W.STD_STORE.isLearned('vibe-coding') &&
         W.STD_STORE.totalFavCount() === 1,
         'store.importData replace 模式完整替换并同步缓存');

  /* ---------- 6. vg- 命名空间自定义扩展运行时断言 ---------- */
  console.log('  --- vg- 命名空间扩展断言 ---');
  assert(W.STD_VISUAL_GROUPS.some(g => g.id === 'vg-ai-ui') &&
         W.STD_VIEWS.visualGroup('vg-ai-ui').html.includes('vd-vg-prompt') &&
         W.STD_SEARCH.searchVisuals('提示词输入栏').some(r => r.item.id === 'vg-prompt-bar'),
         '自定义元素分组 vg-ai-ui / vg-prompt-bar 渲染与检索正常');
  assert(W.STD_VIEWS.style('vg-linear-dark').html.includes('stl--vg-linear-dark') &&
         W.STD_SEARCH.searchStyles('Linear').some(r => r.style.id === 'vg-linear-dark'),
         '自定义风格 vg-linear-dark 小样渲染与检索正常');
  assert(W.STD_VIEWS.lib('vg-ant-design-x').html.includes('Ant Design X') &&
         W.STD_UI_LIB_FACETS.tags.some(t => t.id === 'AI 原生'),
         '自定义组件库 vg-ant-design-x 详情与自动聚合标签正常');
  assert(W.STD_VIEWS.term('agent-harness').html.includes('宿主外壳与原始模型的职责分层') &&
         W.STD_VIEWS.term('tool-use-loop').html.includes('data-anim="vg-tool-use-loop"'),
         '覆写层挂载的自定义 SVG 图解与概念动画渲染正常');

  /* 第二波 SVG 图解与概念动画回归断言 */
  const statsAll = W.STD_DATA.stats();
  assert(Object.keys(W.STD_VISUALS).length >= 38 && statsAll.svg >= 38,
         'SVG 图解总数与词条挂载均 >= 38（实际 ' + statsAll.svg + '）');
  assert(Object.keys(W.STD_ANIMS).length >= 29 && statsAll.anim >= 29,
         '概念动画总数与词条挂载均 >= 29（实际 ' + statsAll.anim + '）');
  assert(['mcp', 'context-rot', 'oauth2', 'xss', 'hydration']
    .every(id => W.STD_VIEWS.term(id).html.includes('<svg')),
    '第二波抽检 SVG 词条详情页正常输出内联 SVG');
  assert([
    ['debounce-throttle', 'vg-debounce-throttle'],
    ['optimistic-ui', 'vg-optimistic-ui'],
    ['virtual-list', 'vg-virtual-list'],
    ['focus-trap', 'vg-focus-trap'],
    ['rebase', 'vg-git-rebase'],
    ['context-compaction', 'vg-context-compaction']
  ].every(([tid, aid]) => W.STD_VIEWS.term(tid).html.includes('data-anim="' + aid + '"')),
    '第二波抽检动画词条详情页正确挂载 data-anim');
} catch (e) {
  failures++;
  console.log('  FAIL - 启动链路异常: ' + e.message);
}

console.log('');
if (failures || LOAD_FAILS.length) {
  console.log('结果：' + (failures + LOAD_FAILS.length) + ' 项失败');
  process.exit(1);
} else {
  console.log('结果：全部通过 ✓');
}
