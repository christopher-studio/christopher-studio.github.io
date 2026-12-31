/* LayerFSGuard — 全画面ガード（欠陥クラス DC-F4 の共通実装）
 *
 * 目的：全画面系が2本指操作でズレて復帰不能になる欠陥（ブラウザ側ピンチズーム／
 * スクロールとの競合、カメラの無制限化、部分リセット）を、全画面面で共通に防ぐ。
 *
 * 合格条件（DC-F4）：
 *  (1) 全画面中はページがジェスチャを完全所有する
 *      （touch-action:none、iOS の gesture イベント抑止、はみ出しスクロール遮断、
 *        全画面面に限った viewport ズーム無効化）。
 *  (2) アプリ側カメラ（移動・拡大・回転）は範囲制限され、対象が画面外へ消えない。
 *  (3) 視点リセットは位置・拡大・回転の全部を既定に戻す1操作。
 *      ダブルタップでのリセットも共通作法とする。
 *
 * 使い方（依存なし・素の JS）：
 *   var h = LayerFSGuard.lock(stageEl, { onReset: resetView });
 *   ... 全画面を抜けたら h.unlock();
 *   常時全画面の面（1画面ゲーム等）は読み込み直後に lock してよい。
 *
 * カメラを持つ面は自前のカメラ状態を clampCam で制限すること：
 *   cam = LayerFSGuard.clampCam(cam, { minZoom:.5, maxZoom:3,
 *          panX: LayerFSGuard.panLimit(vw, cw, cam.zoom, 40), ... });
 * リセットは「既定値オブジェクトを丸ごと代入し直す」形にし、回転だけ等の
 * 部分リセットにしないこと（部分リセットは DC-F4 の欠陥そのもの）。
 *
 * 注意：このファイル内に script 終了タグの文字列を書かないこと
 * （ページへインライン展開したときパーサが壊れる。motion/spring.js と同じ作法）。
 */
