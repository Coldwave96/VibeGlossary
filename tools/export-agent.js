#!/usr/bin/env node
/* 生成供 AI Agent 消费的数据：node tools/export-agent.js
 * 输出（仓库根目录）：
 *   terms.json      全量结构化词条（含 talk.good / talk.bad / related 等全部字段）
 *   galleries.json  三大图鉴结构化数据（前端元素 / UI 风格 / UI 组件库）
 *   llms.txt        索引入口（分类 + 词条 + 三大图鉴清单 + 使用约定）
 *   llms-full.txt   全量正文纯文本（含图鉴），适合直接放进上下文
 *
 * 为什么需要它：本站是 hash 路由的单页静态站（#/t/<id>），词条页没有独立 URL，
 * 爬虫与 Agent 无法逐页抓取；这三个文件是机器读取内容的唯一入口。
 *
 * 注意：生成的文本派生自词条内容（CC BY-SA 4.0），随内容一同以 CC BY-SA 4.0 发布。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'assets', 'js', 'data');

/* ---------- 加载浏览器端数据脚本（与 tools/validate.js 同一套做法） ---------- */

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
  if (!fs.existsSync(abs)) return false;
  const code = fs.readFileSync(abs, 'utf8');
  // eslint-disable-next-line no-new-func
  new Function('window', 'localStorage', 'document', code)(W, {}, {});
  return true;
}

loadFile('assets/js/site.js');
loadFile('assets/js/data/categories.js');
fs.readdirSync(DATA_DIR)
  .filter(f => /^terms\..+\.js$/.test(f))
  .sort()
  .forEach(f => loadFile('assets/js/data/' + f));
loadFile('assets/js/data/custom.terms.js');
loadFile('assets/js/data/custom.overrides.js');
if (typeof W.STD_APPLY_OVERRIDES === 'function' && W.STD_TERM_OVERRIDES) {
  W.STD_APPLY_OVERRIDES(W.STD_TERMS, W.STD_TERM_OVERRIDES);
}
loadFile('assets/js/data/visual-elements.js');
loadFile('assets/js/data/ui-styles.js');
loadFile('assets/js/data/ui-libs.js');

const SITE = W.STD_SITE || { name: 'VibeGlossary', short: 'VibeGlossary', tagline: '', repo: '', upstream: '' };
const CATS = Array.isArray(W.STD_CATEGORIES) ? W.STD_CATEGORIES : [];
const TERMS = W.STD_TERMS || [];
const VISUAL_GROUPS = Array.isArray(W.STD_VISUAL_GROUPS) ? W.STD_VISUAL_GROUPS : [];
const UI_STYLES = Array.isArray(W.STD_UI_STYLES) ? W.STD_UI_STYLES : [];
const UI_LIBS = Array.isArray(W.STD_UI_LIBS) ? W.STD_UI_LIBS : [];
const VISUAL_TOTAL = VISUAL_GROUPS.reduce((sum, g) => sum + ((g.items || []).length), 0);

if (!TERMS.length) {
  console.error('✗ 没有加载到任何词条，请检查 assets/js/data/terms.*.js');
  process.exit(1);
}

const byCat = new Map();
CATS.forEach(c => byCat.set(c.id, []));
TERMS.forEach(t => { if (byCat.has(t.cat)) byCat.get(t.cat).push(t); });

/* ---------- terms.json ---------- */

const json = {
  site: {
    name: SITE.name,
    tagline: SITE.tagline,
    url: SITE.url || '',
    repo: SITE.repo || '',
    upstream: SITE.upstream || '',
    contentLicense: 'CC BY-SA 4.0（署名：' + (SITE.upstreamAuthor || 'Shrbuz (2026)') + '）'
  },
  count: TERMS.length,
  categories: CATS.map(c => ({ id: c.id, name: c.name, en: c.en, desc: c.desc })),
  terms: TERMS.map(t => ({
    id: t.id,
    zh: t.zh,
    en: t.en,
    aliases: t.aliases || [],
    cat: t.cat,
    tags: t.tags || [],
    level: t.level,
    summary: t.summary,
    plain: t.plain || [],
    analogy: t.analogy || '',
    talk: {
      good: (t.talk && t.talk.good) || [],
      bad: (t.talk && t.talk.bad) || []
    },
    misconceptions: t.misconceptions || [],
    related: t.related || []
  }))
};

fs.writeFileSync(path.join(ROOT, 'terms.json'), JSON.stringify(json, null, 2) + '\n', 'utf8');

/* ---------- galleries.json ---------- */

