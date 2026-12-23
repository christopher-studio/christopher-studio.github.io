/* entrance-depth.js — Depth Scroll entrance (prototype, 2026-12-23)
 *
 * A purely visual "walk through the gate" dolly-in veil that plays over the
 * museum's own opening when a visitor taps the museum entry button.
 * Learned from @equaldesign.inc "DEPTH SCROLL" (gate dolly-in).
 *
 * Contract (deliberately non-invasive):
 * - Never calls preventDefault / stopPropagation; the museum opens exactly
 *   as before, underneath the veil. The veil has pointer-events:none.
 * - Does not touch walk/focus grammar, fullscreen handling, or museum state.
 * - Skips itself under prefers-reduced-motion.
 * - Self-detects the site: #museumGo -> ART theme; .px-btn-hero /
 *   .px-walkbar .px-btn -> PHOTOS theme.
 * Connection: one <script src="entrance-depth.js"></script> after the
 * museum's own script tag (museum.js / photo-exhibit.js). Nothing else.
 */
(function () {
  "use strict";
  if (window.__ENTRANCE_DEPTH__) return;
  window.__ENTRANCE_DEPTH__ = 1;

  var DURATION = 1750; // ms, one pass through the gate
  var playing = false;

  var THEMES = {
    art: {
      bg: "#14100b",
      frame: "rgba(201,168,106,.85)",
      frameSoft: "rgba(201,168,106,.34)",
      wall: "linear-gradient(90deg,#241a10,#171008)",
      wallR: "linear-gradient(270deg,#241a10,#171008)",
      glow: "rgba(255,214,150,.55)",
      title: "世界美術館",
      sub: "WORLD ART MUSEUM"
    },
    photos: {
      bg: "#100c09",
      frame: "rgba(243,239,227,.8)",
      frameSoft: "rgba(243,239,227,.3)",
      wall: "linear-gradient(90deg,#2a2019,#171009)",
      wallR: "linear-gradient(270deg,#2a2019,#171009)",
      glow: "rgba(255,226,178,.5)",
      title: "写真美術館",
      sub: "PHOTO MUSEUM"
    }
  };

  var CSS = [
    ".ed-veil{position:fixed;inset:0;z-index:999999;pointer-events:none;overflow:hidden;",
    "display:flex;align-items:center;justify-content:center;opacity:0}",
    ".ed-stage{position:absolute;inset:0;will-change:transform}",
    ".ed-frame{position:absolute;left:50%;top:50%;box-sizing:border-box;",
    "border:2px solid var(--ed-frame);border-radius:6px;will-change:transform,opacity}",
    ".ed-frame.soft{border-color:var(--ed-frame-soft)}",
    ".ed-wall{position:absolute;top:-6%;bottom:-6%;width:36vw;will-change:transform,opacity}",
    ".ed-wall.l{left:-4vw}.ed-wall.r{right:-4vw}",
    ".ed-glow{position:absolute;left:50%;top:50%;width:70vmin;height:70vmin;border-radius:50%;",
    "transform:translate(-50%,-50%);will-change:transform,opacity}",
    ".ed-title{position:relative;text-align:center;will-change:transform,opacity}",
    ".ed-title .t1{font-family:Georgia,'Hiragino Mincho ProN',serif;color:#f5eedd;",
    "font-size:clamp(26px,5.2vw,46px);letter-spacing:.3em;text-indent:.3em}",
    ".ed-title .t2{margin-top:10px;color:var(--ed-frame);font-size:clamp(10px,1.5vw,13px);",
    "letter-spacing:.5em;text-indent:.5em}"
  ].join("");

  function buildVeil(theme) {
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    var veil = document.createElement("div");
    veil.className = "ed-veil";
    veil.setAttribute("aria-hidden", "true");
    veil.style.background =
      "radial-gradient(ellipse at center, rgba(0,0,0,0) 30%, " + theme.bg + " 88%)," + theme.bg;
    veil.style.setProperty("--ed-frame", theme.frame);
    veil.style.setProperty("--ed-frame-soft", theme.frameSoft);

    var stage = document.createElement("div");
    stage.className = "ed-stage";

    var glow = document.createElement("div");
    glow.className = "ed-glow";
    glow.style.background =
      "radial-gradient(circle, " + theme.glow + " 0%, rgba(0,0,0,0) 62%)";
    stage.appendChild(glow);

    var wallL = document.createElement("div");
    wallL.className = "ed-wall l";
    wallL.style.background = theme.wall;
    stage.appendChild(wallL);
    var wallR = document.createElement("div");
    wallR.className = "ed-wall r";
    wallR.style.background = theme.wallR;
    stage.appendChild(wallR);

    // three nested gate frames, nearest last (passes the camera last)
    var frames = [];
    [0, 1, 2].forEach(function (i) {
      var f = document.createElement("div");
      f.className = "ed-frame" + (i === 1 ? " soft" : "");
      f.style.width = "58vmin";
      f.style.height = "76vmin";
      stage.appendChild(f);
      frames.push(f);
    });

    var title = document.createElement("div");
    title.className = "ed-title";
    var t1 = document.createElement("div");
    t1.className = "t1";
    t1.textContent = theme.title;
    var t2 = document.createElement("div");
    t2.className = "t2";
    t2.textContent = theme.sub;
    title.appendChild(t1);
    title.appendChild(t2);

    veil.appendChild(stage);
    veil.appendChild(title);
    document.body.appendChild(veil);
    return { veil: veil, stage: stage, frames: frames, wallL: wallL, wallR: wallR, glow: glow, title: title };
  }

  function easeInCubic(x) { return x * x * x; }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

  function play(site) {
    if (playing) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var theme = THEMES[site];
    if (!theme) return;
    playing = true;

    var ui = buildVeil(theme);
    var t0 = null;

    function frameScale(i, p) {
      // each frame starts at its own depth and rushes past the camera
      var start = [0.34, 0.62, 1.0][i];
      var local = Math.min(1, Math.max(0, (p - i * 0.13) / (1 - i * 0.13)));
      return start * (1 + easeInCubic(local) * 5.2);
    }

    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / DURATION);

      // veil: fast fade-in, hold, dissolve at the end as the museum appears
      var opIn = Math.min(1, p / 0.1);
      var opOut = p > 0.78 ? 1 - easeOutCubic((p - 0.78) / 0.22) : 1;
      ui.veil.style.opacity = String(opIn * opOut);

      // whole stage pushes forward (the dolly)
      var push = 1 + easeInCubic(p) * 0.14;
      ui.stage.style.transform = "scale(" + push.toFixed(4) + ")";

      ui.frames.forEach(function (f, i) {
        var s = frameScale(i, p);
        var fo = s > 2.4 ? Math.max(0, 1 - (s - 2.4) / 1.6) : 1;
        f.style.transform =
          "translate(-50%,-50%) scale(" + s.toFixed(4) + ")";
        f.style.opacity = String(fo);
      });

      // side walls rush outward past the camera
      var wOut = easeInCubic(p) * 46;
      ui.wallL.style.transform = "translateX(" + (-wOut).toFixed(2) + "vw) scaleY(1.06)";
      ui.wallR.style.transform = "translateX(" + wOut.toFixed(2) + "vw) scaleY(1.06)";
      var wOp = String(0.92 * (1 - p * 0.55));
      ui.wallL.style.opacity = wOp;
      ui.wallR.style.opacity = wOp;

      // centre glow grows as we approach the hall
      var g = 0.35 + easeInCubic(p) * 1.5;
      ui.glow.style.transform =
        "translate(-50%,-50%) scale(" + g.toFixed(4) + ")";
      ui.glow.style.opacity = String(0.35 + p * 0.65);

      // title: readable at the gate, then we pass it
      var tOp = p < 0.3 ? p / 0.3 : Math.max(0, 1 - (p - 0.42) / 0.25);
      ui.title.style.opacity = String(Math.min(1, tOp));
      var tScale = 1 + easeInCubic(Math.max(0, (p - 0.35) / 0.65)) * 1.6;
      ui.title.style.transform = "scale(" + tScale.toFixed(4) + ")";

      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        ui.veil.remove();
        playing = false;
      }
    }
    requestAnimationFrame(step);
  }

  // Delegated triggers: observe the entry buttons without touching them.
  // Capture phase: some museum code stops click propagation in the bubble
  // phase (PHOTOS does), which would starve a bubble-phase observer.
  // We only listen — never preventDefault / stopPropagation ourselves.
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest("#museumGo")) { play("art"); return; }
    if (t.closest(".px-btn-hero") || t.closest(".px-walkbar .px-btn")) { play("photos"); }
  }, true);

  // verification hook
  window.__ENTRANCE_DEPTH_PLAY__ = play;
})();
