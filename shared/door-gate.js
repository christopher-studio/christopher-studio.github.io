/* LayerDoorGate — 金の扉の入場ゲート（window.LayerDoorGate）v2
 *
 * v2.2（2026-12-26）：ぼかし拡張を撤去し「絵そのものの拡張」へ作り直し。
 * 本人の訂正（「絵自体をぼかしてじゃなくてこの絵自体を広げて綺麗に
 * したかった」）を受け、v2.1 の .ldg-bg（cover＋blur＋減光）は廃止。
 * 代わりに、原画を土台に環境側（闇の壁・光の帯・床の反射）を描き足して
 * 画面比へ完成させたアート（アウトペイント済み、原画スクエア領域は
 * 原画ピクセルそのもの）を opts.artWide／artTall で受け取り、boot／2.5D
 * フェーズで cover の全面表示にする。2.5D ステージは、アートが cover
 * 表示されたときの原画スクエア領域の実 rect へ px 単位で一致させて
 * 重ねるため、割れアニメーションは継ぎ目なく絵の上で起きる。アートが
 * 無い／読み込めない場合は従来の中央スクエア表示（bootimg）に落とす。
 * 開く挙動・解放条件は不変。ポータル側 #ldg-boot カバーも同じアートで
 * 全面表示に揃えた。
 *
 * v2.1（2026-12-26）：boot／2.5D フェーズの余白ゼロ化（ぼかし背景方式。
 * 本人の訂正により v2.2 で撤去）。レイヤー寸法は inset:0 に加えて
 * width:100dvw／height:100dvh を明示し、クラシックスクロールバーぶんの
 * 細帯も残さない。
 *
 * v2（2026-12-26）：扉を実3D化＋全画面化。
 * - 扉は Three.js の実3D（アーチ枠・扉葉とも押し出し成形＋実ジオメトリの
 *   装飾）。金の金属感は色ではなく環境マップの映り込みで作る：手続き生成の
 *   equirect 環境を PMREM 化し、開く回転に連れて反射が表面を流れる。
 *   質感レシピの正本は 3D ライブラリ materials/golden-door.js（値は一致）。
 * - 描画は 100dvw×100dvh の全画面（fixed inset:0、ページ側クロームなし）。
 * - 開く挙動は rAF 実ループ＋ばね物理（LayerSpring と同じ半陰的オイラー
 *   ＋サブステップを内蔵）：割れは実進捗に連動し、本開きは重い扉のばね
 *   （重く始まり、勢いがつき、止まり際で軽く沈む）。仮想カメラが押し込み、
 *   扉を抜けたらオーバーレイが溶けて実ページを現す。
 * - 読み込みバランス：初回描画のカバー（#ldg-boot のアイコン）が即見え、
 *   three.js は裏で読む。3D の用意ができたら 2.5D の割れ表示から無縫で
 *   引き継ぐ。間に合わない・WebGL 不可なら v1 の 2.5D 経路で開く。
 * - 進捗は v1 と同じ実マイルストーン制（DOMContentLoaded／リソース静定／
 *   window load／readyFn）＋漸近クリープ。完了を偽らない。
 *   最短 650ms、上限 maxMs（既定 6000）で必ず入場。タップ／キーでスキップ。
 *   prefers-reduced-motion では静止画フェードのみ。
 *
 * 使い方（ポータル）：shared/door-gate.js を script タグで読み込み、
 *   LayerDoorGate.maybePlay({ iconSrc: "icon-512.png" }) を呼ぶ。
 *   画面比へ拡張したアートがある場合は artWide／artTall に
 *   { src, w, h, x, y, s }（アート実寸と原画スクエア領域）を渡すと、
 *   boot／2.5D フェーズがそのアートの全面表示になる（v2.2）。
 *   three.js は door-gate.js と同じフォルダの three.min.js を自動で読む
 *   （opts.threeSrc で差し替え可）。
 * ループ版（カード絵）：LayerDoorGate.mountLoop(el, { iconSrc })（2.5D のまま）
 *
 * 注意：このファイルのコメント・文字列に script 終了タグを書かないこと
 * （HTML へインライン展開すると壊れる。motion/spring.js と同じ作法）。
 */