const galleriesJson = {
  site: {
    name: SITE.name,
    tagline: SITE.tagline,
    url: SITE.url || '',
    repo: SITE.repo || '',
    upstream: SITE.upstream || '',
    contentLicense: 'CC BY-SA 4.0（署名：' + (SITE.upstreamAuthor || 'Shrbuz (2026)') + '）'
  },
  counts: {
    visualGroups: VISUAL_GROUPS.length,
    visualElements: VISUAL_TOTAL,
    uiStyles: UI_STYLES.length,
    uiLibs: UI_LIBS.length
  },
  visualGroups: VISUAL_GROUPS.map(g => ({
    id: g.id,
    name: g.name,
    en: g.en,
    desc: g.desc || '',
    items: (g.items || []).map(it => ({
      id: it.id,
      name: it.name,
      en: it.en,
      aliases: it.aliases || [],
      desc: it.desc || '',
      term: it.term || null
    }))
  })),
  uiStyles: UI_STYLES.map(s => ({
    id: s.id,
    name: s.name,
    en: s.en,
    aliases: s.aliases || [],
    era: s.era || '',
    represents: s.represents || [],
    features: s.features || [],
    cssHint: s.cssHint || '',
    summary: s.summary || '',
    aiTalk: {
      good: (s.aiTalk && s.aiTalk.good) || [],
      bad: (s.aiTalk && s.aiTalk.bad) || []
    },
    related: s.related || []
  })),
  uiLibs: UI_LIBS.map(l => ({
    id: l.id,
    name: l.name,
    aliases: l.aliases || [],
    ecosystems: l.ecosystems || [],
    cats: l.cats || { eco: [], scene: [] },
    pricing: l.pricing || '',
    scenario: l.scenario || '',
    designLanguage: l.designLanguage || '',
    tags: l.tags || [],
    site: l.site || '',
    summary: l.summary || '',
    note: l.note || '',
    styleRef: l.styleRef || '',
    aiTalk: {
      good: (l.aiTalk && l.aiTalk.good) || [],
      bad: (l.aiTalk && l.aiTalk.bad) || []
    }
  }))
};

fs.writeFileSync(path.join(ROOT, 'galleries.json'), JSON.stringify(galleriesJson, null, 2) + '\n', 'utf8');

/* ---------- llms.txt ---------- */

const lines = [];
lines.push('# ' + SITE.name);
lines.push('');
lines.push('> ' + (SITE.tagline || '') + '。共 ' + TERMS.length + ' 条技术术语、' + VISUAL_TOTAL + ' 个前端元素、' + UI_STYLES.length + ' 种 UI 风格、' + UI_LIBS.length + ' 个 UI 组件库，含通俗讲解、生活类比与「怎么对 AI 说」的准确与含糊说法。');
lines.push('');
lines.push('## 机器可读接口');
lines.push('');
lines.push('- `node tools/lookup.js <关键词>`：本地按需检索（推荐 Agent 优先调用，支持 `--id <id> --json` 与 `--prompt <id1,id2,...>`）');
lines.push('- `terms.json`：全量结构化词条（推荐优先读取）');
lines.push('- `galleries.json`：三大图鉴结构化数据（前端元素 / UI 风格 / UI 组件库，含 `cssHint` 与 `aiTalk`）');
lines.push('- `llms-full.txt`：全量正文纯文本，适合直接放进上下文');
lines.push('- `llms.txt`：本索引');
lines.push('');
lines.push('## 给 AI Agent 的使用约定');
lines.push('');
lines.push('1. 本地环境优先使用 `node tools/lookup.js` 精确检索，避免直接读取整份 `llms-full.txt` 消耗上下文。');
lines.push('2. 回答或澄清技术需求前，先按下方索引定位 `id`，再读取 `terms.json` 或 `galleries.json` 中的对应条目。');
lines.push('3. 向用户转述需求时，优先复用 `talk.good` / `aiTalk.good` 的句式（对象 + 约束 + 可验证结果），不要复述 `bad`。');
lines.push('4. 索引未收录的概念直接说明「本站未收录」，不要编造本站条目。');
lines.push('');
lines.push('## 分类');
lines.push('');
CATS.forEach(c => lines.push('- `' + c.id + '` ' + c.name + '（' + (byCat.get(c.id) || []).length + ' 条）'));
lines.push('');
lines.push('## 词条索引');
lines.push('');

CATS.forEach(c => {
  const list = byCat.get(c.id) || [];
  if (!list.length) return;
  lines.push('### ' + c.name + ' / ' + c.en);
  lines.push('');
  list.forEach(t => {
    lines.push('- `' + t.id + '` ' + t.zh + ' / ' + t.en + ' —— ' + t.summary);
  });
  lines.push('');
});

lines.push('## 前端元素图鉴索引');
lines.push('');
VISUAL_GROUPS.forEach(g => {
  const items = g.items || [];
  if (!items.length) return;
  lines.push('### ' + g.name + ' / ' + g.en + '（' + items.length + ' 项）');
  lines.push('');
  items.forEach(it => {
    const alias = (it.aliases && it.aliases.length) ? '（别名：' + it.aliases.join(' / ') + '）' : '';
    lines.push('- `' + it.id + '` ' + it.name + ' / ' + it.en + alias);
  });
  lines.push('');
});

lines.push('## UI 风格图鉴索引');
lines.push('');
UI_STYLES.forEach(s => {
  lines.push('- `' + s.id + '` ' + s.name + ' / ' + s.en + ' —— ' + s.summary);
});
lines.push('');

lines.push('## UI 库图鉴索引');
lines.push('');
UI_LIBS.forEach(l => {
  lines.push('- `' + l.id + '` ' + l.name + '（' + (l.ecosystems || []).join(' / ') + '）—— ' + l.summary);
});
lines.push('');

