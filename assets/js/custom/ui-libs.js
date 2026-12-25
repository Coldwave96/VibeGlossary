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
    },
    {
      id: 'vg-nuxt-ui',
      name: 'Nuxt UI',
      aliases: ['nuxt-ui', 'NuxtUI'],
      ecosystems: ['Vue', 'Nuxt'],
      cats: { eco: ['vue'], scene: ['saas', 'admin'] },
      pricing: 'free',
      scenario: 'Vue / Nuxt 全栈应用、官网、后台',
      designLanguage: '现代极简 · Tailwind 驱动',
      tags: ['热门', '可定制', 'Tailwind', 'AI 原生'],
      site: 'https://ui.nuxt.com',
      summary: 'Nuxt 官方团队维护的 Vue 组件库，基于 Tailwind CSS 与 Reka UI，自动导入、主题高度统一。',
      accent: '#00DC82',
      styleRef: 'vg-linear-dark',
      aiTalk: {
        good: [
          'Nuxt 3 项目使用 Nuxt UI：直接用 UButton、UModal、UTable 等自动导入组件，主题色在 app.config.ts 的 ui 字段里统一覆盖',
          '表单校验结合 UForm 与 zod Schema，不要额外引入冲突的第三方 CSS 框架'
        ],
        bad: [
          { say: '在 Nuxt UI 里到处手写 Element Plus 的属性名', why: '两套组件体系的 props 与表单校验模型完全不同，混用会导致大量类型与运行时报错' }
        ]
      }
    },
    {
      id: 'vg-magic-ui',
      name: 'Magic UI',
      aliases: ['MagicUI', '动效组件集'],
      ecosystems: ['React', 'Next.js'],
      cats: { eco: ['react'], scene: ['marketing', 'saas'] },
      pricing: 'freemium',
      scenario: 'AI 落地页、SaaS 营销页、动效展示',
      designLanguage: '现代光效 · 微交互动效',
      tags: ['源码复制', 'Tailwind', '动效强', 'AI 原生'],
      site: 'https://magicui.design',
      summary: '面向落地页与 AI 产品的动效组件集合，风格与 shadcn/ui 无缝衔接，源码复制进项目按需修改。',
      note: '免费提供数十个高频动效组件，另有付费 Pro 模板。',
      accent: '#7C3AED',
      styleRef: 'vg-aurora-mesh',
      aiTalk: {
        good: [
          '落地页在 shadcn/ui 基础上搭配 Magic UI：用 BentoGrid 呈现卖点、AnimatedBeam 展示数据流连线、ShimmerButton 突出唯一主 CTA',
          '动效组件仅用于首屏与重点特性区，并尊重 prefers-reduced-motion 无障碍设置'
        ],
        bad: [
          { say: '把后台管理表单也全换成炫酷动效组件', why: '高频业务操作追求稳定清晰，滥用光效与滚动视差会严重干扰录入效率并拖慢低配设备' }
        ]
      }
    },
    {
      id: 'vg-aceternity-ui',
      name: 'Aceternity UI',
      aliases: ['Aceternity', '视觉特效组件'],
      ecosystems: ['React', 'Next.js'],
      cats: { eco: ['react'], scene: ['marketing', 'saas'] },
      pricing: 'freemium',
      scenario: '酷炫落地页、产品发布页、创意作品集',
      designLanguage: '极夜光影 · 3D 与聚光灯特效',
      tags: ['源码复制', 'Tailwind', '动效强'],
      site: 'https://ui.aceternity.com',
      summary: '专注高冲击力视觉效果的 React 组件集，内置聚光灯、3D 悬浮卡与视差画廊，基于 Framer Motion。',
      note: '基础组件免费复制使用，高级整页模板为付费。',
      accent: '#0EA5E9',
      styleRef: 'vg-linear-dark',
      aiTalk: {
        good: [
          '官网首屏参考 Aceternity UI 的 Spotlight 与 BackgroundBeams 效果，依赖 Framer Motion 与 Tailwind CSS 实现，移动端自动降级简化动画',
          '严格保持首屏只使用 1~2 个视觉焦点特效，正文区域恢复清爽高对比排版'
        ],
        bad: [
          { say: '把所有页面卡片都加 3D 旋转和光晕粒子', why: '满屏重动画会显著拉高 GPU 占用并分散阅读注意力，还会导致移动端卡顿耗电' }
        ]
      }
    },
    {
      id: 'vg-ark-ui',
      name: 'Ark UI',
      aliases: ['ArkUI', 'Zag.js'],
      ecosystems: ['React', 'Vue', 'Solid'],
      cats: { eco: ['react', 'vue', 'all-framework', 'headless'], scene: ['infra'] },
      pricing: 'free',
      scenario: '跨框架设计系统、无头基础组件层',
      designLanguage: '无预设样式（状态机驱动）',
      tags: ['无头', '可定制', '状态机'],
      site: 'https://ark-ui.com',
      summary: '基于 Zag.js 状态机驱动的跨框架无头组件库，React、Vue、Solid 共享同一套交互与无障碍逻辑。',
      accent: '#EB5E41',
      skin: 'wireframe',
      styleRef: 'minimalism',
      aiTalk: {
        good: [
          '多框架团队设计系统底层选用 Ark UI（@ark-ui/react 或 @ark-ui/vue）：利用统一状态机行为处理 Select、Dialog 与 Tabs 的键盘导航和焦点管理',
          '外层通过 Tailwind 或自有 Design Tokens 编写皮肤，不修改状态机内部逻辑'
        ],
        bad: [
          { say: '直接引入 Ark UI 就期望自带漂亮卡片和按钮样式', why: '无头库默认零样式，只负责交互和无障碍行为；需要开箱即用美观皮肤应选 Park UI 或 Chakra UI' }
        ]
      }
    },
    {
      id: 'vg-bits-ui',
      name: 'Bits UI',
      aliases: ['BitsUI', 'shadcn-svelte 底座'],
      ecosystems: ['Svelte'],
      cats: { eco: ['svelte', 'headless'], scene: ['infra'] },
      pricing: 'free',
      scenario: 'Svelte 5 自定义设计系统底层',
      designLanguage: '无预设样式（Svelte 无头）',
      tags: ['无头', '可定制', 'Svelte'],
      site: 'https://www.bits-ui.com',
      summary: 'Svelte 生态最主流的无头组件原语库，负责弹窗、下拉、焦点陷阱与无障碍属性，是 shadcn-svelte 的底座。',
      accent: '#FF3E00',
      skin: 'wireframe',
      styleRef: 'minimalism',
      aiTalk: {
        good: [
          'Svelte 5 项目用 Bits UI 作为无头交互底座，Dialog、Popover、Select 的 ARIA 与键盘控制交给库处理，视觉样式用 Tailwind v4 定制',
          '注意按 Svelte 5 runes 语法使用最新版本文档 API，避免混写旧版 slot 用法'
        ],
        bad: [
          { say: '把 Radix UI 的 React 示例直接照抄到 Bits UI 里', why: '虽然设计理念相似，但 Svelte 模板语法与事件绑定机制不同，必须按 Bits UI 自身 API 编写' }
        ]
      }
    },
    {
      id: 'vg-vant',
      name: 'Vant',
      aliases: ['Vant 4', '有赞 Vant', '移动端 Vue 组件库'],
      ecosystems: ['Vue', '移动端 H5'],
      cats: { eco: ['vue', 'mobile'], scene: ['saas'] },
      pricing: 'free',
      scenario: '移动端 H5、电商小程序、内嵌 WebView',
      designLanguage: '轻量移动规范 · 触控友好',
      tags: ['中文友好', '移动端', '大厂出品', '轻量'],
      site: 'https://vant-ui.github.io/vant',
      summary: '有赞开源的轻量移动端组件库，覆盖弹出层、地址选择、商品卡片与下拉刷新，是国内 H5 常见标准。',
      accent: '#1989FA',
      styleRef: 'flat-design',
      aiTalk: {
        good: [
          'Vue 3 移动端 H5 使用 Vant 4：开启按需自动引入，配合 ActionSheet、Tabbar、PullRefresh 实现原生感交互，并适配底部 safe-area-inset',
          '主题色通过 CSS 变量 --van-primary-color 全局覆盖，表单用 van-form 的 rules 做移动端即时提示'
        ],
        bad: [
          { say: '用 PC 中后台组件库（如 Element Plus）直接缩放到手机屏', why: '桌面表格和下拉菜单在触屏上点击区域过小且手势体验差，移动端 H5 应选用 Vant 等移动专用体系' }
        ]
      }
    },
    {
      id: 'vg-semi-design',
      name: 'Semi Design',
      aliases: ['Semi', '抖音 Semi', 'semi-ui'],
      ecosystems: ['React'],
      cats: { eco: ['react'], scene: ['admin'] },
      pricing: 'free',
      scenario: '企业中后台、复杂业务系统、设计工程化',
      designLanguage: '字节抖音规范 · Token 驱动',
      tags: ['大厂出品', '中文友好', '可定制', '表格强'],
      site: 'https://semi.design',
      summary: '抖音前端开源的企业级 React 设计系统，强项在于完善的 Design Token 体系与 Figma D2C 联动能力。',
      accent: '#0064FA',
      styleRef: 'minimalism',
      aiTalk: {
        good: [
          'React 后台采用 Semi Design（@douyinfe/semi-ui）：复杂表格用 Table 虚拟滚动与筛选，深浅色切换统一通过 body theme-mode 与语义 Token 控制',
          '需要高度定制视觉时优先在 Semi Design Token 面板覆盖变量，不要到处写 !important 强改内部类名'
        ],
        bad: [
          { say: '把 Arco Design 和 Semi Design 的组件名混在一起写', why: '两者虽同属字节系，但属于独立团队维护的不同组件库，API 与 Token 命名互不兼容' }
        ]
      }
    },
    {
      id: 'vg-fluent-ui',
      name: 'Fluent UI',
      aliases: ['Fluent', '微软 Fluent', 'Fluent 2'],
      ecosystems: ['React', 'Web Components'],
      cats: { eco: ['react', 'all-framework'], scene: ['admin'] },
      pricing: 'free',
      scenario: '微软生态应用、企业协作后台、桌面工具',
      designLanguage: 'Fluent 2 · 亚克力材质与克制圆角',
      tags: ['大厂出品', '组件最全', '生态成熟'],
      site: 'https://react.fluentui.dev',
      summary: '微软官方开源的 Fluent 2 设计系统，兼顾 Office / Windows 桌面级信息密度与亚克力微透材质美学。',
      accent: '#0F6CBD',
      styleRef: 'glassmorphism',
      aiTalk: {
        good: [
          '项目采用 Fluent UI React v9（@fluentui/react-components）：外层包 FluentProvider 注入 webLightTheme 或 webDarkTheme，样式使用 makeStyles（Griffel）编写',
          '遵循 Fluent 2 规范使用内置图标库与紧凑型工具栏间距，对齐企业协作软件体验'
        ],
        bad: [
          { say: '混用 Fluent UI v8 和 v9 的导入路径与主题写法', why: 'v8 与 v9 在样式引擎、组件属性和 Provider 结构上差异巨大，混用会导致体积暴涨且主题失效' }
        ]
      }
    }
  ], {
    eco: [
      { id: 'svelte', label: 'Svelte' },
      { id: 'mobile', label: '移动端' }
    ],
    scene: [
      { id: 'marketing', label: '落地页 · 动效' }
    ]
  });
})(window);
