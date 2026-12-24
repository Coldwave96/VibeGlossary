# AGENTS.md — 给编程智能体的仓库约定

本仓库（VibeGlossary）是 `Shrbuz/JargonBuster` 的 Fork：**纯静态、零依赖、零构建**。所有词条都在 `assets/js/data/terms.*.js`，页面由 `assets/js/views.js` 在浏览器里渲染。

## 目录速览

| 路径 | 作用 |
| --- | --- |
| `index.html` | 唯一页面；脚本按 `defer` 顺序加载，**不要改成 ES Module 或 `fetch` 取数** |
| `assets/js/site.js` | 站点品牌配置（`STD_SITE`） |
| `assets/js/data/categories.js` | 10 个分类（`STD_CATEGORIES`） |
| `assets/js/data/terms.<cat>.js` | 词条数据（`STD_TERMS.push(...)`） |
| `assets/js/views.js` | 所有视图渲染，标题统一取 `SITE.short` |
| `assets/js/visuals.js` / `anims.js` | SVG 图解 / 动画注册表 |
| `assets/js/data/visual-elements.js` + `visual-demos.js` | 前端元素图鉴数据与呈现效果 |
| `tools/validate.js` | 数据校验（字段、ID 唯一、related 引用、文案规范） |
| `tools/smoke.js` | 运行时冒烟 + 品牌/署名守护断言 |
| `tools/export-agent.js` | 生成 `terms.json` / `llms.txt` / `llms-full.txt` |

## 改完必须跑的三条命令

```bash
node tools/validate.js        # 必须「结果：全部通过 ✓」
node tools/smoke.js           # 必须「结果：全部通过 ✓」
node tools/export-agent.js    # 生成的文件要一并提交，否则 CI 的 diff 检查会失败
```

## 新增 / 修改词条

1. 在对应分类文件 `assets/js/data/terms.<cat>.js` 的 `W.STD_TERMS.push( ... )` 里追加对象，字段顺序与相邻条目一致。
2. 字段契约（`tools/validate.js` 会检查，注意与别的词库不同）：

| 字段 | 必填 | 约束 |
| --- | --- | --- |
| `id` | ✓ | 小写英文与连字符，全局唯一，**不可修改**（链接与 `related` 都依赖它） |
| `en` / `zh` | ✓ | 英文原名 / 中文名 |
| `aliases` |  | 别名数组，参与搜索 |
| `cat` | ✓ | 必须是 `categories.js` 中已有 id（basics/dsa/frontend/backend/database/network/git/engineering/architecture/ai） |
| `tags` | ✓ | 2~4 个 |
| `level` | ✓ | `core` / `common` / `advanced` |
| `summary` | ✓ | 一句话定义，≤ 40 字（>45 会告警） |
| `plain` | ✓ | 2~4 段，每段一个数组元素，总字数 200~350 为宜（<120 或 >600 会告警） |
| `analogy` | ✓ | 一句生活类比 |
| `talk.good` | ✓ | **字符串数组**，至少 1 条，可直接复制给 AI 的准确说法 |
| `talk.bad` | ✓ | **对象数组** `{ say, why }`，至少 1 条：含糊说法 + 为什么不好 |
| `misconceptions` | ✓ | 至少 1 条，格式「误解——正解」 |
| `related` |  | 相关词条 id 数组，必须真实存在、不能指向自己、尽量双向 |
| `visual` |  | `{ kind:'svg', id }` / `{ kind:'anim', id }` / `{ kind:'img', src }`；未就绪写 `{ kind:'img', pending:true }` |

3. 文案硬约束（validator 会报错）：词条正文里**不能出现反引号** `` ` ``（会触发 `文本中含反引号` 错误）；不要用 Markdown 粗体 `**`；不要放 emoji（告警）。
4. 打开 `index.html` 或 `node tools/serve.js` 人工确认：搜索命中、详情页四块内容完整、`related` 可跳转、明暗主题都正常。

## 写作规范（沿用上游）

- 讲人话：先结论后展开，可用「你」称呼读者，不要论文腔。
- 不臆造：不确定的 API 行为、版本号、性能数字宁可泛化表述；定义以 MDN / RFC / 官方文档为准。
- `talk.bad.why` 要写清**会导致什么后果**，不能只说「这样不准确」。
- 一个词条只讲一个概念；概念过大就拆条并用 `related` 关联。
- 新增词条不要改别人的 `id`；确需改名时同步更新所有引用它的 `related`。

## 不要做的事

- **不要删除或改写署名**：页脚、`index.html` 与「关于本站」里的 `Shrbuz (2026)`、`CC BY-SA 4.0` 声明是内容许可的硬性要求，`tools/smoke.js` 有断言守护。
- 不要把上游作者的个人外链（`ewri.site`、B站、简书等）加回来。
- 不要重新引入 `assets/js/stats.js`、`assets/js/feedback.js`、`deploy/`（需要服务端，与纯静态 Pages 部署冲突）。
- 不要引入构建工具、框架或 npm 依赖（`vendor/` 下只有一个 `modern-screenshot`，用于图鉴导出 PNG）。
- 不要把数据改成 `fetch` 加载——那会破坏 `file://` 直接打开。
- 不要写入任何私有项目信息或密钥（仓库是公开的）。

## 品牌与署名改动时的连带项

改 `site.js` 的 `name` 后，必须同步 `index.html` 的静态品牌块**和** `tools/smoke.js` 里 `'VibeGlossary'` 这条断言，否则 CI 会红。

## 许可

代码 MIT；词条内容 CC BY-SA 4.0（署名 `Shrbuz (2026)`）。新增或改写词条即视为以 CC BY-SA 4.0 贡献。若从 VibeHub、MDN 等外部来源引入内容，须在条目内注明出处并确保许可兼容。
