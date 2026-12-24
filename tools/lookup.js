#!/usr/bin/env node
/**
 * VibeGlossary · 零依赖按需检索 CLI（专为 AI Coding Agent 与终端开发者设计）
 *
 * 用法：
 *   node tools/lookup.js <关键词> [--type all|term|visual|style|lib] [--limit 8] [--json]
 *   node tools/lookup.js --id <id> [--type term|visual|style|lib] [--json]
 *   node tools/lookup.js --prompt <id1,id2,...>
 *   node tools/lookup.js --help
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'assets', 'js', 'data');

/* ---------- 加载数据与搜索引擎 ---------- */

function loadRuntime() {
  const W = {
    STD_TERMS: [],
    STD_CATEGORIES: null,
    STD_SITE: null,
    STD_VISUAL_GROUPS: [],
    STD_UI_STYLES: [],
    STD_UI_LIBS: []
  };

  function loadFile(relPath) {
    const abs = path.join(ROOT, relPath);
    if (!fs.existsSync(abs)) return;
    const code = fs.readFileSync(abs, 'utf8');
    // eslint-disable-next-line no-new-func
    new Function('window', 'localStorage', 'document', code)(W, {}, {});
  }

  loadFile('assets/js/site.js');
  loadFile('assets/js/util.js');
  loadFile('assets/js/data/categories.js');
  fs.readdirSync(DATA_DIR)
    .filter(f => /^terms\..+\.js$/.test(f))
    .sort()
    .forEach(f => loadFile('assets/js/data/' + f));
  loadFile('assets/js/data/custom.terms.js');
  loadFile('assets/js/data/custom.overrides.js');
  loadFile('assets/js/data/visual-elements.js');
  loadFile('assets/js/data/ui-styles.js');
  loadFile('assets/js/data/ui-libs.js');
  loadFile('assets/js/data.js');
  loadFile('assets/js/search.js');

  return W;
}

/* ---------- 参数解析 ---------- */

function printHelp() {
  console.log([
    'VibeGlossary 按需检索 CLI（零依赖）',
    '',
    '用法：',
    '  node tools/lookup.js <关键词> [--type all|term|visual|style|lib] [--limit 8] [--json]',
    '  node tools/lookup.js --id <id> [--type term|visual|style|lib] [--json]',
    '  node tools/lookup.js --prompt <id1,id2,...>',
    '  node tools/lookup.js --help',
    '',
    '示例：',
    '  node tools/lookup.js "毛玻璃"',
    '  node tools/lookup.js --id shadcn-ui --json',
    '  node tools/lookup.js --prompt shadcn-ui,glassmorphism,modal'
  ].join('\n'));
}

function parseArgs(argv) {
  const opts = {
    help: false,
    json: false,
    type: 'all',
    limit: 8,
    id: null,
    prompt: null,
    queryParts: []
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--type' && i + 1 < argv.length) opts.type = String(argv[++i]).toLowerCase();
    else if (a === '--limit' && i + 1 < argv.length) opts.limit = Math.max(1, Number(argv[++i]) || 8);
    else if (a === '--id' && i + 1 < argv.length) opts.id = String(argv[++i]).trim();
    else if (a === '--prompt' && i + 1 < argv.length) opts.prompt = String(argv[++i]).trim();
    else opts.queryParts.push(a);
  }
  return opts;
}

/* ---------- 格式化函数 ---------- */

function firstGood(item) {
  if (!item) return '';
  const g = (item.talk && item.talk.good) || (item.aiTalk && item.aiTalk.good) || [];
  return g.length ? g[0] : '';
}

function findById(W, id, preferType) {
  const order = preferType && preferType !== 'all'
    ? [preferType]
    : ['lib', 'style', 'visual', 'term'];

  const visualItems = [];
  (W.STD_VISUAL_GROUPS || []).forEach(g => {
    (g.items || []).forEach(it => visualItems.push({ group: g, item: it }));
  });

  for (const kind of order) {
    if (kind === 'term') {
      const t = W.STD_DATA.termMap.get(id);
      if (t) return { type: 'term', id: t.id, data: t };
    } else if (kind === 'visual') {
      const hit = visualItems.find(x => x.item.id === id);
      if (hit) return { type: 'visual', id: hit.item.id, data: Object.assign({}, hit.item, { group: { id: hit.group.id, name: hit.group.name, en: hit.group.en } }) };
    } else if (kind === 'style') {
      const s = (W.STD_UI_STYLES || []).find(x => x.id === id);
      if (s) return { type: 'style', id: s.id, data: s };
    } else if (kind === 'lib') {
      const l = (W.STD_UI_LIBS || []).find(x => x.id === id);
      if (l) return { type: 'lib', id: l.id, data: l };
    }
  }
  return null;
}

