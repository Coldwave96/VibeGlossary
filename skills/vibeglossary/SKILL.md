---
name: vibeglossary
description: 检索 VibeGlossary 技术术语、前端界面元素、UI 视觉风格与 UI 组件库，并将口语化的编程/设计需求改写为 AI 能准确执行的规范表达与 Prompt 上下文。
---

# VibeGlossary 术语与 UI 规范检索 Skill

当用户需要澄清技术概念、查询标准前端组件叫法、选型 UI 风格或组件库，或希望把口语需求改写成精准的 AI 编程指令时，使用本 Skill。

## 执行规则

1. **优先按需检索，不要读全量文件**
   - 不要直接读取整份 `llms-full.txt`（体积很大，浪费上下文）。
   - 在 VibeGlossary 仓库目录下优先运行零依赖 CLI `tools/lookup.js`：
     ```bash
     node tools/lookup.js "<关键词>"                       # 跨模块检索（词条 / 前端元素 / UI 风格 / UI 库）
     node tools/lookup.js "<关键词>" --type style --limit 5 # 指定模块检索
     node tools/lookup.js --id <id> --json                  # 精确获取单条完整记录
     node tools/lookup.js --prompt <id1,id2,id3>            # 一键组装多条规范为 AI 上下文 Markdown
     ```
   - 若无法执行 CLI（例如纯静态远程读取），再先查 `llms.txt` 定位 `id`，按需读取 `terms.json` 或 `galleries.json` 中对应条目。

2. **输出规范**
   - 向用户或下游编程任务转述需求时，优先复用条目中的 `talk.good` / `aiTalk.good` 句式（明确对象 + 约束 + 可验证结果）以及 UI 风格的 `cssHint`。
   - 不要把 `talk.bad` / `aiTalk.bad` 当作指令复述；仅在解释「为何容易踩坑」时引用。
   - 多项技术栈/视觉/交互组合需求，用 `node tools/lookup.js --prompt <ids>` 组装为可直接粘贴的上下文块。

3. **边界诚实**
   - 若检索无结果，直接说明「VibeGlossary 暂未收录该条目」，不要编造词条 ID 或不存在的库内容。

## 在不同工具中启用

- **Antigravity**：将 `skills/vibeglossary/` 复制或软链到 `~/.gemini/antigravity/skills/vibeglossary/`（或项目级 `.agent/skills/vibeglossary/`）。
- **Claude Code / Cursor**：在项目指令文件（`CLAUDE.md` / `.cursor/rules`）中引用本文件路径，并声明 VibeGlossary 仓库本地路径以便直接调用 `node tools/lookup.js`。
