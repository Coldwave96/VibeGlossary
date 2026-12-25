#!/usr/bin/env node
/**
 * VibeGlossary · Node 工具链统一运行时加载器
 * 单一脚本顺序事实来源：由 validate.js / smoke.js / export-agent.js / lookup.js 共用，
 * 避免新增自定义扩展文件时 4 处手写加载列表失步。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'assets', 'js', 'data');

function getUpstreamTermFiles() {
  return fs.readdirSync(DATA_DIR)
    .filter(f => /^terms\..+\.js$/.test(f))
    .sort()
    .map(f => 'assets/js/data/' + f);
}

/**
 * 返回与 index.html 严格一致的数据 / 图鉴 / 扩展脚本清单。
 * opts:
 *   includeDemos:   是否包含演示/图解/动画实现脚本（默认 true）
 *   includeSite:    是否包含 site.js（默认 true）
 *   includeAppCore: 是否包含 util.js / data.js / search.js（默认 false）
 */
function getScriptList(opts) {
  opts = opts || {};
  const includeDemos = opts.includeDemos !== false;
  const includeSite = opts.includeSite !== false;
  const includeAppCore = !!opts.includeAppCore;

  const list = ['assets/js/data/categories.js'].concat(getUpstreamTermFiles());

  list.push('assets/js/data/visual-elements.js');
  if (includeDemos) list.push('assets/js/visual-demos.js');

  list.push('assets/js/data/ui-styles.js');
  if (includeDemos) list.push('assets/js/ui-style-demos.js');

  list.push('assets/js/data/ui-libs.js');

  if (includeDemos) {
    list.push('assets/js/visuals.js');
    list.push('assets/js/anims.js');
  }

  // 零冲突自定义扩展区（严格在全部上游脚本之后加载）
  list.push(
    'assets/js/custom/registry.js',
    'assets/js/data/custom.terms.js',
    'assets/js/data/custom.overrides.js',
    'assets/js/custom/visual-elements.js',
    'assets/js/custom/ui-styles.js',
    'assets/js/custom/ui-libs.js',
    'assets/js/custom/visuals.js',
    'assets/js/custom/anims.js'
  );

  if (includeSite) list.push('assets/js/site.js');
  if (includeAppCore) {
    list.push('assets/js/util.js', 'assets/js/data.js', 'assets/js/search.js');
  }

  return list;
}

function createWindow(extra) {
  return Object.assign({
    STD_TERMS: [],
    STD_CATEGORIES: null,
    STD_SITE: null,
    STD_VISUAL_GROUPS: [],
    STD_VISUAL_DEMOS: {},
    STD_UI_STYLES: [],
    STD_STYLE_DEMOS: {},
    STD_UI_LIBS: [],
    STD_UI_LIB_FACETS: null,
    STD_VISUALS: {},
    STD_ANIMS: {}
  }, extra || {});
}

function loadScript(W, relPath, globals) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return false;
  const code = fs.readFileSync(abs, 'utf8');
  const g = globals || {};
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'localStorage', 'navigator', code)(
    W,
    g.document || {},
    g.localStorage || {},
    g.navigator || {}
  );
  return true;
}

function loadRuntime(opts) {
  opts = opts || {};
  const W = createWindow(opts.extraWindow);
  const scripts = getScriptList(opts);
  scripts.forEach(rel => loadScript(W, rel, opts.globals));

  if (!opts.includeAppCore && opts.applyOverrides !== false &&
      typeof W.STD_APPLY_OVERRIDES === 'function' && W.STD_TERM_OVERRIDES) {
    W.STD_APPLY_OVERRIDES(W.STD_TERMS, W.STD_TERM_OVERRIDES);
  }
  return W;
}

module.exports = {
  ROOT,
  DATA_DIR,
  getUpstreamTermFiles,
  getScriptList,
  createWindow,
  loadScript,
  loadRuntime
};
