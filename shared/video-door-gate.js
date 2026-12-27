/* LayerVideoDoorGate — 動画ファーストの入場ゲート（window.LayerVideoDoorGate）v1
 *
 * v1.0.0（2026-12-27）：金の扉シネマティック短縮版（3.7 秒）の入口採用で新設。
 * 本人決定（2026-12-26 23:00「これで入口に採用する」）を受けた正本化。
 * 試作（~/workspace/golden-door-video-2026-12-26/staging/vdg-init.js、
 * 実レンダ 11/11 PASS）の一般化：呼び出し側は動画の所在と、土台ゲート
 * （LayerDoorGate）へ渡す opts を渡すだけ。
 *
 * 挙動：
 *   - LayerDoorGate.shouldPlay(gate) が真で、かつ prefers-reduced-motion
 *     でない訪問でのみ動画を試す。発火条件は土台ゲートと完全同一
 *     （初回／standalone／部屋からの戻り／?gate）。
 *   - 動画は全画面 cover（fixed inset:0、100dvw×100dvh、z-index は
 *     呼び出し側クロームより上＝既定 999999）で再生し、ポスターは
 *     正本アート（縦横は画面比で選択）。'ended' で最終フレーム
 *     （全開＋光）から呼び出し側へクロスフェードして消える。
 *     再生開始後のタップでスキップ可（土台ゲートと同じ作法）。
 *   - 失敗時（error／停滞 stallMs／autoplay 拒否）は土台ゲートが
 *     引き継ぐ。ワンタイム記録（sessionStorage ldg-played／
 *     localStorage ldg-seen）は動画側が maybePlay と同じ手順で
 *     消費済みのため、引き継ぎは LayerDoorGate.play(gate) を直接
 *     呼ぶ（shouldPlay を再評価すると記録消費済みで不発になる）。
 *   - 動画を試さない訪問（shouldPlay 偽／reduced-motion）は
 *     LayerDoorGate.maybePlay(gate) の結果をそのまま返す。
 *   - #ldg-boot カバーがあれば引き継ぎ時に落とす（__LDG_TAKEN__ の
 *     立っている間は触らない＝土台ゲートの作法どおり）。
 *
 * 使い方：
 *   LayerVideoDoorGate.maybePlay({
 *     gate: { iconSrc: "icon-512.png", artWide: {...}, artTall: {...},
 *             readyFn: function(){...} },
 *     webm: "door-intro-short.webm",
 *     mp4:  "door-intro-short.mp4",
 *     posterWide: "icon-door-wide.jpg",
 *     posterTall: "icon-door-tall.jpg"
 *   });
 *   戻り値 true = 入場演出が引き受けた（呼び出し側は boot を触らない）。
 *   false = 何も再生されない（呼び出し側は boot を落とす）。
 *   状態は window.__LVDG { state, marks } に残る（検証用）。
 */
(function () {
  var VERSION = "1.0.0";

  function killBoot() {
    var b = document.getElementById("ldg-boot");
    if (b && !window.__LDG_TAKEN__ && b.parentNode) b.parentNode.removeChild(b);
  }

  function reducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) { return false; }
  }

  function maybePlay(opts) {
    opts = opts || {};
    var gate = opts.gate || {};
    var M = window.__LVDG = { state: "init", marks: {} };
    function mark(k) { M.marks[k] = Math.round(performance.now()); }

    var LDG = window.LayerDoorGate;
    if (!LDG) { M.state = "no-gate"; return false; }

    var want = false;
    try { want = !!LDG.shouldPlay(gate); } catch (e) {}
    if (!want || reducedMotion()) {
      /* 動画は試さない。土台ゲートの判定に委ねる（maybePlay が
         shouldPlay を再評価するので二重消費は起きない）。 */
      M.state = "gate-decides";
      try { return !!LDG.maybePlay(gate); } catch (e) { return false; }
    }

    /* ワンタイム記録を maybePlay と同じ手順で消費する */
    try {
      sessionStorage.setItem("ldg-played", "1");
      localStorage.setItem("ldg-seen", "1");
    } catch (e) {}

    var tall = window.innerHeight > window.innerWidth;
    var ov = document.createElement("div");
    ov.id = "lvdg-overlay";
    ov.setAttribute("style", "position:fixed;inset:0;width:100dvw;height:100dvh;z-index:"
      + (opts.zIndex || 999999) + ";background:#000;overflow:hidden;cursor:pointer");
    var poster = document.createElement("img");
    poster.src = tall ? (opts.posterTall || opts.posterWide || "") : (opts.posterWide || opts.posterTall || "");
    poster.alt = "";
    poster.setAttribute("style", "position:absolute;inset:0;width:100%;height:100%;object-fit:cover");
    ov.appendChild(poster);
    var v = document.createElement("video");
    v.muted = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("preload", "auto");
    if (poster.src) v.poster = poster.src;
    v.setAttribute("style", "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s");
    if (opts.webm) { var s1 = document.createElement("source"); s1.src = opts.webm; s1.type = "video/webm"; v.appendChild(s1); }
    if (opts.mp4) { var s2 = document.createElement("source"); s2.src = opts.mp4; s2.type = "video/mp4"; v.appendChild(s2); }
    ov.appendChild(v);
    document.body.appendChild(ov);
    killBoot();
    M.state = "video-loading"; mark("start");

    var done = false, playing = false;
    function finish(how) {
      if (done) return; done = true; M.state = "finishing-" + how; mark("finish");
      ov.style.transition = "opacity .7s ease";
      ov.style.opacity = "0";
      setTimeout(function () {
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        M.state = "done-" + how; mark("removed");
      }, 750);
    }
    function fail() {
      if (done) return; done = true;
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      /* 記録は消費済みなので play を直接呼んで土台ゲートに引き継ぐ */
      M.state = "fallback";
      try { LDG.play(gate); }
      catch (e) { killBoot(); }
    }
    v.addEventListener("playing", function () {
      playing = true; v.style.opacity = "1"; M.state = "video-playing"; mark("playing");
    });
    v.addEventListener("ended", function () { finish("ended"); });
    v.addEventListener("error", fail, true);
    ov.addEventListener("click", function () { if (playing) finish("tap"); });
    setTimeout(function () { if (!playing && !done) fail(); }, opts.stallMs || 6000);
    var p = null;
    try { p = v.play(); } catch (e) {}
    if (p && p.catch) p.catch(function () { /* 'playing' か停滞ガードが決める */ });
    return true;
  }

  window.LayerVideoDoorGate = {
    version: VERSION,
    maybePlay: maybePlay
  };
})();
