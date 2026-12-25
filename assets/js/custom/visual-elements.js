/* ============================================================
   custom/visual-elements.js · VibeGlossary 自定义前端元素图鉴（vg- 命名空间）
   新增分组与元素全部使用 `vg-` 前缀，样式隔离在 assets/css/custom-gallery.css。
   ============================================================ */
(function (W) {
  'use strict';

  var EXT = W.STD_EXT;
  if (!EXT) return;

  var ic = EXT.ic;
  var I = {
    spark: ic('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>'),
    paperclip: ic('<path d="m21.4 11.1-8.5 8.5a6 6 0 0 1-8.5-8.5l8.5-8.5a4 4 0 0 1 5.7 5.7l-8.5 8.5a2 2 0 0 1-2.8-2.8l7.8-7.8"/>'),
    send: ic('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>'),
    chevD: ic('<path d="m6 9 6 6 6-6"/>'),
    at: ic('<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>')
  };

  EXT.addVisualGroup({
    id: 'vg-ai-ui',
    name: 'AI 交互',
    en: 'AI Interaction',
    desc: '生成式 AI 产品里高频出现的专属界面构件：输入栏、思考链折叠区等，拿着规范名称让 AI 搭对话界面一次到位。',
    items: [
      {
        id: 'vg-prompt-bar',
        name: '提示词输入栏',
        en: 'Prompt Bar / Composer',
        aliases: ['对话框输入栏', 'AI 输入框', 'Composer', '指令输入框'],
        desc: 'AI 产品核心输入控件：多行自适应文本域搭配附件、@引用、模式切换与发送/停止按钮。常见约束是 Enter 发送、Shift+Enter 换行，生成中切换为停止按钮。',
        demo: 'vg-prompt-bar',
        term: 'prompt-engineering'
      },
      {
        id: 'vg-thinking-trace',
        name: '思考过程折叠块',
        en: 'Thinking Trace',
        aliases: ['推理折叠区', 'Thought Process', '思考链展示'],
        desc: '用于收纳推理模型中间思考步骤的可折叠面板：流式生成时展开或显示动态耗时，完成后自动收起只突出最终结论，避免冗长推导淹没正文。',
        demo: 'vg-thinking-trace',
        term: 'reasoning-model'
      },
      {
        id: 'vg-chat-bubble',
        name: '对话气泡流',
        en: 'Chat Bubble Stream',
        aliases: ['AI 对话气泡', '消息流', 'Streaming Message'],
        desc: '区分用户与 AI 角色的对话消息容器：用户通常右对齐胶囊底，AI 左对齐铺开支持代码块与表格，流式结束时在底部挂载复制、重新生成、赞踩等操作条。',
        demo: 'vg-chat-bubble',
        term: 'streaming-response'
      },
      {
        id: 'vg-citation-chip',
        name: '引用来源角标',
        en: 'Citation Chip',
        aliases: ['出处角标', 'RAG 引用标签', 'Source Chip'],
        desc: '把生成内容锚定到可核验资料的行内编号角标与底部来源列表：点击编号可高亮对应出处片段，是缓解 AI 幻觉、建立用户信任的核心 UI 模式。',
        demo: 'vg-citation-chip',
        term: 'rag'
      },
      {
        id: 'vg-artifact-pane',
        name: '侧边产物画布',
        en: 'Artifact Canvas',
        aliases: ['Artifacts 分屏', '代码预览工作区', 'Side Canvas'],
        desc: '把长文档、代码或可视化预览从线性聊天流中抽离到右侧独立分屏面板，支持版本切换与单独编辑，避免用户在超长对话里反复向上翻找。',
        demo: 'vg-artifact-pane',
        term: 'coding-agent'
      },
      {
        id: 'vg-diff-viewer',
        name: '代码差异视图',
        en: 'Diff Viewer',
        aliases: ['改动对比', '红绿 Diff', 'Inline Diff'],
        desc: '借鉴 Git 的红删绿增行号对照视图，用于在 AI 修改文件后清晰展示新增与删除行，并支持逐块接受或拒绝而非盲目覆盖整个文件。',
        demo: 'vg-diff-viewer',
        term: 'git-diff'
      },
      {
        id: 'vg-approval-card',
        name: '人工审批卡',
        en: 'Approval Card',
        aliases: ['HITL 审批', '确认执行卡', 'Human-in-the-Loop'],
        desc: '智能体在执行删除、发信、推送等高风险动作前暂停弹出的确认卡：必须展示具体命令或影响预览，并提供明确批准与拒绝按钮，防止盲目连点。',
        demo: 'vg-approval-card',
        term: 'guardrails'
      },
      {
        id: 'vg-starter-prompts',
        name: '快捷提示卡',
        en: 'Starter Prompts',
        aliases: ['开场示例卡', '推荐指令卡', 'Prompt Chips'],
        desc: '空会话首屏展示的 2~4 张示例指令卡片，点击即可填入或直接发送，帮用户立刻知道这个 AI 擅长什么、该怎么开口提问。',
        demo: 'vg-starter-prompts',
        term: 'onboarding'
      }
    ]
  });

  /* ---------- 向已有上游分组追加高频刚需控件（zero-conflict） ---------- */

  EXT.appendVisualItems('basics', [
    {
      id: 'vg-segmented-control',
      name: '分段控制器',
      en: 'Segmented Control',
      aliases: ['分段切换', '胶囊切换', 'Segmented Tabs'],
      desc: '把 2~4 个互斥视图或统计口径放进同一个浅底轨道，选中项像白色滑块一样高亮移动。适合「日/周/月」「列表/网格」，与带下划线的 Tabs 形成视觉区分。',
      demo: 'vg-segmented-control',
      term: 'tabs'
    },
    {
      id: 'vg-kbd-shortcut',
      name: '快捷键徽标',
      en: 'Keyboard Shortcut',
      aliases: ['键帽提示', 'Kbd 提示', 'Shortcut Hint'],
      desc: '以微小立体键帽样式（如 Ctrl+K、Esc、/）附着在按钮或菜单右侧，在不占空间的前提下持续教会用户高效键盘路径。',
      demo: 'vg-kbd-shortcut',
      term: 'command-palette'
    }
  ]);

  EXT.appendVisualItems('form', [
    {
      id: 'vg-otp-input',
      name: '验证码分格输入',
      en: 'OTP Input',
      aliases: ['分格验证码', 'PIN 输入框', 'One-Time Password'],
      desc: '把 4~6 位数字验证码拆成独立等宽方格，支持输入自动跳格、退格回跳、整串粘贴自动分配与当前聚焦格高亮。',
      demo: 'vg-otp-input',
      term: 'text-input'
    },
    {
      id: 'vg-combobox',
      name: '可搜索下拉框',
      en: 'Combobox',
      aliases: ['联想选择器', 'Autocomplete Select', '可过滤下拉'],
      desc: '把文本输入与下拉选择合二为一：选项超过 10 个时允许边打字边模糊过滤，支持键盘上下键高亮与回车选中，带已选勾选标记。',
      demo: 'vg-combobox',
      term: 'select-dropdown'
    },
    {
      id: 'vg-color-picker',
      name: '取色器',
      en: 'Color Picker',
      aliases: ['颜色选择器', '色板控件', 'Swatch Picker'],
      desc: '供用户选择主题色或标签色的控件，通常由快捷预设色点、实时预览色块和可编辑的 Hex 十六进制输入框组成。',
      demo: 'vg-color-picker',
      term: 'primary-color'
    }
  ]);

  EXT.appendVisualItems('data', [
    {
      id: 'vg-kanban-board',
      name: '看板列',
      en: 'Kanban Board',
      aliases: ['任务看板', '状态分栏', 'Trello 看板'],
      desc: '按状态（待办 / 进行中 / 已完成）横向分列、纵向堆叠任务卡片的视图，每列标题带计数徽标，常搭配拖拽跨列流转使用。',
      demo: 'vg-kanban-board',
      term: 'drag-and-drop'
    },
    {
      id: 'vg-code-block',
      name: '代码展示块',
      en: 'Code Block',
      aliases: ['代码块', '高亮代码框', 'Snippet Box'],
      desc: '技术文档与 AI 对话标配容器：顶部标明语言或文件名并配一键复制按钮，正文等宽字体配可选行号，超宽时内部横向滚动不撑破页面。',
      demo: 'vg-code-block',
      term: 'typography'
    }
  ]);

  EXT.appendVisualItems('overlay', [
    {
      id: 'vg-context-menu',
      name: '右键上下文菜单',
      en: 'Context Menu',
      aliases: ['快捷菜单', '右键菜单', 'Right-Click Menu'],
      desc: '在特定元素上右键（或长按）弹出的精准菜单：按分组用细线分隔，右侧附带快捷键提示，删除等危险操作沉底并用警示色区分。',
      demo: 'vg-context-menu',
      term: 'dropdown-menu'
    }
  ]);

  EXT.registerVisualDemos({
    'vg-prompt-bar': function () {
      return '' +
        '<div class="vd-vg-prompt">' +
          '<div class="vd-vg-prompt-ctx">' +
            '<span class="vd-vg-chip">' + I.at + 'views.js</span>' +
            '<span class="vd-vg-chip">' + I.spark + '规划模式</span>' +
          '</div>' +
          '<div class="vd-vg-prompt-input">帮我排查筛选状态重复触发的原因，先列方案再改代码…</div>' +
          '<div class="vd-vg-prompt-bar">' +
            '<div class="vd-vg-prompt-tools">' +
              '<span class="vd-vg-tool-btn">' + I.paperclip + '</span>' +
              '<span class="vd-vg-tool-hint">Enter 发送 · Shift+Enter 换行</span>' +
            '</div>' +
            '<span class="vd-vg-send-btn">' + I.send + '发送</span>' +
          '</div>' +
        '</div>';
    },
    'vg-thinking-trace': function () {
      return '' +
        '<div class="vd-vg-think">' +
          '<div class="vd-vg-think-head">' +
            '<span class="vd-vg-think-dot"></span>' +
            '<strong>已完成思考</strong>' +
            '<span class="vd-vg-think-meta">耗时 2.4s · 3 步</span>' +
            '<span class="vd-vg-think-chev">' + I.chevD + '</span>' +
          '</div>' +
          '<ol class="vd-vg-think-steps">' +
            '<li>检查上游 registry 与自定义脚本加载顺序</li>' +
            '<li>确认 vg- 前缀隔离与 Facets 重算逻辑</li>' +
            '<li>生成最小改动实施计划与校验命令</li>' +
          '</ol>' +
          '<p class="vd-vg-think-ans">结论：将扩展注册表独立为 custom/registry.js，上游文件保持零改动。</p>' +
        '</div>';
    },
    'vg-chat-bubble': function () {
      return '' +
        '<div class="vd-vg-chat">' +
          '<div class="vd-vg-msg-user">帮我用一句话解释幂等性</div>' +
          '<div class="vd-vg-msg-ai">' +
            '<p>同一个请求执行 1 次和执行 10 次，对系统最终状态产生的影响完全相同。</p>' +
            '<div class="vd-vg-msg-bar"><span>复制</span><span>重试</span><span>有帮助</span></div>' +
          '</div>' +
        '</div>';
    },
    'vg-citation-chip': function () {
      return '' +
        '<div class="vd-vg-cite">' +
          '<p>在 Actions 发布源下，仓库根目录的 CNAME 文件会被忽略<sup class="vd-vg-sup">1</sup>，请在 Pages 设置页填写自定义域名并开启强制 HTTPS<sup class="vd-vg-sup">2</sup>。</p>' +
          '<div class="vd-vg-sources">' +
            '<span class="vd-vg-src-chip"><b>1</b> GitHub Docs · Pages</span>' +
            '<span class="vd-vg-src-chip"><b>2</b> RFC · TLS 配置</span>' +
          '</div>' +
        '</div>';
    },
    'vg-artifact-pane': function () {
      return '' +
        '<div class="vd-vg-artifact">' +
          '<div class="vd-vg-art-chat">' +
            '<span class="vd-vg-art-line">已生成导航组件代码</span>' +
            '<span class="vd-vg-art-line is-short">右侧可预览与复制 →</span>' +
          '</div>' +
          '<div class="vd-vg-art-canvas">' +
            '<div class="vd-vg-art-head"><span>Navbar.tsx</span><em>v2 · 预览</em></div>' +
            '<div class="vd-vg-art-body">' +
              '<i class="vd-vg-sk is-w60"></i>' +
              '<i class="vd-vg-sk is-w90"></i>' +
              '<i class="vd-vg-sk is-w75"></i>' +
            '</div>' +
          '</div>' +
        '</div>';
    },
    'vg-diff-viewer': function () {
      return '' +
        '<div class="vd-vg-diff">' +
          '<div class="vd-vg-diff-head"><span>router.js</span><span class="vd-vg-diff-acts"><b class="is-ok">接受</b><b>拒绝</b></span></div>' +
          '<div class="vd-vg-diff-line"><em>14</em>  container.innerHTML = view.html;</div>' +
          '<div class="vd-vg-diff-line is-del"><em>15</em>- view.mount(container);</div>' +
          '<div class="vd-vg-diff-line is-add"><em>15</em>+ currentCleanup = view.mount(container);</div>' +
        '</div>';
    },
    'vg-approval-card': function () {
      return '' +
        '<div class="vd-vg-approve">' +
          '<div class="vd-vg-approve-head">⚠ 待确认的高风险操作</div>' +
          '<div class="vd-vg-approve-cmd">git push --force origin sync/upstream</div>' +
          '<p class="vd-vg-approve-note">将覆盖远程 sync/upstream 分支上的历史提交</p>' +
          '<div class="vd-vg-approve-btns"><span class="vd-vg-btn-reject">拒绝</span><span class="vd-vg-btn-ok">批准执行</span></div>' +
        '</div>';
    },
    'vg-starter-prompts': function () {
      return '' +
        '<div class="vd-vg-starters">' +
          '<div class="vd-vg-starter"><strong>排查报错</strong><span>贴日志定位最小改动方案</span></div>' +
          '<div class="vd-vg-starter"><strong>生成单测</strong><span>覆盖核心路径与边界输入</span></div>' +
          '<div class="vd-vg-starter"><strong>解释架构</strong><span>画清模块分工与数据流向</span></div>' +
        '</div>';
    },
    'vg-segmented-control': function () {
      return '' +
        '<div class="vd-vg-seg-wrap">' +
          '<div class="vd-vg-seg"><span class="is-active">日</span><span>周</span><span>月</span><span>年</span></div>' +
          '<div class="vd-vg-seg"><span>列表</span><span class="is-active">网格</span></div>' +
        '</div>';
    },
    'vg-kbd-shortcut': function () {
      return '' +
        '<div class="vd-vg-kbd-row">' +
          '<span class="vd-vg-kbd-item">快速搜索 <kbd>⌘</kbd><kbd>K</kbd></span>' +
          '<span class="vd-vg-kbd-item">上一条 <kbd>[</kbd></span>' +
          '<span class="vd-vg-kbd-item">关闭弹窗 <kbd>Esc</kbd></span>' +
        '</div>';
    },
    'vg-otp-input': function () {
      return '' +
        '<div class="vd-vg-otp">' +
          '<span>4</span><span>8</span><span>2</span><span class="is-focus">|</span><span></span><span></span>' +
        '</div>';
    },
    'vg-combobox': function () {
      return '' +
        '<div class="vd-vg-combo">' +
          '<div class="vd-vg-combo-in">react<em>▾</em></div>' +
          '<ul class="vd-vg-combo-list">' +
            '<li class="is-active">React Aria <b>✓</b></li>' +
            '<li>React Router</li>' +
            '<li>Preact</li>' +
          '</ul>' +
        '</div>';
    },
    'vg-color-picker': function () {
      return '' +
        '<div class="vd-vg-color">' +
          '<div class="vd-vg-swatches">' +
            '<i class="is-active" style="background:#3151d8"></i>' +
            '<i style="background:#0e7490"></i>' +
            '<i style="background:#15803d"></i>' +
            '<i style="background:#b45309"></i>' +
            '<i style="background:#be2b3c"></i>' +
          '</div>' +
          '<div class="vd-vg-hex"><i style="background:#3151d8"></i><span>#3151D8</span></div>' +
        '</div>';
    },
    'vg-kanban-board': function () {
      return '' +
        '<div class="vd-vg-kanban">' +
          '<div class="vd-vg-kb-col"><h5>待办 <em>2</em></h5><div>校验脚本扩容</div><div>补齐对比动画</div></div>' +
          '<div class="vd-vg-kb-col is-doing"><h5>进行中 <em>1</em></h5><div>扩展图鉴素材</div></div>' +
          '<div class="vd-vg-kb-col"><h5>已完成 <em>1</em></h5><div>主题配色切换</div></div>' +
        '</div>';
    },
    'vg-code-block': function () {
      return '' +
        '<div class="vd-vg-code">' +
          '<div class="vd-vg-code-head"><span>bash</span><em>复制</em></div>' +
          '<div class="vd-vg-code-body"><div><i>1</i>node tools/validate.js</div><div><i>2</i>node tools/smoke.js</div><div><i>3</i>node tools/export-agent.js</div></div>' +
        '</div>';
    },
    'vg-context-menu': function () {
      return '' +
        '<div class="vd-vg-ctx">' +
          '<div class="vd-vg-ctx-item">重命名 <kbd>F2</kbd></div>' +
          '<div class="vd-vg-ctx-item">复制链接 <kbd>⌘C</kbd></div>' +
          '<div class="vd-vg-ctx-sep"></div>' +
          '<div class="vd-vg-ctx-item is-danger">删除条目 <kbd>⌫</kbd></div>' +
        '</div>';
    }
  });
})(window);
