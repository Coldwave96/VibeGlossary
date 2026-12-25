#!/usr/bin/env node
/**
 * standard-term · 数据完整性校验
 * 用法：node tools/validate.js
 * 退出码：0 通过 / 1 存在问题
 * 在无构建环境中直接运行 Node 即可（无需安装依赖）。
 */
'use strict';

const runtime = require('./runtime');

const problems = [];
const warns = [];
function err(msg) { problems.push(msg); }
function warn(msg) { warns.push(msg); }

/* ---------- 加载数据（统一走 tools/runtime.js，与 index.html 顺序一致） ---------- */

const W = runtime.loadRuntime({ includeDemos: true, includeSite: false });
const extMeta = W.STD_EXT && W.STD_EXT.meta ? W.STD_EXT.meta : null;
const upstreamCount = extMeta ? extMeta.upstream.terms : W.STD_TERMS.length;
const customCount = extMeta ? extMeta.custom.terms.length : 0;

const cats = Array.isArray(W.STD_CATEGORIES) ? W.STD_CATEGORIES : [];
if (!cats.length) {
  err('categories.js 缺失、语法错误或 STD_CATEGORIES 为空');
}

/* ---------- 通用校验助手 ---------- */

const RE_MD_BOLD = /\*\*/;
const RE_EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function checkForbiddenText(label, values) {
  const textBlob = JSON.stringify(values || '');
  if (textBlob.includes('`')) err(label + ' 文本中含反引号，违反内容规范');
  if (RE_MD_BOLD.test(textBlob)) warn(label + ' 文本疑似含 Markdown 粗体符号 **');
  if (RE_EMOJI.test(textBlob)) warn(label + ' 文本疑似含 emoji');
}

function checkVisualSpec(label, v) {
  if (!['svg', 'anim', 'img'].includes(v.kind)) {
    err(label + ' visual.kind 非法: ' + v.kind);
  } else if (v.kind === 'svg') {
    if (!v.id || !W.STD_VISUALS || !W.STD_VISUALS[v.id]) {
      err(label + ' SVG 图解未注册: ' + v.id + '（需加入 assets/js/visuals.js 或 custom/visuals.js）');
    }
  } else if (v.kind === 'anim') {
    if (!v.id || !W.STD_ANIMS || !W.STD_ANIMS[v.id]) {
      err(label + ' 动画未注册: ' + v.id + '（需加入 assets/js/anims.js 或 custom/anims.js）');
    }
  } else if (v.kind === 'img') {
    if (!v.pending && !v.src) err(label + ' img 图示需要 src 或声明 pending:true');
  }
}

/* ---------- 分类检查 ---------- */

const catIds = new Set();
cats.forEach(c => {
  ['id', 'name', 'en', 'desc', 'icon', 'color'].forEach(k => {
    if (!c[k]) err('分类缺少字段 ' + k + ': ' + JSON.stringify(c.id || c));
  });
  if (catIds.has(c.id)) err('分类 ID 重复: ' + c.id);
  catIds.add(c.id);
});

/* ---------- 词条检查 ---------- */

const terms = W.STD_TERMS || [];
const ids = new Set();
const VALID_LEVEL = new Set(['core', 'common', 'advanced']);
const CAT_COUNT = {};

if (!terms.length) err('没有任何词条被加载');

terms.forEach((t, i) => {
  const label = '[' + (t && t.id ? t.id : '#' + i) + ']';

  if (!t.id) err(label + ' 缺少 id');
  else if (ids.has(t.id)) err(label + ' ID 重复');
  ids.add(t.id);

  ['en', 'zh'].forEach(k => { if (!t[k]) err(label + ' 缺少 ' + k); });
  if (!t.summary) err(label + ' 缺少 summary');
  else if (t.summary.length > 45) warn(label + ' summary 偏长（' + t.summary.length + ' 字），建议 ≤40');

  if (!catIds.has(t.cat)) err(label + ' 分类不存在或未定义: ' + t.cat);
  CAT_COUNT[t.cat] = (CAT_COUNT[t.cat] || 0) + 1;

  if (!VALID_LEVEL.has(t.level)) err(label + ' level 非法: ' + t.level + '（应为 core/common/advanced）');

  if (!Array.isArray(t.tags) || t.tags.length < 1) err(label + ' tags 至少 1 个');
  else if (t.tags.length > 4) warn(label + ' tags 超过 4 个');

  if (!Array.isArray(t.plain) || t.plain.length < 2) err(label + ' plain 应为至少 2 段的数组');
  else {
    const len = t.plain.join('').length;
    if (len < 120) warn(label + ' plain 内容偏短（' + len + ' 字），建议 200~350');
    if (len > 600) warn(label + ' plain 内容偏长（' + len + ' 字），建议 200~350');
  }

  if (!t.analogy) err(label + ' 缺少 analogy（生活类比）');

  if (!t.talk || !Array.isArray(t.talk.good) || !t.talk.good.length) err(label + ' talk.good 至少 1 条');
  if (!t.talk || !Array.isArray(t.talk.bad) || !t.talk.bad.length ||
      t.talk.bad.some(b => !b || typeof b.say !== 'string' || !b.say.trim() || typeof b.why !== 'string' || !b.why.trim())) {
    err(label + ' talk.bad 至少 1 条且每条须含非空 say/why');
  }

  if (!Array.isArray(t.misconceptions) || t.misconceptions.length < 1) err(label + ' misconceptions 至少 1 条');

  if (!Array.isArray(t.related) || t.related.length === 0) {
    warn(label + ' 未设置 related 相关词条');
  }

  if ('visual' in t && t.visual) {
    checkVisualSpec(label, t.visual);
  }

  // 禁用模式检查：反引号 / Markdown 粗体 / emoji 粗查
  checkForbiddenText(label, [t.summary, t.plain, t.analogy, t.talk, t.misconceptions]);
});

