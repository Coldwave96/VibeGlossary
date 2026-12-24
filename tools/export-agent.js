#!/usr/bin/env node
/* 生成供 AI Agent 消费的数据：node tools/export-agent.js
 * 输出（仓库根目录）：
 *   terms.json      全量结构化词条（含 talk.good / talk.bad / related 等全部字段）
 *   llms.txt        索引入口（分类 + 词条清单 + 使用约定）
 *   llms-full.txt   全量正文纯文本，适合直接放进上下文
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

const W = { STD_TERMS: [], STD_CATEGORIES: null, STD_SITE: null };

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

const SITE = W.STD_SITE || { name: 'VibeGlossary', short: 'VibeGlossary', tagline: '', repo: '', upstream: '' };
const CATS = Array.isArray(W.STD_CATEGORIES) ? W.STD_CATEGORIES : [];
const TERMS = W.STD_TERMS || [];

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

/* ---------- llms.txt ---------- */

const lines = [];
lines.push('# ' + SITE.name);
lines.push('');
lines.push('> ' + (SITE.tagline || '') + '。共 ' + TERMS.length + ' 条技术术语，每条含一句话定义、通俗讲解、生活类比、「怎么对 AI 说」的准确与含糊说法、常见误解。');
lines.push('');
lines.push('## 机器可读接口');
lines.push('');
lines.push('- `terms.json`：全量结构化词条（推荐优先读取）');
lines.push('- `llms-full.txt`：全量正文纯文本，适合直接放进上下文');
lines.push('- `llms.txt`：本索引');
lines.push('');
lines.push('## 给 AI Agent 的使用约定');
lines.push('');
lines.push('1. 回答或澄清技术需求前，先按下方索引定位 `id`，再读取 `terms.json` 中的对应条目。');
lines.push('2. 向用户转述需求时，优先复用 `talk.good` 的句式（对象 + 约束 + 可验证结果），不要复述 `talk.bad`。');
lines.push('3. 索引未收录的概念直接说明「本站未收录」，不要编造本站条目。');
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

fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), full.join('\n'), 'utf8');

console.log('✓ 已生成 terms.json / llms.txt / llms-full.txt（' + TERMS.length + ' 条词条 / ' + CATS.length + ' 个分类）');