(function () {
  "use strict";
  if (window.LayerDoorGate) return;

  var VERSION = "2.2.0";
  var SCRIPT_URL = "";
  try { if (document.currentScript && document.currentScript.src) SCRIPT_URL = document.currentScript.src; } catch (e) {}

  /* 永続化の要求（2026-12-26、オフライン0%診断レーンの結論からの申し送り）：
     ポータル index には storage.persist() の要求が 0 件で、要求は SW 開始時と
     /offline/ ページだけだった。台帳・実ファイル喪失そのものへの根本対策として、
     起動部品である本ファイルの読み込み時（＝ポータルのページ読み込み時）にも
     要求する。結果は入場に影響させない（best-effort）。 */
  try {
    if (navigator.storage && navigator.storage.persist) {
      var _pr = navigator.storage.persist();
      if (_pr && _pr.catch) _pr.catch(function () {});
    }
  } catch (e) {}

  /* ================= ばね（LayerSpring と同じ積分） ================= */
  function Spring(value, opts) {
    opts = opts || {};
    this.x = value || 0; this.v = 0; this.target = this.x;
    this.k = opts.stiffness != null ? opts.stiffness : 90;
    this.c = opts.damping != null ? opts.damping : 14;
    this.m = opts.mass != null ? opts.mass : 1;
  }
  Spring.prototype.set = function (t) { this.target = t; };
  Spring.prototype.update = function (dt) {
    dt = Math.min(dt, 1 / 20);
    var steps = Math.max(1, Math.ceil(dt / 0.004)), h = dt / steps, i;
    for (i = 0; i < steps; i++) {
      var f = -this.k * (this.x - this.target) - this.c * this.v;
      this.v += (f / this.m) * h;
      this.x += this.v * h;
    }
    return this.x;
  };
  function damp(cur, target, lambda, dt) { return cur + (target - cur) * (1 - Math.exp(-lambda * dt)); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ================= 2.5D フォールバック（v1 の絵の切り分け） ================= */
  var LEAF = {
    cx: 0.5, left: 0.3340, right: 0.6660, bottom: 0.8223,
    arcCy: 0.4004, arcRx: 0.1660, arcRy: 0.1875
  };
  function leafTop(x) {
    var dx = (x - LEAF.cx) / LEAF.arcRx;
    if (dx <= -1 || dx >= 1) return LEAF.arcCy;
    return LEAF.arcCy - LEAF.arcRy * Math.sqrt(1 - dx * dx);
  }
  function leafPath(ctx, S, inset, half) {
    var ax = LEAF.cx, ay = 0.60;
    function T(x, y) {
      var k = 1 - inset;
      return [(ax + (x - ax) * k) * S, (ay + (y - ay) * k) * S];
    }
    var x0 = half === "r" ? LEAF.cx : LEAF.left;
    var x1 = half === "l" ? LEAF.cx : LEAF.right;
    ctx.beginPath();
    var steps = 28, i, x, p;
    for (i = 0; i <= steps; i++) {
      x = x0 + (x1 - x0) * (i / steps);
      p = T(x, leafTop(x));
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    p = T(x1, LEAF.bottom); ctx.lineTo(p[0], p[1]);
    p = T(x0, LEAF.bottom); ctx.lineTo(p[0], p[1]);
    ctx.closePath();
  }

  var CSS = [
    ".ldg-overlay{position:fixed;inset:0;width:100dvw;height:100dvh;z-index:99000;background:#101013;color:#e8e2d4;",
    "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;",
    "font-family:inherit;overflow:hidden;-webkit-tap-highlight-color:transparent}",
    ".ldg-stage{position:relative;z-index:1;width:min(86vmin,500px);aspect-ratio:1/1;",
    "perspective:1150px;will-change:transform;transition:opacity .38s ease}",
    ".ldg-layer{position:absolute;inset:0;width:100%;height:100%}",
    "canvas.ldg-layer{display:block}",
    /* v2.2：画面比へ拡張済みのアート（アウトペイント）の全面表示レイヤー。
       ぼかしは使わない。絵そのものがビューポートを覆う。 */
    ".ldg-art{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;display:block}",
    ".ldg-overlay .ldg-stage{width:min(90vmin,680px)}",
    ".ldg-overlay .ldg-bootimg{width:min(90vmin,680px)}",
    ".ldg-gl{position:absolute;inset:0;z-index:1;width:100%;height:100%;display:block;opacity:0;transition:opacity .38s ease}",
    ".ldg-gl.on{opacity:1}",
    ".ldg-interior{position:absolute;overflow:hidden;border-radius:2px;",
    "background:radial-gradient(ellipse 90% 62% at 50% 64%,#fff3cf 0%,#f6c66e 34%,#c07f33 63%,#4a2c10 88%,#2a1a0a 100%);",
    "opacity:.25}",
    ".ldg-interior::after{content:\"\";position:absolute;inset:-30%;",
    "background:radial-gradient(ellipse 55% 40% at 50% 60%,rgba(255,246,214,.85),rgba(255,246,214,0) 70%);",
    "animation:ldgShimmer 2.6s ease-in-out infinite alternate}",
    "@keyframes ldgShimmer{from{opacity:.45;transform:translate3d(-2.5%,1.5%,0) scale(1)}",
    "to{opacity:1;transform:translate3d(2.5%,-1.5%,0) scale(1.07)}}",
    ".ldg-door{position:absolute;inset:0;will-change:transform;transition:transform .55s cubic-bezier(.4,0,.3,1)}",
    ".ldg-spill{position:absolute;left:50%;top:79%;width:64%;height:17%;",
    "transform:translateX(-50%);pointer-events:none;filter:blur(6px);opacity:.3;",
    "background:radial-gradient(ellipse 50% 50% at 50% 50%,rgba(255,196,96,.95),rgba(255,166,60,.35) 55%,rgba(255,166,60,0) 75%);",
    "animation:ldgSpill 2.2s ease-in-out infinite alternate}",
    "@keyframes ldgSpill{from{opacity:.22;transform:translateX(-50%) scaleX(.92)}",
    "to{opacity:.5;transform:translateX(-50%) scaleX(1.05)}}",
    ".ldg-cap{position:relative;z-index:2;font-size:.72rem;letter-spacing:.42em;opacity:.55;text-indent:.42em}",
    ".ldg-overlay.ldg-3d .ldg-cap{position:absolute;left:50%;bottom:4.5vh;transform:translateX(-50%);z-index:3}",
    ".ldg-bootimg{position:relative;z-index:1;width:min(86vmin,500px);aspect-ratio:1/1;object-fit:contain;display:block}",
    "@media (prefers-reduced-motion: reduce){.ldg-interior::after,.ldg-spill{animation:none}}"
  ].join("");
  var styleDone = false;
  function injectStyle() {
    if (styleDone) return; styleDone = true;
    var s = document.createElement("style");
    s.setAttribute("data-ldg", "1");
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function buildStage(img, size) {
    var S = size;
    function mkCanvas(cls) {
      var c = document.createElement("canvas");
      c.width = S; c.height = S; c.className = "ldg-layer " + (cls || "");
      c.setAttribute("aria-hidden", "true");
      return c;
    }
    var frame = mkCanvas("ldg-frame");
    var fctx = frame.getContext("2d");
    fctx.drawImage(img, 0, 0, S, S);
    fctx.globalCompositeOperation = "destination-out";
    leafPath(fctx, S, 0.006, null); fctx.fill();
    fctx.globalCompositeOperation = "source-over";

    function doorCanvas(half) {
      var c = mkCanvas("ldg-doorcv");
      var ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, S, S);
      ctx.globalCompositeOperation = "destination-in";
      leafPath(ctx, S, -0.004, half); ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      return c;
    }
    var leftWrap = document.createElement("div");
    leftWrap.className = "ldg-door ldg-left";
    leftWrap.style.transformOrigin = (LEAF.left * 100).toFixed(2) + "% 55%";
    leftWrap.appendChild(doorCanvas("l"));
    var rightWrap = document.createElement("div");
    rightWrap.className = "ldg-door ldg-right";
    rightWrap.style.transformOrigin = (LEAF.right * 100).toFixed(2) + "% 55%";
    rightWrap.appendChild(doorCanvas("r"));

    var interior = document.createElement("div");
    interior.className = "ldg-interior";
    interior.style.left = (LEAF.left * 100) + "%";
    interior.style.width = ((LEAF.right - LEAF.left) * 100) + "%";
    interior.style.top = (leafTop(LEAF.cx) * 100) + "%";
    interior.style.height = ((LEAF.bottom - leafTop(LEAF.cx)) * 100) + "%";

    var spill = document.createElement("div");
    spill.className = "ldg-spill";

    var stage = document.createElement("div");
    stage.className = "ldg-stage";
    stage.appendChild(interior);
    stage.appendChild(spill);
    stage.appendChild(frame);
    stage.appendChild(leftWrap);
    stage.appendChild(rightWrap);
    return { stage: stage, left: leftWrap, right: rightWrap, interior: interior, spill: spill };
  }

  function setCrack(parts, frac) {
    var a = 17 * easeOutCubic(clamp(frac, 0, 1));
    parts.left.style.transform = "rotateY(" + a.toFixed(2) + "deg)";
    parts.right.style.transform = "rotateY(" + (-a).toFixed(2) + "deg)";
    parts.interior.style.opacity = (0.25 + 0.65 * frac).toFixed(3);
  }

  function loadIcon(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = src;
    });
  }

  /* 進捗トラッカー：マイルストーン＋漸近クリープ。完了は readyFn のみが決める。 */
  function makeProgress(opts) {
    var cap = 0.08, p = 0, ready = false, domDone = false, stable = false, loaded = false;
    var lastCount = -1, lastChange = Date.now();
    if (document.readyState !== "loading") domDone = true;
    else document.addEventListener("DOMContentLoaded", function () { domDone = true; }, { once: true });
    window.addEventListener("load", function () { loaded = true; }, { once: true });
    if (document.readyState === "complete") loaded = true;
    function poll() {
      var n = 0;
      try { n = performance.getEntriesByType("resource").length; } catch (e) { n = 0; }
      if (n !== lastCount) { lastCount = n; lastChange = Date.now(); }
      if (domDone && Date.now() - lastChange > 700) stable = true;
      cap = ready ? 1 : loaded ? 0.85 : stable ? 0.62 : domDone ? 0.35 : 0.08;
      var done = false;
      try { done = !!(opts.readyFn && opts.readyFn()); } catch (e) { done = false; }
      if (done || (loaded && stable && !opts.readyFn)) ready = true;
      if (ready) cap = 1;
    }
    return {
      tick: function (dtMs) {
        poll();
        var k = Math.min(1, dtMs / 850);
        p += (cap - p) * k;
        if (ready && p > 0.985) p = 1;
        return p;
      },
      isReady: function () { return ready; },
      value: function () { return p; }
    };
  }

/* GoldenDoor3D — 金の両開き扉（アーチ型）の手続き3Dビルダー
 *
 * 質感の正本レシピは ~/workspace/3d-library/materials/golden-door.js。
 * このブロックは door-gate.js（実行時）と 3D ライブラリ登録物の両方へ
 * 同一バイトで埋め込まれる中核。値はレシピ側と一致させること。
 *
 * 金属感の作法（3D作法の既定）：
 * - 金は「色」では作らない。metalness=1 の表面に、手続き生成した
 *   equirect 環境（暗いホール＋暖かい光帯）を PMREM 化して映し込み、
 *   扉の回転に連れて反射が表面を流れることで金属として読ませる。
 * - 質感はコード生成テクスチャ：磨かれた金の地（縦ブラッシング）＋
 *   パティナ斑（粗くなる）＋縁の摩耗（滑らかになる）を、
 *   color / roughness / bump の3枚に分けて描く。
 *
 * 寸法（m、床 y=0、扉の前面が z=0 の向き）：
 * - 扉口：幅 1.36（半幅 .68）、直線部 1.86、アーチ半径 .68、頂点 2.54
 * - 枠：外形 幅 1.76（半幅 .88）、直線部 2.04、アーチ半径 .88、頂点 2.92
 * 返り値：{ group, leftPivot, rightPivot, mats:{glow,seam,shaft,spill,dust},
 *           lights:{interior}, doorH:2.54, frameTop:2.92 }
 */
function buildGoldenDoor(THREE, opts) {
  opts = opts || {};
  var seed = opts.seed != null ? opts.seed : 20261226;
  /* 決定的乱数（再現可能な質感レシピにするため） */
  function RNG(s) { var x = s >>> 0; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
  var rnd = RNG(seed);

  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function tex(c, srgb) {
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb && THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  /* ---------- 金の3枚テクスチャ（color / roughness / bump） ---------- */
  function goldCanvases() {
    var S = 1024;
    var col = canvas(S, S), rgh = canvas(S, S), bmp = canvas(S, S);
    var g = col.getContext("2d"), r = rgh.getContext("2d"), b = bmp.getContext("2d");
    var grad = g.createLinearGradient(0, 0, 0, S);
    grad.addColorStop(0, "#dcb85f"); grad.addColorStop(0.45, "#c49a35");
    grad.addColorStop(0.8, "#a67c24"); grad.addColorStop(1, "#8a5f1a");
    g.fillStyle = grad; g.fillRect(0, 0, S, S);
    r.fillStyle = "#5a5a5a"; r.fillRect(0, 0, S, S);       /* 基準 roughness ≒ .35 */
    b.fillStyle = "#808080"; b.fillRect(0, 0, S, S);
    var i, x, y, rad, gr;
    /* 大きな色むら（鋳肌の雲） */
    for (i = 0; i < 46; i++) {
      x = rnd() * S; y = rnd() * S; rad = 90 + rnd() * 260;
      gr = g.createRadialGradient(x, y, 0, x, y, rad);
      var light = rnd() > 0.5;
      gr.addColorStop(0, light ? "rgba(240,214,130,0.10)" : "rgba(96,64,14,0.10)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
      gr = r.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, light ? "rgba(70,70,70,0.10)" : "rgba(150,150,150,0.10)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      r.fillStyle = gr; r.beginPath(); r.arc(x, y, rad, 0, 7); r.fill();
    }
    /* 縦ブラッシング（磨き目）：色の層にだけ、ごく微かに。
       roughness／bump に線を入れると環境の縦帯と共鳴して縞になるため、
       そちらは斑（ブロッチ）だけで作る。 */
    for (i = 0; i < 900; i++) {
      x = rnd() * S; var wdt = 1;
      var a = 0.005 + rnd() * 0.011, dark = rnd() > 0.55;
      g.strokeStyle = dark ? "rgba(70,48,10," + a + ")" : "rgba(255,240,190," + a + ")";
      g.lineWidth = wdt; g.beginPath(); g.moveTo(x, -10);
      g.lineTo(x + (rnd() - 0.5) * 7, S + 10); g.stroke();
    }
    /* 広い磨き場（roughness が下がって映り込みが面で読める場所） */
    for (i = 0; i < 12; i++) {
      x = rnd() * S; y = rnd() * S; rad = 150 + rnd() * 300;
      gr = r.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, "rgba(22,22,22,0.20)"); gr.addColorStop(1, "rgba(22,22,22,0)");
      r.fillStyle = gr; r.beginPath(); r.arc(x, y, rad, 0, 7); r.fill();
    }
    /* パティナ斑（窪み・縁に溜まる緑青まじりの曇り：粗く、暗く） */
    for (i = 0; i < 1100; i++) {
      x = rnd() * S; y = Math.pow(rnd(), 0.6) * S; /* 下ほど多い */
      rad = 0.6 + rnd() * 2.6; var pa = 0.04 + rnd() * 0.09;
      g.fillStyle = "rgba(58,44,14," + pa + ")";
      g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
      r.fillStyle = "rgba(215,215,215," + (pa * 1.1) + ")";
      r.beginPath(); r.arc(x, y, rad, 0, 7); r.fill();
      b.fillStyle = "rgba(30,30,30," + (pa * 0.45) + ")";
      b.beginPath(); b.arc(x, y, rad * 0.8, 0, 7); b.fill();
    }
    /* 縁の摩耗（触れる縁は磨かれて滑らか＝roughness が下がる） */
    var ew = 30;
    [[0, 0, S, ew, 0, 1], [0, S, S, -ew, 0, 1], [0, 0, ew, S, 1, 0], [S, 0, -ew, S, 1, 0]].forEach(function (e) {
      var lg = e[5] ? r.createLinearGradient(e[0], e[1], e[0] + e[2], e[1] + e[3])
                    : r.createLinearGradient(e[0], e[1], e[0] + e[2], e[1] + e[3]);
      lg.addColorStop(0, "rgba(18,18,18,0.85)"); lg.addColorStop(1, "rgba(18,18,18,0)");
      r.fillStyle = lg;
      if (e[5]) r.fillRect(Math.min(e[0], e[0] + e[2]), e[1] === 0 ? 0 : S - ew, S, ew);
      else r.fillRect(e[0] === 0 ? 0 : S - ew, 0, ew, S);
    });
    return { col: col, rgh: rgh, bmp: bmp };
  }

  /* ---------- 環境（equirect：暗いホール＋暖かい光帯） ---------- */
  function envCanvas() {
    var c = canvas(1024, 512), g = c.getContext("2d");
    g.fillStyle = "#0a0b0d"; g.fillRect(0, 0, 1024, 512);
    var gr = g.createLinearGradient(0, 240, 0, 512);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(120,80,30,0.55)");
    g.fillStyle = gr; g.fillRect(0, 240, 1024, 272);
    function strip(x, w, y0, y1, rgb, a) {
      var sg = g.createLinearGradient(x, 0, x + w, 0);
      sg.addColorStop(0, "rgba(" + rgb + ",0)");
      sg.addColorStop(0.5, "rgba(" + rgb + "," + a + ")");
      sg.addColorStop(1, "rgba(" + rgb + ",0)");
      g.fillStyle = sg; g.fillRect(x, y0, w, y1 - y0);
      var vg = g.createLinearGradient(0, y0, 0, y1);
      vg.addColorStop(0, "rgba(0,0,0,0.35)"); vg.addColorStop(0.35, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(0,0,0,0.25)");
      g.fillStyle = vg; g.fillRect(x, y0, w, y1 - y0);
    }
    strip(90, 330, 20, 350, "255,240,200", 0.95);   /* 主光：左の高い窓 */
    strip(430, 60, 90, 300, "214,226,255", 0.5);    /* 冷たい副光 */
    strip(660, 230, 40, 340, "255,216,146", 0.85);  /* 右の暖かい窓 */
    strip(930, 46, 120, 290, "255,240,205", 0.55);
    /* 天井の大きな柔らかい光（面で映るハイライトの源） */
    var ceil = g.createRadialGradient(512, 90, 10, 512, 90, 380);
    ceil.addColorStop(0, "rgba(255,246,220,0.85)"); ceil.addColorStop(1, "rgba(255,246,220,0)");
    g.fillStyle = ceil; g.fillRect(60, 0, 904, 330);
    var top = g.createRadialGradient(512, 60, 10, 512, 60, 420);
    top.addColorStop(0, "rgba(255,244,214,0.5)"); top.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = top; g.fillRect(0, 0, 1024, 300);
    return c;
  }

  /* ---------- 背景壁（暗い金属の壁＋斜めの光の筋） ---------- */
  function backdropCanvas() {
    var S = 1024, c = canvas(S, S), g = c.getContext("2d");
    g.fillStyle = "#111216"; g.fillRect(0, 0, S, S);
    var i, y;
    for (i = 0; i < 1500; i++) {                     /* 横方向のブラッシング */
      y = rnd() * S; var a = 0.015 + rnd() * 0.04;
      g.strokeStyle = rnd() > 0.5 ? "rgba(255,255,255," + a + ")" : "rgba(0,0,0," + a + ")";
      g.lineWidth = 1; g.beginPath(); g.moveTo(-10, y); g.lineTo(S + 10, y + (rnd() - 0.5) * 5); g.stroke();
    }
    g.save(); g.translate(S / 2, S / 2); g.rotate(-0.62);   /* アイコンの斜光 */
    [[-330, 340, 0.22], [210, 200, 0.15], [-40, 110, 0.1]].forEach(function (bd) {
      var bg = g.createLinearGradient(bd[0] - bd[1] / 2, 0, bd[0] + bd[1] / 2, 0);
      bg.addColorStop(0, "rgba(235,240,255,0)");
      bg.addColorStop(0.5, "rgba(235,240,255," + bd[2] + ")");
      bg.addColorStop(1, "rgba(235,240,255,0)");
      g.fillStyle = bg; g.fillRect(bd[0] - bd[1] / 2, -S, bd[1], S * 2);
    });
    g.restore();
    var vg = g.createRadialGradient(S / 2, S / 2, S * 0.2, S / 2, S / 2, S * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.55)");
    g.fillStyle = vg; g.fillRect(0, 0, S, S);
    return c;
  }

  function glowCanvas() {
    var c = canvas(256, 256), g = c.getContext("2d");
    var gr = g.createRadialGradient(128, 128, 2, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.5)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    return c;
  }
  function shaftCanvas() {
    var c = canvas(128, 256), g = c.getContext("2d");
    var img = g.createImageData(128, 256);
    for (var yy = 0; yy < 256; yy++) for (var xx = 0; xx < 128; xx++) {
      var fx = Math.sin((xx / 127) * Math.PI), fy = 1 - yy / 255;
      var a = Math.pow(fx, 1.6) * Math.pow(fy, 1.3) * 255;
      var idx = (yy * 128 + xx) * 4;
      img.data[idx] = img.data[idx + 1] = img.data[idx + 2] = 255; img.data[idx + 3] = a;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /* ---------- マテリアル ---------- */
  var gold = goldCanvases();
  function goldMat(rx, ry, ox, oy, envInt, tint) {
    var m = tex(gold.col, true), rg = tex(gold.rgh), bp = tex(gold.bmp);
    [m, rg, bp].forEach(function (t) { t.repeat.set(rx, ry); t.offset.set(ox, oy); });
    return new THREE.MeshStandardMaterial({
      map: m, roughnessMap: rg, bumpMap: bp, bumpScale: 0.05,
      color: tint || 0xffffff, metalness: 1.0, roughness: 1.0,
      envMapIntensity: envInt
    });
  }
  var leafMatL = goldMat(1 / 0.68, 1 / 2.54, 0, 0, 1.6);
  var leafMatR = goldMat(1 / 0.68, 1 / 2.54, 1, 0, 1.6);
  var frameMat = goldMat(1 / 1.76, 1 / 2.92, 0.5, 0, 1.35, 0xf3e5c3);
  var trimMat = new THREE.MeshStandardMaterial({
    color: 0x9a742f, metalness: 1.0, roughness: 0.38, envMapIntensity: 0.85
  });
  var darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x17181c, metalness: 0.75, roughness: 0.42, envMapIntensity: 0.7
  });

  var group = new THREE.Group();

  /* ---------- 背景壁（アーチの穴あき） ---------- */
  var DW = 0.68, DH = 1.86, DT = 2.54;              /* 扉口：半幅・直線高・頂点 */
  var FW = 0.88, FH = 2.04, FT = 2.92;              /* 枠外形 */
  function archPath(path, hw, sh, top) {
    path.moveTo(-hw, -0.4);
    path.lineTo(-hw, sh);
    path.absarc(0, sh, hw, Math.PI, 0, true);
    path.lineTo(hw, -0.4);
    path.lineTo(-hw, -0.4);
    return path;
  }
  var wallShape = new THREE.Shape();
  wallShape.moveTo(-16, -2); wallShape.lineTo(16, -2); wallShape.lineTo(16, 14); wallShape.lineTo(-16, 14); wallShape.closePath();
  var hole = new THREE.Path();
  hole.moveTo(-FW, -0.4); hole.lineTo(-FW, FH); hole.absarc(0, FH, FW, Math.PI, 0, true); hole.lineTo(FW, -0.4); hole.closePath();
  wallShape.holes.push(hole);
  var wallTexC = backdropCanvas();
  var wallMat = new THREE.MeshStandardMaterial({
    map: tex(wallTexC, true), metalness: 0.85, roughness: 0.46, envMapIntensity: 0.65
  });
  var wall = new THREE.Mesh(new THREE.ShapeGeometry(wallShape, 24), wallMat);
  wall.material.map.repeat.set(1 / 11, 1 / 11); wall.material.map.offset.set(0.5, 0.1);
  wall.position.z = -0.14;
  group.add(wall);

  /* ---------- 枠（押し出し） ---------- */
  var frameShape = new THREE.Shape();
  archPath(frameShape, FW, FH, FT);
  var frameHole = new THREE.Path();
  frameHole.moveTo(-DW, -0.4); frameHole.lineTo(-DW, DH); frameHole.absarc(0, DH, DW, Math.PI, 0, true); frameHole.lineTo(DW, -0.4); frameHole.closePath();
  frameShape.holes.push(frameHole);
  var frame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(frameShape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 36 }),
    frameMat
  );
  frame.position.z = -0.2;
  group.add(frame);
  /* 枠の内側にもう一段のモールディング（細いアーチ帯） */
  var bandShape = new THREE.Shape(); archPath(bandShape, 0.79, 1.955, 2.745);
  var bandHole = new THREE.Path();
  bandHole.moveTo(-0.735, -0.4); bandHole.lineTo(-0.735, 1.90); bandHole.absarc(0, 1.90, 0.735, Math.PI, 0, true); bandHole.lineTo(0.735, -0.4); bandHole.closePath();
  bandShape.holes.push(bandHole);
  var band = new THREE.Mesh(
    new THREE.ExtrudeGeometry(bandShape, { depth: 0.03, bevelEnabled: false, curveSegments: 36 }), trimMat);
  band.position.z = 0.005;
  group.add(band);
  /* 台座（プランス） */
  [-1, 1].forEach(function (s) {
    var plinth = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.3), frameMat);
    plinth.position.set(s * 0.9, 0.13, -0.03);
    group.add(plinth);
    var cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.34), trimMat);
    cap.position.set(s * 0.9, 0.285, -0.03);
    group.add(cap);
  });

  /* ---------- 扉葉 ---------- */
  function leafGeometry(sign) {
    var sh = new THREE.Shape();
    sh.moveTo(0, -0.02);
    sh.lineTo(0, DH);
    sh.absarc(sign * DW, DH, DW, sign > 0 ? Math.PI : 0, Math.PI / 2, sign > 0);
    sh.lineTo(sign * DW, -0.02);
    sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: 0.055, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 30 });
  }
  function dressLeaf(pivot, sign, mat) {
    var leaf = new THREE.Mesh(leafGeometry(sign), mat);
    leaf.position.z = -0.075;
    pivot.add(leaf);
    var front = 0.0; /* 葉の前面 z（pivot ローカル）≒ -0.075+0.055+bevel */
    front = -0.075 + 0.055 + 0.008;
    function bar(w, h, d, x, y, z, m) {
      var bmesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || trimMat);
      bmesh.position.set(x, y, z); pivot.add(bmesh); return bmesh;
    }
    /* パネルのモールディング（上下2段、アーチ下段はアーチに沿う帯） */
    function panel(cx, cy, w, h) {
      var t = 0.028, d = 0.016, z = front + 0.002;
      bar(w, t, d, cx, cy + h / 2, z); bar(w, t, d, cx, cy - h / 2, z);
      bar(t, h, d, cx - w / 2, cy, z); bar(t, h, d, cx + w / 2, cy, z);
      var inset = new THREE.Mesh(new THREE.BoxGeometry(w - 0.05, h - 0.05, 0.004), mat);
      inset.position.set(cx, cy, front + 0.001); pivot.add(inset);
    }
    var ccx = sign * DW / 2;
    panel(ccx, 0.78, 0.44, 0.86);
    panel(ccx, 1.48, 0.44, 0.5);
    /* 装飾の横帯（アイコンの帯：2本） */
    bar(0.56, 0.05, 0.03, ccx, 1.13, front + 0.006);
    bar(0.56, 0.04, 0.026, ccx, 1.045, front + 0.005);
    /* 横帯の両端の飾り玉 */
    [-1, 1].forEach(function (e) {
      var orb = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), trimMat);
      orb.position.set(ccx + e * 0.27, 1.087, front + 0.012); pivot.add(orb);
    });
    /* リング取っ手（合わせ目寄り） */
    var boss = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 20), trimMat);
    boss.rotation.x = Math.PI / 2;
    boss.position.set(sign * 0.115, 1.09, front + 0.008); pivot.add(boss);
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.0105, 12, 36), trimMat);
    ring.position.set(sign * 0.115, 1.015, front + 0.016);
    pivot.add(ring);
    /* 蝶番側の鋲（縦3点） */
    [0.3, 1.0, 1.7].forEach(function (yy) {
      var stud = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), trimMat);
      stud.position.set(sign * 0.045, yy, front + 0.004); pivot.add(stud);
    });
  }
  var leftPivot = new THREE.Group(); leftPivot.position.set(-DW, 0, -0.02);
  var rightPivot = new THREE.Group(); rightPivot.position.set(DW, 0, -0.02);
  dressLeaf(leftPivot, 1, leafMatL);
  dressLeaf(rightPivot, -1, leafMatR);
  group.add(leftPivot); group.add(rightPivot);

  /* ---------- 床・敷居・光だまり ---------- */
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 18), new THREE.MeshStandardMaterial({
    color: 0x060607, metalness: 0.6, roughness: 0.3, envMapIntensity: 0.35
  }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.001, 3.4);
  group.add(floor);
  var sill = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.045, 0.56), darkMetalMat);
  sill.position.set(0, 0.022, 0.1);
  group.add(sill);

  var glowTex = tex(glowCanvas()); glowTex.wrapS = glowTex.wrapT = THREE.ClampToEdgeWrapping;
  var shaftTex = tex(shaftCanvas()); shaftTex.wrapS = shaftTex.wrapT = THREE.ClampToEdgeWrapping;

  /* 内側の輝き（扉の向こう） */
  var glowMat = new THREE.MeshBasicMaterial({
    map: glowTex, color: 0xffbe62, transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  var glow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.9), glowMat);
  glow.position.set(0, 1.42, -1.6);
  group.add(glow);
  /* 合わせ目の光 */
  var seamMat = new THREE.MeshBasicMaterial({
    map: glowTex, color: 0xffc978, transparent: true, opacity: 0.4,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  var seam = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 2.56), seamMat);
  seam.position.set(0, 1.27, 0.012);
  group.add(seam);
  /* 光のシャフト（開くにつれて立つ） */
  var shaftMat = new THREE.MeshBasicMaterial({
    map: shaftTex, color: 0xffcf8a, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  var shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.7), shaftMat);
  shaft.position.set(0, 1.32, -0.5);
  group.add(shaft);
  /* 床の光だまり */
  var spillMat = new THREE.MeshBasicMaterial({
    map: glowTex, color: 0xffab4e, transparent: true, opacity: 0.06,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  var spill = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.1), spillMat);
  spill.rotation.x = -Math.PI / 2;
  spill.position.set(0, 0.012, 0.55);
  group.add(spill);
  /* 接地の柔らかい影（壁際と床の境を溶かす） */
  var contactMat = new THREE.MeshBasicMaterial({
    map: glowTex, color: 0x000000, transparent: true, opacity: 0.5, depthWrite: false
  });
  var contact = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.5), contactMat);
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0, 0.004, -0.02);
  group.add(contact);

  /* ---------- 塵（光の中で舞う） ---------- */
  var DUST = 150;
  var dPos = new Float32Array(DUST * 3), dSpd = new Float32Array(DUST);
  for (var di = 0; di < DUST; di++) {
    dPos[di * 3] = (rnd() - 0.5) * 2.0;
    dPos[di * 3 + 1] = rnd() * 2.8;
    dPos[di * 3 + 2] = -1.3 + rnd() * 2.2;
    dSpd[di] = 0.5 + rnd();
  }
  var dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  var dustMat = new THREE.PointsMaterial({
    size: 0.02, map: glowTex, color: 0xffd9a0, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
  });
  var dust = new THREE.Points(dustGeo, dustMat);
  group.add(dust);

  /* ---------- ライト ---------- */
  group.add(new THREE.HemisphereLight(0x3a352a, 0x0a0908, 0.25));
  var key = new THREE.DirectionalLight(0xffe6b0, 0.5); key.position.set(3.5, 5, 4.5); group.add(key);
  var rim = new THREE.DirectionalLight(0x9db4ff, 0.2); rim.position.set(-4, 2.5, 3); group.add(rim);
  var interior = new THREE.PointLight(0xffb45e, 0.15, 10, 2); interior.position.set(0, 1.5, -0.9); group.add(interior);
  var fill = new THREE.PointLight(0xffd9a0, 0.18, 12, 2); fill.position.set(0, 1.7, 3.2); group.add(fill);

  return {
    group: group,
    leftPivot: leftPivot, rightPivot: rightPivot,
    envCanvas: envCanvas(),
    mats: { glow: glowMat, seam: seamMat, shaft: shaftMat, spill: spillMat, dust: dustMat },
    dustGeo: dustGeo, dustSpd: dSpd, dustCount: DUST,
    lights: { interior: interior },
    doorH: DT, frameTop: FT
  };
}

  /* ================= 3D エンジン ================= */
  function loadThree(candidates) {
    return new Promise(function (resolve, reject) {
      if (window.THREE) { resolve(window.THREE); return; }
      var i = 0;
      (function next() {
        if (i >= candidates.length) { reject(new Error("three load failed")); return; }
        var src = candidates[i++];
        var s = document.createElement("script");
        s.src = src; s.async = true;
        s.onload = function () { if (window.THREE) resolve(window.THREE); else next(); };
        s.onerror = function () { next(); };
        document.head.appendChild(s);
      })();
    });
  }
  function threeCandidates(opts) {
    if (opts.threeSrc) return [opts.threeSrc];
    var list = [];
    if (SCRIPT_URL) list.push(SCRIPT_URL.replace(/[^\/]*$/, "three.min.js"));
    list.push("shared/three.min.js");
    return list;
  }

  function createScene3D(THREE, canvas) {
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "high-performance" });
    } catch (e) { return null; }
    renderer.setClearColor(0x0a0a0c, 1);
    if (THREE.ACESFilmicToneMapping) renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    var scene = new THREE.Scene();
    var built = buildGoldenDoor(THREE, {});
    scene.add(built.group);

    var envTex = new THREE.CanvasTexture(built.envCanvas);
    if (THREE.EquirectangularReflectionMapping) envTex.mapping = THREE.EquirectangularReflectionMapping;
    try {
      var pmrem = new THREE.PMREMGenerator(renderer);
      var envRT = pmrem.fromEquirectangular(envTex);
      scene.environment = envRT.texture;
      pmrem.dispose();
    } catch (e) { scene.environment = envTex; }

    var camera = new THREE.PerspectiveCamera(42, 1, 0.05, 60);
    var camY = 1.34;
    function fitZ() {
      var a = camera.aspect || 1;
      var t = Math.tan((camera.fov * Math.PI / 180) / 2);
      return Math.max(2.2 / t, 1.10 / (t * a)) + 0.15;
    }
    function resize() {
      var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(Math.min(dpr, 1.5));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      return fitZ();
    }
    var zFit = resize();

    return {
      renderer: renderer, scene: scene, camera: camera, built: built,
      fitZ: function () { return zFit; },
      resize: function () { zFit = resize(); return zFit; },
      render: function () { renderer.render(scene, camera); },
      dispose: function () { try { renderer.dispose(); } catch (e) {} }
    };
  }

  /* 3D の見た目を進捗・開き角に結びつける */
  function applyDoor3D(S, angle, progP, openNorm, t) {
    var b = S.built;
    b.leftPivot.rotation.y = angle;
    b.rightPivot.rotation.y = -angle;
    var seamO = clamp(0.38 + 0.5 * progP, 0, 1) * (angle > 0.12 ? clamp(1 - (angle - 0.12) / 0.25, 0, 1) : 1);
    b.mats.seam.opacity = seamO;
    b.mats.glow.opacity = 0.8 + 0.35 * openNorm;
    b.mats.shaft.opacity = 0.55 * openNorm;
    b.mats.spill.opacity = 0.05 + 0.2 * Math.max(progP, openNorm);
    b.mats.dust.opacity = 0.7 * clamp(progP * 0.6 + openNorm, 0, 1);
    b.lights.interior.intensity = 0.15 + 0.6 * progP + 2.6 * openNorm;
  }
  function stepDust(S, dt, t, energy) {
    var pos = S.built.dustGeo.attributes.position, arr = pos.array, spd = S.built.dustSpd;
    for (var i = 0; i < S.built.dustCount; i++) {
      var j = i * 3;
      arr[j + 1] += dt * 0.055 * spd[i] * (0.35 + energy);
      arr[j] += Math.sin(t * 0.7 + i * 1.7) * 0.0007;
      if (arr[j + 1] > 2.9) { arr[j + 1] = 0.04; arr[j] = (Math.random() - 0.5) * 2.0; }
    }
    pos.needsUpdate = true;
  }

  /* ================= 再生（統括） ================= */
  var active = null;
  var activeSkip = null;
  var probe = { mode: "idle", crack: 0, angle: 0, camZ: 0, released: false, threeAt: 0 };

  function play(opts) {
    opts = opts || {};
    if (active) return active.promise;
    injectStyle();
    var iconSrc = opts.iconSrc || "icon-512.png";
    var minMs = opts.minMs != null ? opts.minMs : 650;
    var maxMs = opts.maxMs != null ? opts.maxMs : 6000;
    var boot = document.getElementById("ldg-boot");
    var overlay, flat = null, S3 = null, finished = false;
    var prevOverflow = document.documentElement.style.overflow;
    var t0 = Date.now();

    if (boot) { window.__LDG_TAKEN__ = true; overlay = boot; overlay.innerHTML = ""; }
    else { overlay = document.createElement("div"); document.body.appendChild(overlay); }
    overlay.className = "ldg-overlay";
    overlay.setAttribute("role", "presentation");
    document.documentElement.style.overflow = "hidden";

    /* v2.2：画面比へ拡張済みのアートを全面表示する（ぼかしレイヤーは廃止）。
       3D canvas（z-index:1、不透明）が着けばその下に隠れる。アートが無い／
       読み込めない場合は従来の中央スクエア（bootimg）表示に落とす。 */
    var artSpec = null, artImg = null;
    (function pickArt() {
      var wantTall = window.innerHeight > window.innerWidth;
      var spec = wantTall ? (opts.artTall || opts.artWide) : (opts.artWide || opts.artTall);
      if (spec && spec.src) artSpec = spec;
    })();

    var cap = document.createElement("div");
    cap.className = "ldg-cap"; cap.textContent = "STUDIO";
    function phase(name) { try { if (opts.onPhase) opts.onPhase(name); } catch (e) {} }
    var ph = null;
    function showBootImg() {
      if (ph) return;
      ph = document.createElement("img");
      ph.className = "ldg-bootimg"; ph.src = iconSrc; ph.alt = "";
      overlay.appendChild(ph);
    }
    if (artSpec) {
      artImg = document.createElement("img");
      artImg.className = "ldg-art"; artImg.src = artSpec.src; artImg.alt = "";
      artImg.setAttribute("aria-hidden", "true");
      artImg.addEventListener("error", function () {
        if (artImg && artImg.parentNode) artImg.parentNode.removeChild(artImg);
        artImg = null; artSpec = null;
        showBootImg();
      });
      overlay.appendChild(artImg);
    } else {
      showBootImg();
    }

    /* アート表示時：2.5D ステージを、アートが cover 表示されたときの
       原画スクエア領域の実 rect へ一致させ、キャプションをその直下に置く。
       artSpec = { src, w, h, x, y, s }（x,y は原画スクエアの左上、s は一辺、
       いずれもアート実ピクセル）。 */
    function layoutArt() {
      if (!artSpec || !flat) return;
      var vw = overlay.clientWidth || window.innerWidth;
      var vh = overlay.clientHeight || window.innerHeight;
      var k = Math.max(vw / artSpec.w, vh / artSpec.h);
      var dx = (vw - artSpec.w * k) / 2, dy = (vh - artSpec.h * k) / 2;
      var sx = dx + artSpec.x * k, sy = dy + artSpec.y * k, ss = artSpec.s * k;
      flat.stage.style.left = sx + "px";
      flat.stage.style.top = sy + "px";
      flat.stage.style.width = ss + "px";
      flat.stage.style.height = ss + "px";
      if (cap.parentNode) {
        /* キャプションはステージ下端ではなく扉の下端直下へ（横長画面では
           スクエアが画面の高さいっぱいになり、下端基準だと画面外へ出る）。 */
        cap.style.left = (sx + ss / 2) + "px";
        cap.style.top = (sy + LEAF.bottom * ss + 10) + "px";
      }
    }
    probe.mode = "boot"; probe.crack = 0; probe.angle = 0; probe.released = false; probe.threeAt = 0;

    var promise = new Promise(function (resolve) {
      var raf = 0, fading = false;
      function cleanup() {
        if (raf) cancelAnimationFrame(raf);
        document.documentElement.style.overflow = prevOverflow;
        if (S3) S3.dispose();
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        active = null; activeSkip = null;
        probe.mode = "done";
        phase("done");
        resolve();
      }
      function startFade(ms) {
        if (fading || finished) return; fading = true;
        overlay.style.transition = "opacity " + ms + "ms ease";
        overlay.style.opacity = "0";
        setTimeout(cleanup, ms + 120);
      }

      /* ---- 2.5D の本開き（v1 の挙動） ---- */
      function finishFlat(fast) {
        if (finished) return; finished = true;
        phase("enter");
        if (!flat) { startFade(200); setTimeout(cleanup, 350); return; }
        flat.left.style.transition = "none";
        flat.right.style.transition = "none";
        var pace = fast ? 0.5 : 1;
        var dDoor = 1050 * pace, dCam = 1250 * pace;
        var easeDoor = "cubic-bezier(.55,.06,.25,1)";
        flat.left.animate(
          [{ transform: flat.left.style.transform || "rotateY(0deg)" }, { transform: "rotateY(103deg)" }],
          { duration: dDoor, easing: easeDoor, fill: "forwards" });
        flat.right.animate(
          [{ transform: flat.right.style.transform || "rotateY(0deg)" }, { transform: "rotateY(-103deg)" }],
          { duration: dDoor, easing: easeDoor, fill: "forwards" });
        flat.interior.animate(
          [{ opacity: flat.interior.style.opacity || 0.3 }, { opacity: 1 }],
          { duration: dDoor * 0.9, easing: "ease-out", fill: "forwards" });
        flat.stage.animate(
          [{ transform: "scale(1)" }, { transform: "scale(2.45)" }],
          { duration: dCam, delay: 240 * pace, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" });
        /* v2.2：アート表示時は背景アートも同じズームで連動させる。扉中心＝
           画面中心（中央配置のアウトペイント＋cover の性質）なので、原点を
           共有する同率ズームで合成が崩れず、場面ごと扉へ吸い込まれる。 */
        if (artImg) {
          artImg.animate(
            [{ transform: "scale(1)" }, { transform: "scale(2.45)" }],
            { duration: dCam, delay: 240 * pace, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" });
        }
        overlay.animate(
          [{ opacity: 1 }, { opacity: 1 }, { opacity: 0 }],
          { duration: dCam, delay: 240 * pace, easing: "ease-in", fill: "forwards" })
          .onfinish = cleanup;
        setTimeout(cleanup, 240 * pace + dCam + 500);
      }

      /* ---- 3D の本開き：ばねで解放 ---- */
      var OPEN = 1.83, STOP = 1.94;
      var doorSpring = new Spring(0, { stiffness: 30, damping: 8.2, mass: 3.0 });
      var camSpring = null;
      var released = false, releaseAt = 0, timeScale = 1;
      function release3D(fast) {
        if (released) return; released = true; probe.released = true;
        releaseAt = Date.now();
        phase("enter");
        doorSpring.x = crackAngle; doorSpring.v = 0; doorSpring.set(OPEN);
        camSpring = new Spring(camZ, { stiffness: 9, damping: 5.6, mass: 2.2 });
        camSpring.set(0.8);
        if (fast) timeScale = 2.3;
      }

      function onSkip() {
        if (finished || fading) return;
        var wait = Math.max(0, minMs - (Date.now() - t0));
        if (S3 && !released) { setTimeout(function () { release3D(true); }, wait); return; }
        if (S3 && released) { timeScale = 2.6; if (camZ < 2.3) startFade(420); return; }
        if (wait > 0) setTimeout(function () { finishFlat(true); }, wait);
        else finishFlat(true);
      }
      activeSkip = onSkip;
      overlay.addEventListener("pointerdown", onSkip);
      window.addEventListener("keydown", onSkip);

      /* 静止画フォールバック（reduced motion） */
      if (reducedMotion()) {
        overlay.appendChild(cap);
        setTimeout(function () { finishFlat(true); }, 250);
        active = { promise: promise };
        return;
      }

      var prog = makeProgress(opts);
      var crackAngle = 0, camZ = 0, mode = "boot", threeFailed = false;
      var THREE_GRACE = opts.threeGraceMs != null ? opts.threeGraceMs : 2600;
      var last = performance.now(), tSec = 0;

      /* アイコン → 2.5D ステージ（割れ表示の土台。3D が先なら作らない） */
      loadIcon(iconSrc).then(function (img) {
        if (finished || S3) return;
        var size = Math.min(1024, Math.max(512, img.naturalWidth || 512));
        flat = buildStage(img, size);
        if (ph && ph.parentNode) ph.parentNode.removeChild(ph);
        if (artSpec) {
          flat.stage.style.position = "absolute";
          flat.stage.style.margin = "0";
          cap.style.position = "absolute";
          cap.style.transform = "translateX(-50%)";
        }
        overlay.appendChild(flat.stage);
        overlay.appendChild(cap);
        layoutArt();
        mode = "flat"; probe.mode = "flat";
        phase("built");
        setCrack(flat, 0);
      }).catch(function () { if (!finished && !S3) { finished = true; cleanup(); } });

      /* three.js を裏で読む → 用意できたら 3D へ引き継ぐ */
      loadThree(threeCandidates(opts)).then(function (THREE) {
        if (finished || released) return;
        var cv = document.createElement("canvas");
        cv.className = "ldg-gl"; cv.setAttribute("aria-hidden", "true");
        overlay.insertBefore(cv, overlay.firstChild);
        var s3 = createScene3D(THREE, cv);
        if (!s3) { cv.remove(); return; }
        S3 = s3; probe.threeAt = Date.now() - t0;
        camZ = S3.fitZ();
        if (!cap.parentNode) overlay.appendChild(cap);
        overlay.classList.add("ldg-3d");
        requestAnimationFrame(function () {
          cv.classList.add("on");
          if (flat) { flat.stage.style.opacity = "0"; setTimeout(function () { if (flat && flat.stage.parentNode) flat.stage.remove(); }, 420); }
          if (ph && ph.parentNode) ph.parentNode.removeChild(ph);
          /* 3D ではキャプションは .ldg-3d の CSS（下部中央）が正。
             アート配置で付けた inline 座標を外して CSS に委ねる。 */
          if (artSpec && cap.parentNode) { cap.style.left = ""; cap.style.top = ""; }
        });
        mode = "3d"; probe.mode = "3d";
        phase("built3d");
      }).catch(function () { threeFailed = true; /* 2.5D のまま進む */ });

      window.addEventListener("resize", function () {
        layoutArt();
        if (S3 && !released) { S3.resize(); camZ = S3.fitZ(); }
        else if (S3) S3.resize();
      });

      /* 統括ループ */
      (function frame(now) {
        if (finished || fading) return;
        raf = requestAnimationFrame(frame);
        var dtMs = Math.min(100, now - last); last = now;
        var dt = dtMs / 1000; tSec += dt;
        var p = prog.tick(dtMs);
        var elapsed = Date.now() - t0;

        if (mode === "flat" && flat) setCrack(flat, p * 0.9);

        if (S3) {
          if (!released) {
            var target = 0.105 * easeOutCubic(clamp(p * 0.92, 0, 1));
            crackAngle = damp(crackAngle, target, 7, dt);
            applyDoor3D(S3, crackAngle, p, 0, tSec);
            S3.camera.position.set(
              0.035 * Math.sin(tSec * 0.45) + 0.02 * Math.sin(tSec * 0.9 + 1.3),
              1.34 + 0.025 * Math.sin(tSec * 0.6 + 0.5),
              camZ);
            S3.camera.lookAt(0, 1.3, 0);
            probe.crack = crackAngle;
          } else {
            var sdt = dt * timeScale;
            doorSpring.update(sdt);
            if (doorSpring.x > STOP) { doorSpring.x = STOP; doorSpring.v *= -0.06; }
            if (doorSpring.x < 0) { doorSpring.x = 0; doorSpring.v = 0; }
            camSpring.update(sdt);
            camZ = camSpring.x;
            var openNorm = clamp(doorSpring.x / OPEN, 0, 1);
            applyDoor3D(S3, doorSpring.x, 1, openNorm, tSec);
            S3.camera.position.set(
              0.02 * Math.sin(tSec * 0.45),
              1.34 + 0.015 * Math.sin(tSec * 0.6 + 0.5),
              camZ);
            S3.camera.lookAt(0, 1.3, 0);
            probe.angle = doorSpring.x; probe.camZ = camZ;
            if ((camZ < 1.45 && doorSpring.x > 1.5) || Date.now() - releaseAt > 3400) startFade(520);
          }
          stepDust(S3, dt, tSec, clamp(p + (released ? 1 : 0), 0, 1.6));
          S3.render();
        }

        if (!released && !finished) {
          if ((prog.isReady() && elapsed >= minMs) || elapsed >= maxMs) {
            /* バランス調整：ready が先に来ても、3D の到着見込みがある間は
               上限つきで少しだけ待つ（割れが進捗を見せ続ける）。
               three が失敗済み・猶予切れ・上限到達なら即開く。 */
            var holdFor3D = !S3 && !threeFailed && elapsed < THREE_GRACE && elapsed < maxMs;
            if (!holdFor3D) {
              if (S3) release3D(prog.isReady() && elapsed < 1600);
              else finishFlat(prog.isReady() && elapsed < 1600);
            }
          }
        }
      })(performance.now());

      setTimeout(function () {
        if (finished || fading) return;
        if (S3 && !released) release3D(false);
        else if (!S3) finishFlat(false);
      }, maxMs + 2500);
    });

    active = { promise: promise };
    return promise;
  }

  function shouldPlay(opts) {
    opts = opts || {};
    try {
      if (/[?&]gate(=|&|$)/.test(location.search)) return true;
      if (opts.force) return true;
      if (sessionStorage.getItem("ldg-played")) return false;
      var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
        || window.navigator.standalone === true;
      if (standalone) return true;
      if (!localStorage.getItem("ldg-seen")) return true;
      /* 2026-12-30 本人指示：部屋から STUDIO に戻る時は扉の演出なしで
         そのままトップを表示する。かつてあった referrer 判定（同一
         オリジン・別パスからの到着で再生）は撤去した。再生するのは
         初回訪問／standalone 起動／?gate の時だけ。ポータル側の
         willPlay 複製（LDG-EARLY／PORTAL-SNAP／FDG-INIT v2）も同一。 */
    } catch (e) { return false; }
    return false;
  }

  function maybePlay(opts) {
    opts = opts || {};
    if (!shouldPlay(opts)) return false;
    try {
      sessionStorage.setItem("ldg-played", "1");
      localStorage.setItem("ldg-seen", "1");
    } catch (e) {}
    play(opts);
    return true;
  }

  function mountLoop(el, opts) {
    opts = opts || {};
    injectStyle();
    return loadIcon(opts.iconSrc || "icon-512.png").then(function (img) {
      var parts = buildStage(img, Math.min(1024, Math.max(512, img.naturalWidth || 512)));
      parts.interior.style.opacity = 0.55;
      el.appendChild(parts.stage);
      if (!reducedMotion()) {
        var base = "rotateY(0deg)", open = "rotateY(7deg)";
        parts.left.animate(
          [{ transform: base }, { transform: open }, { transform: base }],
          { duration: 5200, iterations: Infinity, easing: "ease-in-out" });
        parts.right.animate(
          [{ transform: base }, { transform: "rotateY(-7deg)" }, { transform: base }],
          { duration: 5200, iterations: Infinity, easing: "ease-in-out" });
      }
      return parts;
    });
  }

  window.LayerDoorGate = {
    version: VERSION,
    play: play,
    maybePlay: maybePlay,
    shouldPlay: shouldPlay,
    mountLoop: mountLoop,
    dismiss: function () { if (activeSkip) activeSkip(); },
    _leaf: LEAF,
    _probe: function () { return probe; }
  };
})();
