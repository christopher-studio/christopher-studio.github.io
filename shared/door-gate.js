/* LayerDoorGate — 金の扉の入場ゲート（window.LayerDoorGate）
 *
 * STUDIO の PWA アイコン（金の両開き扉）を、そのまま「開いて中へ入る」
 * オープニングにする共通部品。新規の絵は作らない：既存のアイコン画像を
 * 読み込み、扉の葉の輪郭で canvas 切り分けした3層（枠／左扉／右扉）を
 * 実行時に生成する。閉じた状態は元画像とピクセル同一。
 *
 * 読み込みカバー兼用（2026-12-25 本人仕様）：
 * - 進捗はマイルストーン制（DOMContentLoaded / リソース静定 / window load /
 *   readyFn）＋間は漸近クリープ。扉は進捗に比例して割れて開き、合わせ目の
 *   光が強まる（進捗の手がかりは扉そのもの。完了を偽らない）。
 * - 常時の ambient（光のシマー等）は CSS/WAAPI の transform・opacity のみ
 *   ＝コンポジタ駆動。メインスレッドが重いパースで止まっても動きは止まらない。
 * - ready で本開き（扉が開く→ドリーイン→フェードで実ページを現す）。
 *   最短 650ms、上限 maxMs（既定 6000）で必ず入場。タップ／キーでスキップ。
 * - prefers-reduced-motion では静止画フェードのみ。
 *
 * 使い方（ポータル）：shared/door-gate.js を script タグで読み込み、
 *   LayerDoorGate.maybePlay({ iconSrc: "icon-512.png" }) を呼ぶ。
 * ループ版（カード絵）：LayerDoorGate.mountLoop(el, { iconSrc })
 *
 * 注意：このファイルのコメント・文字列に script 終了タグを書かないこと
 * （HTML へインライン展開すると壊れる。motion/spring.js と同じ作法）。
 */
