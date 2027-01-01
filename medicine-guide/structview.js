/* structview.js — 成分詳細ヘッダーの構造カード（.structthumb）の全画面ビューア
 *
 * 本人指示（2026-12-27）：詳細ヘッダー右上の構造式／分子式カードを
 * 「選択で拡大して見れて、3Dデータがあったら切り替えもできる」ようにする。
 *
 * 作法（既存の全画面ルールどおり）：
 *  - Fullscreen API に依存せず position:fixed; inset:0 のレイヤーで
 *    ビューポート全体を覆う（ページ側クロームは一切見せない）。
 *  - ジェスチャ所有・リセット作法は共通ガード LayerFSGuard（DC-F4）を使う。
 *    リセットは位置・拡大の全部を既定に戻す1操作（ボタン＋ダブルタップ）。
 *  - 閉じたら詳細表示へそのまま戻る（詳細側のスクロール位置には触らない）。
 *
 * 3D は新しい描画系を作らず、detail3d.js のビューアとデータ
 * （window.__MAP3D__／KEYS3D）を __DETAIL3D__ 経由でそのまま使う。
 * 3D データが無い成分では切り替え自体を出さない。
 *
 * 注意：このファイル内に script 終了タグの文字列を書かないこと
 * （ページへインライン展開したときパーサが壊れる。guard と同じ作法）。
 */