function formatRecordMarkdown(rec) {
  const d = rec.data;
  if (rec.type === 'term') {
    const out = [
      '## [term] ' + d.zh + ' · ' + d.en + ' (`' + d.id + '`)',
      '- 一句话定义：' + (d.summary || ''),
      '- 分类：`' + d.cat + '`｜等级：`' + d.level + '`｜标签：' + (d.tags || []).join(' / ')
    ];
    if ((d.aliases || []).length) out.push('- 别名：' + d.aliases.join(' / '));
    if ((d.plain || []).length) { out.push('', '### 通俗讲解'); d.plain.forEach(p => out.push(p)); }
    if (d.analogy) out.push('', '### 生活类比', d.analogy);
    if (d.talk && (d.talk.good || []).length) {
      out.push('', '### 怎么对 AI 说（推荐）');
      d.talk.good.forEach(g => out.push('- ' + g));
    }
    if (d.talk && (d.talk.bad || []).length) {
      out.push('', '### 含糊说法与问题');
      d.talk.bad.forEach(b => out.push('- 说法：' + b.say + '（问题：' + b.why + '）'));
    }
    if ((d.misconceptions || []).length) {
      out.push('', '### 常见误解');
      d.misconceptions.forEach(m => out.push('- ' + m));
    }
    if ((d.related || []).length) out.push('', '相关词条：' + d.related.join('、'));
    return out.join('\n');
  }

  if (rec.type === 'visual') {
    const out = [
      '## [visual] ' + d.name + ' · ' + d.en + ' (`' + d.id + '`)',
      '- 分组：' + d.group.name + ' (`' + d.group.id + '`)',
      '- 描述：' + (d.desc || '')
    ];
    if ((d.aliases || []).length) out.push('- 别名：' + d.aliases.join(' / '));
    if (d.term) out.push('- 关联词条：`#' + d.term + '`');
    return out.join('\n');
  }

  if (rec.type === 'style') {
    const out = [
      '## [style] ' + d.name + ' · ' + d.en + ' (`' + d.id + '`)',
      '- 简介：' + (d.summary || ''),
      '- 年代：' + (d.era || '') + '｜代表：' + (d.represents || []).join('、')
    ];
    if ((d.features || []).length) out.push('- 特征：' + d.features.join('；'));
    if (d.cssHint) out.push('- CSS 要点：' + d.cssHint);
    if (d.aiTalk && (d.aiTalk.good || []).length) {
      out.push('', '### 怎么对 AI 说（推荐）');
      d.aiTalk.good.forEach(g => out.push('- ' + g));
    }
    if (d.aiTalk && (d.aiTalk.bad || []).length) {
      out.push('', '### 含糊说法与问题');
      d.aiTalk.bad.forEach(b => out.push('- 说法：' + b.say + '（问题：' + b.why + '）'));
    }
    return out.join('\n');
  }

  if (rec.type === 'lib') {
    const out = [
      '## [lib] ' + d.name + ' (`' + d.id + '`)',
      '- 生态：' + (d.ecosystems || []).join(' / ') + '｜收费：' + (d.pricing || '') + '｜场景：' + (d.scenario || ''),
      '- 设计语言：' + (d.designLanguage || ''),
      '- 简介：' + (d.summary || ''),
      '- 官网：' + (d.site || '')
    ];
    if (d.aiTalk && (d.aiTalk.good || []).length) {
      out.push('', '### 怎么对 AI 说（推荐）');
      d.aiTalk.good.forEach(g => out.push('- ' + g));
    }
    if (d.aiTalk && (d.aiTalk.bad || []).length) {
      out.push('', '### 含糊说法与问题');
      d.aiTalk.bad.forEach(b => out.push('- 说法：' + b.say + '（问题：' + b.why + '）'));
    }
    return out.join('\n');
  }

  return '';
}

