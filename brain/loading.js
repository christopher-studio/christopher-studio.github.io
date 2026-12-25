/* LayerLoading — 名前つきローディング文法（共通レイヤーライブラリ motion/）
 *
 * 「重い部屋の待ち時間を見せ場にする」ための、名前で指定できる
 * ローディング文法の共通実装。文法の正本は
 * motion/loading-grammar-STANDARD.md、名前の出典は
 * motion/equaldesign-pattern-catalog.md（@equaldesign.inc 学習）。
 *
 * 原則（出典側の作法＋当方の確定ルール）：
 *   - 部屋ごとに署名は1つだけ。show() の pattern は部屋の割当表から選ぶ。
 *   - 演出は短く終える：done() から原則 900ms 以内に退場し、残らない。
 *     maxMs（既定 6000）を過ぎたら内容の準備ができていなくても必ず退場する
 *     （ローディングが本体を塞ぎ続けることは欠陥）。
 *   - prefers-reduced-motion では即時表示・即時退場（演出を実質なくす）。
 *   - 進捗の数字は実測に基づける：countup は setProgress(0..1) で
 *     呼び出し側が実進捗を渡す。auto（資源ロード数ベース）も用意する。
 *   - 依存なし（素の JS）。window.LayerLoading として公開する。
 *
 * 注意（欠陥クラス）：コメントや文字列の中に script 要素の開始タグに
 * 当たる文字列を書かないこと（インライン展開時に壊れる。landing.js と同じ）。
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'layer-loading-css';
  var reduced = false;
  try { reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function injectCss() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = [
      '.ll-load{position:fixed;inset:0;z-index:2147482500;display:flex;flex-direction:column;',
      'align-items:center;justify-content:center;gap:18px;background:#0b0b10;color:#f2f2f2;',
      'font-family:inherit;transition:opacity .45s ease;}',
      '.ll-load.ll-done{opacity:0;pointer-events:none;}',
      '.ll-load .ll-num{font-size:min(18vw,96px);font-weight:700;line-height:1;letter-spacing:.02em;font-variant-numeric:tabular-nums;}',
      '.ll-load .ll-label{font-size:13px;letter-spacing:.28em;opacity:.75;text-transform:uppercase;}',
      '.ll-load .ll-line{width:min(62vw,420px);height:2px;background:rgba(255,255,255,.16);overflow:hidden;}',
      '.ll-load .ll-line i{display:block;height:100%;width:0;background:#f2f2f2;transition:width .18s ease;}',
      '.ll-load .ll-curtain{position:absolute;left:0;width:100%;height:50.5%;background:#0b0b10;transition:transform .8s cubic-bezier(.7,0,.2,1);}',
      '.ll-load .ll-curtain.top{top:0;} .ll-load .ll-curtain.bottom{bottom:0;}',
      '.ll-load.ll-done .ll-curtain.top{transform:translateY(-101%);} .ll-load.ll-done .ll-curtain.bottom{transform:translateY(101%);}',
      '.ll-load canvas.ll-gather{position:absolute;inset:0;width:100%;height:100%;}',
      '.ll-load .ll-draw{width:min(38vw,180px);height:auto;}',
      '.ll-load .ll-draw path{fill:none;stroke:#f2f2f2;stroke-width:2;}',
      '.ll-load .ll-blurimg{max-width:min(72vw,520px);max-height:56vh;object-fit:cover;filter:blur(18px);transition:filter 1.1s ease;}',
      '.ll-load.ll-done .ll-blurimg{filter:blur(0);}'
    ].join('');
    document.head.appendChild(s);
  }

  // pattern: 'countup' | 'progress' | 'curtain' | 'linedraw' | 'gather' | 'blurin'
  // opts: {
  //   label      下に出す小さいラベル（部屋名など）
  //   bg, fg     背景・前景色（部屋のテーマに合わせる。既定は暗い無地＋白）
  //   drawSvg    linedraw 用：描く SVG の innerHTML（path 群）
  //   imgSrc     blurin 用：はっきりさせる画像
  //   maxMs      これを過ぎたら強制退場（既定 6000）
  //   onDone     退場完了時のコールバック
  // }
  // 戻り値 handle: { setProgress(p), done(), el, pattern }
  function show(opts) {
    opts = opts || {};
    var pattern = opts.pattern || 'countup';
    injectCss();
    var el = document.createElement('div');
    el.className = 'll-load ll-pat-' + pattern;
    el.setAttribute('data-loading-pattern', pattern);
    if (opts.bg) el.style.background = opts.bg;
    if (opts.fg) el.style.color = opts.fg;

    var numEl = null, lineFill = null, drawPaths = [], raf = 0, gatherState = null;

    if (pattern === 'curtain') {
      var ct = document.createElement('div'); ct.className = 'll-curtain top';
      var cb = document.createElement('div'); cb.className = 'll-curtain bottom';
      if (opts.bg) { ct.style.background = opts.bg; cb.style.background = opts.bg; }
      el.appendChild(ct); el.appendChild(cb);
    }
    if (pattern === 'gather') {
      var cv = document.createElement('canvas'); cv.className = 'll-gather';
      el.appendChild(cv);
      gatherState = startGather(cv);
    }
    if (pattern === 'countup') {
      numEl = document.createElement('div'); numEl.className = 'll-num'; numEl.textContent = '0';
      el.appendChild(numEl);
    }
    if (pattern === 'progress' || pattern === 'countup') {
      var line = document.createElement('div'); line.className = 'll-line';
      lineFill = document.createElement('i'); line.appendChild(lineFill); el.appendChild(line);
    }
    if (pattern === 'linedraw' && opts.drawSvg) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', opts.drawViewBox || '0 0 100 100');
      svg.setAttribute('class', 'll-draw');
      svg.innerHTML = opts.drawSvg;
      el.appendChild(svg);
      drawPaths = Array.prototype.slice.call(svg.querySelectorAll('path'));
      drawPaths.forEach(function (p) {
        var len = 300;
        try { len = p.getTotalLength(); } catch (e) {}
        p.style.strokeDasharray = String(len);
        p.style.strokeDashoffset = String(len);
        p.style.transition = 'stroke-dashoffset 1.6s ease';
      });
      // 次フレームで描画を開始
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          drawPaths.forEach(function (p) { p.style.strokeDashoffset = '0'; });
        });
      });
    }
    if (pattern === 'blurin' && opts.imgSrc) {
      var im = document.createElement('img'); im.className = 'll-blurimg'; im.src = opts.imgSrc; im.alt = '';
      el.appendChild(im);
    }
    if (opts.label) {
      var lab = document.createElement('div'); lab.className = 'll-label'; lab.textContent = opts.label;
      el.appendChild(lab);
    }
    document.body.appendChild(el);

    var current = 0, finished = false;
    function render() {
      if (numEl) numEl.textContent = String(Math.round(current * 100));
      if (lineFill) lineFill.style.width = (current * 100).toFixed(1) + '%';
    }
    function setProgress(p) {
      p = Math.max(0, Math.min(1, Number(p) || 0));
      if (reduced) { current = p; render(); return; }
      // 数字は単調に進める（戻さない）
      var from = current, to = Math.max(current, p), t0 = Date.now();
      cancelAnimationFrame(raf);
      (function step() {
        var t = Math.min(1, (Date.now() - t0) / 220);
        current = from + (to - from) * (1 - Math.pow(1 - t, 3));
        render();
        if (t < 1 && !finished) raf = requestAnimationFrame(step);
      })();
    }
    function done() {
      if (finished) return;
      finished = true;
      setProgress(1);
      if (gatherState) gatherState.finish();
      el.classList.add('ll-done');
      var wait = pattern === 'curtain' ? 850 : 480;
      if (reduced) wait = 0;
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
        if (typeof opts.onDone === 'function') { try { opts.onDone(); } catch (e) {} }
      }, wait);
    }
    // 強制退場（内容がいつまでも来なくても塞がない）
    var maxMs = opts.maxMs || 6000;
    setTimeout(function () { if (!finished) done(); }, maxMs);

    render();
    return { setProgress: setProgress, done: done, el: el, pattern: pattern };
  }

  // 粒が集まる：粒子が画面端から中心の輪郭へ寄る簡易実装。
  // 形そのもの（ロゴ等）の再現は面側の仕事で、ここでは「集まる」動きの核だけを提供する。
  function startGather(cv) {
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, parts = [], running = true, finishing = false;
    function size() {
      W = cv.width = cv.clientWidth || global.innerWidth;
      H = cv.height = cv.clientHeight || global.innerHeight;
    }
    size();
    var N = 140;
    for (var i = 0; i < N; i++) {
      var ang = Math.random() * Math.PI * 2, rad = 60 + Math.random() * 90;
      parts.push({
        x: Math.random() * (global.innerWidth || 800), y: Math.random() * (global.innerHeight || 600),
        tx: 0, ty: 0, ang: ang, rad: rad, sp: 0.008 + Math.random() * 0.02
      });
    }
    function frame() {
      if (!running) return;
      var cx = W / 2, cy = H / 2;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(242,242,242,.9)';
      parts.forEach(function (p) {
        p.tx = cx + Math.cos(p.ang) * p.rad; p.ty = cy + Math.sin(p.ang) * p.rad * 0.72;
        p.x += (p.tx - p.x) * p.sp * (finishing ? 3 : 1);
        p.y += (p.ty - p.y) * p.sp * (finishing ? 3 : 1);
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill();
      });
      requestAnimationFrame(frame);
    }
    frame();
    return { finish: function () { finishing = true; setTimeout(function () { running = false; }, 500); } };
  }

  // 資源ロード数ベースの自動進捗：文書内の script/link 総数を分母に、
  // performance の resource エントリ数を分子にする素直な実測。
  // readyFn が真になったら 1 にして done() する。
  function auto(opts) {
    opts = opts || {};
    var h = show(opts);
    var total = Math.max(1, document.querySelectorAll('script[src],link[rel="stylesheet"]').length);
    var iv = setInterval(function () {
      var loaded = 0;
      try { loaded = performance.getEntriesByType('resource').length; } catch (e) {}
      h.setProgress(Math.min(0.92, loaded / total));
      var ready = false;
      if (typeof opts.readyFn === 'function') { try { ready = !!opts.readyFn(); } catch (e) {} }
      if (ready) { clearInterval(iv); h.done(); }
    }, 200);
    // show() 側の maxMs 強制退場と二重にならないよう、こちらも上限で止める
    setTimeout(function () { clearInterval(iv); }, (opts.maxMs || 6000) + 500);
    return h;
  }

  global.LayerLoading = { show: show, auto: auto, reduced: reduced };
})(window);