(function () {
  'use strict';

  /* ページクローム（100002〜100004）より上、detail3d の全画面レイヤー
     （100010）より下：3D 側の全画面がこの上に開けるようにする。 */
  var Z = 100006;

  var T = {
    close:  { ja: '閉じる', en: 'Close', ko: '닫기', es: 'Cerrar', fr: 'Fermer', zh: '关闭', zht: '關閉', pt: 'Fechar', de: 'Schließen', it: 'Chiudi' },
    tab2d:  { ja: '構造式', en: 'Structure', ko: '구조식', es: 'Estructura', fr: 'Structure', zh: '结构式', zht: '結構式', pt: 'Estrutura', de: 'Strukturformel', it: 'Struttura' },
    tab3d:  { ja: '3Dモデル', en: '3D model', ko: '3D 모델', es: 'Modelo 3D', fr: 'Modèle 3D', zh: '3D模型', zht: '3D模型', pt: 'Modelo 3D', de: '3D-Modell', it: 'Modello 3D' },
    expand: { ja: '構造式を拡大表示', en: 'Enlarge structure', ko: '구조 확대', es: 'Ampliar estructura', fr: 'Agrandir la structure', zh: '放大结构式', zht: '放大結構式', pt: 'Ampliar estrutura', de: 'Struktur vergrößern', it: 'Ingrandisci struttura' },
    reset:  { ja: '表示をリセット', en: 'Reset view', ko: '보기 초기화', es: 'Restablecer vista', fr: 'Réinitialiser la vue', zh: '重置视图', zht: '重置視圖', pt: 'Repor vista', de: 'Ansicht zurücksetzen', it: 'Reimposta vista' },
    hint2d: { ja: 'ドラッグで移動 ・ ピンチ／ホイールで拡大 ・ ダブルタップでリセット', en: 'Drag to pan · pinch or scroll to zoom · double-tap to reset', ko: '드래그로 이동 · 핀치/휠로 확대 · 두 번 탭하면 초기화', es: 'Arrastra para mover · pellizca o rueda para ampliar · doble toque para restablecer', fr: 'Glisser pour déplacer · pincer ou molette pour zoomer · double toucher pour réinitialiser', zh: '拖动平移 · 双指捏合或滚轮缩放 · 双击重置', zht: '拖動平移 · 雙指捏合或滾輪縮放 · 雙擊重置', pt: 'Arraste para mover · pinça ou roda para ampliar · toque duplo para repor', de: 'Ziehen zum Verschieben · Pinch oder Rad zum Zoomen · Doppeltippen setzt zurück', it: 'Trascina per spostare · pizzica o rotella per zoomare · doppio tocco per reimpostare' },
    hint3d: { ja: 'ドラッグで回転', en: 'Drag to rotate', ko: '드래그하여 회전', es: 'Arrastra para girar', fr: 'Glisser pour tourner', zh: '拖动旋转', zht: '拖動旋轉', pt: 'Arraste para girar', de: 'Ziehen zum Drehen', it: 'Trascina per ruotare' }
  };
  function lang() {
    var l = window.LANG || document.documentElement.getAttribute('lang') || 'ja';
    return T.close[l] ? l : 'en';
  }
  function tt(key) { var o = T[key]; var l = lang(); return o[l] || o.en || o.ja; }

  /* ---------------- styles ---------------- */
  var css = ''
    + '.structthumb.sv-tap{cursor:pointer;position:relative;-webkit-tap-highlight-color:transparent}'
    + '.structthumb.sv-tap:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'
    + '.sv-chip{position:absolute;top:5px;right:5px;width:20px;height:20px;border-radius:6px;background:var(--surface2);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;color:var(--ink2);pointer-events:none}'
    + '.sv-chip svg{width:12px;height:12px;display:block}'
    + '.sv-layer{position:fixed;inset:0;z-index:' + Z + ';background:var(--bg);display:flex;flex-direction:column;padding:calc(10px + env(safe-area-inset-top,0px)) calc(10px + env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) calc(10px + env(safe-area-inset-left,0px))}'
    + '.sv-layer[hidden]{display:none}'
    + '.sv-top{display:flex;align-items:flex-start;gap:10px}'
    + '.sv-tt{flex:1;min-width:0}'
    + '.sv-name{font-weight:800;font-size:1.06rem;line-height:1.3;color:var(--ink);overflow-wrap:anywhere}'
    + '.sv-formula{font-family:"Archivo",sans-serif;font-weight:800;font-size:.92rem;color:var(--ink2);margin-top:2px}'
    + '.sv-close{flex:0 0 auto;font:inherit;font-size:.85rem;font-weight:800;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:8px 18px;cursor:pointer;min-height:40px}'
    + '.sv-tabs{display:flex;gap:0;margin-top:10px;background:var(--surface2);border:1px solid var(--line);border-radius:999px;padding:3px;align-self:flex-start}'
    + '.sv-tabs[hidden]{display:none}'
    + '.sv-tab{font:inherit;font-size:.84rem;font-weight:800;color:var(--ink2);background:transparent;border:0;border-radius:999px;padding:7px 18px;cursor:pointer;min-height:36px}'
    + '.sv-tab[aria-pressed="true"]{background:var(--surface);color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.14)}'
    + '.sv-stage{flex:1;position:relative;overflow:hidden;background:var(--surface2);border:1px solid var(--line);border-radius:12px;margin-top:10px;min-height:0}'
    + '.sv-2d{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:grab}'
    + '.sv-2d:active{cursor:grabbing}'
    + '.sv-2dmove{flex:0 0 auto;width:min(86%,620px);will-change:transform}'
    + '.sv-2dcard{background:var(--surface);border-radius:12px;padding:20px 16px;color:var(--ink)}'
    + '.sv-2dcard svg{width:100%;height:auto;display:block}'
    + '.sv-3d{position:absolute;inset:0;overflow-y:auto;padding:4px 10px 10px}'
    + '.sv-3d[hidden],.sv-2d[hidden]{display:none}'
    + '.sv-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px}'
    + '.sv-hint{font-size:.74rem;color:var(--ink2)}'
    + '.sv-reset{flex:0 0 auto;font:inherit;font-size:.78rem;font-weight:700;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:6px 14px;cursor:pointer;min-height:32px}'
    + '.sv-reset[hidden]{display:none}'
    + '.sv-2dmove,.sv-2dmove *,.sv-3dmount,.sv-3dmount *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'
    + '.sv-2dmove img,.sv-3dmount img{-webkit-user-drag:none}'
    + '.sv-2dmove input,.sv-2dmove textarea,.sv-3dmount input,.sv-3dmount textarea{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}';
  var styleEl = document.createElement('style');
  styleEl.id = 'sv-style-v1';
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>';

  /* ---------------- thumb wiring ---------------- */
  var curId = null;

  function wireThumb() {
    var body = document.getElementById('detailBody');
    if (!body || !curId) return false;
    var thumb = body.querySelector('.d-head .structthumb');
    if (!thumb) return false;
    if (thumb.getAttribute('data-sv')) return true;
    var svg = thumb.querySelector('svg');
    if (!svg) return false; /* 生薬・分子式のみのカードは拡大対象にしない */
    thumb.setAttribute('data-sv', curId);
    thumb.classList.add('sv-tap');
    thumb.setAttribute('role', 'button');
    thumb.setAttribute('tabindex', '0');
    thumb.setAttribute('aria-label', tt('expand'));
    var chip = document.createElement('span');
    chip.className = 'sv-chip';
    chip.innerHTML = ICON;
    thumb.appendChild(chip);
    thumb.addEventListener('click', function () { openViewer(thumb); });
    thumb.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openViewer(thumb); }
    });
    return true;
  }

  /* 詳細の描画は遅延データのマージ完了後になることがあり、ラッパ経由の
     setTimeout だけでは配線を取りこぼす実測があったため、短いリトライで
     確実に配線する（配線できたら止まる）。 */
  var wireTimer = null;
  function armWireRetry() {
    if (wireTimer) return;
    var tries = 0;
    wireTimer = setInterval(function () {
      tries++;
      if (wireThumb() || tries > 40) { clearInterval(wireTimer); wireTimer = null; }
    }, 200);
  }

  function wrapFn(name) {
    var orig = window[name];
    if (typeof orig !== 'function' || orig.__svWrapped) return !!orig;
    var wrapped = function () {
      var r = orig.apply(this, arguments);
      var a0 = arguments[0];
      curId = (typeof a0 === 'string') ? a0 : (a0 && a0.id);
      setTimeout(wireThumb, 0);
      armWireRetry();
      return r;
    };
    wrapped.__svWrapped = true;
    window[name] = wrapped;
    return true;
  }

  /* ---------------- viewer ---------------- */
  var layer = null, els = {};
  var cam = { x: 0, y: 0, zoom: 1 };
  var mode = '2d';
  var curKey = null, has3D = false;
  var d3v = null;
  var fsgH = null;
  var lastThumb = null;

  function ensureLayer() {
    if (layer) return layer;
    layer = document.createElement('div');
    layer.className = 'sv-layer';
    /* PTR-SNIPPET の作法：ドラッグ面は data-ptr-off で pull-to-refresh の
       対象から外す（ホイールの上向き入力で再読み込みされるのを防ぐ）。 */
    layer.setAttribute('data-ptr-off', '');
    layer.hidden = true;
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.innerHTML = ''
      + '<div class="sv-top"><div class="sv-tt"><div class="sv-name"></div><div class="sv-formula"></div></div>'
      + '<button type="button" class="sv-close"></button></div>'
      + '<div class="sv-tabs" hidden><button type="button" class="sv-tab" data-mode="2d"></button><button type="button" class="sv-tab" data-mode="3d"></button></div>'
      + '<div class="sv-stage"><div class="sv-2d"><div class="sv-2dmove"><div class="sv-2dcard"></div></div></div>'
      + '<div class="sv-3d" hidden><div class="sv-3dmount"></div></div></div>'
      + '<div class="sv-bar"><span class="sv-hint"></span><button type="button" class="sv-reset"></button></div>';
    document.body.appendChild(layer);
    els = {
      name: layer.querySelector('.sv-name'),
      formula: layer.querySelector('.sv-formula'),
      close: layer.querySelector('.sv-close'),
      tabs: layer.querySelector('.sv-tabs'),
      tab2d: layer.querySelector('.sv-tab[data-mode="2d"]'),
      tab3d: layer.querySelector('.sv-tab[data-mode="3d"]'),
      stage: layer.querySelector('.sv-stage'),
      pane2d: layer.querySelector('.sv-2d'),
      move: layer.querySelector('.sv-2dmove'),
      card: layer.querySelector('.sv-2dcard'),
      pane3d: layer.querySelector('.sv-3d'),
      mount3d: layer.querySelector('.sv-3dmount'),
      hint: layer.querySelector('.sv-hint'),
      reset: layer.querySelector('.sv-reset')
    };
    els.close.addEventListener('click', closeViewer);
    els.reset.addEventListener('click', resetCam);
    els.tab2d.addEventListener('click', function () { setMode('2d'); });
    els.tab3d.addEventListener('click', function () { setMode('3d'); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && layer && !layer.hidden) closeViewer();
    });
    bindPanZoom();
    return layer;
  }

  function applyLabels() {
    if (!layer) return;
    els.close.textContent = tt('close');
    els.tab2d.textContent = tt('tab2d');
    els.tab3d.textContent = tt('tab3d');
    els.reset.textContent = tt('reset');
    els.hint.textContent = (mode === '3d') ? tt('hint3d') : tt('hint2d');
  }

  /* ---- 2D pan / zoom ---- */
  function clampCam() {
    var lim = { minZoom: 1, maxZoom: 6 };
    if (window.LayerFSGuard && window.LayerFSGuard.clampCam) {
      var stW = els.pane2d.clientWidth || 1, stH = els.pane2d.clientHeight || 1;
      var cW = els.move.offsetWidth || stW, cH = els.move.offsetHeight || stH;
      if (window.LayerFSGuard.panLimit) {
        lim.panX = window.LayerFSGuard.panLimit(stW, cW, cam.zoom, 56);
        lim.panY = window.LayerFSGuard.panLimit(stH, cH, cam.zoom, 56);
      }
      cam = window.LayerFSGuard.clampCam(cam, lim);
    } else {
      cam.zoom = Math.max(1, Math.min(6, cam.zoom));
      if (cam.zoom === 1) { cam.x = 0; cam.y = 0; }
    }
  }
  function applyCam() {
    els.move.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.zoom + ')';
  }
  function resetCam() {
    cam = { x: 0, y: 0, zoom: 1 };
    applyCam();
  }
  function bindPanZoom() {
    var el = els.pane2d;
    var pointers = {}, pinchD = 0, pinchMid = null;
    el.addEventListener('pointerdown', function (ev) {
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      if (Object.keys(pointers).length === 2) {
        var ps = Object.values(pointers);
        pinchD = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
        pinchMid = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
      }
      try { el.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    el.addEventListener('pointermove', function (ev) {
      var p = pointers[ev.pointerId];
      if (!p) return;
      var dx = ev.clientX - p.x, dy = ev.clientY - p.y;
      p.x = ev.clientX; p.y = ev.clientY;
      var n = Object.keys(pointers).length;
      if (n === 2) {
        var ps = Object.values(pointers);
        var d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
        var mid = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
        if (pinchD > 0 && d > 0) cam.zoom = cam.zoom * (d / pinchD);
        if (pinchMid) { cam.x += mid.x - pinchMid.x; cam.y += mid.y - pinchMid.y; }
        pinchD = d; pinchMid = mid;
      } else if (n === 1) {
        cam.x += dx; cam.y += dy;
      }
      clampCam(); applyCam();
    });
    function endP(ev) { delete pointers[ev.pointerId]; if (Object.keys(pointers).length < 2) { pinchD = 0; pinchMid = null; } }
    el.addEventListener('pointerup', endP);
    el.addEventListener('pointercancel', endP);
    el.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.zoom = cam.zoom * (ev.deltaY < 0 ? 1.1 : 0.91);
      clampCam(); applyCam();
    }, { passive: false });
  }

  /* ---- mode / 3D ---- */
  function setMode(next) {
    if (next === '3d' && !has3D) next = '2d';
    mode = next;
    els.tab2d.setAttribute('aria-pressed', mode === '2d' ? 'true' : 'false');
    els.tab3d.setAttribute('aria-pressed', mode === '3d' ? 'true' : 'false');
    els.pane2d.hidden = (mode !== '2d');
    els.pane3d.hidden = (mode !== '3d');
    els.reset.hidden = (mode !== '2d');
    applyLabels();
    if (mode === '3d') ensure3D();
  }
  function ensure3D() {
    if (d3v || !window.__DETAIL3D__) return;
    d3v = window.__DETAIL3D__.create(els.mount3d, curKey);
    if (!d3v) return;
    window.__DETAIL3D__.open(d3v);
    var v = d3v;
    setTimeout(function () {
      /* ライブラリ読込失敗・WebGL 不可などで canvas が立たなかった場合は
         2D に戻し、切り替えを消す（canvas の実在が「開けた」ことの証拠） */
      if (layer && !layer.hidden && d3v === v && (v.dead || !els.mount3d.querySelector('canvas'))) {
        has3D = false;
        els.tabs.hidden = true;
        setMode('2d');
      }
    }, 6000);
  }

  /* Line draw (2026-12-31, studio-motion standard): when the 2D
   * structure opens, its bonds draw themselves in (dash offset to
   * zero, slight stagger), atom labels fade in after, and the figure
   * then settles back to the plain static drawing — all dash state
   * is removed again, so pan/zoom and later opens see the untouched
   * SVG. Reduced motion = the static figure immediately. */
  function drawStruct(card) {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var svg = card.querySelector('svg');
      if (!svg) return;
      var lines = svg.querySelectorAll('line');
      var texts = svg.querySelectorAll('text');
      if (!lines.length || !lines[0].getTotalLength) return;
      var total = 700;
      var per = lines.length > 1 ? Math.min(26, 300 / lines.length) : 0;
      lines.forEach(function (ln, i) {
        var len = 0;
        try { len = ln.getTotalLength(); } catch (e) { return; }
        if (!len) return;
        ln.style.strokeDasharray = len + ' ' + len;
        ln.style.strokeDashoffset = String(len);
        ln.style.transition = 'none';
        ln.__svLen = len;
        ln.__svDelay = Math.round(i * per);
      });
      texts.forEach(function (tx) { tx.style.opacity = '0'; tx.style.transition = 'none'; });
      void svg.getBoundingClientRect();
      lines.forEach(function (ln) {
        if (!ln.__svLen) return;
        ln.style.transition = 'stroke-dashoffset ' + total + 'ms cubic-bezier(.4,0,.2,1) ' + ln.__svDelay + 'ms';
        ln.style.strokeDashoffset = '0';
      });
      texts.forEach(function (tx) {
        tx.style.transition = 'opacity 320ms ease ' + Math.round(total * 0.55) + 'ms';
        tx.style.opacity = '1';
      });
      setTimeout(function () {
        lines.forEach(function (ln) {
          ln.style.strokeDasharray = '';
          ln.style.strokeDashoffset = '';
          ln.style.transition = '';
          delete ln.__svLen;
          delete ln.__svDelay;
        });
        texts.forEach(function (tx) { tx.style.opacity = ''; tx.style.transition = ''; });
      }, total + Math.round(lines.length * per) + 160);
    } catch (e) {}
  }

  function openViewer(thumb) {
    ensureLayer();
    var svg = thumb.querySelector('svg');
    if (!svg) return;
    curKey = thumb.getAttribute('data-sv');
    lastThumb = thumb;
    var head = thumb.closest('.d-head');
    els.name.textContent = head ? (head.querySelector('.d-name') || {}).textContent || '' : '';
    var f = thumb.querySelector('.f');
    els.formula.innerHTML = f ? f.innerHTML : '';
    els.formula.style.display = f ? '' : 'none';
    els.card.innerHTML = svg.outerHTML;
    has3D = !!(window.__DETAIL3D__ && curKey && window.__DETAIL3D__.has(curKey));
    els.tabs.hidden = !has3D;
    /* 前回の 3D ビューアは破棄してから開く（キーごとに作り直す） */
    if (d3v) { window.__DETAIL3D__.dispose(d3v); d3v = null; els.mount3d.innerHTML = ''; }
    layer.hidden = false;
    resetCam();
    setMode('2d');
    applyLabels();
    drawStruct(els.card);
    if (window.LayerFSGuard) fsgH = window.LayerFSGuard.lock(layer, { onReset: resetCam });
    try { els.close.focus({ preventScroll: true }); } catch (e) {}
  }

  function closeViewer() {
    if (!layer || layer.hidden) return;
    if (d3v) { window.__DETAIL3D__.dispose(d3v); d3v = null; }
    els.mount3d.innerHTML = '';
    layer.hidden = true;
    if (fsgH) { var h = fsgH; fsgH = null; h.unlock(); }
    /* preventScroll: 詳細のスクロール位置を維持したままフォーカスだけ戻す */
    if (lastThumb) { try { lastThumb.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ---------------- boot ---------------- */
  var observedBody = null;
  function ensureObserver() {
    var body = document.getElementById('detailBody');
    if (body && body !== observedBody) {
      observedBody = body;
      new MutationObserver(function () { wireThumb(); }).observe(body, { childList: true, subtree: true });
      /* ノード差し替え直後は変異が来ないことがあるため、付け替え時にも配線を試す */
      wireThumb();
    }
    return !!body;
  }
  function boot() {
    var okD = wrapFn('openDetail');
    var okX = wrapFn('openXDetail');
    var hasBody = ensureObserver();
    if (!okD || !okX || !hasBody) setTimeout(boot, 700);
  }
  /* #detailBody が作り直されても観測を付け直すための見張り。
     あわせて、後発スクリプトが openDetail を再定義してラッパが外れた場合の
     巻き直しと、どの経路でも配線を取りこぼさないための定期スイープを行う。 */
  setInterval(function () {
    ensureObserver();
    if (typeof window.openDetail === 'function' && !window.openDetail.__svWrapped) wrapFn('openDetail');
    if (typeof window.openXDetail === 'function' && !window.openXDetail.__svWrapped) wrapFn('openXDetail');
    wireThumb();
  }, 1500);
  var lastLang = lang();
  setInterval(function () {
    if (lang() !== lastLang) {
      lastLang = lang();
      if (layer && !layer.hidden) applyLabels();
      document.querySelectorAll('.structthumb.sv-tap').forEach(function (th) {
        th.setAttribute('aria-label', tt('expand'));
      });
    }
  }, 800);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* 検証用フック */
  window.__STRUCTVIEW__ = {
    isOpen: function () { return !!layer && !layer.hidden; },
    mode: function () { return mode; },
    has3D: function () { return has3D; },
    cam: function () { return { x: cam.x, y: cam.y, zoom: cam.zoom }; },
    wired: function () { var t = document.querySelector('.structthumb.sv-tap'); return t ? t.getAttribute('data-sv') : null; },
    wireNow: function () { return wireThumb(); },
    curId: function () { return curId; },
    close: closeViewer
  };
})();