function formatPromptSection(rec) {
  const d = rec.data;
  if (rec.type === 'lib') {
    const lines = ['### UI 组件库：' + d.name];
    if (d.designLanguage) lines.push('- 设计语言：' + d.designLanguage);
    if ((d.ecosystems || []).length) lines.push('- 生态：' + d.ecosystems.join('、'));
    if (d.scenario) lines.push('- 适用场景：' + d.scenario);
    if (d.aiTalk && (d.aiTalk.good || []).length) {
      lines.push('- 推荐指令：');
      d.aiTalk.good.forEach(g => lines.push('  - ' + g));
    }
    return lines.join('\n');
  }
  if (rec.type === 'style') {
    const lines = ['### UI 风格：' + d.name + ' (' + d.en + ')'];
    if (d.summary) lines.push('- 简介：' + d.summary);
    if ((d.features || []).length) lines.push('- 特征：' + d.features.join('；'));
    if (d.cssHint) lines.push('- CSS 要点：' + d.cssHint);
    if (d.aiTalk && (d.aiTalk.good || []).length) {
      lines.push('- 推荐指令：');
      d.aiTalk.good.forEach(g => lines.push('  - ' + g));
    }
    return lines.join('\n');
  }
  if (rec.type === 'visual') {
    const lines = ['### 前端元素：' + d.name + ' (' + d.en + ')'];
    if (d.desc) lines.push('- 说明：' + d.desc);
    return lines.join('\n');
  }
  const lines = ['### ' + d.zh + ' (' + d.en + ')'];
  if (d.summary) lines.push('- 定义：' + d.summary);
  if (d.talk && (d.talk.good || []).length) {
    lines.push('- 推荐约束/表达：');
    d.talk.good.forEach(g => lines.push('  - ' + g));
  }
  return lines.join('\n');
}

