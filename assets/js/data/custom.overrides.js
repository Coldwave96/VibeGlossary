/* ============================================================
   custom.overrides.js · 上游词条非侵入式覆写补丁
   在不改动 assets/js/data/terms.*.js 的前提下，为高频词条追加
   更实用的 Vibe Coding 沟通句式（talk.good）或别名（aliases）。
   挂载：window.STD_TERM_OVERRIDES / window.STD_APPLY_OVERRIDES
   ============================================================ */
(function (W) {
  'use strict';

  W.STD_TERM_OVERRIDES = {
    /* ---------- AI 核心高频 ---------- */
    'llm': {
      appendGood: [
        '只依据我贴出的真实代码与报错输出作答；遇到未提供的实现细节请直接标注未知，不要凭猜测补全 API。'
      ]
    },
    'token': {
      appendGood: [
        '请控制输出精简：直接给出改动 Diff 和 3 条以内关键说明，不要重复粘贴未修改的文件全文。'
      ]
    },
    'context-window': {
      appendGood: [
        '当前对话已较长，请先把已确认的架构决策与待办清单总结为 10 行以内的交接摘要，我们新开会话继续。'
      ]
    },
    'prompt-engineering': {
      appendGood: [
        '请按固定格式回复：1) 改动文件清单；2) 关键风险点；3) 验证命令与预期输出；不要展开无关科普。'
      ]
    },
    'rag': {
      appendGood: [
        '回答时必须标明引用的文档片段来源；如果检索结果里没有直接依据，就明确回复资料不足而非自行发挥。'
      ]
    },
    'agent': {
      appendGood: [
        '将此目标拆成只读调研、修改实施、测试验证三步；遇到外部写入或删除动作前先停下来征求确认。'
      ]
    },
    'mcp': {
      appendGood: [
        '为该外部服务封装 MCP Tool 时，给每个工具提供清晰的参数 Schema 和错误返回，并默认使用最小只读权限。'
      ],
      visual: {
        kind: 'svg',
        id: 'vg-mcp-architecture',
        caption: 'MCP 协议拓扑：一个客户端统一连接多类外部工具'
      }
    },
    'hallucination': {
      appendGood: [
        '涉及第三方库方法名、CLI 参数或版本号时，请先查阅本地 node_modules 或官方文档确认，不要凭记忆编写。'
      ]
    },

    /* ---------- 前端核心高频 ---------- */
    'dom': {
      appendGood: [
        '更新列表时优先复用稳定容器或批量拼接 HTML 一次注入，避免在循环里逐条查询和读写 DOM 布局属性。'
      ]
    },
    'component': {
      appendGood: [
        '把该模块拆成无副作用的展示组件和状态容器；对外只暴露必要的 props 和事件回调，保持职责单一。'
      ]
    },
    'state': {
      appendGood: [
        '区分服务端缓存状态、页面 URL 状态和临时 UI 状态；能由现有状态派生的值不要单独再存一份 state。'
      ]
    },
    'spa': {
      appendGood: [
        '切换视图时务必执行清理函数释放事件监听与定时器，并同步更新页面标题和滚动位置。'
      ]
    },
    'cors': {
      appendGood: [
        '跨域报错请先区分是本地开发代理配置问题还是服务端响应头缺失；不要建议用户关闭浏览器安全检查作为方案。'
      ]
    },
    'promise-async-await': {
      appendGood: [
        '互相独立的异步请求请用 Promise.all 并行发起，并明确处理超时、失败降级与加载态复位。'
      ]
    },
    'debounce-throttle': {
      appendGood: [
        '搜索框输入联想使用 150ms 防抖避免无效请求，滚动监听与窗口缩放使用节流或 requestAnimationFrame 控制频率。'
      ],
      visual: {
        kind: 'anim',
        id: 'vg-debounce-throttle',
        caption: '防抖 vs 节流：相同连续输入下的触发节奏对比'
      }
    },
    'race-condition': {
      appendGood: [
        '快速切换筛选条件时，使用 AbortController 或递增请求序号丢弃过期响应，避免旧数据覆盖新结果。'
      ]
    },

    /* ---------- 图解与动画非侵入式挂载示例 ---------- */
    'agent-harness': {
      visual: {
        kind: 'svg',
        id: 'vg-agent-harness',
        caption: 'Agent Harness：宿主外壳与原始模型的职责分层'
      }
    },
    'tool-use-loop': {
      visual: {
        kind: 'anim',
        id: 'vg-tool-use-loop',
        caption: '工具调用循环：思考 → 调工具 → 观察 → 收敛'
      }
    },

    /* ---------- 第二波 SVG 图解挂载（+9；mcp 已合并于上方） ---------- */
    'context-rot': {
      visual: {
        kind: 'svg',
        id: 'vg-context-rot',
        caption: '上下文腐化：有效注意力随噪音堆积衰减，压缩交接可复位'
      }
    },
    'subagent': {
      visual: {
        kind: 'svg',
        id: 'vg-subagent-isolation',
        caption: '子智能体隔离：重调研留在独立窗口，主会话仅接收精炼摘要'
      }
    },
    'oauth2': {
      visual: {
        kind: 'svg',
        id: 'vg-oauth2-flow',
        caption: 'OAuth 2.0 授权码模式：前端只碰 Code，后端安全换取 Token'
      }
    },
    'circuit-breaker': {
      visual: {
        kind: 'svg',
        id: 'vg-circuit-breaker',
        caption: '熔断器三态状态机：闭合 → 断开 → 半开试探'
      }
    },
    'xss': {
      visual: {
        kind: 'svg',
        id: 'vg-xss-vs-csrf',
        caption: 'XSS 与 CSRF 核心攻击路径与防御对照'
      }
    },
    'git-worktree': {
      visual: {
        kind: 'svg',
        id: 'vg-git-worktree',
        caption: 'Git Worktree：共享对象库同时检出多个分支并行目录'
      }
    },
    'presigned-url': {
      visual: {
        kind: 'svg',
        id: 'vg-presigned-url',
        caption: '预签名直传：大文件绕过业务服务器安全直连对象存储'
      }
    },
    'hydration': {
      visual: {
        kind: 'svg',
        id: 'vg-hydration-flow',
        caption: 'SSR 水合流程：静态 HTML 秒开后由 JS 注水激活交互'
      }
    },
    'multi-tenancy': {
      visual: {
        kind: 'svg',
        id: 'vg-multi-tenancy',
        caption: '多租户三种数据隔离模型的成本与隔离度权衡'
      }
    },

    /* ---------- 第二波概念动画挂载（+7；debounce-throttle 已合并于上方） ---------- */
    'optimistic-ui': {
      visual: {
        kind: 'anim',
        id: 'vg-optimistic-ui',
        caption: '乐观更新：先点亮 UI，再静默确认或失败回滚'
      }
    },
    'virtual-list': {
      visual: {
        kind: 'anim',
        id: 'vg-virtual-list',
        caption: '虚拟列表：视口滑动始终只复用少数 DOM 节点'
      }
    },
    'focus-trap': {
      visual: {
        kind: 'anim',
        id: 'vg-focus-trap',
        caption: '焦点陷阱：键盘 Tab 焦点锁定在弹窗内闭环'
      }
    },
    'long-polling': {
      visual: {
        kind: 'anim',
        id: 'vg-sse-vs-ws-poll',
        caption: '长轮询 / SSE / WebSocket 传输方向对比'
      }
    },
    'retry-backoff': {
      visual: {
        kind: 'anim',
        id: 'vg-retry-backoff',
        caption: '指数退避重试：失败间隔逐次拉长避免重试风暴'
      }
    },
    'rebase': {
      visual: {
        kind: 'anim',
        id: 'vg-git-rebase',
        caption: 'Git Rebase：把分支提交重放到主干最新基底之后'
      }
    },
    'context-compaction': {
      visual: {
        kind: 'anim',
        id: 'vg-context-compaction',
        caption: '上下文压缩：将多块旧记录压为精炼摘要释放空间'
      }
    }
  };

  /** 幂等合入覆写补丁（前端 data.js 与 Node 工具共用） */
  W.STD_APPLY_OVERRIDES = function applyOverrides(terms, overrides) {
    if (!Array.isArray(terms) || !overrides) return;
    terms.forEach(function (t) {
      if (!t || !t.id) return;
      var ov = overrides[t.id];
      if (!ov) return;
      if (typeof ov.summary === 'string' && ov.summary.trim()) {
        t.summary = ov.summary.trim();
      }
      if (Array.isArray(ov.appendAliases) && ov.appendAliases.length) {
        t.aliases = Array.isArray(t.aliases) ? t.aliases : [];
        ov.appendAliases.forEach(function (a) {
          if (a && t.aliases.indexOf(a) === -1) t.aliases.push(a);
        });
      }
      if (Array.isArray(ov.appendGood) && ov.appendGood.length) {
        t.talk = t.talk || {};
        t.talk.good = Array.isArray(t.talk.good) ? t.talk.good : [];
        ov.appendGood.forEach(function (g) {
          if (g && t.talk.good.indexOf(g) === -1) t.talk.good.push(g);
        });
      }
      if (ov.visual && typeof ov.visual === 'object') {
        t.visual = ov.visual;
      }
    });
  };
})(window);
