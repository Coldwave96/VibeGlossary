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
      }
    ]
  });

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
    }
  });
})(window);
