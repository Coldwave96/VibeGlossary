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

  /* 1. 防抖 vs 节流 */
  function buildDebounceThrottle(stage) {
    stage.style.setProperty('--T', '8s');
    el(stage, 'dt-label dt-l1', '连续输入/点击');
    el(stage, 'dt-track dt-t1',
      '<i class="dt-dot d1"></i><i class="dt-dot d2"></i><i class="dt-dot d3"></i>' +
      '<i class="dt-dot d4"></i><i class="dt-dot d5"></i><i class="dt-dot d6"></i>');
    el(stage, 'dt-label dt-l2', '防抖 Debounce<small>停手后只触发 1 次</small>');
    el(stage, 'dt-track dt-t2', '<i class="dt-fire df-deb"></i>');
    el(stage, 'dt-label dt-l3', '节流 Throttle<small>固定间隔稳定触发</small>');
    el(stage, 'dt-track dt-t3',
      '<i class="dt-fire df-th1"></i><i class="dt-fire df-th2"></i><i class="dt-fire df-th3"></i>');
    el(stage, 'vtl-caption', '搜索联想用防抖省请求；滚动与缩放监听用节流稳帧率');
  }

  /* 2. 乐观更新与失败回滚 */
  function buildOptimisticUi(stage) {
    stage.style.setProperty('--T', '8s');
    el(stage, 'a-node opt-btn', '♥ 点赞<small class="opt-num">12 → 13</small>');
    el(stage, 'opt-branch opt-ok', '<strong>路径 A · 服务端 200 OK</strong><span>静默确认，状态保持已点赞</span>');
    el(stage, 'opt-branch opt-fail', '<strong>路径 B · 服务端 500 失败</strong><span>立刻回滚为 12 + Toast 提示重试</span>');
    el(stage, 'opt-ball b-ok', '');
    el(stage, 'opt-ball b-fail', '');
    el(stage, 'vtl-caption', '高风险动作（扣款/删库）别用乐观更新；高频低风险必须配失败回滚');
  }

  /* 3. 虚拟列表窗口化复用 */
  function buildVirtualList(stage) {
    stage.style.setProperty('--T', '8s');
    el(stage, 'vl-list',
      '<span>#0001</span><span>#0002</span><span>#0003</span><span>#0004</span>' +
      '<span>#0005</span><span>#0006</span><span>#0007</span><span>#0008</span>');
    el(stage, 'vl-viewport', '<em>视口（仅挂载 3~5 个 DOM）</em>');
    el(stage, 'vl-info',
      '<strong>数据总量：10,000 行</strong>' +
      '<p>实际挂入浏览器的 DOM 节点始终固定在少数几个槽位，滚动时只换内容。</p>' +
      '<div class="vl-meter"><i></i></div>');
    el(stage, 'vtl-caption', '占位容器撑出真实滚动条高度，视口框滑到哪就只渲染哪');
  }

  /* 4. 焦点陷阱 Tab 循环 */
  function buildFocusTrap(stage) {
    stage.style.setProperty('--T', '8s');
    el(stage, 'ft-bg-btn', '背景按钮（已屏蔽 Tab）');
    el(stage, 'ft-modal',
      '<div class="ft-title">确认删除</div>' +
      '<div class="ft-controls">' +
        '<span class="ft-c ft-c1">输入框</span>' +
        '<span class="ft-c ft-c2">取消</span>' +
        '<span class="ft-c ft-c3">确认</span>' +
      '</div>' +
      '<div class="ft-ring"></div>');
    el(stage, 'vtl-caption', 'Tab / Shift+Tab 仅在弹窗内闭环；按 Esc 后焦点归还给触发按钮');
  }

  /* 5. 长轮询 vs SSE vs WebSocket */
  function buildRealtime(stage) {
    stage.style.setProperty('--T', '8s');
    el(stage, 'rt-lane rt-l1',
      '<strong>长轮询 Long Polling</strong>' +
      '<div class="rt-pipe"><i class="rt-p lp-go"></i><i class="rt-p lp-back"></i></div>' +
      '<span>挂起等待 → 返回后重连</span>');
    el(stage, 'rt-lane rt-l2',
      '<strong>SSE 服务端推送</strong>' +
      '<div class="rt-pipe"><i class="rt-p sse-1"></i><i class="rt-p sse-2"></i><i class="rt-p sse-3"></i></div>' +
      '<span>单向持续流（AI 打字机）</span>');
    el(stage, 'rt-lane rt-l3',
      '<strong>WebSocket 全双工</strong>' +
      '<div class="rt-pipe"><i class="rt-p ws-r"></i><i class="rt-p ws-l"></i></div>' +
      '<span>双向高频实时（聊天/协作）</span>');
    el(stage, 'vtl-caption', '按方向与频率选型：单向流用 SSE，双向互动用 WebSocket，受限兼容用长轮询');
  }

  /* 6. 指数退避重试 */
  function buildRetryBackoff(stage) {
    stage.style.setProperty('--T', '9s');
    el(stage, 'rb-row',
      '<div class="rb-step rb-s1"><b>1次</b><i>✗ 失败</i><span>等 1s</span></div>' +
      '<div class="rb-step rb-s2"><b>2次</b><i>✗ 失败</i><span>等 2s</span></div>' +
      '<div class="rb-step rb-s3"><b>3次</b><i>✗ 失败</i><span>等 4s</span></div>' +
      '<div class="rb-step rb-s4"><b>4次</b><i>✓ 成功</i><span>恢复</span></div>');
    el(stage, 'rb-bar-wrap', '<div class="rb-bar"></div>');
    el(stage, 'vtl-caption', '重试间隔逐次翻倍并加随机抖动，防止下游刚恢复就被同时涌入的请求打垮');
  }

  /* 7. Git Rebase 变基重放 */
  function buildGitRebase(stage) {
    stage.style.setProperty('--T', '8s');
    el(stage, 'gr-line gr-main', '<span>main</span><i class="gr-c m1">A</i><i class="gr-c m2">B</i><i class="gr-c m3">C</i>');
    el(stage, 'gr-line gr-feat', '<span>feat</span><i class="gr-c f1">D</i><i class="gr-c f2">E</i>');
    el(stage, 'gr-ghost g1', 'D\'');
    el(stage, 'gr-ghost g2', 'E\'');
    el(stage, 'vtl-caption', 'Rebase 将分支提交依次重放到 main 最新提交之后，形成清晰直线历史');
  }

  /* 8. 上下文压缩漏斗 */
  function buildContextCompaction(stage) {
    stage.style.setProperty('--T', '8s');
    el(stage, 'cc-box cc-before',
      '<strong>压缩前（80% 满）</strong>' +
      '<div class="cc-blocks"><i class="b1">旧对话</i><i class="b2">日志</i><i class="b3">文件A</i><i class="b4">草稿</i></div>');
    el(stage, 'cc-arrow', '压缩摘要 →');
    el(stage, 'cc-box cc-after',
      '<strong>压缩后（25% 满）</strong>' +
      '<div class="cc-blocks"><i class="cc-sum">精炼摘要</i><i class="cc-free">已释放空间（新任务可用）</i></div>');
    el(stage, 'vtl-caption', '压缩必然有损：关键约束与架构决策应落盘到文档而非只留聊天记录里');
  }

  EXT.registerAnims({
    'vg-tool-use-loop': {
      title: '工具调用循环（Tool-Use Loop）',
      hint: '光点顺时针巡检 = 思考 → 调用 → 执行 → 观察',
      stageClass: 'st-vg-tool-loop',
      build: buildToolUseLoop
    },
    'vg-debounce-throttle': {
      title: '防抖 vs 节流触发节奏对比',
      hint: '对比相同连续事件下的两次不同执行策略',
      stageClass: 'st-vg-deb-thr',
      build: buildDebounceThrottle
    },
    'vg-optimistic-ui': {
      title: '乐观更新：先亮起 UI，再静默确认或回滚',
      hint: '上路成功静默保留；下路失败立即回滚并提示',
      stageClass: 'st-vg-opt-ui',
      build: buildOptimisticUi
    },
    'vg-virtual-list': {
      title: '虚拟列表：视口移动只复用少数 DOM',
      hint: '蓝色框滑到哪里，只激活框内少数节点',
      stageClass: 'st-vg-vlist',
      build: buildVirtualList
    },
    'vg-focus-trap': {
      title: '焦点陷阱：Tab 焦点锁在弹窗内循环',
      hint: '背景按钮始终不会被键盘焦点穿透',
      stageClass: 'st-vg-ftrap',
      build: buildFocusTrap
    },
    'vg-sse-vs-ws-poll': {
      title: '长轮询 / SSE / WebSocket 传输方向对比',
      hint: '观察三条轨道上数据包的流向与连续性差异',
      stageClass: 'st-vg-realtime',
      build: buildRealtime
    },
    'vg-retry-backoff': {
      title: '指数退避重试节奏',
      hint: '每次失败后等待时间按 1s → 2s → 4s 拉长',
      stageClass: 'st-vg-backoff',
      build: buildRetryBackoff
    },
    'vg-git-rebase': {
      title: 'Git Rebase：把分支提交重放到新基底',
      hint: '提交 D、E 移到 C 之后形成直线历史',
      stageClass: 'st-vg-rebase',
      build: buildGitRebase
    },
    'vg-context-compaction': {
      title: '上下文压缩：腾出窗口空间的有损摘要',
      hint: '旧记录被压成精炼摘要，释放出可用额度',
      stageClass: 'st-vg-compact',
      build: buildContextCompaction
    }
  });
})(window);
