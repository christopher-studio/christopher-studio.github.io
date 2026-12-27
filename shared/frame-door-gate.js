/* LayerFrameDoorGate — フレーム列（画像シーケンス）ファーストの入場ゲート
 * （window.LayerFrameDoorGate）v1
 *
 * v1.0.0（2026-12-27）：金の扉シネマティック短縮版（3.7 秒）の入口演出を、
 * 動画ファイル方式（LayerVideoDoorGate）からフレーム列方式へ切り替える
 * ために新設。本人報告（2026-12-26 23:53、実機 iPad）「扉のアニメーション
 * が無い（固まっているように見える）」を受けた是正：ライブ配信・ファイル
 * 着地は実測で正常だったが、iOS 実機／アプリ内ブラウザで動画の自動再生が
 * 始まらない症状だった。フレーム列は <img> の読込と rAF 描画だけで進む
 * ため、自動再生ポリシーの影響を一切受けない。本人が方式を提案し採用が
 * 決まった（「一フレームずつ取り出して表示させる方がいい？」）。
 *
 * 挙動（発火条件・フォールバック設計は LayerVideoDoorGate と完全同一）：
 *   - LayerDoorGate.shouldPlay(gate) が真で、かつ prefers-reduced-motion
 *     でない訪問でのみフレーム列を試す（初回／standalone／部屋からの
 *     戻り／?gate）。
 *   - フレームを全数先読み（Image 読込＋decode）し、揃ったら
 *     requestAnimationFrame で再生タイミング（fps）に同期して canvas へ
 *     1フレームずつ描く。全画面 cover（fixed inset:0、100dvw×100dvh、
 *     z-index は呼び出し側クロームより上＝既定 999999）。ポスターは
 *     正本アート（縦横は画面比で選択）で、先読み中も表示される。
 *   - 終了時は最終フレーム（全開＋光）から呼び出し側へクロスフェード
 *     して消える。再開後のタップでスキップ可（土台ゲートと同じ作法）。
 *   - 失敗時（フレームの読込 error／停滞 stallMs）は土台ゲートが
 *     引き継ぐ。ワンタイム記録（sessionStorage ldg-played／
 *     localStorage ldg-seen）はこちらが maybePlay と同じ手順で消費
 *     済みのため、引き継ぎは LayerDoorGate.play(gate) を直接呼ぶ
 *     （shouldPlay を再評価すると記録消費済みで不発になる）。
 *   - フレーム列を試さない訪問（shouldPlay 偽／reduced-motion）は
 *     LayerDoorGate.maybePlay(gate) の結果をそのまま返す。
 *   - #ldg-boot カバーがあれば引き継ぎ時に落とす（__LDG_TAKEN__ の
 *     立っている間は触らない＝土台ゲートの作法どおり）。
 *
 * 使い方：
 *   LayerFrameDoorGate.maybePlay({
 *     gate: { iconSrc: "icon-512.png", artWide: {...}, artTall: {...},
 *             readyFn: function(){...} },
 *     framesPattern: "door-frames/f%03d.webp", // %03d に 1 始まり連番
 *     frameCount: 110,
 *     fps: 30,
 *     posterWide: "icon-door-wide.jpg",
 *     posterTall: "icon-door-tall.jpg"
 *   });
 *   frameUrl(i) 関数を渡せば URL 生成を差し替えられる（i は 0 始まり）。
 *   戻り値 true = 入場演出が引き受けた（呼び出し側は boot を触らない）。
 *   false = 何も再生されない（呼び出し側は boot を落とす）。
 *   状態は window.__LFDG { state, marks, frame, loaded } に残る（検証用）。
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

  function pad3(n) {
    var s = String(n);
    while (s.length < 3) s = "0" + s;
    return s;
  }

  function maybePlay(opts) {
    opts = opts || {};
    var gate = opts.gate || {};
    var M = window.__LFDG = { state: "init", marks: {}, frame: -1, loaded: 0 };
    function mark(k) { M.marks[k] = Math.round(performance.now()); }

    var LDG = window.LayerDoorGate;
    if (!LDG) { M.state = "no-gate"; return false; }

    var want = false;
    try { want = !!LDG.shouldPlay(gate); } catch (e) {}
    if (!want || reducedMotion()) {
      /* フレーム列は試さない。土台ゲートの判定に委ねる（maybePlay が
         shouldPlay を再評価するので二重消費は起きない）。 */
      M.state = "gate-decides";
      try { return !!LDG.maybePlay(gate); } catch (e) { return false; }
    }

    var count = opts.frameCount || 0;
    var fps = opts.fps || 30;
    var durationMs = opts.durationMs || (count ? (count / fps) * 1000 : 0);
    if (!count || !durationMs) { M.state = "bad-opts"; return false; }
    var frameUrl = opts.frameUrl || function (i) {
      return String(opts.framesPattern || "").replace("%03d", pad3(i + 1));
    };

    /* ワンタイム記録を maybePlay と同じ手順で消費する */
    try {
      sessionStorage.setItem("ldg-played", "1");
      localStorage.setItem("ldg-seen", "1");
    } catch (e) {}

    var tall = window.innerHeight > window.innerWidth;
    var ov = document.createElement("div");
    ov.id = "lfdg-overlay";
    ov.setAttribute("style", "position:fixed;inset:0;width:100dvw;height:100dvh;z-index:"
      + (opts.zIndex || 999999) + ";background:#000;overflow:hidden;cursor:pointer");
    var poster = document.createElement("img");
    poster.src = tall ? (opts.posterTall || opts.posterWide || "") : (opts.posterWide || opts.posterTall || "");
    poster.alt = "";
    poster.setAttribute("style", "position:absolute;inset:0;width:100%;height:100%;object-fit:cover");
    ov.appendChild(poster);
    var cv = document.createElement("canvas");
    cv.width = opts.frameWidth || 1280;
    cv.height = opts.frameHeight || 720;
    cv.setAttribute("style", "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s");
    ov.appendChild(cv);
    document.body.appendChild(ov);
    killBoot();
    M.state = "frames-loading"; mark("start");

    var done = false, playing = false;
    var frames = new Array(count);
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
    ov.addEventListener("click", function () { if (playing) finish("tap"); });
    setTimeout(function () { if (!playing && !done) fail(); }, opts.stallMs || 6000);

    /* 全フレーム先読み：読込＋decode が全数そろってから再生を始める。
       1枚でも error なら土台ゲートへ引き継ぐ。 */
    var remaining = count;
    var i, img;
    function onOne() {
      M.loaded = count - remaining + 1;
      remaining--;
      if (remaining === 0 && !done) startPlayback();
    }
    for (i = 0; i < count; i++) {
      img = new Image();
      img.decoding = "sync";
      (function (im, idx) {
        im.onload = function () {
          frames[idx] = im;
          if (im.decode) { im.decode().then(onOne, onOne); } else { onOne(); }
        };
        im.onerror = function () { fail(); };
      })(img, i);
      img.src = frameUrl(i);
    }

    function startPlayback() {
      if (done) return;
      mark("ready");
      var ctx = cv.getContext("2d");
      var last = -1;
      var t0 = performance.now();
      playing = true;
      M.state = "frames-playing"; mark("playing");
      function tick(now) {
        if (done) return;
        var elapsed = now - t0;
        var idx = Math.floor(elapsed / (1000 / fps));
        if (idx >= count) idx = count - 1;
        if (idx !== last) {
          last = idx; M.frame = idx;
          if (frames[idx]) ctx.drawImage(frames[idx], 0, 0, cv.width, cv.height);
          if (idx === 0) cv.style.opacity = "1";
        }
        if (elapsed >= durationMs) {
          if (frames[count - 1]) ctx.drawImage(frames[count - 1], 0, 0, cv.width, cv.height);
          M.frame = count - 1;
          finish("ended");
          return;
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    return true;
  }

  window.LayerFrameDoorGate = {
    version: VERSION,
    maybePlay: maybePlay
  };
})();
