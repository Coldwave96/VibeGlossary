/* ============================================================
   custom/ui-libs.js · VibeGlossary 自定义 UI 组件库图鉴（vg- 命名空间）
   注册后 registry.js 会自动重算 STD_UI_LIB_FACETS.tags，新标签立即可筛选。
   ============================================================ */
(function (W) {
  'use strict';

  var EXT = W.STD_EXT;
  if (!EXT) return;

  EXT.registerUiLibs([
    {
      id: 'vg-ant-design-x',
      name: 'Ant Design X',
      aliases: ['AntD X', 'antd-x', 'AI 对话组件库'],
      ecosystems: ['React'],
      cats: { eco: ['react'], scene: ['saas', 'admin'] },
      pricing: 'free',
      scenario: 'AI 对话、智能体工作台',
      designLanguage: 'RICH AI 交互范式',
      tags: ['AI 原生', '对话组件', '大厂出品', '中文友好'],
      site: 'https://x.ant.design',
      summary: '蚂蚁开源的 AI 原生组件体系，内置气泡消息、提示词栏、思考过程与流式请求工具。',
      note: '基于 Ant Design 设计语言，专注于生成式 AI 对话与 Agent 协作界面。',
      accent: '#1677FF',
      styleRef: 'minimalism',
      aiTalk: {
        good: [
          'AI 对话页使用 Ant Design X：用 Bubble.List 渲染流式消息、Sender 做提示词输入栏、ThoughtChain 展示推理步骤，主题复用 antd ConfigProvider token',
          '搭配 useXAgent 和 useXChat 管理会话消息与流式中断，不要手写复杂的消息数组合并逻辑'
        ],
        bad: [
          {
            say: '直接用普通 Ant Design 的 List 和 Input 手搓一个 ChatGPT 界面',
            why: '普通中后台表单组件缺少流式滚动锁定、思考链折叠、停止生成与附件栏等 AI 交互模式，从头补齐细节极易返工'
          }
        ]
      }
    }
  ]);
})(window);
