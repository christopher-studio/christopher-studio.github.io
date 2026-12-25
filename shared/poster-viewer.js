/* LayerPosterView — ポスター系画像の全画面ビューア（共通レイヤーライブラリ viewer/）
 *
 * 詳細表示内のポスター／ジャケット／表紙などの画像をタップすると、
 * その画像だけを全画面（100dvw×100dvh、ページ側クローム一切なし）で見る部品。
 * 本人決定（2026-12-25「ポスター系画像はタップで全画面で見れるように、全部に適用」）。
 *
 * 全画面の作法は既存ルールどおり：
 *  - Fullscreen API に依存せず position:fixed; inset:0 の最前面レイヤーで実現する。
 *  - ジェスチャ所有・カメラ制限・リセット作法は共通ガード LayerFSGuard
 *    （guard/fullscreen-guard.js、欠陥クラス DC-F4）を使う。読み込まれていない
 *    場合は同じ /shared/（自分の配信パス）から動的に読みに行き、それでも
 *    駄目なら内蔵の最小クランプで開く（開けないよりは開く方を優先する劣化）。
 *  - リセットは位置・拡大の全部を既定へ戻す1操作（ボタン＋ダブルタップ）。
 *  - 閉じ方はタップ（フィット表示時）または閉じるボタン。元の詳細表示には
 *    そのまま戻る（ページスクロールには一切触らないので位置は維持される）。
 *
 * 画像は詳細に表示中の加工済み画像をそのまま使う（currentSrc を流用し、
 * 新規の原寸読み込みや画質変更はしない）。アスペクトは維持し切り取らない
 * （object-fit: contain 相当のフィット計算）。
 *
 * 使い方（面側の追加は script 2行だけ）：
 *   <script src="../shared/fullscreen-guard.js"></script>
 *   <script src="../shared/poster-viewer.js" data-lpv-bind="#modal .m-flex img"></script>
 * data-lpv-bind は詳細画像の CSS セレクタ。クリックは document へ委譲するので、
 * 詳細が JS で動的に描かれても再バインド不要。複数セレクタはカンマ区切り。
 * API: LayerPosterView.open(imgOrSrc), .close(), .reset(), .isOpen(),
 *      .bind(selector), .state()（検証用に {x,y,zoom,open} を返す）
 *
 * 注意：このファイル内に script 終了タグの文字列を書かないこと
 * （ページへインライン展開したときパーサが壊れる。guard と同じ作法）。
 */
