# VibeGlossary · Standard Term（Fork）

把技术黑话讲成人话。**476 条技术术语（上游 466 + 原创扩展 10）/ 10 大分类 / 74 个前端元素图鉴 / 18 种 UI 风格 / 19 个 UI 组件库 / 27 张 SVG 图解 / 20 个动画**，纯静态、零依赖、零构建，`git pull` 或双击 `index.html` 就能用。

本仓库基于 [Shrbuz/JargonBuster](https://github.com/Shrbuz/JargonBuster) 二次开发（Fork），保留上游全部词条与图解，并做了面向「个人长期维护 + 给 AI Agent 直接消费」的改造。

## 相对上游改了什么

| 项 | 上游 | 本仓库 |
| --- | --- | --- |
| 品牌 | 浆果 · 标准术语网 / StandardTerm | VibeGlossary（`assets/js/site.js` 集中配置） |
| 部署 | 任选静态托管，附 Nginx / 宝塔脚本 | 只用 GitHub Pages + GitHub Actions，推送即校验并部署 |
| 访问统计 | 自托管 `/feedback/stats`（需服务端进程） | 已移除，纯静态无后端依赖 |
| 反馈表单 | 右下角悬浮按钮，POST `/feedback/` | 已移除（无服务端时形同死链） |
| 作者个人外链 | 页脚 4 个 | 已清理 |
| 机器可读接口 | 无 | `terms.json` / `galleries.json` / `llms.txt` / `llms-full.txt`（`node tools/export-agent.js`）+ `node tools/lookup.js` 按需检索 + `skills/vibeglossary/SKILL.md` |
| 品牌与署名守护 | 无 | `tools/smoke.js` 内置断言：不含作者外链、保留 `Shrbuz (2026)` 与 CC BY-SA 4.0 声明 |
| 服务器部署脚本 | `deploy/` 目录 | 已删除 |
| 视觉与扩展架构 | 固定主题、直接改词条 | 独立 `theme-vibe.css`（深靛蓝/靛青主题）、`vibe-ext.css`、`custom.terms.js`、`custom.overrides.js` 零冲突扩展层，上游词条零改动 |
| 互动与协作 | 单句复制、仅词条收藏 | 全域分组搜索（`Ctrl/Cmd+K`）、分类组合筛选、三类收藏与 Prompt 组装台、风格/库并排对比（最多 3 项）、学习进度 JSON 导入导出、详情页快捷键（`[`/`]`/`f`/`m`） |
| 发布目录 | 上传整个仓库 | Actions 装配干净 `_site/` 发布目录 + `robots.txt`，不暴露 `tools/` 等开发文件 |

词条内容、图解动画、图鉴模块、路由与搜索保持上游实现不变，便于持续同步上游更新。

## 本地预览

```bash
node tools/serve.js          # → http://localhost:4173
# 也可以直接双击 index.html（file:// 同样可用）
```

改完词条后跑这三条（CI 也按这个顺序执行）：

```bash
node tools/validate.js        # 字段 / ID 唯一 / related 引用 / 文案规范
node tools/smoke.js           # 运行时冒烟：搜索、路由、图鉴挂载、品牌与署名断言
node tools/export-agent.js    # 重新生成 terms.json / galleries.json / llms.txt / llms-full.txt
```

给 AI Agent 或终端按需检索：

```bash
node tools/lookup.js "毛玻璃"                             # 跨模块搜索
node tools/lookup.js --id shadcn-ui --json                # 精确获取单条完整 JSON
node tools/lookup.js --prompt shadcn-ui,glassmorphism,modal # 组装可粘贴的 AI 上下文
```

## 目录结构

```text
VibeGlossary/
├── index.html                      # 唯一页面（hash 路由 #/t/<id>、#/c/<cat>、#/visuals ...）
├── assets/
│   ├── css/                        # tokens / theme-vibe / base / views / detail / visual-page / ui-extra / anims / vibe-ext
│   └── js/
│       ├── site.js                 # ★ 站点品牌配置（名称、标语、仓库地址）
│       ├── data/categories.js      # 10 个分类
│       ├── data/terms.*.js         # 上游 10 个词条文件（466 条，保持原样便于合并上游）
│       ├── data/custom.terms.js    # ★ 本站原创扩展词条（10 条 Vibe Coding / AI 工程词条）
│       ├── data/custom.overrides.js # ★ 上游词条非侵入式覆写补丁（追加 talk.good / aliases）
│       ├── data/visual-elements.js # 前端元素图鉴数据
│       ├── data/ui-styles.js|ui-libs.js  # UI 风格 / UI 库图鉴数据
│       ├── visuals.js|anims.js     # 27 张 SVG 图解 / 20 个动画注册表
│       ├── visual-demos.js|ui-style-demos.js  # 图鉴呈现效果注册表
│       ├── export.js               # 图鉴导出 PNG（依赖 vendor/modern-screenshot）
│       └── router / views / components / search / data / store / main ...
├── tools/
│   ├── validate.js                 # 数据校验（零依赖）
│   ├── smoke.js                    # 运行时冒烟（零依赖，Node 内模拟 DOM）
│   ├── export-agent.js             # 生成 terms.json / galleries.json / llms.txt / llms-full.txt
│   ├── lookup.js                   # 零依赖按需检索 CLI（供 Agent 与终端调用）
│   └── serve.js                    # 本地预览
├── skills/vibeglossary/SKILL.md    # 面向编程智能体的 Skill 模板
├── robots.txt                      # 爬虫规则与 Agent 索引提示
├── .github/workflows/deploy.yml    # 校验 → 冒烟 → 导出检查 → 装配 _site → Pages 部署
├── terms.json / galleries.json / llms.txt / llms-full.txt   # 机器可读产物（由 export-agent.js 生成，需提交）
├── AGENTS.md                       # 给编程智能体的改稿约定
├── LICENSE                         # 代码 MIT
├── LICENSE-content                 # 内容 CC BY-SA 4.0（上游原件，勿删）
└── README.md
```

## 改品牌 / 换域名（4 处）

1. `assets/js/site.js`：`name`、`short`、`brandEn`、`url`、`repo`。
2. `index.html`：`<title>`、`meta description`、`.brand-name` / `.brand-sub`、页脚文字与仓库链接。
3. `tools/smoke.js` 的「站点品牌与署名」断言：把 `'VibeGlossary'` 换成新品牌名。
4. 若换仓库地址：`.github/workflows/deploy.yml` 无需改（全用相对路径），只需改 `site.js` 的 `repo` 与 `index.html` 页脚。

> 署名断言（`Shrbuz (2026)` + `CC BY-SA 4.0`）**不要删**——这是内容许可的硬性要求，CI 会拦。

## 部署到 GitHub Pages

1. 在 GitHub 新建公开仓库（建议 `VibeGlossary`），把本目录推上去：
   ```bash
   git add -A && git commit -m "chore: fork 改造（品牌、Actions 部署、Agent 导出）"
   git remote add origin https://github.com/<用户名>/VibeGlossary.git
   git push -u origin main
   ```
   > 本仓库的 `upstream` 远程已指向 `Shrbuz/JargonBuster`，`origin` 留给你自己的仓库。
2. 仓库 **Settings → Pages → Build and deployment**，Source 选择 **GitHub Actions**（不是「从分支部署」）。
3. 推送后 Actions 自动执行：`validate` → `smoke` → 导出文件一致性检查 → 上传并部署；任一环节失败都不会上线。
4. 绑定自定义域名：**Settings → Pages → Custom domain** 填 `terms.110910.xyz`，在 DNS 添加 `CNAME` 记录指向 `<用户名>.github.io.`，等证书签发后勾选 **Enforce HTTPS**。

> 注意：发布源为 GitHub Actions 时，仓库里的 `CNAME` 文件会被忽略，域名只在 Settings 里设置；这与「从分支部署」的行为相反，是最容易踩的坑。

## 同步上游更新

### 方式一：每月自动同步 PR（推荐，已配置）

仓库内置 [`.github/workflows/sync-upstream.yml`](.github/workflows/sync-upstream.yml)，每月 1 日（北京时间 10:00）自动从 `Shrbuz/JargonBuster` 拉取**方案 B 白名单**内容并提 PR 到 `main`（也可在 Actions 页面点 **Run workflow** 手动触发）：

- **自动同步**：`assets/js/data/terms.*.js`（仅限 `index.html` 已注册的分类文件）、`visual-elements.js`、`ui-styles.js`、`ui-libs.js`、`visuals.js`、`anims.js`、`visual-demos.js`（自动恢复两处本站品牌文案）、`ui-style-demos.js`、`anims.css`、`visual-page.css`、`ui-extra.css`；
- **绝不触碰**：`index.html`、`views.js`、`main.js`、`router.js`、`search.js`、`store.js`、`data.js`、`site.js`、`custom.terms.js`、`custom.overrides.js`、`theme-vibe.css`、`vibe-ext.css`；
- **自动校验**：重算 `terms.json` / `galleries.json` / `llms.txt` / `llms-full.txt`，并把 `validate.js` / `smoke.js` 输出写进 PR 正文。若有重名 ID 或上游新增分类文件，标题会标 `[需处理]`。

> 首次启用前，需在 GitHub 仓库 **Settings → Actions → General → Workflow permissions** 勾选 **Allow GitHub Actions to create and approve pull requests**。

### 方式二：手动合并

```bash
git fetch upstream
git merge upstream/main        # 或 git rebase upstream/main
```

预期冲突点集中在 `index.html`、`assets/js/views.js`、`assets/js/visual-demos.js`（两处示例文案为「VibeGlossary」）与 `tools/smoke.js`。合并后必须重跑 `validate.js`、`smoke.js`、`export-agent.js`，并提交生成的 `terms.json` / `galleries.json` / `llms.txt` / `llms-full.txt`。

## 许可与署名

- **站点代码**：MIT，见 [`LICENSE`](LICENSE)。
- **词条内容**（`assets/js/data/terms.*.js` 中的释义、类比、示例等）：**CC BY-SA 4.0**，署名 **Shrbuz (2026)**，来源 [Shrbuz/JargonBuster](https://github.com/Shrbuz/JargonBuster)。本仓库作为演绎作品同样以 CC BY-SA 4.0 发布；页脚与「关于本站」已保留署名与许可链接。详见 [`LICENSE-content`](LICENSE-content)。
- **由内容派生的产物**（`terms.json`、`llms.txt`、`llms-full.txt`）随内容一同以 CC BY-SA 4.0 发布。
- 若把上游词条改写成自己的表述，仍属演绎作品，署名与相同方式共享的义务不变；只有完全重写、不沿用上游表达的条目才可另定许可。

## 后续可做（按价值排序）

1. 每月 `git fetch upstream && git merge upstream/main`，吸收新增词条。
2. 按自己技术栈补 10~20 条 `talk.good`（可直接照抄给 AI 的句式），这是上游最薄、个人化收益最高的部分。
3. 在 `assets/css/tokens.css` 换掉 `--accent` 与 `index.html` 的 favicon，做出与上游的视觉区分。
4. 把 `llms.txt` 加进常驻 Agent 配置或做成 Skill，让「查术语 → 改写成准确需求」进入日常工作流。
5. 评估是否需要把 hash 路由换成真实路径（需构建，会破坏「零构建」取舍，暂不建议）。
