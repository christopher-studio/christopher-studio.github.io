/* LayerPhotoExpand — 共有要素遷移「写真が広がる」（共通レイヤーライブラリ nav/）
 *
 * 押したカードの写真が、そのまま広がって詳細の主役になる遷移。
 * equaldesign 学習の名前つきパターン「Shared Element Transition（写真が広がる）」
 * （motion/equaldesign-pattern-catalog.md）の共通実装。
 *
 * 着地ヘルパー（nav/landing.js = LayerLanding）と対で使う：
 * - ページ内遷移（カード→詳細モーダル）はこの expand() が担う。
 * - ページ間遷移（ポータル→各室）はブラウザが画像を引き継げないため、
 *   LayerLanding の着地処理（詳細を開く＋該当箇所へスクロール）が担い、
 *   着地先の詳細が開いた直後に、その面が持つ主役画像へ expand() を
 *   つなぐ使い方ができる（opts.target に詳細側の画像要素を指定）。
 *
 * 使い方:
 *   LayerPhotoExpand.expand(thumbImg, function(){ openDetail(id); }, { target: '#d-img' });
 *
 * 原則:
 * - 遷移は「追加」だけ。詳細を開く処理・デザイン・レイアウトは一切変えない。
 * - 失敗時（画像なし／rect 取得不可／WAAPI 非対応／reduced-motion）は
 *   そのまま openFn() を呼ぶだけ（=従来の挙動に完全フォールバック）。
 * - アニメーションは WAAPI で 1 回だけ。着地後は実物の画像要素が表示され、
 *   クローンは必ず除去される（残存クローンの掃除タイマー付き）。
 */
(function (global) {
  'use strict';

  function expand(sourceImg, openFn, opts) {
    opts = opts || {};
    var duration = typeof opts.duration === 'number' ? opts.duration : 420;

    function plain() { openFn(); }

    var reduce = false;
    try {
      reduce = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { /* noop */ }

    if (reduce || !sourceImg || typeof sourceImg.getBoundingClientRect !== 'function' ||
        typeof openFn !== 'function' || !document.body ||
        typeof document.body.animate !== 'function') {
      plain();
      return;
    }

    var sRect;
    try { sRect = sourceImg.getBoundingClientRect(); } catch (e) { plain(); return; }
    if (!sRect || !sRect.width || !sRect.height || !(sourceImg.currentSrc || sourceImg.src)) {
      plain();
      return;
    }

    openFn();

    var target = null;
    if (opts.target) {
      target = typeof opts.target === 'string' ? document.querySelector(opts.target) : opts.target;
    }
    if (!target || typeof target.getBoundingClientRect !== 'function') return;

    var started = false;
    function start() {
      if (started) return;
      started = true;
      requestAnimationFrame(function () {
        var tRect;
        try { tRect = target.getBoundingClientRect(); } catch (e) { return; }
        if (!tRect || !tRect.width || !tRect.height) return;

        var clone = sourceImg.cloneNode(false);
        clone.removeAttribute('id');
        clone.setAttribute('aria-hidden', 'true');
        clone.style.cssText =
          'position:fixed;left:' + sRect.left + 'px;top:' + sRect.top + 'px;' +
          'width:' + sRect.width + 'px;height:' + sRect.height + 'px;' +
          'object-fit:cover;margin:0;padding:0;z-index:2147483000;pointer-events:none;' +
          'border-radius:' + (opts.fromRadius || '10px') + ';';
        document.body.appendChild(clone);

        var prevOpacity = target.style.opacity;
        target.style.opacity = '0';

        var done = false;
        function finish() {
          if (done) return;
          done = true;
          target.style.opacity = prevOpacity;
          if (clone.parentNode) clone.parentNode.removeChild(clone);
        }

        var anim = null;
        try {
          anim = clone.animate([
            { left: sRect.left + 'px', top: sRect.top + 'px', width: sRect.width + 'px', height: sRect.height + 'px', borderRadius: opts.fromRadius || '10px' },
            { left: tRect.left + 'px', top: tRect.top + 'px', width: tRect.width + 'px', height: tRect.height + 'px', borderRadius: opts.toRadius || '18px' }
          ], { duration: duration, easing: 'cubic-bezier(.22,.75,.25,1)', fill: 'forwards' });
        } catch (e) { finish(); return; }

        if (anim && anim.finished && typeof anim.finished.then === 'function') {
          anim.finished.then(finish).catch(finish);
        }
        setTimeout(finish, duration + 120);
        /* 残存クローンの最終掃除（タブが裏に回った等で finished が来ない場合） */
        setTimeout(function () { if (clone.parentNode) finish(); }, duration + 1500);
      });
    }

    /* 詳細側の画像が未ロードだと高さが測れないことがあるため、ロード完了を待つ（上限つき） */
    if (target.tagName === 'IMG' && !target.complete) {
      var onLoad = function () { target.removeEventListener('load', onLoad); start(); };
      target.addEventListener('load', onLoad);
      setTimeout(start, 600);
    } else {
      start();
    }
  }

  global.LayerPhotoExpand = { expand: expand, version: '1.0' };
})(typeof window !== 'undefined' ? window : this);
