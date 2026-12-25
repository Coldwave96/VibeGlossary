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
    }
  ]);
})(window);
