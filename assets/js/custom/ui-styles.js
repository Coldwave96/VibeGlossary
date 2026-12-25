/* ============================================================
   custom/ui-styles.js · VibeGlossary 自定义 UI 风格图鉴（vg- 命名空间）
   皮肤样式见 assets/css/custom-gallery.css 中的 .stl--vg-* 选择器。
   ============================================================ */
(function (W) {
  'use strict';

  var EXT = W.STD_EXT;
  if (!EXT) return;

  EXT.registerUiStyles([
    {
      id: 'vg-linear-dark',
      name: 'Linear 极夜精致风',
      en: 'Linear Dark Craft',
      aliases: ['Linear 风', '开发者暗黑风', '极夜微光风', 'Craft Dark'],
      era: '2021–',
      represents: ['Linear', 'Raycast', 'Vercel Dashboard'],
      features: [
        '深邃蓝灰分层底色（避免纯黑 #000）',
        '1px 极细半透明白边框勾勒轮廓',
        '克制的顶部微弱冷光与内高光',
        '高信息密度 + 精致等宽数字对齐'
      ],
      cssHint: '深蓝灰底 #0b0e14 + 卡片 #121722 + border: 1px solid rgba(255,255,255,.08) + 顶部径向微光渐变',
      summary: '当代开发者工具最受欢迎的暗色美学：低对比层次底色、1px 细边与克制靛青微光，信息密而不乱。',
      aiTalk: {
        good: [
          '采用 Linear 极夜精致风：背景用深蓝灰 #0b0e14，卡片 #121722 配 1px rgba(255,255,255,0.08) 细边，顶部叠加微弱靛青径向高光，不要铺大面积霓虹发光',
          '表单控件和列表行保持紧凑高度与等宽数字对齐，聚焦态只亮一圈柔和靛青细环'
        ],
        bad: [
          {
            say: '做个炫酷的暗黑科技风界面',
            why: '含糊的「暗黑科技」容易让 AI 堆砌纯黑背景配高饱和荧光紫和粗发光边框，阅读体验和专业质感都会大幅下降'
          }
        ]
      },
      demo: 'vg-linear-dark',
      related: ['minimalism', 'dark-mode', 'glassmorphism']
    },
    {
      id: 'vg-aurora-mesh',
      name: '极光弥散风',
      en: 'Aurora Mesh',
      aliases: ['弥散渐变', '极光背景', 'Mesh Gradient'],
      era: '2021–',
      represents: ['Stripe', 'Vercel', '现代 AI 落地页'],
      features: [
        '多团低频径向光斑柔和融合',
        '紫 / 青 / 蓝 / 桃粉冷暖过渡',
        '前景采用半透亮面卡片承接文字',
        '自带空间氛围感与呼吸感'
      ],
      cssHint: '多层 radial-gradient 叠加成弥散光斑背景 + 前景半透白/深色面板与 backdrop-filter',
      summary: '像极光一样柔和流动的多色弥散光斑底，叠放干净半透卡片，是 AI 与 SaaS 官网最爱用的氛围感风格。',
      aiTalk: {
        good: [
          'Hero 背景做极光弥散风：用 3~4 层柔和 radial-gradient（靛蓝 #6366f1、青色 #06b6d4、玫粉 #ec4899，低透明叠加）铺在浅底或深底上，前景放高对比度纯色标题与微透卡片',
          '限制弥散渐变只在首屏或重点卡片局部出现，正文和表单区域恢复纯色底保证可读性'
        ],
        bad: [
          { say: '背景加个花哨的彩虹渐变', why: '简单的线性彩虹渐变生硬且俗气，容易抢走文字焦点；必须明确多层柔和 radial-gradient 叠加并指定 2~3 个协调色相' }
        ]
      },
      demo: 'vg-aurora-mesh',
      related: ['glassmorphism', 'vg-linear-dark', 'gradient']
    },
    {
      id: 'vg-blueprint-tech',
      name: '工程蓝图风',
      en: 'Blueprint Grid',
      aliases: ['蓝图风', '工程制图风', 'CAD 网格风'],
      era: '2020–',
      represents: ['开发者基础设施官网', '硬件与架构工具'],
      features: [
        '经典工程蓝底与细白坐标网格',
        '十字准星 / 尺寸刻度微装饰',
        '等宽字体与直锐小圆角',
        '理性、精密、透明的构造气质'
      ],
      cssHint: '深蓝底 #113a72 + 双向 linear-gradient 1px 细网格 + 等宽字体 + 虚线/实线白色框线',
      summary: '把界面画成精密的建筑与电路蓝图：坐标网格、等宽字与细白线框，一眼传达工程严谨感。',
      aiTalk: {
        good: [
          '采用工程蓝图风：深蓝底 #113a72 配 20px 细白半透明网格线，卡片用 1px 实线或虚线白框与 2px 小圆角，标题和标注用等宽字体',
          '按钮用白底蓝字主按钮与白描边透明次按钮，不要添加软阴影和彩色渐变'
        ],
        bad: [
          { say: '做得有工程感一点', why: '工程感过于抽象，AI 可能生成普通灰白后台表格；要点名工程蓝图风、坐标网格、细框线与等宽字' }
        ]
      },
      demo: 'vg-blueprint-tech',
      related: ['swiss-style', 'terminal', 'flex-grid']
    },
    {
      id: 'vg-retro-pixel',
      name: '复古像素风',
      en: 'Retro Pixel',
      aliases: ['像素风', '8-bit 风', '街机像素 UI'],
      era: '1980s–',
      represents: ['独立游戏官网', '黑客松活动页', '像素创作工具'],
      features: [
        '严格 0px 直角无圆角',
        '粗硬阶梯边框与无模糊偏移阴影',
        '高对比复古糖果/掌机配色',
        '方正等宽点阵视觉节奏'
      ],
      cssHint: 'border-radius: 0 + 3px 实色粗边框 + box-shadow: 4px 4px 0 #1e1b4b 硬偏移阴影',
      summary: '源自红白机与早期电脑的 8-bit 像素美学：直角、硬边、偏移实体阴影，辨识度拉满且充满玩心。',
      aiTalk: {
        good: [
          '做成复古像素风：所有卡片、输入框和按钮一律 0px 直角，配 3px 深色实线边框和 4px 4px 0 无模糊硬阴影，按下时按钮向右下位移 2px',
          '配色选复古街机风（奶油黄底 + 珊瑚红主按钮 + 藏青框线），标题用等宽或像素感字体'
        ],
        bad: [
          { say: '加点怀旧游戏感觉', why: '怀旧游戏涵盖像素、CRT 扫描线、赛博街机等多个方向，不明确直角粗框和硬阴影会产出风格混乱的稿子' }
        ]
      },
      demo: 'vg-retro-pixel',
      related: ['y2k', 'terminal', 'neubrutalism']
    },
    {
      id: 'vg-cyberpunk-hud',
      name: '赛博朋克 HUD',
      en: 'Cyberpunk HUD',
      aliases: ['科幻仪表风', 'HUD 界面', '霓虹机甲风'],
      era: '2019–',
      represents: ['电竞赛事页', '科幻数据大屏', '硬件性能监控'],
      features: [
        '45° 切角多边形边框（clip-path）',
        '青色与洋红双霓虹强调色',
        '深邃暗底叠加细微水平扫描线',
        '高亮状态编号与警示感文案'
      ],
      cssHint: 'clip-path polygon 切角 + 深青黑底 #090d16 + #00f0ff / #ff2a85 描边与微弱 text-shadow/box-shadow',
      summary: '机甲与未来科幻电影里的抬头显示界面：45° 切角、双色霓虹边与细微扫描线，极具冲击力。',
      aiTalk: {
        good: [
          '仪表盘卡片做赛博朋克 HUD 风格：深底 #090d16，用 clip-path 切掉左上和右下角，配 1px 电光青 #00f0ff 边框与洋红 #ff2a85 强调标签',
          '叠加极低透明度水平扫描线背景，但保证所有数值和正文维持高亮度白色清晰可读'
        ],
        bad: [
          { say: '整页铺满发光霓虹文字和闪烁动画', why: '大面积高饱和发光会让眼睛迅速疲劳且严重拉低文字可读性；霓虹只该用于边框与关键指示点' }
        ]
      },
      demo: 'vg-cyberpunk-hud',
      related: ['acid-design', 'terminal', 'vg-linear-dark']
    },
    {
      id: 'vg-paper-ink',
      name: '纸墨编辑风',
      en: 'Paper & Ink',
      aliases: ['书页风', '纸质阅读风', 'Editorial Serif'],
      era: '长期经典',
      represents: ['独立博客', '长文专栏', '知识与写作产品'],
      features: [
        '温润暖米白纸底与炭黑油墨字',
        '衬线标题搭配克制细线分隔',
        '去阴影化、靠留白与版式取胜',
        '低饱和朱红或墨绿单点强调'
      ],
      cssHint: '暖纸底 #faf6ee + 炭墨字 #231f1a + 细实线 #ddd4c3 + 衬线标题 Georgia/Noto Serif SC',
      summary: '还原纸质书刊与杂志的温润阅读感：米白纸底、衬线排版与克制墨线，专为长文与沉淀型产品而生。',
      aiTalk: {
        good: [
          '文章页采用纸墨编辑风：背景 #faf6ee 暖米白、正文 #231f1a 炭黑、行高 1.8，标题使用衬线体，卡片去掉阴影只留 1px #ddd4c3 细边框',
          '全站仅用一个低饱和朱红 #9e2a2b 作为主强调色，链接采用细下划线'
        ],
        bad: [
          { say: '做成书本那种古典文艺风', why: '古典文艺容易被 AI 渲染成羊皮纸纹理和花体字，影响屏显阅读；要给出暖白纯色底、衬线标题和无阴影细线约束' }
        ]
      },
      demo: 'vg-paper-ink',
      related: ['japanese-editorial', 'minimalism', 'typography']
    },
    {
      id: 'vg-hand-drawn',
      name: '手绘草图风',
      en: 'Hand-Drawn Sketch',
      aliases: ['草图风', '白板手绘', 'Excalidraw 风'],
      era: '2018–',
      represents: ['Excalidraw', '教学白板', '早期产品原型工具'],
      features: [
        '不规则圆角模拟手绘铅笔边框',
        '微微倾斜的轻松感与虚线点缀',
        '平涂马克笔高亮色块',
        '亲切、未完成态、鼓励协作参与'
      ],
      cssHint: '不对称 border-radius（如 255px 15px 225px 15px/15px 225px 15px 255px）+ 2px 炭黑实线 + 3px 实色硬影',
      summary: '像在白板或方格本上随手画出的草图：不规则墨线、轻快涂鸦感，让原型和教育产品显得平易近人。',
      aiTalk: {
        good: [
          '原型展示卡做手绘草图风：2px 深灰边框配合不规则 border-radius 模拟手绘线框，主按钮叠一层 3px 实体偏移阴影和柔和马克笔淡黄背景',
          '搭配轻微方格纸底纹，整体轻松友好，不要使用冰冷渐变或玻璃模糊'
        ],
        bad: [
          { say: '弄得像小朋友画的一样随意', why: '没有规范不规则圆角和字号层级会真的显得凌乱难用；应指明 Excalidraw 式可控手绘线框与整齐排版' }
        ]
      },
      demo: 'vg-hand-drawn',
      related: ['neubrutalism', 'memphis', '3d-illustration']
    },
    {
      id: 'vg-tactile-hardware',
      name: '微拟物硬件风',
      en: 'Modern Tactile',
      aliases: ['工业硬件风', '精密按键风', 'Teenage Engineering 风'],
      era: '2022–',
      represents: ['Teenage Engineering', '高端音频与效率工具'],
      features: [
        '哑光铝合金灰面与精密圆角',
        '极克制的顶部高光与底部暗边',
        '橙/红工业指示色点睛',
        '实体按钮般可按压的触感反馈'
      ],
      cssHint: '浅冷灰渐变外壳 + inset 1px 顶部高光 + 紧凑等宽标签 + 工业橙 #ea580c 主按键与按压位移',
      summary: '去掉早期拟物风的繁琐皮革木纹，只保留精密工业设备的哑光质地、微高光与清脆按压手感。',
      aiTalk: {
        good: [
          '控制面板采用微拟物硬件风：哑光冷灰面板配 1px 顶部内高光与微弱外投影，主按键用工业橙 #ea580c 带物理下压阴影，标签用大写紧凑等宽字',
          '整体克制干净，绝不添加皮革、木纹或夸张反光贴图'
        ],
        bad: [
          { say: '做得像以前的 iPhone 6 老拟物那样', why: '过度写实纹理显得过时且视觉噪音极高；现代微拟物只取精密光影与触觉层级，保持界面极简利落' }
        ]
      },
      demo: 'vg-tactile-hardware',
      related: ['skeuomorphism', 'neumorphism', 'vg-linear-dark']
    }
  ]);
})(window);