// related 二次复查（所有文件加载完毕后）
terms.forEach(t => {
  (t.related || []).forEach(r => {
    if (!ids.has(r)) err('[' + t.id + '] related 指向不存在的词条: ' + r);
  });
  if ((t.related || []).includes(t.id)) err('[' + t.id + '] related 包含自身');
});

/* ---------- 扩展命名空间与防冲突检查 ---------- */
if (extMeta) {
  extMeta.missingPrefix.forEach(item => err('[ext:prefix] 自定义扩展未以 vg- 开头: ' + item));
  extMeta.duplicates.forEach(item => err('[ext:dup] 自定义扩展 ID 重复或冲突: ' + item));
  extMeta.termConflicts.forEach(tid => warn('[ext:term-overlap] 自定义词条与上游同 ID（已保留自定义版）: ' + tid));
  extMeta.semanticOverlaps.forEach(msg => warn('[ext:semantic-overlap] ' + msg + '（vg- 已隔离不报错，可按需去重）'));
}

/* ---------- 覆写补丁检查 ---------- */
const overrides = W.STD_TERM_OVERRIDES || {};
Object.keys(overrides).forEach(tid => {
  const ovLabel = '[override:' + tid + ']';
  if (!ids.has(tid)) err(ovLabel + ' 覆写目标词条不存在');
  const ov = overrides[tid] || {};
  checkForbiddenText(ovLabel, [ov.summary || '', ov.appendAliases || [], ov.appendGood || []]);
  if (ov.visual) checkVisualSpec(ovLabel, ov.visual);
});

/* ---------- 前端元素图鉴检查 ---------- */
const visualGroups = Array.isArray(W.STD_VISUAL_GROUPS) ? W.STD_VISUAL_GROUPS : [];
const visualDemos = W.STD_VISUAL_DEMOS || {};
const visualKeySet = new Set();
const visualItemIds = new Set();
let visualItemCount = 0;
visualGroups.forEach(g => {
  if (!g.id || !g.name || !g.en || !Array.isArray(g.items) || !g.items.length) {
    err('[visual-group:' + (g && g.id || '?') + '] 缺少字段或 items 为空');
    return;
  }
  (g.items || []).forEach(it => {
    visualItemCount++;
    const key = g.id + '/' + it.id;
    if (!it.id || !it.name || !it.en || !it.desc || !it.demo) {
      err('[visual:' + key + '] 缺少必填字段 (id/name/en/desc/demo)');
    }
    if (it.demo && typeof visualDemos[it.demo] !== 'function') {
      err('[visual:' + key + '] demo 未注册: ' + it.demo);
    }
    if (visualItemIds.has(it.id)) err('[visual:' + key + '] 元素 ID 重复: ' + it.id);
    visualItemIds.add(it.id);
    visualKeySet.add(key);
    if (it.term && !ids.has(it.term)) {
      err('[visual:' + key + '] 关联词条不存在: ' + it.term);
    }
  });
});

/* ---------- UI 风格图鉴检查 ---------- */
const uiStyles = Array.isArray(W.STD_UI_STYLES) ? W.STD_UI_STYLES : [];
const styleDemos = W.STD_STYLE_DEMOS || {};
const styleIds = new Set();
uiStyles.forEach(s => {
  if (!s.id || !s.name || !s.en || !s.era || !s.cssHint || !s.summary || !Array.isArray(s.features)) {
    err('[style:' + (s && s.id || '?') + '] 缺少必填字段');
  }
  if (!s.demo || typeof styleDemos[s.demo] !== 'function') {
    err('[style:' + (s && s.id || '?') + '] 小样 demo 未注册: ' + (s && s.demo));
  }
  if (styleIds.has(s.id)) err('[style:' + s.id + '] ID 重复');
  styleIds.add(s.id);
  if (!s.aiTalk || !Array.isArray(s.aiTalk.good) || s.aiTalk.good.length < 2 ||
      !Array.isArray(s.aiTalk.bad) || s.aiTalk.bad.length < 1) {
    err('[style:' + s.id + '] aiTalk 需满足 good>=2 且 bad>=1');
  }
});
uiStyles.forEach(s => {
  (s.related || []).forEach(r => {
    if (r.startsWith('term:')) {
      if (!ids.has(r.slice(5))) err('[style:' + s.id + '] related term 不存在: ' + r);
    } else if (r.startsWith('visual:')) {
      if (!visualKeySet.has(r.slice(7))) err('[style:' + s.id + '] related visual 不存在: ' + r);
    } else if (!styleIds.has(r) && !ids.has(r)) {
      err('[style:' + s.id + '] related 引用不存在: ' + r);
    }
  });
});

