/* buzan-fit.js — §77 stage fit layer (2026-12-21).
 *
 * The app stage (the <main> column) is designed at 430px wide. On larger
 * viewports (tablets, desktop) it used to sit as a small column in the
 * middle of a dark screen. This layer scales the stage up uniformly so
 * the machine fills the display. Aspect ratio, layout ratios and the
 * design itself are NOT changed: the only effects are a CSS transform
 * scale on <main> plus centering margins. Hit areas scale with the
 * element (the browser maps pointer coordinates through the transform),
 * and the pusher canvas reads getBoundingClientRect(), so its tap math
 * stays correct at any scale.
 *
 * Two modes, both scale-up only (at or below the design size nothing is
 * applied and the app renders exactly as before):
 *  - "contain": the whole column fits the screen at a 430x852 stage.
 *    Used whenever that already gives a good size (portrait tablets,
 *    tall desktops). No scrolling is introduced.
 *  - "wide" (landscape only, when it beats contain clearly): a 430x796
 *    stage scaled by width (capped so the machine cabinet still fits
 *    the screen height). The data counter / tabs sit one small scroll
 *    above the machine and the settings row one small scroll below;
 *    after seating or switching tabs the view is anchored so the
 *    machine (or the pachinko / pusher panel) is centred on screen.
 *    The user can scroll freely afterwards — anchoring only happens on
 *    taps that change the view, never on a timer.
 *
 * The 852px contain height is measured, not guessed: when the stage is
 * shorter than the column's natural height, the cabinet compresses, its
 * control rows spill out of its box, and the settings panel that
 * follows in flow paints over them (at a 740px stage the settings panel
 * covered the BET row; at 780px it covered the lever row — both verified
 * geometrically and by taps landing on the wrong buttons). The spill
 * clears at ~845px; 852px keeps a small safety margin. In wide mode the
 * layout settles differently (lever row inside the cabinet, settings
 * panel below it — verified geometrically at the 796px stage).
 */
(function () {
  "use strict";
  var STAGE_W = 430;
  var CONTAIN_H = 852;
  var WIDE_H = 796;
  var WIDE_MAX = 1.25;
  var mode = ""; /* "", "contain", "wide" */
  var curScale = 0;

  function rootEl() {
    return document.querySelector("[data-generated-space-root]");
  }
  function shellEl() {
    var r = rootEl();
    return r ? r.querySelector(".hatch-space-root") : null;
  }
  function mainEl() {
    var r = rootEl();
    return r ? r.querySelector("main") : null;
  }
  function visibleSize(root) {
    var rect = root.getBoundingClientRect();
    return {
      w: Math.min(root.clientWidth, window.innerWidth - Math.max(0, rect.left)),
      h: Math.min(root.clientHeight, window.innerHeight - Math.max(0, rect.top)),
    };
  }
  function clear(main, shell) {
    var props = ["flex", "width", "maxWidth", "height", "transformOrigin", "transform", "marginTop"];
    for (var i = 0; i < props.length; i++) main.style[props[i]] = "";
    if (shell) shell.style.minHeight = "";
    mode = "";
    curScale = 0;
  }
  function apply() {
    var root = rootEl();
    var main = mainEl();
    var shell = shellEl();
    if (!root || !main) return;
    var vs = visibleSize(root);
    if (!vs.w || !vs.h) return;
    var sContain = Math.min(vs.w / STAGE_W, vs.h / CONTAIN_H);
    var sWide = Math.min(vs.w / STAGE_W, WIDE_MAX, vs.h / 620);
    var useWide = vs.w > vs.h && sWide > 1.02 && sWide > sContain + 0.08;
    var s, stageH, nextMode;
    if (useWide) {
      s = sWide; stageH = WIDE_H; nextMode = "wide";
    } else if (sContain > 1.02) {
      s = sContain; stageH = CONTAIN_H; nextMode = "contain";
    } else {
      if (mode) clear(main, shell);
      return;
    }
    var modeChanged = nextMode !== mode || Math.abs(s - curScale) > 0.001;
    main.style.flex = "none";
    main.style.width = STAGE_W + "px";
    main.style.maxWidth = STAGE_W + "px";
    main.style.height = stageH + "px";
    main.style.transformOrigin = "50% 0";
    main.style.transform = "scale(" + s + ")";
    if (nextMode === "contain") {
      main.style.marginTop = Math.max(0, (vs.h - stageH * s) / 2) + "px";
      if (shell) shell.style.minHeight = "";
    } else {
      main.style.marginTop = "0px";
      /* Give the root real scroll range so the parts of the column above
       * and below the machine stay reachable by scrolling. */
      if (shell) shell.style.minHeight = Math.ceil(stageH * s + 120) + "px";
    }
    mode = nextMode;
    curScale = s;
    if (nextMode === "wide" && modeChanged) anchor(true);
  }

  /* Centre the primary play surface (slot cabinet / pachinko panel /
   * pusher panel) in the visible band of the app root. Uses the native
   * scrollIntoView: with a transformed stage inside a scrolled root, a
   * hand-computed scrollTop can leave the browser's hit testing stale
   * (verified empirically), while scrollIntoView keeps taps landing on
   * the elements as painted. Afterwards, keep the tab row clear of the
   * fixed 48px language bar at the top of the screen. */
  function anchor(force) {
    if (mode !== "wide") return;
    var root = rootEl();
    var main = mainEl();
    if (!root || !main) return;
    var sels = ['[data-testid="pusher-panel"]', '[data-testid="pachinko-panel"]', '[data-testid="cabinet"]'];
    var el = null;
    for (var i = 0; i < sels.length; i++) {
      var cand = main.querySelector(sels[i]);
      if (cand && cand.getBoundingClientRect().width > 0) { el = cand; break; }
    }
    if (!el) return;
    var rootR = root.getBoundingClientRect();
    var visH = Math.min(root.clientHeight, window.innerHeight - Math.max(0, rootR.top));
    var r = el.getBoundingClientRect();
    var fullyVisible = r.top >= rootR.top + 2 && r.bottom <= rootR.top + visH - 2;
    if (fullyVisible && !force) return;
    el.scrollIntoView({ block: "center" });
    var tab = main.querySelector("button[aria-selected]");
    if (tab) {
      var tr = tab.getBoundingClientRect();
      if (tr.width > 0 && tr.bottom < 52) {
        root.scrollTop = Math.max(0, root.scrollTop - (52 - tr.bottom));
      }
    }
  }

  document.addEventListener("click", function (ev) {
    if (mode !== "wide") return;
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest("canvas")) return;
    if (!t.closest("main")) return;
    /* Seating, leaving and tab switches are taps; re-centre the play
     * surface once the new view has rendered. */
    window.setTimeout(function () { anchor(false); }, 350);
  }, true);

  window.addEventListener("resize", apply);
  window.addEventListener("orientationchange", apply);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", apply);

  /* The app mounts asynchronously; poll until the stage exists, then keep
   * a slow watchdog so browser-chrome show/hide (which fires no reliable
   * event on every engine) still converges to the right scale. */
  var n = 0;
  var iv = window.setInterval(function () {
    apply();
    if (++n > 60) window.clearInterval(iv);
  }, 250);
  window.setInterval(apply, 2000);
})();
