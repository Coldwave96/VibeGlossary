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
    }
  });
})(window);
