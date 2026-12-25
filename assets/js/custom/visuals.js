/* ============================================================
   custom/visuals.js · VibeGlossary 自定义 SVG 图解（vg- 命名空间）
   统一使用 var(--*) 设计令牌，自动适配浅色 / 深色与自定义品牌主题。
   ============================================================ */
(function (W) {
  'use strict';

  var EXT = W.STD_EXT;
  if (!EXT) return;

  var K = EXT.svgKit;

  EXT.registerVisuals({
    'vg-agent-harness': {
      title: 'Agent Harness：宿主外壳与原始模型的职责分层',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        /* 顶部输入：开发者与规则文件 */
        K.box(40, 26, 200, 54, '开发者意图 / 需求', { fill: 'var(--surface)', stroke: 'var(--line-strong)', fs: 13, weight: 600 }) +
        K.box(440, 26, 200, 54, 'AGENTS.md · 权限规则', { fill: 'var(--info-soft)', stroke: 'var(--info)', color: 'var(--info)', fs: 13, weight: 600 }) +
        K.arrowLine(140, 82, 220, 114, { mid: 'ah1', stroke: 'var(--accent)' }) +
        K.arrowLine(540, 82, 460, 114, { mid: 'ah2', stroke: 'var(--info)' }) +

        /* 中间核心层：Agent Harness 外壳 */
        K.box(40, 116, 600, 96, '', { fill: 'var(--accent-soft)', stroke: 'var(--accent)', rx: 12, sw: 2 }) +
        K.txt(340, 138, 'Agent Harness（宿主外壳：Cursor / Claude Code / Codex CLI 等）', {
          anchor: 'middle', fs: 13, weight: 700, fill: 'var(--accent-strong)'
        }) +
        K.box(62, 152, 130, 44, '提示词组装', { fill: 'var(--surface)', stroke: 'var(--accent)', fs: 12 }) +
        K.box(204, 152, 130, 44, '上下文压缩', { fill: 'var(--surface)', stroke: 'var(--accent)', fs: 12 }) +
        K.box(346, 152, 130, 44, '工具调用执行', { fill: 'var(--surface)', stroke: 'var(--accent)', fs: 12 }) +
        K.box(488, 152, 130, 44, '护栏与权限拦截', { fill: 'var(--warn-soft)', stroke: 'var(--warn)', color: 'var(--warn)', fs: 12 }) +

        /* 底层双向通信：原始 LLM 与真实工作区 */
        K.arrowLine(210, 214, 210, 240, { mid: 'ah3', stroke: 'var(--accent)', both: true }) +
        K.arrowLine(470, 214, 470, 240, { mid: 'ah4', stroke: 'var(--ok)', both: true }) +
        K.box(80, 242, 260, 48, '原始 LLM（无状态 · 纯文本推理）', { fill: 'var(--surface)', stroke: 'var(--line-strong)', fs: 12.5, weight: 600 }) +
        K.box(360, 242, 240, 48, '工作区 · 终端 · 外部 MCP', { fill: 'var(--ok-soft)', stroke: 'var(--ok)', color: 'var(--ok)', fs: 12.5, weight: 600 }) +

        /* 底部注记 */
        K.txt(340, 304, '规则文件、白名单与沙箱都是给 Harness 执行的——原始模型本身并不直接触碰磁盘', { anchor: 'middle', fs: 11.5 })
      )
    },

    /* 1. MCP 协议拓扑 */
    'vg-mcp-architecture': {
      title: 'MCP 协议拓扑：一个客户端统一连接多类外部工具',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        K.box(32, 86, 172, 136, '', { fill: 'var(--accent-soft)', stroke: 'var(--accent)', rx: 12, sw: 2 }) +
        K.txt(118, 120, 'Host 应用', { anchor: 'middle', fs: 13.5, weight: 700, fill: 'var(--accent-strong)' }) +
        K.txt(118, 142, 'IDE / 对话客户端', { anchor: 'middle', fs: 11.5 }) +
        K.box(50, 162, 136, 44, 'MCP Client', { fill: 'var(--surface)', stroke: 'var(--accent)', fs: 12.5, weight: 600 }) +

        K.txt(296, 136, '统一 JSON-RPC', { anchor: 'middle', fs: 11, fill: 'var(--accent-strong)' }) +
        K.txt(296, 154, 'stdio / SSE', { anchor: 'middle', fs: 10.5 }) +

        K.arrowLine(206, 184, 386, 68, { mid: 'mcp1', stroke: 'var(--accent)', both: true }) +
        K.arrowLine(206, 184, 386, 154, { mid: 'mcp2', stroke: 'var(--accent)', both: true }) +
        K.arrowLine(206, 184, 386, 240, { mid: 'mcp3', stroke: 'var(--accent)', both: true }) +

        K.box(390, 36, 256, 64, '', { fill: 'var(--surface)', stroke: 'var(--ok)', rx: 10 }) +
        K.txt(518, 63, 'MCP Server · 数据库', { anchor: 'middle', fs: 13, weight: 600, fill: 'var(--ok)' }) +
        K.txt(518, 84, '只读 SQL 查询 / 表结构 Tools', { anchor: 'middle', fs: 11 }) +

        K.box(390, 122, 256, 64, '', { fill: 'var(--surface)', stroke: 'var(--info)', rx: 10 }) +
        K.txt(518, 149, 'MCP Server · Git / 仓库', { anchor: 'middle', fs: 13, weight: 600, fill: 'var(--info)' }) +
        K.txt(518, 170, '读 Diff / 搜索提交 / PR 工具', { anchor: 'middle', fs: 11 }) +

        K.box(390, 208, 256, 64, '', { fill: 'var(--surface)', stroke: 'var(--warn)', rx: 10 }) +
        K.txt(518, 235, 'MCP Server · 文档 / API', { anchor: 'middle', fs: 13, weight: 600, fill: 'var(--warn)' }) +
        K.txt(518, 256, '外部工单 / 知识库 / 日历接口', { anchor: 'middle', fs: 11 }) +

        K.txt(340, 298, '像 USB-C 一样一次适配协议，无需为每个模型和每套工具重复写胶水代码', { anchor: 'middle', fs: 11.5 })
      )
    },

    /* 2. 上下文腐化曲线 */
    'vg-context-rot': {
      title: '上下文腐化：有效注意力随噪音累积衰减，压缩交接可复位',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        /* 坐标轴 */
        K.arrowLine(70, 252, 636, 252, { mid: 'crx', stroke: 'var(--line-strong)' }) +
        K.arrowLine(70, 252, 70, 32, { mid: 'cry', stroke: 'var(--line-strong)' }) +
        K.txt(630, 274, '会话轮次 / 上下文长度', { anchor: 'end', fs: 11.5 }) +
        K.txt(78, 44, '指令遵循度', { fs: 11.5 }) +
        /* 阈值虚线 */
        '<line x1="70" y1="150" x2="620" y2="150" stroke="var(--warn)" stroke-width="1" stroke-dasharray="5 5"/>' +
        K.txt(616, 144, '质量警戒线', { anchor: 'end', fs: 10.5, fill: 'var(--warn)' }) +
        /* 持续腐化曲线 */
        '<path d="M 76 62 C 170 68, 260 110, 360 170 C 440 212, 520 226, 616 232" fill="none" stroke="var(--danger)" stroke-width="3"/>' +
        K.txt(510, 214, '放任堆积：持续腐化', { anchor: 'middle', fs: 11.5, fill: 'var(--danger)', weight: 600 }) +
        /* 压缩/交接复位曲线 */
        '<path d="M 76 62 C 150 66, 220 96, 290 132 L 302 70 C 370 74, 440 100, 504 134 L 516 72 C 556 76, 590 88, 616 98" fill="none" stroke="var(--ok)" stroke-width="3"/>' +
        '<circle cx="290" cy="132" r="5" fill="var(--ok)"/>' +
        '<circle cx="504" cy="134" r="5" fill="var(--ok)"/>' +
        K.txt(296, 58, '压缩 / 交接复位', { anchor: 'middle', fs: 11, fill: 'var(--ok)', weight: 600 }) +
        K.txt(510, 58, '新开干净会话', { anchor: 'middle', fs: 11, fill: 'var(--ok)', weight: 600 }) +
        K.txt(340, 296, '窗口未爆满时噪音与旧尝试也已稀释注意力；阶段性总结交接比反复纠偏更高效', { anchor: 'middle', fs: 11.5 })
      )
    },

    /* 3. 子智能体隔离 */
    'vg-subagent-isolation': {
      title: '子智能体隔离：把重调研关在独立窗口，只回传精炼摘要',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        K.box(34, 48, 224, 210, '', { fill: 'var(--accent-soft)', stroke: 'var(--accent)', rx: 12, sw: 2 }) +
        K.txt(146, 76, '主智能体上下文（保持干净）', { anchor: 'middle', fs: 12.5, weight: 700, fill: 'var(--accent-strong)' }) +
        K.box(56, 94, 180, 36, '用户目标与核心约束', { fill: 'var(--surface)', stroke: 'var(--accent)', fs: 11.5 }) +
        K.box(56, 144, 180, 36, '1 页结论摘要（来自子代理）', { fill: 'var(--ok-soft)', stroke: 'var(--ok)', color: 'var(--ok)', fs: 11.5 }) +
        K.box(56, 194, 180, 40, '精准实施最小改动', { fill: 'var(--surface)', stroke: 'var(--line-strong)', fs: 12, weight: 600 }) +

        K.arrowLine(262, 112, 368, 92, { mid: 'sa1', stroke: 'var(--accent)' }) +
        K.txt(316, 86, '派发边界任务', { anchor: 'middle', fs: 10.5, fill: 'var(--accent-strong)' }) +
        K.arrowLine(368, 202, 262, 162, { mid: 'sa2', stroke: 'var(--ok)' }) +
        K.txt(316, 198, '仅回传结论', { anchor: 'middle', fs: 10.5, fill: 'var(--ok)' }) +

        K.box(372, 38, 274, 230, '', { fill: 'var(--surface-2)', stroke: 'var(--line-strong)', rx: 12, dash: '6 4' }) +
        K.txt(509, 66, '子智能体隔离窗口（只读沙盒）', { anchor: 'middle', fs: 12.5, weight: 700, fill: 'var(--text)' }) +
        K.box(396, 84, 226, 34, '翻阅 30 个源码文件', { fill: 'var(--surface)', stroke: 'var(--line-strong)', fs: 11.5 }) +
        K.box(396, 128, 226, 34, ' grep 调用链与历史提交', { fill: 'var(--surface)', stroke: 'var(--line-strong)', fs: 11.5 }) +
        K.box(396, 172, 226, 34, '过滤无效线索与冗长日志', { fill: 'var(--surface)', stroke: 'var(--line-strong)', fs: 11.5 }) +
        K.box(396, 218, 226, 34, '任务结束：原始噪音随窗口丢弃', { fill: 'var(--warn-soft)', stroke: 'var(--warn)', color: 'var(--warn)', fs: 11 }) +

        K.txt(340, 296, '把高消耗检索外包给独立上下文，主会话才能始终盯紧架构决策与验收标准', { anchor: 'middle', fs: 11.5 })
      )
    },

    /* 4. OAuth 2.0 授权码模式 */
    'vg-oauth2-flow': {
      title: 'OAuth 2.0 授权码模式：前端只碰临时 Code，后端安全换取 Token',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        K.box(36, 24, 146, 40, '用户 / 浏览器', { fill: 'var(--surface)', stroke: 'var(--accent)', fs: 12.5, weight: 600 }) +
        K.box(266, 24, 146, 40, '你的业务后端', { fill: 'var(--accent-soft)', stroke: 'var(--accent)', color: 'var(--accent-strong)', fs: 12.5, weight: 600 }) +
        K.box(498, 24, 146, 40, '授权服务器', { fill: 'var(--info-soft)', stroke: 'var(--info)', color: 'var(--info)', fs: 12.5, weight: 600 }) +
        '<line x1="109" y1="64" x2="109" y2="266" stroke="var(--line-strong)" stroke-dasharray="4 4"/>' +
        '<line x1="339" y1="64" x2="339" y2="266" stroke="var(--line-strong)" stroke-dasharray="4 4"/>' +
        '<line x1="571" y1="64" x2="571" y2="266" stroke="var(--line-strong)" stroke-dasharray="4 4"/>' +

        K.arrowLine(112, 98, 566, 98, { mid: 'oa1', stroke: 'var(--accent)' }) +
        K.txt(339, 90, '1. 跳转授权页登录并同意授权（带 state 防 CSRF）', { anchor: 'middle', fs: 11, fill: 'var(--text)' }) +

        K.arrowLine(566, 142, 112, 142, { mid: 'oa2', stroke: 'var(--info)' }) +
        K.txt(339, 134, '2. 重定向回业务地址，附带一次性短时 Code', { anchor: 'middle', fs: 11, fill: 'var(--info)' }) +

        K.arrowLine(112, 182, 334, 182, { mid: 'oa3', stroke: 'var(--accent)' }) +
        K.txt(224, 174, '3. 前端将 Code 交给后端', { anchor: 'middle', fs: 11, fill: 'var(--text)' }) +

        K.arrowLine(344, 218, 566, 218, { mid: 'oa4', stroke: 'var(--ok)', both: true }) +
        K.txt(455, 210, '4. 后端携带 Client Secret 换 Token', { anchor: 'middle', fs: 11, fill: 'var(--ok)' }) +

        K.arrowLine(334, 250, 112, 250, { mid: 'oa5', stroke: 'var(--ok)' }) +
        K.txt(224, 242, '建立 HttpOnly 登录会话', { anchor: 'middle', fs: 11, fill: 'var(--ok)' }) +

        K.txt(340, 294, 'Client Secret 与长期凭证只停留在服务端；绝不暴露到浏览器地址栏或前端代码', { anchor: 'middle', fs: 11.5 })
      )
    },

    /* 5. 熔断器三态状态机 */
    'vg-circuit-breaker': {
      title: '熔断器三态状态机：故障超限快速失败，冷却后半开试探',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        K.box(46, 110, 166, 76, '', { fill: 'var(--ok-soft)', stroke: 'var(--ok)', rx: 12, sw: 2 }) +
        K.txt(129, 140, 'Closed（闭合）', { anchor: 'middle', fs: 13.5, weight: 700, fill: 'var(--ok)' }) +
        K.txt(129, 164, '正常放行并统计错误率', { anchor: 'middle', fs: 11 }) +

        K.box(258, 34, 166, 76, '', { fill: 'var(--danger-soft)', stroke: 'var(--danger)', rx: 12, sw: 2 }) +
        K.txt(341, 64, 'Open（断开）', { anchor: 'middle', fs: 13.5, weight: 700, fill: 'var(--danger)' }) +
        K.txt(341, 88, '直接快速失败，保护下游', { anchor: 'middle', fs: 11 }) +

        K.box(468, 110, 166, 76, '', { fill: 'var(--warn-soft)', stroke: 'var(--warn)', rx: 12, sw: 2 }) +
        K.txt(551, 140, 'Half-Open（半开）', { anchor: 'middle', fs: 13.5, weight: 700, fill: 'var(--warn)' }) +
        K.txt(551, 164, '放行少量请求试探恢复', { anchor: 'middle', fs: 11 }) +

        K.arrowLine(158, 108, 254, 72, { mid: 'cb1', stroke: 'var(--danger)' }) +
        K.txt(182, 72, '错误率超阈值', { anchor: 'middle', fs: 11, fill: 'var(--danger)' }) +

        K.arrowLine(428, 72, 520, 108, { mid: 'cb2', stroke: 'var(--warn)' }) +
        K.txt(502, 72, '冷却时间到期', { anchor: 'middle', fs: 11, fill: 'var(--warn)' }) +

        K.arrowLine(466, 164, 216, 164, { mid: 'cb3', stroke: 'var(--ok)' }) +
        K.txt(341, 155, '试探连续成功 → 恢复放行', { anchor: 'middle', fs: 11, fill: 'var(--ok)' }) +

        K.arrowLine(496, 188, 376, 112, { mid: 'cb4', stroke: 'var(--danger)', dash: true }) +
        K.txt(456, 210, '试探失败 → 重新断开计时', { anchor: 'middle', fs: 11, fill: 'var(--danger)' }) +

        K.txt(340, 290, '像家里的空气开关：下游挂掉时立刻切断拖垮链路，避免重试风暴放大雪崩', { anchor: 'middle', fs: 11.5 })
      )
    },

    /* 6. XSS vs CSRF 左右对照 */
    'vg-xss-vs-csrf': {
      title: 'XSS 与 CSRF 核心差异对照',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        /* 左：XSS */
        K.box(26, 26, 300, 240, '', { fill: 'var(--surface)', stroke: 'var(--danger)', rx: 12, sw: 1.8 }) +
        K.txt(176, 54, 'XSS · 跨站脚本攻击', { anchor: 'middle', fs: 14, weight: 700, fill: 'var(--danger)' }) +
        K.txt(176, 74, '借「网站信任」在站内执行恶意代码', { anchor: 'middle', fs: 11 }) +
        K.box(52, 94, 248, 42, '输入含 script / onerror 未转义', { fill: 'var(--danger-soft)', stroke: 'var(--danger)', fs: 11.5 }) +
        K.arrowLine(176, 138, 176, 160, { mid: 'x1', stroke: 'var(--danger)' }) +
        K.box(52, 162, 248, 42, '恶意脚本在受害者浏览器运行', { fill: 'var(--surface-2)', stroke: 'var(--line-strong)', fs: 11.5 }) +
        K.txt(176, 232, '防御：默认转义 + 白名单净化', { anchor: 'middle', fs: 11.5, fill: 'var(--ok)', weight: 600 }) +
        K.txt(176, 250, '+ HttpOnly Cookie + CSP', { anchor: 'middle', fs: 11, fill: 'var(--ok)' }) +

        /* 右：CSRF */
        K.box(354, 26, 300, 240, '', { fill: 'var(--surface)', stroke: 'var(--warn)', rx: 12, sw: 1.8 }) +
        K.txt(504, 54, 'CSRF · 跨站请求伪造', { anchor: 'middle', fs: 14, weight: 700, fill: 'var(--warn)' }) +
        K.txt(504, 74, '借「浏览器自动带 Cookie」偷发请求', { anchor: 'middle', fs: 11 }) +
        K.box(380, 94, 248, 42, '受害者打开恶意外部页面', { fill: 'var(--warn-soft)', stroke: 'var(--warn)', fs: 11.5 }) +
        K.arrowLine(504, 138, 504, 160, { mid: 'c1', stroke: 'var(--warn)' }) +
        K.box(380, 162, 248, 42, '隐藏表单带 Cookie 冒名改数据', { fill: 'var(--surface-2)', stroke: 'var(--line-strong)', fs: 11.5 }) +
        K.txt(504, 232, '防御：SameSite Cookie + Origin', { anchor: 'middle', fs: 11.5, fill: 'var(--ok)', weight: 600 }) +
        K.txt(504, 250, '+ Anti-CSRF Token（禁 GET 写）', { anchor: 'middle', fs: 11, fill: 'var(--ok)' }) +

        K.txt(340, 294, '一句话区分：XSS 是坏代码钻进了你的站；CSRF 是别站借用你的登录态偷发请求', { anchor: 'middle', fs: 11.5 })
      )
    },

    /* 7. Git Worktree 并行工作树 */
    'vg-git-worktree': {
      title: 'Git Worktree：共享一份对象库，同时检出多个分支并行开发',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        K.box(210, 28, 260, 74, '', { fill: 'var(--accent-soft)', stroke: 'var(--accent)', rx: 12, sw: 2 }) +
        K.txt(340, 58, '共享 .git 对象库', { anchor: 'middle', fs: 14, weight: 700, fill: 'var(--accent-strong)' }) +
        K.txt(340, 82, '提交历史 / 索引元数据仅存一份', { anchor: 'middle', fs: 11 }) +

        K.arrowLine(260, 104, 120, 152, { mid: 'gw1', stroke: 'var(--accent)' }) +
        K.arrowLine(340, 104, 340, 152, { mid: 'gw2', stroke: 'var(--ok)' }) +
        K.arrowLine(420, 104, 560, 152, { mid: 'gw3', stroke: 'var(--warn)' }) +

        K.box(34, 156, 174, 96, '', { fill: 'var(--surface)', stroke: 'var(--accent)', rx: 10 }) +
        K.txt(121, 184, '../repo', { anchor: 'middle', fs: 13, weight: 700, fill: 'var(--accent-strong)' }) +
        K.txt(121, 208, '分支：main', { anchor: 'middle', fs: 11.5 }) +
        K.txt(121, 232, '保持干净基线 / 跑预览', { anchor: 'middle', fs: 10.5 }) +

        K.box(253, 156, 174, 96, '', { fill: 'var(--surface)', stroke: 'var(--ok)', rx: 10 }) +
        K.txt(340, 184, '../repo-feat', { anchor: 'middle', fs: 13, weight: 700, fill: 'var(--ok)' }) +
        K.txt(340, 208, '分支：feat/ui', { anchor: 'middle', fs: 11.5 }) +
        K.txt(340, 232, 'Agent A 独立开发', { anchor: 'middle', fs: 10.5 }) +

        K.box(472, 156, 174, 96, '', { fill: 'var(--surface)', stroke: 'var(--warn)', rx: 10 }) +
        K.txt(559, 184, '../repo-fix', { anchor: 'middle', fs: 13, weight: 700, fill: 'var(--warn)' }) +
        K.txt(559, 208, '分支：hotfix/bug', { anchor: 'middle', fs: 11.5 }) +
        K.txt(559, 232, 'Agent B 紧急修 Bug', { anchor: 'middle', fs: 10.5 }) +

        K.txt(340, 290, '不用反复 stash 或重复 clone；每个工作树检出不同分支，新提交彼此立刻可见', { anchor: 'middle', fs: 11.5 })
      )
    },

    /* 8. 预签名 URL 客户端直传 */
    'vg-presigned-url': {
      title: '预签名直传：大文件绕过业务服务器，安全直连对象存储',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        K.box(34, 96, 150, 92, '', { fill: 'var(--accent-soft)', stroke: 'var(--accent)', rx: 10, sw: 1.8 }) +
        K.txt(109, 134, '浏览器前端', { anchor: 'middle', fs: 13.5, weight: 700, fill: 'var(--accent-strong)' }) +
        K.txt(109, 158, '选择 200MB 文件', { anchor: 'middle', fs: 11 }) +

        K.box(264, 34, 156, 76, '', { fill: 'var(--surface)', stroke: 'var(--info)', rx: 10, sw: 1.8 }) +
        K.txt(342, 66, '业务后端 API', { anchor: 'middle', fs: 13, weight: 700, fill: 'var(--info)' }) +
        K.txt(342, 88, '持有主密钥（不外泄）', { anchor: 'middle', fs: 10.5 }) +

        K.box(494, 96, 152, 92, '', { fill: 'var(--ok-soft)', stroke: 'var(--ok)', rx: 10, sw: 1.8 }) +
        K.txt(570, 134, '对象存储', { anchor: 'middle', fs: 13.5, weight: 700, fill: 'var(--ok)' }) +
        K.txt(570, 158, 'S3 / OSS / R2', { anchor: 'middle', fs: 11 }) +

        K.arrowLine(186, 114, 260, 74, { mid: 'ps1', stroke: 'var(--info)' }) +
        K.txt(198, 72, '1. 申请签名', { anchor: 'middle', fs: 10.5, fill: 'var(--info)' }) +

        K.arrowLine(260, 96, 186, 136, { mid: 'ps2', stroke: 'var(--info)', dash: true }) +
        K.txt(238, 136, '2. 返回 5min URL', { anchor: 'middle', fs: 10.5, fill: 'var(--info)' }) +

        K.arrowLine(188, 174, 490, 174, { mid: 'ps3', stroke: 'var(--ok)' }) +
        K.txt(340, 166, '3. 携带临时签名直接 PUT 大文件（省掉双倍带宽）', { anchor: 'middle', fs: 11, fill: 'var(--ok)', weight: 600 }) +

        K.box(170, 218, 340, 42, '4. 上传完成 → 通知后端核验元数据并入库', { fill: 'var(--surface-2)', stroke: 'var(--line-strong)', fs: 11.5 }) +

        K.txt(340, 294, '签名限定路径、HTTP 方法与过期时间，既避免密钥泄露也解放业务机带宽', { anchor: 'middle', fs: 11.5 })
      )
    },

    /* 9. SSR 水合流程 */
    'vg-hydration-flow': {
      title: 'SSR 水合流程：先秒开静态 HTML，再由 JS 注水激活交互',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        K.box(30, 80, 140, 110, '', { fill: 'var(--surface)', stroke: 'var(--info)', rx: 10, sw: 1.8 }) +
        K.txt(100, 116, '1. 服务端渲染', { anchor: 'middle', fs: 12.5, weight: 700, fill: 'var(--info)' }) +
        K.txt(100, 142, '直出完整 HTML', { anchor: 'middle', fs: 11 }) +
        K.txt(100, 164, '可见但不可点', { anchor: 'middle', fs: 10.5, fill: 'var(--warn)' }) +

        K.arrowLine(174, 135, 206, 135, { mid: 'hy1', stroke: 'var(--accent)' }) +

        K.box(210, 80, 140, 110, '', { fill: 'var(--accent-soft)', stroke: 'var(--accent)', rx: 10, sw: 1.8 }) +
        K.txt(280, 116, '2. 拉取前端 JS', { anchor: 'middle', fs: 12.5, weight: 700, fill: 'var(--accent-strong)' }) +
        K.txt(280, 142, '浏览器并行下载', { anchor: 'middle', fs: 11 }) +
        K.txt(280, 164, '执行组件代码', { anchor: 'middle', fs: 10.5 }) +

        K.arrowLine(354, 135, 386, 135, { mid: 'hy2', stroke: 'var(--accent)' }) +

        K.box(390, 80, 140, 110, '', { fill: 'var(--surface)', stroke: 'var(--accent)', rx: 10, sw: 1.8 }) +
        K.txt(460, 116, '3. 注水（Hydrate）', { anchor: 'middle', fs: 12.5, weight: 700, fill: 'var(--accent-strong)' }) +
        K.txt(460, 142, '复用已有 DOM', { anchor: 'middle', fs: 11 }) +
        K.txt(460, 164, '绑定事件与状态', { anchor: 'middle', fs: 10.5 }) +

        K.arrowLine(534, 135, 560, 135, { mid: 'hy3', stroke: 'var(--ok)' }) +

        K.box(564, 80, 88, 110, '', { fill: 'var(--ok-soft)', stroke: 'var(--ok)', rx: 10, sw: 2 }) +
        K.txt(608, 128, '完全', { anchor: 'middle', fs: 12.5, weight: 700, fill: 'var(--ok)' }) +
        K.txt(608, 150, '可交互', { anchor: 'middle', fs: 12.5, weight: 700, fill: 'var(--ok)' }) +

        K.box(100, 218, 480, 42, '常见报错：两端渲染结果不一致（Date.now / Math.random / 读 window）→ Hydration mismatch', {
          fill: 'var(--danger-soft)', stroke: 'var(--danger)', color: 'var(--danger)', fs: 11
        }) +

        K.txt(340, 294, '让首屏渲染保持确定性，把浏览器专属逻辑推迟到客户端挂载后执行即可避免不匹配', { anchor: 'middle', fs: 11.5 })
      )
    },

    /* 10. 多租户三种隔离模型 */
    'vg-multi-tenancy': {
      title: '多租户架构：三种数据隔离模式的隔离度与成本权衡',
      viewBox: '0 0 680 310',
      svg: K.svgRoot('0 0 680 310',
        /* 共享表 */
        K.box(30, 40, 190, 190, '', { fill: 'var(--surface)', stroke: 'var(--ok)', rx: 12, sw: 1.8 }) +
        K.txt(125, 68, '1. 共享库共享表', { anchor: 'middle', fs: 13, weight: 700, fill: 'var(--ok)' }) +
        K.box(52, 88, 146, 86, '', { fill: 'var(--surface-2)', stroke: 'var(--line-strong)', rx: 6 }) +
        K.txt(125, 114, 'tenant_id = A', { anchor: 'middle', fs: 11, fill: 'var(--accent-strong)' }) +
        K.txt(125, 136, 'tenant_id = B', { anchor: 'middle', fs: 11, fill: 'var(--info)' }) +
        K.txt(125, 158, 'tenant_id = C', { anchor: 'middle', fs: 11, fill: 'var(--warn)' }) +
        K.txt(125, 200, '成本最低 · 需防漏条件', { anchor: 'middle', fs: 10.5 }) +

        /* 独立 Schema */
        K.box(245, 40, 190, 190, '', { fill: 'var(--surface)', stroke: 'var(--info)', rx: 12, sw: 1.8 }) +
        K.txt(340, 68, '2. 共享库独立 Schema', { anchor: 'middle', fs: 13, weight: 700, fill: 'var(--info)' }) +
        K.box(267, 88, 146, 26, 'schema_a', { fill: 'var(--accent-soft)', stroke: 'var(--accent)', fs: 11, rx: 4 }) +
        K.box(267, 120, 146, 26, 'schema_b', { fill: 'var(--info-soft)', stroke: 'var(--info)', fs: 11, rx: 4 }) +
        K.box(267, 152, 146, 26, 'schema_c', { fill: 'var(--warn-soft)', stroke: 'var(--warn)', fs: 11, rx: 4 }) +
        K.txt(340, 200, '隔离与成本均衡', { anchor: 'middle', fs: 10.5 }) +

        /* 独立数据库 */
        K.box(460, 40, 190, 190, '', { fill: 'var(--surface)', stroke: 'var(--accent)', rx: 12, sw: 1.8 }) +
        K.txt(555, 68, '3. 租户独立数据库', { anchor: 'middle', fs: 13, weight: 700, fill: 'var(--accent-strong)' }) +
        K.box(482, 88, 42, 86, 'DB A', { fill: 'var(--accent-soft)', stroke: 'var(--accent)', fs: 11, rx: 6 }) +
        K.box(534, 88, 42, 86, 'DB B', { fill: 'var(--info-soft)', stroke: 'var(--info)', fs: 11, rx: 6 }) +
        K.box(586, 88, 42, 86, 'DB C', { fill: 'var(--warn-soft)', stroke: 'var(--warn)', fs: 11, rx: 6 }) +
        K.txt(555, 200, '隔离最强 · 运维最贵', { anchor: 'middle', fs: 10.5 }) +

        /* 底部趋势箭头 */
        K.arrowLine(80, 256, 600, 256, { mid: 'mt1', stroke: 'var(--accent)' }) +
        K.txt(80, 276, '成本低 / 运维轻', { fs: 11, fill: 'var(--ok)' }) +
        K.txt(600, 276, '物理隔离强 / 合规高', { anchor: 'end', fs: 11, fill: 'var(--accent-strong)' }) +
        K.txt(340, 298, '中小 SaaS 通常从共享表 + 中间件强制 tenant_id 与行级安全起步', { anchor: 'middle', fs: 11.5 })
      )
    }
  });
})(window);
