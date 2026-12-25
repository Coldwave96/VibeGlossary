/* ============================================================
   custom/anims.js · VibeGlossary 自定义概念动画（vg- 命名空间）
   样式与 @keyframes 隔离在 assets/css/custom-gallery.css。
   ============================================================ */
(function (W) {
  'use strict';

  var EXT = W.STD_EXT;
  if (!EXT) return;

  var el = EXT.animKit.el;

  function buildToolUseLoop(stage) {
    stage.style.setProperty('--T', '8s');
    el(stage, 'a-node vtl-n1', '1. 思考规划<small>LLM Reasoning</small>');
    el(stage, 'a-node accent vtl-n2', '2. 发起工具调用<small>tool_call JSON</small>');
    el(stage, 'a-node warn vtl-n3', '3. 宿主沙箱执行<small>读文件 / 跑测试</small>');
    el(stage, 'a-node ok vtl-n4', '4. 观察结果收敛<small>报错则继续循环</small>');
    el(stage, 'vtl-ring', '');
    el(stage, 'vtl-runner', '');
    el(stage, 'vtl-caption', '设好最大步数与超时护栏，才能安全闭环不死循环');
  }

  EXT.registerAnims({
    'vg-tool-use-loop': {
      title: '工具调用循环（Tool-Use Loop）',
      hint: '光点顺时针巡检 = 思考 → 调用 → 执行 → 观察',
      stageClass: 'st-vg-tool-loop',
      build: buildToolUseLoop
    }
  });
})(window);
