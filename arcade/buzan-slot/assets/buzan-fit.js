/* buzan-fit.js — stage fit layer (§77 2026-12-21, revised §78 2026-12-22).
 *
 * The app stage (the <main> column) is designed at 430px wide. On larger
 * viewports (tablets, desktop) it used to sit as a small column in the
 * middle of a dark screen. This layer scales the stage uniformly so the
 * machine fills the display. Aspect ratio, layout ratios and the design
 * itself are NOT changed: the only effects are a CSS transform scale on
 * <main> plus centering margins. Hit areas scale with the element (the
 * browser maps pointer coordinates through the transform), and the
 * pusher canvas reads getBoundingClientRect(), so its tap math stays
 * correct at any scale.
 *
 * §78 revision — one fit rule for every orientation:
 *   scale = min(visibleW / 430, visibleH / 852)
 * The whole column — data panel at the top, settings panel at the
 * bottom — always fits inside the visible band with no scrolling.
 *
 * §77 had a second "wide" mode for landscape (width-led scale up to
 * x1.25 on a 796px stage, with the view anchored by scrolling). On an
 * iPad in landscape app view that made the stage taller than the
 * screen: the data panel slid off the top and the settings panel off
 * the bottom (user report 2026-12-22, screenshots: top and bottom cut
 * off). The wide mode is removed; landscape now takes the same
 * contain fit as portrait, scaling DOWN when the visible height is
 * the binding constraint. When scale < 1 a negative bottom margin
 * shrinks the layout footprint to the painted height, so the root
 * gains no phantom scroll range and the top of the column can never
 * be scrolled under the chrome.
 *
 * The 852px stage height is measured, not guessed: when the stage is
 * shorter than the column's natural height, the cabinet compresses, its
 * control rows spill out of its box, and the settings panel that
 * follows in flow paints over them (at a 740px stage the settings panel
 * covered the BET row; at 780px it covered the lever row — both verified
 * geometrically and by taps landing on the wrong buttons). The spill
 * clears at ~845px; 852px keeps a small safety margin.
 *
 * Below the design width (phones in portrait) nothing is applied and
 * the app renders exactly as designed.
 */
(function () {
  "use strict";
  var STAGE_W = 430;
  var STAGE_H = 852;
  var applied = false;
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
    var props = ["flex", "width", "maxWidth", "height", "transformOrigin", "transform", "marginTop", "marginBottom"];
    for (var i = 0; i < props.length; i++) main.style[props[i]] = "";
    if (shell) shell.style.minHeight = "";
    applied = false;
    curScale = 0;
  }
  function apply() {
    var root = rootEl();
    var main = mainEl();
    var shell = shellEl();
    if (!root || !main) return;
    var vs = visibleSize(root);
    if (!vs.w || !vs.h) return;
    if (vs.w < STAGE_W) {
      /* Narrower than the design stage (portrait phones): native. */
      if (applied) clear(main, shell);
      return;
    }
    var s = Math.min(vs.w / STAGE_W, vs.h / STAGE_H);
    if (applied && Math.abs(s - curScale) <= 0.001) return;
    main.style.flex = "none";
    main.style.width = STAGE_W + "px";
    main.style.maxWidth = STAGE_W + "px";
    main.style.height = STAGE_H + "px";
    main.style.transformOrigin = "50% 0";
    main.style.transform = "scale(" + s + ")";
    main.style.marginTop = Math.max(0, (vs.h - STAGE_H * s) / 2) + "px";
    /* Keep the layout footprint equal to the painted height when
     * scaling down, so no scroll range appears. */
    main.style.marginBottom = s < 1 ? -Math.round(STAGE_H * (1 - s)) + "px" : "";
    if (shell) shell.style.minHeight = "";
    applied = true;
    curScale = s;
  }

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