(function () {
  "use strict";
  if (window.LayerDoorGate) return;

  var VERSION = "1.0.0";

  /* アイコン（512×512）の葉の輪郭。正本画像の実測値（2026-12-25、
     ~/workspace/studio-animated-cards-2026-12-25/RECORD.md）。 */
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
    /* inset: 正で内側へ（枠の穴用）、負で外側へ（扉パネル用）。
       half: "l" | "r" | null（全体） */
    var ax = LEAF.cx, ay = 0.60; /* 縮小の錨（扉口の下寄り中心） */
    function T(x, y) {
      var k = 1 - inset;
      return [ (ax + (x - ax) * k) * S, (ay + (y - ay) * k) * S ];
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
    ".ldg-overlay{position:fixed;inset:0;z-index:99000;background:#101013;color:#e8e2d4;",
    "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;",
    "font-family:inherit;overflow:hidden;-webkit-tap-highlight-color:transparent}",
    ".ldg-stage{position:relative;width:min(86vmin,500px);aspect-ratio:1/1;",
    "perspective:1150px;will-change:transform}",
    ".ldg-layer{position:absolute;inset:0;width:100%;height:100%}",
    "canvas.ldg-layer{display:block}",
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
    ".ldg-cap{font-size:.72rem;letter-spacing:.42em;opacity:.55;text-indent:.42em}",
    ".ldg-bootimg{width:min(86vmin,500px);aspect-ratio:1/1;object-fit:contain;display:block}",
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
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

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
    var a = 17 * easeOutCubic(Math.max(0, Math.min(1, frac)));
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

  var active = null;
  var activeSkip = null;

  function play(opts) {
    opts = opts || {};
    if (active) return active.promise;
    injectStyle();
    var iconSrc = opts.iconSrc || "icon-512.png";
    var minMs = opts.minMs != null ? opts.minMs : 650;
    var maxMs = opts.maxMs != null ? opts.maxMs : 6000;
    var boot = document.getElementById("ldg-boot");
    var overlay, parts = null, finished = false, enteredAt = 0;
    var prevOverflow = document.documentElement.style.overflow;

    if (boot) { window.__LDG_TAKEN__ = true; overlay = boot; overlay.innerHTML = ""; }
    else {
      overlay = document.createElement("div");
      document.body.appendChild(overlay);
    }
    overlay.className = "ldg-overlay";
    overlay.setAttribute("role", "presentation");
    document.documentElement.style.overflow = "hidden";

    var cap = document.createElement("div");
    cap.className = "ldg-cap"; cap.textContent = "STUDIO";
    function phase(name) { try { if (opts.onPhase) opts.onPhase(name); } catch (e) {} }
    /* 構築が終わるまでの間もアイコンそのものを見せる（暗転させない） */
    var ph = document.createElement("img");
    ph.className = "ldg-bootimg"; ph.src = iconSrc; ph.alt = "";
    overlay.appendChild(ph);

    var promise = new Promise(function (resolve) {
      function cleanup() {
        document.documentElement.style.overflow = prevOverflow;
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        active = null; activeSkip = null;
        phase("done");
        resolve();
      }
      function finishEnter(fast) {
        if (finished) return; finished = true;
        phase("enter");
        if (!parts) { /* 絵が来なかった：静かに消える */
          overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" })
            .onfinish = cleanup;
          setTimeout(cleanup, 350);
          return;
        }
        parts.left.style.transition = "none";
        parts.right.style.transition = "none";
        var pace = fast ? 0.5 : 1;
        var dDoor = 1050 * pace, dCam = 1250 * pace;
        var easeDoor = "cubic-bezier(.55,.06,.25,1)";
        var aL = parts.left.animate(
          [{ transform: parts.left.style.transform || "rotateY(0deg)" }, { transform: "rotateY(103deg)" }],
          { duration: dDoor, easing: easeDoor, fill: "forwards" });
        var aR = parts.right.animate(
          [{ transform: parts.right.style.transform || "rotateY(0deg)" }, { transform: "rotateY(-103deg)" }],
          { duration: dDoor, easing: easeDoor, fill: "forwards" });
        parts.interior.animate(
          [{ opacity: parts.interior.style.opacity || 0.3 }, { opacity: 1 }],
          { duration: dDoor * 0.9, easing: "ease-out", fill: "forwards" });
        var cam = parts.stage.animate(
          [{ transform: "scale(1)" }, { transform: "scale(2.45)" }],
          { duration: dCam, delay: 240 * pace, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" });
        cam.onfinish = function () {};
        overlay.animate(
          [{ opacity: 1 }, { opacity: 1 }, { opacity: 0 }],
          { duration: dCam, delay: 240 * pace, easing: "ease-in", fill: "forwards" })
          .onfinish = cleanup;
        setTimeout(cleanup, 240 * pace + dCam + 500); /* 保険 */
      }
      function onSkip() {
        if (finished) return;
        var wait = Math.max(0, minMs - (Date.now() - t0));
        if (wait > 0) { setTimeout(function () { finishEnter(true); }, wait); }
        else finishEnter(true);
      }
      activeSkip = onSkip;
      overlay.addEventListener("pointerdown", onSkip);
      window.addEventListener("keydown", onSkip);

      var t0 = Date.now();
      /* 静止画フォールバック（reduced motion）: プレースホルダのまま短く出す */
      if (reducedMotion()) {
        overlay.appendChild(cap);
        setTimeout(function () { finishEnter(true); }, 250);
        return;
      }
      loadIcon(iconSrc).then(function (img) {
        if (finished) return;
        var size = Math.min(1024, Math.max(512, img.naturalWidth || 512));
        parts = buildStage(img, size);
        if (ph.parentNode) ph.parentNode.removeChild(ph);
        overlay.appendChild(parts.stage);
        overlay.appendChild(cap);
        phase("built");
        setCrack(parts, 0);
        var prog = makeProgress(opts);
        var last = performance.now();
        (function frame(now) {
          if (finished) return;
          var dt = now - last; last = now;
          var p = prog.tick(dt);
          setCrack(parts, p * 0.9);
          var elapsed = Date.now() - t0;
          if ((prog.isReady() && elapsed >= minMs) || elapsed >= maxMs) {
            enteredAt = Date.now();
            var fast = prog.isReady() && elapsed < 1600;
            finishEnter(fast);
            return;
          }
          requestAnimationFrame(frame);
        })(performance.now());
      }).catch(function () {
        if (!finished) { finished = true; cleanup(); }
      });
      setTimeout(function () { if (!finished) { enteredAt = Date.now(); finishEnter(false); } }, maxMs + 2500);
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
      var ref = document.referrer || "";
      if (ref) {
        var u = new URL(ref);
        if (u.origin === location.origin && u.pathname !== location.pathname) return true;
      }
    } catch (e) { /* 判定できない時は出さない */ return false; }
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
    _leaf: LEAF
  };
})();