fs.writeFileSync(path.join(ROOT, 'llms.txt'), lines.join('\n'), 'utf8');

/* ---------- llms-full.txt ---------- */

const full = [];
full.push('# ' + SITE.name);
full.push('');
full.push('> ' + (SITE.tagline || ''));
full.push('> 共 ' + TERMS.length + ' 条词条，' + CATS.length + ' 个分类。内容许可 CC BY-SA 4.0，署名 ' + (SITE.upstreamAuthor || 'Shrbuz (2026)') + '。');
full.push('');
full.push('---');
full.push('');

CATS.forEach(c => {
  const list = byCat.get(c.id) || [];
  if (!list.length) return;
  full.push('## ' + c.name + '（' + c.en + '）');
  full.push('');
  full.push(c.desc);
  full.push('');

  list.forEach(t => {
    full.push('### ' + t.zh + ' · ' + t.en + ' [`' + t.id + '`]');
    full.push('');
    if ((t.aliases || []).length) full.push('又称：' + t.aliases.join(' / '));
    full.push('标签：' + (t.tags || []).join(' / ') + '　等级：' + t.level);
    full.push('');
    full.push('一句话定义：' + t.summary);
    full.push('');
    (t.plain || []).forEach(p => full.push(p));
    full.push('');
    full.push('生活类比：' + t.analogy);
    full.push('');
    full.push('怎么对 AI 说 —— 准确说法：');
    (t.talk.good || []).forEach(g => full.push('- ' + g));
    full.push('');
    full.push('怎么对 AI 说 —— 含糊说法与问题：');
    (t.talk.bad || []).forEach(b => {
      full.push('- 说法：' + b.say);
      full.push('  问题：' + b.why);
    });
    full.push('');
    if ((t.misconceptions || []).length) {
      full.push('常见误解：');
      t.misconceptions.forEach(m => full.push('- ' + m));
      full.push('');
    }
    if ((t.related || []).length) full.push('相关词条：' + t.related.join('、'));
    full.push('');
    full.push('---');
    full.push('');
  });
});

full.push('## 前端元素图鉴（Visual Elements）');
full.push('');
VISUAL_GROUPS.forEach(g => {
  full.push('### ' + g.name + '（' + g.en + '）');
  full.push('');
  (g.items || []).forEach(it => {
    const alias = (it.aliases && it.aliases.length) ? '｜别名：' + it.aliases.join(' / ') : '';
    const ref = it.term ? '｜关联词条：' + it.term : '';
    full.push('- ' + it.name + ' · ' + it.en + ' [`' + it.id + '`]' + alias + ref + '：' + (it.desc || ''));
  });
  full.push('');
});
full.push('---');
full.push('');

full.push('## UI 风格图鉴（UI Styles）');
full.push('');
UI_STYLES.forEach(s => {
  full.push('### ' + s.name + ' · ' + s.en + ' [`' + s.id + '`]');
  full.push('');
  full.push('简介：' + (s.summary || ''));
  if ((s.features || []).length) full.push('特征：' + s.features.join('；'));
  if (s.cssHint) full.push('CSS 要点：' + s.cssHint);
  if (s.aiTalk && (s.aiTalk.good || []).length) {
    full.push('怎么对 AI 说 —— 准确说法：');
    s.aiTalk.good.forEach(g => full.push('- ' + g));
  }
  if (s.aiTalk && (s.aiTalk.bad || []).length) {
    full.push('怎么对 AI 说 —— 含糊说法与问题：');
    s.aiTalk.bad.forEach(b => {
      full.push('- 说法：' + b.say);
      full.push('  问题：' + b.why);
    });
  }
  full.push('');
  full.push('---');
  full.push('');
});

full.push('## UI 库图鉴（UI Libraries）');
full.push('');
UI_LIBS.forEach(l => {
  full.push('### ' + l.name + ' [`' + l.id + '`]');
  full.push('');
  full.push('生态：' + (l.ecosystems || []).join(' / ') + '　收费：' + l.pricing + '　适用场景：' + l.scenario);
  full.push('设计语言：' + (l.designLanguage || ''));
  full.push('简介：' + (l.summary || ''));
  if (l.aiTalk && (l.aiTalk.good || []).length) {
    full.push('怎么对 AI 说 —— 准确说法：');
    l.aiTalk.good.forEach(g => full.push('- ' + g));
  }
  if (l.aiTalk && (l.aiTalk.bad || []).length) {
    full.push('怎么对 AI 说 —— 含糊说法与问题：');
    l.aiTalk.bad.forEach(b => {
      full.push('- 说法：' + b.say);
      full.push('  问题：' + b.why);
    });
  }
  full.push('');
  full.push('---');
  full.push('');
});

fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), full.join('\n'), 'utf8');

console.log('✓ 已生成 terms.json / galleries.json / llms.txt / llms-full.txt（' +
  TERMS.length + ' 词条 / ' + VISUAL_TOTAL + ' 元素 / ' + UI_STYLES.length + ' 风格 / ' + UI_LIBS.length + ' 组件库）');
