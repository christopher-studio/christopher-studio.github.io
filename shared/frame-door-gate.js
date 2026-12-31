/* LayerFrameDoorGate — フレーム列（画像シーケンス）ファーストの入場ゲート
 * （window.LayerFrameDoorGate）v1.1
 *
 * v1.1.0（2026-12-27）：実機 iPad 報告「扉があくモーションが止まって
 * 静止画のまま中に入っちゃう」への是正。診断（portal-door-freeze
 * レーン、所有者端末状態＝キャッシュ 17,345 件を再現した実コード経路
 * 実測）で確定した構造：
 *   - v1.0 は「110 フレーム全数の読込＋decode が揃ってから再生開始」
 *     ＋「停滞 6 秒で土台ゲートへ引き継ぎ」だった。
 *   - 所有者状態では SW 経由のフレーム供給が 1 件あたり実測 3〜7 秒
 *     （30 件並行でも壁 16〜30 秒）かかり、全数先読みは 6 秒の上限に
 *     構造的に間に合わない。実測では再生開始前に引き継ぎが発火し、
 *     描画されたフレームは 0 枚だった（ポスター静止画→土台ゲート→
 *     入場、が本人の見た症状と一致）。
 *   - ページ側から Cache Storage を直接読む経路は実測 0〜3ms/件 と
 *     高速だった（SW の fetch ハンドラを経由しないため）。
 * 是正（見た目・尺 3.667 秒・発火条件・引き継ぎ先は v1.0 と同一）：
 *   1. 取得は「専用キャッシュ（lfdg-door-v1）→ studio-core-v6 を
 *      ページ側から直接読む → ネットワーク fetch」の順。ネット
 *      ワークで取れたフレームは専用キャッシュへページ側で保存する
 *      ため、次回以降は全フレームが直接読みで即時に揃う。
 *   2. 再生開始は「先頭 startWindow フレーム（既定 20）の decode
 *      完了」時点。全数の到着を待たない。decode は再生ヘッドの前方
 *      decodeAhead（既定 36）までを保つスライディングウィンドウで
 *      行い、通過したフレームの参照は keepBehind（既定 12）を残して
 *      落とす（110 枚全数の decode 済みビットマップ＝約 400MB を
 *      抱え込まない）。
 *   3. 再生時計は「次のフレームが decode 済みの間だけ進む」仮想
 *      時計。供給が遅れたら時計が止まって現在のフレームで待つ
 *      （壁時計方式のようにフレームを飛ばして静止画→終了には
 *      ならない）。装置が追いつけば従来どおり 3.667 秒で終わる。
 *   4. 停滞判定は「無進捗の継続時間」で見る。物差しは壁時計では
 *      なく「メインスレッドが生きていた時間」：所有者状態では
 *      スレッドが数十秒単位で塞がり、進捗コールバック自体が
 *      走れない区間があるため、壁時計で測ると供給が健全でも
 *      引き継ぎが発火する（実測で確認）。再生開始前は最終進捗
 *      から stallMs（既定 8000）無進捗、または hardCapMs（既定
 *      60000）の上限で土台ゲートへ引き継ぐ。再生中に供給が
 *      止まった場合は stallMs の無進捗で現在のフレームから
 *      フェードして入場する（閉じ込めない）。フレームの error は
 *      再生開始前なら引き継ぎ、開始後ならそのフレームを読み飛ばす
 *      （直前フレームを保持）。
 *   5. タップでのスキップは再生中だけでなく読込中も可（土台
 *      ゲートの作法と同一）。
 *   6. 供給停滞で入場した場合のみ、取得は裏で続けて専用キャッシュ
 *      を全件まで埋める（入場を早めた分を次回に回収する。完走・
 *      タップ・引き継ぎでは取得も止める）。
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
 *   - 全画面 cover（fixed inset:0、100dvw×100dvh、z-index は呼び出し側
 *     クロームより上＝既定 999999）。ポスターは正本アート（縦横は
 *     画面比で選択）で、読込中も表示される。
 *   - 終了時は最終フレーム（全開＋光）から呼び出し側へクロスフェード
 *     して消える。再開後のタップでスキップ可（土台ゲートと同じ作法）。
 *   - 失敗時（フレームの読込 error／真の停滞）は土台ゲートが引き継ぐ。
 *     ワンタイム記録（sessionStorage ldg-played／localStorage ldg-seen）
 *     はこちらが maybePlay と同じ手順で消費済みのため、引き継ぎは
 *     LayerDoorGate.play(gate) を直接呼ぶ（shouldPlay を再評価すると
 *     記録消費済みで不発になる）。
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
 *   状態は window.__LFDG { state, marks, frame, loaded, decoded } に残る
 *   （検証用）。loaded = 取得済みフレーム数、decoded = decode 済み数。
 */