window.LayerFSGuard = (function () {
  'use strict';

  var STYLE_ID = 'fsg-style-v1';
  var VERSION = '1.0.0';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      'html.fsg-on, html.fsg-on body { overscroll-behavior: none !important; }' +
      '.fsg-root, .fsg-root * { touch-action: none !important; }' +
      /* v1.1 (2026-12-30): inside a fullscreen layer, drags and long
         presses are camera controls, never text gestures — suppress
         text selection and the iOS long-press callout at the root.
         Form fields keep normal text behaviour. */
      '.fsg-root, .fsg-root * { -webkit-user-select: none !important; user-select: none !important; -webkit-touch-callout: none !important; }' +
      '.fsg-root img { -webkit-user-drag: none !important; }' +
      '.fsg-root input, .fsg-root textarea { -webkit-user-select: text !important; user-select: text !important; -webkit-touch-callout: default !important; }';
    (document.head || document.documentElement).appendChild(st);
  }

  function viewportMeta() {
    return document.querySelector('meta[name="viewport"]');
  }

  /* ---- カメラ制限ヘルパー -------------------------------------------- */
  // cam: {x, y, zoom, rot}（rot は度。使わない面は省略可）
  // lim: {minZoom, maxZoom, panX, panY, rotMin, rotMax}
  //      panX/panY は数値（そのズームでの許容パン量）。rotMin/rotMax が
  //      両方 null の面は回転を制限しない（ただしリセットは既定へ戻す）。
  function clampCam(cam, lim) {
    var out = { x: cam.x || 0, y: cam.y || 0, zoom: cam.zoom == null ? 1 : cam.zoom };
    if (cam.rot != null) out.rot = cam.rot;
    lim = lim || {};
    if (lim.minZoom != null) out.zoom = Math.max(lim.minZoom, out.zoom);
    if (lim.maxZoom != null) out.zoom = Math.min(lim.maxZoom, out.zoom);
    if (lim.panX != null) out.x = Math.max(-lim.panX, Math.min(lim.panX, out.x));
    if (lim.panY != null) out.y = Math.max(-lim.panY, Math.min(lim.panY, out.y));
    if (out.rot != null && lim.rotMin != null && lim.rotMax != null) {
      out.rot = Math.max(lim.rotMin, Math.min(lim.rotMax, out.rot));
    }
    return out;
  }

  // コンテンツが画面外へ消えないパン上限：
  // 表示幅 view、コンテンツ幅 content（ズーム前）、現在ズーム zoom、余白 margin。
  // コンテンツの方が小さい場合は margin だけ動ける（中央寄せの遊び）。
  function panLimit(view, content, zoom, margin) {
    var over = (content * (zoom || 1) - view) / 2;
    return Math.max(0, over) + (margin || 0);
  }

  /* ---- ロック本体 ------------------------------------------------------ */
  function lock(root, opts) {
    opts = opts || {};
    injectStyle();
    var doc = document, rootEl = doc.documentElement;
    var breaches = [];           // visualViewport の異常検知ログ（検証用）
    var saved = {
      meta: null, metaExisted: false,
      htmlOverflow: rootEl.style.overflow,
      bodyOverflow: doc.body ? doc.body.style.overflow : ''
    };
    var meta = viewportMeta();
    if (meta) {
      saved.meta = meta.getAttribute('content');
      saved.metaExisted = true;
      var c = saved.meta || '';
      if (!/maximum-scale/.test(c)) {
        meta.setAttribute('content', c + (c ? ', ' : '') + 'maximum-scale=1.0, user-scalable=no');
      }
    }
    rootEl.classList.add('fsg-on');
    if (root) root.classList.add('fsg-root');
    // lockScroll:false は「ページ自体のスクロールが正当な面」（1画面に収まらない
    // ゲーム画面等）用。その場合もジェスチャ所有と viewport ロックは効く。
    if (opts.lockScroll !== false) {
      rootEl.style.overflow = 'hidden';
      if (doc.body) doc.body.style.overflow = 'hidden';
    }

    function onGesture(e) { e.preventDefault(); }
    function onTouchMove(e) {
      // 2本指以上の移動はページ側（アプリのカメラ）が所有する。
      // ブラウザ／WebView 側のズーム・スクロールへ渡さない。
      if (e.touches && e.touches.length >= 2) e.preventDefault();
    }
    function onWheel(e) {
      // デスクトップのトラックパッドピンチは ctrl+wheel で来る
      if (e.ctrlKey) e.preventDefault();
    }
    function onVV() {
      var vv = window.visualViewport;
      if (vv && vv.scale > 1.05) {
        breaches.push({ t: Date.now(), scale: vv.scale, offX: vv.offsetLeft, offY: vv.offsetTop });
        try { window.scrollTo(0, 0); } catch (err) {}
        if (opts.onBreach) opts.onBreach(vv);
      }
    }
    doc.addEventListener('gesturestart', onGesture, false);
    doc.addEventListener('gesturechange', onGesture, false);
    doc.addEventListener('gestureend', onGesture, false);
    doc.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
    doc.addEventListener('wheel', onWheel, { passive: false, capture: true });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onVV);

    // ダブルタップでリセット（操作系の上のタップは除く）
    var lastTap = null;
    function isControl(t) {
      return !!(t && t.closest && t.closest('button, a, input, select, textarea, [data-fsg-keep]'));
    }
    function onTouchEnd(e) {
      if (opts.doubleTapReset === false || !opts.onReset) return;
      if (e.touches && e.touches.length > 0) return; // まだ指が残っている
      var t = e.target;
      if (!root || !root.contains(t) || isControl(t)) { lastTap = null; return; }
      var now = Date.now();
      if (lastTap && now - lastTap < 320) {
        lastTap = null;
        opts.onReset('doubletap');
      } else {
        lastTap = now;
      }
    }
    function onDblClick(e) {
      if (opts.doubleTapReset === false || !opts.onReset) return;
      if (!root || !root.contains(e.target) || isControl(e.target)) return;
      opts.onReset('dblclick');
    }
    if (root) {
      root.addEventListener('touchend', onTouchEnd, false);
      root.addEventListener('dblclick', onDblClick, false);
    }

    var unlocked = false;
    return {
      version: VERSION,
      breaches: breaches,
      reset: function (src) { if (opts.onReset) opts.onReset(src || 'api'); },
      unlock: function () {
        if (unlocked) return;
        unlocked = true;
        doc.removeEventListener('gesturestart', onGesture, false);
        doc.removeEventListener('gesturechange', onGesture, false);
        doc.removeEventListener('gestureend', onGesture, false);
        doc.removeEventListener('touchmove', onTouchMove, { capture: true });
        doc.removeEventListener('wheel', onWheel, { capture: true });
        if (window.visualViewport) window.visualViewport.removeEventListener('resize', onVV);
        if (root) {
          root.removeEventListener('touchend', onTouchEnd, false);
          root.removeEventListener('dblclick', onDblClick, false);
          root.classList.remove('fsg-root');
        }
        rootEl.classList.remove('fsg-on');
        rootEl.style.overflow = saved.htmlOverflow;
        if (doc.body) doc.body.style.overflow = saved.bodyOverflow;
        var m = viewportMeta();
        if (m && saved.metaExisted) m.setAttribute('content', saved.meta);
      }
    };
  }

  return { lock: lock, clampCam: clampCam, panLimit: panLimit, version: VERSION };
})();