/* ---------- UI 库图鉴检查 ---------- */
const uiLibs = Array.isArray(W.STD_UI_LIBS) ? W.STD_UI_LIBS : [];
const libIds = new Set();
const facets = W.STD_UI_LIB_FACETS || {};
const ecoIds = new Set((facets.eco || []).map(f => f.id));
const sceneIds = new Set((facets.scene || []).map(f => f.id));
uiLibs.forEach(l => {
  if (!l.id || !l.name || !l.site || !l.summary || !l.scenario || !l.designLanguage ||
      !Array.isArray(l.ecosystems) || !l.ecosystems.length || !Array.isArray(l.tags) || !l.tags.length) {
    err('[lib:' + (l && l.id || '?') + '] 缺少必填字段');
  }
  if (libIds.has(l.id)) err('[lib:' + l.id + '] ID 重复');
  libIds.add(l.id);
  if (l.site && !/^https:\/\//.test(l.site)) err('[lib:' + l.id + '] site 必须以 https:// 开头: ' + l.site);
  if (!styleIds.has(l.styleRef)) err('[lib:' + l.id + '] styleRef 不存在: ' + l.styleRef);
  if (!['free', 'freemium'].includes(l.pricing)) err('[lib:' + l.id + '] pricing 非法: ' + l.pricing);
  if (!l.cats || !Array.isArray(l.cats.eco) || l.cats.eco.some(x => !ecoIds.has(x)) ||
      !Array.isArray(l.cats.scene) || l.cats.scene.some(x => !sceneIds.has(x))) {
    err('[lib:' + l.id + '] cats 筛选桶非法');
  }
  if (!l.aiTalk || !Array.isArray(l.aiTalk.good) || l.aiTalk.good.length < 2 ||
      !Array.isArray(l.aiTalk.bad) || l.aiTalk.bad.length < 1) {
    err('[lib:' + l.id + '] aiTalk 需满足 good>=2 且 bad>=1');
  }
});

/* ---------- 学习路线检查（加载 views.js 提取 STD_PATHS） ---------- */
const VW = Object.assign({}, W, {
  STD_UTIL: { esc: s => String(s), ICONS: {}, LEVELS: {} },
  STD_COMPONENTS: {},
  STD_STORE: {},
  STD_SITE: { name: 'VibeGlossary', short: 'VibeGlossary' }
});
runtime.loadScript(VW, 'assets/js/views.js');
const paths = Array.isArray(VW.STD_PATHS) ? VW.STD_PATHS : [];
paths.forEach(p => {
  if (!p.id || !p.name || !Array.isArray(p.steps) || !p.steps.length) {
    err('[path:' + (p && p.id || '?') + '] 学习路线缺少字段');
    return;
  }
  p.steps.forEach(sid => {
    if (!ids.has(sid)) err('[path:' + p.id + '] step 指向不存在的词条: ' + sid);
  });
});

/* ---------- 输出 ---------- */

const svgCount = Object.keys(W.STD_VISUALS || {}).length;
const animCount = Object.keys(W.STD_ANIMS || {}).length;
console.log('');
console.log('standard-term 数据校验');
console.log('='.repeat(46));
console.log('分类数: ' + cats.length + '   词条总数: ' + terms.length + '（上游 ' + upstreamCount + ' + 扩展 ' + customCount + '）');
console.log('图鉴: ' + visualGroups.length + ' 组 / ' + visualItemCount + ' 元素 · ' +
  uiStyles.length + ' 风格 · ' + uiLibs.length + ' 组件库 · ' + svgCount + ' SVG · ' + animCount + ' 动画 · ' + paths.length + ' 路线');
if (extMeta) {
  console.log('扩展(vg-): ' + extMeta.custom.visualGroups.length + ' 组 / ' + extMeta.custom.visualItems.length +
    ' 元素 · ' + extMeta.custom.uiStyles.length + ' 风格 · ' + extMeta.custom.uiLibs.length +
    ' 组件库 · ' + extMeta.custom.visuals.length + ' SVG · ' + extMeta.custom.anims.length + ' 动画');
}
cats.forEach(c => {
  console.log('  ' + String(CAT_COUNT[c.id] || 0).padStart(3) + '  ' + c.name + ' (' + c.id + ')');
});

if (warns.length) {
  console.log('\n警告 ' + warns.length + ' 条：');
  warns.forEach(w => console.log('  ~ ' + w));
}

if (problems.length) {
  console.log('\n错误 ' + problems.length + ' 条：');
  problems.forEach(p => console.log('  x ' + p));
  console.log('\n结果：未通过');
  process.exit(1);
} else {
  console.log('\n结果：全部通过 ✓');
  process.exit(0);
}