(function () {
  var VERSION = "1.1.0";
  var DOOR_CACHE = "lfdg-door-v1";
  var CORE_CACHE = "studio-core-v6";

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
    var M = window.__LFDG = { state: "init", marks: {}, frame: -1, loaded: 0, decoded: 0 };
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
    var frameMs = 1000 / fps;
    var durationMs = opts.durationMs || (count ? (count / fps) * 1000 : 0);
    if (!count || !durationMs) { M.state = "bad-opts"; return false; }
    var frameUrl = opts.frameUrl || function (i) {
      return String(opts.framesPattern || "").replace("%03d", pad3(i + 1));
    };
    var stallMs = opts.stallMs || 8000;
    var hardCapMs = opts.hardCapMs || 60000;
    var startWindow = Math.min(count, opts.startWindow || 20);
    var decodeAhead = opts.decodeAhead || 36;
    var keepBehind = opts.keepBehind != null ? opts.keepBehind : 12;
    var fetchConc = opts.fetchConcurrency || 12;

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
    /* LDG-ANIM v1 (2026-12-30, perf-gate lane): when animSrc is given, the
       base visual is the animated WebP of the same cinematic. Image
       animation runs on the compositor / image thread, so the door keeps
       moving even while the main thread is busy parsing the page behind
       the gate — the rAF canvas alone used to freeze in that window
       (owner report 2026-12-30). The canvas still draws over it once
       frames are decoded; lifecycle (ready / stall / cap) is unchanged. */
    poster.src = opts.animSrc || (tall ? (opts.posterTall || opts.posterWide || "") : (opts.posterWide || opts.posterTall || ""));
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

    /* ---- フレーム取得パイプライン ----------------------------------
       状態はフレームごとに管理する：
         st[i]    : 0 未取得 / 1 取得済み（Blob あり）/ 2 decode 済み
                    / 3 読み飛ばし（開始後 error）
         blobs[i] : 取得した Blob（decode 前まで保持）
         imgs[i]  : decode 済み Image（再生ヘッド通過後に参照を落とす）
       取得順：専用キャッシュ → コアキャッシュ（どちらもページ側から
       直接読む）→ ネットワーク fetch（同時 fetchConc 件まで）。
       ネットワークで取れた分は専用キャッシュへ保存する（ベスト
       エフォート。失敗しても再生は止めない）。 */
    var st = new Array(count);
    var blobs = new Array(count);
    var imgs = new Array(count);
    var objUrls = new Array(count);
    var i;
    for (i = 0; i < count; i++) st[i] = 0;
    var fetched = 0, decodedCount = 0, decodedPrefix = 0;
    /* 停滞の物差しは「メインスレッドが生きていた時間」で測る。
       スレッドが長時間塞がれている間は進捗コールバック自体が
       走れないため、壁時計の経過をそのまま停滞と数えると、供給が
       健全でもスレッド混雑だけで引き継ぎが発火してしまう。
       aliveNow() は観測のたびに壁時計の大きなギャップ（>1500ms）
       を検出して累積ブロック時間へ寄せ、以後はその分を差し引いた
       時刻を返す。進捗・開始・監視はすべてこの時刻で測る。 */
    var blockedTotal = 0, lastSeenWall = performance.now();
    function aliveNow() {
      var n = performance.now();
      var gap = n - lastSeenWall;
      if (gap > 1500) blockedTotal += (gap - 500);
      lastSeenWall = n;
      return n - blockedTotal;
    }
    var startAlive = aliveNow();
    var lastProgressAlive = startAlive;
    function progress() { lastProgressAlive = aliveNow(); }

    var done = false, playing = false;
    var dead = false;          // 取得パイプラインの完全停止（done とは別）
    var playhead = -1;         // 最後に描いたフレーム
    var decodeFrontier = 0;    // decode を試みる先端
    var decoding = 0;          // 実行中 decode 数

    function absUrl(i) {
      try { return new URL(frameUrl(i), location.href).href; }
      catch (e) { return frameUrl(i); }
    }

    function cleanup() {
      for (var j = 0; j < count; j++) {
        if (objUrls[j]) { try { URL.revokeObjectURL(objUrls[j]); } catch (e) {} objUrls[j] = null; }
      }
    }
    function finish(how) {
      if (done) return; done = true;
      /* 供給停滞で入場した場合だけ、取得は裏で続けて専用キャッシュ
         を最後まで埋める（次回は最初から全フレームが手元にある）。
         それ以外（完走・タップ）では取得も止める。 */
      if (how !== "stalled") dead = true;
      M.state = "finishing-" + how; mark("finish");
      ov.style.transition = "opacity .7s ease";
      ov.style.opacity = "0";
      setTimeout(function () {
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        cleanup();
        M.state = "done-" + how; mark("removed");
      }, 750);
    }
    function fail() {
      if (done) return; done = true; dead = true;
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      cleanup();
      /* 記録は消費済みなので play を直接呼んで土台ゲートに引き継ぐ */
      M.state = "fallback";
      try { LDG.play(gate); }
      catch (e) { killBoot(); }
    }
    ov.addEventListener("click", function () { if (!done) finish("tap"); });

    /* キャッシュ直接読み（SW を経由しない高速路） */
    var doorCacheP = null, coreCacheP = null;
    function openCache(name) {
      try {
        if (!window.caches || !caches.open) return Promise.resolve(null);
        return caches.open(name).catch(function () { return null; });
      } catch (e) { return Promise.resolve(null); }
    }
    doorCacheP = openCache(DOOR_CACHE);
    coreCacheP = openCache(CORE_CACHE);
    function cacheRead(i) {
      var url = absUrl(i);
      return doorCacheP.then(function (dc) {
        if (dc) return dc.match(url).then(function (r) { return r || null; }, function () { return null; });
        return null;
      }).then(function (r) {
        if (r) return r;
        return coreCacheP.then(function (cc) {
          if (cc) return cc.match(url).then(function (r2) { return r2 || null; }, function () { return null; });
          return null;
        });
      }).then(function (resp) {
        if (!resp) return null;
        return resp.blob().then(function (b) { return b && b.size ? b : null; }, function () { return null; });
      });
    }
    function cacheStore(i, blob) {
      doorCacheP.then(function (dc) {
        if (!dc || !blob) return;
        try {
          dc.put(absUrl(i), new Response(blob, { headers: { "Content-Type": "image/webp" } }))
            .catch(function () {});
        } catch (e) {}
      });
    }

    /* ネットワーク取得（同時実行を絞る。在庫は index 順に処理） */
    var netQueue = [], netActive = 0;
    function netPump() {
      while (!dead && netActive < fetchConc && netQueue.length) {
        (function (idx) {
          netActive++;
          fetch(frameUrl(idx)).then(function (res) {
            if (!res || !res.ok) throw new Error("http");
            return res.blob();
          }).then(function (blob) {
            netActive--;
            if (dead) return;
            if (!blob || !blob.size) { onFrameError(idx); netPump(); return; }
            cacheStore(idx, blob);
            onBlob(idx, blob);
            netPump();
          }, function () {
            netActive--;
            if (dead) return;
            onFrameError(idx);
            netPump();
          });
        })(netQueue.shift());
      }
    }

    function onBlob(idx, blob) {
      if (st[idx] !== 0) return;
      st[idx] = 1; blobs[idx] = blob;
      fetched++; M.loaded = fetched; progress();
      if (fetched >= count) dead = true; /* 全件が手元に揃ったら取得は終了 */
      if (done) return; /* 入場後の裏埋めでは decode・再生はしない */
      pumpDecode();
      maybeStart();
    }
    function onFrameError(idx) {
      if (dead) return;
      if (!playing && !done) { fail(); return; }
      /* 再生開始後（および入場後の裏埋め中）の error はその
         フレームを読み飛ばす（直前を保持） */
      if (st[idx] === 0) { st[idx] = 3; progress(); if (!done) pumpDecode(); }
    }

    /* 全フレームの取得を開始：直接読みを全件試し、外れた分は
       その場でネットワーク取得へ回す（全件の読み終わりを待つと、
       混雑したキャッシュ基盤の後ろで取得開始自体が遅れる）。
       キューは index 順を保ち、若いフレームを優先する。 */
    for (i = 0; i < count; i++) {
      (function (idx) {
        cacheRead(idx).then(function (blob) {
          if (dead) return;
          if (blob) { onBlob(idx, blob); }
          else {
            netQueue.push(idx);
            netQueue.sort(function (a, b) { return a - b; });
            netPump();
          }
        });
      })(i);
    }

    /* ---- decode スライディングウィンドウ --------------------------
       再生ヘッド（開始前は 0）の前方 decodeAhead までを decode 済み
       に保つ。通過したフレームは keepBehind を残して参照を落とす。 */
    function refreshPrefix() {
      var p = 0;
      while (p < count && (st[p] === 2 || st[p] === 3)) p++;
      decodedPrefix = p;
    }
    function pumpDecode() {
      if (done) return;
      var head = playing ? Math.max(playhead, 0) : 0;
      while (decoding < 4 && decodeFrontier < count
             && decodeFrontier - head < decodeAhead) {
        var idx = decodeFrontier++;
        if (st[idx] === 3) { refreshPrefix(); continue; }
        if (st[idx] !== 1) {
          /* 未取得：到着時に onBlob から再度呼ばれるのでここでは待つ。
             ただし frontier は進めているため、到着済みの後続が先に
             decode されることはない（順序維持が prefix の前提）。 */
          decodeFrontier = idx; /* このフレームで止める */
          break;
        }
        (function (im, at) {
          decoding++;
          im.__fdgIdx = at; /* 検証用マーカー（描画実測のため） */
          var url = URL.createObjectURL(blobs[at]);
          objUrls[at] = url;
          im.src = url;
          var settle = function (ok) {
            decoding--;
            if (done) return;
            if (st[at] === 1) {
              st[at] = 2; imgs[at] = im; blobs[at] = null;
              decodedCount++; M.decoded = decodedCount; progress();
              refreshPrefix();
            }
            pumpDecode();
            maybeStart();
          };
          if (im.decode) { im.decode().then(function () { settle(true); }, function () { settle(true); }); }
          else if (im.complete && im.naturalWidth) { settle(true); }
          else { im.onload = function () { settle(true); }; im.onerror = function () { settle(true); }; }
        })(new Image(), idx);
      }
      refreshPrefix();
    }

    function releaseBehind() {
      var lim = playhead - keepBehind;
      for (var j = 0; j < lim && j < count; j++) {
        if (imgs[j]) { imgs[j] = null; }
      }
    }

    /* ---- 再生開始と時計 --------------------------------------------
       開始条件：先頭 startWindow フレームが decode 済み（または
       読み飛ばし確定）。時計は「表示すべきフレームが用意できて
       いる間だけ」進む。用意できていなければ現在フレームで待つ。 */
    function maybeStart() {
      if (playing || done) return;
      refreshPrefix();
      if (decodedPrefix >= startWindow) startPlayback();
    }
    function startPlayback() {
      if (done || playing) return;
      playing = true;
      mark("playing");
      M.state = "frames-playing";
      var ctx = cv.getContext("2d");
      var vt = 0, lastTick = null, shown = -1;
      function ready(i) { return st[i] === 2 || st[i] === 3; }
      function tick(now) {
        if (done) return;
        aliveNow(); /* ブロック時間の会計を最新化する */
        if (lastTick == null) lastTick = now;
        var dt = now - lastTick; lastTick = now;
        if (dt > 250) dt = 250; /* 長い停止の後は最大 250ms 分だけ進める */
        var idx = Math.floor(vt / frameMs);
        if (idx >= count) idx = count - 1;
        if (ready(idx)) {
          if (idx !== shown) {
            shown = idx; playhead = idx; M.frame = idx;
            if (st[idx] === 2 && imgs[idx]) { try { ctx.drawImage(imgs[idx], 0, 0, cv.width, cv.height); } catch (e) {} }
            if (idx === 0 || cv.style.opacity !== "1") cv.style.opacity = "1";
            releaseBehind();
          }
          vt += dt;
          if (vt >= durationMs && ready(count - 1)) {
            if (st[count - 1] === 2 && imgs[count - 1]) {
              try { ctx.drawImage(imgs[count - 1], 0, 0, cv.width, cv.height); } catch (e) {}
            }
            playhead = count - 1; M.frame = count - 1;
            finish("ended");
            return;
          }
        } else {
          /* 供給待ち：時計を止めて現在フレームを保持する。スレッドが
             生きている時間で無進捗が stallMs 続いたら、開いた
             ところから入場する。 */
          if (aliveNow() - lastProgressAlive > stallMs) { finish("stalled"); return; }
        }
        pumpDecode();
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    /* 再生開始前の停滞監視：スレッドが生きている時間で無進捗が
       stallMs 続く、または同時間で hardCapMs を超えたら土台ゲート
       へ引き継ぐ（進捗がある間・スレッドが塞がれている間は待つのが
       正しい）。 */
    var watch = setInterval(function () {
      if (done) { clearInterval(watch); return; }
      if (playing) { clearInterval(watch); return; }
      var a = aliveNow();
      if (a - lastProgressAlive > stallMs || a - startAlive > hardCapMs) {
        clearInterval(watch);
        fail();
      }
    }, 500);

    pumpDecode();
    return true;
  }

  window.LayerFrameDoorGate = {
    version: VERSION,
    maybePlay: maybePlay
  };
})();