/* ---------- 主流程 ---------- */

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.id && !opts.prompt && !opts.queryParts.length)) {
    printHelp();
    process.exit(0);
  }

  const validTypes = new Set(['all', 'term', 'visual', 'style', 'lib']);
  if (!validTypes.has(opts.type)) {
    console.error('未知 --type：' + opts.type + '（可选：all / term / visual / style / lib）');
    process.exit(1);
  }

  const W = loadRuntime();

  // 模式 1：--id 精确查询
  if (opts.id) {
    const rec = findById(W, opts.id, opts.type);
    if (!rec) {
      console.error('未找到 ID：' + opts.id);
      process.exit(1);
    }
    if (opts.json) console.log(JSON.stringify(rec, null, 2));
    else console.log(formatRecordMarkdown(rec));
    return;
  }

  // 模式 2：--prompt 组合输出
  if (opts.prompt) {
    const ids = opts.prompt.split(',').map(s => s.trim()).filter(Boolean);
    const libs = [], styles = [], visuals = [], terms = [], missing = [];
    ids.forEach(id => {
      const rec = findById(W, id, 'all');
      if (!rec) { missing.push(id); return; }
      if (rec.type === 'lib') libs.push(rec);
      else if (rec.type === 'style') styles.push(rec);
      else if (rec.type === 'visual') visuals.push(rec);
      else terms.push(rec);
    });
    if (!libs.length && !styles.length && !visuals.length && !terms.length) {
      console.error('未匹配到任何有效 ID：' + ids.join(', '));
      process.exit(1);
    }
    const out = [
      '# 项目开发与设计规范上下文（VibeGlossary）',
      '',
      '请在实现后续需求时严格遵循以下技术栈、视觉风格、界面元素与术语约定：'
    ];
    if (libs.length) out.push('', '## 技术栈 / UI 组件库', '', libs.map(formatPromptSection).join('\n\n'));
    if (styles.length) out.push('', '## 视觉风格', '', styles.map(formatPromptSection).join('\n\n'));
    if (visuals.length) out.push('', '## 前端元素规范', '', visuals.map(formatPromptSection).join('\n\n'));
    if (terms.length) out.push('', '## 术语与功能约束', '', terms.map(formatPromptSection).join('\n\n'));
    if (missing.length) out.push('', '> 未收录的 ID（已跳过）：' + missing.join(', '));
    console.log(out.join('\n'));
    return;
  }

  // 模式 3：关键词检索
  const query = opts.queryParts.join(' ').trim();
  const res = W.STD_SEARCH.searchAll(query, {
    terms: opts.type === 'all' || opts.type === 'term' ? opts.limit : 0,
    visuals: opts.type === 'all' || opts.type === 'visual' ? opts.limit : 0,
    styles: opts.type === 'all' || opts.type === 'style' ? opts.limit : 0,
    libs: opts.type === 'all' || opts.type === 'lib' ? opts.limit : 0
  });

  if (opts.json) {
    const payload = {
      query,
      type: opts.type,
      counts: {
        terms: opts.type === 'all' || opts.type === 'term' ? res.counts.terms : 0,
        visuals: opts.type === 'all' || opts.type === 'visual' ? res.counts.visuals : 0,
        styles: opts.type === 'all' || opts.type === 'style' ? res.counts.styles : 0,
        libs: opts.type === 'all' || opts.type === 'lib' ? res.counts.libs : 0
      },
      results: {
        terms: res.terms.map(r => ({
          id: r.term.id, zh: r.term.zh, en: r.term.en, cat: r.term.cat, level: r.term.level,
          summary: r.term.summary, goodExample: firstGood(r.term)
        })),
        visuals: res.visuals.map(r => ({
          id: r.item.id, name: r.item.name, en: r.item.en, group: r.group.id,
          desc: r.item.desc, term: r.item.term || null
        })),
        styles: res.styles.map(r => ({
          id: r.style.id, name: r.style.name, en: r.style.en,
          summary: r.style.summary, cssHint: r.style.cssHint, goodExample: firstGood(r.style)
        })),
        libs: res.libs.map(r => ({
          id: r.lib.id, name: r.lib.name, ecosystems: r.lib.ecosystems,
          scenario: r.lib.scenario, summary: r.lib.summary, goodExample: firstGood(r.lib)
        }))
      }
    };
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const lines = ['# 搜索：“' + query + '”'];
  let totalShown = 0;

  if (res.terms.length) {
    totalShown += res.terms.length;
    lines.push('', '## 词条（显示 ' + res.terms.length + ' / 共 ' + res.counts.terms + '）');
    res.terms.forEach(r => {
      const t = r.term;
      const g = firstGood(t);
      lines.push('- `' + t.id + '` **' + t.zh + '** (' + t.en + ') —— ' + t.summary + (g ? '\n  推荐表达：' + g : ''));
    });
  }
  if (res.visuals.length) {
    totalShown += res.visuals.length;
    lines.push('', '## 前端元素图鉴（显示 ' + res.visuals.length + ' / 共 ' + res.counts.visuals + '）');
    res.visuals.forEach(r => {
      lines.push('- `' + r.item.id + '` **' + r.item.name + '** (' + r.item.en + ', 分组：' + r.group.name + ') —— ' + r.item.desc);
    });
  }
  if (res.styles.length) {
    totalShown += res.styles.length;
    lines.push('', '## UI 风格图鉴（显示 ' + res.styles.length + ' / 共 ' + res.counts.styles + '）');
    res.styles.forEach(r => {
      const s = r.style;
      const g = firstGood(s);
      lines.push('- `' + s.id + '` **' + s.name + '** (' + s.en + ') —— ' + s.summary +
        '\n  CSS 要点：' + s.cssHint + (g ? '\n  推荐表达：' + g : ''));
    });
  }
  if (res.libs.length) {
    totalShown += res.libs.length;
    lines.push('', '## UI 库图鉴（显示 ' + res.libs.length + ' / 共 ' + res.counts.libs + '）');
    res.libs.forEach(r => {
      const l = r.lib;
      const g = firstGood(l);
      lines.push('- `' + l.id + '` **' + l.name + '**（' + (l.ecosystems || []).join(' / ') + '）—— ' + l.summary + (g ? '\n  推荐表达：' + g : ''));
    });
  }

  if (!totalShown) {
    lines.push('', '未收录与「' + query + '」匹配的内容。');
  }

  console.log(lines.join('\n'));
}

main();