window.LayerPosterView = (function () {
  'use strict';

  var VERSION = '1.0.0';
  var STYLE_ID = 'lpv-style-v1';
  var Z = 2147483100;

  var LBL = {
    ja:    { close: '閉じる', reset: '表示をリセット' },
    en:    { close: 'Close', reset: 'Reset view' },
    ko:    { close: '닫기', reset: '보기 초기화' },
    es:    { close: 'Cerrar', reset: 'Restablecer vista' },
    fr:    { close: 'Fermer', reset: 'Réinitialiser la vue' },
    zh:    { close: '关闭', reset: '重置视图' },
    zht:   { close: '關閉', reset: '重置視圖' },
    pt:    { close: 'Fechar', reset: 'Repor vista' },
    de:    { close: 'Schließen', reset: 'Ansicht zurücksetzen' },
    it:    { close: 'Chiudi', reset: 'Reimposta vista' }
  };
  function lang() {
    var l = null;
    try { l = window.localStorage.getItem('studio-lang'); } catch (e) { /* noop */ }
    if (!l) l = (document.documentElement.getAttribute('lang') || 'ja').slice(0, 3);
    if (l === 'zh-') l = 'zht';
    return LBL[l] ? l : 'ja';
  }
  function t(k) { return LBL[lang()][k]; }

  /* ---- スタイル ------------------------------------------------------ */
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      '.lpv{position:fixed;inset:0;width:100dvw;height:100dvh;background:#000;z-index:' + Z + ';' +
      'display:none;margin:0;padding:0;overflow:hidden}' +
      '.lpv.lpv-on{display:block}' +
      '.lpv-stage{position:absolute;inset:0;touch-action:none;overflow:hidden}' +
      '.lpv-img{position:absolute;left:50%;top:50%;max-width:none;max-height:none;margin:0;padding:0;' +
      'user-select:none;-webkit-user-drag:none;-webkit-touch-callout:none;pointer-events:none;background:transparent}' +
      '.lpv-btn{position:absolute;z-index:2;display:flex;align-items:center;justify-content:center;' +
      'width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);' +
      'background:rgba(20,20,20,.55);color:#fff;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent}' +
      '.lpv-btn:active{background:rgba(60,60,60,.7)}' +
      '.lpv-close{top:calc(10px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px));font-size:22px;line-height:1}' +
      '.lpv-reset{bottom:calc(14px + env(safe-area-inset-bottom,0px));right:calc(12px + env(safe-area-inset-right,0px))}' +
      '.lpv-reset svg{width:22px;height:22px;display:block}';
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---- ガードの用意 ---------------------------------------------------- */
  var guardPromise = null;
  function guardBase() {
    var s = document.currentScript;
    if (s && s.src) return s.src.replace(/[^/]*$/, '');
    var tags = document.getElementsByTagName('script');
    for (var i = 0; i < tags.length; i++) {
      if (/poster-viewer\.js/.test(tags[i].src || '')) return tags[i].src.replace(/[^/]*$/, '');
    }
    return '../shared/';
  }
  function ensureGuard() {
    if (window.LayerFSGuard) return Promise.resolve(window.LayerFSGuard);
    if (guardPromise) return guardPromise;
    guardPromise = new Promise(function (resolve) {
      var done = false;
      function fin() { if (!done) { done = true; resolve(window.LayerFSGuard || null); } }
      try {
        var sc = document.createElement('script');
        sc.src = guardBase() + 'fullscreen-guard.js';
        sc.onload = fin;
        sc.onerror = fin;
        (document.head || document.documentElement).appendChild(sc);
        setTimeout(fin, 1500);
      } catch (e) { fin(); }
    });
    return guardPromise;
  }

  /* ---- 本体 ------------------------------------------------------------ */
  var root = null, stage = null, img = null, closeBtn = null, resetBtn = null;
  var guardHandle = null;
  var cam = { x: 0, y: 0, zoom: 1 };
  var fitW = 0, fitH = 0, natW = 0, natH = 0;
  var openFlag = false;
  var closeTimer = null;

  var RESET_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 12a9 9 0 1 0 2.6-6.3"/><path d="M3 4v5h5"/></svg>';

  function build() {
    if (root) return;
    injectStyle();
    root = document.createElement('div');
    root.className = 'lpv';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    stage = document.createElement('div');
    stage.className = 'lpv-stage';
    img = document.createElement('img');
    img.className = 'lpv-img';
    img.alt = '';
    img.draggable = false;
    stage.appendChild(img);
    closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'lpv-btn lpv-close';
    closeBtn.textContent = '×';
    resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'lpv-btn lpv-reset';
    resetBtn.innerHTML = RESET_SVG;
    root.appendChild(stage);
    root.appendChild(closeBtn);
    root.appendChild(resetBtn);
    document.body.appendChild(root);
    closeBtn.setAttribute('aria-label', t('close'));
    resetBtn.setAttribute('aria-label', t('reset'));
    closeBtn.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    resetBtn.addEventListener('click', function (e) { e.stopPropagation(); cancelPendingClose(); reset(); });
    bindGestures();
    document.addEventListener('keydown', onKey, false);
  }

  function onKey(e) {
    if (openFlag && (e.key === 'Escape' || e.key === 'Esc')) close();
  }

  function refit() {
    var vw = window.innerWidth, vh = window.innerHeight;
    if (!natW || !natH) { fitW = vw; fitH = vh; return; }
    var s = Math.min(vw / natW, vh / natH);
    fitW = Math.max(1, Math.round(natW * s));
    fitH = Math.max(1, Math.round(natH * s));
    img.style.width = fitW + 'px';
    img.style.height = fitH + 'px';
  }

  function clamp() {
    var vw = window.innerWidth, vh = window.innerHeight;
    if (window.LayerFSGuard) {
      cam = window.LayerFSGuard.clampCam(cam, {
        minZoom: 1, maxZoom: 5,
        panX: window.LayerFSGuard.panLimit(vw, fitW, cam.zoom, 40),
        panY: window.LayerFSGuard.panLimit(vh, fitH, cam.zoom, 40)
      });
    } else {
      cam.zoom = Math.max(1, Math.min(5, cam.zoom));
      var px = Math.max(0, (fitW * cam.zoom - vw) / 2) + 40;
      var py = Math.max(0, (fitH * cam.zoom - vh) / 2) + 40;
      cam.x = Math.max(-px, Math.min(px, cam.x));
      cam.y = Math.max(-py, Math.min(py, cam.y));
    }
    if (cam.zoom === 1) { cam.x = 0; cam.y = 0; }
  }

  function apply() {
    clamp();
    img.style.transform = 'translate(-50%,-50%) translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.zoom + ')';
  }

  function reset() {
    cam = { x: 0, y: 0, zoom: 1 };
    apply();
  }

  function cancelPendingClose() {
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
  }

  function open(src, alt) {
    build();
    var url = '';
    if (typeof src === 'string') url = src;
    else if (src && (src.currentSrc || src.src)) { url = src.currentSrc || src.src; if (alt == null) alt = src.alt || ''; }
    if (!url) return Promise.resolve(false);
    cancelPendingClose();
    cam = { x: 0, y: 0, zoom: 1 };
    natW = 0; natH = 0;
    img.removeAttribute('src');
    img.alt = alt || '';
    root.classList.add('lpv-on');
    openFlag = true;
    closeBtn.setAttribute('aria-label', t('close'));
    resetBtn.setAttribute('aria-label', t('reset'));
    return ensureGuard().then(function () {
      if (!openFlag) return false;
      if (window.LayerFSGuard && !guardHandle) {
        guardHandle = window.LayerFSGuard.lock(root, {
          onReset: function () { cancelPendingClose(); reset(); }
        });
      }
      return new Promise(function (resolve) {
        var done = false;
        function fin(ok) {
          if (done) return; done = true;
          if (!ok) { close(); resolve(false); return; }
          natW = img.naturalWidth || 0; natH = img.naturalHeight || 0;
          refit(); apply();
          resolve(true);
        }
        img.onload = function () { fin(true); };
        img.onerror = function () { fin(false); };
        img.src = url;
        if (img.complete && img.naturalWidth) fin(true);
        setTimeout(function () { fin(!!(img.complete && img.naturalWidth)); }, 2500);
      });
    });
  }

  function close() {
    if (!openFlag) return;
    cancelPendingClose();
    openFlag = false;
    root.classList.remove('lpv-on');
    if (guardHandle) { guardHandle.unlock(); guardHandle = null; }
    img.removeAttribute('src');
  }

  /* ---- ジェスチャ（Pointer Events） ------------------------------------ */
  function bindGestures() {
    var pointers = new Map();
    var lastDist = 0, lastMid = null;
    var downAt = 0, downPos = null, moved = 0, multiTouch = false;

    function mid(p1, p2) { return { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }; }
    function dist(p1, p2) { var dx = p1.x - p2.x, dy = p1.y - p2.y; return Math.sqrt(dx * dx + dy * dy); }
    function zoomAt(mx, my, factor) {
      var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
      var z0 = cam.zoom;
      var z1 = Math.max(1, Math.min(5, z0 * factor));
      if (z1 === z0) return;
      cam.x = (mx - cx) - (mx - cx - cam.x) * (z1 / z0);
      cam.y = (my - cy) - (my - cy - cam.y) * (z1 / z0);
      cam.zoom = z1;
      apply();
    }

    stage.addEventListener('pointerdown', function (e) {
      if (!openFlag) return;
      cancelPendingClose();
      stage.setPointerCapture && e.pointerId != null && stage.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        downAt = Date.now(); downPos = { x: e.clientX, y: e.clientY }; moved = 0; multiTouch = false;
      } else {
        multiTouch = true;
        var ps = Array.from(pointers.values());
        lastDist = dist(ps[0], ps[1]); lastMid = mid(ps[0], ps[1]);
      }
      e.preventDefault();
    }, { passive: false });

    stage.addEventListener('pointermove', function (e) {
      if (!openFlag || !pointers.has(e.pointerId)) return;
      var prev = pointers.get(e.pointerId);
      var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (downPos) moved = Math.max(moved, Math.abs(e.clientX - downPos.x) + Math.abs(e.clientY - downPos.y));
      if (pointers.size === 1) {
        if (cam.zoom > 1) { cam.x += dx; cam.y += dy; apply(); }
      } else if (pointers.size === 2) {
        var ps = Array.from(pointers.values());
        var d = dist(ps[0], ps[1]), m = mid(ps[0], ps[1]);
        if (lastDist > 0) zoomAt(m.x, m.y, d / lastDist);
        if (lastMid) { cam.x += m.x - lastMid.x; cam.y += m.y - lastMid.y; apply(); }
        lastDist = d; lastMid = m;
      }
      e.preventDefault();
    }, { passive: false });

    function up(e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) { lastDist = 0; lastMid = null; }
      if (pointers.size > 0) return;
      /* タップ判定：単指・短時間・ほぼ動いていない */
      var quick = Date.now() - downAt < 350;
      if (!multiTouch && quick && moved < 10) {
        if (closeTimer) { /* 2回目＝ダブルタップ：閉じずにリセット */
          cancelPendingClose(); reset(); return;
        }
        if (cam.zoom === 1) {
          closeTimer = setTimeout(function () { closeTimer = null; close(); }, 320);
        }
      }
    }
    stage.addEventListener('pointerup', up, false);
    stage.addEventListener('pointercancel', up, false);

    stage.addEventListener('wheel', function (e) {
      if (!openFlag) return;
      e.preventDefault();
      cancelPendingClose();
      var f = Math.exp(-(e.deltaY || 0) * (e.deltaMode === 1 ? 0.05 : 0.0016));
      zoomAt(e.clientX, e.clientY, f);
    }, { passive: false });

    window.addEventListener('resize', function () { if (openFlag) { refit(); apply(); } }, false);
  }

  /* ---- 詳細画像への委譲バインド ---------------------------------------- */
  var selectors = [];
  var bound = false;
  function onDocClick(e) {
    if (!selectors.length) return;
    if (root && root.contains(e.target)) return;
    var host = null, i;
    for (i = 0; i < selectors.length; i++) {
      var el = e.target && e.target.closest ? e.target.closest(selectors[i]) : null;
      if (el) { host = el; break; }
    }
    if (!host) return;
    var im = host.tagName === 'IMG' ? host : (host.querySelector ? host.querySelector('img') : null);
    if (!im || !(im.currentSrc || im.src)) return;
    open(im);
  }
  function bind(selector) {
    if (!selector) return;
    String(selector).split(',').forEach(function (s) {
      s = s.replace(/^\s+|\s+$/g, '');
      if (s && selectors.indexOf(s) < 0) selectors.push(s);
    });
    if (!bound) { bound = true; document.addEventListener('click', onDocClick, true); }
    injectStyle();
    var st = document.createElement('style');
    st.textContent = selectors.join(',') + '{cursor:zoom-in}';
    (document.head || document.documentElement).appendChild(st);
  }

  /* script タグの data-lpv-bind による自動バインド */
  (function () {
    var s = document.currentScript;
    if (s && s.getAttribute('data-lpv-bind')) {
      var sel = s.getAttribute('data-lpv-bind');
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { bind(sel); });
      } else bind(sel);
    }
  })();

  return {
    open: open,
    close: close,
    reset: reset,
    bind: bind,
    isOpen: function () { return openFlag; },
    state: function () { return { open: openFlag, x: cam.x, y: cam.y, zoom: cam.zoom, fitW: fitW, fitH: fitH }; },
    version: VERSION
  };
})();
